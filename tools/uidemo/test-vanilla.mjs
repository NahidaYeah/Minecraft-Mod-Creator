// Dev-only verification helper: drives headless Chrome over CDP against the built site.
// Usage: node tools/uidemo/test-vanilla.mjs [--outdir tools/uidemo/shots] [--url file:///...]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const defaultSite = fs.existsSync(path.join(ROOT, 'site', 'index.html'))
  ? path.join(ROOT, 'site', 'index.html')
  : path.join(ROOT, 'index.html');
const args = process.argv.slice(2);
const opts = { outdir: path.join(__dirname, 'shots'), url: 'file:///' + defaultSite.replace(/\\/g, '/') };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--outdir') opts.outdir = args[++i];
  else if (args[i] === '--url') opts.url = args[++i];
}
fs.mkdirSync(opts.outdir, { recursive: true });

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mmc-vanilla-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--disable-features=Translate,OptimizationHints',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1440,1100', '--hide-scrollbars',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitForPort() {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (fs.existsSync(portFile)) {
      const txt = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
      if (txt[0]) return +txt[0];
    }
    await sleep(100);
  }
  throw new Error('Chrome DevTools port not ready');
}

let ws;
let nextId = 0;
const pending = new Map();
const consoleMsgs = [];
const exceptions = [];
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) {
    const desc = (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text;
    throw new Error('eval failed: ' + desc);
  }
  return r.result ? r.result.value : undefined;
}
async function shot(name, full = false) {
  let params = { format: 'png' };
  if (full) {
    const m = await send('Page.getLayoutMetrics');
    const cs = m.cssContentSize || m.contentSize;
    params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.ceil(cs.width), height: Math.ceil(cs.height), scale: 1 } };
  }
  const s = await send('Page.captureScreenshot', params);
  const file = path.join(opts.outdir, name);
  fs.writeFileSync(file, Buffer.from(s.data, 'base64'));
  console.log('saved', file);
}

const results = [];
function check(name, cond, extra) {
  results.push({ name, pass: !!cond, extra: extra === undefined ? '' : extra });
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && extra !== '' ? ' :: ' + JSON.stringify(extra) : ''));
}

try {
  const port = await waitForPort();
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    } else if (msg.method === 'Runtime.consoleAPICalled') {
      if (msg.params.type === 'error' || msg.params.type === 'warning') {
        consoleMsgs.push(msg.params.type + ': ' + msg.params.args.map((a) => a.value || a.description || '').join(' '));
      }
    } else if (msg.method === 'Runtime.exceptionThrown') {
      exceptions.push((msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description) || msg.params.exceptionDetails.text);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: opts.url });
  await sleep(1500);

  // 1. Load demo mod
  check('hub demo button exists', await evaluate("!!document.querySelector('.hub-demo-btn')"));
  await evaluate("document.querySelector('.hub-demo-btn').click(); true");
  await sleep(1600);
  const demoInfo = await evaluate(`(() => {
    const nav = document.getElementById('nav-count-vanilla');
    const files = [...document.querySelectorAll('.file-btn')].map(b => b.textContent);
    return {
      view: !document.getElementById('sec-vanilla').hidden,
      navCount: nav ? nav.textContent : null,
      navTitle: nav ? nav.title : '',
      errors: (document.querySelectorAll('#errorBar li').length),
      errorsText: (document.getElementById('errorBar') || {}).textContent || '',
      hasModWorldGen: files.some(f => f.endsWith('ModWorldGen.java')),
      hasTweaks: files.some(f => f.endsWith('VanillaMobTweaks.java')),
      hasRecipeBread: files.some(f => f.endsWith('data/minecraft/recipe/bread.json')),
      hasRecipeTorch: files.some(f => f.endsWith('data/minecraft/recipe/torch.json')),
      hasChestDungeon: files.some(f => f.endsWith('data/minecraft/loot_table/chests/simple_dungeon.json')),
      hasChestEnd: files.some(f => f.endsWith('data/minecraft/loot_table/chests/end_city_treasure.json')),
      hasEntityCow: files.some(f => f.endsWith('data/minecraft/loot_table/entities/cow.json')),
      hasSheepRed: files.some(f => f.endsWith('data/minecraft/loot_table/entities/sheep/red.json')),
      hasOreFeature: files.some(f => f.endsWith('data/rubymod/worldgen/feature/ruby_ore.json')),
      hasOrePlaced: files.some(f => f.endsWith('data/rubymod/worldgen/placed_feature/ruby_ore.json')),
      hasMixinBehavior: files.some(f => f.endsWith('MobBehaviorMixin.java')),
      fileCount: files.length,
    };
  })()`);
  check('demo generated without errors', demoInfo.errors === 0, demoInfo.errorsText);
  check('demo nav vanilla count = 12 (9 edits + 3 mixin rules)', demoInfo.navCount === '12', demoInfo.navCount);
  check('vanilla nav tooltip shows breakdown', demoInfo.navTitle.indexOf('原版生物 4') >= 0 && demoInfo.navTitle.indexOf('原版配方 3') >= 0 && demoInfo.navTitle.indexOf('战利品箱 2') >= 0 && demoInfo.navTitle.indexOf('Mixin 规则 3') >= 0, demoInfo.navTitle);
  check('demo has ModWorldGen', demoInfo.hasModWorldGen);
  check('demo has VanillaMobTweaks', demoInfo.hasTweaks);
  check('demo has bread recipe override', demoInfo.hasRecipeBread);
  check('demo has torch recipe override', demoInfo.hasRecipeTorch);
  check('demo has chest overrides', demoInfo.hasChestDungeon && demoInfo.hasChestEnd);
  check('demo has entity cow loot override', demoInfo.hasEntityCow);
  check('demo has sheep red subtable override', demoInfo.hasSheepRed);
  check('demo has ore worldgen files', demoInfo.hasOreFeature && demoInfo.hasOrePlaced);
  check('demo has MobBehaviorMixin', demoInfo.hasMixinBehavior, demoInfo.fileCount);

  // 1b. Verify grouped navigation, merged version info and pinned export entry
  const navInfo = await evaluate(`(() => {
    const groups = [...document.querySelectorAll('.nav-group-label')].map(x => x.textContent);
    const navTargets = [...document.querySelectorAll('.nav .nav-item[data-target]')].map(x => x.dataset.target);
    const dockTargets = [...document.querySelectorAll('.side-export-dock .nav-item')].map(x => x.dataset.target);
    const labels = [...document.querySelectorAll('.nav .nav-item[data-target]')].map(x => ({
      target: x.dataset.target,
      label: (x.querySelector('.nav-label') || {}).textContent,
      num: (x.querySelector('.nav-num') || {}).textContent,
      title: (x.querySelector('.nav-count') || {}).title || '',
    }));
    const special = labels.find(x => x.target === 'special');
    return {
      groups, navTargets, dockTargets, labels,
      hasVersionNav: !!document.querySelector('.nav-item[data-target="version"], .nav-item[data-target="mixins"]'),
      hasVersionSec: !!document.getElementById('sec-version'),
      hasMixinsSec: !!document.getElementById('sec-mixins'),
      infoHasEnv: !!document.querySelector('#sec-info .info-env-block .version-grid'),
      dockLabel: (document.querySelector('.side-export-dock .nav-label') || {}).textContent || '',
      specialLabel: special ? special.label : '',
      specialNum: special ? special.num : '',
      specialTitle: special ? special.title : '',
    };
  })()`);
  check('sidebar groups are grouped correctly', navInfo.groups.join('|') === '工程|模组内容|原版调整|资源与外观', navInfo.groups);
  check('content order puts 功能方块 before 配方', navInfo.navTargets.join(',') === 'info,items,blocks,special,recipes,mobs,vanilla,models', navInfo.navTargets);
  check('export is pinned in sidebar dock', navInfo.dockTargets.join(',') === 'export' && navInfo.dockLabel === '生成导出', { dockTargets: navInfo.dockTargets, dockLabel: navInfo.dockLabel });
  check('version and mixin are merged into info / vanilla', !navInfo.hasVersionNav && !navInfo.hasVersionSec && !navInfo.hasMixinsSec && navInfo.infoHasEnv, navInfo);
  check('special renamed to 功能方块 with breakdown tooltip', navInfo.specialLabel === '功能方块' && navInfo.specialNum === '04' && navInfo.specialTitle.indexOf('容器 1') >= 0 && navInfo.specialTitle.indexOf('合成台 1') >= 0 && navInfo.specialTitle.indexOf('熔炉 1') >= 0, navInfo);

  // 2. Open vanilla section and inspect cards + sub-tabs
  await evaluate("document.querySelector('.nav-item[data-target=\"vanilla\"]').click(); true");
  await sleep(500);
  const vanInfo = await evaluate(`(() => {
    const sec = document.getElementById('sec-vanilla');
    const cards = [...sec.querySelectorAll('.vanilla-panel:not(#vanilla-panel-mixins) .card')];
    const mixinCards = [...sec.querySelectorAll('#vanilla-panel-mixins .card')];
    return {
      visible: !sec.hidden,
      cards: cards.length,
      mixinCards: mixinCards.length,
      names: cards.map(c => (c.querySelector('.card-name') || {}).textContent),
      badges: sec.querySelectorAll('.sec-badge').length ? sec.querySelector('.sec-badge').textContent : '',
      tabs: [...sec.querySelectorAll('.subtab')].map(b => ({ id: b.id, text: b.textContent, active: b.classList.contains('active'), count: (b.querySelector('.subtab-count') || {}).textContent })),
      mobsVisible: !document.getElementById('vanilla-panel-mobs').hidden,
      recipesHidden: document.getElementById('vanilla-panel-recipes').hidden,
      mixinsHidden: document.getElementById('vanilla-panel-mixins').hidden,
      recipeInfo: (cards[4] ? cards[4].querySelector('.note') : null)?.textContent || '',
    };
  })()`);
  check('vanilla section visible with 9 vanilla cards + 3 mixin cards', vanInfo.visible && vanInfo.cards === 9 && vanInfo.mixinCards === 3, vanInfo);
  check('vanilla badge is 07', vanInfo.badges === '07', vanInfo.badges);
  check('vanilla has 4 sub-tabs with counts', vanInfo.tabs.length === 4 && vanInfo.tabs.every(t => t.count === ['4', '3', '2', '3'][vanInfo.tabs.indexOf(t)]) && vanInfo.tabs[0].active && vanInfo.tabs[0].text.indexOf('原版生物') >= 0 && vanInfo.tabs[3].text.indexOf('Mixin 规则') >= 0, vanInfo.tabs);
  check('vanilla defaults to mobs tab', vanInfo.mobsVisible && vanInfo.recipesHidden && vanInfo.mixinsHidden, vanInfo);
  check('recipe card info mentions 工作台·有序', vanInfo.recipeInfo.indexOf('工作台·有序') >= 0, vanInfo.recipeInfo);
  await shot('01-vanilla-top.png');

  // switch sub-tabs
  await evaluate("document.getElementById('vanilla-tab-mixins').click(); true");
  await sleep(250);
  let tabSt = await evaluate(`(() => ({
    mobsHidden: document.getElementById('vanilla-panel-mobs').hidden,
    mixinsVisible: !document.getElementById('vanilla-panel-mixins').hidden,
    active: document.getElementById('vanilla-tab-mixins').classList.contains('active'),
    selected: document.getElementById('vanilla-tab-mixins').getAttribute('aria-selected'),
    visibleMixins: document.querySelectorAll('#vanilla-panel-mixins .card').length,
  }))()`);
  check('clicking Mixin 规则 tab shows mixin cards', tabSt.mobsHidden && tabSt.mixinsVisible && tabSt.active && tabSt.selected === 'true' && tabSt.visibleMixins === 3, tabSt);
  await evaluate("document.getElementById('vanilla-tab-mobs').click(); true");
  await sleep(200);

  // scroll to mob/reicpe/card areas and capture
  await evaluate("document.querySelector('#sec-vanilla').scrollIntoView({block:'start'}); window.scrollBy(0, 520); true");
  await sleep(300);
  await shot('02-vanilla-cards.png');

  // 3. Add new vanilla mob, verify default + validation, then configure
  await evaluate(`(() => {
    const b = [...document.querySelectorAll('#sec-vanilla button')].find(x => x.textContent.includes('添加原版生物修改'));
    b.click(); return true;
  })()`);
  await sleep(500);
  let st = await evaluate(`(() => {
    const sec = document.getElementById('sec-vanilla');
    return {
      cards: sec.querySelectorAll('.vanilla-panel:not(#vanilla-panel-mixins) .card').length,
      mobsCards: document.getElementById('vanilla-panel-mobs').querySelectorAll('.card').length,
      navCount: document.getElementById('nav-count-vanilla').textContent,
      navTitle: document.getElementById('nav-count-vanilla').title,
      lastTitle: [...sec.querySelectorAll('.card-list')[0].querySelectorAll('.card-name')].pop().textContent,
      errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent),
    };
  })()`);
  check('add vanilla mob adds a 10th vanilla card and nav total becomes 13', st.cards === 10 && st.mobsCards === 5 && st.navCount === '13', st);
  check('vanilla tooltip updates after adding mob', st.navTitle.indexOf('原版生物 5') >= 0 && st.navTitle.indexOf('Mixin 规则 3') >= 0, st.navTitle);
  check('new mob default picks first unused mob (allay)', /allay/i.test(st.lastTitle), st.lastTitle);
  check('new no-op mob is valid', st.errors.length === 0, st.errors);

  // configure new mob: health 45, behavior hostile
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const inputs = [...card.querySelectorAll('input[type=number]')];
    const sel = [...card.querySelectorAll('select')];
    // grid4 order: mob select, health number, behavior select, variant select
    inputs[0].value = '45'; inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    sel[1].value = 'hostile'; sel[1].dispatchEvent(new Event('change', { bubbles: true }));
    const card2 = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    return {
      title: card2.querySelector('.card-name').textContent,
      tags: [...card2.querySelectorAll('.pill')].map(p => p.textContent),
      note: (card2.querySelector('.note') || {}).textContent || '',
      errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent),
    };
  })()`);
  check('mob health + behavior update tags', st.tags.some(t => t.indexOf('生命 45') >= 0) && st.tags.some(t => t.indexOf('行为 敌对') >= 0), st.tags);
  check('hostile note explains melee AI', st.note.indexOf('敌对') >= 0, st.note);
  check('configured mob is valid', st.errors.length === 0, st.errors);

  // variant change on new mob (zombie has no variant) - check hint shown; then switch to cow and choose variant
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const mobSel = card.querySelectorAll('select')[0];
    mobSel.value = 'minecraft:pig'; mobSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const selects = [...card.querySelectorAll('select')];
    const variantSel = selects[2];
    return { options: [...variantSel.options].map(o => o.value), inputCount: card.querySelectorAll('input[type=number]').length };
  })()`);
  check('pig exposes variant options', st.options.indexOf('cold') >= 0 && st.options.length === 4, st.options);
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const variantSel = card.querySelectorAll('select')[2];
    variantSel.value = 'cold'; variantSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    return { tags: [...card.querySelectorAll('.pill')].map(p => p.textContent) };
  })()`);
  check('variant tag shows 变种 寒带', st.tags.some(t => t.indexOf('变种') >= 0 && t.indexOf('寒带') >= 0), st.tags);
  // drop mode edit: remove list + drops
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const modeSel = card.querySelectorAll('select')[3];
    modeSel.value = 'edit'; modeSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const addBtn = [...card.querySelectorAll('button')].find(b => b.textContent.includes('添加移除物品'));
    addBtn.click();
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const addDrop = [...card.querySelectorAll('button')].find(b => b.textContent.includes('添加掉落物'));
    addDrop.click();
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    return { noteCount: card.querySelectorAll('.note').length, dynRows: card.querySelectorAll('.dyn-row').length };
  })()`);
  check('edit mode shows remove and drop editors', st.dynRows === 2, st);
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const removeInput = card.querySelector('.dyn-row input[type=text]');
    removeInput.value = 'minecraft:porkchop'; removeInput.dispatchEvent(new Event('input', { bubbles: true }));
    const textInputs = [...card.querySelectorAll('.dyn-row input[type=text]')];
    // first row remove item, next rows drops
    const rows = [...card.querySelectorAll('.dyn-row')];
    const dropRow = rows[1];
    const itemIn = dropRow.querySelector('input[type=text]');
    itemIn.value = 'rubymod:ruby'; itemIn.dispatchEvent(new Event('input', { bubbles: true }));
    const nums = [...dropRow.querySelectorAll('input[type=number]')];
    nums[0].value = '2'; nums[0].dispatchEvent(new Event('input', { bubbles: true }));
    nums[1].value = '4'; nums[1].dispatchEvent(new Event('input', { bubbles: true }));
    nums[2].value = '0.5'; nums[2].dispatchEvent(new Event('input', { bubbles: true }));
    return { errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), status: document.getElementById('statusText').textContent };
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), status: document.getElementById('statusText').textContent })`);
  check('configured pig drops is valid', st.errors.length === 0, st);

  // invalid drop probability -> error
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const row = [...card.querySelectorAll('.dyn-row')][1];
    const nums = [...row.querySelectorAll('input[type=number]')];
    nums[2].value = '1.5'; nums[2].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), status: document.getElementById('statusText').textContent })`);
  check('invalid drop probability blocked', st.errors.some(e => e.indexOf('掉落概率') >= 0), st);
  await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].pop();
    const row = [...card.querySelectorAll('.dyn-row')][1];
    const nums = [...row.querySelectorAll('input[type=number]')];
    nums[2].value = '0.5'; nums[2].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].length })`);
  check('fixing probability clears error', st.errors === 0, st);

  // 4. Add vanilla recipe, test blank error, datalist, modify flow
  await evaluate(`(() => { [...document.querySelectorAll('#sec-vanilla button')].find(x => x.textContent.includes('添加原版配方修改')).click(); return true; })()`);
  await sleep(800);
  st = await evaluate(`(() => {
    const sec = document.getElementById('sec-vanilla');
    const card = [...sec.querySelectorAll('.card-list')[1].querySelectorAll('.card')].pop();
    return {
      cards: sec.querySelectorAll('.vanilla-panel:not(#vanilla-panel-mixins) .card').length,
      navCount: document.getElementById('nav-count-vanilla').textContent,
      recipeTabActive: document.getElementById('vanilla-tab-recipes').classList.contains('active'),
      recipeTabCount: document.querySelector('#vanilla-tab-recipes .subtab-count').textContent,
      title: card.querySelector('.card-name').textContent,
      info: card.querySelector('.note').textContent,
      errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent),
      datalistCount: document.querySelectorAll('#dl-vanilla-recipes option').length,
    };
  })()`);
  check('add vanilla recipe adds 11th vanilla card and switches to recipes tab', st.cards === 11 && st.navCount === '14' && st.recipeTabActive && st.recipeTabCount === '4', st);
  check('blank recipe shows error', st.errors.some(e => e.indexOf('配方') >= 0), st.errors);
  check('blank recipe info says not found', st.info.indexOf('未找到原版配方') >= 0, st.info);
  check('recipe datalist populated with 2107 entries', st.datalistCount === 2107, st.datalistCount);

  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const idInput = card.querySelector('input[type=text]');
    idInput.value = 'minecraft:stick'; idInput.dispatchEvent(new Event('input', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const info = card.querySelector('.note').textContent;
    const actionSel = card.querySelectorAll('select')[0];
    actionSel.value = 'modify'; actionSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    return { info, hasResultCheck: !!card.querySelector('.check-row input[type=checkbox]'), inputs: card.querySelectorAll('input[type=text]').length };
  })()`);
  check('stick recipe info resolved', st.info.indexOf('工作台·有序') >= 0 && st.info.indexOf('木棍') >= 0, st.info);
  check('modify action shows result checkbox', st.hasResultCheck, st);
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const cb = card.querySelector('.check-row input[type=checkbox]');
    cb.click();
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const textInputs = [...card.querySelectorAll('input[type=text]')];
    return { count: textInputs.length, labels: [...card.querySelectorAll('.lbl')].map(l => l.textContent) };
  })()`);
  await sleep(150);
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const labels = [...card.querySelectorAll('.lbl')].map(l => l.textContent);
    const textInputs = [...card.querySelectorAll('input[type=text]')];
    const numInputs = [...card.querySelectorAll('input[type=number]')];
    // resultId input, resultCount number, then replacement editor
    textInputs[1].value = 'minecraft:redstone_torch'; textInputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    const newCard = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const nums2 = [...newCard.querySelectorAll('input[type=number]')];
    nums2[0].value = '2'; nums2[0].dispatchEvent(new Event('input', { bubbles: true }));
    const c2 = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const addRep = [...c2.querySelectorAll('button')].find(b => b.textContent.includes('添加原料替换'));
    addRep.click();
    return { labels, numCount: nums2.length };
  })()`);
  await sleep(150);
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const repRow = [...card.querySelectorAll('.dyn-row')].pop();
    const ins = [...repRow.querySelectorAll('input[type=text]')];
    ins[0].value = 'unobtainium_xyz'; ins[0].dispatchEvent(new Event('input', { bubbles: true }));
    ins[1].value = 'minecraft:charcoal'; ins[1].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), status: document.getElementById('statusText').textContent })`);
  check('replacement not found in recipe blocked', st.errors.some(e => e.indexOf('未找到原料') >= 0), st.errors);
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop();
    const repRow = [...card.querySelectorAll('.dyn-row')].pop();
    const ins = [...repRow.querySelectorAll('input[type=text]')];
    ins[0].value = '#minecraft:planks'; ins[0].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), status: document.getElementById('statusText').textContent, tags: [...[...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card')].pop().querySelectorAll('.pill')].map(p => p.textContent) })`);
  check('valid recipe override clears errors', st.errors.length === 0, st);

  // 5. Chest loot add + validation
  await evaluate(`(() => { [...document.querySelectorAll('#sec-vanilla button')].find(x => x.textContent.includes('添加战利品箱修改')).click(); return true; })()`);
  await sleep(800);
  st = await evaluate(`(() => {
    const sec = document.getElementById('sec-vanilla');
    const card = [...sec.querySelectorAll('.card-list')[2].querySelectorAll('.card')].pop();
    const sel = card.querySelectorAll('select');
    return { cards: sec.querySelectorAll('.vanilla-panel:not(#vanilla-panel-mixins) .card').length, navCount: document.getElementById('nav-count-vanilla').textContent, chestTabActive: document.getElementById('vanilla-tab-chests').classList.contains('active'), title: card.querySelector('.card-name').textContent, sub: card.querySelector('.card-sub').textContent, errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent) };
  })()`);
  check('add chest loot adds 12th vanilla card and switches to chests tab', st.cards === 12 && st.navCount === '15' && st.chestTabActive && st.sub.indexOf('chests/') === 0, st);
  check('new chest loot edit is valid', !st.errors.some(e => e.indexOf('战利品箱') >= 0), st);
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-vanilla .card-list')[2].querySelectorAll('.card')].pop();
    const modeSel = card.querySelectorAll('select')[1];
    modeSel.value = 'replace'; modeSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-vanilla .card-list')[2].querySelectorAll('.card')].pop();
    const note = [...card.querySelectorAll('.note')].map(n => n.textContent).join(' | ');
    return { note, hasDropdown: [...card.querySelectorAll('select')].length };
  })()`);
  check('empty replace shows warning note', st.note.indexOf('不再产出原版战利品') >= 0, st.note);

  await shot('03-vanilla-after-edits.png');

  // 6. Natural generation panel: add new block and test gating
  await evaluate("document.querySelector('.nav-item[data-target=\"blocks\"]').click(); true");
  await sleep(400);
  await evaluate(`(() => { const b = [...document.querySelectorAll('#sec-blocks button')].find(x => x.textContent.includes('添加方块')); b.click(); return true; })()`);
  await sleep(500);
  st = await evaluate(`(() => {
    const cards = [...document.querySelectorAll('#sec-blocks .card')];
    const card = cards.pop();
    const panel = card.querySelector('.wg-panel');
    if (!panel) return { hasPanel: false };
    const cb = panel.querySelector('.check-row input[type=checkbox]');
    const fields = panel.querySelector('div:nth-of-type(2)');
    const inputs = [...panel.querySelectorAll('input,select,button')].filter(el => el !== cb);
    return {
      hasPanel: true,
      checked: cb.checked, cbDisabled: cb.disabled,
      fieldCount: inputs.length,
      allDisabled: inputs.every(el => el.disabled),
      opacity: panel.querySelectorAll(':scope > div')[1] ? panel.querySelectorAll(':scope > div')[1].style.opacity : '',
      hint: panel.querySelector('.check-row .hint').textContent,
      tags: [...card.querySelectorAll('.pill')].map(p => p.textContent),
    };
  })()`);
  check('new block has natural generation panel', st.hasPanel, st);
  check('natural gen unchecked and locked by default', st.hasPanel && !st.checked && !st.cbDisabled && st.allDisabled && st.fieldCount >= 6, st);
  check('locked hint explains checkbox', st.hint.indexOf('勾选') >= 0, st.hint);
  check('no natural-gen tag when unchecked', !st.tags.some(t => t.indexOf('可自然生成') >= 0), st.tags);

  await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    const panel = card.querySelector('.wg-panel');
    const cb = panel.querySelector('.check-row input[type=checkbox]');
    cb.click();
    return true;
  })()`);
  await sleep(250);
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    const panel = card.querySelector('.wg-panel');
    const cb = panel.querySelector('.check-row input[type=checkbox]');
    const inputs = [...panel.querySelectorAll('input,select,button')].filter(el => el !== cb);
    const selects = [...panel.querySelectorAll('select')];
    return {
      checked: cb.checked, allEnabled: inputs.every(el => !el.disabled),
      hint: panel.querySelector('.check-row .hint').textContent,
      opacity: panel.querySelectorAll(':scope > div')[1] ? panel.querySelectorAll(':scope > div')[1].style.opacity : '',
      dim: selects.length ? selects[0].value : null,
      tags: [...card.querySelectorAll('.pill')].map(p => p.textContent),
    };
  })()`);
  check('checking enables all natural gen fields', st.checked && st.allEnabled && st.opacity === '', st);
  check('enabled hint updates', st.hint.indexOf('已允许自然生成') >= 0, st.hint);
  check('natural-gen tag appears', st.tags.some(t => t.indexOf('可自然生成') >= 0), st.tags);
  await shot('04-natural-generation-enabled.png');

  // dimension change resets Y range to 0..128 and shows nether min/max
  st = await evaluate(`(() => {
    let card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    let panel = card.querySelector('.wg-panel');
    const dimSel = panel.querySelector('select');
    dimSel.value = 'nether'; dimSel.dispatchEvent(new Event('change', { bubbles: true }));
    card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    panel = card.querySelector('.wg-panel');
    const nums = [...panel.querySelectorAll('input[type=number]')].map(i => i.value);
    return { dim: panel.querySelector('select').value, nums };
  })()`);
  check('switching to nether resets Y range 0..128', st.dim === 'nether' && st.nums[2] === '0' && st.nums[3] === '128', st.nums);

  // invalid minY > maxY blocks generation
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    const panel = card.querySelector('.wg-panel');
    const nums = [...panel.querySelectorAll('input[type=number]')];
    nums[2].value = '200'; nums[2].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent) })`);
  check('minY > maxY blocked', st.errors.some(e => e.indexOf('自然生成') >= 0), st.errors);
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    const panel = card.querySelector('.wg-panel');
    const nums = [...panel.querySelectorAll('input[type=number]')];
    nums[2].value = '10'; nums[2].dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(750);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent) })`);
  check('valid nether range clears natural-gen error', !st.errors.some(e => e.indexOf('自然生成') >= 0), st.errors);

  // unchecking locks again and removes tag
  await evaluate(`(() => { const card = [...document.querySelectorAll('#sec-blocks .card')].pop(); card.querySelector('.wg-panel .check-row input[type=checkbox]').click(); return true; })()`);
  await sleep(250);
  st = await evaluate(`(() => {
    const card = [...document.querySelectorAll('#sec-blocks .card')].pop();
    const panel = card.querySelector('.wg-panel');
    const cb = panel.querySelector('.check-row input[type=checkbox]');
    const inputs = [...panel.querySelectorAll('input,select,button')].filter(el => el !== cb);
    return { checked: cb.checked, allDisabled: inputs.every(el => el.disabled), hint: panel.querySelector('.check-row .hint').textContent, tags: [...card.querySelectorAll('.pill')].map(p => p.textContent) };
  })()`);
  check('unchecking re-locks fields and hint', !st.checked && st.allDisabled && st.hint.indexOf('勾选') >= 0, st);
  check('unchecking removes natural-gen tag', !st.tags.some(t => t.indexOf('可自然生成') >= 0), st.tags);

  // shape change locks checkbox on an enabled block (re-enable the new block first, then switch its shape)
  await evaluate(`(() => { const card = [...document.getElementById('sec-blocks').querySelectorAll('.card')].find(c => c.querySelector('.card-name').textContent === '新方块'); card.querySelector('.wg-panel .check-row input[type=checkbox]').click(); return true; })()`);
  await sleep(300);
  st = await evaluate(`(() => {
    const findNew = () => [...document.getElementById('sec-blocks').querySelectorAll('.card')].find(c => c.querySelector('.card-name').textContent === '新方块');
    const beforeCard = findNew();
    const before = { checked: beforeCard.querySelector('.wg-panel .check-row input[type=checkbox]').checked };
    const shapeSel = [...beforeCard.querySelectorAll('select')].find(s => [...s.options].some(o => o.value === 'cube_all'));
    shapeSel.value = 'stairs'; shapeSel.dispatchEvent(new Event('change', { bubbles: true }));
    const panel2 = findNew().querySelector('.wg-panel');
    const cb2 = panel2.querySelector('.check-row input[type=checkbox]');
    const inputs2 = [...panel2.querySelectorAll('input,select,button')].filter(el => el !== cb2);
    return { found: true, before, after: { checked: cb2.checked, cbDisabled: cb2.disabled, allDisabled: inputs2.every(el => el.disabled), hint: panel2.querySelector('.check-row .hint').textContent, tags: [...findNew().querySelectorAll('.pill')].map(p => p.textContent) } };
  })()`);
  check('shape change to stairs forces natural gen off and disables checkbox', st.found && st.before.checked && st.after.cbDisabled && !st.after.checked && st.after.allDisabled && st.after.hint.indexOf('完整立方体') >= 0 && !st.after.tags.some(t => t.indexOf('可自然生成') >= 0), st);
  // delete the test block so the project is valid again and files regenerate
  await evaluate(`(() => { const card = [...document.getElementById('sec-blocks').querySelectorAll('.card')].find(c => c.querySelector('.card-name').textContent === '新方块'); const del = [...card.querySelectorAll('.card-actions button')].find(b => b.textContent === '删除'); del.click(); return true; })()`);
  await sleep(800);
  st = await evaluate(`({ errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent), files: [...document.querySelectorAll('.file-btn')].map(b => b.textContent), blockCount: document.getElementById('nav-count-blocks').textContent })`);
  check('deleting test block restores valid project with files', st.errors.length === 0 && st.blockCount === '4' && st.files.some(f => f.endsWith('VanillaMobTweaks.java')) && st.files.some(f => f.endsWith('data/minecraft/recipe/stick.json')), { errors: st.errors, files: st.files.length, blockCount: st.blockCount });
  await shot('05-natural-generation-locked.png');

  // 7. Persistence: wait for autosave, reload, reopen from hub
  await sleep(1200);
  await evaluate("document.querySelector('.save-btn') && document.querySelector('.save-btn').click(); true");
  await sleep(900);
  await send('Page.reload', { ignoreCache: false });
  await sleep(2800);
  st = await evaluate(`(() => ({
    visible: [...document.querySelectorAll('.content > .view')].filter(s => !s.hidden).map(s => s.id),
    onHub: !document.getElementById('hubScreen').hidden,
    errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent),
    navVanilla: document.getElementById('nav-count-vanilla').textContent,
    files: [...document.querySelectorAll('.file-btn')].map(b => b.textContent),
    saveMode: (document.getElementById('sideSaveState') || {}).textContent || '',
  }))()`);
  check('reload auto-restores editor at last saved view', st.visible.indexOf('sec-blocks') >= 0 && !st.onHub, st);
  check('reloaded project has 15 entries (12 vanilla edits + 3 mixins) + files', st.navVanilla === '15' && st.files.some(f => f.endsWith('VanillaMobTweaks.java')) && st.files.some(f => f.endsWith('data/minecraft/recipe/stick.json')) && st.files.some(f => f.endsWith('data/minecraft/loot_table/entities/cow.json')) && st.files.some(f => f.endsWith('ModWorldGen.java')), { nav: st.navVanilla, files: st.files.length });
  check('reloaded project is valid with no errors', st.errors.length === 0, st.errors);

  // go to hub and verify saved project card
  await evaluate("document.querySelector('.nav-item.nav-hub').click(); true");
  await sleep(1000);
  st = await evaluate(`(() => {
    const card = document.querySelector('.project-card');
    return { projects: document.querySelectorAll('.project-card').length, name: card ? card.querySelector('.project-name').textContent : null, tags: card ? [...card.querySelectorAll('.project-tag')].map(t => t.textContent) : [], tagTitles: card ? [...card.querySelectorAll('.project-tag')].map(t => t.title) : [] };
  })()`);
  check('saved project card appears on hub after reload', st.projects === 1 && st.name === '红宝石模组', st);
  check('project card shows 功能方块 and combined 原版改造 count', st.tags.some(t => t === '功能方块7') && st.tags.some(t => t === '原版改造15') && !st.tags.some(t => t.indexOf('特殊') >= 0 || t.indexOf('Mixin') >= 0), st.tags);
  check('project card tag tooltips include breakdown', st.tagTitles.some(t => t.indexOf('容器 1') >= 0) && st.tagTitles.some(t => t.indexOf('原版生物 5') >= 0 && t.indexOf('Mixin 规则 3') >= 0), st.tagTitles);
  await evaluate("document.querySelector('.project-card .project-open').click(); true");
  await sleep(2200);
  st = await evaluate(`(() => ({
    errors: [...document.querySelectorAll('#errorBar li')].map(li => li.textContent),
    navVanilla: document.getElementById('nav-count-vanilla').textContent,
    files: [...document.querySelectorAll('.file-btn')].map(b => b.textContent),
    oreTag: (() => { const c = [...document.querySelectorAll('#sec-blocks .card')].find(c => (c.querySelector('.card-name') || {}).textContent === '红宝石矿石'); return c ? { tags: [...c.querySelectorAll('.pill')].map(p => p.textContent), cb: c.querySelector('.wg-panel .check-row input[type=checkbox]').checked, cbDisabled: c.querySelector('.wg-panel .check-row input[type=checkbox]').disabled } : null; })(),
    mobNames: [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].slice(0, 5).map(c => c.querySelector('.card-name').textContent),
    mobTags: [...document.querySelectorAll('#sec-vanilla .card-list')[0].querySelectorAll('.card')].slice(0, 5).map(c => [...c.querySelectorAll('.pill')].map(p => p.textContent)),
    recipeTitles: [...document.querySelectorAll('#sec-vanilla .card-list')[1].querySelectorAll('.card-name')].map(c => c.textContent),
    chestTitles: [...document.querySelectorAll('#sec-vanilla .card-list')[2].querySelectorAll('.card')].slice(-1).map(c => c.querySelector('.card-name').textContent),
  }))()`);
  check('reopened project is valid with no errors', st.errors.length === 0, st.errors);
  check('reopened vanilla count persists (15)', st.navVanilla === '15', st.navVanilla);
  check('reopened mob/recipe/chest files persist', st.files.some(f => f.endsWith('VanillaMobTweaks.java')) && st.files.some(f => f.endsWith('data/minecraft/recipe/stick.json')) && st.files.some(f => f.endsWith('data/minecraft/loot_table/entities/cow.json')), null);
  check('reopened ore keeps natural gen', st.oreTag && st.oreTag.cb && !st.oreTag.cbDisabled && st.oreTag.tags.some(t => t.indexOf('可自然生成') >= 0), st.oreTag);
  check('reopened recipes include stick modify', st.recipeTitles.some(t => t.indexOf('stick') >= 0), st.recipeTitles);
  check('reopened mobs keep edits', st.mobNames.length >= 4 && st.mobTags[1].some(t => t.indexOf('热带') >= 0) && st.mobTags.some(t => t.some(x => x.indexOf('生命 45') >= 0) && t.some(x => x.indexOf('行为 敌对') >= 0) && t.some(x => x.indexOf('变种 寒带') >= 0)), st.mobTags);

  // 8. Mobile viewport layout check on vanilla section
  await send('Emulation.setDeviceMetricsOverride', { width: 420, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(300);
  await evaluate("document.querySelector('.nav-item[data-target=\"vanilla\"]').click(); true");
  await sleep(500);
  st = await evaluate(`(() => {
    document.querySelector('#sec-vanilla').scrollIntoView({ block: 'start' });
    const doc = document.documentElement;
    const scroller = document.querySelector('.content');
    const over = [...document.querySelectorAll('#sec-vanilla *')].filter(el => el.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 5).map(el => el.className + ':' + Math.round(el.getBoundingClientRect().right));
    return { docW: doc.scrollWidth, winW: window.innerWidth, over };
  })()`);
  check('mobile vanilla section does not overflow horizontally', st.over.length === 0 && st.docW <= st.winW + 1, st);
  st = await evaluate(`(() => ({
    exportDockVisible: !!document.querySelector('.side-export-dock .nav-item[data-target="export"]') && document.querySelector('.side-export-dock .nav-item[data-target="export"]').getBoundingClientRect().width > 0,
    groupsHidden: [...document.querySelectorAll('.nav-group-label')].every(g => getComputedStyle(g).display === 'none'),
    navScrollable: document.querySelector('.nav').scrollWidth > document.querySelector('.nav').clientWidth,
  }))()`);
  check('mobile sidebar keeps export dock and hides desktop group labels', st.exportDockVisible && st.groupsHidden && st.navScrollable, st);
  await shot('06-mobile-vanilla.png');

  // 8b. Legacy view ids map onto the merged sections
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(250);
  await evaluate("localStorage.setItem('mcr:last-view', 'mixins'); true");
  await send('Page.reload', { ignoreCache: false });
  await sleep(2600);
  let legacyView = await evaluate(`(() => ({
    vanillaVisible: !document.getElementById('sec-vanilla').hidden,
    activeTab: (document.querySelector('#sec-vanilla .subtab.active') || {}).id || '',
    mixinPanelVisible: !document.getElementById('vanilla-panel-mixins').hidden,
    mobsHidden: document.getElementById('vanilla-panel-mobs').hidden,
  }))()`);
  check('legacy last-view=mixins restores vanilla Mixin 规则 tab', legacyView.vanillaVisible && legacyView.activeTab === 'vanilla-tab-mixins' && legacyView.mixinPanelVisible && legacyView.mobsHidden, legacyView);
  await evaluate("localStorage.setItem('mcr:last-view', 'version'); true");
  await send('Page.reload', { ignoreCache: false });
  await sleep(2600);
  legacyView = await evaluate(`(() => ({
    infoVisible: !document.getElementById('sec-info').hidden,
    hasEnv: !!document.querySelector('#sec-info .info-env-block .version-grid'),
    versionSectionGone: !document.getElementById('sec-version'),
  }))()`);
  check('legacy last-view=version restores info page with env block', legacyView.infoVisible && legacyView.hasEnv && legacyView.versionSectionGone, legacyView);

  // 9. Console health
  check('no uncaught exceptions', exceptions.length === 0, exceptions);
  check('no console errors', consoleMsgs.filter(m => m.startsWith('error')).length === 0, consoleMsgs);

  const failed = results.filter(r => !r.pass);
  console.log('\nSUMMARY total=' + results.length + ' pass=' + (results.length - failed.length) + ' fail=' + failed.length);
  if (failed.length) process.exitCode = 1;
} catch (e) {
  console.error('test script failed:', e && e.stack || e);
  process.exitCode = 1;
} finally {
  try { if (ws) ws.close(); } catch {}
  try { chrome.kill(); } catch {}
  await sleep(300);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}

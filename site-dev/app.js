(function () {
  'use strict';

  var Gen = window.ModGen;
  var WRAPPER = window.__WRAPPER__;
  var keySeq = 1;
  function nk() { return 'k' + (keySeq++); }

  function defaultState() {
    return {
      mod: { id: 'mymod', name: '我的模组', version: '1.0.0', package: 'com.example.mymod', authors: '', description: '用 Minecraft Mod Creator 生成的 Fabric 模组。', license: 'MIT', icon: null },
      items: [], blocks: [], recipes: [], mobs: [],
      container: null, redstone: null, crop: null, altar: null,
      crafters: [], rituals: [],
      vanillaMobs: [], vanillaRecipes: [], chestLoot: [],
      mixins: {
        blockBreakSpeed: { enabled: false, multiplier: 2, blocks: [] },
        itemMaxStack: { enabled: false, items: [] },
        mobMaxHealth: { enabled: false, multiplier: 2, mobs: [] }
      },
      customModels: []
    };
  }

  var S = defaultState();

  var openCards = {};
  var lastFiles = null;
  var lastErrors = [];
  var previewPath = null;
  var fileSearch = '';
  var lastNs = S.mod.id;
  var structureHooks = [];
  var currentView = 'hub';
  var lastSectionView = 'items';
  var editorStarted = false;
  var sectionEls = {};
  var homeScreenEl = null;
  var hubScreenEl = null;
  var hubProjectsEl = null;
  var hubStatsEl = null;
  var shellEl = null;
  var homeFormEl = null;
  var homeErrorsEl = null;
  var homeCreateBtnEl = null;
  var topActionsEl = null;
  var sidebarProjectEl = null;
  var topSaveBtnEl = null;
  var saveStatusTextEl = null;

  // local persistence state
  var currentUid = null;
  var currentCreatedAt = 0;
  var loadingProject = false;
  var saveState = 'saved'; // saved | dirty | saving | error
  var lastSavedAt = 0;
  var editSeq = 0;
  var autosaveTimer = null;
  var projectSummaries = [];
  var lastProjectToasts = 0;

  // vanilla item index & async icon atlas (metadata inlined; atlas loaded after first paint)
  var VDB = window.VANILLA_DB || null;
  var VANILLA_ATLAS_URL = window.VANILLA_ATLAS_URL || '';
  var VANILLA_CELL = (VDB && VDB.cell) || 32;
  var VANILLA_COLS = (VDB && VDB.cols) || 48;
  var VANILLA_ROWS = (VDB && VDB.rows) || 36;
  var VANILLA_INDEX = {};
  var VANILLA_SEARCH = [];
  (function () {
    if (!VDB || !Array.isArray(VDB.items)) return;
    VDB.items.forEach(function (row, i) {
      if (!row || !row[0]) return;
      var nm = String(row[1] || row[0]);
      VANILLA_INDEX[row[0]] = { i: i, name: nm };
      VANILLA_SEARCH.push({ id: row[0], name: nm, lowName: nm.toLowerCase(), lowId: String(row[0]).toLowerCase() });
    });
  })();
  function scheduleVanillaAtlasLoad() {
    if (!VANILLA_ATLAS_URL) return;
    var started = false;
    function start() {
      if (started) return;
      started = true;
      var img = new Image();
      img.onload = function () {
        document.documentElement.style.setProperty('--vanilla-atlas', 'url("' + VANILLA_ATLAS_URL + '")');
        document.documentElement.classList.add('vanilla-atlas-ready');
      };
      img.onerror = function () {
        document.documentElement.classList.add('vanilla-atlas-failed');
      };
      img.src = VANILLA_ATLAS_URL;
    }
    if (document.visibilityState === 'visible' && window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { window.setTimeout(start, 0); });
      });
    } else {
      window.setTimeout(start, 0);
      document.addEventListener('visibilitychange', function onVisible() {
        if (document.visibilityState === 'visible' && !started) {
          document.removeEventListener('visibilitychange', onVisible);
          start();
        }
      });
    }
  }

  // ---------------------------------------------------------------- labels & reference data
  var ITEM_KINDS = [
    { value: 'basic', label: '基础物品（材料 / 道具）' },
    { value: 'food', label: '食物（可食用 + 状态效果）' },
    { value: 'tool', label: '工具 / 武器' },
    { value: 'armor', label: '盔甲' }
  ];
  var BLOCK_SHAPES = [
    { value: 'cube_all', label: '完整立方体 cube_all' },
    { value: 'cross', label: '十字交错 cross（花草）' },
    { value: 'slab', label: '台阶 slab' },
    { value: 'stairs', label: '楼梯 stairs' }
  ];
  var RARITY_OPTS = [{ value: 'common', label: '普通 common' }, { value: 'uncommon', label: '罕见 uncommon' }, { value: 'rare', label: '稀有 rare' }, { value: 'epic', label: '史诗 epic' }];
  var TOOL_TYPE_DEFS = Gen.TOOL_TYPE_DEFS || [];
  var TOOL_TYPE_MAP = Gen.TOOL_TYPE_MAP || {};
  var TOOL_ENCH_GROUPS = Gen.TOOL_ENCH_GROUPS || [];
  var TOOL_ENCH_MAP = Gen.TOOL_ENCH_MAP || {};
  var TOOL_ENCH_IDS = Gen.TOOL_ENCH_IDS || [];
  var ARMOR_ENCH_GROUPS = Gen.ARMOR_ENCH_GROUPS || [];
  var ARMOR_ENCH_MAP = Gen.ARMOR_ENCH_MAP || {};
  var ARMOR_ENCH_IDS = Gen.ARMOR_ENCH_IDS || [];
  var TOOL_BASE_TYPES = ['sword', 'pickaxe', 'axe', 'shovel', 'hoe'];
  var TOOL_EXCLUSIVE_TYPES = ['spear', 'shield', 'shears'];
  var HARVEST_TIER_OPTS = ['wood', 'stone', 'iron', 'diamond', 'netherite'].map(function (k) { return { value: k, label: (Gen.HARVEST_TIERS[k] || {}).label || k }; });
  var ARMOR_SLOT_OPTS = [{ value: 'helmet', label: '头盔 helmet' }, { value: 'chestplate', label: '胸甲 chestplate' }, { value: 'leggings', label: '护腿 leggings' }, { value: 'boots', label: '靴子 boots' }];
  var ARMOR_MAT_OPTS = [{ value: 'leather', label: '皮革 leather' }, { value: 'copper', label: '铜 copper' }, { value: 'chainmail', label: '锁链 chainmail' }, { value: 'iron', label: '铁 iron' }, { value: 'gold', label: '金 gold' }, { value: 'diamond', label: '钻石 diamond' }, { value: 'turtle_scute', label: '海龟鳞甲 turtle_scute' }, { value: 'netherite', label: '下界合金 netherite' }, { value: 'armadillo_scute', label: '犰狳甲 armadillo_scute' }];
  var SOUND_OPTS = [
    { value: 'stone', label: '石头 stone' }, { value: 'wood', label: '木头 wood' }, { value: 'metal', label: '金属 metal' }, { value: 'glass', label: '玻璃 glass' },
    { value: 'grass', label: '草 grass' }, { value: 'gravel', label: '砂砾 gravel' }, { value: 'sand', label: '沙子 sand' }, { value: 'wool', label: '羊毛 wool' },
    { value: 'snow', label: '雪 snow' }, { value: 'crop', label: '作物 crop' }, { value: 'hard_crop', label: '硬作物 hard_crop' }, { value: 'fire', label: '火 fire' }, { value: 'wet_grass', label: '湿草 wet_grass' }
  ];
  var TOOL_TAG_OPTS = [{ value: 'pickaxe', label: '镐 pickaxe' }, { value: 'axe', label: '斧 axe' }, { value: 'shovel', label: '锹 shovel' }, { value: 'hoe', label: '锄 hoe' }];
  var TIER_OPTS = [{ value: 'none', label: '无限制（木/石工具即可）' }, { value: 'stone', label: '需要石质工具及以上' }, { value: 'iron', label: '需要铁质工具及以上' }, { value: 'diamond', label: '需要钻石工具及以上' }];
  var DROP_MODE_OPTS = [{ value: 'self', label: '掉落自身' }, { value: 'item', label: '掉落自定义物品' }, { value: 'none', label: '不掉落' }];
  var EFFECTS = [
    { value: 'speed', label: '速度 speed' }, { value: 'strength', label: '力量 strength' }, { value: 'regeneration', label: '生命恢复 regeneration' }, { value: 'resistance', label: '抗性提升 resistance' },
    { value: 'fire_resistance', label: '防火 fire_resistance' }, { value: 'night_vision', label: '夜视 night_vision' }, { value: 'absorption', label: '伤害吸收 absorption' }, { value: 'jump_boost', label: '跳跃提升 jump_boost' },
    { value: 'glowing', label: '发光 glowing' }, { value: 'health_boost', label: '生命提升 health_boost' }, { value: 'slowness', label: '缓慢 slowness' }, { value: 'weakness', label: '虚弱 weakness' },
    { value: 'poison', label: '中毒 poison' }, { value: 'wither', label: '凋零 wither' }, { value: 'hunger', label: '饥饿 hunger' }, { value: 'saturation', label: '饱和 saturation' },
    { value: 'blindness', label: '失明 blindness' }, { value: 'darkness', label: '黑暗 darkness' }, { value: 'levitation', label: '飘浮 levitation' }, { value: 'mining_fatigue', label: '挖掘疲劳 mining_fatigue' }
  ];
  var ALTAR_SOUND_OPTS = [
    { value: 'amethyst_chime', label: '紫水晶共鸣 amethyst_chime' }, { value: 'beacon_activate', label: '信标激活 beacon_activate' }, { value: 'beacon_deactivate', label: '信标关闭 beacon_deactivate' },
    { value: 'enchantment_table_use', label: '附魔台使用 enchantment_table_use' }, { value: 'player_levelup', label: '玩家升级 player_levelup' }, { value: 'experience_pickup', label: '经验拾取 experience_pickup' }
  ];
  var ALTAR_PARTICLE_OPTS = [
    { value: 'happy_villager', label: '村民开心 happy_villager' }, { value: 'end_rod', label: '末地烛 end_rod' }, { value: 'totem_of_undying', label: '不死图腾 totem_of_undying' },
    { value: 'enchant', label: '附魔 enchant' }, { value: 'crit', label: '暴击 crit' }, { value: 'witch', label: '女巫 witch' }, { value: 'item_slime', label: '史莱姆 item_slime' }
  ];
  var RECIPE_TYPES = [
    { value: 'crafting_shaped', label: '有序合成' }, { value: 'crafting_shapeless', label: '无序合成' }, { value: 'smelting', label: '熔炼' },
    { value: 'blasting', label: '高炉' }, { value: 'smoking', label: '烟熏炉' }, { value: 'stonecutting', label: '切石机' }
  ];
  var RECIPE_TYPE_LABEL = {};
  RECIPE_TYPES.forEach(function (t) { RECIPE_TYPE_LABEL[t.value] = t.label; });
  var CRAFTER_KIND_OPTS = [
    { value: 'crafting', label: '合成台（工作台网格）' },
    { value: 'furnace', label: '熔炉（烧制 + 燃料）' }
  ];

  var VANILLA_ITEMS = {
    'minecraft:stick': '木棍', 'minecraft:iron_ingot': '铁锭', 'minecraft:gold_ingot': '金锭', 'minecraft:diamond': '钻石', 'minecraft:emerald': '绿宝石',
    'minecraft:redstone': '红石粉', 'minecraft:coal': '煤炭', 'minecraft:charcoal': '木炭', 'minecraft:apple': '苹果', 'minecraft:wheat': '小麦',
    'minecraft:wheat_seeds': '小麦种子', 'minecraft:oak_planks': '橡木木板', 'minecraft:oak_log': '橡木原木', 'minecraft:stone': '石头', 'minecraft:cobblestone': '圆石',
    'minecraft:iron_block': '铁块', 'minecraft:gold_block': '金块', 'minecraft:diamond_block': '钻石块', 'minecraft:glass': '玻璃', 'minecraft:string': '线',
    'minecraft:leather': '皮革', 'minecraft:feather': '羽毛', 'minecraft:gunpowder': '火药', 'minecraft:blaze_rod': '烈焰棒', 'minecraft:ender_pearl': '末影珍珠',
    'minecraft:slime_ball': '粘液球', 'minecraft:egg': '鸡蛋', 'minecraft:sugar': '糖', 'minecraft:bucket': '铁桶', 'minecraft:paper': '纸', 'minecraft:book': '书',
    'minecraft:flint': '燧石', 'minecraft:bone': '骨头', 'minecraft:rotten_flesh': '腐肉', 'minecraft:netherite_ingot': '下界合金锭', 'minecraft:copper_ingot': '铜锭',
    'minecraft:amethyst_shard': '紫水晶碎片', 'minecraft:snowball': '雪球', 'minecraft:honey_bottle': '蜂蜜瓶', 'minecraft:potion': '药水', 'minecraft:splash_potion': '喷溅药水'
  };
  var VANILLA_BLOCKS = {
    'minecraft:stone': '石头', 'minecraft:granite': '花岗岩', 'minecraft:diorite': '闪长岩', 'minecraft:andesite': '安山岩', 'minecraft:deepslate': '深板岩',
    'minecraft:cobblestone': '圆石', 'minecraft:dirt': '泥土', 'minecraft:grass_block': '草方块', 'minecraft:sand': '沙子', 'minecraft:gravel': '砂砾',
    'minecraft:oak_log': '橡木原木', 'minecraft:oak_planks': '橡木木板', 'minecraft:glass': '玻璃', 'minecraft:obsidian': '黑曜石', 'minecraft:netherrack': '下界岩',
    'minecraft:iron_block': '铁块', 'minecraft:gold_block': '金块', 'minecraft:diamond_block': '钻石块', 'minecraft:emerald_block': '绿宝石块', 'minecraft:redstone_block': '红石块',
    'minecraft:lapis_block': '青金石块', 'minecraft:coal_ore': '煤矿石', 'minecraft:iron_ore': '铁矿石', 'minecraft:gold_ore': '金矿石', 'minecraft:diamond_ore': '钻石矿石',
    'minecraft:amethyst_block': '紫水晶块', 'minecraft:hay_block': '干草块', 'minecraft:honey_block': '蜂蜜块', 'minecraft:beacon': '信标', 'minecraft:enchanting_table': '附魔台',
    'minecraft:farmland': '耕地', 'minecraft:quartz_block': '石英块', 'minecraft:oak_slab': '橡木台阶', 'minecraft:stone_bricks': '石砖', 'minecraft:white_wool': '白色羊毛'
  };
  var VANILLA_MOBS = {
    'minecraft:zombie': '僵尸', 'minecraft:skeleton': '骷髅', 'minecraft:creeper': '苦力怕', 'minecraft:spider': '蜘蛛', 'minecraft:cave_spider': '洞穴蜘蛛',
    'minecraft:enderman': '末影人', 'minecraft:witch': '女巫', 'minecraft:slime': '史莱姆', 'minecraft:magma_cube': '岩浆怪', 'minecraft:blaze': '烈焰人',
    'minecraft:husk': '尸壳', 'minecraft:drowned': '溺尸', 'minecraft:wither_skeleton': '凋灵骷髅', 'minecraft:phantom': '幻翼', 'minecraft:pillager': '掠夺者',
    'minecraft:ravager': '劫掠兽', 'minecraft:guardian': '守卫者', 'minecraft:pig': '猪', 'minecraft:cow': '牛', 'minecraft:sheep': '羊',
    'minecraft:chicken': '鸡', 'minecraft:villager': '村民', 'minecraft:wolf': '狼', 'minecraft:rabbit': '兔子', 'minecraft:horse': '马',
    'minecraft:fox': '狐狸', 'minecraft:bee': '蜜蜂', 'minecraft:iron_golem': '铁傀儡', 'minecraft:warden': '监守者', 'minecraft:allay': '悦灵',
    'minecraft:polar_bear': '北极熊', 'minecraft:zombified_piglin': '僵尸猪灵', 'minecraft:wither': '凋灵', 'minecraft:ender_dragon': '末影龙',
    'minecraft:panda': '熊猫', 'minecraft:goat': '山羊', 'minecraft:llama': '羊驼', 'minecraft:camel': '骆驼', 'minecraft:sniffer': '嗅探兽',
    'minecraft:evoker': '唤魔者', 'minecraft:vindicator': '卫道士', 'minecraft:shulker': '潜影贝', 'minecraft:ghast': '恶魂', 'minecraft:zoglin': '僵尸疣猪兽'
  };
  var VEXTRA = window.VANILLA_EXTRA || { recipes: {}, chests: {}, entities: {}, mobs: [] };
  var VEXTRA_MOB_LIST = Array.isArray(VEXTRA.mobs) ? VEXTRA.mobs.slice() : [];
  var VEXTRA_MOB_BY_ID = {};
  VEXTRA_MOB_LIST.forEach(function (m) { if (m && m.id) VEXTRA_MOB_BY_ID[m.id] = m; });
  var VEXTRA_RECIPE_IDS = Object.keys(VEXTRA.recipes || {}).sort();
  var VEXTRA_CHEST_IDS = Object.keys(VEXTRA.chests || {}).sort();
  var CHEST_LABELS = {
    'abandoned_camp_common_chest': '废弃营地普通箱', 'abandoned_camp_secret_chest': '废弃营地隐秘箱', 'abandoned_mineshaft': '废弃矿井',
    'ancient_city': '远古城市', 'ancient_city_ice_box': '远古城市冰窖', 'bastion_bridge': '堡垒遗迹桥', 'bastion_hoglin_stable': '堡垒遗迹疣猪兽棚',
    'bastion_other': '堡垒遗迹其他', 'bastion_treasure': '堡垒遗迹藏宝室', 'buried_treasure': '埋藏的宝藏', 'desert_pyramid': '沙漠神殿',
    'end_city_treasure': '末地城宝藏', 'igloo_chest': '雪屋', 'jungle_temple': '丛林神庙', 'jungle_temple_dispenser': '丛林神庙发射器',
    'nether_bridge': '下界要塞', 'pillager_outpost': '掠夺者前哨站', 'ruined_portal': '废弃传送门', 'shipwreck_map': '沉船地图箱',
    'shipwreck_supply': '沉船补给箱', 'shipwreck_treasure': '沉船宝藏箱', 'simple_dungeon': '地牢', 'spawn_bonus_chest': '奖励箱',
    'stronghold_corridor': '要塞走廊', 'stronghold_crossing': '要塞交叉厅', 'stronghold_library': '要塞图书馆',
    'trial_chambers/corridor': '试炼密室走廊', 'trial_chambers/entrance': '试炼密室入口', 'trial_chambers/intersection': '试炼密室交叉口',
    'trial_chambers/intersection_barrel': '试炼密室交叉口木桶', 'trial_chambers/reward': '试炼密室奖励箱', 'trial_chambers/reward_common': '试炼密室普通奖励',
    'trial_chambers/reward_ominous': '试炼密室不祥奖励', 'trial_chambers/reward_ominous_common': '试炼密室不祥普通奖励',
    'trial_chambers/reward_ominous_rare': '试炼密室不祥稀有奖励', 'trial_chambers/reward_ominous_unique': '试炼密室不祥独特奖励',
    'trial_chambers/reward_rare': '试炼密室稀有奖励', 'trial_chambers/reward_unique': '试炼密室独特奖励', 'trial_chambers/supply': '试炼密室补给箱',
    'underwater_ruin_big': '大型水下遗迹', 'underwater_ruin_small': '小型水下遗迹', 'woodland_mansion': '林地府邸',
    'village/village_armorer': '村庄盔甲匠', 'village/village_butcher': '村庄屠夫', 'village/village_cartographer': '村庄制图师',
    'village/village_desert_house': '村庄沙漠住宅', 'village/village_fisher': '村庄渔夫', 'village/village_fletcher': '村庄制箭师',
    'village/village_mason': '村庄石匠', 'village/village_plains_house': '村庄平原住宅', 'village/village_savanna_house': '村庄热带草原住宅',
    'village/village_shepherd': '村庄牧羊人', 'village/village_snowy_house': '村庄雪原住宅', 'village/village_taiga_house': '村庄针叶林住宅',
    'village/village_tannery': '村庄皮匠', 'village/village_temple': '村庄神庙', 'village/village_toolsmith': '村庄工具匠',
    'village/village_weaponsmith': '村庄武器匠'
  };
  var MIXIN_BLOCK_PRESETS = [
    ['stone', '石头'], ['deepslate', '深板岩'], ['cobblestone', '圆石'], ['granite', '花岗岩'], ['diorite', '闪长岩'], ['andesite', '安山岩'],
    ['netherrack', '下界岩'], ['obsidian', '黑曜石'], ['coal_ore', '煤矿石'], ['iron_ore', '铁矿石'], ['diamond_ore', '钻石矿石'],
    ['dirt', '泥土'], ['sand', '沙子'], ['oak_log', '橡木原木'], ['glass', '玻璃']
  ];
  var MIXIN_MOB_PRESETS = [
    ['zombie', '僵尸'], ['skeleton', '骷髅'], ['creeper', '苦力怕'], ['spider', '蜘蛛'], ['enderman', '末影人'], ['slime', '史莱姆'],
    ['blaze', '烈焰人'], ['witch', '女巫'], ['cow', '牛'], ['pig', '猪'], ['sheep', '羊'], ['villager', '村民'], ['wolf', '狼'], ['iron_golem', '铁傀儡'], ['warden', '监守者']
  ];
  var MIXIN_ITEM_PRESETS = [
    { item: 'minecraft:ender_pearl', label: '末影珍珠', max: 64, note: '原版 16' },
    { item: 'minecraft:snowball', label: '雪球', max: 64, note: '原版 16' },
    { item: 'minecraft:egg', label: '鸡蛋', max: 64, note: '原版 16' },
    { item: 'minecraft:honey_bottle', label: '蜂蜜瓶', max: 64, note: '原版 16' },
    { item: 'minecraft:bucket', label: '铁桶', max: 16, note: '原版 1' },
    { item: 'minecraft:potion', label: '药水', max: 16, note: '原版 1' },
    { item: 'minecraft:splash_potion', label: '喷溅药水', max: 16, note: '原版 1' }
  ];
  var DEMO_INGREDIENTS = ['minecraft:stick', 'minecraft:iron_ingot', 'minecraft:gold_ingot', 'minecraft:diamond', 'minecraft:redstone', 'minecraft:apple', 'minecraft:wheat', 'minecraft:oak_planks', 'minecraft:glass', 'minecraft:iron_block', 'minecraft:gold_block', 'minecraft:diamond_block'];

  var LOGO_SVG = '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' +
    '<rect x="0" y="0" width="16" height="5" fill="#67c93f"/>' +
    '<rect x="0" y="0" width="16" height="2" fill="#8be25d"/>' +
    '<rect x="0" y="4" width="16" height="2" fill="#3f8c27"/>' +
    '<rect x="0" y="6" width="16" height="10" fill="#7a5233"/>' +
    '<rect x="0" y="6" width="16" height="1" fill="#5b3a22"/>' +
    '<rect x="2" y="8" width="3" height="2" fill="#6b4429"/>' +
    '<rect x="9" y="9" width="4" height="2" fill="#8c6140"/>' +
    '<rect x="4" y="12" width="4" height="2" fill="#6b4429"/>' +
    '<rect x="11" y="13" width="3" height="2" fill="#5b3a22"/>' +
    '<rect x="1" y="1" width="2" height="1" fill="#a6ef7d"/>' +
    '<rect x="10" y="0" width="2" height="1" fill="#4ea52f"/>' +
    '</svg>';

  // ---------------------------------------------------------------- tiny DOM helpers
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'style') el.setAttribute('style', v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(el, c); }); return; }
    if (child instanceof Node) { el.appendChild(child); return; }
    el.appendChild(document.createTextNode(String(child)));
  }
  function applyTip(el, text) {
    if (!el || !text) return el;
    if (!el.title) el.title = text;
    if (el.querySelectorAll) {
      Array.prototype.forEach.call(el.querySelectorAll('input,select,textarea,button'), function (c) {
        if (!c.title) c.title = text;
      });
    }
    return el;
  }

  function toast(msg, type) {
    var box = document.getElementById('toasts');
    if (!box) return;
    var t = h('div', { class: 'toast' + (type ? ' ' + type : ''), text: msg });
    box.appendChild(t);
    setTimeout(function () {
      t.style.transition = 'opacity .25s';
      t.style.opacity = '0';
      setTimeout(function () { t.remove(); }, 260);
    }, 2800);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('已复制到剪贴板', 'gold'); }, function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('已复制到剪贴板', 'gold'); } catch (e) { toast('复制失败，请手动选择文本', 'error'); }
    ta.remove();
  }

  function debounce(fn, ms) {
    var timer = null;
    return function () {
      var args = arguments, self = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  }

  // ---------------------------------------------------------------- uploads & textures
  function bytesFromBase64(b64) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function readPngFile(file, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error('未选择文件')); return; }
      var nameOk = /\.png$/i.test(file.name || '');
      if (file.type && file.type !== 'image/png' && !nameOk) { reject(new Error('仅支持 PNG 图片')); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('读取文件失败')); };
      reader.onload = function () {
        var bytes = new Uint8Array(reader.result);
        if (!(bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47 && bytes[4] === 0x0D && bytes[5] === 0x0A && bytes[6] === 0x1A && bytes[7] === 0x0A)) {
          reject(new Error('文件不是有效的 PNG（PNG 文件头校验失败）'));
          return;
        }
        var blob = new Blob([bytes], { type: 'image/png' });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('PNG 无法解码，请检查文件是否损坏')); };
        img.onload = function () {
          var w = img.naturalWidth, hh = img.naturalHeight;
          var warn = '';
          if (opts.armorLayer) {
            if (w !== 64 || hh !== 32) warn = '尺寸 ' + w + '×' + hh + '，建议使用 64×32 原版盔甲层贴图';
          } else if (w !== hh) warn = '非正方形贴图（' + w + '×' + hh + '），可能导致显示异常；建议使用 16×16 或 32×32 正方形 PNG';
          else if (w !== 16 && w !== 32 && w !== 64) warn = '尺寸 ' + w + '×' + hh + '，建议 16×16 / 32×32（仍可使用）';
          if (bytes.length > 1024 * 1024) warn = (warn ? warn + '；' : '') + '文件超过 1MB，可能拖慢游戏加载';
          resolve({ name: file.name || 'texture.png', bytes: bytes, url: url, width: w, height: hh, square: w === hh, warn: warn });
        };
        img.src = url;
      };
      reader.readAsArrayBuffer(file);
    });
  }

  function texturePicker(opts) {
    var up = opts.upload || null;
    var tipText = opts.tip || '';
    var root = h('div', { class: 'field' + (opts.cls ? ' ' + opts.cls : '') });
    if (opts.label) root.appendChild(h('label', { class: 'lbl' }, opts.label, opts.required ? h('span', { class: 'opt', text: '（必填）' }) : (opts.optional ? h('span', { class: 'opt', text: '（可选）' }) : null)));
    var row = h('div', { class: 'tex-row' });
    var slot = h('div', { class: 'texture-slot' + (opts.small ? ' small' : ''), tabindex: '0', role: 'button', title: tipText ? tipText + ' · 点击上传 PNG' : '点击上传 PNG' });
    var fileInput = h('input', { type: 'file', accept: 'image/png,.png', style: 'display:none' });
    var info = h('div', { class: 'tex-info' });
    var meta = h('div', { class: 'tex-meta' });
    var btns = h('div', { class: 'tex-btns' });
    var hintEl = (opts.hint && !tipText) ? h('div', { class: 'hint', text: opts.hint }) : null;
    if (tipText) {
      root.title = tipText;
      meta.title = tipText;
    }

    function paint() {
      slot.replaceChildren();
      slot.classList.toggle('warn', !!(up && up.warn));
      if (up) {
        slot.appendChild(h('img', { src: up.url, alt: '贴图预览' }));
        meta.textContent = up.width + '×' + up.height + ' · ' + up.name;
        meta.className = 'tex-meta' + (up.warn ? ' warn' : '');
        btns.replaceChildren();
        btns.appendChild(h('button', { class: 'btn tiny', type: 'button', text: '更换 PNG', onclick: function (e) { e.preventDefault(); choose(); } }));
        if (!opts.required) btns.appendChild(h('button', { class: 'btn tiny danger', type: 'button', text: '移除', onclick: function (e) { e.preventDefault(); up = null; paint(); opts.onChange(null); } }));
      } else {
        slot.appendChild(h('span', { class: 'slot-plus', text: '+' }));
        meta.textContent = '未上传 · 仅支持 PNG';
        meta.className = 'tex-meta';
        btns.replaceChildren();
        btns.appendChild(h('button', { class: 'btn tiny', type: 'button', text: '上传 PNG', onclick: function (e) { e.preventDefault(); choose(); } }));
      }
      info.replaceChildren(meta, btns);
      if (up && up.warn) {
        var w = h('div', { class: 'hint', style: 'color:#ffb0a8', text: up.warn });
        info.appendChild(w);
      }
    }
    function choose() { fileInput.value = ''; fileInput.click(); }
    slot.addEventListener('click', choose);
    slot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      readPngFile(f, { armorLayer: !!opts.armorLayer }).then(function (u) {
        up = u;
        paint();
        opts.onChange(u);
        toast('已上传 ' + u.width + '×' + u.height + ' PNG：' + u.name, u.warn ? 'gold' : '');
      }, function (err) { toast(err.message, 'error'); });
    });
    paint();
    row.appendChild(slot);
    row.appendChild(info);
    root.appendChild(row);
    if (hintEl) root.appendChild(hintEl);
    root.appendChild(fileInput);
    return root;
  }

  // Special blocks: base texture is the side face; optional front/back/top/bottom overrides rotate with the player's placement facing.
  var BLOCK_FACE_KEYS = [
    { key: 'front', label: '正面', dir: 'FRONT', hint: '朝向玩家放置方向（放置后正面朝向玩家）' },
    { key: 'back', label: '背面', dir: 'BACK', hint: '与正面相对（背对玩家）' },
    { key: 'top', label: '顶面', dir: 'UP', hint: '朝上（Y+）' },
    { key: 'bottom', label: '底面', dir: 'DOWN', hint: '朝下（Y-）' }
  ];
  var LEGACY_FACE_KEY_MAP = { top: 'top', bottom: 'bottom', north: 'front', south: 'back' };
  function normalizeFaceTextures(holder, key) {
    var raw = holder[key];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { holder[key] = {}; return holder[key]; }
    var out = {};
    BLOCK_FACE_KEYS.forEach(function (f) {
      if (raw[f.key] && raw[f.key].bytes) out[f.key] = raw[f.key];
    });
    Object.keys(LEGACY_FACE_KEY_MAP).forEach(function (oldKey) {
      var newKey = LEGACY_FACE_KEY_MAP[oldKey];
      if (!out[newKey] && raw[oldKey] && raw[oldKey].bytes) out[newKey] = raw[oldKey];
    });
    holder[key] = out;
    return out;
  }
  function ensureFaceTextures(holder, key) {
    return normalizeFaceTextures(holder, key);
  }
  function uploadBytesMap(map) {
    if (!map || typeof map !== 'object' || Array.isArray(map)) return null;
    var out = {}, any = false;
    BLOCK_FACE_KEYS.forEach(function (f) {
      var u = map[f.key];
      out[f.key] = u && u.bytes ? u.bytes : null;
      if (out[f.key]) any = true;
    });
    return any ? out : null;
  }
  function blockTexturePicker(opts) {
    var faces = ensureFaceTextures(opts.holder, opts.faceKey);
    var wrap = h('div', { class: 'block-tex' + (opts.cls ? ' ' + opts.cls : '') });
    wrap.appendChild(texturePicker({
      label: opts.label, upload: opts.upload, required: true,
      hint: opts.hint || '默认只有侧面贴图；未添加的其他面都会沿用此贴图；也作为物品栏与卡片图标',
      onChange: function (u) { opts.upload = u; if (opts.onBaseChange) opts.onBaseChange(u); }
    }));
    var countEl = h('span', { class: 'face-count' });
    var grid = h('div', { class: 'face-grid' });
    var addRow = h('div', { class: 'face-add-row' });
    var fileInput = h('input', { type: 'file', accept: 'image/png,.png', style: 'display:none' });
    var uploadTarget = null;
    function refreshHeader() {
      var n = 0;
      BLOCK_FACE_KEYS.forEach(function (f) { if (faces[f.key]) n++; });
      countEl.textContent = n ? '已添加 ' + n + '/' + BLOCK_FACE_KEYS.length + ' 个面' : '默认仅侧面';
      countEl.className = 'face-count' + (n ? '' : ' off');
    }
    function choose(faceKey) { uploadTarget = faceKey; fileInput.value = ''; fileInput.click(); }
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f || !uploadTarget) return;
      var faceKey = uploadTarget;
      var face = BLOCK_FACE_KEYS.filter(function (x) { return x.key === faceKey; })[0];
      readPngFile(f).then(function (u) {
        faces[faceKey] = u;
        paintFaces();
        if (opts.onFaceChange) opts.onFaceChange(faceKey, u);
        toast('已添加' + (face ? face.label : '分面') + '贴图 ' + u.width + '×' + u.height + '：' + u.name, u.warn ? 'gold' : '');
      }, function (err) { toast(err.message, 'error'); });
    });
    function paintFaces() {
      refreshHeader();
      grid.replaceChildren();
      addRow.replaceChildren();
      var missing = [];
      BLOCK_FACE_KEYS.forEach(function (face) {
        var u = faces[face.key] || null;
        if (!u) { missing.push(face); return; }
        var cell = h('div', { class: 'face-cell on' });
        cell.appendChild(h('div', { class: 'face-cell-head' },
          h('span', { text: face.label }),
          h('span', { class: 'face-dir', text: face.dir, title: face.hint })));
        var slot = h('div', { class: 'texture-slot small' + (u.warn ? ' warn' : ''), tabindex: '0', role: 'button', title: '点击更换 PNG · ' + face.hint });
        slot.appendChild(h('img', { src: u.url, alt: face.label + '贴图预览' }));
        slot.addEventListener('click', function () { choose(face.key); });
        slot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(face.key); } });
        var info = h('div', { class: 'face-cell-info' });
        info.appendChild(h('div', { class: 'face-meta' + (u.warn ? ' warn' : ''), text: u.width + '×' + u.height, title: u.warn || (u.width + '×' + u.height + ' · ' + u.name) }));
        info.appendChild(h('div', { class: 'face-name', text: u.name, title: u.name }));
        info.appendChild(h('div', { class: 'face-btns' },
          h('button', { class: 'btn tiny', type: 'button', text: '更换', onclick: function (e) { e.preventDefault(); choose(face.key); } }),
          h('button', { class: 'btn tiny danger', type: 'button', text: '移除', title: '移除该分面贴图，恢复沿用侧面贴图', onclick: function (e) {
            e.preventDefault();
            delete faces[face.key];
            paintFaces();
            if (opts.onFaceChange) opts.onFaceChange(face.key, null);
          } })));
        cell.appendChild(h('div', { class: 'face-cell-row' }, slot, info));
        grid.appendChild(cell);
      });
      if (missing.length) {
        addRow.appendChild(h('span', { class: 'face-add-label', text: '添加其他面：' }));
        missing.forEach(function (face) {
          addRow.appendChild(h('button', { class: 'btn tiny', type: 'button', text: '+ ' + face.label, title: face.hint, onclick: function (e) { e.preventDefault(); choose(face.key); } }));
        });
      } else {
        addRow.appendChild(h('span', { class: 'hint', text: '已添加全部可选面（正面 / 背面 / 顶面 / 底面）。' }));
      }
    }
    paintFaces();
    wrap.appendChild(h('div', { class: 'face-tex-panel' },
      h('div', { class: 'face-head' },
        h('span', { class: 'face-title' }, '其他面贴图', countEl),
        h('span', { class: 'hint', text: '默认只有侧面贴图：点击下方按钮可添加正面 / 背面 / 顶面 / 底面，未添加的面都沿用侧面贴图。方块放置时正面朝向玩家，并随玩家朝向旋转。' })),
      grid,
      addRow,
      fileInput));
    return wrap;
  }

  // ---------------------------------------------------------------- form controls
  function numOr(v, d) {
    if (v === '' || v === null || v === undefined) return d;
    var n = Number(v);
    return isFinite(n) ? n : d;
  }

  function textField(label, obj, key, opts) {
    opts = opts || {};
    var input = h('input', { type: 'text', value: obj[key] === undefined || obj[key] === null ? '' : obj[key], placeholder: opts.placeholder || '', list: opts.list || null, spellcheck: 'false', autocomplete: 'off' });
    input.addEventListener('input', function () {
      obj[key] = input.value;
      if (opts.onInput) opts.onInput(input.value);
      schedulePreview();
    });
    if (opts.onInputEl) opts.onInputEl(input);
    var field = h('div', { class: 'field' + (opts.cls ? ' ' + opts.cls : '') },
      label ? h('label', { class: 'lbl' }, label, opts.opt ? h('span', { class: 'opt', text: opts.opt }) : null) : null,
      input,
      (opts.hint && !opts.tip) ? h('div', { class: 'hint', text: opts.hint }) : null);
    if (opts.tip) applyTip(field, opts.tip);
    return field;
  }

  function numField(label, obj, key, opts) {
    opts = opts || {};
    var input = h('input', { type: 'number', value: obj[key] === undefined || obj[key] === null ? '' : obj[key], min: opts.min !== undefined ? opts.min : null, max: opts.max !== undefined ? opts.max : null, step: opts.step || '1', placeholder: opts.placeholder || '' });
    input.addEventListener('input', function () {
      obj[key] = input.value === '' ? '' : Number(input.value);
      if (opts.onInput) opts.onInput(input.value);
      schedulePreview();
    });
    var field = h('div', { class: 'field' + (opts.cls ? ' ' + opts.cls : '') },
      label ? h('label', { class: 'lbl' }, label, opts.opt ? h('span', { class: 'opt', text: opts.opt }) : null) : null,
      input,
      (opts.hint && !opts.tip) ? h('div', { class: 'hint', text: opts.hint }) : null);
    if (opts.tip) applyTip(field, opts.tip);
    return field;
  }

  function selectField(label, obj, key, options, opts) {
    opts = opts || {};
    var sel = h('select');
    options.forEach(function (o) {
      var op = h('option', { value: o.value, text: o.label, disabled: !!o.disabled });
      if (String(obj[key]) === String(o.value)) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () {
      obj[key] = sel.value;
      if (opts.onChange) opts.onChange(sel.value);
      schedulePreview();
    });
    var field = h('div', { class: 'field' + (opts.cls ? ' ' + opts.cls : '') },
      label ? h('label', { class: 'lbl' }, label, opts.opt ? h('span', { class: 'opt', text: opts.opt }) : null) : null,
      sel,
      (opts.hint && !opts.tip) ? h('div', { class: 'hint', text: opts.hint }) : null);
    if (opts.tip) applyTip(field, opts.tip);
    return field;
  }

  function checkField(label, checked, onChange, tip) {
    var cb = h('input', { type: 'checkbox' });
    cb.checked = !!checked;
    if (tip) cb.title = tip;
    cb.addEventListener('change', function () {
      onChange(cb.checked);
      schedulePreview();
    });
    var lab = h('label', { class: 'switch' }, cb, h('span', { text: label }));
    if (tip) lab.title = tip;
    return lab;
  }

  function checkRow(label, obj, key, opts) {
    opts = opts || {};
    var cb = h('input', { type: 'checkbox' });
    cb.checked = !!obj[key];
    cb.addEventListener('change', function () {
      obj[key] = cb.checked;
      if (opts.onChange) opts.onChange(cb.checked);
      schedulePreview();
    });
    var row = h('div', { class: 'check-row' + (opts.noPad ? ' no-pad' : '') },
      h('label', {}, cb, h('span', { text: label })),
      (opts.hint && !opts.tip) ? h('span', { class: 'hint', text: opts.hint }) : null);
    if (opts.tip) applyTip(row, opts.tip);
    return row;
  }

  function makeTagPills(tags) {
    var tagsBox = h('div', { class: 'card-tags' });
    (tags || []).forEach(function (t) {
      if (!t) return;
      tagsBox.appendChild(h('span', { class: 'pill ' + (t[1] || ''), text: t[0] }));
    });
    return tagsBox;
  }

  function card(key, cfg) {
    var isOpen = openCards[key] !== false;
    var details = h('details', { class: 'card' });
    details.dataset.key = key;
    if (isOpen) details.setAttribute('open', '');
    details.addEventListener('toggle', function () { openCards[key] = details.open; });
    var actionsBox = h('div', { class: 'card-actions' });
    (cfg.actions || []).forEach(function (a) {
      if (!a) return;
      if (a instanceof Node) { actionsBox.appendChild(a); return; }
    });
    var iconBox = h('div', { class: 'card-mini-icon' });
    if (cfg.iconUpload) iconBox.appendChild(h('img', { src: cfg.iconUpload.url, alt: '' }));
    else iconBox.appendChild(h('span', { class: 'glyph', text: cfg.glyph || '?' }));
    var tagsBox = makeTagPills(cfg.tags);
    var summary = h('summary', {},
      h('span', { class: 'card-caret' }),
      iconBox,
      h('div', { class: 'card-titles' }, h('div', { class: 'card-name', text: cfg.title || '未命名' }), h('div', { class: 'card-sub', text: cfg.sub || '' })),
      tagsBox,
      actionsBox);
    summary.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.card-actions')) { e.preventDefault(); e.stopPropagation(); }
    });
    details.appendChild(summary);
    details.appendChild(h('div', { class: 'card-body' }, cfg.body));
    return details;
  }

  function iconButton(label, title, onclick, cls) {
    return h('button', { class: 'btn tiny ' + (cls || ''), type: 'button', title: title || label, text: label, onclick: function (e) { e.preventDefault(); e.stopPropagation(); onclick(e); } });
  }

  function emptyState(text, glyph, actionLabel, onAction) {
    var box = h('div', {
      class: 'empty-state clickable', role: 'button', tabindex: '0',
      title: actionLabel ? (actionLabel + '（点击框内任意位置）') : '点击添加',
      onclick: function () { if (onAction) onAction(); },
      onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (onAction) onAction(); } }
    }, h('div', { class: 'big-icon', text: glyph || '+' }), h('div', { text: text }));
    if (actionLabel) box.appendChild(h('div', { class: 'empty-cta', text: '点击框内任意位置' + actionLabel.replace(/^添加/, '添加') }));
    return box;
  }

  // ---------------------------------------------------------------- ids & lookups
  function sanitizeId(s) {
    s = String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^[^a-z]+/, '');
    return s || 'entry';
  }
  function allUsedIds() {
    var set = {};
    S.items.forEach(function (x) { set[String(x.id).trim()] = 1; });
    S.blocks.forEach(function (x) { set[String(x.id).trim()] = 1; });
    S.mobs.forEach(function (x) { set[String(x.id).trim()] = 1; });
    if (S.crop) { set[String(S.crop.id).trim()] = 1; set[String(S.crop.seedsId || (S.crop.id + '_seeds')).trim()] = 1; }
    if (S.container) set[String(S.container.id).trim()] = 1;
    if (S.redstone) set[String(S.redstone.id).trim()] = 1;
    if (S.altar) set[String(S.altar.id).trim()] = 1;
    (S.crafters || []).forEach(function (c) { set[String(c.id).trim()] = 1; });
    (S.rituals || []).forEach(function (rt) { set[String(rt.id).trim()] = 1; });
    S.mobs.forEach(function (m) { if (m.spawnEgg) set[m.id + '_spawn_egg'] = 1; });
    return set;
  }
  function nextId(base) {
    base = sanitizeId(base);
    var used = allUsedIds();
    if (!used[base]) return base;
    for (var i = 2; i < 1000; i++) {
      if (!used[base + '_' + i]) return base + '_' + i;
    }
    return base + '_' + Date.now();
  }
  function nextRecipeId(base) {
    base = sanitizeId(base);
    var used = {};
    S.recipes.forEach(function (r) { used[String(r.id).trim()] = 1; });
    if (!used[base]) return base;
    for (var i = 2; i < 1000; i++) if (!used[base + '_' + i]) return base + '_' + i;
    return base + '_' + Date.now();
  }

  function ourEntries() {
    var ns = S.mod.id || 'mymod';
    var list = [];
    S.items.forEach(function (it) { list.push({ id: ns + ':' + it.id, label: it.name || it.id, upload: it.texture, kind: 'item' }); });
    S.blocks.forEach(function (b) { list.push({ id: ns + ':' + b.id, label: b.name || b.id, upload: b.texture, kind: 'block' }); });
    if (S.crop) list.push({ id: ns + ':' + (S.crop.seedsId || (S.crop.id + '_seeds')), label: S.crop.seedsName || '种子', upload: S.crop.seedsTexture, kind: 'seeds' });
    if (S.container) list.push({ id: ns + ':' + S.container.id, label: S.container.name || S.container.id, upload: S.container.texture, kind: 'block' });
    if (S.redstone) list.push({ id: ns + ':' + S.redstone.id, label: S.redstone.name || S.redstone.id, upload: S.redstone.texture, kind: 'block' });
    if (S.altar) list.push({ id: ns + ':' + S.altar.id, label: S.altar.name || S.altar.id, upload: S.altar.texture, kind: 'block' });
    (S.crafters || []).forEach(function (c) { list.push({ id: ns + ':' + c.id, label: c.name || c.id, upload: c.texture, kind: 'block' }); });
    (S.rituals || []).forEach(function (rt) { list.push({ id: ns + ':' + rt.id, label: rt.name || rt.id, upload: rt.texture, kind: 'block' }); });
    S.mobs.forEach(function (m) { if (m.spawnEgg) list.push({ id: ns + ':' + m.id + '_spawn_egg', label: (m.name || m.id) + ' 刷怪蛋', upload: m.texture, kind: 'egg' }); });
    var seen = {};
    return list.filter(function (e) { if (seen[e.id]) return false; seen[e.id] = 1; return true; });
  }
  function vanillaSpriteNode(id, size) {
    var short = String(id || '').trim();
    if (short.indexOf('minecraft:') === 0) short = short.slice(10);
    var meta = VANILLA_INDEX[short];
    if (!meta) return null;
    size = size || 32;
    var scale = size / VANILLA_CELL;
    var col = meta.i % VANILLA_COLS;
    var row = Math.floor(meta.i / VANILLA_COLS);
    var node = h('span', { class: 'vanilla-icon', 'aria-hidden': 'true' });
    node.style.width = size + 'px';
    node.style.height = size + 'px';
    node.style.backgroundSize = (VANILLA_COLS * VANILLA_CELL * scale) + 'px ' + (VANILLA_ROWS * VANILLA_CELL * scale) + 'px';
    node.style.backgroundPosition = (-(col * VANILLA_CELL * scale)) + 'px ' + (-(row * VANILLA_CELL * scale)) + 'px';
    node.title = 'minecraft:' + short + ' · ' + meta.name;
    return node;
  }
  function lookupIngredient(id) {
    id = String(id || '').trim();
    if (!id) return null;
    var ours = ourEntries();
    for (var i = 0; i < ours.length; i++) if (ours[i].id === id) return { id: id, label: ours[i].label, upload: ours[i].upload, ours: true };
    if (VANILLA_ITEMS[id]) return { id: id, label: VANILLA_ITEMS[id], upload: null, sprite: id.slice(10), ours: false };
    if (VANILLA_BLOCKS[id]) return { id: id, label: VANILLA_BLOCKS[id], upload: null, sprite: id.slice(10), ours: false };
    if (id.indexOf('minecraft:') === 0) {
      var shortV = id.slice(10);
      if (VANILLA_INDEX[shortV]) return { id: id, label: VANILLA_INDEX[shortV].name, upload: null, sprite: shortV, ours: false };
    }
    var short = id.indexOf(':') >= 0 ? id.split(':')[1] : id;
    return { id: id, label: (id.indexOf(':') >= 0 ? (id.split(':')[0] === (S.mod.id || 'mymod') ? '模组物品 ' : '') : '') + short, upload: null, ours: false };
  }
  function ingredientDisplayName(id) {
    var raw = String(id || '').trim();
    if (!raw) return '';
    var info = lookupIngredient(raw);
    if (!info || !info.label) return raw;
    var short = raw.indexOf(':') >= 0 ? raw.split(':')[1] : raw;
    if (info.ours || info.sprite) return info.label;
    if (info.label !== short) return info.label;
    return raw;
  }
  function hashHue(str) {
    var hsh = 0;
    for (var i = 0; i < str.length; i++) hsh = (hsh * 31 + str.charCodeAt(i)) >>> 0;
    return hsh % 360;
  }
  function swatchNode(id, size) {
    var info = lookupIngredient(id);
    var node = h('span', { class: 'ing-swatch' });
    if (size) { node.style.width = size + 'px'; node.style.height = size + 'px'; }
    if (!info) { node.classList.add('empty'); return node; }
    if (info.upload) {
      node.classList.add('has-upload');
      node.appendChild(h('img', { src: info.upload.url, alt: '' }));
    } else if (info.sprite && VANILLA_INDEX[info.sprite]) {
      var outer = size || 26;
      node.classList.add('has-sprite');
      var inner = Math.max(12, outer - 4);
      var sp = vanillaSpriteNode('minecraft:' + info.sprite, inner);
      if (sp) node.appendChild(sp);
      else {
        var hue = hashHue(info.id);
        node.style.background = 'linear-gradient(135deg, hsl(' + hue + ',62%,52%), hsl(' + ((hue + 40) % 360) + ',60%,34%))';
        var shortTxt = info.label.replace(/^.*\s/, '').replace(/[^\u4e00-\u9fa5a-zA-Z]/g, '').slice(0, 1) || info.id.slice(0, 2).toUpperCase();
        node.textContent = shortTxt;
      }
    } else {
      var hue2 = hashHue(info.id);
      node.style.background = 'linear-gradient(135deg, hsl(' + hue2 + ',62%,52%), hsl(' + ((hue2 + 40) % 360) + ',60%,34%))';
      var short2 = info.label.replace(/^.*\s/, '').replace(/[^\u4e00-\u9fa5a-zA-Z]/g, '').slice(0, 1) || info.id.slice(0, 2).toUpperCase();
      node.textContent = short2;
    }
    node.title = info.id + ' · ' + info.label;
    return node;
  }

  // ---------------------------------------------------------------- datalists
  function setDatalist(id, values) {
    var dl = document.getElementById(id);
    if (!dl) return;
    dl.replaceChildren();
    var frag = document.createDocumentFragment();
    var seen = {};
    values.forEach(function (v) {
      var val = typeof v === 'string' ? v : v.value;
      var label = typeof v === 'string' ? null : v.label;
      if (!val || seen[val]) return;
      seen[val] = 1;
      frag.appendChild(h('option', { value: val, label: label || null }));
    });
    dl.appendChild(frag);
  }
  var lastDatalistSig = null;
  function updateDatalists() {
    var ns = S.mod.id || 'mymod';
    var sigParts = [ns];
    function sigEntry(x) { if (x) sigParts.push((x.id || '') + '\u0001' + (x.name || '') + '\u0001' + (x.shape || '')); }
    S.items.forEach(sigEntry);
    S.blocks.forEach(sigEntry);
    if (S.crop) sigParts.push('crop:' + (S.crop.id || '') + ':' + (S.crop.seedsId || '') + ':' + (S.crop.seedsName || ''));
    sigEntry(S.container);
    sigEntry(S.redstone);
    sigEntry(S.altar);
    (S.crafters || []).forEach(sigEntry);
    (S.rituals || []).forEach(sigEntry);
    S.mobs.forEach(function (m) { sigParts.push('mob:' + (m.id || '') + '\u0001' + (m.name || '') + '\u0001' + (m.spawnEgg ? '1' : '0')); });
    var sig = sigParts.join('\u0002');
    if (sig === lastDatalistSig) return;
    lastDatalistSig = sig;
    var ing = [];
    ourEntries().forEach(function (e) { ing.push({ value: e.id, label: e.label }); });
    VANILLA_SEARCH.forEach(function (v) { ing.push({ value: 'minecraft:' + v.id, label: v.name }); });
    Object.keys(VANILLA_ITEMS).forEach(function (id) { ing.push({ value: id, label: VANILLA_ITEMS[id] }); });
    Object.keys(VANILLA_BLOCKS).forEach(function (id) { ing.push({ value: id, label: VANILLA_BLOCKS[id] }); });
    setDatalist('dl-items', ing);
    var blocks = [];
    S.blocks.forEach(function (b) { blocks.push({ value: ns + ':' + b.id, label: b.name || b.id }); });
    if (S.container) blocks.push({ value: ns + ':' + S.container.id, label: S.container.name });
    if (S.redstone) blocks.push({ value: ns + ':' + S.redstone.id, label: S.redstone.name });
    if (S.altar) blocks.push({ value: ns + ':' + S.altar.id, label: S.altar.name });
    (S.crafters || []).forEach(function (c) { blocks.push({ value: ns + ':' + c.id, label: c.name || c.id }); });
    (S.rituals || []).forEach(function (rt) { blocks.push({ value: ns + ':' + rt.id, label: rt.name || rt.id }); });
    Object.keys(VANILLA_BLOCKS).forEach(function (id) { blocks.push({ value: id, label: VANILLA_BLOCKS[id] }); });
    setDatalist('dl-blocks', blocks);
    var mobs = [];
    S.mobs.forEach(function (m) { mobs.push({ value: ns + ':' + m.id, label: m.name || m.id }); });
    Object.keys(VANILLA_MOBS).forEach(function (id) { mobs.push({ value: id, label: VANILLA_MOBS[id] }); });
    setDatalist('dl-mobs', mobs);
    var models = [];
    S.items.forEach(function (it) { models.push('models/item/' + it.id); });
    S.blocks.forEach(function (b) {
      models.push('models/block/' + b.id);
      if (b.shape === 'slab') { models.push('models/block/' + b.id + '_top'); models.push('models/block/' + b.id + '_double'); }
      if (b.shape === 'stairs') { models.push('models/block/' + b.id + '_inner'); models.push('models/block/' + b.id + '_outer'); }
    });
    if (S.redstone) { models.push('models/block/' + S.redstone.id); models.push('models/block/' + S.redstone.id + '_powered'); }
    if (S.container) models.push('models/block/' + S.container.id);
    if (S.altar) models.push('models/block/' + S.altar.id);
    (S.crafters || []).forEach(function (c) { models.push('models/block/' + c.id); });
    (S.rituals || []).forEach(function (rt) { models.push('models/block/' + rt.id); });
    if (S.crop) for (var si = 0; si < 4; si++) models.push('models/block/' + S.crop.id + '_stage' + si);
    S.mobs.forEach(function (m) { if (m.spawnEgg) models.push('models/item/' + m.id + '_spawn_egg'); });
    setDatalist('dl-models', models);
  }

  // ---------------------------------------------------------------- ingredient search (Chinese name / id -> vanilla & mod items)
  var COMMON_VANILLA_IDS = [
    'grass_block', 'dirt', 'stone', 'cobblestone', 'oak_planks', 'oak_log', 'stick', 'torch', 'crafting_table', 'furnace', 'chest',
    'iron_ingot', 'gold_ingot', 'diamond', 'emerald', 'redstone', 'coal', 'charcoal', 'copper_ingot', 'netherite_ingot', 'amethyst_shard',
    'iron_block', 'gold_block', 'diamond_block', 'glass', 'apple', 'bread', 'wheat', 'wheat_seeds', 'carrot', 'potato', 'sugar_cane',
    'oak_slab', 'oak_stairs', 'iron_sword', 'diamond_sword', 'diamond_pickaxe', 'diamond_axe', 'bow', 'arrow', 'shield',
    'book', 'paper', 'leather', 'feather', 'string', 'gunpowder', 'blaze_rod', 'ender_pearl', 'potion', 'golden_apple',
    'redstone_torch', 'repeater', 'comparator', 'hopper', 'obsidian', 'netherrack', 'sand', 'gravel', 'white_wool', 'bucket'
  ];

  function scoreIngredientCandidate(c, rawQ, q, tokens) {
    var nm = c.lowName, sid = c.lowId, fid = c.id.toLowerCase();
    var score = -1;
    if (nm === q || sid === q || fid === q) score = 1400;
    else if (nm.indexOf(q) === 0) score = 1000 - Math.min(80, nm.length - q.length);
    else if (sid.indexOf(q) === 0) score = 900 - Math.min(80, sid.length - q.length);
    else if (nm.indexOf(q) >= 0) score = 760 - Math.min(60, nm.length - q.length);
    else if (sid.indexOf(q) >= 0) score = 650 - Math.min(50, sid.length - q.length);
    else if (fid.indexOf(rawQ) >= 0) score = 560 - Math.min(40, fid.length - rawQ.length);
    if (score < 0 && tokens.length > 1) {
      var hay = nm + ' ' + sid + ' ' + fid;
      var ok = true;
      for (var i = 0; i < tokens.length; i++) { if (hay.indexOf(tokens[i]) < 0) { ok = false; break; } }
      if (ok) {
        score = 340;
        for (var j = 0; j < tokens.length; j++) score += nm.indexOf(tokens[j]) >= 0 ? 45 : 15;
      }
    }
    if (score < 0) return -1;
    if (c.ours) score += 18;
    return score;
  }

  function vanillaRecipeIdSet(type, role) {
    var data = (typeof window !== 'undefined' && window.VANILLA_RECIPES) || null;
    if (!data || !data[type]) return null;
    var list = role === 'out' ? data[type].outputs : data[type].inputs;
    if (!Array.isArray(list)) return null;
    var map = {};
    list.forEach(function (id) { map[id] = 1; });
    return map;
  }

  function ingredientSearchBox(opts) {
    opts = opts || {};
    var candidates = [];
    var vanillaCount = 0;
    var restricted = false;
    var activeId = '';
    var lastMatches = [];
    var resultButtons = {};

    var defaultPlaceholder = '搜索中文名或物品 ID，例如：钻石、木板、红石、diamond_sword…';
    var input = h('input', { type: 'text', placeholder: opts.placeholder || defaultPlaceholder, spellcheck: 'false', autocomplete: 'off' });
    var info = h('div', { class: 'item-search-info' });
    var resultsEl = h('div', { class: 'item-results', role: 'listbox' });
    var clearBtn = h('button', { class: 'btn tiny ghost', type: 'button', text: '清空', title: '清空搜索词' });
    var bar = h('div', { class: 'item-search-bar' },
      h('span', { class: 'search-glyph', text: 'ID' }),
      input, clearBtn);

    function rebuildCandidates() {
      var filter = null;
      if (typeof opts.getVanillaIds === 'function') filter = opts.getVanillaIds();
      else if (opts.vanillaIds) filter = opts.vanillaIds;
      restricted = !!filter;
      candidates = [];
      ourEntries().forEach(function (e) {
        var nm = String(e.label || e.id);
        candidates.push({ id: e.id, short: e.id, name: nm, lowName: nm.toLowerCase(), lowId: e.id.toLowerCase(), ours: true });
      });
      vanillaCount = 0;
      VANILLA_SEARCH.forEach(function (v) {
        if (filter && !filter[v.id]) return;
        vanillaCount++;
        candidates.push({ id: 'minecraft:' + v.id, short: v.id, name: v.name, lowName: v.lowName, lowId: v.lowId, ours: false });
      });
    }

    function highlight() {
      Object.keys(resultButtons).forEach(function (id) {
        resultButtons[id].classList.toggle('active', id === activeId);
      });
    }

    function pick(c) {
      activeId = c.id;
      highlight();
      if (opts.onPick) opts.onPick(c.id);
    }

    function pickHintText() {
      if (typeof opts.getPickHint === 'function') return opts.getPickHint();
      return opts.pickHint || '点击结果填入当前选中格';
    }

    function filterHintText() {
      if (typeof opts.getFilterHint === 'function') return opts.getFilterHint();
      return opts.filterHint || '';
    }

    function renderResults() {
      rebuildCandidates();
      var rawQ = String(input.value || '').trim().toLowerCase();
      var q = rawQ.replace(/^minecraft:/, '').trim();
      var tokens = rawQ.split(/\s+/).filter(Boolean).map(function (t) { return t.replace(/^minecraft:/, ''); }).filter(Boolean);
      var matched = [];
      if (!q) {
        var byId = {};
        var used = {};
        candidates.forEach(function (c) { byId[c.id] = c; if (c.ours) { used[c.id] = 1; matched.push(c); } });
        var vanillaCandidates = candidates.filter(function (c) { return !c.ours; });
        if (restricted && vanillaCandidates.length && vanillaCandidates.length <= 24) {
          vanillaCandidates.forEach(function (c) { if (!used[c.id]) { used[c.id] = 1; matched.push(c); } });
        } else {
          var addedCommon = 0;
          COMMON_VANILLA_IDS.forEach(function (sid) {
            var cid = 'minecraft:' + sid;
            if (byId[cid] && !used[cid]) { used[cid] = 1; matched.push(byId[cid]); addedCommon++; }
          });
          if (restricted && addedCommon < 12) {
            for (var vi = 0; vi < vanillaCandidates.length && addedCommon < 12; vi++) {
              var vc = vanillaCandidates[vi];
              if (!used[vc.id]) { used[vc.id] = 1; matched.push(vc); addedCommon++; }
            }
          }
        }
      } else {
        var scored = [];
        for (var i = 0; i < candidates.length; i++) {
          var c = candidates[i];
          var sc = scoreIngredientCandidate(c, rawQ, q, tokens);
          if (sc >= 0) scored.push({ c: c, score: sc });
        }
        scored.sort(function (a, b) {
          if (b.score !== a.score) return b.score - a.score;
          if (a.c.ours !== b.c.ours) return a.c.ours ? -1 : 1;
          if (a.c.name.length !== b.c.name.length) return a.c.name.length - b.c.name.length;
          return a.c.id < b.c.id ? -1 : (a.c.id > b.c.id ? 1 : 0);
        });
        matched = scored.map(function (x) { return x.c; });
      }
      var total = matched.length;
      lastMatches = matched.slice(0, 72);
      resultButtons = {};
      resultsEl.replaceChildren();
      var fh = filterHintText();
      if (!total) {
        info.textContent = '没有找到匹配「' + input.value.trim() + '」的物品' + (fh ? '（当前仅包含' + fh + '）' : '') + '，试试中文名或英文 ID（可带 minecraft: 前缀）。';
        resultsEl.appendChild(h('div', { class: 'item-search-empty', text: opts.emptyHint || '未找到物品，可检查拼写或直接手动输入完整 ID（部分原版物品不在当前配方类型的可用列表中）。' }));
        return;
      }
      if (!q) {
        info.textContent = fh
          ? '快捷选择（本模组物品优先）· 仅包含' + fh + '（' + vanillaCount + ' 项），可直接用中文名搜索。'
          : '常用材料（本模组物品优先）· 已收录 ' + vanillaCount + ' 个原版物品，可直接用中文名搜索。';
      } else {
        info.textContent = '找到 ' + total + ' 项' + (total > lastMatches.length ? '，显示前 ' + lastMatches.length + ' 项（输入更精确的关键词缩小范围）' : '') + ' · ' + pickHintText();
      }
      lastMatches.forEach(function (c) {
        var b = h('button', { class: 'item-result' + (c.id === activeId ? ' active' : ''), type: 'button', title: c.id + ' · ' + c.name });
        b.dataset.id = c.id;
        b.setAttribute('role', 'option');
        b.appendChild(swatchNode(c.id, 32));
        b.appendChild(h('span', { class: 'item-result-text' },
          h('span', { class: 'item-result-name' }, c.name, c.ours ? h('span', { class: 'item-ours', text: '本模组' }) : null),
          h('span', { class: 'item-result-id', text: c.id })));
        b.appendChild(h('span', { class: 'item-result-plus', text: '+' }));
        b.addEventListener('click', function () { pick(c); });
        resultButtons[c.id] = b;
        resultsEl.appendChild(b);
      });
    }

    input.addEventListener('input', renderResults);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (lastMatches && lastMatches.length) pick(lastMatches[0]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        input.value = '';
        renderResults();
      }
    });
    clearBtn.addEventListener('click', function () {
      input.value = '';
      renderResults();
      input.focus();
    });

    var wrap = h('div', { class: 'item-search' }, bar, info, resultsEl);
    renderResults();
    return {
      el: wrap,
      input: input,
      setActive: function (id) { activeId = String(id || '').trim(); highlight(); },
      refresh: renderResults
    };
  }

  function recipeSearchPanel(r, cfg) {
    var targetSel = h('select', { class: 'recipe-target-select', title: '选择物品 ID 查询要填入的字段' });
    function targetList() { return cfg.getTargets ? cfg.getTargets() : []; }
    function activeTarget() {
      var list = targetList(), active = cfg.getActive();
      for (var i = 0; i < list.length; i++) if (list[i].value === active) return list[i];
      return list[0] || null;
    }
    function filterHintFor(t) {
      if (!t) return '';
      if (!vanillaRecipeIdSet(r.type, t.role === 'out' ? 'out' : 'in')) return '';
      var typeLabel = RECIPE_TYPE_LABEL[r.type] || r.type;
      return '原版' + typeLabel + (t.role === 'out' ? '产物' : '可用材料');
    }
    var searchBox = ingredientSearchBox({
      placeholder: cfg.placeholder,
      getVanillaIds: function () {
        var t = activeTarget();
        if (!t) return null;
        return vanillaRecipeIdSet(r.type, t.role === 'out' ? 'out' : 'in');
      },
      getFilterHint: function () { return filterHintFor(activeTarget()); },
      getPickHint: function () { var t = activeTarget(); return '点击结果填入' + (t ? t.label : '当前字段'); },
      onPick: function (id) { var t = activeTarget(); if (t && cfg.onPick) cfg.onPick(t, id); }
    });
    function refreshTargetOptions() {
      var list = targetList(), active = cfg.getActive();
      targetSel.replaceChildren();
      list.forEach(function (t) {
        var op = h('option', { value: t.value, text: t.label });
        if (t.value === active) op.selected = true;
        targetSel.appendChild(op);
      });
      targetSel.value = active;
    }
    targetSel.addEventListener('change', function () {
      if (cfg.setActive) cfg.setActive(targetSel.value);
      searchBox.setActive(cfg.getValue ? cfg.getValue(cfg.getActive()) : '');
      searchBox.refresh();
      if (cfg.onTargetChange) cfg.onTargetChange();
    });
    var bar = h('div', { class: 'recipe-search-target' },
      h('label', { class: 'lbl', text: '填入目标' }),
      targetSel,
      h('span', { class: 'hint', text: '点击结果或按 Enter 填入所选字段' }));
    var el = h('div', { class: 'recipe-search' }, bar, searchBox.el);
    return {
      el: el,
      sync: function () {
        refreshTargetOptions();
        searchBox.setActive(cfg.getValue ? cfg.getValue(cfg.getActive()) : '');
        searchBox.refresh();
      },
      setActive: function (id) { searchBox.setActive(id); },
      refresh: function () { searchBox.refresh(); }
    };
  }

  // ---------------------------------------------------------------- state -> generator config
  function deriveShapedN(cells, cols, rows) {
    cells = cells || [];
    cols = Math.max(1, cols || 3);
    rows = Math.max(1, rows || 3);
    var arr = [];
    for (var idx = 0; idx < cols * rows; idx++) arr.push(String(cells[idx] || '').trim());
    var minR = rows, maxR = -1, minC = cols, maxC = -1;
    for (var i = 0; i < cols * rows; i++) {
      if (!arr[i]) continue;
      var r0 = Math.floor(i / cols), c0 = i % cols;
      if (r0 < minR) minR = r0; if (r0 > maxR) maxR = r0;
      if (c0 < minC) minC = c0; if (c0 > maxC) maxC = c0;
    }
    if (maxR < 0) return { pattern: [], key: {}, symbols: {}, mapping: [] };
    var key = {}, symbols = {}, mapping = [];
    var nextChar = 65;
    var pattern = [];
    for (var rr = minR; rr <= maxR; rr++) {
      var row = '';
      for (var cc = minC; cc <= maxC; cc++) {
        var val = arr[rr * cols + cc];
        if (!val) { row += ' '; continue; }
        if (!symbols[val]) {
          var ch = String.fromCharCode(nextChar++);
          symbols[val] = ch;
          key[ch] = val;
          mapping.push([ch, val]);
        }
        row += symbols[val];
      }
      pattern.push(row);
    }
    return { pattern: pattern, key: key, symbols: symbols, mapping: mapping };
  }
  function deriveShaped(cells) { return deriveShapedN(cells, 3, 3); }
  function findCrafter(id) {
    var list = S.crafters || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].id || '').trim() === String(id || '').trim()) return list[i];
    return null;
  }
  function crafterKind(c) {
    return c && c.kind === 'furnace' ? 'furnace' : 'crafting';
  }
  function crafterKindLabel(c) {
    return crafterKind(c) === 'furnace' ? '熔炉' : '合成台';
  }
  function crafterBurnSpeed(c) {
    var v = c && c.burnSpeed !== undefined && c.burnSpeed !== null && c.burnSpeed !== '' ? Number(c.burnSpeed) : 1;
    return isFinite(v) && v > 0 ? v : 1;
  }
  function crafterDims(c) {
    if (crafterKind(c) === 'furnace') return { cols: 1, rows: 1 };
    return { cols: Math.max(1, Math.min(6, Math.round(numOr(c && c.cols, 3)))), rows: Math.max(1, Math.min(5, Math.round(numOr(c && c.rows, 3)))) };
  }
  function crafterInheritsRecipes(c) {
    if (!c) return false;
    if (c.inheritRecipes !== undefined && c.inheritRecipes !== null) return !!c.inheritRecipes;
    return !!c.inheritVanilla;
  }
  var RECIPE_SINGLE_TYPES = { crafting_shapeless: 1, smelting: 1, blasting: 1, smoking: 1, stonecutting: 1 };
  function recipeInterfaceKey(r, key) {
    if (key) return key;
    if (r && r.type === 'station') return 'station:' + String(r.station || '').trim();
    return String((r && r.type) || 'crafting_shaped');
  }
  function ensureRecipeContainers(r) {
    if (!r.grids || typeof r.grids !== 'object' || Array.isArray(r.grids)) r.grids = {};
    if (!r.gridMeta || typeof r.gridMeta !== 'object' || Array.isArray(r.gridMeta)) r.gridMeta = {};
  }
  function remapRecipeCells(arr, oldCols, oldRows, newCols, newRows) {
    arr = Array.isArray(arr) ? arr : [];
    oldCols = Math.max(1, Math.round(numOr(oldCols, 1)));
    oldRows = Math.max(1, Math.round(numOr(oldRows, 1)));
    newCols = Math.max(1, Math.round(numOr(newCols, 1)));
    newRows = Math.max(1, Math.round(numOr(newRows, 1)));
    var n = newCols * newRows;
    var out = [];
    if (arr.length !== oldCols * oldRows) {
      for (var i = 0; i < n; i++) out.push(String(arr[i] || ''));
      return out;
    }
    for (var rr = 0; rr < newRows; rr++) {
      for (var cc = 0; cc < newCols; cc++) {
        var v = '';
        if (rr < oldRows && cc < oldCols) v = arr[rr * oldCols + cc] || '';
        out.push(String(v));
      }
    }
    return out;
  }
  function legacyCellsForDims(r, cols, rows) {
    var old = Array.isArray(r.cells) ? r.cells : [];
    var n = cols * rows;
    if (old.length === n) return old.slice();
    var oc = Math.max(1, Math.round(numOr(r._cols, old.length === 9 ? 3 : cols)));
    var or = Math.max(1, Math.round(numOr(r._rows, old.length ? Math.ceil(old.length / oc) : rows)));
    if (old.length === oc * or) return remapRecipeCells(old, oc, or, cols, rows);
    var out = [];
    for (var i = 0; i < n; i++) out.push(String(old[i] || ''));
    return out;
  }
  function recipeGridDims(r, key) {
    var k = key || recipeInterfaceKey(r);
    if (k === 'crafting_shaped') return { cols: 3, rows: 3 };
    if (k.indexOf('station:') === 0) {
      var cid = k.slice('station:'.length);
      var c = findCrafter(cid);
      if (c) return crafterDims(c);
      var meta = r && r.gridMeta && r.gridMeta[k];
      if (meta) {
        return {
          cols: Math.max(1, Math.min(6, Math.round(numOr(meta.cols, 3)))),
          rows: Math.max(1, Math.min(5, Math.round(numOr(meta.rows, 3))))
        };
      }
      return {
        cols: Math.max(1, Math.min(6, Math.round(numOr(r && r._cols, 3)))),
        rows: Math.max(1, Math.min(5, Math.round(numOr(r && r._rows, 3))))
      };
    }
    return { cols: 1, rows: 1 };
  }
  function ensureRecipeGrid(r, key, forceEmpty) {
    ensureRecipeContainers(r);
    var activeKey = recipeInterfaceKey(r);
    var k = key || activeKey;
    var dims = recipeGridDims(r, k);
    var n = dims.cols * dims.rows;
    var arr = r.grids[k];
    var meta = r.gridMeta[k];
    if (!Array.isArray(arr)) {
      if (!forceEmpty && k === activeKey) {
        if (k === 'crafting_shapeless') {
          var ing = Array.isArray(r.ingredients) ? r.ingredients : [];
          arr = [String(ing[0] || '')];
        } else if (RECIPE_SINGLE_TYPES[k]) {
          arr = [String(r.ingredient || '')];
        } else if (k === 'crafting_shaped') {
          arr = legacyCellsForDims(r, 3, 3);
        } else if (k.indexOf('station:') === 0) {
          arr = legacyCellsForDims(r, dims.cols, dims.rows);
        } else {
          arr = [];
          for (var i0 = 0; i0 < n; i0++) arr.push('');
        }
      } else {
        arr = [];
        for (var i1 = 0; i1 < n; i1++) arr.push('');
      }
      if (arr.length !== n) {
        var fixed = [];
        for (var i2 = 0; i2 < n; i2++) fixed.push(String(arr[i2] || ''));
        arr = fixed;
      }
      r.grids[k] = arr;
      r.gridMeta[k] = { cols: dims.cols, rows: dims.rows };
      return arr;
    }
    var prevCols = Math.max(1, Math.round(numOr(meta && meta.cols, dims.cols)));
    var prevRows = Math.max(1, Math.round(numOr(meta && meta.rows, dims.rows)));
    if (arr.length !== n || prevCols !== dims.cols || prevRows !== dims.rows) {
      arr = remapRecipeCells(arr, prevCols, prevRows, dims.cols, dims.rows);
    }
    r.grids[k] = arr;
    r.gridMeta[k] = { cols: dims.cols, rows: dims.rows };
    return arr;
  }
  function syncRecipeLegacy(r) {
    var k = recipeInterfaceKey(r);
    if (k.indexOf('station:') === 0 && !findCrafter(r.station) && !(r.grids && Array.isArray(r.grids[k]))) return;
    var arr = ensureRecipeGrid(r, k);
    var dims = recipeGridDims(r, k);
    r._cols = dims.cols;
    r._rows = dims.rows;
    if (k === 'crafting_shaped' || k.indexOf('station:') === 0) {
      r.cells = arr.slice();
    } else if (k === 'crafting_shapeless') {
      r.ingredients = [String(arr[0] || '')];
    } else {
      r.ingredient = String(arr[0] || '');
    }
  }
  function fitStationCells(r, c) {
    var cid = String((c && c.id) || r.station || '').trim();
    var key = 'station:' + cid;
    ensureRecipeGrid(r, key);
    if (recipeInterfaceKey(r) === key) syncRecipeLegacy(r);
  }
  function renameStationGrid(r, oldId, newId) {
    var oldKey = 'station:' + String(oldId || '').trim();
    var newKey = 'station:' + String(newId || '').trim();
    if (!r || oldKey === newKey) return;
    ensureRecipeContainers(r);
    if (Object.prototype.hasOwnProperty.call(r.grids, oldKey)) {
      if (!Object.prototype.hasOwnProperty.call(r.grids, newKey)) r.grids[newKey] = r.grids[oldKey];
      delete r.grids[oldKey];
    }
    if (Object.prototype.hasOwnProperty.call(r.gridMeta, oldKey)) {
      if (!Object.prototype.hasOwnProperty.call(r.gridMeta, newKey)) r.gridMeta[newKey] = r.gridMeta[oldKey];
      delete r.gridMeta[oldKey];
    }
  }
  function revertStationRecipeToShaped(r, stationId) {
    var oldKey = 'station:' + String(stationId || '').trim();
    ensureRecipeContainers(r);
    var stArr = Array.isArray(r.grids[oldKey]) ? r.grids[oldKey].slice() : (Array.isArray(r.cells) ? r.cells.slice() : []);
    var stMeta = r.gridMeta[oldKey] || null;
    var oldCols = Math.max(1, Math.round(numOr(stMeta && stMeta.cols, r._cols || 3)));
    var oldRows = Math.max(1, Math.round(numOr(stMeta && stMeta.rows, r._rows || Math.ceil(stArr.length / oldCols) || 3)));
    r.type = 'crafting_shaped';
    delete r.station;
    var shaped = r.grids['crafting_shaped'];
    var shapedHas = Array.isArray(shaped) && shaped.some(function (v) { return String(v || '').trim(); });
    if (!shapedHas && stArr.length) {
      r.grids['crafting_shaped'] = remapRecipeCells(stArr, oldCols, oldRows, 3, 3);
      r.gridMeta['crafting_shaped'] = { cols: 3, rows: 3 };
    } else {
      ensureRecipeGrid(r, 'crafting_shaped', !shaped);
    }
    syncRecipeLegacy(r);
  }
  function syncCrafterRecipes(c) {
    var cid = String(c && c.id || '').trim();
    S.recipes.forEach(function (r) {
      if (r.type === 'station' && String(r.station || '').trim() === cid) fitStationCells(r, c);
    });
    if (recipeListEl) renderRecipes();
  }

  // ---------------------------------------------------------------- vanilla tweaks helpers
  function vanillaMobShort(id) { var s = String(id || '').trim(); if (s.indexOf('minecraft:') === 0) s = s.slice(10); return s; }
  function vanillaMobFullId(id) { var s = vanillaMobShort(id); return s ? 'minecraft:' + s : ''; }
  function vanillaRecipeKey(id) { var s = String(id || '').trim(); if (s.indexOf('minecraft:') === 0) s = s.slice(10); return s; }
  function vanillaChestKey(id) {
    var s = String(id || '').trim();
    if (s.indexOf('minecraft:chests/') === 0) s = s.slice('minecraft:chests/'.length);
    else if (s.indexOf('chests/') === 0) s = s.slice('chests/'.length);
    else if (s.indexOf('minecraft:') === 0) s = s.slice(10);
    return s;
  }
  function defaultGenerationRange(dim) {
    if (dim === 'nether' || dim === 'end') return { minY: 0, maxY: 128 };
    return { minY: -64, maxY: 64 };
  }
  function defaultNaturalGeneration() {
    var r = defaultGenerationRange('overworld');
    return { enabled: false, dimension: 'overworld', veinSize: 9, veinsPerChunk: 4, minY: r.minY, maxY: r.maxY, discardChance: 0 };
  }
  function normalizeNaturalGeneration(ng) {
    var d = defaultNaturalGeneration();
    if (!ng || typeof ng !== 'object') return d;
    var dim = Gen.VANILLA_DIMENSIONS[ng.dimension] ? ng.dimension : 'overworld';
    return {
      enabled: !!ng.enabled, dimension: dim,
      veinSize: ng.veinSize === undefined || ng.veinSize === null ? d.veinSize : ng.veinSize,
      veinsPerChunk: ng.veinsPerChunk === undefined || ng.veinsPerChunk === null ? d.veinsPerChunk : ng.veinsPerChunk,
      minY: ng.minY === undefined || ng.minY === null ? defaultGenerationRange(dim).minY : ng.minY,
      maxY: ng.maxY === undefined || ng.maxY === null ? defaultGenerationRange(dim).maxY : ng.maxY,
      discardChance: ng.discardChance === undefined || ng.discardChance === null ? 0 : ng.discardChance
    };
  }
  function normalizeVanillaMob(vm) {
    var o = {
      _key: (vm && vm._key) || nk(),
      id: vm && vm.id ? vanillaMobFullId(vm.id) : 'minecraft:zombie',
      health: vm && vm.health !== undefined && vm.health !== null ? vm.health : '',
      behavior: vm && vm.behavior ? vm.behavior : 'keep',
      variant: vm && vm.variant ? String(vm.variant) : '',
      dropsMode: vm && vm.dropsMode ? vm.dropsMode : 'keep',
      removeItems: Array.isArray(vm && vm.removeItems) ? vm.removeItems.slice() : [],
      drops: Array.isArray(vm && vm.drops) ? vm.drops.map(function (d) { return { item: (d && d.item) || '', min: d && d.min !== undefined ? d.min : 1, max: d && d.max !== undefined ? d.max : 1, probability: d && d.probability !== undefined && d.probability !== null ? d.probability : 1 }; }) : []
    };
    if (!VEXTRA_MOB_BY_ID[vanillaMobShort(o.id)]) o.id = VEXTRA_MOB_LIST.length ? 'minecraft:' + VEXTRA_MOB_LIST[0].id : 'minecraft:zombie';
    var vmeta = Gen.VANILLA_MOB_VARIANTS[vanillaMobShort(o.id)];
    if (!vmeta && o.variant) o.variant = '';
    if (vmeta && o.variant && !vmeta.values.some(function (v) { return v[0] === o.variant; })) o.variant = '';
    if (['keep', 'passive', 'neutral', 'hostile'].indexOf(o.behavior) < 0) o.behavior = 'keep';
    if (['keep', 'edit', 'replace'].indexOf(o.dropsMode) < 0) o.dropsMode = 'keep';
    return o;
  }
  function normalizeVanillaRecipe(vr) {
    return {
      _key: (vr && vr._key) || nk(),
      recipeId: vr && vr.recipeId ? String(vr.recipeId) : '',
      action: vr && vr.action === 'modify' ? 'modify' : 'disable',
      setResult: !!(vr && vr.setResult),
      resultId: vr && vr.resultId ? String(vr.resultId) : '',
      resultCount: vr && vr.resultCount !== undefined && vr.resultCount !== null ? vr.resultCount : '',
      replacements: Array.isArray(vr && vr.replacements) ? vr.replacements.map(function (rp) { return { from: (rp && rp.from) || '', to: (rp && rp.to) || '' }; }) : []
    };
  }
  function normalizeChestLoot(cl) {
    var table = cl && cl.table ? vanillaChestKey(cl.table) : '';
    if (!VEXTRA.chests[table]) table = VEXTRA_CHEST_IDS.length ? VEXTRA_CHEST_IDS[0] : '';
    return {
      _key: (cl && cl._key) || nk(), table: table, mode: cl && cl.mode === 'replace' ? 'replace' : 'edit',
      removeItems: Array.isArray(cl && cl.removeItems) ? cl.removeItems.slice() : [],
      drops: Array.isArray(cl && cl.drops) ? cl.drops.map(function (d) { return { item: (d && d.item) || '', min: d && d.min !== undefined ? d.min : 1, max: d && d.max !== undefined ? d.max : 1, probability: d && d.probability !== undefined && d.probability !== null ? d.probability : 1 }; }) : []
    };
  }
  function vanillaCount() {
    return (S.vanillaMobs || []).length + (S.vanillaRecipes || []).length + (S.chestLoot || []).length;
  }
  function vanillaBehaviorLabel(v) {
    return { keep: '不修改', passive: '被动', neutral: '中立', hostile: '敌对' }[v] || '不修改';
  }
  function vanillaRecipeTypeLabel(type) {
    var map = {
      crafting_shaped: '工作台·有序', crafting_shapeless: '工作台·无序', crafting_transmute: '合成转换', crafting_imbue: '合成注魔', crafting_dye: '合成染色',
      crafting_decorated_pot: '饰纹陶罐', crafting_special_bannerduplicate: '旗帜复制', crafting_special_bookcloning: '成书复制',
      crafting_special_firework_rocket: '烟花火箭', crafting_special_firework_star: '烟花之星', crafting_special_firework_star_fade: '烟花淡化',
      crafting_special_mapextending: '地图扩展', crafting_special_repairitem: '物品修复', crafting_special_shielddecoration: '盾牌装饰',
      smelting: '熔炉', blasting: '高炉', smoking: '烟熏炉', campfire_cooking: '营火', stonecutting: '切石机',
      smithing_transform: '锻造转换', smithing_trim: '锻造纹饰', brewing: '酿造'
    };
    var key = String(type || '').replace(/^minecraft:/, '');
    return map[key] || key || '未知类型';
  }
  function vanillaRecipeOutputId(rec) {
    if (rec && rec.result && typeof rec.result === 'object' && rec.result.id) return rec.result.id;
    if (rec && rec.output && typeof rec.output === 'object' && rec.output.id) return rec.output.id;
    return '';
  }
  function vanillaItemName(id) {
    if (!id) return '';
    var short = String(id).replace(/^minecraft:/, '');
    return (VANILLA_INDEX[short] && VANILLA_INDEX[short].name) || String(id);
  }
  function vanillaChestLabel(key) { return CHEST_LABELS[key] || key; }
  function vanillaMobLabel(shortId) {
    var m = VEXTRA_MOB_BY_ID[shortId];
    if (!m) return shortId;
    return (m.zh ? m.zh + ' ' : '') + (m.en || m.id) + '（' + m.id + '）';
  }
  function vanillaRecipeOptionLabel(rid) {
    var rec = VEXTRA.recipes[rid] || {};
    var out = vanillaRecipeOutputId(rec);
    return rid + ' · ' + vanillaRecipeTypeLabel(rec.type) + (out ? ' · ' + vanillaItemName(out) : '');
  }
  function vanillaDropsForConfig(list) {
    return (list || []).filter(function (d) { return d && d.item && String(d.item).trim(); }).map(function (d) {
      var chance = d.probability === undefined || d.probability === null || d.probability === '' ? 1 : Number(d.probability);
      return { item: String(d.item).trim(), min: numOr(d.min, 1), max: numOr(d.max, 1), probability: chance };
    });
  }
  function vanillaRemoveItemsForConfig(list) {
    return (list || []).map(function (s) { return String(s || '').trim(); }).filter(Boolean);
  }

  function buildConfig() {
    var mod = S.mod;
    var cfg = {
      mod: {
        id: String(mod.id || '').trim(), name: String(mod.name || '').trim(), version: String(mod.version || '').trim(), package: String(mod.package || '').trim(),
        authors: String(mod.authors || '').split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean),
        description: mod.description || '', license: String(mod.license || '').trim() || 'MIT',
        icon: mod.icon ? mod.icon.bytes : null
      },
      items: S.items.map(function (it) {
        var isTool = it.kind === 'tool';
        var isArmor = it.kind === 'armor';
        var props = isTool ? (Array.isArray(it.properties) ? it.properties : []).map(function (p) {
          if (!p || typeof p !== 'object') return null;
          var o = { type: p.type };
          if (p.type === 'sword') { o.sweep = p.sweep !== false; o.tridentThrow = !!p.tridentThrow; }
          else if (p.type === 'pickaxe') o.harvestTier = Gen.HARVEST_TIERS[p.harvestTier] ? p.harvestTier : 'diamond';
          else if (p.type === 'axe') o.disableShield = p.disableShield !== false;
          else if (p.type === 'shovel') o.flattenGrass = p.flattenGrass !== false;
          else if (p.type === 'hoe') o.tillSoil = p.tillSoil !== false;
          return o;
        }).filter(Boolean) : undefined;
        return {
          id: String(it.id || '').trim(), name: it.name || '', kind: it.kind, texture: it.texture ? it.texture.bytes : null,
          stackSize: numOr(it.stackSize, 64), rarity: it.rarity, fireproof: !!it.fireproof,
          nutrition: numOr(it.nutrition, 4), saturation: numOr(it.saturation, 2), eatSeconds: numOr(it.eatSeconds, 1.6), alwaysEat: !!it.alwaysEat,
          effects: (it.effects || []).map(function (ef) { return { effect: ef.effect, duration: numOr(ef.duration, 5), amplifier: numOr(ef.amplifier, 0), probability: ef.probability === '' || ef.probability === undefined ? 1 : Number(ef.probability) }; }),
          durability: (isTool || isArmor) && it.durability !== '' && it.durability !== undefined && it.durability !== null ? Number(it.durability) : undefined,
          unbreakable: !!it.unbreakable,
          attackDamage: it.attackDamage === '' || it.attackDamage === undefined || it.attackDamage === null ? undefined : Number(it.attackDamage),
          attackSpeed: it.attackSpeed === '' || it.attackSpeed === undefined || it.attackSpeed === null ? undefined : Number(it.attackSpeed),
          properties: props,
          enchantments: (isTool || isArmor) && Array.isArray(it.enchantments) ? it.enchantments.slice() : undefined,
          slot: it.slot, armorMaterial: it.armorMaterial,
          wornTexture: isArmor ? (it.wornTexture ? it.wornTexture.bytes : null) : undefined
        };
      }),
      blocks: S.blocks.map(function (b) {
        var ng = b.naturalGeneration || {};
        var out = {
          id: String(b.id || '').trim(), name: b.name || '', shape: b.shape, texture: b.texture ? b.texture.bytes : null,
          hardness: numOr(b.hardness, 3), resistance: b.resistance === '' || b.resistance === undefined ? numOr(b.hardness, 3) : Number(b.resistance),
          sound: b.sound, light: numOr(b.light, 0), requiresTool: !!b.requiresTool, toolType: b.toolType, tier: b.tier,
          drops: { mode: b.drops.mode || 'self', item: String(b.drops.item || '').trim(), count: numOr(b.drops.count, 1) }
        };
        if (ng.enabled) {
          var wgDim = ng.dimension || 'overworld';
          var wgRange = defaultGenerationRange(wgDim);
          out.naturalGeneration = {
            enabled: true, dimension: wgDim,
            veinSize: numOr(ng.veinSize, 9), veinsPerChunk: numOr(ng.veinsPerChunk, 4),
            minY: ng.minY === '' || ng.minY === undefined ? wgRange.minY : Number(ng.minY),
            maxY: ng.maxY === '' || ng.maxY === undefined ? wgRange.maxY : Number(ng.maxY),
            discardChance: ng.discardChance === '' || ng.discardChance === undefined ? 0 : Number(ng.discardChance)
          };
        }
        return out;
      }),
      recipes: S.recipes.map(function (r) {
        var res = { id: String((r.result && r.result.id) || '').trim(), count: numOr(r.result && r.result.count, 1) };
        var o = { id: String(r.id || '').trim(), type: r.type, result: res };
        if (r.type === 'crafting_shaped') {
          var d = deriveShaped(ensureRecipeGrid(r, 'crafting_shaped'));
          o.pattern = d.pattern; o.key = d.key;
        } else if (r.type === 'station') {
          var stKey = 'station:' + String(r.station || '').trim();
          var stCells = ensureRecipeGrid(r, stKey);
          var stCrafter = findCrafter(r.station);
          o.type = 'station';
          o.station = String(r.station || '').trim();
          if (crafterKind(stCrafter) === 'furnace') {
            o.ingredient = String(stCells[0] || '').trim();
          } else {
            var dims = recipeGridDims(r, stKey);
            var ds = deriveShapedN(stCells, dims.cols, dims.rows);
            o.pattern = ds.pattern; o.key = ds.key;
          }
        } else if (r.type === 'crafting_shapeless') {
          o.ingredients = ensureRecipeGrid(r, 'crafting_shapeless').map(function (s) { return String(s || '').trim(); }).filter(Boolean);
        } else if (r.type === 'stonecutting') {
          o.ingredient = String(ensureRecipeGrid(r, 'stonecutting')[0] || '').trim();
        } else {
          o.ingredient = String(ensureRecipeGrid(r, r.type)[0] || '').trim();
          if (r.cookingtime !== '' && r.cookingtime !== undefined) o.cookingtime = Number(r.cookingtime);
          if (r.experience !== '' && r.experience !== undefined) o.experience = Number(r.experience);
        }
        if (r.group) o.group = String(r.group).trim();
        return o;
      }),
      mobs: S.mobs.map(function (m) {
        var ns = m.naturalSpawn || {};
        var ag = m.aggro || {};
        var mo = {
          id: String(m.id || '').trim(), name: m.name || '', model: m.model, behavior: m.behavior, texture: m.texture ? m.texture.bytes : null,
          health: numOr(m.health, 20), damage: numOr(m.damage, 0), speed: numOr(m.speed, 0.25), followRange: numOr(m.followRange, 16),
          burnsInSunlight: !!m.burnsInSunlight, size: numOr(m.size, 2),
          drops: (m.drops || []).filter(function (d) { return d.item && String(d.item).trim(); }).map(function (d) {
            var chance = d.probability === undefined || d.probability === null || d.probability === '' ? 1 : Number(d.probability);
            return { item: String(d.item).trim(), min: numOr(d.min, 1), max: numOr(d.max, 1), probability: chance };
          }),
          xp: numOr(m.xp, 0), spawnEgg: !!m.spawnEgg,
          naturalSpawn: { enabled: !!ns.enabled, weight: numOr(ns.weight, 10), minGroup: numOr(ns.minGroup, 1), maxGroup: numOr(ns.maxGroup, 2) }
        };
        if (m.behavior === 'neutral') {
          mo.aggro = {
            onHurt: ag.onHurt !== false,
            onNearbyHurt: !!ag.onNearbyHurt,
            nearbyRadius: Math.max(1, Math.min(32, numOr(ag.nearbyRadius, 8))),
            equipmentTrigger: !!ag.equipmentTrigger,
            equipmentSlot: ['head', 'chest', 'legs', 'feet', 'mainhand'].indexOf(ag.equipmentSlot) >= 0 ? ag.equipmentSlot : 'head',
            equipmentItem: String(ag.equipmentItem || '').trim()
          };
        }
        return mo;
      }),
      container: S.container ? {
        id: String(S.container.id || '').trim(), name: S.container.name || '', texture: S.container.texture ? S.container.texture.bytes : null,
        faceTextures: uploadBytesMap(S.container.faceTextures),
        rows: S.container.rows === '' || S.container.rows === null || S.container.rows === undefined ? 3 : Number(S.container.rows),
        hardness: numOr(S.container.hardness, 2.5), resistance: numOr(S.container.resistance, 2.5), sound: S.container.sound
      } : null,
      redstone: S.redstone ? {
        id: String(S.redstone.id || '').trim(), name: S.redstone.name || '', texture: S.redstone.texture ? S.redstone.texture.bytes : null,
        faceTextures: uploadBytesMap(S.redstone.faceTextures),
        texturePowered: S.redstone.texturePowered ? S.redstone.texturePowered.bytes : null,
        faceTexturesPowered: uploadBytesMap(S.redstone.faceTexturesPowered),
        hardness: numOr(S.redstone.hardness, 3), resistance: numOr(S.redstone.resistance, 3), sound: S.redstone.sound
      } : null,
      crop: S.crop ? {
        id: String(S.crop.id || '').trim(), name: S.crop.name || '', seedsId: String(S.crop.seedsId || '').trim(), seedsName: S.crop.seedsName || '',
        seedsTexture: S.crop.seedsTexture ? S.crop.seedsTexture.bytes : null,
        textures: (S.crop.textures || []).map(function (t) { return t ? t.bytes : null; }),
        product: String(S.crop.product || '').trim(), hardness: numOr(S.crop.hardness, 0), sound: S.crop.sound
      } : null,
      altar: S.altar ? {
        id: String(S.altar.id || '').trim(), name: S.altar.name || '', texture: S.altar.texture ? S.altar.texture.bytes : null,
        faceTextures: uploadBytesMap(S.altar.faceTextures),
        requiredBlock: String(S.altar.requiredBlock || '').trim(), effect: S.altar.effect, duration: numOr(S.altar.duration, 10), amplifier: numOr(S.altar.amplifier, 0),
        particle: S.altar.particle, activationSound: S.altar.activationSound,
        hardness: numOr(S.altar.hardness, 3.5), resistance: numOr(S.altar.resistance, 3.5), sound: S.altar.sound
      } : null,
      crafters: (S.crafters || []).map(function (c) {
        var cd = crafterDims(c);
        var kind = crafterKind(c);
        var burnRaw = c.burnSpeed === undefined || c.burnSpeed === null || c.burnSpeed === '' ? 1 : Number(c.burnSpeed);
        return {
          id: String(c.id || '').trim(), name: c.name || '', kind: kind, texture: c.texture ? c.texture.bytes : null,
          faceTextures: uploadBytesMap(c.faceTextures),
          cols: cd.cols, rows: cd.rows,
          gridX: Math.round(numOr(c.gridX, 30)), gridY: Math.round(numOr(c.gridY, 17)),
          resultX: Math.round(numOr(c.resultX, 124)), resultY: Math.round(numOr(c.resultY, 35)),
          burnSpeed: kind === 'furnace' ? (isFinite(burnRaw) ? burnRaw : 0) : undefined,
          inheritRecipes: crafterInheritsRecipes(c),
          hardness: numOr(c.hardness, 2.5), resistance: numOr(c.resistance, 2.5), sound: c.sound || (kind === 'furnace' ? 'stone' : 'wood')
        };
      }),
      rituals: (S.rituals || []).map(function (rt) {
        var key = {};
        (rt.keys || []).forEach(function (k) { if (k && k.symbol && k.symbol !== '.' && k.symbol !== '#' && k.symbol.trim() && k.block) key[k.symbol] = String(k.block).trim(); });
        return {
          id: String(rt.id || '').trim(), name: rt.name || '', texture: rt.texture ? rt.texture.bytes : null,
          faceTextures: uploadBytesMap(rt.faceTextures),
          summon: String(rt.summon || '').trim(), triggerItem: String(rt.triggerItem || '').trim(),
          consumeTrigger: !!rt.consumeTrigger, consumeBlocks: !!rt.consumeBlocks,
          layers: (rt.layers || []).map(function (l) { return { dy: Math.round(numOr(l.dy, 0)), rows: (l.rows || []).map(function (row) { return String(row); }) }; }),
          key: key,
          particle: rt.particle || 'happy_villager', activationSound: rt.activationSound || 'beacon_activate',
          hardness: numOr(rt.hardness, 3.5), resistance: numOr(rt.resistance, 3.5), sound: rt.sound || 'stone'
        };
      }),
      mixins: {
        blockBreakSpeed: { enabled: !!S.mixins.blockBreakSpeed.enabled, multiplier: numOr(S.mixins.blockBreakSpeed.multiplier, 2), blocks: (S.mixins.blockBreakSpeed.blocks || []).slice() },
        itemMaxStack: { enabled: !!S.mixins.itemMaxStack.enabled, items: (S.mixins.itemMaxStack.items || []).filter(function (it) { return it.item && String(it.item).trim(); }).map(function (it) { return { item: String(it.item).trim(), max: numOr(it.max, 64) }; }) },
        mobMaxHealth: { enabled: !!S.mixins.mobMaxHealth.enabled, multiplier: numOr(S.mixins.mobMaxHealth.multiplier, 2), mobs: (S.mixins.mobMaxHealth.mobs || []).slice() }
      },
      vanillaMobs: (S.vanillaMobs || []).map(function (vm) {
        return {
          id: vanillaMobFullId(vm.id),
          health: vm.health === '' || vm.health === undefined || vm.health === null ? null : Number(vm.health),
          behavior: vm.behavior || 'keep',
          variant: vm.variant || '',
          dropsMode: vm.dropsMode || 'keep',
          removeItems: vanillaRemoveItemsForConfig(vm.removeItems),
          drops: vanillaDropsForConfig(vm.drops)
        };
      }),
      vanillaRecipes: (S.vanillaRecipes || []).map(function (vr) {
        return {
          recipeId: String(vr.recipeId || '').trim(),
          action: vr.action === 'modify' ? 'modify' : 'disable',
          setResult: !!vr.setResult,
          resultId: String(vr.resultId || '').trim(),
          resultCount: vr.resultCount === '' || vr.resultCount === undefined || vr.resultCount === null ? '' : Number(vr.resultCount),
          replacements: (vr.replacements || []).map(function (rp) { return { from: String((rp && rp.from) || '').trim(), to: String((rp && rp.to) || '').trim() }; }).filter(function (rp) { return rp.from || rp.to; })
        };
      }),
      chestLoot: (S.chestLoot || []).map(function (cl) {
        return {
          table: cl.table,
          mode: cl.mode === 'replace' ? 'replace' : 'edit',
          removeItems: cl.mode === 'replace' ? [] : vanillaRemoveItemsForConfig(cl.removeItems),
          drops: vanillaDropsForConfig(cl.drops)
        };
      }),
      customModels: S.customModels.map(function (cm) { return { target: String(cm.target || '').trim(), json: cm.json }; })
    };
    return cfg;
  }

  function migrateNamespace(oldNs, newNs) {
    if (!oldNs || !newNs || oldNs === newNs) return;
    function fix(v) {
      if (typeof v === 'string' && v.indexOf(oldNs + ':') === 0) return newNs + v.slice(oldNs.length);
      return v;
    }
    S.items.forEach(function (it) { (it.effects || []).forEach(function () {}); });
    S.blocks.forEach(function (b) { if (b.drops && b.drops.item) b.drops.item = fix(b.drops.item); });
    S.recipes.forEach(function (r) {
      if (r.cells) r.cells = r.cells.map(fix);
      if (r.ingredients) r.ingredients = r.ingredients.map(fix);
      if (r.ingredient) r.ingredient = fix(r.ingredient);
      if (r.grids && typeof r.grids === 'object') {
        Object.keys(r.grids).forEach(function (k) {
          if (Array.isArray(r.grids[k])) r.grids[k] = r.grids[k].map(fix);
        });
      }
      if (r.result && r.result.id) r.result.id = fix(r.result.id);
    });
    S.mobs.forEach(function (m) {
      (m.drops || []).forEach(function (d) { d.item = fix(d.item); });
      if (m.aggro) m.aggro.equipmentItem = fix(m.aggro.equipmentItem);
    });
    (S.vanillaMobs || []).forEach(function (vm) {
      if (Array.isArray(vm.removeItems)) vm.removeItems = vm.removeItems.map(fix);
      (vm.drops || []).forEach(function (d) { d.item = fix(d.item); });
    });
    (S.vanillaRecipes || []).forEach(function (vr) {
      if (vr.resultId) vr.resultId = fix(vr.resultId);
      (vr.replacements || []).forEach(function (rp) { rp.from = fix(rp.from); rp.to = fix(rp.to); });
    });
    (S.chestLoot || []).forEach(function (cl) {
      if (Array.isArray(cl.removeItems)) cl.removeItems = cl.removeItems.map(fix);
      (cl.drops || []).forEach(function (d) { d.item = fix(d.item); });
    });
    if (S.crop) S.crop.product = fix(S.crop.product);
    if (S.altar) S.altar.requiredBlock = fix(S.altar.requiredBlock);
    (S.rituals || []).forEach(function (rt) {
      rt.summon = fix(rt.summon);
      rt.triggerItem = fix(rt.triggerItem);
      (rt.keys || []).forEach(function (k) { if (k && k.block) k.block = fix(k.block); });
    });
    S.customModels.forEach(function (cm) {});
  }

  // ---------------------------------------------------------------- sections & counts
  var SECTIONS = [
    { id: 'info', num: '01', label: '模组信息', group: 'project' },
    { id: 'items', num: '02', label: '物品', group: 'content', count: function () { return S.items.length; } },
    { id: 'blocks', num: '03', label: '方块', group: 'content', count: function () { return S.blocks.length; } },
    { id: 'special', num: '04', label: '功能方块', group: 'content', count: function () { return specialCount(); }, title: specialCountTitle },
    { id: 'recipes', num: '05', label: '配方', group: 'content', count: function () { return S.recipes.length; } },
    { id: 'mobs', num: '06', label: '生物', group: 'content', count: function () { return S.mobs.length; } },
    { id: 'vanilla', num: '07', label: '原版改造', group: 'vanilla', count: function () { return vanillaCount() + enabledMixinCount(); }, title: vanillaCountTitle },
    { id: 'models', num: '08', label: '模型覆盖', group: 'resources', count: function () { return S.customModels.length; } },
    { id: 'export', num: '09', label: '生成导出', group: 'export' }
  ];
  var NAV_GROUP_LABELS = { project: '工程', content: '模组内容', vanilla: '原版调整', resources: '资源与外观' };
  function specialParts() {
    var parts = [];
    if (S.container) parts.push('容器 1');
    var crafters = S.crafters || [];
    var craftingN = crafters.filter(function (c) { return c.kind !== 'furnace'; }).length;
    var furnaceN = crafters.length - craftingN;
    if (craftingN) parts.push('合成台 ' + craftingN);
    if (furnaceN) parts.push('熔炉 ' + furnaceN);
    if (S.redstone) parts.push('红石 1');
    if (S.crop) parts.push('作物 1');
    if (S.altar) parts.push('祭坛 1');
    if ((S.rituals || []).length) parts.push('仪式 ' + S.rituals.length);
    return parts;
  }
  function specialCountTitle() {
    var parts = specialParts();
    return parts.length ? parts.join(' · ') : '尚未添加功能方块';
  }
  function vanillaParts() {
    var parts = [];
    if ((S.vanillaMobs || []).length) parts.push('原版生物 ' + S.vanillaMobs.length);
    if ((S.vanillaRecipes || []).length) parts.push('原版配方 ' + S.vanillaRecipes.length);
    if ((S.chestLoot || []).length) parts.push('战利品箱 ' + S.chestLoot.length);
    if (enabledMixinCount()) parts.push('Mixin 规则 ' + enabledMixinCount());
    return parts;
  }
  function vanillaCountTitle() {
    var parts = vanillaParts();
    return parts.length ? parts.join(' · ') : '尚未配置原版改造';
  }
  function specialCount() { return [S.container, S.redstone, S.crop, S.altar].filter(Boolean).length + (S.crafters || []).length + (S.rituals || []).length; }
  function enabledMixinCount() {
    var n = 0;
    if (S.mixins.blockBreakSpeed.enabled) n++;
    if (S.mixins.itemMaxStack.enabled) n++;
    if (S.mixins.mobMaxHealth.enabled) n++;
    return n;
  }

  function sectionShell(id, num, title, desc, actions) {
    var sec = h('section', { class: 'panel view', id: 'sec-' + id, hidden: true });
    var head = h('div', { class: 'sec-head' },
      h('div', { class: 'sec-badge', text: num }),
      h('div', { class: 'sec-title-wrap' }, h('h2', { text: title }), h('p', { text: desc })),
      actions ? h('div', { class: 'sec-actions' }, actions) : null);
    sec.appendChild(head);
    sectionEls[id] = sec;
    return sec;
  }

  // list containers and render registration
  var itemListEl, blockListEl, recipeListEl, mobListEl, specialListEl, modelListEl, mixinEls = {};

  // ---------------------------------------------------------------- tool / weapon editor
  function toolProps(it) { return Array.isArray(it.properties) ? it.properties : []; }
  var ARMOR_SLOT_LABELS = { helmet: '头盔', chestplate: '胸甲', leggings: '护腿', boots: '靴子' };
  var ARMOR_ENCH_GROUP_LABELS = { helmet: '头盔', leggings: '护腿', boots: '靴子' };
  var TOOL_GENERAL_TIP = '攻击伤害为原版玩家基础攻击力（1）之上的加成；攻击速度为原版基础攻速（4.0）之上的修正值。耐久值需为正整数（默认 250）；勾选“无法破坏”后不再消耗耐久。';
  var TOOL_ENCH_TIP = '勾选后生成器会把物品 ID 写入对应附魔的支持标签，使附魔台与铁砧可用；物品固定附魔能力值 10。消失诅咒与绑定诅咒默认对所有工具 / 武器可用。原版限制：启用横扫需加入 minecraft:swords 标签，会同时解锁全部剑类附魔。';
  var ARMOR_ENCH_TIP = '勾选后生成器会把物品 ID 写入对应附魔的支持标签，使附魔台与铁砧可用；物品固定附魔能力值 10。消失诅咒与绑定诅咒默认对所有盔甲可用；部位专属附魔只写入当前部位的标签。';
  var RARITY_TIP = '物品稀有度仅影响名称颜色与提示框样式。';
  var FIREPROOF_TIP = '勾选后物品不会在岩浆中烧毁（fireResistant）。';
  function syncToolEnchantments(it) {
    var cur = Array.isArray(it.enchantments) ? it.enchantments : [];
    it.enchantments = TOOL_ENCH_IDS.filter(function (id) { return cur.indexOf(id) >= 0 && Gen.toolEnchantApplicable(id, it.properties); });
  }
  function syncArmorEnchantments(it) {
    var cur = Array.isArray(it.enchantments) ? it.enchantments : [];
    var seen = {};
    it.enchantments = ARMOR_ENCH_IDS.filter(function (id) {
      if (cur.indexOf(id) < 0 || seen[id] || !Gen.armorEnchantApplicable(id, it.slot)) return false;
      seen[id] = true;
      return true;
    });
  }
  function normalizeItemForState(it) {
    if (!it || typeof it !== 'object') return it;
    if ((it.kind || 'basic') === 'tool') {
      Gen.normalizeToolItem(it);
      syncToolEnchantments(it);
      if (!it.rarity) it.rarity = 'common';
      it.fireproof = !!it.fireproof;
    } else if (it.kind === 'armor') {
      Gen.normalizeArmorItem(it);
      syncArmorEnchantments(it);
      if (!it.rarity) it.rarity = 'common';
      it.fireproof = !!it.fireproof;
      if (!it.armorMaterial) it.armorMaterial = 'iron';
    }
    return it;
  }
  function itemCardTags(it) {
    var kind = it.kind || 'basic';
    var kindLabel = (ITEM_KINDS.filter(function (k) { return k.value === kind; })[0] || { label: kind }).label.split('（')[0];
    var tags = [['item', 'green'], [kindLabel, '']];
    if (kind === 'tool') {
      var props = toolProps(it);
      var names = props.map(function (p) { return (TOOL_TYPE_MAP[p.type] || {}).short || p.type; });
      if (names.length) tags.push([names.join('+'), '']);
      tags.push(['附魔 ' + (Array.isArray(it.enchantments) ? it.enchantments.length : 0), '']);
      if (it.unbreakable) tags.push(['无法破坏', 'gold']);
      else {
        var dv = it.durability === '' || it.durability === undefined || it.durability === null ? 250 : Number(it.durability);
        if (!isFinite(dv)) dv = 250;
        tags.push(['耐久 ' + dv, '']);
      }
    } else if (kind === 'armor') {
      var slotLabel = ((ARMOR_SLOT_OPTS.filter(function (s) { return s.value === it.slot; })[0] || { label: '头盔 helmet' }).label).split(' ')[0];
      var matLabel = ((ARMOR_MAT_OPTS.filter(function (m) { return m.value === it.armorMaterial; })[0] || { label: '铁 iron' }).label).split(' ')[0];
      tags.push([slotLabel + '·' + matLabel, '']);
      tags.push(['附魔 ' + (Array.isArray(it.enchantments) ? it.enchantments.length : 0), '']);
      if (it.unbreakable) tags.push(['无法破坏', 'gold']);
      else {
        var adv = it.durability === '' || it.durability === undefined || it.durability === null ? 250 : Number(it.durability);
        if (!isFinite(adv)) adv = 250;
        tags.push(['耐久 ' + adv, '']);
      }
    }
    return tags;
  }
  function refreshItemCardTags(it) {
    if (!itemListEl || !it || !it._key) return;
    var el = itemListEl.querySelector('details.card[data-key="' + it._key + '"]');
    if (!el) return;
    var old = el.querySelector('.card-tags');
    if (old) old.replaceWith(makeTagPills(itemCardTags(it)));
  }
  function optToggle(labelText, checked, disabled, title, onChange) {
    var cb = h('input', { type: 'checkbox' });
    cb.checked = !!checked;
    cb.disabled = !!disabled;
    if (title) cb.title = title;
    cb.addEventListener('change', function () {
      onChange(cb.checked);
      schedulePreview();
    });
    var lab = h('label', { class: 'opt-toggle' + (disabled ? ' is-disabled' : '') }, h('span', { text: labelText }), cb);
    if (title) lab.title = title;
    return lab;
  }
  function buildEnchantEditor(it, opt) {
    var root = h('div', { class: 'tool-ench-section' });
    root.appendChild(h('div', { class: 'subhead', text: '可用附魔', title: opt.enabledTip }));
    var grid = h('div', { class: 'tool-ench-grid', title: opt.enabledTip });
    opt.groups.forEach(function (group) {
      var anyEnabled = group.items.some(function (e) { return opt.applicable(e.id); });
      var groupTip = anyEnabled ? opt.groupTip(group) : opt.disabledGroupTip(group);
      var gEl = h('div', { class: 'tool-ench-group' + (anyEnabled ? '' : ' is-off'), title: groupTip });
      gEl.appendChild(h('div', { class: 'tool-ench-title', title: groupTip },
        h('span', { text: group.title }),
        anyEnabled ? null : h('span', { class: 'tool-ench-warn', text: '未启用' })));
      var itemsEl = h('div', { class: 'tool-ench-items' });
      group.items.forEach(function (e) {
        var applicable = opt.applicable(e.id);
        var checked = Array.isArray(it.enchantments) && it.enchantments.indexOf(e.id) >= 0;
        var tip = applicable ? opt.enabledTip : opt.disabledTip(e);
        itemsEl.appendChild(optToggle(e.label, checked, !applicable, tip, function (v) {
          var cur = Array.isArray(it.enchantments) ? it.enchantments.slice() : [];
          if (v) { if (cur.indexOf(e.id) < 0) cur.push(e.id); }
          else cur = cur.filter(function (x) { return x !== e.id; });
          it.enchantments = opt.ids.filter(function (id) { return cur.indexOf(id) >= 0; });
          opt.onChange();
        }));
      });
      gEl.appendChild(itemsEl);
      grid.appendChild(gEl);
    });
    root.appendChild(grid);
    return root;
  }
  function buildToolEditor(it, onStructuralChange) {
    var root = h('div', { class: 'tool-editor' });
    var props = toolProps(it);
    function structural() { onStructuralChange(); }

    root.appendChild(h('div', { class: 'subhead', text: '通用属性', title: TOOL_GENERAL_TIP }));
    var durField = numField('耐久值', it, 'durability', { min: 1, max: 1000000, step: 1, placeholder: '250', tip: '工具 / 武器的基础耐久值，需为 1-1000000 的正整数（默认 250）。勾选“无法破坏”后不再消耗耐久，此处会被隐藏。', onInput: function () { refreshItemCardTags(it); } });
    function syncUnbreakable() {
      durField.style.display = it.unbreakable ? 'none' : '';
    }
    syncUnbreakable();
    root.appendChild(h('div', { class: 'grid4 tool-general-grid' },
      durField,
      numField('攻击伤害', it, 'attackDamage', { step: '0.5', placeholder: '4', tip: '攻击伤害为原版玩家基础攻击力（1）之上的加成；默认 4。' }),
      numField('攻击速度', it, 'attackSpeed', { step: '0.1', placeholder: '-2.4', tip: '攻击速度为原版基础攻速（4.0）之上的修正值；默认 -2.4。' }),
      h('div', { class: 'tool-toggle-cell' }, optToggle('无法破坏', it.unbreakable, false, '勾选后不再消耗耐久，耐久值输入将被隐藏。', function (v) {
        it.unbreakable = v;
        syncUnbreakable();
        refreshItemCardTags(it);
      }))
    ));
    root.appendChild(h('div', { class: 'grid2 tool-meta-row' },
      selectField('稀有度', it, 'rarity', RARITY_OPTS, { tip: RARITY_TIP }),
      h('div', { class: 'tool-meta-check' }, optToggle('防火（不掉入岩浆）', it.fireproof, false, FIREPROOF_TIP, function (v) { it.fireproof = v; }))
    ));

    root.appendChild(h('div', { class: 'subhead', text: '工具 / 武器属性', title: '每个工具 / 武器可添加多个可共存的属性。剑、镐、斧、锹、锄可以共存；盾牌、矛、剪刀为独占属性，不能与其他属性并存，只能在只有一个属性时通过下拉框切换。' }));
    var propList = h('div', { class: 'tool-prop-list' });
    var exclusivePresent = props.some(function (p) { return Gen.toolTypeIsExclusive(p.type); });
    props.forEach(function (p, pIdx) {
      var def = TOOL_TYPE_MAP[p.type] || { label: p.type, short: p.type };
      var propTip = def.exclusive
        ? '独占属性：不能与其他工具 / 武器属性并存；可在属性类型下拉框中切换为其他工具 / 武器。'
        : '可与其他工具 / 剑共存。';
      var row = h('div', { class: 'tool-prop-row' });
      var delBtn = h('button', { class: 'btn tiny danger', type: 'button', text: '删除', disabled: props.length <= 1, title: props.length <= 1 ? '每个工具 / 武器至少保留一个属性' : '删除该属性', onclick: function (e) {
        e.preventDefault();
        if (props.length <= 1) return;
        props.splice(pIdx, 1);
        syncToolEnchantments(it);
        structural();
      } });
      if (props.length <= 1) delBtn.classList.add('disabled');
      row.appendChild(h('div', { class: 'tool-prop-head' },
        h('span', { class: 'tool-prop-title', title: propTip },
          h('span', { class: 'tool-prop-name', text: def.label })),
        delBtn));
      var fields = h('div', { class: 'tool-prop-fields' });

      var typeSel = h('select', { 'aria-label': '属性类型', title: '选择属性类型。只有一个属性时可在全部工具 / 武器类型间切换；多个属性时盾牌 / 矛 / 剪刀不可选。' });
      var opts = [];
      if (props.length <= 1) {
        TOOL_TYPE_DEFS.forEach(function (t) { opts.push({ value: t.id, label: t.exclusive ? t.label + '（独占）' : t.label, disabled: false }); });
      } else {
        var used = {};
        props.forEach(function (x) { if (x.type !== p.type) used[x.type] = true; });
        TOOL_TYPE_DEFS.forEach(function (t) {
          if (!t.exclusive && used[t.id]) return;
          if (t.exclusive) opts.push({ value: t.id, label: t.label + '（独占，需先删除其他属性）', disabled: true });
          else opts.push({ value: t.id, label: t.label, disabled: false });
        });
      }
      opts.forEach(function (o) {
        var op = h('option', { value: o.value, text: o.label, disabled: !!o.disabled });
        if (o.value === p.type) op.selected = true;
        typeSel.appendChild(op);
      });
      typeSel.addEventListener('change', function () {
        var nt = typeSel.value;
        if (!TOOL_TYPE_MAP[nt] || nt === p.type) return;
        props[pIdx] = Gen.defaultToolProperty(nt);
        syncToolEnchantments(it);
        structural();
      });
      var typeField = h('div', { class: 'field tool-prop-type', title: '选择属性类型。只有一个属性时可在全部工具 / 武器类型间切换；多个属性时盾牌 / 矛 / 剪刀不可选。' }, h('label', { class: 'lbl', text: '属性类型' }), typeSel);
      fields.appendChild(typeField);

      var hintText = '';
      if (p.type === 'sword') {
        fields.appendChild(optToggle('横扫', p.sweep !== false, false, '加入 minecraft:swords 标签启用原版横扫', function (v) {
          p.sweep = v; syncToolEnchantments(it); structural();
        }));
        fields.appendChild(optToggle('三叉戟投掷', !!p.tridentThrow, false, '获得原版三叉戟蓄力投掷行为', function (v) {
          p.tridentThrow = v; syncToolEnchantments(it); structural();
        }));
        hintText = '横扫：加入原版 swords 标签以启用横扫攻击；三叉戟投掷：右键蓄力投掷，并解锁三叉戟类附魔。';
      } else if (p.type === 'pickaxe') {
        var tierSel = h('select', { 'aria-label': '挖掘等级' });
        HARVEST_TIER_OPTS.forEach(function (o) {
          var op = h('option', { value: o.value, text: o.label });
          if ((p.harvestTier || 'diamond') === o.value) op.selected = true;
          tierSel.appendChild(op);
        });
        tierSel.addEventListener('change', function () { p.harvestTier = tierSel.value; schedulePreview(); });
        fields.appendChild(h('div', { class: 'field tool-prop-tier' }, h('label', { class: 'lbl', text: '挖掘等级' }), tierSel));
        hintText = '各等级挖掘速度：木 2 / 石 4 / 铁 6 / 钻石 8 / 下界合金 9；斧 / 锹 / 锄固定为 8。';
      } else if (p.type === 'axe') {
        fields.appendChild(optToggle('破盾', p.disableShield !== false, false, '攻击时禁用目标盾牌 5 秒（原版斧效果）', function (v) { p.disableShield = v; }));
        hintText = '原木去皮仍作为斧的基础能力保留。';
      } else if (p.type === 'shovel') {
        fields.appendChild(optToggle('草方块变草径', p.flattenGrass !== false, false, '使用锹右键草方块可将其变为草径', function (v) { p.flattenGrass = v; }));
        hintText = '取消后仍保留锹的挖掘速度与掉落规则。';
      } else if (p.type === 'hoe') {
        fields.appendChild(optToggle('耕地', p.tillSoil !== false, false, '使用锄右键泥土 / 草方块可耕地', function (v) { p.tillSoil = v; }));
        hintText = '取消后仍保留锄的挖掘速度与掉落规则。';
      } else if (p.type === 'spear') {
        hintText = '原版矛突刺：攻击距离、蓄力前冲与击退由原版机制提供；固定使用非木质矛参数，耐久与攻击由通用属性决定。';
      } else if (p.type === 'shield') {
        hintText = '原版盾牌格挡：正面水平 90° 范围内 100% 减伤（bypasses_shield 除外），0.25 秒格挡延迟，副手装备。';
      } else if (p.type === 'shears') {
        hintText = '原版剪刀行为：剪羊毛、修剪植物、雕刻南瓜、去蜜脾 / 涂蜡等；独占属性，不能与其他工具 / 武器属性共存。';
      }
      row.appendChild(fields);
      if (hintText) applyTip(row, hintText);
      propList.appendChild(row);
    });
    root.appendChild(propList);

    var nonExclusiveCount = props.filter(function (p) { return !Gen.toolTypeIsExclusive(p.type); }).length;
    var allAdded = !exclusivePresent && nonExclusiveCount >= TOOL_BASE_TYPES.length;
    var addDisabled = exclusivePresent || allAdded;
    var addHint = exclusivePresent
      ? '独占属性不能与其他属性并存；可先将属性类型切换为其他工具 / 武器后再添加。'
      : (allAdded ? '已添加全部可共存的工具 / 武器属性（剑、镐、斧、锹、锄）。' : '添加一个可共存的工具 / 武器属性（剑、镐、斧、锹、锄）。');
    var addBtn = h('button', { class: 'btn small', type: 'button', text: '+ 添加属性', disabled: addDisabled, title: addHint, onclick: function () {
      if (exclusivePresent) return;
      var nextType = TOOL_BASE_TYPES.filter(function (t) { return !props.some(function (p) { return p.type === t; }); })[0];
      if (!nextType) return;
      props.push(Gen.defaultToolProperty(nextType));
      syncToolEnchantments(it);
      structural();
    } });
    if (addDisabled) addBtn.classList.add('disabled');
    root.appendChild(h('div', { class: 'tool-add-row' }, addBtn));

    root.appendChild(buildEnchantEditor(it, {
      groups: TOOL_ENCH_GROUPS, ids: TOOL_ENCH_IDS,
      applicable: function (id) { return Gen.toolEnchantApplicable(id, props); },
      enabledTip: TOOL_ENCH_TIP,
      groupTip: function (group) { return '“' + group.title + '”类附魔（未勾选的附魔不会写入支持标签）。'; },
      disabledGroupTip: function (group) { return '“' + group.title + '”类附魔在当前属性组合下未启用，悬停具体附魔可查看启用条件。'; },
      disabledTip: function (e) {
        return e.group === 'trident' ? '需要剑属性并勾选“三叉戟投掷”' : (e.id === 'sweeping_edge' ? '需要剑属性并勾选“横扫”' : (e.group === 'spear' ? '需要添加矛属性' : '当前属性组合不可用'));
      },
      onChange: function () { refreshItemCardTags(it); }
    }));
    return root;
  }

  function buildArmorEditor(it, onStructuralChange) {
    var root = h('div', { class: 'tool-editor armor-editor' });
    function structural() { onStructuralChange(); }
    var slotLabel = ARMOR_SLOT_LABELS[it.slot] || '头盔';

    root.appendChild(h('div', { class: 'subhead', text: '盔甲属性', title: '选择装备部位与基础材质；切换部位会同步移除不适用的部位专属附魔。' }));
    root.appendChild(h('div', { class: 'grid4 tool-general-grid' },
      selectField('装备部位', it, 'slot', ARMOR_SLOT_OPTS, {
        tip: '决定盔甲的装备槽位、穿戴模型与可用附魔。头盔 / 胸甲 / 靴子使用 humanoid 盔甲层，护腿使用 humanoid_leggings 盔甲层；切换部位会移除不适用的附魔。',
        onChange: function () { syncArmorEnchantments(it); structural(); }
      }),
      selectField('盔甲材质', it, 'armorMaterial', ARMOR_MAT_OPTS, {
        tip: '继承所选原版盔甲材质的防御值、韧性、击退抗性与装备音效；附魔能力固定为 10，耐久值由下方通用属性决定。'
      }),
      selectField('稀有度', it, 'rarity', RARITY_OPTS, { tip: RARITY_TIP }),
      h('div', { class: 'tool-toggle-cell' }, optToggle('防火（不掉入岩浆）', it.fireproof, false, FIREPROOF_TIP, function (v) { it.fireproof = v; }))
    ));

    root.appendChild(h('div', { class: 'subhead', text: '通用属性', title: '盔甲耐久值需为正整数（默认 250）；勾选“无法破坏”后不再消耗耐久。' }));
    var durField = numField('耐久值', it, 'durability', { min: 1, max: 1000000, step: 1, placeholder: '250', tip: '盔甲的基础耐久值，需为 1-1000000 的正整数（默认 250）。勾选“无法破坏”后不再消耗耐久，此处会被隐藏。', onInput: function () { refreshItemCardTags(it); } });
    function syncUnbreakable() {
      durField.style.display = it.unbreakable ? 'none' : '';
    }
    syncUnbreakable();
    root.appendChild(h('div', { class: 'grid4 tool-general-grid' },
      durField,
      h('div', { class: 'tool-toggle-cell' }, optToggle('无法破坏', it.unbreakable, false, '勾选后不再消耗耐久，耐久值输入将被隐藏。', function (v) {
        it.unbreakable = v;
        syncUnbreakable();
        refreshItemCardTags(it);
      }))
    ));

    root.appendChild(buildEnchantEditor(it, {
      groups: ARMOR_ENCH_GROUPS, ids: ARMOR_ENCH_IDS,
      applicable: function (id) { return Gen.armorEnchantApplicable(id, it.slot); },
      enabledTip: ARMOR_ENCH_TIP,
      groupTip: function (group) {
        return '“' + group.title + '”类附魔。' + ((group.id === 'general' || group.id === 'protection') ? '所有盔甲部位可用。' : '仅' + (ARMOR_ENCH_GROUP_LABELS[group.id] || group.title) + '可用。');
      },
      disabledGroupTip: function (group) {
        return '“' + group.title + '”类附魔仅适用于' + (ARMOR_ENCH_GROUP_LABELS[group.id] || group.title) + '；当前部位为' + slotLabel + '，切换装备部位后可用。';
      },
      disabledTip: function (e) {
        return '“' + e.label + '”仅适用于' + (ARMOR_ENCH_GROUP_LABELS[e.group] || '对应部位') + '；当前部位为' + slotLabel + '。';
      },
      onChange: function () { refreshItemCardTags(it); }
    }));
    return root;
  }

  function renderItems() {
    if (!itemListEl) return;
    itemListEl.replaceChildren();
    if (!S.items.length) {
      itemListEl.appendChild(emptyState('还没有物品。添加基础材料、食物、工具武器或盔甲，材质请准备 16×16 或 32×32 的 PNG。', '+', '添加物品', function () { addItem(); }));
    } else {
      S.items.forEach(function (it) { itemListEl.appendChild(itemCard(it)); });
    }
    updateCounts();
  }
  function addItem() {
    var defProps = [Gen.defaultToolProperty('sword')];
    var it = {
      _key: nk(), id: nextId('item'), name: '新物品', kind: 'basic', texture: null, stackSize: 64, rarity: 'common', fireproof: false,
      nutrition: 4, saturation: 2.0, eatSeconds: 1.6, alwaysEat: false, effects: [],
      durability: 250, unbreakable: false, attackDamage: 4, attackSpeed: -2.4,
      properties: defProps, enchantments: Gen.defaultToolEnchantments(defProps),
      slot: 'helmet', armorMaterial: 'iron'
    };
    S.items.push(it);
    openCards[it._key] = true;
    renderItems();
    refreshStructure();
    var el = document.getElementById('sec-items');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function deleteItem(idx) {
    S.items.splice(idx, 1);
    renderItems();
    refreshStructure();
    toast('已删除物品');
  }
  function duplicateItem(idx) {
    var src = S.items[idx];
    var copy = JSON.parse(JSON.stringify(src));
    copy._key = nk();
    normalizeItemForState(copy);
    copy.id = nextId(src.id + '_copy');
    copy.name = (src.name || src.id) + ' 副本';
    if (src.effects) src.effects.forEach(function (ef, i) { copy.effects[i]._key = nk(); });
    S.items.splice(idx + 1, 0, copy);
    openCards[copy._key] = true;
    renderItems();
    refreshStructure();
  }

  function itemCard(it) {
    var idx = S.items.indexOf(it);
    var kind = it.kind || 'basic';
    var body = h('div');
    var topGrid = h('div', { class: 'grid3' },
      textField('物品 ID', it, 'id', { placeholder: 'ruby', tip: '小写字母 / 数字 / 下划线，全局唯一。' }),
      textField('显示名称', it, 'name', { placeholder: '红宝石' }),
      selectField('物品类别', it, 'kind', ITEM_KINDS, { tip: '选择物品类别：基础物品、食物、工具 / 武器或盔甲；切换类别后显示对应设置。', onChange: function (v) {
        it.kind = v;
        if (v === 'tool') normalizeItemForState(it);
        else if (v === 'armor') {
          if (kind !== 'armor') {
            it.wornTexture = null;
            if (!it.slot) it.slot = 'helmet';
            if (!it.armorMaterial) it.armorMaterial = 'iron';
            it.durability = 250;
            it.unbreakable = false;
            it.enchantments = Gen.defaultArmorEnchantments({ slot: it.slot });
          }
          normalizeItemForState(it);
        }
        renderItems();
        refreshStructure();
      } }));
    body.appendChild(topGrid);
    var secondGrid = h('div', { class: 'grid2', style: 'margin-top:12px' });
    if (kind === 'armor') {
      secondGrid.appendChild(texturePicker({
        label: '物品栏材质', upload: it.texture, required: true,
        tip: '仅支持 PNG；用于物品栏、快捷栏、盔甲栏与掉落物的物品图标，建议 16×16 或 32×32 正方形像素贴图。',
        onChange: function (u) { it.texture = u; renderItems(); refreshStructure(); }
      }));
      secondGrid.appendChild(texturePicker({
        label: '穿戴材质', upload: it.wornTexture, required: true, armorLayer: true,
        tip: '仅支持 PNG；玩家穿戴后显示在盔甲层上的贴图，需使用 64×32 原版盔甲层布局（头盔 / 胸甲 / 靴子使用 humanoid，护腿使用 humanoid_leggings）。',
        onChange: function (u) { it.wornTexture = u; schedulePreview(); }
      }));
      body.appendChild(secondGrid);
    } else {
      secondGrid.appendChild(texturePicker({
        label: '物品材质', upload: it.texture, required: true,
        tip: '仅支持 PNG；建议 16×16 或 32×32 正方形像素贴图。',
        onChange: function (u) { it.texture = u; renderItems(); refreshStructure(); }
      }));
      var optsWrap = h('div', { class: 'grid2' });
      secondGrid.appendChild(optsWrap);
      body.appendChild(secondGrid);

      if (kind === 'basic' || kind === 'food') {
        optsWrap.appendChild(numField('最大堆叠', it, 'stackSize', { min: 1, max: 64, tip: '单个物品栏格子可堆叠的最大数量（1-64）。' }));
        optsWrap.appendChild(selectField('稀有度', it, 'rarity', RARITY_OPTS, { tip: RARITY_TIP }));
        optsWrap.appendChild(h('div', { class: 'check-row no-pad', style: 'align-items:center;padding-top:0' },
          checkField('防火（不掉入岩浆）', it.fireproof, function (v) { it.fireproof = v; }, FIREPROOF_TIP)));
      }
    }
    if (kind === 'food') {
      body.appendChild(h('div', { class: 'subhead', text: '食物属性' }));
      var fg = h('div', { class: 'grid4' },
        numField('饱食度', it, 'nutrition', { min: 0, max: 20, tip: '恢复饥饿值，范围 0-20。' }),
        numField('饱和度', it, 'saturation', { min: 0, max: 20, step: '0.1', tip: '恢复饱和度，通常为饱食度的 2 倍左右。' }),
        numField('食用时间（秒）', it, 'eatSeconds', { min: 0.1, max: 10, step: '0.1', placeholder: '1.6', tip: '吃完该食物所需时间（秒），原版默认 1.6 秒。' }),
        h('div', { class: 'check-row', style: 'align-items:flex-end' }, checkField('随时可吃（不饿也能吃）', it.alwaysEat, function (v) { it.alwaysEat = v; }, '勾选后即使不饿也能随时食用。')));
      body.appendChild(fg);
      body.appendChild(h('div', { class: 'subhead', text: '食用后状态效果' }));
      var fxBox = h('div');
      body.appendChild(fxBox);
      function renderFx() {
        fxBox.replaceChildren();
        if (!it.effects || !it.effects.length) fxBox.appendChild(h('div', { class: 'dyn-empty', text: '未添加状态效果，食用后只恢复饱食度。' }));
        else {
          var dl = h('div', { class: 'dyn-list' });
          it.effects.forEach(function (ef, ei) {
            var row = h('div', { class: 'dyn-row' },
              selectField('效果', ef, 'effect', EFFECTS),
              numField('持续时间（秒）', ef, 'duration', { min: 0.1, step: '0.5' }),
              numField('等级（0 = I 级）', ef, 'amplifier', { min: 0, max: 4 }),
              numField('触发概率（0-1）', ef, 'probability', { min: 0, max: 1, step: '0.05', placeholder: '1' }),
              h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { it.effects.splice(ei, 1); renderFx(); schedulePreview(); } }));
            dl.appendChild(row);
          });
          fxBox.appendChild(dl);
        }
        fxBox.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: '+ 添加状态效果', onclick: function () {
          it.effects = it.effects || [];
          it.effects.push({ effect: 'regeneration', duration: 5, amplifier: 0, probability: 1 });
          renderFx(); schedulePreview();
        } }));
      }
      renderFx();
    }
    if (kind === 'tool') {
      var toolMount = h('div');
      body.appendChild(toolMount);
      var paintTool = function () {
        toolMount.replaceChildren();
        toolMount.appendChild(buildToolEditor(it, function () {
          paintTool();
          refreshItemCardTags(it);
        }));
      };
      paintTool();
    }
    if (kind === 'armor') {
      var armorMount = h('div');
      body.appendChild(armorMount);
      var paintArmor = function () {
        armorMount.replaceChildren();
        armorMount.appendChild(buildArmorEditor(it, function () {
          paintArmor();
          refreshItemCardTags(it);
        }));
      };
      paintArmor();
    }

    return card(it._key, {
      iconUpload: it.texture, glyph: String(it.name || '?').slice(0, 1),
      title: it.name || it.id, sub: (S.mod.id || 'mymod') + ':' + it.id,
      tags: itemCardTags(it),
      actions: [iconButton('复制', '复制物品', function () { duplicateItem(idx); }), iconButton('删除', '删除物品', function () { deleteItem(idx); }, 'danger')],
      body: body
    });
  }

  // ---------------------------------------------------------------- blocks
  function renderBlocks() {
    if (!blockListEl) return;
    blockListEl.replaceChildren();
    if (!S.blocks.length) {
      blockListEl.appendChild(emptyState('还没有方块。支持完整立方体、十字花草、台阶、楼梯四种形状，可设置硬度、抗爆、音效、亮度与掉落。', '+', '添加方块', function () { addBlock(); }));
    } else {
      S.blocks.forEach(function (b) { blockListEl.appendChild(blockCard(b)); });
    }
    updateCounts();
  }
  function addBlock() {
    var b = { _key: nk(), id: nextId('block'), name: '新方块', shape: 'cube_all', texture: null, hardness: 3, resistance: 3, sound: 'stone', light: 0, requiresTool: false, toolType: 'pickaxe', tier: 'none', drops: { mode: 'self', item: '', count: 1 }, naturalGeneration: defaultNaturalGeneration() };
    S.blocks.push(b);
    openCards[b._key] = true;
    renderBlocks();
    refreshStructure();
    var el = document.getElementById('sec-blocks');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function blockCard(b) {
    var idx = S.blocks.indexOf(b);
    var ng = b.naturalGeneration = normalizeNaturalGeneration(b.naturalGeneration);
    if (b.shape !== 'cube_all' && ng.enabled) ng.enabled = false;
    var body = h('div');
    body.appendChild(h('div', { class: 'grid4' },
      textField('方块 ID', b, 'id', { placeholder: 'ruby_block', hint: '方块与方块物品共用同名 ID' }),
      textField('显示名称', b, 'name', { placeholder: '红宝石块' }),
      selectField('方块形状', b, 'shape', BLOCK_SHAPES, { onChange: function () { if (b.shape !== 'cube_all') ng.enabled = false; renderBlocks(); refreshStructure(); } }),
      selectField('放置音效', b, 'sound', SOUND_OPTS)));
    var shapeNote = b.shape === 'cube_all' ? '完整立方体，六面使用同一材质。' : b.shape === 'cross' ? '十字交叉模型，无碰撞，适合花草。' : b.shape === 'slab' ? '台阶：放置时可合并为双层，掉落规则按双层数量处理。' : '楼梯：自带 40 种朝向/拐角状态，使用原版楼梯模型。';
    var second = h('div', { class: 'grid2', style: 'margin-top:12px' },
      texturePicker({ label: '方块材质', upload: b.texture, required: true, hint: '仅支持 PNG；建议 16×16 或 32×32（楼梯/台阶将复用同一张贴图）', onChange: function (u) { b.texture = u; renderBlocks(); refreshStructure(); } }),
      h('div', { class: 'grid2' },
        numField('硬度', b, 'hardness', { min: 0, step: '0.5', hint: '影响挖掘时间' }),
        numField('抗爆性', b, 'resistance', { min: 0, step: '0.5', hint: '留空 = 与硬度相同' }),
        numField('亮度等级', b, 'light', { min: 0, max: 15, hint: '0 = 不发光，15 = 最亮' }),
        h('div', { class: 'field' }, h('label', { class: 'lbl', text: '形状说明' }), h('div', { class: 'hint', style: 'padding-top:6px', text: shapeNote }))));
    body.appendChild(second);
    body.appendChild(h('div', { class: 'subhead', text: '工具与采集' }));
    body.appendChild(h('div', { class: 'grid4' },
      h('div', { class: 'check-row', style: 'padding-top:0' }, checkField('需要正确工具才掉落', b.requiresTool, function (v) { b.requiresTool = v; updateDropsVisibility(); })),
      selectField('适用工具类型', b, 'toolType', TOOL_TAG_OPTS, { hint: '自动写入 mineable 标签' }),
      selectField('最低工具等级', b, 'tier', TIER_OPTS, { hint: '写入 needs_*_tool 标签' })));
    body.appendChild(h('div', { class: 'subhead', text: '掉落设置' }));
    var dropWrap = h('div');
    body.appendChild(dropWrap);
    function updateDropsVisibility() {
      dropWrap.replaceChildren();
      var dr = b.drops || (b.drops = { mode: 'self', item: '', count: 1 });
      var row = h('div', { class: 'grid3' });
      row.appendChild(selectField('掉落模式', dr, 'mode', DROP_MODE_OPTS, { onChange: function () { updateDropsVisibility(); } }));
      if (dr.mode !== 'none') {
        row.appendChild(numField('掉落数量', dr, 'count', { min: 1, max: 64 }));
      }
      if (dr.mode === 'item') {
        row.appendChild(textField('掉落物品 ID', dr, 'item', { list: 'dl-items', placeholder: 'modid:ruby 或 minecraft:diamond', hint: '支持原版或本模组物品' }));
      } else if (dr.mode === 'self') {
        row.appendChild(h('div', { class: 'field' }, h('label', { class: 'lbl', text: '提示' }), h('div', { class: 'hint', style: 'padding-top:8px', text: '默认掉落方块自身（' + (S.mod.id || 'mymod') + ':' + b.id + '）' })));
      }
      dropWrap.appendChild(row);
      if (b.requiresTool) {
        dropWrap.appendChild(h('div', { class: 'note', text: '已启用 requiresCorrectToolForDrops：必须使用「' + (TOOL_TAG_OPTS.filter(function (o) { return o.value === b.toolType; })[0] || { label: b.toolType }).label + '」且在 ' + (TIER_OPTS.filter(function (o) { return o.value === b.tier; })[0] || { label: b.tier }).label + ' 以上采集，否则不掉落。' }));
      }
    }
    updateDropsVisibility();

    // 自然生成（矿脉）：必须先勾选“允许自然生成”，其余设置才可编辑
    body.appendChild(h('div', { class: 'subhead', text: '自然生成机制（矿脉）' }));
    var wgBox = h('div', { class: 'wg-panel' });
    var wgCanGen = b.shape === 'cube_all';
    var wgCheck = h('input', { type: 'checkbox' });
    wgCheck.checked = !!ng.enabled && wgCanGen;
    wgCheck.disabled = !wgCanGen;
    var wgCheckLabel = h('label', {}, wgCheck, h('span', { text: '允许自然生成' }));
    var wgHint = h('span', { class: 'hint' });
    var wgCheckRow = h('div', { class: 'check-row no-pad' }, wgCheckLabel, wgHint);
    wgBox.appendChild(wgCheckRow);
    var wgFields = h('div');
    var wgTop = h('div', { class: 'grid3', style: 'margin-top:10px' });
    var wgBottom = h('div', { class: 'grid4', style: 'margin-top:10px' });
    var wgDimSel = h('select');
    Object.keys(Gen.VANILLA_DIMENSIONS).forEach(function (dim) {
      var op = h('option', { value: dim, text: Gen.VANILLA_DIMENSIONS[dim].label + ' ' + dim + '（Y ' + Gen.VANILLA_DIMENSIONS[dim].minY + ' ~ ' + Gen.VANILLA_DIMENSIONS[dim].maxY + '）' });
      if (ng.dimension === dim) op.selected = true;
      wgDimSel.appendChild(op);
    });
    wgDimSel.addEventListener('change', function () {
      ng.dimension = wgDimSel.value;
      var r = defaultGenerationRange(ng.dimension);
      ng.minY = r.minY; ng.maxY = r.maxY;
      renderBlocks(); refreshStructure();
    });
    var wgDimField = h('div', { class: 'field' }, h('label', { class: 'lbl', text: '生成维度' }), wgDimSel, h('div', { class: 'hint', text: '决定替换的地下岩石：主世界=石头与深板岩，下界=下界岩/玄武岩/黑石，末地=末地石' }));
    var wgSizeField = numField('矿脉大小', ng, 'veinSize', { min: 1, max: 64, placeholder: '9', hint: '每处矿脉最多替换的方块数（原版铁矿 9）' });
    var wgCountField = numField('每区块矿脉数', ng, 'veinsPerChunk', { min: 1, max: 100, placeholder: '4', hint: '每个区块尝试生成的矿脉次数' });
    wgTop.appendChild(wgDimField); wgTop.appendChild(wgSizeField); wgTop.appendChild(wgCountField);
    var wgMinField = numField('最低高度（Y）', ng, 'minY', { step: 1, placeholder: '-64', hint: '绝对高度；主世界范围 -64 ~ 320，下界/末地 0 ~ 256' });
    var wgMaxField = numField('最高高度（Y）', ng, 'maxY', { step: 1, placeholder: '64', hint: '绝对高度；必须不低于最低高度' });
    var wgDiscardField = numField('暴露空气丢弃概率', ng, 'discardChance', { min: 0, max: 1, step: '0.05', placeholder: '0', hint: '0 = 暴露在空气中仍生成；1 = 接触空气即丢弃（类似远古残骸）' });
    var wgNoteField = h('div', { class: 'field' }, h('label', { class: 'lbl', text: '生成产物' }), h('div', { class: 'hint', style: 'padding-top:6px', text: 'Configured Feature + Placed Feature（worldgen JSON）与 BiomeModifications.addFeature，仅影响新生成区块。' }));
    wgBottom.appendChild(wgMinField); wgBottom.appendChild(wgMaxField); wgBottom.appendChild(wgDiscardField); wgBottom.appendChild(wgNoteField);
    wgFields.appendChild(wgTop); wgFields.appendChild(wgBottom);
    wgBox.appendChild(wgFields);
    wgBox.appendChild(h('div', { class: 'note', text: '自然生成仅在完整立方体（cube_all）方块上可用，以矿脉形式替换地下岩石；未勾选“允许自然生成”时不显示下方参数，也不会生成任何 worldgen 文件。' }));
    function applyWgLock() {
      wgCheck.checked = !!ng.enabled && wgCanGen;
      var on = !!ng.enabled && wgCanGen;
      wgFields.style.display = on ? '' : 'none';
      wgFields.querySelectorAll('input,select,button').forEach(function (el) { el.disabled = !on; });
      wgCheckRow.title = !wgCanGen ? '仅完整立方体（cube_all）支持自然生成矿脉；台阶、楼梯与十字花草不支持。' : (on ? '' : '勾选“允许自然生成”后才会显示维度、高度、矿脉大小与生成频率设置。');
      wgHint.textContent = !wgCanGen ? '仅完整立方体方块支持自然生成；请先切换方块形状为完整立方体。' : (on ? '已允许自然生成，可设置下方参数。' : '勾选“允许自然生成”后显示下方设置项。');
      wgCheckRow.classList.toggle('is-disabled', !wgCanGen);
    }
    wgCheck.addEventListener('change', function () {
      ng.enabled = wgCheck.checked;
      if (ng.enabled) {
        if (!ng.dimension) ng.dimension = 'overworld';
        if (ng.veinSize === '' || ng.veinSize === undefined) ng.veinSize = 9;
        if (ng.veinsPerChunk === '' || ng.veinsPerChunk === undefined) ng.veinsPerChunk = 4;
        if (ng.minY === '' || ng.minY === undefined) ng.minY = defaultGenerationRange(ng.dimension).minY;
        if (ng.maxY === '' || ng.maxY === undefined) ng.maxY = defaultGenerationRange(ng.dimension).maxY;
        if (ng.discardChance === '' || ng.discardChance === undefined) ng.discardChance = 0;
      }
      renderBlocks();
      refreshStructure();
    });
    applyWgLock();
    body.appendChild(wgBox);

    return card(b._key, {
      iconUpload: b.texture, glyph: '▣', title: b.name || b.id, sub: (S.mod.id || 'mymod') + ':' + b.id,
      tags: [[(BLOCK_SHAPES.filter(function (s) { return s.value === b.shape; })[0] || { label: b.shape }).label.split(' ')[0], ''], b.requiresTool ? ['需工具', 'gold'] : null, ng.enabled ? ['可自然生成', 'green'] : null],
      actions: [iconButton('复制', '复制方块', function () {
        var copy = JSON.parse(JSON.stringify(b)); copy._key = nk(); copy.id = nextId(b.id + '_copy'); copy.name = (b.name || b.id) + ' 副本';
        S.blocks.splice(idx + 1, 0, copy); openCards[copy._key] = true; renderBlocks(); refreshStructure();
      }), iconButton('删除', '删除方块', function () { S.blocks.splice(idx, 1); renderBlocks(); refreshStructure(); toast('已删除方块'); }, 'danger')],
      body: body
    });
  }

  // ---------------------------------------------------------------- recipes
  function newRecipe() {
    return {
      _key: nk(), id: nextRecipeId('new_recipe'), type: 'crafting_shaped',
      cells: ['', '', '', '', '', '', '', '', ''], ingredients: [''], ingredient: '',
      grids: { crafting_shaped: ['', '', '', '', '', '', '', '', ''] },
      gridMeta: { crafting_shaped: { cols: 3, rows: 3 } },
      result: { id: '', count: 1 }, cookingtime: '', experience: '', group: ''
    };
  }
  function renderRecipes() {
    if (!recipeListEl) return;
    recipeListEl.replaceChildren();
    if (!S.recipes.length) {
      recipeListEl.appendChild(emptyState('还没有配方。支持有序合成（3×3 网格）、自定义合成台 / 熔炉配方、无序合成、熔炼、高炉、烟熏炉、切石机，产物可为本模组或原版物品。', '+', '添加配方', function () { addRecipe(); }));
    } else {
      S.recipes.forEach(function (r) { recipeListEl.appendChild(recipeCard(r)); });
    }
    updateCounts();
  }
  function addRecipe() {
    var r = newRecipe();
    S.recipes.push(r);
    openCards[r._key] = true;
    renderRecipes();
    refreshStructure();
    var el = document.getElementById('sec-recipes');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function recipeCard(r) {
    var idx = S.recipes.indexOf(r);
    if (!Array.isArray(r.ingredients) || !r.ingredients.length) r.ingredients = [''];
    if (!r.result || typeof r.result !== 'object') r.result = { id: '', count: 1 };
    ensureRecipeContainers(r);
    var body = h('div');
    var stationCrafter = r.type === 'station' ? findCrafter(r.station) : null;
    var isStation = r.type === 'station';
    var isShaped = r.type === 'crafting_shaped';
    var isStationReady = isStation && !!stationCrafter;
    var isMissingStation = isStation && !stationCrafter;
    var isFurnaceStation = isStationReady && crafterKind(stationCrafter) === 'furnace';
    if (!isMissingStation) {
      ensureRecipeGrid(r, recipeInterfaceKey(r));
      syncRecipeLegacy(r);
    }
    var typeLabel = isStation
      ? (stationCrafter ? crafterKindLabel(stationCrafter) + ' · ' + (stationCrafter.name || stationCrafter.id) : '自定义功能方块')
      : (RECIPE_TYPE_LABEL[r.type] || r.type);

    var typeSelect = h('select', { class: 'recipe-type-select', title: '选择配方类型' });
    RECIPE_TYPES.forEach(function (t) {
      typeSelect.appendChild(h('option', { value: t.value, text: t.label }));
    });
    (S.crafters || []).forEach(function (c) {
      typeSelect.appendChild(h('option', { value: 'station:' + (c.id || ''), text: crafterKindLabel(c) + ' · ' + (c.name || c.id) }));
    });
    if (isStation && !stationCrafter) {
      typeSelect.appendChild(h('option', { value: 'station:' + (r.station || ''), text: '自定义功能方块 · ' + (r.station || '未指定') + '（不可用）' }));
    }
    typeSelect.value = isStation ? ('station:' + (r.station || '')) : r.type;
    typeSelect.addEventListener('change', function () {
      var v = typeSelect.value;
      if (v.indexOf('station:') === 0) {
        var cid = v.slice('station:'.length);
        var c = findCrafter(cid);
        if (!c) { renderRecipes(); return; }
        if (r.type === 'station' && String(r.station || '') === cid) return;
        r.type = 'station';
        r.station = cid;
        ensureRecipeGrid(r, 'station:' + cid, true);
        syncRecipeLegacy(r);
      } else {
        if (r.type === v) return;
        r.type = v;
        delete r.station;
        ensureRecipeGrid(r, v, true);
        syncRecipeLegacy(r);
      }
      renderRecipes();
      schedulePreview();
    });
    var typeRow = h('div', { class: 'recipe-type-row' },
      h('div', { class: 'field recipe-type-field' },
        h('label', { class: 'lbl', text: '配方类型' }),
        typeSelect));
    body.appendChild(typeRow);
    if (isMissingStation) {
      body.appendChild(h('div', { class: 'note', text: '此配方引用的自定义合成台或熔炉已被删除或尚未选择，请在上方“配方类型”下拉框中选择一个自定义合成台或熔炉来重新指定。' }));
    }

    var paintResult = null;
    body.appendChild(h('div', { class: 'grid3' },
      textField('配方 ID', r, 'id', { hint: '小写字母/数字/下划线，同类配方内唯一' }),
      numField('产物数量', r.result, 'count', { min: 1, max: 64, onInput: function () { if (paintResult) paintResult(); } }),
      textField('分组 group（可选）', r, 'group', { placeholder: '留空即可', hint: '相同分组在配方书中归类' })));

    if (isMissingStation) {
      var brokenPanel = recipeSearchPanel(r, {
        placeholder: '搜索中文名或物品 ID，例如：木板、铁锭、红石…',
        getTargets: function () { return [{ value: 'result', label: '产物 ID', role: 'out' }]; },
        getActive: function () { return 'result'; },
        setActive: function () {},
        getValue: function () { return String(r.result.id || ''); },
        onTargetChange: function () {},
        onPick: function (t, id) { r.result.id = id; renderRecipes(); schedulePreview(); }
      });
      body.appendChild(h('div', { class: 'subhead', text: '物品 ID 查询（支持中文名搜索；点击结果填入产物 ID）' }));
      body.appendChild(brokenPanel.el);
      brokenPanel.sync();
      var brokenInfo = lookupIngredient(r.result && r.result.id);
      return card(r._key, {
        glyph: '合',
        title: (r.result && r.result.id) ? ((brokenInfo && brokenInfo.label) || r.result.id) + (numOr(r.result.count, 1) > 1 ? ' ×' + numOr(r.result.count, 1) : '') : '未设置产物',
        sub: typeLabel,
        tags: [[typeLabel, 'gold']],
        actions: [
          iconButton('复制', '复制配方', function () {
            var copy = JSON.parse(JSON.stringify(r));
            copy._key = nk(); copy.id = nextRecipeId(r.id + '_copy');
            S.recipes.splice(idx + 1, 0, copy);
            openCards[copy._key] = true;
            renderRecipes(); refreshStructure();
          }),
          iconButton('删除', '删除配方', function () {
            S.recipes.splice(idx, 1); renderRecipes(); refreshStructure(); toast('已删除配方');
          }, 'danger')
        ],
        body: body
      });
    }

    if (r.type === 'smelting' || r.type === 'blasting' || r.type === 'smoking') {
      var isSmelt = r.type === 'smelting';
      body.appendChild(h('div', { class: 'grid2', style: 'margin-top:12px' },
        numField('烹饪时间（刻 tick）', r, 'cookingtime', { min: 1, step: '20', placeholder: isSmelt ? '200' : '100', hint: isSmelt ? '默认 200 刻（10 秒）' : '默认 100 刻（5 秒）' }),
        numField('经验值', r, 'experience', { min: 0, step: '0.1', placeholder: '0.7', hint: '取出产物时给予的经验' })));
    }

    var gridEditor = (isShaped || isStationReady) && !isFurnaceStation;
    var gridKey = recipeInterfaceKey(r);
    var dims = recipeGridDims(r, gridKey);
    var cols = dims.cols, rows = dims.rows;
    var totalCells = gridEditor ? cols * rows : 1;
    var cells = ensureRecipeGrid(r, gridKey);
    var selectedCell = 0;
    var activeTarget = 'grid';
    var searchPanel = null;
    var syncActive = null;
    var paintCells = null;
    var patternEl = gridEditor ? h('div', { class: 'pattern-preview' }) : null;

    var grid = h('div', { class: 'craft-grid' + (gridEditor ? '' : ' is-single') });
    grid.style.setProperty('--craft-cols', String(cols));
    grid.style.setProperty('--craft-rows', String(rows));
    var cellBtns = [];
    for (var ci = 0; ci < totalCells; ci++) {
      (function (pos) {
        var cr = Math.floor(pos / cols) + 1, cc = pos % cols + 1;
        var cellTitle = gridEditor ? ('第 ' + cr + ' 行 第 ' + cc + ' 列 · 左键选中，右键清除') : '材料格 · 左键选中，右键清除';
        var b = h('button', { class: 'craft-cell', type: 'button', title: cellTitle });
        b.addEventListener('click', function () {
          selectedCell = pos;
          activeTarget = 'grid';
          syncActive();
          paintCells();
          if (searchPanel) searchPanel.sync();
        });
        b.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          cells[pos] = '';
          syncRecipeLegacy(r);
          paintCells();
          if (activeTarget !== 'result' && selectedCell === pos) syncActive();
          if (searchPanel) searchPanel.sync();
          schedulePreview();
        });
        cellBtns.push(b);
        grid.appendChild(b);
      })(ci);
    }

    var resultCell = h('div', { class: 'craft-cell', tabindex: '0', role: 'button', title: '点击选择产物格（边框会移动到产物格）' });
    var chooseResult = function () {
      activeTarget = 'result';
      syncActive();
      paintCells();
      if (searchPanel) searchPanel.sync();
    };
    resultCell.addEventListener('click', chooseResult);
    resultCell.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseResult(); }
    });
    var resultCount = h('div', { class: 'result-count' });
    var resultLabel = h('div', { class: 'slot-label', text: '产物' });
    var resultBox = h('div', { class: 'craft-result' }, resultLabel, resultCell, resultCount);
    var gridPanel = h('div', { class: 'craft-grid-panel' }, grid);
    var craftWrap = h('div', { class: 'craft-wrap' }, gridPanel, h('div', { class: 'craft-arrow', text: '→' }), resultBox);

    var activeLabel = h('span', { class: 'lbl', text: '当前格 (1,1)' });
    var activeCurrent = h('span', { class: 'ing-current' });
    var activeInput = h('input', { type: 'text', list: 'dl-items', placeholder: '直接输入完整材料 ID，如 minecraft:stick 或 rubymod:ruby', spellcheck: 'false', autocomplete: 'off' });
    activeInput.addEventListener('input', function () {
      if (activeTarget === 'result') {
        r.result.id = activeInput.value;
        paintResult();
      } else {
        cells[selectedCell] = activeInput.value;
        syncRecipeLegacy(r);
        paintCells();
      }
      syncActive();
      schedulePreview();
    });
    activeInput.addEventListener('focus', function () { if (searchPanel) searchPanel.sync(); });
    var activeClearBtn = h('button', { class: 'btn tiny ghost', type: 'button', text: '清空当前格', onclick: function () {
      if (activeTarget === 'result') {
        r.result.id = '';
      } else {
        cells[selectedCell] = '';
        syncRecipeLegacy(r);
      }
      syncActive();
      paintCells();
      if (searchPanel) searchPanel.sync();
      schedulePreview();
    } });
    var activeBarKids = [activeLabel, activeCurrent, activeInput, activeClearBtn];
    if (totalCells > 1) {
      activeBarKids.push(h('button', { class: 'btn tiny danger', type: 'button', text: '清空全部', onclick: function () {
        for (var i = 0; i < cells.length; i++) cells[i] = '';
        syncRecipeLegacy(r);
        syncActive();
        paintCells();
        if (searchPanel) searchPanel.sync();
        schedulePreview();
      } }));
    }
    var activeBar = h('div', { class: 'ing-active-bar' }, activeBarKids);

    var singleInputLabel = r.type === 'crafting_shapeless' ? '无序合成材料'
      : r.type === 'stonecutting' ? '切石机输入'
      : r.type === 'smelting' ? '熔炼输入'
      : r.type === 'blasting' ? '高炉输入'
      : r.type === 'smoking' ? '烟熏炉输入'
      : isFurnaceStation ? '熔炉输入'
      : '材料输入';

    searchPanel = recipeSearchPanel(r, {
      placeholder: '搜索中文名或物品 ID，例如：木板、铁锭、红石…',
      getTargets: function () {
        if (gridEditor) {
          var row = Math.floor(selectedCell / cols) + 1, col = selectedCell % cols + 1;
          return [
            { value: 'grid', label: '合成格 (' + row + ',' + col + ')', role: 'in' },
            { value: 'result', label: '产物 ID', role: 'out' }
          ];
        }
        return [
          { value: 'grid', label: singleInputLabel, role: 'in' },
          { value: 'result', label: '产物 ID', role: 'out' }
        ];
      },
      getActive: function () { return activeTarget; },
      setActive: function (v) { activeTarget = v === 'result' ? 'result' : 'grid'; },
      getValue: function (v) { return v === 'result' ? String(r.result.id || '') : String(cells[selectedCell] || ''); },
      onTargetChange: function () { syncActive(); paintCells(); },
      onPick: function (t, id) {
        if (t.value === 'result') {
          r.result.id = id;
          activeTarget = 'result';
        } else {
          cells[selectedCell] = id;
          syncRecipeLegacy(r);
          activeTarget = 'grid';
        }
        syncActive();
        paintCells();
        schedulePreview();
        if (searchPanel) searchPanel.setActive(id);
      }
    });

    paintResult = function () {
      var val = String(r.result.id || '').trim();
      resultCell.replaceChildren();
      if (val) resultCell.appendChild(swatchNode(val, 44));
      resultCount.textContent = '× ' + numOr(r.result.count, 1);
      resultLabel.textContent = val ? ingredientDisplayName(val) : '产物（未设置）';
      if (activeTarget === 'result') syncActive();
    };

    var paintPattern = function () {
      if (!patternEl) return;
      var d = deriveShapedN(cells, cols, rows);
      patternEl.replaceChildren();
      if (!d.pattern.length) {
        patternEl.appendChild(h('span', { text: '尚未放置材料 · 选中格子后在下方搜索中文名 / 物品 ID，点击结果即可填入' }));
      } else {
        patternEl.appendChild(h('b', { text: 'pattern  ' }));
        patternEl.appendChild(document.createTextNode(JSON.stringify(d.pattern)));
        patternEl.appendChild(document.createTextNode('\nkey      '));
        patternEl.appendChild(document.createTextNode(JSON.stringify(d.key)));
        d.mapping.forEach(function (m) {
          patternEl.appendChild(document.createTextNode('\n  '));
          patternEl.appendChild(h('b', { text: m[0] }));
          patternEl.appendChild(document.createTextNode(' = ' + m[1] + '  (' + (ingredientDisplayName(m[1]) || '未知物品') + ')'));
        });
      }
    };

    paintCells = function () {
      var onResult = activeTarget === 'result';
      var d = gridEditor ? deriveShapedN(cells, cols, rows) : null;
      for (var i = 0; i < totalCells; i++) {
        var cell = cellBtns[i];
        cell.classList.toggle('active', !onResult && i === selectedCell);
        cell.replaceChildren();
        var val = cells[i];
        if (val && String(val).trim()) {
          cell.appendChild(swatchNode(val, 44));
          if (gridEditor) cell.appendChild(h('span', { class: 'cell-symbol', text: d.symbols[val] || '?' }));
        }
      }
      resultCell.classList.toggle('active', onResult);
      paintResult();
      paintPattern();
      if (searchPanel) searchPanel.setActive(onResult ? (r.result.id || '') : (cells[selectedCell] || ''));
    };

    syncActive = function () {
      var onResult = activeTarget === 'result';
      var row = Math.floor(selectedCell / cols) + 1, col = selectedCell % cols + 1;
      activeLabel.textContent = onResult ? '产物 ID' : (gridEditor ? '当前格 (' + row + ',' + col + ')' : '当前格 (1,1)');
      activeBar.classList.toggle('is-result', onResult);
      activeCurrent.replaceChildren();
      var val = onResult ? String(r.result.id || '') : String(cells[selectedCell] || '');
      if (val.trim()) {
        activeCurrent.appendChild(swatchNode(val, 24));
        activeCurrent.appendChild(h('span', { text: ingredientDisplayName(val) }));
        activeCurrent.title = val;
      } else {
        activeCurrent.appendChild(swatchNode('', 18));
        activeCurrent.appendChild(h('span', { text: onResult ? '未设置' : '空' }));
        activeCurrent.title = '';
      }
      if (document.activeElement !== activeInput) activeInput.value = val;
      activeInput.placeholder = onResult ? '直接输入产物 ID，如 rubymod:ruby 或 minecraft:apple' : '直接输入完整材料 ID，如 minecraft:stick 或 rubymod:ruby';
      activeClearBtn.textContent = onResult ? '清空产物' : '清空当前格';
    };

    var headText;
    if (isShaped) headText = '合成网格（点击格子后在下方输入或搜索材料，右键清除；点击产物格可切换搜索填入目标）';
    else if (isFurnaceStation) headText = '自定义熔炉配方（左侧放入 1 种原料，右侧设置产物与数量；点击产物格可切换编辑产物 ID）';
    else if (isStationReady) headText = '自定义合成台网格（' + cols + '×' + rows + '，点击格子后输入材料，右键清除；点击产物格可切换编辑产物 ID）';
    else headText = typeLabel + '配方（点击左侧材料格后在下方输入或搜索，右键清除；点击产物格可切换搜索填入目标）';

    body.appendChild(h('div', { class: 'subhead', text: headText }));
    body.appendChild(craftWrap);
    body.appendChild(activeBar);
    body.appendChild(h('div', { class: 'subhead', text: '物品 ID 查询（支持中文名搜索；点击结果填入当前选中的材料格或产物 ID）' }));
    body.appendChild(searchPanel.el);
    if (patternEl) body.appendChild(patternEl);

    if (isFurnaceStation) {
      var fsp = crafterBurnSpeed(stationCrafter);
      var fticks = Math.max(1, Math.ceil(200 / fsp));
      var fsecs = (fticks / 20).toFixed(2).replace(/\.?0+$/, '');
      body.appendChild(h('div', { class: 'note', text: '该配方只在这座自定义熔炉「' + (stationCrafter.name || stationCrafter.id) + '」中生效：每份原料基础烧制 200 刻，按熔炉燃烧速度 ×' + fsp + ' 计算为 ' + fticks + ' 刻（约 ' + fsecs + ' 秒）；燃烧速度同时影响燃料消耗速度（燃料燃烧时间 ÷' + fsp + '），原版熔炉、高炉、烟熏炉不会识别此配方。' + (crafterInheritsRecipes(stationCrafter) ? ' 这座熔炉已开启继承工作台/熔炉配方：专属配方优先，未匹配时使用熔炉配方（包含本工程普通熔炉配方、原版烧炼配方及数据包 / 其他模组添加的熔炉配方，按各自烹饪时间并受燃烧速度倍率影响）。' : '') }));
    } else if (isStationReady) {
      body.appendChild(h('div', { class: 'note', text: '该配方只在自定义合成台「' + (stationCrafter.name || stationCrafter.id) + '」中生效：图案会自动裁剪为最小矩形，并在 ' + cols + '×' + rows + ' 网格内任意位置匹配（其余格子必须为空）。斜杠命令和原版工作台不会识别此配方。' + (crafterInheritsRecipes(stationCrafter) ? ' 这个合成台已开启继承工作台/熔炉配方：专属配方优先，未匹配时使用工作台配方（包含本工程普通工作台配方、原版工作台配方及数据包 / 其他模组添加的工作台配方，受当前网格尺寸限制）。' : '') }));
    } else if (r.type === 'crafting_shapeless') {
      body.appendChild(h('div', { class: 'note', text: '无序合成只使用左侧材料格中的 1 种材料（顺序无关）；可在上方“物品 ID 查询”面板中搜索中文名 / 物品 ID 并填入材料格或产物格。' }));
    } else if (r.type === 'stonecutting') {
      body.appendChild(h('div', { class: 'note', text: '切石机无需燃料，直接按比例产出右侧产物与数量（1 个输入可兑换多份产物）。可在上方“物品 ID 查询”面板中搜索并填入材料或产物。' }));
    } else if (r.type === 'smelting' || r.type === 'blasting' || r.type === 'smoking') {
      var typeName = r.type === 'smelting' ? '熔炉' : (r.type === 'blasting' ? '高炉' : '烟熏炉');
      var speedNote = r.type === 'smelting' ? '默认 200 刻（10 秒）烧制 1 份' : '速度约为熔炉的 2 倍';
      body.appendChild(h('div', { class: 'note', text: '配方写入 data/<ns>/recipe/<id>.json（type: minecraft:' + r.type + '），在' + typeName + '中加工，' + speedNote + '。可在上方“物品 ID 查询”面板中搜索并填入材料或产物。' }));
    }

    syncActive();
    paintCells();
    searchPanel.sync();

    var resultInfo = lookupIngredient(r.result && r.result.id);
    return card(r._key, {
      glyph: '合',
      title: (r.result && r.result.id) ? ((resultInfo && resultInfo.label) || r.result.id) + (numOr(r.result.count, 1) > 1 ? ' ×' + numOr(r.result.count, 1) : '') : '未设置产物',
      sub: typeLabel,
      tags: [[typeLabel, 'gold']],
      actions: [
        iconButton('复制', '复制配方', function () {
          var copy = JSON.parse(JSON.stringify(r));
          copy._key = nk(); copy.id = nextRecipeId(r.id + '_copy');
          S.recipes.splice(idx + 1, 0, copy);
          openCards[copy._key] = true;
          renderRecipes(); refreshStructure();
        }),
        iconButton('删除', '删除配方', function () {
          S.recipes.splice(idx, 1); renderRecipes(); refreshStructure(); toast('已删除配方');
        }, 'danger')
      ],
      body: body
    });
  }

  // ---------------------------------------------------------------- mobs
  function renderMobs() {
    if (!mobListEl) return;
    mobListEl.replaceChildren();
    if (!S.mobs.length) {
      mobListEl.appendChild(emptyState('还没有生物。内置人形（64×64 皮肤，复用原版人形动作）与方块生物两种模板，支持敌对近战 / 中立反击 / 被动逃跑、掉落与自然生成。', '+', '添加生物', function () { addMob(); }));
    } else {
      S.mobs.forEach(function (m) { mobListEl.appendChild(mobCard(m)); });
    }
    updateCounts();
  }
  function newMob() {
    return {
      _key: nk(), id: nextId('mob'), name: '新生物', model: 'humanoid', behavior: 'hostile', texture: null,
      health: 20, damage: 3, speed: 0.25, followRange: 16, burnsInSunlight: false, size: 2,
      drops: [], xp: 5, spawnEgg: true, naturalSpawn: { enabled: false, weight: 10, minGroup: 1, maxGroup: 3 },
      aggro: { onHurt: true, onNearbyHurt: false, nearbyRadius: 8, equipmentTrigger: false, equipmentSlot: 'head', equipmentItem: '' }
    };
  }
  function addMob() {
    var m = newMob();
    S.mobs.push(m);
    openCards[m._key] = true;
    renderMobs();
    refreshStructure();
    var el = document.getElementById('sec-mobs');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function mobCard(m) {
    var idx = S.mobs.indexOf(m);
    if (!m.naturalSpawn) m.naturalSpawn = { enabled: false, weight: 10, minGroup: 1, maxGroup: 2 };
    if (!Array.isArray(m.drops)) m.drops = [];
    m.drops.forEach(function (d) { if (d.probability === undefined || d.probability === null) d.probability = 1; });
    if (!m.aggro) m.aggro = { onHurt: true, onNearbyHurt: false, nearbyRadius: 8, equipmentTrigger: false, equipmentSlot: 'head', equipmentItem: '' };
    if (!m.aggro.equipmentSlot) m.aggro.equipmentSlot = 'head';
    var body = h('div');
    var modelLabel = m.model === 'cube' ? '方块生物' : '人形';
    var behaviorLabel = m.behavior === 'hostile' ? '敌对' : (m.behavior === 'neutral' ? '中立' : '被动');

    body.appendChild(h('div', { class: 'grid4' },
      textField('生物 ID', m, 'id', { placeholder: 'ruby_zombie', hint: '实体 ID，小写字母/数字/下划线' }),
      textField('显示名称', m, 'name', { placeholder: '红宝石僵尸' }),
      selectField('实体模型模板', m, 'model', [{ value: 'humanoid', label: '人形 humanoid（64×64 皮肤）' }, { value: 'cube', label: '方块生物 cube（单个立方体）' }], {
        onChange: function () { renderMobs(); refreshStructure(); }
      }),
      selectField('行为模式', m, 'behavior', [
        { value: 'hostile', label: '敌对 hostile（主动攻击玩家）' },
        { value: 'neutral', label: '中立 neutral（受攻击/触犯条件后反击）' },
        { value: 'passive', label: '被动 passive（受伤逃跑）' }
      ], {
        onChange: function () { renderMobs(); refreshStructure(); }
      })));

    var second = h('div', { class: 'grid2', style: 'margin-top:12px' });
    second.appendChild(texturePicker({
      label: '生物材质', upload: m.texture, required: true,
      hint: m.model === 'cube' ? '仅支持 PNG；方块生物建议 16×16 或 32×32 的纯色/表情贴图' : '仅支持 PNG；人形请上传 64×64 的皮肤布局贴图（Standing 姿势）',
      onChange: function (u) { m.texture = u; renderMobs(); refreshStructure(); }
    }));
    var statsBox = h('div', { class: 'grid2' },
      numField('最大生命值', m, 'health', { min: 1, step: '1', hint: '20 = 玩家生命值基准' }),
      numField('移动速度', m, 'speed', { min: 0.01, max: 2, step: '0.01', hint: '原版僵尸约 0.23，玩家约 0.1' }),
      numField('攻击伤害', m, 'damage', { min: 0, step: '0.5', hint: m.behavior === 'passive' ? '被动生物不会攻击，此值不会生效' : '每次近战攻击造成的伤害' }),
      m.model === 'cube'
        ? numField('立方体尺寸', m, 'size', { min: 1, max: 8, hint: '1-8，影响碰撞箱大小与移动方式' })
        : numField('跟随距离', m, 'followRange', { min: 1, step: '1', hint: '发现/追击玩家的距离（格）' }));
    second.appendChild(statsBox);
    body.appendChild(second);

    var checks = h('div', { class: 'inline-row', style: 'margin-top:12px' });
    checks.appendChild(checkField('生成刷怪蛋', m.spawnEgg, function (v) { m.spawnEgg = v; refreshStructure(); }));
    if (m.model === 'humanoid' && m.behavior === 'hostile') {
      checks.appendChild(checkField('阳光直射下燃烧', m.burnsInSunlight, function (v) { m.burnsInSunlight = v; }));
    } else if (m.model === 'cube' && m.behavior === 'hostile') {
      checks.appendChild(h('span', { class: 'hint', text: '方块生物不会在阳光下燃烧。' }));
    }
    body.appendChild(checks);
    if (m.behavior === 'passive') body.appendChild(h('div', { class: 'note', text: '被动生物：不会主动攻击玩家，受到伤害后会以更快速度逃跑；生命值与移动速度生效。' }));
    if (m.behavior === 'neutral') {
      var ag = m.aggro;
      body.appendChild(h('div', { class: 'subhead', text: '中立仇恨条件（类似北极熊 / 僵尸猪灵）' }));
      var agBox = h('div');
      var paintAggro = function () {
        agBox.replaceChildren();
        agBox.appendChild(checkRow('受到玩家攻击时反击', ag, 'onHurt', { noPad: true, onChange: paintAggro }));
        agBox.appendChild(checkRow('附近同类被玩家攻击时一起仇恨', ag, 'onNearbyHurt', { noPad: true, onChange: paintAggro }));
        if (ag.onNearbyHurt) {
          agBox.appendChild(h('div', { class: 'grid3', style: 'margin-top:8px;max-width:560px' },
            numField('同类仇恨半径（格）', ag, 'nearbyRadius', { min: 1, max: 32, step: '1', hint: '范围内同类型中立生物会一起锁定攻击者' })));
        }
        agBox.appendChild(checkRow('玩家未穿戴指定装备时主动仇恨', ag, 'equipmentTrigger', { noPad: true, onChange: paintAggro }));
        if (ag.equipmentTrigger) {
          agBox.appendChild(h('div', { class: 'grid2', style: 'margin-top:8px' },
            selectField('检查的装备部位', ag, 'equipmentSlot', [
              { value: 'head', label: '头盔 head' },
              { value: 'chest', label: '胸甲 chest' },
              { value: 'legs', label: '护腿 legs' },
              { value: 'feet', label: '靴子 feet' },
              { value: 'mainhand', label: '主手 mainhand' }
            ]),
            textField('要求穿戴的物品 ID', ag, 'equipmentItem', { list: 'dl-items', placeholder: 'minecraft:iron_helmet 或留空', hint: '玩家未穿戴该物品且进入 16 格范围时被主动仇恨；留空表示未指定装备时也触发' })));
        }
      };
      paintAggro();
      body.appendChild(agBox);
      body.appendChild(h('div', { class: 'note', text: '中立生物平时不会主动攻击，也不会因阳光燃烧；被玩家攻击（或附近同类被攻击 / 玩家未按要求穿戴装备）后会锁定该玩家反击，脱离战斗或目标死亡后恢复中立。' }));
    }

    body.appendChild(h('div', { class: 'subhead', text: '死亡掉落与经验' }));
    var dropsBox = h('div');
    function paintDrops() {
      dropsBox.replaceChildren();
      var dl = h('div', { class: 'dyn-list' });
      if (!m.drops.length) dl.appendChild(h('div', { class: 'dyn-empty', text: '未设置掉落物，击杀后只给经验。' }));
      m.drops.forEach(function (d, di) {
        var itemInput = h('input', { type: 'text', value: d.item || '', list: 'dl-items', placeholder: 'modid:ruby 或 minecraft:rotten_flesh', spellcheck: 'false', autocomplete: 'off' });
        itemInput.addEventListener('input', function () { d.item = itemInput.value; schedulePreview(); });
        var minInput = h('input', { type: 'number', value: d.min === undefined ? 1 : d.min, min: 1, max: 64, step: 1 });
        minInput.addEventListener('input', function () { d.min = minInput.value === '' ? '' : Number(minInput.value); schedulePreview(); });
        var maxInput = h('input', { type: 'number', value: d.max === undefined ? 1 : d.max, min: 1, max: 64, step: 1 });
        maxInput.addEventListener('input', function () { d.max = maxInput.value === '' ? '' : Number(maxInput.value); schedulePreview(); });
        var probInput = h('input', { type: 'number', value: d.probability === undefined || d.probability === null ? 1 : d.probability, min: 0, max: 1, step: 0.05, placeholder: '1', title: '0-1（1 = 必掉，0.5 = 50%，0 = 永不掉落）；每行独立判定，命中后在最少-最多数量间随机，留空默认 1' });
        probInput.addEventListener('input', function () { d.probability = probInput.value === '' ? '' : Number(probInput.value); schedulePreview(); });
        dl.appendChild(h('div', { class: 'dyn-row' },
          h('div', { class: 'field', style: 'flex:2 1 180px' }, h('label', { class: 'lbl', text: '掉落物品 ' + (di + 1) }), itemInput),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '最少' }), minInput),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '最多' }), maxInput),
          h('div', { class: 'field', style: 'flex:0 1 132px', title: probInput.title }, h('label', { class: 'lbl', text: '掉落概率（0-1）' }), probInput),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { m.drops.splice(di, 1); paintDrops(); schedulePreview(); } })));
      });
      dropsBox.appendChild(dl);
      dropsBox.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: '+ 添加掉落物', onclick: function () { m.drops.push({ item: '', min: 1, max: 1, probability: 1 }); paintDrops(); schedulePreview(); } }));
    }
    paintDrops();
    body.appendChild(dropsBox);
    body.appendChild(h('div', { class: 'grid2', style: 'margin-top:10px;max-width:420px' },
      numField('击杀经验值', m, 'xp', { min: 0, max: 100, hint: '玩家击杀时获得的经验点' })));

    body.appendChild(h('div', { class: 'subhead', text: '自然生成' }));
    var nsBox = h('div');
    function paintNs() {
      nsBox.replaceChildren();
      if (!m.naturalSpawn.enabled) {
        nsBox.appendChild(h('div', { class: 'dyn-empty', text: '未启用自然生成（仍可通过刷怪蛋或命令生成）。' }));
        return;
      }
      nsBox.appendChild(h('div', { class: 'grid3' },
        numField('生成权重', m.naturalSpawn, 'weight', { min: 1, max: 1000, hint: '越大越常见（原版僵尸 95，苦力怕 100）' }),
        numField('每组最少', m.naturalSpawn, 'minGroup', { min: 1, max: 32 }),
        numField('每组最多', m.naturalSpawn, 'maxGroup', { min: 1, max: 32 })));
    }
    paintNs();
    body.appendChild(checkRow('启用自然生成（主世界群系）', m.naturalSpawn, 'enabled', { noPad: true, onChange: function () { paintNs(); } }));
    body.appendChild(nsBox);
    body.appendChild(h('div', { class: 'note', text: '自然生成使用 Fabric 的 BiomeModifications 注入主世界群系，生成组大小与权重会写入生物群系生成表；敌对生物按 MONSTER、中立/被动生物按 CREATURE 类别刷新。' }));

    var modelTag = m.model === 'cube' ? '方块模型' : '人形模型';
    var behaviorTagColor = m.behavior === 'hostile' ? 'red' : (m.behavior === 'neutral' ? 'gold' : 'green');
    return card(m._key, {
      iconUpload: m.texture, glyph: '怪', title: m.name || m.id, sub: (S.mod.id || 'mymod') + ':' + m.id,
      tags: [[modelTag, 'blue'], [behaviorLabel, behaviorTagColor], m.spawnEgg ? ['刷怪蛋', ''] : null],
      actions: [
        iconButton('复制', '复制生物', function () {
          var copy = JSON.parse(JSON.stringify(m));
          copy._key = nk(); copy.id = nextId(m.id + '_copy'); copy.name = (m.name || m.id) + ' 副本';
          copy.drops.forEach(function (d) {});
          S.mobs.splice(idx + 1, 0, copy);
          openCards[copy._key] = true;
          renderMobs(); refreshStructure();
        }),
        iconButton('删除', '删除生物', function () { S.mobs.splice(idx, 1); renderMobs(); refreshStructure(); toast('已删除生物'); }, 'danger')
      ],
      body: body
    });
  }

  // ---------------------------------------------------------------- vanilla tweaks (mobs / recipes / chest loot)
  var VANILLA_BEHAVIOR_OPTS = [
    { value: 'keep', label: '不修改（保持原版 AI）' },
    { value: 'passive', label: '被动（不攻击玩家，也不反击）' },
    { value: 'neutral', label: '中立（受到玩家攻击后反击）' },
    { value: 'hostile', label: '敌对（主动攻击玩家）' }
  ];
  var VANILLA_MOB_DROP_MODE_OPTS = [
    { value: 'keep', label: '保持原版掉落' },
    { value: 'edit', label: '保留原版并增删（移除指定物品 + 追加掉落）' },
    { value: 'replace', label: '完全替换原版掉落' }
  ];
  var VANILLA_CHEST_MODE_OPTS = [
    { value: 'edit', label: '保留原版并增删（移除指定物品 + 追加掉落）' },
    { value: 'replace', label: '完全替换原版战利品' }
  ];
  var vanillaMobListEl = null, vanillaRecipeListEl = null, chestLootListEl = null;
  var vanillaTab = 'mobs', vanillaPanels = {}, vanillaTabBtns = {}, vanillaTabCountEls = {};
  function vanillaTabCount(id) {
    if (id === 'mobs') return (S.vanillaMobs || []).length;
    if (id === 'recipes') return (S.vanillaRecipes || []).length;
    if (id === 'chests') return (S.chestLoot || []).length;
    return enabledMixinCount();
  }
  function setVanillaTab(id) {
    if (!vanillaPanels[id]) return;
    vanillaTab = id;
    Object.keys(vanillaPanels).forEach(function (k) { vanillaPanels[k].hidden = k !== id; });
    Object.keys(vanillaTabBtns).forEach(function (k) {
      var b = vanillaTabBtns[k];
      var on = k === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function updateVanillaTabCounts() {
    Object.keys(vanillaTabCountEls).forEach(function (k) {
      var el = vanillaTabCountEls[k];
      if (!el) return;
      var n = vanillaTabCount(k);
      el.textContent = String(n);
      el.classList.toggle('has', n > 0);
    });
  }

  function appendLootDropsEditor(box, drops, opts) {
    opts = opts || {};
    function paint() {
      box.replaceChildren();
      var dl = h('div', { class: 'dyn-list' });
      if (!drops.length) dl.appendChild(h('div', { class: 'dyn-empty', text: opts.emptyText || '未添加额外掉落物。' }));
      drops.forEach(function (d, di) {
        var itemInput = h('input', { type: 'text', value: d.item || '', list: 'dl-items', placeholder: opts.placeholder || 'modid:ruby 或 minecraft:diamond', spellcheck: 'false', autocomplete: 'off' });
        itemInput.addEventListener('input', function () { d.item = itemInput.value; schedulePreview(); });
        var minInput = h('input', { type: 'number', value: d.min === undefined || d.min === null ? 1 : d.min, min: 1, max: 64, step: 1 });
        minInput.addEventListener('input', function () { d.min = minInput.value === '' ? '' : Number(minInput.value); schedulePreview(); });
        var maxInput = h('input', { type: 'number', value: d.max === undefined || d.max === null ? 1 : d.max, min: 1, max: 64, step: 1 });
        maxInput.addEventListener('input', function () { d.max = maxInput.value === '' ? '' : Number(maxInput.value); schedulePreview(); });
        var probInput = h('input', { type: 'number', value: d.probability === undefined || d.probability === null ? 1 : d.probability, min: 0, max: 1, step: 0.05, placeholder: '1', title: '0-1（1 = 必掉，0.5 = 50%，0 = 永不掉落）；每行独立判定，命中后在最少-最多数量间随机，留空默认 1' });
        probInput.addEventListener('input', function () { d.probability = probInput.value === '' ? '' : Number(probInput.value); schedulePreview(); });
        dl.appendChild(h('div', { class: 'dyn-row' },
          h('div', { class: 'field', style: 'flex:2 1 180px' }, h('label', { class: 'lbl', text: '掉落物品 ' + (di + 1) }), itemInput),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '最少' }), minInput),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '最多' }), maxInput),
          h('div', { class: 'field', style: 'flex:0 1 132px', title: probInput.title }, h('label', { class: 'lbl', text: '掉落概率（0-1）' }), probInput),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { drops.splice(di, 1); paint(); schedulePreview(); } })));
      });
      box.appendChild(dl);
      box.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: '+ 添加掉落物', onclick: function () { drops.push({ item: '', min: 1, max: 1, probability: 1 }); paint(); schedulePreview(); } }));
    }
    paint();
  }

  function appendItemListEditor(box, arr, opts) {
    opts = opts || {};
    function paint() {
      box.replaceChildren();
      var dl = h('div', { class: 'dyn-list' });
      if (!arr.length) dl.appendChild(h('div', { class: 'dyn-empty', text: opts.emptyText || '未添加物品。' }));
      arr.forEach(function (item, idx) {
        var input = h('input', { type: 'text', value: item || '', list: 'dl-items', placeholder: opts.placeholder || 'minecraft:diamond', spellcheck: 'false', autocomplete: 'off' });
        input.addEventListener('input', function () { arr[idx] = input.value; schedulePreview(); });
        dl.appendChild(h('div', { class: 'dyn-row' },
          h('div', { class: 'field', style: 'flex:1 1 240px' }, h('label', { class: 'lbl', text: (opts.label || '物品') + ' ' + (idx + 1) }), input),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { arr.splice(idx, 1); paint(); schedulePreview(); } })));
      });
      box.appendChild(dl);
      box.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: opts.addText || '+ 添加物品', onclick: function () { arr.push(''); paint(); schedulePreview(); } }));
    }
    paint();
  }

  function appendReplacementEditor(box, list) {
    function paint() {
      box.replaceChildren();
      var dl = h('div', { class: 'dyn-list' });
      if (!list.length) dl.appendChild(h('div', { class: 'dyn-empty', text: '未设置原料替换。' }));
      list.forEach(function (rp, idx) {
        var fromInput = h('input', { type: 'text', value: rp.from || '', list: 'dl-items', placeholder: '原原料，如 minecraft:coal 或 #minecraft:planks', spellcheck: 'false', autocomplete: 'off', title: '支持物品 ID 或 #标签；可省略 minecraft: 前缀' });
        fromInput.addEventListener('input', function () { rp.from = fromInput.value; schedulePreview(); });
        var toInput = h('input', { type: 'text', value: rp.to || '', list: 'dl-items', placeholder: '新原料，如 modid:ruby 或 minecraft:charcoal', spellcheck: 'false', autocomplete: 'off', title: '支持物品 ID 或 #标签；可省略 minecraft: 前缀' });
        toInput.addEventListener('input', function () { rp.to = toInput.value; schedulePreview(); });
        dl.appendChild(h('div', { class: 'dyn-row' },
          h('div', { class: 'field', style: 'flex:1 1 200px' }, h('label', { class: 'lbl', text: '原原料 ' + (idx + 1) }), fromInput),
          h('div', { class: 'field', style: 'flex:1 1 200px' }, h('label', { class: 'lbl', text: '替换为' }), toInput),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { list.splice(idx, 1); paint(); schedulePreview(); } })));
      });
      box.appendChild(dl);
      box.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: '+ 添加原料替换', onclick: function () { list.push({ from: '', to: '' }); paint(); schedulePreview(); } }));
    }
    paint();
  }

  function newVanillaMob() {
    var used = {};
    (S.vanillaMobs || []).forEach(function (m) { used[vanillaMobShort(m.id)] = 1; });
    var pick = VEXTRA_MOB_LIST.filter(function (m) { return !used[m.id]; })[0] || VEXTRA_MOB_LIST[0];
    return normalizeVanillaMob({ _key: nk(), id: pick ? 'minecraft:' + pick.id : 'minecraft:zombie', health: '', behavior: 'keep', variant: '', dropsMode: 'keep', removeItems: [], drops: [] });
  }
  function newVanillaRecipe() {
    return normalizeVanillaRecipe({ _key: nk(), recipeId: '', action: 'disable', setResult: false, resultId: '', resultCount: '', replacements: [] });
  }
  function newChestLoot() {
    var used = {};
    (S.chestLoot || []).forEach(function (c) { used[vanillaChestKey(c.table)] = 1; });
    var pick = VEXTRA_CHEST_IDS.filter(function (id) { return !used[id]; })[0] || VEXTRA_CHEST_IDS[0] || '';
    return normalizeChestLoot({ _key: nk(), table: pick, mode: 'edit', removeItems: [], drops: [] });
  }
  function addVanillaMob() {
    setVanillaTab('mobs');
    var vm = newVanillaMob();
    S.vanillaMobs.push(vm); openCards[vm._key] = true;
    renderVanilla(); refreshStructure();
    var el = document.getElementById('sec-vanilla');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function addVanillaRecipe() {
    setVanillaTab('recipes');
    var vr = newVanillaRecipe();
    S.vanillaRecipes.push(vr); openCards[vr._key] = true;
    renderVanilla(); refreshStructure();
    var el = document.getElementById('sec-vanilla');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function addChestLoot() {
    setVanillaTab('chests');
    var cl = newChestLoot();
    S.chestLoot.push(cl); openCards[cl._key] = true;
    renderVanilla(); refreshStructure();
    var el = document.getElementById('sec-vanilla');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function vanillaMobCard(vm) {
    var shortId = vanillaMobShort(vm.id);
    var info = VEXTRA_MOB_BY_ID[shortId] || { id: shortId, en: shortId, zh: '' };
    var vmeta = Gen.VANILLA_MOB_VARIANTS[shortId];
    var body = h('div');
    var mobOpts = VEXTRA_MOB_LIST.map(function (m) { return { value: 'minecraft:' + m.id, label: (m.zh ? m.zh + ' ' : '') + m.en + '（' + m.id + '）' }; });
    body.appendChild(h('div', { class: 'grid4' },
      selectField('原版生物', vm, 'id', mobOpts, { onChange: function (val) {
        vm.id = val;
        var newMeta = Gen.VANILLA_MOB_VARIANTS[vanillaMobShort(val)];
        if (!newMeta || !newMeta.values.some(function (v) { return v[0] === vm.variant; })) vm.variant = '';
        renderVanilla(); refreshStructure();
      } }),
      numField('最大生命值（绝对值）', vm, 'health', { min: 1, max: 100000, step: 1, placeholder: '留空 = 保持原版', hint: '留空保持原版；填写后覆盖该生物的最大生命值（新生成/加载时校正上限）。' }),
      selectField('行为模式', vm, 'behavior', VANILLA_BEHAVIOR_OPTS, { onChange: function () { renderVanilla(); refreshStructure(); } }),
      vmeta ? selectField('变种', vm, 'variant', [{ value: '', label: '保持原版' }].concat(vmeta.values.map(function (v) { return { value: v[0], label: v[1] + '（' + v[0] + '）' }; })), { onChange: function () { renderVanilla(); refreshStructure(); } })
        : h('div', { class: 'field' }, h('label', { class: 'lbl', text: '变种' }), h('div', { class: 'hint', style: 'padding-top:8px', text: '该生物没有可修改的变种。' }))));
    var bnotes = {
      keep: '不修改原版行为。',
      passive: '被动：不会主动锁定玩家，也不会对玩家造成近战伤害（通过 Mixin 拦截玩家目标设置、canAttack 与 doHurtTarget）。',
      neutral: '中立：清除主动攻击玩家的目标，仅在受到玩家攻击后反击；原本没有攻击手段的生物会补充近战 AI 与 3 点基础攻击力。',
      hostile: '敌对：清除原有目标并主动寻找、近战攻击玩家；原本被动的生物会补充近战 AI 与 3 点基础攻击力（原本敌对生物无需额外改动）。'
    };
    body.appendChild(h('div', { class: 'note', text: bnotes[vm.behavior] || bnotes.keep }));

    body.appendChild(h('div', { class: 'subhead', text: '原版掉落物修改' }));
    body.appendChild(selectField('掉落修改模式', vm, 'dropsMode', VANILLA_MOB_DROP_MODE_OPTS, { onChange: function () { renderVanilla(); refreshStructure(); } }));
    if (vm.dropsMode !== 'keep') {
      if (vm.dropsMode === 'edit') {
        body.appendChild(h('div', { class: 'subhead', text: '从原版掉落中移除的物品' }));
        var remBox = h('div'); body.appendChild(remBox);
        appendItemListEditor(remBox, vm.removeItems, { label: '移除物品', addText: '+ 添加移除物品', placeholder: 'minecraft:rotten_flesh', emptyText: '未设置移除物品，保留全部原版掉落条目。' });
      }
      body.appendChild(h('div', { class: 'subhead', text: vm.dropsMode === 'replace' ? '替换后的掉落物' : '额外追加的掉落物' }));
      var dropBox = h('div'); body.appendChild(dropBox);
      appendLootDropsEditor(dropBox, vm.drops);
      body.appendChild(h('div', { class: 'note', text: '生成 data/minecraft/loot_table/entities/' + shortId + '.json 覆盖原版实体战利品表；每项额外掉落独立判定概率，数量在最少-最多之间随机。' + (shortId === 'sheep' ? '羊的各色羊毛位于子表 entities/sheep/<颜色>.json：移除对应颜色羊毛或使用“完全替换”时会自动覆盖这些子表。' : '') }));
    }

    var tags = [[(info.zh ? info.zh + ' ' : '') + info.en, 'blue']];
    if (vm.health !== '' && vm.health !== undefined && vm.health !== null) tags.push(['生命 ' + vm.health, 'gold']);
    if (vm.behavior !== 'keep') tags.push(['行为 ' + vanillaBehaviorLabel(vm.behavior), vm.behavior === 'hostile' ? 'red' : (vm.behavior === 'neutral' ? 'gold' : 'green')]);
    if (vm.variant) { var vv = vmeta && vmeta.values.filter(function (x) { return x[0] === vm.variant; })[0]; tags.push(['变种 ' + (vv ? vv[1] : vm.variant), '']); }
    if (vm.dropsMode !== 'keep') tags.push([vm.dropsMode === 'replace' ? '替换掉落' : '增删掉落', '']);
    var idx = S.vanillaMobs.indexOf(vm);
    return card(vm._key, {
      glyph: '怪', title: (info.zh ? info.zh + ' ' : '') + info.en, sub: 'minecraft:' + shortId, tags: tags,
      actions: [iconButton('删除', '删除该原版生物修改', function () { S.vanillaMobs.splice(idx, 1); renderVanilla(); refreshStructure(); toast('已删除原版生物修改'); }, 'danger')],
      body: body
    });
  }

  function vanillaRecipeCard(vr) {
    var body = h('div');
    var rKey = vanillaRecipeKey(vr.recipeId);
    var rec = VEXTRA.recipes[rKey];
    var infoEl = h('div', { class: 'note' });
    function paintInfo() {
      var k = vanillaRecipeKey(vr.recipeId);
      var r = VEXTRA.recipes[k];
      if (!r) { infoEl.textContent = '未找到原版配方：' + (vr.recipeId || '（未填写）') + '。请从候选下拉中选择或输入完整配方 ID，例如 minecraft:bread。'; return; }
      var out = vanillaRecipeOutputId(r);
      infoEl.textContent = '类型：' + vanillaRecipeTypeLabel(r.type) + ' · 产物：' + (out ? vanillaItemName(out) + '（' + out + '）' : '无 result 字段（可用原料替换）') + ' · 配方 ID：minecraft:' + k;
    }
    paintInfo();
    body.appendChild(h('div', { class: 'grid2' },
      textField('原版配方 ID', vr, 'recipeId', { list: 'dl-vanilla-recipes', placeholder: 'minecraft:bread', hint: '从候选列表选择或输入完整配方 ID；支持工作台合成、熔炼、切石、锻造、酿造等全部原版配方。', onInput: function () { paintInfo(); } }),
      selectField('操作', vr, 'action', [{ value: 'disable', label: '禁用配方（无法合成）' }, { value: 'modify', label: '修改配方（产物 / 原料）' }], { onChange: function () { renderVanilla(); refreshStructure(); } })));
    body.appendChild(infoEl);
    if (vr.action === 'disable') {
      body.appendChild(h('div', { class: 'note gold', text: '禁用：生成 data/minecraft/recipe/' + (rKey || '<配方ID>') + '.json，保留配方 ID，但材料换成空标签，永远匹配不上，工作台等界面不再显示该配方。' }));
    } else {
      body.appendChild(h('div', { class: 'subhead', text: '修改产物' }));
      body.appendChild(checkRow('替换产物 ID 与数量', vr, 'setResult', { noPad: true, onChange: function () { renderVanilla(); refreshStructure(); } }));
      if (vr.setResult) {
        var noRes = rec && (!rec.result || typeof rec.result !== 'object');
        body.appendChild(h('div', { class: 'grid2' },
          textField('新产物 ID', vr, 'resultId', { list: 'dl-items', placeholder: rec && rec.result && rec.result.id ? rec.result.id : 'minecraft:diamond', hint: '可填原版或本模组物品 ID' }),
          numField('新产物数量', vr, 'resultCount', { min: 1, max: 64, step: 1, placeholder: '留空 = 保持原版数量', hint: '1-64；留空保持原配方 result.count 不变' })));
        if (noRes) body.appendChild(h('div', { class: 'note gold', text: '当前配方没有 result 字段（例如特殊配方或使用 output 的酿造配方），无法替换产物；可改用下方原料替换。' }));
      }
      body.appendChild(h('div', { class: 'subhead', text: '替换原料' }));
      var repBox = h('div'); body.appendChild(repBox);
      appendReplacementEditor(repBox, vr.replacements);
      body.appendChild(h('div', { class: 'note', text: '原料替换会精确匹配并替换该配方中除 result/output 外的所有相同物品或 #标签引用（有序合成 key、无序合成 ingredients、熔炼/切石/锻造/酿造等字段）。原配方中找不到原原料时会在生成前报错。' }));
    }
    var typeLabel = rec ? vanillaRecipeTypeLabel(rec.type) : '未选择';
    var outId = rec ? vanillaRecipeOutputId(rec) : '';
    var tags = [[vr.action === 'modify' ? '修改' : '禁用', vr.action === 'modify' ? 'gold' : 'red'], [typeLabel, ''], outId ? [vanillaItemName(outId), ''] : null];
    var idx = S.vanillaRecipes.indexOf(vr);
    return card(vr._key, {
      glyph: '配', title: rKey ? 'minecraft:' + rKey : '未选择原版配方', sub: '原版配方覆盖 · data/minecraft/recipe/', tags: tags,
      actions: [iconButton('删除', '删除该原版配方修改', function () { S.vanillaRecipes.splice(idx, 1); renderVanilla(); refreshStructure(); toast('已删除原版配方修改'); }, 'danger')],
      body: body
    });
  }

  function chestLootCard(cl) {
    var body = h('div');
    var chestOpts = VEXTRA_CHEST_IDS.map(function (id) { return { value: id, label: vanillaChestLabel(id) + '（' + id + '）' }; });
    body.appendChild(h('div', { class: 'grid2' },
      selectField('战利品箱', cl, 'table', chestOpts, { onChange: function (val) { cl.table = val; renderVanilla(); refreshStructure(); } }),
      selectField('修改模式', cl, 'mode', VANILLA_CHEST_MODE_OPTS, { onChange: function () { renderVanilla(); refreshStructure(); } })));
    if (cl.mode === 'edit') {
      body.appendChild(h('div', { class: 'subhead', text: '从原版战利品中移除的物品' }));
      var remBox = h('div'); body.appendChild(remBox);
      appendItemListEditor(remBox, cl.removeItems, { label: '移除物品', addText: '+ 添加移除物品', placeholder: 'minecraft:diamond', emptyText: '未设置移除物品，保留全部原版战利品条目。' });
    }
    body.appendChild(h('div', { class: 'subhead', text: cl.mode === 'replace' ? '替换后的全部战利品' : '额外追加的战利品' }));
    var dropBox = h('div'); body.appendChild(dropBox);
    appendLootDropsEditor(dropBox, cl.drops);
    var emptyNote = cl.mode === 'replace' && !(cl.drops || []).filter(function (d) { return d && d.item && String(d.item).trim(); }).length ? '当前“完全替换”未添加任何掉落物，生成后该箱将不再产出原版战利品。' : '';
    body.appendChild(h('div', { class: 'note', text: '生成 data/minecraft/loot_table/chests/' + cl.table + '.json 覆盖原版箱子战利品表；每项额外掉落独立判定概率。' + (emptyNote ? ' ' + emptyNote : '') }));
    body.appendChild(h('div', { class: 'note', text: '移除物品只处理直接物品条目；嵌套 loot_table 条目（例如试炼密室 reward 引用子表）不会被递归删除，可单独添加对应子表修改。' }));
    var tags = [[vanillaChestLabel(cl.table), 'blue'], [cl.mode === 'replace' ? '完全替换' : '增删', cl.mode === 'replace' ? 'gold' : ''], (cl.drops || []).length ? ['追加 ' + cl.drops.length, ''] : null];
    var idx = S.chestLoot.indexOf(cl);
    return card(cl._key, {
      glyph: '箱', title: vanillaChestLabel(cl.table), sub: 'chests/' + cl.table, tags: tags,
      actions: [iconButton('删除', '删除该战利品箱修改', function () { S.chestLoot.splice(idx, 1); renderVanilla(); refreshStructure(); toast('已删除战利品箱修改'); }, 'danger')],
      body: body
    });
  }

  function renderVanilla() {
    if (vanillaMobListEl) {
      vanillaMobListEl.replaceChildren();
      if (!S.vanillaMobs.length) vanillaMobListEl.appendChild(emptyState('还没有原版生物修改。可以修改原版生物的最大生命值、行为模式（被动 / 中立 / 敌对）与变种，并移除、追加或替换掉落物。', '+', '添加原版生物修改', function () { addVanillaMob(); }));
      else S.vanillaMobs.forEach(function (vm) { vanillaMobListEl.appendChild(vanillaMobCard(vm)); });
    }
    if (vanillaRecipeListEl) {
      vanillaRecipeListEl.replaceChildren();
      if (!S.vanillaRecipes.length) vanillaRecipeListEl.appendChild(emptyState('还没有原版配方修改。可以禁用原版合成 / 加工配方，或替换产物、替换原料；支持全部 2107 个原版配方。', '+', '添加原版配方修改', function () { addVanillaRecipe(); }));
      else S.vanillaRecipes.forEach(function (vr) { vanillaRecipeListEl.appendChild(vanillaRecipeCard(vr)); });
    }
    if (chestLootListEl) {
      chestLootListEl.replaceChildren();
      if (!S.chestLoot.length) chestLootListEl.appendChild(emptyState('还没有战利品箱修改。可以移除、追加或完全替换原版箱子战利品表（地牢、要塞、末地城、村庄、试炼密室等 58 个箱子）。', '+', '添加战利品箱修改', function () { addChestLoot(); }));
      else S.chestLoot.forEach(function (cl) { chestLootListEl.appendChild(chestLootCard(cl)); });
    }
    updateCounts();
  }

  // ---------------------------------------------------------------- special blocks
  function newContainer() {
    return { id: nextId('storage_box'), name: '储物箱方块', texture: null, faceTextures: {}, rows: 3, hardness: 2.5, resistance: 2.5, sound: 'wood' };
  }
  function newRedstone() {
    return { id: nextId('redstone_lamp'), name: '红石机关方块', texture: null, faceTextures: {}, texturePowered: null, faceTexturesPowered: {}, hardness: 3, resistance: 3, sound: 'metal' };
  }
  function newCrop() {
    var id = nextId('ruby_crop');
    return { id: id, name: '新作物', seedsId: nextId(id + '_seeds'), seedsName: '作物种子', seedsTexture: null, textures: [null, null, null, null], product: 'minecraft:wheat', hardness: 0, sound: 'crop' };
  }
  function newAltar() {
    return { id: nextId('altar'), name: '祭坛', texture: null, faceTextures: {}, requiredBlock: 'minecraft:gold_block', effect: 'regeneration', duration: 10, amplifier: 0, particle: 'happy_villager', activationSound: 'amethyst_chime', hardness: 3.5, resistance: 3.5, sound: 'stone' };
  }
  function newCrafter(kind) {
    var isFurnace = kind === 'furnace';
    var id = nextId(isFurnace ? 'gem_furnace' : 'gem_table');
    return {
      _key: nk(), kind: isFurnace ? 'furnace' : 'crafting', id: id, name: isFurnace ? '新熔炉' : '新合成台',
      texture: null, faceTextures: {}, burnSpeed: 1, inheritRecipes: false,
      cols: 3, rows: 3, gridX: 30, gridY: 17, resultX: 124, resultY: 35,
      hardness: 2.5, resistance: 2.5, sound: isFurnace ? 'stone' : 'wood'
    };
  }
  function normalizeCrafter(c) {
    if (!c._key) c._key = nk();
    if (c.kind !== 'furnace') c.kind = 'crafting';
    if (!c.name) c.name = c.kind === 'furnace' ? '熔炉' : '合成台';
    if (!c.sound) c.sound = c.kind === 'furnace' ? 'stone' : 'wood';
    delete c.guiTexture;
    normalizeFaceTextures(c, 'faceTextures');
    c.inheritRecipes = crafterInheritsRecipes(c);
    delete c.inheritVanilla;
    if (c.burnSpeed === undefined || c.burnSpeed === null || c.burnSpeed === '' || !isFinite(Number(c.burnSpeed))) c.burnSpeed = 1;
    if (c.cols === undefined || c.cols === '') c.cols = 3;
    if (c.rows === undefined || c.rows === '') c.rows = 3;
    if (c.gridX === undefined || c.gridX === '') c.gridX = 30;
    if (c.gridY === undefined || c.gridY === '') c.gridY = 17;
    if (c.resultX === undefined || c.resultX === '') c.resultX = 124;
    if (c.resultY === undefined || c.resultY === '') c.resultY = 35;
    if (c.hardness === undefined || c.hardness === '') c.hardness = 2.5;
    if (c.resistance === undefined || c.resistance === '') c.resistance = 2.5;
    return c;
  }
  function newRitual() {
    var id = nextId('summon_altar');
    return {
      _key: nk(), id: id, name: '召唤仪式方块', texture: null, faceTextures: {}, summon: 'minecraft:iron_golem', triggerItem: '',
      consumeTrigger: false, consumeBlocks: false, layers: [{ dy: 0, rows: [' # '] }], keys: [],
      particle: 'happy_villager', activationSound: 'beacon_activate', hardness: 3.5, resistance: 3.5, sound: 'stone'
    };
  }
  function normalizeRitual(rt) {
    if (!rt._key) rt._key = nk();
    if (!rt.name) rt.name = '召唤仪式方块';
    normalizeFaceTextures(rt, 'faceTextures');
    if (!Array.isArray(rt.layers) || !rt.layers.length) rt.layers = [{ dy: 0, rows: [' # '] }];
    if (!Array.isArray(rt.keys)) rt.keys = [];
    if (!rt.particle) rt.particle = 'happy_villager';
    if (!rt.activationSound) rt.activationSound = 'beacon_activate';
    if (!rt.sound) rt.sound = 'stone';
    if (rt.hardness === undefined || rt.hardness === '') rt.hardness = 3.5;
    if (rt.resistance === undefined || rt.resistance === '') rt.resistance = 3.5;
    rt.layers.forEach(function (l) {
      if (!Array.isArray(l.rows) || !l.rows.length) l.rows = [' # '];
      if (l.dy === undefined || l.dy === '') l.dy = 0;
    });
    return rt;
  }
  function ritualSymbolsOf(rt) {
    var set = {}, out = [];
    (rt.layers || []).forEach(function (l) {
      (l.rows || []).forEach(function (row) {
        var s = String(row || '');
        for (var i = 0; i < s.length; i++) {
          var ch = s.charAt(i);
          if (ch === ' ' || ch === '.' || ch === '#') continue;
          if (!set[ch]) { set[ch] = 1; out.push(ch); }
        }
      });
    });
    return out;
  }
  function ensureRitualKeys(rt) {
    var have = {};
    (rt.keys || []).forEach(function (k) { if (k && k.symbol) have[k.symbol] = 1; });
    var added = 0;
    ritualSymbolsOf(rt).forEach(function (ch) { if (have[ch]) return; rt.keys.push({ symbol: ch, block: '' }); have[ch] = 1; added++; });
    return added;
  }
  function applyRitualPreset(rt, kind) {
    if (kind === 'golem') {
      rt.summon = 'minecraft:iron_golem';
      rt.layers = [{ dy: -2, rows: ['III'] }, { dy: -1, rows: [' I '] }];
      rt.keys = [{ symbol: 'I', block: 'minecraft:iron_block' }];
      rt.particle = 'happy_villager'; rt.activationSound = 'beacon_activate';
      rt.consumeTrigger = false; rt.consumeBlocks = false;
    } else if (kind === 'wither') {
      rt.summon = 'minecraft:wither';
      rt.layers = [{ dy: 0, rows: ['S#S'] }, { dy: 1, rows: ['HSH'] }, { dy: 2, rows: [' H '] }];
      rt.keys = [{ symbol: 'S', block: 'minecraft:soul_sand' }, { symbol: 'H', block: 'minecraft:wither_skeleton_skull' }];
      rt.particle = 'witch'; rt.activationSound = 'beacon_activate';
      rt.consumeTrigger = false; rt.consumeBlocks = false;
    }
  }

  function renderSpecial() {
    if (!specialListEl) return;
    specialListEl.replaceChildren();
    var ns = S.mod.id || 'mymod';

    // container
    var cBody;
    if (!S.container) {
      cBody = h('div', {}, h('div', { class: 'note', text: '可调容量的箱子类储物方块：右键打开储物界面，支持存入/取出物品与快捷移动；单个方块容量 1-12 行（每行 9 格，最多 108 格 = 2 个大箱子），相邻同类容器自动连接并合并容量；界面背景随行数自动适配，超过 6 行时固定 6 行视口并支持上下滚动。' }),
        h('button', { class: 'btn primary small', type: 'button', text: '启用储物容器方块', onclick: function () { S.container = newContainer(); openCards['sp_container'] = true; renderSpecial(); refreshStructure(); } }));
    } else {
      var c = S.container;
      if (c.rows === undefined || c.rows === null || c.rows === '') c.rows = 3;
      var containerPreviewBox = h('div', { class: 'gui-preview-box' });
      var containerPreviewInfo = h('div', { class: 'hint' });
      var containerPreviewRow = h('div', { class: 'gui-preview-row' }, containerPreviewBox, containerPreviewInfo);
      var containerNoteEl = h('div', { class: 'note' });
      var containerPreviewUrl = null;
      function containerRowsForUi() {
        var n = c.rows === undefined || c.rows === null || c.rows === '' ? 3 : Number(c.rows);
        return isFinite(n) ? Math.max(1, Math.min(12, Math.round(n))) : 3;
      }
      function refreshContainerUi() {
        if (containerPreviewUrl) { URL.revokeObjectURL(containerPreviewUrl); containerPreviewUrl = null; }
        containerPreviewBox.replaceChildren();
        var rows = containerRowsForUi();
        var viewport = Math.min(6, rows);
        var scrollable = rows > 6;
        var bytes = Gen.buildStorageGuiPng(viewport, scrollable);
        var w = scrollable ? 184 : 176;
        var hgt = 112 + viewport * 18;
        containerPreviewUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
        var img = h('img', { src: containerPreviewUrl, alt: '储物容器界面背景预览' });
        img.style.width = w + 'px';
        img.style.height = hgt + 'px';
        containerPreviewBox.appendChild(img);
        var totalSlots = rows * 9;
        containerPreviewInfo.textContent = scrollable
          ? '容量 ' + rows + ' 行 / ' + totalSlots + ' 格：固定 6 行视口（' + w + '×' + hgt + ' 背景 + 右侧滚动条），在界面内滚轮或拖动滚动条上下滚动。'
          : '容量 ' + rows + ' 行 / ' + totalSlots + ' 格：背景自动适配为 ' + w + '×' + hgt + '（' + rows + ' 行物品槽 + 玩家背包）。';
        var raw = c.rows === undefined || c.rows === null || c.rows === '' ? 3 : Number(c.rows);
        var rawOk = isFinite(raw) && Math.floor(raw) === raw && raw >= 1 && raw <= 12;
        containerNoteEl.innerHTML = '容量 <b>' + rows + ' 行 / ' + totalSlots + ' 格</b>（每行 9 格）；单个方块上限 12 行（108 格 = 2 个大箱子）。' +
          (rawOk ? '' : ' 当前输入无效，校验会提示修正。') +
          '相邻同类容器方块（任意方向）自动连接并合并容量：合并总行数 = 各连接方块行数之和；合并后小于 6 行同样自动适配背景，大于 6 行固定 6 行视口并上下滚动。破坏方块时该方块内物品会掉落到地面；连接结构变化会关闭已打开的界面，重新打开后按新容量显示。容器 ID：<b>' + ns + ':' + c.id + '</b>';
      }
      cBody = h('div', {},
        h('div', { class: 'grid3' },
          textField('方块 ID', c, 'id', { placeholder: 'ruby_chest', hint: '方块、方块实体与界面标题共用' }),
          textField('显示名称', c, 'name', { placeholder: '红宝石储物箱' }),
          selectField('放置音效', c, 'sound', SOUND_OPTS)),
        h('div', { style: 'margin-top:12px' },
          blockTexturePicker({
            label: '侧面贴图', holder: c, faceKey: 'faceTextures', upload: c.texture,
            onBaseChange: function (u) { c.texture = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          })),
        h('div', { class: 'grid3', style: 'margin-top:12px;max-width:620px' },
          numField('储存容量（行，1-12）', c, 'rows', { min: 1, max: 12, step: 1, tip: '每行 9 格；1–12 行（9–108 格）。6 行 = 54 格（大箱子），12 行 = 108 格（单个方块上限 = 2 个大箱子）。容量小于 6 行时背景自动适配高度；大于 6 行时固定 6 行视口并出现滚动条，可上下滚动。', onInput: refreshContainerUi }),
          numField('硬度', c, 'hardness', { min: 0, step: '0.5' }),
          numField('抗爆性', c, 'resistance', { min: 0, step: '0.5' })),
        containerPreviewRow,
        containerNoteEl);
      refreshContainerUi();
    }
    specialListEl.appendChild(card('sp_container', {
      iconUpload: S.container && S.container.texture, glyph: '箱', title: '储物容器方块', sub: '可调容量 1-12 行 · 相邻合并 · 滚动界面',
      tags: [S.container ? ['已启用', 'green'] : ['未启用', '']],
      actions: [iconButton(S.container ? '停用' : '启用', '切换储物容器', function () {
        if (S.container) { S.container = null; } else { S.container = newContainer(); }
        openCards['sp_container'] = true; renderSpecial(); refreshStructure();
      }, S.container ? 'danger' : 'primary')],
      body: cBody
    }));

    // redstone
    var rBody;
    if (!S.redstone) {
      rBody = h('div', {}, h('div', { class: 'note', text: '红石驱动方块：被红石信号充能时切换到 powered 状态与点亮材质，失去信号后恢复熄灭材质；无需红石粉连接逻辑。' }),
        h('button', { class: 'btn primary small', type: 'button', text: '启用红石驱动方块', onclick: function () { S.redstone = newRedstone(); openCards['sp_redstone'] = true; renderSpecial(); refreshStructure(); } }));
    } else {
      var rd = S.redstone;
      rBody = h('div', {},
        h('div', { class: 'grid3' },
          textField('方块 ID', rd, 'id', { placeholder: 'ruby_lamp' }),
          textField('显示名称', rd, 'name', { placeholder: '红宝石灯' }),
          selectField('放置音效', rd, 'sound', SOUND_OPTS)),
        h('div', { class: 'grid2', style: 'margin-top:12px' },
          blockTexturePicker({
            label: '未充能侧面贴图', holder: rd, faceKey: 'faceTextures', upload: rd.texture,
            hint: '未充能状态的默认侧面贴图：未添加的其他面都沿用此贴图；也作为物品栏与卡片图标',
            onBaseChange: function (u) { rd.texture = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          }),
          blockTexturePicker({
            label: '充能（点亮）侧面贴图', holder: rd, faceKey: 'faceTexturesPowered', upload: rd.texturePowered,
            hint: '充能点亮状态的默认侧面贴图：未添加的其他面都沿用此贴图',
            onBaseChange: function (u) { rd.texturePowered = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          })),
        h('div', { class: 'grid2', style: 'margin-top:12px;max-width:420px' },
          numField('硬度', rd, 'hardness', { min: 0, step: '0.5' }),
          numField('抗爆性', rd, 'resistance', { min: 0, step: '0.5' })),
        h('div', { class: 'note', text: '相邻方块（任意方向）发出红石信号时自动切换为 powered=true 并显示充能材质，信号消失后恢复；适合做红石灯、开关指示方块。' }));
    }
    specialListEl.appendChild(card('sp_redstone', {
      iconUpload: S.redstone && S.redstone.texture, glyph: '灯', title: '红石驱动方块', sub: '红石信号切换 powered 状态与双材质',
      tags: [S.redstone ? ['已启用', 'green'] : ['未启用', '']],
      actions: [iconButton(S.redstone ? '停用' : '启用', '切换红石驱动方块', function () {
        if (S.redstone) { S.redstone = null; } else { S.redstone = newRedstone(); }
        openCards['sp_redstone'] = true; renderSpecial(); refreshStructure();
      }, S.redstone ? 'danger' : 'primary')],
      body: rBody
    }));

    // crop
    var crBody;
    if (!S.crop) {
      crBody = h('div', {}, h('div', { class: 'note', text: '自定义作物：需要种子物品（独立物品栏贴图）与 4 张生长阶段材质（幼苗 → 成熟），玩家用种子右键耕地点种，等待随机刻生长，成熟后收获产物与种子。' }),
        h('button', { class: 'btn primary small', type: 'button', text: '启用自定义作物', onclick: function () { S.crop = newCrop(); openCards['sp_crop'] = true; renderSpecial(); refreshStructure(); } }));
    } else {
      var cr = S.crop;
      var cropGrid = h('div', { class: 'grid4', style: 'margin-top:12px' });
      for (var si = 0; si < 4; si++) {
        (function (stage) {
          cropGrid.appendChild(texturePicker({
            label: '阶段 ' + stage + ' 材质', upload: cr.textures && cr.textures[stage], required: true,
            hint: stage === 0 ? '刚播种的幼苗' : stage === 3 ? '成熟可收获' : '中间生长阶段',
            onChange: function (u) {
              cr.textures = cr.textures || [null, null, null, null];
              cr.textures[stage] = u;
              if (stage === 3) { renderSpecial(); }
              refreshStructure();
            }
          }));
        })(si);
      }
      crBody = h('div', {},
        h('div', { class: 'grid4' },
          textField('作物方块 ID', cr, 'id', { placeholder: 'ruby_crop' }),
          textField('作物显示名称', cr, 'name', { placeholder: '红宝石作物' }),
          textField('种子物品 ID', cr, 'seedsId', { placeholder: 'ruby_seeds', hint: '自动生成种子物品，需全局唯一' }),
          textField('种子显示名称', cr, 'seedsName', { placeholder: '红宝石种子' })),
        h('div', { class: 'grid4', style: 'margin-top:12px' },
          textField('收获产物 ID', cr, 'product', { list: 'dl-items', placeholder: 'modid:ruby 或 minecraft:wheat', hint: '成熟收获时的产物（同时会掉落种子）' }),
          numField('硬度', cr, 'hardness', { min: 0, step: '0.1', hint: '建议 0，类似原版作物' }),
          selectField('音效', cr, 'sound', SOUND_OPTS),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '种植说明' }), h('div', { class: 'hint', style: 'padding-top:6px', text: '种子可右键耕地点种，共 4 个阶段，成熟后破坏或右键收获。' }))),
        h('div', { class: 'subhead', text: '种子物品贴图（物品栏，PNG）' }),
        h('div', { style: 'max-width:520px' },
          texturePicker({
            label: '种子物品贴图', upload: cr.seedsTexture, required: true,
            hint: '仅用于物品栏中的种子物品图标；不会与作物放置后的生长阶段贴图共用',
            onChange: function (u) { cr.seedsTexture = u; refreshStructure(); }
          })),
        h('div', { class: 'subhead', text: '4 个生长阶段材质（PNG，放置后显示）' }),
        cropGrid,
        h('div', { class: 'note', html: '种子物品 <b>' + ns + ':' + (cr.seedsId || '') + '</b> 使用上方单独上传的物品栏贴图生成物品模型（不再共用阶段 0 材质），并自动加入创造标签页；作物方块会自动加入 minecraft:crops 与 maintains_farmland 标签，并随机在耕地上生长。' }));
    }
    specialListEl.appendChild(card('sp_crop', {
      iconUpload: S.crop && S.crop.textures && S.crop.textures[3], glyph: '苗', title: '自定义作物', sub: '种子物品 + 耕地种植 + 4 阶段生长 + 收获',
      tags: [S.crop ? ['已启用', 'green'] : ['未启用', '']],
      actions: [iconButton(S.crop ? '停用' : '启用', '切换自定义作物', function () {
        if (S.crop) { S.crop = null; } else { S.crop = newCrop(); }
        openCards['sp_crop'] = true; renderSpecial(); refreshStructure();
      }, S.crop ? 'danger' : 'primary')],
      body: crBody
    }));

    // altar
    var aBody;
    if (!S.altar) {
      aBody = h('div', {}, h('div', { class: 'note', text: '3×3 多方块祭坛核心：当核心同一层周围 8 个方块全部为指定方块时，右键触发粒子效果、音效并给予玩家短时药水效果。' }),
        h('button', { class: 'btn primary small', type: 'button', text: '启用多方块祭坛', onclick: function () { S.altar = newAltar(); openCards['sp_altar'] = true; renderSpecial(); refreshStructure(); } }));
    } else {
      var al = S.altar;
      aBody = h('div', {},
        h('div', { class: 'grid3' },
          textField('祭坛方块 ID', al, 'id', { placeholder: 'ruby_altar' }),
          textField('显示名称', al, 'name', { placeholder: '红宝石祭坛' }),
          selectField('放置音效', al, 'sound', SOUND_OPTS)),
        h('div', { style: 'margin-top:12px' },
          blockTexturePicker({
            label: '祭坛侧面贴图', holder: al, faceKey: 'faceTextures', upload: al.texture,
            onBaseChange: function (u) { al.texture = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          })),
        h('div', { class: 'grid3', style: 'margin-top:12px' },
          numField('硬度', al, 'hardness', { min: 0, step: '0.5' }),
          numField('抗爆性', al, 'resistance', { min: 0, step: '0.5' }),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '结构说明' }), h('div', { class: 'hint', style: 'padding-top:6px', text: '中心为祭坛，同一高度周围 8 格（3×3 去掉中心）必须全部为指定方块。' }))),
        h('div', { class: 'subhead', text: '触发条件与效果' }),
        h('div', { class: 'grid3' },
          textField('周围 8 格所需方块 ID', al, 'requiredBlock', { list: 'dl-blocks', placeholder: 'minecraft:gold_block', hint: '原版或本模组方块均可' }),
          selectField('给予玩家的药水效果', al, 'effect', EFFECTS),
          numField('持续时间（秒）', al, 'duration', { min: 1, max: 600, step: '1' })),
        h('div', { class: 'grid4', style: 'margin-top:12px' },
          selectField('效果等级', al, 'amplifier', [{ value: 0, label: 'I 级（amplifier 0）' }, { value: 1, label: 'II 级（amplifier 1）' }, { value: 2, label: 'III 级（amplifier 2）' }, { value: 3, label: 'IV 级（amplifier 3）' }, { value: 4, label: 'V 级（amplifier 4）' }]),
          selectField('粒子效果', al, 'particle', ALTAR_PARTICLE_OPTS),
          selectField('激活音效', al, 'activationSound', ALTAR_SOUND_OPTS),
          h('div', { class: 'field' }, h('label', { class: 'lbl', text: '提示' }), h('div', { class: 'hint', style: 'padding-top:6px', text: '结构成立时右键返回成功，否则无反应。' }))),
        h('div', { class: 'note', html: '激活时在祭坛上方生成粒子并播放音效，同时给右键玩家添加 <b>' + (EFFECTS.filter(function (e) { return e.value === al.effect; })[0] || { label: al.effect }).label + '</b> ' + numOr(al.duration, 10) + ' 秒。' }));
    }
    specialListEl.appendChild(card('sp_altar', {
      iconUpload: S.altar && S.altar.texture, glyph: '坛', title: '多方块祭坛', sub: '3×3 结构核心 · 粒子 + 音效 + 药水效果',
      tags: [S.altar ? ['已启用', 'green'] : ['未启用', '']],
      actions: [iconButton(S.altar ? '停用' : '启用', '切换多方块祭坛', function () {
        if (S.altar) { S.altar = null; } else { S.altar = newAltar(); }
        openCards['sp_altar'] = true; renderSpecial(); refreshStructure();
      }, S.altar ? 'danger' : 'primary')],
      body: aBody
    }));

    // crafters (crafting tables + furnaces)
    var cfBody = h('div');
    cfBody.appendChild(h('div', { class: 'note', text: '自定义功能方块：支持“合成台”（独立网格 GUI，可设置 1~6 列 × 1~5 行网格与槽位坐标）与“熔炉”（原版熔炉式输入 / 燃料 / 产物界面，可自定义燃烧速度）。添加后会立即出现在方块 / 物品图标库和“配方”页的类型按钮中，并可像其他方块一样被配方引用为材料。' }));
    var cfList = h('div');
    cfBody.appendChild(cfList);
    function paintCrafters() {
      cfList.replaceChildren();
      if (!S.crafters.length) {
        cfList.appendChild(h('div', { class: 'dyn-empty', text: '尚未添加自定义功能方块。点击下方按钮创建一个合成台或熔炉。' }));
      }
      S.crafters.forEach(function (c, ci) {
        normalizeCrafter(c);
        var lastId = c.id;
        var isFurnace = crafterKind(c) === 'furnace';
        var box = h('div', { class: 'sp-item' });
        box.appendChild(h('div', { class: 'sp-item-head' },
          h('div', {}, h('b', { text: (isFurnace ? '熔炉 #' : '合成台 #') + (ci + 1) + ' · ' + (c.name || c.id) }), h('span', { class: 'hint', text: '  ' + ns + ':' + c.id })),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: isFurnace ? '删除熔炉' : '删除合成台', onclick: function () {
            var removedId = c.id;
            S.crafters.splice(ci, 1);
            var reverted = 0;
            S.recipes.forEach(function (r) {
              if (r.type === 'station' && String(r.station || '') === String(removedId)) {
                revertStationRecipeToShaped(r, removedId);
                reverted++;
              }
            });
            renderSpecial(); refreshStructure(); updateDatalists();
            toast(reverted ? ('已删除功能方块，' + reverted + ' 个引用它的配方已恢复为有序合成') : '已删除功能方块');
          } })));
        box.appendChild(h('div', { class: 'grid4' },
          textField('方块 ID', c, 'id', { placeholder: isFurnace ? 'gem_furnace' : 'gem_table', hint: '同时作为方块 / 物品 / 界面标题 ID', onInput: function (v) {
            var old = String(lastId || '').trim();
            if (old !== String(v || '').trim()) {
              S.recipes.forEach(function (r) {
                if (r.type === 'station' && String(r.station || '').trim() === old) {
                  renameStationGrid(r, old, v);
                  r.station = v;
                }
              });
              lastId = v;
              updateDatalists();
              if (recipeListEl) renderRecipes();
            }
          } }),
          textField('显示名称', c, 'name', { placeholder: isFurnace ? '宝石熔炉' : '宝石合成台' }),
          selectField('方块类型', c, 'kind', CRAFTER_KIND_OPTS, { tip: '合成台：独立网格 GUI + 多格专属配方；熔炉：原版熔炉式输入 / 燃料 / 产物界面 + 自定义燃烧速度。切换类型时已有配方会按新网格大小转换（切换为熔炉只保留左上角 1 格原料）。', onChange: function (v) {
            var newKind = v === 'furnace' ? 'furnace' : 'crafting';
            var oldDefault = c.name === '新合成台' || c.name === '新熔炉';
            c.kind = newKind;
            if (oldDefault) c.name = newKind === 'furnace' ? '新熔炉' : '新合成台';
            if (c.burnSpeed === undefined || c.burnSpeed === null || c.burnSpeed === '') c.burnSpeed = 1;
            normalizeCrafter(c);
            syncCrafterRecipes(c);
            renderSpecial(); refreshStructure(); updateDatalists();
          } }),
          selectField('放置音效', c, 'sound', SOUND_OPTS)));
        var noteEl = h('div', { class: 'note' });
        var guiPreviewBox = h('div', { class: 'gui-preview-box' });
        var guiPreviewInfo = h('div', { class: 'hint' });
        var guiPreviewRow = h('div', { class: 'gui-preview-row' }, guiPreviewBox, guiPreviewInfo);
        var guiPreviewUrl = null;
        function compactSlotText(lay) {
          var item = lay.step - 2;
          return '槽距 ' + lay.step + 'px、物品图标 ' + item + '×' + item + '、点击 / 悬停范围 ' + lay.step + '×' + lay.step;
        }
        function refreshGuiPreview() {
          if (guiPreviewUrl) { URL.revokeObjectURL(guiPreviewUrl); guiPreviewUrl = null; }
          guiPreviewBox.replaceChildren();
          if (isFurnace) {
            guiPreviewInfo.textContent = '熔炉使用原版熔炉界面：输入槽 (56,17)、燃料槽 (56,53)、产物槽 (116,35)，带火焰与烧制进度箭头动画。';
            return;
          }
          var lay = Gen.crafterLayout(c);
          var compactTip = lay.compact ? lay.rows + ' 行使用紧凑槽位（' + compactSlotText(lay) + '）；' : '';
          if (!Gen.isDefaultCrafterLayout(c)) {
            var autoBytes = Gen.buildCrafterGuiPng(lay.cols, lay.rows, lay.gridX, lay.gridY, lay.resultX, lay.resultY);
            guiPreviewUrl = URL.createObjectURL(new Blob([autoBytes], { type: 'image/png' }));
            guiPreviewBox.appendChild(h('img', { src: guiPreviewUrl, alt: '自动生成的界面背景预览' }));
            guiPreviewInfo.textContent = '自动适配：按当前网格 / 产物槽 / 玩家背包生成 176×166 背景；' + compactTip + '修改网格大小或坐标会实时更新。';
          } else {
            guiPreviewInfo.textContent = '默认 3×3 原版布局：使用原版工作台背景；调整网格大小或坐标后将自动生成匹配的 176×166 背景。';
          }
        }
        function refreshNote() {
          var inheritRecipes = crafterInheritsRecipes(c);
          if (isFurnace) {
            var sp = crafterBurnSpeed(c);
            var ticks = Math.max(1, Math.ceil(200 / sp));
            var secs = (ticks / 20).toFixed(2).replace(/\.?0+$/, '');
            var coal = Math.max(1, Math.ceil(1600 / sp));
            noteEl.textContent = 'ID：' + ns + ':' + c.id + '；类型：熔炉；燃烧速度 ×' + sp + '：自定义配方每份基础烧制 200 刻 → ' + ticks + ' 刻（约 ' + secs + ' 秒）' + (inheritRecipes ? '，继承的熔炉配方按各自烹饪时间同样按倍率缩放' : '') + '；燃料燃烧时间 ÷' + sp + '（如煤炭 1600 → ' + coal + ' 刻，约 ' + Math.max(1, Math.floor(coal / ticks)) + ' 份/个）；继承工作台/熔炉配方：' + (inheritRecipes ? '已开启（专属配方优先，自动生效本工程及外部熔炉配方）' : '未开启（仅专属配方）') + '。使用原版熔炉界面：输入槽 (56,17)、燃料槽 (56,53)、产物槽 (116,35)。';
            return;
          }
          var dims = crafterDims(c);
          var lay = Gen.crafterLayout(c);
          var step = lay.step;
          var compact = lay.compact;
          var compactRange = compact ? (73 - lay.rows * step) : 0;
          var itemSize = step - 2;
          var bgNote = Gen.isDefaultCrafterLayout(c) ? '当前使用原版工作台背景（与原版 3×3 布局完全对齐）。' : '当前将自动生成适配该网格/坐标的 176×166 背景' + (compact ? '（' + lay.rows + ' 行紧凑槽位：每格 ' + step + 'px、物品图标 ' + itemSize + '×' + itemSize + '、点击 / 悬停范围 ' + step + '×' + step + '）' : '') + '。';
          noteEl.textContent = 'ID：' + ns + ':' + c.id + '；网格 ' + dims.cols + '×' + dims.rows + '（' + (dims.cols * step) + '×' + (dims.rows * step) + ' 像素）位于 (' + lay.gridX + ',' + lay.gridY + ')' + (compact ? '，' + lay.rows + ' 行紧凑槽位每格 ' + step + 'px、Y 需为 15-' + compactRange : '') + '，产物槽位于 (' + lay.resultX + ',' + lay.resultY + ')。GUI 尺寸固定 176×166，玩家背包固定在 y=84 以下；' + bgNote + '继承工作台/熔炉配方：' + (inheritRecipes ? '已开启（专属配方优先，自动生效本工程及外部工作台配方，受当前网格尺寸限制）' : '未开启（仅专属配方）') + '。';
          refreshGuiPreview();
        }
        if (isFurnace) {
          box.appendChild(h('div', { class: 'grid3', style: 'margin-top:12px' },
            numField('燃烧速度倍率（0.1-20）', c, 'burnSpeed', { min: 0.1, max: 20, step: 0.1, hint: '同时影响燃料燃烧速度与每份烧制时间；1 = 原版速度（200 刻 / 份）', onInput: function () { syncCrafterRecipes(c); refreshNote(); } }),
            numField('硬度', c, 'hardness', { min: 0, step: '0.5' }),
            numField('抗爆性', c, 'resistance', { min: 0, step: '0.5' })));
        } else {
          box.appendChild(h('div', { class: 'grid4', style: 'margin-top:12px' },
            numField('网格列数（1-6）', c, 'cols', { min: 1, max: 6, step: 1, hint: '配方网格宽度（常规每格 18px；4 行紧凑 14px；5 行 11px）', onInput: function () { syncCrafterRecipes(c); refreshNote(); } }),
            numField('网格行数（1-5）', c, 'rows', { min: 1, max: 5, step: 1, hint: '配方网格高度（1-5 行；4 行起自动使用紧凑槽位，5 行为 11px）', onInput: function () { syncCrafterRecipes(c); refreshNote(); } }),
            numField('网格起点 X', c, 'gridX', { min: 8, max: 150, step: 1, hint: 'GUI 内左上角 X；4 行按每格 14px、5 行按每格 11px 计算宽度 ≤ 168', onInput: refreshNote }),
            numField('网格起点 Y', c, 'gridY', { min: 8, max: 60, step: 1, hint: 'GUI 内左上角 Y；4 行需为 15-17，5 行需为 15-18', onInput: refreshNote })));
          box.appendChild(h('div', { class: 'grid4', style: 'margin-top:12px' },
            numField('产物槽 X', c, 'resultX', { min: 8, max: 150, step: 1, hint: '产物槽左上角 X', onInput: refreshNote }),
            numField('产物槽 Y', c, 'resultY', { min: 8, max: 60, step: 1, hint: '产物槽左上角 Y', onInput: refreshNote }),
            numField('硬度', c, 'hardness', { min: 0, step: '0.5' }),
            numField('抗爆性', c, 'resistance', { min: 0, step: '0.5' })));
        }
        box.appendChild(h('div', { style: 'margin-top:12px' },
          checkRow('继承工作台/熔炉配方（' + (isFurnace ? '熔炉烧炼' : '工作台合成') + '）', c, 'inheritRecipes', {
            tip: isFurnace
              ? '开启后，除专属配方外，这座熔炉会自动继承所有熔炉配方：包括本工程在配方页添加的普通熔炉配方、原版烧炼配方，以及数据包 / 其他模组添加到熔炉的配方；专属配方优先。无需再为普通熔炉配方单独创建专属配方。继承的配方按各自烹饪时间计算，并同样受燃烧速度倍率与燃料速度倍率影响。'
              : '开启后，除专属配方外，这张合成台会自动继承所有工作台配方：包括本工程在配方页添加的普通工作台配方、原版工作台配方，以及数据包 / 其他模组添加到工作台的配方（有序 / 无序 / 特殊合成）；专属配方优先。无需再为普通工作台配方单独创建专属配方。继承的配方图案需能放入当前网格列数 × 行数。',
            onChange: function () { syncCrafterRecipes(c); refreshNote(); }
          })));
        box.appendChild(h('div', { style: 'margin-top:12px' },
          blockTexturePicker({
            label: '方块侧面贴图', holder: c, faceKey: 'faceTextures', upload: c.texture,
            onBaseChange: function (u) { c.texture = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          })));
        refreshNote();
        box.appendChild(noteEl);
        if (!isFurnace) box.appendChild(guiPreviewRow);
        cfList.appendChild(box);
      });
    }
    paintCrafters();
    cfBody.appendChild(h('div', { class: 'inline-row', style: 'margin-top:10px' },
      h('button', { class: 'btn primary small', type: 'button', text: '+ 添加合成台方块', onclick: function () {
        S.crafters.push(newCrafter('crafting')); openCards['sp_crafters'] = true; renderSpecial(); refreshStructure(); updateDatalists();
      } }),
      h('button', { class: 'btn primary small', type: 'button', text: '+ 添加熔炉方块', onclick: function () {
        S.crafters.push(newCrafter('furnace')); openCards['sp_crafters'] = true; renderSpecial(); refreshStructure(); updateDatalists();
      } })));
    var craftingCount = S.crafters.filter(function (c) { return crafterKind(c) !== 'furnace'; }).length;
    var furnaceCount = S.crafters.length - craftingCount;
    specialListEl.appendChild(card('sp_crafters', {
      glyph: '工', title: '自定义合成台与熔炉（合成 / 熔炼类功能方块）', sub: '网格合成台 / 自定义燃烧速度熔炉 / 专属配方',
      tags: [S.crafters.length ? [[craftingCount ? craftingCount + ' 合成台' : '', furnaceCount ? furnaceCount + ' 熔炉' : ''].filter(Boolean).join(' · '), 'green'] : ['未添加', '']],
      actions: [iconButton('添加', '添加合成台方块', function () { S.crafters.push(newCrafter('crafting')); openCards['sp_crafters'] = true; renderSpecial(); refreshStructure(); updateDatalists(); }, 'primary')],
      body: cfBody
    }));

    // summoning rituals
    var rtBody = h('div');
    rtBody.appendChild(h('div', { class: 'note', text: '生物召唤仪式：放置一个“核心方块”，在其周围按多层字符图案摆好指定方块，右键核心方块即可召唤指定实体。支持自由配置层偏移、图案、触发物品、粒子与音效；可参考下方“铁傀儡 / 凋零”预设。' }));
    rtBody.appendChild(h('div', { class: 'note', text: '说明：仪式采用通用多方块检测实现，无法在不修改原版源码的前提下复刻原版凋零的爆炸 / 进度或铁傀儡的村庄声望等特殊逻辑，因此以“满足结构后直接召唤实体”的方式近似实现。' }));
    var rtList = h('div');
    rtBody.appendChild(rtList);
    function paintRituals() {
      rtList.replaceChildren();
      if (!S.rituals.length) rtList.appendChild(h('div', { class: 'dyn-empty', text: '尚未添加召唤仪式方块。点击下方按钮创建，或点击卡片右上角“添加”。' }));
      S.rituals.forEach(function (rt, ri) {
        normalizeRitual(rt);
        ensureRitualKeys(rt);
        var box = h('div', { class: 'sp-item' });
        box.appendChild(h('div', { class: 'sp-item-head' },
          h('div', {}, h('b', { text: '仪式 #' + (ri + 1) + ' · ' + (rt.name || rt.id) }), h('span', { class: 'hint', text: '  ' + ns + ':' + rt.id })),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除仪式', onclick: function () {
            S.rituals.splice(ri, 1);
            renderSpecial(); refreshStructure(); updateDatalists(); toast('已删除召唤仪式');
          } })));
        box.appendChild(h('div', { class: 'grid4' },
          textField('核心方块 ID', rt, 'id', { placeholder: 'summon_altar', hint: '方块与物品共用此 ID', onInput: function () { updateDatalists(); } }),
          textField('显示名称', rt, 'name', { placeholder: '召唤祭坛' }),
          textField('召唤实体 ID', rt, 'summon', { list: 'dl-mobs', placeholder: 'minecraft:iron_golem 或 modid:mob', hint: '支持原版与本模组生物 ID' }),
          textField('触发物品 ID（可选）', rt, 'triggerItem', { list: 'dl-items', placeholder: '留空 = 空手右键', hint: '手持该物品右键核心方块才会触发' })));
        box.appendChild(h('div', { style: 'margin-top:12px' },
          blockTexturePicker({
            label: '核心方块侧面贴图', holder: rt, faceKey: 'faceTextures', upload: rt.texture,
            onBaseChange: function (u) { rt.texture = u; renderSpecial(); refreshStructure(); },
            onFaceChange: function () { refreshStructure(); }
          })));
        box.appendChild(h('div', { class: 'grid3', style: 'margin-top:12px' },
          selectField('激活粒子', rt, 'particle', ALTAR_PARTICLE_OPTS),
          selectField('激活音效', rt, 'activationSound', ALTAR_SOUND_OPTS),
          selectField('放置音效', rt, 'sound', SOUND_OPTS)));
        box.appendChild(h('div', { class: 'grid2', style: 'margin-top:12px;max-width:420px' },
          numField('硬度', rt, 'hardness', { min: 0, step: '0.5' }),
          numField('抗爆性', rt, 'resistance', { min: 0, step: '0.5' })));
        box.appendChild(h('div', { class: 'inline-row', style: 'margin-top:10px' },
          checkField('消耗触发物品（每个消耗 1 个，创造模式不消耗）', rt.consumeTrigger, function (v) { rt.consumeTrigger = v; }),
          checkField('消耗参与结构的方块（触发后移除）', rt.consumeBlocks, function (v) { rt.consumeBlocks = v; })));
        box.appendChild(h('div', { class: 'inline-row', style: 'margin-top:8px' },
          h('button', { class: 'btn tiny ghost', type: 'button', text: '预设：铁傀儡', title: '在核心下方放置 3 个铁块（底层）+ 1 个铁块（中层）组成 T 形，核心方块相当于顶部南瓜', onclick: function () { applyRitualPreset(rt, 'golem'); openCards['sp_rituals'] = true; renderSpecial(); refreshStructure(); } }),
          h('button', { class: 'btn tiny ghost', type: 'button', text: '预设：凋零', title: '灵魂沙 + 凋灵骷髅头颅的经典凋零摆放（中心替换为核心方块）', onclick: function () { applyRitualPreset(rt, 'wither'); openCards['sp_rituals'] = true; renderSpecial(); refreshStructure(); } })));

        box.appendChild(h('div', { class: 'subhead', text: '多层结构图案（层偏移 dy + 每层字符图案）' }));
        var layersBox = h('div', { class: 'dyn-list' });
        var keysBox = h('div', { class: 'dyn-list' });
        function paintKeys() {
          keysBox.replaceChildren();
          if (!rt.keys.length) keysBox.appendChild(h('div', { class: 'dyn-empty', text: '尚未映射符号：填写图案中的字符（除 . # 空格 外）并对应到方块 ID。' }));
          rt.keys.forEach(function (k, ki) {
            var symInput = h('input', { type: 'text', value: k.symbol || '', maxlength: '1', placeholder: 'I' });
            symInput.addEventListener('input', function () { k.symbol = symInput.value.charAt(0); schedulePreview(); });
            var blkInput = h('input', { type: 'text', value: k.block || '', list: 'dl-blocks', placeholder: 'minecraft:iron_block', spellcheck: 'false', autocomplete: 'off' });
            blkInput.addEventListener('input', function () { k.block = blkInput.value; schedulePreview(); });
            keysBox.appendChild(h('div', { class: 'dyn-row' },
              h('div', { class: 'field', style: 'max-width:110px' }, h('label', { class: 'lbl', text: '符号' }), symInput),
              h('div', { class: 'field', style: 'flex:2 1 220px' }, h('label', { class: 'lbl', text: '对应方块 ID' }), blkInput),
              h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { rt.keys.splice(ki, 1); paintKeys(); schedulePreview(); } })));
          });
        }
        function paintLayers() {
          layersBox.replaceChildren();
          rt.layers.forEach(function (layer, li) {
            var dyInput = h('input', { type: 'number', min: -8, max: 8, step: 1, value: layer.dy === undefined ? 0 : layer.dy });
            dyInput.addEventListener('input', function () { layer.dy = dyInput.value === '' ? 0 : Number(dyInput.value); schedulePreview(); });
            var ta = h('textarea', { class: 'ritual-layer-text', rows: 4, spellcheck: 'false', placeholder: '每行一排：. = 必须为空气，# = 核心方块，空格 = 不检查，其它字符见下方符号表' });
            ta.value = (layer.rows || []).join('\n');
            ta.addEventListener('input', function () { layer.rows = ta.value.split(/\r?\n/); schedulePreview(); });
            ta.addEventListener('blur', function () { if (ensureRitualKeys(rt)) paintKeys(); });
            layersBox.appendChild(h('div', { class: 'dyn-row ritual-layer-row' },
              h('div', { class: 'field', style: 'max-width:110px' }, h('label', { class: 'lbl', text: '高度偏移 dy' }), dyInput),
              h('div', { class: 'field', style: 'flex:2 1 260px' }, h('label', { class: 'lbl', text: '图案行（每行一排，推荐等长）' }), ta),
              h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () {
                if (rt.layers.length <= 1) { toast('至少保留 1 层', 'error'); return; }
                rt.layers.splice(li, 1); paintLayers(); schedulePreview();
              } })));
          });
        }
        paintLayers();
        paintKeys();
        box.appendChild(layersBox);
        box.appendChild(h('div', { class: 'inline-row', style: 'margin-top:8px' },
          h('button', { class: 'btn small', type: 'button', text: '+ 添加结构层', onclick: function () {
            var last = rt.layers.length ? rt.layers[rt.layers.length - 1] : { dy: -1 };
            rt.layers.push({ dy: Number(last.dy || 0) + 1, rows: [' # '] });
            paintLayers(); schedulePreview();
          } }),
          h('span', { class: 'hint', text: 'dy=0 为核心方块所在层；正数在上方，负数在下方。图案以该层中心对齐，中心格始终是核心方块。' })));
        box.appendChild(h('div', { class: 'subhead', text: '符号 → 方块映射' }));
        box.appendChild(keysBox);
        box.appendChild(h('div', { class: 'inline-row', style: 'margin-top:8px' },
          h('button', { class: 'btn small', type: 'button', text: '+ 添加符号映射', onclick: function () { rt.keys.push({ symbol: '', block: '' }); paintKeys(); } }),
          h('button', { class: 'btn tiny ghost', type: 'button', text: '从图案识别符号', onclick: function () { var n = ensureRitualKeys(rt); paintKeys(); schedulePreview(); if (!n) toast('图案中的符号已全部识别', 'gold'); } })));
        box.appendChild(h('div', { class: 'note', text: '规则：. 表示该位置必须是空气；# 表示核心方块自身（仅中心格，自动跳过）；空格表示不检查；其他字符必须在上方映射到方块 ID。触发表格：手持触发物品（留空则空手）右键核心方块，结构完全匹配时播放粒子/音效并在核心上方召唤实体。' }));
        rtList.appendChild(box);
      });
    }
    paintRituals();
    rtBody.appendChild(h('div', { class: 'inline-row', style: 'margin-top:10px' },
      h('button', { class: 'btn primary small', type: 'button', text: '+ 添加召唤仪式方块', onclick: function () {
        S.rituals.push(newRitual()); openCards['sp_rituals'] = true; renderSpecial(); refreshStructure(); updateDatalists();
      } })));
    specialListEl.appendChild(card('sp_rituals', {
      glyph: '仪', title: '生物召唤仪式（多方块核心）', sub: '铁傀儡 / 凋零式自定义召唤 · 多层图案 · 粒子与音效',
      tags: [S.rituals.length ? [S.rituals.length + ' 个仪式', 'green'] : ['未添加', '']],
      actions: [iconButton('添加', '添加召唤仪式方块', function () { S.rituals.push(newRitual()); openCards['sp_rituals'] = true; renderSpecial(); refreshStructure(); updateDatalists(); }, 'primary')],
      body: rtBody
    }));

    updateCounts();
  }

  // ---------------------------------------------------------------- mixins
  function chipSelector(opts) {
    // opts: { presets: [{id,label}], state: array of full ids, placeholder }
    var wrap = h('div');
    var gridBox = h('div', { class: 'chip-grid' });
    function paint() {
      gridBox.replaceChildren();
      var all = opts.presets.map(function (p) { return { id: p.id, label: p.label }; });
      opts.state.forEach(function (id) { if (!all.some(function (p) { return p.id === id; })) all.push({ id: id, label: id, custom: true }); });
      if (!all.length) { gridBox.appendChild(h('div', { class: 'dyn-empty', text: '暂无可选项' })); return; }
      all.forEach(function (p) {
        var on = opts.state.indexOf(p.id) >= 0;
        var chip = h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', title: p.id },
          h('span', { class: 'chip-box' }),
          h('span', { text: p.label }),
          p.custom ? h('small', { text: '自定义' }) : null);
        chip.addEventListener('click', function () {
          var i = opts.state.indexOf(p.id);
          if (i >= 0) opts.state.splice(i, 1); else opts.state.push(p.id);
          paint();
          schedulePreview();
        });
        gridBox.appendChild(chip);
      });
    }
    paint();
    wrap.appendChild(gridBox);
    var input = h('input', { type: 'text', placeholder: opts.placeholder || '输入完整 ID，如 minecraft:stone', spellcheck: 'false', autocomplete: 'off' });
    var addBtn = h('button', { class: 'btn small', type: 'button', text: '+ 添加自定义 ID', onclick: function () {
      var v = input.value.trim().toLowerCase();
      if (!v) { toast('请输入方块或生物 ID', 'error'); return; }
      if (v.indexOf(':') < 0) v = 'minecraft:' + v;
      if (opts.state.indexOf(v) >= 0) { toast('列表中已存在 ' + v, 'gold'); return; }
      opts.state.push(v);
      input.value = '';
      paint();
      schedulePreview();
    } });
    wrap.appendChild(h('div', { class: 'inline-row', style: 'margin-top:8px' }, input, addBtn));
    return wrap;
  }

  function stackRuleEditor(cfg) {
    var wrap = h('div');
    var listBox = h('div', { class: 'dyn-list' });
    function paint() {
      listBox.replaceChildren();
      if (!cfg.items.length) listBox.appendChild(h('div', { class: 'dyn-empty', text: '尚未添加物品；可在下方选择常见物品或手动添加。' }));
      cfg.items.forEach(function (it, i) {
        var itemInput = h('input', { type: 'text', value: it.item || '', list: 'dl-items', placeholder: 'minecraft:ender_pearl', spellcheck: 'false', autocomplete: 'off' });
        itemInput.addEventListener('input', function () { it.item = itemInput.value; schedulePreview(); });
        var maxInput = h('input', { type: 'number', value: it.max === undefined ? 64 : it.max, min: 1, max: 999, step: 1 });
        maxInput.addEventListener('input', function () { it.max = maxInput.value === '' ? '' : Number(maxInput.value); schedulePreview(); });
        listBox.appendChild(h('div', { class: 'dyn-row' },
          h('div', { class: 'field', style: 'flex:2 1 200px' }, h('label', { class: 'lbl', text: '物品 ID ' + (i + 1) }), itemInput),
          h('div', { class: 'field', style: 'max-width:120px' }, h('label', { class: 'lbl', text: '最大堆叠' }), maxInput),
          h('button', { class: 'btn tiny danger row-del', type: 'button', text: '删除', onclick: function () { cfg.items.splice(i, 1); paint(); schedulePreview(); } })));
      });
    }
    paint();
    wrap.appendChild(listBox);
    var palette = h('div', { class: 'palette' });
    MIXIN_ITEM_PRESETS.forEach(function (p) {
      palette.appendChild(h('button', { class: 'pal-btn', type: 'button', title: p.item + ' · ' + p.note + ' → ' + p.max, onclick: function () {
        var exist = cfg.items.filter(function (it) { return it.item === p.item; })[0];
        if (exist) { exist.max = p.max; } else { cfg.items.push({ item: p.item, max: p.max }); }
        paint(); schedulePreview();
      } }, swatchNode(p.item, 20), h('span', { text: p.label + ' → ' + p.max })));
    });
    wrap.appendChild(h('div', { class: 'subhead', text: '常见物品（点击添加 / 设为建议值）' }));
    wrap.appendChild(palette);
    wrap.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: '+ 添加物品堆叠规则', onclick: function () { cfg.items.push({ item: '', max: 64 }); paint(); } }));
    return wrap;
  }

  function renderMixins() {
    if (!mixinRootEl) return;
    mixinRootEl.replaceChildren();
    var bbs = S.mixins.blockBreakSpeed;
    var ims = S.mixins.itemMaxStack;
    var mmh = S.mixins.mobMaxHealth;

    // break speed
    var bBody = h('div');
    bBody.appendChild(checkRow('启用「方块破坏速度倍率」Mixin', bbs, 'enabled', { noPad: true, hint: '修改 BlockBehaviour#getDestroyProgress，只影响列表中的原版方块，不改动掉落规则。', onChange: function () { renderMixins(); refreshStructure(); } }));
    if (bbs.enabled) {
      bBody.appendChild(h('div', { class: 'grid2', style: 'margin-top:12px' },
        numField('挖掘速度倍率', bbs, 'multiplier', { min: 0.1, max: 100, step: '0.1', hint: '例如 2 = 两倍挖掘速度，0.5 = 减半' })));
      bBody.appendChild(h('div', { class: 'subhead', text: '生效的原版方块' }));
      var breakPresets = MIXIN_BLOCK_PRESETS.map(function (p) { return { id: 'minecraft:' + p[0], label: p[1] }; });
      bBody.appendChild(chipSelector({ presets: breakPresets, state: bbs.blocks, placeholder: '输入原版方块 ID（可省略 minecraft:）' }));
      bBody.appendChild(h('div', { class: 'note', text: '只列出原版方块（如 stone、deepslate、oak_log）；每项会写入同一 Mixin 的匹配集合，不改变工具等级与掉落。' }));
    }
    mixinRootEl.appendChild(card('mx_break', {
      glyph: '速', title: '方块破坏速度倍率', sub: 'BlockBreakSpeedMixin · 修改原版方块挖掘速度',
      tags: [bbs.enabled ? ['已启用', 'green'] : ['未启用', ''], bbs.blocks.length ? [bbs.blocks.length + ' 个方块', 'gold'] : null],
      body: bBody
    }));

    // max stack size
    var iBody = h('div');
    iBody.appendChild(checkRow('启用「物品最大堆叠」Mixin', ims, 'enabled', { noPad: true, hint: '修改 ItemInstance#getMaxStackSize，让指定物品可以堆叠到更高数量（生成范围 1-999）。', onChange: function () { renderMixins(); refreshStructure(); } }));
    if (ims.enabled) {
      iBody.appendChild(h('div', { class: 'subhead', text: '物品堆叠规则（1-999）' }));
      iBody.appendChild(stackRuleEditor(ims));
      iBody.appendChild(h('div', { class: 'note', text: '原版默认上限为 64（部分物品为 16 或 1），修改后请确认整理背包 / 掉落物堆叠逻辑兼容；每行物品只生效一次。' }));
    }
    mixinRootEl.appendChild(card('mx_stack', {
      glyph: '叠', title: '物品最大堆叠', sub: 'ItemMaxStackSizeMixin · 突破原版 64 堆叠上限',
      tags: [ims.enabled ? ['已启用', 'green'] : ['未启用', ''], ims.items.length ? [ims.items.length + ' 条规则', 'gold'] : null],
      body: iBody
    }));

    // mob max health
    var hBody = h('div');
    hBody.appendChild(checkRow('启用「原版生物生命上限」Mixin', mmh, 'enabled', { noPad: true, hint: '修改 LivingEntity#getMaxHealth，按倍率缩放列表中原版生物的最大生命值。', onChange: function () { renderMixins(); refreshStructure(); } }));
    if (mmh.enabled) {
      hBody.appendChild(h('div', { class: 'grid2', style: 'margin-top:12px' },
        numField('生命值倍率', mmh, 'multiplier', { min: 0.1, max: 100, step: '0.1', hint: '例如 2 = 双倍血量，1.5 = 50% 提升' })));
      hBody.appendChild(h('div', { class: 'subhead', text: '生效的原版生物' }));
      var mobPresets = MIXIN_MOB_PRESETS.map(function (p) { return { id: 'minecraft:' + p[0], label: p[1] }; });
      hBody.appendChild(chipSelector({ presets: mobPresets, state: mmh.mobs, placeholder: '输入原版生物 ID（可省略 minecraft:）' }));
      hBody.appendChild(h('div', { class: 'note', text: '每个生物类型会写入同一 Mixin 的匹配集合，生成时自动与 max health 属性乘算（例如僵尸 20 × 2 = 40 点生命）。' }));
    }
    mixinRootEl.appendChild(card('mx_health', {
      glyph: '命', title: '原版生物生命上限', sub: 'MobMaxHealthMixin · 缩放原版生物最大生命值',
      tags: [mmh.enabled ? ['已启用', 'green'] : ['未启用', ''], mmh.mobs.length ? [mmh.mobs.length + ' 种生物', 'gold'] : null],
      body: hBody
    }));
    updateCounts();
  }

  // ---------------------------------------------------------------- custom models
  function renderModels() {
    if (!modelListEl) return;
    modelListEl.replaceChildren();
    if (!S.customModels.length) {
      modelListEl.appendChild(emptyState('没有自定义模型覆盖。生成器会根据你上传的贴图自动创建标准物品/方块模型；如需改动模型结构（例如自定义物品模型、方块模型变体），可在这里添加 JSON 覆盖。', '+', '添加模型覆盖', function () { addCustomModel(); }));
    } else {
      S.customModels.forEach(function (cm, idx) { modelListEl.appendChild(modelCard(cm, idx)); });
    }
    updateCounts();
  }
  function addCustomModel(presetJson, target) {
    var firstItem = S.items[0] ? S.items[0].id : 'item';
    var cm = {
      _key: nk(), target: target || ('models/item/' + firstItem),
      json: presetJson || '{\n  "parent": "minecraft:item/generated",\n  "textures": {\n    "layer0": "' + (S.mod.id || 'mymod') + ':item/' + firstItem + '"\n  }\n}'
    };
    S.customModels.push(cm);
    openCards[cm._key] = true;
    renderModels();
    refreshStructure();
  }
  function modelCard(cm, idx) {
    var body = h('div');
    body.appendChild(textField('目标模型路径', cm, 'target', { list: 'dl-models', placeholder: 'models/item/ruby 或 models/block/ruby_block', hint: '格式 models/item/<物品ID> 或 models/block/<方块ID>；生成时会覆盖同名自动模型' }));
    var ta = h('textarea', { spellcheck: 'false', style: 'min-height:150px;margin-top:10px', placeholder: '{ "parent": "minecraft:item/generated", "textures": { ... } }' });
    ta.value = cm.json || '';
    var status = h('div', { class: 'hint', style: 'margin-top:6px' });
    function checkJson() {
      if (!ta.value.trim()) { status.textContent = '模型 JSON 为空'; status.style.color = '#ffaba3'; return; }
      try {
        var obj = JSON.parse(ta.value);
        if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) throw new Error('顶层必须是 JSON 对象');
        status.textContent = 'JSON 语法正确 · 将在生成时写入 assets/<ns>/' + (cm.target || 'models/...') + '.json';
        status.style.color = '#a6e38b';
      } catch (e) {
        status.textContent = 'JSON 语法错误：' + e.message;
        status.style.color = '#ffaba3';
      }
    }
    ta.addEventListener('input', function () { cm.json = ta.value; checkJson(); schedulePreview(); });
    checkJson();
    body.appendChild(h('div', { class: 'field' }, h('label', { class: 'lbl', text: '模型 JSON' }), ta, status));
    body.appendChild(h('div', { class: 'note', text: '自定义模型可用于：替换物品手持/栏内模型（models/item/<id>）、修改方块模型或添加方块状态引用的模型变体（models/block/<id>）。请确保 textures 中引用的贴图资源存在，或指向原版资源。' }));
    return card(cm._key, {
      glyph: '模', title: cm.target || '未指定目标模型', sub: '自定义模型覆盖 · ' + (cm.json ? cm.json.length : 0) + ' 字符',
      tags: [['JSON', 'gold']],
      actions: [iconButton('删除', '删除模型覆盖', function () { S.customModels.splice(idx, 1); renderModels(); refreshStructure(); }, 'danger')],
      body: body
    });
  }

  // ---------------------------------------------------------------- preview panel & export
  var pv = {};
  var wrapperCache = null;
  function getWrapper() {
    if (!wrapperCache) {
      wrapperCache = { gradlew: WRAPPER.gradlew, gradlewBat: WRAPPER.gradlewBat, jar: bytesFromBase64(WRAPPER.jar) };
    }
    return wrapperCache;
  }

  var runPreviewDebounced = debounce(function () { runPreview(); }, 500);
  function schedulePreview() {
    markDirtyForAutosave();
    runPreviewDebounced();
  }

  function updateDatalistsAndPreviewCallbacks() {}

  function runPreview() {
    updateDatalists();
    var cfg;
    try { cfg = buildConfig(); } catch (e) { cfg = null; }
    var errors = [];
    if (cfg) {
      try { errors = Gen.validateConfig(cfg) || []; } catch (e) { errors = ['校验配置时出错：' + (e && e.message ? e.message : e)]; }
    } else errors = ['构建配置失败'];
    lastErrors = errors;
    var files = null;
    if (!errors.length && cfg) {
      try {
        files = Gen.generateProject(cfg, getWrapper());
        lastFiles = files;
      } catch (e) {
        errors = ['生成工程失败：' + (e && e.message ? e.message : e)];
        lastErrors = errors;
        lastFiles = null;
      }
    } else {
      lastFiles = null;
    }
    setStatus(files && !errors.length, errors);
    renderPreviewData(files, cfg, errors);
  }

  function setStatus(ok, errors) {
    var chip = document.getElementById('statusChip');
    var text = document.getElementById('statusText');
    if (chip && text) {
      chip.className = 'status-chip ' + (ok ? 'ok' : 'bad');
      text.textContent = ok ? '配置有效 · 可导出 ZIP' : errors.length + ' 个问题待修复';
    }
    if (pv.status) {
      pv.status.className = 'pv-status ' + (ok ? 'ok' : 'bad');
      pv.status.textContent = ok ? '✓ 配置有效，工程已实时生成完毕，可预览文件或直接导出完整 ZIP。' : '✗ 当前配置有 ' + errors.length + ' 个问题，修复后才会生成工程。';
    }
    if (pv.errorsBox) {
      pv.errorsBox.replaceChildren();
      if (!ok) errors.forEach(function (e) { pv.errorsBox.appendChild(h('li', { text: e })); });
    }
    var bar = document.getElementById('errorBar');
    if (bar) {
      bar.replaceChildren();
      bar.className = 'error-bar' + (ok ? '' : ' show');
      if (!ok) {
        bar.appendChild(h('div', { class: 'error-bar-title', text: '配置需要修正（' + errors.length + ' 项）' }));
        var ul = h('ul');
        errors.forEach(function (e) { ul.appendChild(h('li', { text: e })); });
        bar.appendChild(ul);
      }
    }
    document.querySelectorAll('.export-btn').forEach(function (b) {
      b.disabled = !ok;
      b.classList.toggle('disabled', !ok);
    });
  }

  function renderPreviewData(files, cfg, errors) {
    if (!pv.body) return;
    var mod = S.mod;
    var id = String(mod.id || 'mod').trim() || 'mod';
    var ver = String(mod.version || '1.0.0').trim() || '1.0.0';
    if (pv.stats) {
      pv.stats.replaceChildren();
      var blockTotal = S.blocks.length + specialCount();
      var stats = [
        ['物品', S.items.length], ['方块', blockTotal], ['配方', S.recipes.length],
        ['生物', S.mobs.length], ['功能方块', specialCount()], ['工程文件', files ? Object.keys(files).length : '—']
      ];
      stats.forEach(function (st) {
        pv.stats.appendChild(h('div', { class: 'pv-stat' }, h('b', { text: String(st[1]) }), h('span', { text: st[0] })));
      });
    }
    if (pv.cmdText) {
      pv.cmdPlain = 'cd ' + id + '-fabric-26.4\nbuild-jar.bat          # Windows 一键构建\n./build-jar.sh         # macOS / Linux 一键构建\n# 手动构建: gradlew.bat build / ./gradlew build\n# 构建产物: output/' + id + '-' + ver + '.jar';
      if (pv.cmdText.textContent !== pv.cmdPlain) pv.cmdText.textContent = pv.cmdPlain;
    }
    if (pv.tree && computePreviewTreeSig() !== previewTreeSig) renderTree();
    if (pv.fileBox) renderFilePreview();
    if (pv.exportInfo) {
      pv.exportInfo.textContent = '将导出：' + id + '-' + ver + '-fabric-26.4-project.zip' + (files ? '（约 ' + formatSize(filesSize(files)) + '，含 Gradle Wrapper 与一键构建脚本，打包后下载）' : '');
    }
  }

  function filesSize(files) {
    var total = 0;
    Object.keys(files).forEach(function (k) { var v = files[k]; total += typeof v === 'string' ? v.length : v.length; });
    return total;
  }
  function formatSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }

  function defaultPreviewPath(files) {
    if (files['fabric.mod.json']) return 'fabric.mod.json';
    var keys = Object.keys(files).sort();
    return keys[0] || null;
  }

  function buildTree(paths) {
    var root = { dirs: new Map(), files: [] };
    paths.forEach(function (p) {
      var parts = p.split('/');
      var node = root;
      for (var i = 0; i < parts.length - 1; i++) {
        var d = parts[i];
        if (!node.dirs.has(d)) node.dirs.set(d, { dirs: new Map(), files: [] });
        node = node.dirs.get(d);
      }
      node.files.push({ name: parts[parts.length - 1], path: p });
    });
    return root;
  }
  function countFiles(node) {
    var c = node.files.length;
    node.dirs.forEach(function (child) { c += countFiles(child); });
    return c;
  }

  var previewTreeSig = '';
  function computePreviewTreeSig() {
    if (!lastFiles) return 'none|' + fileSearch + '|' + (previewPath || '');
    return 'files:' + Object.keys(lastFiles).sort().join('\n') + '|q:' + fileSearch + '|p:' + (previewPath || '');
  }
  function renderTree() {
    if (!pv.tree) return;
    previewTreeSig = computePreviewTreeSig();
    pv.tree.replaceChildren();
    if (!lastFiles) {
      pv.tree.appendChild(h('div', { class: 'tree-empty', text: '修复配置问题后，这里会显示完整工程文件树。' }));
      return;
    }
    var paths = Object.keys(lastFiles).sort();
    var q = fileSearch.trim().toLowerCase();
    if (q) {
      var matches = paths.filter(function (p) { return p.toLowerCase().indexOf(q) >= 0; });
      if (!matches.length) { pv.tree.appendChild(h('div', { class: 'tree-empty', text: '没有匹配「' + fileSearch + '」的文件' })); return; }
      matches.forEach(function (p) { pv.tree.appendChild(fileButton(p)); });
      return;
    }
    var root = buildTree(paths);
    renderDirNode(root, pv.tree, 0, '');
  }
  function fileButton(p) {
    return h('button', {
      class: 'file-btn' + (p === previewPath ? ' active' : ''), type: 'button', text: p, title: p,
      onclick: function () { previewPath = p; renderTree(); renderFilePreview(); }
    });
  }
  function renderDirNode(node, parent, depth, prefix) {
    Array.from(node.dirs.keys()).sort().forEach(function (name) {
      var child = node.dirs.get(name);
      var dirPath = prefix ? prefix + '/' + name : name;
      var det = h('details');
      var open = depth < 2 || (previewPath && previewPath.indexOf(dirPath + '/') === 0);
      if (open) det.setAttribute('open', '');
      det.appendChild(h('summary', { text: name + '/' }));
      var kids = h('div', { class: 'dir-children' });
      renderDirNode(child, kids, depth + 1, dirPath);
      det.appendChild(kids);
      parent.appendChild(det);
    });
    node.files.sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (f) {
      parent.appendChild(fileButton(f.path));
    });
  }

  var previewBlobUrls = [];
  function renderFilePreview() {
    if (!pv.fileBox) return;
    pv.fileBox.replaceChildren();
    if (!lastFiles) {
      pv.fileBox.appendChild(h('div', { class: 'bin-box', text: '尚无可预览的工程文件' }));
      return;
    }
    if (!previewPath || !(previewPath in lastFiles)) previewPath = defaultPreviewPath(lastFiles);
    var content = lastFiles[previewPath];
    if (content === undefined) {
      pv.fileBox.appendChild(h('div', { class: 'bin-box', text: '请选择左侧文件查看内容' }));
      return;
    }
    var isBytes = content instanceof Uint8Array;
    var head = h('div', { class: 'pv-file-head' }, h('span', { class: 'path', text: previewPath, title: previewPath }),
      h('span', { text: isBytes ? formatSize(content.length) : formatSize(content.length) }));
    if (!isBytes) {
      head.appendChild(h('button', { class: 'btn tiny ghost', type: 'button', text: '复制', onclick: function () {
        var cur = lastFiles[previewPath];
        copyText(typeof cur === 'string' ? cur : '');
      } }));
    }
    pv.fileBox.appendChild(head);
    if (!isBytes) {
      var txt = content;
      var truncated = false;
      if (txt.length > 60000) { txt = txt.slice(0, 60000); truncated = true; }
      pv.fileBox.appendChild(h('pre', { text: txt + (truncated ? '\n\n…（内容过长，已截断预览）' : '') }));
      return;
    }
    // binary
    var b = content;
    if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) {
      var w = ((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]) >>> 0;
      var hh = ((b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]) >>> 0;
      var blob = new Blob([b], { type: 'image/png' });
      var url = URL.createObjectURL(blob);
      previewBlobUrls.push(url);
      var imgBox = h('div', { class: 'img-box' },
        h('img', { src: url, alt: previewPath }),
        h('div', { class: 'hint', text: 'PNG 图片 · ' + w + '×' + hh + ' · ' + formatSize(b.length) }));
      pv.fileBox.appendChild(imgBox);
      return;
    }
    if (b.length > 4 && b[0] === 0x50 && b[1] === 0x4B) {
      pv.fileBox.appendChild(h('div', { class: 'bin-box', text: '二进制 JAR / ZIP 文件 · ' + formatSize(b.length) + '\nGradle Wrapper 与一键构建脚本将原样写入导出 ZIP（gradlew / build-jar.sh / build-jar.command 具备可执行权限）' }));
      return;
    }
    pv.fileBox.appendChild(h('div', { class: 'bin-box', text: '二进制文件 · ' + b.length + ' 字节' }));
  }

  function exportZip() {
    if (lastErrors.length || !lastFiles) {
      toast('请先修复配置问题再导出', 'error');
      var bar = document.getElementById('errorBar');
      if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    try {
      var zip = Gen.makeZip(lastFiles);
      var id = String(S.mod.id || 'mod').trim() || 'mod';
      var ver = String(S.mod.version || '1.0.0').trim() || '1.0.0';
      var blob = new Blob([zip], { type: 'application/zip' });
      var url = URL.createObjectURL(blob);
      var a = h('a', { href: url, download: id + '-' + ver + '-fabric-26.4-project.zip', style: 'display:none' });
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast('已导出完整模组工程 ZIP（含 Gradle Wrapper 与一键构建脚本）', 'gold');
    } catch (e) {
      toast('导出失败：' + (e && e.message ? e.message : e), 'error');
    }
  }

  // ---------------------------------------------------------------- local persistence (IndexedDB + localStorage fallback)
  var DB_NAME = 'minecraft-mod-creation';
  var DB_VERSION = 1;
  var dbPromise = null;
  var storageMode = 'idb';
  var hubLoaded = false;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      try {
        if (!window.indexedDB) { resolve(null); return; }
        var req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'uid' });
          if (!db.objectStoreNames.contains('summaries')) db.createObjectStore('summaries', { keyPath: 'uid' });
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return dbPromise;
  }
  function idbPut(rec, summary) {
    return openDb().then(function (db) {
      if (!db) return Promise.reject(new Error('IndexedDB 不可用'));
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(['projects', 'summaries'], 'readwrite');
          tx.objectStore('projects').put(rec);
          tx.objectStore('summaries').put(summary);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { reject(tx.error || new Error('IndexedDB 写入失败')); };
          tx.onabort = function () { reject(tx.error || new Error('IndexedDB 写入中止')); };
        } catch (e) { reject(e); }
      });
    });
  }
  function idbGet(uid) {
    return openDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(['projects'], 'readonly');
          var req = tx.objectStore('projects').get(uid);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { reject(req.error || new Error('IndexedDB 读取失败')); };
        } catch (e) { reject(e); }
      });
    });
  }
  function idbListSummaries() {
    return openDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(['summaries'], 'readonly');
          var req = tx.objectStore('summaries').getAll();
          req.onsuccess = function () { resolve(req.result || []); };
          req.onerror = function () { reject(req.error || new Error('IndexedDB 读取失败')); };
        } catch (e) { reject(e); }
      });
    });
  }
  function idbDelete(uid) {
    return openDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(['projects', 'summaries'], 'readwrite');
          tx.objectStore('projects').delete(uid);
          tx.objectStore('summaries').delete(uid);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { reject(tx.error || new Error('IndexedDB 删除失败')); };
          tx.onabort = function () { reject(tx.error || new Error('IndexedDB 删除中止')); };
        } catch (e) { reject(e); }
      });
    });
  }

  function lsGetJson(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function lsSetJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function lsDel(key) { try { localStorage.removeItem(key); } catch (e) {} }
  function lsKeyFor(uid) { return 'mcr:proj:' + uid; }
  function lsSumKeyFor(uid) { return 'mcr:sum:' + uid; }
  function lsPendKeyFor(uid) { return 'mcr:pend:' + uid; }
  function lsPendSumKeyFor(uid) { return 'mcr:pendsum:' + uid; }

  function lsListSummaries() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        if (k.indexOf('mcr:sum:') === 0 || k.indexOf('mcr:pendsum:') === 0) {
          var s = lsGetJson(k);
          if (s && s.uid) out.push(s);
        }
      }
    } catch (e) {}
    return out;
  }
  function lsGetRecord(uid) {
    var main = lsGetJson(lsKeyFor(uid));
    var pend = lsGetJson(lsPendKeyFor(uid));
    if (main && pend) return (pend.updatedAt || 0) > (main.updatedAt || 0) ? pend : main;
    return pend || main;
  }
  function lsPutMain(rec, summary) {
    var ok1 = lsSetJson(lsKeyFor(rec.uid), rec);
    var ok2 = lsSetJson(lsSumKeyFor(rec.uid), summary);
    return ok1 && ok2;
  }
  function mergeSummaries() {
    var map = {};
    Array.prototype.slice.call(arguments).forEach(function (list) {
      (list || []).forEach(function (s) {
        if (!s || !s.uid) return;
        if (!map[s.uid] || (s.updatedAt || 0) > (map[s.uid].updatedAt || 0)) map[s.uid] = s;
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
  }
  function listStoredSummaries() {
    return idbListSummaries().catch(function () { return []; }).then(function (idbList) {
      var list = mergeSummaries(idbList || [], lsListSummaries());
      try {
        var last = localStorage.getItem('mcr:last-uid');
        list.forEach(function (s) { s._last = (s.uid === last); });
      } catch (e) {}
      return list;
    });
  }
  function loadStoredRecord(uid) {
    return idbGet(uid).catch(function () { return null; }).then(function (rec) {
      var lsRec = lsGetRecord(uid);
      var idbRec = rec && rec.data ? rec : null;
      if (lsRec && lsRec.data && (!idbRec || (lsRec.updatedAt || 0) > (idbRec.updatedAt || 0))) return lsRec;
      return idbRec;
    });
  }
  function saveStoredRecord(rec, summary) {
    return idbPut(rec, summary).then(function () {
      storageMode = 'idb';
      try { localStorage.setItem('mcr:last-uid', rec.uid); } catch (e) {}
      lsSetJson(lsSumKeyFor(rec.uid), summary);
      lsDel(lsPendKeyFor(rec.uid)); lsDel(lsPendSumKeyFor(rec.uid)); lsDel(lsKeyFor(rec.uid));
      return true;
    }, function (err) {
      storageMode = 'ls';
      if (lsPutMain(rec, summary)) {
        try { localStorage.setItem('mcr:last-uid', rec.uid); } catch (e) {}
        lsDel(lsPendKeyFor(rec.uid)); lsDel(lsPendSumKeyFor(rec.uid));
        return true;
      }
      throw new Error('浏览器本地存储不可用或空间不足' + (err && err.message ? '（' + err.message + '）' : ''));
    });
  }
  function deleteStoredRecord(uid) {
    lsDel(lsKeyFor(uid)); lsDel(lsSumKeyFor(uid)); lsDel(lsPendKeyFor(uid)); lsDel(lsPendSumKeyFor(uid));
    try { if (localStorage.getItem('mcr:last-uid') === uid) localStorage.removeItem('mcr:last-uid'); } catch (e) {}
    return idbDelete(uid).catch(function () { return false; });
  }

  function bytesToBase64(bytes) {
    var chunk = 0x8000, parts = [];
    for (var i = 0; i < bytes.length; i += chunk) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + chunk))));
    }
    return btoa(parts.join(''));
  }
  var uploadB64Cache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function serializeUpload(up) {
    if (!up) return null;
    var b64 = '';
    try {
      if (up.bytes && up.bytes.length) {
        var cached = uploadB64Cache ? uploadB64Cache.get(up) : null;
        if (cached && cached.bytes === up.bytes) b64 = cached.b64;
        else {
          b64 = bytesToBase64(up.bytes);
          if (uploadB64Cache) uploadB64Cache.set(up, { bytes: up.bytes, b64: b64 });
        }
      } else if (typeof up.url === 'string' && up.url.indexOf('data:') === 0) b64 = up.url.split(',')[1] || '';
    } catch (e) { b64 = ''; }
    return { name: up.name || 'texture.png', b64: b64, width: up.width || 0, height: up.height || 0, square: up.square !== false, warn: up.warn || '' };
  }
  function deserializeUpload(obj) {
    if (!obj) return null;
    var bytes;
    try { bytes = bytesFromBase64(obj.b64 || ''); } catch (e) { bytes = new Uint8Array(0); }
    var url = '';
    try { url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' })); }
    catch (e2) { url = obj.b64 ? 'data:image/png;base64,' + obj.b64 : ''; }
    return { name: obj.name || 'texture.png', bytes: bytes, url: url, width: obj.width || 0, height: obj.height || 0, square: obj.square !== false, warn: obj.warn || '' };
  }
  function isUploadLike(v) {
    return !!(v && typeof v === 'object' && !Array.isArray(v) && v.bytes && v.url && typeof v.name === 'string');
  }
  function cloneWithUploads(v) {
    if (v === null || v === undefined) return v;
    if (Array.isArray(v)) return v.map(cloneWithUploads);
    if (typeof v === 'object') {
      if (isUploadLike(v)) return { __upload: serializeUpload(v) };
      var out = {};
      Object.keys(v).forEach(function (k) {
        if (k === '_key') return;
        out[k] = cloneWithUploads(v[k]);
      });
      return out;
    }
    return v;
  }
  function restoreUploads(v) {
    if (Array.isArray(v)) return v.map(restoreUploads);
    if (v && typeof v === 'object') {
      if (v.__upload) return deserializeUpload(v.__upload);
      var out = {};
      Object.keys(v).forEach(function (k) { if (k !== '_key') out[k] = restoreUploads(v[k]); });
      return out;
    }
    return v;
  }
  function serializeStateData() {
    return {
      mod: cloneWithUploads(S.mod),
      items: cloneWithUploads(S.items),
      blocks: cloneWithUploads(S.blocks),
      recipes: cloneWithUploads(S.recipes),
      mobs: cloneWithUploads(S.mobs),
      container: cloneWithUploads(S.container),
      redstone: cloneWithUploads(S.redstone),
      crop: cloneWithUploads(S.crop),
      altar: cloneWithUploads(S.altar),
      crafters: cloneWithUploads(S.crafters || []),
      rituals: cloneWithUploads(S.rituals || []),
      mixins: cloneWithUploads(S.mixins),
      vanillaMobs: cloneWithUploads(S.vanillaMobs || []),
      vanillaRecipes: cloneWithUploads(S.vanillaRecipes || []),
      chestLoot: cloneWithUploads(S.chestLoot || []),
      customModels: cloneWithUploads(S.customModels),
      lastNs: lastNs,
      lastAutoPkg: lastAutoPkg
    };
  }
  function applyStateData(data) {
    data = data || {};
    var dm = defaultState();
    var mod = restoreUploads(data.mod) || {};
    S.mod = {
      id: mod.id !== undefined ? mod.id : dm.mod.id,
      name: mod.name !== undefined ? mod.name : dm.mod.name,
      version: mod.version !== undefined ? mod.version : dm.mod.version,
      package: mod.package !== undefined ? mod.package : dm.mod.package,
      authors: mod.authors !== undefined ? mod.authors : dm.mod.authors,
      description: mod.description !== undefined ? mod.description : dm.mod.description,
      license: mod.license !== undefined ? mod.license : dm.mod.license,
      icon: mod.icon || null
    };
    var rawItems = restoreUploads(data.items) || [];
    var itemDataMigrated = rawItems.some(function (x) {
      if (!x || typeof x !== 'object') return false;
      var k = x.kind || 'basic';
      if (k === 'tool') return x.toolType !== undefined || x.material !== undefined || !Array.isArray(x.properties) || !Array.isArray(x.enchantments);
      if (k === 'armor') return x.wornTexture === undefined || !Array.isArray(x.enchantments) || x.durability === undefined || x.unbreakable === undefined;
      return false;
    });
    S.items = rawItems.map(function (x) { x._key = nk(); return normalizeItemForState(x); });
    S.blocks = (restoreUploads(data.blocks) || []).map(function (x) {
      x._key = nk();
      x.naturalGeneration = normalizeNaturalGeneration(x.naturalGeneration);
      if (x.shape !== 'cube_all') x.naturalGeneration.enabled = false;
      return x;
    });
    S.recipes = (restoreUploads(data.recipes) || []).map(function (x) { x._key = nk(); return x; });
    S.mobs = (restoreUploads(data.mobs) || []).map(function (x) { x._key = nk(); return x; });
    S.container = restoreUploads(data.container) || null;
    if (S.container) {
      delete S.container.guiTexture;
      normalizeFaceTextures(S.container, 'faceTextures');
      if (S.container.rows === undefined || S.container.rows === null || S.container.rows === '') S.container.rows = 3;
    }
    S.redstone = restoreUploads(data.redstone) || null;
    if (S.redstone) {
      normalizeFaceTextures(S.redstone, 'faceTextures');
      normalizeFaceTextures(S.redstone, 'faceTexturesPowered');
    }
    S.crop = restoreUploads(data.crop) || null;
    if (S.crop && S.crop.seedsTexture === undefined) S.crop.seedsTexture = null;
    S.altar = restoreUploads(data.altar) || null;
    if (S.altar) normalizeFaceTextures(S.altar, 'faceTextures');
    S.crafters = (restoreUploads(data.crafters) || []).map(function (x) { x._key = nk(); return normalizeCrafter(x); });
    S.rituals = (restoreUploads(data.rituals) || []).map(function (x) { x._key = nk(); return normalizeRitual(x); });
    var mx = restoreUploads(data.mixins) || {};
    var mbb = mx.blockBreakSpeed || {}, mis = mx.itemMaxStack || {}, mmh = mx.mobMaxHealth || {};
    S.mixins = {
      blockBreakSpeed: { enabled: !!mbb.enabled, multiplier: mbb.multiplier !== undefined ? mbb.multiplier : 2, blocks: Array.isArray(mbb.blocks) ? mbb.blocks : [] },
      itemMaxStack: { enabled: !!mis.enabled, items: Array.isArray(mis.items) ? mis.items : [] },
      mobMaxHealth: { enabled: !!mmh.enabled, multiplier: mmh.multiplier !== undefined ? mmh.multiplier : 2, mobs: Array.isArray(mmh.mobs) ? mmh.mobs : [] }
    };
    S.customModels = (restoreUploads(data.customModels) || []).map(function (x) { x._key = nk(); return x; });
    S.vanillaMobs = (restoreUploads(data.vanillaMobs) || []).map(function (x) { x._key = nk(); return normalizeVanillaMob(x); });
    S.vanillaRecipes = (restoreUploads(data.vanillaRecipes) || []).map(function (x) { x._key = nk(); return normalizeVanillaRecipe(x); });
    S.chestLoot = (restoreUploads(data.chestLoot) || []).map(function (x) { x._key = nk(); return normalizeChestLoot(x); });
    lastNs = data.lastNs || S.mod.id || 'mymod';
    lastAutoPkg = data.lastAutoPkg !== undefined ? data.lastAutoPkg : ('com.example.' + sanitizeId(S.mod.id || 'mymod'));
    return itemDataMigrated;
  }
  function revokeStateUrls() {
    var urls = {};
    function walk(v) {
      if (!v || typeof v !== 'object') return;
      if (isUploadLike(v)) {
        if (typeof v.url === 'string' && v.url.indexOf('blob:') === 0) urls[v.url] = 1;
        return;
      }
      if (Array.isArray(v)) { v.forEach(walk); return; }
      Object.keys(v).forEach(function (k) { if (k !== '_key') walk(v[k]); });
    }
    walk(S);
    Object.keys(urls).forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
  }
  function newUid() {
    return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }
  function makeProjectSummary(updatedAt) {
    var icon = null;
    try { icon = serializeUpload(S.mod.icon); } catch (e) { icon = null; }
    var view = (currentView && sectionEls[currentView]) ? currentView : (lastSectionView || 'items');
    return {
      uid: currentUid, createdAt: currentCreatedAt || updatedAt || Date.now(), updatedAt: updatedAt || Date.now(),
      modId: String(S.mod.id || '').trim() || 'mymod',
      modName: String(S.mod.name || '').trim() || '未命名模组',
      modVersion: String(S.mod.version || '').trim() || '1.0.0',
      modDesc: String(S.mod.description || '').slice(0, 180),
      icon: icon,
      counts: {
        items: S.items.length, blocks: S.blocks.length, naturalBlocks: S.blocks.filter(function (b) { return b.naturalGeneration && b.naturalGeneration.enabled; }).length,
        recipes: S.recipes.length, mobs: S.mobs.length, special: specialCount(),
        container: S.container ? 1 : 0, redstone: S.redstone ? 1 : 0, crop: S.crop ? 1 : 0, altar: S.altar ? 1 : 0,
        craftingStations: (S.crafters || []).filter(function (c) { return c.kind !== 'furnace'; }).length,
        furnaces: (S.crafters || []).filter(function (c) { return c.kind === 'furnace'; }).length,
        rituals: (S.rituals || []).length,
        mixins: enabledMixinCount(), vanilla: vanillaCount(),
        vanillaMobs: (S.vanillaMobs || []).length, vanillaRecipes: (S.vanillaRecipes || []).length, chestLoot: (S.chestLoot || []).length,
        models: S.customModels.length
      },
      errors: (lastErrors || []).length,
      lastView: view
    };
  }
  function buildProjectRecord() {
    var ts = Date.now();
    var view = (currentView && sectionEls[currentView]) ? currentView : (lastSectionView || 'items');
    var rec = { uid: currentUid, v: 1, createdAt: currentCreatedAt || ts, updatedAt: ts, lastView: view, data: serializeStateData() };
    var summary = makeProjectSummary(ts);
    summary.createdAt = rec.createdAt;
    summary.lastView = view;
    return { rec: rec, summary: summary };
  }
  function writePendingRecord(rec, summary) {
    try {
      if (lsSetJson(lsPendKeyFor(rec.uid), rec)) lsSetJson(lsPendSumKeyFor(rec.uid), summary);
    } catch (e) {}
  }
  function flushStateToPending() {
    if (loadingProject || !editorStarted || !currentUid) return;
    if (currentView === 'hub' || currentView === 'new') return;
    try {
      var built = buildProjectRecord();
      writePendingRecord(built.rec, built.summary);
    } catch (e) {}
  }
  function resetState() {
    if (autosaveTimer) { clearTimeout(autosaveTimer); autosaveTimer = null; }
    editSeq = 0;
    revokeStateUrls();
    var d = defaultState();
    S.mod = d.mod; S.items = d.items; S.blocks = d.blocks; S.recipes = d.recipes; S.mobs = d.mobs;
    S.container = d.container; S.redstone = d.redstone; S.crop = d.crop; S.altar = d.altar;
    S.crafters = d.crafters; S.rituals = d.rituals;
    S.mixins = d.mixins;
    S.vanillaMobs = d.vanillaMobs; S.vanillaRecipes = d.vanillaRecipes; S.chestLoot = d.chestLoot;
    S.customModels = d.customModels;
    currentUid = null; currentCreatedAt = 0; editorStarted = false;
    lastNs = S.mod.id;
    lastAutoPkg = 'com.example.' + sanitizeId(S.mod.id || 'mymod');
    previewPath = null; fileSearch = ''; openCards = {};
    lastSectionView = 'items';
    lastErrors = []; lastFiles = null; lastSavedAt = 0; saveState = 'saved';
    var searchEl = document.querySelector('.file-search');
    if (searchEl) searchEl.value = '';
    if (typeof pv !== 'undefined' && pv && pv.cmdText) pv.cmdText.textContent = '';
  }

  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts), now = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    var hm = p(d.getHours()) + ':' + p(d.getMinutes());
    if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + hm;
  }
  function fmtClock(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function getLastUid() {
    try { return localStorage.getItem('mcr:last-uid') || ''; } catch (e) { return ''; }
  }
  function saveStatusLabel() {
    if (saveState === 'saving') return '正在保存…';
    if (saveState === 'dirty') return '有未保存的更改，即将自动保存…';
    if (saveState === 'error') return '保存失败 · 请点击顶部保存重试';
    if (lastSavedAt) return '已保存到本浏览器 · ' + fmtClock(lastSavedAt);
    return '已保存到本浏览器';
  }
  function updateSaveUI() {
    if (saveStatusTextEl) {
      saveStatusTextEl.textContent = saveStatusLabel();
      saveStatusTextEl.className = 'side-save-state ' + saveState;
    }
    if (topSaveBtnEl) {
      topSaveBtnEl.classList.toggle('saving', saveState === 'saving');
      topSaveBtnEl.classList.toggle('dirty', saveState === 'dirty');
      topSaveBtnEl.classList.toggle('error', saveState === 'error');
      topSaveBtnEl.title = saveStatusLabel() + '（Ctrl+S 保存）';
      topSaveBtnEl.textContent = saveState === 'saving' ? '保存中…' : '保存';
    }
  }
  function setSaveState(st) {
    saveState = st;
    updateSaveUI();
  }
  function updateSidebarProject() {
    if (!sidebarProjectEl) return;
    sidebarProjectEl.replaceChildren();
    var iconBox = h('div', { class: 'side-proj-icon' });
    if (S.mod.icon && S.mod.icon.url) iconBox.appendChild(h('img', { src: S.mod.icon.url, alt: '' }));
    else {
      var sp = vanillaSpriteNode('minecraft:grass_block', 32);
      if (sp) iconBox.appendChild(sp);
      else iconBox.textContent = 'M';
    }
    var name = String(S.mod.name || '未命名模组').trim() || '未命名模组';
    var id = String(S.mod.id || 'mymod').trim() || 'mymod';
    var ver = String(S.mod.version || '1.0.0').trim() || '1.0.0';
    saveStatusTextEl = h('div', { class: 'side-save-state ' + saveState, id: 'sideSaveState', text: saveStatusLabel() });
    sidebarProjectEl.appendChild(h('div', { class: 'side-proj-top' }, iconBox,
      h('div', { class: 'side-proj-info' },
        h('div', { class: 'side-proj-name', title: name, text: name }),
        h('div', { class: 'side-proj-meta', text: id + ' · v' + ver }))));
    sidebarProjectEl.appendChild(saveStatusTextEl);
    updateSaveUI();
  }
  function updateSidebarProjectMeta() {
    if (!sidebarProjectEl) { updateSaveUI(); return; }
    var name = String(S.mod.name || '未命名模组').trim() || '未命名模组';
    var id = String(S.mod.id || 'mymod').trim() || 'mymod';
    var ver = String(S.mod.version || '1.0.0').trim() || '1.0.0';
    var nameEl = sidebarProjectEl.querySelector('.side-proj-name');
    var metaEl = sidebarProjectEl.querySelector('.side-proj-meta');
    if (nameEl) { nameEl.textContent = name; nameEl.title = name; }
    if (metaEl) metaEl.textContent = id + ' · v' + ver;
    updateSaveUI();
  }

  function markDirtyForAutosave() {
    if (loadingProject || !editorStarted || !currentUid) return;
    if (currentView === 'hub' || currentView === 'new') return;
    editSeq++;
    if (saveState !== 'dirty') setSaveState('dirty');
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(function () {
      autosaveTimer = null;
      saveCurrentProject({ silent: true });
    }, 2000);
  }
  function saveCurrentProject(opts) {
    opts = opts || {};
    if (loadingProject || !editorStarted || !currentUid) return Promise.resolve(false);
    if (autosaveTimer) { clearTimeout(autosaveTimer); autosaveTimer = null; }
    var mySeq = editSeq;
    var built = buildProjectRecord();
    projectSummaries = mergeSummaries([built.summary], projectSummaries);
    setSaveState('saving');
    return saveStoredRecord(built.rec, built.summary).then(function () {
      if (currentUid === built.rec.uid) {
        lastSavedAt = built.rec.updatedAt;
        if (editSeq === mySeq) setSaveState('saved');
        else updateSaveUI();
      }
      if (opts.toast) toast('已保存到本浏览器（刷新后仍可继续编辑）', 'gold');
      if (currentView === 'hub') renderHubProjects();
      return true;
    }, function (err) {
      if (currentUid === built.rec.uid) setSaveState('error');
      var msg = '保存失败：' + (err && err.message ? err.message : err);
      if (!opts.silent || opts.toast) toast(msg, 'error');
      return false;
    });
  }
  function manualSave() {
    if (!editorStarted || !currentUid) { toast('请先创建或打开一个模组', 'gold'); return; }
    runPreview();
    saveCurrentProject({ toast: true });
  }
  function confirmDialog(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var overlay = h('div', { class: 'modal-overlay', role: 'dialog', 'aria-modal': 'true' });
      function close(result) {
        document.removeEventListener('keydown', onKey);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        resolve(result);
      }
      function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(false); } }
      var cancelBtn = h('button', { class: 'btn ghost', type: 'button', text: opts.cancelText || '取消', onclick: function () { close(false); } });
      var okBtn = h('button', { class: 'btn ' + (opts.danger ? 'danger-solid' : 'primary'), type: 'button', text: opts.confirmText || '确定', onclick: function () { close(true); } });
      overlay.appendChild(h('div', { class: 'modal-panel' },
        h('div', { class: 'modal-title' }, h('span', { class: 'modal-glyph', text: opts.danger ? '!' : '?' }), h('span', { text: opts.title || '确认操作' })),
        opts.message ? h('p', { class: 'modal-message', text: opts.message }) : null,
        h('div', { class: 'modal-actions' }, cancelBtn, okBtn)));
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(false); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(overlay);
      setTimeout(function () { try { okBtn.focus(); } catch (e) {} }, 0);
    });
  }

  // ---------------------------------------------------------------- info / version / export sections
  var infoBodyEl = null;
  var lastAutoPkg = 'com.example.mymod';
  var exportSummaryEl = null;

  function buildModInfoForm(container) {
    if (!container) return;
    container.replaceChildren();
    var mod = S.mod;
    var idInput = h('input', { type: 'text', value: mod.id, placeholder: 'mymod', spellcheck: 'false', autocomplete: 'off' });
    idInput.addEventListener('input', function () {
      var oldNs = lastNs;
      var newId = idInput.value;
      mod.id = newId;
      var trimmedNew = newId.trim();
      if (trimmedNew) {
        migrateNamespace(oldNs, trimmedNew);
        lastNs = trimmedNew;
        renderRecipes();
      }
      if (lastAutoPkg && mod.package === lastAutoPkg) {
        var auto = 'com.example.' + sanitizeId(trimmedNew || 'mod');
        mod.package = auto;
        pkgInput.value = auto;
        lastAutoPkg = auto;
      }
      updateSidebarProjectMeta();
      schedulePreview();
    });
    var pkgInput = h('input', { type: 'text', value: mod.package, placeholder: 'com.example.mymod', spellcheck: 'false', autocomplete: 'off' });
    pkgInput.addEventListener('input', function () {
      mod.package = pkgInput.value;
      lastAutoPkg = null;
      schedulePreview();
    });
    var nameInput = h('input', { type: 'text', value: mod.name, placeholder: '我的模组' });
    nameInput.addEventListener('input', function () { mod.name = nameInput.value; updateSidebarProjectMeta(); schedulePreview(); });
    var verInput = h('input', { type: 'text', value: mod.version, placeholder: '1.0.0', spellcheck: 'false' });
    verInput.addEventListener('input', function () { mod.version = verInput.value; updateSidebarProjectMeta(); schedulePreview(); });
    var authorsInput = h('input', { type: 'text', value: mod.authors, placeholder: '作者A, 作者B' });
    authorsInput.addEventListener('input', function () { mod.authors = authorsInput.value; schedulePreview(); });
    var licenseInput = h('input', { type: 'text', value: mod.license, list: 'dl-license', placeholder: 'MIT' });
    licenseInput.addEventListener('input', function () { mod.license = licenseInput.value; schedulePreview(); });

    var descArea = h('textarea', { placeholder: '介绍一下你的模组……', style: 'font-family:var(--font-body);font-size:13px;white-space:normal;min-height:86px' });
    descArea.value = mod.description || '';
    descArea.addEventListener('input', function () { mod.description = descArea.value; schedulePreview(); });

    var fieldWrap = function (label, input, hint, opt) {
      return h('div', { class: 'field' }, h('label', { class: 'lbl' }, label, opt ? h('span', { class: 'opt', text: opt }) : null), input, hint ? h('div', { class: 'hint', text: hint }) : null);
    };

    container.appendChild(h('div', { class: 'grid3' },
      fieldWrap('模组 ID', idInput, '小写字母/数字/下划线，写入 fabric.mod.json 与资源命名空间'),
      fieldWrap('模组名称', nameInput, '显示在模组列表里的名称'),
      fieldWrap('版本号', verInput, '语义化版本，如 1.0.0'),
      fieldWrap('Java 包名', pkgInput, '默认随模组 ID 自动变化；手动修改后将不再自动同步'),
      fieldWrap('作者', authorsInput, '多位作者使用英文逗号分隔', '（可选）'),
      fieldWrap('开源协议', licenseInput, '写入 fabric.mod.json 的 license 字段')));

    var descField = fieldWrap('模组简介', descArea, '显示在模组列表中的说明文字');
    container.appendChild(h('div', { class: 'grid2', style: 'margin-top:12px' },
      descField,
      texturePicker({
        label: '模组图标', upload: mod.icon, optional: true,
        hint: '建议 16×16 / 32×32 PNG；写入 assets/<ns>/icon.png 并在 fabric.mod.json 中引用',
        onChange: function (u) { mod.icon = u; updateSidebarProject(); schedulePreview(); }
      })));
    container.appendChild(h('div', { class: 'note green', text: '模组内容会自动保存到当前浏览器（IndexedDB，失败时回退 localStorage），不会上传到任何服务器；编辑时自动保存，也可以点顶部「保存」或按 Ctrl+S 手动保存。清除浏览器站点数据会丢失本地记录，重要工程请及时导出 ZIP 备份。' }));
  }
  function renderInfo() {
    if (!infoBodyEl) return;
    buildModInfoForm(infoBodyEl);
  }

  function buildVersionInfoBlock() {
    var wrap = h('div', { class: 'info-env-block' });
    wrap.appendChild(h('div', { class: 'subhead', style: 'margin-top:22px', text: '游戏版本与加载器' }));
    var mcSel = h('select', {}, h('option', { value: '26.4', text: '26.4（当前支持 · 已编译验证）', selected: true }));
    [['1.21.4', '1.21.4（暂不支持）'], ['1.21.1', '1.21.1（暂不支持）'], ['1.20.1', '1.20.1（暂不支持）']].forEach(function (o) { mcSel.appendChild(h('option', { value: o[0], text: o[1], disabled: true })); });
    var loadSel = h('select', {}, h('option', { value: 'fabric', text: 'Fabric（当前支持 · 已编译验证）', selected: true }));
    [['neoforge', 'NeoForge（暂不支持）'], ['forge', 'Forge（暂不支持）']].forEach(function (o) { loadSel.appendChild(h('option', { value: o[0], text: o[1], disabled: true })); });
    wrap.appendChild(h('div', { class: 'note', text: '当前仅开放经过编译验证的 Minecraft Java 26.4 + Fabric 工具链；其他版本选项保留展示但已锁定。' }));
    wrap.appendChild(h('div', { class: 'grid2', style: 'max-width:620px;margin-top:10px' },
      h('div', { class: 'field' }, h('label', { class: 'lbl' }, 'Minecraft 版本'), mcSel, h('div', { class: 'hint', text: '当前生成器仅针对 26.4 的类名与数据格式进行模板生成' })),
      h('div', { class: 'field' }, h('label', { class: 'lbl' }, '模组加载器'), loadSel, h('div', { class: 'hint', text: 'Fabric Loom 工具链 + fabric.mod.json' }))));
    wrap.appendChild(h('div', { class: 'version-grid' },
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'MINECRAFT'), h('div', { class: 'ver-v' }, '26.4')),
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'FABRIC LOADER'), h('div', { class: 'ver-v' }, '0.20.1')),
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'FABRIC API'), h('div', { class: 'ver-v' }, '0.169.4+26.4')),
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'FABRIC LOOM'), h('div', { class: 'ver-v' }, '1.20.2')),
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'GRADLE'), h('div', { class: 'ver-v' }, '9.9.4（含 Wrapper）')),
      h('div', { class: 'ver-item' }, h('div', { class: 'ver-k' }, 'JAVA'), h('div', { class: 'ver-v' }, '25'))));
    wrap.appendChild(h('div', { class: 'note', html: '生成的工程自带 <b>Gradle Wrapper</b>（gradlew / gradlew.bat / gradle-wrapper.jar / properties）与<b>一键构建脚本</b>（build-jar.bat / build-jar.command / build-jar.sh）：解压后运行一键脚本会先检查 <b>JDK 25</b>，再自动下载 Gradle 9.9.4 并构建出可安装的 JAR（复制到 output/）；也可以手动运行 gradlew.bat build。所有 Java 模板均已用 Loom 1.20.2 对 Minecraft 26.4 实际编译通过。' }));
    return wrap;
  }

  function buildItemsSection() {
    var addBtn = h('button', { class: 'btn primary small', type: 'button', text: '+ 添加物品', onclick: function () { addItem(); } });
    var sec = sectionShell('items', '02', '物品', '基础物品、食物（含状态效果）、工具/武器、盔甲。材质需自行上传 PNG，建议 16×16 或 32×32 像素贴图。', addBtn);
    itemListEl = h('div', { class: 'card-list' });
    sec.appendChild(itemListEl);
    renderItems();
    return sec;
  }

  function buildBlocksSection() {
    var addBtn = h('button', { class: 'btn primary small', type: 'button', text: '+ 添加方块', onclick: function () { addBlock(); } });
    var sec = sectionShell('blocks', '03', '方块', '支持完整立方体、十字花草、台阶、楼梯；可设置硬度、抗爆、音效、亮度、工具需求与掉落表。', addBtn);
    blockListEl = h('div', { class: 'card-list' });
    sec.appendChild(blockListEl);
    renderBlocks();
    return sec;
  }

  function buildRecipesSection() {
    var addBtn = h('button', { class: 'btn primary small', type: 'button', text: '+ 添加配方', onclick: function () { addRecipe(); } });
    var sec = sectionShell('recipes', '05', '合成与加工配方', '有序合成使用 3×3 可视化网格编辑器；同时支持无序合成、熔炼、高炉、烟熏炉、切石机，以及自动检测到的自定义合成台 / 熔炉（合成台配方使用自定义网格，熔炉配方为单原料烧制并读取熔炉的燃烧速度）。原版配方输出为 JSON 数据包，自定义功能方块配方编译进对应方块的匹配逻辑；开启“继承工作台/熔炉配方”的合成台 / 熔炉会自动继承本工程及其他来源添加的工作台 / 熔炉配方。', addBtn);
    recipeListEl = h('div', { class: 'card-list' });
    sec.appendChild(recipeListEl);
    renderRecipes();
    return sec;
  }

  function buildMobsSection() {
    var addBtn = h('button', { class: 'btn primary small', type: 'button', text: '+ 添加生物', onclick: function () { addMob(); } });
    var sec = sectionShell('mobs', '06', '自定义生物', '内置两种实体模板：人形（64×64 皮肤，复用原版人形动画）与方块生物（单个立方体，跳跃移动）。支持敌对近战 / 中立反击 / 被动逃跑、掉落、经验、刷怪蛋与主世界自然生成；中立生物可配置受到攻击反击、附近同类支援与未穿戴指定装备时仇恨等条件。', addBtn);
    mobListEl = h('div', { class: 'card-list' });
    sec.appendChild(mobListEl);
    renderMobs();
    return sec;
  }

  function buildSpecialSection() {
    var sec = sectionShell('special', '04', '功能方块', '容器、红石、作物、多方块祭坛、自定义合成台 / 熔炉与生物召唤仪式：每一项都是独立开关的功能方块或多方块结构，不启用则不会生成对应代码。');
    specialListEl = h('div', { class: 'card-list' });
    sec.appendChild(specialListEl);
    renderSpecial();
    return sec;
  }

  function buildVanillaSection() {
    var sec = sectionShell('vanilla', '07', '原版改造', '按分类调整原版内容：原版生物 / 原版配方 / 战利品箱 / Mixin 规则。不写 Java 也能修改原版生物的生命值、行为、变种与掉落物；禁用或修改任意原版合成 / 加工配方；移除、追加或替换原版箱子战利品；或通过固定 Mixin 预设调整原版行为与属性。支持 MC 26.4 的 91 种原版生物、2107 个原版配方与 58 个战利品箱。');
    var tabDefs = [['mobs', '原版生物'], ['recipes', '原版配方'], ['chests', '战利品箱'], ['mixins', 'Mixin 规则']];
    var tabBar = h('div', { class: 'subtab-bar', role: 'tablist', 'aria-label': '原版改造分类' });
    tabDefs.forEach(function (td) {
      var id = td[0];
      var cnt = h('span', { class: 'subtab-count', text: '0' });
      vanillaTabCountEls[id] = cnt;
      var btn = h('button', { class: 'subtab', type: 'button', role: 'tab', id: 'vanilla-tab-' + id, 'aria-selected': 'false', 'aria-controls': 'vanilla-panel-' + id }, h('span', { text: td[1] }), cnt);
      btn.addEventListener('click', function () { setVanillaTab(id); });
      vanillaTabBtns[id] = btn;
      tabBar.appendChild(btn);
    });
    sec.appendChild(tabBar);
    sec.appendChild(h('div', { class: 'note', text: '原版覆盖只影响本模组加载后的游戏：不会改动原版 JAR，其他数据包仍可覆盖；每个条目独立生效，未配置的条目不会生成任何文件或代码。' }));

    function panel(id) {
      var p = h('div', { class: 'vanilla-panel', id: 'vanilla-panel-' + id, role: 'tabpanel', 'aria-labelledby': 'vanilla-tab-' + id, hidden: true });
      vanillaPanels[id] = p;
      sec.appendChild(p);
      return p;
    }
    function groupHead(title, btnText, btnTitle, fn) {
      return h('div', { class: 'subhead', style: 'justify-content:space-between' },
        h('span', { text: title }),
        h('button', { class: 'btn small', type: 'button', style: 'padding:2px 10px;font-size:11px', text: btnText, title: btnTitle, onclick: fn }));
    }

    var mobPanel = panel('mobs');
    mobPanel.appendChild(groupHead('原版生物：行为 / 生命值 / 变种 / 掉落物', '+ 添加原版生物修改', '添加一个原版生物修改条目', function () { addVanillaMob(); }));
    vanillaMobListEl = h('div', { class: 'card-list' });
    mobPanel.appendChild(vanillaMobListEl);

    var recipePanel = panel('recipes');
    recipePanel.appendChild(groupHead('原版配方：禁用 / 修改产物 / 替换原料', '+ 添加原版配方修改', '添加一个原版配方修改条目', function () { addVanillaRecipe(); }));
    vanillaRecipeListEl = h('div', { class: 'card-list' });
    recipePanel.appendChild(vanillaRecipeListEl);

    var chestPanel = panel('chests');
    chestPanel.appendChild(groupHead('战利品箱：移除 / 追加 / 完全替换', '+ 添加战利品箱修改', '添加一个战利品箱修改条目', function () { addChestLoot(); }));
    chestLootListEl = h('div', { class: 'card-list' });
    chestPanel.appendChild(chestLootListEl);

    var mixinPanel = panel('mixins');
    mixinPanel.appendChild(h('div', { class: 'note', text: '通过三个固定预设修改原版行为，每个预设生成独立的 Mixin 类并自动写入 mixin 配置，不支持任意自定义 Mixin 代码。' }));
    mixinPanel.appendChild(h('div', { class: 'subhead', text: '原版行为 / 属性 Mixin 预设' }));
    mixinRootEl = h('div', { class: 'card-list' });
    mixinPanel.appendChild(mixinRootEl);
    renderMixins();

    renderVanilla();
    updateVanillaTabCounts();
    setVanillaTab('mobs');
    return sec;
  }

  function buildModelsSection() {
    var addBtn = h('button', { class: 'btn small', type: 'button', text: '+ 添加模型覆盖', onclick: function () { addCustomModel(); } });
    var fileInput = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        try { JSON.parse(text); } catch (e) { toast('JSON 文件解析失败：' + e.message, 'error'); return; }
        addCustomModel(text, '');
        toast('已载入模型 JSON：' + f.name, 'gold');
      };
      reader.onerror = function () { toast('读取 JSON 文件失败', 'error'); };
      reader.readAsText(f);
      fileInput.value = '';
    });
    var uploadBtn = h('button', { class: 'btn small ghost', type: 'button', text: '上传 JSON 文件', onclick: function () { fileInput.click(); } });
    var sec = sectionShell('models', '08', '自定义模型覆盖（可选）', '默认会根据你上传的材质自动生成标准物品 / 方块模型；只有需要自定义模型结构时才在这里覆盖对应模型 JSON。实体模型不支持上传，统一使用内置人形 / 方块模板。', h('div', { class: 'inline-row' }, uploadBtn, addBtn));
    sec.appendChild(fileInput);
    modelListEl = h('div', { class: 'card-list' });
    sec.appendChild(modelListEl);
    renderModels();
    return sec;
  }

  function buildExportSection() {
    var sec = sectionShell('export', '09', '生成与导出完整模组工程', '一键下载完整工程 ZIP：包含 Gradle Wrapper、模组源码、资源文件、数据文件、Mixin 配置与一键构建脚本，解压后用 JDK 25 即可自动构建出可安装的 JAR。');
    var body = h('div');
    exportSummaryEl = h('div', { class: 'note green' });
    body.appendChild(exportSummaryEl);
    var steps = h('div', { class: 'pv-export-steps' });
    steps.appendChild(h('div', { html: '<b>1. 导出</b>：点击下方按钮下载 <code>模组ID-版本-fabric-26.4-project.zip</code>，内嵌 Gradle 9.9.4 Wrapper 与一键构建脚本。' }));
    steps.appendChild(h('div', { html: '<b>2. 解压</b>到任意空目录，确保 <code>gradlew</code>、<code>gradlew.bat</code>、<code>build-jar.bat</code>、<code>build-jar.sh</code>、<code>gradle/wrapper/</code> 与 <code>src/</code> 位于工程根目录。' }));
    steps.appendChild(h('div', { html: '<b>3. 准备 JDK 25</b>：安装 JDK 25 并确保 <code>java</code> 在 PATH 中（或将 <code>JAVA_HOME</code> 指向 JDK 25）。首次构建需要联网下载 Gradle 9.9.4、Loom 1.20.2、Minecraft 26.4 与 Fabric API 0.169.4+26.4，依赖会缓存在本机。' }));
    steps.appendChild(h('div', { html: '<b>4. 一键构建</b>：Windows 双击 <code>build-jar.bat</code>；macOS 双击 <code>build-jar.command</code>；macOS / Linux 终端也可运行 <code>./build-jar.sh</code>。脚本会检查 Java 版本并自动执行 <code>gradlew build</code>。' }));
    steps.appendChild(h('div', { html: '<b>5. 获取模组</b>：脚本会把最终可安装的模组 JAR 复制到 <code>output/&lt;模组ID&gt;-&lt;版本&gt;.jar</code>（原始产物位于 <code>build/libs/</code>）。' }));
    steps.appendChild(h('div', { html: '<b>6. 游玩</b>：在 Minecraft Java 26.4 中安装 Fabric Loader 0.20.1 与 Fabric API 0.169.4+26.4，将 <code>output/</code> 里的 JAR 放入 <code>mods</code> 文件夹。' }));
    body.appendChild(steps);
    body.appendChild(h('div', { class: 'note gold' }, h('b', { text: '需要 JAR？' }), ' ZIP 已内置一键构建脚本：解压后 Windows 双击 ', h('code', { text: 'build-jar.bat' }), '，macOS 双击 ', h('code', { text: 'build-jar.command' }), '（或运行 ', h('code', { text: './build-jar.sh' }), '），脚本会检查 JDK 25 并自动构建，把可安装的 JAR 放到 ', h('code', { text: 'output/' }), ' 目录。'));
    body.appendChild(h('div', { class: 'pv-export-row', style: 'margin-top:12px;max-width:420px' },
      h('button', { class: 'btn gold export-btn', type: 'button', text: '导出工程 ZIP（含一键构建脚本）', onclick: exportZip })));
    sec.appendChild(body);
    return sec;
  }

  // ---------------------------------------------------------------- new-mod home screen & view switching
  var HOME_FEATURES = {
    info: '名称、版本、作者、图标与运行环境',
    items: '基础 / 食物 / 工具 / 盔甲',
    blocks: '立方体 / 十字 / 台阶 / 楼梯',
    special: '容器 / 红石 / 作物 / 祭坛 / 合成台 / 仪式',
    recipes: '有序 3×3、加工配方与自定义合成台 / 熔炉',
    mobs: '人形 / 方块生物，敌对 / 中立 / 被动',
    vanilla: '原版生物 / 配方 / 战利品箱 / Mixin 规则',
    models: '用 JSON 覆盖自动模型',
    export: '下载含 Gradle Wrapper 与一键构建脚本的 ZIP'
  };
  function buildHubEmpty() {
    var art = h('div', { class: 'hub-empty-art' });
    var sp = vanillaSpriteNode('minecraft:crafting_table', 56);
    if (sp) art.appendChild(sp);
    return h('div', { class: 'hub-empty', id: 'hubEmpty' },
      art,
      h('h3', { text: '还没有保存的模组' }),
      h('p', { text: '点击「新建模组」填写模组 ID、名称与版本，就能开始制作你的第一个 Fabric 26.4 模组；也可以先载入示例看看完整效果。' }),
      h('div', { class: 'hub-empty-actions' },
        h('button', { class: 'btn primary', type: 'button', text: '+ 新建模组', onclick: startNewMod }),
        h('button', { class: 'btn ghost', type: 'button', text: '载入示例模组', onclick: function () { loadDemo(); } })));
  }

  function buildHubScreen() {
    hubStatsEl = h('div', { class: 'hub-stats', id: 'hubStats' });
    hubProjectsEl = h('div', { class: 'hub-projects', id: 'hubProjects' },
      h('div', { class: 'hub-loading' }, h('span', { class: 'hub-spinner' }), '正在读取本地保存的模组…'));

    var newBtn = h('button', { class: 'btn primary big hub-new-btn', id: 'hubNewBtn', type: 'button', title: '新建一个空白模组工程', onclick: startNewMod },
      h('span', { class: 'btn-plus', text: '+' }), h('span', { text: '新建模组' }));
    var demoBtn = h('button', { class: 'btn gold big hub-demo-btn', type: 'button', title: '创建并打开一个包含全部功能类型的示例模组', onclick: function () { loadDemo(); } },
      h('span', { class: 'btn-spark', text: '✦' }), h('span', { text: '载入示例模组' }));

    var refreshBtn = h('button', { class: 'btn ghost small', type: 'button', text: '刷新列表', title: '重新读取浏览器本地保存的模组', onclick: function () { loadProjectSummaries(); toast('已刷新已保存模组列表', 'gold'); } });
    var newSmallBtn = h('button', { class: 'btn primary small', type: 'button', text: '+ 新建模组', onclick: startNewMod });

    var projectsPanel = h('section', { class: 'panel hub-projects-panel' },
      h('div', { class: 'hub-projects-head' },
        h('div', { class: 'sec-head', style: 'margin-bottom:0;flex:1' },
          h('div', { class: 'sec-badge', text: '存' }),
          h('div', { class: 'sec-title-wrap' },
            h('h2', { text: '已保存的模组' }),
            h('p', { text: '点击卡片打开继续编辑；编辑时会自动保存到当前浏览器，刷新或重新打开页面后仍可看到全部内容。' }))),
        h('div', { class: 'hub-project-tools' }, refreshBtn, newSmallBtn)),
      h('div', { class: 'hub-storage-note' },
        h('span', { class: 'hub-note-icon', text: 'i' }),
        h('span', { html: '模组数据保存在<b>本机浏览器</b>（IndexedDB，失败时回退 localStorage），不会上传到任何服务器；清除浏览器站点数据会一并删除，重要工程请打开后导出 ZIP 备份。' })),
      hubProjectsEl);

    return h('main', { class: 'hub', id: 'hubScreen', hidden: true },
      h('div', { class: 'hub-hero' },
        h('div', { class: 'hub-hero-main' },
          h('div', { class: 'hub-kicker' }, h('span', { class: 'hub-kicker-dot' }), 'MINECRAFT JAVA 26.4 · FABRIC · 模组工作台'),
          h('h1', { class: 'hub-title', html: '我的<span>模组</span>' }),
          h('p', { class: 'hub-lead', text: '在这里管理保存在当前浏览器的 Fabric 模组工程：打开继续编辑、随时新建，也可以载入示例看看完整效果。每次编辑都会自动保存，刷新页面内容不会消失。' }),
          h('div', { class: 'hub-actions' }, newBtn, demoBtn),
          h('div', { class: 'hub-actions-hint', text: '已保存的模组会自动出现在下方列表；也可以点左上角草方块随时回到这里。' }),
          hubStatsEl)),
      projectsPanel,
      h('div', { class: 'hub-foot-note' },
        h('span', { html: '<b>下一步：</b>新建或打开模组后，在左侧导航的「模组内容 / 原版调整 / 资源与外观」中配置物品、方块、功能方块、配方、生物、原版改造与模型覆盖，右侧实时预览并从底部导出 ZIP。' })));
  }

  function renderHubProjects(showLoading) {
    var totalContent = 0;
    projectSummaries.forEach(function (s) {
      var c = s.counts || {};
      totalContent += (c.items || 0) + (c.blocks || 0) + (c.special || 0) + (c.recipes || 0) + (c.mobs || 0) + (c.mixins || 0) + (c.vanilla || 0) + (c.models || 0);
    });
    if (hubStatsEl) {
      hubStatsEl.replaceChildren(
        h('div', { class: 'hub-stat' }, h('b', { text: String(projectSummaries.length) }), h('span', { text: '已保存模组' })),
        h('div', { class: 'hub-stat' }, h('b', { text: String(totalContent) }), h('span', { text: '累计内容条目' })),
        h('div', { class: 'hub-stat' }, h('b', { text: '本机' }), h('span', { text: '数据仅存此浏览器' })));
    }
    if (!hubProjectsEl) return;
    if (showLoading && !hubLoaded) {
      hubProjectsEl.replaceChildren(h('div', { class: 'hub-loading' }, h('span', { class: 'hub-spinner' }), '正在读取本地保存的模组…'));
      return;
    }
    hubProjectsEl.replaceChildren();
    if (!projectSummaries.length) {
      hubProjectsEl.appendChild(buildHubEmpty());
      return;
    }
    hubProjectsEl.appendChild(h('button', { class: 'project-add-card', type: 'button', title: '新建一个空白模组工程', onclick: startNewMod },
      h('span', { class: 'project-add-glyph', text: '+' }),
      h('b', { text: '新建模组' }),
      h('span', { class: 'project-add-sub', text: '从空白工程开始' })));
    projectSummaries.forEach(function (s) { hubProjectsEl.appendChild(projectCard(s)); });
  }

  function projectCard(summary) {
    var iconBox = h('div', { class: 'project-icon' });
    if (summary.icon && summary.icon.b64) iconBox.appendChild(h('img', { src: 'data:image/png;base64,' + summary.icon.b64, alt: '' }));
    else {
      var sp = vanillaSpriteNode('minecraft:grass_block', 36);
      if (sp) iconBox.appendChild(sp);
      else iconBox.textContent = 'M';
    }
    var name = summary.modName || summary.modId || '未命名模组';
    var ver = summary.modVersion || '1.0.0';
    var counts = summary.counts || {};
    var tagsBox = h('div', { class: 'project-tags' });
    var vanillaTotal = Number(counts.vanilla || 0) + Number(counts.mixins || 0);
    var specialDetail = [];
    if (counts.container !== undefined) {
      if (counts.container) specialDetail.push('容器 1');
      if (counts.craftingStations) specialDetail.push('合成台 ' + counts.craftingStations);
      if (counts.furnaces) specialDetail.push('熔炉 ' + counts.furnaces);
      if (counts.redstone) specialDetail.push('红石 1');
      if (counts.crop) specialDetail.push('作物 1');
      if (counts.altar) specialDetail.push('祭坛 1');
      if (counts.rituals) specialDetail.push('仪式 ' + counts.rituals);
    }
    var vanillaDetail = [];
    if (counts.vanillaMobs) vanillaDetail.push('原版生物 ' + counts.vanillaMobs);
    if (counts.vanillaRecipes) vanillaDetail.push('原版配方 ' + counts.vanillaRecipes);
    if (counts.chestLoot) vanillaDetail.push('战利品箱 ' + counts.chestLoot);
    if (counts.mixins) vanillaDetail.push('Mixin 规则 ' + counts.mixins);
    var tagDefs = [
      ['物品', counts.items, ''],
      ['方块', counts.blocks, ''],
      ['功能方块', counts.special, specialDetail.length ? specialDetail.join(' · ') : '容器 / 合成台与熔炉 / 红石 / 作物 / 祭坛 / 仪式'],
      ['配方', counts.recipes, ''],
      ['生物', counts.mobs, ''],
      ['原版改造', vanillaTotal, vanillaDetail.length ? vanillaDetail.join(' · ') : '原版生物 / 原版配方 / 战利品箱 / Mixin 规则'],
      ['模型', counts.models, '']
    ];
    var anyTag = 0;
    tagDefs.forEach(function (td) {
      var n = Number(td[1] || 0);
      if (n > 0) { anyTag++; tagsBox.appendChild(h('span', { class: 'project-tag', title: td[2] || '' }, td[0], h('b', { text: String(n) }))); }
    });
    if (!anyTag) tagsBox.appendChild(h('span', { class: 'project-tag muted', text: '空白工程' }));

    var card = h('article', { class: 'project-card' + (summary._last ? ' is-last' : ''), 'data-uid': summary.uid, tabindex: '0', title: '点击打开并继续编辑' },
      h('div', { class: 'project-top' },
        iconBox,
        h('div', { class: 'project-head' },
          h('div', { class: 'project-name-row' },
            h('h3', { class: 'project-name', text: name }),
            summary._last ? h('span', { class: 'pill green project-last', text: '最近打开' }) : null,
            summary.errors ? h('span', { class: 'pill red', text: summary.errors + ' 个问题', title: '打开后可在预览面板查看并修复' }) : null),
          h('div', { class: 'project-id' }, h('code', { text: summary.modId || 'mymod' }), ' · v' + ver))),
      summary.modDesc ? h('p', { class: 'project-desc', text: summary.modDesc }) : null,
      tagsBox,
      h('div', { class: 'project-foot' },
        h('span', { class: 'project-time', text: '更新于 ' + fmtTime(summary.updatedAt) }),
        h('div', { class: 'project-actions' },
          h('button', { class: 'btn ghost small danger project-delete', type: 'button', text: '删除', title: '从本浏览器删除这个模组', onclick: function (e) { if (e) e.stopPropagation(); deleteProject(summary.uid); } }),
          h('button', { class: 'btn primary small project-open', type: 'button', text: '打开编辑', onclick: function (e) { if (e) e.stopPropagation(); openProject(summary.uid); } }))));
    card.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.project-delete')) return;
      openProject(summary.uid);
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target && e.target.closest && e.target.closest('button')) return;
        e.preventDefault();
        openProject(summary.uid);
      }
    });
    return card;
  }

  function loadProjectSummaries() {
    return listStoredSummaries().then(function (list) {
      projectSummaries = list || [];
      hubLoaded = true;
      if (currentView === 'hub') renderHubProjects();
      return projectSummaries;
    }).catch(function () {
      hubLoaded = true;
      if (currentView === 'hub') renderHubProjects();
      return projectSummaries;
    });
  }

  function goHub() {
    if (editorStarted && currentUid) {
      flushStateToPending();
      saveCurrentProject({ silent: true });
    }
    showView('hub');
  }

  function startNewMod() {
    if (editorStarted && currentUid) {
      flushStateToPending();
      saveCurrentProject({ silent: true });
      toast('已自动保存当前模组「' + (S.mod.name || S.mod.id || '未命名') + '」', 'gold');
    }
    loadingProject = true;
    resetState();
    loadingProject = false;
    editorStarted = false;
    updateSidebarProject();
    runPreview();
    showView('new');
  }

  function rerenderAllEditors() {
    renderInfo();
    renderItems();
    renderBlocks();
    renderRecipes();
    renderMobs();
    renderSpecial();
    renderMixins();
    renderVanilla();
    renderModels();
    updateCounts();
  }

  function openProject(uid, opts) {
    if (!uid) return;
    opts = opts || {};
    if (editorStarted && currentUid && currentUid !== uid) {
      flushStateToPending();
      saveCurrentProject({ silent: true });
    }
    loadingProject = true;
    loadStoredRecord(uid).then(function (rec) {
      if (!rec || !rec.data) {
        loadingProject = false;
        toast('未找到该模组的本地保存记录，可能已被清除', 'error');
        if (currentView === 'boot') showView('hub');
        else loadProjectSummaries();
        return;
      }
      try {
        resetState();
        var toolDataMigrated = applyStateData(rec.data);
        currentUid = rec.uid;
        currentCreatedAt = rec.createdAt || rec.updatedAt || Date.now();
        lastSavedAt = rec.updatedAt || 0;
        saveState = 'saved';
        editorStarted = true;
        openCards = {};
        try { localStorage.setItem('mcr:last-uid', uid); } catch (e) {}
        rerenderAllEditors();
        updateSidebarProject();
        loadingProject = false;
        runPreview();
        var lastView = (opts.initialView && (sectionEls[opts.initialView] || opts.initialView === 'mixins' || opts.initialView === 'version')) ? opts.initialView : (rec.lastView || 'items');
        if (lastView === 'mixins') { setVanillaTab('mixins'); lastView = 'vanilla'; }
        else if (lastView === 'version') lastView = 'info';
        showView(sectionEls[lastView] ? lastView : 'items');
        projectSummaries.forEach(function (s) { s._last = (s.uid === uid); });
        if (toolDataMigrated) saveCurrentProject({ silent: true });
        if (opts.toast !== false) toast('已打开模组「' + (S.mod.name || S.mod.id || '未命名') + '」', 'gold');
      } catch (e) {
        loadingProject = false;
        toast('打开模组失败：' + (e && e.message ? e.message : e), 'error');
        if (currentView === 'boot') showView('hub');
      }
    }, function (err) {
      loadingProject = false;
      toast('打开模组失败：' + (err && err.message ? err.message : err), 'error');
      if (currentView === 'boot') showView('hub');
    });
  }

  function deleteProject(uid) {
    var target = null;
    projectSummaries.forEach(function (s) { if (s.uid === uid) target = s; });
    var name = target ? (target.modName || target.modId || '未命名模组') : '该模组';
    return confirmDialog({
      title: '删除已保存的模组',
      message: '确定要删除「' + name + '」吗？删除后无法恢复；如果还需要保留工程文件，请先打开该模组并导出 ZIP。',
      confirmText: '删除模组', cancelText: '保留', danger: true
    }).then(function (ok) {
      if (!ok) return;
      return deleteStoredRecord(uid).then(function () {
        if (currentUid === uid) {
          loadingProject = true;
          resetState();
          loadingProject = false;
          editorStarted = false;
          updateSidebarProject();
        }
        projectSummaries = projectSummaries.filter(function (s) { return s.uid !== uid; });
        renderHubProjects();
        toast('已删除模组「' + name + '」', 'gold');
      }, function (err) {
        toast('删除失败：' + (err && err.message ? err.message : err), 'error');
      });
    });
  }

  function buildHomeScreen() {
    homeFormEl = h('div', { class: 'home-form' });
    homeErrorsEl = h('div', { class: 'error-bar home-errors', id: 'homeErrors' });
    homeCreateBtnEl = h('button', { class: 'btn primary big home-create-btn', type: 'button', text: '创建模组 · 进入编辑器', onclick: createModFromHome });
    var demoBtn = h('button', { class: 'btn ghost big home-demo-btn', type: 'button', text: '载入示例模组', title: '载入一个包含全部功能类型的示例模组', onclick: function () { loadDemo(); } });
    var formPanel = h('section', { class: 'panel home-form-panel' },
      h('div', { class: 'sec-head' },
        h('div', { class: 'sec-badge', text: '新' }),
        h('div', { class: 'sec-title-wrap' },
          h('h2', { text: '模组基本信息' }),
          h('p', { text: '先确定模组 ID、名称、版本与包名；进入编辑器后仍可在「01 模组信息」分页中修改（游戏版本与加载器也并入该页）。' }))),
      homeFormEl,
      homeErrorsEl,
      h('div', { class: 'home-actions' }, homeCreateBtnEl, demoBtn));

    var featureList = h('ul', { class: 'home-feature-list' });
    SECTIONS.forEach(function (s) {
      featureList.appendChild(h('li', {},
        h('span', { class: 'nav-num', text: s.num }),
        h('span', { class: 'home-feature-text' },
          h('span', { class: 'home-feature-label', text: s.label }),
          h('span', { class: 'home-feature-sub', text: HOME_FEATURES[s.id] || '' }))));
    });

    var lockItems = [
      ['MINECRAFT', '26.4'], ['FABRIC LOADER', '0.20.1'], ['FABRIC API', '0.169.4+26.4'],
      ['FABRIC LOOM', '1.20.2'], ['GRADLE', '9.9.4（含 Wrapper）'], ['JAVA', '25']
    ];
    var lockGrid = h('div', { class: 'version-grid home-lock-grid' });
    lockItems.forEach(function (kv) {
      lockGrid.appendChild(h('div', { class: 'ver-item' }, h('div', { class: 'ver-k', text: kv[0] }), h('div', { class: 'ver-v', text: kv[1] })));
    });

    var side = h('aside', { class: 'home-side' },
      h('div', { class: 'panel home-side-panel' },
        h('div', { class: 'home-side-title', text: '编辑器内容导航' }),
        featureList,
        h('div', { class: 'home-side-tip', text: '内容按「工程 / 模组内容 / 原版调整 / 资源与外观」分组，通过左侧导航切换；生成导出固定在侧栏底部，右侧实时预览与导出在所有分页间共用。' })),
      h('div', { class: 'panel home-side-panel' },
        h('div', { class: 'home-side-title', text: '已锁定工具链' }),
        lockGrid,
        h('div', { class: 'home-side-tip', text: '所有生成模板均已通过 Loom 1.20.2 编译验证；导出 ZIP 内嵌 Gradle Wrapper 与一键构建脚本（build-jar.bat / build-jar.command / build-jar.sh），解压后运行脚本即可生成可安装的 JAR。' })));

    return h('main', { class: 'home', id: 'homeScreen', hidden: true },
      h('div', { class: 'home-topbar' },
        h('button', { class: 'btn ghost small home-back-btn', type: 'button', onclick: goHub }, '← 返回主界面'),
        h('span', { class: 'home-crumb', text: '主界面 / 新建模组' })),
      h('div', { class: 'home-hero' },
        h('div', { class: 'home-kicker', text: 'MINECRAFT JAVA 26.4 · FABRIC · 新建工程' }),
        h('h1', { html: '新建<span>模组</span>' }),
        h('p', { text: '填写模组基本信息后进入编辑器。创建后会自动保存到当前浏览器，刷新页面不会丢失，随时可以回到主界面打开继续编辑。编辑器按「工程 / 模组内容 / 原版调整 / 资源与外观」分组导航——物品、方块、功能方块、配方、生物、原版改造（含 Mixin 规则）、模型覆盖与底部固定的生成导出各占一页。' })),
      h('div', { class: 'home-grid' }, formPanel, side));
  }

  function renderHomeForm() {
    if (!homeFormEl) return;
    buildModInfoForm(homeFormEl);
    hideHomeErrors();
    if (homeCreateBtnEl) homeCreateBtnEl.textContent = '创建模组 · 进入编辑器';
  }

  function showHomeErrors(errors) {
    if (!homeErrorsEl) return;
    homeErrorsEl.replaceChildren();
    if (!errors || !errors.length) {
      homeErrorsEl.className = 'error-bar home-errors';
      return;
    }
    homeErrorsEl.className = 'error-bar home-errors show';
    homeErrorsEl.appendChild(h('div', { class: 'error-bar-title', text: '模组信息需要修正（' + errors.length + ' 项）' }));
    var ul = h('ul');
    errors.forEach(function (e) { ul.appendChild(h('li', { text: e })); });
    homeErrorsEl.appendChild(ul);
    if (homeErrorsEl.scrollIntoView) homeErrorsEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function hideHomeErrors() {
    if (!homeErrorsEl) return;
    homeErrorsEl.className = 'error-bar home-errors';
    homeErrorsEl.replaceChildren();
  }

  function modInfoErrors() {
    var cfg;
    try { cfg = buildConfig(); } catch (e) { return ['构建配置失败：' + (e && e.message ? e.message : e)]; }
    var modOnly = {
      mod: cfg.mod, items: [], blocks: [], recipes: [], mobs: [],
      container: null, redstone: null, crop: null, altar: null,
      mixins: {
        blockBreakSpeed: { enabled: false, multiplier: 2, blocks: [] },
        itemMaxStack: { enabled: false, items: [] },
        mobMaxHealth: { enabled: false, multiplier: 2, mobs: [] }
      },
      customModels: []
    };
    try { return Gen.validateConfig(modOnly) || []; } catch (e) { return ['校验模组信息失败：' + (e && e.message ? e.message : e)]; }
  }

  function createModFromHome() {
    var errors = modInfoErrors();
    if (errors.length) {
      showHomeErrors(errors);
      toast('请先修正模组信息', 'error');
      return;
    }
    hideHomeErrors();
    editorStarted = true;
    if (!currentUid) { currentUid = newUid(); currentCreatedAt = Date.now(); lastSavedAt = 0; }
    lastNs = String(S.mod.id || 'mymod').trim() || 'mymod';
    runPreview();
    updateSidebarProject();
    showView('items');
    saveCurrentProject({ silent: true });
    toast('已创建模组「' + (S.mod.name || S.mod.id || '未命名') + '」并保存到本浏览器', 'gold');
  }

  function updateChrome() {
    var onHub = currentView === 'hub';
    var onNew = currentView === 'new';
    var inEditor = !onHub && !onNew && currentView !== 'boot';
    if (hubScreenEl) hubScreenEl.hidden = !onHub;
    if (homeScreenEl) homeScreenEl.hidden = !onNew;
    if (shellEl) shellEl.hidden = !inEditor;
    if (topActionsEl) topActionsEl.hidden = !inEditor;
    document.body.classList.toggle('view-export', currentView === 'export');
  }

  function readStoredView() {
    try {
      var v = localStorage.getItem('mcr:last-view');
      if (v === 'hub' || v === 'new') return v;
      if (v === 'mixins' || v === 'version') return v;
      if (v && sectionEls[v]) return v;
    } catch (e) {}
    return '';
  }
  function writeStoredView(id) {
    try { localStorage.setItem('mcr:last-view', id); } catch (e) {}
  }
  function showBootScreen() {
    currentView = 'boot';
    Object.keys(sectionEls).forEach(function (k) { sectionEls[k].hidden = true; });
    updateChrome();
    updateNavActive(null);
    window.scrollTo(0, 0);
  }
  function restoreLastView() {
    var stored = readStoredView();
    if (stored === 'new') { showView('new'); return; }
    if (stored && stored !== 'hub') {
      var uid = getLastUid();
      if (uid) {
        showBootScreen();
        openProject(uid, { initialView: stored, toast: false });
        return;
      }
    }
    showView('hub');
  }

  function showView(id) {
    if (id === 'hub') {
      currentView = 'hub';
      writeStoredView('hub');
      Object.keys(sectionEls).forEach(function (k) { sectionEls[k].hidden = true; });
      renderHubProjects(true);
      updateChrome();
      updateNavActive(null);
      closePreviewDrawer();
      window.scrollTo(0, 0);
      loadProjectSummaries();
      return;
    }
    if (id === 'new') {
      currentView = 'new';
      writeStoredView('new');
      Object.keys(sectionEls).forEach(function (k) { sectionEls[k].hidden = true; });
      renderHomeForm();
      updateChrome();
      updateNavActive('new');
      closePreviewDrawer();
      window.scrollTo(0, 0);
      return;
    }
    if (id === 'mixins') { setVanillaTab('mixins'); id = 'vanilla'; }
    else if (id === 'version') id = 'info';
    if (!sectionEls[id]) return;
    var prev = currentView;
    lastSectionView = id;
    currentView = id;
    writeStoredView(id);
    Object.keys(sectionEls).forEach(function (k) { sectionEls[k].hidden = k !== id; });
    if (id === 'info' && prev !== 'info') renderInfo();
    updateChrome();
    updateNavActive(id);
    closePreviewDrawer();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- topbar / sidebar / preview
  function updateCounts() {
    SECTIONS.forEach(function (s) {
      var el = document.getElementById('nav-count-' + s.id);
      if (!el) return;
      if (!s.count) { el.style.display = 'none'; return; }
      var n = s.count();
      el.textContent = String(n);
      el.classList.toggle('has', n > 0);
      if (s.title) el.title = typeof s.title === 'function' ? s.title() : s.title;
    });
    updateVanillaTabCounts();
    if (exportSummaryEl) {
      var parts = [];
      if (S.items.length) parts.push(S.items.length + ' 个物品');
      var ngCount = S.blocks.filter(function (b) { return b.naturalGeneration && b.naturalGeneration.enabled; }).length;
      if (S.blocks.length) parts.push(S.blocks.length + ' 个普通方块' + (ngCount ? '（含 ' + ngCount + ' 个可自然生成）' : ''));
      if (specialCount()) parts.push(specialCount() + ' 个功能方块');
      if (S.recipes.length) parts.push(S.recipes.length + ' 个配方');
      if (S.mobs.length) parts.push(S.mobs.length + ' 个生物');
      if (enabledMixinCount()) parts.push(enabledMixinCount() + ' 个 Mixin 预设');
      if ((S.vanillaMobs || []).length) parts.push((S.vanillaMobs || []).length + ' 个原版生物修改');
      if ((S.vanillaRecipes || []).length) parts.push((S.vanillaRecipes || []).length + ' 个原版配方修改');
      if ((S.chestLoot || []).length) parts.push((S.chestLoot || []).length + ' 个战利品箱修改');
      if (S.customModels.length) parts.push(S.customModels.length + ' 个模型覆盖');
      exportSummaryEl.textContent = parts.length
        ? '当前工程内容：' + parts.join('、') + '。导出包同时包含 fabric.mod.json、入口类、客户端类、资源与数据文件、Gradle Wrapper 与一键构建脚本（build-jar.bat / build-jar.command / build-jar.sh）。'
        : '当前为空工程：仅包含自定义模组信息、Gradle Wrapper、一键构建脚本与最小 Fabric 入口，可直接构建作为起点。';
    }
  }
  function refreshStructure() {
    updateCounts();
    updateDatalists();
    if (recipeListEl) renderRecipes();
    else updateCounts();
    schedulePreview();
  }

  function updateNavActive(id) {
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.classList.toggle('active', !!id && b.dataset.target === id);
    });
    var hubBtn = document.querySelector('.nav-item.nav-hub');
    if (hubBtn) hubBtn.classList.toggle('active', id === null);
    var newBtn = document.querySelector('.nav-item.nav-home');
    if (newBtn) newBtn.classList.toggle('active', id === 'new');
  }

  function openPreviewDrawer() {
    document.body.classList.add('preview-open');
    var bd = document.getElementById('backdrop');
    if (bd) bd.classList.add('show');
  }
  function closePreviewDrawer() {
    document.body.classList.remove('preview-open');
    var bd = document.getElementById('backdrop');
    if (bd) bd.classList.remove('show');
  }

  function buildTopbar() {
    topSaveBtnEl = h('button', { class: 'btn small save-btn', id: 'topSaveBtn', type: 'button', text: '保存', title: '保存到本浏览器（Ctrl+S）', onclick: manualSave });
    topActionsEl = h('div', { class: 'top-actions' },
      h('span', { class: 'status-chip', id: 'statusChip' }, h('span', { class: 'dot' }), h('span', { id: 'statusText', text: '正在生成…' })),
      topSaveBtnEl,
      h('button', { class: 'btn ghost small', type: 'button', text: '载入示例', title: '新建一个包含全部功能类型的示例模组（不会覆盖已有模组）', onclick: loadDemo }),
      h('button', { class: 'btn ghost small preview-toggle', type: 'button', text: '文件预览', onclick: openPreviewDrawer }),
      h('button', { class: 'btn primary small export-btn', type: 'button', text: '导出 ZIP', title: '导出完整工程 ZIP（含 Gradle Wrapper 与一键构建脚本）', onclick: exportZip }));
    return h('header', { class: 'topbar' },
      h('div', { class: 'brand clickable', role: 'button', tabindex: '0', title: '返回主界面（查看已保存的模组）', onclick: goHub, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goHub(); } } },
        h('div', { class: 'brand-logo', html: LOGO_SVG }),
        h('div', { class: 'brand-text' },
          h('div', { class: 'brand-title', html: 'Minecraft <span>Mod Creator</span>' }),
          h('div', { class: 'brand-sub', text: 'Minecraft Java 26.4 · Fabric 纯前端模组工程生成器' }))),
      topActionsEl);
  }

  function buildSidebar() {
    sidebarProjectEl = h('div', { class: 'side-project', id: 'sideProject' });
    updateSidebarProject();

    function makeNavItem(s) {
      var item = h('button', { class: 'nav-item' + (s.id === 'export' ? ' nav-export' : ''), type: 'button' });
      item.dataset.target = s.id;
      item.appendChild(h('span', { class: 'nav-num', text: s.num }));
      item.appendChild(h('span', { class: 'nav-label', text: s.label }));
      var cnt = h('span', { class: 'nav-count', id: 'nav-count-' + s.id, text: '0' });
      if (!s.count) cnt.style.display = 'none';
      item.appendChild(cnt);
      item.addEventListener('click', function () { showView(s.id); });
      return item;
    }

    var nav = h('nav', { class: 'nav', 'aria-label': '工程分页' });
    var hubItem = h('button', { class: 'nav-item nav-hub', type: 'button', title: '返回主界面（查看已保存的模组）' },
      h('span', { class: 'nav-num', text: '主' }),
      h('span', { class: 'nav-label', text: '主界面' }));
    hubItem.addEventListener('click', goHub);
    nav.appendChild(hubItem);
    var homeItem = h('button', { class: 'nav-item nav-home', type: 'button', title: '新建一个空白模组工程' },
      h('span', { class: 'nav-num', text: '新' }),
      h('span', { class: 'nav-label', text: '新建模组' }));
    homeItem.addEventListener('click', startNewMod);
    nav.appendChild(homeItem);
    nav.appendChild(h('div', { class: 'nav-sep' }));
    var lastGroup = null;
    var exportItem = null;
    SECTIONS.forEach(function (s) {
      if (s.group === 'export') { exportItem = makeNavItem(s); return; }
      if (s.group !== lastGroup) {
        nav.appendChild(h('div', { class: 'nav-group-label', text: NAV_GROUP_LABELS[s.group] || '' }));
        lastGroup = s.group;
      }
      nav.appendChild(makeNavItem(s));
    });
    if (!exportItem) exportItem = h('span');
    var tip = h('div', { class: 'side-tip' });
    tip.innerHTML = '<b>已锁定工具链</b><br>Minecraft 26.4 · Fabric Loader 0.20.1<br>Fabric API 0.169.4+26.4<br>Loom 1.20.2 · Gradle 9.9.4 · Java 25<br><br>编辑会自动保存到当前浏览器；顶部「保存」或 <b>Ctrl+S</b> 可手动保存。重要工程请导出 ZIP 备份。';
    return h('aside', { class: 'sidebar' },
      h('div', { class: 'side-panel' },
        h('div', { class: 'side-title', text: '当前模组' }),
        sidebarProjectEl,
        h('div', { class: 'side-scroll' },
          h('div', { class: 'side-title', style: 'margin-top:14px', text: '工程分页' }),
          nav, tip),
        h('div', { class: 'side-export-dock' }, exportItem)));
  }

  function buildPreviewPanel() {
    var panel = h('aside', { class: 'preview', id: 'previewPanel' });
    var head = h('div', { class: 'preview-head' },
      h('h3', { text: '实时工程预览' }),
      h('button', { class: 'btn tiny ghost preview-close', type: 'button', text: '关闭', onclick: closePreviewDrawer }));
    var body = h('div', { class: 'preview-body' });

    pv.status = h('div', { class: 'pv-status', text: '正在生成工程预览…' });
    body.appendChild(pv.status);
    pv.errorsBox = h('ul', { class: 'pv-errors' });
    body.appendChild(pv.errorsBox);

    body.appendChild(h('div', { class: 'pv-section-title', text: '工程统计' }));
    pv.stats = h('div', { class: 'pv-stats' });
    body.appendChild(pv.stats);

    var cmd = h('div', { class: 'pv-command' });
    cmd.appendChild(h('span', { class: 'cmd-label', text: '本地构建命令' }));
    pv.cmdText = h('span', { class: 'cmd-text', style: 'white-space:pre-wrap' });
    cmd.appendChild(pv.cmdText);
    cmd.appendChild(h('button', { class: 'btn tiny ghost', type: 'button', style: 'position:absolute;top:6px;right:6px', text: '复制', onclick: function () { copyText(pv.cmdPlain || ''); } }));
    body.appendChild(cmd);

    body.appendChild(h('div', { class: 'pv-section-title', text: '工程文件' }));
    var search = h('input', { class: 'file-search', type: 'text', placeholder: '搜索文件名，如 ruby、fabric.mod.json…', spellcheck: 'false', autocomplete: 'off' });
    search.addEventListener('input', function () { fileSearch = search.value; renderTree(); });
    body.appendChild(search);
    pv.tree = h('div', { class: 'file-tree' });
    body.appendChild(pv.tree);

    pv.fileBox = h('div', { class: 'pv-file' });
    body.appendChild(pv.fileBox);

    pv.exportInfo = h('div', { class: 'hint pv-export-info' });
    body.appendChild(pv.exportInfo);
    body.appendChild(h('div', { class: 'pv-export-row' },
      h('button', { class: 'btn gold export-btn', type: 'button', text: '导出工程 ZIP', title: '导出完整工程 ZIP（含 Gradle Wrapper 与一键构建脚本）', onclick: exportZip })));
    var steps = h('div', { class: 'pv-export-steps' });
    steps.innerHTML = '<b>导出后：</b>解压 ZIP → 使用 <code>JDK 25</code> 双击 <code>build-jar.bat</code>（Windows）或 <code>build-jar.command</code>（macOS），也可运行 <code>./build-jar.sh</code> → 脚本自动构建并把 JAR 复制到 <code>output/</code> → 把 JAR 与 Fabric API 放入 Minecraft 26.4 + Fabric 的 mods 目录。';
    body.appendChild(steps);

    panel.appendChild(head);
    panel.appendChild(body);
    pv.body = body;
    return panel;
  }

  // ---------------------------------------------------------------- demo content
  function pixelTexture(rows, palette, w, h) {
    w = w || 16; h = h || 16;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    for (var y = 0; y < rows.length && y < h; y++) {
      var row = rows[y];
      for (var x = 0; x < row.length && x < w; x++) {
        var ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        var col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvasToUpload(c, w === h ? '' : '');
  }
  function canvasToUpload(canvas, name) {
    var url = canvas.toDataURL('image/png');
    var b64 = url.split(',')[1];
    var bytes = bytesFromBase64(b64);
    return { name: name || 'demo.png', bytes: bytes, url: url, width: canvas.width, height: canvas.height, square: canvas.width === canvas.height, warn: '' };
  }
  function demoRubyTexture(palette, seed) {
    // 16x16 gem with highlight
    return pixelTexture([
      '................',
      '.....dddddd.....',
      '....dhhllllb....',
      '...dhlllllllb...',
      '..dhlllggllllb..',
      '..dllggggggllb..',
      '.dhllgggggglllb.',
      '.dlllgggggglllb.',
      '.dllllggggllllb.',
      '.bdllllgglllllb.',
      '..bdlllllllllb..',
      '..bbdlllllllbb..',
      '...bbdllllbbb...',
      '....bbddbbbb....',
      '.....bbbbb......',
      '................'
    ], { d: '#6e1018', b: '#9c1b28', l: '#e0384a', g: '#ff8a95', h: '#ffd7db' });
  }
  function demoBlockTexture(base, light, dark, accent) {
    var rows = [
      'llllllllllllllll',
      'lbbbbbbbbbbbbbbd',
      'lbddbbbbbbbbbbdd',
      'lbdlbbbbbbbbbbdd',
      'lbbdbbbaaaabbbdd',
      'lbbbbbaaaaaabbbd',
      'lbbbbaalllaaabbd',
      'lbbbbaalllaaabbd',
      'lbbbbaaaaaaabbbd',
      'lbbbbbaccaaaabbd',
      'lbbbbbbaaaabbbdd',
      'lbbbbbbbbbbbbbdd',
      'lbbbbbbbbbbbbbbd',
      'lbbbbbbbbbbbbbbd',
      'lbbbbbbbbbbbbbbd',
      'dddddddddddddddd'
    ];
    return pixelTexture(rows, { l: light, b: base, d: dark, a: accent, c: '#ffffff' });
  }
  function demoHumanoidTexture() {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);
    // base tint regions: head, body, arms, legs in classic 64x64 layout
    function box(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
    // head (top/face area) 8x8 at (8,8), overlay (40,8)
    box(8, 8, 8, 8, '#3f8f3a');
    box(40, 8, 8, 8, '#4aa844');
    // face features
    box(10, 12, 1, 1, '#141414'); box(13, 12, 1, 1, '#141414');
    box(11, 14, 2, 1, '#7a1414');
    // ruby eyes glow
    box(10, 12, 1, 1, '#ff4a5a'); box(13, 12, 1, 1, '#ff4a5a');
    // body 8x12 at (16,16), overlay (16,32)
    box(16, 16, 8, 12, '#2f7a2c');
    box(16, 32, 8, 12, '#3f8f3a');
    box(20, 20, 4, 4, '#d02a3a');
    // arms 4x12 at (40,16) and overlay (40,32)
    box(40, 16, 4, 12, '#3f8f3a');
    box(44, 16, 4, 12, '#4aa844');
    box(40, 32, 16, 4, '#4aa844');
    // legs 4x12 at (0,16), (4,16), overlay (0,32)
    box(0, 16, 4, 12, '#27486e');
    box(4, 16, 4, 12, '#2f5a8a');
    box(0, 32, 8, 4, '#2f5a8a');
    // feet
    box(0, 26, 4, 2, '#1d2a3a'); box(4, 26, 4, 2, '#1d2a3a');
    return canvasToUpload(c, 'ruby_zombie.png');
  }
  function demoCubeTexture() {
    return pixelTexture([
      'llllllllllllllll',
      'lggggggggggggggd',
      'lggggggggggggggd',
      'lggkgggggggkgggd',
      'lggkkggggggkkggd',
      'lggkkggggggkkggd',
      'lggggggggggggggd',
      'lgggggkkkkgggggd',
      'lggggkkkkkkggggd',
      'lgggggkkkkgggggd',
      'lggggggggggggggd',
      'lggggggggggggggd',
      'lggggggggggggggd',
      'lggggggggggggggd',
      'lggggggggggggggd',
      'dddddddddddddddd'
    ], { l: '#c23a4a', g: '#e0384a', k: '#2a0c12', d: '#8a1c2a' });
  }
  function demoCropTexture(stage) {
    var c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    var ctx = c.getContext('2d');
    var heights = [3, 6, 10, 14];
    var hgt = heights[stage];
    var stem = stage < 3 ? '#3f8c27' : '#2f6b1e';
    for (var y = 15; y > 15 - hgt; y--) {
      ctx.fillStyle = stem;
      ctx.fillRect(7, y, 2, 1);
    }
    var leafCol = stage < 2 ? '#67c93f' : '#4aa844';
    for (var i = 0; i < 2 + stage; i++) {
      ctx.fillStyle = leafCol;
      var ly = 15 - Math.floor((i + 1) * hgt / (3 + stage));
      if (i % 2 === 0) ctx.fillRect(4, ly, 3, 1); else ctx.fillRect(9, ly, 3, 1);
    }
    if (stage === 3) {
      ctx.fillStyle = '#e0384a'; ctx.fillRect(5, 4, 3, 3); ctx.fillRect(9, 7, 3, 3);
      ctx.fillStyle = '#ffb3ba'; ctx.fillRect(6, 5, 1, 1); ctx.fillRect(10, 8, 1, 1);
    }
    return canvasToUpload(c, 'ruby_crop_stage' + stage + '.png');
  }
  function demoSeedsTexture() {
    return pixelTexture([
      '................',
      '................',
      '....rr..........',
      '...rlrr....rr...',
      '...rrrd...rlrr..',
      '....dd....rrrd..',
      '...........dd...',
      '.....rr.........',
      '....rlrr...rr...',
      '....rrrd..rlrr..',
      '.....dd...rrrd..',
      '...........dd...',
      '................',
      '................',
      '................',
      '................'
    ], { r: '#c22a3a', l: '#ffb3ba', d: '#7a1420' });
  }

  function demoArmorTexture() {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 32;
    var ctx = c.getContext('2d');
    function rect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
    function face(x, y, w, h, base, hi, lo) {
      rect(x, y, w, h, base);
      rect(x, y, w, 1, hi);
      rect(x, y + h - 1, w, 1, lo);
    }
    // head (8x8 faces): top / right / front / left / back
    face(8, 0, 8, 8, '#b82536', '#e0384a', '#7a1420');
    face(0, 8, 8, 8, '#a3202e', '#c22a3a', '#5e0f18');
    face(8, 8, 8, 8, '#d93445', '#ff8a95', '#7a1420');
    face(16, 8, 8, 8, '#a3202e', '#c22a3a', '#5e0f18');
    face(24, 8, 8, 8, '#a3202e', '#c22a3a', '#5e0f18');
    rect(9, 11, 6, 1, '#2a0c12');
    rect(8, 9, 8, 1, '#f5c84b');
    rect(11, 8, 2, 4, '#ffd7db');
    // body
    face(20, 20, 8, 12, '#d93445', '#ff8a95', '#7a1420');
    face(16, 20, 4, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(28, 20, 4, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(32, 20, 8, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(20, 16, 8, 4, '#b82536', '#e0384a', '#7a1420');
    rect(20, 28, 8, 1, '#f5c84b');
    rect(23, 22, 2, 5, '#ffd7db');
    // right arm
    face(44, 20, 4, 12, '#b82536', '#ff8a95', '#7a1420');
    face(40, 20, 4, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(48, 20, 4, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(52, 20, 4, 12, '#a3202e', '#c22a3a', '#5e0f18');
    face(44, 16, 4, 4, '#b82536', '#e0384a', '#7a1420');
    rect(44, 29, 4, 2, '#f5c84b');
    // right leg
    face(4, 20, 4, 12, '#b82536', '#ff8a95', '#7a1420');
    face(0, 20, 4, 12, '#8a1c2a', '#a3202e', '#5e0f18');
    face(8, 20, 4, 12, '#8a1c2a', '#a3202e', '#5e0f18');
    face(12, 20, 4, 12, '#8a1c2a', '#a3202e', '#5e0f18');
    face(4, 16, 4, 4, '#b82536', '#e0384a', '#7a1420');
    rect(4, 28, 4, 1, '#f5c84b');
    rect(4, 29, 4, 3, '#5e0f18');
    return canvasToUpload(c, 'ruby_helmet_worn.png');
  }

  function loadDemo() {
    try {
      if (editorStarted && currentUid) {
        flushStateToPending();
        saveCurrentProject({ silent: true });
      }
      loadingProject = true;
      resetState();
      var tIcon = demoBlockTexture('#c22a3a', '#e84a5a', '#7a1420', '#ffd7db');
      var tRuby = demoRubyTexture();
      var tSword = pixelTexture([
        '............llll',
        '...........lhhld',
        '..........lhhld.',
        '.........lhhld..',
        '........lhhld...',
        '.......lhhld....',
        '......lhhld.....',
        '..gg.lhhld......',
        '..ggghhld.......',
        '...gggl.........',
        '..dgggggg.......',
        '.dg.dgggg.......',
        'dg...dgg........',
        'd...............',
        '................',
        '................'
      ], { l: '#e0384a', h: '#ffb3ba', d: '#7a1420', g: '#f5c84b' });
      var tApple = pixelTexture([
        '................',
        '.......gg.......',
        '......gg........',
        '.....rrrrrr.....',
        '...rrrrrrrrrr...',
        '..rrrrrrrrrrrr..',
        '..rrrllrrrrrrr..',
        '..rrlllrrrrrrr..',
        '..rrllrrrrrrrr..',
        '..rrrrrrrrrrrr..',
        '..rrrrrrrrrrrr..',
        '...rrrrrrrrrr...',
        '....rrrrrrrr....',
        '.....rrddrr.....',
        '......rrrd......',
        '................'
      ], { r: '#e0384a', l: '#ffd7db', d: '#7a1420', g: '#4aa844' });
      var tHelmet = pixelTexture([
        '................',
        '................',
        '....dddddddd....',
        '...dlllllllld...',
        '..dlhhllllllld..',
        '..dlllllllllld..',
        '..dlllllllllld..',
        '..dlllggggllld..',
        '..dllgggggglld..',
        '..dggggggggggd..',
        '..dggggggggggd..',
        '..dggggggggggd..',
        '..dggggggggggd..',
        '..ddggggggggdd..',
        '...dddddddddd...',
        '................'
      ], { l: '#ff8a95', h: '#ffd7db', d: '#7a1420', g: '#c22a3a' });
      var tHelmetWorn = demoArmorTexture();
      var tBlock = demoBlockTexture('#b8202f', '#e84a5a', '#6e1018', '#ffd7db');
      var tOre = demoBlockTexture('#5f6470', '#878d99', '#343841', '#e84a5a');
      var tFlower = pixelTexture([
        '................',
        '......rr........',
        '.....rrrr.......',
        '....rrrrrr......',
        '.....rrrr.......',
        '......rr........',
        '......gg........',
        '.....lgg........',
        '......ggl.......',
        '......gg........',
        '.....lgg........',
        '......gg........',
        '......gg........',
        '......gg........',
        '.....gggg.......',
        '................'
      ], { r: '#e0384a', g: '#4aa844', l: '#8be25d' });
      var tLampOff = demoBlockTexture('#3a3f48', '#5a626e', '#1c2026', '#2a2f36');
      var tLampOn = demoBlockTexture('#f5c84b', '#ffe89a', '#b8871a', '#fff7d6');
      var tAltar = demoBlockTexture('#6d5a2a', '#c9a84a', '#3a2f12', '#f5c84b');
      var tZombie = demoHumanoidTexture();
      var tCube = demoCubeTexture();
      var tCrop0 = demoCropTexture(0), tCrop1 = demoCropTexture(1), tCrop2 = demoCropTexture(2), tCrop3 = demoCropTexture(3);
      var tSeeds = demoSeedsTexture();
      var tChest = demoBlockTexture('#8a5a2b', '#b07a3f', '#4f3014', '#f5c84b');
      var tFurnace = demoBlockTexture('#4b4d55', '#6f727c', '#26282d', '#f08a2e');

      S.mod.id = 'rubymod'; S.mod.name = '红宝石模组'; S.mod.version = '1.0.0'; S.mod.package = 'com.example.rubymod';
      S.mod.authors = 'Mod Creator'; S.mod.description = '使用 Minecraft Mod Creator 生成的示例模组：红宝石装备、矿石、作物、容器、红石灯、祭坛与生物。'; S.mod.license = 'MIT'; S.mod.icon = tIcon;
      lastAutoPkg = 'com.example.rubymod'; lastNs = 'rubymod';

      S.items = [
        { _key: nk(), id: 'ruby', name: '红宝石', kind: 'basic', texture: tRuby, stackSize: 64, rarity: 'rare', fireproof: false },
        { _key: nk(), id: 'ruby_sword', name: '红宝石剑', kind: 'tool', texture: tSword, durability: 1561, unbreakable: false, attackDamage: 7, attackSpeed: -2.2, properties: [{ type: 'sword', sweep: true, tridentThrow: false }], enchantments: ['unbreaking', 'mending', 'sharpness', 'fire_aspect', 'looting', 'sweeping_edge'], rarity: 'rare', fireproof: false },
        { _key: nk(), id: 'ruby_apple', name: '红宝石苹果', kind: 'food', texture: tApple, stackSize: 16, nutrition: 8, saturation: 12.8, eatSeconds: 1.6, alwaysEat: true, rarity: 'epic', fireproof: false, effects: [{ effect: 'regeneration', duration: 5, amplifier: 1, probability: 1 }, { effect: 'absorption', duration: 60, amplifier: 0, probability: 1 }] },
        { _key: nk(), id: 'ruby_helmet', name: '红宝石头盔', kind: 'armor', texture: tHelmet, wornTexture: tHelmetWorn, slot: 'helmet', armorMaterial: 'diamond', rarity: 'uncommon', fireproof: false, durability: 363, unbreakable: false, enchantments: Gen.defaultArmorEnchantments({ slot: 'helmet' }) }
      ];
      S.blocks = [
        { _key: nk(), id: 'ruby_block', name: '红宝石块', shape: 'cube_all', texture: tBlock, hardness: 5, resistance: 6, sound: 'metal', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'iron', drops: { mode: 'self', item: '', count: 1 } },
        { _key: nk(), id: 'ruby_ore', name: '红宝石矿石', shape: 'cube_all', texture: tOre, hardness: 3, resistance: 3, sound: 'stone', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'stone', drops: { mode: 'item', item: 'rubymod:ruby', count: 2 }, naturalGeneration: { enabled: true, dimension: 'overworld', veinSize: 6, veinsPerChunk: 4, minY: -64, maxY: 64, discardChance: 0.25 } },
        { _key: nk(), id: 'ruby_flower', name: '红宝石花', shape: 'cross', texture: tFlower, hardness: 0, resistance: 0, sound: 'grass', light: 0, requiresTool: false, toolType: 'pickaxe', tier: 'none', drops: { mode: 'self', item: '', count: 1 } },
        { _key: nk(), id: 'ruby_slab', name: '红宝石台阶', shape: 'slab', texture: tBlock, hardness: 5, resistance: 6, sound: 'metal', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'iron', drops: { mode: 'self', item: '', count: 1 } }
      ];
      S.recipes = [
        { _key: nk(), id: 'ruby_block_recipe', type: 'crafting_shaped', cells: ['rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby', 'rubymod:ruby'], ingredients: [''], ingredient: '', result: { id: 'rubymod:ruby_block', count: 1 }, cookingtime: '', experience: '', group: '' },
        { _key: nk(), id: 'ruby_from_block', type: 'crafting_shapeless', cells: ['', '', '', '', '', '', '', '', ''], ingredients: ['rubymod:ruby_block'], ingredient: '', result: { id: 'rubymod:ruby', count: 9 }, cookingtime: '', experience: '', group: '' },
        { _key: nk(), id: 'ruby_slab_recipe', type: 'crafting_shaped', cells: ['', '', '', 'rubymod:ruby_block', 'rubymod:ruby_block', 'rubymod:ruby_block', '', '', ''], ingredients: [''], ingredient: '', result: { id: 'rubymod:ruby_slab', count: 6 }, cookingtime: '', experience: '', group: '' },
        { _key: nk(), id: 'ruby_sword_recipe', type: 'crafting_shaped', cells: ['', 'rubymod:ruby', '', '', 'rubymod:ruby', '', '', 'minecraft:stick', ''], ingredients: [''], ingredient: '', result: { id: 'rubymod:ruby_sword', count: 1 }, cookingtime: '', experience: '', group: '' },
        { _key: nk(), id: 'ruby_smelting', type: 'smelting', cells: ['', '', '', '', '', '', '', '', ''], ingredients: [''], ingredient: 'rubymod:ruby_ore', result: { id: 'rubymod:ruby', count: 1 }, cookingtime: 200, experience: 0.7, group: '' },
        { _key: nk(), id: 'ruby_table_block', type: 'station', station: 'ruby_table', cells: ['rubymod:ruby', 'rubymod:ruby', '', 'rubymod:ruby', 'rubymod:ruby', '', '', '', ''], ingredients: [''], ingredient: '', result: { id: 'rubymod:ruby_block', count: 1 }, cookingtime: '', experience: '', group: '' },
        { _key: nk(), id: 'ruby_furnace_smelt', type: 'station', station: 'ruby_furnace', cells: ['rubymod:ruby_ore', '', '', '', '', '', '', '', ''], ingredients: [''], ingredient: '', result: { id: 'rubymod:ruby', count: 2 }, cookingtime: '', experience: '', group: '' }
      ];
      S.mobs = [
        { _key: nk(), id: 'ruby_zombie', name: '红宝石僵尸', model: 'humanoid', behavior: 'hostile', texture: tZombie, health: 24, damage: 4, speed: 0.25, followRange: 24, burnsInSunlight: true, size: 2, drops: [{ item: 'rubymod:ruby', min: 1, max: 2, probability: 0.5 }, { item: 'minecraft:rotten_flesh', min: 1, max: 1 }], xp: 7, spawnEgg: true, naturalSpawn: { enabled: true, weight: 20, minGroup: 1, maxGroup: 3 } },
        { _key: nk(), id: 'ruby_slime', name: '红宝石史莱姆', model: 'cube', behavior: 'hostile', texture: tCube, health: 16, damage: 3, speed: 0.3, followRange: 16, burnsInSunlight: false, size: 2, drops: [{ item: 'rubymod:ruby', min: 1, max: 1, probability: 1 }], xp: 5, spawnEgg: true, naturalSpawn: { enabled: true, weight: 10, minGroup: 1, maxGroup: 2 } },
        { _key: nk(), id: 'ruby_guard', name: '红宝石守卫', model: 'humanoid', behavior: 'neutral', texture: tZombie, health: 30, damage: 5, speed: 0.26, followRange: 24, burnsInSunlight: false, size: 2, drops: [{ item: 'rubymod:ruby', min: 1, max: 2, probability: 0.75 }], xp: 6, spawnEgg: true, naturalSpawn: { enabled: true, weight: 8, minGroup: 1, maxGroup: 2 }, aggro: { onHurt: true, onNearbyHurt: true, nearbyRadius: 8, equipmentTrigger: true, equipmentSlot: 'head', equipmentItem: 'minecraft:iron_helmet' } }
      ];
      S.container = { id: 'ruby_chest', name: '红宝石储物箱', texture: tChest, hardness: 2.5, resistance: 2.5, sound: 'wood', rows: 8 };
      S.redstone = { id: 'ruby_lamp', name: '红宝石灯', texture: tLampOff, texturePowered: tLampOn, hardness: 3, resistance: 3, sound: 'metal' };
      S.crop = { id: 'ruby_crop', name: '红宝石作物', seedsId: 'ruby_seeds', seedsName: '红宝石种子', seedsTexture: tSeeds, textures: [tCrop0, tCrop1, tCrop2, tCrop3], product: 'rubymod:ruby', hardness: 0, sound: 'crop' };
      S.altar = { id: 'ruby_altar', name: '红宝石祭坛', texture: tAltar, requiredBlock: 'minecraft:gold_block', effect: 'regeneration', duration: 10, amplifier: 0, particle: 'happy_villager', activationSound: 'amethyst_chime', hardness: 3.5, resistance: 3.5, sound: 'stone' };
      S.crafters = [
        { _key: nk(), kind: 'crafting', id: 'ruby_table', name: '红宝石合成台', texture: tChest, cols: 3, rows: 3, gridX: 30, gridY: 17, resultX: 124, resultY: 35, burnSpeed: 1, inheritRecipes: true, hardness: 2.5, resistance: 2.5, sound: 'wood' },
        { _key: nk(), kind: 'furnace', id: 'ruby_furnace', name: '红宝石熔炉', texture: tFurnace, cols: 3, rows: 3, gridX: 30, gridY: 17, resultX: 124, resultY: 35, burnSpeed: 2, inheritRecipes: true, hardness: 3.5, resistance: 3.5, sound: 'stone' }
      ];
      S.rituals = [
        { _key: nk(), id: 'ruby_ritual', name: '红宝石召唤仪式', texture: tAltar, summon: 'minecraft:iron_golem', triggerItem: 'rubymod:ruby', consumeTrigger: true, consumeBlocks: false, layers: [{ dy: -2, rows: ['III'] }, { dy: -1, rows: [' I '] }], keys: [{ symbol: 'I', block: 'minecraft:iron_block' }], particle: 'happy_villager', activationSound: 'beacon_activate', hardness: 3.5, resistance: 3.5, sound: 'stone' }
      ];
      S.mixins = {
        blockBreakSpeed: { enabled: true, multiplier: 1.5, blocks: ['minecraft:stone', 'minecraft:deepslate'] },
        itemMaxStack: { enabled: true, items: [{ item: 'minecraft:ender_pearl', max: 64 }] },
        mobMaxHealth: { enabled: true, multiplier: 1.5, mobs: ['minecraft:zombie'] }
      };
      S.customModels = [];
      S.vanillaMobs = [
        { _key: nk(), id: 'minecraft:zombie', health: 30, behavior: 'keep', variant: '', dropsMode: 'keep', removeItems: [], drops: [] },
        { _key: nk(), id: 'minecraft:cow', health: '', behavior: 'keep', variant: 'warm', dropsMode: 'edit', removeItems: ['minecraft:beef'], drops: [{ item: 'rubymod:ruby', min: 1, max: 1, probability: 0.5 }] },
        { _key: nk(), id: 'minecraft:creeper', health: '', behavior: 'passive', variant: '', dropsMode: 'keep', removeItems: [], drops: [] },
        { _key: nk(), id: 'minecraft:sheep', health: '', behavior: 'keep', variant: 'red', dropsMode: 'edit', removeItems: ['minecraft:red_wool'], drops: [] }
      ];
      S.vanillaRecipes = [
        { _key: nk(), recipeId: 'minecraft:bread', action: 'disable', setResult: false, resultId: '', resultCount: '', replacements: [] },
        { _key: nk(), recipeId: 'minecraft:torch', action: 'modify', setResult: true, resultId: 'minecraft:redstone_torch', resultCount: 2, replacements: [{ from: 'minecraft:coal', to: 'minecraft:charcoal' }] },
        { _key: nk(), recipeId: 'minecraft:crafting_table', action: 'modify', setResult: false, resultId: '', resultCount: '', replacements: [{ from: '#minecraft:planks', to: 'rubymod:ruby_block' }] }
      ];
      S.chestLoot = [
        { _key: nk(), table: 'simple_dungeon', mode: 'edit', removeItems: ['minecraft:diamond'], drops: [{ item: 'rubymod:ruby', min: 1, max: 3, probability: 0.5 }] },
        { _key: nk(), table: 'end_city_treasure', mode: 'replace', removeItems: [], drops: [{ item: 'rubymod:ruby', min: 2, max: 5, probability: 1 }] }
      ];

      currentUid = newUid();
      currentCreatedAt = Date.now();
      lastSavedAt = 0;
      saveState = 'saved';
      editorStarted = true;
      openCards = {};
      S.items.forEach(function (it) { openCards[it._key] = true; });
      S.blocks.forEach(function (b) { openCards[b._key] = true; });
      S.recipes.forEach(function (r) { openCards[r._key] = true; });
      S.mobs.forEach(function (m) { openCards[m._key] = true; });
      S.vanillaMobs.forEach(function (vm) { openCards[vm._key] = true; });
      S.vanillaRecipes.forEach(function (vr) { openCards[vr._key] = true; });
      S.chestLoot.forEach(function (cl) { openCards[cl._key] = true; });
      previewPath = null;
      fileSearch = '';
      var searchEl = document.querySelector('.file-search');
      if (searchEl) searchEl.value = '';

      loadingProject = false;
      renderInfo();
      renderItems();
      renderBlocks();
      renderRecipes();
      renderMobs();
      renderSpecial();
      renderMixins();
      renderVanilla();
      renderModels();
      updateCounts();
      updateSidebarProject();
      runPreview();
      showView('items');
      saveCurrentProject({ silent: true });
      toast('已创建示例模组「红宝石模组」并保存到本浏览器', 'gold');
    } catch (e) {
      loadingProject = false;
      toast('载入示例失败：' + (e && e.message ? e.message : e), 'error');
    }
  }

  // ---------------------------------------------------------------- init
  var mixinRootEl = null;

  function init() {
    var app = document.getElementById('app');
    if (!app) return;
    app.replaceChildren();

    var backdrop = h('div', { class: 'backdrop', id: 'backdrop', onclick: closePreviewDrawer });
    document.body.appendChild(backdrop);

    var datalists = h('div', { style: 'display:none' },
      h('datalist', { id: 'dl-items' }), h('datalist', { id: 'dl-blocks' }), h('datalist', { id: 'dl-mobs' }), h('datalist', { id: 'dl-models' }),
      h('datalist', { id: 'dl-vanilla-recipes' }),
      h('datalist', { id: 'dl-license' }, ['MIT', 'Apache-2.0', 'GPL-3.0', 'LGPL-3.0', 'MPL-2.0', 'CC0-1.0', 'All-Rights-Reserved'].map(function (l) { return h('option', { value: l }); })));
    document.body.appendChild(datalists);

    app.appendChild(buildTopbar());
    hubScreenEl = buildHubScreen();
    app.appendChild(hubScreenEl);
    homeScreenEl = buildHomeScreen();
    app.appendChild(homeScreenEl);

    var shell = h('div', { class: 'shell', id: 'editorShell' });
    shellEl = shell;
    shell.appendChild(buildSidebar());

    var content = h('main', { class: 'content' });
    var errorBar = h('div', { class: 'error-bar', id: 'errorBar' });
    content.appendChild(errorBar);

    // 01 info（含游戏版本与加载器）
    var infoSec = sectionShell('info', '01', '自定义模组信息', '模组 ID、名称、版本、作者、简介、协议与图标都会写入 fabric.mod.json 与工程资源，是生成模组的第一步；下方同时列出锁定的游戏版本与加载器工具链。');
    infoBodyEl = h('div');
    infoSec.appendChild(infoBodyEl);
    infoSec.appendChild(buildVersionInfoBlock());
    renderInfo();
    content.appendChild(infoSec);

    content.appendChild(buildItemsSection());
    content.appendChild(buildBlocksSection());
    content.appendChild(buildSpecialSection());
    content.appendChild(buildRecipesSection());
    content.appendChild(buildMobsSection());
    content.appendChild(buildVanillaSection());
    content.appendChild(buildModelsSection());
    content.appendChild(buildExportSection());

    shell.appendChild(content);
    shell.appendChild(buildPreviewPanel());
    app.appendChild(shell);

    app.appendChild(h('div', { class: 'toasts', id: 'toasts' }));

    var footer = h('footer', { class: 'footer' },
      h('span', { html: '<b>Minecraft Mod Creator</b> · 纯前端 Fabric 26.4 模组工程生成器 · 所有生成代码均通过 Loom 1.20.2 编译验证' }),
      h('span', { html: '工具链：<code>MC 26.4</code> · <code>Fabric Loader 0.20.1</code> · <code>Fabric API 0.169.4+26.4</code> · <code>Loom 1.20.2</code> · <code>Gradle 9.9.4</code> · <code>Java 25</code>' }));
    app.appendChild(footer);

    updateCounts();
    renderHomeForm();
    updateSidebarProject();
    restoreLastView();

    // initial preview (minimal valid project)
    updateDatalists();
    setDatalist('dl-vanilla-recipes', VEXTRA_RECIPE_IDS.map(function (rid) { return { value: 'minecraft:' + rid, label: vanillaRecipeOptionLabel(rid) }; }));
    runPreview();
    scheduleVanillaAtlasLoad();

    function flushOnLeave() {
      if (!editorStarted || !currentUid || saveState === 'saved') return;
      flushStateToPending();
      saveCurrentProject({ silent: true });
    }
    window.addEventListener('pagehide', flushOnLeave);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushOnLeave();
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 's' || e.key === 'S')) {
        if (currentView === 'hub' || currentView === 'new') return;
        e.preventDefault();
        manualSave();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

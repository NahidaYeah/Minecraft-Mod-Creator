/* Minecraft Mod Creator - Fabric 26.4 project generator (pure JS, browser + Node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ModGen = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MC_VERSION = '26.4';
  var LOADER_VERSION = '0.20.1';
  var FABRIC_API_VERSION = '0.169.4+26.4';
  var LOOM_VERSION = '1.20.2';
  var GRADLE_VERSION = '9.9.4';

  var RARITIES = { common: null, uncommon: 'UNCOMMON', rare: 'RARE', epic: 'EPIC' };
  var ARMOR_MATERIALS = { leather: 'LEATHER', copper: 'COPPER', chainmail: 'CHAINMAIL', iron: 'IRON', gold: 'GOLD', diamond: 'DIAMOND', turtle_scute: 'TURTLE_SCUTE', netherite: 'NETHERITE', armadillo_scute: 'ARMADILLO_SCUTE' };
  var ARMOR_SLOTS = { helmet: 'HELMET', chestplate: 'CHESTPLATE', leggings: 'LEGGINGS', boots: 'BOOTS' };
  var HARVEST_TIERS = {
    wood: { tag: 'INCORRECT_FOR_WOODEN_TOOL', speed: 2.0, label: '木 wood' },
    stone: { tag: 'INCORRECT_FOR_STONE_TOOL', speed: 4.0, label: '石 stone' },
    iron: { tag: 'INCORRECT_FOR_IRON_TOOL', speed: 6.0, label: '铁 iron' },
    diamond: { tag: 'INCORRECT_FOR_DIAMOND_TOOL', speed: 8.0, label: '钻石 diamond' },
    netherite: { tag: 'INCORRECT_FOR_NETHERITE_TOOL', speed: 9.0, label: '下界合金 netherite' }
  };
  var TOOL_TYPE_DEFS = [
    { id: 'sword', label: '剑 sword', short: '剑', exclusive: false },
    { id: 'pickaxe', label: '镐 pickaxe', short: '镐', exclusive: false },
    { id: 'axe', label: '斧 axe', short: '斧', exclusive: false },
    { id: 'shovel', label: '锹 shovel', short: '锹', exclusive: false },
    { id: 'hoe', label: '锄 hoe', short: '锄', exclusive: false },
    { id: 'spear', label: '矛 spear', short: '矛', exclusive: true },
    { id: 'shield', label: '盾牌 shield', short: '盾牌', exclusive: true },
    { id: 'shears', label: '剪刀 shears', short: '剪刀', exclusive: true }
  ];
  var TOOL_TYPE_MAP = {};
  TOOL_TYPE_DEFS.forEach(function (t) { TOOL_TYPE_MAP[t.id] = t; });
  var TOOL_ENCH_GROUPS = [
    { id: 'general', title: '通用', items: [
      { id: 'unbreaking', label: '耐久', tag: 'enchantable/durability' },
      { id: 'mending', label: '经验修补', tag: 'enchantable/durability' }
    ] },
    { id: 'melee', title: '近战', items: [
      { id: 'sharpness', label: '锋利', tag: 'enchantable/sharp_weapon' },
      { id: 'smite', label: '亡灵杀手', tag: 'enchantable/weapon' },
      { id: 'bane_of_arthropods', label: '节肢杀手', tag: 'enchantable/weapon' },
      { id: 'knockback', label: '击退', tag: 'enchantable/melee_weapon' },
      { id: 'fire_aspect', label: '火焰附加', tag: 'enchantable/fire_aspect' },
      { id: 'looting', label: '抢夺', tag: 'enchantable/melee_weapon' },
      { id: 'sweeping_edge', label: '横扫之刃', tag: 'enchantable/sweeping' }
    ] },
    { id: 'mining', title: '挖掘', items: [
      { id: 'efficiency', label: '效率', tag: 'enchantable/mining' },
      { id: 'silk_touch', label: '精准采集', tag: 'enchantable/mining_loot' },
      { id: 'fortune', label: '时运', tag: 'enchantable/mining_loot' }
    ] },
    { id: 'trident', title: '三叉戟投掷', items: [
      { id: 'loyalty', label: '忠诚', tag: 'enchantable/trident' },
      { id: 'impaling', label: '穿刺', tag: 'enchantable/trident' },
      { id: 'riptide', label: '激流', tag: 'enchantable/trident' },
      { id: 'channeling', label: '引雷', tag: 'enchantable/trident' }
    ] },
    { id: 'spear', title: '矛', items: [
      { id: 'lunge', label: '突刺 lunge', tag: 'enchantable/lunge' }
    ] }
  ];
  var TOOL_ENCH_MAP = {};
  var TOOL_ENCH_IDS = [];
  TOOL_ENCH_GROUPS.forEach(function (g) { g.items.forEach(function (e) { e.group = g.id; TOOL_ENCH_MAP[e.id] = e; TOOL_ENCH_IDS.push(e.id); }); });
  var ARMOR_ENCH_GROUPS = [
    { id: 'general', title: '通用', items: [
      { id: 'unbreaking', label: '耐久', tag: 'enchantable/durability' },
      { id: 'mending', label: '经验修补', tag: 'enchantable/durability' }
    ] },
    { id: 'protection', title: '保护', items: [
      { id: 'protection', label: '保护', tag: 'enchantable/armor' },
      { id: 'fire_protection', label: '火焰保护', tag: 'enchantable/armor' },
      { id: 'blast_protection', label: '爆炸保护', tag: 'enchantable/armor' },
      { id: 'projectile_protection', label: '弹射物保护', tag: 'enchantable/armor' },
      { id: 'thorns', label: '荆棘', tag: 'enchantable/armor' }
    ] },
    { id: 'helmet', title: '头盔', items: [
      { id: 'respiration', label: '水下呼吸', tag: 'enchantable/head_armor' },
      { id: 'aqua_affinity', label: '水下速掘', tag: 'enchantable/head_armor' }
    ] },
    { id: 'leggings', title: '护腿', items: [
      { id: 'swift_sneak', label: '迅捷潜行', tag: 'enchantable/leg_armor' }
    ] },
    { id: 'boots', title: '靴子', items: [
      { id: 'feather_falling', label: '摔落缓冲', tag: 'enchantable/foot_armor' },
      { id: 'depth_strider', label: '深海探索者', tag: 'enchantable/foot_armor' },
      { id: 'frost_walker', label: '冰霜行者', tag: 'enchantable/foot_armor' },
      { id: 'soul_speed', label: '灵魂疾行', tag: 'enchantable/foot_armor' }
    ] }
  ];
  var ARMOR_ENCH_MAP = {};
  var ARMOR_ENCH_IDS = [];
  ARMOR_ENCH_GROUPS.forEach(function (g) { g.items.forEach(function (e) { e.group = g.id; ARMOR_ENCH_MAP[e.id] = e; ARMOR_ENCH_IDS.push(e.id); }); });
  var ARMOR_SLOT_LABELS = { helmet: '头盔', chestplate: '胸甲', leggings: '护腿', boots: '靴子' };
  // 消失诅咒与绑定诅咒不出现在可选项中，而是默认对所有工具 / 武器与盔甲可用。
  var DEFAULT_CURSE_TAGS = ['enchantable/vanishing', 'enchantable/equippable'];
  var LEGACY_TOOL_DEFAULTS = { sword: [3.0, -2.4], pickaxe: [1.0, -2.8], axe: [5.0, -3.0], shovel: [1.5, -3.0], hoe: [-2.0, -3.0] };
  var LEGACY_TOOL_MATERIALS = {
    wood: { durability: 59, damage: 0.0 }, stone: { durability: 131, damage: 1.0 }, copper: { durability: 190, damage: 1.0 },
    iron: { durability: 250, damage: 2.0 }, diamond: { durability: 1561, damage: 3.0 }, gold: { durability: 32, damage: 0.0 }, netherite: { durability: 2031, damage: 4.0 }
  };
  var SPEAR_PRESET = [1.05, 1.075, 0.5, 3.0, 10.0, 6.5, 5.1, 10.0, 4.6];
  var EXTRA_TOOL_SPEED = 8.0;
  var MOB_EFFECTS = {
    speed: 'SPEED', strength: 'STRENGTH', regeneration: 'REGENERATION', resistance: 'RESISTANCE', fire_resistance: 'FIRE_RESISTANCE',
    night_vision: 'NIGHT_VISION', absorption: 'ABSORPTION', jump_boost: 'JUMP_BOOST', glowing: 'GLOWING', health_boost: 'HEALTH_BOOST',
    slowness: 'SLOWNESS', weakness: 'WEAKNESS', poison: 'POISON', wither: 'WITHER', hunger: 'HUNGER', saturation: 'SATURATION',
    blindness: 'BLINDNESS', darkness: 'DARKNESS', levitation: 'LEVITATION', mining_fatigue: 'MINING_FATIGUE'
  };
  var SOUND_SETS = { wood: 'WOOD', stone: 'STONE', gravel: 'GRAVEL', grass: 'GRASS', metal: 'METAL', glass: 'GLASS', wool: 'WOOL', sand: 'SAND', snow: 'SNOW', crop: 'CROP', hard_crop: 'HARD_CROP', fire: 'FIRE', lily_pad: 'LILY_PAD', wet_grass: 'WET_GRASS' };
  var ALTAR_SOUNDS = { beacon_activate: 'BEACON_ACTIVATE', beacon_deactivate: 'BEACON_DEACTIVATE', enchantment_table_use: 'ENCHANTMENT_TABLE_USE', amethyst_chime: 'AMETHYST_BLOCK_CHIME', player_levelup: 'PLAYER_LEVELUP', experience_pickup: 'EXPERIENCE_ORB_PICKUP' };
  var ALTAR_PARTICLES = { happy_villager: 'HAPPY_VILLAGER', end_rod: 'END_ROD', totem: 'TOTEM_OF_UNDYING', totem_of_undying: 'TOTEM_OF_UNDYING', enchant: 'ENCHANT', crit: 'CRIT', witch: 'WITCH', item_slime: 'ITEM_SLIME' };
  var SPAWN_CATEGORIES = { hostile: 'MONSTER', passive: 'CREATURE', neutral: 'CREATURE' };
  var EQUIP_SLOTS = { head: 'HEAD', chest: 'CHEST', legs: 'LEGS', feet: 'FEET', mainhand: 'MAINHAND' };
  var BLOCK_FACE_KEYS = ['front', 'back', 'top', 'bottom'];
  var BLOCK_FACE_LABELS = { front: '正面', back: '背面', top: '顶面', bottom: '底面' };
  var BLOCK_FACINGS = ['north', 'east', 'south', 'west'];
  var BLOCK_FACING_Y = { north: 0, east: 90, south: 180, west: 270 };

  // ---- vanilla tweaks data (shared by generator + UI through exports)
  var VANILLA_DIMENSIONS = {
    overworld: { label: '主世界', selector: 'foundInOverworld', minY: -64, maxY: 320 },
    nether: { label: '下界', selector: 'foundInTheNether', minY: 0, maxY: 256 },
    end: { label: '末地', selector: 'foundInTheEnd', minY: 0, maxY: 256 }
  };
  var VANILLA_BEHAVIORS = ['keep', 'passive', 'neutral', 'hostile'];
  var DYE_VALUES = [
    ['white', '白色'], ['orange', '橙色'], ['magenta', '品红色'], ['light_blue', '淡蓝色'], ['yellow', '黄色'], ['lime', '黄绿色'], ['pink', '粉红色'], ['gray', '灰色'],
    ['light_gray', '淡灰色'], ['cyan', '青色'], ['purple', '紫色'], ['blue', '蓝色'], ['brown', '棕色'], ['green', '绿色'], ['red', '红色'], ['black', '黑色']
  ];
  var VANILLA_MOB_VARIANTS = {
    cow: {
      kind: 'registry', registry: 'COW_VARIANT', entityClass: 'net.minecraft.world.entity.animal.cow.Cow', invoker: null,
      values: [['temperate', '温带'], ['cold', '寒带'], ['warm', '热带']]
    },
    pig: {
      kind: 'registry', registry: 'PIG_VARIANT', entityClass: 'net.minecraft.world.entity.animal.pig.Pig', invoker: 'PigVariantInvoker',
      values: [['temperate', '温带'], ['cold', '寒带'], ['warm', '热带']]
    },
    chicken: {
      kind: 'registry', registry: 'CHICKEN_VARIANT', entityClass: 'net.minecraft.world.entity.animal.chicken.Chicken', invoker: null,
      values: [['temperate', '温带'], ['cold', '寒带'], ['warm', '热带']]
    },
    cat: {
      kind: 'registry', registry: 'CAT_VARIANT', entityClass: 'net.minecraft.world.entity.animal.feline.Cat', invoker: 'CatVariantInvoker',
      values: [['tabby', '虎斑猫'], ['black', '黑猫'], ['red', '红猫'], ['siamese', '暹罗猫'], ['british_shorthair', '英国短毛猫'], ['calico', '三花猫'], ['persian', '波斯猫'], ['ragdoll', '布偶猫'], ['white', '白猫'], ['jellie', 'Jellie'], ['all_black', '全黑猫']]
    },
    wolf: {
      kind: 'registry', registry: 'WOLF_VARIANT', entityClass: 'net.minecraft.world.entity.animal.wolf.Wolf', invoker: 'WolfVariantInvoker',
      values: [['pale', '苍白狼'], ['spotted', '斑点狼'], ['snowy', '雪狼'], ['black', '黑狼'], ['ashen', '灰烬狼'], ['rusty', '锈色狼'], ['woods', '森林狼'], ['chestnut', '栗色狼'], ['striped', '条纹狼']]
    },
    frog: {
      kind: 'registry', registry: 'FROG_VARIANT', entityClass: 'net.minecraft.world.entity.animal.frog.Frog', invoker: 'FrogVariantInvoker',
      values: [['temperate', '温带'], ['warm', '热带'], ['cold', '寒带']]
    },
    sheep: {
      kind: 'dye', entityClass: 'net.minecraft.world.entity.animal.sheep.Sheep', invoker: null,
      values: DYE_VALUES.slice()
    },
    axolotl: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.axolotl.Axolotl', invoker: 'AxolotlVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.axolotl.Axolotl.Variant',
      values: [['lucy', '露西'], ['wild', '野生'], ['gold', '金色'], ['cyan', '青色'], ['blue', '蓝色']]
    },
    horse: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.equine.Horse', invoker: 'HorseVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.equine.Variant',
      values: [['white', '白色'], ['creamy', '奶油色'], ['chestnut', '栗色'], ['brown', '棕色'], ['black', '黑色'], ['gray', '灰色'], ['dark_brown', '深棕色']]
    },
    rabbit: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.rabbit.Rabbit', invoker: 'RabbitVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.rabbit.Rabbit.Variant',
      values: [['brown', '棕色'], ['white', '白色'], ['black', '黑色'], ['white_splotched', '白斑'], ['gold', '金色'], ['salt', '盐和胡椒'], ['evil', '杀手兔']]
    },
    fox: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.fox.Fox', invoker: 'FoxVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.fox.Fox.Variant',
      values: [['red', '红狐'], ['snow', '雪狐']]
    },
    parrot: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.parrot.Parrot', invoker: 'ParrotVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.parrot.Parrot.Variant',
      values: [['red_blue', '红蓝'], ['blue', '蓝色'], ['green', '绿色'], ['yellow_blue', '黄蓝'], ['gray', '灰色']]
    },
    mooshroom: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.cow.MushroomCow', invoker: 'MushroomCowVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.cow.MushroomCow.Variant',
      values: [['red', '红色'], ['brown', '棕色']]
    },
    llama: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.equine.Llama', invoker: 'LlamaVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.equine.Llama.Variant',
      values: [['creamy', '奶油色'], ['white', '白色'], ['brown', '棕色'], ['gray', '灰色']]
    },
    trader_llama: {
      kind: 'enum', entityClass: 'net.minecraft.world.entity.animal.equine.Llama', invoker: 'LlamaVariantInvoker', enumFqcn: 'net.minecraft.world.entity.animal.equine.Llama.Variant',
      values: [['creamy', '奶油色'], ['white', '白色'], ['brown', '棕色'], ['gray', '灰色']]
    },
    shulker: {
      kind: 'optional_dye', entityClass: 'net.minecraft.world.entity.monster.Shulker', invoker: 'ShulkerVariantInvoker',
      values: [['none', '默认（无染色）']].concat(DYE_VALUES)
    }
  };
  var VANILLA_VARIANT_INVOKERS = {
    PigVariantInvoker: { target: 'net.minecraft.world.entity.animal.pig.Pig', param: 'net.minecraft.core.Holder<net.minecraft.world.entity.animal.pig.PigVariant>' },
    CatVariantInvoker: { target: 'net.minecraft.world.entity.animal.feline.Cat', param: 'net.minecraft.core.Holder<net.minecraft.world.entity.animal.feline.CatVariant>' },
    WolfVariantInvoker: { target: 'net.minecraft.world.entity.animal.wolf.Wolf', param: 'net.minecraft.core.Holder<net.minecraft.world.entity.animal.wolf.WolfVariant>' },
    FrogVariantInvoker: { target: 'net.minecraft.world.entity.animal.frog.Frog', param: 'net.minecraft.core.Holder<net.minecraft.world.entity.animal.frog.FrogVariant>' },
    AxolotlVariantInvoker: { target: 'net.minecraft.world.entity.animal.axolotl.Axolotl', param: 'net.minecraft.world.entity.animal.axolotl.Axolotl.Variant' },
    HorseVariantInvoker: { target: 'net.minecraft.world.entity.animal.equine.Horse', param: 'net.minecraft.world.entity.animal.equine.Variant' },
    RabbitVariantInvoker: { target: 'net.minecraft.world.entity.animal.rabbit.Rabbit', param: 'net.minecraft.world.entity.animal.rabbit.Rabbit.Variant' },
    FoxVariantInvoker: { target: 'net.minecraft.world.entity.animal.fox.Fox', param: 'net.minecraft.world.entity.animal.fox.Fox.Variant' },
    ParrotVariantInvoker: { target: 'net.minecraft.world.entity.animal.parrot.Parrot', param: 'net.minecraft.world.entity.animal.parrot.Parrot.Variant' },
    MushroomCowVariantInvoker: { target: 'net.minecraft.world.entity.animal.cow.MushroomCow', param: 'net.minecraft.world.entity.animal.cow.MushroomCow.Variant' },
    LlamaVariantInvoker: { target: 'net.minecraft.world.entity.animal.equine.Llama', param: 'net.minecraft.world.entity.animal.equine.Llama.Variant' },
    ShulkerVariantInvoker: { target: 'net.minecraft.world.entity.monster.Shulker', param: 'java.util.Optional<net.minecraft.world.item.DyeColor>' }
  };
  function vanillaExtra() {
    if (typeof window !== 'undefined' && window.VANILLA_EXTRA) return window.VANILLA_EXTRA;
    if (typeof globalThis !== 'undefined' && globalThis.VANILLA_EXTRA) return globalThis.VANILLA_EXTRA;
    return null;
  }
  function findVanillaMob(shortId) {
    var ext = vanillaExtra();
    if (!ext || !Array.isArray(ext.mobs)) return null;
    for (var i = 0; i < ext.mobs.length; i++) { if (ext.mobs[i] && ext.mobs[i].id === shortId) return ext.mobs[i]; }
    return null;
  }
  function canonicalItemId(s) {
    var t = String(s === undefined || s === null ? '' : s).trim();
    if (t && t.indexOf(':') < 0 && /^[a-z0-9_./-]+$/.test(t)) t = 'minecraft:' + t;
    return t;
  }
  function canonicalIngredientRef(s) {
    var t = String(s === undefined || s === null ? '' : s).trim();
    if (!t) return '';
    if (t.charAt(0) === '#') return '#' + canonicalItemId(t.slice(1));
    return canonicalItemId(t);
  }
  function isIngredientRefText(s) {
    var t = canonicalIngredientRef(s);
    return /^#?([a-z0-9_.-]+:)?[a-z0-9_./-]+$/.test(t);
  }
  function vanillaMobShortId(id) {
    var s = String(id === undefined || id === null ? '' : id).trim();
    if (s.indexOf('minecraft:') === 0) s = s.slice(10);
    return s;
  }
  function vanillaRecipeKey(id) {
    var s = String(id === undefined || id === null ? '' : id).trim();
    if (s.indexOf('minecraft:') === 0) s = s.slice(10);
    return s;
  }
  function vanillaTableKey(id) {
    var s = String(id === undefined || id === null ? '' : id).trim();
    if (s.indexOf('minecraft:chests/') === 0) s = s.slice('minecraft:chests/'.length);
    else if (s.indexOf('chests/') === 0) s = s.slice('chests/'.length);
    else if (s.indexOf('minecraft:') === 0) s = s.slice(10);
    return s;
  }

  var JAVA_KEYWORDS = ('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record yield sealed permits').split(' ').reduce(function (o, k) { o[k] = true; return o; }, {});

  function jf(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    var s = String(v);
    if (!/[.eE]/.test(s)) s += '.0';
    return s + 'F';
  }
  function jd(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    var s = String(v);
    if (!/[.eE]/.test(s)) s += '.0';
    return s;
  }
  function ji(n, def) {
    var v = parseInt(n, 10);
    return isFinite(v) ? v : (def || 0);
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pascal(s) {
    return String(s || '').split(/[^a-zA-Z0-9]+/).filter(Boolean).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join('');
  }
  function field(id) { return String(id).toUpperCase(); }
  function modClassName(id) {
    var base = pascal(id) || 'My';
    return /Mod$/.test(base) ? base : base + 'Mod';
  }
  function toBytes(b) {
    if (!b) return null;
    if (b instanceof Uint8Array) return b;
    if (typeof ArrayBuffer !== 'undefined' && b instanceof ArrayBuffer) return new Uint8Array(b);
    if (typeof b === 'object' && typeof b.byteLength === 'number' && typeof b.length === 'number') return new Uint8Array(b);
    if (typeof b === 'string') {
      // base64 fallback
      if (typeof atob === 'function') { var bin = atob(b); var arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return arr; }
      if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b, 'base64'));
    }
    return null;
  }
  function hasBytes(b) { return !!b && (b instanceof Uint8Array || (typeof ArrayBuffer !== 'undefined' && b instanceof ArrayBuffer) || (typeof b === 'object' && typeof b.byteLength === 'number')); }
  function isId(s) { return typeof s === 'string' && /^[a-z][a-z0-9_]{0,48}$/.test(s) && !JAVA_KEYWORDS[s]; }
  function isMcId(s) { return typeof s === 'string' && /^([a-z0-9_.-]+:)?[a-z0-9_./-]+$/.test(s); }
  function jsonStr(o) { return JSON.stringify(o, null, 2) + '\n'; }
  function intOr(v, def) {
    if (v === undefined || v === null || v === '') return def;
    var n = Number(v);
    return Number.isInteger(n) ? n : def;
  }
  function strictInt(v, def) {
    if (v === undefined || v === null || v === '') return def;
    var n = Number(v);
    return Number.isInteger(n) ? n : NaN;
  }
  function javaStr(s) {
    return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '\\r').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"';
  }
  function crafterKindOf(c) {
    return c && c.kind === 'furnace' ? 'furnace' : 'crafting';
  }
  function crafterBurnSpeed(c) {
    var v = c && c.burnSpeed !== undefined && c.burnSpeed !== null && c.burnSpeed !== '' ? Number(c.burnSpeed) : 1;
    return isFinite(v) && v > 0 ? v : 1;
  }
  function crafterInheritsRecipes(c) {
    if (!c) return false;
    if (c.inheritRecipes !== undefined && c.inheritRecipes !== null) return !!c.inheritRecipes;
    return !!c.inheritVanilla;
  }
  function stationRecipeIngredient(r) {
    if (!r) return '';
    if (typeof r.ingredient === 'string' && r.ingredient.trim()) return r.ingredient.trim();
    var pat = Array.isArray(r.pattern) ? r.pattern : [];
    if (pat.length === 1 && typeof pat[0] === 'string' && pat[0].length === 1 && pat[0] !== ' ') {
      var v = (r.key || {})[pat[0]];
      return typeof v === 'string' ? v.trim() : '';
    }
    return '';
  }

  // ---------------------------------------------------------------- tool / weapon helpers
  function toolTypeIsExclusive(type) { return !!(TOOL_TYPE_MAP[type] && TOOL_TYPE_MAP[type].exclusive); }
  function defaultToolProperty(type) {
    switch (type) {
      case 'sword': return { type: 'sword', sweep: true, tridentThrow: false };
      case 'pickaxe': return { type: 'pickaxe', harvestTier: 'diamond' };
      case 'axe': return { type: 'axe', disableShield: true };
      case 'shovel': return { type: 'shovel', flattenGrass: true };
      case 'hoe': return { type: 'hoe', tillSoil: true };
      default: return { type: type };
    }
  }
  function normalizeToolProperty(p) {
    if (!p || typeof p !== 'object' || !TOOL_TYPE_MAP[p.type]) return null;
    switch (p.type) {
      case 'sword': return { type: 'sword', sweep: p.sweep === undefined ? true : !!p.sweep, tridentThrow: p.tridentThrow === undefined ? false : !!p.tridentThrow };
      case 'pickaxe': return { type: 'pickaxe', harvestTier: HARVEST_TIERS[p.harvestTier] ? p.harvestTier : 'diamond' };
      case 'axe': return { type: 'axe', disableShield: p.disableShield === undefined ? true : !!p.disableShield };
      case 'shovel': return { type: 'shovel', flattenGrass: p.flattenGrass === undefined ? true : !!p.flattenGrass };
      case 'hoe': return { type: 'hoe', tillSoil: p.tillSoil === undefined ? true : !!p.tillSoil };
      default: return { type: p.type };
    }
  }
  function toolPropByType(props, type) {
    if (!Array.isArray(props)) return null;
    for (var i = 0; i < props.length; i++) if (props[i] && props[i].type === type) return props[i];
    return null;
  }
  function toolEnchantApplicable(id, props) {
    var e = TOOL_ENCH_MAP[id];
    if (!e || !Array.isArray(props)) return false;
    var sword = toolPropByType(props, 'sword'), pickaxe = toolPropByType(props, 'pickaxe'), axe = toolPropByType(props, 'axe');
    var shovel = toolPropByType(props, 'shovel'), hoe = toolPropByType(props, 'hoe'), spear = toolPropByType(props, 'spear'), shears = toolPropByType(props, 'shears');
    if (e.group === 'general') return true;
    if (e.group === 'trident') return !!(sword && sword.tridentThrow);
    if (e.group === 'spear') return !!spear;
    if (e.group === 'mining') {
      if (id === 'efficiency' || id === 'silk_touch') return !!(pickaxe || axe || shovel || hoe || shears);
      return !!(pickaxe || axe || shovel || hoe);
    }
    if (e.group === 'melee') {
      if (id === 'sweeping_edge') return !!(sword && sword.sweep);
      if (id === 'knockback' || id === 'fire_aspect' || id === 'looting') return !!(sword || spear);
      return !!(sword || axe || spear);
    }
    return false;
  }
  function defaultToolEnchantments(props) {
    return TOOL_ENCH_IDS.filter(function (id) { return toolEnchantApplicable(id, props); });
  }
  function toolEnchantDependencyOk(id, props) {
    var e = TOOL_ENCH_MAP[id];
    if (!e) return false;
    if (e.group === 'trident') { var sw = toolPropByType(props, 'sword'); return !!(sw && sw.tridentThrow); }
    if (id === 'sweeping_edge') { var sw2 = toolPropByType(props, 'sword'); return !!(sw2 && sw2.sweep); }
    if (id === 'lunge') return !!toolPropByType(props, 'spear');
    return true;
  }
  function normalizeToolItem(it) {
    if (!it || it.kind !== 'tool') return it;
    if (!Array.isArray(it.properties)) {
      if (it.toolType || it.material) {
        var oldType = LEGACY_TOOL_DEFAULTS[it.toolType] ? it.toolType : 'sword';
        var mat = LEGACY_TOOL_MATERIALS[it.material] || LEGACY_TOOL_MATERIALS.iron;
        var defs = LEGACY_TOOL_DEFAULTS[oldType];
        var hasDur = it.durability !== undefined && it.durability !== null && it.durability !== '';
        var hasDmg = it.attackDamage !== undefined && it.attackDamage !== null && it.attackDamage !== '';
        var hasSpd = it.attackSpeed !== undefined && it.attackSpeed !== null && it.attackSpeed !== '';
        var rawDmg = hasDmg ? Number(it.attackDamage) : NaN;
        it.properties = [defaultToolProperty(oldType)];
        if (!hasDur) it.durability = mat.durability;
        it.attackDamage = isFinite(rawDmg) ? rawDmg + mat.damage : defs[0] + mat.damage;
        if (!hasSpd) it.attackSpeed = defs[1];
      } else {
        it.properties = [defaultToolProperty('sword')];
        if (it.durability === undefined || it.durability === null || it.durability === '') it.durability = 250;
        if (it.attackDamage === undefined || it.attackDamage === null || it.attackDamage === '') it.attackDamage = 4;
        if (it.attackSpeed === undefined || it.attackSpeed === null || it.attackSpeed === '') it.attackSpeed = -2.4;
      }
      if (it.unbreakable === undefined) it.unbreakable = false;
    } else {
      var out = [], seen = {};
      it.properties.forEach(function (p) {
        var np = normalizeToolProperty(p);
        if (!np || seen[np.type]) return;
        seen[np.type] = true;
        out.push(np);
      });
      var ex = null;
      for (var i = 0; i < out.length; i++) if (toolTypeIsExclusive(out[i].type)) { ex = out[i]; break; }
      if (ex) out = [ex];
      if (!out.length) out = [defaultToolProperty('sword')];
      it.properties = out;
      if (it.durability === undefined || it.durability === null || it.durability === '') it.durability = 250;
      if (it.unbreakable === undefined) it.unbreakable = false;
      if (it.attackDamage === undefined || it.attackDamage === null || it.attackDamage === '') it.attackDamage = 4;
      if (it.attackSpeed === undefined || it.attackSpeed === null || it.attackSpeed === '') it.attackSpeed = -2.4;
    }
    it.unbreakable = !!it.unbreakable;
    if (!Array.isArray(it.enchantments)) {
      it.enchantments = defaultToolEnchantments(it.properties);
    } else {
      var es = [], seenE = {};
      it.enchantments.forEach(function (id) {
        if (typeof id !== 'string' || !TOOL_ENCH_MAP[id] || seenE[id]) return;
        if (!toolEnchantDependencyOk(id, it.properties)) return;
        seenE[id] = true; es.push(id);
      });
      it.enchantments = es;
    }
    delete it.toolType;
    delete it.material;
    return it;
  }
  function cloneToolForCheck(it) {
    var c = {};
    Object.keys(it || {}).forEach(function (k) { c[k] = it[k]; });
    if (Array.isArray(it.properties)) c.properties = it.properties.map(function (p) { return p && typeof p === 'object' ? Object.assign({}, p) : p; });
    if (Array.isArray(it.enchantments)) c.enchantments = it.enchantments.slice();
    return c;
  }
  function toolNumber(v, def) {
    if (v === undefined || v === null || v === '') return def;
    var n = Number(v);
    return isFinite(n) ? n : def;
  }
  function toolDurability(it) {
    var n = Number(it.durability);
    return (Number.isInteger(n) && n >= 1 && n <= 1000000) ? n : 250;
  }
  function armorEnchantApplicable(id, slot) {
    var e = ARMOR_ENCH_MAP[id];
    if (!e) return false;
    var s = (slot && typeof slot === 'object') ? (slot.slot || 'helmet') : (slot || 'helmet');
    if (e.group === 'general' || e.group === 'protection') return true;
    if (e.group === 'helmet') return s === 'helmet';
    if (e.group === 'leggings') return s === 'leggings';
    if (e.group === 'boots') return s === 'boots';
    return false;
  }
  function defaultArmorEnchantments(it) {
    var slot = (it && it.slot) || 'helmet';
    return ARMOR_ENCH_IDS.filter(function (id) { return armorEnchantApplicable(id, slot); });
  }
  function normalizeArmorItem(it) {
    if (!it || it.kind !== 'armor') return it;
    var legacyNoWorn = it.wornTexture === undefined;
    if (legacyNoWorn) it.wornTexture = null;
    if (!it.slot) it.slot = 'helmet';
    if (it.durability === undefined || it.durability === null || it.durability === '') it.durability = 250;
    it.unbreakable = !!it.unbreakable;
    if (legacyNoWorn) {
      var oldArr = Array.isArray(it.enchantments) ? it.enchantments : null;
      var hasToolOnly = oldArr && oldArr.some(function (id) { return TOOL_ENCH_MAP[id] && !ARMOR_ENCH_MAP[id]; });
      if (!oldArr || !oldArr.length || hasToolOnly) it.enchantments = defaultArmorEnchantments(it);
    }
    if (!Array.isArray(it.enchantments)) it.enchantments = defaultArmorEnchantments(it);
    else {
      var es = [], seen = {};
      it.enchantments.forEach(function (id) {
        if (typeof id !== 'string' || !ARMOR_ENCH_MAP[id] || seen[id]) return;
        if (!armorEnchantApplicable(id, it.slot)) return;
        seen[id] = true; es.push(id);
      });
      it.enchantments = es;
    }
    return it;
  }

  // ---------------------------------------------------------------- validation
  function validateFaceTextures(errors, faceTextures, label) {
    if (faceTextures === undefined || faceTextures === null) return;
    if (typeof faceTextures !== 'object' || Array.isArray(faceTextures)) {
      errors.push(label + '分面材质格式无效');
      return;
    }
    Object.keys(faceTextures).forEach(function (key) {
      if (BLOCK_FACE_KEYS.indexOf(key) < 0) {
        errors.push(label + '包含未知分面 "' + key + '"');
        return;
      }
      var value = faceTextures[key];
      if (value !== null && value !== undefined && !hasBytes(value)) errors.push(label + '的' + BLOCK_FACE_LABELS[key] + '材质必须为 PNG');
    });
  }

  function normalizeLootDrops(list) {
    return (Array.isArray(list) ? list : []).filter(function (d) { return d && String(d.item || '').trim(); }).map(function (d) {
      var min = clamp(ji(d.min, 1), 1, 64);
      var max = Math.max(min, clamp(ji(d.max, min), 1, 64));
      var chanceRaw = d.probability === undefined || d.probability === null || d.probability === '' ? 1 : Number(d.probability);
      var chance = isFinite(chanceRaw) ? clamp(chanceRaw, 0, 1) : 1;
      return { item: canonicalItemId(d.item), min: min, max: max, probability: chance };
    });
  }
  function buildLootDropPools(drops) {
    var pools = [];
    (drops || []).forEach(function (d) {
      if (!d || !d.item || d.probability <= 0) return;
      var count = d.min === d.max ? d.min : { type: 'minecraft:uniform', min: d.min, max: d.max };
      var pool = { rolls: 1, entries: [{ type: 'minecraft:item', name: d.item, modifier: { type: 'minecraft:set_count', count: count } }] };
      if (d.probability < 1) pool.condition = { type: 'minecraft:random_chance', chance: d.probability };
      pools.push(pool);
    });
    return pools;
  }
  function filterLootEntries(entries, removeSet) {
    var out = [];
    (entries || []).forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      if (e.type === 'minecraft:item' && typeof e.name === 'string' && removeSet[canonicalItemId(e.name)]) return;
      if (Array.isArray(e.children)) {
        e.children = filterLootEntries(e.children, removeSet);
        if (!e.children.length) return;
      }
      out.push(e);
    });
    return out;
  }
  function modifyLootTable(orig, mode, removeItems, drops) {
    var obj = JSON.parse(JSON.stringify(orig || {}));
    var removeSet = {};
    (removeItems || []).forEach(function (id) { var c = canonicalItemId(id); if (c) removeSet[c] = true; });
    var added = buildLootDropPools(drops);
    if (mode === 'replace') {
      delete obj.pools;
      if (added.length) obj.pools = added;
      return obj;
    }
    if (Array.isArray(obj.pools)) {
      obj.pools.forEach(function (pool) {
        if (pool && Array.isArray(pool.entries)) {
          pool.entries = filterLootEntries(pool.entries, removeSet);
        }
      });
      obj.pools = obj.pools.filter(function (pool) { return pool && Array.isArray(pool.entries) && pool.entries.length > 0; });
      if (!obj.pools.length) delete obj.pools;
    }
    if (added.length) {
      if (!Array.isArray(obj.pools)) obj.pools = [];
      obj.pools = obj.pools.concat(added);
    }
    return obj;
  }
  function recipeHasIngredient(value, from, skipResult) {
    if (typeof value === 'string') return value === from;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) { if (recipeHasIngredient(value[i], from, skipResult)) return true; }
      return false;
    }
    if (value && typeof value === 'object') {
      var keys = Object.keys(value);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        if (skipResult && (key === 'result' || key === 'output')) continue;
        if (recipeHasIngredient(value[key], from, skipResult)) return true;
      }
    }
    return false;
  }
  function replaceRecipeIngredient(node, from, to) {
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        if (typeof node[i] === 'string') { if (node[i] === from) node[i] = to; }
        else if (node[i] && typeof node[i] === 'object') replaceRecipeIngredient(node[i], from, to);
      }
    } else if (node && typeof node === 'object') {
      Object.keys(node).forEach(function (k) {
        if (k === 'result' || k === 'output') return;
        var v = node[k];
        if (typeof v === 'string') { if (v === from) node[k] = to; }
        else if (v && typeof v === 'object') replaceRecipeIngredient(v, from, to);
      });
    }
  }
  // 禁用的配方不能用 fabric:load_conditions 移除：原版进度会引用配方 ID，ID 缺失时注册表加载失败，世界无法打开。
  // 因此保留 ID，换成材料为空标签、永远匹配不上的配方。
  function disabledRecipeJson(tagRef) {
    return { type: 'minecraft:crafting_shapeless', ingredients: [tagRef], result: { id: 'minecraft:stone' } };
  }
  function modifyRecipeJson(orig, entry) {
    var obj = JSON.parse(JSON.stringify(orig || {}));
    if (entry.setResult && obj.result && typeof obj.result === 'object') {
      obj.result.id = entry.resultId;
      if (entry.resultCount !== '' && entry.resultCount !== undefined && entry.resultCount !== null) {
        var rc = clamp(Number(entry.resultCount), 1, 64);
        if (rc <= 1) delete obj.result.count; else obj.result.count = rc;
      }
    }
    (entry.replacements || []).forEach(function (rp) {
      if (rp.from && rp.to) replaceRecipeIngredient(obj, rp.from, rp.to);
    });
    return obj;
  }
  function validateLootDrops(errors, label, drops) {
    (Array.isArray(drops) ? drops : []).forEach(function (d) {
      if (!d) return;
      if (!isMcId(canonicalItemId(d.item))) errors.push(label + ' 掉落物 ID 无效: ' + (d.item || ''));
      if (d.min !== undefined && d.min !== null && d.min !== '' && !(Number.isInteger(Number(d.min)) && Number(d.min) >= 1 && Number(d.min) <= 64)) errors.push(label + ' 掉落最少数量需为 1-64 的整数');
      if (d.max !== undefined && d.max !== null && d.max !== '' && !(Number.isInteger(Number(d.max)) && Number(d.max) >= 1 && Number(d.max) <= 64)) errors.push(label + ' 掉落最多数量需为 1-64 的整数');
      if (d.min !== '' && d.max !== '' && d.min !== undefined && d.max !== undefined && d.min !== null && d.max !== null && Number(d.min) > Number(d.max)) errors.push(label + ' 掉落最少数量不能大于最多数量');
      if (d.probability !== undefined && d.probability !== null && d.probability !== '') {
        var p = Number(d.probability);
        if (!isFinite(p) || p < 0 || p > 1) errors.push(label + ' 掉落概率需为 0-1 之间的数字');
      }
    });
  }

  function validateConfig(config) {
    var errors = [];
    if (!config || typeof config !== 'object') return ['配置无效'];
    var mod = config.mod || {};
    if (!isId(mod.id)) errors.push('模组 ID 必须为小写字母开头的字母/数字/下划线组合（2-40 字符），且不能是 Java 关键字');
    if (!mod.name || !String(mod.name).trim()) errors.push('请填写模组名称');
    if (!mod.version || !/^[0-9A-Za-z][0-9A-Za-z._+-]*$/.test(String(mod.version))) errors.push('模组版本格式无效（例如 1.0.0）');
    if (!mod.package || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(mod.package)) errors.push('Java 包名格式无效（例如 com.example.mymod）');
    if (mod.icon && !hasBytes(mod.icon)) errors.push('模组图标必须为 PNG 文件');

    var items = config.items || [];
    var blocks = config.blocks || [];
    var mobs = config.mobs || [];
    var recipes = config.recipes || [];
    var container = config.container || null;
    var redstone = config.redstone || null;
    var crop = config.crop || null;
    var altar = config.altar || null;
    var crafters = Array.isArray(config.crafters) ? config.crafters : [];
    var rituals = Array.isArray(config.rituals) ? config.rituals : [];

    var itemIds = {};
    var mobIds = {};
    function claimItemId(id, what) {
      if (!isId(id)) { errors.push(what + ' ID 无效: ' + id); return; }
      if (mobIds[id]) errors.push(what + ' ID 与生物 ID 冲突: ' + id);
      if (itemIds[id]) errors.push('物品 ID 重复: ' + id + '（' + itemIds[id] + ' 与 ' + what + ' 冲突，方块也会占用同名物品 ID）');
      else itemIds[id] = what;
    }
    var blockIds = {};
    function claimBlockId(id, what) {
      if (!isId(id)) { errors.push(what + ' ID 无效: ' + id); return; }
      if (mobIds[id]) errors.push(what + ' ID 与生物 ID 冲突: ' + id);
      if (blockIds[id]) errors.push('方块 ID 重复: ' + id);
      blockIds[id] = what;
    }

    items.forEach(function (it, i) {
      var label = '物品 ' + (it.id || ('#' + (i + 1)));
      claimItemId(it.id, label);
      if (!it.name || !String(it.name).trim()) errors.push(label + ' 缺少显示名称');
      if (it.kind === 'food') {
        if (ji(it.nutrition) < 0 || ji(it.nutrition) > 20) errors.push(label + ' 饱食度需在 0-20 之间');
        if (Number(it.saturation) < 0) errors.push(label + ' 饱和度不能为负');
      }
      if (it.kind === 'tool') {
        var propsForDeps = null;
        if (!Array.isArray(it.properties)) {
          if (!LEGACY_TOOL_DEFAULTS[it.toolType]) errors.push(label + ' 工具类型无效');
          else propsForDeps = [defaultToolProperty(it.toolType)];
        } else if (!it.properties.length) {
          errors.push(label + ' 至少添加一个工具 / 武器属性');
          propsForDeps = [];
        } else {
          propsForDeps = [];
          var pTypes = {};
          var exclusiveCount = 0;
          it.properties.forEach(function (p) {
            if (!p || typeof p !== 'object' || !TOOL_TYPE_MAP[p.type]) { errors.push(label + ' 工具 / 武器属性类型无效'); return; }
            if (pTypes[p.type]) { errors.push(label + ' 属性类型重复: ' + p.type); return; }
            pTypes[p.type] = true;
            if (toolTypeIsExclusive(p.type)) exclusiveCount++;
            if (p.type === 'pickaxe' && p.harvestTier !== undefined && !HARVEST_TIERS[p.harvestTier]) errors.push(label + ' 挖掘等级无效');
            propsForDeps.push(normalizeToolProperty(p));
          });
          if (exclusiveCount > 0 && it.properties.length > 1) errors.push(label + ' 独占属性（盾牌 / 矛 / 剪刀）不能与其他工具 / 武器属性共存');
        }
        if (!it.unbreakable && it.durability !== undefined && it.durability !== null && it.durability !== '') {
          var toolDur = Number(it.durability);
          if (!(Number.isInteger(toolDur) && toolDur >= 1 && toolDur <= 1000000)) errors.push(label + ' 耐久值需为 1-1000000 的正整数');
        }
        if (it.attackDamage !== undefined && it.attackDamage !== null && it.attackDamage !== '' && !isFinite(Number(it.attackDamage))) errors.push(label + ' 攻击伤害必须为数字');
        if (it.attackSpeed !== undefined && it.attackSpeed !== null && it.attackSpeed !== '' && !isFinite(Number(it.attackSpeed))) errors.push(label + ' 攻击速度必须为数字');
        if (it.enchantments !== undefined && it.enchantments !== null) {
          if (!Array.isArray(it.enchantments)) errors.push(label + ' 可用附魔格式无效');
          else {
            var enSeen = {};
            it.enchantments.forEach(function (eid) {
              if (typeof eid !== 'string' || !TOOL_ENCH_MAP[eid]) { errors.push(label + ' 可用附魔无效: ' + eid); return; }
              if (enSeen[eid]) { errors.push(label + ' 可用附魔重复: ' + eid); return; }
              enSeen[eid] = true;
              if (propsForDeps && !toolEnchantDependencyOk(eid, propsForDeps)) {
                var edef = TOOL_ENCH_MAP[eid];
                if (edef.group === 'trident') errors.push(label + ' 附魔 ' + edef.label + ' 需要剑启用“三叉戟投掷”');
                else if (eid === 'sweeping_edge') errors.push(label + ' 附魔 横扫之刃 需要剑启用“横扫”');
                else if (eid === 'lunge') errors.push(label + ' 附魔 突刺 需要矛属性');
                else errors.push(label + ' 附魔 ' + edef.label + ' 依赖不满足');
              }
            });
          }
        }
      }
      if (it.kind === 'armor') {
        var armorMatOk = !!ARMOR_MATERIALS[it.armorMaterial];
        var armorSlotOk = !!ARMOR_SLOTS[it.slot];
        if (!armorMatOk || !armorSlotOk) errors.push(label + ' 盔甲材料或部位无效');
        if (!hasBytes(it.texture)) errors.push(label + ' 需要上传物品栏材质');
        if (!hasBytes(it.wornTexture)) errors.push(label + ' 需要上传穿戴后的材质');
        if (!it.unbreakable && it.durability !== undefined && it.durability !== null && it.durability !== '') {
          var armorDur = Number(it.durability);
          if (!(Number.isInteger(armorDur) && armorDur >= 1 && armorDur <= 1000000)) errors.push(label + ' 耐久值需为 1-1000000 的正整数');
        }
        if (it.enchantments !== undefined && it.enchantments !== null) {
          if (!Array.isArray(it.enchantments)) errors.push(label + ' 可用附魔格式无效');
          else {
            var armorEnSeen = {};
            it.enchantments.forEach(function (eid) {
              if (typeof eid !== 'string' || !ARMOR_ENCH_MAP[eid]) { errors.push(label + ' 可用附魔无效: ' + eid); return; }
              if (armorEnSeen[eid]) { errors.push(label + ' 可用附魔重复: ' + eid); return; }
              armorEnSeen[eid] = true;
              if (armorSlotOk && !armorEnchantApplicable(eid, it.slot)) errors.push(label + ' 附魔 ' + ARMOR_ENCH_MAP[eid].label + ' 不适用于' + (ARMOR_SLOT_LABELS[it.slot] || it.slot));
            });
          }
        }
      } else if (!hasBytes(it.texture)) errors.push(label + ' 需要上传 PNG 材质');
    });

    blocks.forEach(function (b, i) {
      var label = '方块 ' + (b.id || ('#' + (i + 1)));
      claimBlockId(b.id, label);
      claimItemId(b.id, label + '（方块物品）');
      if (!b.name || !String(b.name).trim()) errors.push(label + ' 缺少显示名称');
      if (['cube_all', 'cross', 'slab', 'stairs'].indexOf(b.shape) < 0) errors.push(label + ' 形状无效');
      if (!hasBytes(b.texture)) errors.push(label + ' 需要上传 PNG 材质');
      if (b.requiresTool && !b.toolType) errors.push(label + ' 勾选“需要正确工具”时必须选择工具类型');
      var dr = b.drops || {};
      if (dr.mode === 'item' && !isMcId(dr.item)) errors.push(label + ' 自定义掉落物 ID 无效');
      var ng = b.naturalGeneration;
      if (ng && ng.enabled) {
        if ((b.shape || 'cube_all') !== 'cube_all') {
          errors.push(label + ' 自然生成仅支持完整立方体（cube_all）方块，请切换形状或关闭自然生成');
        } else {
          var wgDim = ng.dimension || 'overworld';
          var wgLim = VANILLA_DIMENSIONS[wgDim];
          if (!wgLim) {
            errors.push(label + ' 自然生成维度无效');
          } else {
            var wgSize = strictInt(ng.veinSize, 9);
            var wgCount = strictInt(ng.veinsPerChunk, 4);
            if (!(wgSize >= 1 && wgSize <= 64)) errors.push(label + ' 自然生成矿脉大小需为 1-64 的整数');
            if (!(wgCount >= 1 && wgCount <= 100)) errors.push(label + ' 自然生成每区块矿脉数需为 1-100 的整数');
            var wgMin = strictInt(ng.minY, wgLim.minY);
            var wgMax = strictInt(ng.maxY, wgLim.maxY);
            if (!(wgMin >= wgLim.minY && wgMin <= wgLim.maxY)) errors.push(label + ' 自然生成最低高度需在 ' + wgLim.minY + ' 到 ' + wgLim.maxY + ' 之间');
            if (!(wgMax >= wgLim.minY && wgMax <= wgLim.maxY)) errors.push(label + ' 自然生成最高高度需在 ' + wgLim.minY + ' 到 ' + wgLim.maxY + ' 之间');
            if (wgMin > wgMax) errors.push(label + ' 自然生成最低高度不能高于最高高度');
            var wgDiscard = ng.discardChance === undefined || ng.discardChance === null || ng.discardChance === '' ? 0 : Number(ng.discardChance);
            if (!isFinite(wgDiscard) || wgDiscard < 0 || wgDiscard > 1) errors.push(label + ' 自然生成暴露空气丢弃概率需为 0-1 之间的数字');
          }
        }
      }
    });

    var crafterMap = {};
    crafters.forEach(function (c, i) {
      var kind = crafterKindOf(c);
      var label = (kind === 'furnace' ? '熔炉 ' : '合成台 ') + (c.id || ('#' + (i + 1)));
      claimBlockId(c.id, label);
      claimItemId(c.id, label + '（方块物品）');
      if (c.kind !== undefined && c.kind !== null && c.kind !== '' && c.kind !== 'crafting' && c.kind !== 'furnace') errors.push(label + ' 方块类型无效');
      if (!c.name || !String(c.name).trim()) errors.push(label + ' 缺少显示名称');
      if (!hasBytes(c.texture)) errors.push(label + ' 需要上传方块材质 PNG');
      validateFaceTextures(errors, c.faceTextures, label);
      if (kind === 'furnace') {
        var burnSpeed = c.burnSpeed === undefined || c.burnSpeed === null || c.burnSpeed === '' ? 1 : Number(c.burnSpeed);
        if (!isFinite(burnSpeed) || burnSpeed < 0.1 || burnSpeed > 20) errors.push(label + ' 燃烧速度倍率需为 0.1-20 之间的数字');
        if (isId(c.id)) crafterMap[c.id] = { kind: 'furnace', cols: 1, rows: 1, burnSpeed: burnSpeed };
      } else {
        var cols = strictInt(c.cols, 3);
        var rows = strictInt(c.rows, 3);
        if (!(cols >= 1 && cols <= 6)) errors.push(label + ' 网格列数需为 1-6 的整数');
        if (!(rows >= 1 && rows <= 5)) errors.push(label + ' 网格行数需为 1-5 的整数');
        var gx = strictInt(c.gridX, 30);
        var gy = strictInt(c.gridY, 17);
        var rx = strictInt(c.resultX, 124);
        var ry = strictInt(c.resultY, 35);
        var coordsOk = [gx, gy, rx, ry].every(function (v) { return Number.isFinite(v) && v >= 8; });
        if (!coordsOk) errors.push(label + ' GUI 坐标无效（需为不小于 8 的整数）');
        if (coordsOk && cols >= 1 && cols <= 6 && rows >= 1 && rows <= 5) {
          var compactGrid = rows >= 4;
          var gridStep = rows >= 5 ? 11 : (rows === 4 ? 14 : 18);
          if (gx + cols * gridStep > 168) errors.push(label + ' 网格超出 GUI 宽度（X + 列数×' + gridStep + ' 需 ≤ 168）');
          if (compactGrid) {
            var maxGridY = 73 - rows * gridStep;
            if (gy < 15 || gy > maxGridY) errors.push(label + ' ' + rows + ' 行紧凑网格的 Y 需在 15-' + maxGridY + ' 之间（避免遮挡标题与物品栏文字）');
          } else if (gy + rows * 18 > 84) {
            errors.push(label + ' 网格超出 GUI 上半区（Y + 行数×18 需 ≤ 84，避免遮挡玩家背包）');
          }
          if (rx + 18 > 168 || ry + 18 > 84) errors.push(label + ' 产物槽超出 GUI 上半区（X+18 ≤ 168，Y+18 ≤ 84）');
          if (gx < rx + 18 && rx < gx + cols * gridStep && gy < ry + 18 && ry < gy + rows * gridStep) errors.push(label + ' 产物槽与合成网格重叠，请调整坐标');
        }
        if (isId(c.id)) crafterMap[c.id] = { kind: 'crafting', cols: clamp(intOr(c.cols, 3), 1, 6), rows: clamp(intOr(c.rows, 3), 1, 5) };
      }
      var hardness = c.hardness === undefined || c.hardness === '' ? 2.5 : Number(c.hardness);
      var resistance = c.resistance === undefined || c.resistance === '' ? 2.5 : Number(c.resistance);
      if (!isFinite(hardness) || hardness < 0) errors.push(label + ' 硬度不能为负');
      if (!isFinite(resistance) || resistance < 0) errors.push(label + ' 抗爆性不能为负');
    });

    rituals.forEach(function (rt, i) {
      var label = '召唤仪式 ' + (rt.id || ('#' + (i + 1)));
      claimBlockId(rt.id, label);
      claimItemId(rt.id, label + '（方块物品）');
      if (!rt.name || !String(rt.name).trim()) errors.push(label + ' 缺少显示名称');
      if (!hasBytes(rt.texture)) errors.push(label + ' 需要上传核心方块材质 PNG');
      validateFaceTextures(errors, rt.faceTextures, label);
      if (!isMcId(rt.summon)) errors.push(label + ' 召唤实体 ID 无效');
      if (rt.triggerItem && !isMcId(rt.triggerItem)) errors.push(label + ' 触发物品 ID 无效');
      if (!ALTAR_PARTICLES[rt.particle]) errors.push(label + ' 激活粒子无效');
      if (!ALTAR_SOUNDS[rt.activationSound]) errors.push(label + ' 激活音效无效');
      var rHardness = rt.hardness === undefined || rt.hardness === '' ? 3.5 : Number(rt.hardness);
      var rResistance = rt.resistance === undefined || rt.resistance === '' ? 3.5 : Number(rt.resistance);
      if (!isFinite(rHardness) || rHardness < 0) errors.push(label + ' 硬度不能为负');
      if (!isFinite(rResistance) || rResistance < 0) errors.push(label + ' 抗爆性不能为负');
      var key = rt.key && typeof rt.key === 'object' ? rt.key : {};
      Object.keys(key).forEach(function (sym) {
        if (sym.length !== 1 || sym === ' ' || sym === '.' || sym === '#') errors.push(label + ' 符号 "' + sym + '" 无效（不能使用空格、点或 #）');
        if (!isMcId(key[sym])) errors.push(label + ' 符号 "' + sym + '" 对应的方块 ID 无效');
      });
      var layers = rt.layers;
      if (!Array.isArray(layers) || !layers.length) {
        errors.push(label + ' 至少需要 1 层结构图案');
      } else {
        if (layers.length > 12) errors.push(label + ' 结构层数不能超过 12 层');
        layers.forEach(function (l, li) {
          var dy = strictInt(l.dy, 0);
          if (!(dy >= -8 && dy <= 8)) errors.push(label + ' 第 ' + (li + 1) + ' 层高度偏移需为 -8..8 的整数');
          var rows = l.rows;
          if (!Array.isArray(rows) || !rows.length) { errors.push(label + ' 第 ' + (li + 1) + ' 层图案不能为空'); return; }
          if (rows.length > 9) errors.push(label + ' 第 ' + (li + 1) + ' 层最多 9 行');
          rows.forEach(function (row, ri) {
            if (typeof row !== 'string' || !row.length) { errors.push(label + ' 第 ' + (li + 1) + ' 层第 ' + (ri + 1) + ' 行不能为空'); return; }
            if (row.length > 9) errors.push(label + ' 结构图案每行最多 9 格');
            for (var ci = 0; ci < row.length; ci++) {
              var ch = row.charAt(ci);
              if (ch === ' ' || ch === '.' || ch === '#') continue;
              if (!key[ch]) errors.push(label + ' 图案符号 "' + ch + '" 未映射方块');
            }
          });
        });
      }
    });

    mobs.forEach(function (m, i) {
      var label = '生物 ' + (m.id || ('#' + (i + 1)));
      if (!isId(m.id)) errors.push(label + ' ID 无效');
      else if (blockIds[m.id] || itemIds[m.id] || mobIds[m.id]) errors.push('生物 ID 与已有物品/方块/生物 ID 冲突: ' + m.id);
      else mobIds[m.id] = label;
      if (!m.name || !String(m.name).trim()) errors.push(label + ' 缺少显示名称');
      if (!hasBytes(m.texture)) errors.push(label + ' 需要上传实体皮肤 PNG');
      if (m.model === 'cube' && (ji(m.size, 2) < 1 || ji(m.size, 2) > 8)) errors.push(label + ' 方块生物尺寸需在 1-8 之间');
      if (m.behavior !== undefined && ['hostile', 'passive', 'neutral'].indexOf(m.behavior) < 0) errors.push(label + ' 行为类型无效');
      if (m.behavior === 'neutral') {
        var ag = m.aggro || {};
        if (ag.equipmentSlot !== undefined && !EQUIP_SLOTS[ag.equipmentSlot]) errors.push(label + ' 仇恨装备部位无效');
        if (ag.equipmentItem && String(ag.equipmentItem).trim() && !isMcId(String(ag.equipmentItem).trim())) errors.push(label + ' 仇恨装备物品 ID 无效');
        var nr = strictInt(ag.nearbyRadius, 8);
        if (!(nr >= 1 && nr <= 32)) errors.push(label + ' 同类仇恨半径需在 1-32 之间');
      }
      if (m.spawnEgg) claimItemId((m.id || 'mob') + '_spawn_egg', label + ' 刷怪蛋');
      (m.drops || []).forEach(function (d) {
        if (!isMcId(d.item)) errors.push(label + ' 掉落物 ID 无效: ' + d.item);
        var dropProbability = d.probability === undefined || d.probability === null || d.probability === '' ? 1 : Number(d.probability);
        if (!isFinite(dropProbability) || dropProbability < 0 || dropProbability > 1) errors.push(label + ' 掉落概率需为 0-1 之间的数字: ' + d.probability);
      });
    });

    var recipeIds = {};
    function checkPattern(label, r, maxCols, maxRows) {
      var pat = r.pattern || [];
      if (!pat.length || pat.some(function (row) { return typeof row !== 'string' || !row.length; })) { errors.push(label + ' 图案不能为空'); return; }
      var w = pat[0].length;
      if (pat.some(function (row) { return row.length !== w; })) errors.push(label + ' 图案每行长度必须相同');
      if (maxCols && w > maxCols) errors.push(label + ' 图案宽度 ' + w + ' 超过可用网格列数 ' + maxCols);
      if (maxRows && pat.length > maxRows) errors.push(label + ' 图案高度 ' + pat.length + ' 超过可用网格行数 ' + maxRows);
      var used = {};
      var any = false;
      pat.forEach(function (row) {
        for (var k = 0; k < row.length; k++) {
          if (row[k] !== ' ') used[row[k]] = true;
        }
      });
      Object.keys(used).forEach(function (ch) {
        any = true;
        if (!(r.key || {})[ch] || !isMcId(r.key[ch])) errors.push(label + ' 图案符号 "' + ch + '" 缺少材料');
      });
      if (!any) errors.push(label + ' 图案至少需要一个材料');
    }
    recipes.forEach(function (r, i) {
      var label = '配方 ' + (r.id || ('#' + (i + 1)));
      if (!isId(r.id)) errors.push(label + ' ID 无效');
      else if (recipeIds[r.id]) errors.push('配方 ID 重复: ' + r.id);
      else recipeIds[r.id] = 1;
      if (!isMcId((r.result || {}).id)) errors.push(label + ' 产物 ID 无效');
      if (r.type === 'crafting_shaped') {
        checkPattern(label, r, 3, 3);
      } else if (r.type === 'station') {
        var stationId = String(r.station || '').trim();
        var stCfg = crafterMap[stationId];
        if (!stationId) errors.push(label + ' 未选择自定义合成台或熔炉');
        else if (!stCfg) errors.push(label + ' 引用的自定义合成台或熔炉不存在: ' + r.station);
        else if (stCfg.kind === 'furnace') {
          var furnaceIng = stationRecipeIngredient(r);
          if (!furnaceIng) errors.push(label + ' 熔炉配方缺少原料 ID');
          else if (!isMcId(furnaceIng)) errors.push(label + ' 熔炉配方原料 ID 无效: ' + furnaceIng);
          var fpat = Array.isArray(r.pattern) ? r.pattern : [];
          if (fpat.length > 1 || fpat.some(function (row) { return typeof row === 'string' && row.replace(/ /g, '').length > 1; })) {
            errors.push(label + ' 熔炉配方只能使用 1 种原料');
          }
        } else {
          checkPattern(label, r, stCfg.cols, stCfg.rows);
        }
      } else if (r.type === 'crafting_shapeless') {
        if (!r.ingredients || !r.ingredients.length) errors.push(label + ' 无序合成至少需要一个材料');
        else r.ingredients.forEach(function (ing) { if (!isMcId(ing)) errors.push(label + ' 材料 ID 无效: ' + ing); });
      } else if (['smelting', 'blasting', 'smoking'].indexOf(r.type) >= 0) {
        if (!isMcId(r.ingredient)) errors.push(label + ' 原料 ID 无效');
      } else if (r.type === 'stonecutting') {
        if (!isMcId(r.ingredient)) errors.push(label + ' 原料 ID 无效');
      } else {
        errors.push(label + ' 配方类型无效');
      }
    });

    if (container) {
      claimBlockId(container.id, '容器方块');
      claimItemId(container.id, '容器方块（方块物品）');
      if (!container.name) errors.push('容器方块缺少显示名称');
      if (!hasBytes(container.texture)) errors.push('容器方块需要上传方块材质 PNG');
      validateFaceTextures(errors, container.faceTextures, '容器方块');
      var containerRowsValue = container.rows === undefined || container.rows === null || container.rows === '' ? 3 : Number(container.rows);
      if (!isFinite(containerRowsValue) || Math.floor(containerRowsValue) !== containerRowsValue || containerRowsValue < 1 || containerRowsValue > 12) {
        errors.push('容器方块储存行数需为 1-12 的整数（每行 9 格，12 行 = 108 格 = 2 个大箱子上限）: ' + container.rows);
      }
    }
    if (redstone) {
      claimBlockId(redstone.id, '红石方块');
      claimItemId(redstone.id, '红石方块（方块物品）');
      if (!redstone.name) errors.push('红石方块缺少显示名称');
      if (!hasBytes(redstone.texture) || !hasBytes(redstone.texturePowered)) errors.push('红石方块需要上传未激活与激活两张 PNG 材质');
      validateFaceTextures(errors, redstone.faceTextures, '红石方块（未充能）');
      validateFaceTextures(errors, redstone.faceTexturesPowered, '红石方块（充能）');
    }
    if (crop) {
      claimBlockId(crop.id, '作物方块');
      var seedsId = crop.seedsId || (crop.id + '_seeds');
      claimItemId(seedsId, '作物种子');
      if (!crop.name) errors.push('作物缺少方块名称');
      if (!crop.seedsName) errors.push('作物缺少种子名称');
      if (!isMcId(crop.product)) errors.push('作物收获产物 ID 无效');
      if (!hasBytes(crop.seedsTexture)) errors.push('作物种子需要上传独立物品栏贴图 PNG');
      var texs = crop.textures || [];
      if (texs.length < 4 && crop.texture) texs = [crop.texture, crop.texture, crop.texture, crop.texture];
      if (texs.length < 4 || texs.slice(0, 4).some(function (t) { return !hasBytes(t); })) errors.push('作物需要 4 个生长阶段的 PNG 材质');
    }
    if (altar) {
      claimBlockId(altar.id, '祭坛方块');
      claimItemId(altar.id, '祭坛方块（方块物品）');
      if (!altar.name) errors.push('祭坛方块缺少显示名称');
      if (!hasBytes(altar.texture)) errors.push('祭坛方块需要上传方块材质 PNG');
      validateFaceTextures(errors, altar.faceTextures, '祭坛方块');
      if (!isMcId(altar.requiredBlock)) errors.push('祭坛所需方块 ID 无效');
      if (!MOB_EFFECTS[altar.effect]) errors.push('祭坛药水效果无效');
      if (!ALTAR_SOUNDS[altar.activationSound]) errors.push('祭坛音效无效');
      if (!ALTAR_PARTICLES[altar.particle]) errors.push('祭坛粒子无效');
    }

    var mx = config.mixins || {};
    if (mx.blockBreakSpeed && mx.blockBreakSpeed.enabled) {
      if (!mx.blockBreakSpeed.blocks || !mx.blockBreakSpeed.blocks.length) errors.push('方块挖掘速度 Mixin 需要至少选择一个原版方块');
      (mx.blockBreakSpeed.blocks || []).forEach(function (id) { if (!isMcId(id)) errors.push('Mixin 方块 ID 无效: ' + id); });
    }
    if (mx.itemMaxStack && mx.itemMaxStack.enabled) {
      var list = mx.itemMaxStack.items || [];
      if (!list.length) errors.push('物品堆叠上限 Mixin 需要至少配置一个物品');
      list.forEach(function (it) {
        if (!isMcId(it.item)) errors.push('Mixin 物品 ID 无效: ' + it.item);
        if (ji(it.max) < 1 || ji(it.max) > 999) errors.push('Mixin 堆叠上限需在 1-999 之间');
      });
    }
    if (mx.mobMaxHealth && mx.mobMaxHealth.enabled) {
      if (!mx.mobMaxHealth.mobs || !mx.mobMaxHealth.mobs.length) errors.push('生物生命上限 Mixin 需要至少选择一个原版生物');
      (mx.mobMaxHealth.mobs || []).forEach(function (id) { if (!isMcId(id)) errors.push('Mixin 生物 ID 无效: ' + id); });
    }

    var ext = vanillaExtra();
    var rawVanillaMobs = Array.isArray(config.vanillaMobs) ? config.vanillaMobs : [];
    if (rawVanillaMobs.length && !ext) errors.push('原版生物修改功能需要原版数据文件（vanilla-extra.js）');
    var seenVanillaMobs = {};
    rawVanillaMobs.forEach(function (vm, i) {
      var vShort = vanillaMobShortId(vm && vm.id);
      var label = '原版生物 ' + (vShort || ('#' + (i + 1)));
      if (!ext || !findVanillaMob(vShort)) { errors.push(label + ' ID 无效或不是支持的原版生物'); return; }
      if (seenVanillaMobs[vShort]) errors.push('原版生物重复配置: ' + vShort);
      seenVanillaMobs[vShort] = true;
      if (vm.health !== undefined && vm.health !== null && vm.health !== '') {
        var vh = Number(vm.health);
        if (!isFinite(vh) || vh < 1 || vh > 100000) errors.push(label + ' 最大生命值需为 1-100000 之间的数字');
      }
      var vBehavior = vm.behavior === undefined || vm.behavior === null || vm.behavior === '' ? 'keep' : vm.behavior;
      if (VANILLA_BEHAVIORS.indexOf(vBehavior) < 0) errors.push(label + ' 行为模式无效');
      if (vm.variant !== undefined && vm.variant !== null && vm.variant !== '') {
        var vMeta = VANILLA_MOB_VARIANTS[vShort];
        if (!vMeta) errors.push(label + ' 该生物不支持修改变种');
        else if (!vMeta.values.some(function (v) { return v[0] === vm.variant; })) errors.push(label + ' 变种无效: ' + vm.variant);
      }
      var vDropMode = vm.dropsMode === undefined || vm.dropsMode === null || vm.dropsMode === '' ? 'keep' : vm.dropsMode;
      if (['keep', 'edit', 'replace'].indexOf(vDropMode) < 0) errors.push(label + ' 掉落修改模式无效');
      if (vDropMode !== 'keep') {
        (Array.isArray(vm.removeItems) ? vm.removeItems : []).forEach(function (it) { if (!isMcId(canonicalItemId(it))) errors.push(label + ' 移除物品 ID 无效: ' + (it || '')); });
        validateLootDrops(errors, label, vm.drops);
      }
    });

    var rawVanillaRecipes = Array.isArray(config.vanillaRecipes) ? config.vanillaRecipes : [];
    if (rawVanillaRecipes.length && !ext) errors.push('原版配方修改功能需要原版数据文件（vanilla-extra.js）');
    var seenVanillaRecipes = {};
    rawVanillaRecipes.forEach(function (vr, i) {
      var rKey = vanillaRecipeKey(vr && vr.recipeId);
      var label = '原版配方 ' + (rKey || ('#' + (i + 1)));
      var orig = ext && ext.recipes ? ext.recipes[rKey] : null;
      if (!orig) { errors.push(label + ' 不存在于原版配方数据'); return; }
      if (seenVanillaRecipes[rKey]) errors.push('原版配方重复配置: ' + rKey);
      seenVanillaRecipes[rKey] = true;
      var vAction = vr.action === undefined || vr.action === null || vr.action === '' ? 'disable' : vr.action;
      if (['disable', 'modify'].indexOf(vAction) < 0) { errors.push(label + ' 操作类型无效'); return; }
      if (vAction === 'modify') {
        var hasChange = false;
        if (vr.setResult) {
          if (!orig.result || typeof orig.result !== 'object') {
            errors.push(label + ' 该配方没有 result 产物字段，无法替换产物（仍可替换原料）');
          } else {
            if (!isMcId(canonicalItemId(vr.resultId))) errors.push(label + ' 替换产物 ID 无效');
            else hasChange = true;
            if (vr.resultCount !== undefined && vr.resultCount !== null && vr.resultCount !== '') {
              var rc = Number(vr.resultCount);
              if (!(Number.isInteger(rc) && rc >= 1 && rc <= 64)) errors.push(label + ' 替换产物数量需为 1-64 的整数');
            }
          }
        }
        var reps = Array.isArray(vr.replacements) ? vr.replacements : [];
        reps.forEach(function (rp, ri) {
          if (!rp || !isIngredientRefText(rp.from) || !isIngredientRefText(rp.to)) {
            errors.push(label + ' 第 ' + (ri + 1) + ' 条原料替换格式无效');
            return;
          }
          var fromRef = canonicalIngredientRef(rp.from);
          if (!recipeHasIngredient(orig, fromRef, true)) {
            errors.push(label + ' 原配方中未找到原料: ' + fromRef);
            return;
          }
          hasChange = true;
        });
        if (!hasChange) errors.push(label + ' 修改模式至少需要设置替换产物或一条有效原料替换');
      }
    });

    var rawChestLoot = Array.isArray(config.chestLoot) ? config.chestLoot : [];
    if (rawChestLoot.length && !ext) errors.push('战利品箱修改功能需要原版数据文件（vanilla-extra.js）');
    var seenChests = {};
    rawChestLoot.forEach(function (cl, i) {
      var tKey = vanillaTableKey(cl && cl.table);
      var label = '战利品箱 ' + (tKey || ('#' + (i + 1)));
      var orig = ext && ext.chests ? ext.chests[tKey] : null;
      if (!orig) { errors.push(label + ' 不存在于原版战利品箱数据'); return; }
      if (seenChests[tKey]) errors.push('战利品箱重复配置: ' + tKey);
      seenChests[tKey] = true;
      var cMode = cl.mode === undefined || cl.mode === null || cl.mode === '' ? 'edit' : cl.mode;
      if (['edit', 'replace'].indexOf(cMode) < 0) { errors.push(label + ' 修改模式无效'); return; }
      if (cMode === 'edit') (Array.isArray(cl.removeItems) ? cl.removeItems : []).forEach(function (it) { if (!isMcId(canonicalItemId(it))) errors.push(label + ' 移除物品 ID 无效: ' + (it || '')); });
      validateLootDrops(errors, label, cl.drops);
    });

    (config.customModels || []).forEach(function (cm) {
      if (!/^models\/(item|block)\/[a-z0-9_]+$/.test(cm.target || '')) errors.push('自定义模型目标路径无效: ' + (cm.target || ''));
      try { JSON.parse(cm.json); } catch (e) { errors.push('自定义模型 JSON 解析失败（' + cm.target + '）: ' + e.message); }
    });

    return errors;
  }

  // ---------------------------------------------------------------- stairs blockstate
  var STAIR_ROT = {
    east: {
      bottom: { inner_left: { y: 270 }, inner_right: {}, outer_left: { y: 270 }, outer_right: {}, straight: {} },
      top: { inner_left: { x: 180 }, inner_right: { x: 180, y: 90 }, outer_left: { x: 180 }, outer_right: { x: 180, y: 90 }, straight: { x: 180 } }
    },
    north: {
      bottom: { inner_left: { y: 180 }, inner_right: { y: 270 }, outer_left: { y: 180 }, outer_right: { y: 270 }, straight: { y: 270 } },
      top: { inner_left: { x: 180, y: 270 }, inner_right: { x: 180 }, outer_left: { x: 180, y: 270 }, outer_right: { x: 180 }, straight: { x: 180, y: 270 } }
    },
    south: {
      bottom: { inner_left: {}, inner_right: { y: 90 }, outer_left: {}, outer_right: { y: 90 }, straight: { y: 90 } },
      top: { inner_left: { x: 180, y: 90 }, inner_right: { x: 180, y: 180 }, outer_left: { x: 180, y: 90 }, outer_right: { x: 180, y: 180 }, straight: { x: 180, y: 90 } }
    },
    west: {
      bottom: { inner_left: { y: 90 }, inner_right: { y: 180 }, outer_left: { y: 90 }, outer_right: { y: 180 }, straight: { y: 180 } },
      top: { inner_left: { x: 180, y: 180 }, inner_right: { x: 180, y: 270 }, outer_left: { x: 180, y: 180 }, outer_right: { x: 180, y: 270 }, straight: { x: 180, y: 180 } }
    }
  };
  function stairsBlockstate(ns, id) {
    var variants = {};
    ['east', 'north', 'south', 'west'].forEach(function (facing) {
      ['bottom', 'top'].forEach(function (half) {
        ['inner_left', 'inner_right', 'outer_left', 'outer_right', 'straight'].forEach(function (shape) {
          var model = shape === 'straight' ? ns + ':block/' + id : ns + ':block/' + id + (shape.indexOf('inner') === 0 ? '_inner' : '_outer');
          var rot = STAIR_ROT[facing][half][shape];
          var v = { model: model };
          if (Object.keys(rot).length) {
            v.uvlock = true;
            if (rot.x) v.x = rot.x;
            if (rot.y) v.y = rot.y;
          }
          variants['facing=' + facing + ',half=' + half + ',shape=' + shape] = v;
        });
      });
    });
    return { variants: variants };
  }

  // ---------------------------------------------------------------- crafter GUI background generator
  var CRAFTER_GUI_W = 176;
  var CRAFTER_GUI_H = 166;
  // 0 transparent, 1 black, 2 white, 3 panel, 4 panel shadow, 5 slot fill, 6 slot dark
  var CRAFTER_GUI_PALETTE = [
    [0, 0, 0, 0], [0, 0, 0, 255], [255, 255, 255, 255], [198, 198, 198, 255],
    [85, 85, 85, 255], [139, 139, 139, 255], [55, 55, 55, 255]
  ];
  function crafterLayout(c) {
    function coord(v, d) {
      var n = v === undefined || v === null || v === '' ? d : Number(v);
      return Math.max(8, Math.round(isFinite(n) ? n : d));
    }
    var rows = clamp(ji(c && c.rows, 3), 1, 5);
    var compact = rows >= 4;
    var step = !compact ? 18 : (rows >= 5 ? 11 : 14);
    return {
      cols: clamp(ji(c && c.cols, 3), 1, 6),
      rows: rows,
      compact: compact,
      step: step,
      gridX: coord(c && c.gridX, 30),
      gridY: coord(c && c.gridY, 17),
      resultX: coord(c && c.resultX, 124),
      resultY: coord(c && c.resultY, 35)
    };
  }
  function isDefaultCrafterLayout(c) {
    var l = crafterLayout(c);
    return l.cols === 3 && l.rows === 3 && l.gridX === 30 && l.gridY === 17 && l.resultX === 124 && l.resultY === 35;
  }
  function adler32(bytes) {
    var a = 1, b = 0;
    for (var i = 0; i < bytes.length; i++) {
      a = (a + bytes[i]) % 65521;
      b = (b + a) % 65521;
    }
    return ((b << 16) | a) >>> 0;
  }
  function pngChunk(type, data) {
    var len = data.length;
    var out = new Uint8Array(12 + len);
    out[0] = (len >>> 24) & 255;
    out[1] = (len >>> 16) & 255;
    out[2] = (len >>> 8) & 255;
    out[3] = len & 255;
    for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    if (len) out.set(data, 8);
    var crc = crc32(out.subarray(4, 8 + len));
    out[8 + len] = (crc >>> 24) & 255;
    out[9 + len] = (crc >>> 16) & 255;
    out[10 + len] = (crc >>> 8) & 255;
    out[11 + len] = crc & 255;
    return out;
  }
  function encodeIndexedPng(width, height, palette, pixels) {
    var ihdr = new Uint8Array(13);
    ihdr[0] = (width >>> 24) & 255;
    ihdr[1] = (width >>> 16) & 255;
    ihdr[2] = (width >>> 8) & 255;
    ihdr[3] = width & 255;
    ihdr[4] = (height >>> 24) & 255;
    ihdr[5] = (height >>> 16) & 255;
    ihdr[6] = (height >>> 8) & 255;
    ihdr[7] = height & 255;
    ihdr[8] = 8; // bit depth
    ihdr[9] = 3; // indexed color
    var plte = new Uint8Array(palette.length * 3);
    for (var i = 0; i < palette.length; i++) {
      plte[i * 3] = palette[i][0];
      plte[i * 3 + 1] = palette[i][1];
      plte[i * 3 + 2] = palette[i][2];
    }
    var trns = new Uint8Array([palette[0][3] & 255]);
    var stride = width + 1;
    var raw = new Uint8Array(stride * height);
    for (var y = 0; y < height; y++) {
      var rowOff = y * stride;
      raw[rowOff] = 0;
      raw.set(pixels.subarray(y * width, (y + 1) * width), rowOff + 1);
    }
    var blocks = [];
    var pos = 0;
    do {
      var len = Math.min(65535, raw.length - pos);
      var block = new Uint8Array(5 + len);
      block[0] = (pos + len >= raw.length) ? 1 : 0;
      block[1] = len & 255;
      block[2] = (len >>> 8) & 255;
      block[3] = (~len) & 255;
      block[4] = ((~len) >>> 8) & 255;
      block.set(raw.subarray(pos, pos + len), 5);
      blocks.push(block);
      pos += len;
    } while (pos < raw.length);
    var idatLen = 2 + 4;
    for (var bi = 0; bi < blocks.length; bi++) idatLen += blocks[bi].length;
    var idat = new Uint8Array(idatLen);
    var p = 0;
    idat[p++] = 0x78;
    idat[p++] = 0x01;
    for (var bj = 0; bj < blocks.length; bj++) {
      idat.set(blocks[bj], p);
      p += blocks[bj].length;
    }
    var ad = adler32(raw);
    idat[p++] = (ad >>> 24) & 255;
    idat[p++] = (ad >>> 16) & 255;
    idat[p++] = (ad >>> 8) & 255;
    idat[p++] = ad & 255;
    var parts = [
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      pngChunk('IHDR', ihdr),
      pngChunk('PLTE', plte),
      pngChunk('tRNS', trns),
      pngChunk('IDAT', idat),
      pngChunk('IEND', new Uint8Array(0))
    ];
    var total = 0;
    for (var pi = 0; pi < parts.length; pi++) total += parts[pi].length;
    var out = new Uint8Array(total);
    var off = 0;
    for (var pj = 0; pj < parts.length; pj++) {
      out.set(parts[pj], off);
      off += parts[pj].length;
    }
    return out;
  }
  function buildCrafterGuiPng(cols, rows, gridX, gridY, resultX, resultY) {
    var W = CRAFTER_GUI_W, H = CRAFTER_GUI_H;
    var pix = new Uint8Array(W * H);
    function set(x, y, c) {
      if (x >= 0 && x < W && y >= 0 && y < H) pix[y * W + x] = c;
    }
    function rect(x, y, w, h, c) {
      if (w <= 0 || h <= 0) return;
      for (var yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) {
        for (var xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) pix[yy * W + xx] = c;
      }
    }
    // panel (matches vanilla 176x166 rounded bevel)
    rect(2, 0, 171, 1, 1);
    set(1, 1, 1); rect(2, 1, 171, 1, 2); set(173, 1, 1);
    set(0, 2, 1); rect(1, 2, 172, 1, 2); set(173, 2, 3); set(174, 2, 1);
    set(0, 3, 1); rect(1, 3, 3, 1, 2); rect(4, 3, 169, 1, 3); rect(173, 3, 2, 1, 4); set(175, 3, 1);
    rect(0, 4, 1, 158, 1); rect(1, 4, 2, 158, 2); rect(3, 4, 170, 158, 3); rect(173, 4, 2, 158, 4); rect(175, 4, 1, 158, 1);
    set(0, 162, 1); rect(1, 162, 2, 1, 2); rect(3, 162, 169, 1, 3); rect(172, 162, 3, 1, 4); set(175, 162, 1);
    set(1, 163, 1); set(2, 163, 3); rect(3, 163, 172, 1, 4); set(175, 163, 1);
    set(2, 164, 1); rect(3, 164, 171, 1, 4); set(174, 164, 1);
    rect(3, 165, 171, 1, 1);
    function slot(x, y) {
      var fx = x - 1, fy = y - 1;
      rect(fx, fy, 18, 18, 5);
      rect(fx, fy, 17, 1, 6);
      rect(fx, fy, 1, 17, 6);
      rect(x + 16, y, 1, 17, 2);
      rect(x, y + 16, 17, 1, 2);
    }
    function compactSlot(x, y, size) {
      var fx = x - 1, fy = y - 1;
      rect(fx, fy, size, size, 5);
      rect(fx, fy, size - 1, 1, 6);
      rect(fx, fy, 1, size - 1, 6);
      rect(fx + size - 1, fy + 1, 1, size - 1, 2);
      rect(fx + 1, fy + size - 1, size - 1, 1, 2);
    }
    function bigSlot(x, y) {
      var fx = x - 5, fy = y - 5;
      rect(fx, fy, 26, 26, 5);
      rect(fx, fy, 25, 1, 6);
      rect(fx, fy, 1, 25, 6);
      rect(fx + 25, fy + 1, 1, 25, 2);
      rect(fx + 1, fy + 25, 25, 1, 2);
    }
    // player inventory (3x9 + hotbar)
    for (var ir = 0; ir < 3; ir++) {
      for (var ic = 0; ic < 9; ic++) slot(8 + ic * 18, 84 + ir * 18);
    }
    for (var hc = 0; hc < 9; hc++) slot(8 + hc * 18, 142);
    var l = crafterLayout({ cols: cols, rows: rows, gridX: gridX, gridY: gridY, resultX: resultX, resultY: resultY });
    var gx = l.gridX, gy = l.gridY, rx = l.resultX, ry = l.resultY;
    var step = l.step;
    // crafting grid (4+ rows use compact cells: 14px for 4 rows, 11px for 5 rows, so the grid fits between labels)
    for (var gr = 0; gr < l.rows; gr++) {
      for (var gc = 0; gc < l.cols; gc++) {
        if (l.compact) compactSlot(gx + gc * step, gy + gr * step, step);
        else slot(gx + gc * step, gy + gr * step);
      }
    }
    var gridL = gx - 1, gridR = gx + l.cols * step - 2, gridT = gy - 1, gridB = gy + l.rows * step - 2;
    // result slot: use vanilla 26x26 frame when it fits and does not overlap grid/inventory
    var bigOk = rx - 5 >= 3 && rx + 20 <= 172 && ry - 5 >= 3 && ry + 20 <= 82 &&
      !(rx - 5 <= gridR && rx + 20 >= gridL && ry - 5 <= gridB && ry + 20 >= gridT);
    if (bigOk) bigSlot(rx, ry); else slot(rx, ry);
    // arrow between grid and result (only when result is to the right of the grid)
    var resL = bigOk ? rx - 5 : rx - 1;
    var gapW = resL - gridR - 1;
    var arrowCy = ry + 8;
    if (rx > gx && gapW >= 12 && arrowCy >= gridT - 2 && arrowCy <= gridB + 2) {
      var total = Math.min(22, gapW);
      var headH = total >= 18 ? 15 : 11;
      var headW = total >= 18 ? 8 : 6;
      var half = (headH - 1) / 2;
      var cy = clamp(arrowCy, 3 + half, 161 - half);
      var cx = Math.round((gridR + resL) / 2);
      var x0 = clamp(cx - Math.floor(total / 2), gridR + 1, resL - total);
      var baseX = x0 + total - headW;
      rect(x0, cy - 1, baseX - x0, 3, 5);
      for (var dy = -half; dy <= half; dy++) {
        var hw = Math.max(1, headW - Math.ceil(Math.abs(dy) * headW / (half + 1)));
        rect(baseX, cy + dy, hw, 1, 5);
      }
    }
    return encodeIndexedPng(W, H, CRAFTER_GUI_PALETTE, pix);
  }

  // ---------------------------------------------------------------- storage container GUI background generator
  var STORAGE_MIN_ROWS = 1;
  var STORAGE_MAX_ROWS = 12;
  var STORAGE_VISIBLE_ROWS = 6;
  var STORAGE_GRID_X = 8;
  var STORAGE_GRID_Y = 17;
  var STORAGE_GUI_BASE_H = 112;
  var STORAGE_GUI_NORMAL_W = 176;
  var STORAGE_GUI_SCROLL_W = 184;
  var STORAGE_SCROLLBAR_X = 174;
  var STORAGE_SCROLLBAR_Y = 17;
  var STORAGE_SCROLLBAR_W = 6;
  var STORAGE_SCROLLBAR_H = 108;
  function containerRows(c) {
    var n = c && c.rows !== undefined && c.rows !== null && c.rows !== '' ? Number(c.rows) : 3;
    return clamp(isFinite(n) ? Math.round(n) : 3, STORAGE_MIN_ROWS, STORAGE_MAX_ROWS);
  }
  function buildStorageGuiPng(rows, scrollable) {
    rows = clamp(Math.round(Number(rows) || 3), 1, STORAGE_VISIBLE_ROWS);
    var W = scrollable ? STORAGE_GUI_SCROLL_W : STORAGE_GUI_NORMAL_W;
    var H = STORAGE_GUI_BASE_H + rows * 18;
    var pix = new Uint8Array(W * H);
    function set(x, y, c) {
      if (x >= 0 && x < W && y >= 0 && y < H) pix[y * W + x] = c;
    }
    function rect(x, y, w, h, c) {
      if (w <= 0 || h <= 0) return;
      for (var yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) {
        for (var xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) pix[yy * W + xx] = c;
      }
    }
    // panel (same vanilla bevel style as the crafter GUI, generalized width / height)
    rect(2, 0, W - 5, 1, 1);
    set(1, 1, 1); rect(2, 1, W - 5, 1, 2); set(W - 3, 1, 1);
    set(0, 2, 1); rect(1, 2, W - 4, 1, 2); set(W - 3, 2, 3); set(W - 2, 2, 1);
    set(0, 3, 1); rect(1, 3, 3, 1, 2); rect(4, 3, W - 7, 1, 3); rect(W - 3, 3, 2, 1, 4); set(W - 1, 3, 1);
    rect(0, 4, 1, H - 8, 1); rect(1, 4, 2, H - 8, 2); rect(3, 4, W - 6, H - 8, 3); rect(W - 3, 4, 2, H - 8, 4); rect(W - 1, 4, 1, H - 8, 1);
    set(0, H - 4, 1); rect(1, H - 4, 2, 1, 2); rect(3, H - 4, W - 7, 1, 3); rect(W - 4, H - 4, 3, 1, 4); set(W - 1, H - 4, 1);
    set(1, H - 3, 1); set(2, H - 3, 3); rect(3, H - 3, W - 4, 1, 4); set(W - 1, H - 3, 1);
    set(2, H - 2, 1); rect(3, H - 2, W - 5, 1, 4); set(W - 2, H - 2, 1);
    rect(3, H - 1, W - 5, 1, 1);
    function slot(x, y) {
      var fx = x - 1, fy = y - 1;
      rect(fx, fy, 18, 18, 5);
      rect(fx, fy, 17, 1, 6);
      rect(fx, fy, 1, 17, 6);
      rect(x + 16, y, 1, 17, 2);
      rect(x, y + 16, 17, 1, 2);
    }
    // storage slots (9 columns, 1-6 visible rows)
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < 9; c++) slot(STORAGE_GRID_X + c * 18, STORAGE_GRID_Y + r * 18);
    }
    // player inventory (3x9 + hotbar)
    var invY = 30 + rows * 18;
    for (var ir = 0; ir < 3; ir++) {
      for (var ic = 0; ic < 9; ic++) slot(8 + ic * 18, invY + ir * 18);
    }
    for (var hc = 0; hc < 9; hc++) slot(8 + hc * 18, invY + 58);
    if (scrollable) {
      var sx = STORAGE_SCROLLBAR_X, sy = STORAGE_SCROLLBAR_Y, sh = STORAGE_SCROLLBAR_H;
      rect(sx, sy, STORAGE_SCROLLBAR_W, sh, 5);
      rect(sx, sy, STORAGE_SCROLLBAR_W - 1, 1, 6);
      rect(sx, sy, 1, sh - 1, 6);
      rect(sx + STORAGE_SCROLLBAR_W - 1, sy + 1, 1, sh - 1, 2);
      rect(sx + 1, sy + sh - 1, STORAGE_SCROLLBAR_W - 1, 1, 2);
    }
    return encodeIndexedPng(W, H, CRAFTER_GUI_PALETTE, pix);
  }

  // ---------------------------------------------------------------- main generator
  function generateProject(config, wrapper) {
    var errors = validateConfig(config);
    if (errors.length) throw new Error('配置校验失败:\n- ' + errors.join('\n- '));
    if (!wrapper || !wrapper.gradlew || !wrapper.gradlewBat || !wrapper.jar) throw new Error('缺少 Gradle Wrapper 文件');

    var mod = config.mod;
    var ns = mod.id;
    var pkg = mod.package;
    var pkgPath = pkg.replace(/\./g, '/');
    var className = modClassName(ns);
    var clientClassName = className + 'Client';
    var modName = String(mod.name).trim();
    var modVersion = String(mod.version).trim();
    var authors = Array.isArray(mod.authors) ? mod.authors.filter(Boolean) : (mod.authors ? [mod.authors] : []);
    var description = String(mod.description || '');
    var license = String(mod.license || 'All Rights Reserved');
    var items = (config.items || []).map(function (raw) {
      var c = {};
      Object.keys(raw || {}).forEach(function (k) { c[k] = raw[k]; });
      if (Array.isArray(raw && raw.properties)) c.properties = raw.properties.map(function (p) { return p && typeof p === 'object' ? Object.assign({}, p) : p; });
      if (Array.isArray(raw && raw.enchantments)) c.enchantments = raw.enchantments.slice();
      if ((c.kind || 'basic') === 'tool') normalizeToolItem(c);
      else if (c.kind === 'armor') normalizeArmorItem(c);
      return c;
    });
    var blocks = config.blocks || [];
    var mobs = config.mobs || [];
    var recipes = config.recipes || [];
    var container = config.container || null;
    var redstone = config.redstone || null;
    var crop = config.crop || null;
    var altar = config.altar || null;
    var crafters = Array.isArray(config.crafters) ? config.crafters : [];
    var rituals = Array.isArray(config.rituals) ? config.rituals : [];
    var customModels = config.customModels || [];
    var mx = config.mixins || {};
    var ext = vanillaExtra();
    var vanillaMobs = (Array.isArray(config.vanillaMobs) ? config.vanillaMobs : []).map(function (vm) {
      return {
        id: vanillaMobShortId(vm.id),
        health: vm.health === undefined || vm.health === null || vm.health === '' ? null : Number(vm.health),
        behavior: vm.behavior === undefined || vm.behavior === null || vm.behavior === '' ? 'keep' : vm.behavior,
        variant: vm.variant === undefined || vm.variant === null ? '' : String(vm.variant),
        dropsMode: vm.dropsMode === undefined || vm.dropsMode === null || vm.dropsMode === '' ? 'keep' : vm.dropsMode,
        removeItems: (Array.isArray(vm.removeItems) ? vm.removeItems : []).map(function (s) { return canonicalItemId(s); }).filter(Boolean),
        drops: normalizeLootDrops(vm.drops)
      };
    });
    var vanillaRecipes = (Array.isArray(config.vanillaRecipes) ? config.vanillaRecipes : []).map(function (vr) {
      return {
        recipeId: vanillaRecipeKey(vr.recipeId),
        action: vr.action === undefined || vr.action === null || vr.action === '' ? 'disable' : vr.action,
        setResult: !!vr.setResult,
        resultId: canonicalItemId(vr.resultId || ''),
        resultCount: vr.resultCount === undefined || vr.resultCount === null || vr.resultCount === '' ? '' : Number(vr.resultCount),
        replacements: (Array.isArray(vr.replacements) ? vr.replacements : []).filter(function (rp) { return rp && rp.from && rp.to; }).map(function (rp) { return { from: canonicalIngredientRef(rp.from), to: canonicalIngredientRef(rp.to) }; })
      };
    });
    var chestLoot = (Array.isArray(config.chestLoot) ? config.chestLoot : []).map(function (cl) {
      return {
        table: vanillaTableKey(cl.table),
        mode: cl.mode === undefined || cl.mode === null || cl.mode === '' ? 'edit' : cl.mode,
        removeItems: (Array.isArray(cl.removeItems) ? cl.removeItems : []).map(function (s) { return canonicalItemId(s); }).filter(Boolean),
        drops: normalizeLootDrops(cl.drops)
      };
    });
    var hasVanillaRuntime = vanillaMobs.some(function (vm) { return vm.health !== null || vm.behavior !== 'keep' || vm.variant !== ''; });
    var needPassiveMixin = vanillaMobs.some(function (vm) { return vm.behavior === 'passive'; });
    var needMobSelectorMixin = vanillaMobs.some(function (vm) { return vm.behavior === 'hostile' || vm.behavior === 'neutral'; });
    var usedVariantInvokers = {};
    vanillaMobs.forEach(function (vm) {
      if (!vm.variant) return;
      var vMeta = VANILLA_MOB_VARIANTS[vm.id];
      if (vMeta && vMeta.invoker) usedVariantInvokers[vMeta.invoker] = true;
    });

    var cropTextures = [];
    if (crop) {
      cropTextures = crop.textures && crop.textures.length >= 4 ? crop.textures.slice(0, 4) : [crop.texture, crop.texture, crop.texture, crop.texture];
    }
    var seedsId = crop ? (crop.seedsId || (crop.id + '_seeds')) : null;

    var mixinBlockSpeed = !!(mx.blockBreakSpeed && mx.blockBreakSpeed.enabled);
    var mixinStack = !!(mx.itemMaxStack && mx.itemMaxStack.enabled);
    var mixinMobHealth = !!(mx.mobMaxHealth && mx.mobMaxHealth.enabled);
    var mixinNames = [];
    if (mixinBlockSpeed) mixinNames.push('BlockBreakSpeedMixin');
    if (mixinStack) mixinNames.push('ItemMaxStackSizeMixin');
    if (mixinMobHealth) mixinNames.push('MobMaxHealthMixin');
    if (needPassiveMixin) mixinNames.push('MobBehaviorMixin');
    if (needMobSelectorMixin) mixinNames.push('MobTargetSelectorAccessor');
    if (needMobSelectorMixin) mixinNames.push('AttributeMapAccessor');
    Object.keys(usedVariantInvokers).sort().forEach(function (name) { mixinNames.push(name); });
    var hasMixins = mixinNames.length > 0;
    var needsClient = mobs.length > 0 || !!container || crafters.length > 0;
    var needsAW = mobs.some(function (m) { return m.naturalSpawn && m.naturalSpawn.enabled; });

    var tabRefs = [];
    blocks.forEach(function (b) { tabRefs.push('ModBlocks.' + field(b.id) + '_ITEM'); });
    if (container) tabRefs.push('ModBlocks.' + field(container.id) + '_ITEM');
    if (redstone) tabRefs.push('ModBlocks.' + field(redstone.id) + '_ITEM');
    if (altar) tabRefs.push('ModBlocks.' + field(altar.id) + '_ITEM');
    crafters.forEach(function (c) { tabRefs.push('ModBlocks.' + field(c.id) + '_ITEM'); });
    rituals.forEach(function (rt) { tabRefs.push('ModBlocks.' + field(rt.id) + '_ITEM'); });
    items.forEach(function (it) { tabRefs.push('ModItems.' + field(it.id)); });
    if (crop) tabRefs.push('ModItems.' + field(seedsId));
    mobs.forEach(function (m) { if (m.spawnEgg) tabRefs.push('ModEntities.' + field(m.id) + '_SPAWN_EGG'); });
    var hasContent = blocks.length > 0 || items.length > 0 || mobs.length > 0 || !!container || !!redstone || !!crop || !!altar || crafters.length > 0 || rituals.length > 0;

    var files = {};
    function add(path, content) { files[path] = content; }
    function addJson(path, obj) { files[path] = jsonStr(obj); }
    function addBytes(path, b) { if (b) files[path] = toBytes(b); }
    // Cube-rendered special blocks: base texture is the side face; optional front/back/top/bottom overrides fall back to base.
    function writeCubeBlockModel(modelName, baseTexture, faceTextures) {
      var texBase = 'src/main/resources/assets/' + ns + '/textures/block/';
      addBytes(texBase + modelName + '.png', baseTexture);
      var faceHas = {}, anyOverride = false;
      BLOCK_FACE_KEYS.forEach(function (f) {
        var fb = faceTextures && faceTextures[f];
        if (hasBytes(fb)) {
          addBytes(texBase + modelName + '_' + f + '.png', fb);
          faceHas[f] = true;
          anyOverride = true;
        }
      });
      var modelPath = 'src/main/resources/assets/' + ns + '/models/block/' + modelName + '.json';
      if (!anyOverride) {
        addJson(modelPath, { parent: 'minecraft:block/cube_all', textures: { all: ns + ':block/' + modelName } });
        return;
      }
      var baseRef = ns + ':block/' + modelName;
      var textures = {
        particle: baseRef,
        north: baseRef + (faceHas.front ? '_front' : ''),
        south: baseRef + (faceHas.back ? '_back' : ''),
        east: baseRef,
        west: baseRef,
        up: baseRef + (faceHas.top ? '_top' : ''),
        down: baseRef + (faceHas.bottom ? '_bottom' : '')
      };
      addJson(modelPath, { parent: 'minecraft:block/cube', textures: textures });
    }
    // Horizontal facing variants rotate the base (north) model with the player's placement direction.
    function facingBlockstate(modelBase, poweredModel) {
      var variants = {};
      BLOCK_FACINGS.forEach(function (facing) {
        var rot = BLOCK_FACING_Y[facing];
        var plain = { model: ns + ':block/' + modelBase };
        if (rot) plain.y = rot;
        if (poweredModel) {
          variants['facing=' + facing + ',powered=false'] = plain;
          var lit = { model: ns + ':block/' + poweredModel };
          if (rot) lit.y = rot;
          variants['facing=' + facing + ',powered=true'] = lit;
        } else {
          variants['facing=' + facing] = plain;
        }
      });
      return { variants: variants };
    }

    // ---------------- project files
    add('settings.gradle',
      'pluginManagement {\n' +
      '    repositories {\n' +
      '        maven {\n' +
      '            name = "Fabric"\n' +
      '            url = "https://maven.fabricmc.net/"\n' +
      '        }\n' +
      '        mavenCentral()\n' +
      '        gradlePluginPortal()\n' +
      '    }\n' +
      '}\n\n' +
      'rootProject.name = "' + ns + '"\n');
    add('gradle.properties',
      'org.gradle.jvmargs=-Xmx2G\n' +
      'org.gradle.parallel=true\n' +
      'org.gradle.configuration-cache=false\n\n' +
      'minecraft_version=' + MC_VERSION + '\n' +
      'loader_version=' + LOADER_VERSION + '\n' +
      'fabric_api_version=' + FABRIC_API_VERSION + '\n' +
      'loom_version=' + LOOM_VERSION + '\n\n' +
      'mod_version=' + modVersion + '\n' +
      'maven_group=' + pkg + '\n' +
      'archives_base_name=' + ns + '\n');
    var gradle =
      "plugins {\n    id 'net.fabricmc.fabric-loom' version \"${loom_version}\"\n}\n\n" +
      'version = project.mod_version\n' +
      'group = project.maven_group\n\n' +
      'base {\n    archivesName = project.archives_base_name\n}\n\n' +
      'repositories {\n}\n\n' +
      'loom {\n' +
      '    splitEnvironmentSourceSets()\n\n' +
      '    mods {\n' +
      '        "' + ns + '" {\n' +
      '            sourceSet sourceSets.main\n' +
      '            sourceSet sourceSets.client\n' +
      '        }\n' +
      '    }\n' +
      (needsAW ? '\n    accessWidenerPath = file("src/main/resources/' + ns + '.accesswidener")\n' : '') +
      '}\n\n' +
      'dependencies {\n' +
      '    minecraft "com.mojang:minecraft:${project.minecraft_version}"\n' +
      '    implementation "net.fabricmc:fabric-loader:${project.loader_version}"\n' +
      '    implementation "net.fabricmc.fabric-api:fabric-api:${project.fabric_api_version}"\n' +
      '}\n\n' +
      'processResources {\n' +
      '    def version = project.version\n' +
      '    inputs.property "version", version\n\n' +
      '    filesMatching("fabric.mod.json") {\n' +
      '        expand "version": version\n' +
      '    }\n' +
      '}\n\n' +
      'tasks.withType(JavaCompile).configureEach {\n' +
      '    it.options.release = 25\n' +
      '}\n\n' +
      'java {\n' +
      '    sourceCompatibility = JavaVersion.VERSION_25\n' +
      '    targetCompatibility = JavaVersion.VERSION_25\n' +
      '}\n';
    add('build.gradle', gradle);
    add('gradlew', wrapper.gradlew);
    add('gradlew.bat', wrapper.gradlewBat);
    addBytes('gradle/wrapper/gradle-wrapper.jar', wrapper.jar);
    add('gradle/wrapper/gradle-wrapper.properties',
      'distributionBase=GRADLE_USER_HOME\n' +
      'distributionPath=wrapper/dists\n' +
      'distributionUrl=https\\://services.gradle.org/distributions/gradle-' + GRADLE_VERSION + '-bin.zip\n' +
      'networkTimeout=10000\n' +
      'validateDistributionUrl=true\n' +
      'zipStoreBase=GRADLE_USER_HOME\n' +
      'zipStorePath=wrapper/dists\n');
    var jarName = ns + '-' + modVersion + '.jar';
    var buildBat = [
      '@echo off',
      'if "%~1"=="--mcr-utf8" goto mcr_run',
      'set "MCR_CMD=cmd"',
      'if defined ComSpec set "MCR_CMD=%ComSpec%"',
      'chcp 65001 >nul',
      '"%MCR_CMD%" /d /c ""%~f0" --mcr-utf8"',
      'exit /b %errorlevel%',
      '',
      ':mcr_run',
      'chcp 65001 >nul',
      'cd /d "%~dp0"',
      'setlocal EnableExtensions EnableDelayedExpansion',
      'title 一键构建 JAR - ' + ns + ' ' + modVersion,
      'echo ============================================',
      'echo   一键构建模组 JAR  ' + ns + ' ' + modVersion,
      'echo   目标：Minecraft ' + MC_VERSION + ' / Fabric',
      'echo ============================================',
      'echo.',
      'echo [1/3] 检查 JDK 25 ...',
      'set "JAVA_CMD=java"',
      'if defined JAVA_HOME if exist "%JAVA_HOME%\\bin\\java.exe" set "JAVA_CMD=%JAVA_HOME%\\bin\\java.exe"',
      '"%JAVA_CMD%" -version >nul 2>&1',
      'if errorlevel 1 goto nojava',
      'set "JAVA_VER="',
      'if not defined TEMP set "TEMP=."',
      'set "JAVA_VER_FILE=%TEMP%\\mcr-java-version-%RANDOM%-%RANDOM%.txt"',
      '"%JAVA_CMD%" -version >"%JAVA_VER_FILE%" 2>&1',
      'for /f "usebackq tokens=1,2,3" %%a in ("%JAVA_VER_FILE%") do (',
      '  if not defined JAVA_VER if /i "%%b"=="version" set "JAVA_VER=%%~c"',
      ')',
      'del "%JAVA_VER_FILE%" >nul 2>&1',
      'if not defined JAVA_VER goto nojava',
      'set "JAVA_MAJOR="',
      'for /f "tokens=1 delims=.-" %%m in ("!JAVA_VER!") do set "JAVA_MAJOR=%%m"',
      'if not defined JAVA_MAJOR goto nojava',
      'if !JAVA_MAJOR! LSS 25 goto oldjava',
      'echo       检测到 Java !JAVA_VER!，满足要求。',
      'echo.',
      'echo [2/3] 正在执行 Gradle 构建 ...',
      'echo       首次构建需要联网下载 Gradle ' + GRADLE_VERSION + '、Loom ' + LOOM_VERSION + '、Minecraft ' + MC_VERSION + ' 与 Fabric API。',
      'echo       可能需要几分钟，请耐心等待。',
      'echo.',
      'call gradlew.bat build',
      'if errorlevel 1 goto buildfail',
      'echo.',
      'echo [3/3] 收集生成的模组 JAR ...',
      'set "JAR_NAME=' + jarName + '"',
      'if not exist "build\\libs\\!JAR_NAME!" goto nojar',
      'if not exist "output" mkdir "output"',
      'copy /y "build\\libs\\!JAR_NAME!" "output\\!JAR_NAME!" >nul',
      'if errorlevel 1 goto copyfail',
      'echo.',
      'echo ============================================',
      'echo   构建成功',
      'echo   JAR 位置："%CD%\\output\\!JAR_NAME!"',
      'echo   请将 JAR 与 Fabric API 放入 Minecraft ' + MC_VERSION + ' 的 mods 文件夹。',
      'echo ============================================',
      'echo.',
      'pause',
      'exit /b 0',
      '',
      ':nojava',
      'echo.',
      'echo [错误] 未找到可用的 Java。',
      'echo        请安装 JDK 25，并把 JAVA_HOME 指向 JDK 25 或将其 bin 目录加入 PATH。',
      'goto failend',
      '',
      ':oldjava',
      'echo.',
      'echo [错误] 检测到 Java !JAVA_VER!，本项目需要 JDK 25 或更高版本。',
      'echo        请安装 JDK 25，并把 JAVA_HOME 指向 JDK 25 或将其 bin 目录加入 PATH。',
      'goto failend',
      '',
      ':buildfail',
      'echo.',
      'echo [错误] Gradle 构建失败，请查看上方日志。',
      'goto failend',
      '',
      ':nojar',
      'echo.',
      'echo [错误] 未找到 build\\libs\\!JAR_NAME!，请查看上方日志。',
      'goto failend',
      '',
      ':copyfail',
      'echo.',
      'echo [错误] 复制 JAR 到 output 目录失败。',
      'goto failend',
      '',
      ':failend',
      'echo.',
      'pause',
      'exit /b 1'
    ].join('\r\n') + '\r\n';
    add('build-jar.bat', buildBat);
    var buildSh = [
      '#!/usr/bin/env sh',
      'set -e',
      'cd "$(dirname "$0")"',
      '',
      'echo "============================================"',
      'echo "  一键构建模组 JAR  ' + ns + ' ' + modVersion + '"',
      'echo "  目标：Minecraft ' + MC_VERSION + ' / Fabric"',
      'echo "============================================"',
      'echo',
      'echo "[1/3] 检查 JDK 25 ..."',
      'JAVA_CMD="java"',
      'if [ -n "$JAVA_HOME" ] && [ -x "$JAVA_HOME/bin/java" ]; then',
      '  JAVA_CMD="$JAVA_HOME/bin/java"',
      'fi',
      'if [ ! -x "$JAVA_CMD" ] && ! command -v "$JAVA_CMD" >/dev/null 2>&1; then',
      '  echo "[错误] 未找到可用的 Java。"',
      '  echo "       请安装 JDK 25，并把 JAVA_HOME 指向 JDK 25 或将其 bin 目录加入 PATH。"',
      '  exit 1',
      'fi',
      'JAVA_VER="$("$JAVA_CMD" -version 2>&1 | awk -F\'"\' \'/version/ {print $2; exit}\')"',
      'if [ -z "$JAVA_VER" ]; then',
      '  echo "[错误] 无法识别 Java 版本，请确认已安装 JDK 25。"',
      '  exit 1',
      'fi',
      'JAVA_MAJOR="${JAVA_VER%%.*}"',
      'JAVA_MAJOR="${JAVA_MAJOR%%-*}"',
      'case "$JAVA_MAJOR" in',
      '  \'\'|*[!0-9]*)',
      '    echo "[错误] 无法识别 Java 版本：$JAVA_VER，本项目需要 JDK 25 或更高版本。"',
      '    exit 1 ;;',
      'esac',
      'if [ "$JAVA_MAJOR" -lt 25 ]; then',
      '  echo "[错误] 检测到 Java $JAVA_VER，本项目需要 JDK 25 或更高版本。"',
      '  echo "       请安装 JDK 25，并把 JAVA_HOME 指向 JDK 25 或将其 bin 目录加入 PATH。"',
      '  exit 1',
      'fi',
      'echo "      检测到 Java $JAVA_VER，满足要求。"',
      'echo',
      'echo "[2/3] 正在执行 Gradle 构建 ..."',
      'echo "      首次构建需要联网下载 Gradle ' + GRADLE_VERSION + '、Loom ' + LOOM_VERSION + '、Minecraft ' + MC_VERSION + ' 与 Fabric API。"',
      'echo "      可能需要几分钟，请耐心等待。"',
      'echo',
      'chmod +x ./gradlew 2>/dev/null || true',
      'if ! ./gradlew build; then',
      '  echo',
      '  echo "[错误] Gradle 构建失败，请查看上方日志。"',
      '  exit 1',
      'fi',
      'echo',
      'echo "[3/3] 收集生成的模组 JAR ..."',
      'JAR_NAME="' + jarName + '"',
      'if [ ! -f "build/libs/$JAR_NAME" ]; then',
      '  echo "[错误] 未找到 build/libs/$JAR_NAME，请查看上方日志。"',
      '  exit 1',
      'fi',
      'mkdir -p output',
      'cp -f "build/libs/$JAR_NAME" "output/$JAR_NAME"',
      'echo',
      'echo "============================================"',
      'echo "  构建成功"',
      'echo "  JAR 位置：$(pwd)/output/$JAR_NAME"',
      'echo "  请将 JAR 与 Fabric API 放入 Minecraft ' + MC_VERSION + ' 的 mods 文件夹。"',
      'echo "============================================"'
    ].join('\n') + '\n';
    add('build-jar.sh', buildSh);
    add('build-jar.command', [
      '#!/usr/bin/env sh',
      'cd "$(dirname "$0")" || exit 1',
      'exec sh ./build-jar.sh'
    ].join('\n') + '\n');
    add('.gitignore', 'build/\n.gradle/\nrun/\n.idea/\n*.iml\nout/\noutput/\n');
    add('README.md',
      '# ' + modName + '\n\n' +
      'Minecraft **' + MC_VERSION + '** / Fabric mod (Loader ' + LOADER_VERSION + ', Fabric API ' + FABRIC_API_VERSION + ').\n\n' +
      '## 一键构建 JAR（推荐）\n\n' +
      '需要 **JDK 25**（`java` 在 PATH 中，或 `JAVA_HOME` 指向 JDK 25）。首次构建需要联网下载 Gradle ' + GRADLE_VERSION + '、Loom ' + LOOM_VERSION + '、Minecraft ' + MC_VERSION + ' 与 Fabric API，可能需要几分钟；依赖会缓存在本机，后续构建更快。\n\n' +
      '- Windows：双击 `build-jar.bat`\n' +
      '- macOS：双击 `build-jar.command`\n' +
      '- macOS / Linux 终端：运行 `./build-jar.sh`\n\n' +
      '脚本会检查 Java 版本并调用 Gradle 构建，成功后把可安装的 JAR 复制到 `output/' + jarName + '`。\n\n' +
      '## 手动构建\n\n' +
      '- Windows: `gradlew.bat build`\n' +
      '- macOS / Linux: `./gradlew build`\n\n' +
      '生成的模组位于 `build/libs/' + jarName + '`，将其放入 `.minecraft/mods`（需安装 Fabric API）。\n');

    // ---------------- fabric.mod.json
    var fmj = {
      schemaVersion: 1,
      id: ns,
      version: '${version}',
      name: modName,
      description: description,
      authors: authors,
      license: license,
      environment: '*',
      entrypoints: { main: [pkg + '.' + className] },
      depends: { fabricloader: '>=' + LOADER_VERSION, minecraft: '~' + MC_VERSION, java: '>=25', 'fabric-api': '*' }
    };
    if (needsClient) fmj.entrypoints.client = [pkg + '.client.' + clientClassName];
    if (mod.icon) {
      fmj.icon = 'assets/' + ns + '/icon.png';
      addBytes('src/main/resources/assets/' + ns + '/icon.png', mod.icon);
    }
    if (hasMixins) fmj.mixins = [ns + '.mixins.json'];
    if (needsAW) fmj.accessWidener = ns + '.accesswidener';
    addJson('src/main/resources/fabric.mod.json', fmj);

    if (hasMixins) {
      addJson('src/main/resources/' + ns + '.mixins.json', {
        required: true,
        package: pkg + '.mixin',
        compatibilityLevel: 'JAVA_25',
        mixins: mixinNames,
        injectors: { defaultRequire: 1 },
        overwrites: { requireAnnotations: true }
      });
    }
    if (needsAW) {
      add('src/main/resources/' + ns + '.accesswidener',
        'accessWidener v2 official\n' +
        'accessible method net/minecraft/world/entity/SpawnPlacements register (Lnet/minecraft/world/entity/EntityType;Lnet/minecraft/world/entity/SpawnPlacementType;Lnet/minecraft/world/level/levelgen/Heightmap$Types;Lnet/minecraft/world/entity/SpawnPlacements$SpawnPredicate;)V\n');
    }

    // ---------------- lang
    var lang = {};
    lang['itemGroup.' + ns + '.tab'] = modName;
    if (container) {
      lang['block.' + ns + '.' + container.id] = container.name;
      lang['item.' + ns + '.' + container.id] = container.name;
      lang['container.' + ns + '.' + container.id] = container.name;
    }
    if (redstone) {
      lang['block.' + ns + '.' + redstone.id] = redstone.name;
      lang['item.' + ns + '.' + redstone.id] = redstone.name;
    }
    if (altar) {
      lang['block.' + ns + '.' + altar.id] = altar.name;
      lang['item.' + ns + '.' + altar.id] = altar.name;
    }
    if (crop) {
      lang['block.' + ns + '.' + crop.id] = crop.name;
      lang['item.' + ns + '.' + seedsId] = crop.seedsName;
    }
    crafters.forEach(function (c) {
      lang['block.' + ns + '.' + c.id] = c.name;
      lang['item.' + ns + '.' + c.id] = c.name;
      lang['container.' + ns + '.' + c.id] = c.name;
    });
    rituals.forEach(function (rt) {
      lang['block.' + ns + '.' + rt.id] = rt.name;
      lang['item.' + ns + '.' + rt.id] = rt.name;
    });

    var tags = { 'mineable/pickaxe': [], 'mineable/axe': [], 'mineable/shovel': [], 'mineable/hoe': [], needs_stone_tool: [], needs_iron_tool: [], needs_diamond_tool: [] };
    var blockSoundsImport = true;

    // ---------------- items
    var itemBody = [];
    var itemFields = [];
    var itemTags = {};
    var hasToolItems = false;
    var hasArmorItems = false;
    var needModToolItemClass = false;
    var needModTridentToolItemClass = false;
    function addItemTag(tag, id) {
      if (!itemTags[tag]) itemTags[tag] = [];
      if (itemTags[tag].indexOf(id) < 0) itemTags[tag].push(id);
    }
    function simpleItemModel(id, parent) {
      addJson('src/main/resources/assets/' + ns + '/items/' + id + '.json', { model: { type: 'minecraft:model', model: ns + ':item/' + id } });
      addJson('src/main/resources/assets/' + ns + '/models/item/' + id + '.json', { parent: parent, textures: { layer0: ns + ':item/' + id } });
    }
    function specialTransformation() {
      return {
        left_rotation: [0.0, 0.0, 0.0, 1.0],
        right_rotation: [0.0, 0.0, 0.0, 1.0],
        scale: [1.0, -1.0, -1.0],
        translation: [0.0, 0.0, 0.0]
      };
    }
    function shieldItemModel(id) {
      addJson('src/main/resources/assets/' + ns + '/models/item/' + id + '.json', { parent: 'minecraft:item/generated', textures: { layer0: ns + ':item/' + id } });
      addJson('src/main/resources/assets/' + ns + '/items/' + id + '.json', {
        model: {
          type: 'minecraft:condition',
          property: 'minecraft:using_item',
          on_false: { type: 'minecraft:model', model: ns + ':item/' + id },
          on_true: { type: 'minecraft:special', base: 'minecraft:item/shield_blocking', model: { type: 'minecraft:shield' } },
          transformation: specialTransformation()
        }
      });
    }
    function spearItemModel(id) {
      addJson('src/main/resources/assets/' + ns + '/models/item/' + id + '.json', { parent: 'minecraft:item/generated', textures: { layer0: ns + ':item/' + id } });
      addJson('src/main/resources/assets/' + ns + '/models/item/' + id + '_in_hand.json', { parent: 'minecraft:item/spear_in_hand', textures: { layer0: ns + ':item/' + id } });
      addJson('src/main/resources/assets/' + ns + '/items/' + id + '.json', {
        model: {
          type: 'minecraft:select',
          property: 'minecraft:display_context',
          cases: [{ when: ['gui', 'ground', 'fixed', 'on_shelf'], model: { type: 'minecraft:model', model: ns + ':item/' + id } }],
          fallback: { type: 'minecraft:model', model: ns + ':item/' + id + '_in_hand' }
        },
        swap_animation_scale: 1.95
      });
    }
    function tridentItemModel(id) {
      addJson('src/main/resources/assets/' + ns + '/models/item/' + id + '.json', { parent: 'minecraft:item/handheld', textures: { layer0: ns + ':item/' + id } });
      addJson('src/main/resources/assets/' + ns + '/items/' + id + '.json', {
        model: {
          type: 'minecraft:select',
          property: 'minecraft:display_context',
          cases: [{ when: ['gui', 'ground', 'fixed', 'on_shelf'], model: { type: 'minecraft:model', model: ns + ':item/' + id } }],
          fallback: {
            type: 'minecraft:condition',
            property: 'minecraft:using_item',
            on_false: { type: 'minecraft:special', base: 'minecraft:item/trident_in_hand', model: { type: 'minecraft:trident' } },
            on_true: { type: 'minecraft:special', base: 'minecraft:item/trident_throwing', model: { type: 'minecraft:trident' } },
            transformation: specialTransformation()
          }
        }
      });
    }
    function toolRulesJava(byType) {
      var rules = [];
      if (byType.pickaxe) {
        var ti = HARVEST_TIERS[byType.pickaxe.harvestTier] || HARVEST_TIERS.diamond;
        rules.push('Tool.Rule.deniesDrops(blocks.getOrThrow(BlockTags.' + ti.tag + '))');
        rules.push('Tool.Rule.minesAndDrops(blocks.getOrThrow(BlockTags.MINEABLE_WITH_PICKAXE), ' + jf(ti.speed) + ')');
      }
      if (byType.axe) rules.push('Tool.Rule.minesAndDrops(blocks.getOrThrow(BlockTags.MINEABLE_WITH_AXE), ' + jf(EXTRA_TOOL_SPEED) + ')');
      if (byType.shovel) rules.push('Tool.Rule.minesAndDrops(blocks.getOrThrow(BlockTags.MINEABLE_WITH_SHOVEL), ' + jf(EXTRA_TOOL_SPEED) + ')');
      if (byType.hoe) rules.push('Tool.Rule.minesAndDrops(blocks.getOrThrow(BlockTags.MINEABLE_WITH_HOE), ' + jf(EXTRA_TOOL_SPEED) + ')');
      if (byType.sword) {
        rules.push('Tool.Rule.minesAndDrops(HolderSet.direct(blocks.getOrThrow(BlockItemIds.COBWEB.block())), 15.0F)');
        rules.push('Tool.Rule.overrideSpeed(blocks.getOrThrow(BlockTags.SWORD_INSTANTLY_MINES), Float.MAX_VALUE)');
        rules.push('Tool.Rule.overrideSpeed(blocks.getOrThrow(BlockTags.SWORD_EFFICIENT), 1.5F)');
      }
      return '        props.delayedComponent(DataComponents.TOOL, blocks -> new Tool(List.of(' + rules.join(', ') + '), 1.0F, 1, true));';
    }
    items.forEach(function (it) {
      var kind = it.kind || 'basic';
      var fid = field(it.id);
      itemFields.push('    public static Item ' + fid + ';');
      addBytes('src/main/resources/assets/' + ns + '/textures/item/' + it.id + '.png', it.texture);
      lang['item.' + ns + '.' + it.id] = it.name;
      var rarity = RARITIES[it.rarity || 'common'];

      if (kind === 'tool') {
        hasToolItems = true;
        var byType = {};
        (it.properties || []).forEach(function (p) { byType[p.type] = p; });
        var durability = toolDurability(it);
        var ad = toolNumber(it.attackDamage, 4);
        var as = toolNumber(it.attackSpeed, -2.4);
        var weaponDisable = (byType.axe && byType.axe.disableShield) ? 5.0 : 0.0;
        var lines = [];
        lines.push('        props = props("' + it.id + '");');
        if (rarity) lines.push('        props.rarity(Rarity.' + rarity + ');');
        if (it.fireproof) lines.push('        props.fireResistant();');
        if (byType.shield) {
          shieldItemModel(it.id);
          lines.push('        props.durability(' + durability + ');');
          if (it.unbreakable) lines.push('        props.component(DataComponents.UNBREAKABLE, Unit.INSTANCE);');
          lines.push('        props.enchantable(10);');
          lines.push('        props.attributes(toolAttributes(' + jd(ad) + ', ' + jd(as) + '));');
          lines.push('        props.component(DataComponents.WEAPON, new Weapon(1, 0.0F));');
          lines.push('        props.component(DataComponents.BANNER_PATTERNS, BannerPatternLayers.EMPTY);');
          lines.push('        props.repairable(ItemTags.WOODEN_TOOL_MATERIALS);');
          lines.push('        props.equippableUnswappable(EquipmentSlot.OFFHAND);');
          lines.push('        props.dispensed(DispenseBehaviorIds.EQUIPMENT);');
          lines.push('        props.delayedComponent(DataComponents.BLOCKS_ATTACKS, lookup -> new BlocksAttacks(0.25F, 1.0F, List.of(new BlocksAttacks.DamageReduction(90.0F, Optional.empty(), 0.0F, 1.0F)), new BlocksAttacks.ItemDamageFunction(3.0F, 1.0F, 1.0F), Optional.of(lookup.getOrThrow(DamageTypeTags.BYPASSES_SHIELD)), Optional.of(SoundEvents.SHIELD_BLOCK), Optional.of(SoundEvents.SHIELD_BREAK)));');
          lines.push('        props.component(DataComponents.BREAK_SOUND, SoundEvents.SHIELD_BREAK);');
          lines.forEach(function (l) { itemBody.push(l); });
          itemBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.ITEM, key("' + it.id + '"), new ShieldItem(props));');
        } else if (byType.spear) {
          spearItemModel(it.id);
          lines.push('        props.spear(ToolMaterial.DIAMOND, ' + SPEAR_PRESET.map(jf).join(', ') + ');');
          lines.push('        props.durability(' + durability + ');');
          if (it.unbreakable) lines.push('        props.component(DataComponents.UNBREAKABLE, Unit.INSTANCE);');
          lines.push('        props.enchantable(10);');
          lines.push('        props.attributes(toolAttributes(' + jd(ad) + ', ' + jd(as) + '));');
          lines.push('        props.component(DataComponents.WEAPON, new Weapon(1, 0.0F));');
          lines.forEach(function (l) { itemBody.push(l); });
          itemBody.push('        ' + fid + ' = register("' + it.id + '", props);');
        } else if (byType.shears) {
          simpleItemModel(it.id, 'minecraft:item/generated');
          lines.push('        props.durability(' + durability + ');');
          if (it.unbreakable) lines.push('        props.component(DataComponents.UNBREAKABLE, Unit.INSTANCE);');
          lines.push('        props.enchantable(10);');
          lines.push('        props.attributes(toolAttributes(' + jd(ad) + ', ' + jd(as) + '));');
          lines.push('        props.component(DataComponents.WEAPON, new Weapon(1, 0.0F));');
          lines.push('        props.delayedComponent(DataComponents.TOOL, ShearsItem::createToolProperties);');
          lines.push('        props.dispensed(DispenseBehaviorIds.SHEARS);');
          lines.forEach(function (l) { itemBody.push(l); });
          itemBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.ITEM, key("' + it.id + '"), new ShearsItem(props));');
        } else {
          var tridentThrow = !!(byType.sword && byType.sword.tridentThrow);
          var transformKeys = [];
          if (byType.axe) transformKeys.push('BlockTransformers.AXE');
          if (byType.shovel && byType.shovel.flattenGrass) transformKeys.push('BlockTransformers.SHOVEL');
          if (byType.hoe && byType.hoe.tillSoil) transformKeys.push('BlockTransformers.HOE');
          if (tridentThrow) tridentItemModel(it.id);
          else simpleItemModel(it.id, 'minecraft:item/handheld');
          lines.push('        props.durability(' + durability + ');');
          if (it.unbreakable) lines.push('        props.component(DataComponents.UNBREAKABLE, Unit.INSTANCE);');
          lines.push('        props.enchantable(10);');
          lines.push('        props.attributes(toolAttributes(' + jd(ad) + ', ' + jd(as) + '));');
          lines.push('        props.component(DataComponents.WEAPON, new Weapon(1, ' + jf(weaponDisable) + '));');
          lines.push(toolRulesJava(byType));
          lines.forEach(function (l) { itemBody.push(l); });
          if (tridentThrow && transformKeys.length) {
            needModToolItemClass = true;
            needModTridentToolItemClass = true;
            itemBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.ITEM, key("' + it.id + '"), new ModTridentToolItem(props, List.of(' + transformKeys.join(', ') + ')));');
          } else if (tridentThrow) {
            itemBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.ITEM, key("' + it.id + '"), new TridentItem(props));');
          } else if (transformKeys.length) {
            needModToolItemClass = true;
            itemBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.ITEM, key("' + it.id + '"), new ModToolItem(props, List.of(' + transformKeys.join(', ') + ')));');
          } else {
            itemBody.push('        ' + fid + ' = register("' + it.id + '", props);');
          }
        }
        if (byType.sword && byType.sword.sweep) addItemTag('swords', ns + ':' + it.id);
        (it.enchantments || []).forEach(function (eid) {
          var edef = TOOL_ENCH_MAP[eid];
          if (edef) addItemTag(edef.tag, ns + ':' + it.id);
        });
        DEFAULT_CURSE_TAGS.forEach(function (tag) { addItemTag(tag, ns + ':' + it.id); });
        return;
      }

      simpleItemModel(it.id, 'minecraft:item/generated');
      itemBody.push('        props = props("' + it.id + '");');
      if (kind === 'basic' || kind === 'food') {
        itemBody.push('        props.stacksTo(' + clamp(ji(it.stackSize, 64), 1, 64) + ');');
        if (rarity) itemBody.push('        props.rarity(Rarity.' + rarity + ');');
        if (it.fireproof) itemBody.push('        props.fireResistant();');
      }
      if (kind === 'food') {
        var eatSec = Number(it.eatSeconds) > 0 ? Number(it.eatSeconds) : 1.6;
        var consume = '.consumeSeconds(' + jf(eatSec) + ').animation(ItemUseAnimation.EAT)';
        (it.effects || []).forEach(function (ef) {
          var fx = MOB_EFFECTS[ef.effect] || 'REGENERATION';
          var ticks = Math.max(1, Math.round(Number(ef.duration || 5) * 20));
          var amp = clamp(ji(ef.amplifier, 0), 0, 4);
          var prob = ef.probability === undefined ? 1 : clamp(Number(ef.probability), 0, 1);
          consume += '.onConsume(new ApplyStatusEffectsConsumeEffect(new MobEffectInstance(MobEffects.' + fx + ', ' + ticks + ', ' + amp + '), ' + jf(prob) + '))';
        });
        itemBody.push('        props.food(new FoodProperties(' + clamp(ji(it.nutrition, 4), 0, 20) + ', ' + jf(Math.max(0, Number(it.saturation || 0))) + ', ' + (it.alwaysEat ? 'true' : 'false') + '), Consumables.defaultFood()' + consume + '.build());');
      } else if (kind === 'armor') {
        hasArmorItems = true;
        if (rarity) itemBody.push('        props.rarity(Rarity.' + rarity + ');');
        if (it.fireproof) itemBody.push('        props.fireResistant();');
        var am = ARMOR_MATERIALS[it.armorMaterial] || 'IRON';
        var slot = ARMOR_SLOTS[it.slot] || 'HELMET';
        var armorDurability = toolDurability(it);
        itemBody.push('        props.humanoidArmor(armorMaterial(ArmorMaterials.' + am + ', "' + it.id + '"), ArmorType.' + slot + ');');
        itemBody.push('        props.durability(' + armorDurability + ');');
        if (it.unbreakable) itemBody.push('        props.component(DataComponents.UNBREAKABLE, Unit.INSTANCE);');
        itemBody.push('        props.enchantable(10);');
        (it.enchantments || []).forEach(function (eid) {
          var edef = ARMOR_ENCH_MAP[eid];
          if (edef) addItemTag(edef.tag, ns + ':' + it.id);
        });
        DEFAULT_CURSE_TAGS.forEach(function (tag) { addItemTag(tag, ns + ':' + it.id); });
        var layerKey = it.slot === 'leggings' ? 'humanoid_leggings' : 'humanoid';
        var equipmentLayers = {};
        equipmentLayers[layerKey] = [{ texture: ns + ':' + it.id }];
        addJson('src/main/resources/assets/' + ns + '/equipment/' + it.id + '.json', { layers: equipmentLayers });
        addBytes('src/main/resources/assets/' + ns + '/textures/entity/equipment/' + layerKey + '/' + it.id + '.png', it.wornTexture);
      }
      itemBody.push('        ' + fid + ' = register("' + it.id + '", props);');
    });
    Object.keys(itemTags).forEach(function (tag) {
      var arr = itemTags[tag];
      if (arr && arr.length) addJson('src/main/resources/data/minecraft/tags/item/' + tag + '.json', { values: arr });
    });

    var seedsField = null;
    if (crop) {
      seedsField = field(seedsId);
      itemFields.push('    public static BlockItem ' + seedsField + ';');
      addBytes('src/main/resources/assets/' + ns + '/textures/block/' + crop.id + '_stage0.png', cropTextures[0]);
      addBytes('src/main/resources/assets/' + ns + '/textures/block/' + crop.id + '_stage1.png', cropTextures[1]);
      addBytes('src/main/resources/assets/' + ns + '/textures/block/' + crop.id + '_stage2.png', cropTextures[2]);
      addBytes('src/main/resources/assets/' + ns + '/textures/block/' + crop.id + '_stage3.png', cropTextures[3]);
      addJson('src/main/resources/assets/' + ns + '/items/' + seedsId + '.json', { model: { type: 'minecraft:model', model: ns + ':item/' + seedsId } });
      addBytes('src/main/resources/assets/' + ns + '/textures/item/' + seedsId + '.png', crop.seedsTexture);
      addJson('src/main/resources/assets/' + ns + '/models/item/' + seedsId + '.json', { parent: 'minecraft:item/generated', textures: { layer0: ns + ':item/' + seedsId } });
      lang['item.' + ns + '.' + seedsId] = crop.seedsName;
      itemBody.push('        ' + seedsField + ' = registerSeeds("' + seedsId + '", ModBlocks.' + field(crop.id) + ');');
    }

    // ---------------- blocks (regular)
    var blockFields = [];
    var blockBody = [];
    var blockInnerClassNeeded = {};
    var worldgenEntries = [];

    function propsExpr(id, o) {
      var s = 'BlockBehaviour.Properties.of().setId(blockKey("' + id + '")).strength(' + jf(o.hardness) + ', ' + jf(o.resistance) + ').sound(BlockSoundSets.' + (SOUND_SETS[o.sound] || 'STONE') + ')';
      (o.extra || []).forEach(function (e) { s += '.' + e; });
      if (o.light > 0) s += '.lightLevel(state -> ' + clamp(ji(o.light), 0, 15) + ')';
      if (o.requiresTool) s += '.requiresCorrectToolForDrops()';
      return s;
    }

    blocks.forEach(function (b) {
      var fid = field(b.id);
      var shape = b.shape || 'cube_all';
      var hardness = Math.max(0, Number(b.hardness === undefined ? 3.0 : b.hardness));
      var resistance = Math.max(0, Number(b.resistance === undefined ? hardness : b.resistance));
      var light = ji(b.light, 0);
      var sound = b.sound || 'stone';
      var extra = shape === 'cross' ? ['noCollision()', 'noOcclusion()'] : [];
      var props = propsExpr(b.id, { hardness: hardness, resistance: resistance, sound: sound, light: light, requiresTool: !!b.requiresTool, extra: extra });
      blockFields.push('    public static Block ' + fid + ';');
      blockFields.push('    public static BlockItem ' + fid + '_ITEM;');
      addBytes('src/main/resources/assets/' + ns + '/textures/block/' + b.id + '.png', b.texture);
      lang['block.' + ns + '.' + b.id] = b.name;
      lang['item.' + ns + '.' + b.id] = b.name;

      if (shape === 'cube_all') {
        addJson('src/main/resources/assets/' + ns + '/blockstates/' + b.id + '.json', { variants: { '': { model: ns + ':block/' + b.id } } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '.json', { parent: 'minecraft:block/cube_all', textures: { all: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/items/' + b.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + b.id } });
        blockBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + b.id + '"), new Block(' + props + '));');
      } else if (shape === 'cross') {
        addJson('src/main/resources/assets/' + ns + '/blockstates/' + b.id + '.json', { variants: { '': { model: ns + ':block/' + b.id } } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '.json', { parent: 'minecraft:block/cross', textures: { cross: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/models/item/' + b.id + '.json', { parent: 'minecraft:item/generated', textures: { layer0: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/items/' + b.id + '.json', { model: { type: 'minecraft:model', model: ns + ':item/' + b.id } });
        blockBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + b.id + '"), new Block(' + props + '));');
      } else if (shape === 'slab') {
        addJson('src/main/resources/assets/' + ns + '/blockstates/' + b.id + '.json', {
          variants: {
            'type=bottom': { model: ns + ':block/' + b.id },
            'type=top': { model: ns + ':block/' + b.id + '_top' },
            'type=double': { model: ns + ':block/' + b.id + '_double' }
          }
        });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '.json', { parent: 'minecraft:block/slab', textures: { bottom: ns + ':block/' + b.id, side: ns + ':block/' + b.id, top: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '_top.json', { parent: 'minecraft:block/slab_top', textures: { bottom: ns + ':block/' + b.id, side: ns + ':block/' + b.id, top: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '_double.json', { parent: 'minecraft:block/cube_all', textures: { all: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/items/' + b.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + b.id } });
        blockBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + b.id + '"), new SlabBlock(' + props + '));');
      } else if (shape === 'stairs') {
        addJson('src/main/resources/assets/' + ns + '/blockstates/' + b.id + '.json', stairsBlockstate(ns, b.id));
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '.json', { parent: 'minecraft:block/stairs', textures: { bottom: ns + ':block/' + b.id, side: ns + ':block/' + b.id, top: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '_inner.json', { parent: 'minecraft:block/inner_stairs', textures: { bottom: ns + ':block/' + b.id, side: ns + ':block/' + b.id, top: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/models/block/' + b.id + '_outer.json', { parent: 'minecraft:block/outer_stairs', textures: { bottom: ns + ':block/' + b.id, side: ns + ':block/' + b.id, top: ns + ':block/' + b.id } });
        addJson('src/main/resources/assets/' + ns + '/items/' + b.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + b.id } });
        blockBody.push('        ' + fid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + b.id + '"), new ModStairsBlock(Blocks.STONE.defaultBlockState(), ' + props + ', ' + jf(resistance) + '));');
      }
      blockBody.push('        ' + fid + '_ITEM = registerBlockItem("' + b.id + '", ' + fid + ');');

      // loot
      var dr = b.drops || { mode: 'self' };
      var dropMode = dr.mode || 'self';
      var dropItem = dropMode === 'self' ? ns + ':' + b.id : (dropMode === 'item' ? dr.item : null);
      var dropCount = clamp(ji(dr.count, 1), 1, 64);
      if (shape === 'slab') {
        if (dropMode === 'none') {
          addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + b.id + '.json', { type: 'minecraft:block', pools: [], random_sequence: ns + ':blocks/' + b.id });
        } else {
          var slabModifier = [];
          if (dropCount > 1) slabModifier.push({ type: 'minecraft:set_count', count: dropCount });
          slabModifier.push({ type: 'minecraft:set_count', condition: { type: 'minecraft:match_block', blocks: ns + ':' + b.id, state: { type: 'double' } }, count: dropCount * 2 });
          slabModifier.push({ type: 'minecraft:explosion_decay' });
          addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + b.id + '.json', {
            type: 'minecraft:block',
            pools: [{
              entries: [{
                type: 'minecraft:item',
                modifier: slabModifier,
                name: dropItem
              }],
              rolls: 1
            }],
            random_sequence: ns + ':blocks/' + b.id
          });
        }
      } else if (dropMode === 'none') {
        addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + b.id + '.json', { type: 'minecraft:block', pools: [], random_sequence: ns + ':blocks/' + b.id });
      } else {
        var entry = { type: 'minecraft:item', name: dropItem };
        if (dropCount > 1) entry.modifier = [{ type: 'minecraft:set_count', count: dropCount }];
        addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + b.id + '.json', {
          type: 'minecraft:block',
          pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [entry], rolls: 1 }],
          random_sequence: ns + ':blocks/' + b.id
        });
      }

      if (b.toolType && tags['mineable/' + b.toolType]) tags['mineable/' + b.toolType].push(ns + ':' + b.id);
      if (b.tier === 'stone') tags.needs_stone_tool.push(ns + ':' + b.id);
      if (b.tier === 'iron') tags.needs_iron_tool.push(ns + ':' + b.id);
      if (b.tier === 'diamond') tags.needs_diamond_tool.push(ns + ':' + b.id);

      // natural worldgen (ore vein) — only when explicitly enabled and shape is a full cube
      var wg = b.naturalGeneration;
      if (wg && wg.enabled && shape === 'cube_all') {
        var wgDim = VANILLA_DIMENSIONS[wg.dimension] ? wg.dimension : 'overworld';
        var wgLim = VANILLA_DIMENSIONS[wgDim];
        var wgSize = clamp(strictInt(wg.veinSize, 9), 1, 64);
        var wgCount = clamp(strictInt(wg.veinsPerChunk, 4), 1, 100);
        var wgMin = clamp(strictInt(wg.minY, wgLim.minY), wgLim.minY, wgLim.maxY);
        var wgMax = clamp(strictInt(wg.maxY, wgLim.maxY), wgLim.minY, wgLim.maxY);
        if (wgMin > wgMax) { var wgTmp = wgMin; wgMin = wgMax; wgMax = wgTmp; }
        var wgDiscardRaw = wg.discardChance === undefined || wg.discardChance === null || wg.discardChance === '' ? 0 : Number(wg.discardChance);
        var wgDiscard = isFinite(wgDiscardRaw) ? clamp(wgDiscardRaw, 0, 1) : 0;
        var wgState = ns + ':' + b.id;
        var wgTargets = [];
        if (wgDim === 'overworld') {
          wgTargets.push({ state: wgState, target: { predicate_type: 'minecraft:tag_match', tag: 'minecraft:stone_ore_replaceables' } });
          wgTargets.push({ state: wgState, target: { predicate_type: 'minecraft:tag_match', tag: 'minecraft:deepslate_ore_replaceables' } });
        } else if (wgDim === 'nether') {
          wgTargets.push({ state: wgState, target: { predicate_type: 'minecraft:tag_match', tag: 'minecraft:base_stone_nether' } });
        } else {
          wgTargets.push({ state: wgState, target: { predicate_type: 'minecraft:block_match', block: 'minecraft:end_stone' } });
        }
        addJson('src/main/resources/data/' + ns + '/worldgen/feature/' + b.id + '.json', {
          type: 'minecraft:ore',
          discard_chance_on_air_exposure: wgDiscard,
          size: wgSize,
          targets: wgTargets
        });
        addJson('src/main/resources/data/' + ns + '/worldgen/placed_feature/' + b.id + '.json', {
          feature: ns + ':' + b.id,
          placement: [
            { type: 'minecraft:count', count: wgCount },
            { type: 'minecraft:in_square' },
            { type: 'minecraft:height_range', height: { type: 'minecraft:uniform', min_inclusive: { absolute: wgMin }, max_inclusive: { absolute: wgMax } } },
            { type: 'minecraft:biome' }
          ]
        });
        worldgenEntries.push({ id: b.id, dimension: wgDim });
      }
    });

    // ---------------- container
    if (container) {
      var cfid = field(container.id);
      blockFields.push('    public static Block ' + cfid + ';');
      blockFields.push('    public static BlockItem ' + cfid + '_ITEM;');
      writeCubeBlockModel(container.id, container.texture, container.faceTextures);
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + container.id + '.json', facingBlockstate(container.id));
      addJson('src/main/resources/assets/' + ns + '/items/' + container.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + container.id } });
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + container.id + '.json', {
        type: 'minecraft:block',
        pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [{ type: 'minecraft:item', name: ns + ':' + container.id }], rolls: 1 }],
        random_sequence: ns + ':blocks/' + container.id
      });
      var cprops = propsExpr(container.id, { hardness: container.hardness === undefined ? 2.5 : Number(container.hardness), resistance: container.resistance === undefined ? 2.5 : Number(container.resistance), sound: container.sound || 'wood', light: 0, requiresTool: false, extra: [] });
      blockBody.push('        ' + cfid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + container.id + '"), new StorageBlock(' + cprops + '));');
      blockBody.push('        ' + cfid + '_ITEM = registerBlockItem("' + container.id + '", ' + cfid + ');');
      for (var cr = 1; cr <= STORAGE_VISIBLE_ROWS; cr++) {
        addBytes('src/main/resources/assets/' + ns + '/textures/gui/container/' + container.id + '_' + cr + '.png', buildStorageGuiPng(cr, false));
      }
      addBytes('src/main/resources/assets/' + ns + '/textures/gui/container/' + container.id + '_scroll.png', buildStorageGuiPng(STORAGE_VISIBLE_ROWS, true));
    }

    // ---------------- redstone block
    if (redstone) {
      var rfid = field(redstone.id);
      blockFields.push('    public static Block ' + rfid + ';');
      blockFields.push('    public static BlockItem ' + rfid + '_ITEM;');
      writeCubeBlockModel(redstone.id, redstone.texture, redstone.faceTextures);
      writeCubeBlockModel(redstone.id + '_powered', redstone.texturePowered, redstone.faceTexturesPowered);
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + redstone.id + '.json', facingBlockstate(redstone.id, redstone.id + '_powered'));
      addJson('src/main/resources/assets/' + ns + '/items/' + redstone.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + redstone.id } });
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + redstone.id + '.json', {
        type: 'minecraft:block',
        pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [{ type: 'minecraft:item', name: ns + ':' + redstone.id }], rolls: 1 }],
        random_sequence: ns + ':blocks/' + redstone.id
      });
      var rprops = propsExpr(redstone.id, { hardness: redstone.hardness === undefined ? 3.0 : Number(redstone.hardness), resistance: redstone.resistance === undefined ? 3.0 : Number(redstone.resistance), sound: redstone.sound || 'metal', light: 0, requiresTool: false, extra: [] });
      blockBody.push('        ' + rfid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + redstone.id + '"), new RedstonePoweredBlock(' + rprops + '));');
      blockBody.push('        ' + rfid + '_ITEM = registerBlockItem("' + redstone.id + '", ' + rfid + ');');
    }

    // ---------------- crop
    if (crop) {
      var crfid = field(crop.id);
      blockFields.push('    public static Block ' + crfid + ';');
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + crop.id + '.json', {
        variants: { 'age=0': { model: ns + ':block/' + crop.id + '_stage0' }, 'age=1': { model: ns + ':block/' + crop.id + '_stage1' }, 'age=2': { model: ns + ':block/' + crop.id + '_stage2' }, 'age=3': { model: ns + ':block/' + crop.id + '_stage3' } }
      });
      for (var s = 0; s < 4; s++) {
        addJson('src/main/resources/assets/' + ns + '/models/block/' + crop.id + '_stage' + s + '.json', { parent: 'minecraft:block/crop', textures: { crop: ns + ':block/' + crop.id + '_stage' + s } });
      }
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + crop.id + '.json', {
        type: 'minecraft:block',
        modifier: { type: 'minecraft:explosion_decay' },
        pools: [{
          entries: [{
            type: 'minecraft:alternatives',
            children: [
              { type: 'minecraft:item', condition: { type: 'minecraft:match_block', blocks: ns + ':' + crop.id, state: { age: '3' } }, name: crop.product },
              { type: 'minecraft:item', name: ns + ':' + seedsId }
            ]
          }],
          rolls: 1
        }, {
          condition: { type: 'minecraft:match_block', blocks: ns + ':' + crop.id, state: { age: '3' } },
          entries: [{
            type: 'minecraft:item',
            modifier: { type: 'minecraft:apply_bonus', enchantment: 'minecraft:fortune', formula: 'minecraft:binomial_with_bonus_count', parameters: { extra: 3, probability: 0.5714286 } },
            name: ns + ':' + seedsId
          }],
          rolls: 1
        }],
        random_sequence: ns + ':blocks/' + crop.id
      });
      var crprops = propsExpr(crop.id, { hardness: crop.hardness === undefined ? 0 : Number(crop.hardness), resistance: 0, sound: 'crop', light: 0, requiresTool: false, extra: ['noCollision()', 'randomTicks()'] });
      blockBody.push('        ' + crfid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + crop.id + '"), new ModCropBlock(' + crprops + '));');
      tags.crops = [ns + ':' + crop.id];
    }

    // ---------------- altar
    if (altar) {
      var afid = field(altar.id);
      blockFields.push('    public static Block ' + afid + ';');
      blockFields.push('    public static BlockItem ' + afid + '_ITEM;');
      writeCubeBlockModel(altar.id, altar.texture, altar.faceTextures);
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + altar.id + '.json', facingBlockstate(altar.id));
      addJson('src/main/resources/assets/' + ns + '/items/' + altar.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + altar.id } });
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + altar.id + '.json', {
        type: 'minecraft:block',
        pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [{ type: 'minecraft:item', name: ns + ':' + altar.id }], rolls: 1 }],
        random_sequence: ns + ':blocks/' + altar.id
      });
      var aprops = propsExpr(altar.id, { hardness: altar.hardness === undefined ? 3.5 : Number(altar.hardness), resistance: altar.resistance === undefined ? 3.5 : Number(altar.resistance), sound: altar.sound || 'stone', light: 0, requiresTool: false, extra: [] });
      var altarArgs = aprops + ', BuiltInRegistries.BLOCK.getValue(Identifier.parse("' + altar.requiredBlock + '")), MobEffects.' + MOB_EFFECTS[altar.effect] + ', ' + Math.max(1, Math.round(Number(altar.duration || 10) * 20)) + ', ' + clamp(ji(altar.amplifier, 0), 0, 4) + ', ParticleTypes.' + ALTAR_PARTICLES[altar.particle] + ', SoundEvents.' + ALTAR_SOUNDS[altar.activationSound];
      blockBody.push('        ' + afid + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + altar.id + '"), new AltarBlock(' + altarArgs + '));');
      blockBody.push('        ' + afid + '_ITEM = registerBlockItem("' + altar.id + '", ' + afid + ');');
    }

    // ---------------- custom crafters (blocks)
    crafters.forEach(function (c) {
      var cfid2 = field(c.id);
      var cpcl = pascal(c.id);
      var ckind2 = crafterKindOf(c);
      blockFields.push('    public static Block ' + cfid2 + ';');
      blockFields.push('    public static BlockItem ' + cfid2 + '_ITEM;');
      var clayout = crafterLayout(c);
      if (ckind2 !== 'furnace' && !isDefaultCrafterLayout(c)) {
        addBytes('src/main/resources/assets/' + ns + '/textures/gui/container/' + c.id + '.png',
          buildCrafterGuiPng(clayout.cols, clayout.rows, clayout.gridX, clayout.gridY, clayout.resultX, clayout.resultY));
      }
      writeCubeBlockModel(c.id, c.texture, c.faceTextures);
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + c.id + '.json', facingBlockstate(c.id));
      addJson('src/main/resources/assets/' + ns + '/items/' + c.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + c.id } });
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + c.id + '.json', {
        type: 'minecraft:block',
        pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [{ type: 'minecraft:item', name: ns + ':' + c.id }], rolls: 1 }],
        random_sequence: ns + ':blocks/' + c.id
      });
      var cprops = propsExpr(c.id, {
        hardness: Math.max(0, c.hardness === undefined || c.hardness === '' ? 2.5 : Number(c.hardness)),
        resistance: Math.max(0, c.resistance === undefined || c.resistance === '' ? 2.5 : Number(c.resistance)),
        sound: c.sound || (ckind2 === 'furnace' ? 'stone' : 'wood'), light: 0, requiresTool: false, extra: []
      });
      var cblockClass2 = cpcl + (ckind2 === 'furnace' ? 'FurnaceBlock' : 'CrafterBlock');
      blockBody.push('        ' + cfid2 + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + c.id + '"), new ' + cblockClass2 + '(' + cprops + '));');
      blockBody.push('        ' + cfid2 + '_ITEM = registerBlockItem("' + c.id + '", ' + cfid2 + ');');
    });

    // ---------------- summoning rituals (blocks)
    rituals.forEach(function (rt) {
      var rfid2 = field(rt.id);
      var rpcl = pascal(rt.id);
      blockFields.push('    public static Block ' + rfid2 + ';');
      blockFields.push('    public static BlockItem ' + rfid2 + '_ITEM;');
      writeCubeBlockModel(rt.id, rt.texture, rt.faceTextures);
      addJson('src/main/resources/assets/' + ns + '/blockstates/' + rt.id + '.json', facingBlockstate(rt.id));
      addJson('src/main/resources/assets/' + ns + '/items/' + rt.id + '.json', { model: { type: 'minecraft:model', model: ns + ':block/' + rt.id } });
      addJson('src/main/resources/data/' + ns + '/loot_table/blocks/' + rt.id + '.json', {
        type: 'minecraft:block',
        pools: [{ condition: { type: 'minecraft:survives_explosion' }, entries: [{ type: 'minecraft:item', name: ns + ':' + rt.id }], rolls: 1 }],
        random_sequence: ns + ':blocks/' + rt.id
      });
      var rprops = propsExpr(rt.id, {
        hardness: Math.max(0, rt.hardness === undefined || rt.hardness === '' ? 3.5 : Number(rt.hardness)),
        resistance: Math.max(0, rt.resistance === undefined || rt.resistance === '' ? 3.5 : Number(rt.resistance)),
        sound: rt.sound || 'stone', light: 0, requiresTool: false, extra: []
      });
      blockBody.push('        ' + rfid2 + ' = Registry.register(BuiltInRegistries.BLOCK, blockKey("' + rt.id + '"), new ' + rpcl + 'RitualBlock(' + rprops + '));');
      blockBody.push('        ' + rfid2 + '_ITEM = registerBlockItem("' + rt.id + '", ' + rfid2 + ');');
    });

    // ---------------- tags (data/minecraft/tags/block/...)
    Object.keys(tags).forEach(function (key) {
      var arr = tags[key];
      if (arr && arr.length) {
        addJson('src/main/resources/data/minecraft/tags/block/' + key + '.json', { values: arr });
      }
    });
    if (crop) {
      addJson('src/main/resources/data/minecraft/tags/block/crops.json', { values: [ns + ':' + crop.id] });
      addJson('src/main/resources/data/minecraft/tags/block/maintains_farmland.json', { values: [ns + ':' + crop.id] });
    }

    // ---------------- recipes
    recipes.forEach(function (r) {
      if (r.type === 'station') return;
      var obj;
      if (r.type === 'crafting_shaped') {
        obj = { type: 'minecraft:crafting_shaped' };
        if (r.category) obj.category = r.category;
        if (r.group) obj.group = r.group;
        obj.key = {};
        Object.keys(r.key || {}).forEach(function (k) { obj.key[k] = r.key[k]; });
        obj.pattern = r.pattern;
        obj.result = { id: r.result.id };
        if (ji(r.result.count, 1) > 1) obj.result.count = clamp(ji(r.result.count, 1), 1, 64);
      } else if (r.type === 'crafting_shapeless') {
        obj = { type: 'minecraft:crafting_shapeless' };
        if (r.category) obj.category = r.category;
        if (r.group) obj.group = r.group;
        obj.ingredients = r.ingredients;
        obj.result = { id: r.result.id };
        if (ji(r.result.count, 1) > 1) obj.result.count = clamp(ji(r.result.count, 1), 1, 64);
      } else if (r.type === 'smelting' || r.type === 'blasting' || r.type === 'smoking') {
        obj = { type: 'minecraft:' + r.type };
        if (r.category) obj.category = r.category;
        obj.cookingtime = clamp(ji(r.cookingtime, r.type === 'smelting' ? 200 : 100), 1, 24000);
        obj.experience = Math.max(0, Number(r.experience === undefined ? 0.1 : r.experience));
        if (r.group) obj.group = r.group;
        obj.ingredient = r.ingredient;
        obj.result = { id: r.result.id };
        if (ji(r.result.count, 1) > 1) obj.result.count = clamp(ji(r.result.count, 1), 1, 64);
      } else if (r.type === 'stonecutting') {
        obj = { type: 'minecraft:stonecutting' };
        if (r.group) obj.group = r.group;
        obj.ingredient = r.ingredient;
        obj.result = { id: r.result.id };
        if (ji(r.result.count, 1) > 1) obj.result.count = clamp(ji(r.result.count, 1), 1, 64);
      }
      if (obj) addJson('src/main/resources/data/' + ns + '/recipe/' + r.id + '.json', obj);
    });

    // ---------------- vanilla data overrides (recipes / chest loot / entity loot)
    if (ext) {
      vanillaRecipes.forEach(function (vr) {
        var origRecipe = ext.recipes ? ext.recipes[vr.recipeId] : null;
        if (!origRecipe) return;
        var disabled = vr.action === 'disable';
        if (disabled) addJson('src/main/resources/data/' + ns + '/tags/item/disabled_recipe.json', { values: [] });
        addJson('src/main/resources/data/minecraft/recipe/' + vr.recipeId + '.json', disabled ? disabledRecipeJson('#' + ns + ':disabled_recipe') : modifyRecipeJson(origRecipe, vr));
      });
      chestLoot.forEach(function (cl) {
        var origChest = ext.chests ? ext.chests[cl.table] : null;
        if (!origChest) return;
        if (cl.mode === 'edit' && !cl.removeItems.length && !cl.drops.some(function (d) { return d.probability > 0; })) return;
        addJson('src/main/resources/data/minecraft/loot_table/chests/' + cl.table + '.json', modifyLootTable(origChest, cl.mode, cl.removeItems, cl.drops));
      });
      vanillaMobs.forEach(function (vm) {
        if (vm.dropsMode === 'keep') return;
        var origLoot = ext.entities ? ext.entities[vm.id] : null;
        if (!origLoot) return;
        var noop = vm.dropsMode === 'edit' && !vm.removeItems.length && !vm.drops.some(function (d) { return d.probability > 0; });
        if (noop) return;
        addJson('src/main/resources/data/minecraft/loot_table/entities/' + vm.id + '.json', modifyLootTable(origLoot, vm.dropsMode, vm.removeItems, vm.drops));
        if (vm.id === 'sheep') {
          var colors = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black'];
          colors.forEach(function (color) {
            var woolId = 'minecraft:' + color + '_wool';
            if (vm.dropsMode !== 'replace' && vm.removeItems.indexOf(woolId) < 0) return;
            addJson('src/main/resources/data/minecraft/loot_table/entities/sheep/' + color + '.json', {
              type: 'minecraft:entity',
              random_sequence: 'minecraft:entities/sheep/' + color
            });
          });
        }
      });
    }

    // ---------------- ModWorldGen.java (natural block generation)
    if (worldgenEntries.length) {
      var wgCalls = worldgenEntries.map(function (w) {
        var sel = VANILLA_DIMENSIONS[w.dimension].selector;
        return '        BiomeModifications.addFeature(BiomeSelectors.' + sel + '(), GenerationStep.Decoration.UNDERGROUND_ORES, ResourceKey.create(Registries.PLACED_FEATURE, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + w.id + '")));';
      }).join('\n');
      add('src/main/java/' + pkgPath + '/ModWorldGen.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.biome.v1.BiomeModifications;\n' +
        'import net.fabricmc.fabric.api.biome.v1.BiomeSelectors;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.level.levelgen.GenerationStep;\n' +
        'import net.minecraft.world.level.levelgen.placement.PlacedFeature;\n\n' +
        'public final class ModWorldGen {\n' +
        '    public static void register() {\n' +
        wgCalls + '\n' +
        '    }\n\n' +
        '    private ModWorldGen() {\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- entities / mobs
    var mobEntityMeta = [];
    function neutralAggroJava(M, m) {
      var ag = m.aggro || {};
      var radius = Number(ag.nearbyRadius === undefined ? 8 : ag.nearbyRadius);
      if (!isFinite(radius)) radius = 8;
      radius = clamp(radius, 1, 32);
      var slot = EQUIP_SLOTS[ag.equipmentSlot] || 'HEAD';
      var equipId = String(ag.equipmentItem || '').trim();
      return '' +
        '    private static final boolean AGGRO_ON_HURT = ' + (ag.onHurt !== false ? 'true' : 'false') + ';\n' +
        '    private static final boolean AGGRO_ON_NEARBY_HURT = ' + (ag.onNearbyHurt ? 'true' : 'false') + ';\n' +
        '    private static final double AGGRO_NEARBY_RADIUS = ' + jd(radius) + ';\n' +
        '    private static final boolean AGGRO_EQUIPMENT_TRIGGER = ' + (ag.equipmentTrigger ? 'true' : 'false') + ';\n' +
        '    private static final EquipmentSlot AGGRO_EQUIPMENT_SLOT = EquipmentSlot.' + slot + ';\n' +
        '    private static final String AGGRO_EQUIPMENT_ITEM = ' + javaStr(equipId) + ';\n' +
        '    private static final double AGGRO_EQUIPMENT_RANGE = 16.0;\n' +
        '    private static final double AGGRO_FORGET_DISTANCE = 48.0;\n\n' +
        '    @Override\n' +
        '    public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {\n' +
        '        boolean hurt = super.hurtServer(level, source, amount);\n' +
        '        if (hurt && source.getEntity() instanceof Player player && !player.isCreative() && !player.isSpectator()) {\n' +
        '            if (AGGRO_ON_HURT) {\n' +
        '                this.setTarget(player);\n' +
        '            }\n' +
        '            if (AGGRO_ON_NEARBY_HURT) {\n' +
        '                for (Entity entity : level.getEntities(this, this.getBoundingBox().inflate(AGGRO_NEARBY_RADIUS), e -> e instanceof ' + M + ')) {\n' +
        '                    if (entity instanceof ' + M + ' other && other != this) {\n' +
        '                        other.setTarget(player);\n' +
        '                    }\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        return hurt;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void customServerAiStep(ServerLevel level) {\n' +
        '        super.customServerAiStep(level);\n' +
        '        LivingEntity target = this.getTarget();\n' +
        '        if (target != null) {\n' +
        '            boolean forget = !target.isAlive() || target.distanceToSqr(this) > AGGRO_FORGET_DISTANCE * AGGRO_FORGET_DISTANCE;\n' +
        '            if (!forget && target instanceof Player player && (player.isCreative() || player.isSpectator())) {\n' +
        '                forget = true;\n' +
        '            }\n' +
        '            if (forget) {\n' +
        '                this.setTarget(null);\n' +
        '            }\n' +
        '        }\n' +
        '        if (AGGRO_EQUIPMENT_TRIGGER && this.getTarget() == null && this.tickCount % 20 == 0) {\n' +
        '            for (Entity entity : level.getEntities(this, this.getBoundingBox().inflate(AGGRO_EQUIPMENT_RANGE), e -> e instanceof Player)) {\n' +
        '                if (!(entity instanceof Player player) || player.isCreative() || player.isSpectator()) {\n' +
        '                    continue;\n' +
        '                }\n' +
        '                boolean shouldAggro;\n' +
        '                if (AGGRO_EQUIPMENT_ITEM.isEmpty()) {\n' +
        '                    shouldAggro = true;\n' +
        '                } else {\n' +
        '                    ItemStack worn = player.getItemBySlot(AGGRO_EQUIPMENT_SLOT);\n' +
        '                    shouldAggro = worn.isEmpty() || worn.getItem() != BuiltInRegistries.ITEM.getValue(Identifier.parse(AGGRO_EQUIPMENT_ITEM));\n' +
        '                }\n' +
        '                if (shouldAggro) {\n' +
        '                    this.setTarget(player);\n' +
        '                    break;\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '    }\n\n';
    }
    mobs.forEach(function (m) {
      var M = pascal(m.id) + 'Mob';
      var R = pascal(m.id) + 'Renderer';
      var isCube = m.model === 'cube';
      var hostile = m.behavior === 'hostile';
      var neutral = m.behavior === 'neutral';
      mobEntityMeta.push({ cfg: m, M: M, R: R, isCube: isCube, hostile: hostile, neutral: neutral });
      addBytes('src/main/resources/assets/' + ns + '/textures/entity/' + m.id + '.png', m.texture);
      lang['entity.' + ns + '.' + m.id] = m.name;
      if (m.spawnEgg) {
        var eggId = m.id + '_spawn_egg';
        lang['item.' + ns + '.' + eggId] = m.name + ' Spawn Egg';
        addJson('src/main/resources/assets/' + ns + '/items/' + eggId + '.json', { model: { type: 'minecraft:model', model: ns + ':item/' + eggId } });
        addJson('src/main/resources/assets/' + ns + '/models/item/' + eggId + '.json', { parent: 'minecraft:item/generated', textures: { layer0: ns + ':entity/' + m.id } });
      }
    });

    // ---------------- custom model overrides
    customModels.forEach(function (cm) {
      add('src/main/resources/assets/' + ns + '/' + cm.target + '.json', String(cm.json).trim() + '\n');
    });

    // ---------------- lang files
    addJson('src/main/resources/assets/' + ns + '/lang/en_us.json', lang);
    addJson('src/main/resources/assets/' + ns + '/lang/zh_cn.json', lang);

    // ---------------- ModClass.java
    var initCalls = [];
    if (blocks.length || container || redstone || crop || altar || crafters.length || rituals.length) initCalls.push('        ModBlocks.register();');
    if (items.length || crop || hasContent) initCalls.push('        ModItems.register();');
    if (container || crafters.length) initCalls.push('        ModBlockEntities.register();\n        ModMenus.register();');
    if (mobs.length) initCalls.push('        ModEntities.register();');
    if (worldgenEntries.length) initCalls.push('        ModWorldGen.register();');
    if (hasVanillaRuntime) initCalls.push('        VanillaMobTweaks.register();');
    if (hasContent) initCalls.push('        ModItems.registerCreativeTab();');
    add('src/main/java/' + pkgPath + '/' + className + '.java',
      'package ' + pkg + ';\n\n' +
      'import net.fabricmc.api.ModInitializer;\n' +
      'import org.slf4j.Logger;\n' +
      'import org.slf4j.LoggerFactory;\n\n' +
      'public class ' + className + ' implements ModInitializer {\n' +
      '    public static final String MOD_ID = "' + ns + '";\n' +
      '    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);\n\n' +
      '    @Override\n' +
      '    public void onInitialize() {\n' +
      initCalls.join('\n') + (initCalls.length ? '\n' : '') +
      '        LOGGER.info("' + ns + ' initialized");\n' +
      '    }\n' +
      '}\n');

    // ---------------- ModItems.java
    if (hasContent) {
      var firstIcon = tabRefs.length ? tabRefs[0] : null;
      var displayLines = tabRefs.map(function (ref) { return '                    output.accept(' + ref + ');'; }).join('\n');
      add('src/main/java/' + pkgPath + '/ModItems.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.creativetab.v1.FabricCreativeModeTab;\n' +
        'import net.minecraft.core.Registry;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.network.chat.Component;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.effect.MobEffectInstance;\n' +
        'import net.minecraft.world.effect.MobEffects;\n' +
        'import net.minecraft.world.food.FoodProperties;\n' +
        'import net.minecraft.world.item.BlockItem;\n' +
        'import net.minecraft.world.item.CreativeModeTab;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.ItemStack;\n' +
        'import net.minecraft.world.item.ItemUseAnimation;\n' +
        'import net.minecraft.world.item.Items;\n' +
        'import net.minecraft.world.item.Rarity;\n' +
        'import net.minecraft.world.item.ToolMaterial;\n' +
        'import net.minecraft.world.item.component.Consumables;\n' +
        'import net.minecraft.world.item.consume_effects.ApplyStatusEffectsConsumeEffect;\n' +
        'import net.minecraft.world.item.equipment.ArmorMaterials;\n' +
        'import net.minecraft.world.item.equipment.ArmorType;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        (hasToolItems ?
          'import java.util.List;\n' +
          'import java.util.Optional;\n' +
          'import net.minecraft.core.HolderSet;\n' +
          'import net.minecraft.core.component.DataComponents;\n' +
          'import net.minecraft.core.dispenser.DispenseBehaviorIds;\n' +
          'import net.minecraft.references.BlockItemIds;\n' +
          'import net.minecraft.sounds.SoundEvents;\n' +
          'import net.minecraft.tags.BlockTags;\n' +
          'import net.minecraft.tags.DamageTypeTags;\n' +
          'import net.minecraft.tags.ItemTags;\n' +
          'import net.minecraft.util.Unit;\n' +
          'import net.minecraft.world.entity.EquipmentSlot;\n' +
          'import net.minecraft.world.entity.EquipmentSlotGroup;\n' +
          'import net.minecraft.world.entity.ai.attributes.AttributeModifier;\n' +
          'import net.minecraft.world.entity.ai.attributes.Attributes;\n' +
          'import net.minecraft.world.item.ShieldItem;\n' +
          'import net.minecraft.world.item.ShearsItem;\n' +
          'import net.minecraft.world.item.TridentItem;\n' +
          'import net.minecraft.world.item.component.BlockTransformers;\n' +
          'import net.minecraft.world.item.component.BlocksAttacks;\n' +
          'import net.minecraft.world.item.component.ItemAttributeModifiers;\n' +
          'import net.minecraft.world.item.component.Tool;\n' +
          'import net.minecraft.world.item.component.Weapon;\n' +
          'import net.minecraft.world.level.block.entity.BannerPatternLayers;\n' : '') +
        (hasArmorItems ?
          'import net.minecraft.world.item.equipment.ArmorMaterial;\n' +
          'import net.minecraft.world.item.equipment.EquipmentAssets;\n' +
          (!hasToolItems ? 'import net.minecraft.core.component.DataComponents;\nimport net.minecraft.util.Unit;\n' : '') : '') + '\n' +
        'public class ModItems {\n' +
        '    public static CreativeModeTab TAB;\n' +
        itemFields.join('\n') + (itemFields.length ? '\n' : '') + '\n' +
        '    public static void register() {\n' +
        '        Item.Properties props;\n' +
        itemBody.join('\n') + (itemBody.length ? '\n' : '') +
        '    }\n\n' +
        '    public static void registerCreativeTab() {\n' +
        '        TAB = Registry.register(BuiltInRegistries.CREATIVE_MODE_TAB, ResourceKey.create(Registries.CREATIVE_MODE_TAB, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "tab")),\n' +
        '                FabricCreativeModeTab.builder()\n' +
        '                        .title(Component.translatable("itemGroup.' + ns + '.tab"))\n' +
        '                        .icon(() -> new ItemStack(' + (firstIcon || 'Items.STONE') + '))\n' +
        '                        .displayItems((params, output) -> {\n' +
        displayLines + '\n' +
        '                        })\n' +
        '                        .build());\n' +
        '    }\n\n' +
        (hasToolItems ?
          '    private static ItemAttributeModifiers toolAttributes(double attackDamage, double attackSpeed) {\n' +
          '        return ItemAttributeModifiers.builder()\n' +
          '                .add(Attributes.ATTACK_DAMAGE, new AttributeModifier(Item.BASE_ATTACK_DAMAGE_ID, attackDamage, AttributeModifier.Operation.ADD_VALUE), EquipmentSlotGroup.MAINHAND)\n' +
          '                .add(Attributes.ATTACK_SPEED, new AttributeModifier(Item.BASE_ATTACK_SPEED_ID, attackSpeed, AttributeModifier.Operation.ADD_VALUE), EquipmentSlotGroup.MAINHAND)\n' +
          '                .build();\n' +
          '    }\n\n' : '') +
        (hasArmorItems ?
          '    private static ArmorMaterial armorMaterial(ArmorMaterial base, String name) {\n' +
          '        return new ArmorMaterial(base.durability(), base.defense(), 10, base.equipSound(), base.toughness(), base.knockbackResistance(), base.repairIngredient(), ResourceKey.create(EquipmentAssets.ROOT_ID, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, name)));\n' +
          '    }\n\n' : '') +
        '    private static ResourceKey<Item> key(String name) {\n' +
        '        return ResourceKey.create(Registries.ITEM, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, name));\n' +
        '    }\n\n' +
        '    private static Item.Properties props(String name) {\n' +
        '        return new Item.Properties().setId(key(name));\n' +
        '    }\n\n' +
        '    private static Item register(String name, Item.Properties props) {\n' +
        '        return Registry.register(BuiltInRegistries.ITEM, key(name), new Item(props));\n' +
        '    }\n' +
        (crop ?
          '\n    private static BlockItem registerSeeds(String name, Block block) {\n' +
          '        ResourceKey<Item> key = key(name);\n' +
          '        BlockItem item = new BlockItem(block, new Item.Properties().setId(key).useItemDescriptionPrefix());\n' +
          '        item.registerBlocks(Item.BY_BLOCK, item);\n' +
          '        return Registry.register(BuiltInRegistries.ITEM, key, item);\n' +
          '    }\n' : '') +
        '}\n');
    }

    // ---------------- combined tool helper classes
    if (needModToolItemClass) {
      add('src/main/java/' + pkgPath + '/ModToolItem.java',
        'package ' + pkg + ';\n\n' +
        'import java.util.List;\n' +
        'import net.minecraft.core.HolderLookup;\n' +
        'import net.minecraft.core.component.BlockTransformer;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.context.UseOnContext;\n\n' +
        'public class ModToolItem extends Item {\n' +
        '    private final List<ResourceKey<BlockTransformer>> transformers;\n\n' +
        '    public ModToolItem(Item.Properties properties, List<ResourceKey<BlockTransformer>> transformers) {\n' +
        '        super(properties);\n' +
        '        this.transformers = transformers;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public InteractionResult useOn(UseOnContext context) {\n' +
        '        return applyTransforms(context, this.transformers);\n' +
        '    }\n\n' +
        '    public static InteractionResult applyTransforms(UseOnContext context, List<ResourceKey<BlockTransformer>> transformers) {\n' +
        '        HolderLookup.RegistryLookup<BlockTransformer> lookup = context.getLevel().registryAccess().lookupOrThrow(Registries.BLOCK_TRANSFORMER);\n' +
        '        for (ResourceKey<BlockTransformer> key : transformers) {\n' +
        '            InteractionResult result = lookup.getOrThrow(key).value().transformBlock(context);\n' +
        '            if (result.consumesAction()) {\n' +
        '                return result;\n' +
        '            }\n' +
        '        }\n' +
        '        return InteractionResult.PASS;\n' +
        '    }\n' +
        '}\n');
    }
    if (needModTridentToolItemClass) {
      add('src/main/java/' + pkgPath + '/ModTridentToolItem.java',
        'package ' + pkg + ';\n\n' +
        'import java.util.List;\n' +
        'import net.minecraft.core.component.BlockTransformer;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.TridentItem;\n' +
        'import net.minecraft.world.item.context.UseOnContext;\n\n' +
        'public class ModTridentToolItem extends TridentItem {\n' +
        '    private final List<ResourceKey<BlockTransformer>> transformers;\n\n' +
        '    public ModTridentToolItem(Item.Properties properties, List<ResourceKey<BlockTransformer>> transformers) {\n' +
        '        super(properties);\n' +
        '        this.transformers = transformers;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public InteractionResult useOn(UseOnContext context) {\n' +
        '        return ModToolItem.applyTransforms(context, this.transformers);\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- ModBlocks.java
    if (blocks.length || container || redstone || crop || altar || crafters.length || rituals.length) {
      var bimports = [
        'import net.minecraft.core.Registry;',
        'import net.minecraft.core.registries.BuiltInRegistries;',
        'import net.minecraft.core.registries.Registries;',
        'import net.minecraft.core.particles.ParticleTypes;',
        'import net.minecraft.resources.Identifier;',
        'import net.minecraft.resources.ResourceKey;',
        'import net.minecraft.sounds.SoundEvents;',
        'import net.minecraft.world.effect.MobEffects;',
        'import net.minecraft.world.item.BlockItem;',
        'import net.minecraft.world.item.Item;',
        'import net.minecraft.world.level.block.Block;',
        'import net.minecraft.world.level.block.Blocks;',
        'import net.minecraft.world.level.block.SlabBlock;',
        'import net.minecraft.world.level.block.sounds.BlockSoundSets;',
        'import net.minecraft.world.level.block.state.BlockBehaviour;'
      ];
      add('src/main/java/' + pkgPath + '/ModBlocks.java',
        'package ' + pkg + ';\n\n' +
        bimports.join('\n') + '\n\n' +
        'public class ModBlocks {\n' +
        blockFields.join('\n') + (blockFields.length ? '\n' : '') + '\n' +
        '    public static void register() {\n' +
        blockBody.join('\n') + (blockBody.length ? '\n' : '') +
        '    }\n\n' +
        '    private static ResourceKey<Block> blockKey(String name) {\n' +
        '        return ResourceKey.create(Registries.BLOCK, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, name));\n' +
        '    }\n\n' +
        '    private static ResourceKey<Item> itemKey(String name) {\n' +
        '        return ResourceKey.create(Registries.ITEM, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, name));\n' +
        '    }\n\n' +
        '    private static BlockItem registerBlockItem(String name, Block block) {\n' +
        '        ResourceKey<Item> key = itemKey(name);\n' +
        '        BlockItem item = new BlockItem(block, new Item.Properties().setId(key).useBlockDescriptionPrefix());\n' +
        '        item.registerBlocks(Item.BY_BLOCK, item);\n' +
        '        return Registry.register(BuiltInRegistries.ITEM, key, item);\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- ModStairsBlock.java
    if (blocks.some(function (b) { return (b.shape || 'cube_all') === 'stairs'; })) {
      add('src/main/java/' + pkgPath + '/ModStairsBlock.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.world.level.block.StairBlock;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n\n' +
        'public class ModStairsBlock extends StairBlock {\n' +
        '    private final float explosionResistance;\n\n' +
        '    public ModStairsBlock(BlockState baseState, BlockBehaviour.Properties properties, float explosionResistance) {\n' +
        '        super(baseState, properties);\n' +
        '        this.explosionResistance = explosionResistance;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public float getExplosionResistance() {\n' +
        '        return this.explosionResistance;\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- RedstonePoweredBlock.java
    if (redstone) {
      add('src/main/java/' + pkgPath + '/RedstonePoweredBlock.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.core.Direction;\n' +
        'import net.minecraft.world.item.context.BlockPlaceContext;\n' +
        'import net.minecraft.world.level.Level;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;\n' +
        'import net.minecraft.world.level.block.state.properties.BooleanProperty;\n' +
        'import net.minecraft.world.level.block.state.properties.EnumProperty;\n' +
        'import net.minecraft.world.level.redstone.Orientation;\n\n' +
        'public class RedstonePoweredBlock extends Block {\n' +
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;\n' +
        '    public static final BooleanProperty POWERED = BlockStateProperties.POWERED;\n\n' +
        '    public RedstonePoweredBlock(BlockBehaviour.Properties properties) {\n' +
        '        super(properties);\n' +
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH).setValue(POWERED, Boolean.FALSE));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {\n' +
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(FACING, POWERED);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void neighborChanged(BlockState state, Level level, BlockPos pos, Block neighborBlock, Orientation orientation, boolean movedByPiston) {\n' +
        '        if (!level.isClientSide()) {\n' +
        '            boolean powered = level.hasNeighborSignal(pos);\n' +
        '            if (powered != state.getValue(POWERED)) {\n' +
        '                level.setBlock(pos, state.setValue(POWERED, powered), 3);\n' +
        '            }\n' +
        '        }\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void onPlace(BlockState state, Level level, BlockPos pos, BlockState oldState, boolean movedByPiston) {\n' +
        '        if (!level.isClientSide() && !oldState.is(state.getBlock())) {\n' +
        '            boolean powered = level.hasNeighborSignal(pos);\n' +
        '            if (powered != state.getValue(POWERED)) {\n' +
        '                level.setBlock(pos, state.setValue(POWERED, powered), 3);\n' +
        '            }\n' +
        '        }\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- AltarBlock.java
    if (altar) {
      add('src/main/java/' + pkgPath + '/AltarBlock.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.core.Direction;\n' +
        'import net.minecraft.core.Holder;\n' +
        'import net.minecraft.core.particles.ParticleOptions;\n' +
        'import net.minecraft.server.level.ServerLevel;\n' +
        'import net.minecraft.sounds.SoundEvent;\n' +
        'import net.minecraft.sounds.SoundSource;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.effect.MobEffect;\n' +
        'import net.minecraft.world.effect.MobEffectInstance;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.item.context.BlockPlaceContext;\n' +
        'import net.minecraft.world.level.Level;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;\n' +
        'import net.minecraft.world.level.block.state.properties.EnumProperty;\n' +
        'import net.minecraft.world.phys.BlockHitResult;\n\n' +
        'public class AltarBlock extends Block {\n' +
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;\n' +
        '    private final Block requiredBlock;\n' +
        '    private final Holder<MobEffect> effect;\n' +
        '    private final int duration;\n' +
        '    private final int amplifier;\n' +
        '    private final ParticleOptions particle;\n' +
        '    private final SoundEvent activationSound;\n\n' +
        '    public AltarBlock(BlockBehaviour.Properties properties, Block requiredBlock, Holder<MobEffect> effect, int duration, int amplifier, ParticleOptions particle, SoundEvent activationSound) {\n' +
        '        super(properties);\n' +
        '        this.requiredBlock = requiredBlock;\n' +
        '        this.effect = effect;\n' +
        '        this.duration = duration;\n' +
        '        this.amplifier = amplifier;\n' +
        '        this.particle = particle;\n' +
        '        this.activationSound = activationSound;\n' +
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {\n' +
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(FACING);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {\n' +
        '        if (!this.hasStructure(level, pos)) {\n' +
        '            return InteractionResult.PASS;\n' +
        '        }\n' +
        '        if (level instanceof ServerLevel serverLevel) {\n' +
        '            serverLevel.sendParticles(this.particle, pos.getX() + 0.5, pos.getY() + 1.0, pos.getZ() + 0.5, 24, 0.35, 0.35, 0.35, 0.05);\n' +
        '            serverLevel.playSound(null, pos, this.activationSound, SoundSource.BLOCKS, 1.0F, 1.0F);\n' +
        '            player.addEffect(new MobEffectInstance(this.effect, this.duration, this.amplifier));\n' +
        '        }\n' +
        '        return InteractionResult.SUCCESS;\n' +
        '    }\n\n' +
        '    private boolean hasStructure(Level level, BlockPos pos) {\n' +
        '        for (int dx = -1; dx <= 1; dx++) {\n' +
        '            for (int dz = -1; dz <= 1; dz++) {\n' +
        '                if (dx == 0 && dz == 0) {\n' +
        '                    continue;\n' +
        '                }\n' +
        '                if (!level.getBlockState(pos.offset(dx, 0, dz)).is(this.requiredBlock)) {\n' +
        '                    return false;\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        return true;\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- ModCropBlock.java
    if (crop) {
      add('src/main/java/' + pkgPath + '/ModCropBlock.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.world.level.ItemLike;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.CropBlock;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.IntegerProperty;\n\n' +
        'public class ModCropBlock extends CropBlock {\n' +
        '    public static final IntegerProperty AGE = IntegerProperty.create("age", 0, 3);\n\n' +
        '    public ModCropBlock(BlockBehaviour.Properties properties) {\n' +
        '        super(properties);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected IntegerProperty getAgeProperty() {\n' +
        '        return AGE;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public int getMaxAge() {\n' +
        '        return 3;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(AGE);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected ItemLike getBaseSeedId() {\n' +
        '        return ModItems.' + seedsField + ';\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- container java files
    if (container) {
      add('src/main/java/' + pkgPath + '/StorageBlock.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.core.Direction;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.item.context.BlockPlaceContext;\n' +
        'import net.minecraft.world.level.Level;\n' +
        'import net.minecraft.world.level.block.BaseEntityBlock;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.entity.BlockEntity;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;\n' +
        'import net.minecraft.world.level.block.state.properties.EnumProperty;\n' +
        'import net.minecraft.world.phys.BlockHitResult;\n\n' +
        'public class StorageBlock extends BaseEntityBlock {\n' +
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;\n\n' +
        '    public StorageBlock(BlockBehaviour.Properties properties) {\n' +
        '        super(properties);\n' +
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {\n' +
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(FACING);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {\n' +
        '        return new StorageBlockEntity(pos, state);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {\n' +
        '        if (!level.isClientSide()) {\n' +
        '            BlockEntity blockEntity = level.getBlockEntity(pos);\n' +
        '            if (blockEntity instanceof StorageBlockEntity storage) {\n' +
        '                player.openMenu(storage);\n' +
        '            }\n' +
        '        }\n' +
        '        return InteractionResult.SUCCESS;\n' +
        '    }\n' +
        '}\n');

      var storageRows = containerRows(container);
      var storageEntityJava = [
        'package ' + pkg + ';',
        '',
        'import java.util.ArrayDeque;',
        'import java.util.ArrayList;',
        'import java.util.Comparator;',
        'import java.util.HashSet;',
        'import java.util.List;',
        'import java.util.Set;',
        'import net.fabricmc.fabric.api.menu.v1.ExtendedMenuProvider;',
        'import net.minecraft.core.BlockPos;',
        'import net.minecraft.core.Direction;',
        'import net.minecraft.network.chat.Component;',
        'import net.minecraft.server.level.ServerPlayer;',
        'import net.minecraft.world.Container;',
        'import net.minecraft.world.ContainerHelper;',
        'import net.minecraft.world.SimpleContainer;',
        'import net.minecraft.world.entity.player.Inventory;',
        'import net.minecraft.world.entity.player.Player;',
        'import net.minecraft.world.inventory.AbstractContainerMenu;',
        'import net.minecraft.world.inventory.ContainerLevelAccess;',
        'import net.minecraft.world.item.ItemStack;',
        'import net.minecraft.world.level.Level;',
        'import net.minecraft.world.level.block.Block;',
        'import net.minecraft.world.level.block.entity.BlockEntity;',
        'import net.minecraft.world.level.block.state.BlockState;',
        'import net.minecraft.world.level.storage.ValueInput;',
        'import net.minecraft.world.level.storage.ValueOutput;',
        '',
        'public class StorageBlockEntity extends BlockEntity implements Container, ExtendedMenuProvider<Integer> {',
        '    public static final int ROWS = ' + storageRows + ';',
        '    public static final int CAPACITY = ROWS * 9;',
        '    private final SimpleContainer items = new SimpleContainer(CAPACITY);',
        '',
        '    public StorageBlockEntity(BlockPos pos, BlockState state) {',
        '        super(ModBlockEntities.STORAGE, pos, state);',
        '    }',
        '',
        '    @Override',
        '    protected void loadAdditional(ValueInput input) {',
        '        super.loadAdditional(input);',
        '        this.items.getItems().clear();',
        '        ContainerHelper.loadAllItems(input, this.items.getItems());',
        '    }',
        '',
        '    @Override',
        '    protected void saveAdditional(ValueOutput output) {',
        '        super.saveAdditional(output);',
        '        ContainerHelper.saveAllItems(output, this.items.getItems());',
        '    }',
        '',
        '    @Override',
        '    public int getContainerSize() {',
        '        return this.items.getContainerSize();',
        '    }',
        '',
        '    @Override',
        '    public boolean isEmpty() {',
        '        return this.items.isEmpty();',
        '    }',
        '',
        '    @Override',
        '    public ItemStack getItem(int slot) {',
        '        return this.items.getItem(slot);',
        '    }',
        '',
        '    @Override',
        '    public ItemStack removeItem(int slot, int amount) {',
        '        return this.items.removeItem(slot, amount);',
        '    }',
        '',
        '    @Override',
        '    public ItemStack removeItemNoUpdate(int slot) {',
        '        return this.items.removeItemNoUpdate(slot);',
        '    }',
        '',
        '    @Override',
        '    public void setItem(int slot, ItemStack stack) {',
        '        this.items.setItem(slot, stack);',
        '        this.setChanged();',
        '    }',
        '',
        '    @Override',
        '    public boolean stillValid(Player player) {',
        '        return Container.stillValidBlockEntity(this, player);',
        '    }',
        '',
        '    @Override',
        '    public void clearContent() {',
        '        this.items.clearContent();',
        '        this.setChanged();',
        '    }',
        '',
        '    @Override',
        '    public Component getDisplayName() {',
        '        return Component.translatable("container.' + ns + '.' + container.id + '");',
        '    }',
        '',
        '    @Override',
        '    public AbstractContainerMenu createMenu(int syncId, Inventory inventory, Player player) {',
        '        Level level = this.getLevel();',
        '        List<StorageBlockEntity> members = level == null ? List.of(this) : findConnected(level, this.getBlockPos());',
        '        if (members.isEmpty()) {',
        '            members = List.of(this);',
        '        }',
        '        Container combined = new CompositeContainer(members, this.getBlockPos());',
        '        return new StorageMenu(syncId, inventory, combined, ContainerLevelAccess.create(this.level, this.getBlockPos()), members.size() * ROWS);',
        '    }',
        '',
        '    @Override',
        '    public Integer getScreenOpeningData(ServerPlayer player) {',
        '        Level level = this.getLevel();',
        '        int count = level == null ? 1 : Math.max(1, findConnected(level, this.getBlockPos()).size());',
        '        return count * ROWS;',
        '    }',
        '',
        '    public static List<StorageBlockEntity> findConnected(Level level, BlockPos origin) {',
        '        List<StorageBlockEntity> found = new ArrayList<>();',
        '        Block target = level.getBlockState(origin).getBlock();',
        '        if (!(target instanceof StorageBlock)) {',
        '            return found;',
        '        }',
        '        Set<BlockPos> visited = new HashSet<>();',
        '        ArrayDeque<BlockPos> queue = new ArrayDeque<>();',
        '        visited.add(origin);',
        '        queue.add(origin);',
        '        while (!queue.isEmpty()) {',
        '            BlockPos current = queue.poll();',
        '            BlockEntity blockEntity = level.getBlockEntity(current);',
        '            if (blockEntity instanceof StorageBlockEntity storage) {',
        '                found.add(storage);',
        '            }',
        '            for (Direction direction : Direction.values()) {',
        '                BlockPos next = current.relative(direction);',
        '                if (!visited.add(next)) {',
        '                    continue;',
        '                }',
        '                if (level.getBlockState(next).getBlock() == target && level.getBlockEntity(next) instanceof StorageBlockEntity) {',
        '                    queue.add(next);',
        '                }',
        '            }',
        '        }',
        '        found.sort(Comparator.comparingInt((StorageBlockEntity storage) -> storage.getBlockPos().getX())',
        '            .thenComparingInt(storage -> storage.getBlockPos().getY())',
        '            .thenComparingInt(storage -> storage.getBlockPos().getZ()));',
        '        return found;',
        '    }',
        '',
        '    public static final class CompositeContainer implements Container {',
        '        private final List<StorageBlockEntity> members;',
        '        private final BlockPos origin;',
        '        private final int size;',
        '',
        '        public CompositeContainer(List<StorageBlockEntity> members, BlockPos origin) {',
        '            this.members = List.copyOf(members);',
        '            this.origin = origin;',
        '            int total = 0;',
        '            for (StorageBlockEntity member : this.members) {',
        '                total += member.getContainerSize();',
        '            }',
        '            this.size = total;',
        '        }',
        '',
        '        private record Location(StorageBlockEntity member, int slot) {',
        '        }',
        '',
        '        private Location locate(int slot) {',
        '            if (slot < 0) {',
        '                throw new IndexOutOfBoundsException("Slot " + slot);',
        '            }',
        '            int index = slot;',
        '            for (StorageBlockEntity member : this.members) {',
        '                int memberSize = member.getContainerSize();',
        '                if (index < memberSize) {',
        '                    return new Location(member, index);',
        '                }',
        '                index -= memberSize;',
        '            }',
        '            throw new IndexOutOfBoundsException("Slot " + slot);',
        '        }',
        '',
        '        @Override',
        '        public int getContainerSize() {',
        '            return this.size;',
        '        }',
        '',
        '        @Override',
        '        public boolean isEmpty() {',
        '            for (StorageBlockEntity member : this.members) {',
        '                if (!member.isEmpty()) {',
        '                    return false;',
        '                }',
        '            }',
        '            return true;',
        '        }',
        '',
        '        @Override',
        '        public ItemStack getItem(int slot) {',
        '            Location location = this.locate(slot);',
        '            return location.member().getItem(location.slot());',
        '        }',
        '',
        '        @Override',
        '        public ItemStack removeItem(int slot, int amount) {',
        '            Location location = this.locate(slot);',
        '            return location.member().removeItem(location.slot(), amount);',
        '        }',
        '',
        '        @Override',
        '        public ItemStack removeItemNoUpdate(int slot) {',
        '            Location location = this.locate(slot);',
        '            return location.member().removeItemNoUpdate(location.slot());',
        '        }',
        '',
        '        @Override',
        '        public void setItem(int slot, ItemStack stack) {',
        '            Location location = this.locate(slot);',
        '            location.member().setItem(location.slot(), stack);',
        '        }',
        '',
        '        @Override',
        '        public void setChanged() {',
        '            for (StorageBlockEntity member : this.members) {',
        '                member.setChanged();',
        '            }',
        '        }',
        '',
        '        @Override',
        '        public boolean stillValid(Player player) {',
        '            if (this.members.isEmpty()) {',
        '                return false;',
        '            }',
        '            Level level = this.members.get(0).getLevel();',
        '            if (level == null) {',
        '                return false;',
        '            }',
        '            for (StorageBlockEntity member : this.members) {',
        '                if (member.isRemoved() || level.getBlockEntity(member.getBlockPos()) != member) {',
        '                    return false;',
        '                }',
        '            }',
        '            List<StorageBlockEntity> current = findConnected(level, this.origin);',
        '            if (current.size() != this.members.size()) {',
        '                return false;',
        '            }',
        '            for (int i = 0; i < current.size(); i++) {',
        '                if (!current.get(i).getBlockPos().equals(this.members.get(i).getBlockPos())) {',
        '                    return false;',
        '                }',
        '            }',
        '            return true;',
        '        }',
        '',
        '        @Override',
        '        public void clearContent() {',
        '            for (StorageBlockEntity member : this.members) {',
        '                member.clearContent();',
        '            }',
        '        }',
        '    }',
        '}',
        ''
      ].join('\n');
      add('src/main/java/' + pkgPath + '/StorageBlockEntity.java', storageEntityJava);

      var storageMenuJava = [
        'package ' + pkg + ';',
        '',
        'import net.minecraft.network.RegistryFriendlyByteBuf;',
        'import net.minecraft.network.codec.StreamCodec;',
        'import net.minecraft.world.Container;',
        'import net.minecraft.world.SimpleContainer;',
        'import net.minecraft.world.entity.player.Inventory;',
        'import net.minecraft.world.entity.player.Player;',
        'import net.minecraft.world.inventory.AbstractContainerMenu;',
        'import net.minecraft.world.inventory.ContainerLevelAccess;',
        'import net.minecraft.world.inventory.Slot;',
        'import net.minecraft.world.item.ItemStack;',
        '',
        'public class StorageMenu extends AbstractContainerMenu {',
        '    public static final int VISIBLE_ROWS = 6;',
        '    public static final int SLOT_SIZE = 18;',
        '    public static final int GRID_X = 8;',
        '    public static final int GRID_Y = 17;',
        '    public static final int BASE_HEIGHT = 112;',
        '    public static final int NORMAL_WIDTH = 176;',
        '    public static final int SCROLL_WIDTH = 184;',
        '    public static final StreamCodec<RegistryFriendlyByteBuf, Integer> DATA_CODEC = StreamCodec.of(',
        '        (buf, rows) -> { buf.writeVarInt(rows); },',
        '        buf -> buf.readVarInt()',
        '    );',
        '    private final Container container;',
        '    private final ContainerLevelAccess access;',
        '    private final int totalRows;',
        '    private final int totalSlots;',
        '    private final int viewportRows;',
        '    private final boolean scrollable;',
        '    private final int inventoryY;',
        '',
        '    public StorageMenu(int syncId, Inventory inventory, int totalRows) {',
        '        this(syncId, inventory, new SimpleContainer(sanitizeRows(totalRows) * 9), ContainerLevelAccess.NULL, totalRows);',
        '    }',
        '',
        '    public StorageMenu(int syncId, Inventory inventory, Container container, ContainerLevelAccess access, int totalRows) {',
        '        super(ModMenus.STORAGE, syncId);',
        '        this.container = container;',
        '        this.access = access;',
        '        this.totalRows = sanitizeRows(totalRows);',
        '        this.totalSlots = this.totalRows * 9;',
        '        this.viewportRows = Math.min(VISIBLE_ROWS, this.totalRows);',
        '        this.scrollable = this.totalRows > VISIBLE_ROWS;',
        '        this.inventoryY = 30 + this.viewportRows * 18;',
        '        checkContainerSize(container, this.totalSlots);',
        '        for (int i = 0; i < this.totalSlots; i++) {',
        '            this.addSlot(new Slot(container, i, GRID_X + (i % 9) * 18, GRID_Y + (i / 9) * 18, Slot.Section.CONTAINER));',
        '        }',
        '        this.addStandardInventorySlots(inventory, GRID_X, this.inventoryY);',
        '    }',
        '',
        '    private static int sanitizeRows(int rows) {',
        '        return Math.max(1, rows);',
        '    }',
        '',
        '    public int totalRows() {',
        '        return this.totalRows;',
        '    }',
        '',
        '    public int totalSlots() {',
        '        return this.totalSlots;',
        '    }',
        '',
        '    public int viewportRows() {',
        '        return this.viewportRows;',
        '    }',
        '',
        '    public boolean scrollable() {',
        '        return this.scrollable;',
        '    }',
        '',
        '    public int inventoryY() {',
        '        return this.inventoryY;',
        '    }',
        '',
        '    public static int imageWidth(boolean scrollable) {',
        '        return scrollable ? SCROLL_WIDTH : NORMAL_WIDTH;',
        '    }',
        '',
        '    public static int imageHeight(int viewportRows) {',
        '        return BASE_HEIGHT + viewportRows * 18;',
        '    }',
        '',
        '    @Override',
        '    public boolean stillValid(Player player) {',
        '        return this.container.stillValid(player) && stillValid(this.access, player, ModBlocks.' + cfid + ');',
        '    }',
        '',
        '    @Override',
        '    public ItemStack quickMoveStack(Player player, int index) {',
        '        ItemStack result = ItemStack.EMPTY;',
        '        Slot slot = this.slots.get(index);',
        '        if (slot.hasItem()) {',
        '            ItemStack stack = slot.getItem();',
        '            result = stack.copy();',
        '            if (index < this.totalSlots) {',
        '                if (!this.moveItemStackTo(stack, this.totalSlots, this.totalSlots + 36, true)) {',
        '                    return ItemStack.EMPTY;',
        '                }',
        '            } else if (!this.moveItemStackTo(stack, 0, this.totalSlots, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '            if (stack.isEmpty()) {',
        '                slot.setByPlayer(ItemStack.EMPTY);',
        '            } else {',
        '                slot.setChanged();',
        '            }',
        '            if (stack.getCount() == result.getCount()) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '            slot.onTake(player, stack);',
        '        }',
        '        return result;',
        '    }',
        '}',
        ''
      ].join('\n');
      add('src/main/java/' + pkgPath + '/StorageMenu.java', storageMenuJava);

    }

    // ---------------- custom crafters (java files)
    crafters.forEach(function (c) {
      if (crafterKindOf(c) === 'furnace') return;
      var cfid = field(c.id);
      var cpcl = pascal(c.id);
      var cmenu = cpcl + 'CrafterMenu';
      var cbe = cpcl + 'CrafterBlockEntity';
      var cblock = cpcl + 'CrafterBlock';
      var cols = clamp(ji(c.cols, 3), 1, 6);
      var rows = clamp(ji(c.rows, 3), 1, 5);
      var compactGrid = rows >= 4;
      var gridStep = rows >= 5 ? 11 : (rows === 4 ? 14 : 18);
      var gridCount = cols * rows;
      var gxRaw = c.gridX === undefined || c.gridX === '' ? 30 : Number(c.gridX);
      var gyRaw = c.gridY === undefined || c.gridY === '' ? 17 : Number(c.gridY);
      var rxRaw = c.resultX === undefined || c.resultX === '' ? 124 : Number(c.resultX);
      var ryRaw = c.resultY === undefined || c.resultY === '' ? 35 : Number(c.resultY);
      var gx = Math.max(8, Math.round(isFinite(gxRaw) ? gxRaw : 30));
      var gy = Math.max(8, Math.round(isFinite(gyRaw) ? gyRaw : 17));
      var rx = Math.max(8, Math.round(isFinite(rxRaw) ? rxRaw : 124));
      var ry = Math.max(8, Math.round(isFinite(ryRaw) ? ryRaw : 35));
      var inheritRecipes = crafterInheritsRecipes(c);
      var stRecipes = recipes.filter(function (r) { return r.type === 'station' && String(r.station || '').trim() === c.id; });
      var resArr = stRecipes.map(function (r) { return javaStr(r.result.id); }).join(', ');
      var cntArr = stRecipes.map(function (r) { return String(clamp(ji(r.result.count, 1), 1, 64)); }).join(', ');
      var patArr = stRecipes.map(function (r) {
        return 'new String[] { ' + (r.pattern || []).map(function (row) { return javaStr(row); }).join(', ') + ' }';
      }).join(', ');
      var keyArr = stRecipes.map(function (r) {
        var pairs = [];
        Object.keys(r.key || {}).forEach(function (sym) {
          if (sym.length !== 1) return;
          pairs.push('new String[] { ' + javaStr(sym) + ', ' + javaStr(r.key[sym]) + ' }');
        });
        return 'new String[][] { ' + pairs.join(', ') + ' }';
      }).join(', ');

      add('src/main/java/' + pkgPath + '/' + cblock + '.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.core.Direction;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.item.context.BlockPlaceContext;\n' +
        'import net.minecraft.world.level.Level;\n' +
        'import net.minecraft.world.level.block.BaseEntityBlock;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.entity.BlockEntity;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;\n' +
        'import net.minecraft.world.level.block.state.properties.EnumProperty;\n' +
        'import net.minecraft.world.phys.BlockHitResult;\n\n' +
        'public class ' + cblock + ' extends BaseEntityBlock {\n' +
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;\n\n' +
        '    public ' + cblock + '(BlockBehaviour.Properties properties) {\n' +
        '        super(properties);\n' +
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {\n' +
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(FACING);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {\n' +
        '        return new ' + cbe + '(pos, state);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {\n' +
        '        if (!level.isClientSide()) {\n' +
        '            BlockEntity blockEntity = level.getBlockEntity(pos);\n' +
        '            if (blockEntity instanceof ' + cbe + ' crafter) {\n' +
        '                player.openMenu(crafter);\n' +
        '            }\n' +
        '        }\n' +
        '        return InteractionResult.SUCCESS;\n' +
        '    }\n' +
        '}\n');

      add('src/main/java/' + pkgPath + '/' + cbe + '.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.menu.v1.ExtendedMenuProvider;\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.network.chat.Component;\n' +
        'import net.minecraft.server.level.ServerPlayer;\n' +
        'import net.minecraft.util.Unit;\n' +
        'import net.minecraft.world.Container;\n' +
        'import net.minecraft.world.SimpleContainer;\n' +
        'import net.minecraft.world.entity.player.Inventory;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.inventory.AbstractContainerMenu;\n' +
        'import net.minecraft.world.inventory.ContainerLevelAccess;\n' +
        'import net.minecraft.world.item.ItemStack;\n' +
        'import net.minecraft.world.level.block.entity.BlockEntity;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.storage.ValueInput;\n' +
        'import net.minecraft.world.level.storage.ValueOutput;\n\n' +
        'public class ' + cbe + ' extends BlockEntity implements Container, ExtendedMenuProvider<Unit> {\n' +
        '    private final SimpleContainer items = new SimpleContainer(' + cmenu + '.GRID_COUNT);\n\n' +
        '    public ' + cbe + '(BlockPos pos, BlockState state) {\n' +
        '        super(ModBlockEntities.' + cfid + '_ENTITY, pos, state);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void loadAdditional(ValueInput input) {\n' +
        '        super.loadAdditional(input);\n' +
        '        this.items.fromItemList(input.listOrEmpty("Items", ItemStack.CODEC));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void saveAdditional(ValueOutput output) {\n' +
        '        super.saveAdditional(output);\n' +
        '        this.items.storeAsItemList(output.list("Items", ItemStack.CODEC));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public int getContainerSize() {\n' +
        '        return this.items.getContainerSize();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public boolean isEmpty() {\n' +
        '        return this.items.isEmpty();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public ItemStack getItem(int slot) {\n' +
        '        return this.items.getItem(slot);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public ItemStack removeItem(int slot, int amount) {\n' +
        '        return this.items.removeItem(slot, amount);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public ItemStack removeItemNoUpdate(int slot) {\n' +
        '        return this.items.removeItemNoUpdate(slot);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public void setItem(int slot, ItemStack stack) {\n' +
        '        this.items.setItem(slot, stack);\n' +
        '        this.setChanged();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public boolean stillValid(Player player) {\n' +
        '        return Container.stillValidBlockEntity(this, player);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public void clearContent() {\n' +
        '        this.items.clearContent();\n' +
        '        this.setChanged();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public Component getDisplayName() {\n' +
        '        return Component.translatable("container.' + ns + '.' + c.id + '");\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public AbstractContainerMenu createMenu(int syncId, Inventory inventory, Player player) {\n' +
        '        return new ' + cmenu + '(syncId, inventory, this, ContainerLevelAccess.create(this.level, this.getBlockPos()));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public Unit getScreenOpeningData(ServerPlayer player) {\n' +
        '        return Unit.INSTANCE;\n' +
        '    }\n' +
        '}\n');

      add('src/main/java/' + pkgPath + '/' + cmenu + '.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.menu.v1.ExtendedMenuProvider;\n' +
        'import java.util.ArrayList;\n' +
        'import java.util.List;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.server.level.ServerLevel;\n' +
        'import net.minecraft.util.Prediction;\n' +
        'import net.minecraft.world.Container;\n' +
        'import net.minecraft.world.SimpleContainer;\n' +
        'import net.minecraft.world.entity.player.Inventory;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.inventory.AbstractContainerMenu;\n' +
        'import net.minecraft.world.inventory.ContainerLevelAccess;\n' +
        'import net.minecraft.world.inventory.Slot;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.ItemStack;\n' +
        'import net.minecraft.world.item.ItemStackTemplate;\n' +
        'import net.minecraft.world.item.Items;\n' +
        'import net.minecraft.world.item.crafting.CraftingInput;\n' +
        'import net.minecraft.world.item.crafting.RecipeType;\n\n' +
        'public class ' + cmenu + ' extends AbstractContainerMenu {\n' +
        '    public static final int COLS = ' + cols + ';\n' +
        '    public static final int ROWS = ' + rows + ';\n' +
        '    public static final int GRID_COUNT = COLS * ROWS;\n' +
        '    public static final int RESULT_INDEX = GRID_COUNT;\n' +
        '    private static final boolean INHERIT_RECIPES = ' + (inheritRecipes ? 'true' : 'false') + ';\n' +
        '    private static final int GRID_X = ' + gx + ';\n' +
        '    private static final int GRID_Y = ' + gy + ';\n' +
        '    private static final int GRID_STEP = ' + gridStep + ';\n' +
        '    private static final int RESULT_X = ' + rx + ';\n' +
        '    private static final int RESULT_Y = ' + ry + ';\n' +
        '    private static final String[] CRAFT_RESULTS = new String[] { ' + resArr + ' };\n' +
        '    private static final int[] CRAFT_COUNTS = new int[] { ' + cntArr + ' };\n' +
        '    private static final String[][] CRAFT_PATTERNS = new String[][] { ' + patArr + ' };\n' +
        '    private static final String[][][] CRAFT_KEYS = new String[][][] { ' + keyArr + ' };\n\n' +
        '    private final Container container;\n' +
        '    private final ContainerLevelAccess access;\n' +
        '    private final SimpleContainer resultContainer = new SimpleContainer(1);\n' +
        '    private final boolean serverSide;\n' +
        '    private final ItemStack[] cachedGrid = new ItemStack[GRID_COUNT];\n' +
        '    private ItemStack cachedResult = ItemStack.EMPTY;\n' +
        '    private boolean cacheValid;\n\n' +
        '    public ' + cmenu + '(int syncId, Inventory inventory) {\n' +
        '        this(syncId, inventory, new SimpleContainer(GRID_COUNT), ContainerLevelAccess.NULL);\n' +
        '    }\n\n' +
        '    public ' + cmenu + '(int syncId, Inventory inventory, Container container, ContainerLevelAccess access) {\n' +
        '        super(ModMenus.' + cfid + '_MENU, syncId);\n' +
        '        this.container = container;\n' +
        '        this.access = access;\n' +
        '        this.serverSide = !inventory.player.level().isClientSide();\n' +
        '        checkContainerSize(container, GRID_COUNT);\n' +
        '        for (int row = 0; row < ROWS; row++) {\n' +
        '            for (int col = 0; col < COLS; col++) {\n' +
        '                this.addSlot(new GridSlot(container, col + row * COLS, GRID_X + col * GRID_STEP, GRID_Y + row * GRID_STEP));\n' +
        '            }\n' +
        '        }\n' +
        '        this.addSlot(new ResultSlot(this.resultContainer, 0, RESULT_X, RESULT_Y));\n' +
        '        this.addStandardInventorySlots(inventory, 8, 84);\n' +
        '        this.updateResult();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public boolean stillValid(Player player) {\n' +
        '        return stillValid(this.access, player, ModBlocks.' + cfid + ');\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public void broadcastChanges() {\n' +
        '        this.updateResult();\n' +
        '        super.broadcastChanges();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public void slotsChanged(Container container) {\n' +
        '        super.slotsChanged(container);\n' +
        '        this.updateResult();\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public ItemStack quickMoveStack(Player player, int index) {\n' +
        '        if (index < 0 || index >= this.slots.size()) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        Slot slot = this.slots.get(index);\n' +
        '        if (!slot.hasItem()) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        if (index == RESULT_INDEX) {\n' +
        '            ItemStack moved = ItemStack.EMPTY;\n' +
        '            for (int guard = 0; guard < 64; guard++) {\n' +
        '                ItemStack resultStack = slot.getItem();\n' +
        '                if (resultStack.isEmpty()) {\n' +
        '                    break;\n' +
        '                }\n' +
        '                ItemStack available = resultStack.copy();\n' +
        '                if (!this.canFitInPlayer(available)) {\n' +
        '                    break;\n' +
        '                }\n' +
        '                if (moved.isEmpty()) {\n' +
        '                    moved = available.copy();\n' +
        '                } else if (ItemStack.isSameItemSameComponents(moved, available)) {\n' +
        '                    moved.grow(available.getCount());\n' +
        '                } else {\n' +
        '                    break;\n' +
        '                }\n' +
        '                this.placeInPlayer(available);\n' +
        '                slot.onTake(player, available);\n' +
        '            }\n' +
        '            return moved;\n' +
        '        }\n' +
        '        ItemStack stack = slot.getItem();\n' +
        '        ItemStack original = stack.copy();\n' +
        '        if (index < GRID_COUNT) {\n' +
        '            if (!this.moveItemStackTo(stack, GRID_COUNT + 1, this.slots.size(), true)) {\n' +
        '                return ItemStack.EMPTY;\n' +
        '            }\n' +
        '        } else if (!this.moveItemStackTo(stack, 0, GRID_COUNT, false)) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        if (stack.isEmpty()) {\n' +
        '            slot.setByPlayer(ItemStack.EMPTY);\n' +
        '        } else {\n' +
        '            slot.setChanged();\n' +
        '        }\n' +
        '        if (stack.getCount() == original.getCount()) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        slot.onTake(player, stack);\n' +
        '        return original;\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public void removed(Player player) {\n' +
        '        super.removed(player);\n' +
        '        if (!player.level().isClientSide()) {\n' +
        '            this.clearContainer(player, this.container);\n' +
        '            this.container.setChanged();\n' +
        '            this.resultContainer.setItem(0, ItemStack.EMPTY);\n' +
        '        }\n' +
        '    }\n\n' +
        '    private void updateResult() {\n' +
        '        if (!this.serverSide) {\n' +
        '            return;\n' +
        '        }\n' +
        '        if (!this.cacheValid || !this.sameAsCachedGrid()) {\n' +
        '            this.captureGrid();\n' +
        '            this.cachedResult = this.findResult();\n' +
        '            this.cacheValid = true;\n' +
        '        }\n' +
        '        ItemStack current = this.resultContainer.getItem(0);\n' +
        '        if (current.isEmpty() && this.cachedResult.isEmpty()) {\n' +
        '            return;\n' +
        '        }\n' +
        '        if (current.getCount() != this.cachedResult.getCount() || !ItemStack.isSameItemSameComponents(current, this.cachedResult)) {\n' +
        '            this.resultContainer.setItem(0, this.cachedResult.copy());\n' +
        '        }\n' +
        '    }\n\n' +
        '    private boolean sameAsCachedGrid() {\n' +
        '        for (int i = 0; i < GRID_COUNT; i++) {\n' +
        '            ItemStack current = this.container.getItem(i);\n' +
        '            ItemStack cached = this.cachedGrid[i];\n' +
        '            boolean currentEmpty = current.isEmpty();\n' +
        '            boolean cachedEmpty = cached == null || cached.isEmpty();\n' +
        '            if (currentEmpty && cachedEmpty) {\n' +
        '                continue;\n' +
        '            }\n' +
        '            if (currentEmpty != cachedEmpty) {\n' +
        '                return false;\n' +
        '            }\n' +
        '            if (current.getCount() != cached.getCount() || !ItemStack.isSameItemSameComponents(current, cached)) {\n' +
        '                return false;\n' +
        '            }\n' +
        '        }\n' +
        '        return true;\n' +
        '    }\n\n' +
        '    private void captureGrid() {\n' +
        '        for (int i = 0; i < GRID_COUNT; i++) {\n' +
        '            this.cachedGrid[i] = this.container.getItem(i).copy();\n' +
        '        }\n' +
        '    }\n\n' +
        '    private ItemStack findResult() {\n' +
        '        for (int recipe = 0; recipe < CRAFT_RESULTS.length; recipe++) {\n' +
        '            String[] pattern = CRAFT_PATTERNS[recipe];\n' +
        '            if (pattern.length == 0 || pattern.length > ROWS) {\n' +
        '                continue;\n' +
        '            }\n' +
        '            int width = pattern[0].length();\n' +
        '            if (width == 0 || width > COLS) {\n' +
        '                continue;\n' +
        '            }\n' +
        '            for (int row = 0; row + pattern.length <= ROWS; row++) {\n' +
        '                for (int col = 0; col + width <= COLS; col++) {\n' +
        '                    if (this.matchesAt(recipe, pattern, col, row)) {\n' +
        '                        Item item = BuiltInRegistries.ITEM.getValue(Identifier.parse(CRAFT_RESULTS[recipe]));\n' +
        '                        return item == Items.AIR ? ItemStack.EMPTY : new ItemStack(item, CRAFT_COUNTS[recipe]);\n' +
        '                    }\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        if (!INHERIT_RECIPES) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        return this.findInheritedResult();\n' +
        '    }\n\n' +
        '    // Inherited crafting-table recipes: dynamically query RecipeType.CRAFTING so recipes added\n' +
        '    // to the crafting table (this project, vanilla, datapacks, other mods) all work automatically.\n' +
        '    private ItemStack findInheritedResult() {\n' +
        '        if (!this.serverSide) {\n' +
        '            return ItemStack.EMPTY;\n' +
        '        }\n' +
        '        return this.access.evaluate((level, pos) -> {\n' +
        '            if (!(level instanceof ServerLevel serverLevel)) {\n' +
        '                return ItemStack.EMPTY;\n' +
        '            }\n' +
        '            List<ItemStack> items = new ArrayList<>(GRID_COUNT);\n' +
        '            for (int i = 0; i < GRID_COUNT; i++) {\n' +
        '                items.add(this.container.getItem(i));\n' +
        '            }\n' +
        '            CraftingInput input = CraftingInput.of(COLS, ROWS, items);\n' +
        '            if (input.isEmpty()) {\n' +
        '                return ItemStack.EMPTY;\n' +
        '            }\n' +
        '            return serverLevel.recipeAccess()\n' +
        '                .getRecipeFor(RecipeType.CRAFTING, input, serverLevel)\n' +
        '                .map(holder -> {\n' +
        '                    ItemStack result = holder.value().assemble(input);\n' +
        '                    return result.isItemEnabled(serverLevel.enabledFeatures()) ? result : ItemStack.EMPTY;\n' +
        '                })\n' +
        '                .orElse(ItemStack.EMPTY);\n' +
        '        }, ItemStack.EMPTY);\n' +
        '    }\n\n' +
        '    private boolean matchesAt(int recipe, String[] pattern, int originCol, int originRow) {\n' +
        '        int height = pattern.length;\n' +
        '        int width = pattern[0].length();\n' +
        '        for (int row = 0; row < ROWS; row++) {\n' +
        '            for (int col = 0; col < COLS; col++) {\n' +
        '                ItemStack stack = this.container.getItem(col + row * COLS);\n' +
        '                int pr = row - originRow;\n' +
        '                int pc = col - originCol;\n' +
        '                if (pr >= 0 && pr < height && pc >= 0 && pc < width) {\n' +
        '                    char symbol = pattern[pr].charAt(pc);\n' +
        '                    if (symbol == \' \') {\n' +
        '                        if (!stack.isEmpty()) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                    } else {\n' +
        '                        if (stack.isEmpty()) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                        Item expected = resolveKey(recipe, symbol);\n' +
        '                        if (expected == null || stack.getItem() != expected) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                    }\n' +
        '                } else if (!stack.isEmpty()) {\n' +
        '                    return false;\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        return true;\n' +
        '    }\n\n' +
        '    private static Item resolveKey(int recipe, char symbol) {\n' +
        '        if (recipe < 0 || recipe >= CRAFT_KEYS.length) {\n' +
        '            return null;\n' +
        '        }\n' +
        '        for (String[] pair : CRAFT_KEYS[recipe]) {\n' +
        '            if (pair.length == 2 && pair[0].length() == 1 && pair[0].charAt(0) == symbol) {\n' +
        '                Item item = BuiltInRegistries.ITEM.getValue(Identifier.parse(pair[1]));\n' +
        '                return item == Items.AIR ? null : item;\n' +
        '            }\n' +
        '        }\n' +
        '        return null;\n' +
        '    }\n\n' +
        '    private void consumeIngredients(Player player) {\n' +
        '        for (int i = 0; i < GRID_COUNT; i++) {\n' +
        '            ItemStack stack = this.container.getItem(i);\n' +
        '            if (stack.isEmpty()) {\n' +
        '                continue;\n' +
        '            }\n' +
        '            ItemStackTemplate remainder = this.serverSide ? stack.getItem().getCraftingRemainder() : null;\n' +
        '            this.container.removeItem(i, 1);\n' +
        '            if (remainder != null) {\n' +
        '                ItemStack extra = remainder.create();\n' +
        '                ItemStack left = this.container.getItem(i);\n' +
        '                if (left.isEmpty()) {\n' +
        '                    this.container.setItem(i, extra);\n' +
        '                } else if (ItemStack.isSameItemSameComponents(left, extra) && left.getCount() + extra.getCount() <= this.container.getMaxStackSize(left)) {\n' +
        '                    left.grow(extra.getCount());\n' +
        '                    this.container.setChanged();\n' +
        '                } else {\n' +
        '                    player.getInventory().placeItemBackInInventory(extra, Prediction.PREDICTED);\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        this.container.setChanged();\n' +
        '        this.updateResult();\n' +
        '    }\n\n' +
        '    private boolean canFitInPlayer(ItemStack stack) {\n' +
        '        int remaining = stack.getCount();\n' +
        '        for (int i = GRID_COUNT + 1; i < this.slots.size(); i++) {\n' +
        '            Slot slot = this.slots.get(i);\n' +
        '            ItemStack existing = slot.getItem();\n' +
        '            if (existing.isEmpty()) {\n' +
        '                remaining -= Math.min(remaining, slot.getMaxStackSize(stack));\n' +
        '            } else if (ItemStack.isSameItemSameComponents(existing, stack)) {\n' +
        '                remaining -= Math.min(remaining, slot.getMaxStackSize(existing) - existing.getCount());\n' +
        '            }\n' +
        '            if (remaining <= 0) {\n' +
        '                return true;\n' +
        '            }\n' +
        '        }\n' +
        '        return false;\n' +
        '    }\n\n' +
        '    private void placeInPlayer(ItemStack stack) {\n' +
        '        for (int i = GRID_COUNT + 1; i < this.slots.size() && !stack.isEmpty(); i++) {\n' +
        '            Slot slot = this.slots.get(i);\n' +
        '            ItemStack existing = slot.getItem();\n' +
        '            if (existing.isEmpty()) {\n' +
        '                int move = Math.min(stack.getCount(), slot.getMaxStackSize(stack));\n' +
        '                ItemStack placed = stack.copy();\n' +
        '                placed.setCount(move);\n' +
        '                slot.setByPlayer(placed);\n' +
        '                stack.shrink(move);\n' +
        '            } else if (ItemStack.isSameItemSameComponents(existing, stack)) {\n' +
        '                int move = Math.min(stack.getCount(), slot.getMaxStackSize(existing) - existing.getCount());\n' +
        '                if (move > 0) {\n' +
        '                    ItemStack placed = existing.copy();\n' +
        '                    placed.setCount(existing.getCount() + move);\n' +
        '                    slot.setByPlayer(placed);\n' +
        '                    stack.shrink(move);\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '    }\n\n' +
        '    private class GridSlot extends Slot {\n' +
        '        public GridSlot(Container container, int slot, int x, int y) {\n' +
        '            super(container, slot, x, y, Slot.Section.INPUT);\n' +
        '        }\n\n' +
        '        @Override\n' +
        '        public void setChanged() {\n' +
        '            super.setChanged();\n' +
        '            ' + cmenu + '.this.updateResult();\n' +
        '        }\n' +
        '    }\n\n' +
        '    private class ResultSlot extends Slot {\n' +
        '        public ResultSlot(Container container, int slot, int x, int y) {\n' +
        '            super(container, slot, x, y, Slot.Section.RESULT);\n' +
        '        }\n\n' +
        '        @Override\n' +
        '        public boolean mayPlace(ItemStack stack) {\n' +
        '            return false;\n' +
        '        }\n\n' +
        '        @Override\n' +
        '        public void onTake(Player player, ItemStack stack) {\n' +
        '            super.onTake(player, stack);\n' +
        '            ' + cmenu + '.this.consumeIngredients(player);\n' +
        '        }\n' +
        '    }\n' +
        '}\n');
    });

    // ---------------- custom furnaces (java files)
    crafters.forEach(function (c) {
      if (crafterKindOf(c) !== 'furnace') return;
      var ffid = field(c.id);
      var fpcl = pascal(c.id);
      var fblock = fpcl + 'FurnaceBlock';
      var fbe = fpcl + 'FurnaceBlockEntity';
      var fmenu = fpcl + 'FurnaceMenu';
      var burnSpeed = clamp(crafterBurnSpeed(c), 0.1, 20);
      var inheritRecipes = crafterInheritsRecipes(c);
      var fRecipes = recipes.filter(function (r) { return r.type === 'station' && String(r.station || '').trim() === c.id; });
      var inArr = fRecipes.map(function (r) { return javaStr(stationRecipeIngredient(r)); }).join(', ');
      var outArr = fRecipes.map(function (r) { return javaStr((r.result || {}).id || 'minecraft:air'); }).join(', ');
      var cntArr = fRecipes.map(function (r) { return String(clamp(ji((r.result || {}).count, 1), 1, 64)); }).join(', ');

      add('src/main/java/' + pkgPath + '/' + fblock + '.java', [
        'package ' + pkg + ';',
        '',
        'import net.minecraft.core.BlockPos;',
        'import net.minecraft.core.Direction;',
        'import net.minecraft.server.level.ServerLevel;',
        'import net.minecraft.world.InteractionResult;',
        'import net.minecraft.world.entity.player.Player;',
        'import net.minecraft.world.item.context.BlockPlaceContext;',
        'import net.minecraft.world.level.Level;',
        'import net.minecraft.world.level.block.BaseEntityBlock;',
        'import net.minecraft.world.level.block.Block;',
        'import net.minecraft.world.level.block.entity.BlockEntity;',
        'import net.minecraft.world.level.block.entity.BlockEntityTicker;',
        'import net.minecraft.world.level.block.entity.BlockEntityType;',
        'import net.minecraft.world.level.block.state.BlockBehaviour;',
        'import net.minecraft.world.level.block.state.BlockState;',
        'import net.minecraft.world.level.block.state.StateDefinition;',
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;',
        'import net.minecraft.world.level.block.state.properties.EnumProperty;',
        'import net.minecraft.world.phys.BlockHitResult;',
        '',
        'public class ' + fblock + ' extends BaseEntityBlock {',
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;',
        '',
        '    public ' + fblock + '(BlockBehaviour.Properties properties) {',
        '        super(properties);',
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH));',
        '    }',
        '',
        '    @Override',
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {',
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());',
        '    }',
        '',
        '    @Override',
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {',
        '        builder.add(FACING);',
        '    }',
        '',
        '    @Override',
        '    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {',
        '        return new ' + fbe + '(pos, state);',
        '    }',
        '',
        '    @Override',
        '    public <T extends BlockEntity> BlockEntityTicker<T> getTicker(Level level, BlockState state, BlockEntityType<T> type) {',
        '        if (level.isClientSide()) {',
        '            return null;',
        '        }',
        '        ServerLevel serverLevel = (ServerLevel) level;',
        '        return createTickerHelper(type, ModBlockEntities.' + ffid + '_ENTITY, (tickLevel, tickPos, tickState, furnace) -> ' + fbe + '.serverTick(serverLevel, tickPos, tickState, furnace));',
        '    }',
        '',
        '    @Override',
        '    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {',
        '        if (!level.isClientSide()) {',
        '            BlockEntity blockEntity = level.getBlockEntity(pos);',
        '            if (blockEntity instanceof ' + fbe + ' furnace) {',
        '                player.openMenu(furnace);',
        '            }',
        '        }',
        '        return InteractionResult.SUCCESS;',
        '    }',
        '}',
        ''
      ].join('\n'));

      add('src/main/java/' + pkgPath + '/' + fbe + '.java', [
        'package ' + pkg + ';',
        '',
        'import net.fabricmc.fabric.api.menu.v1.ExtendedMenuProvider;',
        'import net.minecraft.core.BlockPos;',
        'import net.minecraft.core.NonNullList;',
        'import net.minecraft.core.component.DataComponents;',
        'import net.minecraft.core.registries.BuiltInRegistries;',
        'import net.minecraft.network.chat.Component;',
        'import net.minecraft.resources.Identifier;',
        'import net.minecraft.server.level.ServerLevel;',
        'import net.minecraft.server.level.ServerPlayer;',
        'import net.minecraft.util.Unit;',
        'import net.minecraft.world.ContainerHelper;',
        'import net.minecraft.world.Containers;',
        'import net.minecraft.world.entity.player.Inventory;',
        'import net.minecraft.world.inventory.AbstractContainerMenu;',
        'import net.minecraft.world.inventory.ContainerData;',
        'import net.minecraft.world.inventory.ContainerLevelAccess;',
        'import net.minecraft.world.item.Item;',
        'import net.minecraft.world.item.ItemStack;',
        'import net.minecraft.world.item.ItemStackTemplate;',
        'import net.minecraft.world.item.Items;',
        'import net.minecraft.world.item.component.CookingFuel;',
        'import net.minecraft.world.item.crafting.RecipeManager;',
        'import net.minecraft.world.item.crafting.RecipeType;',
        'import net.minecraft.world.item.crafting.SingleRecipeInput;',
        'import net.minecraft.world.item.crafting.SmeltingRecipe;',
        'import net.minecraft.world.level.block.entity.BaseContainerBlockEntity;',
        'import net.minecraft.world.level.block.state.BlockState;',
        'import net.minecraft.world.level.storage.ValueInput;',
        'import net.minecraft.world.level.storage.ValueOutput;',
        'import net.minecraft.world.level.storage.loot.providers.number.floats.ResolvableFloat;',
        'import net.minecraft.world.level.storage.loot.providers.number.ints.ResolvableInt;',
        '',
        'public class ' + fbe + ' extends BaseContainerBlockEntity implements ExtendedMenuProvider<Unit> {',
        '    public static final int SLOT_INPUT = 0;',
        '    public static final int SLOT_FUEL = 1;',
        '    public static final int SLOT_RESULT = 2;',
        '    public static final int SLOT_COUNT = 3;',
        '    public static final float BURN_SPEED = ' + jf(burnSpeed) + ';',
        '    public static final boolean INHERIT_RECIPES = ' + (inheritRecipes ? 'true' : 'false') + ';',
        '    private static final int BASE_COOK_TIME = 200;',
        '    private static final String[] RECIPE_INPUTS = new String[] { ' + inArr + ' };',
        '    private static final String[] RECIPE_OUTPUTS = new String[] { ' + outArr + ' };',
        '    private static final int[] RECIPE_COUNTS = new int[] { ' + cntArr + ' };',
        '',
        '    private NonNullList<ItemStack> items = NonNullList.withSize(SLOT_COUNT, ItemStack.EMPTY);',
        '    private int litTimeRemaining;',
        '    private int litTotalTime;',
        '    private int cookingProgress;',
        '    private int cookingTotalTime;',
        '    private int cookingBaseTime = BASE_COOK_TIME;',
        '    private float fuelSpeedMultiplier = 1.0F;',
        '    private final RecipeManager.CachedCheck<SingleRecipeInput, SmeltingRecipe> smeltingCheck = RecipeManager.createCheck(RecipeType.SMELTING);',
        '    private final ContainerData dataAccess = new ContainerData() {',
        '        @Override',
        '        public int get(int index) {',
        '            return switch (index) {',
        '                case 0 -> ' + fbe + '.this.litTimeRemaining;',
        '                case 1 -> ' + fbe + '.this.litTotalTime;',
        '                case 2 -> ' + fbe + '.this.cookingProgress;',
        '                case 3 -> ' + fbe + '.this.cookingTotalTime;',
        '                default -> 0;',
        '            };',
        '        }',
        '',
        '        @Override',
        '        public void set(int index, int value) {',
        '            switch (index) {',
        '                case 0 -> ' + fbe + '.this.litTimeRemaining = value;',
        '                case 1 -> ' + fbe + '.this.litTotalTime = value;',
        '                case 2 -> ' + fbe + '.this.cookingProgress = value;',
        '                case 3 -> ' + fbe + '.this.cookingTotalTime = value;',
        '                default -> { }',
        '            }',
        '        }',
        '',
        '        @Override',
        '        public int getCount() {',
        '            return 4;',
        '        }',
        '    };',
        '',
        '    public ' + fbe + '(BlockPos pos, BlockState state) {',
        '        super(ModBlockEntities.' + ffid + '_ENTITY, pos, state);',
        '    }',
        '',
        '    @Override',
        '    protected Component getDefaultName() {',
        '        return Component.translatable("container.' + ns + '.' + c.id + '");',
        '    }',
        '',
        '    @Override',
        '    protected NonNullList<ItemStack> getItems() {',
        '        return this.items;',
        '    }',
        '',
        '    @Override',
        '    protected void setItems(NonNullList<ItemStack> items) {',
        '        this.items = items;',
        '    }',
        '',
        '    @Override',
        '    public int getContainerSize() {',
        '        return SLOT_COUNT;',
        '    }',
        '',
        '    @Override',
        '    protected void loadAdditional(ValueInput input) {',
        '        super.loadAdditional(input);',
        '        this.items = NonNullList.withSize(SLOT_COUNT, ItemStack.EMPTY);',
        '        ContainerHelper.loadAllItems(input, this.items);',
        '        this.cookingProgress = input.getIntOr("cooking_time_spent", 0);',
        '        this.cookingTotalTime = input.getIntOr("cooking_total_time", 0);',
        '        this.cookingBaseTime = input.getIntOr("cooking_base_time", BASE_COOK_TIME);',
        '        this.litTimeRemaining = input.getIntOr("lit_time_remaining", 0);',
        '        this.litTotalTime = input.getIntOr("lit_total_time", 0);',
        '        this.fuelSpeedMultiplier = input.getFloatOr("speed_multiplier", 1.0F);',
        '    }',
        '',
        '    @Override',
        '    protected void saveAdditional(ValueOutput output) {',
        '        super.saveAdditional(output);',
        '        output.putInt("cooking_time_spent", this.cookingProgress);',
        '        output.putInt("cooking_total_time", this.cookingTotalTime);',
        '        output.putInt("cooking_base_time", this.cookingBaseTime);',
        '        output.putInt("lit_time_remaining", this.litTimeRemaining);',
        '        output.putInt("lit_total_time", this.litTotalTime);',
        '        output.putFloat("speed_multiplier", this.fuelSpeedMultiplier);',
        '        ContainerHelper.saveAllItems(output, this.items);',
        '    }',
        '',
        '    @Override',
        '    public void setItem(int slot, ItemStack stack) {',
        '        ItemStack previous = slot >= 0 && slot < SLOT_COUNT ? this.items.get(slot) : ItemStack.EMPTY;',
        '        boolean sameInput = slot == SLOT_INPUT && !stack.isEmpty() && ItemStack.isSameItemSameComponents(previous, stack);',
        '        super.setItem(slot, stack);',
        '        if (slot == SLOT_INPUT && !sameInput && this.level instanceof ServerLevel) {',
        '            this.cookingBaseTime = BASE_COOK_TIME;',
        '            this.cookingTotalTime = this.currentCookTime();',
        '            this.cookingProgress = 0;',
        '            this.setChanged();',
        '        }',
        '    }',
        '',
        '    @Override',
        '    public boolean canPlaceItem(int slot, ItemStack stack) {',
        '        if (slot == SLOT_RESULT) {',
        '            return false;',
        '        }',
        '        if (slot == SLOT_FUEL) {',
        '            ItemStack existing = this.items.get(SLOT_FUEL);',
        '            return stack.has(DataComponents.COOKING_FUEL) || (stack.is(Items.BUCKET) && !existing.is(Items.BUCKET));',
        '        }',
        '        return slot == SLOT_INPUT;',
        '    }',
        '',
        '    @Override',
        '    protected AbstractContainerMenu createMenu(int syncId, Inventory inventory) {',
        '        return new ' + fmenu + '(syncId, inventory, this, ContainerLevelAccess.create(this.level, this.getBlockPos()), this.dataAccess);',
        '    }',
        '',
        '    @Override',
        '    public Unit getScreenOpeningData(ServerPlayer player) {',
        '        return Unit.INSTANCE;',
        '    }',
        '',
        '    public static int findRecipeIndex(ItemStack input) {',
        '        if (input.isEmpty()) {',
        '            return -1;',
        '        }',
        '        Item item = input.getItem();',
        '        for (int i = 0; i < RECIPE_INPUTS.length; i++) {',
        '            Item expected = BuiltInRegistries.ITEM.getValue(Identifier.parse(RECIPE_INPUTS[i]));',
        '            if (expected != Items.AIR && expected == item) {',
        '                return i;',
        '            }',
        '        }',
        '        return -1;',
        '    }',
        '',
        '    public static boolean isRecipeInput(ItemStack stack) {',
        '        return findRecipeIndex(stack) >= 0;',
        '    }',
        '',
        '    private static ItemStack resultFor(int recipe) {',
        '        if (recipe < 0 || recipe >= RECIPE_OUTPUTS.length) {',
        '            return ItemStack.EMPTY;',
        '        }',
        '        Item item = BuiltInRegistries.ITEM.getValue(Identifier.parse(RECIPE_OUTPUTS[recipe]));',
        '        if (item == Items.AIR) {',
        '            return ItemStack.EMPTY;',
        '        }',
        '        return new ItemStack(item, Math.max(1, RECIPE_COUNTS[recipe]));',
        '    }',
        '',
        '    // Inherited furnace recipes: dynamically query RecipeType.SMELTING so recipes added\n' +
        '    // to the furnace (this project, vanilla, datapacks, other mods) all work automatically.\n' +
        '    private CookingMatch findMatch(ServerLevel level, ItemStack input) {',
        '        int custom = findRecipeIndex(input);',
        '        if (custom >= 0) {',
        '            ItemStack customResult = resultFor(custom);',
        '            if (!customResult.isEmpty()) {',
        '                return new CookingMatch(customResult, BASE_COOK_TIME, false);',
        '            }',
        '        }',
        '        if (!INHERIT_RECIPES) {',
        '            return null;',
        '        }',
        '        SingleRecipeInput single = new SingleRecipeInput(input);',
        '        SmeltingRecipe recipe = this.smeltingCheck.getRecipeFor(single, level).map(holder -> holder.value()).orElse(null);',
        '        if (recipe == null) {',
        '            return null;',
        '        }',
        '        ItemStack result = recipe.assemble(single);',
        '        if (result.isEmpty() || !result.isItemEnabled(level.enabledFeatures())) {',
        '            return null;',
        '        }',
        '        return new CookingMatch(result, Math.max(1, recipe.cookingTime()), true);',
        '    }',
        '',
        '    private record CookingMatch(ItemStack result, int baseCookTime, boolean inherited) {',
        '    }',
        '',
        '    private int currentCookTime() {',
        '        float speed = BURN_SPEED * (this.fuelSpeedMultiplier > 0.0F ? this.fuelSpeedMultiplier : 1.0F);',
        '        if (speed <= 0.0F) {',
        '            speed = BURN_SPEED;',
        '        }',
        '        return Math.max(1, (int) Math.ceil((double) Math.max(1, this.cookingBaseTime) / (double) speed));',
        '    }',
        '',
        '    private int fuelBurnDuration(ServerLevel level, ItemStack fuel) {',
        '        int raw = ResolvableInt.getFromItem(fuel, DataComponents.COOKING_FUEL, CookingFuel::burnTime, this.getLootContext(level), 0);',
        '        if (raw <= 0) {',
        '            return 0;',
        '        }',
        '        return Math.max(1, (int) Math.ceil((double) raw / (double) BURN_SPEED));',
        '    }',
        '',
        '    private float fuelSpeed(ServerLevel level, ItemStack fuel) {',
        '        float raw = ResolvableFloat.getFromItem(fuel, DataComponents.COOKING_FUEL, CookingFuel::speedMultiplier, this.getLootContext(level), 1.0F);',
        '        return raw > 0.0F ? raw : 1.0F;',
        '    }',
        '',
        '    private boolean canBurn(ItemStack result) {',
        '        int limit = Math.min(this.getMaxStackSize(), result.getMaxStackSize());',
        '        if (result.getCount() > limit) {',
        '            return false;',
        '        }',
        '        ItemStack output = this.items.get(SLOT_RESULT);',
        '        if (output.isEmpty()) {',
        '            return true;',
        '        }',
        '        if (!ItemStack.isSameItemSameComponents(output, result)) {',
        '            return false;',
        '        }',
        '        return output.getCount() + result.getCount() <= limit;',
        '    }',
        '',
        '    private void consumeFuel(ServerLevel level, BlockPos pos) {',
        '        ItemStack fuel = this.items.get(SLOT_FUEL);',
        '        if (fuel.isEmpty()) {',
        '            return;',
        '        }',
        '        ItemStackTemplate remainder = fuel.getItem().getCraftingRemainder();',
        '        ItemStack newFuel = fuel;',
        '        fuel.shrink(1);',
        '        if (remainder != null) {',
        '            ItemStack remainderStack = remainder.create();',
        '            if (fuel.isEmpty()) {',
        '                newFuel = remainderStack;',
        '            } else {',
        '                Containers.dropItemStack(level, pos.getX(), pos.getY(), pos.getZ(), remainderStack);',
        '            }',
        '        }',
        '        this.items.set(SLOT_FUEL, newFuel);',
        '    }',
        '',
        '    private void finishRecipe(CookingMatch match) {',
        '        ItemStack result = match.result();',
        '        ItemStack output = this.items.get(SLOT_RESULT);',
        '        if (output.isEmpty()) {',
        '            this.items.set(SLOT_RESULT, result.copy());',
        '        } else if (ItemStack.isSameItemSameComponents(output, result)) {',
        '            output.grow(result.getCount());',
        '        }',
        '        ItemStack input = this.items.get(SLOT_INPUT);',
        '        if (match.inherited() && input.is(Items.WET_SPONGE)) {',
        '            ItemStack fuel = this.items.get(SLOT_FUEL);',
        '            if (fuel.is(Items.BUCKET)) {',
        '                this.items.set(SLOT_FUEL, new ItemStack(Items.WATER_BUCKET));',
        '            }',
        '        }',
        '        input.shrink(1);',
        '    }',
        '',
        '    public static void serverTick(ServerLevel level, BlockPos pos, BlockState state, ' + fbe + ' furnace) {',
        '        boolean changed = false;',
        '        boolean wasLit = furnace.litTimeRemaining > 0;',
        '        boolean lit;',
        '        if (furnace.litTimeRemaining > 0) {',
        '            furnace.litTimeRemaining--;',
        '            lit = furnace.litTimeRemaining > 0;',
        '            changed = true;',
        '        } else {',
        '            lit = false;',
        '        }',
        '        ItemStack fuel = furnace.items.get(SLOT_FUEL);',
        '        ItemStack input = furnace.items.get(SLOT_INPUT);',
        '        boolean hasInput = !input.isEmpty();',
        '        boolean hasFuel = !fuel.isEmpty();',
        '        if (lit || (hasFuel && hasInput)) {',
        '            if (hasInput) {',
        '                CookingMatch match = furnace.findMatch(level, input);',
        '                if (match != null && furnace.canBurn(match.result())) {',
        '                    if (furnace.cookingBaseTime != match.baseCookTime()) {',
        '                        float ratio = furnace.cookingProgress > 0 && furnace.cookingTotalTime > 0 ? (float) furnace.cookingProgress / (float) furnace.cookingTotalTime : 0.0F;',
        '                        furnace.cookingBaseTime = match.baseCookTime();',
        '                        furnace.cookingTotalTime = furnace.currentCookTime();',
        '                        if (ratio > 0.0F) {',
        '                            furnace.cookingProgress = Math.min(furnace.cookingTotalTime, (int) Math.ceil((double) (ratio * (float) furnace.cookingTotalTime)));',
        '                        }',
        '                        changed = true;',
        '                    }',
        '                    if (!lit) {',
        '                        int burn = furnace.fuelBurnDuration(level, fuel);',
        '                        float speed = furnace.fuelSpeed(level, fuel);',
        '                        furnace.litTimeRemaining = burn;',
        '                        furnace.litTotalTime = burn;',
        '                        furnace.fuelSpeedMultiplier = speed;',
        '                        if (burn > 0) {',
        '                            if (furnace.cookingTotalTime > 0 && furnace.cookingProgress > 0 && furnace.cookingProgress < furnace.cookingTotalTime) {',
        '                                float ratio = (float) furnace.cookingProgress / (float) furnace.cookingTotalTime;',
        '                                furnace.cookingTotalTime = furnace.currentCookTime();',
        '                                furnace.cookingProgress = (int) Math.ceil((double) (ratio * (float) furnace.cookingTotalTime));',
        '                            } else {',
        '                                furnace.cookingTotalTime = furnace.currentCookTime();',
        '                            }',
        '                            furnace.consumeFuel(level, pos);',
        '                            lit = true;',
        '                            changed = true;',
        '                        }',
        '                    }',
        '                    if (lit) {',
        '                        if (furnace.cookingTotalTime <= 0) {',
        '                            furnace.cookingTotalTime = furnace.currentCookTime();',
        '                        }',
        '                        furnace.cookingProgress++;',
        '                        if (furnace.cookingProgress >= furnace.cookingTotalTime) {',
        '                            furnace.cookingProgress = 0;',
        '                            furnace.cookingTotalTime = furnace.currentCookTime();',
        '                            furnace.finishRecipe(match);',
        '                            changed = true;',
        '                        }',
        '                    } else {',
        '                        furnace.cookingProgress = 0;',
        '                    }',
        '                } else {',
        '                    furnace.cookingProgress = 0;',
        '                }',
        '            } else {',
        '                furnace.cookingProgress = 0;',
        '            }',
        '        } else if (furnace.cookingProgress > 0) {',
        '            int cooled = Math.max(0, Math.min(furnace.cookingProgress - 2, furnace.cookingTotalTime));',
        '            if (cooled != furnace.cookingProgress) {',
        '                furnace.cookingProgress = cooled;',
        '                changed = true;',
        '            }',
        '        }',
        '        if (wasLit != lit) {',
        '            changed = true;',
        '        }',
        '        if (changed) {',
        '            furnace.setChanged();',
        '        }',
        '    }',
        '}',
        ''
      ].join('\n'));

      add('src/main/java/' + pkgPath + '/' + fmenu + '.java', [
        'package ' + pkg + ';',
        '',
        'import net.minecraft.core.component.DataComponents;',
        'import net.minecraft.network.chat.Component;',
        'import net.minecraft.world.Container;',
        'import net.minecraft.world.SimpleContainer;',
        'import net.minecraft.world.entity.player.Inventory;',
        'import net.minecraft.world.entity.player.Player;',
        'import net.minecraft.world.inventory.AbstractContainerMenu;',
        'import net.minecraft.world.inventory.ContainerData;',
        'import net.minecraft.world.inventory.ContainerLevelAccess;',
        'import net.minecraft.world.inventory.FurnaceResultSlot;',
        'import net.minecraft.world.inventory.SimpleContainerData;',
        'import net.minecraft.world.inventory.Slot;',
        'import net.minecraft.world.item.ItemStack;',
        'import net.minecraft.world.item.Items;',
        'import net.minecraft.world.item.crafting.RecipePropertySet;',
        '',
        'public class ' + fmenu + ' extends AbstractContainerMenu {',
        '    public static final int SLOT_INPUT = 0;',
        '    public static final int SLOT_FUEL = 1;',
        '    public static final int SLOT_RESULT = 2;',
        '    private static final int DATA_COUNT = 4;',
        '    private final ContainerLevelAccess access;',
        '    private final ContainerData data;',
        '',
        '    public ' + fmenu + '(int syncId, Inventory inventory) {',
        '        this(syncId, inventory, new SimpleContainer(3), ContainerLevelAccess.NULL, new SimpleContainerData(DATA_COUNT));',
        '    }',
        '',
        '    public ' + fmenu + '(int syncId, Inventory inventory, Container container, ContainerLevelAccess access, ContainerData data) {',
        '        super(ModMenus.' + ffid + '_MENU, syncId);',
        '        checkContainerSize(container, 3);',
        '        checkContainerDataCount(data, DATA_COUNT);',
        '        this.access = access;',
        '        this.data = data;',
        '        this.addSlot(new InputSlot(container, SLOT_INPUT, 56, 17));',
        '        this.addSlot(new FuelSlot(container, SLOT_FUEL, 56, 53));',
        '        this.addSlot(new FurnaceResultSlot(inventory.player, container, SLOT_RESULT, 116, 35));',
        '        this.addStandardInventorySlots(inventory, 8, 84);',
        '        this.addDataSlots(data);',
        '    }',
        '',
        '    @Override',
        '    public boolean stillValid(Player player) {',
        '        return stillValid(this.access, player, ModBlocks.' + ffid + ');',
        '    }',
        '',
        '    public float getLitProgress() {',
        '        int total = this.data.get(1);',
        '        if (total == 0) {',
        '            total = 200;',
        '        }',
        '        return Math.clamp((float) this.data.get(0) / (float) total, 0.0F, 1.0F);',
        '    }',
        '',
        '    public float getBurnProgress() {',
        '        int progress = this.data.get(2);',
        '        int total = this.data.get(3);',
        '        if (total == 0 || progress == 0) {',
        '            return 0.0F;',
        '        }',
        '        return Math.clamp((float) progress / (float) total, 0.0F, 1.0F);',
        '    }',
        '',
        '    public boolean isLit() {',
        '        return this.data.get(0) > 0;',
        '    }',
        '',
        '    private static boolean isFuel(ItemStack stack) {',
        '        return stack.has(DataComponents.COOKING_FUEL);',
        '    }',
        '',
        '    private boolean canSmelt(ItemStack stack) {',
        '        if (' + fbe + '.isRecipeInput(stack)) {',
        '            return true;',
        '        }',
        '        if (!' + fbe + '.INHERIT_RECIPES) {',
        '            return false;',
        '        }',
        '        return this.access.evaluate((level, pos) -> level.recipeAccess().propertySet(RecipePropertySet.FURNACE_INPUT).test(stack), false);',
        '    }',
        '',
        '    @Override',
        '    public ItemStack quickMoveStack(Player player, int index) {',
        '        if (index < 0 || index >= this.slots.size()) {',
        '            return ItemStack.EMPTY;',
        '        }',
        '        Slot slot = this.slots.get(index);',
        '        if (slot == null || !slot.hasItem()) {',
        '            return ItemStack.EMPTY;',
        '        }',
        '        ItemStack stack = slot.getItem();',
        '        ItemStack moved = stack.copy();',
        '        if (index == SLOT_RESULT) {',
        '            if (!this.moveItemStackTo(stack, 3, 39, true)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '            slot.onQuickCraft(stack, moved);',
        '        } else if (index == SLOT_FUEL || index == SLOT_INPUT) {',
        '            if (!this.moveItemStackTo(stack, 3, 39, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '        } else if (this.canSmelt(stack)) {',
        '            if (!this.moveItemStackTo(stack, SLOT_INPUT, SLOT_INPUT + 1, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '        } else if (isFuel(stack)) {',
        '            if (!this.moveItemStackTo(stack, SLOT_FUEL, SLOT_FUEL + 1, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '        } else if (index >= 3 && index < 30) {',
        '            if (!this.moveItemStackTo(stack, 30, 39, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '        } else if (index >= 30 && index < 39) {',
        '            if (!this.moveItemStackTo(stack, 3, 30, false)) {',
        '                return ItemStack.EMPTY;',
        '            }',
        '        }',
        '        if (stack.isEmpty()) {',
        '            slot.setByPlayer(ItemStack.EMPTY);',
        '        } else {',
        '            slot.setChanged();',
        '        }',
        '        if (stack.getCount() == moved.getCount()) {',
        '            return ItemStack.EMPTY;',
        '        }',
        '        slot.onTake(player, stack);',
        '        return moved;',
        '    }',
        '',
        '    private class InputSlot extends Slot {',
        '        InputSlot(Container container, int slot, int x, int y) {',
        '            super(container, slot, x, y, Slot.Section.INPUT);',
        '        }',
        '',
        '        @Override',
        '        public Component getNarrationName() {',
        '            return Component.translatable("narration.slot.name.ingredient");',
        '        }',
        '    }',
        '',
        '    private class FuelSlot extends Slot {',
        '        FuelSlot(Container container, int slot, int x, int y) {',
        '            super(container, slot, x, y, Slot.Section.FUEL);',
        '        }',
        '',
        '        @Override',
        '        public boolean mayPlace(ItemStack stack) {',
        '            return isFuel(stack) || stack.is(Items.BUCKET);',
        '        }',
        '',
        '        @Override',
        '        public int getMaxStackSize(ItemStack stack) {',
        '            return stack.is(Items.BUCKET) ? 1 : super.getMaxStackSize(stack);',
        '        }',
        '',
        '        @Override',
        '        public Component getNarrationName() {',
        '            return Component.translatable("narration.slot.name.fuel");',
        '        }',
        '    }',
        '}',
        ''
      ].join('\n'));
    });

    if (container || crafters.length) {
      var beFields = [];
      var beBody = [];
      if (container) {
        var contFid = field(container.id);
        beFields.push('    public static BlockEntityType<StorageBlockEntity> STORAGE;');
        beBody.push('        STORAGE = Registry.register(BuiltInRegistries.BLOCK_ENTITY_TYPE, ResourceKey.create(Registries.BLOCK_ENTITY_TYPE, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + container.id + '")), new BlockEntityType<>(StorageBlockEntity::new, Set.of(ModBlocks.' + contFid + ')));');
      }
      crafters.forEach(function (c) {
        var bcfid = field(c.id);
        var bcpcl = pascal(c.id);
        var bcbe = bcpcl + (crafterKindOf(c) === 'furnace' ? 'FurnaceBlockEntity' : 'CrafterBlockEntity');
        beFields.push('    public static BlockEntityType<' + bcbe + '> ' + bcfid + '_ENTITY;');
        beBody.push('        ' + bcfid + '_ENTITY = Registry.register(BuiltInRegistries.BLOCK_ENTITY_TYPE, ResourceKey.create(Registries.BLOCK_ENTITY_TYPE, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + c.id + '")), new BlockEntityType<>(' + bcbe + '::new, Set.of(ModBlocks.' + bcfid + ')));');
      });
      add('src/main/java/' + pkgPath + '/ModBlockEntities.java',
        'package ' + pkg + ';\n\n' +
        'import java.util.Set;\n' +
        'import net.minecraft.core.Registry;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.level.block.entity.BlockEntityType;\n\n' +
        'public class ModBlockEntities {\n' +
        beFields.join('\n') + '\n\n' +
        '    public static void register() {\n' +
        beBody.join('\n') + '\n' +
        '    }\n' +
        '}\n');

      var menuFields = [];
      var menuBody = [];
      if (container) {
        var contFid2 = field(container.id);
        menuFields.push('    public static MenuType<StorageMenu> STORAGE;');
        menuBody.push('        STORAGE = Registry.register(BuiltInRegistries.MENU, ResourceKey.create(Registries.MENU, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + container.id + '")), new ExtendedMenuType<StorageMenu, Integer>((syncId, inventory, rows) -> new StorageMenu(syncId, inventory, rows), StorageMenu.DATA_CODEC));');
      }
      crafters.forEach(function (c) {
        var mcfid = field(c.id);
        var mcpcl = pascal(c.id);
        var mcm = mcpcl + (crafterKindOf(c) === 'furnace' ? 'FurnaceMenu' : 'CrafterMenu');
        menuFields.push('    public static MenuType<' + mcm + '> ' + mcfid + '_MENU;');
        menuBody.push('        ' + mcfid + '_MENU = Registry.register(BuiltInRegistries.MENU, ResourceKey.create(Registries.MENU, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + c.id + '")), new ExtendedMenuType<' + mcm + ', Unit>((syncId, inventory, data) -> new ' + mcm + '(syncId, inventory), Unit.STREAM_CODEC));');
      });
      add('src/main/java/' + pkgPath + '/ModMenus.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.menu.v1.ExtendedMenuType;\n' +
        'import net.minecraft.core.Registry;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.util.Unit;\n' +
        'import net.minecraft.world.inventory.MenuType;\n\n' +
        'public class ModMenus {\n' +
        menuFields.join('\n') + '\n\n' +
        '    public static void register() {\n' +
        menuBody.join('\n') + '\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- summoning rituals (java files)
    rituals.forEach(function (rt) {
      var rpcl = pascal(rt.id);
      var rblock = rpcl + 'RitualBlock';
      var layers = Array.isArray(rt.layers) ? rt.layers : [];
      var dyArr = layers.map(function (l) { return String(clamp(intOr(l.dy, 0), -8, 8)); }).join(', ');
      var rowsArr = layers.map(function (l) {
        var rws = Array.isArray(l.rows) ? l.rows : [];
        return 'new String[] { ' + rws.map(function (row) { return javaStr(row); }).join(', ') + ' }';
      }).join(', ');
      var symPairs = [];
      Object.keys(rt.key || {}).forEach(function (sym) {
        if (sym.length !== 1 || sym === ' ' || sym === '.' || sym === '#') return;
        symPairs.push('new String[] { ' + javaStr(sym) + ', ' + javaStr(rt.key[sym]) + ' }');
      });
      var particleConst = ALTAR_PARTICLES[rt.particle] || 'HAPPY_VILLAGER';
      var soundConst = ALTAR_SOUNDS[rt.activationSound] || 'BEACON_ACTIVATE';
      add('src/main/java/' + pkgPath + '/' + rblock + '.java',
        'package ' + pkg + ';\n\n' +
        'import net.minecraft.core.BlockPos;\n' +
        'import net.minecraft.core.Direction;\n' +
        'import net.minecraft.core.particles.ParticleTypes;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.server.level.ServerLevel;\n' +
        'import net.minecraft.sounds.SoundEvents;\n' +
        'import net.minecraft.sounds.SoundSource;\n' +
        'import net.minecraft.world.InteractionHand;\n' +
        'import net.minecraft.world.InteractionResult;\n' +
        'import net.minecraft.world.entity.Entity;\n' +
        'import net.minecraft.world.entity.EntitySpawnReason;\n' +
        'import net.minecraft.world.entity.EntityType;\n' +
        'import net.minecraft.world.entity.player.Player;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.ItemStack;\n' +
        'import net.minecraft.world.item.Items;\n' +
        'import net.minecraft.world.item.context.BlockPlaceContext;\n' +
        'import net.minecraft.world.level.Level;\n' +
        'import net.minecraft.world.level.block.Block;\n' +
        'import net.minecraft.world.level.block.Blocks;\n' +
        'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
        'import net.minecraft.world.level.block.state.BlockState;\n' +
        'import net.minecraft.world.level.block.state.StateDefinition;\n' +
        'import net.minecraft.world.level.block.state.properties.BlockStateProperties;\n' +
        'import net.minecraft.world.level.block.state.properties.EnumProperty;\n' +
        'import net.minecraft.world.phys.BlockHitResult;\n\n' +
        'public class ' + rblock + ' extends Block {\n' +
        '    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;\n' +
        '    private static final int[] LAYER_DY = new int[] { ' + dyArr + ' };\n' +
        '    private static final String[][] LAYER_ROWS = new String[][] { ' + rowsArr + ' };\n' +
        '    private static final String[][] SYMBOLS = new String[][] { ' + symPairs.join(', ') + ' };\n' +
        '    private static final String SUMMON_ID = ' + javaStr(rt.summon) + ';\n' +
        '    private static final String TRIGGER_ITEM = ' + javaStr(String(rt.triggerItem || '').trim()) + ';\n' +
        '    private static final boolean CONSUME_TRIGGER = ' + (rt.consumeTrigger !== false ? 'true' : 'false') + ';\n' +
        '    private static final boolean CONSUME_BLOCKS = ' + (rt.consumeBlocks ? 'true' : 'false') + ';\n\n' +
        '    public ' + rblock + '(BlockBehaviour.Properties properties) {\n' +
        '        super(properties);\n' +
        '        this.registerDefaultState(this.stateDefinition.any().setValue(FACING, Direction.NORTH));\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    public BlockState getStateForPlacement(BlockPlaceContext context) {\n' +
        '        return this.defaultBlockState().setValue(FACING, context.getHorizontalDirection().getOpposite());\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {\n' +
        '        builder.add(FACING);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected InteractionResult useItemOn(ItemStack stack, BlockState state, Level level, BlockPos pos, Player player, InteractionHand hand, BlockHitResult hit) {\n' +
        '        return this.tryActivate(stack, level, pos, player);\n' +
        '    }\n\n' +
        '    @Override\n' +
        '    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {\n' +
        '        return this.tryActivate(ItemStack.EMPTY, level, pos, player);\n' +
        '    }\n\n' +
        '    private InteractionResult tryActivate(ItemStack stack, Level level, BlockPos pos, Player player) {\n' +
        '        if (!this.matchesTrigger(stack) || !this.matchesStructure(level, pos)) {\n' +
        '            return InteractionResult.PASS;\n' +
        '        }\n' +
        '        if (level instanceof ServerLevel serverLevel) {\n' +
        '            serverLevel.sendParticles(ParticleTypes.' + particleConst + ', pos.getX() + 0.5, pos.getY() + 1.0, pos.getZ() + 0.5, 24, 0.35, 0.35, 0.35, 0.05);\n' +
        '            serverLevel.playSound(null, pos, SoundEvents.' + soundConst + ', SoundSource.BLOCKS, 1.0F, 1.0F);\n' +
        '            EntityType<?> type = BuiltInRegistries.ENTITY_TYPE.getValue(Identifier.parse(SUMMON_ID));\n' +
        '            if (type != null) {\n' +
        '                Entity entity = type.create(serverLevel, EntitySpawnReason.MOB_SUMMONED);\n' +
        '                if (entity != null) {\n' +
        '                    entity.snapTo(pos.getX() + 0.5, pos.getY() + 1.0, pos.getZ() + 0.5, 0.0F, 0.0F);\n' +
        '                    serverLevel.addFreshEntity(entity);\n' +
        '                }\n' +
        '            }\n' +
        '            if (CONSUME_BLOCKS) {\n' +
        '                this.consumeStructure(serverLevel, pos, player);\n' +
        '            }\n' +
        '            if (CONSUME_TRIGGER && !stack.isEmpty() && !player.isCreative()) {\n' +
        '                stack.shrink(1);\n' +
        '            }\n' +
        '        }\n' +
        '        return InteractionResult.SUCCESS;\n' +
        '    }\n\n' +
        '    private boolean matchesTrigger(ItemStack stack) {\n' +
        '        if (TRIGGER_ITEM.isEmpty()) {\n' +
        '            return stack.isEmpty();\n' +
        '        }\n' +
        '        if (stack.isEmpty()) {\n' +
        '            return false;\n' +
        '        }\n' +
        '        Item expected = BuiltInRegistries.ITEM.getValue(Identifier.parse(TRIGGER_ITEM));\n' +
        '        return expected != Items.AIR && stack.getItem() == expected;\n' +
        '    }\n\n' +
        '    private boolean matchesStructure(Level level, BlockPos pos) {\n' +
        '        for (int l = 0; l < LAYER_ROWS.length; l++) {\n' +
        '            int dy = LAYER_DY[l];\n' +
        '            String[] rows = LAYER_ROWS[l];\n' +
        '            for (int r = 0; r < rows.length; r++) {\n' +
        '                String row = rows[r];\n' +
        '                int dz = r - rows.length / 2;\n' +
        '                for (int col = 0; col < row.length(); col++) {\n' +
        '                    char symbol = row.charAt(col);\n' +
        '                    if (symbol == \' \') {\n' +
        '                        continue;\n' +
        '                    }\n' +
        '                    int dx = col - row.length() / 2;\n' +
        '                    if (dx == 0 && dy == 0 && dz == 0) {\n' +
        '                        continue;\n' +
        '                    }\n' +
        '                    BlockState state = level.getBlockState(pos.offset(dx, dy, dz));\n' +
        '                    if (symbol == \'.\') {\n' +
        '                        if (!state.isAir()) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                    } else if (symbol == \'#\') {\n' +
        '                        if (state.getBlock() != this) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                    } else {\n' +
        '                        String id = lookupSymbol(symbol);\n' +
        '                        if (id == null) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                        Block expected = BuiltInRegistries.BLOCK.getValue(Identifier.parse(id));\n' +
        '                        if (expected == Blocks.AIR || state.getBlock() != expected) {\n' +
        '                            return false;\n' +
        '                        }\n' +
        '                    }\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        return true;\n' +
        '    }\n\n' +
        '    private void consumeStructure(Level level, BlockPos pos, Player player) {\n' +
        '        for (int l = 0; l < LAYER_ROWS.length; l++) {\n' +
        '            int dy = LAYER_DY[l];\n' +
        '            String[] rows = LAYER_ROWS[l];\n' +
        '            for (int r = 0; r < rows.length; r++) {\n' +
        '                String row = rows[r];\n' +
        '                int dz = r - rows.length / 2;\n' +
        '                for (int col = 0; col < row.length(); col++) {\n' +
        '                    char symbol = row.charAt(col);\n' +
        '                    if (symbol == \' \' || symbol == \'.\' || symbol == \'#\') {\n' +
        '                        continue;\n' +
        '                    }\n' +
        '                    if (lookupSymbol(symbol) == null) {\n' +
        '                        continue;\n' +
        '                    }\n' +
        '                    int dx = col - row.length() / 2;\n' +
        '                    if (dx == 0 && dy == 0 && dz == 0) {\n' +
        '                        continue;\n' +
        '                    }\n' +
        '                    level.destroyBlock(pos.offset(dx, dy, dz), false, player, 3);\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '    }\n\n' +
        '    private static String lookupSymbol(char symbol) {\n' +
        '        for (String[] pair : SYMBOLS) {\n' +
        '            if (pair.length == 2 && pair[0].length() == 1 && pair[0].charAt(0) == symbol) {\n' +
        '                return pair[1];\n' +
        '            }\n' +
        '        }\n' +
        '        return null;\n' +
        '    }\n' +
        '}\n');
    });

    // ---------------- ModEntities.java + mob classes
    if (mobs.length) {
      var eFields = [];
      var eBody = [];
      var entityImports = [];
      var entityClassMap = {};
      mobEntityMeta.forEach(function (meta) {
        var m = meta.cfg;
        var MOB = field(m.id);
        var hostile = meta.hostile;
        var neutral = meta.neutral;
        var isCube = meta.isCube;
        var natural = !!(m.naturalSpawn && m.naturalSpawn.enabled);
        var cat = SPAWN_CATEGORIES[m.behavior] || 'CREATURE';
        entityImports.push('import ' + pkg + '.entity.' + meta.M + ';');
        entityClassMap[meta.M] = true;
        eFields.push('    public static EntityType<' + meta.M + '> ' + MOB + ';');
        if (m.spawnEgg) eFields.push('    public static Item ' + MOB + '_SPAWN_EGG;');
        var sizedW = isCube ? '1.0F' : '0.6F';
        var sizedH = isCube ? '1.0F' : '1.95F';
        var builder = 'EntityType.Builder.<' + meta.M + '>of(' + meta.M + '::new, MobCategory.' + cat + ').sized(' + sizedW + ', ' + sizedH + ').clientTrackingRange(8).noLootTable()' + (hostile ? '.notInPeaceful()' : '');
        eBody.push('        ResourceKey<EntityType<?>> ' + m.id + 'Key = ResourceKey.create(Registries.ENTITY_TYPE, id("' + m.id + '"));');
        eBody.push('        ' + MOB + ' = Registry.register(BuiltInRegistries.ENTITY_TYPE, ' + m.id + 'Key, ' + builder + '.build(' + m.id + 'Key));');
        eBody.push('        FabricDefaultAttributeRegistry.register(' + MOB + ', ' + meta.M + '.createAttributes());');
        if (m.spawnEgg) {
          eBody.push('        ResourceKey<Item> ' + m.id + 'EggKey = ResourceKey.create(Registries.ITEM, id("' + m.id + '_spawn_egg"));');
          eBody.push('        ' + MOB + '_SPAWN_EGG = Registry.register(BuiltInRegistries.ITEM, ' + m.id + 'EggKey, new SpawnEggItem(new Item.Properties().setId(' + m.id + 'EggKey).spawns(' + MOB + ')));');
        }
        if (natural) {
          var nsCfg = m.naturalSpawn;
          var pred = hostile ? 'Monster.checkMonsterSpawnRules' : 'Mob.checkMobSpawnRules';
          eBody.push('        SpawnPlacements.register(' + MOB + ', SpawnPlacementTypes.ON_GROUND, Heightmap.Types.MOTION_BLOCKING_NO_LEAVES, (type, levelAccessor, reason, pos, random) -> ' + pred + '(type, levelAccessor, reason, pos, random));');
          eBody.push('        BiomeModifications.addSpawn(BiomeSelectors.foundInOverworld(), MobCategory.' + cat + ', ' + MOB + ', ' + clamp(ji(nsCfg.weight, 10), 1, 1000) + ', ' + clamp(ji(nsCfg.minGroup, 1), 1, 20) + ', ' + clamp(ji(nsCfg.maxGroup, 2), 1, 20) + ');');
        }

        // ---- mob class
        var M = meta.M;
        var drops = (m.drops || []).map(function (d) {
          var min = clamp(ji(d.min, 1), 1, 64);
          var max = Math.max(min, clamp(ji(d.max, min), 1, 64));
          var chanceRaw = d.probability === undefined || d.probability === null || d.probability === '' ? 1 : Number(d.probability);
          var chance = isFinite(chanceRaw) ? clamp(chanceRaw, 0, 1) : 1;
          if (chance <= 0) {
            return '';
          }
          var cnt = min === max ? String(min) : 'Mth.nextInt(this.getRandom(), ' + min + ', ' + max + ')';
          var dropCall = 'this.spawnAtLocation(level, new ItemStack(BuiltInRegistries.ITEM.getValue(Identifier.parse("' + d.item + '")), ' + cnt + '));';
          if (chance >= 1) {
            return '        ' + dropCall;
          }
          return '        if (this.getRandom().nextFloat() < ' + jf(chance) + ') {\n' +
            '            ' + dropCall + '\n' +
            '        }';
        }).filter(Boolean).join('\n');
        var dropMethod =
          '    @Override\n' +
          '    protected void dropCustomDeathLoot(ServerLevel level, DamageSource source, boolean recentlyHit) {\n' +
          '        super.dropCustomDeathLoot(level, source, recentlyHit);\n' +
          (drops ? drops + '\n' : '') +
          '    }\n\n' +
          '    @Override\n' +
          '    protected int getBaseExperienceReward(ServerLevel level) {\n' +
          '        return ' + clamp(ji(m.xp, 0), 0, 1000) + ';\n' +
          '    }\n';

        if (isCube) {
          var csize = clamp(ji(m.size, 2), 1, 8);
          var cHealth = Math.max(1, Number(m.health === undefined ? 8 : m.health));
          var cDamage = Math.max(0, Number(m.damage === undefined ? 2 : m.damage));
          var cSpeed = Math.max(0, Number(m.speed === undefined ? 0.25 : m.speed));
          var cGoals = hostile ?
            '    @Override\n    protected void addBehaviourGoals() {\n        this.goalSelector.addGoal(2, new AbstractCubeMob.CubeMobAttackGoal(this));\n    }\n\n' +
            '    @Override\n    protected void addTargetingGoals() {\n        this.targetSelector.addGoal(1, new NearestAttackableTargetGoal<>(this, Player.class, true));\n    }\n\n' :
            neutral ?
            '    @Override\n    protected void addBehaviourGoals() {\n        this.goalSelector.addGoal(2, new AbstractCubeMob.CubeMobAttackGoal(this));\n    }\n\n' +
            '    @Override\n    protected void addTargetingGoals() {\n    }\n\n' :
            '    @Override\n    protected void addBehaviourGoals() {\n    }\n\n' +
            '    @Override\n    protected void addTargetingGoals() {\n    }\n\n';
          var cPassiveOverride = hostile || neutral ? '' :
            '    @Override\n    protected boolean canDealDamage() {\n        return false;\n    }\n\n';
          add('src/main/java/' + pkgPath + '/entity/' + M + '.java',
            'package ' + pkg + '.entity;\n\n' +
            'import net.minecraft.core.particles.ParticleOptions;\n' +
            'import net.minecraft.core.particles.ParticleTypes;\n' +
            'import net.minecraft.core.registries.BuiltInRegistries;\n' +
            'import net.minecraft.resources.Identifier;\n' +
            'import net.minecraft.server.level.ServerLevel;\n' +
            'import net.minecraft.sounds.SoundEvent;\n' +
            'import net.minecraft.sounds.SoundEvents;\n' +
            'import net.minecraft.util.Mth;\n' +
            'import net.minecraft.world.DifficultyInstance;\n' +
            'import net.minecraft.world.damagesource.DamageSource;\n' +
            'import net.minecraft.world.entity.Entity;\n' +
            'import net.minecraft.world.entity.EntitySpawnReason;\n' +
            'import net.minecraft.world.entity.EntityType;\n' +
            'import net.minecraft.world.entity.EquipmentSlot;\n' +
            'import net.minecraft.world.entity.LivingEntity;\n' +
            'import net.minecraft.world.entity.Mob;\n' +
            'import net.minecraft.world.entity.SpawnGroupData;\n' +
            'import net.minecraft.world.entity.ai.attributes.AttributeSupplier;\n' +
            'import net.minecraft.world.entity.ai.attributes.Attributes;\n' +
            'import net.minecraft.world.entity.ai.goal.target.NearestAttackableTargetGoal;\n' +
            'import net.minecraft.world.entity.monster.Enemy;\n' +
            'import net.minecraft.world.entity.monster.cubemob.AbstractCubeMob;\n' +
            'import net.minecraft.world.entity.player.Player;\n' +
            'import net.minecraft.world.item.ItemStack;\n' +
            'import net.minecraft.world.level.Level;\n' +
            'import net.minecraft.world.level.ServerLevelAccessor;\n\n' +
            'public class ' + M + ' extends AbstractCubeMob' + (hostile ? ' implements Enemy' : '') + ' {\n' +
            '    private static final int SIZE = ' + csize + ';\n\n' +
            '    public ' + M + '(EntityType<? extends AbstractCubeMob> type, Level level) {\n' +
            '        super(type, level);\n' +
            '    }\n\n' +
            '    public static AttributeSupplier.Builder createAttributes() {\n' +
            '        return Mob.createMobAttributes()\n' +
            '                .add(Attributes.MAX_HEALTH, ' + jd(cHealth) + ')\n' +
            '                .add(Attributes.ATTACK_DAMAGE, ' + jd(cDamage) + ')\n' +
            '                .add(Attributes.MOVEMENT_SPEED, ' + jd(cSpeed) + ');\n' +
            '    }\n\n' +
            cGoals +
            '    @Override\n' +
            '    protected void setCubeMobHealth(int size) {\n' +
            '        var attribute = this.getAttribute(Attributes.MAX_HEALTH);\n' +
            '        if (attribute != null) {\n' +
            '            attribute.setBaseValue(' + jd(cHealth) + ');\n' +
            '        }\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public void setSize(int size, boolean resetHealth) {\n' +
            '        super.setSize(size, resetHealth);\n' +
            '        var speedAttribute = this.getAttribute(Attributes.MOVEMENT_SPEED);\n' +
            '        if (speedAttribute != null) {\n' +
            '            speedAttribute.setBaseValue(' + jd(cSpeed) + ');\n' +
            '        }\n' +
            '        var damageAttribute = this.getAttribute(Attributes.ATTACK_DAMAGE);\n' +
            '        if (damageAttribute != null) {\n' +
            '            damageAttribute.setBaseValue(' + jd(cDamage) + ');\n' +
            '        }\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public SpawnGroupData finalizeSpawn(ServerLevelAccessor level, DifficultyInstance difficulty, EntitySpawnReason reason, SpawnGroupData spawnGroupData) {\n' +
            '        SpawnGroupData data = super.finalizeSpawn(level, difficulty, reason, spawnGroupData);\n' +
            '        this.setSize(SIZE, true);\n' +
            '        return data;\n' +
            '    }\n\n' +
            cPassiveOverride +
            (neutral ? neutralAggroJava(M, m) : '') +
            '    @Override\n' +
            '    protected ParticleOptions getParticleType() {\n' +
            '        return ParticleTypes.ITEM_SLIME;\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    protected SoundEvent getJumpSound() {\n' +
            '        return SoundEvents.SLIME_JUMP;\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    protected SoundEvent getHurtSound(DamageSource source) {\n' +
            '        return SoundEvents.SLIME_HURT;\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    protected SoundEvent getDeathSound() {\n' +
            '        return SoundEvents.SLIME_DEATH;\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    protected SoundEvent getSquishSound() {\n' +
            '        return SoundEvents.SLIME_SQUISH;\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    protected int getSplitCount() {\n' +
            '        return 0;\n' +
            '    }\n\n' +
            dropMethod +
            '}\n');
        } else {
          // humanoid
          var hHealth = Math.max(1, Number(m.health === undefined ? 20 : m.health));
          var hDamage = Math.max(0, Number(m.damage === undefined ? 3 : m.damage));
          var hSpeed = Math.max(0, Number(m.speed === undefined ? 0.25 : m.speed));
          var hRange = Math.max(1, Number(m.followRange === undefined ? 16 : m.followRange));
          if (hostile) {
            var burn = '';
            if (m.burnsInSunlight) {
              burn =
                '    @Override\n' +
                '    public void aiStep() {\n' +
                '        super.aiStep();\n' +
                '        if (!this.level().isClientSide() && this.level() instanceof ServerLevel serverLevel) {\n' +
                '            if (Boolean.TRUE.equals(serverLevel.environmentAttributes().getValue(EnvironmentAttributes.MONSTERS_BURN, this.position()))\n' +
                '                    && !this.isInWaterOrRain() && serverLevel.canSeeSky(this.blockPosition())\n' +
                '                    && serverLevel.isBrightOutside() && !this.isOnFire()) {\n' +
                '                this.igniteForSeconds(8.0F);\n' +
                '            }\n' +
                '        }\n' +
                '    }\n\n';
            }
            add('src/main/java/' + pkgPath + '/entity/' + M + '.java',
              'package ' + pkg + '.entity;\n\n' +
              'import net.minecraft.core.registries.BuiltInRegistries;\n' +
              'import net.minecraft.resources.Identifier;\n' +
              'import net.minecraft.server.level.ServerLevel;\n' +
              'import net.minecraft.util.Mth;\n' +
              'import net.minecraft.world.attribute.EnvironmentAttributes;\n' +
              'import net.minecraft.world.damagesource.DamageSource;\n' +
              'import net.minecraft.world.entity.EntityType;\n' +
              'import net.minecraft.world.entity.ai.attributes.AttributeSupplier;\n' +
              'import net.minecraft.world.entity.ai.attributes.Attributes;\n' +
              'import net.minecraft.world.entity.ai.goal.FloatGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.MeleeAttackGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomStrollGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.target.NearestAttackableTargetGoal;\n' +
              'import net.minecraft.world.entity.monster.Monster;\n' +
              'import net.minecraft.world.entity.player.Player;\n' +
              'import net.minecraft.world.item.ItemStack;\n' +
              'import net.minecraft.world.level.Level;\n\n' +
              'public class ' + M + ' extends Monster {\n' +
              '    public ' + M + '(EntityType<? extends Monster> type, Level level) {\n' +
              '        super(type, level);\n' +
              '    }\n\n' +
              '    public static AttributeSupplier.Builder createAttributes() {\n' +
              '        return Monster.createMonsterAttributes()\n' +
              '                .add(Attributes.MAX_HEALTH, ' + jd(hHealth) + ')\n' +
              '                .add(Attributes.ATTACK_DAMAGE, ' + jd(hDamage) + ')\n' +
              '                .add(Attributes.MOVEMENT_SPEED, ' + jd(hSpeed) + ')\n' +
              '                .add(Attributes.FOLLOW_RANGE, ' + jd(hRange) + ');\n' +
              '    }\n\n' +
              '    @Override\n' +
              '    protected void registerGoals() {\n' +
              '        this.goalSelector.addGoal(1, new FloatGoal(this));\n' +
              '        this.goalSelector.addGoal(2, new MeleeAttackGoal(this, 1.0, true));\n' +
              '        this.goalSelector.addGoal(5, new RandomStrollGoal(this, 1.0));\n' +
              '        this.goalSelector.addGoal(6, new LookAtPlayerGoal(this, Player.class, 8.0F));\n' +
              '        this.goalSelector.addGoal(7, new RandomLookAroundGoal(this));\n' +
              '        this.targetSelector.addGoal(1, new NearestAttackableTargetGoal<>(this, Player.class, true));\n' +
              '    }\n\n' +
              burn +
              dropMethod +
              '}\n');
          } else if (neutral) {
            add('src/main/java/' + pkgPath + '/entity/' + M + '.java',
              'package ' + pkg + '.entity;\n\n' +
              'import net.minecraft.core.registries.BuiltInRegistries;\n' +
              'import net.minecraft.resources.Identifier;\n' +
              'import net.minecraft.server.level.ServerLevel;\n' +
              'import net.minecraft.util.Mth;\n' +
              'import net.minecraft.world.damagesource.DamageSource;\n' +
              'import net.minecraft.world.entity.Entity;\n' +
              'import net.minecraft.world.entity.EntityType;\n' +
              'import net.minecraft.world.entity.EquipmentSlot;\n' +
              'import net.minecraft.world.entity.LivingEntity;\n' +
              'import net.minecraft.world.entity.Mob;\n' +
              'import net.minecraft.world.entity.PathfinderMob;\n' +
              'import net.minecraft.world.entity.ai.attributes.AttributeSupplier;\n' +
              'import net.minecraft.world.entity.ai.attributes.Attributes;\n' +
              'import net.minecraft.world.entity.ai.goal.FloatGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.MeleeAttackGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomStrollGoal;\n' +
              'import net.minecraft.world.entity.player.Player;\n' +
              'import net.minecraft.world.item.ItemStack;\n' +
              'import net.minecraft.world.level.Level;\n\n' +
              'public class ' + M + ' extends PathfinderMob {\n' +
              '    public ' + M + '(EntityType<? extends PathfinderMob> type, Level level) {\n' +
              '        super(type, level);\n' +
              '    }\n\n' +
              '    public static AttributeSupplier.Builder createAttributes() {\n' +
              '        return Mob.createMobAttributes()\n' +
              '                .add(Attributes.MAX_HEALTH, ' + jd(hHealth) + ')\n' +
              '                .add(Attributes.ATTACK_DAMAGE, ' + jd(hDamage) + ')\n' +
              '                .add(Attributes.MOVEMENT_SPEED, ' + jd(hSpeed) + ')\n' +
              '                .add(Attributes.FOLLOW_RANGE, ' + jd(hRange) + ');\n' +
              '    }\n\n' +
              '    @Override\n' +
              '    protected void registerGoals() {\n' +
              '        this.goalSelector.addGoal(1, new FloatGoal(this));\n' +
              '        this.goalSelector.addGoal(2, new MeleeAttackGoal(this, 1.0, true));\n' +
              '        this.goalSelector.addGoal(5, new RandomStrollGoal(this, 1.0));\n' +
              '        this.goalSelector.addGoal(6, new LookAtPlayerGoal(this, Player.class, 8.0F));\n' +
              '        this.goalSelector.addGoal(7, new RandomLookAroundGoal(this));\n' +
              '    }\n\n' +
              neutralAggroJava(M, m) +
              dropMethod +
              '}\n');
          } else {
            add('src/main/java/' + pkgPath + '/entity/' + M + '.java',
              'package ' + pkg + '.entity;\n\n' +
              'import net.minecraft.core.registries.BuiltInRegistries;\n' +
              'import net.minecraft.resources.Identifier;\n' +
              'import net.minecraft.server.level.ServerLevel;\n' +
              'import net.minecraft.util.Mth;\n' +
              'import net.minecraft.world.damagesource.DamageSource;\n' +
              'import net.minecraft.world.entity.EntityType;\n' +
              'import net.minecraft.world.entity.Mob;\n' +
              'import net.minecraft.world.entity.PathfinderMob;\n' +
              'import net.minecraft.world.entity.ai.attributes.AttributeSupplier;\n' +
              'import net.minecraft.world.entity.ai.attributes.Attributes;\n' +
              'import net.minecraft.world.entity.ai.goal.FloatGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.PanicGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;\n' +
              'import net.minecraft.world.entity.ai.goal.RandomStrollGoal;\n' +
              'import net.minecraft.world.entity.player.Player;\n' +
              'import net.minecraft.world.item.ItemStack;\n' +
              'import net.minecraft.world.level.Level;\n\n' +
              'public class ' + M + ' extends PathfinderMob {\n' +
              '    public ' + M + '(EntityType<? extends PathfinderMob> type, Level level) {\n' +
              '        super(type, level);\n' +
              '    }\n\n' +
              '    public static AttributeSupplier.Builder createAttributes() {\n' +
              '        return Mob.createMobAttributes()\n' +
              '                .add(Attributes.MAX_HEALTH, ' + jd(hHealth) + ')\n' +
              '                .add(Attributes.MOVEMENT_SPEED, ' + jd(hSpeed) + ')\n' +
              '                .add(Attributes.FOLLOW_RANGE, ' + jd(hRange) + ');\n' +
              '    }\n\n' +
              '    @Override\n' +
              '    protected void registerGoals() {\n' +
              '        this.goalSelector.addGoal(1, new FloatGoal(this));\n' +
              '        this.goalSelector.addGoal(2, new PanicGoal(this, 1.25));\n' +
              '        this.goalSelector.addGoal(3, new RandomStrollGoal(this, 1.0));\n' +
              '        this.goalSelector.addGoal(4, new LookAtPlayerGoal(this, Player.class, 8.0F));\n' +
              '        this.goalSelector.addGoal(5, new RandomLookAroundGoal(this));\n' +
              '    }\n\n' +
              dropMethod +
              '}\n');
          }
        }
      });

      add('src/main/java/' + pkgPath + '/ModEntities.java',
        'package ' + pkg + ';\n\n' +
        'import net.fabricmc.fabric.api.biome.v1.BiomeModifications;\n' +
        'import net.fabricmc.fabric.api.biome.v1.BiomeSelectors;\n' +
        'import net.fabricmc.fabric.api.object.builder.v1.entity.FabricDefaultAttributeRegistry;\n' +
        'import net.minecraft.core.Registry;\n' +
        'import net.minecraft.core.registries.BuiltInRegistries;\n' +
        'import net.minecraft.core.registries.Registries;\n' +
        'import net.minecraft.resources.Identifier;\n' +
        'import net.minecraft.resources.ResourceKey;\n' +
        'import net.minecraft.world.entity.EntityType;\n' +
        'import net.minecraft.world.entity.Mob;\n' +
        'import net.minecraft.world.entity.MobCategory;\n' +
        'import net.minecraft.world.entity.SpawnPlacementTypes;\n' +
        'import net.minecraft.world.entity.SpawnPlacements;\n' +
        'import net.minecraft.world.entity.monster.Monster;\n' +
        'import net.minecraft.world.item.Item;\n' +
        'import net.minecraft.world.item.SpawnEggItem;\n' +
        'import net.minecraft.world.level.levelgen.Heightmap;\n' +
        entityImports.join('\n') + '\n\n' +
        'public class ModEntities {\n' +
        eFields.join('\n') + (eFields.length ? '\n' : '') + '\n' +
        '    public static void register() {\n' +
        eBody.join('\n') + (eBody.length ? '\n' : '') +
        '    }\n\n' +
        '    private static Identifier id(String name) {\n' +
        '        return Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, name);\n' +
        '    }\n' +
        '}\n');
    }

    // ---------------- vanilla mob tweaks (health / behavior / variant runtime)
    var hasAnyBehaviorChange = vanillaMobs.some(function (vm) { return vm.behavior !== 'keep'; });
    var hasNeutralBehavior = vanillaMobs.some(function (vm) { return vm.behavior === 'neutral'; });
    var hasHostileBehavior = vanillaMobs.some(function (vm) { return vm.behavior === 'hostile'; });
    function vanillaVariantCode(shortId, variant) {
      var vMeta = VANILLA_MOB_VARIANTS[shortId];
      if (!vMeta || !variant) return '';
      var val = String(variant);
      var lines = [];
      lines.push('            if (entity instanceof ' + vMeta.entityClass + ' target) {');
      if (vMeta.kind === 'registry') {
        lines.push('                var holder = entity.registryAccess().lookupOrThrow(Registries.' + vMeta.registry + ').get(Identifier.parse("minecraft:' + val + '"));');
        lines.push('                if (holder.isPresent()) {');
        if (vMeta.invoker) lines.push('                    ((' + vMeta.invoker + ') (Object) target).mod$setVariant(holder.get());');
        else lines.push('                    target.setVariant(holder.get());');
        lines.push('                }');
      } else if (vMeta.kind === 'dye') {
        lines.push('                target.setColor(net.minecraft.world.item.DyeColor.valueOf("' + val.toUpperCase() + '"));');
      } else if (vMeta.kind === 'enum') {
        lines.push('                ((' + vMeta.invoker + ') (Object) target).mod$setVariant(' + vMeta.enumFqcn + '.valueOf("' + val.toUpperCase() + '"));');
      } else if (vMeta.kind === 'optional_dye') {
        var expr = val === 'none' ? 'java.util.Optional.empty()' : 'java.util.Optional.of(net.minecraft.world.item.DyeColor.valueOf("' + val.toUpperCase() + '"))';
        lines.push('                ((' + vMeta.invoker + ') (Object) target).mod$setVariant(' + expr + ');');
      }
      lines.push('            }');
      return lines.join('\n');
    }
    function entityTypeSetExpr(ids) {
      if (!ids.length) return 'Set.of()';
      return 'Set.of(' + ids.map(function (id) { return 'BuiltInRegistries.ENTITY_TYPE.getValue(Identifier.parse("minecraft:' + id + '"))'; }).join(', ') + ')';
    }
    if (hasVanillaRuntime) {
      var vmt = [];
      vmt.push('package ' + pkg + ';');
      vmt.push('');
      vmt.push('import java.util.Set;');
      vmt.push('import net.fabricmc.fabric.api.entity.event.v1.ServerLivingEntityEvents;');
      vmt.push('import net.fabricmc.fabric.api.event.lifecycle.v1.ServerEntityEvents;');
      vmt.push('import net.minecraft.core.registries.BuiltInRegistries;');
      if (vanillaMobs.some(function (vm) { return vm.variant && VANILLA_MOB_VARIANTS[vm.id] && VANILLA_MOB_VARIANTS[vm.id].kind === 'registry'; })) vmt.push('import net.minecraft.core.registries.Registries;');
      vmt.push('import net.minecraft.resources.Identifier;');
      vmt.push('import net.minecraft.world.damagesource.DamageSource;');
      vmt.push('import net.minecraft.world.entity.Entity;');
      vmt.push('import net.minecraft.world.entity.EntityType;');
      vmt.push('import net.minecraft.world.entity.LivingEntity;');
      vmt.push('import net.minecraft.world.entity.Mob;');
      if (hasAnyBehaviorChange) {
        vmt.push('import net.minecraft.world.entity.PathfinderMob;');
        vmt.push('import net.minecraft.world.entity.ai.goal.GoalSelector;');
        vmt.push('import net.minecraft.world.entity.ai.goal.MeleeAttackGoal;');
        vmt.push('import net.minecraft.world.entity.ai.goal.PanicGoal;');
        vmt.push('import net.minecraft.world.entity.ai.goal.target.NearestAttackableTargetGoal;');
        vmt.push('import net.minecraft.world.entity.monster.Enemy;');
        vmt.push('import net.minecraft.world.entity.player.Player;');
      }
      if (needMobSelectorMixin) {
        vmt.push('import net.minecraft.world.entity.ai.attributes.AttributeInstance;');
        vmt.push('import net.minecraft.world.entity.ai.attributes.AttributeMap;');
        vmt.push('import net.minecraft.world.entity.ai.attributes.Attributes;');
        vmt.push('import ' + pkg + '.mixin.AttributeMapAccessor;');
        vmt.push('import ' + pkg + '.mixin.MobTargetSelectorAccessor;');
      }
      Object.keys(usedVariantInvokers).sort().forEach(function (name) { vmt.push('import ' + pkg + '.mixin.' + name + ';'); });
      vmt.push('');
      vmt.push('public final class VanillaMobTweaks {');
      if (hasAnyBehaviorChange) {
        vmt.push('    private static final Set<EntityType<?>> PASSIVE = ' + entityTypeSetExpr(vanillaMobs.filter(function (vm) { return vm.behavior === 'passive'; }).map(function (vm) { return vm.id; })) + ';');
        vmt.push('    private static final Set<EntityType<?>> NEUTRAL = ' + entityTypeSetExpr(vanillaMobs.filter(function (vm) { return vm.behavior === 'neutral'; }).map(function (vm) { return vm.id; })) + ';');
        vmt.push('    private static final Set<EntityType<?>> HOSTILE = ' + entityTypeSetExpr(vanillaMobs.filter(function (vm) { return vm.behavior === 'hostile'; }).map(function (vm) { return vm.id; })) + ';');
      }
      var runtimeEntries = vanillaMobs.filter(function (vm) { return vm.health !== null || vm.variant; }).map(function (vm, i) { return { vm: vm, constName: 'TARGET_' + i }; });
      runtimeEntries.forEach(function (entry) {
        vmt.push('    private static final EntityType<?> ' + entry.constName + ' = BuiltInRegistries.ENTITY_TYPE.getValue(Identifier.parse("minecraft:' + entry.vm.id + '"));');
      });
      if (runtimeEntries.length) vmt.push('');
      vmt.push('    public static void register() {');
      vmt.push('        ServerEntityEvents.ENTITY_LOAD.register((entity, level) -> mod$onEntityLoad(entity));');
      if (hasNeutralBehavior) vmt.push('        ServerLivingEntityEvents.AFTER_DAMAGE.register((entity, source, baseDamage, damageTaken, blocked) -> mod$onAfterDamage(entity, source, damageTaken, blocked));');
      vmt.push('    }');
      if (needPassiveMixin) {
        vmt.push('');
        vmt.push('    public static boolean isPassive(Mob mob) {');
        vmt.push('        return PASSIVE.contains(mob.getType());');
        vmt.push('    }');
      }
      vmt.push('');
      vmt.push('    private static void mod$onEntityLoad(Entity entity) {');
      runtimeEntries.forEach(function (entry) {
        var vm = entry.vm;
        vmt.push('        if (entity.getType() == ' + entry.constName + ') {');
        if (vm.health !== null) {
          vmt.push('            if (entity instanceof LivingEntity living) {');
          vmt.push('                mod$applyHealth(living, ' + jf(vm.health) + ');');
          vmt.push('            }');
        }
        if (vm.variant) {
          var vCode = vanillaVariantCode(vm.id, vm.variant);
          if (vCode) vmt.push(vCode);
        }
        vmt.push('        }');
      });
      if (hasAnyBehaviorChange) {
        vmt.push('        if (entity instanceof Mob mob) {');
        vmt.push('            mod$applyBehavior(mob);');
        vmt.push('        }');
      }
      vmt.push('    }');
      if (vanillaMobs.some(function (vm) { return vm.health !== null; })) {
        vmt.push('');
        vmt.push('    private static void mod$applyHealth(LivingEntity living, float health) {');
        vmt.push('        net.minecraft.world.entity.ai.attributes.AttributeInstance attribute = living.getAttribute(net.minecraft.world.entity.ai.attributes.Attributes.MAX_HEALTH);');
        vmt.push('        if (attribute == null) {');
        vmt.push('            return;');
        vmt.push('        }');
        vmt.push('        attribute.setBaseValue(health);');
        vmt.push('        String tag = "' + ns + '_health_tweaked";');
        vmt.push('        if (!living.entityTags().contains(tag)) {');
        vmt.push('            living.setHealth(health);');
        vmt.push('            living.addTag(tag);');
        vmt.push('        } else if (living.getHealth() > health) {');
        vmt.push('            living.setHealth(health);');
        vmt.push('        }');
        vmt.push('    }');
      }
      if (hasAnyBehaviorChange) {
        vmt.push('');
        vmt.push('    private static void mod$applyBehavior(Mob mob) {');
        if (needPassiveMixin) {
          vmt.push('        if (PASSIVE.contains(mob.getType())) {');
          vmt.push('            if (mob.getTarget() instanceof Player) {');
          vmt.push('                mob.setTarget(null);');
          vmt.push('            }');
          vmt.push('            return;');
          vmt.push('        }');
        }
        if (needMobSelectorMixin) {
          vmt.push('        boolean hostile = HOSTILE.contains(mob.getType());');
          if (hasNeutralBehavior) vmt.push('        boolean neutral = NEUTRAL.contains(mob.getType());');
          else vmt.push('        boolean neutral = false;');
          vmt.push('        if (!hostile && !neutral) {');
          vmt.push('            return;');
          vmt.push('        }');
          vmt.push('        if (hostile && mob instanceof Enemy) {');
          vmt.push('            return;');
          vmt.push('        }');
          vmt.push('        PathfinderMob pathfinder = mob instanceof PathfinderMob p ? p : null;');
          vmt.push('        GoalSelector targetSelector = ((MobTargetSelectorAccessor) (Object) mob).mod$getTargetSelector();');
          vmt.push('        targetSelector.removeAllGoals(goal -> true);');
          vmt.push('        mob.getGoalSelector().removeAllGoals(goal -> goal instanceof PanicGoal);');
          vmt.push('        if (pathfinder != null && mob.getGoalSelector().getAvailableGoals().stream().noneMatch(wrapped -> wrapped.getGoal() instanceof MeleeAttackGoal)) {');
          vmt.push('            mob.getGoalSelector().addGoal(2, new MeleeAttackGoal(pathfinder, 1.0, true));');
          vmt.push('        }');
          vmt.push('        if (hostile) {');
          vmt.push('            targetSelector.addGoal(1, new NearestAttackableTargetGoal<>(mob, Player.class, true));');
          vmt.push('        }');
          vmt.push('        mod$ensureAttackDamage(mob);');
        }
        vmt.push('    }');
      }
      if (hasNeutralBehavior) {
        vmt.push('');
        vmt.push('    private static void mod$onAfterDamage(LivingEntity entity, DamageSource source, float damageTaken, boolean blocked) {');
        vmt.push('        if (blocked || damageTaken <= 0.0F || !(entity instanceof Mob mob) || !NEUTRAL.contains(mob.getType())) {');
        vmt.push('            return;');
        vmt.push('        }');
        vmt.push('        if (source.getEntity() instanceof Player player && !player.isCreative() && !player.isSpectator()) {');
        vmt.push('            mob.setTarget(player);');
        vmt.push('        }');
        vmt.push('    }');
      }
      if (needMobSelectorMixin) {
        vmt.push('');
        vmt.push('    private static void mod$ensureAttackDamage(Mob mob) {');
        vmt.push('        if (mob.getAttribute(Attributes.ATTACK_DAMAGE) != null) {');
        vmt.push('            return;');
        vmt.push('        }');
        vmt.push('        AttributeMap attributes = mob.getAttributes();');
        vmt.push('        AttributeMapAccessor accessor = (AttributeMapAccessor) (Object) attributes;');
        vmt.push('        AttributeInstance instance = new AttributeInstance(Attributes.ATTACK_DAMAGE, accessor::mod$onAttributeModified);');
        vmt.push('        instance.setBaseValue(3.0);');
        vmt.push('        accessor.mod$getAttributes().put(Attributes.ATTACK_DAMAGE, instance);');
        vmt.push('    }');
      }
      vmt.push('');
      vmt.push('    private VanillaMobTweaks() {');
      vmt.push('    }');
      vmt.push('}');
      add('src/main/java/' + pkgPath + '/VanillaMobTweaks.java', vmt.join('\n') + '\n');
    }

    // ---------------- mixins
    if (hasMixins) {
      var mp = 'src/main/java/' + pkgPath + '/mixin/';
      if (mixinBlockSpeed) {
        var speedCfg = mx.blockBreakSpeed;
        var blockList = (speedCfg.blocks || []).map(function (id) { return '"' + id + '"'; }).join(', ');
        add(mp + 'BlockBreakSpeedMixin.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import java.util.HashMap;\n' +
          'import java.util.List;\n' +
          'import java.util.Map;\n' +
          'import net.minecraft.core.BlockPos;\n' +
          'import net.minecraft.core.registries.BuiltInRegistries;\n' +
          'import net.minecraft.resources.Identifier;\n' +
          'import net.minecraft.world.entity.player.Player;\n' +
          'import net.minecraft.world.level.BlockGetter;\n' +
          'import net.minecraft.world.level.block.Block;\n' +
          'import net.minecraft.world.level.block.state.BlockBehaviour;\n' +
          'import net.minecraft.world.level.block.state.BlockState;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.injection.At;\n' +
          'import org.spongepowered.asm.mixin.injection.Inject;\n' +
          'import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;\n\n' +
          '@Mixin(BlockBehaviour.class)\n' +
          'public abstract class BlockBreakSpeedMixin {\n' +
          '    private static volatile Map<Block, Float> mod$speedMultipliers;\n\n' +
          '    private static Map<Block, Float> mod$getMultipliers() {\n' +
          '        Map<Block, Float> map = mod$speedMultipliers;\n' +
          '        if (map == null) {\n' +
          '            map = new HashMap<>();\n' +
          '            for (String id : List.of(' + blockList + ')) {\n' +
          '                map.put(BuiltInRegistries.BLOCK.getValue(Identifier.parse(id)), ' + jf(speedCfg.multiplier === undefined ? 2 : Number(speedCfg.multiplier)) + ');\n' +
          '            }\n' +
          '            mod$speedMultipliers = map;\n' +
          '        }\n' +
          '        return map;\n' +
          '    }\n\n' +
          '    @Inject(method = "getDestroyProgress(Lnet/minecraft/world/level/block/state/BlockState;Lnet/minecraft/world/entity/player/Player;Lnet/minecraft/world/level/BlockGetter;Lnet/minecraft/core/BlockPos;)F", at = @At("RETURN"), cancellable = true)\n' +
          '    private void mod$multiplyBreakSpeed(BlockState state, Player player, BlockGetter level, BlockPos pos, CallbackInfoReturnable<Float> cir) {\n' +
          '        Float multiplier = mod$getMultipliers().get(state.getBlock());\n' +
          '        if (multiplier != null) {\n' +
          '            cir.setReturnValue(cir.getReturnValueF() * multiplier);\n' +
          '        }\n' +
          '    }\n' +
          '}\n');
      }
      if (mixinStack) {
        var stackCfg = mx.itemMaxStack;
        var stackLines = (stackCfg.items || []).map(function (it) {
          return '            map.put(BuiltInRegistries.ITEM.getValue(Identifier.parse("' + it.item + '")), ' + clamp(ji(it.max, 64), 1, 999) + ');';
        }).join('\n');
        // 普通类不能放在 mixin 包里：Mixin 禁止直接引用，运行时会抛 IllegalClassLoadError。
        add('src/main/java/' + pkgPath + '/ItemMaxStackSizeRules.java',
          'package ' + pkg + ';\n\n' +
          'import java.util.HashMap;\n' +
          'import java.util.Map;\n' +
          'import net.minecraft.core.registries.BuiltInRegistries;\n' +
          'import net.minecraft.resources.Identifier;\n' +
          'import net.minecraft.world.item.Item;\n\n' +
          'public final class ItemMaxStackSizeRules {\n' +
          '    private static volatile Map<Item, Integer> limits;\n\n' +
          '    public static Map<Item, Integer> limits() {\n' +
          '        Map<Item, Integer> map = limits;\n' +
          '        if (map == null) {\n' +
          '            map = new HashMap<>();\n' +
          stackLines + '\n' +
          '            limits = map;\n' +
          '        }\n' +
          '        return map;\n' +
          '    }\n\n' +
          '    private ItemMaxStackSizeRules() {\n' +
          '    }\n' +
          '}\n');
        add(mp + 'ItemMaxStackSizeMixin.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import ' + pkg + '.ItemMaxStackSizeRules;\n' +
          'import net.minecraft.world.item.ItemInstance;\n' +
          'import net.minecraft.world.item.ItemStack;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.injection.At;\n' +
          'import org.spongepowered.asm.mixin.injection.Inject;\n' +
          'import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;\n\n' +
          '@Mixin(ItemInstance.class)\n' +
          'public interface ItemMaxStackSizeMixin {\n' +
          '    @Inject(method = "getMaxStackSize()I", at = @At("RETURN"), cancellable = true)\n' +
          '    private void mod$overrideMaxStackSize(CallbackInfoReturnable<Integer> cir) {\n' +
          '        if ((Object) this instanceof ItemStack stack) {\n' +
          '            Integer limit = ItemMaxStackSizeRules.limits().get(stack.getItem());\n' +
          '            if (limit != null) {\n' +
          '                cir.setReturnValue(limit);\n' +
          '            }\n' +
          '        }\n' +
          '    }\n' +
          '}\n');
      }
      if (mixinMobHealth) {
        var mobCfg = mx.mobMaxHealth;
        var mobList = (mobCfg.mobs || []).map(function (id) { return '"' + id + '"'; }).join(', ');
        add(mp + 'MobMaxHealthMixin.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import java.util.HashMap;\n' +
          'import java.util.List;\n' +
          'import java.util.Map;\n' +
          'import net.minecraft.core.registries.BuiltInRegistries;\n' +
          'import net.minecraft.resources.Identifier;\n' +
          'import net.minecraft.world.entity.EntityType;\n' +
          'import net.minecraft.world.entity.LivingEntity;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.injection.At;\n' +
          'import org.spongepowered.asm.mixin.injection.Inject;\n' +
          'import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;\n\n' +
          '@Mixin(LivingEntity.class)\n' +
          'public abstract class MobMaxHealthMixin {\n' +
          '    private static volatile Map<EntityType<?>, Float> mod$healthMultipliers;\n\n' +
          '    private static Map<EntityType<?>, Float> mod$getMultipliers() {\n' +
          '        Map<EntityType<?>, Float> map = mod$healthMultipliers;\n' +
          '        if (map == null) {\n' +
          '            map = new HashMap<>();\n' +
          '            for (String id : List.of(' + mobList + ')) {\n' +
          '                map.put(BuiltInRegistries.ENTITY_TYPE.getValue(Identifier.parse(id)), ' + jf(mobCfg.multiplier === undefined ? 2 : Number(mobCfg.multiplier)) + ');\n' +
          '            }\n' +
          '            mod$healthMultipliers = map;\n' +
          '        }\n' +
          '        return map;\n' +
          '    }\n\n' +
          '    @Inject(method = "getMaxHealth()F", at = @At("RETURN"), cancellable = true)\n' +
          '    private void mod$multiplyMaxHealth(CallbackInfoReturnable<Float> cir) {\n' +
          '        LivingEntity self = (LivingEntity) (Object) this;\n' +
          '        Float multiplier = mod$getMultipliers().get(self.getType());\n' +
          '        if (multiplier != null) {\n' +
          '            cir.setReturnValue(cir.getReturnValueF() * multiplier);\n' +
          '        }\n' +
          '    }\n' +
          '}\n');
      }
      if (needPassiveMixin) {
        add(mp + 'MobBehaviorMixin.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import net.minecraft.server.level.ServerLevel;\n' +
          'import net.minecraft.world.entity.Entity;\n' +
          'import net.minecraft.world.entity.LivingEntity;\n' +
          'import net.minecraft.world.entity.Mob;\n' +
          'import net.minecraft.world.entity.player.Player;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.injection.At;\n' +
          'import org.spongepowered.asm.mixin.injection.Inject;\n' +
          'import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;\n' +
          'import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;\n' +
          'import ' + pkg + '.VanillaMobTweaks;\n\n' +
          '@Mixin(Mob.class)\n' +
          'public abstract class MobBehaviorMixin {\n' +
          '    @Inject(method = "setTarget(Lnet/minecraft/world/entity/LivingEntity;)V", at = @At("HEAD"), cancellable = true)\n' +
          '    private void mod$blockPassiveTarget(LivingEntity target, CallbackInfo ci) {\n' +
          '        Mob self = (Mob) (Object) this;\n' +
          '        if (target instanceof Player && VanillaMobTweaks.isPassive(self)) {\n' +
          '            ci.cancel();\n' +
          '        }\n' +
          '    }\n\n' +
          '    @Inject(method = "canAttack(Lnet/minecraft/world/entity/LivingEntity;)Z", at = @At("HEAD"), cancellable = true)\n' +
          '    private void mod$blockPassiveCanAttack(LivingEntity target, CallbackInfoReturnable<Boolean> cir) {\n' +
          '        Mob self = (Mob) (Object) this;\n' +
          '        if (target instanceof Player && VanillaMobTweaks.isPassive(self)) {\n' +
          '            cir.setReturnValue(false);\n' +
          '        }\n' +
          '    }\n\n' +
          '    @Inject(method = "doHurtTarget(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/entity/Entity;)Z", at = @At("HEAD"), cancellable = true)\n' +
          '    private void mod$blockPassiveAttack(ServerLevel level, Entity target, CallbackInfoReturnable<Boolean> cir) {\n' +
          '        Mob self = (Mob) (Object) this;\n' +
          '        if (target instanceof Player && VanillaMobTweaks.isPassive(self)) {\n' +
          '            cir.setReturnValue(false);\n' +
          '        }\n' +
          '    }\n' +
          '}\n');
      }
      if (needMobSelectorMixin) {
        add(mp + 'MobTargetSelectorAccessor.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import net.minecraft.world.entity.Mob;\n' +
          'import net.minecraft.world.entity.ai.goal.GoalSelector;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.gen.Accessor;\n\n' +
          '@Mixin(Mob.class)\n' +
          'public interface MobTargetSelectorAccessor {\n' +
          '    @Accessor("targetSelector")\n' +
          '    GoalSelector mod$getTargetSelector();\n' +
          '}\n');
        add(mp + 'AttributeMapAccessor.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import java.util.Map;\n' +
          'import net.minecraft.core.Holder;\n' +
          'import net.minecraft.world.entity.ai.attributes.Attribute;\n' +
          'import net.minecraft.world.entity.ai.attributes.AttributeInstance;\n' +
          'import net.minecraft.world.entity.ai.attributes.AttributeMap;\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.gen.Accessor;\n' +
          'import org.spongepowered.asm.mixin.gen.Invoker;\n\n' +
          '@Mixin(AttributeMap.class)\n' +
          'public interface AttributeMapAccessor {\n' +
          '    @Accessor("attributes")\n' +
          '    Map<Holder<Attribute>, AttributeInstance> mod$getAttributes();\n\n' +
          '    @Invoker("onAttributeModified")\n' +
          '    void mod$onAttributeModified(AttributeInstance instance);\n' +
          '}\n');
      }
      Object.keys(usedVariantInvokers).sort().forEach(function (name) {
        var inv = VANILLA_VARIANT_INVOKERS[name];
        if (!inv) return;
        add(mp + name + '.java',
          'package ' + pkg + '.mixin;\n\n' +
          'import org.spongepowered.asm.mixin.Mixin;\n' +
          'import org.spongepowered.asm.mixin.gen.Invoker;\n\n' +
          '@Mixin(' + inv.target + '.class)\n' +
          'public interface ' + name + ' {\n' +
          '    @Invoker("setVariant")\n' +
          '    void mod$setVariant(' + inv.param + ' variant);\n' +
          '}\n');
      });
    }

    // ---------------- client files
    if (needsClient) {
      var cp = 'src/client/java/' + pkgPath + '/client/';
      var clientImports = [
        'import net.fabricmc.api.ClientModInitializer;',
        'import net.fabricmc.fabric.api.client.rendering.v1.ModelLayerRegistry;',
        'import net.minecraft.client.core.registries.BuiltInClientRegistries;'
      ];
      var clientInitLines = [];
      if (mobs.some(function (m) { return m.model === 'cube'; })) {
        clientImports.push('import net.minecraft.client.model.monster.slime.SlimeModel;');
      }
      if (container || crafters.length) {
        clientImports.push('import net.minecraft.client.gui.screens.MenuScreens;');
        clientImports.push('import ' + pkg + '.ModMenus;');
        if (container) {
          clientImports.push('import ' + pkg + '.StorageMenu;');
        }
        crafters.forEach(function (c) {
          clientImports.push('import ' + pkg + '.' + pascal(c.id) + (crafterKindOf(c) === 'furnace' ? 'FurnaceMenu;' : 'CrafterMenu;'));
        });
      }
      if (mobs.length) {
        clientImports.push('import net.minecraft.client.renderer.entity.EntityRendererProvider;');
        clientImports.push('import ' + pkg + '.ModEntities;');
      }
      clientImports.push('import net.minecraft.core.Registry;');
      clientImports.push('import net.minecraft.resources.Identifier;');
      clientImports.push('import ' + pkg + '.' + className + ';');

      mobEntityMeta.forEach(function (meta) {
        var m = meta.cfg;
        clientImports.push('import ' + pkg + '.entity.' + meta.M + ';');
        if (meta.isCube) {
          clientInitLines.push('        ModelLayerRegistry.registerModelLayer(' + meta.R + '.LAYER, SlimeModel::createOuterBodyLayer);');
          add(cp + meta.R + '.java',
            'package ' + pkg + '.client;\n\n' +
            'import net.minecraft.client.model.geom.ModelLayerLocation;\n' +
            'import net.minecraft.client.model.monster.slime.SlimeModel;\n' +
            'import net.minecraft.client.renderer.entity.AbstractCubeMobRenderer;\n' +
            'import net.minecraft.client.renderer.entity.EntityRendererProvider;\n' +
            'import net.minecraft.client.renderer.entity.state.SlimeRenderState;\n' +
            'import net.minecraft.resources.Identifier;\n' +
            'import ' + pkg + '.' + className + ';\n' +
            'import ' + pkg + '.entity.' + meta.M + ';\n\n' +
            'public class ' + meta.R + ' extends AbstractCubeMobRenderer<' + meta.M + ', SlimeRenderState, SlimeModel> {\n' +
            '    public static final ModelLayerLocation LAYER = new ModelLayerLocation(Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "entity/' + m.id + '"), "main");\n' +
            '    private static final Identifier TEXTURE = Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "textures/entity/' + m.id + '.png");\n\n' +
            '    public ' + meta.R + '(EntityRendererProvider.Context context) {\n' +
            '        super(context, new SlimeModel(context.bakeLayer(LAYER)));\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public SlimeRenderState createRenderState() {\n' +
            '        return new SlimeRenderState();\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public Identifier getTextureLocation(SlimeRenderState state) {\n' +
            '        return TEXTURE;\n' +
            '    }\n' +
            '}\n');
        } else {
          add(cp + meta.R + '.java',
            'package ' + pkg + '.client;\n\n' +
            'import net.minecraft.client.model.HumanoidModel;\n' +
            'import net.minecraft.client.model.geom.ModelLayers;\n' +
            'import net.minecraft.client.renderer.entity.EntityRendererProvider;\n' +
            'import net.minecraft.client.renderer.entity.HumanoidMobRenderer;\n' +
            'import net.minecraft.client.renderer.entity.state.HumanoidRenderState;\n' +
            'import net.minecraft.resources.Identifier;\n' +
            'import ' + pkg + '.' + className + ';\n' +
            'import ' + pkg + '.entity.' + meta.M + ';\n\n' +
            'public class ' + meta.R + ' extends HumanoidMobRenderer<' + meta.M + ', HumanoidRenderState, HumanoidModel<HumanoidRenderState>> {\n' +
            '    private static final Identifier TEXTURE = Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "textures/entity/' + m.id + '.png");\n\n' +
            '    public ' + meta.R + '(EntityRendererProvider.Context context) {\n' +
            '        super(context, new HumanoidModel<>(context.bakeLayer(ModelLayers.ZOMBIE)), 0.5F);\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public HumanoidRenderState createRenderState() {\n' +
            '        return new HumanoidRenderState();\n' +
            '    }\n\n' +
            '    @Override\n' +
            '    public Identifier getTextureLocation(HumanoidRenderState state) {\n' +
            '        return TEXTURE;\n' +
            '    }\n' +
            '}\n');
        }
        clientInitLines.push('        Registry.register(BuiltInClientRegistries.ENTITY_RENDERER, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + m.id + '"), (EntityRendererProvider<' + meta.M + '>) ' + meta.R + '::new);');
      });

      if (container) {
        var storageScreenJava = [
          'package ' + pkg + '.client;',
          '',
          'import java.util.ArrayList;',
          'import java.util.List;',
          'import net.minecraft.client.gui.GuiGraphicsExtractor;',
          'import net.minecraft.client.gui.GuiPipeline;',
          'import net.minecraft.client.gui.components.inventory.SlotWidget;',
          'import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;',
          'import net.minecraft.client.input.MouseButtonEvent;',
          'import net.minecraft.network.chat.Component;',
          'import net.minecraft.resources.Identifier;',
          'import net.minecraft.world.entity.player.Inventory;',
          'import net.minecraft.world.inventory.Slot;',
          'import ' + pkg + '.StorageMenu;',
          'import ' + pkg + '.' + className + ';',
          '',
          'public class StorageScreen extends AbstractContainerScreen<StorageMenu> {',
          '    private static final int GRID_X = StorageMenu.GRID_X;',
          '    private static final int GRID_Y = StorageMenu.GRID_Y;',
          '    private static final int SLOT_SIZE = StorageMenu.SLOT_SIZE;',
          '    private static final int VISIBLE_ROWS = StorageMenu.VISIBLE_ROWS;',
          '    private static final int SCROLLBAR_X = 174;',
          '    private static final int SCROLLBAR_Y = 17;',
          '    private static final int SCROLLBAR_WIDTH = 6;',
          '    private static final int SCROLLBAR_HEIGHT = 108;',
          '    private final List<SlotWidget> storageWidgets = new ArrayList<>();',
          '    private final Identifier backgroundTexture;',
          '    private int scrollRow;',
          '    private boolean draggingScrollbar;',
          '',
          '    public StorageScreen(StorageMenu menu, Inventory inventory, Component title) {',
          '        super(menu, inventory, title, StorageMenu.imageWidth(menu.scrollable()), StorageMenu.imageHeight(menu.viewportRows()));',
          '        String suffix = menu.scrollable() ? "scroll" : String.valueOf(menu.viewportRows());',
          '        this.backgroundTexture = Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "textures/gui/container/' + container.id + '_" + suffix + ".png");',
          '    }',
          '',
          '    @Override',
          '    protected void init() {',
          '        super.init();',
          '        this.titleLabelX = (this.imageWidth - this.font.width(this.title)) / 2;',
          '        this.inventoryLabelX = GRID_X;',
          '        this.inventoryLabelY = this.menu.inventoryY() - 10;',
          '    }',
          '',
          '    @Override',
          '    protected void updateSlotWidgets() {',
          '        List<SlotWidget> widgets = new ArrayList<>();',
          '        this.storageWidgets.clear();',
          '        int storageSlots = this.menu.totalSlots();',
          '        for (int i = 0; i < this.menu.slots.size(); i++) {',
          '            Slot slot = this.menu.slots.get(i);',
          '            SlotWidget widget = new SlotWidget(slot, this.minecraft, this.imageWidth, this.leftPos, this.topPos, SlotWidget.defaultTooltip(this.minecraft));',
          '            widgets.add(widget);',
          '            if (i < storageSlots) {',
          '                this.storageWidgets.add(widget);',
          '            }',
          '        }',
          '        this.applyScrollPositions();',
          '        this.setSlotWidgets(widgets);',
          '    }',
          '',
          '    private void applyScrollPositions() {',
          '        int maxScroll = Math.max(0, this.menu.totalRows() - VISIBLE_ROWS);',
          '        if (this.scrollRow > maxScroll) {',
          '            this.scrollRow = maxScroll;',
          '        }',
          '        if (this.scrollRow < 0) {',
          '            this.scrollRow = 0;',
          '        }',
          '        int totalSlots = this.menu.totalSlots();',
          '        for (int i = 0; i < this.storageWidgets.size() && i < totalSlots; i++) {',
          '            SlotWidget widget = this.storageWidgets.get(i);',
          '            int row = i / 9;',
          '            int col = i % 9;',
          '            int visibleRow = row - this.scrollRow;',
          '            boolean visible = this.menu.scrollable()',
          '                ? visibleRow >= 0 && visibleRow < VISIBLE_ROWS',
          '                : row < this.menu.viewportRows();',
          '            widget.setX(this.leftPos + GRID_X + col * SLOT_SIZE - 1);',
          '            int y = visible ? GRID_Y + visibleRow * SLOT_SIZE : GRID_Y;',
          '            widget.setY(this.topPos + y - 1);',
          '            widget.setVisible(visible);',
          '            widget.active = visible;',
          '        }',
          '    }',
          '',
          '    private void setScrollRow(int row) {',
          '        int max = Math.max(0, this.menu.totalRows() - VISIBLE_ROWS);',
          '        int clamped = Math.max(0, Math.min(max, row));',
          '        if (clamped != this.scrollRow) {',
          '            this.scrollRow = clamped;',
          '            this.updateSlotWidgets();',
          '        }',
          '    }',
          '',
          '    @Override',
          '    public void extractBackground(GuiGraphicsExtractor graphics) {',
          '        super.extractBackground(graphics);',
          '        graphics.blit(GuiPipeline.TEXTURED, this.backgroundTexture, this.leftPos, this.topPos, 0.0F, 0.0F, this.imageWidth, this.imageHeight, this.imageWidth, this.imageHeight);',
          '        if (this.menu.scrollable()) {',
          '            this.extractScrollbar(graphics);',
          '        }',
          '    }',
          '',
          '    private void extractScrollbar(GuiGraphicsExtractor graphics) {',
          '        int total = this.menu.totalRows();',
          '        int maxScroll = Math.max(1, total - VISIBLE_ROWS);',
          '        int thumbHeight = Math.max(18, SCROLLBAR_HEIGHT * VISIBLE_ROWS / Math.max(1, total));',
          '        int travel = SCROLLBAR_HEIGHT - thumbHeight;',
          '        int thumbY = this.topPos + SCROLLBAR_Y + (travel <= 0 ? 0 : (int)Math.round((double)travel * this.scrollRow / maxScroll));',
          '        int x = this.leftPos + SCROLLBAR_X;',
          '        graphics.fill(x, thumbY, x + SCROLLBAR_WIDTH, thumbY + thumbHeight, 0xFF373737);',
          '        graphics.fill(x + 1, thumbY + 1, x + SCROLLBAR_WIDTH - 1, thumbY + thumbHeight - 1, 0xFFC6C6C6);',
          '        graphics.fill(x + 1, thumbY + 1, x + SCROLLBAR_WIDTH - 1, thumbY + 2, 0xFFFFFFFF);',
          '        graphics.fill(x + 1, thumbY + thumbHeight - 2, x + SCROLLBAR_WIDTH - 1, thumbY + thumbHeight - 1, 0xFF8B8B8B);',
          '        graphics.fill(x + SCROLLBAR_WIDTH - 2, thumbY + 2, x + SCROLLBAR_WIDTH - 1, thumbY + thumbHeight - 2, 0xFF8B8B8B);',
          '    }',
          '',
          '    private boolean isOverGui(double mouseX, double mouseY) {',
          '        return mouseX >= this.leftPos && mouseX < this.leftPos + this.imageWidth && mouseY >= this.topPos && mouseY < this.topPos + this.imageHeight;',
          '    }',
          '',
          '    private boolean isOverScrollbar(double mouseX, double mouseY) {',
          '        int x = this.leftPos + SCROLLBAR_X;',
          '        int y = this.topPos + SCROLLBAR_Y;',
          '        return mouseX >= x && mouseX < x + SCROLLBAR_WIDTH && mouseY >= y && mouseY < y + SCROLLBAR_HEIGHT;',
          '    }',
          '',
          '    private void updateScrollFromMouse(double mouseY) {',
          '        int total = this.menu.totalRows();',
          '        int maxScroll = Math.max(0, total - VISIBLE_ROWS);',
          '        if (maxScroll <= 0) {',
          '            this.setScrollRow(0);',
          '            return;',
          '        }',
          '        int thumbHeight = Math.max(18, SCROLLBAR_HEIGHT * VISIBLE_ROWS / Math.max(1, total));',
          '        int travel = SCROLLBAR_HEIGHT - thumbHeight;',
          '        if (travel <= 0) {',
          '            this.setScrollRow(0);',
          '            return;',
          '        }',
          '        double relative = mouseY - (this.topPos + SCROLLBAR_Y) - thumbHeight / 2.0D;',
          '        int row = (int)Math.round(relative * maxScroll / travel);',
          '        this.setScrollRow(row);',
          '    }',
          '',
          '    @Override',
          '    public boolean mouseScrolled(double mouseX, double mouseY, double scrollX, double scrollY) {',
          '        if (this.menu.scrollable() && this.isOverGui(mouseX, mouseY) && scrollY != 0.0D) {',
          '            this.setScrollRow(this.scrollRow + (scrollY > 0.0D ? -1 : 1));',
          '            return true;',
          '        }',
          '        return super.mouseScrolled(mouseX, mouseY, scrollX, scrollY);',
          '    }',
          '',
          '    @Override',
          '    public boolean mouseClicked(MouseButtonEvent event, boolean doubleClick) {',
          '        if (this.menu.scrollable() && event.isLeftMouse() && this.isOverScrollbar(event.x(), event.y())) {',
          '            this.draggingScrollbar = true;',
          '            this.updateScrollFromMouse(event.y());',
          '            return true;',
          '        }',
          '        return super.mouseClicked(event, doubleClick);',
          '    }',
          '',
          '    @Override',
          '    public boolean mouseDragged(MouseButtonEvent event, double dragX, double dragY) {',
          '        if (this.draggingScrollbar) {',
          '            this.updateScrollFromMouse(event.y());',
          '            return true;',
          '        }',
          '        return super.mouseDragged(event, dragX, dragY);',
          '    }',
          '',
          '    @Override',
          '    public boolean mouseReleased(MouseButtonEvent event) {',
          '        if (this.draggingScrollbar) {',
          '            this.draggingScrollbar = false;',
          '            return true;',
          '        }',
          '        return super.mouseReleased(event);',
          '    }',
          '}',
          ''
        ].join('\n');
        add(cp + 'StorageScreen.java', storageScreenJava);
        clientInitLines.push('        Registry.register(BuiltInClientRegistries.MENU_SCREEN, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + container.id + '"), (MenuScreens.ScreenConstructor<StorageMenu, StorageScreen>) (menu, inventory, title) -> new StorageScreen(menu, inventory, title));');
      }

      crafters.forEach(function (c) {
        if (crafterKindOf(c) === 'furnace') return;
        var scpcl = pascal(c.id);
        var scmenu = scpcl + 'CrafterMenu';
        var scscreen = scpcl + 'CrafterScreen';
        var cols = clamp(ji(c.cols, 3), 1, 6);
        var rows = clamp(ji(c.rows, 3), 1, 5);
        var compactScreen = rows >= 4;
        var compactSlotSize = rows >= 5 ? 11 : (rows === 4 ? 14 : 18);
        var compactItemSize = compactSlotSize - 2;
        var compactScale = compactItemSize / 16;
        var compactTextScale = Math.max(compactScale, 0.65);
        var crafterCustomGui = !isDefaultCrafterLayout(c);
        var guiExpr = crafterCustomGui
          ? 'Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "textures/gui/container/' + c.id + '.png")'
          : 'Identifier.withDefaultNamespace("textures/gui/container/crafting_table.png")';
        var crafterBlit = crafterCustomGui
          ? '        graphics.blit(GuiPipeline.TEXTURED, TEXTURE, this.leftPos, this.topPos, 0.0F, 0.0F, this.imageWidth, this.imageHeight, this.imageWidth, this.imageHeight, this.imageWidth, this.imageHeight);\n'
          : '        graphics.blit(GuiPipeline.TEXTURED, TEXTURE, this.leftPos, this.topPos, 0.0F, 0.0F, this.imageWidth, this.imageHeight, 256, 256);\n';
        var screenImports = compactScreen
          ? 'import java.util.ArrayList;\n' +
            'import java.util.List;\n' +
            'import net.minecraft.client.Minecraft;\n' +
            'import net.minecraft.client.gui.GuiGraphicsExtractor;\n' +
            'import net.minecraft.client.gui.GuiPipeline;\n' +
            'import net.minecraft.client.gui.components.inventory.SlotWidget;\n' +
            'import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;\n' +
            'import net.minecraft.network.chat.Component;\n' +
            'import net.minecraft.resources.Identifier;\n' +
            'import net.minecraft.util.ARGB;\n' +
            'import net.minecraft.world.entity.player.Inventory;\n' +
            'import net.minecraft.world.inventory.Slot;\n' +
            'import net.minecraft.world.item.ItemStack;\n' +
            'import ' + pkg + '.' + className + ';\n' +
            'import ' + pkg + '.' + scmenu + ';\n\n'
          : 'import net.minecraft.client.gui.GuiGraphicsExtractor;\n' +
            'import net.minecraft.client.gui.GuiPipeline;\n' +
            'import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;\n' +
            'import net.minecraft.network.chat.Component;\n' +
            'import net.minecraft.resources.Identifier;\n' +
            'import net.minecraft.world.entity.player.Inventory;\n' +
            'import ' + pkg + '.' + className + ';\n' +
            'import ' + pkg + '.' + scmenu + ';\n\n';
        var compactFields = compactScreen
          ? '    private static final int COMPACT_SLOTS = ' + scmenu + '.GRID_COUNT;\n' +
            '    private static final int COMPACT_SLOT_SIZE = ' + compactSlotSize + ';\n' +
            '    private static final int COMPACT_ITEM_SIZE = ' + compactItemSize + ';\n' +
            '    private static final float COMPACT_ITEM_SCALE = ' + compactScale + 'F;\n' +
            '    private static final float COMPACT_TEXT_SCALE = ' + compactTextScale + 'F;\n'
          : '';
        var compactMethods = compactScreen
          ? '\n' +
            '    @Override\n' +
            '    protected void updateSlotWidgets() {\n' +
            '        List<SlotWidget> widgets = new ArrayList<>();\n' +
            '        for (int i = 0; i < this.menu.slots.size(); i++) {\n' +
            '            Slot slot = this.menu.slots.get(i);\n' +
            '            if (i < COMPACT_SLOTS) {\n' +
            '                widgets.add(new CompactSlotWidget(slot, this.minecraft, this.imageWidth, this.leftPos, this.topPos, SlotWidget.defaultTooltip(this.minecraft)));\n' +
            '            } else {\n' +
            '                widgets.add(new SlotWidget(slot, this.minecraft, this.imageWidth, this.leftPos, this.topPos, SlotWidget.defaultTooltip(this.minecraft)));\n' +
            '            }\n' +
            '        }\n' +
            '        this.setSlotWidgets(widgets);\n' +
            '    }\n\n' +
            '    private static class CompactSlotWidget extends SlotWidget {\n' +
            '        private ItemStack overrideStack;\n' +
            '        private String overrideCount;\n\n' +
            '        CompactSlotWidget(Slot slot, Minecraft minecraft, int containerWidth, int leftPos, int topPos, SlotWidget.TooltipProvider tooltipProvider) {\n' +
            '            super(slot, minecraft, containerWidth, leftPos, topPos, tooltipProvider);\n' +
            '            this.setSize(COMPACT_SLOT_SIZE, COMPACT_SLOT_SIZE);\n' +
            '        }\n\n' +
            '        @Override\n' +
            '        public void overrideItemToRender(ItemStack stack, String count) {\n' +
            '            super.overrideItemToRender(stack, count);\n' +
            '            this.overrideStack = stack;\n' +
            '            this.overrideCount = count;\n' +
            '        }\n\n' +
            '        @Override\n' +
            '        protected void extractWidgetRenderState(GuiGraphicsExtractor graphics) {\n' +
            '            if (!this.slot().isActive()) {\n' +
            '                return;\n' +
            '            }\n' +
            '            int ix = this.getX() + 1;\n' +
            '            int iy = this.getY() + 1;\n' +
            '            this.drawCompactHighlight(graphics);\n' +
            '            ItemStack stack = this.overrideStack != null ? this.overrideStack : this.slot().getItem();\n' +
            '            if (stack.isEmpty()) {\n' +
            '                Identifier icon = this.slot().getNoItemIcon();\n' +
            '                if (icon != null) {\n' +
            '                    graphics.blitSprite(GuiPipeline.TEXTURED, icon, ix, iy, COMPACT_ITEM_SIZE, COMPACT_ITEM_SIZE);\n' +
            '                }\n' +
            '                return;\n' +
            '            }\n' +
            '            if (this.overrideStack != null) {\n' +
            '                graphics.fill(ix, iy, ix + COMPACT_ITEM_SIZE, iy + COMPACT_ITEM_SIZE, 0x80FFFFFF);\n' +
            '            }\n' +
            '            graphics.pose().pushMatrix();\n' +
            '            graphics.pose().translate((float) ix, (float) iy);\n' +
            '            graphics.pose().scale(COMPACT_ITEM_SCALE, COMPACT_ITEM_SCALE);\n' +
            '            graphics.item(stack, 0, 0);\n' +
            '            graphics.pose().popMatrix();\n' +
            '            if (stack.isBarVisible()) {\n' +
            '                int barWidth = Math.round((COMPACT_ITEM_SIZE - 2) * stack.getBarWidth() / 13.0F);\n' +
            '                graphics.fill(ix + 1, iy + COMPACT_ITEM_SIZE - 3, ix + COMPACT_ITEM_SIZE - 1, iy + COMPACT_ITEM_SIZE - 1, 0xFF000000);\n' +
            '                graphics.fill(ix + 1, iy + COMPACT_ITEM_SIZE - 3, ix + 1 + barWidth, iy + COMPACT_ITEM_SIZE - 2, ARGB.opaque(stack.getBarColor()));\n' +
            '            }\n' +
            '            if (stack.getCount() != 1 || this.overrideCount != null) {\n' +
            '                String count = this.overrideCount != null ? this.overrideCount : String.valueOf(stack.getCount());\n' +
            '                int countWidth = this.minecraft.font.width(count);\n' +
            '                float countScale = COMPACT_TEXT_SCALE;\n' +
            '                if (countWidth > 0 && countWidth * countScale > COMPACT_ITEM_SIZE - 1) {\n' +
            '                    countScale = (COMPACT_ITEM_SIZE - 1) / (float) countWidth;\n' +
            '                }\n' +
            '                graphics.pose().pushMatrix();\n' +
            '                graphics.pose().translate((float) ix + COMPACT_ITEM_SIZE - countWidth * countScale, (float) iy + COMPACT_ITEM_SIZE - 7.0F * countScale);\n' +
            '                graphics.pose().scale(countScale, countScale);\n' +
            '                graphics.text(this.minecraft.font, count, 0, 0, -1, true);\n' +
            '                graphics.pose().popMatrix();\n' +
            '            }\n' +
            '        }\n\n' +
            '        private void drawCompactHighlight(GuiGraphicsExtractor graphics) {\n' +
            '            boolean keyboard = this.isFocused() && this.minecraft.getLastInputType().isKeyboard();\n' +
            '            if (keyboard || (this.isHovered() && this.slot().isHighlightable())) {\n' +
            '                graphics.fill(this.getX(), this.getY(), this.getX() + COMPACT_SLOT_SIZE, this.getY() + COMPACT_SLOT_SIZE, 0x80FFFFFF);\n' +
            '            }\n' +
            '        }\n' +
            '    }\n'
          : '';
        add(cp + scscreen + '.java',
          'package ' + pkg + '.client;\n\n' +
          screenImports +
          'public class ' + scscreen + ' extends AbstractContainerScreen<' + scmenu + '> {\n' +
          '    private static final Identifier TEXTURE = ' + guiExpr + ';\n' +
          compactFields + '\n' +
          '    public ' + scscreen + '(' + scmenu + ' menu, Inventory inventory, Component title) {\n' +
          '        super(menu, inventory, title, 176, 166);\n' +
          '    }\n\n' +
          '    @Override\n' +
          '    protected void init() {\n' +
          '        super.init();\n' +
          '        this.titleLabelX = (this.imageWidth - this.font.width(this.title)) / 2;\n' +
          '    }\n' +
          compactMethods + '\n' +
          '    @Override\n' +
          '    public void extractBackground(GuiGraphicsExtractor graphics) {\n' +
          '        super.extractBackground(graphics);\n' +
          crafterBlit +
          '    }\n' +
          '}\n');
        clientInitLines.push('        Registry.register(BuiltInClientRegistries.MENU_SCREEN, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + c.id + '"), (MenuScreens.ScreenConstructor<' + scmenu + ', ' + scscreen + '>) (menu, inventory, title) -> new ' + scscreen + '(menu, inventory, title));');
      });

      crafters.forEach(function (c) {
        if (crafterKindOf(c) !== 'furnace') return;
        var fcpcl = pascal(c.id);
        var fcmenu = fcpcl + 'FurnaceMenu';
        var fcscreen = fcpcl + 'FurnaceScreen';
        add(cp + fcscreen + '.java', [
          'package ' + pkg + '.client;',
          '',
          'import net.minecraft.client.gui.GuiGraphicsExtractor;',
          'import net.minecraft.client.gui.GuiPipeline;',
          'import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;',
          'import net.minecraft.network.chat.Component;',
          'import net.minecraft.resources.Identifier;',
          'import net.minecraft.util.Mth;',
          'import net.minecraft.world.entity.player.Inventory;',
          'import ' + pkg + '.' + fcmenu + ';',
          '',
          'public class ' + fcscreen + ' extends AbstractContainerScreen<' + fcmenu + '> {',
          '    private static final Identifier TEXTURE = Identifier.withDefaultNamespace("textures/gui/container/furnace.png");',
          '    private static final Identifier LIT_PROGRESS_SPRITE = Identifier.withDefaultNamespace("container/furnace/lit_progress");',
          '    private static final Identifier BURN_PROGRESS_SPRITE = Identifier.withDefaultNamespace("container/furnace/burn_progress");',
          '',
          '    public ' + fcscreen + '(' + fcmenu + ' menu, Inventory inventory, Component title) {',
          '        super(menu, inventory, title, 176, 166);',
          '    }',
          '',
          '    @Override',
          '    protected void init() {',
          '        super.init();',
          '        this.titleLabelX = (this.imageWidth - this.font.width(this.title)) / 2;',
          '    }',
          '',
          '    @Override',
          '    public void extractBackground(GuiGraphicsExtractor graphics) {',
          '        super.extractBackground(graphics);',
          '        int x = this.leftPos;',
          '        int y = this.topPos;',
          '        graphics.blit(GuiPipeline.TEXTURED, TEXTURE, x, y, 0.0F, 0.0F, this.imageWidth, this.imageHeight, 256, 256);',
          '        if (this.menu.isLit()) {',
          '            int lit = Mth.ceil(this.menu.getLitProgress() * 13.0F) + 1;',
          '            graphics.blitSprite(GuiPipeline.TEXTURED, LIT_PROGRESS_SPRITE, 14, 14, 0, 14 - lit, x + 56, y + 36 + 14 - lit, 14, lit);',
          '        }',
          '        int burn = Mth.ceil(this.menu.getBurnProgress() * 24.0F);',
          '        graphics.blitSprite(GuiPipeline.TEXTURED, BURN_PROGRESS_SPRITE, 24, 16, 0, 0, x + 79, y + 34, burn, 16);',
          '    }',
          '}',
          ''
        ].join('\n'));
        clientInitLines.push('        Registry.register(BuiltInClientRegistries.MENU_SCREEN, Identifier.fromNamespaceAndPath(' + className + '.MOD_ID, "' + c.id + '"), (MenuScreens.ScreenConstructor<' + fcmenu + ', ' + fcscreen + '>) (menu, inventory, title) -> new ' + fcscreen + '(menu, inventory, title));');
      });

      add(cp + clientClassName + '.java',
        'package ' + pkg + '.client;\n\n' +
        clientImports.join('\n') + '\n\n' +
        'public class ' + clientClassName + ' implements ClientModInitializer {\n' +
        '    @Override\n' +
        '    public void onInitializeClient() {\n' +
        clientInitLines.join('\n') + (clientInitLines.length ? '\n' : '') +
        '    }\n' +
        '}\n');
    }

    return files;
  }

  // ---------------------------------------------------------------- store-only ZIP writer
  var CRC_TABLE = null;
  function crc32(u8) {
    if (!CRC_TABLE) {
      CRC_TABLE = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = CRC_TABLE[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function ByteWriter() { this.buf = new Uint8Array(65536); this.len = 0; }
  ByteWriter.prototype.ensure = function (extra) {
    if (this.len + extra <= this.buf.length) return;
    var cap = this.buf.length;
    while (cap < this.len + extra) cap *= 2;
    var nb = new Uint8Array(cap);
    nb.set(this.buf.subarray(0, this.len));
    this.buf = nb;
  };
  ByteWriter.prototype.u8 = function (v) { this.ensure(1); this.buf[this.len++] = v & 255; };
  ByteWriter.prototype.u16 = function (v) { this.ensure(2); this.buf[this.len++] = v & 255; this.buf[this.len++] = (v >>> 8) & 255; };
  ByteWriter.prototype.u32 = function (v) { this.ensure(4); this.buf[this.len++] = v & 255; this.buf[this.len++] = (v >>> 8) & 255; this.buf[this.len++] = (v >>> 16) & 255; this.buf[this.len++] = (v >>> 24) & 255; };
  ByteWriter.prototype.bytes = function (b) { this.ensure(b.length); this.buf.set(b, this.len); this.len += b.length; };

  function makeZip(files) {
    var enc = new TextEncoder();
    var names = Object.keys(files).sort();
    var now = new Date();
    var dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    var entries = [];
    var offset = 0;
    var out = new ByteWriter();
    names.forEach(function (name) {
      var content = files[name];
      var data = typeof content === 'string' ? enc.encode(content) : (content instanceof Uint8Array ? content : new Uint8Array(content));
      var nameBytes = enc.encode(name);
      var crc = crc32(data);
      var flags = 0x0800;
      var mode = (name === 'gradlew' || name === 'build-jar.sh' || name === 'build-jar.command') ? 0o100755 : 0o100644;
      var external = ((mode << 16) >>> 0);
      entries.push({ nameBytes: nameBytes, crc: crc, size: data.length, offset: offset, external: external });
      out.u32(0x04034B50);
      out.u16(20);
      out.u16(flags);
      out.u16(0);
      out.u16(dosTime);
      out.u16(dosDate);
      out.u32(crc);
      out.u32(data.length);
      out.u32(data.length);
      out.u16(nameBytes.length);
      out.u16(0);
      out.bytes(nameBytes);
      out.bytes(data);
      offset = out.len;
    });
    var cdStart = out.len;
    entries.forEach(function (e) {
      out.u32(0x02014B50);
      out.u16(0x0314);
      out.u16(20);
      out.u16(0x0800);
      out.u16(0);
      out.u16(dosTime);
      out.u16(dosDate);
      out.u32(e.crc);
      out.u32(e.size);
      out.u32(e.size);
      out.u16(e.nameBytes.length);
      out.u16(0);
      out.u16(0);
      out.u16(0);
      out.u16(0);
      out.u32(e.external);
      out.u32(e.offset);
      out.bytes(e.nameBytes);
    });
    var cdSize = out.len - cdStart;
    out.u32(0x06054B50);
    out.u16(0);
    out.u16(0);
    out.u16(entries.length);
    out.u16(entries.length);
    out.u32(cdSize);
    out.u32(cdStart);
    out.u16(0);
    return out.buf.slice(0, out.len);
  }

  return {
    MC_VERSION: MC_VERSION,
    LOADER_VERSION: LOADER_VERSION,
    FABRIC_API_VERSION: FABRIC_API_VERSION,
    LOOM_VERSION: LOOM_VERSION,
    GRADLE_VERSION: GRADLE_VERSION,
    RARITIES: RARITIES,
    ARMOR_MATERIALS: ARMOR_MATERIALS,
    ARMOR_SLOTS: ARMOR_SLOTS,
    HARVEST_TIERS: HARVEST_TIERS,
    TOOL_TYPE_DEFS: TOOL_TYPE_DEFS,
    TOOL_TYPE_MAP: TOOL_TYPE_MAP,
    TOOL_ENCH_GROUPS: TOOL_ENCH_GROUPS,
    TOOL_ENCH_MAP: TOOL_ENCH_MAP,
    TOOL_ENCH_IDS: TOOL_ENCH_IDS,
    ARMOR_ENCH_GROUPS: ARMOR_ENCH_GROUPS,
    ARMOR_ENCH_MAP: ARMOR_ENCH_MAP,
    ARMOR_ENCH_IDS: ARMOR_ENCH_IDS,
    DEFAULT_CURSE_TAGS: DEFAULT_CURSE_TAGS,
    defaultToolProperty: defaultToolProperty,
    normalizeToolProperty: normalizeToolProperty,
    toolPropByType: toolPropByType,
    toolTypeIsExclusive: toolTypeIsExclusive,
    toolEnchantApplicable: toolEnchantApplicable,
    toolEnchantDependencyOk: toolEnchantDependencyOk,
    defaultToolEnchantments: defaultToolEnchantments,
    normalizeToolItem: normalizeToolItem,
    armorEnchantApplicable: armorEnchantApplicable,
    defaultArmorEnchantments: defaultArmorEnchantments,
    normalizeArmorItem: normalizeArmorItem,
    MOB_EFFECTS: MOB_EFFECTS,
    SOUND_SETS: SOUND_SETS,
    ALTAR_SOUNDS: ALTAR_SOUNDS,
    ALTAR_PARTICLES: ALTAR_PARTICLES,
    VANILLA_DIMENSIONS: VANILLA_DIMENSIONS,
    VANILLA_MOB_VARIANTS: VANILLA_MOB_VARIANTS,
    VANILLA_BEHAVIORS: VANILLA_BEHAVIORS,
    modClassName: modClassName,
    validateConfig: validateConfig,
    generateProject: generateProject,
    makeZip: makeZip,
    crafterLayout: crafterLayout,
    isDefaultCrafterLayout: isDefaultCrafterLayout,
    buildCrafterGuiPng: buildCrafterGuiPng,
    containerRows: containerRows,
    buildStorageGuiPng: buildStorageGuiPng
  };
});

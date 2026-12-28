/* Node test harness: generates test projects from gen.js into tools/gen264 (compile-verified with local Fabric jars). */
const fs = require('fs');
const path = require('path');
global.window = global;
require('./vanilla-extra.js');
const gen = require('./gen.js');

const ROOT = path.resolve(__dirname, '..');
const WRAP = path.join(ROOT, 'tools', 'wrapgen');
const MC = process.env.MC264_DIR ? path.resolve(process.env.MC264_DIR) : path.join(ROOT, 'tools', 'mc264');

const wrapper = {
  gradlew: fs.readFileSync(path.join(WRAP, 'gradlew'), 'utf8'),
  gradlewBat: fs.readFileSync(path.join(WRAP, 'gradlew.bat'), 'utf8'),
  jar: fs.readFileSync(path.join(WRAP, 'gradle', 'wrapper', 'gradle-wrapper.jar')),
};

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const png = () => Buffer.from(PNG);

function fullConfig() {
  return {
    mod: {
      id: 'modgen', name: 'ModGen Test', version: '1.2.3', package: 'com.example.modgen',
      authors: ['Tester', 'Second'], description: 'Full-feature generator verification project.', license: 'MIT', icon: png(),
    },
    items: [
      { id: 'ruby', name: 'Ruby', kind: 'basic', texture: png(), stackSize: 32, rarity: 'rare', fireproof: true },
      { id: 'ruby_apple', name: 'Ruby Apple', kind: 'food', texture: png(), stackSize: 16, nutrition: 8, saturation: 12.8, eatSeconds: 1.6, alwaysEat: true, rarity: 'epic', effects: [{ effect: 'regeneration', duration: 5, amplifier: 1, probability: 1 }, { effect: 'absorption', duration: 120, amplifier: 0, probability: 0.5 }] },
      { id: 'ruby_sword', name: 'Ruby Sword', kind: 'tool', texture: png(), durability: 1561, unbreakable: false, attackDamage: 7.0, attackSpeed: -2.2, properties: [{ type: 'sword', sweep: true, tridentThrow: false }], enchantments: ['unbreaking', 'mending', 'sharpness', 'fire_aspect', 'looting', 'sweeping_edge'], rarity: 'rare' },
      { id: 'ruby_pickaxe', name: 'Ruby Pickaxe', kind: 'tool', texture: png(), durability: 2031, unbreakable: false, attackDamage: 6.0, attackSpeed: -2.8, properties: [{ type: 'pickaxe', harvestTier: 'netherite' }], enchantments: ['unbreaking', 'efficiency', 'silk_touch', 'fortune'] },
      { id: 'ruby_helmet', name: 'Ruby Helmet', kind: 'armor', texture: png(), wornTexture: png(), slot: 'helmet', armorMaterial: 'diamond', rarity: 'uncommon', fireproof: true, durability: 407, unbreakable: false, enchantments: ['unbreaking', 'mending', 'protection', 'respiration', 'aqua_affinity'] },
      { id: 'ruby_boots', name: 'Ruby Boots', kind: 'armor', texture: png(), wornTexture: png(), slot: 'boots', armorMaterial: 'leather', durability: 195, unbreakable: false, enchantments: ['unbreaking', 'mending', 'protection', 'feather_falling', 'depth_strider', 'frost_walker', 'soul_speed'] },
    ],
    blocks: [
      { id: 'ruby_block', name: 'Block of Ruby', shape: 'cube_all', texture: png(), hardness: 5, resistance: 6, sound: 'metal', light: 7, requiresTool: true, toolType: 'pickaxe', tier: 'iron', drops: { mode: 'self', count: 1 } },
      { id: 'ruby_ore', name: 'Ruby Ore', shape: 'cube_all', texture: png(), hardness: 3, resistance: 3, sound: 'stone', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'stone', drops: { mode: 'item', item: 'modgen:ruby', count: 2 }, naturalGeneration: { enabled: true, dimension: 'overworld', veinSize: 9, veinsPerChunk: 6, minY: -64, maxY: 64, discardChance: 0.25 } },
      { id: 'ruby_flower', name: 'Ruby Flower', shape: 'cross', texture: png(), hardness: 0, resistance: 0, sound: 'grass', light: 0, requiresTool: false, drops: { mode: 'self', count: 1 }, toolType: 'hoe' },
      { id: 'ruby_slab', name: 'Ruby Slab', shape: 'slab', texture: png(), hardness: 5, resistance: 6, sound: 'metal', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'iron', drops: { mode: 'self', count: 1 } },
      { id: 'ruby_stairs', name: 'Ruby Stairs', shape: 'stairs', texture: png(), hardness: 5, resistance: 6, sound: 'metal', light: 0, requiresTool: true, toolType: 'pickaxe', tier: 'diamond', drops: { mode: 'self', count: 1 } },
      { id: 'ruby_sand', name: 'Ruby Sand', shape: 'cube_all', texture: png(), hardness: 1, resistance: 1, sound: 'sand', light: 0, requiresTool: false, toolType: 'shovel', drops: { mode: 'none', count: 1 } },
    ],
    recipes: [
      { id: 'ruby_block_recipe', type: 'crafting_shaped', category: 'building', pattern: ['RRR', 'RRR', 'RRR'], key: { R: 'modgen:ruby' }, result: { id: 'modgen:ruby_block', count: 1 } },
      { id: 'ruby_recipe', type: 'crafting_shapeless', ingredients: ['modgen:ruby_block'], result: { id: 'modgen:ruby', count: 9 } },
      { id: 'ruby_slab_recipe', type: 'crafting_shaped', pattern: ['RRR'], key: { R: 'modgen:ruby_block' }, result: { id: 'modgen:ruby_slab', count: 6 } },
      { id: 'ruby_apple_recipe', type: 'crafting_shaped', pattern: [' R ', 'RAR', ' R '], key: { R: 'modgen:ruby', A: 'minecraft:apple' }, result: { id: 'modgen:ruby_apple', count: 1 } },
      { id: 'ruby_smelting', type: 'smelting', ingredient: 'modgen:ruby_ore', result: { id: 'modgen:ruby', count: 1 }, cookingtime: 200, experience: 0.7 },
      { id: 'ruby_blasting', type: 'blasting', ingredient: 'modgen:ruby_ore', result: { id: 'modgen:ruby', count: 1 }, cookingtime: 100, experience: 0.7 },
      { id: 'ruby_smoking', type: 'smoking', ingredient: 'modgen:ruby_apple', result: { id: 'minecraft:apple', count: 1 }, cookingtime: 100, experience: 0.35 },
      { id: 'ruby_stonecutting', type: 'stonecutting', ingredient: 'modgen:ruby_block', result: { id: 'modgen:ruby_slab', count: 2 } },
      { id: 'ruby_station_blocks', type: 'station', station: 'ruby_table', pattern: ['RR', 'RR'], key: { R: 'modgen:ruby' }, result: { id: 'modgen:ruby_block', count: 2 } },
      { id: 'ruby_station_apple', type: 'station', station: 'ruby_table', pattern: ['R A', ' R '], key: { R: 'modgen:ruby', A: 'minecraft:apple' }, result: { id: 'modgen:ruby_apple', count: 1 } },
      { id: 'ruby_station_pick', type: 'station', station: 'ruby_workbench', pattern: ['RRR', ' S ', ' S '], key: { R: 'modgen:ruby', S: 'minecraft:stick' }, result: { id: 'modgen:ruby_pickaxe', count: 1 } },
      { id: 'ruby_furnace_smelt', type: 'station', station: 'ruby_furnace', ingredient: 'modgen:ruby_ore', result: { id: 'modgen:ruby', count: 2 } },
      { id: 'ruby_furnace_glass', type: 'station', station: 'ruby_furnace', pattern: ['S'], key: { S: 'minecraft:sand' }, result: { id: 'minecraft:glass', count: 1 } },
    ],
    crafters: [
      { id: 'ruby_table', name: 'Ruby Table', inheritRecipes: true, texture: png(), faceTextures: { front: png(), back: png(), top: png(), bottom: png() }, cols: 4, rows: 2, gridX: 30, gridY: 17, resultX: 132, resultY: 20, hardness: 3.2, resistance: 3.5, sound: 'wood' },
      { id: 'ruby_workbench', name: 'Ruby Workbench', texture: png() },
      { id: 'ruby_furnace', name: 'Ruby Furnace', kind: 'furnace', burnSpeed: 2.5, inheritRecipes: true, texture: png(), faceTextures: { front: png() }, hardness: 3.5, resistance: 3.5, sound: 'metal' },
    ],
    rituals: [
      { id: 'golem_shrine', name: 'Golem Shrine', texture: png(), faceTextures: { front: png(), top: png() }, summon: 'minecraft:iron_golem', triggerItem: '', consumeTrigger: false, consumeBlocks: false, layers: [{ dy: 0, rows: ['SSS', 'S S', 'SSS'] }, { dy: 1, rows: [' P '] }], key: { S: 'minecraft:iron_block', P: 'minecraft:carved_pumpkin' }, particle: 'happy_villager', activationSound: 'beacon_activate', hardness: 4, resistance: 6, sound: 'metal' },
      { id: 'wither_altar', name: 'Wither Altar', texture: png(), summon: 'minecraft:wither', triggerItem: 'minecraft:wither_skeleton_skull', consumeTrigger: true, consumeBlocks: true, layers: [{ dy: 0, rows: ['S.S', '...', 'S.S'] }, { dy: 1, rows: ['.#.'] }], key: { S: 'minecraft:soul_sand' }, particle: 'witch', activationSound: 'beacon_deactivate' },
    ],
    mobs: [
      { id: 'ruby_zombie', name: 'Ruby Zombie', model: 'humanoid', behavior: 'hostile', texture: png(), health: 24, damage: 4, speed: 0.25, followRange: 24, burnsInSunlight: true, drops: [{ item: 'modgen:ruby', min: 1, max: 2, probability: 0.5 }, { item: 'minecraft:rotten_flesh', min: 1, max: 1 }], xp: 7, spawnEgg: true, naturalSpawn: { enabled: true, weight: 20, minGroup: 1, maxGroup: 3 } },
      { id: 'ruby_cow', name: 'Ruby Cow', model: 'humanoid', behavior: 'passive', texture: png(), health: 12, damage: 0, speed: 0.22, followRange: 16, drops: [{ item: 'modgen:ruby', min: 1, max: 3, probability: 0.25 }], xp: 2, spawnEgg: true, naturalSpawn: { enabled: true, weight: 8, minGroup: 2, maxGroup: 4 } },
      { id: 'ruby_slime', name: 'Ruby Slime', model: 'cube', behavior: 'hostile', texture: png(), health: 16, damage: 3, speed: 0.3, size: 2, drops: [{ item: 'modgen:ruby', min: 1, max: 1, probability: 1 }], xp: 5, spawnEgg: true, naturalSpawn: { enabled: true, weight: 10, minGroup: 1, maxGroup: 2 } },
      { id: 'ruby_pet', name: 'Ruby Pet', model: 'cube', behavior: 'passive', texture: png(), health: 10, damage: 0, speed: 0.2, size: 1, drops: [], xp: 1, spawnEgg: true, naturalSpawn: { enabled: false, weight: 5, minGroup: 1, maxGroup: 1 } },
      { id: 'ruby_ghost', name: 'Ruby Ghost', model: 'humanoid', behavior: 'hostile', texture: png(), health: 30, damage: 5, speed: 0.28, followRange: 20, burnsInSunlight: false, drops: [{ item: 'minecraft:feather', min: 1, max: 2, probability: 0 }], xp: 0, spawnEgg: false, naturalSpawn: { enabled: false, weight: 5, minGroup: 1, maxGroup: 1 } },
      { id: 'ruby_boar', name: 'Ruby Boar', model: 'humanoid', behavior: 'neutral', texture: png(), health: 20, damage: 3, speed: 0.26, followRange: 16, drops: [{ item: 'modgen:ruby', min: 1, max: 2, probability: 0.75 }], xp: 4, spawnEgg: true, naturalSpawn: { enabled: true, weight: 6, minGroup: 1, maxGroup: 2 }, aggro: { onHurt: true, onNearbyHurt: true, nearbyRadius: 12, equipmentTrigger: true, equipmentSlot: 'head', equipmentItem: 'minecraft:iron_helmet' } },
      { id: 'ruby_cube_guard', name: 'Ruby Cube Guard', model: 'cube', behavior: 'neutral', texture: png(), health: 14, damage: 2, speed: 0.24, size: 2, drops: [], xp: 3, spawnEgg: true, naturalSpawn: { enabled: false, weight: 5, minGroup: 1, maxGroup: 1 }, aggro: { onHurt: true, onNearbyHurt: false, nearbyRadius: 8, equipmentTrigger: true, equipmentSlot: 'mainhand', equipmentItem: '' } },
    ],
    container: { id: 'ruby_chest', name: 'Ruby Chest', texture: png(), faceTextures: { front: png(), top: png() }, rows: 8, hardness: 2.5, resistance: 2.5, sound: 'wood' },
    redstone: { id: 'ruby_lamp', name: 'Ruby Lamp', texture: png(), faceTextures: { front: png() }, texturePowered: png(), faceTexturesPowered: { back: png(), top: png() }, hardness: 3, resistance: 3, sound: 'metal' },
    crop: { id: 'ruby_crop', name: 'Ruby Crop', seedsId: 'ruby_seeds', seedsName: 'Ruby Seeds', seedsTexture: png(), textures: [png(), png(), png(), png()], product: 'modgen:ruby', hardness: 0, sound: 'crop' },
    altar: { id: 'ruby_altar', name: 'Ruby Altar', texture: png(), faceTextures: { front: png(), top: png() }, hardness: 3.5, resistance: 3.5, sound: 'stone', requiredBlock: 'minecraft:gold_block', effect: 'regeneration', duration: 10, amplifier: 1, particle: 'happy_villager', activationSound: 'amethyst_chime' },
    mixins: {
      blockBreakSpeed: { enabled: true, multiplier: 2.5, blocks: ['minecraft:stone', 'minecraft:deepslate'] },
      itemMaxStack: { enabled: true, items: [{ item: 'minecraft:ender_pearl', max: 64 }, { item: 'minecraft:egg', max: 64 }] },
      mobMaxHealth: { enabled: true, multiplier: 1.5, mobs: ['minecraft:zombie', 'minecraft:creeper'] },
    },
    vanillaMobs: [
      { id: 'minecraft:zombie', health: 30, behavior: 'keep', variant: '', dropsMode: 'edit', removeItems: ['minecraft:rotten_flesh'], drops: [{ item: 'modgen:ruby', min: 1, max: 2, probability: 0.5 }] },
      { id: 'minecraft:creeper', behavior: 'passive', dropsMode: 'keep' },
      { id: 'minecraft:cow', behavior: 'neutral', variant: 'warm', dropsMode: 'replace', drops: [{ item: 'modgen:ruby', min: 1, max: 3, probability: 1 }] },
      { id: 'minecraft:pig', behavior: 'hostile', variant: 'cold', dropsMode: 'edit', removeItems: ['minecraft:porkchop'], drops: [{ item: 'modgen:ruby', min: 1, max: 1, probability: 0.25 }] },
      { id: 'minecraft:enderman', behavior: 'neutral' },
      { id: 'minecraft:chicken', variant: 'temperate' },
      { id: 'minecraft:cat', variant: 'calico' },
      { id: 'minecraft:wolf', variant: 'snowy' },
      { id: 'minecraft:frog', variant: 'warm' },
      { id: 'minecraft:sheep', variant: 'red', dropsMode: 'edit', removeItems: ['minecraft:red_wool', 'minecraft:mutton'] },
      { id: 'minecraft:axolotl', variant: 'blue' },
      { id: 'minecraft:horse', variant: 'white' },
      { id: 'minecraft:rabbit', variant: 'gold' },
      { id: 'minecraft:fox', variant: 'snow' },
      { id: 'minecraft:parrot', variant: 'red_blue' },
      { id: 'minecraft:mooshroom', variant: 'brown' },
      { id: 'minecraft:llama', variant: 'creamy' },
      { id: 'minecraft:trader_llama', variant: 'brown' },
      { id: 'minecraft:shulker', variant: 'magenta' },
    ],
    vanillaRecipes: [
      { recipeId: 'minecraft:bread', action: 'disable' },
      { recipeId: 'minecraft:torch', action: 'modify', setResult: true, resultId: 'minecraft:redstone_torch', resultCount: 2, replacements: [{ from: 'minecraft:coal', to: 'minecraft:charcoal' }] },
      { recipeId: 'minecraft:crafting_table', action: 'modify', replacements: [{ from: '#minecraft:planks', to: 'modgen:ruby_block' }] },
      { recipeId: 'minecraft:brewing/potion_awkward_blaze_powder', action: 'modify', replacements: [{ from: 'minecraft:blaze_powder', to: 'modgen:ruby' }] },
    ],
    chestLoot: [
      { table: 'simple_dungeon', mode: 'edit', removeItems: ['minecraft:diamond'], drops: [{ item: 'modgen:ruby', min: 1, max: 3, probability: 0.5 }] },
      { table: 'village/village_armorer', mode: 'replace', drops: [{ item: 'modgen:ruby', min: 2, max: 4, probability: 1 }] },
      { table: 'trial_chambers/reward', mode: 'edit', removeItems: ['minecraft:emerald'] },
    ],
    customModels: [
      { target: 'models/item/ruby', json: '{"parent":"minecraft:item/generated","textures":{"layer0":"minecraft:item/diamond"}}' },
      { target: 'models/block/ruby_block', json: '{"parent":"minecraft:block/cube_all","textures":{"all":"minecraft:block/diamond_block"}}' },
    ],
  };
}

function minimalConfig() {
  return {
    mod: { id: 'minimod', name: 'Minimal Mod', version: '0.1.0', package: 'net.minimod', authors: ['T'], description: 'Minimal test', license: 'MIT', icon: null },
    items: [], blocks: [], recipes: [], crafters: [], rituals: [], mobs: [], container: null, redstone: null, crop: null, altar: null, mixins: {}, customModels: [],
  };
}

function writeTree(dir, files) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (e) {
    if (!fs.existsSync(dir)) throw e;
    for (const entry of fs.readdirSync(dir)) {
      if (entry === '.gradle' || entry === 'build') continue;
      try { fs.rmSync(path.join(dir, entry), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e2) { console.error('cleanup failed: ' + entry + ' ' + e2.message); }
    }
    fs.rmSync(path.join(dir, 'src'), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    if (typeof content === 'string') fs.writeFileSync(p, content, 'utf8');
    else fs.writeFileSync(p, Buffer.from(content));
  }
}

function patchForLocalBuild(dir, ns) {
  const loaderJar = path.join(MC, 'fabric-loader-0.20.1.jar');
  const fapiDir = path.join(MC, 'fapi264', 'META-INF', 'jars');
  const localSettings = path.join(ROOT, 'tools', 'test264', 'settings.gradle');
  // Only patch to local offline jars when a local cache is present; otherwise keep the standard online Gradle project.
  if (!fs.existsSync(loaderJar) || !fs.existsSync(fapiDir) || !fs.existsSync(localSettings)) {
    console.log('Local Fabric jar cache / tools/test264 not found; keeping standard online Gradle project.');
    return;
  }
  let bg = fs.readFileSync(path.join(dir, 'build.gradle'), 'utf8');
  bg = bg.replace('implementation "net.fabricmc:fabric-loader:${project.loader_version}"', 'implementation files("' + MC.replace(/\\/g, '/') + '/fabric-loader-0.20.1.jar")');
  bg = bg.replace('implementation "net.fabricmc.fabric-api:fabric-api:${project.fabric_api_version}"', 'implementation fileTree(dir: "' + MC.replace(/\\/g, '/') + '/fapi264/META-INF/jars", include: "*.jar")');
  fs.writeFileSync(path.join(dir, 'build.gradle'), bg, 'utf8');
  fs.appendFileSync(path.join(dir, 'gradle.properties'),
    '\nsystemProp.org.gradle.internal.http.connectionTimeout=180000\nsystemProp.org.gradle.internal.http.socketTimeout=180000\n');
  const settings = fs.readFileSync(localSettings, 'utf8').replace('rootProject.name = "test264"', 'rootProject.name = "' + ns + '"');
  fs.writeFileSync(path.join(dir, 'settings.gradle'), settings, 'utf8');
}

function subsetConfig(kind) {
  const base = { mod: { id: kind + 'mod', name: kind + ' Mod', version: '0.1.0', package: 'net.' + kind + 'mod', authors: ['T'], description: kind + ' only test', license: 'MIT', icon: null }, items: [], blocks: [], recipes: [], crafters: [], rituals: [], mobs: [], container: null, redstone: null, crop: null, altar: null, mixins: {}, customModels: [] };
  if (kind === 'item') {
    base.items = [
      { id: 'test_item', name: 'Test Item', kind: 'basic', texture: png() },
      { id: 'test_food', name: 'Test Food', kind: 'food', texture: png() },
      { id: 'test_axe', name: 'Test Axe', kind: 'tool', texture: png(), toolType: 'axe', material: 'stone' },
    ];
  } else if (kind === 'tool') {
    base.items = [
      { id: 'combo_blade', name: 'Combo Blade', kind: 'tool', texture: png(), durability: 800, unbreakable: false, attackDamage: 6.5, attackSpeed: -2.2,
        properties: [
          { type: 'sword', sweep: true, tridentThrow: false },
          { type: 'pickaxe', harvestTier: 'iron' },
          { type: 'axe', disableShield: true },
          { type: 'shovel', flattenGrass: true },
          { type: 'hoe', tillSoil: true }
        ],
        enchantments: ['unbreaking', 'mending', 'sharpness', 'looting', 'sweeping_edge', 'efficiency', 'silk_touch', 'fortune'] },
      { id: 'storm_trident', name: 'Storm Trident', kind: 'tool', texture: png(), durability: 420, unbreakable: false, attackDamage: 5.0, attackSpeed: -2.6,
        properties: [{ type: 'sword', sweep: false, tridentThrow: true }, { type: 'axe', disableShield: false }],
        enchantments: ['loyalty', 'impaling', 'riptide', 'channeling', 'unbreaking'] },
      { id: 'sea_trident', name: 'Sea Trident', kind: 'tool', texture: png(), durability: 360, unbreakable: false, attackDamage: 8.0, attackSpeed: -2.9,
        properties: [{ type: 'sword', sweep: false, tridentThrow: true }],
        enchantments: ['loyalty', 'impaling', 'unbreaking'] },
      { id: 'plain_sword', name: 'Plain Sword', kind: 'tool', texture: png(), durability: 250, unbreakable: true, attackDamage: 4.0, attackSpeed: -2.4,
        properties: [{ type: 'sword', sweep: true, tridentThrow: false }], enchantments: ['sharpness', 'sweeping_edge'] },
      { id: 'open_pick', name: 'Open Pick', kind: 'tool', texture: png(), durability: 300, unbreakable: false, attackDamage: 2.0, attackSpeed: -2.8,
        properties: [
          { type: 'pickaxe', harvestTier: 'wood' },
          { type: 'axe', disableShield: false },
          { type: 'shovel', flattenGrass: false },
          { type: 'hoe', tillSoil: false }
        ],
        enchantments: ['efficiency', 'unbreaking'] },
      { id: 'war_spear', name: 'War Spear', kind: 'tool', texture: png(), durability: 500, unbreakable: false, attackDamage: 7.0, attackSpeed: -2.5,
        properties: [{ type: 'spear' }], enchantments: ['lunge', 'sharpness', 'knockback', 'fire_aspect', 'looting', 'unbreaking', 'mending'] },
      { id: 'tower_shield', name: 'Tower Shield', kind: 'tool', texture: png(), durability: 336, unbreakable: false, attackDamage: 0.0, attackSpeed: -3.0,
        properties: [{ type: 'shield' }], enchantments: ['unbreaking', 'mending'] },
      { id: 'ruby_shears', name: 'Ruby Shears', kind: 'tool', texture: png(), durability: 238, unbreakable: false, attackDamage: 2.0, attackSpeed: -3.0,
        properties: [{ type: 'shears' }], enchantments: ['efficiency', 'silk_touch', 'unbreaking', 'mending'] }
    ];
  } else if (kind === 'armor') {
    base.items = [
      { id: 'ruby_helm', name: 'Ruby Helm', kind: 'armor', texture: png(), wornTexture: png(), slot: 'helmet', armorMaterial: 'diamond', rarity: 'rare', fireproof: false, durability: 407, unbreakable: false,
        enchantments: ['unbreaking', 'mending', 'protection', 'fire_protection', 'blast_protection', 'projectile_protection', 'thorns', 'respiration', 'aqua_affinity'] },
      { id: 'ruby_chest', name: 'Ruby Chestplate', kind: 'armor', texture: png(), wornTexture: png(), slot: 'chestplate', armorMaterial: 'netherite', durability: 592, unbreakable: false, enchantments: [] },
      { id: 'ruby_legs', name: 'Ruby Leggings', kind: 'armor', texture: png(), wornTexture: png(), slot: 'leggings', armorMaterial: 'gold', durability: 225, unbreakable: true, enchantments: ['unbreaking', 'swift_sneak'] },
      { id: 'ruby_boots', name: 'Ruby Boots', kind: 'armor', texture: png(), wornTexture: png(), slot: 'boots', armorMaterial: 'armadillo_scute', durability: 195, unbreakable: false,
        enchantments: ['feather_falling', 'depth_strider', 'frost_walker', 'soul_speed'] }
    ];
  } else if (kind === 'block') {
    base.blocks = [
      { id: 'test_cube', name: 'Test Cube', shape: 'cube_all', texture: png() },
      { id: 'test_cross', name: 'Test Cross', shape: 'cross', texture: png(), drops: { mode: 'none' } },
      { id: 'test_slab', name: 'Test Slab', shape: 'slab', texture: png(), drops: { mode: 'item', item: 'minecraft:stone' } },
      { id: 'test_stairs', name: 'Test Stairs', shape: 'stairs', texture: png() },
    ];
  } else if (kind === 'container') {
    base.blocks = [{ id: 'test_cube', name: 'Test Cube', shape: 'cube_all', texture: png() }];
    base.container = { id: 'test_box', name: 'Test Box', texture: png(), rows: 12 };
  } else if (kind === 'mob') {
    base.mobs = [
      { id: 'test_mob', name: 'Test Mob', model: 'humanoid', behavior: 'hostile', texture: png(), burnsInSunlight: true, spawnEgg: false, drops: [{ item: 'minecraft:bone', min: 1, max: 2, probability: 0.5 }], naturalSpawn: { enabled: false } },
      { id: 'test_big', name: 'Test Big', model: 'cube', behavior: 'passive', texture: png(), spawnEgg: true, drops: [{ item: 'minecraft:slime_ball', min: 1, max: 1, probability: 0.25 }], naturalSpawn: { enabled: true } },
    ];
  } else if (kind === 'special') {
    base.redstone = { id: 'test_lamp', name: 'Test Lamp', texture: png(), texturePowered: png() };
    base.crop = { id: 'test_crop', name: 'Test Crop', seedsName: 'Test Seeds', seedsTexture: png(), texture: png(), product: 'minecraft:wheat' };
    base.altar = { id: 'test_altar', name: 'Test Altar', texture: png(), requiredBlock: 'minecraft:iron_block', effect: 'speed', duration: 5, amplifier: 0, particle: 'end_rod', activationSound: 'beacon_activate' };
  } else if (kind === 'crafter') {
    base.crafters = [
      { id: 'test_table', name: 'Test Table', inheritRecipes: true, texture: png(), cols: 5, rows: 2, gridX: 20, gridY: 24, resultX: 140, resultY: 28 },
      { id: 'test_bench', name: 'Test Bench', texture: png(), cols: 1, rows: 1 },
    ];
    base.recipes = [
      { id: 'test_station_a', type: 'station', station: 'test_table', pattern: ['AB ', ' AB'], key: { A: 'minecraft:oak_planks', B: 'minecraft:stick' }, result: { id: 'minecraft:wooden_sword', count: 1 } },
      { id: 'test_station_b', type: 'station', station: 'test_bench', pattern: ['X'], key: { X: 'minecraft:dirt' }, result: { id: 'minecraft:stone', count: 3 } },
    ];
  } else if (kind === 'furnace') {
    base.crafters = [
      { id: 'test_oven', name: 'Test Oven', kind: 'furnace', burnSpeed: 2, inheritRecipes: true, texture: png(), cols: 3, rows: 3 },
      { id: 'test_slow_oven', name: 'Test Slow Oven', kind: 'furnace', burnSpeed: 0.5, texture: png(), faceTextures: { front: png(), top: png() } },
    ];
    base.recipes = [
      { id: 'test_oven_raw', type: 'station', station: 'test_oven', ingredient: 'minecraft:raw_iron', result: { id: 'minecraft:iron_ingot', count: 1 } },
      { id: 'test_oven_sand', type: 'station', station: 'test_oven', pattern: ['S'], key: { S: 'minecraft:sand' }, result: { id: 'minecraft:glass', count: 1 } },
      { id: 'test_slow_cobble', type: 'station', station: 'test_slow_oven', ingredient: 'minecraft:cobblestone', result: { id: 'minecraft:stone', count: 1 } },
    ];
  } else if (kind === 'ritual') {
    base.rituals = [
      { id: 'test_ritual', name: 'Test Ritual', texture: png(), summon: 'minecraft:zombie', triggerItem: 'minecraft:emerald', consumeTrigger: true, consumeBlocks: true, layers: [{ dy: 0, rows: ['ABA', 'B.B', 'ABA'] }, { dy: 1, rows: [' . ', ' # ', ' . '] }], key: { A: 'minecraft:gold_block', B: 'minecraft:iron_block' }, particle: 'totem_of_undying', activationSound: 'player_levelup' },
    ];
  } else if (kind === 'neutral') {
    base.mobs = [
      { id: 'test_neutral', name: 'Test Neutral', model: 'humanoid', behavior: 'neutral', texture: png(), health: 18, damage: 2, spawnEgg: false, naturalSpawn: { enabled: false }, aggro: { onHurt: false, onNearbyHurt: true, nearbyRadius: 32, equipmentTrigger: true, equipmentSlot: 'feet', equipmentItem: 'minecraft:diamond_boots' } },
      { id: 'test_cube_neutral', name: 'Test Cube Neutral', model: 'cube', behavior: 'neutral', texture: png(), health: 12, damage: 2, size: 3, spawnEgg: false, naturalSpawn: { enabled: true }, aggro: { equipmentTrigger: false } },
    ];
  } else if (kind === 'stack') {
    base.container = { id: 'test_box', name: 'Test Box', texture: png() };
    base.crafters = [{ id: 'test_table', name: 'Test Table', texture: png(), cols: 2, rows: 2 }];
    base.recipes = [{ id: 'test_station_stack', type: 'station', station: 'test_table', pattern: ['A'], key: { A: 'minecraft:stone' }, result: { id: 'minecraft:stone', count: 1 } }];
  } else if (kind === 'compact') {
    base.crafters = [
      { id: 'test_grid', name: 'Test Grid', texture: png(), cols: 4, rows: 4, gridX: 30, gridY: 17, resultX: 124, resultY: 35 },
    ];
    base.recipes = [
      { id: 'test_station_compact', type: 'station', station: 'test_grid', pattern: ['AA', 'BB'], key: { A: 'minecraft:oak_planks', B: 'minecraft:stick' }, result: { id: 'minecraft:wooden_sword', count: 1 } },
    ];
  } else if (kind === 'compact5') {
    base.crafters = [
      { id: 'test_grid5', name: 'Test Grid 5', texture: png(), cols: 5, rows: 5, gridX: 30, gridY: 17, resultX: 124, resultY: 35 },
    ];
    base.recipes = [
      { id: 'test_station_compact5', type: 'station', station: 'test_grid5', pattern: ['A   A', ' A A ', '  B  ', ' A A ', 'A   A'], key: { A: 'minecraft:oak_planks', B: 'minecraft:stick' }, result: { id: 'minecraft:wooden_sword', count: 1 } },
    ];
  } else if (kind === 'mixin') {
    base.mixins = {
      blockBreakSpeed: { enabled: true, multiplier: 3, blocks: ['minecraft:stone'] },
      itemMaxStack: { enabled: true, items: [{ item: 'minecraft:ender_pearl', max: 16 }] },
      mobMaxHealth: { enabled: true, multiplier: 2, mobs: ['minecraft:zombie'] },
    };
  } else if (kind === 'worldgen') {
    base.blocks = [
      { id: 'nether_ruby', name: 'Nether Ruby', shape: 'cube_all', texture: png(), naturalGeneration: { enabled: true, dimension: 'nether', veinSize: 6, veinsPerChunk: 3, minY: 8, maxY: 120, discardChance: 0 } },
      { id: 'end_ruby', name: 'End Ruby', shape: 'cube_all', texture: png(), naturalGeneration: { enabled: true, dimension: 'end', veinSize: 5, veinsPerChunk: 2, minY: 10, maxY: 200, discardChance: 1 } },
      { id: 'disabled_ruby', name: 'Disabled Ruby', shape: 'cube_all', texture: png(), naturalGeneration: { enabled: false, dimension: 'overworld', veinSize: 999, veinsPerChunk: -5, minY: 500, maxY: -500, discardChance: 5 } },
    ];
  } else if (kind === 'vanilla') {
    base.vanillaMobs = [
      { id: 'minecraft:zombie', health: 45, behavior: 'passive', variant: '', dropsMode: 'keep' },
      { id: 'minecraft:skeleton', health: 12, behavior: 'neutral', variant: '', dropsMode: 'replace', drops: [{ item: 'minecraft:bone', min: 2, max: 4, probability: 1 }] },
      { id: 'minecraft:pig', behavior: 'hostile', variant: 'cold', dropsMode: 'edit', removeItems: ['minecraft:porkchop'], drops: [{ item: 'minecraft:carrot', min: 1, max: 2, probability: 0.75 }] },
      { id: 'minecraft:cat', variant: 'all_black', dropsMode: 'keep' },
      { id: 'minecraft:shulker', variant: 'none', dropsMode: 'keep' },
    ];
    base.vanillaRecipes = [
      { recipeId: 'bread', action: 'disable' },
      { recipeId: 'stick', action: 'modify', setResult: true, resultId: 'minecraft:torch', resultCount: 4 },
      { recipeId: 'oak_planks', action: 'modify', replacements: [{ from: '#minecraft:oak_logs', to: 'minecraft:stone' }] },
    ];
    base.chestLoot = [
      { table: 'abandoned_mineshaft', mode: 'edit', removeItems: ['minecraft:name_tag'], drops: [{ item: 'minecraft:emerald', min: 1, max: 2, probability: 0.5 }] },
      { table: 'chests/end_city_treasure', mode: 'replace', drops: [] },
    ];
  }
  return base;
}

const arg = process.argv[2] || 'full';
let project, cfg;
if (arg === 'minimal') { project = 'gen264min'; cfg = minimalConfig(); }
else if (arg === 'full') { project = 'gen264'; cfg = fullConfig(); }
else { project = 'gen264_' + arg; cfg = subsetConfig(arg); }
const errors = gen.validateConfig(cfg);
if (errors.length) { console.error('VALIDATION ERRORS:\n' + errors.join('\n')); process.exit(1); }
const files = gen.generateProject(cfg, wrapper);
const outDir = path.join(ROOT, 'tools', project);
writeTree(outDir, files);
patchForLocalBuild(outDir, cfg.mod.id);
console.log('Generated ' + Object.keys(files).length + ' files into ' + outDir);
console.log(Object.keys(files).sort().join('\n'));

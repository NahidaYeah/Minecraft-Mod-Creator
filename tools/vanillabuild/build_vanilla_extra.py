"""Builds site-dev/vanilla-extra.js from the Minecraft 26.4 server jar.

Contains minified vanilla data needed in the browser generator:
  - recipes: data/minecraft/recipe/**  (all 2107 recipe JSON objects)
  - chests:  data/minecraft/loot_table/chests/**  (all 58 chest loot tables)
  - entities: data/minecraft/loot_table/entities/*  (root entity loot tables for 110 entities)
  - mobs: mob metadata for the entity selection list (id, English name, Chinese name)

Usage: python tools/vanillabuild/build_vanilla_extra.py
"""
import json
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JAR = os.path.join(ROOT, 'tools', 'mc264', 'server-26.4.jar')
OUT = os.path.join(ROOT, 'site-dev', 'vanilla-extra.js')

ZH_NAMES = {
    'allay': '悦灵', 'armadillo': '犰狳', 'axolotl': '美西螈', 'bat': '蝙蝠', 'bee': '蜜蜂',
    'blaze': '烈焰人', 'bogged': '沼骸', 'breeze': '旋风人', 'camel': '骆驼', 'camel_husk': '骆驼尸壳',
    'cat': '猫', 'cave_spider': '洞穴蜘蛛', 'chicken': '鸡', 'cod': '鳕鱼', 'copper_golem': '铜傀儡',
    'cow': '牛', 'creaking': '嘎枝', 'creeper': '苦力怕', 'dolphin': '海豚', 'donkey': '驴',
    'drowned': '溺尸', 'elder_guardian': '远古守卫者', 'ender_dragon': '末影龙', 'enderman': '末影人', 'endermite': '末影螨',
    'evoker': '唤魔者', 'fox': '狐狸', 'frog': '青蛙', 'frostbite': '霜咬', 'ghast': '恶魂',
    'giant': '巨人', 'glow_squid': '发光鱿鱼', 'goat': '山羊', 'guardian': '守卫者', 'happy_ghast': '快乐恶魂',
    'hoglin': '疣猪兽', 'horse': '马', 'husk': '尸壳', 'illusioner': '幻术师', 'iron_golem': '铁傀儡',
    'llama': '羊驼', 'magma_cube': '岩浆怪', 'mooshroom': '哞菇', 'mule': '骡', 'nautilus': '鹦鹉螺',
    'ocelot': '豹猫', 'panda': '熊猫', 'parched': '干枯', 'parrot': '鹦鹉', 'phantom': '幻翼',
    'pig': '猪', 'piglin': '猪灵', 'piglin_brute': '猪灵蛮兵', 'pillager': '掠夺者', 'polar_bear': '北极熊',
    'pufferfish': '河豚', 'rabbit': '兔子', 'ravager': '劫掠兽', 'salmon': '鲑鱼', 'sheep': '绵羊',
    'shulker': '潜影贝', 'silverfish': '蠹虫', 'skeleton': '骷髅', 'skeleton_horse': '骷髅马', 'slime': '史莱姆',
    'sniffer': '嗅探兽', 'snow_golem': '雪傀儡', 'spider': '蜘蛛', 'squid': '鱿鱼', 'stray': '流浪者',
    'strider': '炽足兽', 'sulfur_cube': '硫磺立方', 'tadpole': '蝌蚪', 'trader_llama': '行商羊驼', 'tropical_fish': '热带鱼',
    'turtle': '海龟', 'vex': '恼鬼', 'villager': '村民', 'vindicator': '卫道士', 'wandering_trader': '流浪商人',
    'warden': '监守者', 'witch': '女巫', 'wither': '凋灵', 'wither_skeleton': '凋灵骷髅', 'wolf': '狼',
    'zoglin': '僵尸疣猪兽', 'zombie': '僵尸', 'zombie_horse': '僵尸马', 'zombie_nautilus': '僵尸鹦鹉螺', 'zombie_villager': '僵尸村民',
    'zombified_piglin': '僵尸猪灵',
}
NON_MOB_ENTITIES = {'player', 'armor_stand', 'mannequin'}


def collect(z, prefix, root_only=False):
    out = {}
    for name in sorted(z.namelist()):
        if not name.startswith(prefix) or not name.endswith('.json'):
            continue
        rel = name[len(prefix):-5]
        if root_only and '/' in rel:
            continue
        out[rel] = json.loads(z.read(name).decode('utf-8'))
    return out


def main():
    z = zipfile.ZipFile(JAR)
    lang = json.loads(z.read('assets/minecraft/lang/en_us.json').decode('utf-8'))
    recipes = collect(z, 'data/minecraft/recipe/')
    chests = collect(z, 'data/minecraft/loot_table/chests/')
    entities = collect(z, 'data/minecraft/loot_table/entities/', root_only=True)
    entity_files = [n for n in z.namelist() if n.startswith('data/minecraft/loot_table/entities/') and n.endswith('.json')]
    mobs = []
    for rel in sorted(entities):
        if '/' in rel or rel in NON_MOB_ENTITIES:
            continue
        en = lang.get('entity.minecraft.' + rel)
        if not en:
            continue
        mobs.append({'id': rel, 'en': en, 'zh': ZH_NAMES.get(rel, '')})
    missing = [m['id'] for m in mobs if not m['zh']]
    if missing:
        raise SystemExit('Missing Chinese names: ' + ', '.join(missing))
    data = {'recipes': recipes, 'chests': chests, 'entities': entities, 'mobs': mobs}
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    text = (
        '/* Generated from Minecraft 26.4 server jar (data/minecraft/recipe, loot_table/chests, loot_table/entities). '
        'Do not edit by hand; rebuild with tools/vanillabuild/build_vanilla_extra.py. */\n'
        'window.VANILLA_EXTRA = ' + payload + ';\n'
    )
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    print('Wrote %s: %d recipes, %d chests, %d entities, %d mobs, %.1f KB' % (
        OUT, len(recipes), len(chests), len(entities), len(mobs), len(text.encode('utf-8')) / 1024.0))


if __name__ == '__main__':
    main()

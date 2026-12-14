"""Bake the 32px inventory folio for Unity and the offline browser build.

InventoryItems.txt supplies the stable IDs and bilingual names in atlas order.
The final cell after the last entry is the unknown-item icon.
"""
import csv
import json
import re
from pathlib import Path

from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / "Assets/_Game/Resources"
WEB = ROOT / "prototipo"
INK = "#2c2628"
BROWN = "#935d38"
GOLD = "#dfb96e"
GREEN = "#75964a"
SILVER = "#9db2b5"
COLORS = {
    "blackstone": "#67586e", "bromecian": "#c99b71", "meteor": "#9c779c",
    "silver": "#b5d0d6", "gold": "#edbf60", "mithril": "#73d0c3",
    "copper": "#d58c61", "iron": "#86979f", "steel": "#a0b9ce",
    "fire": "#e38250", "ember": "#db804c", "frost": "#8dd6eb", "ice": "#91c9ec",
    "moon": "#92baba", "shadow": "#a487b4", "void": "#9c72b3", "night": "#8e7aaf",
    "arcane": "#9b91d6", "toxic": "#90ac57", "poison": "#869b50",
    "carrot": "#e6954d", "pepper": "#ca624e", "grape": "#ae7fba",
    "berry": "#9bb9e3", "pumpkin": "#c98243", "wheat": "#d6b050",
    "leather": "#a36c49", "hp": "#cf685b", "mp": "#639bd3", "mana": "#6eadd6",
    "water": "#75afc0", "shock": "#dfc269", "wood": "#a9784b", "milk": "#dfd8bd",
}
def tone(color, factor):
    return tuple(max(0,min(255,round(v*factor))) for v in ImageColor.getrgb(color))

def icon(item):
    base = re.sub(r"_living_forge_.*$|_(gold|silver|premium)$" if item.startswith(("item_crop_", "item_animal_")) else r"_living_forge_.*$", "", item)
    color = next((c for token,c in COLORS.items() if token in base), GOLD)
    im = Image.new("RGBA",(32,32))
    d = ImageDraw.Draw(im)
    def poly(coords,c):
        d.polygon(coords, fill=c, outline=INK)
    def oval(box,c):
        d.ellipse(box, fill=c, outline=INK)
    def stroke(points,c,w=1):
        d.line(points, fill=c,width=w)
    def shaft(start,end):
        stroke([start,end],INK,5);stroke([start,end],BROWN,3);stroke([start,end],GOLD)
    def gem(x,y,r,c):
        poly([(x,y-r),(x+r,y-2),(x+r-1,y+3),(x,y+r),(x-r,y+2)],c)
        stroke([(x-r+2,y),(x,y-r+2),(x+1,y-1)],tone(c,1.25))
    def bag(c):
        poly([(9,4),(21,4),(19,10),(24,16),(27,24),(24,28),(7,28),(4,24),(7,15),(11,10)],c)
        stroke([(10,10),(20,10)],GOLD,2);stroke([(8,20),(7,24),(10,26)],tone(c,1.3),2)
    def metal():
        return SILVER if color==GOLD else color
    if "seed_" in base or "fertilizer" in base or base.endswith(("_feed","_pouch","_backpack","_holding","_supply")):
        bag("#aa8350" if "seed" in base else ("#81724f" if "fertilizer" in base else BROWN))
        if "seed" in base:
            gem(17,20,5,color);stroke([(15,18),(15,14),(18,12)],GREEN,2)
        elif "fertilizer" in base:
            stroke([(11,23),(17,17),(20,16)],GREEN,3);d.point((17,24),GOLD)
        else:
            for x,y in [(13,17),(17,20),(14,23)]:oval((x,y,x+3,y+2),GOLD)
    elif any(t in base for t in ("sword","dagger","spear","arrow","shovel","staff","wand","pickaxe","weapon_axe","hammer","hoe","fishing_rod")):
        shaft((5,27),(23,9))
        if "sword" in base or "dagger" in base:
            tip=23 if "dagger" in base else 28
            poly([(9,19),(tip-5,32-tip),(tip,30-tip),(tip-1,35-tip),(14,23)],metal())
            stroke([(12,20),(tip-2,33-tip)],"#e4e4ca");stroke([(6,17),(15,26)],GOLD,3)
        elif "pickaxe" in base or "hoe" in base:
            poly([(8,5),(17,4),(23,8),(27,14),(28,21),(23,15),(18,10),(13,8),(6,8)],metal())
        elif "hammer" in base:
            poly([(12,5),(17,2),(28,12),(24,17),(21,17),(11,8)],metal());stroke([(16,4),(25,12)],"#dfd9c1",2)
        elif "axe" in base:
            poly([(13,3),(22,6),(26,9),(28,17),(24,19),(19,17),(18,11),(12,8)],metal());stroke([(24,11),(26,16),(24,17)],"#e1d7be",2)
        elif "fishing" in base:
            stroke([(4,26),(15,9),(23,4),(26,6)],GOLD,2);stroke([(26,6),(26,20),(24,21)],"#a0b4a6")
        elif "staff" in base or "wand" in base: gem(23,8,5,color)
        else:
            poly([(15,13),(21,7),(28,3),(26,11),(19,17)],metal())
            if "arrow" in base: poly([(4,21),(8,21),(11,23),(9,27),(3,29)],"#ccb994")
    elif "bow_" in base:
        stroke([(5,26),(5,18),(10,10),(18,5),(26,4)],INK,5)
        stroke([(5,25),(6,18),(11,11),(18,6),(26,4)],color,3);stroke([(5,26),(26,4)],"#d9cdb3")
    elif "armor_" in base or "_robe_" in base:
        poly([(6,7),(12,5),(16,9),(20,5),(26,7),(29,15),(24,17),(22,14),(23,27),(9,27),(10,14),(7,17),(3,15)],metal())
        stroke([(12,8),(16,12),(20,8)],GOLD,2);stroke([(10,22),(22,22)],BROWN,3)
    elif "shield" in base or "buckler" in base:
        poly([(4,7),(16,3),(27,7),(25,19),(21,25),(16,29),(10,25),(6,19)],metal())
        poly([(8,10),(16,7),(23,10),(21,19),(16,25),(11,19)],"#567363");stroke([(16,8),(16,23)],GOLD,2)
    elif "ring_" in base or base.endswith("_ring"):
        oval((5,9,25,28),GOLD);d.ellipse((9,13,21,24),fill=(0,0,0,0),outline=INK);gem(17,9,6,color)
    elif any(t in base for t in ("amulet","pendant","charm","relic","medal","seal","crest","trinket","rarity","lens","coin")):
        stroke([(8,3),(10,9),(16,15),(22,9),(25,3)],"#c1ab79",2);gem(16,20,8,color)
    elif any(t in base for t in ("potion","oil_","tonic","vial","agua_viva","milk","juice","wine","_water","draught")):
        poly([(11,4),(20,4),(20,11),(24,15),(26,21),(24,27),(7,27),(5,23),(7,16),(12,11)],"#bed3c8")
        poly([(8,18),(12,16),(20,18),(23,17),(24,22),(22,25),(9,25),(7,22)], color)
        d.rectangle((11,3,20,7),fill=BROWN,outline=INK);stroke([(9,16),(8,20)],"#f5ecd3",2)
    elif "bomb_" in base:
        oval((4,10,26,29),metal());stroke([(16,11),(17,5),(22,5),(22,3)],BROWN,3)
        stroke([(22,4),(27,2)],GOLD,2);oval((9,14,12,17),"#e4d9bc")
    elif any(t in base for t in ("scroll","tome","registry","license","deed","ledger","verse","score","engraving","contract")):
        poly([(6,5),(25,5),(24,24),(20,28),(5,27),(8,23),(9,9)],"#d5bb83")
        stroke([(8,7),(23,7)],"#f4dda8",2);stroke([(12,12),(20,12)],BROWN)
        stroke([(11,15),(19,15)],BROWN);gem(19,21,4,"#ac6552")
    elif "wheat" in base:
        for x,y in [(9,9),(16,5),(23,7)]:
            stroke([(14,29),(x,y)],"#b6914c",2)
            for off in (1,5,9):
                poly([(x,y+off+3),(x-4,y+off),(x-4,y+off-3),(x-1,y+off-1)],"#e5bb64")
                poly([(x,y+off+3),(x+4,y+off),(x+4,y+off-3),(x+1,y+off-1)],"#b8954f")
    elif "carrot" in base or "root" in base and "crop" in base:
        poly([(6,27),(8,18),(14,10),(18,8),(23,12),(21,17),(13,23)],color)
        stroke([(18,10),(19,4),(22,3)],GREEN,3);stroke([(20,11),(26,6),(28,6)],"#9fb95e",3);stroke([(12,16),(15,18)],tone(color,.7),2)
    elif any(t in base for t in ("fish_","mirrorfin","fish_grilled")):
        poly([(4,16),(10,11),(16,9),(22,12),(28,8),(27,22),(22,19),(16,23),(9,21)],color if color!=GOLD else "#89b5aa")
        stroke([(10,13),(13,12),(18,12)],"#d8dfb6",2);d.rectangle((8,15,9,16),fill=INK)
    elif "egg" in base and "breakfast" not in base: oval((7,4,24,28),"#e8d8af");oval((12,10,15,13),"#bf9d71")
    elif any(t in base for t in ("bread","loaf")):
        poly([(3,21),(4,15),(11,9),(20,6),(26,8),(29,14),(25,20),(13,26),(6,26)],"#bf8851")
        for x,y in [(9,15),(15,12),(21,9)]:stroke([(x,y),(x+3,y+4)],"#f1cc83",2)
    elif any(t in base for t in ("food_","dish_","_cake","_stew","_cheese")):
        oval((3,10,28,22),"#dbbe84");oval((6,11,25,18),color)
        poly([(3,16),(28,16),(25,23),(20,27),(10,27),(6,23)],"#a57b60");stroke([(5,17),(26,17)],"#f0d4a4",2)
    elif "crop_" in base or "fruit" in base or "fruto" in base:
        if "grape" in base or "berry" in base:
            for x,y in [(7,9),(14,8),(20,11),(9,15),(16,16),(12,21)]:oval((x,y,x+7,y+7),color)
        else: oval((6,9,25,27),color);stroke([(10,14),(12,12),(15,12)],tone(color,1.3),2)
        stroke([(15,11),(17,4),(22,4)],GREEN,3)
    elif "wood" in base or "timber" in base:
        poly([(5,15),(17,5),(23,6),(28,12),(15,24),(9,26),(4,21)],BROWN);oval((4,14,16,26),"#d2aa6e")
        oval((7,17,13,23),"#aa7648");stroke([(16,11),(22,7)],"#d3ac72",2);stroke([(18,16),(24,11)],"#644937",2)
    elif "wool" in base or "cloth" in base or "pelt" in base or "hide" in base or "leather" in base:
        for x,y in [(5,14),(10,8),(17,10),(19,16),(11,18)]:oval((x,y,x+8,y+8),"#d6d2b6" if "wool" in base else "#ab8b65")
    elif "essence" in base or "crystal" in base or "tear" in base or "shard" in base or "core" in base:
        gem(16,15,11,color);gem(8,23,4,tone_hex(color,.8))
    elif any(t in base for t in ("stone","ore","iron","alloy","chitin","rock")):
        poly([(3,20),(7,11),(16,7),(23,9),(29,20),(23,25),(9,26)],metal());stroke([(7,15),(15,10),(22,11)],tone(metal(),1.3),2)
        if "ore" in base: gem(15,18,4,color)
    elif any(t in base for t in ("sinew","fiber","thread","spores","dust","ash")):
        for x,y in [(7,17),(13,11),(18,15),(10,21),(19,22)]:oval((x,y,x+5,y+5),"#b6a56a")
    elif "wool" not in base and "animal_" in base:
        oval((4,13,22,26),"#c69a6e");oval((17,7,27,17),"#d8b281");stroke([(7,24),(7,29)],BROWN,2);stroke([(19,23),(19,28)],BROWN,2);d.point((24,10),INK)
    elif "lantern" in base or "candle" in base or "bucket" in base:
        d.arc((9,3,23,16),180,360,fill="#ad9669",width=2)
        poly([(7,12),(25,12),(22,27),(10,27)],"#b2925d");poly([(11,15),(21,15),(19,24),(12,24)],color)
    elif any(t in base for t in ("gear","repair","whetstone","kit","level")):
        poly([(4,12),(12,7),(26,10),(28,22),(23,27),(5,23)],BROWN);stroke([(5,15),(25,19)],GOLD,3)
    else: bag("#816749"); gem(16,19,4,color)
    if item.endswith(('_gold','_silver','_premium')) and base!=item:
        gem(25,25,5,"#ead077" if item.endswith(('_gold','_premium')) else "#c5d5df")
    if "_living_forge_" in item:
        for x in ([23,27] if 'q2' in item else [26]):stroke([(x,21),(x,27)],"#f0c37b",2)
    return im

def tone_hex(color, factor):
    return '#%02x%02x%02x'%tone(color,factor)

def main():
    with (RES/'InventoryItems.txt').open(encoding='utf8') as f:
        entries=list(csv.reader(f,delimiter='\t'))
    ids=[e[0] for e in entries]+['unknown']
    columns=16
    rows=(len(ids)+columns-1)//columns
    atlas=Image.new('RGBA',(32*columns,32*rows))
    for i,kind in enumerate(ids):
        atlas.paste(icon(kind),(32*(i%columns),32*(i//columns)))
    atlas.save(RES/'InventoryItemIcons.png')
    atlas.save(WEB/'arte'/'itens-vaalara.png')
    header='// Generated by tools/inventory_art/bake.py from InventoryItems.txt.\n'
    data=json.dumps(entries,ensure_ascii=False,indent=None,separators=(',',':')).replace('],[','],\n[')
    script=header+"(() => {\n  const entries = "+data+";\n"+"""
  const index = new Map(entries.map((entry, i) => [entry[0], i]));
  const cols = 16, rows = Math.ceil((entries.length + 1) / cols);
  const api = {
    name(id, language) {
      const entry = entries[index.get(id)];
      if (entry) return entry[language === 'en' ? 2 : 1];
      const forge = /^(.*)_living_forge_q([12])$/.exec(id || '');
      if (forge && index.has(forge[1])) return api.name(forge[1], language) +
        (language === 'en' ? ' · Living Forge ' : ' · Forja Viva ') + (forge[2] === '1' ? 'I' : 'II');
      return language === 'en' ? 'Unknown item' : 'Item desconhecido';
    },
    icon() { return 'arte/itens-vaalara.png'; },
    position(id) {
      const i = index.get(id) ?? index.get(String(id).split('_living_forge_')[0]) ?? entries.length;
      return (100 * (i % cols) / (cols - 1)) + '% ' + (100 * Math.floor(i / cols) / (rows - 1)) + '%';
    },
    size: (cols * 100) + '% ' + (rows * 100) + '%'
  };
  globalThis.VaalaraItems = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
"""
    (WEB/'itens-vaalara.js').write_text(script,encoding='utf8')
if __name__=='__main__':
    main()

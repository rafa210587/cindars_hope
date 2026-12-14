"""Isolated town props in the two-pixels-per-map-unit component atlas."""
import math
import random
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps


TIPOS = frozenset({"poste", "rocha", "carroca", "estoque", "poco"})
ART = Path(__file__).resolve().parents[3] / "Assets/_Game/Art/Generated/World/props"
NEAREST = Image.Resampling.NEAREST


@lru_cache(maxsize=None)
def _source(name):
    with Image.open(ART / (name + ".png")) as raw:
        im = raw.convert("RGBA")
        return im.crop(im.getbbox())


def _rock(w, h, rng):
    stone = _source("boulder_keyart_v4_01")
    out = Image.new("RGBA", (w, h))
    # The taller bounding boxes formerly contained tree crowns and grass.
    # Keep natural stone proportions while retaining the original contact.
    scale = rng.uniform(.80, .96)
    sw = round((w-2)*scale)
    sh = min(h-2, round(sw*rng.uniform(.72, .94)))
    main = stone if rng.randrange(2) else ImageOps.mirror(stone)
    left = rng.randrange(w-sw)
    out.alpha_composite(main.resize((sw, sh), NEAREST), (left,h-sh-2))
    # A low shoulder reaches into the main volume. Avoid three equal spires.
    rw = round(sw*rng.uniform(.36,.61))
    rh = round(rw*rng.uniform(.65,.83))
    x = 1 if left > (w-sw)/2 else w-rw-1
    shoulder = ImageOps.mirror(main).resize((rw,rh),NEAREST)
    out.alpha_composite(shoulder, (x,h-rh-1))
    return out


def _seat(sprite, w, h):
    out = Image.new("RGBA", (w, h))
    out.alpha_composite(sprite, ((w-sprite.width)//2, h-sprite.height-1))
    return out


def _lamp(w, h):
    base = _source("streetlamp")
    out = Image.new("RGBA", (w, h))
    # Keep the glass chamber and iron foot proportional. Only the plain
    # shaft changes height between street lamps and low quay lanterns.
    sw = min(w-2, 24)
    scale = sw / base.width
    cap_h = round(23 * scale)
    foot_h = round(10 * scale)
    sections = [(0, 23, cap_h), (23, 53, h-cap_h-foot_h-2), (53, 64, foot_h)]
    y = 1
    for top, bottom, height in sections:
        part = base.crop((0, top, base.width, bottom))
        out.alpha_composite(part.resize((sw, height), NEAREST), ((w-sw)//2, y))
        y += height
    return out


# The smith's stock and wagon share the palette of the workshop timbers.
INK, SHADE, BARK, WOOD, CUT, LIGHT = (
    "#291d1b", "#483022", "#67432a", "#976135", "#bb844a", "#e1b76c")
METAL, IRON, EDGE = "#343638", "#60605b", "#aaa28d"


def _log(d, x, y, length, radius, rng):
    dx, dy = length, -round(length*.47)
    ex, ey = x+dx, y+dy
    r = radius
    d.polygon([(x-r,y-r+1),(ex-r,ey-r+1),(ex+2,ey-r),
               (ex+r,ey),(ex+r,ey+r-1),(x+r,y+r)], fill=BARK, outline=INK)
    d.line((x-1,y-r,ex-1,ey-r),fill=WOOD,width=2)
    for offset in [-1, r-2]:
        start = rng.randrange(4, 10)
        d.line((x+start,y+offset-round(start*.47),ex-2,ey+offset+1), fill=SHADE)
    # Split bark catches short, irregular highlights along the grain.
    for _ in range(4):
        distance = rng.randint(5, length-5)
        lx=x+distance
        ly=y-round(distance*.47)+rng.randint(-r+1,r-1)
        d.line((lx,ly,lx+3,ly-1),fill=rng.choice((WOOD,CUT,BARK)))
    d.ellipse((x-r,y-r,x+r,y+r), fill=CUT, outline=INK)
    d.arc((x-r+2,y-r+2,x+r-2,y+r-2), 130, 415, fill=BARK)
    d.point((x+1,y), fill=SHADE)
    d.line((x-r+2,y-r+1,x-1,y-r+1),fill=LIGHT)


def _woodpile():
    out = Image.new("RGBA",(92,71))
    d=ImageDraw.Draw(out)
    rng=random.Random("forja")
    d.polygon([(3,48),(49,22),(89,39),(43,68)],fill=SHADE,outline=INK)
    for row,count in enumerate((5,4,3)):
        for col in range(count):
            x=10+col*10+row*5
            y=46+col*4-row*8
            _log(d,x,y,rng.randrange(31,38),6,rng)
    for x,y in [(4,50),(53,67)]:
        d.polygon([(x,y),(x+2,y-11),(x+5,y-12),(x+5,y-1)],
                  fill=WOOD,outline=INK)
    return out.crop(out.getbbox())


def _wheel(d,cx,cy,rx,ry):
    box=(cx-rx,cy-ry,cx+rx,cy+ry)
    for i in range(8):
        a=math.tau*i/8
        d.line((cx,cy,round(cx+math.cos(a)*(rx-2)),round(cy+math.sin(a)*(ry-2))),
               fill=INK,width=3)
        d.line((cx,cy,round(cx+math.cos(a)*(rx-2)),round(cy+math.sin(a)*(ry-2))),
               fill=WOOD)
    d.ellipse(box,outline=METAL,width=4)
    d.arc((cx-rx+1,cy-ry+1,cx+rx-1,cy+ry-1),164,292,fill=EDGE,width=2)
    d.ellipse((cx-rx+3,cy-ry+3,cx+rx-3,cy+ry-3),outline=WOOD)
    d.ellipse((cx-3,cy-3,cx+3,cy+3),fill=IRON,outline=INK)
    d.point((cx-1,cy-1),fill=EDGE)


def _cart():
    im=Image.new("RGBA",(100,90)); d=ImageDraw.Draw(im)
    _wheel(d,36,61,10,14)
    # Long handles follow the same axis as the bed, with iron end caps.
    for x,y in [(12,52),(32,65)]:
        d.line((x+29,y-12,x-7,y+11),fill=INK,width=5)
        d.line((x+28,y-13,x-7,y+10),fill=WOOD,width=2)
    d.polygon([(16,40),(63,12),(92,27),(47,57)],fill=SHADE,outline=INK)
    d.polygon([(16,40),(16,28),(63,2),(63,12)],fill=BARK,outline=INK)
    d.line((17,28,63,2),fill=CUT,width=2)
    rng=random.Random("carga")
    for x,y in [(33,36),(42,40),(50,43),(41,32),(47,34)]:
        _log(d,x,y,28,4,rng)
    for j in range(3):
        y=29+j*6
        d.polygon([(16,y),(45,y+15),(46,y+21),(17,y+6)],fill=WOOD if j==1 else BARK,outline=INK)
        d.polygon([(45,y+15),(91,y-12),(91,y-6),(46,y+21)],fill=WOOD,outline=SHADE)
        d.line((47,y+15,90,y-11),fill=CUT)
    for x,y in [(17,29),(45,44),(88,19)]:
        d.line((x,y,x+1,y+19),fill=METAL,width=4)
        d.point((x,y+2),fill=EDGE); d.point((x+1,y+16),fill=EDGE)
    _wheel(d,67,53,12,16)
    return im.crop(im.getbbox())


def _well():
    # The paddock well is open to the sky. The stone and water come from the
    # project's well sprite; a timber windlass replaces its tall tiled roof.
    original=_source("well")
    im=Image.new("RGBA",(75,65));d=ImageDraw.Draw(im)
    d.polygon([(13,39),(13,13),(17,10),(20,13),(20,40)],fill=BARK,outline=INK)
    d.line((15,14,15,38),fill=CUT,width=2)
    basin=original.crop((1,40,48,64)).resize((66,34),NEAREST)
    im.alpha_composite(basin,(3,30))
    d=ImageDraw.Draw(im)
    for x,y in [(14,12),(52,17)]:
        d.polygon([(x,y),(x+3,y-2),(x+7,y),(x+7,y+24),(x+3,y+26),(x,y+24)],
                  fill=BARK,outline=INK)
        d.line((x+2,y+1,x+2,y+23),fill=CUT)
    d.line((10,17,61,23),fill=INK,width=7)
    d.line((11,16,60,22),fill=WOOD,width=4)
    for x in range(28,40,2):
        y=round(16+(x-10)*.12)
        d.line((x,y-1,x-1,y+4),fill=LIGHT,width=2)
    d.line((34,22,34,43),fill=SHADE,width=2)
    d.line((34,21,34,40),fill=CUT)
    d.line((60,21,62,15,66,16),fill=METAL,width=3)
    return im.crop(im.getbbox())


@lru_cache(maxsize=None)
def _furniture(kind):
    return {"estoque":_woodpile,"carroca":_cart,"poco":_well}[kind]()


def render(rec):
    kind=rec["tipo"]
    w,h=2*rec["w"],2*rec["h"]
    if kind=="poste":
        return _lamp(w,h)
    if kind=="rocha":
        return _rock(w,h,random.Random(rec["id"]))
    asset=_furniture(kind)
    ratio=min((w-2)/asset.width,(h-2)/asset.height)
    size=(round(asset.width*ratio),round(asset.height*ratio))
    return _seat(asset.resize(size,NEAREST),w,h)

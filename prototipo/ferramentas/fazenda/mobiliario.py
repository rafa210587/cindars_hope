"""Mobiliário do vale. Executar com uv run --with pillow python mobiliario.py."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[2]
WORLD = ROOT.parent / 'Assets/_Game/Art/Generated/World'
ATLAS = Image.new('RGBA', (448, 352))

def original(group, name):
    return Image.open(WORLD / group / (name + '.png')).convert('RGBA')

def prop(name):
    im = original('props', name)
    return im.crop(im.getbbox())

def put(canvas, sprite, size, xy):
    canvas.alpha_composite(sprite.resize(size, Image.Resampling.LANCZOS), xy)

def cut(im, points):
    mask = Image.new('L', im.size)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    out = im.copy()
    out.putalpha(mask)
    return out.crop(mask.getbbox())

def obj():
    return Image.new('RGBA', (112, 88))

def pack(i, image):
    ATLAS.alpha_composite(image, (i % 4 * 112, i // 4 * 88))

wood = prop('crate')
hay = prop('hay_bale')
feed = prop('feeding_trough')
bench = prop('bench')
wine = original('building', 'wine_shed_keyart_v4')
dairy = original('building', 'cheese_shed_keyart_v4')
coop = original('building', 'coop_keyart_v4')
barrel = cut(wine, [(45,101),(48,96),(53,94),(59,95),(64,99),(65,112),(63,118),(58,121),(52,121),(47,118),(45,114)])
wheel = cut(dairy, [(38,102),(40,99),(47,96),(53,96),(60,99),(61,102),(60,113),(56,117),(46,119),(41,117),(38,113)])
nest = cut(coop, [(43,69),(72,69),(74,72),(73,91),(71,95),(43,95),(42,93)])
straw = cut(coop, [(76,89),(81,89),(84,87),(88,91),(90,90),(94,94),(94,99),(90,101),(78,101),(75,97)])
# Face de uma ripa com juntas e veios da porteira. Pés de apoio dos móveis
# preservam a direção de luz da madeira já usada no exterior.
beam = feed.crop((2,27,105,42))
post = beam.transpose(Image.Transpose.ROTATE_90)

# Galinheiro
im=obj()
for i in range(3):
    put(im,nest,(32,34),(8+32*i,47))
    put(im,straw,(25,9),(12+32*i,68))
    if i!=1:
        d=ImageDraw.Draw(im)
        d.ellipse((24+32*i,68,28+32*i,73),fill='#9e8a5c')
        d.ellipse((24+32*i,67,27+32*i,71),fill='#e7d5a5')
put(im,beam,(98,7),(7,44))
put(im,beam,(98,6),(7,77))
pack(0,im)
im=obj()
for x in (29,74):
    put(im,post,(6,31),(x+5,53))
    put(im,post,(7,24),(x-2,60))
for x,y in [(30,53),(27,64),(24,75)]:
    put(im,beam,(58,5),(x,y))
pack(1,im)
im=obj();put(im,feed,(49,23),(31,61))
put(im,straw,(32,7),(40,63));pack(2,im)

# Celeiro
im=obj()
for y in (61,73):
    put(im,beam,(73,6),(20,y))
for x in (19,85):
    put(im,post,(7,28),(x,56))
pack(3,im)
im=obj()
for x,y in [(48,56),(76,57),(62,36)]:
    put(im,hay,(35,28),(x-18,y))
pack(4,im)
im=obj();put(im,feed,(62,29),(25,55));pack(5,im)
im=obj();put(im,bench,(42,28),(35,56))
d=ImageDraw.Draw(im);d.ellipse((40,48,54,62),outline='#4a4038',width=2)
d.polygon([(38,52),(55,52),(53,64),(41,64)], fill='#484b48');d.polygon([(40,53),(53,53),(51,63),(43,63)],fill='#9ea6a0')
d.line((42,54,44,61),fill='#ddd5ac',width=2);d.ellipse((39,50,54,56),fill='#4d504d',outline='#c5c5aa')
pack(6,im)

# Queijaria: cobre batido sombreado na direção da ferraria, forma do tacho real.
im=obj();d=ImageDraw.Draw(im)
for x in (38,69):
    put(im,post,(7,13),(x,71))
for y in range(31):
    width=math.floor(24*math.sqrt(max(.02,1-(max(0,y-13)/18)**2)))
    for x in range(-width,width+1):
        u=(x+width)/(2*width)
        light=(1-abs(u-.29))*0.62+.32
        if .19<u<.27:light+=.15
        if ((x//2)*7+(y//2)*11)%31<4:light-=.10
        shade=max(0,min(1,light-.23*y/30))
        d.point((56+x,49+y),fill=tuple(round(a+(b-a)*shade) for a,b in zip((59,34,24),(225,157,85))))
d.arc((32,57,80,73),0,180,fill='#845031',width=2)
for dx in (-19,-11,2,14,21):
    d.point((56+dx,66+int(3*(1-abs(dx)/21))),fill='#dba16a')
d.ellipse((30,43,82,57),fill='#7f4d2c',outline='#463324',width=2)
d.ellipse((32,44,80,55),fill='#cc9b62');d.ellipse((35,46,77,53),fill='#e6d5a3',outline='#9e7954')
d.line((41,48,59,47),fill='#faf0c9',width=2)
d.line((60,50,70,36),fill='#4b3724',width=4);d.line((61,49,70,36),fill='#af8752',width=2)
for x in (27,81):d.arc((x,49,x+5,59),0,360,fill='#9c6a3c',width=2)
pack(7,im)
# Prensa e estante montadas com tábuas do mesmo conjunto.
def screw(im,x,y,length):
    d=ImageDraw.Draw(im)
    d.rectangle((x,y,x+3,y+length), fill='#534b40')
    for n in range(2,length,3):d.line((x,y+n+1,x+3,y+n-1),fill='#b3a387')
    put(im,beam,(27,4),(x-12,y))
im=obj()
for x in (29,79):put(im,post,(6,18),(x,66))
put(im,beam,(65,11),(24,59))
for x in (28,58):put(im,post,(5,27),(x,33))
put(im,beam,(40,7),(25,31));screw(im,44,26,26)
put(im,beam,(24,5),(34,50));put(im,wheel,(23,12),(35,52))
put(im,wheel,(12,7),(69,55));pack(8,im)
def shelf():
    im=obj()
    boards=wood.resize((70,49),Image.Resampling.LANCZOS)
    # Começar pelo interior escuro do caixote, depois assentar as prateleiras.
    back=ImageEnhance.Brightness(boards.crop((6,3,64,19))).enhance(.67)
    put(im,back,(63,45),(24,33))
    for x in (19,88):put(im,post,(6,53),(x,31))
    for y in (30,54,77):put(im,beam,(76,6),(18,y))
    return im
im=shelf()
for y in (44,67):
    for x in (27,47,68):
        rind=ImageEnhance.Color(ImageOps.colorize(ImageOps.grayscale(wheel),'#503315','#eed197').convert('RGBA')).enhance(1.1)
        rind.putalpha(wheel.getchannel('A'))
        put(im,rind,(15,12),(x,y))
pack(9,im)

# Vinícola
im=obj()
for x in (23,81):put(im,post,(7,62),(x,22))
put(im,beam,(72,8),(19,24))
put(im,feed,(59,30),(27,52))
d=ImageDraw.Draw(im);d.ellipse((33,52,78,60),fill='#4d2d3b',outline='#8f6541')
screw(im,55,18,34);put(im,beam,(33,6),(41,50));pack(10,im)
im=obj();put(im,beam,(99,6),(6,76))
for x in (9,41,73):put(im,barrel,(30,38),(x,41))
pack(11,im)
im=obj()
for x,y in [(48,55),(28,62)]:
    put(im,wood,(32,22),(x,y))
    d=ImageDraw.Draw(im)
    for i in range(17):
        gx=x+4+i%5*5+(i//5)%2;gy=y+2+i//5*2
        d.ellipse((gx,gy,gx+5,gy+4),fill='#523c54',outline='#352b37')
        d.point((gx+1,gy+1),fill='#a98793')
pack(12,im)
im=shelf();d=ImageDraw.Draw(im)
for y in (52,75):
    for i in range(6):
        x=27+i*10
        d.rectangle((x+2,y-15,x+4,y-11),fill='#636f4e')
        d.rectangle((x,y-10,x+6,y),fill='#364836')
        d.rectangle((x+1,y-8,x+4,y-1),fill='#526752')
        d.line((x+1,y-9,x+1,y-7),fill='#a8b1a0')
        d.rectangle((x+1,y-5,x+5,y-3),fill='#c6b38a')
pack(13,im)
ATLAS.save(ROOT/'arte/fazenda/mobiliario.png',optimize=True)

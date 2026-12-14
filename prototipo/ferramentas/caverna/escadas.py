"""Escadas da mina em pixels nativos, com luz no alto à esquerda."""
from pathlib import Path
from PIL import Image, ImageDraw

dest=Path(__file__).resolve().parents[2]/'arte'
rock=['#302c2b','#494139','#62594b','#817562','#a09377']
wood=['#302820','#584234','#846244','#ad8658','#c9a478']

def facet(d, points, tone):
    d.polygon(points, fill=rock[tone], outline=rock[0])
    a,b,c=points[:3]
    d.line([a,b,c],fill=rock[min(4,tone+1)])

def stone(d,x,y,w,h,tone):
    facet(d,[(x,y+2),(x+2,y),(x+w-2,y+1),(x+w,y+3),(x+w-1,y+h-1),(x+3,y+h),(x,y+h-2)],tone)

def stair(d,l,r,y,rise,tread,shade,split):
    # Pedra partida: superfície clara e face em sombra, com arestas desencontradas.
    mid=(l+r)//2+split
    pts=[(l+2,y),(r-2,y),(r,y+tread),(mid+2,y+tread),(mid,y+tread-1),(l,y+tread)]
    d.polygon([(l,y+tread),(r,y+tread),(r-1,y+tread+rise),(l+1,y+tread+rise)],fill=rock[max(0,shade-2)])
    d.polygon(pts,fill=rock[shade])
    d.line([(l+1,y+tread),(mid-2,y+tread)],fill=rock[min(4,shade+1)])
    d.line([(mid-2,y),(mid,y+1),(mid-1,y+tread)],fill=rock[max(0,shade-1)])

def up():
    im=Image.new('RGBA',(72,70)); d=ImageDraw.Draw(im)
    d.ellipse((3,55,68,68),fill=(31,26,24,110))
    # Contorno irregular do maciço e um corte descoberto de ardósia.
    d.polygon([(4,58),(7,37),(10,32),(11,22),(19,15),(22,8),(31,7),(38,3),(51,7),(53,11),(61,16),(62,28),(67,37),(66,45),(69,54),(65,60),(54,62),(15,63)],fill=rock[1],outline=rock[0])
    for pts,t in [
        ([(7,44),(11,30),(17,25),(21,28),(19,43),(13,49)],2),
        ([(12,26),(14,19),(24,13),(30,15),(24,23),(20,27)],3),
        ([(23,13),(26,8),(37,5),(43,7),(36,11),(31,15)],3),
        ([(39,9),(44,6),(51,9),(55,14),(50,18),(41,15)],2),
        ([(53,14),(60,17),(62,25),(58,31),(52,28),(50,22)],2),
        ([(58,32),(62,29),(66,37),(63,43),(57,44)],2),
        ([(6,53),(9,45),(15,42),(20,47),(18,55),(12,59)],2),
        ([(57,45),(63,41),(66,47),(65,54),(57,56)],2)]:
        facet(d,pts,t)
    # A galeria do alto está na vertical; luz fria revela o piso além da travessa.
    d.polygon([(21,38),(23,20),(50,18),(53,38),(48,43),(24,43)],fill='#211f20')
    d.polygon([(27,34),(43,32),(50,34),(49,37),(25,38)],fill='#3b3b34')
    for x,y,tilt in [(19,17,-1),(50,15,1)]:
        d.polygon([(x,y),(x+5,y),(x+5+tilt,y+24),(x+tilt,y+26)],fill=wood[1],outline=wood[0])
        d.line([(x+1,y+2),(x+tilt+1,y+23)],fill=wood[3])
        d.line([(x+3,y+4),(x+3,y+11)],fill=wood[2])
    d.polygon([(17,17),(22,14),(53,12),(56,15),(55,19),(18,22)],fill=wood[2],outline=wood[0])
    d.line([(20,17),(32,16),(52,14)],fill=wood[3])
    for x,y in [(21,18),(51,16)]:d.point((x,y),fill='#c0af90')
    for i,(y,tr,ri) in enumerate([(35,1,2),(38,2,2),(42,2,2),(46,3,2),(51,3,3),(57,4,3)]):
        stair(d,25-i*2,47+i*2,y,ri,tr,2 if i<2 else 3,[1,-6,7,-4,3,-8][i])
    for a in [(4,57,9,6,2),(12,53,8,6,3),(57,56,8,5,2),(59,50,8,6,2),(12,61,6,4,2),(55,62,5,3,3)]:stone(d,*a)
    im.save(dest/'escada-subida.png')

def down():
    im=Image.new('RGBA',(72,42)); d=ImageDraw.Draw(im)
    d.ellipse((1,11,70,39),fill=(34,30,26,102))
    # A seção superior do veio fica visível dentro da fenda, sobre o vazio.
    rim=[(3,17),(9,10),(24,6),(49,5),(63,10),(68,18),(66,27),(55,34),(20,38),(7,32)]
    d.polygon(rim,fill=rock[2],outline=rock[0])
    hole=[(11,18),(18,13),(29,11),(49,10),(59,13),(61,17),(57,25),(48,30),(22,32),(12,27)]
    d.polygon(hole,fill='#201f20')
    d.polygon([(11,18),(18,13),(29,11),(49,10),(59,13),(61,17),(54,16),(48,14),(28,15),(17,20),(14,25)],fill='#3d3934')
    d.line([(14,19),(24,14),(36,13),(42,12)],fill='#5d5345')
    for a in [(5,16,8,6,2),(10,11,9,5,3),(21,7,11,5,2),(32,6,11,4,2),(44,5,11,5,3),(56,9,8,5,2),(62,15,6,7,2),(58,23,8,5,2),(9,28,8,5,2),(16,33,7,3,3)]:stone(d,*a)
    # Os degraus do primeiro plano são mais largos, mais claros e têm maior espelho.
    for i,(l,r,y,col) in enumerate([(32,46,17,'#32302b'),(30,48,19,'#494339'),(28,50,22,'#625648'),(26,52,25,'#7c6d58'),(23,54,29,'#98876d'),(20,55,34,'#ac9a7a')]):
        d.polygon([(l+2,y),(r,y-2),(r+1,y),(l,y+2)],fill=col)
        d.line([(l,y+2),(r+1,y)],fill='#50473c' if i>=3 else '#2b2826')
    # Flancos afundam na penumbra, sem erguer uma fachada sobre o chão.
    d.line([(19,34),(26,24),(31,19)],fill=wood[1],width=2)
    d.line([(55,31),(51,24),(47,18)],fill=wood[1],width=2)
    d.line([(20,32),(24,26)],fill=wood[3])
    d.line([(55,31),(52,26)],fill=wood[2])
    im.save(dest/'escada-descida.png')

up()
down()

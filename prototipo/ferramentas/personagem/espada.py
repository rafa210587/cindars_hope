"""Desenha os braços da espada sobre o tronco original em oito direções (Pillow + Aseprite)."""
from pathlib import Path
import json
import math
import shutil
import struct
import subprocess
import tempfile
import zlib
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'arte'
CELL = (96, 88)
PIVOT = (48, 76)
DIRS = ('right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright')
# Distância à frente do peito, abertura lateral e altura do punho. O contato é o cel 9.
PHASE = (0,.045,.09,.14,.19,.24,.31,.37,.42,.48,.53,.59,.66,.73,.8,.87,.94,.999)
LIGHT = [(1,-2,-30),(-2,1,-34),(-5,4,-38),(-9,7,-42),(-11,10,-43),(-12,12,-43),
         (-7,15,-42),(0,17,-40),(10,12,-38),(21,0,-37),(17,-10,-36),(9,-16,-34),
         (1,-15,-32),(-2,-11,-31),(-1,-7,-29),(1,-4,-28),(2,-3,-29),(1,-2,-30)]
HEAVY = [(1,-2,-30),(2,-2,-34),(3,0,-40),(1,3,-47),(-8,6,-53),(-14,7,-57),
         (-12,8,-57),(0,8,-53),(12,5,-47),(20,1,-36),(17,-2,-28),(12,-3,-23),
         (8,-4,-24),(6,-5,-25),(5,-5,-27),(4,-4,-28),(2,-3,-30),(1,-2,-30)]
CUT = (-.78,-1.1,-1.45,-1.82,-2.06,-2.15,-1.95,-1.48,-.79,0,.70,1.18,1.36,1.18,.80,.35,-.10,-.43)
CHOP = (-.78,-1.04,-1.38,-1.71,-1.97,-2.13,-2.16,-1.87,-1.12,0,.25,.48,.59,.50,.35,.10,-.17,-.43)
# No perfil a profundidade do arco frontal desaparece. O corte leve cruza a
# cintura de baixo para cima; o pesado desce do ombro com as duas mãos.
SIDE_WRIST = {
    'light': [(2,-30),(0,-31),(-2,-32),(-4,-32),(-5,-31),(-5,-30),
              (-3,-30),(3,-31),(11,-33),(20,-36),(21,-39),(18,-42),
              (13,-43),(9,-41),(6,-37),(4,-34),(3,-32),(2,-30)],
    'heavy': [(2,-30),(1,-34),(0,-39),(-2,-44),(-5,-48),(-7,-51),
              (-7,-51),(-3,-49),(9,-44),(20,-36),(20,-31),(17,-28),
              (13,-27),(10,-27),(7,-28),(5,-29),(3,-30),(2,-30)]}
SIDE_ANGLE = {
    'light': (-.78,-.29,.28,.70,1.02,1.16,1.10,.84,.47,0,-.52,-.87,-1.04,-1.02,-.92,-.78,-.68,-.65),
    'heavy': (-.78,-1.00,-1.27,-1.58,-1.88,-2.08,-2.12,-1.92,-1.12,0,.35,.70,.82,.75,.56,.22,-.16,-.43)}

def png_layer(name, work):
    out = work / (name + '.png')
    subprocess.run([shutil.which('aseprite'), '-b', '--layer', name, str(ART/'arqueiro-corpo.aseprite'),
                    '--sheet-columns','12','--sheet',str(out)], check=True)
    with Image.open(out) as image:
        return image.convert('RGBA')

def new_layer():
    return Image.new('RGBA', CELL)

def arm(layer, shoulder, wrist, outward, front):
    """Cotovelo abaixo da linha ombro-punho, com manga e manopla de couro."""
    sx,sy=shoulder
    wx,wy=wrist
    dx,dy=wx-sx,wy-sy
    distance=max(1, math.hypot(dx,dy))
    bend=math.sqrt(max(0, 12**2-min(12,distance*.5)**2))
    # A dobra permanece do mesmo lado também no ponto alto do golpe.
    ex=(sx+wx)*.5 + outward*bend*.72
    ey=(sy+wy)*.5 + bend*.85
    pts=[(round(x+48),round(y+76)) for x,y in [(sx,sy),(ex,ey),(wx,wy)]]
    d=ImageDraw.Draw(layer)
    sleeve=('#39271d','#795132','#ab7947','#ce9a5a') if front else ('#30231b','#604125','#875d35','#af7c45')
    collar,elbow,grip=pts
    d.line([collar,elbow,grip],fill=sleeve[0],width=7,joint='curve')
    d.line([collar,elbow],fill=sleeve[1],width=6)
    d.line([(collar[0]-1,collar[1]-1),(elbow[0]-1,elbow[1]-1)],fill=sleeve[2],width=3)
    d.line([elbow,grip],fill=sleeve[1],width=5)
    d.line([(elbow[0]-1,elbow[1]-1),(grip[0]-1,grip[1]-1)],fill=sleeve[3],width=2)
    x,y=grip
    d.polygon([(x-2,y-3),(x+1,y-3),(x+3,y-1),(x+2,y+2),(x-1,y+3),(x-3,y+1)],fill=sleeve[0])
    d.rectangle((x-2,y-2,x+1,y+1),fill='#b78049' if front else '#98673e')
    d.line((x-2,y-2,x,y-2),fill='#e1af70')

def source_frame(sheet,row):
    return sheet.crop((0,row*88,96,(row+1)*88))

def draw_frames(torso, head):
    layers=[]; grips={}; tags=[]
    for style,path,angles in [('light',LIGHT,CUT),('heavy',HEAVY,CHOP)]:
        for row,direction in enumerate(DIRS):
            theta=row*math.pi/4
            dx,dy=math.cos(theta),math.sin(theta)
            side=-1 if dx < -.01 else 1
            shoulder=(round(-dy*5), -41)
            other=(-shoulder[0],-43)
            mirror= -1 if side < 0 else 1
            key=style+'/'+direction; grips[key]=[]
            first=len(layers)
            for i,((ahead,lateral,height),angle) in enumerate(zip(path,angles)):
                wx=round(shoulder[0]+ahead*dx-dy*lateral*mirror)
                wy=round(height+dy*ahead*.47+dx*lateral*mirror*.43)
                profile=direction in ('right','left')
                if profile:
                    forward,wy=SIDE_WRIST[style][i]
                    wx=side*forward
                    angle=SIDE_ANGLE[style][i]
                layers.append([new_layer(),source_frame(torso,row),new_layer(),source_frame(head,row)])
                rear,_,lead,_=layers[-1]
                aim=theta+angle*side
                if style=='heavy':
                    # A mão de apoio acompanha o pomo; a principal permanece sob a guarda.
                    weight=min(1,i/3,(len(path)-1-i)/3)
                    support=(round((other[0]-side*3)*(1-weight)+(wx-5*math.cos(aim))*weight),
                             round(-29*(1-weight)+(wy-5*math.sin(aim))*weight))
                else:
                    support=(round(other[0]+side*(4-6*math.sin(i*math.pi/17))),round(-30-8*math.sin(i*math.pi/17)))
                    if profile:
                        counter=(2,2,3,4,5,5,4,2,-2,-7,-9,-9,-8,-6,-3,-1,1,2)[i]
                        support=(side*counter,round(-31-4*math.sin(i*math.pi/17)))
                arm(rear, other, support,-side,False)
                arm(lead, shoulder,(wx,wy),side,True)
                grips[key].append([wx,wy])
            tags.append((first,len(layers)-1,key))
    return layers,grips,tags

def pack(fmt,*args): return struct.pack('<'+fmt,*args)
def string(s):
    b=s.encode('utf-8');return pack('H',len(b))+b
def chunk(kind,data): return pack('IH',len(data)+6,kind)+data

def write_aseprite(frames,tags):
    names=('Braço de apoio','Tronco e botas','Braço da espada','Rosto e cabelo')
    blocks=[]
    for n,frame in enumerate(frames):
        chunks=[]
        if n==0:
            for name in names:
                chunks.append(chunk(0x2004,pack('6HB',3,0,0,0,0,0,255)+bytes(3)+string(name)))
            data=pack('H',len(tags))+bytes(8)
            for first,last,name in tags:
                data+=pack('HHBH',first,last,0,0)+bytes(10)+string(name)
            chunks.append(chunk(0x2018,data))
        for number,img in enumerate(frame):
            x,y,x1,y1=img.getbbox(); pixels=img.crop((x,y,x1,y1))
            data=pack('HhhBHh',number,x,y,255,2,0)+bytes(5)+pack('HH',x1-x,y1-y)+zlib.compress(pixels.tobytes(),9)
            chunks.append(chunk(0x2005,data))
        style=n//(8*len(PHASE));idx=n%len(PHASE)
        duration=max(1,round(((PHASE[idx+1] if idx+1<len(PHASE) else 1)-PHASE[idx])*(578 if style else 340)))
        data=b''.join(chunks);blocks.append(pack('IHHH',len(data)+16,0xf1fa,len(chunks),duration)+bytes(2)+pack('I',len(chunks))+data)
    data=b''.join(blocks);header=pack('I5HIH',len(data)+128,0xa5e0,len(frames),*CELL,32,1,45)
    (ART/'espada-corpo.aseprite').write_bytes(header+bytes(128-len(header))+data)

def main():
    with tempfile.TemporaryDirectory() as tmp:
        frames,grips,tags=draw_frames(png_layer('Base, botas e tronco',Path(tmp)),png_layer('Rosto e cabelo',Path(tmp)))
    write_aseprite(frames,tags)
    subprocess.run([shutil.which('aseprite'),'-b',str(ART/'espada-corpo.aseprite'),
                    '--sheet-columns',str(len(PHASE)),'--sheet',str(ART/'espada-corpo.png')],
                   check=True,stdout=subprocess.DEVNULL)
    path=ROOT/'personagem-quadros.js';marker='// Atlas direcional da espada.'
    source=path.read_text(encoding='utf-8').split(marker)[0].rstrip()
    data=json.dumps(grips,separators=(',',':'))
    angles=json.dumps({'light':CUT,'heavy':CHOP,**{f'{style}/{direction}':arc for style,arc in SIDE_ANGLE.items() for direction in ('right','left')}},separators=(',',':'))
    path.write_text(source+'\n'+marker+'\n(() => {\n  const grips='+data+',angles='+angles+';\n'+
        '  Object.entries(grips).forEach(([key,hands],row)=>{\n'+
        "    globalThis.QuadrosPersonagem['sword/'+key]={height:66,sheet:'espada',authored:true,grips:hands,angles:angles[key]||angles[key.split('/')[0]],\n"+
        '      phase:'+json.dumps(PHASE)+', frames:hands.map((_,i)=>[i*96,row*88,96,88,48,76])};\n  });\n})();\n',encoding='utf-8')
if __name__=='__main__':main()

from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,subprocess,math
p=Path('prototipo');w=p/'arte/habitantes/gato-obra'
cats=[Image.open(w/'antes.png').convert('RGBA'),Image.open(p/'arte/habitantes/gato.png').convert('RGBA')]
e=Image.open(p/'arte/habitantes/npc_eiran.png').convert('RGBA');player=Image.open(p/'arte/personagem.png').convert('RGBA')
clips=json.loads(subprocess.check_output(['node','-e',"require('./prototipo/personagem-quadros.js'); console.log(JSON.stringify(QuadrosPersonagem['idle/down']))"]))
sx,sy,sw,sh,px,py=clips['frames'][0];scale=42/clips['height']
pc=player.crop((sx,sy,sx+sw,sy+sh)).resize((round(sw*scale),round(sh*scale)),0)
ground=Image.open(p/'referencias/cidade.webp').convert('RGBA').resize((1536,1024),0)
fnt=lambda n: ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',n)
big=fnt(20); small=fnt(15)
def sprite(tex,col,row,size,cell):
 return tex.crop((col*cell,row*cell,(col+1)*cell,(row+1)*cell)).resize((size,size),0)
frames=[]
for i in range(72):
 seg=i//24;stage=i%24
 row=[2,1,3][seg]; ec=[2,1,4][seg]
 col=stage%8 if stage<16 else [8,9,10,11,12,13,15,17][stage-16]
 bg=Image.new('RGBA',(464,264),'#222821');d=ImageDraw.Draw(bg)
 for k in range(2):
  offset=232*k;d.text((offset+14,6),['Anterior','Atual'][k],font=big,fill='#eee8d7')
  pad=Image.new('RGBA',(72,44),'#777a66')
  cat=sprite(cats[k],col,row,48,48);box=cat.getbbox();cx=(box[0]+box[2])//2
  pad.alpha_composite(cat,(36-cx,42-box[3]))
  bg.paste(pad.resize((216,132),0),(offset+8,38))
 d.text((12,177),'Na praça com Eiran e o viajante',font=small,fill='#eee8d7')
 for k in range(2):
  pan=min(stage,15); ax=690+pan;ay=509
  scene=ground.crop((ax,ay,ax+216,ay+60))
  scene.alpha_composite(pc,(38-round(px*scale),49-round(py*scale)))
  npc=sprite(e,(stage//3)%5 if stage<16 else 0,ec,49,96)
  scene.alpha_composite(npc,(85,50-48))
  sz=[24,29][k];cat=sprite(cats[k],col,row,sz,48)
  scene.alpha_composite(cat,([119,126][k]-sz//2,57-round(sz*[46,35.5][k]/48)))
  bg.paste(scene,(8+232*k,201))
 frames.append(bg.convert('RGB'))
frames[0].save(p/'evidencia/gato-antes-depois.webp',save_all=True,append_images=frames[1:],duration=95,loop=0,lossless=True,method=4)

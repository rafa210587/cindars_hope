"""Exporta o inventário e as capturas de mapa-poses-criaturas.cjs."""
import csv
import importlib.util
import json
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont

HERE=Path(__file__).parent
spec=importlib.util.spec_from_file_location('creatures',HERE/'animar-criaturas.py')
rig=importlib.util.module_from_spec(spec)
spec.loader.exec_module(rig)
root=rig.ROOT
out=root/'evidencia/animacoes-criaturas'
creatures,sets,actions,atlas=rig.catalogue()
fichas=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./criaturas-fichas.js')))"],cwd=root))
inventory=json.loads((out/'chromium.json').read_text(encoding='utf-8'))
with (out/'inventario.csv').open('w',encoding='utf-8-sig',newline='') as file:
    writer=csv.writer(file)
    writer.writerow(['espécie','nome','família','linhas','cels','ações do conjunto','linhas de ação por ID','assinaturas revistas','arquivo testado no Chromium'])
    for entry in inventory['inventory']:
        key=entry['type'];family,_,rows,*_=fichas[key];data=creatures[key]
        writer.writerow([key,data['name'],family,entry['dimensions'][1]//80,entry['dimensions'][1]//80*16,
                         ' '.join(sets.get(data.get('actionset'),{}).get('actions',[])),
                         json.dumps(rows,separators=(',',':')), ' '.join(rig.SIGNATURES.get(key,{})),entry['src']])

frames=[Image.open(f).convert('RGB') for f in sorted((out/'quadros').glob('*.png'))]
durations=[125]*7+[25]+[45]*7+[220]
frames[0].save(out/'golpes.webp',save_all=True,append_images=frames[1:],loop=0,duration=durations,lossless=True,method=6)
frames[0].save(out/'golpes.gif',save_all=True,append_images=frames[1:],loop=0,duration=durations,disposal=2)

labels={'gravedelver_runepriest':'Sacerdote das runas','heralds_hand':'Mão do Arauto','nyx_shade_elemental':'Elemental de Nyx','orc_berserker':'Berserker orc'}
pages=[Image.open(root/f'arte/sprites-{i}.png').convert('RGBA') for i in range(6)]
canvas=Image.new('RGB',(400,510),'#1b2222');draw=ImageDraw.Draw(canvas)
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',17)
draw.text((45,8),'Antes',fill='#e8dcc2',font=font);draw.text((246,8),'Depois',fill='#e8dcc2',font=font)
for i,(slug,name) in enumerate(labels.items()):
    y=40+115*i;family=fichas['enemy_'+slug][0]
    previous={'gravedelver_runepriest':(257,577,62,33),'heralds_hand':(513,577,62,41),
              'nyx_shade_elemental':(193,705,62,38),'orc_berserker':(321,705,62,32)}
    x,yy,w,h=previous[slug]
    old=rig.Puppet(pages[2].crop((x,yy,x+w,yy+h)),family).cel('idle',0,1)
    new=Image.open(root/'arte/criaturas'/('enemy_'+slug+'.webp')).convert('RGBA').crop((0,0,80,80))
    draw.text((12,y),name,font=font,fill='#e7e4d9')
    for j,img in enumerate([old,new]):
        box=img.crop((0,4,80,70)).resize((112,92),Image.Resampling.NEAREST)
        canvas.paste(box,(25+j*200,y+22),box)
canvas.save(out/'recortes-antes-depois.png')

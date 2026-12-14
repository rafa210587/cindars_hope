"""Gera os cels de criatura a partir da arte de Vaalara. Python 3, Pillow e NumPy.
As deformações variam por anatomia e mantêm o pivô dos pés em todas as linhas.
Cada coluna representa tempo. Linhas 0-3: repouso, locomoção, ferimento, quebra de postura.
As demais linhas são os ataques equipados da espécie, com oito cels antes do contato.
"""
import json
import argparse
import math
from pathlib import Path
import re
import subprocess
import zlib

import numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'arte/criaturas'
CELL, FOOT, BODY, COLS = 80, 67, 48, 16
FAMILIES = {
    'wing': 'cave_bat roost_cave_bat nyx_moth gloom_moth blackstone_wyvern draconic_elder_kin corrupted_draconic_spawn ashwing_matriarch draconic_elder draconic_wyrmling cindershard_wyrm ithryndor',
    'beast': 'ember_hound crystal_hound abyssal_hound rime_stalker runic_warbeast grimfang_packleader cave_stalker_cat stone_burrower cave_leaper draconic_ashspitter draconic_void_wyrm sulfur_wyrmling',
    'crawler': 'ash_crawler cave_mite ember_tick verdant_mite rot_beetle glacier_tick ember_scorpion cave_mite_queen burrow_matron cave_burrower_elite mushroom_puffball spore_crawler glimmer_centipede',
    'soft': 'meteor_ooze_king pale_grub burrowing_maggot magma_slug void_brood_larva',
    'hover': 'frost_wisp frostshard_wisp rune_shard sealed_observer gravedelver_warder crystal_leaper cracked_golem_shard starfall_remnant mirrorfin_shoal',
    'tendril': 'rootsnare void_tendril_watcher reality_render abyssal_gatekeeper gloomspine_lurker fungal_spreader rotcap_cluster emberroot_horror spore_amalgam',
    'mantle': 'cold_cult_acolyte frost_wailer ninrorin_echo_shade ninrorin_phasewalker ninrorin_void_acolyte corrupted_lich_shard dread_choir dread_chorister corrupt_pseudowyrm cinder_shade boss_cindrathel night_haunt whisper_of_veyraath ninrorin_phantom',
}
FAMILY = {slug: name for name, slugs in FAMILIES.items() for slug in slugs.split()}
# O corpo do cliente aponta para a direita; alinhar os desenhos que já olham para a esquerda.
LEFT = set('ember_hound abyssal_hound rime_stalker grimfang_packleader cave_stalker_cat stone_burrower cave_leaper draconic_ashspitter draconic_void_wyrm sulfur_wyrmling draconic_wyrmling cindershard_wyrm rot_beetle glacier_tick ember_scorpion cave_burrower_elite glimmer_centipede pale_grub burrowing_maggot deep_angler runic_warbeast'.split())
REPLACEMENT = {'meteor_ooze_king':'gen_slime_green', 'draconic_ashspitter':'sulfur_wyrmling',
               'draconic_void_wyrm':'draconic_wyrmling','corrupted_bone_knight':'gen_skeleton_knight'}
KINDS = ['slash','throw','cast','nova','buff','burrow','leap','blink','flurry','slam','summon','charge','debuff']
# Quatro pinturas Unity justapõem duas espécies distintas. Usar o corpo autorado,
# preservando duplas e cardumes intencionais nos outros arquivos.
PORTRAITS = {'gravedelver_runepriest':(0,238), 'heralds_hand':(0,231),
             'nyx_shade_elemental':(253,415), 'orc_berserker':(0,232)}
SIGNATURES=json.loads((Path(__file__).with_name('poses-de-combate.json')).read_text(encoding='utf-8'))
PI = math.pi

def catalogue():
    script = "require('./mundo-dados.js');const d=require('./aventura-dados.js');console.log(JSON.stringify([d.enemies,d.sets,d.enemyActions,global.QuadrosMundo]))"
    return json.loads(subprocess.check_output(['node','-e',script], cwd=ROOT))

def sync_fallback_portraits(atlas,pages):
    target=ROOT/'mundo-dados.js'
    with target.open('r',encoding='utf-8',newline='') as file:
        original=file.read()
    result=original
    for slug,(left,right) in PORTRAITS.items():
        key='foe/'+slug
        page,x,y,w,h=atlas[key][0]
        image=pages[page].crop((x,y,x+w,y+h))
        columns=(np.asarray(image)[:,:,3]>16).any(axis=0)
        # O atlas já reparado possui somente um grupo de colunas opacas significativo.
        runs=re.findall(r'1+', ''.join('1' if c else '0' for c in columns))
        if sum(len(r)>w*.24 for r in runs)<2:continue
        with Image.open(ROOT.parent/'Assets/_Game/Resources/EnemySprites'/(slug+'.png')) as source:
            a,b=round(w*left/source.width),round(w*right/source.width)
        bounds=image.crop((a,0,b,h)).getbbox()
        x0,y0,x1,y1=bounds
        updated=[[page,x+a+x0,y+y0,x1-x0,y1-y0]]
        dump=lambda value:json.dumps(value,separators=(',',':'))
        old=dump(key)+':'+dump(atlas[key])
        if result.count(old)!=1:raise ValueError('Referência de atlas ambígua: '+slug)
        result=result.replace(old,dump(key)+':'+dump(updated))
    if result!=original:
        with target.open('w',encoding='utf-8',newline='') as file:
            file.write(result)

def pose_name(action):
    match = re.search(r'atk_(\w+)',action.get('name',''))
    if match:
        return match[1]
    name = action.get('name','').lower()
    return next((key for key in ['bite','bash','claw','breath','scream','thrust','spit','whip','slash'] if key in name), KINDS[action.get('kind',0)])

def smooth(v):
    v = np.clip(v,0,1)
    return v*v*(3-2*v)

class Puppet:
    def __init__(self, source, family):
        self.family=family
        source=source.crop(source.getbbox())
        size=min(BODY/source.height,60/source.width)
        w=max(1,round(source.width*size));h=max(1,round(source.height*size))
        base=Image.new('RGBA',(CELL,CELL))
        base.paste(source.resize((w,h),Image.Resampling.NEAREST),((CELL-w)//2,FOOT-h))
        self.rgba=np.array(base)
        self.height=h
        self.yy,self.xx=np.mgrid[:CELL,:CELL]
        self.margin=smooth(np.minimum(self.xx,CELL-1-self.xx)/8)
        self.x=(self.xx-CELL/2)/(w/2)
        self.y=(self.yy-(FOOT-h))/h
        self.edge=smooth((abs(self.x)-.13)/.79)
        self.side=np.tanh(self.x*5)
        self.feet=smooth((self.y-.51)/.47)
        self.upper=1-smooth((self.y-.22)/.66)
        self.arm=self.edge*np.exp(-((self.y-.48)/.32)**2)
        self.weight=smooth((1-self.y)/.58)
        self.torso=np.exp(-((self.y-.48)/.35)**2)

    def cel(self, clip, p, variation):
        x,y=self.x,self.y
        side,edge,feet,top=self.side,self.edge,self.feet,self.upper
        arm,weight=self.arm,self.weight
        f=self.family
        t=p*2*PI
        sn,cs=math.sin(t),math.cos(t)
        dx=0*x;dy=0*y
        if clip in ('idle','walk'):
            walking=clip=='walk'
            drive=1 if walking else .23
            breath=(1-cs)/2
            dy-=1.6*breath*weight
            dx+=.63*sn*self.torso
            if f=='wing':
                # A asa fecha lateralmente antes de descer; o peito acompanha com atraso.
                dx-=side*edge*(4.2+6*drive)*breath
                dy+=edge*(3.5+7*drive)*sn
                dy-=1.3*(1-math.cos(t-.55))*weight
            elif f in ('crawler','beast'):
                gait=t+(x+1)*(5.3 if f=='crawler' else 2.8)
                dx+=feet*np.sin(gait)*(1.15+3.5*drive)
                dy-=feet*np.maximum(0,np.cos(gait))*(1.4+4*drive)
                dy+=top*np.sin(t+.7)*(.65+drive)*x
            elif f in ('soft','tendril','hover','mantle'):
                ripple=np.sin(t+y*(4.4 if f=='tendril' else 2.3)+x*.8)
                dx+=ripple*feet*(1.1+3.3*drive)
                if f=='soft':
                    dx+=side*breath*(1.9+1.9*drive);dy+=weight*breath*(2.8+2.5*drive)
                elif f=='hover':
                    dy-=2.0*sn;dx+=side*edge*math.sin(t-.7)*1.4
                else:
                    dx+=arm*sn*(1.3+2.1*drive);dy+=edge*ripple*(1.0+drive)
            else:
                dx+=side*cs*feet*3.0*drive+arm*sn*(.6+2.5*drive)
                dy-=np.maximum(0,side*sn)*feet*(.5+4.6*drive)
                dy+=arm*side*cs*(1.4+2.2*drive)
                dx+=weight*sn*(.7+drive)
        elif clip in ('hurt','stagger'):
            recoil=math.sin(p*PI)*(1-p*.65)
            strength=1.65 if clip=='stagger' else 1
            dx-=strength*recoil*(6*weight+2*arm)
            dy+=strength*recoil*(1.5*weight+3*arm*side)
            dy+=feet*max(0,math.sin(p*PI*2))*.9*strength
        else:
            # O primeiro cel de soltura já está no contato, que é quando o jogo causa dano.
            wind=p<.5
            q=float(smooth(min(1,p/.4375))) if wind else 0
            u=max(0,(p-.5)/.4375)
            strike=(1-float(smooth(u))) if not wind else 0
            tail=math.sin(PI*u)*(1-u) if not wind else 0
            dx+=weight*(-2.8*q+5.6*strike)
            dy+=weight*(2.4*q-1.8*strike)
            if clip in ('parry','reflect'):
                # Cotovelo fecha diante do torso; a lâmina sai do bloqueio no contato.
                dx-=side*arm*(5.2*q-6*strike)
                dy-=arm*((5 if clip=='parry' else 8)*q+2*strike)
                dx+=top*(2.8*strike-2*q)
            elif clip=='sting':
                dx-=side*edge*(3*q-4*strike)
                dy+=edge*(6*q-4*strike)+top*(-4*q+6*strike)
            elif clip in ('bite','claw','thrust','charge','leap','blink','bash','flurry'):
                reach=smooth((x+.33)/1.2)
                dx+=reach*(7*strike-2.5*q)+arm*(3*strike-2*q)
                dy+=reach*top*(-3*q+2.7*strike)
                if clip in ('leap','blink'):dy-=6*strike+4*tail
                if clip=='flurry':dx+=arm*math.sin(PI*u*4)*3*(1-u)
            elif clip in ('slam','cleave','slash','whip','throw','bow'):
                dx+=arm*side*(-4*q+6*strike)
                dy+=arm*(-9*q+7*strike+2*tail)
                dx+=weight*top*(-2*q+2.5*strike)
            else:
                dy-=arm*(6*q-3*strike)
                dx+=side*edge*(5*q-3.5*strike)
                dy+=weight*(-2*q+3*strike)
                if clip in ('scream','breath','spit','volley'):
                    dx+=top*(6*strike-2*q);dy-=top*(3*q+2*tail)
                if clip=='volley':dx+=top*math.sin(PI*u*4)*(1-u)*3
                if clip=='burrow':dy+=5*q*weight
            if f=='wing':
                dy+=edge*(-5*q+6*strike);dx-=edge*side*(4*q-2*strike)
            if f=='soft':
                dx+=side*(4*q-2.5*strike);dy+=weight*(3*q-2*strike)
            if f in ('tendril','mantle'):
                dx+=feet*np.sin(y*4+x*3+PI*p*3)*(q+strike)*2.5
        scale=self.height/BODY*variation
        ix=np.clip(np.rint(self.xx-dx*scale*self.margin).astype(int),0,CELL-1)
        iy=np.clip(np.rint(self.yy-dy*scale).astype(int),0,CELL-1)
        return Image.fromarray(self.rgba[iy,ix])
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--revisadas',action='store_true',help='Recria somente as folhas com recorte corrigido ou pose de combate própria.')
    args=parser.parse_args()
    creatures,sets,actions,atlas=catalogue()
    pages=[Image.open(ROOT/f'arte/sprites-{i}.png').convert('RGBA') for i in range(6)]
    bite=Image.open(ROOT/'arte/rot-beetle-mordida.png').convert('RGBA')
    def frames(key):
        return [pages[page].crop((x,y,x+w,y+h)) for page,x,y,w,h in atlas.get('foe/'+key,[])]
    OUT.mkdir(parents=True,exist_ok=True)
    manifest=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./criaturas-fichas.js')))"],cwd=ROOT)) if args.revisadas else {}
    minimum=10**9
    total=0
    for identity,data in creatures.items():
        slug=identity.split('_',1)[1]
        source=REPLACEMENT.get(slug,Path(data.get('sprite',slug)).stem)
        signatures=SIGNATURES.get(identity,{})
        if args.revisadas and not signatures and source not in PORTRAITS:continue
        base=frames(source)[0]
        if source in PORTRAITS:
            original=Image.open(ROOT.parent/'Assets/_Game/Resources/EnemySprites'/(source+'.png')).convert('RGBA')
            left,right=PORTRAITS[source]
            base=original.crop((left,0,right,original.height))
        family=FAMILY.get(slug,'mantle' if re.search('acolyte|priest|preacher|adept|caster|witch|lich|pyromanc|wailer|phantom',slug) else 'biped')
        if identity=='boss_cindrathel':family='mantle'
        if slug in ('meteor_ooze_king','draconic_void_wyrm','draconic_ashspitter'):
            # Os três parentes sem pintura própria recebem paletas distintas.
            recolor=np.array(base)
            strength=(recolor[:,:,:3].max(axis=2)>60)&(recolor[:,:,3]>0)
            tones={'meteor_ooze_king':[1.48,.66,1.45],'draconic_void_wyrm':[.86,.78,1.35],'draconic_ashspitter':[1.28,.78,.65]}[slug]
            recolor[:,:,:3][strength]=np.clip(recolor[:,:,:3][strength]*tones,0,255)
            base=Image.fromarray(recolor)
        flip=slug in LEFT
        def rig(im):
            if not im.getbbox():im=base
            return Puppet(ImageOps.mirror(im) if flip else im,family)
        main_rig=rig(base)
        action_ids=sets.get(data.get('actionset'),{}).get('actions',[])
        poses=list(dict.fromkeys([pose_name(actions[k]) for k in action_ids if k in actions])) or ['slam']
        original_rows=4+len(poses)
        sequence=list(dict.fromkeys(['idle','walk','hurt','stagger']+poses+list(signatures.values())))
        sheet=Image.new('RGBA',(CELL*COLS,CELL*len(sequence)))
        keys=set()
        variation=.94+(zlib.crc32(identity.encode())%18)/100
        for row,clip in enumerate(sequence):
            staged=frames(source+'_'+(clip if row<2 else 'atk_'+clip)) if row not in (2,3) else []
            if slug=='rot_beetle' and clip=='bite':
                w=bite.width//4
                staged=[bite.crop((i*w,0,(i+1)*w,bite.height)) for i in range(4)]
            poses_rig=[rig(im) for im in staged]
            for i in range(COLS):
                if row<2 and poses_rig:
                    idx=i*len(poses_rig)//COLS
                elif poses_rig:
                    if i<8:idx=min((len(poses_rig)-1)//2,i*len(poses_rig)//16)
                    else:idx=min(len(poses_rig)-1,max(1,len(poses_rig)//2)+(i-8)*max(1,(len(poses_rig)-1)//2)//7)
                cell=(poses_rig[idx] if poses_rig else main_rig).cel(clip,i/COLS,variation)
                bounds=cell.getbbox()
                if not bounds or min(bounds[:2])<=0 or max(bounds[2:])>=CELL:
                    raise ValueError(f'{identity}: cel vazio ou recortado em {clip}/{i}')
                keys.add(zlib.crc32(cell.tobytes()))
                sheet.paste(cell,(i*CELL,row*CELL))
        if len(keys)<20:raise ValueError(f'{identity}: apenas {len(keys)} cels distintos')
        minimum=min(minimum,len(keys));total+=COLS*len(sequence)
        sheet.save(OUT/(identity+'.webp'),'WEBP',lossless=True,method=3)
        rows={aid:sequence.index(pose_name(actions[aid])) for aid in action_ids if aid in actions}
        rows.update({aid:sequence.index(clip) for aid,clip in signatures.items()})
        manifest[identity]=[family,main_rig.height,rows]
        if signatures or source in PORTRAITS:
            # Preserve os cels HD existentes. Novas linhas recebem contraste e contorno
            # interno sem estender o alfa ou alterar a posição dos pés.
            hd_path=ROOT/'arte-hd/arte/criaturas'/(identity+'.webp')
            rgb=ImageEnhance.Color(sheet.convert('RGB')).enhance(1.15)
            rgb=ImageEnhance.Brightness(rgb).enhance(1.06)
            alpha=sheet.getchannel('A')
            edge=np.asarray(alpha,dtype=int)-np.asarray(alpha.filter(ImageFilter.MinFilter(3)),dtype=int)
            image=Image.composite(ImageEnhance.Brightness(rgb).enhance(.53),rgb,Image.fromarray(np.uint8(np.clip(edge,0,255)))).convert('RGBA')
            image.putalpha(alpha)
            if source not in PORTRAITS and hd_path.exists():
                with Image.open(hd_path) as hd:
                    upper=min(original_rows*CELL,hd.height)
                    image.paste(hd.crop((0,0,sheet.width,upper)),(0,0))
            image.save(hd_path,'WEBP',lossless=True,method=3)
            manifest[identity].append(len(sequence))
    blob=json.dumps(manifest,ensure_ascii=False,separators=(',',':'))
    (ROOT/'criaturas-fichas.js').write_text('/* Gerado por ferramentas/caverna/animar-criaturas.py. */\n(function(){const fichas='+blob+';globalThis.FichasCriaturas=fichas;if(typeof module!=="undefined")module.exports=fichas;})();\n',encoding='utf-8')
    sync_fallback_portraits(atlas,pages)
    print(f'{len(manifest)} criaturas; {total} cels; mínimo de {minimum} cels diferentes por criatura.')

if __name__=='__main__':
    main()

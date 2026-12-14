"""Reconstrói seis canteiros e duas hortas com peças editáveis, a 1 px/unidade.

uv run --with pillow --with numpy python prototipo/ferramentas/cidade/canteiros.py
"""
import json
from functools import lru_cache
from math import cos, hypot, pi, sin
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT.parent / 'Assets/_Game/Art/Generated/World'
OUT = ROOT / 'arte/cidade'
# Contornos no plano horizontal superior da mureta. A face frontal desce até o piso.
BEDS = {
    'canteiro-entrada-oeste': [(584,207),(588,204),(601,203),(605,206),(605,246),(602,250),(574,250),(569,247),(568,241),(570,232),(574,229),(583,230)],
    'canteiro-entrada-leste': [(649,206),(653,204),(666,203),(670,205),(672,228),(678,230),(682,234),(682,246),(678,250),(655,250),(650,247)],
    'canteiro-oeste-norte': [(525,349),(528,337),(533,324),(541,317),(551,311),(565,303),(581,298),(596,295),(610,292),(609,303),(596,306),(586,308),(578,308),(573,313),(562,317),(553,324),(549,334),(546,349)],
    'canteiro-leste-norte': [(659,294),(671,296),(684,299),(701,303),(716,311),(730,320),(738,331),(744,345),(745,350),(726,350),(721,339),(717,329),(706,323),(696,317),(684,312),(677,313),(670,308),(660,306)],
    'canteiro-oeste-sul': [(525,364),(538,362),(544,365),(545,378),(549,391),(557,399),(571,407),(585,413),(604,416),(613,420),(613,446),(598,446),(580,442),(565,437),(548,428),(537,419),(528,407),(523,393),(521,377)],
    'canteiro-leste-sul': [(650,420),(662,416),(678,412),(693,407),(706,399),(715,390),(721,376),(725,364),(739,362),(745,365),(746,380),(742,398),(733,413),(719,426),(704,435),(687,441),(668,446),(650,447)],
}
PLOTS = {
    'jardim-do-solar': [(781,484),(796,475),(815,471),(840,480),(841,497),(827,510),(804,518),(785,512)],
    'jardim-de-girassois': [(465,641),(477,624),(493,619),(517,622),(537,632),(534,652),(520,659),(478,658)],
}
BENCHES = {
    'canteiro-oeste-norte': ((558,337),(579,321)),
    'canteiro-leste-norte': ((688,321),(710,337)),
    'canteiro-oeste-sul': ((584,414),(606,420)),
    'canteiro-leste-sul': ((656,420),(679,414)),
}
# Colunas existentes de estandartes e lampiões. O plantio contorna seus pés.
POSTS = [(580,246),(678,246),(551,337),(716,337),(562,415),(702,415)]
NEAREST=Image.Resampling.NEAREST


def mask_polygon(box, points):
    l,t,r,b=box
    im=Image.new('L',(r-l,b-t))
    ImageDraw.Draw(im).polygon([(x-l,y-t) for x,y in points],fill=255)
    return im


def bounds(points, margin=0):
    x,y=zip(*points)
    return min(x)-margin,min(y)-margin,max(x)+margin+1,max(y)+margin+1


def sunflower(rng):
    """Inflorescência voltada para a rua, com anel de pétalas e caule articulado."""
    w,h=rng.choice([10,11]),rng.choice([16,17,18])
    im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
    cx,cy=w//2+rng.choice([-1,0]),4
    foot=w//2;d.line((foot,h-1,foot,h-6,cx,cy),fill='#374021',width=2)
    d.line((foot+1,h-3,cx+1,cy+3),fill='#68713a')
    d.polygon([(foot,h-4),(1,h-7),(0,h-10),(3,h-9),(foot+1,h-6)],fill='#425c2a')
    d.line((1,h-9,foot,h-6),fill='#819145')
    d.polygon([(foot,h-7),(w-3,h-12),(w-1,h-12),(w-2,h-9)],fill='#698136')
    d.ellipse((cx-4,cy-3,cx+4,cy+4),fill='#9e641f')
    for i in range(9):
        a=i*2*pi/9;x=cx+round(4*cos(a));y=cy+round(3.7*sin(a))
        d.line((x,y,cx+round(2*cos(a)),cy+round(2*sin(a))),fill=rng.choice(['#e9b142','#e4a338','#f6cc57']),width=2)
    d.ellipse((cx-2,cy-2,cx+2,cy+2),fill='#644321')
    d.point((cx-1,cy-1),fill='#996325');d.point((cx+1,cy+1),fill='#4d3520')
    return im


@lru_cache(maxsize=None)
def source(name):
    with Image.open(ART/'foliage'/f'{name}.png') as img:
        rgba=img.convert('RGBA')
    return rgba.crop(rgba.getchannel('A').getbbox())


def bedding(seed, size, tile):
    sample=Image.open(ART/'tiles'/f'ground_{tile}.png').convert('RGB').resize((35,35),Image.Resampling.LANCZOS)
    yy,xx=np.indices((size[1],size[0]))
    colors=np.asarray(sample)[(yy+seed)%35,(xx+seed*7)%35].astype(float)
    # O mosaico da praça tem pedra quente e o plantio tem terra escura e úmida.
    if tile=='path_dirt':
        colors=colors*.57+np.array([13,15,8])
    return Image.fromarray(np.uint8(colors.clip(0,255))).convert('RGBA')


def stones(mask, world_box):
    """Tampa, argamassa e face frontal independentes do substrato e das plantas."""
    w,h=mask.size;l,t,_,_=world_box
    m=np.asarray(mask)>0
    inside=np.asarray(mask.filter(ImageFilter.MinFilter(5)))>0
    below=np.zeros_like(m);below[4:]=m[:-4]
    face=below&~m;cap=m&~inside
    yy,xx=np.indices(m.shape);xx+=l;yy+=t
    phase=(xx+yy//2 + (yy//5%2)*3)
    joint=(phase%8==0)
    value=(np.sin((phase//8)*2.73)*6).astype(int)
    top=np.zeros((h,w,4),np.uint8);front=top.copy()
    for pixels,region,base in ((top,cap,[143,135,113]),(front,face,[97,93,82])):
        rgb=np.array(base)+(value-np.where(joint,33,0))[:,:,None]
        if pixels is front:
            end=np.zeros_like(face);end[:-1]=~face[1:];end[-1]=True
            rgb-=np.where(end&face,24,0)[:,:,None]
        else:
            upper=np.ones_like(m);upper[1:]=~m[:-1]
            rgb+=np.where(upper,26,0)[:,:,None]
        pixels[:,:,:3]=rgb.clip(0,255)
        pixels[:,:,3]=region*255
    return Image.fromarray(top),Image.fromarray(front)


def bench(a,b):
    pts=[(a[0]-3,a[1]-16),(b[0]+3,b[1]+1),(a[0]-3,a[1]+1),(b[0]+3,b[1]-16)]
    l,t,r,bot=bounds(pts);im=Image.new('RGBA',(r-l,bot-t));d=ImageDraw.Draw(im)
    a=(a[0]-l,a[1]-t);b=(b[0]-l,b[1]-t)
    def line(ay,by,color,width=1):
        d.line((a[0],a[1]-ay,b[0],b[1]-by),fill=color,width=width)
    for x,y in (a,b):
        d.line((x-1,y-3,x,y-14),fill='#392d21',width=2)
        d.line((x+1,y-2,x+2,y-7),fill='#51412c',width=2)
        d.point((x,y-14),fill='#c59962')
    line(11,11,'#452e22',4);line(12,12,'#89613b',3);line(13,13,'#ad8352')
    ax,ay=a;bx,by=b
    # Frente e assento têm duas faces, incluindo os pés à frente do espaldar.
    d.polygon([(ax-1,ay-9),(bx,by-9),(bx+2,by-6),(ax+1,ay-6)],fill='#ab804e')
    d.line((ax,ay-8,bx,by-8),fill='#785332')
    d.polygon([(ax+1,ay-6),(bx+2,by-6),(bx+2,by-4),(ax+1,ay-4)],fill='#593e29')
    d.line((ax+1,ay-6,bx+2,by-6),fill='#bd925c')
    return im,l,t


def garden_plant(rng, flower):
    name=rng.choice(('flower_patch','wildflowers_keyart_v4')) if flower else rng.choice(('undergrowth_keyart_v4','bush_leafy'))
    w=rng.choice((9,10,11,12)) if flower else rng.choice((9,11,12,14))
    h=rng.choice((7,8,9)) if flower else rng.choice((8,9,10,11))
    im=source(name).resize((w,h),Image.Resampling.LANCZOS)
    if rng.choice((False,True)):im=ImageOps.mirror(im)
    arr=np.array(im);arr[:,:,3]=np.where(arr[:,:,3]>95,255,0)
    rgb=arr[:,:,:3].astype(float)
    leaf=(rgb[:,:,1]>=rgb[:,:,0])&(rgb[:,:,1]>rgb[:,:,2])
    rgb[leaf]*=[.91,.91,.96]
    if name=='flower_patch':
        color=rng.choice(([.98,.89,.61],[1,.71,.40],[.91,.64,.65]))
        rgb[~leaf]=np.max(rgb[~leaf],axis=1)[:,None]*color
    arr[:,:,:3]=rgb.clip(0,255);arr[arr[:,:,3]==0]=0
    return Image.fromarray(arr)


def build():
    catalog=json.loads((ROOT/'cidade-componentes-dados.js').read_text('utf8').split('const dados=')[1].split(';globalThis')[0])
    by_id={r['id']:r for r in catalog['catalogo']}
    old_atlas=Image.open(OUT/'pecas-1.webp').convert('RGBA')
    map_art=Image.open(ROOT/'referencias/cidade.webp').convert('RGB')
    cobbles=np.asarray(map_art.crop((611,190,641,218)).resize((30,28),NEAREST))
    parts=[]
    for idx,(group,points) in enumerate({**BEDS,**PLOTS}.items()):
        r=by_id[group];rng=Random(1913+idx)
        is_bed=group in BEDS
        bench_info=bench(*BENCHES[group]) if group in BENCHES else None
        x,y,w,h=(r[k] for k in ('x','y','w','h'))
        _,u,v=r['atlas']
        original=old_atlas.crop((u,v,u+w,v+h)).getchannel('A')
        points_for_box=points+[(x,y),(x+w-1,y+h-1)]
        if bench_info:
            im,bx,by=bench_info;points_for_box.extend([(bx,by),(bx+im.width,by+im.height)])
        box=bounds(points_for_box,6);l,t,rr,b=box
        size=(rr-l,b-t)
        shape=mask_polygon(box,points)
        def add(tag,tipo,im,x,y,foot,structural=False):
            bb=im.getchannel('A').getbbox()
            if not bb:raise ValueError((group,tag))
            im=im.crop(bb)
            rec=dict(id=f'{group}-{tag}',grupo=group,tipo=tipo,x=int(x+bb[0]),y=int(y+bb[1]),w=im.width,h=im.height,pe=int(foot),enderecos=[])
            if structural and is_bed:rec['apoio']=True
            parts.append((rec,im))
        # A área da pintura que a obra substitui recebe o mesmo pavimento da praça.
        # Ao ocultar um banco ou uma flor, essa área continua livre de restos do desenho.
        footprint=Image.new('L',size);footprint.paste(original,(x-l,y-t))
        if bench_info:
            im,bx,by=bench_info
            dx,dy=bx-l,by-t
            expanded=Image.new('L',size);expanded.paste(im.getchannel('A'),(dx,dy))
            footprint=Image.fromarray(np.maximum(np.asarray(footprint),np.asarray(expanded.filter(ImageFilter.MaxFilter(7)))))
        yy,xx=np.indices((size[1],size[0]))
        if is_bed:
            cobble=Image.fromarray(cobbles[(yy+t)%28,(xx+l)%30]).convert('RGBA')
        else:
            cobble=bedding(idx,size,'grass_keyart_v2')
            rgb=np.asarray(cobble)[:,:,:3].astype(float)*.68+np.array([19,20,9])
            cobble=Image.fromarray(np.uint8(rgb.clip(0,255))).convert('RGBA')
        cobble.putalpha(footprint)
        add('piso','piso-canteiro',cobble,l,t,-14,True)
        earth=bedding(idx,size,'path_dirt');earth.putalpha(shape)
        if not is_bed:
            dirt=ImageDraw.Draw(earth)
            rows_rng=Random(571+idx)
            for row in range(8,size[1],8):
                for col in range(3,size[0]-2):
                    py=row+round(1.5*sin(col/11)+.035*col)
                    if py+1>=size[1] or not shape.getpixel((col,py+1)) or not shape.getpixel((col,py)):continue
                    grain=rows_rng.randrange(8)
                    dirt.point((col,py),fill=(62+grain,48+grain,30+grain))
                    if rows_rng.random()<.78:dirt.point((col,py+1),fill=(102+grain,80+grain,46+grain))
        add('terra','solo-canteiro',earth,l,t,-10,True)
        if is_bed:
            cap,front=stones(shape,box)
            add('coroamento','mureta',cap,l,t,-8,True)
            add('face','mureta',front,l,t,max(p[1] for p in points)+4,True)
        if bench_info:
            im,bx,by=bench_info;add('banco','banco',im,bx,by,max(a[1] for a in BENCHES[group]))
        interior=shape.filter(ImageFilter.MinFilter(7 if is_bed else 9))
        locations=[]
        if is_bed:
            candidates=[(col+l,row+t) for row,col in zip(*np.where(np.asarray(interior)>0))]
            rng.shuffle(candidates)
            for cx,cy in candidates:
                if any(hypot(cx-px,(cy-py)*1.2)<7.5 for px,py in locations+POSTS):continue
                locations.append((cx,cy))
        else:
            # Rangées cultivées, chaque pied de tournesol possède sa propre identité.
            for row in range(9,size[1],9):
                for col in range(6+(row//9%2)*5,size[0]-2,12):
                    cx=col+rng.randint(-1,1);cy=row+rng.randint(-1,1)
                    if interior.getpixel((cx,cy)):locations.append((l+cx,t+cy))
        for n,(cx,cy) in enumerate(sorted(locations,key=lambda p:(p[1],p[0])),1):
            flowering=not is_bed or rng.random()<.64
            plant=garden_plant(rng,flowering) if is_bed else sunflower(rng)
            # Pequena sombra da folhagem vai junto da planta ao mudar seu lugar.
            shadow=Image.new('RGBA',plant.size)
            shadow_width=max(4,plant.width-2)
            silhouette=plant.getchannel('A').resize((shadow_width,3),Image.Resampling.BOX)
            imprint=Image.new('RGBA',silhouette.size,(40,39,23,0));imprint.putalpha(silhouette.point(lambda a:round(.68*a)))
            shadow.alpha_composite(imprint,(2,plant.height-3));shadow.alpha_composite(plant);plant=shadow
            tipo='flores' if flowering else 'arbusto'
            tag='girassol' if not is_bed else ('flores' if flowering else 'folhagem')
            add(f'{tag}-{n:02}',tipo,plant,cx-plant.width//2,cy-plant.height+1,cy)
    return parts


def main():
    parts=build();atlas=Image.new('RGBA',(512,1024));u=v=row_h=0
    for rec,im in sorted(parts,key=lambda item:-item[1].height):
        if u+im.width>atlas.width:u=0;v+=row_h+1;row_h=0
        assert v+im.height<=atlas.height
        atlas.paste(im,(u,v));rec['atlas']=[0,u,v];u+=im.width+1;row_h=max(row_h,im.height)
    atlas.crop((0,0,atlas.width,v+row_h)).save(OUT/'canteiro-editavel-0.webp','WEBP',lossless=True)
    records=[r for r,_ in parts]
    assert len({r['id'] for r in records})==len(records)
    payload=json.dumps(dict(pecas=records),ensure_ascii=False,separators=(',',':'))
    (ROOT/'cidade-canteiros-editaveis.js').write_text('/* Gerado por ferramentas/cidade/canteiros.py. */\n'+
        'globalThis.CanteirosEditaveis='+payload+';\n',encoding='utf8')
    print(len(records),'pecas em',len(BEDS)+len(PLOTS),'jardins')


if __name__=='__main__':
    main()

"""Monta os bosques da cidade a partir de peças de Vaalara e piso contínuo.

uv run --with pillow --with numpy --with opencv-python-headless python prototipo/ferramentas/cidade/bosques.py
"""
from pathlib import Path
from functools import lru_cache
import json
import subprocess
from random import Random

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT.parent / "Assets/_Game/Art/Generated/World"
W, H = 1250, 833
# Máscaras originais pintadas dos dez cinturões de mata; o empacotador legado
# e o de peças independentes usam exatamente a mesma delimitação.
AREAS = [
 [(0,0),(360,0),(337,50),(269,71),(222,34),(174,42),(137,99),(110,119),(103,45),(66,68),(51,108),(0,148)],
 [(357,0),(605,0),(591,48),(543,53),(543,95),(492,118),(467,80),(436,46),(391,44),(370,64),(335,65)],
 [(651,0),(857,0),(848,48),(812,57),(766,68),(742,95),(710,87),(680,99),(659,83)],
 [(895,0),(1249,0),(1249,195),(1226,188),(1187,138),(1130,120),(1096,152),(1054,124),(1026,80),(963,91),(913,55)],
 [(0,92),(58,91),(56,143),(34,191),(31,244),(6,256),(0,250)],
 [(0,240),(34,231),(29,297),(33,334),(26,373),(0,377)],
 [(0,361),(27,363),(38,396),(32,424),(3,436),(0,430)],
 [(1196,246),(1249,229),(1249,411),(1216,407),(1193,380),(1207,343),(1182,304)],
 [(0,669),(31,675),(58,716),(108,733),(149,701),(204,719),(239,702),(307,702),(341,686),(386,717),(452,702),(495,720),(536,708),(569,738),(599,824),(600,832),(0,832)],
 [(670,832),(677,797),(694,757),(730,732),(781,710),(828,692),(893,715),(958,690),(1027,680),(1072,658),(1124,659),(1195,629),(1249,622),(1249,832)]]

def catalogo():
    data=(ROOT/'cidade-componentes-dados.js').read_text(encoding='utf8')
    return json.loads(data.split('const dados=')[1].split(';globalThis')[0])


def regioes(data):
    registros=data['catalogo']
    names=[r['id'] for r in registros if r['tipo']=='bosque']
    owner=np.full((H,W),-1,np.int16)
    for i,points in enumerate(AREAS,1):
        region=Image.new('L',(W,H))
        ImageDraw.Draw(region).polygon(points,fill=255)
        l,t,r,b=region.getbbox()
        mask=np.asarray(region)>0
        for j,x in enumerate(range(l,r,104),1):
            name=f'bosque-{i}-{j}'
            if name not in names:continue
            rx=min(x+104,r)
            owner[t:b,x:rx][mask[t:b,x:rx]]=names.index(name)
    labels=np.stack([np.repeat(row[1::2],np.diff([0]+row[::2])) for row in data['linhas']])
    aquatic=[i for i,r in enumerate(registros) if r['tipo'] in ('cascata','agua','ponte')]
    owner[np.isin(labels,aquatic)]=-1
    return names,owner,labels


def piso(source):
    # Informação larga para as encostas. Nenhum pixel de árvores ou de pedras
    # da pintura se transfere para o piso; as texturas são de chão desocupado.
    yy,xx=np.indices((H,W))
    pal=source.astype(float)
    vegetation=cv2.GaussianBlur((pal[:,:,1]-pal[:,:,2]).astype(np.float32),(0,0),23)
    greens=np.clip((vegetation-18)/32,0,1)
    rng=np.random.default_rng(6624)
    uneven=cv2.resize(rng.uniform(-1,1,(37,55)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    greens=np.clip(.12+greens*.72+uneven*.44,0,1)
    def texture(name,period):
        im=Image.open(ART/'tiles'/name).convert('RGB').resize((period,period),Image.Resampling.LANCZOS)
        vals=np.asarray(im).astype(float)
        return vals[(yy+(3*np.sin(xx/23)).astype(int))%period,(xx+(2*np.cos(yy/19)).astype(int))%period]
    grass=texture('ground_grass_keyart_v2.png',87)
    dirt=texture('ground_path_dirt.png',71)
    grass=grass*np.array([.68,.75,.67])+np.array([8,11,10])
    dirt=dirt*np.array([.62,.62,.68])+np.array([7,9,8])
    field=(grass*greens[:,:,None]+dirt*(1-greens[:,:,None]))*(.97+uneven*.20)[:,:,None]
    # Clareiras de musgo e folhiço variam em duas escalas sem esconder
    # nenhuma árvore, moita ou pedra na textura do chão.
    islands=cv2.resize(rng.random((95,145)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    moss=np.clip((islands-.46)*2.5+uneven*.28,0,1)
    field+=moss[:,:,None]*np.array([7,10,-3])
    litter=rng.random((H,W))
    specks=(litter>(.982-.08*np.clip(uneven*.55+.5,0,1)))&(islands>.50)
    field[specks]+=np.array([22,15,1])
    return np.uint8(np.clip(field,0,255))


@lru_cache(None)
def arte(nome):
    im=Image.open(ART/(nome+'.png')).convert('RGBA')
    return im.crop(im.getchannel('A').getbbox())


FONTES={
 'arvore':('trees/tree_oak','trees/tree_pine_keyart_v4','trees/tree_pine','foliage/tree_keyart_v4_01'),
 'rocha':('props/boulder_keyart_v4_01','props/rock_ore_0'),
 'arbusto':('foliage/undergrowth_keyart_v4','foliage/bush_leafy','foliage/bush_berry'),
 'flores':('foliage/wildflowers_keyart_v4','foliage/flower_patch'),
 'toco':('trees/tree_stump',),
 'tronco':('foliage/log_fallen',),
}
NOMES={'arvore':'Árvore','rocha':'Rocha','arbusto':'Arbusto','flores':'Flores','toco':'Toco','tronco':'Tronco'}


def desenhar(tipo,f,rng):
    src=arte(f)
    lo,hi={'arvore':(42,63),'rocha':(25,49),'arbusto':(17,30),'flores':(11,20),
           'toco':(12,20),'tronco':(18,24)}[tipo]
    w=rng.randrange(lo,hi+1)
    mult=1.0 if tipo!='rocha' else rng.uniform(.84,1.2)
    h=max(5,round(w*src.height/src.width*mult*rng.uniform(.88,1.08)))
    im=src.resize((w,h),Image.Resampling.LANCZOS)
    if tipo in ('arbusto','flores','toco') and rng.random()<.48:im=ImageOps.mirror(im)
    pix=np.array(im)
    # A mata recebe luz quente nas folhas altas e azul difuso sob a copa.
    rgb=pix[:,:,:3].astype(float)
    rgb*=np.array([rng.uniform(.86,.98),rng.uniform(.89,1.01),rng.uniform(.91,1.03)])
    rgb[:,:,2]+=rng.uniform(3,10)
    pix[:,:,:3]=np.uint8(np.clip(rgb,0,255))
    pix[:,:,3]=np.where(pix[:,:,3]>=110,255,0)
    pix[pix[:,:,3]==0]=0
    plant=Image.fromarray(pix);bb=plant.getbbox()
    plant=plant.crop(bb)
    # A sombra curta pertence à própria peça e desaparece ao ocultá-la.
    w,h=plant.size
    size=(max(1,round(w*.75)),max(2,round(w*.14)))
    shade=Image.new('RGBA',size,(20,29,20,0))
    alpha=plant.getchannel('A').resize(size,Image.Resampling.BOX)
    shade.putalpha(alpha.point(lambda a:round(a*.42)))
    im=Image.new('RGBA',(w+4,h+2))
    im.alpha_composite(shade,(max(0,w-size[0]+3),h-size[1]+1))
    im.alpha_composite(plant,(0,0))
    return im


# Quatro afloramentos traçados na pedreira da boca da mina. Os blocos
# conservam as faces pintadas e recuperam a pedra atrás de galhos pendentes.
PEDREIRA = (
    [(439,42),(442,35),(452,31),(461,31),(469,34),(471,42),(469,59),(468,72),(463,82),(453,86),(446,81),(443,70),(439,61),(437,51)],
    [(498,31),(502,19),(512,16),(520,17),(528,19),(534,24),(535,40),(532,55),(530,70),(524,79),(513,82),(505,77),(501,65),(497,55)],
    [(529,11),(534,6),(541,5),(548,5),(555,9),(557,18),(558,31),(557,43),(553,50),(545,54),(537,49),(534,40),(532,31)],
    [(560,33),(566,28),(573,27),(579,31),(582,39),(579,54),(577,66),(573,72),(567,73),(562,65),(560,54),(558,47)],
)

# Pés de granito ao longo da vertente norte e da borda sul. Cada pedra é
# um objeto, inclusive as colunas que se sobrepõem na entrada da mina.
AFLORAMENTOS = (
    (45,114,0,.79),(75,89,3,.83),(94,66,1,.96),(117,46,2,1.0),(228,22,0,.91),(294,34,1,.75),
    (455,83,0,1.0),(495,60,3,.72),(515,82,1,1.0),(547,55,2,1.0),(571,74,3,1.0),
    (678,81,3,.81),(703,66,0,.89),(724,51,2,.96),(742,61,3,.77),(771,78,0,.73),
    (935,76,0,.77),(1009,72,1,.86),(1035,66,2,.94),(1114,40,1,.76),(1190,93,0,.89),(1227,119,3,.89),
    (34,700,3,.72),(60,724,0,.66),(154,765,3,.74),(350,766,1,.72),(434,800,0,.76),(495,776,3,.82),
    (997,769,0,.80),(1016,743,3,.74),(1146,783,1,.81),(1185,706,3,.71),(1221,685,0,.79),
    (20,831,1,1.0),(229,832,2,.87),(866,832,0,.92),(1237,830,1,.95),
)


def bloco_pintado(source,modelo,escala):
    points=PEDREIRA[modelo]
    l,t=np.min(points,axis=0);r,b=np.max(points,axis=0)+1
    mask=Image.new('L',(int(r-l),int(b-t)))
    ImageDraw.Draw(mask).polygon([(int(x-l),int(y-t)) for x,y in points],fill=255)
    rgb=source[t:b,l:r].copy()
    yy=np.indices(rgb.shape[:2])[0]
    red,green,blue=rgb.astype(float).transpose(2,0,1)
    folhas=(green>red*.95)&(green>blue*1.34)&(yy>rgb.shape[0]*.45)
    rgb=cv2.inpaint(rgb,np.uint8(folhas)*255,4,cv2.INPAINT_TELEA)
    im=Image.fromarray(rgb).convert('RGBA');im.putalpha(mask)
    return im.resize((round(im.width*escala),round(im.height*escala)),Image.Resampling.NEAREST)


def montar():
    data=catalogo()
    names,owner,labels=regioes(data)
    old=data['catalogo']
    source=np.array(Image.open(ROOT/'referencias/cidade.webp').convert('RGB'))
    floor=piso(source)
    border=cv2.distanceTransform(np.uint8(owner>=0),cv2.DIST_L2,5)
    # Um degradê estreito de luminosidade segue a margem da mata, sem gravar
    # no chão as formas de galhos ou pedras. Todos os pixels do piso são opacos.
    ambient=cv2.GaussianBlur(source.astype(float),(0,0),11)
    shading=np.clip((ambient.mean(axis=2)-55)/3,-12,16)*np.clip(1-border/12,0,1)
    floor=np.uint8(np.clip(floor.astype(float)+shading[:,:,None],0,255))
    sheet=[]
    for i,grupo in enumerate(names):
        mask=owner==i
        rows,cols=np.where(mask)
        l,t,r,b=int(cols.min()),int(rows.min()),int(cols.max()+1),int(rows.max()+1)
        rgba=np.dstack((floor[t:b,l:r],np.uint8(mask[t:b,l:r])*255))
        rgba[rgba[:,:,3]==0]=0
        sheet.append((dict(id='solo-'+grupo,grupo=grupo,tipo='solo-bosque',nome='Solo · '+grupo,
                           pe=-12,x=l,y=t,w=r-l,h=b-t,enderecos=[]),Image.fromarray(rgba)))
    opt=[i for i,r in enumerate(old) if r['tipo'] in ('bosque','arvore','rocha')]
    # Apenas mata original e áreas ocultas pelos elementos antigos recebem objetos.
    # Uma faixa livre circunda estradas, muralhas e acessos.
    free=(owner>=0)&np.isin(labels,opt)
    clear=cv2.distanceTransform(np.uint8(free),cv2.DIST_L2,5)
    protected=np.isin(labels,[i for i,r in enumerate(old) if r['tipo'] in
                             ('porta','predio','muro','cerca','portal','ponte','cais','banca','cascata','agua')])
    color=cv2.blur(source,(9,9)).astype(float)
    rng=Random('Dornecia — bosques da cidade 1')
    # Espaçamento no plano do chão: as copas das linhas de trás podem entrar
    # atrás das copas da frente, mas duas bases nunca competem pelo mesmo lugar.
    bases=[(r['x']+r['w']/2,r['pe'],max(7,r['w']*.39),max(6,r['w']*.30))
           for r in old if r['tipo'] in ('arvore','rocha')]
    for cx,cy,modelo,escala in AFLORAMENTOS:
        i=owner[cy,cx]
        if i<0:continue
        grupo=names[i]
        im=bloco_pintado(source,modelo,escala);w,h=im.size
        x=cx-w//2;y=cy-h+1
        if x<0 or y<0 or x+w>W or y+h>H:continue
        mask=np.asarray(im.getchannel('A'))>0
        if (protected[y:y+h,x:x+w]&mask).sum()>mask.sum()*.09:continue
        sheet.append((dict(id=f'{grupo}-granito-{cx}',grupo=grupo,tipo='rocha',nome=f'Granito {cx} · {grupo}',
                        x=x,y=y,w=w,h=h,pe=cy,enderecos=[]),im))
        bases.append((cx,cy,9,7))
    ys,xs=np.where(free)
    candidates=list(zip(xs.tolist(),ys.tolist()));rng.shuffle(candidates)
    selected={name:0 for name in names}
    for layer in ('copa','submata'):
        for cx,cy in candidates[::3]:
            if clear[cy,cx]<(4 if layer=='copa' else 2):continue
            r,g,b=color[max(0,cy-(12 if layer=='copa' else 4)),cx]
            stone=(max(r,g,b)-min(r,g,b)<26 and r>=g*.96 and r>b)
            if layer=='copa':
                tipo='rocha' if stone else 'arvore'
                rx,ry=(17,14) if stone else (16,13)
            else:
                if stone:tipo='rocha' if rng.random()<.22 else 'arbusto'
                else:tipo=rng.choices(('arbusto','flores','toco','tronco'),weights=(67,24,5,4))[0]
                rx,ry=(12,10) if tipo=='rocha' else (8,7)
            if any(((cx-x)/(rx+ex))**2+((cy-y)/(ry+ey))**2<1 for x,y,ex,ey in bases):continue
            grupo=names[owner[cy,cx]]
            if tipo=='arvore':
                # Copas azuladas da pintura guiam as coníferas. As decíduas
                # acompanham as manchas verde-amareladas de luz.
                f=rng.choice(FONTES[tipo][1:3]) if b>r*.60 else rng.choice((FONTES[tipo][0],FONTES[tipo][3]))
            elif tipo=='rocha':f=rng.choices(FONTES[tipo],weights=(4,1))[0]
            else:f=rng.choice(FONTES[tipo])
            im=desenhar(tipo,f,rng);w,h=im.size
            x,y=cx-w//2,cy-h+1
            # Recorte exclusivo no limite externo do mapa, mantendo contorno
            # orgânico completo onde dois lotes de bosque se encontram.
            clip=(max(-x,0),max(-y,0),min(w,W-x),min(h,H-y))
            im=im.crop(clip);x=max(0,x);y=max(0,y);w,h=im.size
            alpha=np.asarray(im.getchannel('A'))>=128
            if not alpha.any() or (protected[y:y+h,x:x+w]&alpha).sum()>max(4,alpha.sum()*.07):continue
            selected[grupo]+=1
            num=selected[grupo]
            sheet.append((dict(id=f'{grupo}-{tipo}-{num}',grupo=grupo,tipo=tipo,nome=f'{NOMES[tipo]} {num} · {grupo}',
                               x=x,y=y,w=w,h=h,pe=cy,enderecos=[]),im))
            bases.append((cx,cy,rx,ry))
    # Acabamento da margem. As folhas curtas crescem nas frestas entre
    # as copas maiores e o limite da clareira, com cobertura independente.
    coberto=np.zeros((H,W),np.uint8)
    for r,im in sheet:
        if r['tipo']=='solo-bosque':continue
        x,y,w,h=(r[k] for k in ('x','y','w','h'))
        np.maximum(coberto[y:y+h,x:x+w],np.asarray(im.getchannel('A')),out=coberto[y:y+h,x:x+w])
    sombra=cv2.blur(coberto.astype(float),(13,13))
    borda=[(cx,cy) for cx,cy in candidates[::7] if border[cy,cx]<8 and
           sombra[cy,cx]<40 and clear[cy,cx]>=1]
    orlas=[]
    for cx,cy in borda:
        if any((cx-x)**2+((cy-y)*1.3)**2<20**2 for x,y in orlas):continue
        tipo='flores' if rng.random()<.27 else 'arbusto'
        im=desenhar(tipo,rng.choice(FONTES[tipo]),rng)
        # Essas plantas são baixas, ao contrário das moitas densas de dentro da mata.
        im=im.resize((max(7,round(im.width*.77)),max(6,round(im.height*.72))),Image.Resampling.LANCZOS)
        w,h=im.size;x=cx-w//2;y=cy-h+1
        if x<0 or y<0 or x+w>W or y+h>H:continue
        alpha=np.asarray(im.getchannel('A'))>=100
        if np.sum(protected[y:y+h,x:x+w]&alpha)>.05*alpha.sum():continue
        grupo=names[owner[cy,cx]]
        sheet.append((dict(id=f'{grupo}-orla-{cx}-{cy}',grupo=grupo,tipo=tipo,nome=f'{NOMES[tipo]} da margem · {grupo}',
                           x=x,y=y,w=w,h=h,pe=cy,enderecos=[]),im))
        orlas.append((cx,cy))
    # O traçado da mata da mina no keyart entrava no pé do muro. Repor a
    # alvenaria como acabamento da própria muralha, sobre o chão e sob as plantas.
    for lado,points in [('oeste',[(458,90),(496,94),(508,94),(512,87),(516,90),(518,98),(544,99),(555,95),(556,111),(535,118),(511,120),(484,115),(466,110)]),
                        ('leste',[(661,99),(672,99),(690,96),(713,93),(719,90),(723,95),(734,92),(736,104),(720,110),(685,115),(668,116)])]:
        l,t=np.min(points,axis=0);r,b=np.max(points,axis=0)+1
        mask=Image.new('L',(int(r-l),int(b-t)));ImageDraw.Draw(mask).polygon([(int(x-l),int(y-t)) for x,y in points],fill=255)
        local=np.array(mask)
        # O original já fornece os panos que não passaram pelo recorte florestal.
        local[owner[t:b,l:r]<0]=0
        wall=next(i for i,v in enumerate(old) if v['id']=='muralha-'+lado+'-da-escada')
        local[labels[t:b,l:r]==wall]=0
        rgb=source[t:b,l:r].copy()
        red,green,blue=rgb.astype(float).transpose(2,0,1)
        folhas=(green>red*.91)&(green>blue*1.31)
        rgb=cv2.inpaint(rgb,np.uint8(folhas)*255,4,cv2.INPAINT_TELEA)
        im=Image.fromarray(rgb).convert('RGBA');im.putalpha(Image.fromarray(local))
        box=im.getbbox()
        if not box or np.count_nonzero(local)<16:continue
        im=im.crop(box);indexes=owner[t:b,l:r][local>0]
        grupo=names[np.bincount(indexes).argmax()]
        sheet.append((dict(id=f'{grupo}-base-da-muralha-{lado}',grupo=grupo,pai=old[wall]['id'],
                           nome='Base da muralha '+lado+' da mina',tipo='mureta',x=int(l+box[0]),y=int(t+box[1]),
                           w=im.width,h=im.height,pe=int(b),profundidade=-11.8,enderecos=[]),im))
    # Algumas clareiras do contorno coincidem com alamedas de verdade. Use a
    # malha de circulação do jogo sem os próprios objetos novos como entrada.
    verificar=r"""

const dados=require('./prototipo/cidade-componentes-dados.js');
globalThis.CidadeComponentes={catalogo:dados.catalogo,revisao:0,removida:()=>false,apoioEditado:()=>undefined,
  original(x,y){const linha=dados.linhas[Math.floor(y)]||[];for(let i=0;i<linha.length;i+=2)
    if(x<linha[i])return dados.catalogo[linha[i+1]];}};
require('./prototipo/mundo-dados.js');
const {collision}=require('./prototipo/mundo.js');
const pontos=JSON.parse(require('fs').readFileSync(0,'utf8'));
const apoios={arvore:2.5,rocha:4,toco:2,tronco:3};
console.log(JSON.stringify(pontos.map(([x,y,tipo])=>{
  if(collision('town',x/1250,y/833))return true;
  const r=apoios[tipo];if(!r)return false;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    if(collision('town',(x+(r+3.72)*Math.cos(a))/1250,(y-1+(r*.55+1.86)*Math.sin(a))/833))return true;
  }
  return false;
})));
"""
    check=[r for r,_ in sheet if r['tipo'] not in ('solo-bosque','mureta')]
    sample=json.dumps([(r['x']+r['w']/2,r['pe'],r['tipo']) for r in check])
    result=subprocess.run(['node','-e',verificar],input=sample,text=True,capture_output=True,
                          cwd=ROOT.parent,check=True)
    skip={r['id'] for r,walkable in zip(check,json.loads(result.stdout),strict=True) if walkable}
    sheet=[(r,im) for r,im in sheet if r['id'] not in skip]
    return names,sheet


def exportar():
    names,sheet=montar()
    atlas=Image.new('RGBA',(1024,1024))
    pagina=x=y=altura=0
    dest=ROOT/'arte/cidade'
    for rec,im in sorted(sheet,key=lambda item:-item[1].height):
        if x+im.width>1024:x=0;y+=altura+1;altura=0
        if y+im.height>1024:
            atlas.crop((0,0,1024,min(y,1024))).save(dest/f'bosque-editavel-{pagina}.webp',lossless=True)
            atlas=Image.new('RGBA',(1024,1024));pagina+=1;x=y=altura=0
        atlas.paste(im,(x,y));rec['atlas']=[pagina,x,y]
        x+=im.width+1;altura=max(altura,im.height)
    atlas.crop((0,0,1024,y+altura)).save(dest/f'bosque-editavel-{pagina}.webp',lossless=True)
    pecas=[r for r,_ in sheet]
    assert len({r['id'] for r in pecas})==len(pecas)
    assert {r['grupo'] for r in pecas if r['tipo']!='solo-bosque'}==set(names)
    dados=dict(pecas=pecas,substitui=names)
    (ROOT/'cidade-bosques.js').write_text('/* Gerado por ferramentas/cidade/bosques.py */\n'+
        'globalThis.BosquesEditaveis='+json.dumps(dados,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    from collections import Counter
    print(Counter(r['tipo'] for r in pecas), 'páginas:',pagina+1)


if __name__=='__main__':
    exportar()

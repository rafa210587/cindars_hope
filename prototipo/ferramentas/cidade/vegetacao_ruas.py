"""Separa o ajardinamento pintado nos setores de terreno das ruas.

uv run --with numpy --with pillow --with opencv-python-headless python vegetacao_ruas.py
"""
from pathlib import Path
from random import Random
from math import cos, sin, pi
import json
import base64
import subprocess
import cv2
import numpy as np
from PIL import Image, ImageDraw

from bosques import ART, ROOT, catalogo, desenhar, FONTES

OUT=ROOT/'arte/cidade'
W,H=1250,833
# Cada traçado cobre o entorno ajardinado visível no terreno sem edifícios;
# a segmentação abaixo discrimina as manchas dentro dessas áreas (não pinta os polígonos).
RUAS = {
 'taverna': [(55,228),(110,208),(185,222),(220,212),(269,223),(277,257),(246,290),(247,363),(216,395),(120,402),(57,377),(50,322)],
 'mercado': [(248,230),(304,228),(360,251),(385,272),(370,301),(384,329),(358,362),(353,395),(312,439),(277,456),(234,441),(236,408),(268,383),(276,354),(279,323),(263,308)],
 'padaria': [(382,263),(401,246),(447,240),(483,255),(505,289),(498,363),(507,381),(496,407),(451,415),(395,399),(385,362)],
 'porto': [(50,385),(122,367),(172,388),(184,412),(218,420),(268,433),(309,439),(348,451),(369,474),(346,507),(321,506),(283,484),(209,480),(166,455),(108,439),(63,424)],
 'jardins-da-peixaria':[(306,488),(358,465),(383,479),(379,527),(364,553),(373,593),(356,628),(370,654),(340,665),(310,638),(327,601),(329,570),(326,539)],
 'pip':[(372,448),(437,441),(476,463),(504,454),(531,471),(529,533),(522,570),(511,591),(448,590),(403,583),(376,544)],
 'tovin':[(519,460),(576,450),(612,460),(632,486),(632,538),(625,573),(614,590),(566,586),(536,577),(523,532)],
 'solar':[(653,439),(690,436),(723,452),(756,441),(792,448),(810,464),(799,496),(797,523),(817,545),(804,564),(754,573),(675,563),(653,534)],
 'dagna':[(797,439),(846,432),(884,448),(932,448),(963,468),(971,514),(974,554),(951,579),(909,581),(858,580),(821,567),(805,535)],
 'residencia-oeste':[(649,580),(674,567),(711,566),(747,551),(784,573),(797,604),(800,635),(788,660),(751,680),(698,677),(649,670)],
 'residencia-leste':[(846,586),(883,577),(926,570),(971,578),(999,605),(999,646),(973,679),(942,683),(894,681),(866,666),(855,628)],
 'horta-sul':[(390,594),(422,587),(490,590),(550,588),(594,593),(616,605),(618,668),(600,690),(553,694),(513,681),(460,678),(410,656)],
 'alquimia':[(756,261),(786,248),(825,262),(869,259),(913,284),(927,320),(925,396),(910,428),(863,438),(815,432),(770,419),(775,356)],
 'ferraria':[(925,248),(957,226),(1022,244),(1070,233),(1119,247),(1160,258),(1207,289),(1212,342),(1186,396),(1139,418),(1102,428),(1062,410),(1028,387),(983,381),(966,338),(936,325)],
 'curtume':[(942,425),(984,419),(1031,428),(1062,449),(1060,500),(1044,547),(1019,567),(981,554),(960,533),(949,491)],
 'curral':[(1039,425),(1106,420),(1151,429),(1199,419),(1238,444),(1243,543),(1235,618),(1193,646),(1122,662),(1034,652),(997,629),(997,586),(1012,562),(1060,541)],
 'templo':[(149,73),(226,62),(262,72),(283,106),(313,119),(326,174),(324,212),(364,232),(371,251),(311,248),(278,226),(231,196),(197,180),(146,183),(123,148)],
 'santuario':[(31,105),(81,80),(120,89),(137,120),(145,164),(162,181),(167,199),(155,209),(110,198),(60,196),(37,166)],
 'esplanada':[(426,73),(495,53),(557,62),(586,92),(580,129),(557,160),(542,198),(498,225),(465,249),(427,250),(424,214),(474,192),(478,143)],
 'camara-oeste':[(650,89),(674,65),(737,64),(769,76),(777,119),(753,151),(760,203),(777,226),(778,256),(747,268),(715,249),(716,221),(691,197),(686,156)],
 'camara-leste':[(925,63),(984,67),(1008,98),(1013,147),(1034,170),(1030,200),(991,219),(962,241),(933,239),(923,209),(950,178),(951,131)],
 'caravana':[(1016,95),(1064,96),(1092,113),(1140,111),(1192,140),(1210,172),(1239,193),(1248,263),(1220,285),(1161,283),(1135,264),(1084,255),(1050,217),(1032,182)],
}
NOMES={'arvore':'Árvore','arbusto':'Arbusto','flores':'Flores'}
AREAS_POR_PE={
 'arvore':(26,43),
 'arbusto':(12,23),
 'flores':(7,13),
}


def ler_manifesto(nome):
    raw=(ROOT/nome).read_text(encoding='utf-8-sig')
    # Todos os manifestos são exportados como um único objeto JSON global.
    return json.loads(raw[raw.index('={')+1:].split(';')[0])


def substratos(data, terrain, mosaic):
    """O piso de fundação é desocupado mesmo depois de mover a camada de solo."""
    atlas={}
    for manifest,atlas_name,ground_types in [
        ('cidade-bosques.js','bosque-editavel',('solo-bosque',)),
        ('cidade-canteiros-editaveis.js','canteiro-editavel',('piso-canteiro','solo-canteiro','mureta'))]:
        for p in ler_manifesto(manifest)['pecas']:
            if p['tipo'] not in ground_types:continue
            page,u,v=p['atlas'];key=(atlas_name,page)
            if key not in atlas:atlas[key]=Image.open(OUT/f'{atlas_name}-{page}.webp').convert('RGBA')
            w,h=p['w'],p['h'];x,y=p['x'],p['y']
            mask=np.asarray(atlas[key].crop((u,v,u+w,v+h)).getchannel('A')).astype(float)[:,:,None]/255
            tile=terrain[y:y+h,x:x+w].astype(float)
            # A camada editável de solo contém gramado fértil; sob ela, terra de subsolo.
            under=mosaic[y:y+h,x:x+w].astype(float)
            if atlas_name=='bosque-editavel':
                under=under*np.array([.79,.82,.84])+[3,2,1]
            elif not p['grupo'].startswith('jardim-'):
                sy,sx=np.indices((h,w));under=data['pedra'][(sy+y)%28,(sx+x)%30]
            terrain[y:y+h,x:x+w]=np.uint8(np.clip(tile*(1-mask)+under*mask,0,255))


def ground(seed=51):
    yy,xx=np.indices((H,W))
    def tex(nome,per):
        src=Image.open(ART/'tiles'/f'ground_{nome}.png').convert('RGB').resize((per,per),Image.Resampling.LANCZOS)
        return np.asarray(src).astype(float)[(yy+(2*np.sin(xx/29)).astype(int))%per,(xx+(3*np.cos(yy/32)).astype(int))%per]
    rng=np.random.default_rng(seed)
    drift=cv2.resize(rng.uniform(-1,1,(64,90)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC)
    grass=tex('grass_keyart_v2',83)*[.72,.75,.74]+[16,16,9]
    soil=tex('path_dirt',63)*[.64,.66,.67]+[10,12,7]
    strength=np.clip(.58+.44*drift,0,1)[:,:,None]
    field=(grass*strength+soil*(1-strength))*(.99+.16*drift[:,:,None])
    patches=cv2.resize(rng.uniform(-1,1,(134,196)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC)
    field+=patches[:,:,None]*[12,17,5]
    field+=np.array([-4,5,4])
    # Lâminas curtas agrupadas em pelagem contínua de relva, mantendo o relevo
    # da textura legível no zoom dos personagens.
    clumps=(patches>-.12)&(rng.random((H,W))<.036)
    field[clumps]+=[16,24,5]
    field[np.roll(clumps,1,axis=0)]+=[3,9,1]
    field[np.roll(np.roll(clumps,1,axis=1),1,axis=0)]-=[7,5,1]
    # Irregularidade rasteira de terra e relva, sem plantas altas dentro do chão.
    groups=rng.random((H,W))<.032
    field[groups]+=[12,13,3]
    field[np.roll(groups,1,axis=0)]-=[7,7,3]
    return np.uint8(np.clip(field,0,255))


def mascaras(terrain, ref, labels, regs):
    """As sementes são folhas verdes da pintura real, contidas nas áreas vistoriadas."""
    r,g,b=np.moveaxis(terrain.astype(float),-1,0)
    folhas=(g>r*.88)&(g>b*1.43+4)&(g>30)&(r<174)&(b<113)
    ref_float=ref.astype(float);rr,gg,bb=np.moveaxis(ref_float,-1,0)
    original=(gg>rr*.90)&(gg>bb*1.4+4)&(gg>34)&(rr<169)
    # A vegetação tem bordas e folhas desenhadas. O gramado texturizado que já
    # existe no setor, inclusive sob os recortes antigos, fica fora da seleção.
    lum=cv2.cvtColor(terrain,cv2.COLOR_RGB2GRAY).astype('float32')
    desvio=cv2.GaussianBlur(lum*lum,(0,0),2.8)-cv2.GaussianBlur(lum,(0,0),2.8)**2
    seed=folhas&(original|(np.max(np.abs(terrain.astype(float)-ref.astype(float)),axis=2)>22))&(desvio>95)
    protegidos=np.isin(labels,[i for i,p in enumerate(regs) if p['tipo'] in ('cais','cascata','agua','escada','ponte','canteiro','cultivo','muro','cerca')])
    seed[protegidos]=False
    groups=np.full(labels.shape,-1,np.int16)
    for idx,points in enumerate(RUAS.values()):
        field=np.zeros_like(labels,dtype=np.uint8)
        cv2.fillPoly(field,[np.array(points,np.int32)],1)
        groups[(groups<0)&(field>0)]=idx
    seed[groups<0]=False
    mask=np.uint8(seed)*255
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    num,components,stats,_=cv2.connectedComponentsWithStats(mask)
    areas=stats[:,cv2.CC_STAT_AREA];areas[0]=0
    mask=np.where(areas[components]>=38,255,0).astype(np.uint8)
    mask=cv2.dilate(mask,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    mask[protegidos]=0;mask[groups<0]=0
    return mask,groups


def folhagem(w, rng, taxon):
    """Folhas lanceoladas em roseta ou folíolos opostos na ráquis de uma samambaia."""
    h=round(w*rng.uniform(.67,.95));im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
    x,y=w//2,h-2
    palette=rng.choice([[(37,53,33),(58,78,42),(97,111,52),(137,136,70)],
                        [(37,49,29),(65,85,37),(103,121,52),(144,148,73)],
                        [(35,49,39),(48,71,50),(78,99,55),(114,122,71)]])
    d.ellipse((x-w//3,y-2,x+w//3,h-1),fill=(31,35,21,120))
    arms=rng.randint(7,11)
    for j in range(arms):
        theta=pi*(.08+.84*(j+rng.random()*.65)/arms)
        tx=round(x+cos(theta)*w*.52);ty=round(y-sin(theta)*h*rng.uniform(.60,.98))
        midx=round((x+tx)*.5);midy=round((y+ty)*.5)-2
        if taxon=='samambaia':
            d.line((x,y,midx,midy,tx,ty),fill=palette[2])
            for k in range(1,5):
                t=k/5
                px=round(x+(tx-x)*t);py=round(y+(ty-y)*t-2*sin(pi*t))
                spread=max(1,round(2.5*sin(t*pi)))
                d.line((px-spread,py-2,px,py,px+spread,py-2),fill=palette[rng.choice((1,2,3))])
        else:
            thick=rng.choice((1,2,3))
            d.polygon([(x,y),(midx-thick,midy),(tx,ty),(midx+thick,midy+1)],fill=palette[1])
            d.polygon([(x,y-1),(midx-thick,midy),(tx,ty),(midx,midy+1)],fill=palette[2])
            d.point((tx,ty),fill=palette[3])
    return im


def desenhar_rua(kind,rng):
    w=rng.randint(*AREAS_POR_PE[kind])
    if kind=='arbusto' and rng.random()<.65:
        return folhagem(w,rng,rng.choice(('samambaia','hosta')))
    if kind=='arbusto':
        src=rng.choice(('foliage/undergrowth_keyart_v4','trees/tree_sapling','foliage/bush_berry'))
    else:src=rng.choice(FONTES[kind])
    raw=desenhar(kind,src,rng)
    if kind=='arvore':w=min(w,33)
    h=max(4,round(w*raw.height/raw.width))
    im=raw.resize((w,h),Image.Resampling.LANCZOS)
    if kind=='flores':
        arr=np.array(im);rgb=arr[:,:,:3].astype(float);r,g,b=np.moveaxis(rgb,-1,0)
        bloom=(r>1.12*g)&(b>.7*g)&(r>95)
        tint=rng.choice(([.91,.71,.48],[.91,.84,.64],[.83,.55,.65],[.74,.71,.85]))
        rgb[bloom]=rgb[bloom].max(axis=1)[:,None]*tint
        arr[:,:,:3]=np.uint8(rgb.clip(0,255));im=Image.fromarray(arr)
    return im


def varal(base,ref,ground_tex):
    """O varal menor na viela ao sul tem dois panos e três suportes independentes."""
    parts=[];whole=np.zeros((H,W),np.uint8)
    geometry={
        'poste-oeste':('suporte-varal',616,[(790,588),(793,588),(795,592),(794,610),(793,615),(790,616),(789,612),(790,597),(789,593)]),
        'poste-leste':('suporte-varal',626,[(824,592),(827,591),(830,594),(828,598),(829,617),(830,623),(828,626),(824,624),(824,618),(825,598),(822,596)]),
        'corda':('suporte-varal',615,[(792,593),(803,595),(813,596),(826,593),(826,595),(814,599),(803,598),(792,595)]),
        'pano-rosa':('tecido',615,[(797,597),(800,597),(801,599),(804,599),(805,598),(808,599),(807,609),(804,610),(801,609),(798,609)]),
        'pano-azul':('tecido',616,[(811,598),(814,599),(816,599),(819,597),(821,597),(821,611),(819,612),(811,612)]),
    }
    for tag,(tipo,pe,points) in geometry.items():
        x,y,w,h=cv2.boundingRect(np.array(points,np.int32))
        mask=np.zeros((h,w),np.uint8);cv2.fillPoly(mask,[np.array(points,np.int32)-np.array([x,y],np.int32)],255)
        im=Image.fromarray(np.dstack((ref[y:y+h,x:x+w],mask)))
        whole[y:y+h,x:x+w]|=mask
        parts.append((dict(id='varal-viela-'+tag,grupo='jardim-rua-viela',tipo=tipo,nome=tag.replace('-',' ').capitalize()+' · viela',x=x,y=y,w=w,h=h,pe=pe,enderecos=[]),im))
    ll,tt,rr,bb=779,579,840,635
    mask=cv2.dilate(whole[tt:bb,ll:rr],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    patch=base[tt:bb,ll:rr].copy()
    inpaint=cv2.inpaint(patch,mask,4,cv2.INPAINT_TELEA).astype(float)
    tex=ground_tex[tt:bb,ll:rr].astype(float)
    grain=tex-cv2.GaussianBlur(tex,(0,0),3)
    inside=mask>0
    patch[inside]=np.uint8(np.clip(inpaint+.8*grain,0,255))[inside]
    base[tt:bb,ll:rr]=patch
    return parts


def livre_ruas():
    # A posição do pé testa colisão; a copa também precisa respeitar a faixa
    # acima das botas. O módulo virtual evita que uma exportação anterior de
    # ruas altere a malha usada para calcular a próxima.
    source="""
        const nome=require('path').resolve('cidade-ruas-editaveis.js');
        const modulo=new (require('module'))(nome);
        modulo.loaded=true;require.cache[nome]=modulo;
        globalThis.RuasEditaveis={pecas:[],solos:[]};
        require('./mundo-dados');const {collision}=require('./mundo');
        const w=Math.ceil(1250/3), h=Math.ceil(833/3), area=Buffer.alloc(w*h);
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)
            area[x+y*w]=collision('town',Math.min(x*3+1,1249)/1250,Math.min(y*3+1,832)/833)?255:0;
        process.stdout.write(area.toString('base64'));
    """
    rows=(H+2)//3;cols=(W+2)//3
    data=base64.b64decode(subprocess.check_output(['node','-e',source],cwd=ROOT))
    sparse=np.frombuffer(data,np.uint8).reshape((rows,cols))
    free=np.repeat(np.repeat(sparse,3,axis=0),3,axis=1)[:H,:W]
    return cv2.dilate(free,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,5)))


def gerar():
    db=catalogo();regs=db['catalogo'];sectors=db['setores']
    labels=np.stack([np.repeat(row[1::2],np.diff([0]+row[::2])) for row in db['linhas']])
    ref=np.asarray(Image.open(ROOT/'referencias/cidade.webp').convert('RGB'))
    initial=np.zeros_like(ref)
    for s in sectors:
        x,y,w,h=(s[k] for k in ('x','y','w','h'))
        initial[y:y+h,x:x+w]=Image.open(OUT/f"{s['id']}.webp").convert('RGB')
    base=initial.copy();soil=ground()
    substratos({'pedra':ref[190:218,611:641]},base,soil)
    mask,groups=mascaras(initial,ref,labels,regs)
    # Edifícios, canteiros e bosques já editados têm suas próprias sobreposições.
    ocultar=np.zeros((H,W),dtype='uint8')
    for r in ler_manifesto('cidade-bosques.js')['pecas']:
        if r['tipo']!='solo-bosque':continue
        p,u,v=r['atlas'];atlas=Image.open(OUT/f'bosque-editavel-{p}.webp')
        x,y,w,h=(r[k] for k in ('x','y','w','h'));sub=ocultar[y:y+h,x:x+w]
        np.maximum(np.asarray(atlas.crop((u,v,u+w,v+h)).getchannel('A')),sub,out=sub)
    mask[ocultar>0]=0
    # A transição de um pixel conserva a textura das pedras, sem borda de recorte.
    # Folhas envolvem galhos marrons; tratar pequenos vazios no interior da
    # moita impede que fiquem troncos soltos ao retirar a peça. A expansão
    # não atravessa zonas de arquitetura, água ou canteiros já cobertos.
    borda=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))
    livre_de_estrutura=np.isin(labels,[-1,*[i for i,p in enumerate(regs) if p['tipo'] in ('arvore','rocha','bosque','predio')]])
    solo_mask=mask.copy()
    np.maximum(solo_mask,np.where((ocultar==0)&livre_de_estrutura,borda,0),out=solo_mask)
    alpha=cv2.GaussianBlur(solo_mask,(0,0),1.1).astype(float)[:,:,None]/255
    # As margens gastas recebem os tons da rua adjacente. Não copiamos as
    # cores das folhas antigas para esta faixa de contato.
    distancia=cv2.distanceTransform(mask,cv2.DIST_L2,5)
    pedra=ref[190:218,611:641]
    yy,xx=np.indices((H,W));pedra=pedra[yy%28,xx%30].astype(float)
    street=(initial[:,:,0].astype(float)>initial[:,:,1]*1.07)&(initial.mean(axis=2)>102)
    worn=cv2.GaussianBlur(street.astype('float32'),(0,0),6)*np.clip(1-distancia/8,0,1)
    material=soil*(1-worn[:,:,None])+pedra*worn[:,:,None]
    base=np.uint8(np.clip(base*(1-alpha)+material*alpha,0,255))
    edis={p['id']:p for p in regs if p['tipo']=='predio'}
    existing=[(r['x']+r['w']/2,r['pe'],r['w']/2) for r in regs if r['tipo']=='arvore']
    rng=np.random.default_rng(32711)
    dist=cv2.distanceTransform(mask,cv2.DIST_L2,5)
    # Espaçamento entre bases e respiro junto às fachadas.
    visible=np.isin(labels,[-1,*[i for i,r in enumerate(regs) if r['tipo'] in ('arvore','rocha')]])
    livre=livre_ruas()
    score=np.minimum(dist,16)*rng.uniform(.65,1.0,(H,W))
    score[(dist<3)|~visible|(livre>0)]=0
    ocupados=np.zeros_like(mask)
    for x,y,rad in existing:cv2.ellipse(ocupados,(int(x),int(y-8)),(max(9,round(rad*.72)),13),0,0,360,255,-1)
    parts=[];counters={}
    group_names=list(RUAS)
    sampled=score[1::3,1::3]
    for indice in np.argsort(sampled.ravel())[::-1]:
        iy,ix=divmod(int(indice),sampled.shape[1]);y=iy*3+1;x=ix*3+1
        if score[y,x]<2.7:break
        if ocupados[y,x]:continue
        group=group_names[groups[y,x]]
        d=dist[y,x];seed=int(y*W+x)*13
        rand=Random(seed)
        kind='flores' if d<6 or rand.random()<.31 else 'arbusto'
        if d>14 and rand.random()<.16:kind='arvore'
        if kind=='arvore' and any(p['x']<x<p['x']+p['w'] and p['y']<y<p['pe']+3 for p in edis.values()):kind='arbusto'
        # Quando uma copa alta não cabe atrás de uma rua, reavalie uma espécie
        # mais baixa na mesma mancha. Todas as partes opacas mantêm afastamento.
        for species in dict.fromkeys((kind,'flores')):
            im=desenhar_rua(species,rand)
            foot=int(y+min(7,round(im.height*.27)))
            cx=int(x);xx=cx-im.width//2;yy=foot-im.height+1
            if xx<4 or yy<1 or xx+im.width>W-4 or yy+im.height>H:continue
            if np.any(livre[yy:foot+1,xx-3:xx+im.width+3]):continue
            kind=species
            break
        else:continue
        cv2.ellipse(ocupados,(cx,int(y)),(max(10,round(im.width*.91)),max(8,round(im.height*.68))),0,0,360,255,-1)
        k=counters.get((group,kind),0)+1;counters[group,kind]=k
        rec=dict(id=f'rua-{group}-{kind}-{k:02}',nome=f'{NOMES[kind]} · {group.replace("-"," ")} {k}',
            grupo='jardim-rua-'+group,tipo=kind,x=xx,y=yy,w=im.width,h=im.height,pe=foot,enderecos=[])
        parts.append((rec,im))
    parts.extend(varal(base,ref,soil))
    solids=[]
    for s in sectors:
        x,y,w,h=(s[k] for k in ('x','y','w','h'))
        changed=base[y:y+h,x:x+w]
        if not np.any(changed!=initial[y:y+h,x:x+w]):continue
        solids.append(s['id'])
        Image.fromarray(changed).save(OUT/(s['id'].replace('terreno-','solo-rua-')+'.webp'),lossless=True)
    atlas=Image.new('RGBA',(1024,1024));u=v=line=0;page=0
    def save_page():
        atlas.crop((0,0,atlas.width,v+line)).save(OUT/f'rua-editavel-{page}.webp',lossless=True)
    for r,im in sorted(parts,key=lambda kv:-kv[1].height):
        if u+im.width>atlas.width:u=0;v+=line+1;line=0
        if v+im.height>atlas.height:save_page();page+=1;atlas=Image.new('RGBA',atlas.size);u=v=line=0
        atlas.paste(im,(u,v));r['atlas']=[page,u,v];u+=im.width+1;line=max(line,im.height)
    save_page()
    records=[r for r,_ in parts]
    assert len({r['id'] for r in records})==len(records)
    payload=json.dumps(dict(pecas=records,solos=solids),separators=(',',':'),ensure_ascii=False)
    (ROOT/'cidade-ruas-editaveis.js').write_text('/* Gerado por vegetacao_ruas.py. */\nglobalThis.RuasEditaveis='+payload+';\n',encoding='utf8')
    print(len(parts),'componentes;',len(solids),'setores;',int((mask>0).sum()),'pixels nos jardins de rua')
    return base,mask,parts


if __name__=='__main__':gerar()

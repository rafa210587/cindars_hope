"""Desdobra cada pano de muro ou cerca em planos com o pé na sua base local."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from detalhes_pintura import separar


def exportar(catalogo, atlas, destino):
    perfis=json.loads(Path(__file__).with_name('perfis-barreiras.json').read_text('utf8'))
    registros=catalogo['catalogo']
    donos=np.stack([np.repeat(r[1::2],np.diff([0]+r[::2])) for r in catalogo['linhas']])
    apoios=[i for i,r in enumerate(registros) if r['tipo'] in ('canteiro','ponte','escada') or r['id']=='ruina-do-santuario']
    partes=[]
    for r in registros:
        if r['id'] not in perfis or r['id']=='muralha-porto':continue  # cais e rampa têm planos próprios
        altura,pontos=perfis[r['id']]
        x,y,w,h=(r[k] for k in ('x','y','w','h'))
        pagina,u,v=r['atlas']
        imagem=atlas[pagina].crop((u,v,u+w,v+h))
        rgba=np.array(imagem)
        if r['tipo']=='cerca':rgba[~separar(r,imagem),3]=0
        # O piso transitável vizinho já contém esses pixels no jogo.
        rgba[np.isin(donos[y:y+h,x:x+w],[i for i in apoios if r['pe']<registros[i]['pe']]),3]=0
        yy,xx=np.indices((h,w));xx=xx+x;yy=yy+y
        melhor=np.full((h,w),np.inf)
        base=np.zeros((h,w))
        for (ax,ay),(bx,by) in zip(pontos,pontos[1:]):
            dx,dy=bx-ax,by-ay
            # Em panos verticais o contato progride com a linha da imagem.
            t=np.clip((xx-ax)/dx if dx else (yy+altura/2-ay)/dy,0,1)
            px,py=ax+t*dx,ay+t*dy
            erro=16*(xx-px)**2+(yy+altura/2-py)**2
            troca=erro<melhor
            base[troca]=py[troca];melhor[troca]=erro[troca]
        niveis=(3*np.rint(base/3)).astype(int)
        visivel=rgba[:,:,3]>0
        soma=0
        for pe in np.unique(niveis[visivel]):
            mask=visivel&(niveis==pe)
            rows,cols=np.where(mask)
            l,t,rr,b=cols.min(),rows.min(),cols.max()+1,rows.max()+1
            pixels=rgba[t:b,l:rr].copy()
            pixels[~mask[t:b,l:rr]]=0
            soma+=mask.sum()
            partes.append((r['id'],int(pe),int(x+l),int(y+t),Image.fromarray(pixels)))
        assert soma==visivel.sum()
    largura=1024
    folha=Image.new('RGBA',(largura,2048))
    u=v=linha=0
    resultado={}
    for nome,pe,x,y,im in sorted(partes,key=lambda p:-p[-1].height):
        if u+im.width>largura:u=0;v+=linha+1;linha=0
        assert v+im.height<=folha.height
        folha.paste(im,(u,v))
        resultado.setdefault(nome,[]).append([pe,x,y,im.width,im.height,u,v])
        u+=im.width+1;linha=max(linha,im.height)
    folha.crop((0,0,largura,v+linha)).save(destino/'barreiras.webp','WEBP',lossless=True)
    return resultado

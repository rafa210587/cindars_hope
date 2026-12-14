"""Separa, nos recortes da pintura, madeira/tecido, chão e vegetação contígua.

As coordenadas abaixo estão em pixels locais dos recortes originais. A estrutura
mantém o registro do mapa e dos serviços. Todas as camadas juntas reconstituem
o sprite de entrada pixel a pixel antes da aplicação de profundidade.
"""
from pathlib import Path
import json

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'arte/cidade'

# Áreas da pintura onde estão os panos e tábuas reais. Alguns recortes
# diagonais antigos pegavam quase exclusivamente estrada e gramado.
FENCES={
    'oficinas':[
        [(6,8),(23,3),(34,6),(50,13),(82,11),(82,28),(47,28),(21,18)]],
    'curtume':[
        [(71,19),(79,12),(85,2),(86,0),(86,15),(80,18)],
        [(68,29),(72,26),(74,30),(72,33)]],
    'curral-lateral':[
        [(0,24),(5,21),(6,17),(10,16),(12,18),(14,14),(23,9),(23,13),(9,24),(8,27),(5,27),(4,25),(0,29)],
        [(0,52),(1,53),(3,57),(2,60),(0,59)]],
    'curral-norte':[
        [(38,11),(52,16),(54,13),(55,11),(95,10),(96,8),(100,7),(102,10),(95,14),(95,23),(74,26),(54,26),(52,23)]],
    'curral-interna':[
        [(0,10),(46,10),(44,13),(41,14),(37,13),(33,14),(31,16),(28,15),(27,13),(12,15),(0,14)],
        [(54,10),(73,10),(78,13),(83,14),(77,15),(74,19),(71,18),(71,16),(68,17),(65,20),(64,18),(60,17),(56,15)],
        [(138,12),(140,8),(142,7),(140,15),(137,17)],
        [(171,1),(185,0),(185,10),(181,9),(179,8),(174,9),(174,5),(170,5)]],
    'solar':[
        [(3,1),(65,1),(68,5),(66,11),(63,14),(10,15),(6,13),(4,14)]],
    'horta-norte':[
        [(23,7),(27,6),(29,9),(29,15),(23,15)],
        [(40,6),(44,5),(46,10),(44,15),(41,14)],
        [(53,13),(64,11),(68,8),(72,9),(74,13),(84,12),(87,11),(92,12),(94,14),(101,13),(104,15),(104,18),(116,21),(120,19),(124,20),(123,24),(109,27),(67,22),(62,17),(55,18)]],
    'curral-sul':[
        [(1,8),(8,10),(11,7),(12,7),(14,10),(17,13),(20,12),(22,13),(23,16),(27,16),(28,22),(19,22),(7,20)],
        [(30,17),(37,14),(40,13),(41,17),(39,22),(33,24),(30,22)],
        [(52,16),(61,16),(62,14),(65,14),(67,16),(76,16),(77,21),(65,21),(61,19),(54,20)],
        [(84,20),(93,19),(95,16),(99,16),(101,18),(111,18),(113,15),(117,16),(119,17),(127,16),(130,14),(133,14),(135,16),(141,15),(142,13),(145,12),(148,13),(151,13),(153,11),(156,11),(160,13),(168,10),(170,7),(174,7),(174,12),(169,17),(168,18),(159,18),(153,20),(147,21),(141,23),(133,24),(118,26),(99,28),(84,27)]],
    'horta-oeste':[
        [(0,2),(7,4),(34,19),(37,21),(39,22),(36,28),(30,29),(0,13)],
        [(49,33),(58,33),(58,30),(65,29),(66,38),(77,38),(78,35),(82,34),(84,36),(84,38),(88,38),(88,35),(92,34),(95,38),(100,38),(101,35),(107,33),(109,37),(106,42),(61,45),(48,40)],
        [(122,32),(128,29),(131,26),(135,25),(136,23),(143,21),(143,31),(124,37)]],
    'acesso-sul-oeste':[
        [(0,12),(7,13),(8,11),(12,11),(13,14),(15,17),(32,24),(33,21),(36,20),(39,22),(39,25),(56,33),(58,30),(61,29),(65,32),(68,35),(72,39),(72,43),(60,40),(2,18)],
        [(79,42),(84,44),(90,47),(90,44),(94,43),(96,45),(96,53),(79,47)]],
    'acesso-sul-leste':[
        [(0,36),(1,31),(23,19),(24,16),(28,15),(29,16),(42,10),(43,8),(47,8),(48,9),(63,2),(64,14),(48,20),(42,23),(29,29),(25,34),(4,45),(0,46)]],
    'solar-horta':[
        [(0,18),(8,22),(9,26),(8,28),(0,25)],
        [(9,27),(20,29),(26,28),(27,26),(32,26),(34,28),(35,34),(28,37),(21,37),(9,32)],
        [(69,30),(72,28),(76,29),(77,34),(73,36),(70,35)],
        [(86,22),(92,20),(97,17),(97,14),(100,13),(102,15),(107,9),(109,7),(113,5),(115,0),(115,9),(101,22),(100,27),(92,29),(86,27)]],
}
# Janelas abertas entre o toldo, a bancada e as colunas. O espaço negativo
# se conserva nas máscaras de oclusão mesmo quando os tecidos ondulam.
STALL_GAPS={
    'azul':[
        [(0,21),(4,24),(4,38),(0,42)],[(9,27),(16,31),(18,33),(10,37),(9,39)],
        [(52,28),(55,25),(54,35),(53,36)],[(0,47),(5,46),(14,50),(15,53),(0,55)],
        [(20,54),(30,51),(32,52),(28,57),(19,57)]],
    'verde':[
        [(0,22),(6,21),(7,34),(5,35),(2,35),(0,39)],[(13,28),(17,29),(14,31),(13,32)],
        [(48,35),(53,28),(54,27),(54,34),(51,36)],[(56,27),(59,24),(59,38),(57,38)],
        [(0,52),(5,54),(12,58),(17,59),(16,61),(0,60)]],
    'vermelha':[
        [(0,20),(1,21),(1,40),(0,41)],[(7,26),(11,27),(14,31),(8,32)],
        [(46,35),(49,31),(51,30),(51,37),(47,36)],
        [(0,51),(4,50),(4,54),(7,56),(18,59),(19,62),(0,62)],[(17,61),(20,58),(22,58),(23,61),(21,64)]],
    'dupla':[
        [(0,38),(2,39),(3,42),(3,58),(0,61)],[(6,50),(7,54),(13,57),(13,59),(7,59)],
        [(79,34),(82,32),(82,40),(80,42),(79,42)],[(85,30),(87,25),(88,25),(88,46),(86,47),(85,42)],
        [(0,72),(7,71),(13,73),(18,75),(24,76),(26,78),(27,80),(0,80)],
        [(29,78),(36,76),(38,76),(41,75),(42,77),(38,79),(29,81)],
        [(63,65),(69,63),(69,66),(64,67)]],
}


def areas(size,polygons):
    out=Image.new('1',size)
    brush=ImageDraw.Draw(out)
    for points in polygons:brush.polygon(points,fill=1)
    return np.asarray(out)


def separar(record,image):
    """Máscara estrutural, no registro do recorte original."""
    key=record['id'].split('-',1)[1]
    pixels=np.asarray(image)
    r,g,b=pixels[:,:,:3].astype(float).transpose(2,0,1)
    alpha=pixels[:,:,3]>0
    if record['tipo']=='banca':
        return alpha&~areas(image.size,STALL_GAPS[key])
    interior=areas(image.size,FENCES[key])
    # Retira folhas entre as tábuas. Pedras dos apoios podem ser cinzas,
    # e luz de sol pode clarear a borda do poste até amarelo.
    folhas=(g>r*.98)&(g>b*1.35)
    return alpha&interior&~folhas


def parte(image,mask):
    rgba=np.array(image)
    rgba[~mask]=0
    return Image.fromarray(rgba)


def exportar():
    original=json.loads((ROOT/'cidade-componentes-dados.js').read_text('utf8').split('const dados=')[1].split(';globalThis')[0])
    fontes={}
    itens=[]
    for r in original['catalogo']:
        if r['tipo'] not in ('banca','cerca'):continue
        page,u,v=r['atlas']
        if page not in fontes:fontes[page]=Image.open(OUT/f'pecas-{page}.webp').convert('RGBA')
        w,h=r['w'],r['h'];im=fontes[page].crop((u,v,u+w,v+h));pixels=np.asarray(im)
        mask=separar(r,im)
        assert mask.any(),r['id']
        estrutura=parte(im,mask)
        itens.append(('estruturas',r.copy(),estrutura))
        sobrando=(pixels[:,:,3]>0)&~mask
        red,green,blue=pixels[:,:,:3].astype(float).transpose(2,0,1)
        verde=sobrando&(green>=red*.89)&(green>blue*1.28)
        # Evitar separar buraquinhos de um mesmo tufo; apenas manchas com
        # conteúdo vegetal suficiente formam uma peça editável independente.
        k,labels=cv2.connectedComponents(cv2.dilate(verde.astype('uint8'),np.ones((3,5),np.uint8)))
        restos=sobrando.copy()
        itens_locais=[]
        for i in range(1,k):
            cluster=(labels==i)&verde
            if cluster.sum()<10:continue
            restos[cluster]=False
            itens_locais.append(('folhagem-baixa',cluster))
        if restos.any():itens_locais.append(('piso-pintado',restos))
        recuperada=np.array(estrutura)
        for i,(tipo,detail) in enumerate(itens_locais):
            camada=parte(im,detail);recuperada[detail]=np.asarray(camada)[detail]
            l,t,rr,b=camada.getbbox()
            nome=('Folhagem' if tipo=='folhagem-baixa' else 'Piso')+' · '+r['id'].replace('-',' ')
            item=dict(id=r['id']+'-'+tipo+'-'+str(i+1),tipo=tipo,nome=nome,grupo=r['id'],x=r['x']+l,y=r['y']+t,w=rr-l,h=b-t,pe=r['y']+b-1,profundidade=-11,enderecos=[])
            itens.append(('pecas',item,camada.crop((l,t,rr,b))))
        assert np.array_equal(recuperada[:,:,3],pixels[:,:,3]),r['id']
        assert np.array_equal(recuperada[pixels[:,:,3]>0],pixels[pixels[:,:,3]>0]),r['id']
    atlas=Image.new('RGBA',(1024,1024))
    u=v=linha=0;manifest={'estruturas':[],'pecas':[],'substitui':[]}
    for kind,item,im in sorted(itens,key=lambda i:-i[2].height):
        if u+im.width>atlas.width:u=0;v+=linha+1;linha=0
        assert v+im.height<=atlas.height
        atlas.paste(im,(u,v));item['atlas']=[0,u,v]
        manifest[kind].append(item)
        if kind=='estruturas':manifest['substitui'].append(item['id'])
        u+=im.width+1;linha=max(linha,im.height)
    atlas.crop((0,0,atlas.width,v+linha)).save(OUT/'detalhe-editavel-0.webp','WEBP',lossless=True,exact=True)
    (ROOT/'cidade-detalhes-editaveis.js').write_text('/* Gerado por detalhes_pintura.py */\nglobalThis.DetalhesEditaveis='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    return manifest


if __name__=='__main__':
    dados=exportar()
    print(len(dados['estruturas']),'estruturas,',len(dados['pecas']),'camadas independentes.')

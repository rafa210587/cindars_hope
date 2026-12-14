"""Separar peças da pintura do vale. Executar com uv run --with pillow --with opencv-python-headless."""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'arte/fazenda'
art = Image.open(ROOT / 'referencias/vale.webp').convert('RGB')

items = []


def piece(key, name, kind, px, py, rx, ry, polygon):
    items.append((key, name, kind, px, py, rx, ry, polygon))


def apple(key, x, y, w, h):
    # Silhueta do pomar com o tronco e as raízes explícitos.
    outline = [(-.10,-1),(.19,-.99),(.37,-.93),(.38,-.86),(.47,-.81),(.45,-.76),
               (.50,-.64),(.49,-.49),(.39,-.39),(.19,-.32),(.07,-.33),(.06,-.15),
               (.14,-.04),(.16,-.02),(.07,-.035),(.005,0),(-.04,-.04),(-.16,-.01),
               (-.08,-.15),(-.075,-.33),(-.25,-.32),(-.41,-.40),(-.50,-.52),
               (-.47,-.68),(-.42,-.76),(-.40,-.86),(-.26,-.90),(-.24,-.95)]
    piece('macieira-'+key,'Macieira · '+key,'arvore',x,y,5,2.8,[(round(x+a*w),round(y+b*h)) for a,b in outline])


apple('noroeste',451,440,64,70)
apple('nordeste',516,439,64,75)
apple('oeste',413,492,68,73)
apple('centro',482,490,64,75)
apple('sudeste',522,524,53,63)
apple('caminho-norte',481,331,68,68)
piece('pinheiro-leste','Pinheiro a leste do santuário','arvore',365,449,5,3,[(364,329),(371,346),(374,355),(371,355),(381,367),(377,369),(384,378),(380,381),(389,394),(384,396),(393,407),(389,409),(393,417),(387,425),(377,430),(369,430),(370,439),(375,447),(369,446),(365,449),(362,447),(355,449),(359,440),(359,430),(348,427),(339,425),(331,414),(337,405),(333,401),(342,389),(339,384),(348,375),(345,372),(355,356),(352,355)])
piece('pinheiro-oeste','Pinheiro a oeste do santuário','arvore',139,493,5,3,[(141,374),(146,391),(150,398),(147,400),(155,410),(152,413),(160,422),(157,425),(166,439),(159,440),(167,452),(163,455),(166,466),(158,473),(146,476),(145,483),(148,490),(140,488),(134,492),(135,484),(132,476),(119,473),(110,469),(106,461),(111,451),(107,447),(114,437),(111,433),(120,424),(116,419),(125,409),(122,405),(132,392)])
piece('arbusto-pomar','Arbusto junto à cerca do pomar','arbusto',449,374,4,2,[(431,370),(429,360),(432,350),(440,346),(444,339),(454,342),(460,339),(464,347),(469,349),(469,360),(467,367),(455,372),(450,375),(446,373),(437,374)])
piece('flores-santuario','Flores junto ao santuário','flores',326,485,0,0,[(303,482),(303,473),(308,470),(310,462),(317,459),(322,460),(327,455),(331,459),(340,459),(344,470),(340,479),(332,484),(324,483),(317,486)])
piece('flores-pomar','Flores entre as macieiras','flores',454,506,0,0,[(437,505),(438,498),(442,494),(444,487),(449,487),(455,479),(458,485),(465,485),(469,493),(468,502),(462,506),(452,508)])
piece('flores-pasto','Flores do pasto','flores',161,617,0,0,[(147,615),(145,606),(149,602),(154,599),(156,590),(164,591),(168,596),(174,596),(178,604),(171,610),(166,617),(159,619)])
piece('flores-cerca','Flores da cerca do pasto','flores',300,611,0,0,[(286,610),(285,604),(289,601),(291,591),(297,590),(300,585),(305,588),(311,587),(313,597),(315,603),(308,609),(303,612),(296,614)])
piece('pedra-pasto','Pedra do pasto','rocha',229,708,12,5,[(217,690),(225,686),(233,686),(241,691),(243,698),(241,705),(234,711),(216,709),(213,705),(212,696)])
piece('cogumelos-cerca','Cogumelos da cerca','flores',266,701,0,0,[(254,698),(255,693),(257,691),(258,686),(262,682),(267,683),(269,687),(273,687),(276,692),(276,698),(273,700),(268,699),(264,702),(262,698),(258,701)])
piece('toco-fonte','Toco na trilha da fonte','toco',198,500,8,4,[(186,481),(193,477),(202,477),(209,481),(211,485),(206,489),(206,494),(211,499),(207,501),(201,497),(197,502),(194,499),(188,502),(188,497),(182,501),(181,497),(186,489)])
piece('toco-curral','Toco no curral','toco',381,693,6,3,[(375,679),(380,675),(387,675),(391,679),(391,683),(387,684),(387,688),(392,692),(387,693),(383,690),(379,693),(375,695),(375,690),(371,694),(370,692),(374,683)])


def barrel(key, name, x, y, w, h):
    outline=[(-.5,-.81),(-.4,-.93),(-.08,-1),(.26,-.96),(.47,-.84),(.49,-.6),(.45,-.27),(.32,-.08),(.03,0),(-.34,-.06),(-.47,-.26)]
    piece(key,name,'barril',x,y,w*.32,h*.13,[(round(x+a*w),round(y+b*h)) for a,b in outline])


barrel('barril-fonte','Barril da fonte',286,472,17,25)
barrel('barril-porteira','Barril da porteira',419,648,18,23)
piece('toco-macieiras','Toco das macieiras','toco',510,528,5,3,[(501,517),(505,513),(512,512),(517,516),(516,521),(513,523),(516,528),(513,530),(508,527),(504,530),(503,526),(500,527)])
barrel('barril-galinheiro','Barril junto ao galinheiro',580,748,18,22)
barrel('barril-celeiro','Barril junto ao celeiro',658,750,17,22)
inicio_das_bordas=len(items)
piece('rocha-curva-curral','Rocha na curva do curral','rocha',418,767,11,4,[(405,759),(407,748),(413,742),(418,740),(424,742),(429,746),(432,753),(433,759),(436,761),(436,765),(431,767),(425,767),(422,770),(416,770),(412,767),(408,768),(405,765)])
piece('pedra-musgo-curral','Pedra com musgo na trilha do curral','rocha',393,775,8,3.5,[(383,768),(385,762),(389,758),(396,756),(400,757),(404,761),(403,770),(400,775),(396,777),(392,775),(388,778),(384,776),(381,776),(381,772)])
piece('rocha-beira-ponte','Pedra da margem norte da ponte','rocha',1346,421,7,3,[(1334,413),(1337,409),(1345,406),(1351,407),(1355,409),(1355,416),(1350,422),(1344,425),(1338,425),(1333,421)])
piece('rocha-junto-juncos','Rocha perto dos juncos','rocha',1351,371,9,3.6,[(1340,360),(1346,354),(1353,351),(1358,353),(1363,356),(1364,363),(1362,367),(1358,371),(1349,373),(1343,371),(1337,368)])
piece('pinheiro-trilha-rio','Pinheiro da trilha do rio','arvore',1395,369,5,2.8,[(1394,261),(1397,268),(1400,274),(1404,282),(1402,282),(1407,289),(1408,293),(1406,293),(1413,300),(1412,303),(1416,306),(1414,307),(1420,315),(1419,318),(1423,323),(1421,324),(1425,329),(1423,332),(1427,339),(1423,344),(1419,344),(1417,351),(1411,351),(1407,354),(1400,353),(1399,360),(1405,366),(1403,368),(1398,367),(1395,370),(1392,368),(1386,370),(1386,367),(1390,362),(1390,354),(1384,353),(1380,355),(1379,351),(1372,352),(1371,348),(1366,349),(1367,341),(1365,340),(1371,333),(1368,332),(1372,325),(1371,323),(1375,317),(1373,318),(1378,311),(1375,311),(1380,304),(1378,304),(1383,297),(1381,297),(1387,289),(1383,289),(1387,283),(1386,283),(1390,275),(1388,275),(1392,268)])
piece('arvore-marco-estrada','Árvore junto ao marco da estrada','arvore',1430,418,4,2.2,[(1432,334),(1434,340),(1436,344),(1438,342),(1440,348),(1439,351),(1443,358),(1442,358),(1446,365),(1444,366),(1447,372),(1446,374),(1450,378),(1447,381),(1449,386),(1446,390),(1442,389),(1440,394),(1435,395),(1434,401),(1434,409),(1439,415),(1437,418),(1433,416),(1430,420),(1429,417),(1423,419),(1424,416),(1427,411),(1428,401),(1427,396),(1420,395),(1418,397),(1416,393),(1412,394),(1409,390),(1411,385),(1408,385),(1411,380),(1409,379),(1415,373),(1411,373),(1415,369),(1413,367),(1418,361),(1416,360),(1421,354),(1419,354),(1423,350),(1422,348),(1427,342),(1425,341)])
# Duas áreas de relva sem objetos servem de doadoras; preservar detalhe local e luz
# sem esticar uma amostra única sobre o antigo objeto.
background = Image.new('RGBA', art.size)
grass = np.array(art.crop((252,612,300,651)), dtype=np.float32)
image = np.array(art)
atlas = Image.new('RGBA',(512,512))
data = []
ax = ay = line = 0
for index,(key,name,kind,px,py,rx,ry,poly) in enumerate(items):
    m = Image.new('L',art.size); ImageDraw.Draw(m).polygon(poly,fill=255)
    left,top,right,bottom=m.getbbox(); l,t,r,b=left-3,top-3,right+3,bottom+3
    rough=np.array(m.crop((l,t,r,b)))
    k=np.ones((3,3),np.uint8)
    g=np.where(cv2.dilate(rough,k)==255,cv2.GC_PR_BGD,cv2.GC_BGD).astype(np.uint8)
    g[rough>0]=cv2.GC_PR_FGD
    g[cv2.erode(rough,k,iterations=2)>0]=cv2.GC_FGD
    crop=image[t:b,l:r].copy()
    cv2.setRNGSeed(index)
    cv2.grabCut(crop,g,None,np.zeros((1,65),float),np.zeros((1,65),float),4,cv2.GC_INIT_WITH_MASK)
    a=np.where((g==cv2.GC_PR_FGD)|(g==cv2.GC_FGD),255,0).astype('uint8')
    sprite=Image.fromarray(crop).convert('RGBA');sprite.putalpha(Image.fromarray(a))
    w,h=sprite.size
    if ax+w>512: ax=0;ay+=line+2;line=0
    assert ay+h<=512
    atlas.paste(sprite,(ax,ay))
    # Seleção pelo contorno efetivo do atlas, inclusive entre ramos.
    contours,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    outlines=[cv2.approxPolyDP(c,.75,True).reshape(-1,2).tolist() for c in contours if cv2.contourArea(c)>2]
    data.append(dict(id=key,nome=name,tipo=kind,x=l,y=t,w=w,h=h,pe=py,cx=px-l,rx=rx,ry=ry,u=ax,v=ay,contornos=outlines))
    ax+=w+2;line=max(line,h)
    iy,ix=np.indices((h,w))
    tex=grass[(iy+index*7)%len(grass),(ix+index*11)%grass.shape[1]]
    outer=(cv2.dilate(a,k,iterations=2)>0)&(a==0)
    local=np.percentile(crop[outer],65,axis=0)
    adjusted=np.clip(tex + np.clip(local-np.median(grass,axis=(0,1)),-12,16),0,255).astype('uint8')
    if index>=inicio_das_bordas:
        # Na margem a relva encontra juncos e a estrada. A cor do terreno segue
        # as bordas locais; a amostra de pasto só repõe a granulação da pintura.
        pad=9
        area=image[t-pad:b+pad,l-pad:r+pad].copy()
        cover=np.zeros(area.shape[:2],np.uint8)
        cover[pad:pad+h,pad:pad+w]=rough
        cover=cv2.dilate(cover,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
        base=cv2.inpaint(area,cover,5,cv2.INPAINT_TELEA).astype(np.float32)
        fy,fx=np.indices(cover.shape)
        granulado=grass-cv2.GaussianBlur(grass,(7,7),1.8)
        detalhe=granulado[(fy+7*index)%len(grass),(fx+11*index)%grass.shape[1]]
        cor=np.clip(base+detalhe*.9,0,255).astype('uint8')
        patch=Image.fromarray(cor).convert('RGBA')
        patch.putalpha(Image.fromarray(cv2.GaussianBlur(cover,(5,5),.8)))
        background.alpha_composite(patch,(l-pad,t-pad))
    elif kind=='arvore':
        # A pintura inclui sombra projetada e raízes nas margens do recorte.
        # Reconstruir também essa área, mantendo o contorno do sprite independente.
        pad=8
        fw,fh=w+2*pad,h+2*pad
        cover=np.zeros((fh,fw),np.uint8)
        cover[pad:pad+h,pad:pad+w]=a
        cover=cv2.dilate(cover,np.ones((7,7),np.uint8))
        cx,cy=px-l+pad,py-t+pad
        if key.startswith('macieira'):
            cv2.ellipse(cover,(cx,cy-round(h*.50)),(round(w*.54),round(h*.24)),0,0,360,255,-1)
            cv2.ellipse(cover,(cx+2,cy-round(h*.26)),(round(w*.43),round(h*.22)),0,0,360,255,-1)
        cv2.ellipse(cover,(cx+1,cy-1),(round(w*.24),round(h*.11)),0,0,360,255,-1)
        cover=cv2.GaussianBlur(cover,(5,5),.95)
        fy,fx=np.indices((fh,fw))
        tex=grass[(fy+index*7)%grass.shape[0],(fx+index*11)%grass.shape[1]]
        adjusted=np.clip(tex+np.clip(local-np.median(grass,axis=(0,1)),-12,16),0,255).astype('uint8')
        patch=Image.fromarray(adjusted).convert('RGBA');patch.putalpha(Image.fromarray(cover))
        background.alpha_composite(patch,(l-pad,t-pad))
    else:
        patch=Image.fromarray(adjusted).convert('RGBA');patch.putalpha(Image.fromarray(a))
        background.alpha_composite(patch,(l,t))

atlas.crop((0,0,512,ay+line)).save(DEST/'pecas.png',optimize=True)
# Manter as coordenadas do atlas após remover apenas as margens vazias finais.

background.save(DEST/'chao-sob-pecas.png',optimize=True)
(ROOT/'fazenda-componentes-dados.js').write_text(
    '/* Gerado por ferramentas/fazenda/extrair.py. */\n'+
    'globalThis.FazendaComponentesDados='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+
    ';\nif(typeof module!=="undefined")module.exports=globalThis.FazendaComponentesDados;\n',encoding='utf-8')

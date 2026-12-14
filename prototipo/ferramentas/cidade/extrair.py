"""Extrai camadas de cidade.webp. Executar com uv run --with pillow --with numpy --with opencv-python-headless python <este arquivo>."""
from pathlib import Path
import json
from math import ceil,sin,cos,pi
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2
cv2.setNumThreads(1)
cv2.setRNGSeed(119)

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
OUT=ROOT/'arte'/'cidade'
OUT.mkdir(parents=True,exist_ok=True)
source=Image.open(ROOT/'referencias'/'cidade.webp').convert('RGB')
W,H=source.size
assert (W,H)==(1250,833)
raw=json.loads((HERE/'contornos.json').read_text(encoding='utf8'))
objects=[]
def component(key,kind,foot,shapes,material='grama',parent=None,addresses=(),priority=5):
    mask=Image.new('L',source.size);draw=ImageDraw.Draw(mask)
    for shape in shapes: draw.polygon([tuple(p) for p in shape],fill=255)
    box=mask.getbbox()
    if box:objects.append(dict(id=key,tipo=kind,pe=foot,mask=mask.crop(box),box=box,material=material,pai=parent,enderecos=list(addresses),priority=priority))
def polygon(key,kind,points,foot=None,**options):
    component(key,kind,max(y for x,y in points) if foot is None else foot,[points],**options)
def line(key,kind,coords,height,material='grama',**options):
    # Cada tramo forma uma peça contínua acima do seu apoio.
    pts=coords+[(x,y-height) for x,y in reversed(coords)]
    polygon(key,kind,pts,material=material,**options)
def ellipse(key,kind,box,material='grama',**options):
    from math import sin,cos,pi
    l,t,r,b=box
    pts=[(round((l+r+(r-l)*cos(i*pi/16))/2),round((b+t+(b-t)*sin(i*pi/16))/2)) for i in range(32)]
    polygon(key,kind,pts,foot=b,material=material,**options)

# Objetos de grande escala que ficam atrás dos elementos individuais.
river=[(95,56),(116,55),(116,85),(94,113),(75,144),(67,180),(64,216),(72,240),(63,282),(52,313),(50,331),(41,365),(61,400),(64,429),(84,454),(95,483),(83,492),(61,474),(42,447),(38,405),(28,372),(30,340),(35,310),(35,283),(40,254),(35,229),(43,191),(40,167),(48,132),(65,102),(83,75)]
polygon('agua-rio-oeste','agua',river,foot=-22,priority=0)
lake=[(0,470),(37,467),(58,485),(86,487),(105,472),(129,471),(153,493),(183,501),(209,516),(226,538),(252,554),(277,567),(309,571),(339,566),(360,582),(368,609),(351,632),(336,647),(314,672),(282,680),(252,695),(219,709),(167,713),(130,705),(93,690),(58,677),(18,657),(0,650)]
polygon('agua-lago-do-moinho','agua',lake,foot=-21,priority=0)
for key,pts in [('alta',[(94,62),(116,62),(111,96),(81,114),(79,103)]),('do-templo',[(39,228),(67,221),(70,249),(59,297),(53,310),(36,303)]),('do-moinho',[(38,449),(81,446),(97,475),(84,496),(44,483)])]:
    polygon('queda-'+key,'cascata',pts,foot=-19,material='agua',priority=2)
# Maciços de vegetação e rocha nas bordas conservam o recorte completo até o último pixel.
from bosques import AREAS
for i,pts in enumerate(AREAS,1):
    # A divisão em maciços evita vincular todas as árvores de uma borda a uma única peça.
    region=Image.new('L',(W,H));ImageDraw.Draw(region).polygon(pts,fill=255)
    l,t,r,b=region.getbbox()
    for j,x in enumerate(range(l,r,104)):
        box=(x,t,min(x+104,r),b);part=region.crop(box);bb=part.getbbox()
        if not bb:continue
        bb=(x+bb[0],t+bb[1],x+bb[2],t+bb[3])
        objects.append(dict(id=f'bosque-{i}-{j+1}',tipo='bosque',pe=-12,mask=region.crop(bb),box=bb,material='grama',pai=None,enderecos=[],priority=1))

# Cercas, caminhos elevados e muralhas são separados por pano e pelas passagens.
profiles=json.loads((HERE/'perfis-barreiras.json').read_text(encoding='utf8'))
for key,(height,points) in profiles.items():
    if key.startswith('muralha-'):line(key,'muro',points,height,priority=3)

def streetlamp(key,x,y,h,w=12):
    top=y-h
    pts=[(x-2,top),(x,top-4),(x+2,top),(x+w//2,top+4),(x+w//2-1,top+10),(x+2,top+14),(x+2,y-7),(x+5,y-3),(x+5,y),(x-5,y),(x-5,y-3),(x-2,y-7),(x-2,top+14),(x-w//2,top+10),(x-w//2,top+4)]
    polygon('poste-'+key,'poste',pts,material='pedra',priority=16)
for i,(x,y,h) in enumerate([(170,223,24),(372,256,27),(522,254,27),(580,246,53),(678,246,53),(743,249,47),(865,281,23),(940,293,26),(778,405,47),(496,455,54),(328,468,61),(565,409,41),(704,385,32),(317,373,42),(291,440,48),(1218,518,33),(1086,645,26),(696,739,26),(554,731,28),(578,786,20),(676,786,20)]):
    streetlamp(str(i+1),x,y,h)
# Ilhas da praça e mobiliário de jardim.
for key,pts in [
 ('oeste-norte',[(525,349),(536,321),(563,309),(586,299),(608,295),(611,309),(585,315),(561,328),(555,350),(539,356)]),
 ('leste-norte',[(663,294),(702,298),(729,314),(745,342),(742,355),(726,358),(716,333),(694,318),(670,311)]),
 ('oeste-sul',[(523,365),(544,362),(550,378),(560,399),(578,406),(614,414),(615,442),(608,452),(576,449),(552,440),(533,428),(521,412)]),
 ('leste-sul',[(650,415),(678,406),(708,392),(721,367),(743,363),(746,376),(741,405),(726,426),(699,440),(660,454),(649,450)]),
 ('entrada-oeste',[(567,243),(576,206),(590,204),(609,202),(603,249),(599,255),(568,253)]),
 ('entrada-leste',[(649,209),(665,203),(672,202),(683,236),(684,251),(677,255),(650,254)])]:
    polygon('canteiro-'+key,'canteiro',pts,material='pedra',priority=5)
# Fazendas urbanas e recintos: trechos da cerca retêm os vão de entrada.
for key,(height,points) in profiles.items():
    if key.startswith('cerca-'):line(key,'cerca',points,height,priority=7)
# Ancoragens de outros distritos e arredores.
for key,kind,pts,mat in [
 ('mina-norte','portal',[(602,0),(662,0),(663,58),(647,65),(610,64),(599,58)],'rocha'),
 ('portao-sul','predio',[(550,690),(574,680),(577,660),(605,665),(611,693),(645,693),(650,666),(677,662),(683,684),(703,682),(705,724),(680,737),(648,735),(641,731),(602,733),(582,741),(555,732)],'terra'),
 ('ruina-do-santuario','ruina',[(97,192),(105,122),(114,109),(124,116),(123,170),(134,160),(141,94),(153,79),(165,81),(162,145),(171,138),(173,65),(187,48),(210,48),(219,57),(213,84),(209,113),(217,138),(228,138),(230,72),(240,57),(248,62),(247,111),(260,95),(266,96),(263,162),(243,178),(235,203),(198,207),(194,196),(153,183),(130,197)],'grama'),
 ('tenda-violeta','tenda',[(1102,177),(1113,168),(1123,137),(1139,145),(1167,150),(1181,125),(1185,155),(1206,180),(1204,210),(1231,202),(1237,221),(1236,250),(1211,266),(1176,276),(1153,250),(1127,241),(1103,219)],'grama'),
 ('cortume','predio',[(969,486),(1028,460),(1047,472),(1045,527),(1028,541),(1002,540),(979,532)],'terra'),
 ('abrigo-do-curral','predio',[(1084,516),(1102,494),(1119,483),(1145,511),(1148,543),(1136,559),(1095,553),(1082,546)],'grama'),
 ('ponte-das-ruinas','ponte',[(35,197),(58,188),(80,188),(98,194),(99,216),(95,221),(88,214),(60,207),(44,216),(38,218)],'agua'),
 ('ponte-do-rio','ponte',[(11,426),(40,413),(93,408),(124,415),(132,437),(132,444),(111,439),(73,439),(39,447),(17,453)],'agua'),
 ('cais-do-moinho','cais',[(125,550),(195,527),(221,520),(224,555),(215,572),(219,595),(250,606),(261,601),(260,630),(224,651),(176,619),(152,603),(128,603)],'agua'),
 ('barco-de-pesca','barco',[(109,602),(119,593),(136,590),(152,600),(159,617),(151,628),(135,627),(116,617)],'agua'),
 ('poco-do-curral','poco',[(1032,635),(1037,622),(1056,619),(1075,625),(1080,643),(1069,654),(1046,657),(1035,648)],'grama'),
 ('quadro-da-camara','placa',[(699,185),(704,173),(734,171),(740,182),(737,215),(726,222),(722,205),(708,206),(707,216),(700,214)],'pedra'),
 ('lenha-da-forja','estoque',[(942,287),(959,280),(977,269),(991,275),(989,301),(962,311),(943,310)],'terra'),
 ('carroca-da-forja','carroca',[(940,389),(960,375),(977,382),(986,397),(980,417),(955,422),(937,411)],'terra'),
 ('varal-do-solar','varal',[(773,559),(796,562),(838,548),(842,556),(839,580),(809,582),(780,583)],'grama'),
 ('jardim-de-girassois','cultivo',[(452,640),(477,617),(515,617),(540,628),(538,653),(519,663),(468,660)],'terra'),
 ('jardim-do-solar','cultivo',[(776,480),(809,466),(849,475),(841,508),(820,521),(782,521)],'terra')]:
    polygon(key,kind,pts,material=mat,priority=8)
# Torres, fachadas e dependências. Os 24 destinos mantêm sua identidade de porta.
owners={ 'camara':['Chamber','Registry','Prison'],'padaria':['Bakery'],'alquimia':['AlchemyLab'],'ferraria':['Blacksmith','Workshop'],'peixaria':['Fishery'],'pip':['Pip'],'tovin':['Tovin'],'solar':['Manor','Residential_4'],'dagna':['Dagna','Residential_3'],'residencia-1':['Residential_1'],'residencia-2':['Residential_2'],'templo':['Temple','Archive'],'taverna':['Inn','CarvalhoTorto'],'mercado':['MarketHall'],'portao-sul':['GateKeeper'],'cortume':['Tannery'],'abrigo-do-curral':['AnimalYard']}
counter=0
for key,foot,poly in raw['silhouettes']:
    if key=='residencia':counter+=1;key+=f'-{counter}'
    if key=='fonte':
        polygon('fonte-central','fonte',[(587,344),(595,336),(611,328),(623,325),(625,315),(625,293),(623,280),(622,273),(617,268),(614,260),(615,252),(619,246),(621,236),(624,234),(626,243),(623,251),(621,257),(621,261),(627,267),(628,258),(632,253),(637,253),(642,257),(643,265),(647,268),(651,277),(651,299),(649,314),(644,324),(654,328),(670,334),(678,344),(681,355),(674,369),(660,379),(641,389),(622,389),(605,385),(592,375),(586,364),(584,352)],foot,material='pedra',priority=10)
    elif key=='pinho':polygon('arvore-da-praca','arvore',poly,foot)
    else:
        if key=='templo':
            poly=[(387,10),(397,9),(400,3),(402,8),(410,10),(410,27),(416,43),(418,46),(418,52),(424,58),(424,64),(434,81),(441,77),(444,76),(449,80),(453,87),(461,99),(472,111),(476,114),(476,124),(473,127),(474,139),(478,144),(483,146),(484,155),(486,164),(486,203),(481,207),(470,209),(465,216),(448,216),(442,215),(437,221),(435,225),(371,225),(366,219),(354,216),(342,216),(324,212),(307,209),(294,204),(289,198),(289,177),(288,165),(287,152),(284,148),(281,139),(281,132),(285,126),(291,117),(299,105),(305,98),(313,88),(322,76),(331,67),(335,64),(342,68),(355,74),(371,78),(374,70),(375,58),(378,53),(377,43),(379,34),(382,33),(383,49),(386,47),(385,29),(386,18)]
        if key=='barraca':key='mercado'
        if key=='peixaria':foot=591
        polygon('predio-'+key,'predio',poly,foot,material='terra',addresses=owners[key],priority=10)
for obj in objects:
    if obj['id'] in owners:obj['enderecos']=owners[obj['id']]
for m in raw['stalls']:component('banca-'+m['name'],'banca',m['foot'],m['parts'],material='terra',priority=13)
for ident,label,x,y,w,h,*_ in raw['doors']:
    parent=next(o for o in objects if ident in o['enderecos'])
    key=parent['id']
    pts=[(x,y+h),(x,y+5),(x+3,y+1),(x+w-3,y+1),(x+w-1,y+5),(x+w-1,y+h)]
    polygon('porta-'+ident,'porta',pts,foot=parent['pe']+.1,material='madeira',parent=key,addresses=[ident],priority=25)

# Silhuetas de árvores contínuas, mais altas na mata e estreitas junto às fachadas.
def tree(key,x,y,w,h):
    shape=[(.5,0),(.64,.22),(.60,.24),(.76,.37),(.69,.4),(.86,.54),(.79,.58),(.97,.73),(.90,.84),(.69,.88),(.55,.86),(.55,.99),(.44,1),(.43,.86),(.25,.92),(.08,.86),(.02,.75),(.12,.64),(.07,.59),(.23,.45),(.19,.38),(.34,.26),(.30,.23)]
    pts=[(round(x+(u-.5)*w),round(y-(1-v)*h)) for u,v in shape]
    polygon('arvore-'+key,'arvore',pts,priority=6)
for i,(x,y,w,h) in enumerate(raw['crowns']):tree(f'urbana-{i+1}',x,y,w,h)
for i,(x,y,w,h) in enumerate([
 (52,74,29,61),(135,82,31,66),(233,54,36,67),(276,50,40,70),(341,43,35,65),(450,49,26,53),(486,98,39,80),(550,63,30,56),(713,76,33,71),(807,50,32,73),(990,95,42,75),(1036,132,38,63),(1083,85,37,70),(1163,98,36,64),(1210,141,40,78),(1219,272,38,61),
 (18,225,36,63),(18,325,40,75),(12,399,35,58),(164,446,31,48),(401,492,28,47),(967,480,26,41),(1053,548,26,54),(1212,445,36,59),(1220,492,33,52),(1144,648,27,47),
 (91,747,41,67),(152,757,37,59),(201,758,38,69),(319,747,43,65),(368,782,43,74),(424,732,37,67),(493,771,36,67),(552,754,38,58),(867,767,39,57),(963,752,33,62),(1054,748,44,70),(1131,705,36,60),(1196,721,36,72)]):
    tree(f'bosque-{i+1}',x,y,w,h)
# Detalhes separáveis nos limites e na praça.
for i,(x,y,w,h) in enumerate([(92,41,57,64),(167,42,34,55),(460,70,43,37),(517,31,50,44),(689,53,34,41),(757,46,31,38),(1028,56,53,48),(1113,34,43,51),(1176,46,48,64),(23,726,38,55),(163,782,44,53),(320,714,37,41),(392,755,42,55),(467,815,54,60),(982,790,60,74),(1186,723,46,67),(1225,681,42,65)]):
    polygon(f'rocha-{i+1}','rocha',[(x-w//2,y),(x-w//2+2,y-h//2),(x-w//4,y-h+5),(x,y-h),(x+w//3,y-h+6),(x+w//2,y-h//2),(x+w//2-2,y-3),(x,y+2)],priority=4)
# Silhuetas dos habitantes pintados, com a sombra curta das botas.
# Cada origem é o canto da janela de inspeção, não a posição aproximada dos pés.
figures=[
 (2,673,367,[(3,15),(4,11),(7,8),(11,8),(15,11),(15,14),(13,17),(15,19),(16,25),(15,27),(14,27),(15,33),(13,35),(3,35),(3,33),(4,27),(2,26),(3,20),(5,17)]),
 (3,689,336,[(9,10),(10,7),(14,5),(18,5),(21,8),(22,12),(20,15),(22,17),(24,22),(24,24),(22,25),(22,29),(20,34),(17,35),(10,33),(7,32),(8,29),(11,27),(11,24),(9,23),(9,19),(12,15)]),
 (4,542,212,[(7,5),(9,2),(15,2),(18,5),(18,9),(16,12),(18,13),(19,18),(18,21),(17,22),(18,28),(15,29),(6,29),(5,28),(6,22),(5,20),(5,16),(8,12)]),
 (5,630,576,[(11,10),(14,8),(15,5),(18,4),(21,5),(23,8),(25,10),(25,12),(22,14),(21,16),(24,19),(26,25),(25,27),(23,27),(23,30),(25,33),(24,35),(13,35),(11,33),(13,29),(13,27),(10,27),(10,24),(12,19),(14,16),(13,13),(11,13)]),
 (6,627,709,[(9,8),(12,7),(12,4),(15,2),(18,3),(20,7),(22,8),(22,11),(20,12),(19,15),(21,17),(23,23),(23,25),(21,26),(21,30),(23,32),(21,35),(8,35),(7,33),(9,29),(9,26),(7,26),(7,23),(8,18),(11,14),(10,12),(8,11)]),
 (8,153,547,[(8,12),(9,9),(13,8),(17,9),(20,12),(21,14),(19,15),(19,18),(21,20),(23,25),(22,28),(20,28),(20,32),(21,34),(20,36),(8,36),(7,34),(9,30),(8,26),(7,25),(8,20),(10,18),(10,15)]),
 (9,708,197,[(8,2),(10,0),(16,0),(19,2),(19,7),(17,9),(19,11),(20,17),(18,18),(18,21),(20,23),(19,25),(7,25),(6,23),(8,20),(8,17),(7,17),(7,12),(9,9)]),
 (10,972,199,[(7,2),(8,-2),(12,-4),(17,-3),(19,0),(19,4),(18,6),(20,9),(20,14),(19,15),(19,18),(20,20),(18,23),(7,23),(6,21),(8,17),(8,14),(6,13),(7,8),(9,5)]),
 (11,1074,617,[(8,10),(11,9),(12,7),(16,7),(17,9),(20,10),(20,12),(18,13),(18,16),(20,19),(19,22),(18,23),(19,27),(19,31),(10,33),(8,31),(9,27),(9,23),(8,22),(8,18),(10,16),(10,13),(8,12)])]
for number,x,y,shape in figures:
    polygon(f'figura-{number}','figurante',[(x+u,y+v) for u,v in shape],material='terra',priority=30)
streetlamp('pousada',225,425,61)
for i,(x,y,w,h) in enumerate([(577,157,15,28),(681,158,16,31),(551,315,17,33),(716,315,15,35),(586,728,16,39),(669,728,16,39)]):
    polygon(f'estandarte-{i+1}','bandeira',[(x-w//2,y-h),(x+w//2,y-h),(x+w//2-1,y-7),(x,y),(x-w//2+1,y-6)],material='pedra',priority=16)
for i,(x,y,w,h) in enumerate([(80,621,12,10),(68,628,12,9),(99,647,9,7),(1039,539,18,15),(1071,586,18,13),(1100,602,18,13),(1170,572,24,18)]):
    ellipse(f'animal-{i+1}','animal',(x-w//2,y-h,x+w//2,y),material='agua' if i<3 else 'grama',priority=17)

# Degraus e os ornamentos que passam do contorno principal pertencem à sede.
for key,pai,cx,cy,rx,ry,shear in [
        ('relogio-camara','predio-camara',871.5,124.5,13,13,0),
        ('roda-peixaria','predio-peixaria',302,577,19,23,-.15)]:
    host=next(o for o in objects if o['id']==pai)
    shape=[]
    for i in range(64):
        u=rx*cos(i*pi/32);v=ry*sin(i*pi/32)
        shape.append((round(cx+u+shear*v),round(cy+v)))
    polygon(key,'mecanismo',shape,foot=host['pe']+.2,parent=pai,material='madeira',priority=26)
polygon('escada-do-templo','escada',[(372,211),(431,211),(438,237),(433,243),(370,243),(367,237)],foot=244,parent='predio-templo',material='pedra',priority=12)
polygon('letreiro-da-pousada','placa',[(232,301),(246,298),(259,304),(259,327),(246,334),(238,333),(235,351),(230,351)],foot=377,parent='predio-taverna',material='terra',priority=13)
# Protege as extremidades ornamentais e os pixels anti-aliased da borda. As
# formas originais foram traçadas para oclusão apenas e não incluíam beirais.
for o in objects:
    if o['tipo'] not in ('predio','banca','fonte','ruina','tenda'):continue
    l,t,r,b=o['box'];radius=5 if o['tipo']=='predio' else 2
    L,T,R,B=max(0,l-radius),max(0,t-radius),min(W,r+radius),min(H,b+radius)
    padded=np.zeros((B-T,R-L),np.uint8)
    padded[t-T:b-T,l-L:r-L]=np.array(o['mask'])
    el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(radius*2+1,radius*2+1))
    if o['id']=='predio-templo':
        inner=cv2.erode(padded,np.ones((9,9),np.uint8))
        loose=cv2.dilate(padded,el)
        g=np.where(loose,cv2.GC_PR_BGD,cv2.GC_BGD).astype('uint8')
        g[padded>0]=cv2.GC_PR_FGD;g[inner>0]=cv2.GC_FGD
        crop=np.asarray(source)[T:B,L:R].copy()
        # As copas verdes e a alvenaria do fundo estão coladas às águas azuis do telhado.
        r0,g0,b0=crop.astype(float).transpose(2,0,1)
        g[(g0>r0*1.08)&(g0>b0*1.30)&(inner==0)]=cv2.GC_BGD
        cv2.grabCut(crop,g,None,np.zeros((1,65),float),np.zeros((1,65),float),5,cv2.GC_INIT_WITH_MASK)
        padded=np.where((g==1)|(g==3),255,0).astype(np.uint8)
        # Pedra cinza e galhos tangentes não pertencem ao beiral azul.
        roof=[(66,334),(72,331),(82,325),(92,320),(104,309),(119,298),(129,288)]
        for ya in range(66,130):
            outside=round(np.interp(ya,[v[0] for v in roof],[v[1] for v in roof]))
            if T<=ya<B:padded[ya-T,:max(0,outside-L)]=0
    else:padded=cv2.dilate(padded,el)
    o.update(box=(L,T,R,B),mask=Image.fromarray(padded))
# Uma coordenada da arte pertence a uma única peça visível. As peças associadas
# recebem preenchimento local atrás das portas para a folha poder abrir sozinha.
ids=[o['id'] for o in objects]
assert len(set(ids))==len(ids)
by_id={o['id']:o for o in objects}
labels=np.full((H,W),-1,dtype=np.int32)
for index in sorted(range(len(objects)),key=lambda i:(objects[i]['priority'],objects[i]['pe'])):
    o=objects[index];l,t,r,b=o['box']
    view=labels[t:b,l:r];view[np.asarray(o['mask'])>0]=index
rgb=np.asarray(source)
rng=np.random.default_rng(47)
# Preenchimento de lacunas com amostras reais e vizinhas. Compara cor e
# altitude no enquadramento, preservando a transição entre mata, muro e praça.
terrain=rgb.copy()
def restauro(image,mask,context):
    binary=mask.astype('uint8')*255
    n=int(mask.sum())
    if not n:return image
    if n<1250:
        # Para figuras, folhas e acessórios, continua a textura que toca o recorte.
        return cv2.inpaint(image,binary,3,cv2.INPAINT_TELEA)
    h,w=binary.shape
    scale=max(2,min(7,int(n**.5/28)))
    dims=(max(4,w//scale),max(4,h//scale))
    small=cv2.resize(image,dims,interpolation=cv2.INTER_AREA)
    smallmask=cv2.resize(binary,dims,interpolation=cv2.INTER_AREA)
    smallmask=cv2.dilate((smallmask>0).astype('uint8')*255,np.ones((3,3),np.uint8))
    if np.all(smallmask):return cv2.inpaint(image,binary,3,cv2.INPAINT_TELEA)
    guide=cv2.resize(cv2.inpaint(small,smallmask,6,cv2.INPAINT_TELEA),(w,h))
    radius=9 if n>2200 else 5
    kernel=np.ones((2*radius+1,2*radius+1),np.uint8)
    eligible=cv2.erode((~mask&context).astype(np.uint8),kernel)
    eligible[:radius]=eligible[-radius:]=0;eligible[:,:radius]=eligible[:,-radius:]=0
    sy,sx=np.where(eligible[::3,::3]);sy*=3;sx*=3
    if len(sy)<12:
        eligible=cv2.erode((~mask).astype(np.uint8),kernel)
        eligible[:radius]=eligible[-radius:]=0;eligible[:,:radius]=eligible[:,-radius:]=0
        sy,sx=np.where(eligible[::3,::3]);sy*=3;sx*=3
    if len(sx)<4:return cv2.inpaint(image,binary,4,cv2.INPAINT_TELEA)
    mean=cv2.blur(image,(radius*2+1,radius*2+1))
    colors=mean[sy,sx].astype(float)
    # Janela de cosseno sobreposta elimina juntas, grades e repetição periódica.
    axis=np.hanning(radius*2+3)[1:-1]
    weight=(axis[:,None]*axis[None,:]).astype(np.float32)
    total=np.zeros((h,w,3),np.float32);weights=np.zeros((h,w),np.float32)
    for yy in range(0,h,radius):
        for xx in range(0,w,radius):
            x1=max(0,xx-radius);x2=min(w,xx+radius+1);y1=max(0,yy-radius);y2=min(h,yy+radius+1)
            if not mask[y1:y2,x1:x2].any():continue
            # A vegetação e a alvenaria acima de uma fachada costumam continuar à mesma altura.
            cost=((colors-guide[yy,xx])**2).sum(axis=1)*.65+((sy-yy)*.52)**2+((sx-xx)*.19)**2
            best=np.argpartition(cost,min(5,len(cost)-1))[:min(6,len(cost))]
            j=best[rng.integers(len(best))]
            ox=sx[j]-xx;oy=sy[j]-yy
            tile=image[y1+oy:y2+oy,x1+ox:x2+ox].astype(np.float32)
            k=weight[y1-yy+radius:y2-yy+radius,x1-xx+radius:x2-xx+radius]
            total[y1:y2,x1:x2]+=tile*k[:,:,None];weights[y1:y2,x1:x2]+=k
    result=image.copy()
    result[mask]=np.uint8(np.clip(total[mask]/np.maximum(.001,weights[mask,None]),0,255))
    return result

def lote(o,replacement):
    """Paisagem plausível atrás da edificação, que não era visível na pintura."""
    l,t,r,b=o['box'];h,w=replacement.shape[:2]
    Y,X=np.mgrid[0:h,0:w]
    globalx=X+l;globaly=Y+t
    seed=sum(map(ord,o['id']))
    noise=(np.sin((globalx+seed)*.055)+np.cos(globalx*.113+globaly*.039)+np.sin(globaly*.133+globalx*.086))
    # Sob a feira a calçada é única, contínua em coordenadas mundiais.
    if o['tipo']=='banca':
        green=np.zeros((h,w),bool);forest=rgb[0:1,0:1]
    else:
        relief=.53 if t<150 else .34
        if o['id']=='predio-peixaria':relief=.20
        horizon=h*relief+7*np.sin((globalx+seed)*.043)+3*np.cos(globalx*.16)
        green=Y<horizon
        # Uma amostra grande conserva árvores e rochas legíveis como paisagem.
        # As transições para a clareira seguem recortes orgânicos.
        u=((X if seed%2 else -X)+seed%201)%296
        v=np.clip(np.round(114-horizon+Y),0,114).astype(int)
        forest=rgb[714+v,(725 if seed%3 else 205)+u]
    # Calçamento e terra vêm de um banco de pequenas amostras sem objetos.
    # Seleção muda a cada célula e os limites seguem deslocamentos de baixa
    # frequência; não há um ladrilho repetido sobre toda a silhueta.
    isStone=o['id'] in ('predio-templo','predio-camara') or o['tipo']=='banca'
    sources=([(610,185,34,29),(618,205,27,30),(660,265,25,17)] if isStone else
        [(612,751,29,27),(620,781,25,22),(624,801,22,24),(610,772,17,20)])
    plate=np.empty_like(replacement)
    jx=globalx+np.round(3*np.sin(globaly*.043)+2*np.cos(globaly*.087)).astype(int)
    jy=globaly+np.round(2*np.sin(globalx*.052)+np.cos(globalx*.123)).astype(int)
    cell=(jx//13)*197+(jy//12)*191
    for n,(px,py,pw,ph) in enumerate(sources):
        hit=cell%len(sources)==n
        u=(jx+(cell*29)%113)%pw;v=(jy+(cell*13)%71)%ph
        plate[hit]=rgb[py+v[hit],px+u[hit]]
    shading=(.97+noise*.014).astype(float)[:,:,None]
    plate=np.clip(plate*shading,0,255).astype('uint8')
    if o['tipo']=='predio':
        # A frente tem calçada acessível e o fundo é vegetação. Jardins laterais
        # quebram o contorno antigo do telhado mesmo quando o edifício está oculto.
        fraction=Y/max(h-1,1);center=.5+.08*np.sin(fraction*5+seed)
        pathHalf=.15+.33*fraction+.03*np.sin((globaly+seed)*.09)
        grass=(np.abs(X/max(w-1,1)-center)>pathHalf)|(fraction<.49+.05*np.sin(globalx*.06))
        if grass.any():
            # Pequenos canteiros verdes, sem mobiliário ou paredes de outra casa.
            local=np.random.default_rng(seed)
            field=cv2.resize(local.uniform(-1,1,(max(2,h//9),max(2,w//9))).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC)
            grains=local.normal(0,3,(h,w))+field*13
            grassColor=np.stack([89+grains*1.18,108+grains,48+grains*.75],axis=2)
            plate[grass]=np.uint8(np.clip(grassColor*shading,0,255))[grass]
    if np.any(green):
        plate[green]=forest[green]
        # Borda de vegetação baixa na transição para o piso público.
        rim=(Y>=horizon)&(Y<horizon+4+noise*2)
        if np.any(rim):
            plate[rim]=rgb[743+(jy[rim]%26),887+(jx[rim]%39)]
    if o['id']=='predio-peixaria':
        shore=(Y>h*.77+np.sin(globalx*.1)*3)&(X<w*.76)
        plate[shore]=rgb[520+jy[shore]%35,18+jx[shore]%55]
    mask=np.asarray(o['mask']).astype('uint8')
    dist=cv2.distanceTransform(np.pad(mask,1),cv2.DIST_L2,3)[1:-1,1:-1]
    weight=np.clip((dist-1)/8,0,1)[:,:,None]
    return np.uint8(plate*weight+replacement*(1-weight))

# A base dos objetos menores é reparada antes dos que ocupam grandes terrenos.
# Usamos a peça imediatamente abaixo do pixel quando há sobreposição, p.ex. a
# porta e a alvenaria atrás do guarda no portão; não projetamos terra sobre elas.
patches=[]
underlays={}
for index in sorted(range(len(objects)),key=lambda i:objects[i]['priority'],reverse=True):
    o=objects[index];l,t,r,b=o['box'];owned=labels[t:b,l:r]==index
    if not owned.any():continue
    margin=max(32,min(140,max(r-l,b-t)))
    L,T,R,B=max(0,l-margin),max(0,t-margin),min(W,r+margin),min(H,b+margin)
    mask=np.zeros((B-T,R-L),bool)
    mask[t-T:b-T,l-L:r-L]=np.asarray(o['mask'])>0
    # Usa o que se vê ao redor da peça. Para grandes fachadas, amostras de
    # outras fachadas/bancas não formam a paisagem atrás dela.
    context=np.ones(mask.shape,bool)
    if o['tipo'] in ('predio','banca','tenda'):
        local=labels[T:B,L:R]
        for j,other in enumerate(objects):
            if j!=index and other['tipo'] in ('predio','porta','banca','tenda','figurante'):context&=local!=j
    current=terrain[T:B,L:R].copy()
    replacement=restauro(current,mask,context)[t-T:b-T,l-L:r-L]
    if o['tipo'] in ('predio','banca','tenda'):
        replacement=lote(o,replacement)
    # Cada superfície só perde os pixels que ela mostra na composição final.
    underlying_surface=np.asarray(o['mask'])>0
    terrain[t:b,l:r][underlying_surface]=replacement[underlying_surface]
    sprite=np.array(source.crop((l,t,r,b)).convert('RGBA'))
    sprite[:,:,3]=owned.astype('uint8')*255
    underlying=np.asarray(o['mask'])>0
    # Restaura a superfície por baixo de objetos que a cobrem (folhas, gente,
    # mobiliário). A composição visível continua idêntica pixel a pixel.
    for front in np.unique(labels[t:b,l:r][underlying]):
        if front==index or front<0 or front not in underlays:continue
        f=objects[front]
        if f['pe']<=o['pe']:continue
        area=(labels[t:b,l:r]==front)&underlying
        Y,X=np.where(area);fl,ft,_,_=f['box']
        sprite[Y,X,:3]=underlays[front][t+Y-ft,l+X-fl];sprite[Y,X,3]=255
    underlays[index]=replacement.copy()
    im=Image.fromarray(sprite);bb=im.getbbox()
    assert bb
    im=im.crop(bb);ox,oy=l+bb[0],t+bb[1]
    record={k:o[k] for k in ('id','tipo','pe','enderecos')};record.update(x=ox,y=oy,w=im.width,h=im.height)
    if o['pai']:record['pai']=o['pai']
    patches.append((record,im))

# Empacotamento em prateleiras; sem filtragem no navegador.
pages=[];page=None;u=v=rowheight=0
for record,im in sorted(patches,key=lambda item:-item[1].height):
    if page is None or (u+im.width+1>1024 and v+rowheight+im.height+2>1024):
        page=Image.new('RGBA',(1024,1024));pages.append(page);u=v=rowheight=0
    if u+im.width+1>1024:u=0;v+=rowheight+1;rowheight=0
    if v+im.height>1024:raise RuntimeError('atlas cheio')
    page.paste(im,(u,v));record['atlas']=[len(pages)-1,u,v]
    u+=im.width+1;rowheight=max(rowheight,im.height)
def save(image,path):
    image.save(OUT/path,'WEBP',lossless=True,method=6,exact=True)
for i,page in enumerate(pages):
    bb=page.getbbox();save(page.crop((0,0,bb[2],bb[3])),f'pecas-{i}.webp')
ground=Image.fromarray(terrain)
sectors=[]
for iy,t in enumerate(range(0,H,167)):
    for ix,l in enumerate(range(0,W,250)):
        tile=ground.crop((l,t,min(l+250,W),min(t+167,H)))
        name=f'terreno-{ix}-{iy}'
        sectors.append(dict(id=name,tipo='terreno',x=l,y=t,w=tile.width,h=tile.height))
        save(tile,name+'.webp')
records=sorted((r for r,im in patches),key=lambda r:r['pe'])
indexof={s['id']:i for i,s in enumerate(records)}
indices=np.array([indexof.get(o['id'],-1) for o in objects])
hit=np.where(labels<0,-1,indices[labels])
linhas=[]
for row in hit:
    ends=np.append(np.where(row[:-1]!=row[1:])[0]+1,W)
    linhas.append([int(v) for end in ends for v in (end,row[end-1])])
data=json.dumps(dict(catalogo=records,setores=sectors,linhas=linhas),separators=(',',':'),ensure_ascii=False)
(ROOT/'cidade-componentes-dados.js').write_text("/* Gerado por ferramentas/cidade/extrair.py. */\n(()=>{const dados="+data+";globalThis.CidadeComponentesDados=dados;if(typeof module!=='undefined')module.exports=dados;})();\n",encoding='utf8')
# Releitura dos assets exportados e comparação pixel a pixel da composição estática.
proof=Image.new('RGBA',(W,H))
for sector in sectors:
    proof.paste(Image.open(OUT/(sector['id']+'.webp')),(sector['x'],sector['y']))
atlases=[Image.open(OUT/f'pecas-{i}.webp').convert('RGBA') for i in range(len(pages))]
for record in records:
    page,u,v=record['atlas'];piece=atlases[page].crop((u,v,u+record['w'],v+record['h']))
    proof.alpha_composite(piece,(record['x'],record['y']))
diff=np.any(np.asarray(proof.convert('RGB'))!=np.asarray(source),axis=2)
assert not np.any(diff),f'{diff.sum()} pixels divergentes'
for i,o in enumerate(objects):
    if o['tipo']=='porta':assert o['pai'] in ids
# A extração original foi validada acima; a base autoral substitui as copas
# pintadas somente depois dessa prova, antes da composição no jogo.
from piso_praca import restaurar
area=restaurar(ground,source)
for sector in sectors:
    x,y,w,h=(sector[k] for k in ('x','y','w','h'))
    if x<area[2] and x+w>area[0] and y<area[3] and y+h>area[1]:
        save(ground.crop((x,y,x+w,y+h)),sector['id']+'.webp')
print(f'{len(records)} peças, {len(sectors)} setores, {len(pages)} atlas; extração original validada e chão da praça restaurado.')

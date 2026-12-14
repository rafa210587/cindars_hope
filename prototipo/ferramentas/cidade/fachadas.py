"""Gera a arte a 2x das construções sobre o recorte registrado do mapa.

uv run --with pillow --with numpy --with opencv-python-headless python fachadas.py
"""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw
import arvores
import objetos_urbanos
import jardins
import barreiras
from materiais_oficinas import transfer
from volumes_casas import compose as compor_casas
from volumes_civicos import compose as compor_anexos

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'arte/cidade'
MATERIAL = ROOT.parent / 'Assets/_Game/Art/Generated/World/building'
DATA = (ROOT / 'cidade-componentes-dados.js').read_text(encoding='utf8')
CATALOG = json.loads(DATA.split('const dados=')[1].split(';globalThis')[0])
RECORDS = CATALOG['catalogo']
cv2.setNumThreads(1)
REFERENCE = ROOT.parent/'docs/art_catalog/_reference_keyart_GPT/town_keyart_layout_chatgpt_web_candidate_v2.png'
PAINTING = Image.open(REFERENCE).convert('RGB').resize((2500,1666), Image.Resampling.LANCZOS)
MAP = Image.open(ROOT/'referencias/cidade.webp').convert('RGB')
DOORS = {r['enderecos'][0]:r for r in RECORDS if r['tipo']=='porta'}

# Perfil, madeira, ferragem e vidro de cada endereço. Cores em sombra de beiral.
STYLES = {
    'Temple': ('double', '#76512e', '#c39a55', '#8daab2'),
    'Chamber': ('double', '#744a27', '#c39957', '#a3b9b8'),
    'Archive': ('panel', '#68523b', '#a58d65', '#b9b18c'),
    'Registry': ('glass', '#755235', '#af9465', '#d9a659'),
    'Prison': ('bars', '#554638', '#86908a', '#817767'),
    'Inn': ('glass', '#854425', '#b58f51', '#ffb648'),
    'CarvalhoTorto': ('panel', '#69402a', '#a68a54', '#b8a44d'),
    'Blacksmith': ('iron', '#604432', '#a68d71', '#d88143'),
    'Workshop': ('iron', '#6b4a35', '#958a79', '#c2a56e'),
    'AlchemyLab': ('jewel', '#64405e', '#bb9a61', '#d389f4'),
    'MarketHall': ('curtain', '#9a5835', '#bca170', '#e3b778'),
    'Bakery': ('glass', '#825233', '#cda05e', '#ffcb65'),
    'Pip': ('glass', '#785533', '#ae925c', '#e8bd6d'),
    'Tovin': ('panel', '#6d5140', '#a4987b', '#92b6ba'),
    'Manor': ('double', '#6e483c', '#bc955e', '#bbc4b3'),
    'Dagna': ('glass', '#6e4f32', '#a58f61', '#dfb777'),
    'Residential_1': ('panel', '#835335', '#b3976e', '#dec08a'),
    'Residential_2': ('glass', '#6c4c30', '#a19055', '#c8c38a'),
    'Residential_3': ('panel', '#6b513e', '#a39175', '#d8af6b'),
    'Residential_4': ('glass', '#74524a', '#ae9a79', '#c3b0a0'),
    'Tannery': ('brace', '#69452a', '#a48a69', '#ae9567'),
    'AnimalYard': ('half', '#765637', '#998163', '#afa578'),
    'Fishery': ('brace', '#685440', '#9c9981', '#9cb8ac'),
    'GateKeeper': ('original', '#695137', '#aaa180', '#b8b1a0')
}


def rgb(hexcode):
    return tuple(bytes.fromhex(hexcode.lstrip('#')))


def tint(color, factor):
    return tuple(np.clip(np.round(np.array(color)*factor), 0, 255).astype(int))


def civic_standards(image, record):
    # O forro, a ponta, a moldura bordada e o suporte são os da fachada.
    # O campo de tecido reaproveita as dobras da própria faixa acima do brasão.
    for center, kind, dye in [(793.6,'scroll',(30,88,73)),(946.5,'key',(117,49,47))]:
        left=round((center-record['x'])*2)-9
        top=(182-record['y'])*2
        box=(left,top,left+19,top+47)
        cloth=image.crop(box)
        fold=np.asarray(cloth.convert('L').crop((0,3,19,11)),dtype=float)
        fold=np.resize(fold,(47,19))
        cloth=Image.fromarray(np.uint8(np.clip(np.array(dye)*(.72+fold[:,:,None]/105),0,255)))
        ink=ImageDraw.Draw(cloth)
        if kind=='scroll':
            ink.polygon([(3,13),(14,13),(15,16),(13,17),(13,28),(11,31),(4,31),
                         (3,28),(5,27),(5,17),(3,17)],fill='#473e2c')
            ink.polygon([(4,13),(13,13),(14,15),(12,16),(12,27),(10,29),(5,29),
                         (4,27),(6,26),(6,16),(4,16)],fill='#d4bf86')
            ink.line((5,14,12,14),fill='#f0ddb0')
            ink.line((7,19,10,19),fill='#957a4d')
            ink.line((7,22,10,22),fill='#957a4d')
            ink.rectangle((7,26,10,28),fill='#ae6345')
        else:
            ink.ellipse((3,12,12,21),fill='#523a2a')
            ink.ellipse((3,11,11,19),fill='#d7b57b')
            ink.ellipse((5,13,9,17),fill='#793d36')
            ink.line((4,13,6,11),fill='#f2d59a',width=2)
            ink.polygon([(7,18),(9,17),(15,28),(13,30),(10,26),(8,27),
                         (7,25),(9,24),(8,22),(6,23),(5,21),(8,20)],fill='#cda972')
        trim=Image.new('L',(19,47))
        ImageDraw.Draw(trim).polygon([(1,1),(17,1),(17,38),(9,45),(1,37)],fill=255)
        image.paste(cloth,box,trim)


def architecture(im, reg):
    # A fonte PNG em 1536 px conserva juntas e fibras perdidas na versão WebP.
    # Os trechos restaurados sob objetos continuam vindo do próprio componente.
    image = np.array(im)
    color = np.ascontiguousarray(image[:, :, :3])
    alpha = image[:, :, 3]
    # Impede que um vizinho transparente escureça a borda do sprite.
    transparent = np.uint8(alpha == 0)
    if transparent.any():
        color = cv2.inpaint(color, transparent, 2, cv2.INPAINT_TELEA)
    surface = cv2.bilateralFilter(color, 5, 19, 1.5)
    surface = cv2.resize(surface, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC).astype(np.float32)
    x,y,w,h=[reg[k] for k in ('x','y','w','h')]
    reference=np.asarray(PAINTING.crop((x*2,y*2,(x+w)*2,(y+h)*2)),np.float32)
    old=np.asarray(MAP.crop((x,y,x+w,y+h)),np.int16)
    match=np.max(abs(old-color.astype(np.int16)),axis=2)
    weight=np.repeat(np.repeat(np.clip(1-match/26,0,1),2,0),2,1)[:,:,None]
    surface=(surface*(1-weight)+reference*weight).astype(np.float32)
    luma = cv2.cvtColor(surface, cv2.COLOR_RGB2GRAY)
    relief = luma-cv2.GaussianBlur(luma, (0, 0), 1.65)
    gx = cv2.Sobel(luma, cv2.CV_32F, 1, 0, ksize=3)/8
    gy = cv2.Sobel(luma, cv2.CV_32F, 0, 1, ksize=3)/8
    bevel = np.clip((gx*.36+gy*.80)*.55, -8, 8)
    value = np.clip(luma + relief*.92 + bevel, 0, 255)
    # Grupos de valor preservam as cores de cada material.
    level = np.round(value/6.8)*6.8
    result = np.clip(surface+(level-luma)[:, :, None], 0, 255).astype(np.uint8)
    out = Image.fromarray(result)
    if reg['id'] in GABLES:
        out = gable(out, *GABLES[reg['id']])
    if reg['id']=='predio-camara':
        civic_standards(out,reg)
    if reg['id'] in ('predio-camara','predio-templo'):
        # As folhas ocupam antigos vitrais laterais. Aproveitar as ombreiras
        # esculpidas, substituindo somente o vidro residual fora da folha móvel.
        arches = [(800,188,826,216),(920,188,938,215)] if reg['id']=='predio-camara' else [(315,180,332,207)]
        for left,top,right,bottom in arches:
            box=((left-x)*2,(top-y)*2,(right-x)*2,(bottom-y)*2)
            panel=np.array(out.crop(box),dtype=np.float32)
            red,green,blue=cv2.split(panel)
            opacity=np.clip((blue-np.maximum(red,green)-3)/13,0,1)
            if reg['id']=='predio-camara' and left==920:
                # A bandeira à direita da prisão fica sobre a coluna.
                opacity[:,(935-left)*2:]=0
            value=cv2.cvtColor(panel,cv2.COLOR_RGB2GRAY)
            rebate=np.stack((36+.48*value,25+.34*value,20+.24*value),axis=2)
            out.paste(Image.fromarray(np.uint8(panel+(rebate-panel)*opacity[:,:,None])),box)
    out.putalpha(im.getchannel('A').resize(out.size, Image.Resampling.NEAREST))
    return out


# Marcos medidos a 2x na caixa de cada peça: cumeeira e beirais das duas
# águas, janela do sótão e duas janelas no térreo. Os anexos de outras casas
# interferem no telhado de Dagna e do Solar, que conservam a pintura própria.
GABLES = {
    'predio-pip': ('red',[(19,46),(94,7),(102,77),(41,119),(164,119),(151,51)],
                   [(92,97,111,118),(58,135,77,158),(126,135,145,158)]),
    'predio-tovin': ('blue',[(18,77),(79,19),(82,83),(20,117),(150,119),(146,73)],
                     [(76,99,92,117),(40,140,56,161),(108,140,124,160)]),
    'predio-residencia-1': ('red',[(17,65),(94,9),(101,78),(20,120),(178,124),(174,66)],
                            [(90,95,108,114),(56,138,73,158),(132,138,148,158)]),
    'predio-residencia-2': ('green',[(22,68),(107,7),(109,83),(29,132),(177,133),(175,64)],
                            [(101,101,119,122),(61,146,80,167),(140,146,158,167)])
}


def gable(im, color, points, windows):
    asset=Image.open(MATERIAL/f'town_house_{color}_gable_keyart.png').convert('RGBA')
    sprite=np.asarray(asset.crop(asset.getbbox()).resize((167,200),Image.Resampling.LANCZOS))
    base=np.array(im)
    rgbbase=base.astype(np.float32)
    # A cor da telha distingue a chaminé, as folhas e as vigas à frente dela.
    r,g,b=cv2.split(rgbbase)
    chroma={'red':r-np.maximum(g,b),'green':g-np.maximum(r,b),'blue':b-r}[color]
    tiles=np.clip((chroma-1)/11,0,1)

    def transfer(src,dst,weight,amount):
        M=cv2.getPerspectiveTransform(np.float32(src),np.float32(dst))
        mapped=cv2.warpPerspective(sprite,M,im.size,flags=cv2.INTER_LINEAR)
        mask=np.zeros((im.height,im.width),np.uint8)
        cv2.fillConvexPoly(mask,np.int32(dst),1)
        fade=cv2.distanceTransform(mask,cv2.DIST_L2,3)
        alpha=np.minimum(fade/3,1)*weight*(mapped[:,:,3]/255)*amount
        native=mapped[:,:,:3].astype(float)
        # Conserva a luz local. O relevo vem dos desenhos de telha e caixilho.
        local=cv2.GaussianBlur(native,(0,0),3)
        localbase=cv2.GaussianBlur(rgbbase,(0,0),3)
        detail=np.clip(native+(localbase-local)*.72,0,255)
        base[:]=np.uint8(base+(detail-base)*alpha[:,:,None])

    a,b,c,d,e,f=points
    transfer([(13,42),(82,5),(96,79),(36,120)],[a,b,c,d],tiles,.70)
    transfer([(82,5),(143,42),(163,120),(96,79)],[b,f,e,c],tiles,.66)
    panes=[(82,94,107,114),(49,134,71,159),(117,134,139,159)]
    for (sx,sy,ex,ey),(x,y,r,b) in zip(panes,windows):
        transfer([(sx,sy),(ex,sy),(ex,ey),(sx,ey)],[(x,y),(r,y),(r,b),(x,b)],1,.76)
    return Image.fromarray(base)


wood_texture = Image.open(MATERIAL/'wall_plank.png').convert('L')
stone_texture = Image.open(MATERIAL/'wall_stone.png').convert('L')


def door(im, reg):
    name = reg['enderecos'][0]
    style, wood, hardware, glass = STYLES[name]
    if style == 'original':
        return im
    wood, metal, glass = map(rgb, (wood, hardware, glass))
    w, h = im.size
    arch = min(h//3, w//2)
    X, Y = np.meshgrid(np.arange(w), np.arange(h))
    seed = sum(name.encode('utf8'))
    grain = np.array(wood_texture.resize((w*2, h), Image.Resampling.BILINEAR), dtype=float)[:, seed % w:seed % w+w]
    shaft = np.maximum(0, 1-abs(X/w-.37)*1.4)
    shade = .80 + .24*shaft + .12*Y/h + np.clip((grain-100)/230, -.26, .30)
    woodface = Image.fromarray(np.uint8(np.clip(np.array(wood)*shade[:, :, None], 0, 255)))
    p = ImageDraw.Draw(woodface)

    def archpath(l,t,r,b, rise):
        return [(l,b),(l,t+rise),(l+2,t+rise//2),(l+(r-l)//4,t+1),
                ((l+r)//2,t),(r-(r-l)//4,t+1),(r-2,t+rise//2),(r,t+rise),(r,b)]

    left, right, top, bottom = 3, w-4, 4, h-4
    width = right-left
    if style == 'curtain':
        p.rectangle((0,0,w,h),fill='#342c25')
        for l, sign in [(0,1),(w-1,-1)]:
            p.polygon([(l,0),(l+sign*w*.44,0),(l+sign*w*.35,h*.24),
                       (l+sign*w*.15,h*.59),(l+sign*w*.20,h*.91),(l,h*.95)],fill=wood)
            p.line([(l+sign*2,0),(l+sign*w*.23,h*.20),(l+sign*2,h*.59)],fill=tint(wood,1.35),width=2)
            p.line([(l,h*.60),(l+sign*w*.15,h*.58)],fill=metal,width=2)
    else:
        num = 6 if style == 'double' else 4
        for i in range(1,num):
            x = left+round(i*width/num)
            p.line((x,top+2,x,bottom),fill=tint(wood,.57))
            p.line((x+1,top+4,x+1,bottom-1),fill=tint(wood,1.18))
        if style in ('panel','double'):
            sections = 2 if style == 'double' else 1
            for i in range(sections):
                l,r=left+2+i*width//sections,left+(i+1)*width//sections-2
                for a,b in [(arch+1,h*.50),(h*.58,h*.87)]:
                    if r-l<4:continue
                    p.rectangle((l,a,r,b),outline=tint(wood,.64))
                    p.line([(l+1,b-1),(r-1,b-1),(r-1,a+2)],fill=tint(wood,1.29))
            if style=='double':
                p.line((w//2,top,w//2,bottom),fill=tint(wood,.40),width=2)
        if style in ('glass','jewel','bars'):
            gl,gr=left+3,right-3
            gt,gb = top+4,min(int(h*.44),top+int(w*.70))
            pane=archpath(gl,gt,gr,gb, max(3,(gr-gl)//3))
            p.polygon(pane,fill=tint(wood,.43))
            inner=archpath(gl+1,gt+2,gr-1,gb-2,max(2,(gr-gl)//3-1))
            p.polygon(inner,fill=glass if style!='bars' else '#343333')
            if style!='bars':
                p.line([(gl+2,gb-3),(w//2,gt+3)],fill=tint(glass,1.23),width=2)
                p.line([(gl,gb-4),(gr,gb-4)],fill=tint(glass,.80))
            if style=='jewel':
                cx,cy=w//2,(gt+gb)//2
                p.line([(gl+1,cy),(cx,gt+1),(gr-1,cy),(cx,gb-1),(gl+1,cy)],fill=tint(wood,.6))
            else:
                count=3 if style=='bars' else 1
                for i in range(1,count+1):
                    x=gl+round(i*(gr-gl)/(count+1))
                    p.line((x,gt+1,x,gb),fill=tint(metal,.52) if style=='bars' else tint(wood,.68),width=2)
            p.line((gl-1,gb,gr+1,gb),fill=tint(wood,1.48),width=2)
        if style in ('brace','iron','half'):
            if style=='half':
                p.rectangle((left,top,right,h*.50), fill='#342f25')
                p.line((left,h*.51,right,h*.51),fill=tint(wood,1.45),width=2)
            for y in [int(h*.60 if style=='half' else h*.34), int(h*.84)]:
                length=width-3 if style in ('brace','half') else int(width*.62)
                p.rectangle((left,y,left+length,y+2),fill=tint(metal,.47))
                p.point((left+2,y),fill=metal);p.point((left+length-2,y),fill=metal)
            if style!='iron':
                p.line((left+1,h*.81,right-1,h*(.57 if style=='half' else .37)), fill=tint(wood,.54),width=3)
                p.line((left+2,h*.80,right-1,h*(.56 if style=='half' else .36)), fill=tint(wood,1.24))
        handle_x = w//2-4 if style=='double' else right-4
        for x in ([handle_x,w-handle_x-2] if style=='double' else [handle_x]):
            y=int(h*.59)
            p.rectangle((x-1,y-1,x+1,y+3),fill=tint(wood,.45))
            p.point((x,y-1),fill=metal);p.point((x+1,y),fill=tint(metal,1.38))
    # Rebaixo escuro, batente com luz à esquerda e soleira interrompida.
    contour=archpath(1,0,w-2,h-2,arch)
    p.line(contour,fill=tint(wood,.40),width=3)
    p.line(archpath(left,top,right,bottom,max(3,arch-3)),fill=tint(wood,.66),width=2)
    p.line(contour[:5],fill=tint(wood,1.30))
    p.line((1,h-2,w-2,h-2),fill=tint(metal,.77),width=1)
    if style in ('double','bars'):
        stones = np.array(stone_texture.resize((w,h), Image.Resampling.BILINEAR),dtype=float)
        for i in range(3):
            y=int(arch+i*(h-arch-6)/3)
            p.line((0,y,2,y+1),fill=tint(metal,.80+stones[y,1]/550))
    # A marcenaria recebe o volume, grão e queda de luz de uma folha pintada
    # para esta rua. Preserva o encontro irregular de alvenaria e soleira.
    donors={'Archive':'Blacksmith','Registry':'Residential_1','Prison':'Workshop',
            'CarvalhoTorto':'Pip','Bakery':'Residential_1','Tannery':'Workshop',
            'AnimalYard':'Pip','Fishery':'Workshop','Residential_3':'Dagna',
            'Residential_4':'Manor'}
    base=im.convert('RGB')
    if name in donors:
        r=DOORS[donors[name]]
        x,y,dw,dh=[r[k] for k in ('x','y','w','h')]
        base=PAINTING.crop((x*2,y*2,(x+dw)*2,(y+dh)*2)).resize((w,h),Image.Resampling.LANCZOS)
    native=np.asarray(base,dtype=float)
    art=np.asarray(woodface,dtype=float)
    light=cv2.GaussianBlur(cv2.cvtColor(native.astype(np.float32),cv2.COLOR_RGB2GRAY),(0,0),2)
    # A sombra do beiral e a concavidade da abertura atravessam as tábuas.
    illumination=np.clip(.32+light/106,.38,1.62)
    authored=np.clip(art*illumination[:,:,None],0,255)
    amount=.53 if name in donors else .25
    if style=='curtain':
        amount=.85
    if style=='jewel':
        amount=.38
    if style=='bars':
        amount=.78
    inside=np.clip(np.minimum.reduce((X,w-X-1,Y,h-Y-1))/4,0,1)[:,:,None]
    mixed=native+(authored-native)*inside*amount
    original=np.asarray(im.convert('RGB'),dtype=float)
    mixed=original+(mixed-original)*(.25+.75*inside)
    painted=Image.fromarray(np.uint8(np.clip(mixed,0,255)))
    if name=='Archive':
        # Bandeira de vidro âmbar no alto da folha e argola no lado do fecho.
        draw=ImageDraw.Draw(painted)
        draw.polygon([(6,18),(6,13),(9,9),(14,6),(19,8),(22,13),(22,19)],
                     fill='#3d3127')
        draw.polygon([(8,16),(8,13),(11,10),(14,8),(18,10),(20,13),(20,17)],
                     fill='#c38d4e')
        draw.line((9,13,13,9),fill='#e5b871',width=2)
        draw.line((14,8,14,17),fill='#57402b',width=2)
        draw.line((8,15,20,16),fill='#65472f')
        draw.ellipse((18,32,22,37),outline='#332b21',width=2)
        draw.arc((18,31,22,36),50,275,fill='#c89f63',width=2)
    painted.putalpha(im.getchannel('A'))
    return painted


OFICINAS = {'predio-padaria':'padaria','predio-alquimia':'alquimia'}


def edificio_novo(reg):
    owner=reg.get('pai',reg['id'])
    body=next(r for r in RECORDS if r['id']==owner)
    leaf=next(r for r in RECORDS if r.get('pai')==owner and r['tipo']=='porta')
    art=Image.open(Path(__file__).with_name('edificio-'+OFICINAS[owner]+'.png')).convert('RGBA')
    assert art.size==(body['w']*2,body['h']*2)
    x,y=(leaf['x']-body['x'])*2,(leaf['y']-body['y'])*2
    w,h=leaf['w']*2,leaf['h']*2
    frame=art.crop((x,y,x+w,y+h))
    mask=Image.new('L',(w,h))
    brush=ImageDraw.Draw(mask)
    brush.ellipse((0,0,w-1,w-1),fill=255)
    brush.rectangle((0,w//2,w-1,h-1),fill=255)
    if reg['tipo']=='porta':
        frame.putalpha(mask)
        return frame
    art.paste((50,36,29,255),(x,y,x+w,y+h),mask)
    return art


def piso_dos_lotes(atlases):
    # O terreno debaixo da silhueta anterior só era visto no inspetor. Com o
    # telhado baixo ele integra a rua. Replantar apenas esse pedaço do lote.
    for name in OFICINAS:
        rec=next(r for r in RECORDS if r['id']==name)
        x,y,w,h=(rec[k] for k in ('x','y','w','h'))
        page,u,v=rec['atlas']
        former=np.asarray(atlases[page].getchannel('A').crop((u,v,u+w,v+h))).copy()
        leaf=next(r for r in RECORDS if r.get('pai')==name and r['tipo']=='porta')
        lx,ly=leaf['x']-x,leaf['y']-y
        former[ly:ly+leaf['h'],lx:lx+leaf['w']]=255
        # Um passeio de pedra sob os beirais. No fundo, o jardim murado segue
        # a mesma escala de flores, folhas e alvenaria das praças vizinhas.
        crop=PAINTING.crop((611*2,190*2,641*2,224*2))
        soil=Image.new('RGB',(w*2,h*2))
        for row in range(0,h*2,68):
            for col in range(-30,w*2,60):
                soil.paste(crop,(col+(30 if row%136 else 0),row))
        # Duas ilhas de ervas e um caminho de serviço entre elas. O piso de
        # pedra alcança a rua mesmo onde o telhado anterior terminava em ponta.
        gy,gx=np.indices((2*h,2*w))
        mx=x+gx/2;my=y+gy/2
        def material(tile,period):
            tex=Image.open(MATERIAL.parent/f'tiles/ground_{tile}.png').convert('RGB')
            sample=np.asarray(tex.resize((period,period),Image.Resampling.LANCZOS)).astype(float)
            return sample[(gy+2*y)%period,(gx+2*x)%period]
        stone=np.asarray(soil).astype(float)*.94
        stone+=.08*(material('path_cobble',96)-80)
        grass=material('grass_keyart_v2',80)
        grass=grass*.76+np.array([23,21,10])
        earth=material('path_dirt',56)*.64+np.array([16,18,10])
        beds=([(423,282,16,9),(470,294,19,10)] if name=='predio-padaria' else
              [(847,304,21,11),(898,327,16,9)])
        distance=np.full(gx.shape,1e3)
        for cx,cy,rx,ry in beds:
            d=(np.sqrt(((mx-cx)/rx)**2+((my-cy)/ry)**2)-1)*ry
            distance=np.minimum(distance,d)
        edge=distance+.55*np.sin(mx*.51)+.45*np.sin(my*.81)
        bed=np.clip(.46+.26*np.sin(mx*.26+my*.13)+.23*np.cos(my*.39-mx*.07),0,1)[:,:,None]
        inner=grass*(1-bed)+earth*bed
        # Uma fiada de pedras baixas delimita a terra e recolhe a luz a noroeste.
        rim=material('path_cobble',74)*.79+np.array([41,35,20])
        rim+=np.where(edge<1,18,-12)[:,:,None]
        rim_weight=np.clip(1-np.abs(edge-.1)/1.7,0,1)[:,:,None]
        turf_weight=np.clip((1-edge)/2,0,1)[:,:,None]
        colors=(inner*turf_weight+stone*(1-turf_weight))*(1-rim_weight)+rim*rim_weight
        garden=Image.fromarray(np.uint8(np.clip(colors,0,255)))
        depth=64 if name=='predio-alquimia' else 53
        mix=np.uint8(255*np.clip((2*depth+12-gy)/18,0,1))
        soil.paste(garden,(0,0),Image.fromarray(mix))
        if name=='predio-alquimia':
            # O lance que chega da rua norte já fazia parte da pintura e
            # reaparece por trás da estufa baixa, na posição em que começa na rua.
            scene=PAINTING.crop((2*x,2*y,2*(x+w),2*(y+h)))
            keep=Image.new('L',scene.size)
            ImageDraw.Draw(keep).polygon([((px-x)*2,(py-y)*2) for px,py in
                [(876,281),(916,281),(915,292),(907,298),(906,311),(882,313),(876,307)]],fill=255)
            soil.paste(scene,mask=Image.fromarray(cv2.GaussianBlur(np.asarray(keep),(0,0),1.7)))
        edge=cv2.GaussianBlur(cv2.resize(former,soil.size,interpolation=cv2.INTER_NEAREST),(0,0),3.5)
        image=soil.convert('RGBA');image.putalpha(Image.fromarray(edge))
        structure=np.array(edificio_novo(rec).getchannel('A'))
        structure[:int(h*1.55)]=0
        contact=cv2.warpAffine(structure,np.float32([[1,0,4],[0,1,3]]),soil.size)
        contact=cv2.GaussianBlur(contact,(0,0),2.3)
        shade=Image.new('RGBA',soil.size,(48,38,28,0))
        shade.putalpha(Image.fromarray((contact*.42).astype('uint8')))
        image=Image.alpha_composite(image,shade)
        image.save(OUT/('lote-'+OFICINAS[name]+'.webp'),'WEBP',lossless=True)


def hit_changes(new_masks, atlases):
    records=RECORDS+jardins.EXTRAS
    original=np.stack([np.repeat(row[1::2],np.diff([0]+row[::2])) for row in CATALOG['linhas']])
    top=np.full(original.shape,-1,dtype=np.int32)
    modified=[]
    for idx,rec in sorted(enumerate(records),key=lambda item:item[1]['pe']):
        x,y,w,h=(rec[k] for k in ('x','y','w','h'))
        if rec['id'] in new_masks:
            mask=new_masks[rec['id']]
            modified.append(idx)
        else:
            page,u,v=rec['atlas']
            mask=np.asarray(atlases[page].getchannel('A').crop((u,v,u+w,v+h)))>=128
        top[y:y+h,x:x+w][mask]=idx
    changed=(top!=original)&(np.isin(original,modified)|np.isin(top,modified))
    delta={}
    for y in np.flatnonzero(changed.any(axis=1)):
        row=np.where(changed[y],top[y],-2)
        edges=np.r_[0,np.flatnonzero(np.diff(row))+1,len(row)]
        spans=[]
        for left,right in zip(edges[:-1],edges[1:]):
            if row[left]!=-2:spans.extend(map(int,(left,right,row[left])))
        delta[int(y)]=spans
    return delta


def export_nature(atlases,masks):
    types={'arvore','arbusto','flores',*objetos_urbanos.TIPOS}
    pages={i:Image.new('RGBA',(a.width*2,a.height*2)) for i,a in atlases.items()}
    pages[2]=Image.new('RGBA',(512,256))
    for rec in RECORDS+jardins.EXTRAS:
        if rec['tipo'] not in types:continue
        render=arvores.render if rec['tipo']=='arvore' else objetos_urbanos.render if rec['tipo'] in objetos_urbanos.TIPOS else jardins.render
        art=render(rec)
        w,h=rec['w'],rec['h']
        assert art.size==(2*w,2*h)
        page,u,v=rec['atlas']
        pages[page].paste(art,(u*2,v*2))
        masks[rec['id']]=np.asarray(art.getchannel('A').resize((w,h),Image.Resampling.BOX))>=128
    for page,atlas in pages.items():
        if atlas.getbbox() is None:continue
        bottom=atlas.getbbox()[3]
        atlas.crop((0,0,atlas.width,bottom)).save(OUT/f'natureza-{page}.webp','WEBP',lossless=True,method=5)
    return {'tipos':sorted(types),'extras':jardins.EXTRAS}


def main():
    atlases = {}
    refined = {}
    silhuetas={}
    for rec in RECORDS:
        if rec['tipo'] not in ('predio','porta'):
            continue
        page,x,y = rec['atlas']
        if page not in atlases:
            atlas = Image.open(OUT/f'pecas-{page}.webp').convert('RGBA')
            atlases[page]=atlas
            refined[page]=Image.new('RGBA',(atlas.width*2,atlas.height*2))
        piece=atlases[page].crop((x,y,x+rec['w'],y+rec['h']))
        if rec.get('pai',rec['id']) in OFICINAS:
            art=edificio_novo(rec)
        else:
            art=architecture(piece,rec)
            art=transfer(art,rec,MATERIAL)
            if rec['tipo']=='porta':
                art=door(art,rec)
            art=compor_anexos(art,rec,MATERIAL)
            art=compor_casas(art,rec,MATERIAL)
        if rec.get('pai',rec['id']) in OFICINAS or rec['id']=='predio-pip':
            silhuetas[rec['id']]=np.asarray(art.getchannel('A').resize(piece.size,Image.Resampling.BOX))>=128
        else:
            assert art.getchannel('A').tobytes()==piece.getchannel('A').resize(art.size,Image.Resampling.NEAREST).tobytes()
        refined[page].paste(art,(x*2,y*2))
    assert {r['enderecos'][0] for r in RECORDS if r['tipo']=='porta'}==set(STYLES)
    for page,atlas in refined.items():
        # Mesmo registro que o atlas base. Só exportar até a última linha ocupada.
        bottom=atlas.getbbox()[3]
        atlas.crop((0,0,atlas.width,bottom)).save(OUT/f'fachadas-{page}.webp','WEBP',lossless=True,method=5)
    piso_dos_lotes(atlases)
    natureza=export_nature(atlases,silhuetas)
    planos=barreiras.exportar(CATALOG,atlases,OUT)
    (ROOT/'cidade-silhuetas.js').write_text('/* Gerado por fachadas.py */\nglobalThis.SilhuetasEdificios='+
        json.dumps(hit_changes(silhuetas,atlases),separators=(',',':'))+';\nglobalThis.NaturezaCidade='+json.dumps(natureza,separators=(',',':'))+';\nglobalThis.PlanosBarreiras='+json.dumps(planos,separators=(',',':'))+';\n',encoding='utf8')
    print(f"{len(STYLES)} endereços; {sum(r['tipo']=='predio' for r in RECORDS)} edifícios")

if __name__ == '__main__':
    main()

"""Anexos em relevo da Câmara e da ala lateral do templo.

Marcos na escala da pintura. As duas folhas móveis continuam no atlas de portas.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFilter


@lru_cache(maxsize=16)
def material(folder, name, dark, light):
    tile = Image.open(folder / (name + '.png')).convert('L')
    values = np.asarray(tile, dtype=float)
    lo, hi = np.percentile(values, [3, 97])
    amount = np.clip((values - lo) / max(1, hi - lo), 0, 1)[..., None]
    a, b = map(lambda c: np.asarray(ImageColor.getrgb(c)), (dark, light))
    return np.uint8(a + amount * (b - a))


@lru_cache(maxsize=2)
def bakery(folder):
    return np.asarray(Image.open(folder/'town_bakery_native_scale1_v03.png').convert('RGB'))


class Elevation:
    def __init__(self, image, record, folder):
        self.image = image.convert('RGB')
        self.ink = ImageDraw.Draw(self.image)
        self.x, self.y = record['x'], record['y']
        self.folder = folder

    def points(self, coords):
        return [(round(2*(x-self.x)), round(2*(y-self.y))) for x,y in coords]

    def poly(self, coords, color):
        self.ink.polygon(self.points(coords), fill=color)

    def line(self, coords, color, width=1):
        self.ink.line(self.points(coords), fill=color, width=width)

    def surface(self, quad, name, dark, light, repeat=(1,1)):
        # O material muda de escala e direção ao acompanhar cada face do volume.
        tex = np.tile(material(self.folder,name,dark,light), (repeat[1],repeat[0],1))
        h,w=tex.shape[:2]
        dest = np.float32(self.points(quad))
        matrix = cv2.getPerspectiveTransform(np.float32([(0,0),(w-1,0),(w-1,h-1),(0,h-1)]),dest)
        surface=cv2.warpPerspective(tex,matrix,self.image.size,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        mask=Image.new('L',self.image.size)
        ImageDraw.Draw(mask).polygon(self.points(quad),fill=255)
        self.image.paste(Image.fromarray(surface),(0,0),mask)

    def beam(self, start, end, width):
        self.line([start,end],'#35271d',width+2)
        self.line([start,end],'#805932',width)
        self.line([(start[0]-.5,start[1]),(end[0]-.5,end[1])],'#bd9160',1)

    def stone(self,quad,shade=False):
        self.surface(quad,'wall_stone','#423831' if shade else '#635344',
                     '#90816a' if shade else '#cbbda0')

    def shadow(self,boundary):
        mask=Image.new('L',self.image.size)
        ImageDraw.Draw(mask).polygon(self.points(boundary),fill=133)
        shade=Image.blend(self.image,Image.new('RGB',self.image.size,'#251c19'),.73)
        self.image.paste(shade,(0,0),mask.filter(ImageFilter.GaussianBlur(2)))

    def native_detail(self,source,target,stone_only=False,strength=.82,recolor=None):
        native=bakery(self.folder)
        points=np.float32(self.points(target))
        warp=cv2.getPerspectiveTransform(np.float32(source),points)
        donor=cv2.warpPerspective(native,warp,self.image.size)
        mask=Image.new('L',self.image.size)
        ImageDraw.Draw(mask).polygon(self.points(target),fill=255)
        alpha=np.asarray(mask,dtype=float)/255
        if stone_only:
            # Exclui o vidro âmbar e a marcenaria da folha original do doador.
            hsv=cv2.cvtColor(donor,cv2.COLOR_RGB2HSV)
            alpha*=np.clip((105-hsv[:,:,1].astype(float))/36,0,1)
        if recolor:
            gray=cv2.cvtColor(donor,cv2.COLOR_RGB2GRAY).astype(float)
            lo,hi=[np.asarray(ImageColor.getrgb(c)) for c in recolor]
            donor=lo+(hi-lo)*np.clip((gray-18)/178,0,1)[...,None]
        blend=Image.fromarray(np.uint8(255*strength*alpha))
        self.image.paste(Image.fromarray(np.uint8(donor)),(0,0),blend)


def registry(v):
    # Pórtico de escrivão. Os pés não avançam além da base da fachada.
    v.shadow([(788,179),(825,157),(842,176),(840,183),(835,186),(835,218),(791,222)])
    v.poly([(791,176),(831,173),(835,180),(833,213),(794,216)],'#403325')
    v.surface([(793,182),(807,181),(807,213),(793,215)],'wall_plank','#493121','#a47c4a')
    v.surface([(822,181),(832,180),(832,212),(822,213)],'wall_plank','#463022','#987343')
    # Guichê de entrega de documentos com caixilho saliente e persiana interna.
    v.poly([(794,187),(804.8,186),(804.8,202.4),(794,203)],'#352b21')
    v.poly([(795.3,188),(803.4,187.5),(803.4,200.5),(795.3,201)],'#b28a4c')
    for x in [797.4,801]:
        v.line([(x,188),(x,201)],'#59442d',2)
    for y in [192.5,196.8]:
        v.line([(795,y+.6),(803.8,y)],'#705734',2)
    v.native_detail([(153,182),(219,180),(219,251),(153,253)],
                    [(793.8,186.8),(805.1,185.8),(805.1,201.7),(793.8,202.7)])
    v.poly([(792,202),(805,201),(807,203),(793,205)],'#bf9761')
    v.line([(793,205),(807,203)],'#57412b',3)
    for x in [792,829.5]:
        v.beam((x,180),(x,214.5),6)
        v.beam((x,191),(x+(7 if x<800 else -7),181),4)
        v.stone([(x-2.2,210),(x+2,210),(x+2,217),(x-2.2,217)])
    # Os montantes nascem de uma sapata contínua ao piso da porta.
    v.stone([(789.8,215),(806.8,213.8),(806.8,218.6),(789.8,219.7)])
    v.stone([(822.5,213.6),(832.4,213),(832.4,217.3),(822.5,218)])
    v.line([(789.8,215),(807,213.8)],'#b5a588',2)
    v.line([(822.5,213.6),(832.3,213)],'#ae9d83',2)
    v.line([(785,180),(789,183),(835,178.5),(838.5,175)],'#342a20',4)
    # A crista curta e as quatro águas criam uma sombra profunda sobre a varanda.
    v.poly([(784,178),(799,162),(823,157),(838,175),(836,181),(790,185)],'#392c24')
    v.surface([(798,160),(822,157),(834,175),(789,181)],'roof_redtile','#33443b','#92a287')
    v.surface([(822,157),(826,159),(838,175),(834,175)],'roof_redtile','#303e34','#657364')
    v.line([(786,180),(834,176),(838,175)],'#c1a676',3)
    v.line([(786,182),(834,178),(838,176)],'#5b4731',4)
    v.line([(798,160),(822,157),(834,175)],'#b3b097',2)
    v.native_detail([(31,157),(161,30),(186,112),(62,229)],
                    [(798,160),(822,157),(833.6,174.8),(789.5,180.6)],
                    recolor=('#283930','#93a988'))
    # Rufo na junção mais alta; dois consolos prolongam a viga na parede.
    v.line([(797.5,159.5),(822,156.5),(826,159)],'#795e3c',4)
    v.line([(798.3,159),(822,156)],'#c8a879',2)
    v.poly([(831,179),(836,177.7),(835,183),(832,185)],'#5c442e')
    v.line([(831.5,179),(835.7,178)],'#ad8755',2)
    # Ferragens de fixação sob o beiral.
    for x in (791,797,825,831):
        y=181-(x-789)*.1
        v.line([(x,y),(x+1,y+2)],'#856746',3)
    v.line([(792,217),(795,217),(795,218)],'#534736',2)
    v.line([(827.3,216.8),(832,216.8),(832,217.8)],'#5b4e39',2)


def prison(v):
    # Guarita avançada com flanco em sombra. As seteiras ficam num pavimento
    # sobre a grade que gira; as ameias projetam sombra no seu próprio adarve.
    v.shadow([(902,157),(946,155),(954,165),(951,219),(905,224)])
    v.poly([(900,165),(908,156),(943,154),(950,160),(949,218),(904,221)],'#38352c')
    v.stone([(902,166),(910,161),(910,218),(902,220)],True)
    v.stone([(910,163),(946,161),(946,217),(910,219)])
    for x in [910,942.5]:
        for k in range(6):
            y=168+k*8
            w=4 if k%2 else 5
            v.poly([(x,y),(x+w,y-.4),(x+w,y+6.7),(x,y+7)],'#8e826e')
            v.line([(x,y),(x+w,y-.4)],'#c3b99f',2)
            v.line([(x+w,y+.5),(x+w,y+6.7)],'#514a40')
    for x in [915,927,937.5]:
        v.poly([(x-1.7,171),(x+1.5,170),(x+1.5,180),(x-1.7,180.5)],'#49473d')
        v.line([(x,171.5),(x,179)],'#292820',2)
        v.line([(x-1,176),(x+1,176)],'#26271f',2)
        v.line([(x+1.6,172),(x+1.6,180)],'#a59b81')
    v.stone([(901,159),(943.5,156),(950,161.5),(908,165.5)],True)
    v.poly([(900,160),(908,165),(949,162),(949,166),(908,169.5),(900,165)],'#665e50')
    v.line([(900,160),(908,165),(949,162)],'#c9bda2',3)
    # Um bloco recuado tem tampo, espelho e retorno lateral.
    for x,y in [(902,157.2),(910,159.5),(920,158.8),(930,158.1),(940,157.3)]:
        v.poly([(x,y-6),(x+5,y-6.5),(x+6.3,y-5),(x+6.3,y+3),(x,y+3.5)],'#6b6657')
        v.poly([(x+1,y-6),(x+5,y-6.5),(x+6.3,y-5),(x+2,y-4.5)],'#bdb29a')
        v.line([(x+1,y-4.5),(x+1,y+2.5)],'#958d78',2)
        v.poly([(x+4.7,y-4.5),(x+6.3,y-5),(x+6.3,y+3),(x+4.7,y+3)],'#544f44')
    # Ombreiras em aduelas de uma entrada rebaixada.
    for x in (917.5,935):
        v.stone([(x,190),(x+3,190),(x+3,218),(x,218)])
    arch=[(918.5,193),(919.5,189),(922,185.5),(926,183.5),(930,184),(934,186),(936.5,190),(937,193)]
    v.line(arch,'#514c43',9)
    v.line([(x,y-.8) for x,y in arch],'#a79982',5)
    for x,y in arch[1:-1]:
        v.line([(x,y-1.4),(x+.45,y+.65)],'#635e51',2)
    v.native_detail([(151,280),(220,280),(220,394),(151,394)],
                    [(915.8,181.5),(939,180.5),(939,217.5),(915.8,218.5)],True)
    v.line([(902,217.6),(909.8,215),(916,214.8)],'#736d5b',2)
    v.line([(902,219),(910,216.5),(916,216)],'#3e3b2f',3)
    v.line([(939,215),(946,214.5)],'#b3a68b',2)
    # Contrafortes escalonados projetam as bases para a frente e deixam a grade
    # ao fundo do vão. A lateral fica mais escura que o espelho voltado à rua.
    for x,y in [(908.5,201),(939,199)]:
        v.stone([(x-2,y+3),(x+1.5,y+5),(x+1.5,y+18),(x-3.5,y+16)],True)
        v.stone([(x+1.5,y+5),(x+5,y+4),(x+5.8,y+17),(x+1.5,y+18)])
        v.poly([(x-2,y+3),(x,y-3),(x+4,y-4),(x+5,y+4),(x+1.5,y+5)],'#a59b81')
        v.line([(x-.8,y-.4),(x+4.4,y-1.2)],'#6e6959',2)
        v.line([(x+1.5,y+5),(x+5,y+4)],'#c1b29a',2)
    v.line([(900.5,158),(900.5,164),(902,165)],'#3e3a32',3)
    v.line([(910,169),(944,166.4)],'#4d493d',3)
    # As aduelas entram nas juntas do pano existente em vez de contornar a
    # torre com uma régua reta. A face leste permanece na sombra do palácio.
    for x,y in [(902,181),(900.5,195),(903,209)]:
        v.stone([(x-2,y),(x+2.4,y-1.3),(x+2.4,y+2.7),(x-2,y+3.7)],True)


def archive(v):
    # Galeria lateral à cabeceira do templo: um oriel com janelas altas,
    # prateleiras no térreo e frontão em duas águas encostado à parede norte.
    v.shadow([(287,158),(316,140),(344,161),(341,209),(319,213),(291,200)])
    v.poly([(290,157),(312,148),(339,164),(339,206),(314,208),(293,198)],'#514332')
    v.stone([(291,160),(313,153),(313,203),(291,194)],True)
    v.stone([(313,153),(336.5,166),(336.5,209),(313,202)])
    # Três nichos na face que acompanha a rua em perspectiva.
    for i in range(3):
        x=292+i*6.2;y=168+i*1.8
        arch=[(x,y+11),(x,y+1.2),(x+1,y-1),(x+2.4,y-3.5),(x+4.4,y-.3),(x+4.8,y+1.4),(x+4.8,y+12.6)]
        v.line(arch,'#c7b898',3)
        v.poly(arch,'#3d3428')
        v.poly([(x+.7,y+1),(x+2.5,y-2),(x+4,y+1.8),(x+4,y+7.5),(x+.7,y+6.5)],'#e9bc60')
        v.line([(x+1.4,y+.7),(x+2.4,y-1.2)],'#ffe39a',2)
        v.line([(x+2.6,y-.6),(x+2.6,y+7.1)],'#665338',1)
        v.line([(x+.7,y+4),(x+4,y+5)],'#7f6945',1)
        for band in range(2):
            yy=y+11+band*4
            for j,col in enumerate(('#84604a','#55685e','#b19153','#916d66')):
                v.line([(x+j+.7,yy),(x+j+.7,yy+2+j%2)],col,2)
            v.line([(x-.3,yy+3),(x+5.1,yy+4.6)],'#64513d',2)
    # Telhado alto com crista transversal, orientado como a parede lateral.
    v.poly([(285,158),(300,142),(315,136),(337,156),(339,166),(312,169)],'#42362a')
    v.surface([(302,140),(313,136),(334,155),(312,166)],'roof_redtile','#413b39','#a37557')
    v.surface([(289,155),(302,140),(312,166),(287,158)],'roof_redtile','#4f4542','#b28b6b')
    v.line([(287,158),(312,168),(337,157)],'#4e3b29',4)
    v.line([(287,156.8),(312,166.5),(337,155.5)],'#c4a778',2)
    v.line([(302,140),(313,136),(335,155)],'#c8a483',2)
    v.native_detail([(25,158),(164,27),(189,111),(62,230)],
                    [(302,140),(313,136),(334,155),(312,165.5)],
                    recolor=('#482e28','#be7554'))
    # Frontão de alvenaria com óculo circular sobre a folha de madeira.
    v.poly([(313,166),(325,151),(338,160),(337,176),(312,181)],'#6d6254')
    v.stone([(315,169),(325,155),(336,162),(333,176)],True)
    v.line([(311,168),(325,150),(339,160)],'#40352b',6)
    v.line([(311,166),(325,148.5),(340,158.5)],'#c7ab80',3)
    v.poly([(319,171),(319,167),(322,162.5),(326,163),(328,166.5),(328,170.7),(325,173.5),(321,173)],'#423b30')
    v.poly([(321,170),(321,166.6),(323,164.5),(326.5,166.5),(326.4,170),(324,172)],'#ac915f')
    v.line([(323.8,164.6),(323.8,172)],'#554838',2)
    v.line([(321,168),(326.3,168.5)],'#554838',1)
    v.line([(314,204),(314,185),(315,180),(319,175.5),(323,174),(328,176),(333,180),(334,185),(334,207)],'#4d4235',7)
    v.line([(313.3,203),(313.3,184),(315,179),(319,175),(323,173.6),(328,175.3),(333.7,179.6),(334.8,184.4),(334.8,206)],'#baa98a',3)
    v.native_detail([(151,280),(220,280),(220,394),(151,394)],
                    [(310.7,173),(335.8,176.2),(335.8,207),(310.7,204)],True)
    v.line([(313,136),(317,138.3),(338.2,155)],'#79513b',4)
    v.line([(313.2,135.2),(318,138)],'#c78a63',2)


def prison_gate(art):
    v=art.convert('RGB');d=ImageDraw.Draw(v);w,h=v.size
    d.rounded_rectangle((2,2,w-3,h-3),radius=w//2-2,fill='#39372e')
    d.rectangle((2,17,w-3,h-3),fill='#39372e')
    for x in range(4,w-3,5):
        d.rectangle((x,8+max(0,abs(x-w//2)//2),x+2,h-5),fill='#736f5e')
        d.line((x,10+max(0,abs(x-w//2)//2),x,h-5),fill='#a2977b')
    for y in [19,h-14,h-6]:
        d.rectangle((3,y,w-4,y+2),fill='#686554')
        d.line((3,y,w-4,y),fill='#a0957d')
    d.rectangle((w-9,h//2,w-5,h//2+6),fill='#54472f')
    d.rectangle((w-8,h//2,w-6,h//2+3),fill='#bc9860')
    return v


def compose(art, rec, material_dir):
    if rec['id']=='porta-Prison':
        result=prison_gate(art)
    elif rec['id'] in ('predio-camara','predio-templo'):
        v=Elevation(art,rec,material_dir)
        if rec['id']=='predio-camara':
            registry(v);prison(v)
        else:
            archive(v)
        # A luz local vem da mesma pintura que ilumina o prédio principal.
        # Preserva a oclusão junto às pilastras e a luz lateral sobre as pedras.
        original=np.asarray(art.convert('RGB'),dtype=float)
        painted=np.asarray(v.image,dtype=float)
        mask=np.any(original!=painted,axis=2)
        lum=cv2.cvtColor(original.astype(np.float32),cv2.COLOR_RGB2GRAY)
        light=cv2.GaussianBlur(lum,(0,0),2)
        factor=np.clip(.61+light/245,.68,1.19)[...,None]
        depth=(lum-cv2.GaussianBlur(lum,(0,0),1))[...,None]
        painted=np.clip(painted*factor + depth*.22,0,255)
        sy,sx=np.indices(mask.shape)
        sx=sx*.5+rec['x'];sy=sy*.5+rec['y']
        # Arbustos no pé do edifício continuam na frente das paredes novas.
        r,g,b=original[:,:,0],original[:,:,1],original[:,:,2]
        leaves=(g>r*1.11)&(g>b*1.5)
        mask&=~(leaves&(sy>192))
        if rec['id']=='predio-camara':
            # A ala de guarda termina na faixa bordada que pertence ao palácio.
            mask&=~((sx>=943)&(sy>=179)&(sy<210))
        original[mask]=painted[mask]
        result=Image.fromarray(np.uint8(original))
    else:
        return art
    result.putalpha(art.getchannel('A'))
    return result

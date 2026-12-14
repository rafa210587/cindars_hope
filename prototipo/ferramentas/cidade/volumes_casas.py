"""Volumes residenciais registrados à porta e aos beirais da cidade (arte em escala 2x)."""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image


@lru_cache(maxsize=8)
def source(folder, name):
    image = Image.open(folder / (name + '.png')).convert('RGBA')
    # O keyart v2 tem alguns pixels de estudo nos cantos da prancha.
    # Este quadro de referência inclui somente os volumes mapeados abaixo.
    return np.array(image.crop(image.getbbox()).resize((200, 200), Image.Resampling.LANCZOS))


def face(base, donor, vertices, corners, outline=None, dye=None, strength=1):
    """Projeta um plano do desenho original com sua transparência e a luz da rua."""
    h,w=base.shape[:2]
    matrix=cv2.getPerspectiveTransform(np.float32(vertices),np.float32(corners))
    sampled=cv2.warpPerspective(donor,matrix,(w,h),flags=cv2.INTER_LINEAR)
    mask=np.zeros((h,w),np.uint8)
    cv2.fillPoly(mask,[np.int32(outline if outline is not None else corners)],255)
    alpha=(np.minimum(cv2.distanceTransform(mask,cv2.DIST_L2,3)/1.7,1)
           *sampled[:,:,3]/255*strength)[:,:,None]
    rgb=sampled[:,:,:3].astype(float)
    if dye is not None:
        rgb*=dye
    base[:,:,:3]=np.rint(base[:,:,:3]*(1-alpha)+np.clip(rgb,0,255)*alpha).astype(np.uint8)


def courier(base,folder):
    # A ala do correio é mais baixa que o corpo da varanda. Cada volume
    # leva o contorno da própria cobertura, inclusive da chaminé da ala.
    timber=source(folder,'farmhouse_keyart_v2')
    h,w=base.shape[:2]
    volume=Image.new('RGBA',(w,h))
    def wing(bounds,target):
        l,t,r,b=bounds
        donor=timber[t:b,l:r].copy()
        sh,sw=donor.shape[:2]
        m=cv2.getPerspectiveTransform(np.float32([(0,0),(sw,0),(sw,sh),(0,sh)]),
                                      np.float32(target))
        part=cv2.warpPerspective(donor,m,(w,h),flags=cv2.INTER_LINEAR)
        part[:,:,:3]=np.clip(part[:,:,:3]*np.array([1.04,.94,.88]),0,255)
        volume.alpha_composite(Image.fromarray(part))

    # Empena alta. Esta parte do desenho termina na junta vertical da ala.
    wing((77,10,186,165),[(65,2),(172,3),(172,169),(64,176)])
    # A chaminé e a lucarna seguem o telhado baixo. O desnível na junta
    # interrompe de fato o contorno, deixando ver o terreno entre as alas.
    wing((17,31,78,173),[(8,72),(70,69),(70,177),(13,175)])
    top=np.asarray(volume).copy()
    old_alpha=base[:,:,3].copy()
    # Fecha só o corpo desenhado; vegetação e soleira da base sobrevivem.
    # As aberturas originais do atlas continuam reservadas às folhas móveis.
    edge=np.interp(np.arange(w),[0,19,70,93,126,138,156,168,185],
                   [175,167,170,178,175,170,168,163,168])
    apron=np.uint8(255*np.clip((np.arange(h)[:,None]-edge)/2,0,1))
    base[:,:,3]=np.minimum(old_alpha,np.maximum(apron,top[:,:,3]))
    a=top[:,:,3:4]/255
    base[:,:,:3]=np.rint(base[:,:,:3]*(1-a)+top[:,:,:3]*a).astype(np.uint8)
    # O beiral da varanda e seus apoios continuam centrados na porta real.
    face(base,timber,[(81,127),(149,128),(148,171),(81,170)],
         [(66,122),(137,123),(136,179),(66,179)])


def licensing_office(base,folder):
    # Cobertura de ardósia com duas quebras de inclinação e tímpano de
    # madeira. A casa tem um salão único, com janela sobre a entrada.
    roof=source(folder,'barn_keyart_v4')
    face(base,roof,[(0,37),(194,34),(194,136),(0,136)],
         [(13,57),(154,50),(154,143),(14,146)],
         [(13,56),(79,15),(149,51),(155,117),(155,142),(14,146),(12,109)],
         (.97,1.04,1.12))
    # Os dois panos de alvenaria têm janelas de guilhotina sob o mesmo
    # tímpano. A soleira do tabelião permanece ao centro da composição.
    stone=source(folder,'wall_stone')
    window=source(folder,'town_house_blue_gable_keyart')
    for left,right,top,bottom in [(23,65,141,177),(101,140,138,175)]:
        face(base,stone,[(19,9),(139,9),(139,100),(19,100)],
             [(left,top),(right,top),(right,bottom),(left,bottom)],
             dye=(.84,.83,.82))
        face(base,window,[(47,127),(74,127),(74,163),(47,163)],
             [(left+6,top+1),(right-5,top+1),(right-5,bottom-2),(left+6,bottom-2)])
    # O lintel acompanha todo o salão sobre as janelas e o vão central.
    timber=source(folder,'farmhouse_keyart_v2')
    face(base,timber,[(22,148),(80,148),(80,154),(22,154)],
         [(22,137),(144,134),(144,140),(22,144)])


def conservatory(base,folder):
    # Uma estufa de meia água apoia-se na viga esquerda da casa de Sylveth.
    # A bancada de plantas fica atrás do vidro, sem uma segunda porta na rua.
    glass=source(folder,'greenhouse_keyart_v4')
    # Plano envidraçado inclinado entre a empena e a borda da fachada.
    face(base,glass,[(2,44),(94,5),(94,86),(2,122)],
         [(12,111),(76,94),(87,121),(21,137)],dye=(.89,.96,.89))
    # A frente acompanha a parede da casa. A lateral retorna para a sombra.
    face(base,glass,[(5,127),(95,127),(95,189),(5,189)],
         [(21,137),(87,121),(87,169),(22,178)],dye=(.92,.94,.82))
    face(base,glass,[(2,127),(38,127),(38,189),(2,189)],
         [(12,111),(21,137),(22,178),(13,166)],dye=(.65,.72,.69))


def shop(base,folder):
    # A galeria do armazém ocupa toda a frente: a cobertura apoia-se na
    # arquitrave, projetando sombra sobre os fardos sob os dois vãos.
    stock=source(folder,'wine_shed_keyart_v4')
    timber=source(folder,'farmhouse_keyart_v2')
    face(base,timber,[(23,121),(76,121),(76,166),(23,166)],
         [(42,145),(96,141),(96,185),(42,187)],dye=(1.13,1.06,.90))
    face(base,stock,[(65,102),(168,102),(168,183),(65,183)],
         [(130,142),(176,140),(176,184),(130,187)],dye=(1.08,1.02,.88))
    face(base,stock,[(6,44),(99,6),(96,79),(5,112)],
         [(40,128),(161,118),(179,138),(44,151)],dye=(1.06,1.02,1.00))
    face(base,stock,[(105,4),(195,39),(195,112),(109,80)],
         [(161,118),(177,124),(184,143),(179,138)],dye=(.89,.88,.88))
    for left,top,bottom in [(45,148,186),(90,144,185),(134,140,181),(176,138,178)]:
        face(base,timber,[(144,137),(149,137),(149,173),(144,173)],
             [(left,top),(left+4,top),(left+4,bottom),(left,bottom)])
def compose(art,rec,MATERIAL):
    builder={'predio-pip':courier,'predio-tovin':licensing_office,
             'predio-residencia-1':conservatory,'predio-residencia-2':shop}.get(rec['id'])
    if not builder:
        return art
    target=np.array(art)
    builder(target,MATERIAL)
    return Image.fromarray(target)

"""Recorta as quatro fachadas do terreiro nos pixels nativos do vale."""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image,ImageDraw,ImageFilter

root=Path(__file__).resolve().parents[2]
dest=root/'arte/fazenda'
ref=Image.open(root/'referencias/vale.webp').convert('RGB')
polys=[
 [(483,651),(518,625),(522,624),(556,649),(557,679),(552,681),(552,706),(532,710),(485,710),(485,681),(482,681)],
 [(571,636),(615,607),(624,606),(670,633),(672,684),(668,688),(668,725),(640,730),(600,728),(575,725),(575,687),(571,684)],
 [(685,654),(704,643),(707,631),(717,627),(722,629),(722,636),(735,625),(743,633),(744,624),(751,624),(753,639),(778,653),(779,683),(774,688),(774,726),(760,730),(746,739),(714,739),(711,726),(692,725),(692,687),(685,684)],
 [(794,646),(837,624),(844,622),(885,643),(888,679),(880,682),(880,729),(866,732),(863,743),(829,743),(827,730),(800,730),(800,684),(793,683)]
]
boxes=[(478,620,561,715),(566,599,677,735),(680,616,785,745),(789,616,894,748)]
scenes=[('coop',447,593,1.26),('barn',545,556,1.40),('cheese',691,593,1.22),('wine',813,584,1.26)]
mask=Image.new('L',ref.size)
frame=Image.new('RGBA',ref.size)
for poly,box,(name,x,y,scale) in zip(polys,boxes,scenes):
    rough=Image.new('L',ref.size);ImageDraw.Draw(rough).polygon(poly,fill=255)
    a=np.asarray(rough.crop(box));im=np.array(ref.crop(box));k=np.ones((3,3),np.uint8)
    g=np.where(cv2.dilate(a,k,iterations=4)>0,cv2.GC_PR_BGD,cv2.GC_BGD).astype('uint8')
    g[a>0]=cv2.GC_PR_FGD;g[cv2.erode(a,k,iterations=4)>0]=cv2.GC_FGD
    cv2.setRNGSeed(72);cv2.grabCut(im,g,None,np.zeros((1,65),float),np.zeros((1,65),float),5,cv2.GC_INIT_WITH_MASK)
    valid=(g==cv2.GC_FGD)|(g==cv2.GC_PR_FGD)
    sprite=Image.fromarray(im).convert('RGBA');sprite.putalpha(Image.fromarray(valid.astype('uint8')*255))
    if name in ('cheese','wine'):
        # Um vão de serviço em escala humana fica ao lado da cuba ou das barricas.
        dl,dt=(747,688) if name=='cheese' else (843,687)
        doorway=ref.crop((597,681,644,727)).resize((29,40),Image.Resampling.LANCZOS)
        sprite.paste(doorway,(dl-box[0],dt-box[1]))
    sprite.save(dest/('fachada-'+name+'.png'),optimize=True)
    mask.paste(rough.crop(box).filter(ImageFilter.MaxFilter(9)),box[:2])
    frame.alpha_composite(sprite.resize((round(sprite.width*scale),round(sprite.height*scale)),Image.Resampling.NEAREST),(x,y))
# O vão novo remove a travessa frontal. A terra continua do terreiro até a porta.
ImageDraw.Draw(mask).rectangle((480,726,510,746),fill=255)
# Recuar o flanco do piquete abre a passagem de serviço do celeiro.
rail=[(554,679),(561,679),(561,743),(540,746),(539,734),(553,731)]
rm=Image.new('L',ref.size);ImageDraw.Draw(rm).polygon(rail,fill=255)
part=ref.crop((539,677,563,748)).convert('RGBA')
part.putalpha(rm.crop((539,677,563,748)))
part.save(dest/'cerca-galinheiro.png',optimize=True)
ImageDraw.Draw(mask).polygon(rail,fill=255)
a=np.array(mask.filter(ImageFilter.GaussianBlur(1)))
x0,y0,x1,y1=mask.getbbox();x0-=3;y0-=3;x1+=3;y1+=3
yy,xx=np.indices((y1-y0,x1-x0));yy+=y0;xx+=x0
donor=np.asarray(ref.crop((261,609,309,646))).astype(float)
path=np.asarray(ref.crop((563,755,610,764))).astype(float)
grain=donor[(yy+np.round(3*np.sin(xx/23)).astype(int))%37,xx%48]
road=path[yy%9,xx%47]
for x in (498,621,755,884):
    blend=np.clip((13-np.abs(xx-x))*.15,0,1)*np.clip((yy-714)/18,0,1)
    grain=grain*(1-blend[...,None])+road*blend[...,None]
patch=Image.fromarray(grain.astype('uint8')).convert('RGBA');patch.putalpha(Image.fromarray(a[y0:y1,x0:x1]))
patch.save(dest/'terreiro-solo.png',optimize=True)
print(x0,y0,patch.size)
base=ref.convert('RGBA');base.alpha_composite(patch,(x0,y0));base.alpha_composite(frame)
base.crop((409,543,961,784)).convert('RGB').save(root.parent/'Library/terreiro-edicao.png')

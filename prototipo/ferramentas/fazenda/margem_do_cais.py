"""Alarga a margem junto à vinícola e liga a estrada do terreiro ao cais."""
from pathlib import Path
from math import sin
from PIL import Image

proto = Path(__file__).resolve().parents[2]
vale = Image.open(proto / 'referencias/vale.webp').convert('RGB')
patch = Image.new('RGBA', (70, 147))
for j in range(patch.height):
    y = 631 + j
    # A margem avança no lago à altura do telhado e retorna à curva original.
    shore = 970 + max(0, (y-700)*.32) + 1.2*sin(y*.19)
    center = 957 - max(0, y-738)*.63
    for i in range(patch.width):
        x = 917+i
        fade = min(1, j/9, (146-j)/10, (x-917)/12, (shore+4-x)/4)
        if fade <= 0:
            continue
        grass = vale.getpixel((267+(x+int(3*sin(y/9)))%41, 610+y%32))
        if x > shore-4 and y < 735:
            grass = vale.getpixel((944+int(x-shore)+4, 664+y%18))
        road = vale.getpixel((580+(x+y//9)%53, 754+y%10))
        mix = max(0, min(1, (11+1.5*sin(y*.17)-abs(x-center))/4))
        color = tuple(round(a*(1-mix)+b*mix) for a,b in zip(grass,road))
        patch.putpixel((i,j), (*color,round(255*fade)))
patch.save(proto/'arte/fazenda/margem-do-cais.png', optimize=True)

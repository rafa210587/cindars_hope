"""Extrai a margem de pedra na escala da cidade e a máscara de seleção."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = (124, 424)
paint = Image.open(Path(__file__).with_name('pintura-acesso-peixaria.webp')).convert('RGBA')

# O contorno externo atravessa água, relva e calçada existentes, longe dos
# degraus. O cais e a casa originais ocupam planos independentes acima da margem.
outline = [(237,433),(250,438),(267,453),(253,465),(235,462),(222,473),
           (210,480),(207,490),(211,508),(206,529),(206,540),(196,546),
           (174,558),(165,551),(165,544),(156,533),(141,527),(135,508),
           (137,494),(141,479),(148,465),(161,461),(181,461),(202,453),(222,448)]
mask = Image.new('L',paint.size)
ImageDraw.Draw(mask).polygon([(x-ORIGIN[0],y-ORIGIN[1]) for x,y in outline],fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(2))
# O atlas do cais contém uma franja de água entre os postes. A margem cobre
# essa água até a primeira tábua, preservando a madeira da pintura pixel a pixel.
original = Image.open(ROOT/'referencias/cidade.webp').convert('RGB')
for y in range(528, ORIGIN[1]+paint.height):
    for x in range(154, 211):
        r,g,b = original.getpixel((x,y))
        if r > g and r > 1.2*b:
            mask.putpixel((x-ORIGIN[0],y-ORIGIN[1]),0)
paint.putalpha(mask)
paint.save(ROOT/'arte/ponte-peixaria.png',optimize=True)

def selection(image, origin):
    alpha = image.getchannel('A')
    rows = []
    for y in range(image.height):
        row = []
        last = False
        for x in range(image.width+1):
            opaque = x < image.width and alpha.getpixel((x,y)) >= 128
            if last != opaque:
                row.append(x)
            last = opaque
        rows.append(row)
    return json.dumps(dict(x=origin[0], y=origin[1], linhas=rows),separators=(',',':'))

deck = Image.open(ROOT/'arte/cidade/piso-peixaria.png')
(ROOT/'passarela-mascara.js').write_text(
    '// Gerado por ferramentas/cidade/passarela.py.\n'
    +'globalThis.MascaraPassarela='+selection(paint, ORIGIN)+';\n'
    +'globalThis.MascaraCaisPeixaria='+selection(deck, (175,537))+';\n', encoding='utf8')

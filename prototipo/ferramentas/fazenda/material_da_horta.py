"""Gerar a terra em repouso e os sulcos a partir de ground_soil da fazenda Unity."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFilter

proto = Path(__file__).resolve().parents[2]
out = proto / 'arte/fazenda'
soil = Image.open(proto.parent / 'Assets/_Game/Art/Generated/World/tiles/ground_soil.png').convert('RGB')
rng = Random(742)

# A máscara original já respeita as pedras da travessia, o canal e a relva.
rect = (580, 325, 870, 580)
old = Image.open(proto / 'arte/fazenda-solo.png').crop(rect)
w, h = old.size
cloud = Image.frombytes('L', (25, 24), bytes(rng.randrange(256) for _ in range(25 * 24)))
cloud = cloud.resize((w, h), Image.Resampling.BICUBIC)
field = Image.new('RGBA', old.size)
for y in range(h):
    for x in range(w):
        alpha = old.getpixel((x, y))[3]
        if alpha:
            # Manchas largas e pequenos torrões, evitando carimbar uma telha inteira.
            u = (x + 11 * (y // 16) + 17 * (x // 25)) % 64
            v = (y + 7 * (x // 20)) % 64
            detail = (soil.getpixel((u, v))[0] - 92) * .27
            value = detail + (cloud.getpixel((x, y)) - 128) * .13
            field.putpixel((x, y), tuple(round(c + value * k) for c, k in [(92, 1), (67, .78), (35, .50)]) + (alpha,))
field.save(out / 'terra-do-vale.png', optimize=True)

width, height = 38, 23
atlas = Image.new('RGBA', (width * 4, height * 2))
outline = [(2,8),(4,5),(8,5),(10,3),(16,3),(18,2),(28,3),(31,4),
           (33,6),(35,8),(35,13),(33,16),(29,17),(27,19),(19,19),(16,20),
           (10,19),(7,17),(4,17),(3,14),(1,13)]
for i in range(4):
    mask = Image.new('L', (width, height))
    ImageDraw.Draw(mask).polygon([(x+rng.choice([-1,0,0,1]),y+rng.choice([-1,0,0,1]))
                                  for x,y in outline], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(.85))
    material = Image.new('RGB', (width, height))
    for y in range(height):
        for x in range(width):
            u = (x + 13*i) % 64
            v = (y*2 + i*3 + int((x-19)**2/110)) % 64
            red,green,blue=soil.getpixel((u,v))
            material.putpixel((x,y),(round(red*.76+17),round(green*.80+13),round(blue*.81+8)))
    for wet in [0,1]:
        patch = material.copy()
        if wet:
            patch = Image.merge('RGB',tuple(channel.point(lambda n,k=k,b=b:round(n*k+b))
                                            for channel,k,b in zip(material.split(),(.63,.71,.78),(1,3,5))))
        patch.putalpha(mask)
        atlas.paste(patch,(i*width,wet*height))
atlas.save(out / 'sulcos-do-vale.png',optimize=True)

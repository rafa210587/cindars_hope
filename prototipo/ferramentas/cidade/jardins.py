"""Peças de jardim dos quintais das duas oficinas, em coordenadas da cidade."""
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


FOLIAGE = Path(__file__).resolve().parents[3] / "Assets/_Game/Art/Generated/World/foliage"

# ID, tipo, desenho, centro do pé, largura/altura e posição na página 2.
PLANTS = (
    ("padaria-groselha", "arbusto", "bush_berry", 420, 286, 18, 16, 1, 1),
    ("padaria-margaridas", "flores", "flower_patch", 429, 285, 12, 13, 21, 1),
    ("padaria-erva-doce", "flores", "wildflowers_keyart_v4", 462, 289, 14, 12, 35, 1),
    ("padaria-loureiro", "arbusto", "undergrowth_keyart_v4", 474, 299, 19, 21, 51, 1),
    ("padaria-calendula", "flores", "flower_patch", 477, 303, 11, 12, 72, 1),
    ("alquimia-avelaneira", "arbusto", "undergrowth_keyart_v4", 844, 307, 25, 25, 85, 1),
    ("alquimia-verbena", "flores", "flower_patch", 869, 308, 13, 15, 112, 1),
    ("alquimia-murta", "arbusto", "bush_leafy", 890, 327, 18, 17, 127, 1),
    ("alquimia-hissopo", "flores", "wildflowers_keyart_v4", 905, 332, 13, 13, 147, 1),
)
EXTRAS = [
    dict(id="jardim-" + name, tipo=kind, x=cx - w // 2, y=foot - h + 1,
         w=w, h=h, pe=foot, enderecos=[], atlas=[2, u, v])
    for name, kind, _, cx, foot, w, h, u, v in PLANTS
]
SOURCES = {"jardim-" + entry[0]: entry[2] for entry in PLANTS}


@lru_cache(maxsize=None)
def _source(name):
    with Image.open(FOLIAGE / (name + ".png")) as file:
        sprite = file.convert("RGBA")
    return sprite.crop(sprite.getchannel("A").getbbox())


def render(rec):
    name = rec["id"]
    sprite = _source(SOURCES[name]).resize((2 * rec["w"], 2 * rec["h"]),
                                           Image.Resampling.LANCZOS)
    pixels = np.asarray(sprite).copy()
    rgb = pixels[..., :3].astype(float)
    r, g, b = rgb.transpose(2, 0, 1)
    foliage = (g >= r) & (g > b)
    if SOURCES[name] == "flower_patch":
        # Cores quentes no jardim comestível. Na alquimia, flores violetas
        # e azuladas repetem a cor dos frascos da oficina.
        blossom = (~foliage) & (rgb.max(axis=2) - rgb.min(axis=2) > 32)
        light = rgb.max(axis=2)
        tint = (.78, .54, .87) if "alquimia" in name else (1., .77, .41)
        if name.endswith("margaridas"):
            tint = (.97, .88, .68)
        rgb[blossom] = light[blossom, None] * tint
    rgb[foliage] *= (.92, .89, 1.04)
    pixels[..., :3] = rgb.clip(0, 255).astype(np.uint8)
    pixels[..., 3] = np.where(pixels[..., 3] >= 96, 255, 0)
    pixels[pixels[..., 3] == 0] = 0
    plant = Image.fromarray(pixels)
    # Achata a silhueta sobre o solo em direção oposta à luz. Folhas vazadas
    # e talos produzem sombras distintas na terra, mesmo nos vasos menores.
    shadow_h = max(3, plant.height // 5)
    projected = plant.getchannel("A").resize((plant.width - 2, shadow_h),
                                              Image.Resampling.BOX)
    projected = projected.filter(ImageFilter.GaussianBlur(.65))
    shade = Image.new("RGBA", projected.size, (42, 43, 25, 0))
    shade.putalpha(projected.point(lambda alpha: round(alpha * .42)))
    canvas = Image.new("RGBA", plant.size)
    canvas.alpha_composite(shade, (2, plant.height - shadow_h))
    canvas.alpha_composite(plant)
    return canvas

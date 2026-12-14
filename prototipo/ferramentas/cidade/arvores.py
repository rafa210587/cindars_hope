"""Árvores individuais do protótipo com a arte-fonte de Vaalara."""
from functools import lru_cache
from hashlib import blake2s
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image


WORLD = Path(__file__).resolve().parents[3] / "Assets/_Game/Art/Generated/World"
SOURCES = {
    "abeto": "trees/tree_pine.png",
    "pinho": "trees/tree_pine_keyart_v4.png",
    "carvalho": "trees/tree_oak.png",
    "carvalho-jovem": "foliage/tree_keyart_v4_01.png",
    "macieira": "trees/tree_apple.png",
}


@lru_cache(maxsize=None)
def _source(species):
    with Image.open(WORLD / SOURCES[species]) as file:
        rgba = file.convert("RGBA")
    return rgba.crop(rgba.getchannel("A").getbbox())


def _species(rec, rng):
    if rec["id"] == "arvore-urbana-18":
        return "macieira"
    if rec["id"] == "arvore-urbana-16":
        return "abeto"
    if rec["id"] == "arvore-da-praca":
        return "pinho"
    if rec["id"] in ("arvore-urbana-21", "arvore-urbana-23"):
        return "macieira"
    if rec["w"] / rec["h"] < .66 or rec["id"].startswith("arvore-bosque-"):
        return rng.choice(("abeto", "pinho", "abeto", "carvalho-jovem"))
    return rng.choice(("carvalho", "carvalho-jovem", "carvalho"))


def render(rec):
    """Gera a peça RGBA na escala do atlas (2x), ancorada pelos pés."""
    if rec["tipo"] != "arvore":
        raise ValueError(f"Componente inválido: {rec['id']}")
    seed = blake2s(rec["id"].encode(), digest_size=8).digest()
    rng = Random(seed)
    species = _species(rec, rng)
    source = _source(species)
    w, h = rec["w"] * 2, rec["h"] * 2
    # Na borda norte só a parte inferior da árvore entra no mapa.
    full_h = max(h, round(w * 1.8)) if rec["y"] == 0 else h
    # A luz das fontes vem da esquerda. Varie os lobos de cada lado sem
    # espelhar a iluminação, mantendo fixos o colo da raiz e o seu apoio.
    levels = np.array([0, .18, .37, .60, .77, .89, 1.0])
    axis = np.array([rng.uniform(-.052, .052) for _ in levels])
    axis[-2:] = [rng.uniform(-.012, .012), 0]
    sides = [[rng.uniform(.83, .995) for _ in levels] for _ in range(2)]
    for side in sides:
        side[-2:] = [.96, .96]
    target_y = np.arange(full_h) / max(1, full_h - 1)
    knots = levels.copy()
    knots[1:-1] += [rng.uniform(-.032, .032) for _ in knots[1:-1]]
    t = np.interp(target_y, knots, levels)
    dx = (np.arange(w) + .5) / w - .5 - np.interp(t, levels, axis)[:, None]
    scale = np.where(dx < 0, np.interp(t, levels, sides[0])[:, None],
                     np.interp(t, levels, sides[1])[:, None])
    sx = np.floor((.5 + dx / scale) * w).astype(int)
    sy = np.rint(t * (full_h - 1)).astype(int)
    base = np.asarray(source.resize((w, full_h), Image.Resampling.LANCZOS))
    pixels = base[sy[:, None], sx.clip(0, w - 1)].copy()
    pixels[(sx < 0) | (sx >= w)] = 0

    # As copas da cidade refletem azul nas sombras e dourado nas pontas.
    rgb = pixels[..., :3].astype(float)
    green = (rgb[..., 1] > rgb[..., 0] * .94) & (rgb[..., 1] > rgb[..., 2] * 1.10)
    rgb[..., 0] *= np.where(green, rng.uniform(.81, .95), 1)
    rgb[..., 1] *= np.where(green, rng.uniform(.90, 1.04), 1)
    rgb[..., 2] += np.where(green, rng.uniform(5, 14), 2)
    pixels[..., :3] = rgb.clip(0, 255).astype(np.uint8)
    pixels[..., 3] = np.where(pixels[..., 3] >= 98, 255, 0)
    pixels[pixels[..., 3] == 0] = 0

    sprite = Image.fromarray(pixels)
    # Mantém contato mesmo que a ponta mais fina de uma raiz desapareça
    # com a redução para o tamanho de um exemplar pequeno.
    bottom = sprite.getchannel("A").getbbox()[3]
    foot = min(h, round((rec["pe"] - rec["y"] + 1) * 2))
    canvas = Image.new("RGBA", (w, h))
    canvas.paste(sprite, (0, foot - bottom))
    return canvas

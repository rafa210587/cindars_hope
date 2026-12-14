"""Harmoniza apenas a matriz rochosa das sete amostras de minério do Unity."""
from pathlib import Path
from PIL import Image

art = Path(__file__).resolve().parents[2] / "arte"
source = Image.open(art / "caverna-minerios-unity.png").convert("RGBA")
stone = [(104, 97, 87), (74, 93, 77), (92, 116, 135), (105, 77, 73),
         (96, 108, 94), (71, 85, 102), (107, 80, 103), (93, 81, 91), (87, 100, 117)]
atlas = Image.new("RGBA", (source.width, source.height * len(stone)))
for band, color in enumerate(stone):
    row = source.copy()
    if band:
        for y in range(row.height):
            for x in range(row.width):
                r, g, b, a = source.getpixel((x, y))
                # A matriz original tem matiz quente neutra. As inclusões de
                # cobre, prata, cristal e mithril conservam os pixels do atlas.
                if a and r >= g >= b and r-b < 54:
                    value = (r*0.30 + g*0.57 + b*0.13) / 99
                    rgb = tuple(min(255, round(k * value)) for k in color)
                    row.putpixel((x, y), (*rgb, a))
    atlas.paste(row, (0, band * source.height))
atlas.save(art / "caverna-minerios-biomas.png", optimize=True)

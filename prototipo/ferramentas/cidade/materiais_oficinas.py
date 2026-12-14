"""Transfere superfícies da arquitetura nativa de Vaalara para seus planos na cidade."""
import cv2
import numpy as np
from PIL import Image


# Cantos em sentido horário, primeiro na arte Unity e depois na pintura da cidade.
# O beiral, as vigas e a chaminé projetam-se sobre o plano e ficam fora do recorte.
SURFACES = {
    'predio-padaria': ('town_bakery_native_scale1_v03.png', [
        ([(25,158),(164,27),(189,111),(62,230)],
         [(408,294),(444.5,267),(447,291),(412,321)], .76),
        ([(164,27),(25,158),(62,230),(189,111)],
         [(446,267.6),(479,308),(480.7,316.3),(448.8,291)], .56),
        ([(162,184),(213,182),(214,247),(162,249)],
         [(441.6,314),(457.1,313.9),(457.1,332.5),(441.6,332.5)], .90),
        ([(101,292),(149,291),(149,355),(101,356)],
         [(426.2,344.3),(443,344.2),(443,363.6),(426.4,363.5)], .94),
    ]),
    'predio-alquimia': ('town_alchemy_native_v06.png', [
        ([(10,141),(150,16),(174,103),(57,215)],
         [(807.5,324),(843.8,289),(845.3,322.6),(807.3,350.6)], .70),
        ([(150,16),(10,141),(57,215),(174,103)],
         [(846.3,289.5),(880.5,314.8),(881.8,350.1),(847.2,322.4)], .57),
        ([(148,165),(190,163),(190,208),(148,209)],
         [(840.1,336.3),(851.7,336.3),(851.7,348.9),(840.1,348.9)], .88),
    ]),
}


def transfer(piece, record, material_dir):
    surfaces = SURFACES.get(record['id'])
    if not surfaces:
        return piece
    filename, patches = surfaces
    native = np.array(Image.open(material_dir / filename).convert('RGB'))
    base = np.array(piece)
    h, w = base.shape[:2]
    for source, target, strength in patches:
        dest = (np.float32(target) - [record['x'], record['y']]).astype('float32') * 2
        matrix = cv2.getPerspectiveTransform(np.float32(source), dest)
        surface = cv2.warpPerspective(native, matrix, (w, h))
        mask = np.zeros((h, w), np.uint8)
        cv2.fillConvexPoly(mask, np.rint(dest).astype('int32'), 255)
        inside = (mask != 0) & (base[:, :, 3] != 0)
        # Luz e cor vêm do edifício na cena. A articulação das telhas, caixilhos
        # e pedras vem do desenho nativo. Uma junta estreita preserva o encaixe.
        offset = np.mean(base[inside, :3], axis=0) - np.mean(surface[inside], axis=0)
        donor = np.clip(surface + offset, 0, 255)
        alpha = strength * np.minimum(1, cv2.distanceTransform(mask, cv2.DIST_L2, 3) / 3)
        alpha = alpha[:, :, None]
        base[:, :, :3] = np.rint(base[:, :, :3] * (1-alpha) + donor * alpha).astype('uint8')
    return Image.fromarray(base)

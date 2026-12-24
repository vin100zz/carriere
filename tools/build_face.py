"""Le masque du personnage : où est sa peau (rouge), ses cheveux (vert), sa barbe (bleu). Le jeu s'en sert pour lui
donner le visage choisi et le faire vieillir, quel que soit le maillot : la pose est la même dans tous les clubs.
Le personnage se lit dans data/packs : la médiane des clubs le donne net, et ce qui change d'un club à l'autre est le maillot.
python tools/build_face.py"""
import base64
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
clubs = np.stack([np.asarray(Image.open(io.BytesIO(base64.b64decode(images[0]))).convert("RGBA"))
                  for pack in sorted((ROOT / "data/packs").glob("*.json"))
                  for images in json.loads(pack.read_text("utf-8")).values()])
# Les images des clubs sont opaques : la silhouette, commune à tous, est dans img/contour.png.
rgb, alpha = np.median(clubs[..., :3], 0) / 255, np.asarray(Image.open(ROOT / "img/contour.png").convert("RGBA"))[..., 0] / 255
h, w = alpha.shape
ys, xs = np.mgrid[0:h, 0:w].astype(float)
top, low = rgb.max(-1), rgb.min(-1)
sat = (top - low) / np.maximum(top, 1e-6)
lum = rgb @ np.array([.299, .587, .114])


def ramp(x, a, b):
    return np.clip((x - a) / (b - a), 0, 1)


def oval(cx, cy, rx, ry, soft=.25):
    return ramp(((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2, 1 + soft, 1 - soft)


def blur(mask, radius):
    return np.asarray(Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(radius))) / 255


def shape(*points, k=8):
    """Un contour relevé à la main sur l'image, au bord lissé."""
    big = Image.new("L", (w * k, 260 * k))
    ImageDraw.Draw(big).polygon([(x * k, y * k) for x, y in points], fill=255)
    out = np.zeros((h, w))
    out[:260] = np.asarray(big.resize((w, 260), Image.BOX)) / 255
    return out


cover = ramp(clubs[..., :3].astype("f4").std(0).max(-1), 22, 45)
# Le blanc et l'iris, et rien d'autre : les cils et les paupières suivent la peau.
eyes = np.maximum(
    shape((111, 128), (112.5, 125), (115, 122), (118, 119.7), (121, 118.3), (126, 117.7), (131, 118.5), (135, 120),
          (137.5, 123), (138.8, 127), (140, 131), (139.3, 134), (137.5, 136.5), (134, 138.3), (129, 139), (123, 138.4),
          (118, 136), (114, 132.5), (111.5, 130)),
    shape((171, 129), (171.5, 125), (172, 122), (174, 119.5), (177, 117.8), (181, 116.8), (186, 116.3), (190, 117.3),
          (193.5, 119.5), (196, 122.5), (198, 126), (198.8, 129), (198, 132.5), (195, 135), (191, 136.8),
          (185, 137.4), (178, 137), (174, 135.5), (171.7, 133)))
# Le creux des oreilles et l'ombre des paupières sont sombres comme des cheveux, sans en être.
ears = np.maximum(
    shape((60, 119.5), (77.5, 119.5), (81, 122), (84, 125.5), (87, 130), (89.5, 133.5), (92.5, 138.5), (95, 142), (95, 170), (60, 170)),
    shape((245, 115.5), (227, 115.5), (224, 117.5), (222, 120), (219.8, 122), (218.3, 126), (217.3, 129.5), (215.8, 133),
          (214.8, 137), (212, 139.5), (212, 170), (245, 170)))
lids = np.maximum(oval(126, 128, 21, 15.5, .1), oval(185, 127, 19, 15.5, .1))
head = ys < 200
# Le cou, les avant-bras, les genoux : ailleurs, une ombre brune sur le tissu n'est pas de la peau.
bare = head | (ys < 245) * (np.abs(xs - 155) < 42) | (ys > 350) * (ys < 465) | (ys > 655) * (ys < 715)
# À la lisière, un pixel mêle cheveu et peau : sa clarté dit la part de chacun. Loin du visage, tout est cheveu, reflets compris.
face = (lum > .42) * (np.abs(xs - 154) < 58) * (ys > 50) * (ys < 143)
near = np.asarray(Image.fromarray((np.maximum(face, ears > .5) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(17))) > 0
hair = np.where(near, ramp(lum, .43, .17), 1) * (ys < 143) * (1 - np.maximum(ears, lids)) * (alpha > 0)
skin = (1 - hair) * (1 - eyes) * (1 - cover) * np.maximum(ramp(sat, .2, .4) * ramp(lum, .1, .2), head) * (alpha > 0) * bare
across = np.abs(xs - 155)
cheeks, jaw = 178 - .0125 * across ** 2, 203 - .0125 * across ** 2
beard = ramp(ys, cheeks - 3, cheeks + 4) * ramp(ys, jaw + 1, jaw - 4) * (across < 58)
beard = np.maximum(beard, oval(155, 165.5, 25, 4, .5)) * (1 - oval(156, 173, 23, 4.5, .4)) * skin * (ys < 205)
out = np.dstack([blur(skin, .4), blur(hair, .4), blur(beard, 1.2)])
Image.fromarray((out * 255).astype("uint8")).save(ROOT / "img/visage.png", optimize=True)


def mean(mask):
    chosen = mask > .8
    return [round(float(v)) for v in rgb[chosen].mean(0) * 255]


print("peau", mean(skin), "cheveux", mean(hair))

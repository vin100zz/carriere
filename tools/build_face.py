"""Le masque du personnage : où est sa peau (rouge), ses cheveux (vert), sa barbe (bleu). Le jeu s'en sert pour lui
donner le visage choisi et le faire vieillir, quel que soit le maillot : la pose est la même dans tous les clubs.
python tools/build_face.py CHEMIN_DE_FMASTRA"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SOURCE = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(SOURCE / "src"))
from api.kit_character import _BASE, Character  # noqa: E402

boy = Character(_BASE)
rgb, alpha, (h, w) = boy.rgb, boy.alpha, boy.shape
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


eyes = np.maximum(oval(126, 127, 18, 13), oval(184, 126, 18, 13))
hair = ramp(lum, .40, .27) * (ys < 143) * (1 - eyes) * (alpha > 0)
skin = (1 - hair) * (1 - eyes) * (1 - boy.cover) * ramp(sat, .2, .4) * ramp(lum, .1, .2) * (alpha > 0) * (ys < 860)
across = np.abs(xs - 155)
cheeks, jaw = 178 - .0125 * across ** 2, 203 - .0125 * across ** 2
beard = ramp(ys, cheeks - 3, cheeks + 4) * ramp(ys, jaw + 1, jaw - 4) * (across < 58)
beard = np.maximum(beard, oval(155, 165.5, 25, 4, .5)) * (1 - oval(156, 173, 23, 4.5, .4)) * skin * (ys < 205)
out = np.dstack([blur(skin, .4), blur(hair, .4), blur(beard, 1.2)])
Image.fromarray((out * 255).astype("uint8")).save(Path(__file__).parent.parent / "img/visage.png", optimize=True)


def mean(mask):
    chosen = mask > .8
    return [round(float(v)) for v in rgb[chosen].mean(0) * 255]


print("peau", mean(skin), "cheveux", mean(hair))

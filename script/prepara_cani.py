# Dalle foto scontornate (rgb + maschera) ai WebP in bianco e nero del sito, senza metadati.
# Uso: prepara_cani.py cartella-dei-ritagli cartella-di-arrivo. Gli originali non stanno nel repository.
import sys
from pathlib import Path

import numpy as np
from PIL import Image

DA, A = Path(sys.argv[1]), Path(sys.argv[2])
# nome: (taglio sinistra, alto, destra, basso in parti del ritaglio; altezza finale; specchio; chiaro più alto; gamma)
CANI = {
    "muso": (0.06, 0.03, 0.915, 0.80, 430, False, 0.90, 0.80),
    "bianco": (0, 0, 1, 0.97, 760, False, 0.90, 1.25),
    "chiaro": (0.05, 0.04, 0.95, 0.93, 480, False, 0.93, 0.78),
    "bruno": (0, 0.03, 1, 0.765, 360, True, 0.90, 0.72),
    "quattro": (0, 0, 1, 1, 540, True, 0.90, 0.95),
    "quinto": (0, 0, 0.82, 1, 280, True, 0.90, 0.95),
    "cuscino": (0, 0, 1, 1, 680, False, 0.84, 0.80),
}

for nome, (x0, y0, x1, y1, alta, specchio, luce, gamma) in CANI.items():
    rgb, maschera = Image.open(DA / f"{nome}.rgb.png").convert("RGB"), Image.open(DA / f"{nome}.a.png").convert("L")
    L, H = rgb.size
    riquadro = (int(x0 * L), int(y0 * H), int(x1 * L), int(y1 * H))
    rgb, maschera = rgb.crop(riquadro), maschera.crop(riquadro)
    a = np.clip((np.asarray(maschera, float) / 255 - 0.12) / 0.8, 0, 1)
    g = np.asarray(rgb.convert("L"), float) / 255
    dentro = g[a > 0.9]
    lo, hi = np.percentile(dentro, [1, 99])
    g = 0.05 + (luce - 0.05) * np.clip((g - lo) / (hi - lo), 0, 1) ** gamma
    im = Image.merge("LA", [Image.fromarray((c * 255).astype("uint8")) for c in (g, a)])
    im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 12)).getbbox())
    if specchio:
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if im.height > alta:
        im = im.resize((round(im.width * alta / im.height), alta), Image.Resampling.LANCZOS)
    im.convert("RGBA").save(A / f"{nome}.webp", quality=82, alpha_quality=90, method=6)
    print(nome, im.size, (A / f"{nome}.webp").stat().st_size)

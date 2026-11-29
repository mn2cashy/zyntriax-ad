"""Turn the 3200px Fusion turntable renders into clean 1200px frames.

Fusion's anti-aliasing is weak and its edge pixels are blended with the grey viewport
background, which shows as a halo on a dark video. So: re-colour the edge band from the
solid interior (inpaint), pull the alpha in by a couple of pixels, then downsample 3200 -> 1200
with Lanczos. The downsample is what makes the edges smooth.
"""
import os, sys
import cv2
import numpy as np
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), '..', 'out', 'zspin_hi')
DST = os.path.join(os.path.dirname(__file__), '..', 'public', 'zspin')
OUT = 1200

for name in sorted(os.listdir(SRC)):
    im = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_UNCHANGED)  # BGRA
    bgr, a = im[..., :3], im[..., 3]
    solid = (a >= 250).astype(np.uint8)
    solid = cv2.erode(solid, np.ones((5, 5), np.uint8))  # interior only, away from the fringe
    fringe = ((a > 0) & (solid == 0)).astype(np.uint8) * 255
    clean = cv2.inpaint(bgr, fringe, 6, cv2.INPAINT_TELEA)
    a2 = cv2.erode(a, np.ones((5, 5), np.uint8))  # tighten the edge ~2px at 3200
    a2 = cv2.GaussianBlur(a2, (3, 3), 0)
    rgba = np.dstack([clean[..., ::-1], a2])
    Image.fromarray(rgba, 'RGBA').resize((OUT, OUT), Image.LANCZOS).save(os.path.join(DST, name))
    sys.stdout.write('.'); sys.stdout.flush()
print('\ndone')

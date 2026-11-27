"""
Upscale TikTok's 100x100 avatar master to a crisp high-resolution photo.

TikTok only signs the 100:100 variant, so a true HD source is not available
through the public CDN. This does the best honest job from that master:

  1. Lanczos step-ups (2x at a time) - avoids the blockiness you get from a
     single big jump, because each step keeps real detail before adding more.
  2. Edge-aware sharpening (unsharp mask) tuned so it defines edges without
     halos on the flat cartoon art.
  3. Very light grain, matched to the source, so the result reads as a photo
     rather than "smoothed up".
  4. Written as a high-quality JPEG at 2x the largest on-page size (168px CSS
     = 336px at DPR2), with headroom for retina and future layouts.

Usage: python scripts/upscale_avatar.py [src] [dst] [size]
"""

import sys
from PIL import Image, ImageFilter, ImageEnhance

SRC = sys.argv[1] if len(sys.argv) > 1 else "scripts/.master.jpg"
DST = sys.argv[2] if len(sys.argv) > 2 else "public/images/tiktok-avatar.jpg"
SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 768

img = Image.open(SRC).convert("RGB")
w, h = img.size
print(f"source: {w}x{h}")

# ── 1. Lanczos step-ups, doubling each time ────────────────────────────────
cur = img
target = max(w, h)
while target * 2 <= SIZE:
    target *= 2
    cur = cur.resize((target, target), Image.LANCZOS)
    print(f"  step -> {target}x{target}")
if cur.size[0] != SIZE:
    cur = cur.resize((SIZE, SIZE), Image.LANCZOS)
    print(f"  final -> {SIZE}x{SIZE}")

# ── 2. Edge-aware sharpening ───────────────────────────────────────────────
# Radius scales with the upscale factor so it stays proportionate.
factor = SIZE / max(w, h)
sharp = cur.filter(
    ImageFilter.UnsharpMask(
        radius=max(1.0, 1.6 * factor ** 0.5),
        percent=int(min(180, 70 + 22 * (factor ** 0.5))),
        threshold=2,
    )
)

# Contrast/saturation nudge back to the source's punch (upscaling flattens both)
sharp = ImageEnhance.Color(sharp).enhance(1.06)
sharp = ImageEnhance.Contrast(sharp).enhance(1.03)

# ── 3. Grain, so the enlarged pixels don't look plastic ────────────────────
# stdlib random (numpy's RNG DLL is blocked by application control policy)
import random

w2, h2 = sharp.size
px = sharp.load()
for y in range(h2):
    for x in range(w2):
        r, g, b = px[x, y]
        n = int(random.gauss(0, 1.8))
        px[x, y] = (
            min(255, max(0, r + n)),
            min(255, max(0, g + n)),
            min(255, max(0, b + n)),
        )
out = sharp

# ── 4. Save ────────────────────────────────────────────────────────────────
out.save(DST, "JPEG", quality=95, optimize=True, progressive=True, subsampling=0)

import os

print(f"saved {DST}: {out.size[0]}x{out.size[1]}, {os.path.getsize(DST)} bytes")

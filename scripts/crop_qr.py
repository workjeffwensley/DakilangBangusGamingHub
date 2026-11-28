"""
Crop the GCash QR to the code alone and upscale it losslessly-clean.

Measured bounds of the code inside GCASHQRCODE.jpg: 193x193 at (143, 261).
A quiet zone (white margin) is required by QR scanners, so we add one rather
than cropping flush against the modules.
"""

from PIL import Image

SRC = "public/images/GCASHQRCODE.jpg"
DST = "public/images/GCASHQRCODE-ONLY.png"

img = Image.open(SRC).convert("RGB")

left, top, size = 143, 261, 193
pad = 16  # ~8% quiet zone on each side

box = (left - pad, top - pad, left + size + pad, top + size + pad)
qr = img.crop(box)
print("crop:", qr.size)

# 4x nearest-neighbour keeps module edges perfectly sharp (no blur, no ringing).
# QR codes upscale best with hard pixels, unlike photos.
OUT = 900
qr = qr.resize((OUT, OUT), Image.NEAREST)

# Pure white background behind the quiet zone, so prints/scans are unambiguous.
canvas = Image.new("RGB", (OUT, OUT), "white")
canvas.paste(qr, (0, 0))
canvas.save(DST, "PNG", optimize=True)

import os

print(f"saved {DST}: {canvas.size[0]}x{canvas.size[1]}, {os.path.getsize(DST)} bytes")

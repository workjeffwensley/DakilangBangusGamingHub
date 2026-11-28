from PIL import Image
import subprocess

img = Image.open("public/images/GCASHQRCODE-ONLY.png").convert("RGBA")
w, h = img.size
open("scripts/qr.raw", "wb").write(img.tobytes())

script = f"""
const fs = require('fs');
const jsQR = require('jsqr');
const data = new Uint8ClampedArray(fs.readFileSync('scripts/qr.raw'));
const code = jsQR(data, {w}, {h});
if (!code) {{ console.log('DECODE: FAILED'); process.exit(1); }}
console.log('DECODE: OK');
console.log('payload:', code.data);
"""
open("scripts/decode.cjs", "w").write(script)
r = subprocess.run(["node", "scripts/decode.cjs"], capture_output=True, text=True)
print(r.stdout or r.stderr[:400])

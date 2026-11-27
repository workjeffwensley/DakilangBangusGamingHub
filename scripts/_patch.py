import re
p = "scripts/upscale_avatar.py"
s = open(p, encoding="utf-8").read()
s = s.replace(
    "import numpy as np\n\narr = np.asarray(sharp).astype(np.int16)\nrng = np.random.default_rng(7)\nnoise = rng.normal(0, 2.2, arr.shape).astype(np.int16)\narr = np.clip(arr + noise, 0, 255).astype(np.uint8)\nout = Image.fromarray(arr)",
    "# stdlib random (numpy's RNG DLL is blocked by application control policy)\nimport random\n\nw2, h2 = sharp.size\npx = sharp.load()\nfor y in range(h2):\n    for x in range(w2):\n        r, g, b = px[x, y]\n        n = int(random.gauss(0, 1.8))\n        px[x, y] = (\n            min(255, max(0, r + n)),\n            min(255, max(0, g + n)),\n            min(255, max(0, b + n)),\n        )\nout = sharp",
)
open(p, "w", encoding="utf-8").write(s)
print("patched")

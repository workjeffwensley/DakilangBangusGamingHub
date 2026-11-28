from PIL import Image

img = Image.open("public/images/GCASHQRCODE.jpg").convert("L")
w, h = img.size
px = img.load()

# Limit the search to the white card body, excluding the blue frame and the
# text block underneath the code (text starts ~ y=480 of the card).
y0, y1 = 180, 470
x0, x1 = 90, 420

rows = [y for y in range(y0, y1) if sum(1 for x in range(x0, x1) if px[x, y] < 90) > 20]
cols = [x for x in range(x0, x1) if sum(1 for y in range(y0, y1) if px[x, y] < 90) > 20]

print("QR rows:", rows[0], "-", rows[-1], "height", rows[-1] - rows[0])
print("QR cols:", cols[0], "-", cols[-1], "width", cols[-1] - cols[0])

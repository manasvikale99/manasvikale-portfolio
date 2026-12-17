# Dots for the hero portrait, on a hex grid, with the iPhone depth value under each dot.
# Output: a PNG grid (R = radius*128, G = depth 0..255, A = 255) plus a 2x preview.
import sys, math
import numpy as np, cv2, pillow_heif
from PIL import Image, ImageDraw
cutsrc, heic, out, step, DW = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), int(sys.argv[5])
DH = DW * 4 // 3
box = (1520, 960, 2960, 2880)
cut = Image.open(cutsrc).crop(box)
rgba = np.array(cut)
rgb, alpha = rgba[..., :3], rgba[..., 3].astype(np.float32) / 255
L = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)[..., 0]
L = cv2.bilateralFilter(L, 15, 55, 15)
L = cv2.bilateralFilter(L, 9, 30, 9)
L = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(6, 6)).apply(L)
L = cv2.addWeighted(L, 1.8, cv2.GaussianBlur(L, (0, 0), 6), -0.8, 0)
S = 4
Ls = cv2.resize(L, (DW * S, DH * S), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
As = cv2.resize(alpha, (DW * S, DH * S), interpolation=cv2.INTER_AREA)
Ls = cv2.GaussianBlur(Ls, (0, 0), step * S * 0.28)
# depth: iPhone disparity map (bright = near), cropped to the same box, smoothed, stretched inside the figure
hf = pillow_heif.open_heif(heic)
dm = np.asarray(hf[0].info['depth_images'][0]).astype(np.float32)
k = dm.shape[1] / 3024
dm = dm[int(box[1] * k):int(box[3] * k), int(box[0] * k):int(box[2] * k)]
dm = cv2.resize(dm, (DW, DH), interpolation=cv2.INTER_CUBIC)
inside = cv2.resize(alpha, (DW, DH), interpolation=cv2.INTER_AREA) > 0.5
lo, hi = np.percentile(dm[inside], [2, 98])
dm = np.clip((dm - lo) / (hi - lo), 0, 1)
dm[~inside] = np.median(dm[inside])          # keep edge dots from picking up the background
dm = cv2.GaussianBlur(dm, (0, 0), 10)
def tone(v):
    v = np.clip((v - 0.04) / 0.92, 0, 1)
    return v ** 1.15
rmax = step * 0.58
NIGHT_FLOOR = float(sys.argv[6]) if len(sys.argv) > 6 else 0.45
rowh = step * math.sqrt(3) / 2
cols = int(DW / step) + 1
rows = int((DH - step / 2) / rowh) + 1
R = np.zeros((rows, cols), np.uint8)
D = np.zeros((rows, cols), np.uint8)
N = np.zeros((rows, cols), np.uint8)   # Night: light dots on a dark ground, sized by lightness
n = 0
for row in range(rows):
    y = step / 2 + row * rowh
    for col in range(cols):
        x = step / 2 + (step / 2 if row % 2 else 0) + col * step
        if x >= DW or y >= DH:
            continue
        px, py = int(x * S), int(y * S)
        a = As[py, px]
        if a <= 0.35:
            continue
        light = tone(Ls[py, px])
        ramp = min(1, (a - 0.35) / 0.4)
        r = rmax * math.sqrt(max(1 - light, 0)) * ramp
        rn = max(rmax * math.sqrt(max(light, 0) ** 1.5) * ramp, NIGHT_FLOOR * ramp)
        if r >= 0.32 or rn >= 0.32:
            R[row, col] = min(255, round(r * 128)) if r >= 0.32 else 0
            N[row, col] = min(255, round(rn * 128)) if rn >= 0.32 else 0
            D[row, col] = max(1, round(dm[int(y), int(x)] * 255))
            n += 1
print('grid', cols, rows, 'dots', n, 'rmax', rmax)
img = np.dstack([R, D, N, np.full_like(R, 255)])
Image.fromarray(img, 'RGBA').save(out, optimize=True)
# preview: dots tinted by depth (for checking only)
P = 2
im = Image.new('RGB', (DW * P, DH * P), (241, 235, 221))
d = ImageDraw.Draw(im)
for row in range(rows):
    for col in range(cols):
        if R[row, col]:
            x = step / 2 + (step / 2 if row % 2 else 0) + col * step
            y = step / 2 + row * rowh
            r = R[row, col] / 128
            t = D[row, col] / 255
            d.ellipse([(x - r) * P, (y - r) * P, (x + r) * P, (y + r) * P], fill=(int(28 + 160 * t), 19, int(15 + 120 * (1 - t))))
im.save(out.replace('.png', '-preview.png'))
im = Image.new('RGB', (DW * P, DH * P), (42, 36, 27))
d = ImageDraw.Draw(im)
for row in range(rows):
    for col in range(cols):
        if N[row, col]:
            x = step / 2 + (step / 2 if row % 2 else 0) + col * step
            y = step / 2 + row * rowh
            r = N[row, col] / 128
            d.ellipse([(x - r) * P, (y - r) * P, (x + r) * P, (y + r) * P], fill=(241, 235, 221))
im.resize((DW, DH), Image.LANCZOS).save(out.replace('.png', '-night-1x.png'))
for (cx, cy) in [(160.5, 356.5), (119.5, 484.5), (543.5, 356.5), (565.5, 484.5)]:
    print('anchor', cx, cy, 'depth', round(float(dm[int(cy), int(cx)]), 3), 'inside', bool(inside[int(cy), int(cx)]))

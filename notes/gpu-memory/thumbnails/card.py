# python3 card.py <16:9 picture> <out.webp> [cut] [bottom]: a thumbnail as the site's 16:10 card.
# The card would cut a 16:9 picture's sides, and with them the ends of its words. So the picture's ground is carried
# on past its top edge instead, and past its bottom edge for `bottom` rows (default 0). `cut` rows come off the
# bottom first (default 0): the disco thumbnail took 72 off, so that its words start below the card's YouTube badge
# (the badge reaches 40 px down a card 218 px high).
import sys
from PIL import Image
import numpy as np
src, dst = sys.argv[1:3]; CUT = int(sys.argv[3]) if len(sys.argv) > 3 else 0; BOT = int(sys.argv[4]) if len(sys.argv) > 4 else 0
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float64); H, W, _ = a.shape; a = a[:H - CUT]; add = round(W * 10 / 16) - a.shape[0] - BOT
rng = np.random.default_rng(7)
def smooth(row, r=60):
    k = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum(); p = np.pad(row, ((3 * r, 3 * r), (0, 0)), mode='edge')
    return np.stack([np.convolve(p[:, c], k, mode='valid') for c in range(3)], 1)
def beyond(img, n):   # n rows above img's first row: on at the slope the ground has there, levelling off
    if n <= 0: return img[:0]
    top = smooth(img[0:6].mean(0)); slope = np.clip((smooth(img[22:30].mean(0)) - top) / 23.0, 0, None)
    t = np.arange(n, 0, -1)[:, None, None]; return np.clip(top[None] - slope[None] * (1 - np.exp(-t / 60.0)) * 60.0 + rng.uniform(-0.5, 0.5, (n, img.shape[1], 3)), 0, 255)
out = np.concatenate([beyond(a, add), a, beyond(a[::-1], BOT)[::-1]], 0).round().astype(np.uint8); Image.fromarray(out).save(dst, quality=90, method=6)
print(f'{W} x {out.shape[0]}: {add} rows on top, {BOT} below, {CUT} off the bottom')

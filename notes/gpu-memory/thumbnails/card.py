# python3 card.py <16:9 picture> <out.webp>: the thumbnail as the site's 16:10 card.
# The card would cut a 16:9 picture's sides, and with them the first and the last letter. So the ground above the
# words is carried on upwards instead; and a little goes at the bottom, so that the words start below the card's
# YouTube badge (it reaches 40 px down a card 218 px high; the words start at 42).
import sys
from PIL import Image
import numpy as np
src, dst = sys.argv[1:3]; CUT = 72
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float64); H, W, _ = a.shape; a = a[:H - CUT]; add = round(W * 10 / 16) - a.shape[0]
def smooth(row, r=60):
    k = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum(); p = np.pad(row, ((3 * r, 3 * r), (0, 0)), mode='edge')
    return np.stack([np.convolve(p[:, c], k, mode='valid') for c in range(3)], 1)
top = smooth(a[0:6].mean(0)); slope = np.clip((smooth(a[22:30].mean(0)) - top) / 23.0, 0, None)
t = np.arange(add, 0, -1)[:, None, None]; strip = top[None] - slope[None] * (1 - np.exp(-t / 60.0)) * 60.0   # on at the slope it has there, levelling off
strip = np.clip(strip + np.random.default_rng(7).uniform(-0.5, 0.5, strip.shape), 0, 255)
out = np.concatenate([strip, a], 0).round().astype(np.uint8); Image.fromarray(out).save(dst, quality=90, method=6)
print(f'{W} x {out.shape[0]}: {add} rows on top, {CUT} off the bottom; step across the join {np.abs(out[add - 1].astype(int) - out[add].astype(int)).mean():.2f} of 255')

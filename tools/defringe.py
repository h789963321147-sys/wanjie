#!/usr/bin/env python3
"""把頭像邊上沒去乾淨的白底清掉：python3 tools/defringe.py 來源資料夾 輸出資料夾"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dst = sys.argv[1:3]
def fix(c):
    a = c.astype(np.int32); rgb = a[..., :3]; al = a[..., 3]; op = al > 40
    if op.sum() < 500: return c
    lum = rgb.mean(-1); hair = op & (np.arange(192)[:, None] < 75)
    base = np.median(lum[hair]) if hair.sum() else 0
    mn, mx = rgb.min(-1), rgb.max(-1); out = c.copy()
    if base < 190:
        pure = op & (mn > 244) & (mx - mn < 10); soft = op & (mn > 222) & (mx - mn < 22)
        lab, n = nd.label(soft); hole = ~op; near = nd.binary_dilation(hole, iterations=2)
        for i, sl in enumerate(nd.find_objects(lab), 1):
            m = lab == i; k = m.sum(); p = (pure & m).sum() / k
            y, x = nd.center_of_mass(m); touch = (m & near).any()
            face = 52 < x < 140 and 62 < y < 152
            low = y > 150
            if low and (abs(x - 96) < 32 or k > 420 or p < .6): continue
            if (touch and p > (.35 if k < 60 else .55) and k < 2600) or (not touch and not face and p > .6 and 4 < k < 900): out[nd.binary_dilation(m, iterations=1) & (mn > 200), 3] = 0
    # 邊上一圈還是偏白的，換成裡面的顏色
    al2 = out[..., 3] > 40; edge = al2 & nd.binary_dilation(~al2, iterations=1); inner = al2 & ~nd.binary_dilation(~al2, iterations=2)
    if inner.sum() < 100: return out
    idx = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True); ref = out[..., :3][idx[0], idx[1]].astype(int)
    ring = al2 & ~inner; d = lum - ref.mean(-1); w = ring & (d > 38) & (mx - mn < 60)
    out[w, :3] = ref[w]
    out[edge & (d > 38) & (mn > 200), 3] = 0
    return out
for f in sorted(os.listdir(src)):
    if not f.startswith('av_'): continue
    im = np.array(Image.open(f'{src}/{f}').convert('RGBA')); H, W = im.shape[:2]
    for y in range(0, H - 191, 192):
        for x in range(0, W - 191, 192): im[y:y+192, x:x+192] = fix(im[y:y+192, x:x+192])
    Image.fromarray(im).save(f'{dst}/{f}', 'WEBP', quality=84, method=6, alpha_quality=90); print(f, os.path.getsize(f'{src}/{f}'), os.path.getsize(f'{dst}/{f}'))

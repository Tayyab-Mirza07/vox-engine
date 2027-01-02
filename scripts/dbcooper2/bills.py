"""Cut the recovered bills out of the FBI photo (public domain) -> public/dbcooper2/props/bill{0..}.png with alpha."""
import cv2, numpy as np
im = cv2.imread('public/dbcooper/photos/money.jpg'); L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(float)
bg = np.dstack([cv2.medianBlur(cv2.resize(im, None, fx=.25, fy=.25), 5)]); bgc = np.median(L[(L[..., 0] > 195)], axis=0); print(bgc)
d = np.sqrt(((L[..., 0] - bgc[0]) * .8) ** 2 + ((L[..., 1] - bgc[1]) * 3) ** 2 + ((L[..., 2] - bgc[2]) * 3) ** 2)
m = (cv2.GaussianBlur(d, (0, 0), 1.6) > 30).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7))); 
f = m.copy(); c, h = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
for i, q in enumerate(c):
    if h[0][i][3] >= 0 and cv2.contourArea(q) < 2500: cv2.drawContours(f, c, i, 1, -1)
f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((9, 9))); k = 0; T = []
WIN = [(592, 446, 800, 900), (980, 60, 1190, 440), (45, 80, 247, 418), (45, 402, 262, 812), (858, 442, 1137, 838), (328, 80, 522, 440), (555, 78, 745, 432), (755, 70, 962, 442), (1137, 440, 1340, 842)]
for x0, y0, x1, y1 in WIN:
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(f[y0:y1, x0:x1], cv2.MORPH_OPEN, np.ones((15, 15)))); j = 1 + st[1:, 4].argmax(); al = cv2.GaussianBlur((lab == j).astype(np.float32), (0, 0), 1.2); al = np.clip((al - .4) / .45, 0, 1); al[:2] = al[-2:] = 0; al[:, :2] = al[:, -2:] = 0
    r = np.dstack([im[y0:y1, x0:x1], (al * 255).astype(np.uint8)]); r = cv2.resize(r, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); cv2.imwrite(f'public/dbcooper2/props/bill{k}.png', r)
    t = cv2.resize(r, (230, 480)); T.append((t[..., :3] * (t[..., 3:] / 255.) + (60, 90, 40) * (1 - t[..., 3:] / 255.)).astype(np.uint8)); k += 1
cv2.imwrite('/tmp/claude-0/s/609416270935/scratchpad/bills.jpg', np.hstack(T))

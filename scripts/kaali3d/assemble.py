"""Frames of a horror film -> 1080x1920 30 fps mp4. Better than kuan3d/assemble_film.py for fast camera moves:
odd frames that were rendered replace the interpolated ones (render them wherever the camera whips: interpolation tears there), and shots named in BLUR
get a 180-degree-shutter motion blur along the measured camera movement; slow or still frames stay sharp.
usage: assemble.py FRAMES shots.json OUT.mp4 [blur,shot,names]   env: ONLY=name,name (test: only these shots)"""
import sys, os, json, subprocess, tempfile, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
src, meta, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]; BL = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else set()
only = set(filter(None, os.environ.get('ONLY', '').split(','))); J = meta['J']; tmp = tempfile.mkdtemp(); cv2.setNumThreads(1)
P = lambda f: f'{src}/{f:04d}.png'
def interp(k, a, b):
    ev = [f for f in range(a, b) if f % 2 == 0 and os.path.exists(P(f))]; lst = f'{tmp}/{k}.txt'
    open(lst, 'w').write(''.join(f"file '{P(f)}'\nduration {1/15:.6f}\n" for f in ev + [ev[-1]] * 3)); h, w = cv2.imread(P(ev[0])).shape[:2]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'concat', '-safe', '0', '-r', '15', '-i', lst, '-vf', 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none',
                          '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], check=True, capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); e0 = cv2.imread(P(ev[0])).astype(int); e1 = cv2.imread(P(ev[1])).astype(int)
    o = min(range(4), key=lambda i: np.abs(v[i] - e0).mean() + np.abs(v[i + 2] - e1).mean())            # where the first real frame sits in the interpolated stream
    return {f: v[min(max(f - ev[0] + o, 0), len(v) - 1)] for f in range(a, b)}
sift = cv2.SIFT_create(900); lin = lambda x: (x.astype(np.float32) / 255) ** 2.2
def move(x, y):
    """camera movement x -> y as a similarity (3x3), or None"""
    (k1, d1), (k2, d2) = [sift.detectAndCompute(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY), None) for q in (x, y)]
    if d1 is None or d2 is None: return None
    m = [p for p, q in cv2.BFMatcher().knnMatch(d1, d2, k=2) if p.distance < .75 * q.distance]
    if len(m) < 12: return None
    M, inl = cv2.estimateAffinePartial2D(np.float32([k1[p.queryIdx].pt for p in m]), np.float32([k2[p.trainIdx].pt for p in m]), ransacReprojThreshold=9)
    return None if M is None or inl.sum() < 10 else np.vstack([M, [0, 0, 1]])
def blur(F, f, a, b):
    x = F[f]; h, w = x.shape[:2]; n0, n1 = (f - 1 if f > a else None), (f + 1 if f < b - 1 else None); c = np.array([[w * .5], [h * .5], [1]])
    M = move(x, F[n1]) if n1 else None
    if M is None: M = move(F[n0], x) if n0 else None
    if M is None: return x
    s = float(np.hypot(*(M @ c - c)[:2, 0])) + abs(np.sqrt(abs(np.linalg.det(M))) - 1) * w * .4
    if s < 4 or s > w * .6: return x
    n = int(np.clip(s * .5 / 2.5, 5, 28)); acc = np.zeros(x.shape, np.float32); X = lin(x)
    for t in np.linspace(-.25, .25, n): acc += cv2.warpAffine(X, (np.eye(3) + (M - np.eye(3)) * t)[:2].astype(np.float32), (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return (np.clip(acc / n, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)
def shot(k):
    a, b, name = meta['shots'][k]; p = f'{tmp}/{k:02d}.mp4'; real = [f for f in range(a, b) if os.path.exists(P(f))]
    if not real: F = {f: np.zeros((960, 540, 3), np.uint8) for f in range(a, b)}
    elif len(real) == b - a: F = {f: cv2.imread(P(f)) for f in real}
    else: F = interp(k, a, b); F.update({f: cv2.imread(P(f)) for f in real})
    G = {f: blur(F, f, a, b) for f in F} if name in BL else F; h, w = G[a].shape[:2]
    e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos,unsharp=5:5:.45',
                          '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', p], stdin=subprocess.PIPE)
    for f in range(a, b): e.stdin.write(np.ascontiguousarray(G[f]).tobytes())
    e.stdin.close(); assert e.wait() == 0; print(name, len(real), 'of', b - a, 'rendered', sum(G[f] is not F[f] for f in F), 'blurred', flush=True); return p
with ThreadPoolExecutor(4) as ex: parts = list(ex.map(shot, [k for k, s in enumerate(meta['shots']) if not only or s[2] in only]))
open(f'{tmp}/all.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/all.txt', '-c', 'copy', '-movflags', '+faststart', out], check=True)

"""Packs the CC0 MakeHuman base mesh, face targets and face pose units into scripts/kaali3d/data/heads.npz (run once).
usage: python3 -I scripts/kaali3d/pack_heads.py <makehuman clone>/makehuman/data
Source: github.com/makehumancommunity/makehuman, LICENSE.ASSETS.md = CC0 1.0 (assets only; none of its AGPL code is used)."""
import sys, os, json, glob, numpy as np
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); out = {}
V, UV, F, FU, G = [], [], [], [], []; g = ''; gn = []
for l in open(D + '/3dobjs/base.obj'):
    t = l.split()
    if not t: continue
    if t[0] == 'v': V.append([float(x) for x in t[1:4]])
    elif t[0] == 'vt': UV.append([float(x) for x in t[1:3]])
    elif t[0] == 'g': g = t[1]
    elif t[0] == 'f':
        q = [[int(y) - 1 for y in x.split('/')[:2]] for x in t[1:]]; q = q + [q[0]] * (4 - len(q))
        if g not in gn: gn.append(g)
        F.append([x[0] for x in q]); G.append(gn.index(g))
V = np.array(V, 'f4'); out.update(V=V, F=np.array(F, 'i4'), G=np.array(G, 'i2'), groups=np.array(gn))
R = ('caucasian', 'asian', 'african'); T = {}
for r in R:
    for a in ('child', 'young', 'old'): T[f'{r}-{a}'] = f'macrodetails/{r}-female-{a}'
    for p in glob.glob(f'{D}/targets/expression/units/{r}/*.target'): T[f'x-{r}-' + os.path.basename(p)[:-7]] = p[len(D) + 9:-7]
for a in ('child', 'young', 'old'):
    for w in ('minweight', 'averageweight', 'maxweight'): T[f'u-{a}-{w}'] = f'macrodetails/universal-female-{a}-averagemuscle-{w}'
for d in ('head', 'cheek', 'chin', 'mouth', 'nose', 'eyes', 'eyebrows', 'forehead', 'neck'):
    for p in glob.glob(f'{D}/targets/{d}/*.target'): T[os.path.basename(p)[:-7]] = p[len(D) + 9:-7]
ix, dv, off, names = [], [], [0], []
for k, p in T.items():
    n = 0
    for l in open(f'{D}/targets/{p}.target'):
        if l[0] == '#' or not l.strip(): continue
        t = l.split(); ix.append(int(t[0])); dv.append([float(x) for x in t[1:4]]); n += 1
    off.append(off[-1] + n); names.append(k)
out.update(tix=np.array(ix, 'u2'), tdv=np.array(dv, 'f2'), toff=np.array(off, 'i4'), tnames=np.array(names))
s = json.load(open(D + '/rigs/default.mhskel')); W = json.load(open(D + '/rigs/default_weights.mhw'))['weights']; B = s['bones']
order = []
def walk(b): order.append(b); [walk(c) for c in B if B[c]['parent'] == b]
walk('neck01'); bi, wi, ww = [], [], []
for i, b in enumerate(order):
    for v, w in W.get(b, []): bi.append(i); wi.append(v); ww.append(w)
out.update(bones=np.array(order), parent=np.array([order.index(B[b]['parent']) if B[b]['parent'] in order else -1 for b in order]), jv=np.array([np.resize(s['joints'][B[b]['head']], 8) for b in order]), bi=np.array(bi, 'i2'), wi=np.array(wi, 'i4'), ww=np.array(ww, 'f4'))
f = open(D + '/poseunits/face-poseunits.bvh').read().split('\n'); m = [k for k, l in enumerate(f) if l.startswith('Frame Time')][0]
jn = [l.split()[1] for l in f[:m] if l.split() and l.split()[0] in ('ROOT', 'JOINT')]; rows = np.array([[float(x) for x in l.split()] for l in f[m + 1:] if l.strip()]).reshape(60, -1)
pn = json.load(open(D + '/poseunits/face-poseunits.json'))['framemapping']; rot = rows[:, 3:].reshape(60, len(jn), 3)
out.update(poses=np.array(pn), prot=np.array([[rot[k, jn.index(b)] for b in order] for k in range(60)], 'f4'))
np.savez_compressed(HERE + '/data/heads.npz', **out)
from shutil import copy; copy(D + '/eyes/materials/brown_eye.png', HERE + '/data/eye.png')
print(len(names), 'targets', len(order), 'bones', os.path.getsize(HERE + '/data/heads.npz') // 1024, 'KB')

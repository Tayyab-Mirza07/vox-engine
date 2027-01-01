"""The cab film. One process builds ONE shot and renders its frames: blender-env/bin/python scripts/cab3d/film.py OUTDIR SHOT first step percent spp
env: FRAMES=12,40 (these frames of the film only), SKIP=1 (keep pictures that exist). Without arguments it only writes src/cab/shots.json."""
import json, os, sys, math, subprocess
F_ = 30; T = json.load(open('src/cab/timings.json')); END = round(T['total'] * F_)
# name, start second, odd frames too (fast camera), what is seen
CUT = [('hook', 0), ('dono', 2.62), ('whip', 5.75), ('ammi', 7.45), ('rone', 10.2), ('off', 14.55), ('window', 17.0), ('writes', 22.0), ('eyes', 24.35), ('map6', 27.6), ('above', 30.4), ('map14', 33.5), ('bandh', 35.0), ('floor', 38.7), ('papa', 41.9), ('sunna', 47.6), ('baal', 49.6),
       ('lock', 53.4), ('handle', 55.4), ('mirror', 57.95), ('signal', 62.6), ('hand', 66.2), ('neha', 69.1), ('unlock', 74.7), ('run', 76.2), ('khaali', 81.0), ('still', 84.5), ('scare', 87.0), ('agli', 91.0), ('dono2', 94.0), ('fade', 96.95), ('card', 99.9)]
FAST = {'whip', 'map14', 'lock', 'unlock', 'scare'}
SH = [[round(s * F_), round(e * F_), n] for (n, s), e in zip(CUT, [x[1] for x in CUT[1:]] + [T['total']])]
wd = lambda i, k: [w for s in T['lines'][i]['sentences'] for w in s['words']][k]
fw = lambda i, k=0, end=False: round(wd(i, k)['end' if end else 'start'] * F_)
HIT = fw(15, 1) - 2
json.dump(dict(shots=SH, J=HIT, END=END, fast=sorted(FAST)), open('src/cab/shots.json', 'w'))
if len(sys.argv) < 3: print(SH); sys.exit()
OUTD, NAME = sys.argv[1], sys.argv[2]; FIRST, STEP, PC, SPP = [int(x) for x in sys.argv[3:7]]; A, B, _ = next(s for s in SH if s[2] == NAME); only = [int(x) for x in os.environ.get('FRAMES', '').split(',') if x]
FR = [f for f in (only or ([f for f in range(A, B) if f % 2 == 0 or NAME in FAST][FIRST::STEP])) if A <= f < B and not (os.environ.get('SKIP') and os.path.exists(f'{OUTD}/{f:04d}.png'))]
if not FR: print('nothing to do', NAME); sys.exit()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import scenes as Z; PC_, SPP_ = PC, SPP; from scenes import *; PC, SPP = PC_, SPP_; import time; from mathutils import Matrix
# ---------- loudness of every voice, for the lips ----------
env, who = np.zeros(END + 60), [None] * (END + 60); var = np.zeros(END + 60)
for l in T['lines']:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/' + l['file'], '-ac', '1', '-ar', '12000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; a = round(l['start'] * F_)
    for k in range(len(x) // 400): q = x[k * 400:(k + 1) * 400]; env[a + k] = min(1, math.sqrt((q ** 2).mean()) / .16); var[a + k] = min(1, np.abs(np.diff(q)).mean() / (np.abs(q).mean() + 1e-4)); who[a + k] = l['who']
env = np.convolve(env, [.2, .6, .2], 'same')
# ---------- the world outside moves ----------
W = dict(speed=7., trees=[], lamps=[], rain=None, sgn=1); EMI = lambda m: next(n for n in m.node_tree.nodes if n.type == 'EMISSION')
def night(sgn=1, y=5.2, seed=5, lampx=.75):
    R = random.Random(seed); W['sgn'] = sgn; K = 4.2; sky = empty((0, 0, 1.1 * (1 - K))); sky.scale = (K,) * 3; Y = lambda d: sgn * (y + d)
    for k, (a, b, c) in enumerate([(-1, .6, (.004, .006, .010))] + [(.6 + i * .05, .65 + i * .05, tuple(np.array((.018, .026, .034)) * (.25 + .75 * math.exp(-((i * .05 - .40) / .33) ** 2)))) for i in range(36)] + [(2.4, 9, (.0045, .0065, .0085))]): quad([(-9, Y(.6), a), (9, Y(.6), a), (9, Y(.6), b), (-9, Y(.6), b)], flat(f'sk{k}', c)).parent = sky
    for k in range(12):
        v, fc = [], []; m = flat(f'tree{k}', (.0015, .002, .003))
        def branch(x, z, a, L, w):
            x2, z2 = x + L * S_(a), z + L * C_(a); nx, nz = C_(a) * w, -S_(a) * w; i = len(v); v.extend([(x - nx, 0, z - nz), (x + nx, 0, z + nz), (x2 + nx * .6, 0, z2 + nz * .6), (x2 - nx * .6, 0, z2 - nz * .6)]); fc.append((i, i + 1, i + 2, i + 3))
            if L > .09: [branch(x2, z2, a + R.uniform(.25, .75) * q, L * R.uniform(.62, .80), w * .62) for q in ((-1, 1) if R.random() < .85 else (1,))]
        branch(0, .1, R.uniform(-.12, .12), R.uniform(.50, .70), .045); e = empty(); add(v, fc, m, e, 0); W['trees'].append((e, EMI(m), k / 12 + R.uniform(-.03, .03), (1 if k % 2 else -1) * R.uniform(1.25, 2.7), R.uniform(1.2, 1.6)))
    for k in range(2):
        e = empty(); ms = []
        for q in range(15): m = flat(f'lg{k}_{q}', tuple(np.array((1, .50, .14)) * (.9 if q == 14 else .016 * math.exp(q * .19)))); ms.append(EMI(m)); o = dot2((0, -sgn * q * .004, 0), .36 * (1 - q / 15) ** 1.2 + .018, m, 56); o.parent = e
        W['lamps'].append((e, ms, k / 2, lampx * (1 if k == 0 else -.8)))
    v, fc = [], []
    for c in range(2):
        for _ in range(230): x, z, L = R.uniform(-3, 3), R.uniform(0, 2.4) + 2.4 * c, R.uniform(.08, .22); i = len(v); v += [(x, 0, z), (x + .005, 0, z), (x + .005 - L * .12, 0, z - L), (x - L * .12, 0, z - L)]; fc.append((i, i + 1, i + 2, i + 3))
    e = empty((0, sgn * 3.2, 0)); add(v, fc, flat('rain', (.050, .065, .080)), e, 0); W['rain'] = e
Z.night = night; SODL = lamp((-1.25, 0, 1.55), (.1, -.2, 1.0), SOD, 0, .25)
def world(f):
    t = f / F_; s = W['speed'] * t; g = W['sgn']
    for e, m, p0, x, k in W['trees']:
        p = (p0 + s / 18) % 1; p = p if g > 0 else 1 - p; d = 3.6 + 18 * p; e.location = (x, g * d, .25); e.scale = (k,) * 3; q = min(1, max(0, (d - 4) / 17)) ** .7; m.inputs[0].default_value = tuple(np.array((.0015, .002, .003)) * (1 - q) + np.array((.017, .024, .032)) * q) + (1,)
    for e, ms, p0, x in W['lamps']:
        p = (p0 + .18 + s / 46) % 1; p = p if g > 0 else 1 - p; d = 4.5 + 24 * p; e.location = (x, g * d, 1.14 + .055 * (d + 2)); e.scale = (.9 + d * .05,) * 3; [setattr(q.inputs[1], 'default_value', max(.0, min(1, 7 * p, 7 * (1 - p)))) for q in ms]
    if W['rain']: W['rain'].location.z = -((5.2 * t) % 2.4)
    if W['speed'] and W.get('sweep', 1): p = (s / 15) % 1; SODL.location = (-1.25, -1.9 + 3.4 * p, 1.55); SODL.data.energy = 17 * W.get('sweep', 1) * math.sin(math.pi * p) ** 3; SODL.rotation_euler = (Vector((.05, -.3 + .4 * p, 1.0)) - SODL.location).to_track_quat('-Z', 'Y').to_euler()
    else: SODL.data.energy = 0
# ---------- acting ----------
ease = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, k: tuple(np.array(a, float) * (1 - k) + np.array(b, float) * k); nz = lambda t, s: .5 * math.sin(t * 1.9 + s) + .3 * math.sin(t * 3.7 + 2 * s) + .2 * math.sin(t * 7.1 + 3 * s)
def act(a, f, name=None, d=(0, 0, 0), gaze=None, seed=1, H=None, WD=None, nerve=0., blink=True, lid=None, **kw):
    """head turn d = (pitch, tilt, yaw) added to the set-up pose, lips from the voice, blinks, breathing, small trembling"""
    t = f / F_; k = env[f] if name and who[f] == name else 0.; a.h.rotation_euler = (a.rot[0] + d[0] + .010 * nz(t, seed) + .030 * k * math.sin(t * 9) + nerve * .006 * math.sin(f * 2.1), a.rot[1] + d[1] + .012 * nz(t * .7, seed + 1) + nerve * .005 * math.sin(f * 1.7), a.rot[2] + d[2] + .014 * nz(t * .6, seed + 2)); a.r.location = (a.loc[0], a.loc[1], a.loc[2] + .0022 * math.sin(t * 2.2 + seed)); a.r.scale = (1, 1, 1 + .004 * math.sin(t * 2.2 + seed))
    g = random.Random(seed); b = 0.; bl = 0.
    while blink and b < t + 1: b += g.uniform(1.7, 3.8); bl = max(bl, 1 - abs(t - b) / .085)
    base = a.v['lid0'] if 'lid0' in a.v else a.v.setdefault('lid0', a.v['lid']); H = H or dict(sana=.0165, driver=.0155, ghost=.0130)[a.kind]; WD = WD or dict(sana=.0165, driver=.024, ghost=.0150)[a.kind]; v = dict(lid=max(lid if lid is not None else base, .97 if bl > .45 else .48 if bl > .05 else 0))
    if os.environ.get('DRY'): (v['lid'] > .4 and not a.off) and print('BLINK', NAME, f, a.kind); return
    if name: v.update(h=H * k ** .8 if k > .10 else 0, w=WD * (1.10 - .45 * var[f]))
    if gaze: v['gaze'] = gaze
    v.update(kw); a.set(**v)
CAM = bpy.data.objects.new('film', bpy.data.cameras.new('film')); sc.collection.objects.link(CAM); CAM.data.sensor_fit = 'VERTICAL'; CAM.data.sensor_height = 36; CAM.data.clip_start = .01
def cam(f, p, q, lens, roll=0., hand=1., focus=None, fst=2.8):
    t = f / F_; p = Vector(p) + Vector((nz(t, 1), nz(t, 2), nz(t, 3))) * .0045 * hand; q = Vector(q) + Vector((nz(t, 4), 0, nz(t, 5) + .25 * math.sin(f * 2.3) * (W['speed'] > 0))) * .0045 * hand; CAM.matrix_world = Matrix.Translation(p) @ (q - p).to_track_quat('-Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(roll + .004 * nz(t, 6) * hand, 4, 'Z'); CAM.data.lens = lens; CAM.data.dof.use_dof = focus is not None
    if focus is not None: CAM.data.dof.aperture_fstop = fst; CAM.data.dof.focus_distance = (Vector(focus) - p).length
who_ = lambda k, n=0: [a for a in ACTORS if a.kind == k][n]; E0 = []
def power(i, k): LAMPS_[i].data.energy = E0[i] * k
def go(build):
    global LAMPS_; n = len(LAMPS); build(); LAMPS_ = LAMPS[n:]; E0[:] = [o.data.energy for o in LAMPS_]; sc.camera = CAM
U = lambda f: (f - A) / max(1, B - A - 1)
def buzz(f): p = (f / F_) % 1.5; return 1. if p < .75 else .25
def cracked(tex='phone.png'):       # the phone in a hand; returns the phone's empty
    got = []; p0 = Z.pic; i0 = Z.img; Z.pic = lambda p, m: got.append(p0(p, m)) or got[-1]; Z.img = lambda n, f, k=1.: i0(n, tex if f == 'phone.png' else f, k); go(Z.s3); Z.pic, Z.img = p0, i0; return got[0].parent
def knobset():
    cabin(front=False); X = -.815; quad([(X - .02, -.86, 1.04), (X - .02, .20, 1.04), (X - .02, .20, 1.35), (X - .02, -.86, 1.35)], flat('fog', (.022, .034, .042))); sdf(lambda Q: np.maximum(rbox(Q, (X, -.33, 1.195), (.022, .555, .185), .015), -rbox(Q, (X, -.33, 1.195), (.1, .505, .140), .05)), (X - .04, -.92, 1.0), (X + .04, .26, 1.46), .008, BODY, None, .005); box((X + .012, -.30, .99), (.050, .60, .040), SEATB, .025, line=.005, res=.011)
    M = toon.toon('chrome', (.62, .62, .66), rough=.22, wet=.6, dirt=.35); k = empty((X + .030, -.30, 1.022)); sdf(lambda Q: su(cap(Q, (0, 0, -.04), (0, 0, .055), .0085), cap(Q, (0, 0, .050), (0, 0, .070), .0125, .0155), .01), (-.04, -.04, -.06), (.04, .04, .11), .0022, M, k, .0022); sdf(lambda Q: np.maximum(np.hypot(Q[..., 0] - X - .030, Q[..., 1] + .30) - .021, np.abs(Q[..., 2] - 1.032) - .006), (X, -.34, 1.01), (X + .07, -.26, 1.05), .0022, BK, None, 0)
    R = random.Random(3); D_ = toon.toon('drop', (.35, .42, .48), rough=.1, wet=1, dirt=0); [sdf(lambda Q: ell(Q, (X - .017, y, z), (.003, r, r * 1.3)), (X - .03, y - .02, z - .03), (X, y + .02, z + .03), .0022, D_, None, 0) for y, z, r in [(R.uniform(-.55, -.05), R.uniform(1.08, 1.30), R.uniform(.004, .010)) for _ in range(40)]]
    lamp((-.45, -.62, 1.28), (X, -.30, 1.05), (.60, .80, 1), 1.1, .05); lamp((-.50, .02, 1.12), (X, -.28, 1.05), RED, 1.6, .05); return k
K = {}
def shot(n):
    if n in ('hook', 'dono', 'whip', 'ammi', 'rone', 'off', 'bandh', 'sunna', 'baal', 'khaali', 'still'):
        if n in ('khaali', 'still'): W['speed'] = 0
        go(Z.s1); S, G, D = who_('sana'), who_('ghost'), who_('driver'); S.v['lid0'] = 0
        if n in ('khaali', 'still'): S.hide(); G.hide(); lap_ = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent is None and o.data.materials[0].name in ('kurta', 'gdress')]; [setattr(o, 'hide_render', True) for o in lap_ + [bpy.data.objects[o['hull']] for o in lap_ if 'hull' in o]]
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(0, 1, u)
            if n == 'hook': act(S, f, None, (0, 0, .05 * z), (.10 + .2 * ease(.6, 1, u), -.10), 2, h=.0055 if t > .9 else 0, w=.0095); act(D, f, 'DRIVER', (0, 0, .05), (.80, .45), 3); G.h.rotation_euler = (.07, -.14 - .04 * z, -.30 + .05 * z); cam(f, (-.085 + .01 * z, -2.16 + .17 * z, 1.14), (-.050 + .01 * z, 0, 1.03), 45)
            elif n == 'dono': act(S, f, 'SANA', (.02, .05 * math.sin(t * 2), -.05 + .10 * math.sin(t * 1.4)), (-.35 if t < 1.6 else .0, -.05), 2, brow=.018 if t < 1.4 else .030, nerve=.3); act(D, f); G.h.rotation_euler = (.07, -.14, -.30); cam(f, (.015, -.70 + .03 * z, 1.09), (.050, 0, 1.035), 42, .01)
            elif n == 'whip': z = ease(8, 15, f - A) + .05 * math.sin(min(1, max(0, (f - A - 14) / 10)) * math.pi); act(S, f, None, (0, 0, .05), (.35, 0), 2, h=0); act(D, f); G.h.rotation_euler = (.07 - .05 * ease(30, 48, f - A), -.14, -.30 - .12 * ease(28, 46, f - A)); act_ = ease(26, 40, f - A); G.set(gaze=(-.55 * (1 - act_), 0)); power(2, 1 + .5 * act_); cam(f, (.015 + .06 * z, -.67 - .03 * u, 1.09), mix((.050, 0, 1.035), (.325, .05, 1.030 + .02 * z), z), 42 + 7 * ease(20, 52, f - A))
            elif n == 'ammi': act(S, f, 'SANA', (.05, .06, -.06 + .04 * math.sin(t * 1.7)), (-.15, -.45 if t > .7 else -.1), 4, brow=.008, smile=True); act(D, f); G.h.rotation_euler = (.07, -.10, -.30); cam(f, (.10 - .03 * z, -.94 + .05 * z, 1.05), (.035, 0, .975), 42)
            elif n == 'rone':
                w_ = ease(fw(3, 5), fw(3, 5) + 14, f); act(S, f, None, (.04 * (1 - w_), .05, .0 + .12 * w_), (.30 * w_, -.35 * (1 - w_)), 4, brow=.008 + .024 * w_, h=.0075 * w_, w=.011, nerve=.5 * w_); act(D, f); G.h.rotation_euler = (.07 + .010 * math.sin(f * .9) * w_, -.10, -.30); power(0, 1 + .5 * env[f]); cam(f, (.07 - .02 * z, -.88 + .22 * z, 1.06 + .01 * z), (.055 + .05 * z, 0, .99 + .04 * z), 42)
            elif n == 'off':
                on = 1 if f - A < 9 else .35 if (f - A) in (10, 11, 14) else 0; power(0, on); act(S, f, None, (.05 - .05 * ease(.5, .9, t), .03, .10 + .18 * ease(1., 1.7, t)), (.6 * ease(.9, 1.2, t), -.4 * (1 - ease(.5, .8, t))), 5, brow=.030, h=.0075, w=.011, nerve=.8); act(D, f); G.h.rotation_euler = (.07 - .06 * ease(1.3, 2.2, t), -.10, -.30 - .10 * ease(1.3, 2.2, t)); G.set(gaze=(-.55 + .4 * ease(1.2, 1.6, t), 0)); power(2, .9); power(3, 1.6); cam(f, (.05 + .03 * z, -.64 - .26 * z, 1.08), (.10 + .06 * z, 0, 1.03), 42)
            elif n == 'bandh': act(S, f, None, (0, .02, 0), (-.5, .05), 6, brow=.030, h=.0055, w=.010, nerve=.4); act(D, f, 'DRIVER', (.0, .02, -.05 + .07 * math.sin(t * .9)), (.85 if 1.6 < t < 2.9 else .05, .45 if 1.6 < t < 2.9 else .0), 3); cam(f, (-.02 - .05 * z, -1.66 + .10 * z, 1.01), (-.235, -.83, .965), 44, -.02)
            elif n in ('sunna', 'baal'):
                act(S, f, None, (.03, .02, .05 + .10 * ease(.5, 1.5, t)), (.1 + .6 * ease(1.0, 1.4, t) if n == 'sunna' else .9, -.2 + .2 * ease(1., 1.4, t)), 7, brow=.036, h=.0095, w=.0115, nerve=1.); act(D, f); G.h.rotation_euler = (.11 + .014 * math.sin(f * .8) + .03 * math.sin(f * .21), -.10, -.30); power(0, .8 + .5 * env[f]); q = ease(.1, .75, u)
                if n == 'sunna': cam(f, (.02, -.60 + .09 * u, 1.075), (.050, 0, 1.055), 46, .015)
                else: lg = ease(.70, .85, u); G.set(gaze=(-.55 * (1 - lg), 0)); power(2, 1 + .3 * lg); cam(f, (.03 + .07 * q, -.55 - .06 * q, 1.08), mix((.07, 0, 1.05), (.318, .05, 1.045), q), 46 + 4 * u)
            else:
                if n == 'khaali': g_ = ease(.5, .8, t) * (1 - ease(2.2, 2.5, t)); act(D, f, None, (-.05 * g_, .0, .10 * g_), (.55 * g_, .75 * g_), 9, mood='smirk' if t < 1.4 else 'blank', lid=.34 - .2 * g_); cam(f, (-.02, -2.04 + .22 * z, 1.12), (-.13, 0, 1.01), 43)
                else: act(D, f, None, (.05 * ease(.5, 1.4, t), .0, .0), (.0, .0), 9, mood='blank', blink=False, lid=.97 if .7 < t < 1.25 else .34, h=.0045 if .6 < t < 1.4 else 0, w=.012); cam(0, (-.02, -1.82, 1.12), (-.13, 0, 1.01), 43, hand=0)
                power(0, .0)
        return p
    if n in ('window', 'writes', 'handle'):
        go(Z.s2); S = who_('sana'); AS, AG = ARMS[-2], ARMS[-1]; ST = list(Z.STROKES); show = lambda q, v: [setattr(o, 'hide_render', not v) for o in q]; H_ = .160; drips = TRACK[TRACK.index(ST[-1][-1]) + 1:][:4]; W['sweep'] = 0
        R_ = [(.05, 0), (.03, 1)], [(.03, 1), (.48, .92), (.50, .62), (.05, .52)], [(.18, .52), (.58, 0)]; path = []      # the R, point by point
        for s_, P in enumerate(R_):
            for a, b in zip(P, P[1:]): m = max(2, round(math.dist(a, b) * 9)); path += [(s_, a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m) for i in range(m + 1)]
        W3 = lambda x, z: (-.820, -.535 + (2.76 + x) * .134, 1.125 + z * H_); part = {}
        def pen(k):                                     # the R up to point k
            if k not in part:
                n0 = len(TRACK); dk = flat('wr', (.0015, .002, .004))
                for s_ in range(3):
                    P = [W3(x, z) for q, x, z in path[:k + 1] if q == s_]
                    if len(P) > 1: a = np.array(P); sdf(lambda Q: np.maximum(poly(Q, P, .0125, .012), np.abs(Q[..., 0] + .820) - .004), a.min(0) - .025, a.max(0) + .025, .0032, dk, None, 0)
                part[k] = TRACK[n0:]
            [show(q, j == k) for j, q in part.items()]; return W3(*path[k][1:])
        tip0 = np.array((-.772, -.372, 1.108)); rest = np.array(AG.location); armR = np.array((.06, .07, -.06)) * 0
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(0, 1, u)
            if n == 'handle':
                show(ST[5] + ST[6] + ST[7], True); show([o for o in AG.children], False); q = ease(.15, .35, t); rt = math.sin(f * 2.6) * (1 if (t % .8) < .5 else .15) * q; act(S, f, 'SANA', (.03 * rt, .05, -.25 + .35 * ease(1.1, 1.35, t)), (-.9 if t < 1.1 else .75, .0), 8, brow=.036, nerve=1.5, H=.021); S.r.location.x = S.loc[0] - .05 * q - .012 * rt; AS.location = (-.36 - .17 * q + .020 * rt, -.06 * q, 1.06 + .05 * q); cam(f, (.52, -1.40 + .10 * z, 1.15), (-.50, -.15, 1.04), 41, .03 * math.sin(f * .31), 3.2)
            elif n == 'window':
                k2 = ease(.45, .95, u); act(S, f, 'SANA', (.0, .0, .55 - .55 * ease(2.6, 3.3, t)), (-.05 - .9 * ease(2.5, 2.8, t), .05), 8, brow=.018 + .018 * ease(2.5, 3, t), nerve=.5 + .6 * ease(2.5, 3, t), **(dict(h=.014, w=.014) if t > 3.35 else {})); lt_ = [0, 2.9, 2.9, 3.9, 3.9, 99, 99, 99]; [show(q, t > a) for q, a in zip(ST, lt_)]; show(drips, False); show([o for o in AG.children], t > 2.6)
                d = -.48 + ease(2.7, 3.1, t) * .125 + ease(3.6, 4.1, t) * .125; AG.location = (-.03, d + .372, .05 + .05 * math.sin(t * 7) * (t < 4.4)); cam(f, mix((.10, -1.35, 1.14), (.55, -1.42, 1.16), k2), mix((-.30, -.02, 1.02), (-.66, -.30, 1.10), k2), 44 - 3 * k2)
            else:
                show(ST[5] + ST[6] + ST[7], False); show(drips, t > 2.0); k = min(len(path) - 1, int(ease(.05, .80, u) * (len(path) - 1))); tp = np.array(pen(max(1, k))); S.hide(); [setattr(o, 'hide_render', True) for o in AS.children]; AG.location = tuple(tp - tip0 + np.array((.012, .0, -.004))); cam(f, (-.46, -.47 + .07 * z, 1.20), tuple(mix((-.82, -.20, 1.185), tuple(tp), .35)), 38, .02)
        return p
    if n in ('eyes', 'mirror'):
        go(Z.s4); D = who_('driver'); D.v['lid0'] = .26
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(0, 1, u); act(D, f, 'DRIVER', (.0, 0, -.12 * (1 - ease(.3, .7, t))), (.1 if t > .4 else -.5, .35 if t > .4 else -.1), 3, blink=n == 'eyes', lid=.26 if n == 'eyes' else .26 + .05 * z); power(1, (1.2 if n == 'mirror' else .6) + .25 * math.sin(f * .23)); C = (.10, -.62, 1.17); cam(f, C, (.030, -1.36, 1.285), (57 + 7 * z) if n == 'eyes' else 60 + 13 * z, (.0 if n == 'eyes' else -.05 * z), .35)
        return p
    if n in ('map6', 'map14'):
        ph = cracked(n + '.png'); D = who_('driver'); D.rot = (0, 0, .05); home = Matrix(ph.matrix_basis); dot = empty((0, 0, 0), ph); px = lambda x, y: (.045 - .09 * x / 600, .0094, .093 - .186 * y / 1200)
        for q, (r, c) in enumerate((((.0062, (.9, .95, 1))), (.0046, (.10, .35, 1)))): o = dot2((0, .0002 * q, 0), r, flat(f'd{q}', c, 1.2)); o.data.flip_normals(); o.parent = dot
        def p(f):
            t = (f - A) / F_; u = U(f); act(D, f); D.h.rotation_euler = (0, 0, .05); ph.location = Vector((.045, -.36, .985)) + Vector((nz(t, 1), 0, nz(t, 2))) * .004; power(1, .6)
            if n == 'map6': dot.location = px(330, 880 - 170 * u); z = ease(0, .6, u); cam(f, (.02, .10, 1.10 - .04 * z), (.040, -.50, 1.13 - .14 * z), 36, 0, 1, ph.location, 4)
            else: q = ease(0, .8, u); dot.location = px(330 + 170 * ease(.35, .8, q), 560 - 300 * max(0, q - .0) * (q < .35) * .35 - 40 * ease(0, .35, q) - 190 * ease(.7, 1, q)); s = ease(9, 15, f - A); s2 = s + .05 * math.sin(min(1, max(0, (f - A - 15) / 9)) * math.pi); cam(f, (.02, .10 - .03 * s2, 1.06), mix((.040, -.50, .995), (.045, -.40, .955), s2), 36 + 34 * s2, .03 * s, 1.4, ph.location, 4)
        return p
    if n == 'above':
        W['speed'] = 0
        def b():
            GR = toon.toon('ground', (.020, .024, .020), rough=1, dirt=.7); RO = toon.toon('road', (.060, .062, .070), rough=.28, wet=.35, dirt=.5); quad([(-30, -12, -.02), (30, -12, -.02), (30, 40, -.02), (-30, 40, -.02)], GR); quad([(-1.9, -12, 0), (1.9, -12, 0), (1.9, 30, 0), (-1.9, 30, 0)], RO); quad([(1.9, 5.2, .002), (1.9, 8.4, .002), (26, 15.0, .002), (26, 11.8, .002)][::-1], RO); MK = toon.toon('mk', (.5, .48, .40), dirt=.6)
            [quad([(-.07, y, .004), (.07, y, .004), (.07, y + 1.1, .004), (-.07, y + 1.1, .004)], MK) for y in range(-10, 28, 3)]; e = empty(); K['taxi'] = e; i0 = set(bpy.data.objects); taxi((0, 0, .05), 0); bpy.context.view_layer.update(); top = next(o for o in bpy.data.objects if o not in i0 and o.parent is None); top.parent = e
            for x in (-.55, .55): L = lamp((x, 2.05, .75), (x * 1.2, 9, -.2), (1, .84, .55), 420, .05, .95); L.parent = e
            L = lamp((0, -2.6, .9), (0, -1.9, .6), RED, 9, .3); L.parent = e; lamp((-3.2, 3.4, 4.6), (-.8, 3.4, 0), SOD, 420, .3); lamp((-6, -8, 12), (4, 6, 0), MOON, 900, 2)
            R = random.Random(8); T_ = flat('tr', (.0012, .0016, .0022)); P_ = toon.toon('pole', (.05, .05, .055)); box((-3.2, 3.4, 2.3), (.06, .06, 2.4), P_, .03, res=.03, line=.01); dot2((-3.2, 3.3, 4.55), .14, flat('bulb', (1, .6, .2), 2.5))
            for k in range(46):
                v, fc = [], []
                def br(x, z, a, Lk, w):
                    x2, z2 = x + Lk * S_(a), z + Lk * C_(a); nx, nz_ = C_(a) * w, -S_(a) * w; i = len(v); v.extend([(x - nx, 0, z - nz_), (x + nx, 0, z + nz_), (x2 + nx * .6, 0, z2 + nz_ * .6), (x2 - nx * .6, 0, z2 - nz_ * .6)]); fc.append((i, i + 1, i + 2, i + 3))
                    if Lk > .22: [br(x2, z2, a + R.uniform(.25, .75) * q, Lk * R.uniform(.62, .80), w * .62) for q in (-1, 1)]
                x, y = R.choice((-1, 1)) * R.uniform(2.6, 11), R.uniform(-3, 24)
                if x > 1.9 and 4.0 + (x - 2) * .27 < y < 9.6 + (x - 2) * .27: continue
                br(0, 0, R.uniform(-.1, .1), R.uniform(.9, 1.3), .09); add(v, fc, T_, empty((x, y, 0)), 0)
            v, fc = [], []
            for _ in range(500): x, y, z, Lk = R.uniform(-5, 8), R.uniform(-6, 6), R.uniform(0, 14), R.uniform(.15, .35); i = len(v); v += [(x, y, z), (x + .010, y, z), (x - .03, y, z - Lk), (x - .04, y, z - Lk)]; fc.append((i, i + 1, i + 2, i + 3))
            K['rn'] = empty(); add(v, fc, flat('rain2', (.05, .065, .08)), K['rn'], 0)
        go(b)
        def p(f):
            t = (f - A) / F_; u = U(f); s = .5 + u * 9.4; e = K['taxi']; r = 2.2; y0 = 4.4      # straight on, then right into the dark road
            if s < y0: q = (0, s, 0)
            else: a = min(1.30, (s - y0) / r); q = (r - r * C_(a), y0 + r * S_(a), -a); ex = s - y0 - 1.30 * r; q = q if ex < 0 else (q[0] + ex * S_(1.30), q[1] + ex * C_(1.30), q[2])
            e.location = (q[0], q[1], .01 * math.sin(f * 1.3)); e.rotation_euler = (0, .012 * math.sin(f * .7), q[2]); K['rn'].location.z = -((7 * t) % 2); z = ease(0, 1, u); cam(f, (-1.0 + 1.6 * z, -5.2 + 1.5 * z, 4.6 + 2.6 * z), (.3 + 1.9 * z, 3.4 + 2.2 * z, .5), 36, .0, 4)
        return p
    if n == 'floor':
        def b():
            cabin(front=True, rear=True); FL = toon.toon('mat', (.055, .052, .060), rough=.9, dirt=.7); quad([(-.9, -1.4, .352), (.9, -1.4, .352), (.9, .4, .352), (-.9, .4, .352)], FL); [box((0, -1.36 + .045 * i, .354), (.80, .006, .006), FL, .003, line=0, res=.012) for i in range(24)]; e = empty((.10, -.50, .372), None, (0, 0, .45)); K['ph'] = e; under(box((0, 0, 0), (.050, .100, .0065), toon.toon('ph', (.05, .05, .08)), .009, None, .0018, .0028), e); under(pic([(-.045, -.093, .0085), (.045, -.093, .0085), (.045, .093, .0085), (-.045, .093, .0085)], img('scr', 'phone.png', 1.1)), e); lamp((.10, -.50, .47), (.10, -.44, .60), PHO, .9, .08); lamp((.10, -.52, .62), (.10, -.50, .35), PHO, .35, .10); lamp((-.5, -.95, .60), (0, -.5, .4), (1, .30, .10), .55, .05); lamp((.3, .2, 1.3), (.0, -.5, .4), MOON, 1.6, .05)
        go(b); W['speed'] = 7
        def p(f):
            t = (f - A) / F_; z = ease(0, 1, U(f)); b = buzz(f - A) if t > .35 else 0; on = b > .5; K['ph'].location = (.10 + .0022 * math.sin(f * 2.9) * on, -.50 + .0018 * math.sin(f * 2.3) * on, .372); K['ph'].rotation_euler.z = .45 + .012 * math.sin(f * 2.6) * on + .05 * z; power(0, .25 + 1.2 * b); power(1, .2 + 1.1 * b); cam(f, (.00 + .16 * z, -1.10 + .18 * z, .64 - .04 * z), (.10, -.46, .41), 44, .04, .7)
        return p
    if n == 'papa':
        ph = cracked(); D = who_('driver'); P0_ = tuple(ph.location); D.v['lid0'] = .20
        def p(f):
            t = (f - A) / F_; u = U(f); b = buzz(f - A); tr = ease(fw(9) - 24, fw(9) - 8, f); q = math.sin(f * 2.7) * .0016 * (b > .5); ph.location = (P0_[0] + q, P0_[1], P0_[2] + .05 * (1 - ease(0, .5, t)) * -1 + .004 * nz(t, 2)); power(0, .7 + .5 * b); act(D, f, 'DRIVER', (0, 0, (math.pi - 2.95 - .5) * (1 - tr)), (.35 * tr, -.05), 3, blink=tr > .9); D.h.rotation_euler.z = 2.95 * tr + .15 * (1 - tr); fc = mix(P0_, (-.10, -.66, 1.08), ease(fw(9) - 14, fw(9) + 6, f)); cam(f, (.02, .10 - .03 * u, 1.06), (.030 - .03 * ease(.5, 1, u), -.50, .985 + .02 * u), 36 + 3 * u, 0, 1, fc, 1.1)
        return p
    if n in ('lock', 'unlock'):
        go(lambda: K.update(k=knobset())); k = K['k']; z0 = k.location.z
        def p(f):
            i = f - A
            if n == 'lock': dn = ease(14, 17, i); k.location.z = z0 + .004 * math.sin(max(0, i - 17) * 1.4) * math.exp(-max(0, i - 17) / 4) * (i > 17) - .055 * dn; s = ease(12, 18, i) + .05 * math.sin(min(1, max(0, (i - 18) / 9)) * math.pi); power(1, .2 + 1.2 * dn); cam(f, (-.40, -.62 + .03 * s, 1.17), (-.79, -.30, 1.10 - .032 * s), 36 + 36 * s, .05 * s, 1 + 2.5 * math.exp(-max(0, i - 15) / 5) * (i > 14))
            else: up = ease(8, 10, i); k.location.z = z0 - .055 * (1 - up) + .012 * math.sin(max(0, i - 10) * 1.1) * math.exp(-max(0, i - 10) / 5) * (i > 10); s = ease(14, 24, i); power(0, 1 + 1.5 * up); power(1, 1 - .9 * up); cam(f, (-.52 + .32 * s, -.52 - .30 * s, 1.15), (-.785, -.30, 1.09), 66 - 30 * s, .05 * (1 - s), 1.5)
        return p
    if n == 'signal':
        W['speed'] = 0
        def b():
            night(-1, 4.6, 8, 3.2); cabin(front=True, rear=False); box((0, -1.42, .80), (.86, .10, .16), BODY, .06, line=.006, res=.014); driver((-.285, -.83, 1.02), yaw=.02, wheel=False); PL = flat('pol', (.0015, .002, .003)); quad([(.30, -4.2, 0), (.36, -4.2, 0), (.36, -4.2, 1.9), (.30, -4.2, 1.9)], PL); quad([(.20, -4.19, 1.09), (.46, -4.19, 1.09), (.46, -4.19, 1.77), (.20, -4.19, 1.77)], PL); [dot2((.33, -4.15, z), .075, flat(f'of{z}', (.008, .009, .009)), 32) for z in (1.19, 1.41)]; K['m'] = []
            for q in range(18): m = flat(f'rg{q}', tuple(np.array((1, .035, .02)) * (1.0 if q == 17 else .010 * math.exp(q * .17)))); K['m'].append(EMI(m)); dot2((.33, -4.18 + q * .001, 1.63), .55 * (1 - q / 18) ** 1.35 + .070, m, 56)
            lamp((.25, -1.9, 1.6), (-.1, -.5, 1.0), RED, 3.2, .05); lamp((-.05, -1.2, .86), (-.28, -.9, 1.0), RED, .9, .05); lamp((.4, -.2, 1.35), (0, -.8, 1.0), MOON, .5, .05)
        go(b); D = who_('driver')
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(.1, 1, u); act(D, f, None, (.02, 0, .25 * ease(2.0, 2.6, t))); k = 1 + .10 * math.sin(f * .19); [setattr(m.inputs[1], 'default_value', k) for m in K['m']]; cam(f, (.10 - .02 * z, -.05 + .10 * z, 1.16 - .03 * z), mix((.24, -2, 1.36), (.06, -1.4, 1.17), z), 62 - 24 * z)
        return p
    if n in ('hand', 'neha'):
        W['speed'] = 0; go(Z.s5); S, G = who_('sana'), who_('ghost'); AS, AG = ARMS[-2], ARMS[-1]; a0, g0 = Vector(AS.location), Vector(AG.location); G.v['lid0'] = .16
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(0, 1, u); power(0, 1 + .10 * math.sin(f * .19))
            if n == 'hand': s = ease(.35, 1.45, t); j = math.exp(-max(0, t - 1.45) * 5) * (t > 1.45); AG.location = g0 + Vector((.17, .01, -.055)) * (1 - s) + Vector((0, 0, .002 * math.sin(f * .6))); AS.location = a0 + Vector((-.006, 0, .010)) * j + Vector((.0015 * math.sin(f * 1.9) * (t > 1.45), 0, 0)); act(S, f); act(G, f, blink=False); power(1, 1.7); cam(f, (.05 - .03 * z, -.90 + .07 * z, .93), (.050 - .03 * z, -.29, .690), 52, -.03)
            else: tn = ease(.1, .8, t); act(S, f, None, (0, 0, -.5 + .5 * tn), (.60 * tn - .1, 0), 2, h=.0155 if t < 2.3 else .009, w=.016, nerve=1.1, brow=.034); sh = ease(fw(14) - 5, fw(14) + 2, f); act(G, f, 'NEHA', (.07 * (1 - sh), .05 - .10 * sh, .10 - .16 * sh), (.08, .0), 5, lid=.30 - .20 * sh, H=.013 + .008 * sh); an = -.20 + .36 * z; c = Vector((.045, -.02, .99)); d = 1.50 - .16 * z - .10 * sh; cam(f, c + Vector((d * S_(an), -d * C_(an), .11)), c, 50 + 5 * sh)
        return p
    if n == 'run':
        W['speed'] = 0; Z.taxi = lambda *a: None; n0 = len(ARMS); go(Z.s6); S = who_('sana'); V = who_('driver'); G = empty((.11, 0, 0)); bpy.context.view_layer.update(); V.loc = tuple(V.r.location); kids = [S.r, *ARMS[n0:n0 + 2], *[o for o in bpy.data.objects if o.type == 'MESH' and o.parent is None and (o.data.materials[0].name.startswith('k7'))]]; kids += [bpy.data.objects[o['hull']] for o in kids if 'hull' in o]; S.loc = (S.loc[0] - .11, S.loc[1], S.loc[2])
        for o in kids: o.parent = G; o.location.x -= .11
        W['rain'].location.y = 2.0; a1, a2 = [Vector(x.location) for x in ARMS[n0:n0 + 2]]; LAMPS_[3].location = (.6, -3.2, 1.2); LAMPS_[3].rotation_euler = (Vector((0, 1, 1.3)) - Vector((.6, -3.2, 1.2))).to_track_quat('-Z', 'Y').to_euler(); E0[3] = 9
        def p(f):
            t = (f - A) / F_; u = U(f); r = ease(0, 3.0, t); run = 1 - ease(2.3, 3.0, t); ph_ = t * 15; tb = ease(3.05, 3.7, t); G.location = (.55 - .55 * r, -1.55 + 2.75 * r, .035 * abs(math.sin(ph_ / 2)) * run); G.rotation_euler = (-.10 * run, .05 * math.sin(ph_ / 2) * run, math.pi + .25 * (1 - r) - 2.55 * tb); act(S, f, None, (.0, 0, -.55 + .1 * (1 - tb) - .25 * tb), (.1, 0), 3, brow=.034, h=.012 + .004 * math.sin(t * 7), w=.014, nerve=.6); ARMS[n0].location = a1 + Vector((0, .05 * math.sin(ph_ / 2) * run, 0)); ARMS[n0 + 1].location = a2 + Vector((0, -.05 * math.sin(ph_ / 2) * run, 0)); act(V, f, None, (-.05 * ease(1.5, 2, t), 0, -.1), (.2, 0), 4); cam(f, (.42 - .40 * r, -3.95 + 2.05 * r, 1.58 + .02 * math.sin(ph_ / 2) * run), mix((.10 - .14 * r, 1.4, 1.42), (.0, 1.2, 1.36), ease(3.1, 4.4, t)), 36 + 4 * r + 20 * ease(3.1, 4.6, t), .02 * math.sin(ph_ / 2) * run, 2.5)
        return p
    if n == 'scare':
        W['speed'] = 0; go(Z.s7); D, G = who_('driver'), who_('ghost'); G.v['lid0'] = 0; g0 = G.loc
        def p(f):
            i = f - HIT; t = (f - A) / F_; w_ = ease(-5, 0, i) + .04 * math.sin(min(1, max(0, i / 8)) * math.pi); on = i >= -7; G.hide(not on); act(D, f, None, (0, 0, -.55 + .55 * ease(-9, -2, i)), (.95 if t > .55 else .0, 0), 9, blink=False, mood='terror' if t > .75 else 'blank', lid=.0 if t > .75 else .34, h=.024 if t > .95 else .0, w=.026); k = ease(0, 5, i); c = .08 * k + .035 * ease(5, 90, i); sh = math.exp(-max(0, i) / 10) * (i >= 0)
            G.r.location = (g0[0] + .006 * math.sin(f * 2.3) * (i > 0), g0[1] - c, g0[2] + .004 * math.sin(f * 2.9)); G.h.rotation_euler = (G.rot[0] + .03 * env[f], G.rot[1] + .10 * math.sin(f * .34) + .035 * math.sin(f * 2.1), G.rot[2] + .03 * math.sin(f * 1.7)); G.h.scale = (1, 1, 1 + .05 * env[f]); fl = 1 if i < 2 else (.25 if (f // 2) % 5 == 3 else 1.15); power(0, fl); power(1, .8 + .5 * math.sin(f * .9)); cam(f, (0, -1.80 + .05 * k, 1.10), mix((-.44, -.70, 1.06), (.120, 0, .960), w_), 33 + 2.5 * k, .05 - .10 * w_ + .04 * sh * math.sin(f * 2.5), 1 + 6 * sh)
        return p
    if n in ('agli', 'dono2', 'fade'):
        go(Z.s8); N2, S, G = who_('sana', 0), who_('sana', 1), who_('ghost'); N2.v['lid0'] = .10; S.v['lid0'] = 0; G.v['lid0'] = .16
        def p(f):
            t = (f - A) / F_; u = U(f); z = ease(0, 1, u); kw = {}
            if n == 'agli': G.hide(); power(2, 0); act(N2, f, None, (0, 0, -.1), (0, .0), 3, smile=True, h=0, brow=.006); act(S, f, None, (.02, .04 * math.sin(t), -.35 + .45 * ease(1.4, 2.0, t)), (-.45 if t < 1.5 else .0, .05), 4, smile=True, h=0, brow=.008); cam(f, (-.13 + .14 * z, -.82, 1.07), (.045, 0, 1.03), 42)
            elif n == 'dono2': q = ease(fw(16, 2) - 2, fw(16, 2) + 14, f); G.hide(q <= 0); power(2, q); act(N2, f, 'NAYI DRIVER', (.0, .03, .04), (.80, .30), 3, smile=True, brow=.008); act(S, f, None, (0, 0, .0), (.05, .0), 4, smile=f < fw(16, 2) + 6, h=0, brow=.008 + .02 * q); act(G, f, None, (0, 0, 0), (-.1, .0), 6, blink=False); cam(f, (-.085 + .01 * z, -2.16 + .17 * z, 1.14), (-.050 + .01 * z, 0, 1.03), 45)
            else: q = ease(.3, .9, t); act(N2, f, None, (0, 0, 0), (.8, .3), 3, smile=True, h=0); act(S, f, None, (0, .02, .10 + .22 * ease(1.1, 2.0, t)), (.9 * ease(.8, 1.1, t), 0), 4, smile=False, h=.0095 * q, w=.0115, brow=.010 + .026 * q, nerve=1.2 * q); tg = ease(1.6, 2.3, t); act(G, f, None, (.0, .10 * tg, .22 * tg), (.0 + .0 * tg, .0), 6, blink=False); power(2, 1 + .4 * tg); cam(f, (.10, -1.00 + .24 * z, 1.09), (.165, 0, 1.035), 44, .03 * z)
        return p
    if n == 'card':
        W['speed'] = 5; go(lambda: (cabin(front=False, rear=True), night(seed=21, lampx=-.6), lamp((.0, -.6, 1.3), (0, .2, .9), MOON, 1.6, .1), lamp((.5, -.3, .9), (.2, .2, .9), RED, .5, .06)))
        return lambda f: cam(f, (.08 * U(f) - .04, -1.62 - .08 * U(f), 1.14), (0, 0, 1.03), 42)
sc.render.resolution_percentage = PC; sc.cycles.samples = SPP; sc.render.use_persistent_data = True; sc.cycles.use_denoising = True; c = sc.cycles; c.max_bounces = int(os.environ.get('MB', 1)); c.denoising_quality = os.environ.get('DQ', 'FAST'); c.denoising_prefilter = os.environ.get('DP', 'FAST'); c.denoising_input_passes = os.environ.get('DI', 'RGB_ALBEDO_NORMAL'); sc.render.threads = int(os.environ.get('THREADS', 1)); sc.render.image_settings.file_format = 'PNG'
bpy.app.handlers.render_pre.append(lambda *a: [setattr(m.cycles, 'emission_sampling', 'NONE') for m in bpy.data.materials if m.cycles.emission_sampling != 'NONE'])      # ink, sky and eye glints are no lamps (sampling them took 40 s a frame)
t0 = time.time(); pose = shot(NAME); print('built', NAME, round(time.time() - t0, 1), flush=True); os.makedirs(OUTD, exist_ok=True)
if os.environ.get('DRY'): [pose(f) for f in FR]; sys.exit()      # only lists the frames with (half) closed eyes
for f in FR: t0 = time.time(); world(f); pose(f); t1 = time.time(); sc.cycles.seed = 0; sc.render.filepath = f'{OUTD}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', f, NAME, round(t1 - t0, 1), round(time.time() - t1, 1), flush=True)

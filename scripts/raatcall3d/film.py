"""Hindi horror short #4 "Raat ki Call" (FICTION), channel Khaufzada: built, acted and lit in code with Blender, posed from src/apnacall/timings.json.
usage: blender-env/bin/python scripts/raatcall3d/film.py OUTDIR first last [step] [scale%] [samples]   env: THREADS, SKIP=1, FRAMES=a,b,c, SHOTS=1 (only write shots.json)
Head rig: scripts/kaali3d/{faces,heads}.py; screens: textures.mjs; helpers shared with laash3d/film.py; the channel's lantern: kaali3d/brand.py.
Four desks along +x (1.35 m apart), everybody faces -y towards the screens: Riya's at -1.35, Tara's at 0, the empty third one at 1.35, the lantern stands on the fourth."""
import sys, os, json, math, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); sys.path.insert(0, HERE + '/../kaali3d'); A_ = sys.argv[:]
OUTD, F0, F1 = A_[1], int(A_[2]), int(A_[3]); STEP = int(A_[4]) if len(A_) > 4 else 1; SCL = int(A_[5]) if len(A_) > 5 else 50; SMP = int(A_[6]) if len(A_) > 6 else 10; FPS = 30
TM = json.load(open(ROOT + '/src/apnacall/timings.json')); L = TM['lines']; END = round(TM['total'] * FPS)
def wd(l): return [w for s_ in L[l]['sentences'] for w in s_['words']]
def ws(l, k): return round(wd(l)[k]['start'] * FPS)
def we(l, k): return round(wd(l)[k]['end'] * FPS)
J = we(10, -1) + 27; JF = 30; BACK = J + JF + 22                  # quiet, face, black, then the same girl, calm
RING = ws(2, 3) - 6; PICK = ws(4, 2) + 2; OUT_ = ws(6, 0) - 8; TURN = we(7, -1) + 8; RING2 = ws(13, 3) - 4
S = [(0, 'h_call'), (ws(0, 10) - 8, 'h_no'), (ws(1, 0) - 11, 'wide'), (ws(1, 4) - 5, 't_first'), (ws(1, 10) - 7, 'chair3'), (ws(1, 14) - 5, 'led'), (ws(2, 0) - 12, 'clock'), (RING - 2, 'screen'), (ws(2, 5) - 7, 't_see'),
     (ws(3, 0) - 9, 't_no'), (ws(3, 3) - 7, 't_kind'), (ws(4, 0) - 8, 't_pick'), (ws(4, 4) - 9, 't_hear'), (ws(5, 0) - 11, 'live'), (ws(5, 4) - 6, 't_listen'), (OUT_ - 8, 'dark'), (ws(7, 0) - 8, 't_dark'), (TURN - 6, 'turn'), (ws(8, 3) - 4, 'turn2'),
     (ws(9, 0) - 9, 't_who'), (we(9, -1) + 9, 'final'), (J, 'scare'), (J + JF, 'black'), (BACK, 'g_sad'), (ws(11, 8) - 5, 't_sad'), (we(11, -1) + 14, 'dawn'), (ws(12, 5) - 6, 'two_h'), (ws(12, 7) - 7, 'two_led'),
     (ws(13, 0) - 10, 'r_back'), (RING2, 'r_screen'), (ws(13, 6) - 6, 'r_see'), (ws(14, 0) - 11, 'h_call2'), (ws(15, 0) - 8, 'r_look'), (ws(15, 5) - 7, 'r_ring'), (ws(15, 8) - 6, 'lantern')]
SH = [(a, (S[i + 1][0] if i + 1 < len(S) else END), n) for i, (a, n) in enumerate(S)]
if os.environ.get('SHOTS'): json.dump(dict(shots=SH, J=J, JF=JF, BACK=BACK, RING=RING, PICK=PICK, OUT=OUT_, TURN=TURN, RING2=RING2, END=END), open(ROOT + '/src/apnacall/shots.json', 'w')); print([(b - a, n) for a, b, n in SH]); sys.exit()
def at(f): return next(q for q in SH if q[0] <= f < q[1])
FR = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else list(range(F0, min(F1, END), STEP))
FR = [f for f in FR if at(f)[2] != 'black' and not (os.environ.get('SKIP') and os.path.exists(f'{OUTD}/{f:04d}.png'))]
if not FR: print('nothing to do'); sys.exit()
sys.argv = ['faces', OUTD, str(SCL), str(SMP), 'x']; _h = HERE; from faces import *; HERE = _h; from skimage.measure import marching_cubes; import random
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 4
env = np.zeros(END + 60); who = np.array([''] * (END + 60), dtype=object); mouth = np.zeros(END + 60)
for l in L:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{ROOT}/public/{l['file']}", '-f', 's16le', '-ac', '1', '-ar', '9000', '-'], capture_output=True).stdout, '<i2') / 32768
    n_ = len(a) // 300; e = np.sqrt((a[:n_ * 300].reshape(n_, 300) ** 2).mean(1)); s0 = round(l['start'] * FPS); env[s0:s0 + n_] = np.maximum(env[s0:s0 + n_], e[:max(0, len(env) - s0)]); who[s0:s0 + n_] = l['who']
    for s_ in l['sentences']:
        for w in s_['words']:
            a0, b0 = int(w['start'] * FPS), int(w['end'] * FPS); mouth[a0:b0] = .55 if any(c in w['w'] for c in 'ouOU') else -.15       # rounded or spread lips
env = np.minimum(1, env / np.percentile(env[env > .01], 88)); env = np.convolve(env, [.25, .5, .25], 'same'); mouth = np.convolve(mouth, np.ones(5) / 5, 'same')
used = {at(f)[2] for f in FR}
def tiles(name, c, scale, rough, axis, grout=(.02, .025, .027), spec=.5):
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); t = n.new('ShaderNodeTexBrick'); g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = {'z': (0, 0, 0), 'y': (math.pi / 2, 0, 0), 'x': (0, math.pi / 2, math.pi / 2)}[axis]
    l.new(g.outputs['Position'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); t.offset = 0; t.inputs['Scale'].default_value = scale; t.inputs['Color1'].default_value = (*c, 1); t.inputs['Color2'].default_value = (*[x * .80 for x in c], 1); t.inputs['Mortar'].default_value = (*grout, 1); t.inputs['Mortar Size'].default_value = .012; t.inputs['Brick Width'].default_value = .5; t.inputs['Row Height'].default_value = .5
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.7; no.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], no.inputs[0]); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (.42, .40, .34, 1); r.color_ramp.elements[1].color = (1, 1, 1, 1); l.new(no.outputs[0], r.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .85; l.new(t.outputs[0], x.inputs[6]); l.new(r.outputs[0], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color']); q = n.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = rough + .25; q.inputs['To Max'].default_value = rough - .10; l.new(no.outputs[0], q.inputs[0]); l.new(q.outputs[0], b.inputs['Roughness'])
    bp = n.new('ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .003; l.new(t.outputs[1], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.new(b.outputs[0], o.inputs[0]); return m
def quad(name, p, m, par=None): return mesh(name, p, [(0, 1, 2, 3)], m, par)
def box(name, c, s_, m, par=None, bevel=.004):
    x, y, z = (np.array(s_) / 2); v = [(c[0] + i * x, c[1] + j * y, c[2] + k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]; o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, par); o.data.polygons.foreach_set('use_smooth', [False] * 6)
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 2
    return o
def rod(name, a, b, r, m, par=None):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y'); v = [a + q @ Vector((r * math.cos(t), r * math.sin(t), z * d.length)) for z in (0, 1) for t in np.linspace(0, 2 * math.pi, 14, endpoint=False)]; return mesh(name, v, [(i, (i + 1) % 14, 14 + (i + 1) % 14, 14 + i) for i in range(14)], m, par)
def glow(name, c, k): m, n, l, o = nodes(name); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = k; l.new(e.outputs[0], o.inputs[0]); m['e'] = e.name; return m
def setglow(m, k): m.node_tree.nodes[m['e']].inputs[1].default_value = k
# ---------- the room ----------
def img_mat(name, k):
    m, n, l, o = nodes(name); e = n.new('ShaderNodeEmission'); t = n.new('ShaderNodeTexImage'); l.new(t.outputs[0], e.inputs[0]); e.inputs[1].default_value = k; l.new(e.outputs[0], o.inputs[0]); m['e'], m['t'] = e.name, t.name; return m
IM = {k: bpy.data.images.load(f'{HERE}/tex/{k}.png') for k in ('tara', 'riya', 'live', 'idle', 'clock')}
def setimg(m, k): m.node_tree.nodes[m['t']].image = IM[k]
def pic(name, c, w, h, m, par=None):         # a picture facing +y
    o = quad(name, [(c[0] + w / 2, c[1], c[2] - h / 2), (c[0] - w / 2, c[1], c[2] - h / 2), (c[0] - w / 2, c[1], c[2] + h / 2), (c[0] + w / 2, c[1], c[2] + h / 2)], m, par); u = o.data.uv_layers.new(name='uv'); [setattr(u.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; return o
X0, X1, Y0, Y1, H_ = -3.3, 4.6, -2.7, 3.6, 2.75
wallm = princ('wall', (.085, .125, .135), .75); trim = princ('trim', (.03, .04, .045), .5); ceilm = princ('ceil', (.10, .115, .12), .9); dark = princ('dark', (.018, .020, .023), .42); steel = princ('steel', (.40, .43, .45), .28, Metallic=1.); wood = princ('desk', (.20, .13, .085), .34, Coat_Weight=.3); fab = cloth_mat('chairf', (.050, .075, .095)); fab2 = cloth_mat('panel', (.075, .12, .135)); paper = princ('paper', (.62, .60, .54), .8); red = princ('mug', (.30, .03, .025), .25, Coat_Weight=.6)
quad('floor', [(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], tiles('t_floor', (.075, .090, .10), .9, .30, 'z')); quad('ceiling', [(X0, Y0, H_), (X0, Y1, H_), (X1, Y1, H_), (X1, Y0, H_)], ceilm); quad('front', [(X0, Y0, 0), (X0, Y0, H_), (X1, Y0, H_), (X1, Y0, 0)], wallm); quad('sl', [(X0, Y0, 0), (X0, Y1, 0), (X0, Y1, H_), (X0, Y0, H_)], wallm); quad('sr', [(X1, Y0, 0), (X1, Y0, H_), (X1, Y1, H_), (X1, Y1, 0)], wallm)
[box('grid', (x, (Y0 + Y1) / 2, H_ - .008), (.022, Y1 - Y0, .016), trim, None, 0) for x in np.arange(X0 + .6, X1, 1.2)]; [box('grid', ((X0 + X1) / 2, y, H_ - .008), (X1 - X0, .022, .016), trim, None, 0) for y in np.arange(Y0 + .6, Y1, 1.2)]
WZ0, WZ1 = .95, 2.30; box('sill', ((X0 + X1) / 2, Y1 + .06, WZ0 / 2), (X1 - X0, .12, WZ0), wallm, None, 0); box('head', ((X0 + X1) / 2, Y1 + .06, (WZ1 + H_) / 2), (X1 - X0, .12, H_ - WZ1), wallm, None, 0); [box('mull', (x, Y1 + .05, (WZ0 + WZ1) / 2), (.09 if i % 2 else .30, .10, WZ1 - WZ0), trim if i % 2 else wallm, None, 0) for i, x in enumerate(np.linspace(X0, X1, 9))]
g_ = np.random.default_rng(12); CITY = [glow(f'city{k}', c, 5) for k, c in enumerate(((1, .55, .20), (1, .78, .45), (.55, .75, 1)))]
CO = []
for _ in range(170): x, z, k, r = g_.uniform(-16, 18), g_.uniform(-3, 7) ** 1. , int(g_.integers(0, 3)), g_.uniform(.03, .075); CO.append(quad('light', [(x - r, 16, z - r), (x + r, 16, z - r), (x + r, 16, z + r), (x - r, 16, z + r)], CITY[k]))
SKY = glow('sky', (.09, .16, .27), .25); quad('sky', [(-40, 19, -14), (40, 19, -14), (40, 19, 24), (-40, 19, 24)], SKY)
glass = princ('glass', (.8, .9, 1), .03); glass.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .10 if 'Principled BSDF' in glass.node_tree.nodes else 1
for x in np.arange(X0 + .2, X1, .035 * 3): rod('blind', (x, Y1 - .02, WZ1), (x, Y1 - .02, WZ1 - .16), .004, trim)
# ---------- desks, screens, lamps ----------
DX = 1.35; SX = [-DX, 0, DX, 2 * DX]; SCR, MON, LMPB, DIV, DLAMP = [], [], [], [], []
def emp(name, p=(0, 0, 0), par=None): o = link(bpy.data.objects.new(name, None), par); o.location = p; return o
def lathe(name, prof, m, par=None, c=(0, 0, 0), n=36): return mesh(name, [(c[0] + r * math.cos(t), c[1] + r * math.sin(t), c[2] + z) for r, z in prof for t in np.linspace(0, 2 * math.pi, n, endpoint=False)], [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)], m, par)
for i, x in enumerate(SX):
    box('top', (x, -.72, .725), (1.27, .72, .035), wood, None, .006); box('modesty', (x, -1.05, .42), (1.27, .03, .58), fab2); DIV.append(box('div', (x + DX / 2, -.80, .92), (.03, .56, .40), fab2, None, .01)); [rod('leg', (x + a, b, 0), (x + a, b, .71), .017, steel) for a in (-.58, .58) for b in (-.42, -1.0)]
    M = emp('mon', (x, -.86, 1.13)); box('case', (0, -.022, 0), (.60, .035, .385), dark, M, .008); m = img_mat(f'scr{i}', 1.4); setimg(m, 'idle'); pic('scr', (0, -.002, 0), .57, .356, m, M); rod('neck', (0, -.05, -.37), (0, -.05, -.10), .018, dark, M); box('foot', (0, -.03, -.378), (.24, .17, .012), dark, M); SCR.append(m); MON.append(M)
    box('kb', (x, -.52, .750), (.42, .13, .016), dark); [box('key', (x - .185 + .0285 * a, -.565 + .029 * b, .760), (.022, .022, .008), trim, None, .002) for a in range(14) for b in range(4)]; box('mouse', (x - .29, -.50, .752), (.055, .095, .025), dark, None, .01)
    if i != 1: box('pad', (x + .34, -.55, .747), (.19, .26, .012), paper, None, .002)
    if i in (0, 1):          # the desk lamp of the two living ones
        q = (x - .50, -.88); lathe('lb', [(0, .775), (.055, .772), (.075, .762), (.08, .745)], dark, None, (*q, 0)); rod('l1', (*q, .76), (x - .56, -.80, 1.12), .008, steel); rod('l2', (x - .56, -.80, 1.12), (x - .42, -.66, 1.36), .008, steel); SP = Vector((x - .42, -.66, 1.36)); ax = Vector((.18, .22, -1)).normalized(); R_ = ax.to_track_quat('Z', 'Y'); n = 30
        P_ = [(.02, -.02), (.04, -.01), (.075, .06), (.085, .085), (.081, .085), (.070, .058), (.03, .0)]; mesh('shade', [SP + R_ @ Vector((r * math.cos(t), r * math.sin(t), z)) for r, z in P_ for t in np.linspace(0, 2 * math.pi, n, endpoint=False)], [(a * n + b, a * n + (b + 1) % n, (a + 1) * n + (b + 1) % n, (a + 1) * n + b) for a in range(len(P_) - 1) for b in range(n)], red); bm_ = glow(f'lampb{i}', (1, .62, .28), 14); v, f = ball(.028); mesh('bulb', [Vector(p) + SP + ax * .045 for p in v], f, bm_); LMPB.append(bm_); DLAMP.append(area(SP + ax * .09, SP + ax, WARM, 9, .12))
        lathe('mug', [(0, .75), (.036, .75), (.040, .76), (.040, .835), (.036, .835), (.034, .765), (0, .762)], red, None, (x + .47, -.72, 0))
SCRL = [area((x, -.83, 1.13), (x, 0, 1.13), COLD, 2, .54, .34) for x in SX]
clockm = img_mat('clockm', 1.7); setimg(clockm, 'clock'); CLK = emp('clock', (.55, Y0 + .06, 2.05)); box('cb', (0, -.02, 0), (.62, .06, .36), dark, CLK, .01); pic('cp', (0, .012, 0), .46, .2875, clockm, CLK)
# ---------- chairs ----------
def pad(name, c, s_, r, m, par, bend=0.):     # a rounded cushion
    n, k = 26, 26; V_ = []
    for a in np.linspace(-math.pi / 2, math.pi / 2, n):
        for b in np.linspace(0, 2 * math.pi, k, endpoint=False):
            p = [math.copysign(abs(q) ** r, q) for q in (math.cos(a) * math.cos(b), math.cos(a) * math.sin(b), math.sin(a))]; q = [p[j] * s_[j] / 2 for j in range(3)]; q[1] += bend * (q[0] / s_[0] * 2) ** 2; V_.append((c[0] + q[0], c[1] + q[1], c[2] + q[2]))
    return mesh(name, V_, [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)], m, par)
def chair(x, y=.02, a=0.):
    b = emp('chair', (x, y, 0)); s_ = emp('spin', (0, 0, 0), b); s_.rotation_euler = (0, 0, a)
    for k in range(5): t = k * 2 * math.pi / 5 + .3; rod('arm', (0, 0, .10), (.29 * math.cos(t), .29 * math.sin(t), .075), .020, dark, b); v, f = ball(.032); w = mesh('wh', v, f, dark, b); w.location = (.29 * math.cos(t), .29 * math.sin(t), .034); w.scale = (.6, 1, 1); w.rotation_euler = (0, 0, t)
    rod('col', (0, 0, .09), (0, 0, .43), .026, steel, b); pad('seat', (0, 0, .47), (.50, .50, .10), .45, fab, s_); pad('backr', (0, .245, .84), (.47, .075, .56), .45, fab, s_, -.05); rod('spine', (0, .20, .42), (0, .295, .70), .018, dark, s_)
    for q in (-1, 1): rod('ar', (q * .265, .06, .46), (q * .285, .06, .66), .012, dark, s_); pad('arp', (q * .285, .0, .675), (.055, .26, .03), .5, dark, s_)
    return s_
SPIN = [chair(SX[0]), chair(SX[1]), chair(SX[2]), chair(SX[3], .05, .35)]
# ---------- headsets: built in head space (0.1 m units, eyes at 0), used on heads and on the stands ----------
LEDK = []
def headset(par, led):
    def sweep(name, C, r, m, flat=1.):
        C = np.array(C, float); n = 14; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; up = np.array([0, 1., 0]) if flat != 1 else np.array([.31, .2, .93]); A = np.cross(T, up); A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9; Bn = np.cross(T, A); r = np.broadcast_to(r, len(C)); V_ = [C[i] + r[i] * (math.cos(t) * A[i] + flat * math.sin(t) * Bn[i]) for i in range(len(C)) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]; return mesh(name, V_, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(len(C) - 1) for j in range(n)], m, par)
    # here x = side, y = back (+), z = up, in metres
    t = np.linspace(0, math.pi, 60); sweep('band', np.c_[.098 * np.cos(t), np.full(60, .078), -.012 + .137 * np.sin(t)], .0065, dark, 1.); sweep('bandp', np.c_[.090 * np.cos(t[14:46]), np.full(32, .078), -.012 + .1305 * np.sin(t[14:46])], .010, fab)
    for sd in (-1, 1):
        for rr, w, m, off in ((.036, .010, dark, .101), (.034, .017, fab, .087)):
            n = 40; pr = [(0, w / 2), (rr * .8, w / 2), (rr, w / 4), (rr, -w / 4), (rr * .8, -w / 2), (0, -w / 2)]; mesh('cup', [(sd * (off + z), .078 + a * math.cos(b), -.016 + 1.18 * a * math.sin(b)) for a, z in pr for b in np.linspace(0, 2 * math.pi, n, endpoint=False)], [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(5) for j in range(n)], m, par)
    u = np.linspace(0, 1, 30); p = np.array([(.103, .060, -.040), (.108, .005, -.075), (.080, -.050, -.090), (.040, -.062, -.086)]); C = sum(np.outer(c, q) for c, q in zip(((1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u ** 2 * (1 - u), u ** 3), p)); sweep('boom', C, .0028, dark); v, f = ball(.0085); q = mesh('mic', v, f, dark, par); q.location = p[3]; q.scale = (1.3, 1, 1)
    v, f = ball(.0048); q = mesh('led', v, f, led, par); q.location = (.106, .044, -.010)
LED = {k: glow(f'led{k}', (.05, 1, .25), 0) for k in ('t', 'g', 'r', 'd1', 'd2')}
def stand(x, y, led, a):
    e = emp('stand', (x, y, .742)); e.rotation_euler = (0, 0, a); lathe('sb', [(0, .014), (.055, .012), (.062, .004), (.062, 0)], dark, e); rod('sp', (0, .0, .01), (0, .0, .262), .007, steel, e); pad('sh', (0, 0, .268), (.05, .05, .022), .5, dark, e); h = emp('hs', (0, -.078, .14), e); headset(h, LED[led]); return e
HS1, HS2 = stand(.42, -.52, 'd1', 2.7), stand(DX - .36, -.50, 'd2', 2.6)         # Tara's (only at dawn and after) and the third one
def ledpos(e): return e.matrix_basis @ Vector((.106, -.034, .130))
b_ = open(HERE + '/../kaali3d/brand.py').read(); LN = dict(bpy=bpy, np=np, math=math, random=random, rng=np.random.default_rng(5), Vector=Vector, marching_cubes=marching_cubes, col=sc.collection, sc=sc); exec(b_[b_.index('def mat('):b_.index('# ---------- air')], LN); LANT = LN['L']; LANT.scale = (.115,) * 3; LFL = [o for o in LANT.children if o.type == 'LIGHT'][0]; LFM = next(o for o in LANT.children if o.name.startswith('flame')); LANT.location = (2 * DX + .05, -.60, .75); LANT.scale = (.075,) * 3
# ---------- cast ----------
ORD = [n for f in FR for n in [at(f)[2]]]; used = set(ORD)
def girl(nm, shape, skin, tint, hair, eye, kur, dup, seed, lash=1.1, bob=0, dead=0.):
    sk = skin_mat(nm + 'sk', .43 if not dead else .37, .16 if not dead else .10, pores=.30, wet=.10 if not dead else .35, **({} if not dead else dict(radius=(.55, .6, .7)))); h = Head(nm, shape, tint, sk, {'young': .82, 'child': .18}, lashes=lash, ymin=1.72, **({} if not dead else dict(teeth=(.42, .37, .27))))
    e = eye_mat(nm + 'e', **eye); [o.data.materials.__setitem__(0, e) for o in h.eyes]; h.brows(h.hairm, 440, .95, lift=.005, tilt=-.02); hm = hair_mat(nm + 'h', **hair)
    if bob: h.hair(hm, 'down', 3800, 12, seed=seed, length=1.75, puff=.15, rad=.000048, wild=.018, part=.42)
    else: h.hair(hm, 'down', 3200, 12, seed=seed, length=2.6 if not dead else 3.3, puff=.11 if not dead else .05, rad=.000046, wild=.022 if not dead else .034, part=.12 if not dead else .02)
    garment(h, cloth_mat(nm + 'k', kur), seed, .08 if not bob else -.14)
    if dup: rings(h, '_dup', [(-1.62, .50, .46, -.60, .3), (-1.40, .60, .54, -.56, .7), (-1.30, .74, .66, -.54, 1), (-1.42, .92, .80, -.52, 1.3), (-1.72, 1.12, .90, -.50, 1.5), (-2.02, 1.32, .98, -.50, 1.5), (-2.16, 1.26, .92, -.50, 1.2), (-2.08, 1.10, .78, -.50, .8)], cloth_mat(nm + 'd', dup), 0, .060, seed=3, twist=2.4)
    yy = h.v[:, 1] - h.ey; xx = np.abs(h.v[:, 0]); q_ = sm(-1.25, -1.55, yy) if False else np.clip((-1.25 - yy) / .3, 0, 1) * (xx > .55); h.v[:, 0] = np.sign(h.v[:, 0]) * (xx - q_ * (xx - .55) * .8); h.v[:, 1] -= .25 * q_          # shoulders stay under the clothes
    h.hs = emp(nm + 'hs', (0, 0, 0), h.root); h.hsin = emp(nm + 'hsi', B([0, h.ey, h.ez]), h.hs); ALL.append(h); return h
T0, R0, P0 = (.40, .215, .13), (.46, .26, .165), (.40, .43, .44)
def tara(): h = girl('tara', {'head-oval': .35, 'head-round': .2, '*-eye-scale-incr': .48, '*-eye-height2-incr': .32, 'nose-scale-horiz-decr': .15, 'nose-point-up': .30, 'mouth-lowerlip-volume-incr': .30, 'mouth-upperlip-volume-incr': .15, 'chin-width-decr': .20, '*-cheek-volume-incr': .15, 'neck-scale-horiz-decr': .25, '*-eye-bag-decr': .4}, 0, T0, dict(melanin=.96, redness=.38, rough=.26), dict(pupil=1.2), (.055, .16, .165), (.60, .55, .47), 21); headset(h.hsin, LED['t']); return h
def riya():
    h = girl('riya', {'head-round': .45, 'head-fat-incr': .1, '*-eye-scale-incr': .36, '*-eye-height2-incr': .22, 'nose-scale-horiz-incr': .1, 'nose-hump-decr': .2, 'mouth-scale-horiz-incr': .15, 'chin-width-decr': .1, 'neck-scale-horiz-decr': .2, '*-eye-bag-decr': .3}, 0, R0, dict(melanin=.86, redness=.55, rough=.28), dict(pupil=1.1), (.20, .055, .075), (.10, .13, .22), 33, bob=1); headset(h.hsin, LED['r']); ex = abs(h.eyec[0][0]) * .1
    for sd in (-1, 1): n, k = 60, 8; mesh('gl', [(sd * ex + (.0215 + .0011 * math.cos(b)) * math.cos(a) * 1.08, -.028 + .0011 * math.sin(b), -.003 + (.0215 + .0011 * math.cos(b)) * math.sin(a) * .95) for a in np.linspace(0, 2 * math.pi, n, endpoint=False) for b in np.linspace(0, 2 * math.pi, k, endpoint=False)], [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], dark, h.hsin); rod('tmp', (sd * (ex + .023), -.027, .002), (sd * .078, .07, .004), .0012, dark, h.hsin)
    rod('brg', (-ex + .0232, -.0285, .003), (ex - .0232, -.0285, .003), .0012, dark, h.hsin); return h
def pale():
    h = girl('pale', {'head-oval': .5, 'head-fat-decr': .55, '*-cheek-inner-decr': .55, '*-cheek-bones-incr': .5, '*-eye-scale-incr': .62, '*-eye-height2-incr': .35, 'nose-scale-horiz-decr': .35, 'chin-width-decr': .4, 'neck-scale-horiz-decr': .45, 'mouth-scale-horiz-decr': .1}, 0, P0, dict(melanin=.995, redness=.1, rough=.16, wet=.6), dict(dead=.22, pupil=.8, red=.35, iris=(.75, .95, 1.)), (.17, .20, .21), None, 11, lash=.8, dead=1.); h.hair(hair_mat('palef', .995, .1, .16, wet=.6), 'face', 6, 24, seed=11, length=1.7, puff=.035, rad=.000055, wild=.02); headset(h.hsin, LED['g']); return h
NEED = lambda *q: any(n in q for n in used)
TA = tara() if NEED('h_call', 'h_no', 'wide', 't_first', 't_see', 't_no', 't_kind', 't_pick', 't_hear', 'live', 't_listen', 'dark', 't_dark', 't_who', 't_sad', 'h_call2') else None; RI = riya() if NEED('r_back', 'r_see', 'r_look', 'r_ring', 'lantern') else None; GH = pale() if NEED('final', 'scare', 'g_sad') else None
def tree(o): return [o, *o.children_recursive]
def put(h, p, yaw=0.):                                           # the eyes of h go to the world point p, turned by yaw
    q = Matrix.Rotation(yaw, 3, 'Z'); h.root.rotation_euler = (0, 0, yaw); h.root.location = Vector(p) - q @ Vector(B([0, h.ey - .18, h.ez])); [setattr(o, 'hide_render', False) for o in tree(h.root)]; return Vector(p)
def eyew(h): return h.root.matrix_basis @ ec(h)
def mixx(*pairs):
    U, T = {}, {}
    for (u, t), k in pairs:
        for x, v in u.items(): U[x] = U.get(x, 0) + v * k
        for x, v in t.items(): T[x] = T.get(x, 0) + v * k
    return U, T
def act(h, f, ex, gaze, head, name=None, open_=.62, nerve=0., seed=0, blink=True):
    """expression + lips from the voice + blinks + small eye jumps + breathing"""
    U, T = ex; t = f / FPS; k = env[f] if name and who[f] == name else 0.; m = mouth[f]
    U = dict(U); U['JawDrop'] = U.get('JawDrop', 0) * (1 - .5 * k) + open_ * k * (1 - .35 * max(0, m)); U['LipsKiss'] = U.get('LipsKiss', 0) + max(0, m) * k * .8
    for sd in ('Left', 'Right'): U[f'Mouth{sd}PullSide'] = U.get(f'Mouth{sd}PullSide', 0) + max(0, -m) * k * .8
    g = np.random.default_rng(seed + 100); bl = 0.
    if blink:
        b = 0.
        while b < 80: b += g.uniform(1.6, 3.6); bl = max(bl, 1 - abs(t - b) / .10)
    for sd in ('Left', 'Right'): U[sd + 'UpperLidOpen'] = U.get(sd + 'UpperLidOpen', 0) * (1 - bl); U[sd + 'UpperLidClosed'] = U.get(sd + 'UpperLidClosed', 0) + bl
    j = np.random.default_rng(seed + int(t / .7)).normal(0, 1, 2) * .022; sh = nerve * np.array([math.sin(f * 1.9), math.sin(f * 2.4 + 1), math.sin(f * 1.5 + 2)]) * .007
    h.pose(U, targets=T, gaze=(gaze[0] + j[0], gaze[1] + j[1], *gaze[2:]), head=(head[0] + .012 * math.sin(t * 2.1 + seed) + .045 * k * math.sin(t * 7 + seed) + sh[0], head[1] + .015 * math.sin(t * 1.3 + seed) + sh[1], head[2] + .010 * math.sin(t * 1.7 + seed) + sh[2]))
WORRY = mixx((CALM, .4), (FEAR, .30)); SMILE = lr({'*CheekUp': .45, '*LowerLidUp': .2}), lr({'mouth-corner-puller': .75, 'eyebrows-*-inner-up': .25}); SCREAM = lr({'*UpperLidOpen': 1.6, 'JawDrop': 1.55, 'UpperLipUp': 1.6}), lr({'mouth-open': .8, 'mouth-retraction': .4, 'eyebrows-*-down': 1.2, 'nose-*-elevation': .9, 'nose-*-dilatation': 1, 'neck-platysma': 1})
STILL = lr({'*UpperLidOpen': .35}), {}

_act = act
def act(h, *a, **k): _act(h, *a, **k); M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))); R, T = h.Hd; h.hs.matrix_basis = Matrix.Translation(B(T)) @ (M @ Matrix(R) @ M.transposed()).to_4x4()
WORRY = mixx((CALM, .4), (FEAR, .30)); STILL = lr({'*UpperLidOpen': .30}), {}; SAD = mixx((CRY, .8), (FEAR, .15)); SCREAM = lr({'*UpperLidOpen': 1.7, 'JawDrop': 1.60, 'UpperLipUp': 1.5}), lr({'mouth-open': .9, 'mouth-retraction': .4, 'eyebrows-*-down': 1.1, 'nose-*-elevation': .8, 'nose-*-dilatation': 1, 'neck-platysma': 1})
TMP = []; Z = 1.235; TP, RP, GP = Vector((0, -.12, Z)), Vector((-DX, -.12, Z - .02)), Vector((DX, -.12, Z))
def lt(*a): TMP.append(area(*a)); return TMP[-1]
def face_light(c, warm=1., cold=1., rim=1.): lt(c + Vector((-.55, -.55, .28)), c, WARM, 7.5 * warm, .28); lt(c + Vector((.55, .38, .30)), c, COLD, 13 * rim, .35, .7); lt(c + Vector((.45, -.65, -.05)), c, (.55, .70, 1), .9 * cold, .6)
def look(p, q, lens, fst=8., focus=None, roll=0.):
    p, q = Vector(p), Vector(q); cam.location = p; cam.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.rotate_axis('Z', roll); cam.data.lens = lens; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fst; cam.data.dof.focus_distance = max(.1, ((Vector(focus) if focus is not None else q) - p).length)
def ease(a, b, x): return float(sm(a, b, x))
def fl(c, lamp=1., scr=1., rim=1., led=0., sc_=COLD):           # warm lamp from the left, the screen from the front, the window behind
    if lamp: lt(c + Vector((-.50, -.52, .24)), c, WARM, 7.0 * lamp, .22)
    if scr: lt(c + Vector((.10, -.72, -.10)), c, sc_, 3.4 * scr, .50, .32)
    if rim: lt(c + Vector((.55, .42, .30)), c, COLD, 11 * rim, .35, .7); lt(c + Vector((-.62, .45, .20)), c, COLD, 4 * rim, .3, .6)
    if led: lt(c + Vector((.16, -.075, -.05)), c + Vector((.04, -.02, -.03)), (.05, 1, .28), .07 * led, .02)
def ringp(f, a): return .5 + .5 * math.cos((f - a) * .55) if ((f - a) % 45) < 28 else .15
def tears(h, u, k=1., both=True): z = .30 + .70 * u; [h.tear(sd, x, y0, y0 + (y1 - y0) * z * k, w, .024, s_) for sd, x, y0, y1, w, s_ in ((1, .02, -.13, -.95, .011, 1), (-1, .03, -.13, -.72, .010, 2))[:2 if both else 1]]
def pose(f):
    a, b, n = at(f); t = (f - a) / FPS; u = (f - a) / max(1, b - a); [bpy.data.objects.remove(o) for o in TMP]; TMP.clear()
    for h in (TA, RI, GH):
        if h: [setattr(o, 'hide_render', True) for o in tree(h.root)]; [bpy.data.objects.remove(o) for o in h.tears]; h.tears = []
    out = OUT_ <= f < b and f < S[25][0] or OUT_ <= f < we(11, -1) + 14; dawn = n in ('dawn', 'two_h', 'two_led'); rn = f >= ws(13, 0) - 10 and n != 'h_call2'; hook = n in ('h_call', 'h_no'); call = PICK <= f < J
    k = 1.
    if n == 'dark': k = 1. if f < OUT_ - 5 else (.25 if (f // 2) % 2 else .8) if f < OUT_ else 0.
    elif out: k = 0.
    k *= 1 + .02 * math.sin(f * 1.7); L1 = 0 if dawn or rn else k; L0 = 1 if rn else 0
    for q, m, w in zip(DLAMP, LMPB, (L0, L1)): q.data.energy = 9 * w; setglow(m, 14 * w)
    FILL.data.energy = 260 if dawn else 34 if out else 55; FILL.data.color = (.66, .78, .95) if dawn else (.20, .42, .80); setglow(SKY, 3.2 if dawn else .25); SKY.node_tree.nodes[SKY['e']].inputs[0].default_value = (.55, .68, .82, 1) if dawn else (.09, .16, .27, 1); [setattr(o, 'hide_render', dawn) for o in CO]; BG.inputs[1].default_value = 3 if dawn else 1
    ring = hook or RING <= f < PICK or f >= RING2; r_ = ringp(f, 0 if hook else RING if f < PICK else RING2) if ring else 0
    for i, m in enumerate(SCR): setimg(m, 'idle'); e_ = .55 if not dawn else .25; e_ = 0 if i in (2, 3) or (i == 1 and (dawn or rn)) or (i == 0 and not rn) else e_; setglow(m, e_); SCRL[i].data.energy = 1.1 * e_
    if n in ('h_call2',): pass
    elif rn and f >= RING2: setimg(SCR[0], 'riya'); setglow(SCR[0], 1.0 + .7 * r_); SCRL[0].data.energy = 1.5 + 2 * r_
    elif not rn and ring: setimg(SCR[1], 'tara'); setglow(SCR[1], 1.0 + .7 * r_); SCRL[1].data.energy = 1.5 + 2 * r_
    elif call: setimg(SCR[1], 'live'); setglow(SCR[1], .85 + 1.6 * env[f] * (who[f] == 'caller')); SCRL[1].data.energy = 1.8
    for x in (MON[0], MON[1]): [setattr(o, 'hide_render', False) for o in tree(x)]
    pl = 1 + .25 * math.sin(f * .21); [setglow(LED[q], w) for q, w in dict(t=26 * pl if call or n == 'h_call2' else 0, g=34 * pl, r=0, d1=30 * pl, d2=30 * pl).items()]; [setattr(o, 'hide_render', not (dawn or rn)) for o in tree(HS1)]; [setattr(o, 'hide_render', f >= PICK and f < BACK + 200 and n in ('final', 'scare', 'g_sad')) for o in tree(HS2)]
    sc.view_settings.exposure = .45 if n in ('wide', 'dark', 'chair3', 'turn', 'turn2', 'r_back', 'lantern', 'two_led') else .15; DIV[1].hide_render = n in ('two_led', 'lantern'); [setattr(o, 'hide_render', n in ('screen', 'live', 'r_screen', 'h_call', 'r_back', 'r_ring')) for o in tree(CLK)]
    g2 = ledpos(HS2); lt(g2 + Vector((.0, -.05, .02)), g2 + Vector((0, 0, -.1)), (.05, 1, .28), .10, .03)
    if dawn or rn: g1 = ledpos(HS1); lt(g1 + Vector((.0, -.05, .02)), g1 + Vector((0, 0, -.1)), (.05, 1, .28), .10, .03)
    [setattr(o, 'hide_render', False) for o in tree(SPIN[1].parent)]
    fk = 1 + .16 * math.sin(f * .9) * math.sin(f * .37 + 1); LFL.data.energy = (2.4 if not dawn else .8) * fk; LFM.scale = (1, 1, 1 + .03 * math.sin(f * 1.1))
    tq = max(0, f - TURN) / FPS; ang = -math.pi / 2 * (ease(0, 2.3, tq) + .05 * math.sin(min(1, max(0, tq - 1.9) / .9) * math.pi)) if f >= TURN and f < S[25][0] else (-1.35 if dawn else 0); SPIN[2].rotation_euler = (0, 0, ang + (.03 * math.sin(f * 2.6) if TURN - 26 < f < TURN else 0)); SPIN[1].rotation_euler = (0, 0, .9 if dawn else 0 if not rn else .5)
    hd = lambda q=1.: Vector((.006 * math.sin(t * 1.3 + a), .004 * math.sin(t * 1.9), .006 * math.sin(t * 1.6 + 1))) * q
    def T(ex, gaze, head, name=None, open_=.62, at_=TP, **kw): c = put(TA, at_); act(TA, f, ex, gaze, head, name, open_, **kw); return c
    def hide(i): [setattr(o, 'hide_render', True) for o in tree(MON[i])]
    if n in ('h_call', 'r_back', 'r_ring'):                         # over the shoulder: the screen with her own name
        q = 0 if n[0] == 'r' else 1; P_ = RP if q == 0 else TP; h = RI if q == 0 else TA; c = put(h, P_ + Vector((.0, .10, 0))); act(h, f, STILL, (0, 0), (.02, .0, .0), seed=2); m = MON[q].location; z = .10 * ease(0, 1, u); lt(P_ + Vector((-.45, .45, .55)), P_, WARM if n != 'h_call' else COLD, 5, .3); lt(P_ + Vector((.55, .30, .45)), P_, COLD, 7., .3)
        look(P_ + Vector((-.05 + .05 * u, .74 - z, .44 - .3 * z)) + hd(), P_ + Vector((0, -.60, -.215)), 44, 5, m)
    elif n in ('screen', 'live', 'r_screen'): q = 0 if n[0] == 'r' else 1; m = MON[q].location; z = ease(0, 1, u) * .12; look(m + Vector((-.12 + .3 * z, .92 - z, .05)) + hd(), m + Vector((0, 0, -.01)), 44, 5, m, .03)
    elif n in ('wide', 'dark', 'dawn'):
        if TA and not dawn: T(STILL if n == 'wide' else WORRY, (.2, 0), (.05, .1, 0), seed=2, at_=TP)
        p = Vector((3.35, -2.45, 2.10)) + Vector((-.35, .22, -.10)) * u if n != 'dark' else Vector((2.75, -1.95, 1.85)) + Vector((-.15, .12, 0)) * u; look(p + hd(2), (.50, -.02, .84), 33 if n != 'dark' else 36, 9, (.9, 0, 1)); 
        if n != 'dawn': lt(Vector((2.6, 2.7, 2.2)), (.6, 0, .8), COLD, 60 if n == 'wide' else 50, 1.2, .8)
    elif n in ('chair3', 'turn', 'turn2', 'final'):
        c3 = Vector((DX, .02, .62))
        if n == 'chair3': look(Vector((.25, 1.05 - .14 * u, 1.42)) + hd(), (DX - .12, -.22, .76), 40, 5.6, (DX, -.1, .8)); lt(Vector((1.9, 1.1, 1.8)), c3, COLD, 34, .5); lt(Vector((.35, -.1, 1.5)), c3, WARM, 2.6, .3)
        elif n == 'turn': look(Vector((-.05 + .12 * u, 1.05, .36)) + hd(1.5), (DX - .02, .0, .66), 34, 5.6, c3); lt(Vector((2.2, .9, 1.5)), c3, COLD, 36, .5); lt(Vector((.3, -.6, 1.1)), c3, COLD, 9, .5)
        elif n == 'turn2': [setattr(o, 'hide_render', True) for o in tree(SPIN[1].parent)]; look(Vector((.12 + .12 * u, .22, 1.02)) + hd(1.5), (DX, .0, .72), 35, 5.6, c3); lt(Vector((2.2, .7, 1.6)), c3, COLD, 34, .4); lt(Vector((.4, -.5, 1.2)), c3, COLD, 8., .5)
        else:             # the chair faces us; at head height only a green light. The girl is there, almost not visible
            c = put(GH, (DX - .02, -.0, 1.20), -math.pi / 2); act(GH, f, STILL, (0, .02), (.28 - .30 * ease(we(10, -1), J - 4, f), 0, .06), blink=False, seed=4); z = ease(0, 1, u); gz = ease(ws(10, 0) - 6, J - 6, f); [setattr(q.data, 'energy', .25) for q in SCRL]; FILL.data.energy = 3; look(Vector((.12 + .40 * z, -.02, 1.19)) + hd(.6), (DX, -.0, 1.02 + .13 * z), 40, 4, c); lt(c + Vector((.45, .35, .25)), c, COLD, 3., .25); lt(c + Vector((.35, -.5, .1)), c, COLD, 1.6, .2); lt(c + Vector((-.10, .13, -.02)), c, (.05, 1, .28), .002 + .055 * gz, .02); LFL.data.energy = .2
    elif n in ('led', 'two_led'):
        e = HS2; q = ledpos(e); z = ease(0, 1, u); 
        if n == 'led': look(q + Vector((-.16 + .10 * z, .52 - .16 * z, .10)) + hd(.3), q + Vector((.055, -.02, -.02)), 62, 3.2, q); lt(q + Vector((-.45, .25, .35)), q, WARM, 3.2, .15); lt(q + Vector((.45, .0, .35)), q, COLD, 6, .2)
        else: q1 = ledpos(HS1); look(q1 + Vector((-.42 + .08 * z, .34, .12)) + hd(.3), q1.lerp(q, .42) + Vector((0, 0, -.03)), 40, 3.2, q1.lerp(q, ease(.35, .85, u))); 
    elif n == 'two_h': q1, q2 = HS1.location, HS2.location; mid = q1.lerp(q2, .5) + Vector((0, 0, .13)); look(mid + Vector((-.10 + .10 * u, 1.75, .42)) + hd(), mid + Vector((0, 0, -.05)), 40, 7, mid)
    elif n == 'clock': z = ease(0, 1, u); look(CLK.location + Vector((-.15, 1.45 - .22 * z, -.10)) + hd(), CLK.location, 58, 6, None, .02); lt(CLK.location + Vector((-.6, .5, .6)), CLK.location, WARM, 3, .3); lt(CLK.location + Vector((0, .35, .0)), CLK.location + Vector((0, 0, -.3)), (1, .08, .04), .5, .4)
    elif n == 'lantern': c = Vector(LANT.location) + Vector((0, 0, .10)); look(Vector((-.62 + .12 * u, -.05, 1.13)) + hd(), c + Vector((0, .02, .12)), 62, 3.2, c if u > .4 else HS1.location + Vector((0, 0, .13))); lt(Vector((1.6, .6, 1.8)), (1.2, -.5, .8), COLD, 26, .5); LFL.data.energy = 5 * fk
    elif n in ('scare', 'g_sad'):
        c = put(GH, GP); hide(1); [setattr(o, 'hide_render', True) for o in tree(MON[2])]
        if n == 'scare': GH.paint(P0, lips=(.13, .09, .10), dark=1., blush=0, dead=1., veins=.5); act(GH, f, SCREAM, (0, .05, .05), (-.02, .03 * math.sin(f * 2.1), -.09 + .05 * math.sin(f * 1.6)), blink=False); c = eyew(GH); d = .43 - .07 * u; look(c + Vector((0, -d, -.03)), c + Vector((0, 0, -.014)), 40, 5, c + Vector((0, -.06, 0))); lt(c + Vector((-.25, -.6, -.45)), c, (.10, 1, .35), 1.9, .2); lt(c + Vector((.4, -.45, .4)), c, (.65, .85, 1), 5., .2); lt(c + Vector((.4, .5, .2)), c, COLD, 14, .3)
        elif os.environ.get('COVER'): GH.paint(P0, lips=(.20, .10, .11), dark=.95, blush=0, dead=.6, veins=.35, tearful=.5); act(GH, f, mixx((FEAR, .55), (WRONG, .55)), (0, .03), (.10, .0, .10), blink=False, seed=7); fl(c, 0, .75, 1.2, 1.6); lt(c + Vector((-.5, -.5, -.2)), c, (.70, .85, 1), 3.5, .25); shoot(eyew(GH), Vector((0, -.86, -.02)), 60, (0, 0, -.05))
        else: GH.paint(P0, lips=(.26, .15, .15), dark=.65, blush=.06, tearful=.9); act(GH, f, mixx((SAD, .9), (KIND, .10)), (.02, .02), (.06, -.05 + .04 * math.sin(t * .8), .05), 'girl', .55, nerve=.4, seed=7); tears(GH, u); fl(c, 0, .62, .8, .8); lt(c + Vector((-.55, -.5, .35)), c, (.70, .82, 1), 3.2, .3); shoot(eyew(GH), Vector((.02, -.98 + .16 * u, .0)) + hd(.6), 66, (0, 0, -.025))
    elif n == 'h_call2': c = T(mixx((SAD, .9), (FEAR, .35)), (0, .03), (.05, .04 * math.sin(t), .04), 'caller', .60, nerve=.9, seed=8); TA.paint(P0, lips=(.24, .14, .14), dark=.75, blush=.04, tearful=1.); hide(1); tears(TA, u); fl(c, 0, .60, .8, 1.); lt(c + Vector((-.55, -.5, .35)), c, (.70, .82, 1), 3., .3); shoot(eyew(TA), Vector((-.01, -.90 + .13 * u, -.01)) + hd(.6), 66, (0, 0, -.025))
    elif n[0] == 'r':                                                # Riya
        hide(0); c = put(RI, RP); RI.paint(R0, blush=.14, dark=.32); z = ease(.2, .9, t)
        if n == 'r_see': act(RI, f, mixx((CALM, 1 - z), (FEAR, .62 * z)), (-.02, -.10 + .06 * z), (.05 - .05 * z, .02, .02), nerve=.5, seed=12); fl(c, .8, .8 + .9 * r_, 1); shoot(eyew(RI), Vector((.02, -.86 + .12 * u, -.01)) + hd(.6), 66, (0, 0, -.02))
        else: act(RI, f, mixx((WORRY, .7), (FEAR, .45)), (.42 * z * (1 - ease(1.3, 1.6, t)), -.06), (.02, .22 * z * (1 - ease(1.3, 1.6, t)), .02), nerve=.7, seed=13); fl(c, .7, .8 + .9 * r_, 1); shoot(c, Vector((.05, -1.02 + .10 * u, .0)) + hd(.6), 66, (0, 0, -.035))
    else:                                                            # Tara
        hide(1); rl = .8 + .9 * r_
        if n == 'h_no': c = T(mixx((FEAR, .85), (CRY, .15)), (.0, -.12 + .16 * ease(.2, .5, t)), (.06 - .07 * ease(.2, .5, t), .03, .03), nerve=1.1, seed=1); TA.paint(T0, blush=.10, dark=.42); fl(c, .35, .9 + 1.1 * r_, 1.1); shoot(eyew(TA), Vector((.02, -.80 + .13 * u, -.02)) + hd(.6), 66, (0, 0, -.02))
        if n == 't_first': c = T(mixx((CALM, .8), (FEAR, .12)), (.40 * ease(.7, 1.0, t), -.04), (.03, .24 * ease(.8, 1.3, t), .02), seed=2); TA.paint(T0, blush=.18, dark=.28); fl(c, 1, .7, 1); shoot(c, Vector((.06, -1.25 + .16 * u, .02)) + hd(.6), 60, (0, 0, -.06))
        if n == 't_see': z = ease(.1, .5, t); c = T(mixx((CALM, .5 - .5 * z), (FEAR, .75 * z)), (0, -.10), (.04, .0, .02 + .03 * z), nerve=.7 * z, seed=3); TA.paint(T0, blush=.14, dark=.32); fl(c, .8, rl, 1); shoot(eyew(TA), Vector((.02, -.92 + .16 * u, -.01)) + hd(.6), 66, (0, 0, -.02))
        if n == 't_no': c = T(mixx((WORRY, .8), (FEAR, .35)), (.02, -.08), (.04, .10 * math.sin(t * 7) * (t < 1.2), .02), 'tara', .55, nerve=.6, seed=4); TA.paint(T0, blush=.14, dark=.34); fl(c, .8, rl, 1); shoot(c, Vector((-.05, -1.0 + .08 * u, -.01)) + hd(.6), 66, (0, 0, -.04))
        if n == 't_kind': c = T(mixx((WORRY, .7), (CRY, .32)), (-.03 + .12 * math.sin(t * 1.3), -.06), (.05, -.08, -.06), 'tara', .55, seed=5); TA.paint(T0, blush=.18, dark=.32, tearful=.35); fl(c, .95, rl, 1); shoot(c, Vector((.07, -.88 + .08 * u, .0)) + hd(.6), 66, (0, 0, -.035))
        if n == 't_pick': c = T(WORRY, (.0, -.10), (.05, -.42, .03), seed=6); TA.paint(T0, blush=.14, dark=.34); on = f >= PICK; fl(c, .8, rl if not on else .8, 1, 2.2 * on); q = c + Vector((.10, .03, -.01)); look(c + Vector((.33 - .04 * u, -.72 + .10 * u, .0)) + hd(.5), c + Vector((.045, .02, -.01)), 62, 3.5, c + Vector((.06, -.02, 0)))
        if n == 't_hear': z = ease(ws(4, 9) - 4, ws(4, 9) + 10, f); c = T(mixx((WORRY, 1 - z), (FEAR, .35 + .75 * z)), (.10 * math.sin(t * 1.1), .0), (.02, .05, .06), nerve=.4 + 1.1 * z, seed=7); TA.paint(T0, blush=.10, dark=.40, tearful=.3); fl(c, .7, .8, 1, 1.3); shoot(eyew(TA), Vector((.01, -.74 + .17 * ease(0, 1, u), .0)) + hd(.5), 66, (0, 0, -.018 + .010 * u))
        if n == 't_listen': c = T(mixx((FEAR, .75), (CRY, .3)), (-.25 * ease(.3, .6, t), .12 * ease(.3, .6, t)), (.0, .05, -.03), nerve=1., seed=8); TA.paint(T0, blush=.10, dark=.40, tearful=.6); fl(c, .7 * k, .8, 1, 1.3); shoot(eyew(TA), Vector((.03, -.84 + .08 * u, -.01)) + hd(.6), 66, (0, 0, -.02))
        if n == 't_dark': c = T(mixx((FEAR, .85), (CRY, .3)), (.45 * ease(1.3, 1.7, t), .02), (.0, .30 * ease(1.4, 2.0, t), .02), nerve=1.3, seed=9); TA.paint(T0, blush=.05, dark=.45, tearful=.7); fl(c, 0, 1., .9, 1.5); shoot(eyew(TA), Vector((-.02, -.88 + .10 * u, -.02)) + hd(.8), 66, (0, 0, -.022))
        if n == 't_who': c = T(mixx((FEAR, .75), (CRY, .5)), (.36, .02), (.03, .28, .03), 'tara', .62, nerve=1.5, seed=10); TA.paint(T0, blush=.12, dark=.46, tearful=1.); tears(TA, u); fl(c, 0, 1., .9, 1.5); shoot(eyew(TA), Vector((.06, -.78 + .08 * u, -.02)) + hd(.8), 66, (0, 0, -.022))
        if n == 't_sad': c = T(mixx((CRY, .95), (FEAR, .15)), (.30 - .30 * ease(.6, 1.1, t), .0), (.06, .22 - .2 * ease(.7, 1.4, t), .06), nerve=.7, seed=11); TA.paint(T0, blush=.16, dark=.44, tearful=1.); tears(TA, .4 + .6 * u); fl(c, 0, .9, .9, 1.5); shoot(eyew(TA), Vector((.04, -.86 + .08 * u, -.02)) + hd(.6), 66, (0, 0, -.022))
FILL = area((.6, .8, 2.6), (.6, .4, 0), (.20, .42, .80), 20, 5.5, 4)
import time
for f in FR:
    if os.environ.get('SKIP') and os.path.exists(f'{OUTD}/{f:04d}.png'): continue
    t0 = time.time(); pose(f); sc.cycles.seed = f; sc.render.filepath = f'{OUTD}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', f, at(f)[2], round(time.time() - t0, 1), flush=True)

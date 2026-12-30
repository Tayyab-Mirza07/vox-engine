"""Blender film for D.B. Cooper Part 2 (src/dbcooper2): one absolute timeline (frame numbers = frames of the Short), faceless figures only.
usage: blender-env/bin/python scripts/dbcooper2/film.py OUTDIR SHOT worker workers scale% samples    env THREADS, FRAMES=a,b, FORCE, LITE;  SHOT=shots -> only writes shots.json
W money in the night river · J the jump from the rear stairs · S sand uncovers the bundles · M microscope · D algae · F forest + creek · P the stranger · C Cooper comes back"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, SHOT, WK, NW, SCALE, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
_J = json.load(open(HERE + '/../../src/dbcooper2/timings.json')); _T = _J['lines']; q = lambda l, k: round([w for s in _T[l]['sentences'] for w in s['words']][k]['start'] * 30); E_ = 4
CUTS = [(0, 'hero'), (q(0, 5) - E_, 'W1'), (q(1, 0) - E_, 'map1'), (q(2, 11) - E_, 'J1'), (q(3, 0) - E_, 'map2'), (q(4, 3) - E_, 'S1'), (q(4, 22) - E_, 'photo'), (q(5, 0) - E_, 'map3'), (q(7, 7) - E_, 'M1'), (q(8, 0) - E_, 'quiz'),
        (q(9, 0) - E_, 'D1'), (q(9, 14) - E_, 'cal'), (q(10, 0) - E_, 'map4'), (q(11, 0) - E_, 'F1'), (q(12, 0) - E_, 'P1'), (q(12, 9) - E_, 'C1'), (q(13, 0) - E_, 'count'), (q(14, 0) - E_, 'list'), (q(15, 6) - E_, 'J2')]
END = round(_J['total'] * 30); SH = [[a, (CUTS[i + 1][0] if i + 1 < len(CUTS) else END), n] for i, (a, n) in enumerate(CUTS)]; os.makedirs(OUT, exist_ok=True); json.dump({'J': 0, 'shots': SH}, open(OUT + '/shots.json', 'w'))
if SHOT == 'shots': print(SH); sys.exit()
src = open(HERE + '/../challenger3d/film.py').read().split('# ================= shots')[0].replace('/challenger/', '/dbcooper2/'); sys.argv = ['x', OUT, SHOT, '0', '0', '1', str(SCALE), str(SPP)]; exec(src)
from mathutils import Matrix
exec('def fog' + open(HERE + '/../bunker3d/film.py').read().split('\ndef fog')[1].split('\ndef fire')[0])
MY = {n: (a, b) for a, b, n in SH if n[0] == SHOT and n[1:].isdigit()}; SEG = lambda f: next((n for n, (a, b) in MY.items() if a <= f < b), next(iter(MY))); K = lambda f, n, pre=20: ease(MY[n][0] - pre, MY[n][1], f); PR = HERE + '/../../public/dbcooper2/props/'
def picmat(name, file, rough=.75, dark=1., coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(PR + file)); mu = n.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; mu.inputs['Scale'].default_value = dark
    l.new(t.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], b.inputs['Base Color']); l.new(t.outputs[1], b.inputs['Alpha']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15; return m
RATIO = [454 / 208, 380 / 210, 338 / 202, 410 / 217, 396 / 279, 360 / 194, 354 / 190, 372 / 207, 402 / 203]
def sheet(i, W_, m, seed=0, wave=.06, n=14):
    """one real note (cut from the FBI photo) as a wavy sheet, W_ wide, long side along y"""
    H_ = W_ * RATIO[i]; g = np.random.default_rng(seed); X, Y = [a.ravel() for a in np.meshgrid(np.linspace(-.5, .5, n), np.linspace(-.5, .5, 2 * n))]; Z = W_ * wave * (np.sin(X * 7 + g.uniform(0, 6)) * np.cos(Y * 9 + g.uniform(0, 6)) + .8 * (np.abs(Y) * 2) ** 4 * g.uniform(-.2, 1))
    o = obj('note', np.c_[X * W_, Y * H_, Z], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(2 * n - 1) for i in range(n - 1)], m); u = o.data.uv_layers.new(name='UVMap'); co = np.c_[X + .5, Y + .5]; ix = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', ix); u.data.foreach_set('uv', co[ix].astype('f').ravel()); return o
def bundle(top=0, W_=1., wet=0., seed=1, n=7, dark=.8, band=True):
    """a rotten packet of notes: dark matted layers, one real note on top, a rubber band"""
    r = empty(); g = np.random.default_rng(seed); parts = []; t = .035 * W_
    for k in range(n):
        i = 6 + k % 3 if k < n - 1 else top; m = picmat(f'n{seed}{k}', f'bill{i}.png', .8 - .35 * wet, dark * (1 if k == n - 1 else .75), wet * .6); o = sheet(i, W_ * g.uniform(.96, 1.05), m, seed * 10 + k, .028 + .02 * (k == n - 1)); o.scale = (1, RATIO[top] / RATIO[i], 1); o.location = (g.normal(0, .012) * W_, g.normal(0, .02) * W_, k * t + (.075 * W_ if k == n - 1 else 0)); o.rotation_euler = (0, 0, g.normal(0, .03)); parts.append(o)
    H_ = W_ * RATIO[top]; core = sdf(lambda Q: np.maximum(np.maximum(np.abs(Q[..., 0]) - .44 * W_ - .02 * W_ * np.sin(Q[..., 1] / W_ * 21 + Q[..., 2] / W_ * 40), np.abs(Q[..., 1]) - .45 * H_ - .02 * W_ * np.sin(Q[..., 0] / W_ * 17)), np.abs(Q[..., 2] - (n - 1) * t / 2) - (n - 1) * t / 2 + .060 * W_), (-.52 * W_, -.52 * H_, -.03 * W_), (.52 * W_, .52 * H_, n * t), .022 * W_, mat(f'core{seed}', (.030, .026, .016), (.075, .066, .036), .8 - .4 * wet, 26 / W_, .8, coat=wet * .5)); parts.append(core)
    if band: RB = mat(f'rb{seed}', (.30, .10, .035), (.42, .16, .06), .55, 30, .2); z1 = (n - 1) * t + .125 * W_; parts += [box((0, y * W_, z1 / 2 - .01 * W_), (1.03 * W_, .045 * W_, z1), RB, .012 * W_) for y in (.12,)]
    for o in parts: parent(o, r)
    return r
def conifer(seed, h, m):
    """dark drooping conifer as one mesh"""
    g = np.random.default_rng(seed); V, F = [], []
    for z in np.arange(.16, 1, .032):
        R = h * .20 * (1 - z) ** .8 + .05; nb = 9
        for a in np.arange(nb) * 2 * math.pi / nb + g.uniform(0, 6, 1) + g.normal(0, .2, nb):
            r = R * g.uniform(.7, 1.15); d = np.array((math.cos(a), math.sin(a), 0)); s = np.array((-d[1], d[0], 0)); p = np.array((0, 0, z * h)); b = len(V)
            for u, w in ((0, .05), (.3, .22), (.62, .20), (1, .0)):
                c = p + d * r * u + np.array((0, 0, -.42 * r * u ** 1.6)); V += [c - s * r * w + np.array((0, 0, -.22 * r * w)), c, c + s * r * w + np.array((0, 0, -.22 * r * w))]
            for j in range(3): F += [(b + j * 3, b + j * 3 + 1, b + j * 3 + 4, b + j * 3 + 3), (b + j * 3 + 1, b + j * 3 + 2, b + j * 3 + 5, b + j * 3 + 4)]
    o = obj('fir', V, F, m, False); t = cyl((0, 0, -.3), (0, 0, h * .97), h * .013 + .05, BARK, .02, 10); parent(t, o); return o
def copyfir(o, loc, rot, s):
    p = empty(loc); p.rotation_euler = (0, 0, rot); p.scale = (s,) * 3
    for x in (o, *o.children): c = x.copy(); col.objects.link(c); c.parent = p; c.matrix_parent_inverse = Matrix(); c.location = (0, 0, 0) if x is o else x.location
    return p
def rain(n, lo, hi, L, w, m, slant=(.10, .0), seed=4):
    g = np.random.default_rng(seed); C = g.uniform(lo, hi, (n, 3)); lo, hi = np.array(lo), np.array(hi); S_ = g.uniform(.8, 1.3, n); T = np.array([(-w, 0, 0), (w, 0, 0), (w + slant[0] * L, slant[1] * L, L), (-w + slant[0] * L, slant[1] * L, L)]); o = obj('rain', (C[:, None] + T).reshape(-1, 3), [tuple(i * 4 + k for k in range(4)) for i in range(n)], m, False); o.visible_shadow = False
    def mv(f, v=.55): D = np.array((-slant[0], -slant[1], -1.)) * v * f; o.data.vertices.foreach_set('co', ((lo + (C - lo + S_[:, None] * D) % (hi - lo))[:, None] + T).astype('f').ravel()); o.data.update()
    return mv
def glow(name, c, p):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = p; t = n.new('ShaderNodeBsdfTransparent'); a = n.new('ShaderNodeAddShader'); l.new(e.outputs[0], a.inputs[0]); l.new(t.outputs[0], a.inputs[1]); l.new(a.outputs[0], o.inputs[0]); return m
def moon(loc, r, p=6): m = mat('moon', (0, 0, 0), None, 1, 5, 0, emit=(.80, .88, 1), power=p); return ball(loc, r, m)
class Water:
    """animated water sheet with small waves"""
    def __init__(s, lo, hi, n, m, amp=.05): s.X, s.Y = [a.ravel() for a in np.meshgrid(np.linspace(lo[0], hi[0], n), lo[1] + (hi[1] - lo[1]) * np.linspace(0, 1, n) ** 1.7)]; s.a = amp; s.o = obj('water', np.c_[s.X, s.Y, s.X * 0], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], m); s.o.data.update()
    def h(s, x, y, f): t = f / 30; return s.a * (np.sin(x * 1.3 + y * 2.1 - t * 1.5) + .6 * np.sin(-x * 2.7 + y * 3.3 - t * 2.2 + 1) + .35 * np.sin(x * 5.1 + y * 4.2 - t * 3.1) + .22 * np.sin(-x * 8.2 + y * 9.1 - t * 4.3))
    def up(s, f): s.o.data.vertices.foreach_set('co', np.c_[s.X, s.Y, s.h(s.X, s.Y, f)].astype('f').ravel()); s.o.data.update()
BARK = mat('bark', (.020, .015, .011), (.05, .036, .026), .9, 14, .8); FIR = mat('fir', (.010, .020, .016), (.022, .038, .028), .85, 4, .1); RAIN = glow('rainm', (.55, .68, 1), .22); WATER = mat('water', (.004, .010, .016), None, .07, 9, .25, coat=.6); LEATH = mat('leath', (.05, .045, .032), (.09, .08, .055), .7, 20, .4)
DARKS = mat('darks', (.012, .013, .017), (.022, .024, .030), .7, 40, .2, sheen=.5)
def bag(loc, s=1.):
    """the white bank money bag"""
    o = sdf(lambda Q: su(ell(Q, (0, 0, .15), (.24, .15, .16)), cap(Q, (0, 0, .28), (.02, .01, .40), .045, .085), .06) + .008 * np.sin(Q[..., 0] * 40 + Q[..., 2] * 22) + .006 * np.sin(Q[..., 1] * 50 - Q[..., 2] * 31), (-.32, -.24, -.03), (.32, .24, .54), .012, mat('bag', (.30, .28, .22), (.46, .44, .37), .9, 9, .5)); o.location = loc; o.scale = (s,) * 3; return o
def person_std(loc, turn, m, headbow=.1, hands=((.25, .10, .74), (-.25, .06, .74)), elbows=((.28, -.02, 1.0), (-.28, -.02, 1.0)), **k): return person(loc, turn, m, SKIN, HAIRM, hands, elbows, seated=False, headbow=headbow, **k)
def skyback(y, z, w, h, c1, c2, seed=0, p=1., dome=0):   # cloudy night backdrop card
    m = bpy.data.materials.new('sky'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[1].default_value = p; tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 5; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 2.0); mp.inputs['Location'].default_value = (seed, 0, 0); r = n.new('ShaderNodeValToRGB'); q0, q1 = r.color_ramp.elements; q0.position, q1.position = .38, .66; q0.color, q1.color = (*c1, 1), (*c2, 1)
    l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); l.new(no.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0]); b = obj('sky', [(-w, y, z - h), (w, y, z - h), (w, y, z + h), (-w, y, z + h)], [(0, 1, 2, 3)], m, False) if not dome else ball((0, 0, 0), dome, m); return b, e

# ================= shots =================
if SHOT == 'W':   # the packet drifts in a moonlit river
    world((.010, .018, .034)); skyback(60, 14, 60, 26, (.006, .012, .026), (.05, .085, .15)); moon((3.4, 58, 12.5), 1.7, 4); wt = Water((-14, -2), (14, 55), 210, WATER, .034)
    f0 = conifer(1, 7, FIR); f0.location = (0, 0, -50); g = np.random.default_rng(5); [copyfir(f0, (x + g.uniform(-.8, .8), 46 + g.uniform(0, 6), -.3), g.uniform(0, 6), g.uniform(.6, 1.15)) for x in np.arange(-27, 28, 1.5)]
    b = bundle(0, 1.05, 1., 1, dark=.95); b2 = bundle(1, .95, 1., 2, dark=.8); light('AREA', (3.5, 9, 6), (0, 1.5, 0), (.62, .78, 1), 900, 1.5); light('AREA', (-3, -1.4, 2.4), (0, 1.6, 0), (1, .72, .42), 60, 1.2); mv = rain(200, (-3, 1.4, 0), (3, 9, 5), .20, .0025, RAIN)
    def pose(f):
        k = K(f, 'W1', 0); wt.up(f); mv(f, .3)
        for o, x, y, r in ((b, .05 + .10 * k, 2.75 - .55 * k, .35 + .14 * k), (b2, -.95 + .12 * k, 5.2 - .6 * k, -.7)):
            h = lambda dx, dy: float(wt.h(np.array(x + dx), np.array(y + dy), f)); o.location = (x, y, h(0, 0) - .07); o.rotation_euler = (1.5 * (h(0, .5) - h(0, -.5)) + .10, -1.5 * (h(.4, 0) - h(-.4, 0)) - .07, r + .05 * math.sin(f * .06))
        camera(mix((-.45, -.95, 1.30), (-.15, -.62, 1.02), k), mix((.05, 2.9, .30), (.08, 2.6, .28), k), 31, (0, 1.9, .1), 5, f, 2.2)
elif SHOT == 'J':   # the rear stairs of the jet, open in flight
    world((.012, .020, .040)); sk, se = skyback(70, 10, 80, 60, (.006, .010, .022), (.070, .095, .15), 2, dome=95); HULL = mat('hull', (.40, .42, .46), (.46, .48, .52), .30, 3, .04, metal=.35); RED_ = mat('redj', (.42, .02, .025), None, .35, 5, .02); DK = mat('dk', (.02, .02, .024), None, .5, 5, .1); INT = mat('int', (.5, .4, .25), None, .7, 5, 0, emit=(1, .66, .30), power=2.2)
    A = np.linspace(0, 2 * math.pi, 56, endpoint=False); prof = [(-1.2, .10, 1.55), (0, .55, 1.35), (1.5, 1.0, 1.0), (3.4, 1.48, .55), (5.6, 1.80, .16), (8, 1.92, 0), (30, 1.92, 0)]; V = [(r * math.cos(a), y, z + r * math.sin(a)) for y, r, z in prof for a in A]; hull = obj('hull', V, [(j * 56 + i, j * 56 + (i + 1) % 56, (j + 1) * 56 + (i + 1) % 56, (j + 1) * 56 + i) for j in range(6) for i in range(56)], HULL)
    cutb = box((0, 3.4, -1.55), (1.02, 4.4, 2.1), DK, 0); cutb.hide_render = True; bo = hull.modifiers.new('b', 'BOOLEAN'); bo.object = cutb; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
    box((0, 4.4, .35), (.98, 2.8, .05), INT, 0); [box((s * .52, 4.55, -.25), (.04, 2.2, 1.2), mat('wall_', (.35, .30, .22), None, .6, 6, .05), 0) for s in (-1, 1)]; box((0, 5.75, -.4), (1.0, .05, 1.6), INT, 0)
    ST = empty((0, 5.4, -1.35)); sp = [box((0, 5.4 - .32 * i, -1.35 - .02), (.80, .22, .05), STEEL, .01) for i in range(1, 13)] + [box((s * .44, 3.35, -1.32), (.05, 4.3, .16), HULL, .01) for s in (-1, 1)] + [cyl((s * .44, 5.2, -.62), (s * .44, 1.7, -.62), .022, STEEL) for s in (-1, 1)] + [cyl((s * .44, y, -1.3), (s * .44, y, -.62), .016, STEEL) for s in (-1, 1) for y in (1.7, 2.9, 4.1, 5.2)] + [box((0, 3.35, -1.47), (.86, 4.2, .05), HULL, .01)]
    for o in sp: parent(o, ST)
    fin = obj('fin', [(x * w, y, z) for z, y0, y1, w in ((1.4, 6.6, .6, .22), (7.0, 1.6, -2.2, .11)) for y, x in ((y0, 0), (y0 * .7 + y1 * .3, 1), (y1, 0), (y0 * .7 + y1 * .3, -1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], RED_, False)
    for s in (-1, 1):
        obj('stab', [(s * x, y, 7.0 + z) for x, y0, y1, t in ((0, 1.8, -1.6, .13), (5.2, -2.0, -3.5, .05)) for y, z in ((y0, 0), (y0 * .6 + y1 * .4, t), (y1, 0), (y0 * .6 + y1 * .4, -t))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], HULL, False)
        cyl((s * 2.75, 5.0, .75), (s * 2.75, 10, .75), .62, HULL, .74, 40); cyl((s * 2.75, 4.96, .75), (s * 2.75, 5.3, .75), .50, DK); cyl((s * 2.75, 4.7, .75), (s * 2.75, 5.2, .75), .16, STEEL, .30); box((s * 1.95, 7.5, .6), (1.0, 3.6, .16), HULL, .05); light('POINT', (s * 5.2, -3.7, 7.1), (0, 0, 0), (1, .9, .8), 60, .1)
    WN = mat('wn', (0, 0, 0), None, .3, 5, 0, emit=(1, .74, .42), power=2.4); [box((s * 1.90, y, .55), (.04, .30, .42), WN, .01) for s in (-1, 1) for y in np.arange(11.2, 29, .98)]; obj('wing', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((1.8, 21, -1.2), (16, 12.5, .2), (16, 10.2, .2), (1.8, 13, -1.2))], [(0, 1, 2, 3), (4, 5, 6, 7)], HULL, False)
    L_ = light('SPOT', (0, 4.6, -.1), (0, .2, -4.4), (1, .70, .36), 2600, .3, 74, .6); L_.visible_glossy = False; light('POINT', (0, 4.0, -.35), (0, 0, 0), (1, .68, .34), 130, .2); bm = beam((1, .68, .36), .16, 9, 2.6, .5); aim(bm, (0, 4.3, -.7), (0, -1.4, -6.2))
    FL = light('AREA', (-22, -6, 16), (0, 3, 0), (.62, .74, 1), 0, 9); light('AREA', (14, -10, 12), (0, 3, 0), (.42, .58, 1), 5200, 8); light('AREA', (-8, -12, -8), (0, 3, 0), (.30, .42, .8), 1100, 7)
    man, mh = person((0, 0, 0), 0, DARKS, SKIN, HAIRM, ((.42, .30, 1.02), (-.46, .24, 1.10)), ((.36, .06, 1.12), (-.36, .02, 1.16)), seated=False, headbow=.25); pk = box((0, -.17, 1.12), (.34, .18, .46), mat('pack', (.10, .10, .06), (.16, .15, .09), .9, 30, .5), .05); parent(pk, man); bg = bag((0, .22, .72), .8); parent(bg, man)
    mv = rain(900, (-7, -11, -9), (7, 6, 7), 1.1, .010, RAIN, (.0, 1.6)); JF = q(2, 12) + 4
    def pose(f):
        n = SEG(f); k = K(f, n, 0); ST.rotation_euler = (.62 + .03 * math.sin(f * .5) + .015 * math.sin(f * 1.1), 0, 0); mv(f, 1.0); t = f / 30; hit = min((f - x for x in (JF - 14, JF + 34, MY['J2'][0] + 16) if f >= x), default=99); fl = math.exp(-hit / 3.2) * (1 if hit % 5 < 3 else .35); FL.data.energy = 60000 * fl; se.inputs[1].default_value = 1 + 5 * fl
        d = max(0, (f - JF) / 30); c = 4.35 - .32 * 9.5 * ease(MY['J1'][0] - 25, JF, f); a = .62; u = 5.4 - c; foot = np.array((0, 5.4 - u * math.cos(a), -1.35 - u * math.sin(a) + .05))
        if n == 'J2': man.location = (0, 0, -90)
        else: man.location = tuple(foot + np.array((.35 * d, -1.5 * d - 1.1 * d * d, .1 * math.sin(min(d, .25) * 12) - 1.25 * d * d - .2 * d))); man.rotation_euler = (.20 + 1.5 * min(d, 1.1) + .1 * math.sin(f * .4), .5 * d, math.pi + .5 * d)
        if n == 'J2': camera(mix((-3.6, -9.2, -4.4), (-2.2, -5.0, -3.6), k), mix((0, 3.4, .6), (0, 4.0, -.7), k), 27, (0, 2.5, -1), 8, f, 5)
        else: camera(mix((8.6, -4.6, -2.2), (7.6, -7.4, -3.6), k), mix((0, 4.2, .9), (.4, 1.3, -1.5), ease(JF - 4, JF + 50, f)), 27, (0, 1.5, -2), 9, f, 6)
elif SHOT == 'S':   # sand is brushed away, three packets appear; only the shadow of the boy
    world((.30, .42, .62), .55); SAND = mat('sand', (.30, .235, .150), (.43, .345, .225), .95, 90, .6); N = 230; X, Y = [a.ravel() for a in np.meshgrid(np.linspace(-1.5, 1.5, N), np.linspace(-1.3, 2.6, N))]; g = np.random.default_rng(7)
    NZ = sum(a * np.sin(X * kx + Y * ky + p) for a, kx, ky, p in [(.012 / (1 + i * .3), *g.normal(0, 4 + i * 2.4, 2), g.uniform(0, 6)) for i in range(16)]) + g.normal(0, .0022, X.size); so = obj('sand', np.c_[X, Y, NZ], [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(N - 1) for i in range(N - 1)], SAND)
    BP = [(0, .02, .15, .10, 0), (-.36, .34, -.45, .085, 1), (.38, .42, .62, .08, 3)]; BS = []
    for i, (x, y, r, w, t) in enumerate(BP): b = bundle(t, .235, .15, i + 1, dark=1.0); b.location = (x, y, -.012); b.rotation_euler = (.05, .06 - .1 * i, r); BS.append(b)
    light('SPOT', (3.6, -3.2, 3.1), (0, .4, 0), (1, .82, .56), 1500, .09, 60, .4); sunL = light('AREA', (-2.5, 3, 3), (0, .3, 0), (.55, .70, 1), 34, 2)
    kid, kh = person((1.12, -.98, 0), .72, DARKS, SKIN, HAIRM, ((.22, .55, .62), (-.24, .30, .60)), ((.30, .24, .86), (-.30, .10, .84)), seated=False, bow=.20, headbow=.3); kid.scale = (.74,) * 3; [setattr(o, 'visible_camera', False) for o in kid.children_recursive]
    grains, GC = swarm(420, (-1, -1, 0), (1, 1, 1), .006, mat('grain', (.45, .36, .23), None, .9, 5, 0)); grain_o = bpy.data.objects['swarm']; GD = np.random.default_rng(3).uniform(0, 1, (420, 5)); TT = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float)
    SW = [q(4, 6), q(4, 9), q(4, 13)]
    def pose(f):
        k = K(f, 'S1', 0); mound = np.zeros_like(X)
        for i, (x, y, r, w, t) in enumerate(BP):
            d2 = ((X - x) ** 2 + (Y - y) ** 2) / .21 ** 2; mound += .125 * np.exp(-d2 ** 1.6)
        Z = NZ + mound; U = .8 * X + .6 * Y
        for j, a in enumerate(SW):   # each sweep: an edge runs across, sand is pushed ahead of it
            e = ease(a, a + 15, f); front = -1.0 + 2.6 * e; wd = np.exp(-((-.6 * X + .8 * Y - (.05, .30, .22)[j]) / (.20, .30, .5)[j]) ** 4); done = 1 / (1 + np.exp((U - front) / .035)); cutz = (.052, .026, -.004)[j]; low = np.minimum(Z, cutz + NZ * .35); Z = Z * (1 - wd * done) + low * wd * done + (.045 * wd * np.exp(-((U - front - .06) / .06) ** 2) if 0 < e < 1 else 0)
        so.data.vertices.foreach_set('co', np.c_[X, Y, Z].astype('f').ravel()); so.data.update()
        C = np.full((420, 3), -5.)
        for j, a in enumerate(SW):
            s = slice(j * 140, j * 140 + 140); t = (f - a) / 30 - GD[s, 0] * .45; on = (t > 0) & (t < .7); fr = -1.0 + 2.6 * np.clip(GD[s, 0] * .45 * 2, 0, 1); v = (.05, .30, .22)[j] + (GD[s, 1] - .5) * .6; px, py = .8 * fr - .6 * v, .6 * fr + .8 * v; C[s] = np.where(on[:, None], np.c_[px + .8 * t * (.6 + GD[s, 2]), py + .6 * t * (.6 + GD[s, 3]), .05 + t * (.7 + GD[s, 4]) - 2.6 * t * t], -5)
        grain_o.data.vertices.foreach_set('co', (C[:, None] + .0045 * TT).astype('f').ravel()); grain_o.data.update(); sw = max(math.sin(math.pi * min(1, max(0, (f - a) / 17))) for a in SW); kid.rotation_euler = (.10 + .08 * sw, 0, .72 - .55 * sw); kid.location = (1.12 - .10 * sw, -.98 + .06 * sw, 0); e = ease(SW[1], q(4, 17), f)
        camera(mix((-.10, -.85, 1.85), (.0, -.50, 1.02), .35 * k + .65 * e), mix((0, .42, 0), (0, .19, 0), e), 34, (0, .1, 0), 6, f, 1.4)
elif SHOT == 'M':   # one note under a microscope
    world((.015, .022, .034)); WH = mat('wh', (.52, .54, .56), None, .35, 8, .03, coat=.3); BK = mat('bk', (.015, .016, .018), None, .4, 40, .05, coat=.2); box((0, .5, -.06), (6, 5, .1), mat('desk', (.05, .055, .06), (.07, .075, .08), .4, 4, .05)); box((0, .30, .10), (.62, .9, .16), WH, .05); box((0, .62, .85), (.24, .22, 1.5), WH, .06); box((0, .36, 1.52), (.24, .74, .22), WH, .06); STG = box((0, .02, .52), (.78, .62, .045), BK, .012); [cyl((s * .22, .62, .55), (s * .34, .62, .55), .10, BK) for s in (-1, 1)]
    tu = [cyl((0, .02, 1.16), (0, .02, 1.42), .13, BK, .145), cyl((0, .02, 1.05), (0, .02, 1.17), .085, STEEL, .12), cyl((0, .02, .83), (0, .02, 1.06), .060, STEEL, .085), cyl((0, .02, .84), (0, .02, .855), .0635, mat('ring', (.75, .52, .04), None, .3, 5, 0)), cyl((0, .02, .775), (0, .02, .835), .034, STEEL, .058)]; tur = empty((0, .02, 1.2)); [parent(o, tur) for o in tu]; e1 = cyl((0, .10, 1.62), (0, -.42, 1.98), .085, BK, .10)
    bl = sheet(1, .30, picmat('n', 'bill1.png', .8, 1.15), 3, .02); bl.location = (0, .02, .556); bl.rotation_euler = (0, 0, math.pi / 2 - .12); lens = light('SPOT', (0, .02, .80), (0, .02, .5), (1, .92, .74), 15, .02, 75, .5); light('POINT', (0, .02, .64), (0, 0, 0), (1, .92, .74), 1.4, .02); light('AREA', (-1.7, -1.0, 2.0), (0, 0, .7), (.45, .64, 1), 60, .8); light('AREA', (1.6, .8, 1.5), (0, 0, .8), (1, .70, .42), 38, .6); mvd, _ = swarm(70, (-.7, -.7, .4), (.7, .5, 1.6), .0015, mat('dd', (1, 1, 1), None, 1, 5, 0, emit=(.8, .9, 1), power=1.5))
    def pose(f): k = K(f, 'M1', 0); mvd(np.array((.0009 * f, .0004 * f, -.0007 * f))); e = ease(q(7, 11), q(7, 15), f); bl.location = (-.42 * (1 - back(ease(MY['M1'][0] + 8, q(7, 12), f), .8)), .02, .556); tur.location = (0, .02, 1.2 - .085 * e); z = ease(q(7, 15), MY['M1'][1] + 4, f); camera(mix(mix((-1.25, -1.95, 1.62), (-.62, -1.35, 1.20), k), (-.12, -.42, .78), z), mix((0, .05, .92), (0, .02, .60), max(e * .7, z)), 32, (0, .0, .60), 4, f, 1.2)
elif SHOT == 'D':   # river algae (diatoms) in dark field: stars, discs, ribbons
    world((.0015, .004, .008)); g = np.random.default_rng(11)
    def xray(name, c, p, base=.10):
        m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); t = n.new('ShaderNodeBsdfTransparent'); a = n.new('ShaderNodeAddShader'); w = n.new('ShaderNodeLayerWeight'); w.inputs['Blend'].default_value = .35; pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.8; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = p; mu.inputs[2].default_value = base
        l.new(w.outputs['Facing'], pw.inputs[0]); l.new(pw.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], e.inputs[1]); l.new(e.outputs[0], a.inputs[0]); l.new(t.outputs[0], a.inputs[1]); l.new(a.outputs[0], o.inputs[0]); return m
    XG = xray('xg', (1, .72, .22), 1.5, .16); XB = xray('xb', (.35, .85, .75), 1.2, .10); XC = xray('xc', (.75, .85, .30), 1.3, .12); PL = mat('plast', (.2, .1, 0), None, .6, 5, 0, emit=(1, .55, .10), power=1.3)
    def join(P_, name):
        r = empty(); [parent(o, r) for o in P_]; return r
    def star(s=1., n=8):
        P_ = []
        for i in range(n): a = 2 * math.pi * i / n + g.normal(0, .06); d = np.array((math.cos(a), math.sin(a), .12 * math.sin(3 * a))); P_ += [cyl(d * .06 * s, d * 1.0 * s, .040 * s, XG, .030 * s, 14), ball(d * .07 * s, .062 * s, XG), ball(d * 1.0 * s, .050 * s, XG), box(d * .38 * s, (.20 * s, .034 * s, .02 * s), PL, .01 * s, (0, 0, a)), box(d * .70 * s, (.16 * s, .030 * s, .02 * s), PL, .01 * s, (0, 0, a))]
        return join(P_, 'star')
    def disc(s=1.):
        P_ = [cyl((0, 0, -.07 * s), (0, 0, .07 * s), .5 * s, XB, bev=.03 * s, n=56)] + [cyl((.20 * s * math.cos(a), .20 * s * math.sin(a), .075 * s), (.47 * s * math.cos(a), .47 * s * math.sin(a), .072 * s), .010 * s, XB, n=8) for a in np.arange(0, 6.28, 2 * math.pi / 28)] + [ball((g.normal(0, .13) * s, g.normal(0, .13) * s, .0), (.055 * s, .055 * s, .03 * s), PL) for _ in range(7)]; return join(P_, 'disc')
    def ribbon(s=1., n=13): P_ = [sdf(lambda Q: ell(Q, (0, 0, 0), (.055 * s, .46 * s, .05 * s)), (-.08 * s, -.5 * s, -.08 * s), (.08 * s, .5 * s, .08 * s), .02 * s, XC)]; P_ += [P_[0].copy() for _ in range(n - 1)]; [col.objects.link(o) for o in P_[1:]]; [setattr(o, 'location', ((i - n / 2) * .10 * s, .02 * math.sin(i * .9) * s, 0)) for i, o in enumerate(P_)]; [setattr(o, 'scale', (1, 1, 1)) for o in P_]; bpy.context.view_layer.update(); return join(P_, 'rib')
    AL = [(star(1.0), (-.15, 0, .15), 0), (disc(.95), (1.05, 0, 1.25), 1), (ribbon(1.1), (-1.0, .4, -1.45), 2), (star(.62, 7), (1.1, 1.6, -1.0), 3), (disc(.7), (-1.35, 1.2, 1.55), 4), (star(.5, 8), (-.3, 2.6, 2.4), 5), (disc(.6), (.5, 2.2, -2.3), 6), (ribbon(.8, 9), (1.3, 2.8, 2.6), 7), (disc(.42), (-1.0, -.9, .75), 8)]
    mv, _ = swarm(240, (-3, -1.5, -4), (3, 5, 4), .010, glow('spk', (.6, .85, 1), .9)); 
    def pose(f):
        k = K(f, 'D1', 0); mv(np.array((.002 * f, 0, .0016 * f)))
        for o, p, i in AL: o.location = (p[0] + .10 * math.sin(f * .021 + i), p[1], p[2] + .08 * math.cos(f * .018 + i * 2)); o.rotation_euler = (math.pi / 2 + .35 * math.sin(f * .017 + i), .25 * math.sin(f * .013 + 2 * i), .009 * f * (1 if i % 2 else -1) + i)
        camera(mix((.25, -6.6, .25), (-.10, -4.3, .10), k), mix((.05, 0, .12), (-.12, 0, .12), k), 33, (-.1, 0, .1), .35, f, 3)
elif SHOT in 'FPC':
    night = {'F': (.034, .054, .080), 'P': (.036, .052, .074), 'C': (.026, .040, .066)}[SHOT]; world(night, 1.); GR = mat('gr', (.022, .024, .014), (.055, .050, .030), .95, 5, 1.0); FERN = mat('fern', (.018, .034, .014), (.035, .055, .022), .8, 5, .2); g = np.random.default_rng(9)
    hill = lambda X, Y: .10 * np.sin(X * 1.3 + Y * .7) + .07 * np.sin(-X * 2.1 + Y * 1.9 + 1) + .035 * np.sin(X * 5.3 + Y * 4.1) + .02 * np.sin(X * 11 - Y * 9)
    f0 = conifer(1, 11, FIR); f1 = conifer(2, 9, FIR); f0.location = f1.location = (0, 0, -60)
    def grnd(fn, lo, hi, m, n=170): X, Y = [a.ravel() for a in np.meshgrid(np.linspace(lo[0], hi[0], n), np.linspace(lo[1], hi[1], n))]; return obj('ground', np.c_[X, Y, fn(X, Y)], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], m)
    def fern(x, y, z, s):
        V, F = [], []
        for a in np.arange(9) * .7 + g.uniform(0, 1): d = np.array((math.cos(a), math.sin(a))); n = np.array((-d[1], d[0])); b = len(V); [V.extend([(x + s * (d[0] * u + n[0] * e * w), y + s * (d[1] * u + n[1] * e * w), z + s * (1.1 * u - .95 * u * u)) for e in (-1, 1)]) for u, w in ((0, .02), (.35, .13), (.7, .10), (1.05, .0))]; F += [(b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2) for j in range(3)]
        obj('fern', V, F, FERN, False)
    if SHOT == 'F':
        cx = lambda Y: .55 * np.sin(Y * .55) + .1; bed = lambda X, Y: hill(X, Y) - .55 * np.exp(-((X - cx(Y)) / .75) ** 2) + .04 * np.maximum(0, Y); grnd(bed, (-8, -4), (8, 22), GR, 230); wz = lambda Y: -.30 + .04 * np.maximum(0, Y)
        n1, n2 = 26, 220; YY, XX = np.meshgrid(np.linspace(-4, 14, n2), np.linspace(-1, 1, n1), indexing='ij'); wv = obj('creek', np.c_[(cx(YY) + XX * .85).ravel(), YY.ravel(), wz(YY).ravel()], [(j * n1 + i, j * n1 + i + 1, (j + 1) * n1 + i + 1, (j + 1) * n1 + i) for j in range(n2 - 1) for i in range(n1 - 1)], WATER)
        for x, y, s in [(-2.6, 7.5, 1.0), (2.9, 8.5, 1.05), (-4.4, 5.6, .9), (4.6, 5.8, .95), (-1.4, 12, 1.1), (1.8, 13, 1.0), (-5.6, 10, 1.1), (5.8, 11, 1.1), (-3.6, 15, 1.2), (3.8, 16, 1.2), (0, 18, 1.3), (-7, 14, 1.2), (7, 15, 1.2)]: copyfir(f0 if g.random() > .5 else f1, (x, y, 0), g.uniform(0, 6), s)
        [fern(x, y, float(bed(np.array(x), np.array(y))), g.uniform(.35, .7)) for x, y in [(-1.3, 1.0), (1.55, 1.6), (-1.6, 2.6), (1.8, 3.6), (-1.2, 4.2), (1.5, .2), (-1.9, .2)]]; [ball((x, y, float(bed(np.array(x), np.array(y))) + .03), (r, r * .8, r * .6), mat(f'rk{r}', (.045, .048, .05), (.10, .10, .10), .5, 6, .7, coat=.4)) for x, y, r in ((.95, 1.5, .22), (-.55, 2.5, .26), (1.05, 3.1, .18), (-.75, .7, .17))]
        # the canopy hangs from a branch across the clearing
        nu, nv = 60, 34; U, V_ = np.meshgrid(np.linspace(0, 2 * math.pi, nu), np.linspace(.04, 1, nv)); U, V_ = U.ravel(), V_.ravel(); fold = 1 + .16 * np.sin(U * 12) * V_ + .05 * np.sin(U * 5 + 1); base = np.c_[1.15 * V_ ** .75 * np.cos(U) * fold, .55 * V_ ** .75 * np.sin(U) * fold, -1.75 * V_ ** 1.9 * (1 + .22 * np.sin(U * 3 + .6)) + .05 * np.cos(U * 12) * V_]
        CH = mat('chute', (.50, .48, .42), (.62, .60, .54), .85, 6, .15, sheen=.3); P(CH)['Transmission Weight'].default_value = .12; ch = obj('chute', base, [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)], CH); top = np.array((-.15, 6.0, 4.35)); cyl((-4.0, 6.6, 4.1), (1.6, 5.8, 4.5), .10, BARK, .035); ch.location = top; LN = [cyl(top + np.array((1.0 * math.cos(a), .45 * math.sin(a), -1.7)), (.25 + .05 * math.cos(a), 5.6, 1.15), .006, CH, n=6) for a in np.arange(0, 6.28, .52)]; hs = box((.25, 5.6, 1.02), (.24, .14, .26), LEATH, .04)
        B = bundle(0, .30, 1., 1, dark=1.); B2 = bundle(1, .27, 1., 2, dark=1.); light('AREA', (-4.5, 13, 9), (0, 4, 1), (.50, .68, 1), 5200, 3); light('AREA', (3.4, 1.0, 5), (0, 5.8, 3), (.62, .76, 1), 190, 1.5); light('AREA', (-1.8, -.6, 1.9), (.1, 1.6, 0), (1, .78, .52), 60, .7); mv = rain(520, (-3.5, .3, -.4), (3.5, 9, 6), .34, .004, RAIN); fog(night, 5.5, 24, .93); w0 = q(11, 13)
        def pose(f):
            k = K(f, 'F1', 0); mv(f, .35); t = f / 30; YV, XV = YY.ravel(), XX.ravel(); wv.data.vertices.foreach_set('co', np.c_[cx(YV) + XV * .85, YV, wz(YV) + .016 * np.sin(XV * 6 + YV * 9 + t * 8) + .012 * np.sin(-XV * 9 + YV * 15 + t * 11)].astype('f').ravel()); wv.data.update()
            s = base.copy(); s[:, 0] += .05 * V_ ** 2 * np.sin(t * 1.7 + U); s[:, 1] += .07 * V_ ** 2 * np.sin(t * 1.3 + U * 2); ch.data.vertices.foreach_set('co', s.astype('f').ravel()); ch.data.update(); e = ease(w0 - 16, w0 + 44, f); yb = 3.3 - 2.0 * e
            for o, dy, dx, r in ((B, 0, .05, .5), (B2, .75, -.12, -.6)): y = yb + dy; o.location = (float(cx(y)) + dx, y, float(wz(y)) + .012 + .012 * math.sin(f * .3 + dy * 5)); o.rotation_euler = (.10 * math.sin(f * .21 + dy), .08 * math.sin(f * .27), r + 1.3 * e)
            d = ease(q(11, 5), q(11, 14), f); camera(mix(mix((.25, -1.9, 2.35), (.2, -1.0, 2.2), k), (.35, -.75, 1.05), d), mix((-.05, 6, 2.95), (.32, 2.6, .0), d), 29, (0, 5.8, 3) if d < .5 else (.3, 2.3, -.2), 3.6, f, 1.8)
    elif SHOT == 'P':
        grnd(hill, (-8, -4), (8, 22), GR, 200); [copyfir(f0 if i % 2 else f1, (x, y, 0), g.uniform(0, 6), s) for i, (x, y, s) in enumerate([(-2.3, 6.5, 1), (2.5, 7, 1.05), (-4.2, 5, .9), (4.4, 5.4, .95), (-1.0, 10.5, 1.1), (1.5, 12, 1.1), (-5.4, 10, 1.1), (5.6, 11, 1.1), (3.6, 15, 1.2), (-3, 15, 1.2)])]; [fern(x, y, float(hill(np.array(x), np.array(y))), g.uniform(.4, .75)) for x, y in [(-1.2, 3.1), (1.4, 3.4), (.9, 4.4), (-.9, 4.7), (-1.8, 2.0), (1.9, 2.1)]]
        COAT = mat('coat', (.10, .068, .026), (.14, .098, .040), .8, 30, .3, sheen=.4); w, wh = person_std((-.66, 1.75, 0), -.30, COAT, .35, ((.22, .36, 1.02), (-.25, .06, .74)), ((.31, .04, 1.0), (-.28, -.02, 1.0))); hd = sdf(lambda Q: np.maximum(su(su(ell(Q, (0, -.01, 1.58), (.125, .135, .145)), ell(Q, (0, -.09, 1.66), (.06, .10, .07)), .06), ell(Q, (0, -.02, 1.40), (.17, .13, .10)), .07), -ell(Q, (0, .12, 1.57), (.095, .12, .118))), (-.22, -.24, 1.26), (.22, .18, 1.80), .010, COAT); hd.parent = wh; hd.matrix_parent_inverse = Matrix.Translation((0, .01, 1.40)).inverted(); hd.location = (0, 0, -.062); sk_ = sdf(lambda Q: cap(Q, (0, 0, 1.02), (0, 0, .52), .165, .235) + .010 * np.sin(np.arctan2(Q[..., 1], Q[..., 0]) * 9) * np.clip((1.05 - Q[..., 2]) * 1.6, 0, 1), (-.32, -.32, .4), (.32, .32, 1.2), .02, COAT); parent(sk_, w); sk_.matrix_parent_inverse.identity(); sk_.location = (0, 0, 0)
        BG = bag((.32, 3.45, float(hill(np.array(.32), np.array(3.45))) - .03), 1.0); BG.rotation_euler = (1.15, .25, .5); bs = [bundle(t, .17, .3, i + 1, dark=1.) for i, t in enumerate((0, 1, 3))]; [(setattr(b, 'location', (x, y, float(hill(np.array(x), np.array(y))) + .02)), setattr(b, 'rotation_euler', (.12, -.1, r))) for b, x, y, r in zip(bs, (.12, .42, .66), (3.02, 2.84, 3.12), (.4, 1.3, -.5))]
        TC = light('SPOT', (0, 0, 0), (0, 1, 0), (1, .86, .60), 2600, .02, 34, .6); bm = beam((1, .86, .62), .7, 2.4, .52, .02); tb = cyl((0, 0, .09), (0, 0, -.09), .022, BLACK, .030); light('AREA', (-4, 12, 8), (0, 3, 1), (.50, .68, 1), 4600, 3); light('AREA', (3, -1, 3), (0, 2, 1), (.45, .6, 1), 70, 1.5); mv = rain(300, (-3, .3, 0), (3, 8, 4), .30, .003, RAIN); fog(night, 5, 22, .93); ff = q(12, 3)
        def pose(f): k = K(f, 'P1', 0); mv(f, .3); e = ease(ff - 12, ff + 4, f); tgt = mix((1.5 + .1 * math.sin(f * .1), 4.0, .1), (.36, 3.05 + .03 * math.sin(f * .09), .05), e); p = np.array((-.36, 2.10, .98)); aim(TC, tuple(p), tgt); aim(bm, tuple(p), tgt); aim(tb, tuple(p), tgt); wh.rotation_euler = (wh['b'] - .1 * e, 0, -.30 * (1 - e) - .15 * e); w.rotation_euler = (.05 * e, 0, -.30 - .12 * (1 - e)); camera(mix((-.85, -1.25, 1.62), (-.62, -.72, 1.62), k), mix((.25, 3.2, .75), (.25, 3.1, .62), k), 29, (.3, 3, .2), 3.2, f, 1.8)
    else:   # C: a man in a dark suit walks along the moonlit river
        skyback(70, 22, 90, 40, (.012, .022, .044), (.07, .115, .19), 4); moon((-5.2, 66, 19), 2.0, 5); bank = lambda X, Y: hill(X, Y) * .6 - 1.3 / (1 + np.exp(-(X * -1 - 1.0 + .25 * np.sin(Y * .8)) / .35)); grnd(bank, (-6, -4), (6, 30), mat('beach', (.075, .068, .055), (.12, .108, .085), .9, 30, .8), 220); wt = Water((-30, -4), (8, 62), 200, WATER, .022); wt.o.location = (0, 0, -.38); [copyfir(f0 if g.random() > .5 else f1, (x, 58 + g.uniform(0, 4), -.6), g.uniform(0, 6), g.uniform(.6, 1.1)) for x in np.arange(-32, 20, 1.7)]; [copyfir(f0 if i % 2 else f1, (x, y, 0), g.uniform(0, 6), s) for i, (x, y, s) in enumerate([(3.0, 6, .9), (4.2, 9, 1), (3.4, 13, 1.1), (5.2, 17, 1.2), (4.0, 22, 1.2)])]
        w, wh = person_std((.35, 2.6, 0), 0, DARKS, .12, ((.25, .06, .72), (-.23, .08, .72)), ((.25, -.01, .98), (-.25, -.01, .98))); HM = mat('hat', (.02, .018, .016), None, .8, 40, .2); BG = bag((.72, 2.72, .0), .9); gx = [BG]; LEGS = [sdf(lambda Q: su(cap(Q, (0, 0, .72), (0, .0, .40), .092, .068), cap(Q, (0, 0, .40), (0, 0, .07), .066, .046), .03), (-.12, -.12, .0), (.12, .12, .84), .014, DARKS) for _ in (0, 1)]; [parent(o, w) for o in LEGS]; light('AREA', (-5, 14, 7), (0, 3, 1), (.60, .76, 1), 1500, 2); light('AREA', (3, 0, 2.5), (.3, 2.6, 1.2), (1, .72, .45), 20, 1)
        coat = sdf(lambda Q: cap(Q, (0, 0, 1.0), (0, 0, .74), .155, .170), (-.3, -.3, .5), (.3, .3, 1.25), .018, DARKS); parent(coat, w); coat.matrix_parent_inverse.identity(); coat.location = (0, 0, 0)
        def pose(f): k = K(f, 'C1', 0); wt.up(f); u = (f - MY['C1'][0]) / 30; s = math.sin(u * 5.2); y = 2.2 + .62 * u; w.location = (.40, y, float(bank(np.array(.4), np.array(y))) + .02 * abs(s) + .02); w.rotation_euler = (.03, .02 * s, .03 * s); BG.location = (.70, y + .06 - .04 * s, .48 + w.location[2]); BG.rotation_euler = (.1 * s, 0, 0); [(setattr(o, 'location', ((-1) ** i * .10, -.05 + .02, .0)), setattr(o, 'rotation_euler', ((-1) ** i * .30 * s, 0, 0))) for i, o in enumerate(LEGS)]; wh.rotation_euler = (wh['b'], 0, .5 * ease(q(12, 11), q(12, 12) + 8, f)); camera(mix((-.05, -1.5, 1.25), (-.10, -.65, 1.35), k), mix((-.15, 6, 1.35), (-.05, 6, 1.32), k), 30, (.4, 3, 1.2), 5, f, 1.5)
# ---------- render ----------
if os.environ.get('LITE'):
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type == 'TEX_NOISE': n.inputs['Detail'].default_value = min(n.inputs['Detail'].default_value, 2.5)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 24 if SHOT == 'D' else 14; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SCALE; sc.render.use_persistent_data = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .8
FR_ = os.environ.get('FRAMES'); fr = [int(x) for x in FR_.split(',')] if FR_ else [f for a, b in MY.values() for f in range(a + a % 2, b, 2)][WK::NW]
import time
for f in fr:
    p = f'{OUT}/{f:04d}.png'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    pose(f); sc.render.filepath = p; t0 = time.time(); bpy.ops.render.render(write_still=True); print('T', f, round(time.time() - t0, 1), flush=True)

"""Blender (bpy) test shot for the Hindi horror channel: a ghost climbs out of the village well.
usage: blender-env/bin/python scripts/kuan3d/well.py OUTDIR first last [step] [scale%] [samples]
Everything is built in code (no downloaded assets); every frame is posed by pose(f), so frames can be rendered in any order.
"""
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from skimage.measure import marching_cubes

OUT, F0, F1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
STEP = int(sys.argv[4]) if len(sys.argv) > 4 else 1
SCALE = int(sys.argv[5]) if len(sys.argv) > 5 else 100
SPP = int(sys.argv[6]) if len(sys.argv) > 6 else 24
FPS = 30
random.seed(7); rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection

# ---------- materials (each one fades into blue night fog with distance) ----------
FOG = (0.020, 0.042, 0.075)
def material(name, c1, c2=None, rough=.8, scale=6, bump=.3, emit=None, power=0, sss=0, attr=None, fog=True, coat=0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled')
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Base Color'].default_value = (*c1, 1)
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Scale'].default_value = .02
    if c2 or bump:
        tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 7; no.inputs['Roughness'].default_value = .62
        l.new(tc.outputs['Object'], no.inputs['Vector'])
        if c2:
            r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64
            r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1)
            l.new(no.outputs['Fac'], r.inputs['Fac']); src = r.outputs['Color']
            if attr:
                a = n.new('ShaderNodeVertexColor'); a.layer_name = attr
                mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
                l.new(src, mx.inputs[6]); l.new(a.outputs['Color'], mx.inputs[7]); src = mx.outputs[2]
            l.new(src, b.inputs['Base Color'])
        if bump:
            bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03
            l.new(no.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = power
    if fog:
        cam = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = 4.0; mr.inputs['From Max'].default_value = 17; mr.inputs['To Max'].default_value = .93
        em = n.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*FOG, 1)
        ms = n.new('ShaderNodeMixShader')
        l.new(cam.outputs['View Distance'], mr.inputs['Value']); l.new(mr.outputs['Result'], ms.inputs[0])
        l.new(b.outputs[0], ms.inputs[1]); l.new(em.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], out.inputs[0])
    else: l.new(b.outputs[0], out.inputs[0])
    m['b'] = b.name
    return m

STONE = material('stone', (.045, .05, .05), (.19, .18, .16), .78, 5, .55)
MOSS = material('moss', (.014, .022, .012), (.05, .062, .034), .95, 14, .7)
MORTAR = material('mortar', (.015, .016, .015), (.04, .038, .033), 1, 8, .5)
WOOD = material('wood', (.055, .028, .014), (.17, .095, .05), .8, 9, .5)
ROPE = material('rope', (.17, .11, .055), (.38, .27, .15), .95, 60, .6)
MUD = material('mud', (.022, .016, .012), (.075, .052, .036), .55, 2.2, .6)
WALL = material('wall', (.17, .085, .042), (.31, .17, .09), .95, 2.5, .3)
STRIPE = material('stripe', (.16, .025, .014), (.26, .05, .03), .95, 4, .2)
STRAW = material('straw', (.10, .07, .03), (.30, .21, .10), .95, 9, 0)
LEAF = material('leaf', (.008, .022, .010), (.02, .05, .02), .6, 3, 0)
BARK = material('bark', (.018, .014, .012), (.06, .045, .035), .95, 5, .9)
CLAY = material('clay', (.24, .075, .03), (.36, .13, .055), .7, 20, .15)
SKIN = material('skin', (.20, .255, .27), (.46, .53, .53), .42, 3.2, .25, sss=.12, attr='tint', coat=.35)
HAIR = material('hair', (.004, .004, .005), None, .28, 1, 0)
SARI = material('sari', (.055, .065, .062), (.27, .28, .25), .85, 5, .35, sheen=.3)
BORDER = material('border', (.12, .008, .010), (.22, .02, .02), .8, 9, .2)
EYE = material('eye', (.62, .66, .62), (.42, .40, .34), .12, 1, 0, emit=(.75, .92, 1), power=.8, fog=False)
TOOTH = material('tooth', (.34, .30, .19), (.12, .09, .05), .35, 14, .2)
NAIL = material('nail', (.018, .016, .015), None, .3, 1, 0)
FLAME = material('flame', (0, 0, 0), None, 1, 1, 0, emit=(1, .42, .09), power=26, fog=False)
SKIN2 = material('skin2', (.13, .17, .18), (.33, .39, .39), .45, 9, .25, coat=.3)     # curves carry no tint attribute
GLOW = material('glow', (0, 0, 0), None, 1, 1, 0, emit=(1, .33, .07), power=.5, fog=False)
MOON = material('moon', (0, 0, 0), None, 1, 1, 0, emit=(.80, .88, 1), power=3.0, fog=False)

# ---------- mesh helpers ----------
def obj(name, v, f, mat, smooth=True, parent=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(int(i) for i in q) for q in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    for m in (mat if isinstance(mat, list) else [mat]): me.materials.append(m)
    if parent: o.parent = parent
    return o
def curves(name, strands, radii, mat, res=2, parent=None):
    """strands: list of (n,3) arrays; radii: list of (n,) arrays -> one bevelled curve object"""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = res; cu.use_fill_caps = True
    for p, r in zip(strands, radii):
        s = cu.splines.new('POLY'); s.points.add(len(p) - 1)
        s.points.foreach_set('co', np.c_[p, np.ones(len(p))].astype('f').ravel()); s.points.foreach_set('radius', np.asarray(r, 'f'))
        s.use_smooth = True
    cu.materials.append(mat); o = bpy.data.objects.new(name, cu); col.objects.link(o)
    if parent: o.parent = parent
    return o
def lathe(prof, n=40):
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in prof for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
    return v, f
def empty(name, parent=None):
    e = bpy.data.objects.new(name, None); col.objects.link(e); e.parent = parent; return e
def light(kind, loc, color, power, size=.2, parent=None):
    d = bpy.data.lights.new(kind, kind); d.color = color; d.energy = power
    if kind == 'AREA': d.size = size
    elif kind != 'SUN': d.shadow_soft_size = size
    o = bpy.data.objects.new(kind, d); o.location = loc; col.objects.link(o); o.parent = parent; return o

# ---------- SDF -> mesh ----------
def ln(p): return np.sqrt((p ** 2).sum(-1))
def ell(P, c, r):
    q = (P - np.array(c)) / np.array(r); k = ln(q); k2 = ln(q / np.array(r)) + 1e-6; return k * (k - 1) / k2
def cap(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a, b = np.array(a, float), np.array(b, float); d = b - a
    t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return ln(P - a - t[..., None] * d) - (ra + (rb - ra) * t)
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ss(a, b, k): return -su(-a, b, k)      # a minus b, smooth
def mesh_sdf(fn, lo, hi, h):
    ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype('f4')
    v, f, _, _ = marching_cubes(fn(P), 0, spacing=(h,) * 3); return v + np.array(lo), f[:, ::-1]
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ease(a, b, f): return float(smooth(a, b, f))

# ========== SET ==========
# ground
n = 150; gx, gy = np.meshgrid(np.linspace(-9, 9, n), np.linspace(-6, 14, n))
gz = sum(a * np.sin(gx * fx + p) * np.sin(gy * fy + q) for a, fx, fy, p, q in [(.05, .7, .9, 1, 2), (.03, 2.1, 1.7, 0, 1), (.015, 5, 4.3, 2, 0), (.008, 11, 9, 1, 1)]) - .03
obj('ground', np.c_[gx.ravel(), gy.ravel(), gz.ravel()], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], MUD)

def boulder(c, s, rot, mat, seed, box=4.):
    """rounded block with chipped surface"""
    u, w = np.meshgrid(np.linspace(0, 2 * math.pi, 22, endpoint=False), np.linspace(-math.pi / 2, math.pi / 2, 13))
    d = np.c_[(np.cos(w) * np.cos(u)).ravel(), (np.cos(w) * np.sin(u)).ravel(), np.sin(w).ravel()]
    r = 1 / (np.abs(d) ** box).sum(1) ** (1 / box)
    ph = np.random.default_rng(seed).uniform(0, 6, 6)
    r *= 1 + .035 * np.sin(d[:, 0] * 5 + ph[0]) * np.sin(d[:, 1] * 6 + ph[1]) + .03 * np.sin(d[:, 2] * 7 + ph[2] + d[:, 0] * 4)
    v = d * r[:, None] * np.array(s)
    R = np.array(Euler(rot).to_matrix()); v = v @ R.T + np.array(c)
    f = [(j * 22 + i, j * 22 + (i + 1) % 22, (j + 1) * 22 + (i + 1) % 22, (j + 1) * 22 + i) for j in range(12) for i in range(22)]
    return v, f
def merge(parts):
    V, F, k = [], [], 0
    for v, f in parts: V.append(v); F += [tuple(i + k for i in q) for q in f]; k += len(v)
    return np.concatenate(V), F
RIM = .86
st, mo = [], []
for c in range(5):
    N = 15; top = c == 4
    for i in range(N):
        a = 2 * math.pi * (i + .5 * (c % 2)) / N + random.uniform(-.03, .03)
        R0 = .88 if not top else .87; h = .095 if not top else .06
        z = .09 + c * .178 if not top else RIM - .055
        w = math.pi * R0 / N * (.97 if not top else .99)
        b = boulder((R0 * math.cos(a), R0 * math.sin(a), z), (random.uniform(.13, .16) if not top else .19, w, h * random.uniform(.92, 1.04)), (random.uniform(-.05, .05), random.uniform(-.05, .05), a), STONE, i + c * 50)
        (mo if random.random() < .13 and not top else st).append(b)
obj('stones', *merge(st), STONE); obj('mossy', *merge(mo), MOSS)
obj('mortar', *lathe([(.76, -.1), (.76, .8), (.98, .8), (1.0, -.1)]), MORTAR)
obj('wellwater', *lathe([(0, .12), (.76, .12)]), material('water', (.002, .005, .006), None, .04, 1, 0))
# frame: posts, beam, pulley
def beam(a, b, r, seed):
    a, b = np.array(a, float), np.array(b, float); t = np.linspace(0, 1, 14); g = np.random.default_rng(seed)
    return a + (b - a) * t[:, None] + g.normal(0, .008, (14, 3)), r * (1 + g.normal(0, .06, 14))
B = [beam((-1.02, .12, -.1), (-.98, .10, 2.55), .075, 1), beam((1.04, .12, -.1), (.98, .10, 2.5), .08, 2),
     beam((-1.35, .1, 2.42), (1.35, .1, 2.38), .07, 3), beam((-1.0, .1, 1.9), (-.62, .1, 2.38), .035, 4), beam((1.0, .1, 1.9), (.62, .1, 2.38), .035, 5)]
curves('frame', [b[0] for b in B], [b[1] for b in B], WOOD, 4)
v, f = lathe([(.0, -.04), (.15, -.045), (.17, -.04), (.13, -.012), (.13, .012), (.17, .04), (.15, .045), (0, .04)])
pul = obj('pulley', v, f, WOOD); pul.rotation_euler = (math.pi / 2, 0, 0); pul.location = (.18, .1, 2.18)
# rope wound on the beam
t = np.linspace(0, 1, 160); curves('wound', [np.c_[-.32 + .34 * t, .1 + .092 * np.cos(t * 2 * math.pi * 9), 2.40 + .092 * np.sin(t * 2 * math.pi * 9)]], [np.full(160, .019)], ROPE, 3)
rope = curves('rope', [np.zeros((40, 3))] * 3, [np.full(40, .0125)] * 3, ROPE, 3)
# diya x2
dv, df = lathe([(0, 0), (.045, 0), (.085, .035), (.092, .05), (.082, .048), (.05, .02), (0, .015)])
fv, ff = lathe([(0, -.005), (.010, .004), (.014, .018), (.010, .038), (.004, .058), (0, .072)], 14)
DIYA = [(-.50, -.72, RIM + .012), (.70, -.52, RIM + .012)]
flames, dl = [], []
for p in DIYA:
    obj('diya', dv, df, CLAY).location = p
    o = obj('flame', fv, ff, FLAME); o.location = (p[0], p[1] - .06, p[2] + .055); flames.append(o)
    dl.append(light('POINT', (p[0], p[1] - .06, p[2] + .13), (1, .47, .16), 7, .03))
# hut behind, with a lit doorway
def box(c, s): 
    v = [(c[0] + x * s[0], c[1] + y * s[1], c[2] + z * s[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    return np.array(v), [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
HX, HY = -1.25, 6.2
obj('hut', *merge([box((HX - 1.35, HY, 1.1), (1.0, 1.2, 1.2)), box((HX + 1.2, HY, 1.1), (.85, 1.2, 1.2)), box((HX, HY, 2.1), (.349, 1.199, .199))]), WALL, False)
obj('stripe', *merge([box((HX - 1.35, HY, .32), (1.01, 1.22, .28)), box((HX + 1.2, HY, .32), (.86, 1.22, .28))]), STRIPE, False)
obj('inside', *box((HX, HY + .6, .9), (.4, .05, .95)), GLOW, False)
hutl = light('POINT', (HX, HY - .9, 1.2), (1, .45, .15), 22, .25)
S, R_ = [], []
for i in range(2600):
    x = rng.uniform(HX - 2.7, HX + 2.4); u = rng.uniform(0, 1); y = HY - 1.75 + u * 1.9; z = 2.18 + u * 1.25 + rng.normal(0, .03)
    l_ = rng.uniform(.35, .6); S.append(np.array([[x, y + l_ * .82, z + l_ * .54], [x + rng.normal(0, .03), y, z], [x + rng.normal(0, .06), y - .12, z - .14]])); R_.append([.012, .012, .004])
curves('thatch', S, R_, STRAW, 0)
# peepal tree on the right: recursive branches + leaf cards
S, R_, tips = [], [], []
def grow(p, d, l_, r, k):
    m = 7; pts = [p]
    for i in range(m):
        d = d + rng.normal(0, .13, 3) + np.array([0, 0, .02]); d /= np.linalg.norm(d); p = p + d * l_ / m; pts.append(p)
    S.append(np.array(pts)); R_.append(np.linspace(r, r * .6, m + 1))
    if k == 0: tips.extend(pts[2:]); return
    for _ in range(3 if k > 1 else 4):
        q = d + rng.normal(0, .62, 3); q /= np.linalg.norm(q); grow(p, q, l_ * rng.uniform(.6, .8), r * .55, k - 1)
grow(np.array([1.75, 4.2, -.2]), np.array([-.04, -.05, 1.]), 2.7, .34, 4)
curves('tree', S, R_, BARK, 2)
tips = np.array(tips); V, F = [], []
for i in range(9000):
    c = tips[rng.integers(len(tips))] + rng.normal(0, .16, 3); a, b = rng.normal(0, 1, (2, 3)); a /= np.linalg.norm(a); b -= a * (a @ b); b /= np.linalg.norm(b); s_ = rng.uniform(.05, .095)
    k = len(V); V += [c - a * s_, c + b * s_ * .7, c + a * s_ * 1.4, c - b * s_ * .7]; F.append((k, k + 1, k + 2, k + 3))
obj('leaves', V, F, LEAF, False)
# grass round the well and scattered pebbles
S, R_ = [], []
for i in range(1500):
    a = rng.uniform(0, 6.28); r = 1.02 + abs(rng.normal(0, .5)) ** 1.5; p = np.array([r * math.cos(a), r * math.sin(a), -.03]); d = rng.normal(0, .06, 3); h = rng.uniform(.05, .20)
    S.append(np.array([p, p + [d[0] * .4, d[1] * .4, h * .6], p + [d[0] * 1.5, d[1] * 1.5, h]])); R_.append([.004, .003, .0008])
curves('grass', S, R_, MOSS, 0)
obj('pebbles', *merge([boulder((rng.uniform(-2.6, 2.6), rng.uniform(-3, 2.5), .0), rng.uniform(.02, .07, 3), (0, 0, rng.uniform(0, 3)), STONE, i, 2.6) for i in range(90)]), STONE)
# moon and sky
v, f = lathe([(math.sin(a) , -math.cos(a)) for a in np.linspace(0, math.pi, 24)], 48)
m_ = obj('moon', np.array(v) * 1.15, f, MOON); m_.location = (2.2, 30, 10.4)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn, wl = w.node_tree.nodes, w.node_tree.links; wn.clear()
bg = wn.new('ShaderNodeBackground'); o_ = wn.new('ShaderNodeOutputWorld'); tc = wn.new('ShaderNodeTexCoord'); sp = wn.new('ShaderNodeSeparateXYZ'); rp = wn.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].color = (*FOG, 1); rp.color_ramp.elements[1].position = .55; rp.color_ramp.elements[1].color = (.004, .009, .024, 1)
wl.new(tc.outputs['Generated'], sp.inputs[0]); wl.new(sp.outputs[2], rp.inputs[0]); wl.new(rp.outputs[0], bg.inputs[0]); wl.new(bg.outputs[0], o_.inputs[0]); bg.inputs[1].default_value = 1.0
sun = light('SUN', (0, 0, 9), (.50, .68, 1), 1.7); sun.data.angle = .03; sun.rotation_euler = (math.radians(-52), math.radians(20), 0)
key = light('AREA', (-2.6, -3.2, 3.4), (.45, .62, 1), 26, 1.6); key.rotation_euler = Vector((2.6, 3.0, -2.3)).to_track_quat('-Z', 'Y').to_euler()
face_light = light('SPOT', (0, 0, 0), (.50, .86, .95), 0, .05); face_light.data.spot_size = math.radians(34); face_light.data.spot_blend = .8
well_glow = light('POINT', (0, -.15, .55), (.35, .85, .80), 0, .25); well_glow.visible_glossy = well_glow.visible_camera = False

# ========== GHOST ==========
G = empty('ghost'); HD = empty('head', G); HS = .150
def head_sdf(P):
    X = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d = ell(P, (0, .15, .27), (.80, .95, .90))
    d = su(d, ell(P, (0, -.22, -.42), (.55, .60, .74)), .30)
    d = su(d, ell(P, (0, -.66, -1.02), (.22, .18, .17)), .22)
    d = su(d, ell(X, (.44, -.55, -.20), (.18, .20, .14)), .18)
    d = su(d, cap(X, (.10, -.80, .20), (.50, -.66, .17), .085, .06), .13)
    d = ss(d, ell(X, (.29, -.93, -.03), (.21, .24, .17)), .13)
    d = ss(d, ell(X, (.50, -.66, -.62), (.15, .20, .22)), .20)
    d = su(d, cap(P, (0, -.80, .10), (0, -1.06, -.30), .055, .085), .10)
    d = su(d, ell(X, (.075, -.95, -.34), (.06, .08, .05)), .05)
    d = ss(d, ell(X, (.045, -1.03, -.40), (.028, .05, .035)), .02)
    d = su(d, cap(X, (0, -.88, -.565), (.21, -.76, -.63), .045, .02), .05)
    d = su(d, cap(X, (0, -.86, -.735), (.19, -.76, -.68), .052, .02), .05)
    d = ss(d, ell(P, (0, -.80, -.650), (.25, .34, .030)), .012)
    d = ss(d, ell(P, (0, -.52, -.655), (.27, .30, .085)), .02)
    d = su(d, cap(P, (0, .12, -.8), (0, .22, -2.0), .32, .40), .20)
    for s_ in (.13, .20): d = su(d, cap(X, (s_, -.13, -1.1), (.08, -.16, -2.0), .05), .07)     # neck tendons
    return d + .007 * np.sin(P[..., 0] * 13 + P[..., 2] * 9) * np.sin(P[..., 1] * 11) + .008 * smooth(.3, .8, P[..., 2]) * np.sin(P[..., 2] * 42)
hv, hf = mesh_sdf(head_sdf, (-1.05, -1.35, -1.75), (1.05, 1.25, 1.3), .024)
ax = np.abs(hv[:, 0]); y, z = hv[:, 1], hv[:, 2]
band = .012 + .34 * smooth(.17, .46, ax)
JW = smooth(band, -band, z + .650) * smooth(.30, -.12, y) * smooth(-1.45, -1.12, z)     # how much each vertex follows the jaw
tint = np.ones((len(hv), 3))
eyed = np.exp(-(((ax - .29) / .26) ** 2 + ((z + .02) / .22) ** 2)) * (y < -.4); tint *= (1 - .96 * np.minimum(1, 1.35 * eyed))[:, None]
lip = np.exp(-((z + .65) / .10) ** 2) * smooth(.30, .20, ax) * (y < -.6); tint *= 1 - lip[:, None] * np.array([.62, .82, .80])
inside = (ell(hv, (0, -.52, -.655), (.29, .33, .12)) < 0) | ((np.abs(z + .65) < .028) & (ax < .25) & (y < -.45)); tint[inside] = (.035, .006, .006)
veins = smooth(.93, 1, np.abs(np.sin(hv[:, 0] * 5 + 1.6 * np.sin(z * 4) + .8 * np.sin(y * 7)))); tint *= (1 - .38 * veins)[:, None] * np.array([1, 1, 1])
cheek = smooth(.32, .5, ax) * smooth(-.25, -.6, z) * (y < -.2); tint *= (1 - .35 * cheek)[:, None]
tint *= (1 - .97 * np.maximum(smooth(.62, .84, z) * smooth(-.80, -.60, y), smooth(.05, .3, y) * (z > -.6)))[:, None]
head = obj('face', hv * HS, hf, SKIN, parent=HD)
def paint(o, c): a = o.data.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel())
paint(head, tint)
PIV = np.array([0, .05, -.45])
def jaw(P, w, ang):
    q = P - PIV; a = ang * w; c, s_ = np.cos(a), np.sin(a); r = q.copy()
    r[:, 1], r[:, 2] = c * q[:, 1] - s_ * q[:, 2] , s_ * q[:, 1] + c * q[:, 2]
    return r + PIV
ev, ef = lathe([(math.sin(a), -math.cos(a)) for a in np.linspace(0, math.pi, 14)], 24)
eyes = []
for s_ in (-1, 1):
    e = obj('eye', np.array(ev) * .138 * HS, ef, EYE, parent=HD); e.location = Vector((s_ * .285, -.625, -.03)) * HS; eyes.append(e)
    q = obj('pupil', np.array(ev) * np.array([.030, .012, .030]) * HS, ef, HAIR, parent=HD); q.location = Vector((s_ * .272, -.760, -.035)) * HS; eyes.append(q)
def teeth(up):
    parts = []
    for i in range(9):
        x = (i - 4) * .046; g = np.random.default_rng(i + 20 * up); yy = -.755 + 2.0 * x * x
        L = g.uniform(.035, .06); parts.append(boulder((x, yy, -.615 - L * .4 if up else -.685 + L * .4), (.021, .018, L), (0, g.uniform(-.12, .12), 0), TOOTH, i, 3))
    return merge(parts)
tu, tl = teeth(1), teeth(0); obj('tu', tu[0] * HS, tu[1], TOOTH, parent=HD); low = obj('tl', tl[0] * HS, tl[1], TOOTH, parent=HD)
# hair: wet strands from the scalp, parted in the middle, hanging past the face
NH, NP = 620, 16; HB = np.zeros((NH, NP, 3)); HR = np.zeros((NH, NP))
for i in range(NH):
    s_ = -1 if i % 2 else 1; front = rng.uniform(0, 1) ** .8
    a = rng.uniform(.05, 1.15); root = np.array([s_ * rng.uniform(.02, .12), -.62 + 1.4 * front, 0]); root[2] = .27 + .92 * math.sqrt(max(0, 1 - ((root[1] - .15) / .97) ** 2))
    side = np.array([s_ * rng.uniform(.74, .93), root[1] * .72 - .10 + rng.normal(0, .07), rng.uniform(-.1, .35)]); L = rng.uniform(1.5, 2.6)
    stray = rng.random() < .022
    if stray: side = np.array([s_ * rng.uniform(.40, .56), -.80 + rng.normal(0, .02), .05]); L = rng.uniform(.7, 1.5)
    wv, ph = rng.uniform(.01, .045), rng.uniform(0, 6)
    for j in range(NP):
        t_ = j / (NP - 1)
        if t_ < .4:
            u = t_ / .4; p = root * (1 - u) + side * u; q = p - np.array([0, .15, .27]); k = ln(q / np.array([.86, 1.0, .95])); p = np.array([0, .15, .27]) + q / max(k, 1e-3) * (1.0 + .05 * rng.random()) if not stray else p
        else:
            u = (t_ - .4) / .6; p = side + np.array([s_ * (.05 * u - .12 * u * u), -.05 * u, -L * u])
        HB[i, j] = p + wv * np.array([math.sin(ph + t_ * 9), math.cos(ph * 2 + t_ * 8), 0])
    for _ in range(5): HB[i, 1:-1] = (HB[i, :-2] + 2 * HB[i, 1:-1] + HB[i, 2:]) / 4
    HR[i] = np.linspace(.020, .005, NP) * rng.uniform(.6, 1.25)
hair = curves('hair', [HB[i] * HS for i in range(NH)], [HR[i] * HS for i in range(NH)], HAIR, 1, HD)
# wet sari: hood over the head, then shoulders and body
def cloth(name, prof, mat, parent, nth=130, open_=0., wr=.03, seed=0):
    """prof: list of (z, rx, ry, cy). open_: half angle (rad) left open at the front (-y)"""
    g = np.random.default_rng(seed); ph = g.uniform(0, 6, 8); prof = np.array(prof); m = 46
    T = np.linspace(0, 1, m); Q = np.stack([np.interp(T, np.linspace(0, 1, len(prof)), prof[:, k]) for k in range(4)], 1)
    for _ in range(3): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
    V = []
    for i in range(m):
        op = open_ * smooth(0, .16, T[i])
        for j in range(nth):
            a = -math.pi / 2 + op + (2 * math.pi - 2 * op) * j / (nth - 1); d_ = T[i]
            r = 1 + wr * (.25 + d_) * (math.sin(a * 11 + ph[0] + 3 * d_) + .7 * math.sin(a * 19 + ph[1] - 5 * d_) + .6 * math.sin(a * 5 + d_ * 9 + ph[2]))
            V.append((Q[i, 1] * r * math.cos(a), Q[i, 3] + Q[i, 2] * r * math.sin(a), Q[i, 0] + .012 * math.sin(a * 23 + ph[3]) * d_))
    F = [(i * nth + j, i * nth + j + 1, (i + 1) * nth + j + 1, (i + 1) * nth + j) for i in range(m - 1) for j in range(nth - 1)]
    o = obj(name, np.array(V) * HS, F, [mat, BORDER], parent=parent)
    e = [(k % (nth - 1)) for k in range(len(F))]; o.data.polygons.foreach_set('material_index', [1 if open_ and (j < 4 or j > nth - 6) else 0 for j in e])
    s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .004; return o
hood = cloth('hood', [(1.36, .05, .05, .25), (1.28, .55, .6, .25), (.95, .92, 1.0, .22), (.3, 1.05, 1.14, .2), (-.5, 1.08, 1.12, .22), (-1.2, 1.18, 1.0, .3), (-1.9, 1.5, .95, .35)], SARI, HD, open_=.80, seed=3)
body = cloth('body', [(-1.25, .38, .38, .2), (-1.5, .62, .48, .22), (-1.66, 1.05, .56, .24), (-1.95, 1.45, .68, .25), (-2.6, 1.55, .78, .25), (-4.2, 1.35, .8, .25), (-6.5, 1.3, .8, .25)], SARI, G, wr=.075, seed=5)
# hands: six meshes from open to clenched, swapped by pose
def hand_mesh(curl, nail=1.):
    cs = list(curl) if hasattr(curl, '__len__') else [curl] * 4; tc = min(1, sum(cs) / 4); J = []
    for k, (bx, L, spread) in enumerate([(-.30, .92, -.16), (-.10, 1.06, -.04), (.11, 1.0, .07), (.30, .80, .20)]):
        p = np.array([bx, -.42, .03]); curl = cs[k]; pitch = .35 - 1.0 * curl * .55; pts = [p]
        for q, seg in enumerate((.46, .32, .26)):
            d = np.array([math.sin(spread) * math.cos(pitch), -math.cos(spread) * math.cos(pitch), math.sin(pitch)]); p = p + d * L * seg * 1.25; pts.append(p); pitch -= (.25 + curl * .95) * (1. if q == 0 else .75)
        J.append((pts, d))
    curl = tc; tp = [np.array([-.36, -.05, -.02]), np.array([-.66, -.30, -.03 - .05 * curl]), np.array([-.72 + .12 * curl, -.62, -.10 - .18 * curl])]
    def fn(P):
        d = ell(P, (0, -.12, 0), (.40, .44, .155)); d = su(d, cap(P, (0, .1, 0), (0, .85, .02), .19, .165), .16)
        for pts, _ in J:
            d = su(d, cap(P, (pts[0][0] * .45, .15, .06), pts[0], .045, .075), .07)      # tendon
            f_ = np.minimum(np.minimum(cap(P, pts[0], pts[1],     .100, .084), cap(P, pts[1], pts[2], .088, .070)), cap(P, pts[2], pts[3], .072, .054)); d = su(d, f_, .05)
        d = su(d, cap(P, tp[0], tp[1], .12, .08), .10); return su(d, cap(P, tp[1], tp[2], .078, .05), .04)
    v, f = mesh_sdf(fn, (-1.0, -1.85, -1.35), (.85, 1.0, .75), .030)
    nails = [(np.array([pts[3] - d * .02, pts[3] + d * .10 * nail, pts[3] + d * .21 * nail + [0, 0, -.02 * nail]]), [.042, .036, .004]) for pts, d in J] + [(np.array([tp[2], tp[2] + (tp[2] - tp[1]) * .4]), [.044, .004])]
    tips_ = np.array([p[3] for p, _ in J]); kn = np.array([q for p, _ in J for q in p[:3]])
    dt = np.min(np.stack([ln(v - t_) for t_ in tips_]), 0); dk = np.min(np.stack([ln(v - t_) for t_ in kn]), 0)
    tn = np.ones((len(v), 3)) * (1 - .65 * np.exp(-(dt / .16) ** 2))[:, None] * (1 - .28 * np.exp(-(dk / .09) ** 2))[:, None]
    return v, f, nails, tn
HNS = .125; NC = 6; hands = []
base = [hand_mesh(c / (NC - 1)) for c in range(NC)]
for s_ in (-1, 1):
    e = empty('hand'); vs = []
    for v, f, nails, tn in base:
        k = np.array([-s_, 1, 1]) * HNS; o = obj('h', v * k, f if s_ < 0 else f[:, ::-1], SKIN, parent=e); paint(o, tn)
        c = curves('n', [p * k for p, _ in nails], [np.array(r) * HNS for _, r in nails], NAIL, 2, e); vs.append((o, c))
    arm = curves('arm', [np.zeros((14, 3))], [np.full(14, .03)], SKIN2, 6)
    slv = curves('sleeve', [np.zeros((8, 3))], [np.full(8, .05)], SARI, 6); hands.append((e, vs, arm, slv, s_))
# drops / dust in the air
dust = [(rng.uniform(-1.6, 1.6), rng.uniform(-1.7, 1.5), rng.uniform(.2, 2.6), rng.uniform(0, 6)) for _ in range(70)]
dm = material('dust', (0, 0, 0), None, 1, 1, 0, emit=(.5, .65, .8), power=.55, fog=False)
dv_, df_ = lathe([(0, -1), (.8, -.5), (.8, .5), (0, 1)], 6); dusts = []
dme = None
for d in dust:
    o = obj('d', np.array(dv_) * .0035, df_, dm) if dme is None else bpy.data.objects.new('d', dme)
    if dme is None: dme = o.data
    else: col.objects.link(o)
    dusts.append(o)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.4; cam.data.lens = 40; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36

# ========== ANIMATION (30 fps): quiet push-in -> hand -> second hand -> head rises -> snap -> lunge ==========
T_H1, T_H2, T_RISE, T_SNAP, T_LUNGE, END = 40, 62, 74, 116, 129, 146
def setcurve(o, strands, radii=None):
    for i, p in enumerate(strands):
        s_ = o.data.splines[i]; s_.points.foreach_set('co', np.c_[p, np.ones(len(p))].astype('f').ravel())
        if radii is not None: s_.points.foreach_set('radius', np.asarray(radii[i], 'f'))
    o.data.update_tag()
def back(x, s_=1.9): x = min(max(x, 0), 1) - 1; return x * x * ((s_ + 1) * x + s_) + 1
JERK = [0.]
def pose(f, t=None):
    t = f / FPS if t is None else t
    fl = 1 + .16 * math.sin(t * 17) + .10 * math.sin(t * 31 + 1) + .08 * math.sin(t * 47 + 2)
    gust = ease(T_SNAP - 16, T_SNAP - 3, f)                       # the flames die before the head snaps up
    for i, o in enumerate(flames):
        k = max(.0, 1 - gust * 1.0); o.hide_render = k < .06; o.scale = (1, 1, (.9 + .25 * fl * (.9 + .1 * i)) * max(k, .05)); o.rotation_euler = (.12 * math.sin(t * 9 + i) - .5 * gust, .15 * math.sin(t * 7 + i * 2) + .7 * gust, 0); dl[i].data.energy = 7 * fl * k
    # rope: sways, and jerks when each hand lands
    kick = sum(math.exp(-(f - h) / 14) * math.sin((f - h) * .55) for h in (T_H1 + 6, T_H2 + 6) if f > h) + JERK[0]
    u = np.linspace(0, 1, 40); sw = .035 * math.sin(t * 1.5) + .05 * kick
    cx = .02 + sw * u ** 1.4 + .012 * np.sin(u * 7 + t * 2); cy = .1 - .12 * u + .4 * sw * u; cz = 2.3 - 1.75 * u
    setcurve(rope, [np.c_[cx + .011 * np.cos(u * 95 + k * 2.094), cy + .011 * np.sin(u * 95 + k * 2.094), cz] for k in range(3)])
    # ghost root and head
    rise = ease(T_RISE, T_SNAP - 4, f); lun = max(0, (f - T_LUNGE) / 11) ; lun = min(lun, 1.12) ** 1.7; wind = ease(T_SNAP + 4, T_LUNGE, f) * (1 - min(1, lun * 3))
    creep = .014 * math.sin(t * 5.5) * rise
    G.location = (.0 + .02 * math.sin(t * 2) * rise + .10 * lun, -.28 - .05 * rise - 1.60 * lun + .07 * wind,   .28 + 1.06 * rise + creep + .10 * lun + .02 * wind); G.scale = (1.12,) * 3
    G.rotation_euler = (.10 * rise + .22 * lun, 0, .05 * math.sin(t * 1.3))
    snap = back((f - T_SNAP) / 6); tw = math.sin(f * 2.3) * .05 * ease(T_SNAP, T_SNAP + 6, f)
    HD.rotation_euler = (.88 - 1.02 * snap - .30 * lun + tw, .16 * (1 - snap) + .20 * snap + tw, .06 * math.sin(t * 2.1) - tw)
    ja = .05 + .13 * ease(T_SNAP + 2, T_SNAP + 9, f) + .55 * ease(T_LUNGE - 3, T_LUNGE + 6, f)
    P = jaw(hv, JW, ja) * HS; head.data.vertices.foreach_set('co', P.astype('f').ravel()); head.data.update()
    low.data.vertices.foreach_set('co', (jaw(tl[0], np.ones(len(tl[0])), ja) * HS).astype('f').ravel()); low.data.update()
    EYE.node_tree.nodes[EYE['b']].inputs['Emission Strength'].default_value = .05 + .28 * ease(T_SNAP, T_SNAP + 5, f)
    # hair hangs down in world space, so it lags behind the head pitch
    hp = HD.rotation_euler.x + G.rotation_euler.x; W = np.linspace(0, 1, NP); W = smooth(.38, 1, W)[None, :]
    H = HB.copy(); lag = -hp * .95 * W + .10 * W * np.sin(t * 3 + HB[:, :1, 0] * 3) - .9 * lun * W * (lun < 1.2) * -.35
    q = H[:, 6:7] ; r = H - q; c, s_ = np.cos(lag), np.sin(lag); H2 = r.copy(); H2[..., 1] = c * r[..., 1] - s_ * r[..., 2]; H2[..., 2] = s_ * r[..., 1] + c * r[..., 2]; H = H2 + q
    H[..., 0] *= 1 + .10 * lun * W
    for i in range(NH): hair.data.splines[i].points.foreach_set('co', np.c_[H[i] * HS, np.ones(NP)].astype('f').ravel())
    hair.data.update_tag()
    well_glow.data.energy = 6 * ease(T_H1 - 20, T_RISE, f) + 3 * ease(T_SNAP, T_SNAP + 4, f) ; well_glow.location = (0, -.42 - .9 * lun, .72 + .1 * lun)
    bpy.context.view_layer.update(); hw = HD.matrix_world.translation
    face_light.location = hw + Vector((.16, -.95, -.40)); face_light.rotation_euler = (hw + Vector((0, 0, -.02)) - face_light.location).to_track_quat('-Z', 'Y').to_euler()
    face_light.data.energy = 8 * ease(T_RISE + 14, T_SNAP, f) + 26 * ease(T_SNAP, T_SNAP + 5, f)
    # hands: reach up from inside, slap the rim, fingers close
    bpy.context.view_layer.update()
    for (e, vs, arm, slv, sd), T0, X, yaw in zip(hands, (T_H1, T_H2), (-.27, .30), (.10, -.14)):
        a = ease(T0 - 14, T0 + 1, f); b = min(1, max(0, (f - T0) / 5)) ** 2; dead = f < T0 - 15
        y_ = -.55 - .29 * b; z_ = .42 + .72 * a - .205 * b; sh = .004 * math.sin(f * 1.7 + sd) * b
        e.location = (X + sh, y_, z_); e.rotation_euler = (1.15 * (1 - b) - .04, 0, yaw + .12 * sd * (1 - b))
        c_ = .15 + .25 * a * (1 - b) + .70 * ease(T0 + 3, T0 + 13, f) - .10 * (1 - b); 
        if f > T_LUNGE - 6: c_ = 1
        idx = int(round(min(max(c_, 0), 1) * (NC - 1)))
        for i, pr in enumerate(vs):
            for o in pr: o.hide_render = dead or i != idx
        wrist = np.array(e.matrix_basis @ Vector((0, .80 * HNS, 0))) if False else np.array(Matrix.LocRotScale(e.location, e.rotation_euler, None) @ Vector((0, .82 * HNS, .002)))
        shl = np.array(G.matrix_world @ Vector((sd * 1.08 * HS, .15 * HS, -2.0 * HS)))
        if rise < .02: shl = np.array([X * .8, -.35, -.1])
        mid = (wrist + shl) / 2 + np.array([sd * .16, .10, -.10 + .12 * rise]); tt = np.linspace(0, 1, 14)[:, None]
        pts = (1 - tt) ** 2 * wrist + 2 * tt * (1 - tt) * mid + tt ** 2 * shl
        setcurve(arm, [pts], [np.interp(np.linspace(0, 1, 14), [0, .25, .5, .6, 1], [.0205, .027, .026, .030, .034])]); arm.hide_render = slv.hide_render = dead
        setcurve(slv, [pts[6:]], [np.linspace(.040, .066, 8) * (1 + .05 * np.sin(np.arange(8) * 2.1))])
    vis = f < T_RISE - 4
    for o in (head, hair, hood, body, low, *eyes): o.hide_render = vis
    for o, d in zip(dusts, dust): o.location = (d[0] + .10 * math.sin(t * .6 + d[3]), d[1], d[2] + .08 * math.sin(t * .4 + d[3] * 2) + .02 * t)
    # camera: slow push-in with handheld drift; shake at the lunge
    p = ease(0, T_SNAP + 6, f); shk = .035 * min(1, lun * 2)
    hx, hz = .012 * math.sin(t * 1.9) + .007 * math.sin(t * 4.3), .010 * math.sin(t * 2.3 + 1) + .006 * math.sin(t * 5.1)
    cam.location = (.62 - .50 * p + hx + shk * math.sin(f * 5.1), -4.7 + 1.55 * p, 1.62 - .10 * p + hz + shk * math.sin(f * 7.3))
    look = Vector((0, -.2, 1.22 + .12 * p + .03 * lun)) ; cam.rotation_euler = (look - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.z += .004 * math.sin(t * 2.7)
    foc = (-.27, -.85, .95) if f < T_RISE + 6 else tuple(HD.matrix_world.translation + Vector((0, -.13, 0)))
    cam.data.dof.focus_distance = max(.5, (Vector(foc) - cam.location).length); cam.data.dof.aperture_fstop = 2.4 + 5 * min(1, lun)

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, SCALE
c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '4'))
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .95
def run(fn, frames):
    os.makedirs(OUT, exist_ok=True)
    for f in frames:
        p = f'{OUT}/{f:04d}.png'
        if os.path.exists(p) and os.environ.get('SKIP'): continue
        fn(f); r.filepath = OUT + f'/tmp-{f:04d}.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath, p)
if __name__ == '__main__': run(pose, range(F0, F1 + 1, STEP))

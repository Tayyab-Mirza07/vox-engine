"""Blender shots for the Challenger Short (FINAL HOURS #18): everything is built and animated in code, faceless figures only.
usage: blender-env/bin/python scripts/challenger3d/film.py OUTDIR SHOT first last step scale% samples     (THREADS env)
SHOTS: K kitchen (the engineer tells his wife) · O rubber seal in a clamp, warm then frozen · I ice on the launch tower · M the phone meeting
       P three air packs, switched on by hand · U divers under water · L the engineer alone, years later
Frames are numbered from 0 inside each shot; cue frames come from src/challenger/timings.json (see CUES)."""
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector
from skimage.measure import marching_cubes
OUT, SHOT, F0, F1, STEP, SCALE, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:8])
rng = np.random.default_rng(3); FPS = 30
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def ease(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def back(t, s=1.9): t = min(max(t, 0), 1) - 1; return t * t * ((s + 1) * t + s) + 1
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
# ---------- helpers ----------
def mat(name, c1, c2=None, rough=.6, scale=6, bump=.2, metal=0, coat=0, emit=None, power=0, sheen=0, trans=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    I = b.inputs; I['Base Color'].default_value = (*c1, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Sheen Weight'].default_value = sheen; I['Transmission Weight'].default_value = trans
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 7; l.new(tc.outputs['Object'], no.inputs['Vector'])
    if c2:
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .64; e[0].color, e[1].color = (*c1, 1), (*c2, 1); l.new(no.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], I['Base Color'])
    if bump: bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; l.new(no.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], I['Normal'])
    if emit: I['Emission Color'].default_value = (*emit, 1); I['Emission Strength'].default_value = power
    return m
def P(m): return m.node_tree.nodes['Principled BSDF'].inputs
def obj(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); col.objects.link(o); return o
def last(m, bev=0, smooth=False):
    o = bpy.context.object; o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    if smooth: bpy.ops.object.shade_smooth()
    return o
def box(c, s, m, bev=.01, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return last(m, bev)
def cyl(a, b, r, m, r2=None, n=32, bev=0):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); return last(m, bev, True)
def ball(c, s, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=c); bpy.context.object.scale = s if hasattr(s, '__len__') else (s,) * 3; return last(m, 0, True)
def light(kind, loc, tgt, color, power, size=.3, spot=60, blend=.6):
    L = bpy.data.lights.new('l', kind); L.color = color; L.energy = power
    if kind == 'AREA': L.size = size
    elif kind in ('POINT', 'SPOT'): L.shadow_soft_size = size
    if kind == 'SPOT': L.spot_size = math.radians(spot); L.spot_blend = blend
    o = bpy.data.objects.new('l', L); col.objects.link(o); aim(o, loc, tgt); o.visible_glossy = kind != 'AREA'; return o
def aim(o, loc, tgt): o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y')
def parent(o, p): o.parent = p; o.matrix_parent_inverse = p.matrix_world.inverted(); return o
def empty(loc=(0, 0, 0)): o = bpy.data.objects.new('e', None); col.objects.link(o); o.location = loc; bpy.context.view_layer.update(); return o
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36; cam.data.dof.use_dof = True
def camera(loc, tgt, lens, focus, fstop, f, shake=1.):
    a = .006 * shake; j = Vector((a * (math.sin(f * .061) + .5 * math.sin(f * .143 + 1)), a * .6 * math.sin(f * .052 + 2), a * (math.sin(f * .071 + 3) + .4 * math.sin(f * .19))))
    aim(cam, Vector(loc) + j, Vector(tgt) + j * .4); cam.data.lens = lens; cam.data.dof.focus_distance = (Vector(focus) - Vector(loc)).length; cam.data.dof.aperture_fstop = fstop
# ---------- signed-distance figures ----------
def L2(p): return np.sqrt((p * p).sum(-1))
def ell(Q, c, r): r = np.array(r); k = L2((Q - c) / r); return (k - 1) * r.min()
def cap(Q, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb; h = np.clip(((Q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return L2(Q - a - h[..., None] * (b - a)) - (ra + (rb - ra) * h)
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def sdf(fn, lo, hi, h, m, name='s'):
    g = [np.arange(a, b, h) for a, b in zip(lo, hi)]; Q = np.stack(np.meshgrid(*g, indexing='ij'), -1).astype('f4'); v, f, _, _ = marching_cubes(fn(Q), 0, spacing=(h,) * 3); return obj(name, v + np.array(lo), f[:, ::-1], m)
def person(loc, turn, suit, skin, hair, hands, elbows, seated=True, bow=0., headbow=0., shirt=None):
    """faceless figure; local +y is where it looks; hands/elbows are local points (right, left). Returns (body, head)"""
    root = empty(); by = bow
    def body(Q):
        d = su(ell(Q, (0, by * .5, 1.02), (.185, .125, .27)), ell(Q, (0, by, 1.215), (.205, .118, .125)), .10); d = su(d, ell(Q, (0, 0, .78), (.17, .14, .17)), .10)
        for s, H, E in ((1, hands[0], elbows[0]), (-1, hands[1], elbows[1])):
            d = su(d, cap(Q, (s * .165, by, 1.245), E, .070, .050), .075); d = su(d, cap(Q, E, H, .052, .036), .02)
            d = su(d, cap(Q, (s * .09, .02, .72), (s * .12, .46, .70) if seated else (s * .10, 0, .40), .088, .066), .06); d = su(d, cap(Q, (s * .12, .46, .70) if seated else (s * .10, 0, .40), (s * .12, .46, .12) if seated else (s * .10, .0, .05), .062, .045), .03)
        return d + .004 * np.sin(Q[..., 2] * 60 + Q[..., 0] * 25) * np.exp(-((Q[..., 1] - .1) / .2) ** 2)
    b = sdf(body, (-.62, -.4, .02), (.62, .85, 1.52), .017, suit, 'body'); parts = [b]
    for H, E in zip(hands, elbows):
        u = np.array(H, float) - np.array(E, float); u /= np.linalg.norm(u); w = np.cross(u, (0, 0, 1)); w /= np.linalg.norm(w) + 1e-6; H = np.array(H, float)
        def hand(Q, H=H, u=u, w=w):
            d = cap(Q, H - u * .02, H + u * .06, .032, .036)
            for k in (-1.5, -.5, .5, 1.5): d = su(d, cap(Q, H + u * .07 + w * k * .017, H + u * .145 + w * k * .021 - np.array((0, 0, .012)), .0105, .008), .012)
            return su(d, cap(Q, H + u * .02 + w * .03, H + u * .085 + w * .058, .012, .009), .015)
        parts.append(sdf(hand, H - .2, H + .2, .0055, skin, 'hand'))
    hd = empty((0, by + .01, 1.40))
    def face(Q): d = su(ell(Q, (0, .025, 1.585), (.074, .092, .108)), ell(Q, (0, .05, 1.52), (.052, .062, .062)), .04); d = su(d, cap(Q, (0, .0, 1.34), (0, .012, 1.50), .054, .050), .03); d = su(d, ell(Q, (0, .118, 1.565), (.012, .016, .022)), .02); return np.minimum(d, np.minimum(ell(Q, (.077, .01, 1.57), (.012, .022, .032)), ell(Q, (-.077, .01, 1.57), (.012, .022, .032))))
    def cut(Q): return np.maximum(np.minimum(ell(Q, (0, .008, 1.612), (.090, .104, .108)), ell(Q, (0, -.040, 1.545), (.068, .060, .075))), Q[..., 1] * .75 - (Q[..., 2] - 1.60) * .75 - .012)
    H1, H2 = sdf(face, (-.13, -.13, 1.28), (.13, .19, 1.75), .009, skin, 'face'), sdf(cut, (-.13, -.13, 1.40), (.13, .19, 1.75), .008, hair, 'hair')
    if shirt: parts.append(sdf(lambda Q: ell(Q, (0, by + .008, 1.345), (.075, .078, .035)), (-.12, -.12, 1.28), (.12, .15 + by, 1.42), .008, shirt, 'collar'))
    for o in (H1, H2): o.location = (0, by, -.062); bpy.context.view_layer.update(); parent(o, hd)
    for o in parts: parent(o, root)
    parent(hd, root); hd.rotation_euler = (-headbow, 0, 0); hd['b'] = -headbow; root.location = loc; root.rotation_euler = (0, 0, turn); return root, hd
def beam(m_col, power, L, r, r0=.02):
    """soft light cone along -z of an empty: emission fades with length and at the rim"""
    m = bpy.data.materials.new('beam'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*m_col, 1); tr = n.new('ShaderNodeBsdfTransparent'); ad = n.new('ShaderNodeAddShader')
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5; iv = n.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; l.new(lw.outputs['Facing'], iv.inputs[1]); pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.6; l.new(iv.outputs[0], pw.inputs[0])
    tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], se.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -L; mr.inputs['From Max'].default_value = 0; l.new(se.outputs['Z'], mr.inputs['Value']); sq = n.new('ShaderNodeMath'); sq.operation = 'POWER'; sq.inputs[1].default_value = 2; l.new(mr.outputs[0], sq.inputs[0])
    m1 = n.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; l.new(pw.outputs[0], m1.inputs[0]); l.new(sq.outputs[0], m1.inputs[1]); m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = power; l.new(m1.outputs[0], m2.inputs[0]); l.new(m2.outputs[0], em.inputs['Strength']); l.new(em.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], out.inputs[0])
    N = 48; a = np.linspace(0, 2 * np.pi, N, endpoint=False); v = [(r0 * math.cos(t), r0 * math.sin(t), 0) for t in a] + [(r * math.cos(t), r * math.sin(t), -L) for t in a]; o = obj('beam', v, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], m); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def swarm(n, lo, hi, r, m, seed=1):
    """n little flakes in one mesh; move(fn) sets the centres"""
    g = np.random.default_rng(seed); C = g.uniform(lo, hi, (n, 3)); R = r * g.uniform(.5, 1.6, n); T = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float); F = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
    o = obj('swarm', (C[:, None] + R[:, None, None] * T).reshape(-1, 3), [tuple(i * 6 + q for q in t) for i in range(n) for t in F], m); lo, hi = np.array(lo), np.array(hi)
    def move(d): o.data.vertices.foreach_set('co', ((lo + (C - lo + d) % (hi - lo))[:, None] + R[:, None, None] * T).astype('f').ravel()); o.data.update()
    return move, C
W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; WB = W.node_tree.nodes['Background'].inputs
def world(c, p=1): WB[0].default_value = (*c, 1); WB[1].default_value = p
TM = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/../../src/challenger/timings.json'))['lines']
def ws(l, k): return round([w for s in TM[l]['sentences'] for w in s['words']][k]['start'] * FPS)
SUIT = mat('suit', (.022, .026, .036), (.035, .040, .052), .8, 40, .15, sheen=.4); SUITB = mat('suitb', (.050, .036, .026), (.070, .050, .036), .85, 40, .2, sheen=.4); SKIN = mat('skin', (.36, .20, .135), (.43, .25, .17), .5, 8, .05); HAIRM = mat('hair', (.012, .009, .007), (.035, .025, .018), .55, 60, .5); GREY = mat('grey', (.16, .16, .16), (.30, .30, .30), .6, 60, .5); SHIRT = mat('shirt', (.55, .55, .52), None, .8, 30, .1)
WOOD = mat('wood', (.080, .036, .016), (.17, .082, .036), .35, 3, .15, coat=.4); BLACK = mat('black', (.012, .012, .013), None, .35, 60, .05, coat=.3); STEEL = mat('steel', (.28, .29, .31), (.40, .41, .42), .28, 14, .08, metal=1); WALL = mat('wall', (.115, .125, .125), (.15, .155, .150), .9, 2, .15); PAPER = mat('paper', (.72, .70, .64), None, .9, 30, .05); SNOWM = mat('snow', (.8, .85, .95), None, .8, 5, 0, emit=(.7, .82, 1), power=1.6); BULB = mat('bulb', (1, .8, .5), None, .5, 5, 0, emit=(1, .66, .32), power=14)
def lamp(x, y, z, drop=1.4):
    """hanging lamp with a metal shade that swings"""
    r = empty((x, y, z + drop)); ps = [cyl((x, y, z), (x, y, z + drop), .007, BLACK), cyl((x, y, z - .02), (x, y, z + .15), .20, mat('shade', (.05, .10, .075), None, .3, 5, 0, coat=.6), .045), ball((x, y, z + .015), .043, BULB), light('SPOT', (x, y, z + .02), (x, y, 0), (1, .70, .38), 150, .05, 135, .5)]; c = beam((1, .66, .36), .12, 1.25, .60, .17); c.location = (x, y, z - .02)
    for o in ps + [c]: bpy.context.view_layer.update(); parent(o, r)
    return r
def phone(loc, m, rot=0):
    r = empty(); a = [box((0, 0, .035), (.21, .23, .07), m, .02)]; a += [box((-.055 + .037 * i, -.05 + .035 * j, .073), (.026, .024, .012), PAPER, .004) for i in range(4) for j in range(4)]; h = [box((-.0, .085, .10), (.23, .045, .03), m, .014), box((-.095, .085, .085), (.05, .055, .04), m, .014), box((.095, .085, .085), (.05, .055, .04), m, .014)]
    for o in a + h: parent(o, r)
    r.location = loc; r.rotation_euler = (0, 0, rot); return r

# ================= shots =================
if SHOT in 'KL':
    world((.010, .018, .034)); late = SHOT == 'L'
    box((0, .5, -.05), (6, 8, .1), mat('floor', (.10, .075, .050), (.14, .10, .065), .4, 3, .05)); box((0, 3.0, 1.5), (6, .1, 3.2), WALL); box((-2.0, .5, 1.5), (.1, 8, 3.2), WALL); box((0, .5, 3.05), (6, 8, .1), WALL)
    G = mat('glass', (0, 0, 0), None, .5, 5, 0, emit=(.07, .14, .27) if not late else (.42, .50, .60), power=1); FR = mat('frame', (.40, .39, .36), None, .6, 9, .1); box((-.62, 2.96, 1.75), (1.05, .04, 1.15), G, 0)
    for x in (-1.16, -.62, -.08): box((x, 2.92, 1.75), (.05, .07, 1.2), FR)
    for z in (1.15, 1.75, 2.35): box((-.62, 2.92, z), (1.13, .07, .05), FR)
    box((0, 1.35, .72), (1.5, .95, .05), WOOD, .02)
    for x in (-.65, .65):
        for y in (.95, 1.75): cyl((x, y, 0), (x, y, .72), .03, WOOD)
    mv, _ = swarm(170, (-1.15, 2.80, 1.18), (-.09, 2.88, 2.33), .0065, SNOWM); box((.0, 2.7, .45), (.0, .0, .0), WALL, 0)
    man, mh = person((0, .62, 0), 0, SUITB if not late else mat('card', (.10, .13, .12), (.15, .18, .16), .95, 60, .4, sheen=.5), SKIN, HAIRM if not late else GREY, ((.20, .62, .80), (-.20, .62, .80)), ((.36, .30, .84), (-.36, .30, .84)), bow=.09, headbow=.42 if not late else .55, shirt=SHIRT)
    box((0, .45, .42), (.46, .44, .05), WOOD, .02); [cyl((x, .24, .1), (x, .20, 1.0), .017, WOOD) for x in (-.21, .21)]; [box((0, .22, z), (.42, .025, .06), WOOD) for z in (.62, .78, .94)]
    ph = phone((.47, 1.25, .745), mat('phonem', (.30, .035, .025) if not late else (.05, .05, .05), None, .3, 9, 0, coat=.5), -.5); cyl((-.42, 1.35, .745), (-.42, 1.35, .84), .042, mat('mug', (.45, .43, .38), None, .4, 5, 0, coat=.4), .046); LP = lamp(0, 1.38, 1.95)
    rim = light('AREA', (-.62, 2.7, 1.9), (0, .6, 1.2), (.45, .65, 1), 26 if not late else 60, 1.0); fill = light('AREA', (1.6, -1.6, 2.2), (0, .8, 1), (.42, .55, .85), 9 if not late else 22, 1.8)
    if not late:   # his wife in the lit doorway
        box((1.72, 2.94, 1.05), (.86, .05, 2.1), mat('hall', (0, 0, 0), None, .5, 5, 0, emit=(1, .60, .28), power=1.1), 0); [box((x, 2.90, 1.05), (.07, .1, 2.14), FR) for x in (1.27, 2.17)]; box((1.72, 2.90, 2.14), (.97, .1, .07), FR)
        w, wh = person((1.68, 2.50, 0), math.pi * .87, mat('robe', (.10, .03, .045), (.14, .045, .06), .95, 30, .3, sheen=.6), SKIN, HAIRM, ((.10, .20, 1.10), (-.12, .20, 1.05)), ((.33, .06, 1.02), (-.33, .06, 1.02)), seated=False); w.scale = (.93,) * 3; light('POINT', (1.72, 2.72, 1.9), (1.7, 2.4, 1), (1, .6, .3), 10, .2)
        skirt = sdf(lambda Q: cap(Q, (0, 0, .82), (0, .0, .22), .16, .23), (-.3, -.3, .02), (.3, .3, 1.02), .02, w.children[0].data.materials[0]); parent(skirt, w); skirt.location = (0, 0, 0); skirt.matrix_parent_inverse.identity()
    def pose(f, n):
        k = ease(-20, n, f); mv(np.array((.0025 * f, 0, -.011 * f))); man.scale = (1, 1, 1 + .004 * math.sin(f * .09)); LP.rotation_euler = (.03 * math.sin(f * .055), .025 * math.sin(f * .047 + 1), 0)
        if late: mh.rotation_euler = (mh['b'] - .06 * math.sin(f * .03) - .08 * k, 0, .03 * math.sin(f * .04)); camera(mix((.95, -1.15, 1.75), (.62, -1.75, 1.82), k), (-.06, 1.2, 1.18), 31, (0, .7, 1.4), 3.2, f)
        else:
            up = ease(30, 46, f); mh.rotation_euler = (mh['b'] + .50 * back(up, .8), .05 * math.sin(f * .07), -.45 * up); wh.rotation_euler = (-.10 - .12 * ease(60, 72, f), 0, .05 * math.sin(f * .06)); w.rotation_euler = (0, 0, math.pi * .87 + .02 * math.sin(f * .05)); camera(mix((-.62, -1.55, 1.62), (-.40, -1.02, 1.55), k), (.34, 1.4, 1.24), 27, (0, .75, 1.4), 3.4, f)
elif SHOT == 'O':
    world((.005, .008, .015)); bench = box((0, 0, -.06), (5, 4, .1), mat('bench', (.040, .042, .046), (.085, .085, .088), .32, 7, .15, metal=.7)); RUB = mat('rubber', (.018, .017, .016), (.034, .030, .027), .42, 18, .10, coat=.25)
    # frost: a second colour that grows over the seal
    nt = RUB.node_tree; n, l = nt.nodes, nt.links; b = n['Principled BSDF']; no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .75; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], no.inputs['Vector']); FRO = n.new('ShaderNodeMapRange'); l.new(no.outputs['Fac'], FRO.inputs['Value']); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(FRO.outputs[0], mx.inputs[0]); old = b.inputs['Base Color'].links[0].from_socket; l.new(old, mx.inputs[6]); mx.inputs[7].default_value = (.55, .70, .84, 1); l.new(mx.outputs[2], b.inputs['Base Color'])
    NU, NV, R, r = 220, 28, .52, .082; U, V = [a.ravel() for a in np.meshgrid(np.linspace(0, 2 * np.pi, NU, False), np.linspace(0, 2 * np.pi, NV, False), indexing='ij')]; ring = obj('ring', np.zeros((NU * NV, 3)), [(i * NV + j, ((i + 1) % NU) * NV + j, ((i + 1) % NU) * NV + (j + 1) % NV, i * NV + (j + 1) % NV) for i in range(NU) for j in range(NV)], RUB)
    ZC = .62
    def seal(sq):   # squeezed from above at the top of the standing ring
        a = U; H = R * np.sin(a) + r * np.cos(V) * np.sin(a); X = (R + r * np.cos(V)) * np.cos(a); lim = .60 - .27 * sq; hi = np.maximum(0, H); H = np.where(H > 0, lim * np.tanh(hi / lim * 1.0) * (1 if sq < .02 else 1) * 1.0 + (1 - min(1, abs(sq) * 6)) * (hi - lim * np.tanh(hi / lim)), H); X = X * (1 + .16 * sq * np.exp(-((H - .12) / .3) ** 2)); q = np.c_[X, r * np.sin(V) * (1 + .15 * sq), ZC + H]; ring.data.vertices.foreach_set('co', q.astype('f').ravel()); ring.data.update()
    post = [cyl((.86, .05, 0), (.86, .05, 1.62), .045, STEEL, bev=.005), cyl((-.0, .05, 1.52), (.9, .05, 1.52), .04, STEEL)]; screw = empty((0, .0, 1.4)); s1 = [cyl((0, 0, 1.16), (0, 0, 1.72), .028, STEEL), cyl((0, 0, 1.12), (0, 0, 1.17), .10, STEEL, bev=.01), cyl((-.17, 0, 1.70), (.17, 0, 1.70), .016, STEEL)]; [parent(o, screw) for o in s1]
    box((0, .1, .02), (.62, .5, .07), STEEL, .02); warm = light('AREA', (-1.3, .5, 1.5), (0, 0, .6), (1, .52, .20), 45, .5); cold = light('AREA', (1.5, -.9, 1.7), (0, 0, .6), (.45, .68, 1), 20, .6); fire = light('POINT', (0, .55, .6), (0, 0, .6), (1, .38, .08), 0, .15); back_ = light('AREA', (.3, 2.0, 1.9), (0, 0, .7), (.5, .7, 1), 40, .8); mv, _ = swarm(260, (-1.4, -1.0, 0), (1.4, 1.6, 2.0), .0045, SNOWM)
    # fire seen through the ring: a card whose colours are computed per vertex every frame (additive, so its edges melt away)
    fx, fz = 84, 120; GX, GZ = np.meshgrid(np.linspace(-1, 1, fx), np.linspace(0, 1, fz)); GX, GZ = GX.ravel(), GZ.ravel(); fm = bpy.data.materials.new('fire'); fm.use_nodes = True; n, l = fm.node_tree.nodes, fm.node_tree.links; n.clear(); ou = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs[1].default_value = 1.7; tr = n.new('ShaderNodeBsdfTransparent'); ad = n.new('ShaderNodeAddShader'); vc = n.new('ShaderNodeVertexColor'); vc.layer_name = 'c'; l.new(vc.outputs['Color'], em.inputs[0]); l.new(em.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ou.inputs[0])
    FC = obj('fire', np.c_[GX * .50, GX * 0 + .25, .14 + GZ * 1.05], [(j * fx + i, j * fx + i + 1, (j + 1) * fx + i + 1, (j + 1) * fx + i) for j in range(fz - 1) for i in range(fx - 1)], fm); FC.visible_shadow = False; fca = FC.data.color_attributes.new('c', 'FLOAT_COLOR', 'POINT')
    def flame(f, a):
        t = f / 30; w = GX + .15 * np.sin(GZ * 4.5 - t * 9 + GX) * GZ + .04 * np.sin(GZ * 11 - t * 15 + GX * 3) * GZ + .05 * np.sin(GZ * 29 - t * 23 + GX * 6); H = .34 + .26 * np.abs(np.sin(w * 4.3 + .6 * np.sin(t * 3))) + .16 * np.sin(w * 9 + t * 4) + .14 * (1 - w * w)
        h = np.clip((H * 1.15 - GZ) / .42, 0, 1) * np.clip((.98 - np.abs(w)) / .35, 0, 1) * np.clip(GZ / .05, 0, 1) * (.75 + .25 * np.sin(w * 21 + GZ * 12 - t * 19)); h = h * a; fca.data.foreach_set('color', np.c_[h ** .8, .40 * h ** 1.9, .07 * h ** 3.6, h * 0 + 1].astype('f').ravel()); FC.data.update()
    c0, c1 = ws(3, 9) - ws(3, 0), ws(3, 15) - ws(3, 0)
    for o in (warm, cold, back_): o.visible_glossy = True
    def pose(f, n):
        co = ease(c0 - 6, c1, f); FRO.inputs['From Min'].default_value = .85 - .47 * co; FRO.inputs['From Max'].default_value = 1.0 - .40 * co; P(RUB)['Roughness'].default_value = .4 + .4 * co
        # warm: squeezed and springs straight back; frozen: squeezed and stays dented
        t1 = back(ease(14, 30, f)) * (1 - ease(44, 50, f)); sp = math.exp(-max(0, f - 50) / 9) * math.sin(max(0, f - 50) * .9) * (.12 if f > 50 else 0); a, bq = c0 + 8, c1 - 12; t2 = back(ease(a, a + 16, f)); sq = max(0, t1) - sp + (t2 if f < bq + 8 else 1 - .10 * ease(bq + 8, bq + 40, f)); seal(sq); sd = (t1 if f < 60 else t2 * (1 - ease(bq, bq + 10, f))); screw.location = (0, 0, 1.4 + .15 - .42 * max(0, sd) * 1.0); screw.rotation_euler = (0, 0, 5 * sd)
        fl = (1 - co); fire.data.energy = 60 * fl * (.85 + .15 * math.sin(f * .9) + .1 * math.sin(f * 2.1)); warm.data.energy = 45 * fl + 2; cold.data.energy = 16 + 50 * co; back_.data.energy = 25 + 45 * co
        flame(f, fl)
        mv(np.array((.004 * f, 0, -.006 * f))); k = ease(-10, n, f); camera(mix((-.62, -2.9, 1.05), (.25, -2.6, 1.10), k), mix((.04, 0, .84), (.03, 0, .84), k), 32, (0, -.05, .95), 2.8, f)
elif SHOT == 'I':
    world((.012, .026, .052)); PIPE = mat('pipe', (.20, .19, .18), (.32, .22, .15), .5, 8, .3, metal=.5); ICE = mat('ice', (.62, .80, .92), None, .12, 7, .35, coat=1, trans=.45); FRO = mat('fro', (.55, .66, .74), (.75, .84, .9), .5, 16, .6)
    for z in (0, 1.15, 2.3):
        for y in (0, 1.1, 2.2): cyl((-2.2, y, z), (2.2, y, z), .05, PIPE)
        for x in (-1.5, 0, 1.5): cyl((x, -.1, z), (x, 2.4, z), .045, PIPE)
        [box((x, 1.1, z + .06), (.035, 2.4, .05), PIPE, 0) for x in np.arange(-2.1, 2.2, .14)]
    for x in (-1.5, 1.5):
        for y in (0, 2.2): cyl((x, y, -1), (x, y, 4), .075, PIPE)
    for z in (.5, .85, 1.65, 2.0): cyl((-2.2, 0, z), (2.2, 0, z), .024, PIPE)
    g = np.random.default_rng(8)
    for z in (0, .5, .85, 1.15, 1.65, 2.0, 2.3):
        for x in np.arange(-1.7, 1.7, .062):
            L = abs(g.normal(0, .15)) + .03; x += g.uniform(-.02, .02); y = g.uniform(-.02, .02); cyl((x, y, z), (x + g.uniform(-.01, .01), y, z - L), .012 + .05 * L, ICE, .0012, 9)
        o = cyl((-2.2, 0, z + .012), (2.2, 0, z + .012), .042 if z in (.5, .85, 1.65, 2.0) else .062, FRO, n=20)
    WH = mat('white', (.70, .70, .68), (.76, .76, .74), .45, 3, .05); ORG = mat('orange', (.42, .16, .055), (.52, .22, .08), .85, 20, .4); cyl((-.55, 9, -5), (-.55, 9, 5.5), .75, WH, n=64); cyl((-.55, 9, 5.5), (-.55, 9, 7), .75, WH, .05, 64); cyl((1.1, 10.2, -5), (1.1, 10.2, 5.5), 1.5, ORG, n=64); ball((1.1, 10.2, 5.5), (1.5, 1.5, 2.4), ORG); [cyl((-.55, 9, z), (-.55, 9, z + .1), .775, BLACK, n=64) for z in (-1.4, 1.2, 3.8)]
    s1 = light('SPOT', (-6, 2, -3), (0, 9.5, 2), (.85, .93, 1), 5200, .4, 50); s2 = light('SPOT', (6, 3, -2), (.6, 9.5, 3), (1, .85, .65), 2600, .4, 50); light('AREA', (-2.4, -1.4, 3), (0, 0, 1), (.50, .72, 1), 130, .7); light('AREA', (2.4, 1.6, .2), (0, 0, 1), (1, .62, .32), 60, .5); mv, _ = swarm(320, (-2, -1.6, -.4), (2, 3, 3.2), .005, SNOWM); b1 = beam((.6, .78, 1), .10, 11, 2.2, .12); aim(b1, (-3.6, 5.5, -3), (-.2, 10, 6)); DR = [ball((x, -.01, 1), (.0035, .0035, .0055), ICE) for x in (-.42, .10, .50)]
    def pose(f, n):
        mv(np.array((.022 * f, .0, -.010 * f))); k = ease(-20, n, f)
        for i, o in enumerate(DR): t = ((f + i * 17) % 48) / 30; o.location.z = 1.42 - .15 * i - 4.9 * t * t; o.hide_render = t > .8
        b1.rotation_quaternion = (Vector((-.2 + .5 * math.sin(f * .02), 10, 6)) - Vector((-3.6, 5.5, -3))).to_track_quat('-Z', 'Y'); camera(mix((-.55, -1.75, .92), (.18, -1.35, 1.30), k), mix((-.05, .6, 1.25), (.05, .6, 1.52), k), 26, (0, 0, 1.4), 4, f, 1.6)
elif SHOT == 'M':
    world((.008, .013, .024)); box((0, 1, -.05), (8, 9, .1), mat('carpet', (.030, .034, .045), (.045, .05, .062), 1, 60, .5)); box((0, 4.4, 1.5), (8, .1, 3.4), WALL); box((0, 1.6, 3.12), (8, 6, .1), WALL); [box((x, 4.33, 1.55), (.05, .04, 2.2), BLACK) for x in np.arange(-1.6, 1.61, .10)]; box((0, 4.36, 1.55), (3.3, .02, 2.2), mat('blind', (0, 0, 0), None, .5, 5, 0, emit=(.10, .19, .36), power=1), 0)
    T = cyl((0, 0, .70), (0, 0, .755), 1, WOOD, n=96, bev=.012); T.scale = (.95, 1.75, 1); T.location = (0, 1.2, .7275); cyl((0, 1.2, 0), (0, 1.2, .7), .22, BLACK)
    SH2 = mat('su3', (.045, .045, .050), (.06, .06, .066), .85, 40, .2, sheen=.4); A = ((.17, .58, .81), (-.17, .58, .81)), ((.34, .28, .86), (-.34, .28, .86)); B = ((.05, .55, .81), (-.06, .57, .84)), ((.35, .27, .85), (-.33, .30, .85)); C = ((.09, .34, 1.30), (-.17, .58, .81)), ((.30, .36, .92), (-.34, .28, .86))
    who = [((-1.38, .55, 0), -math.pi / 2, SUIT, HAIRM, A), ((-1.36, 1.50, 0), -math.pi / 2 - .1, SUITB, GREY, C), ((1.38, .55, 0), math.pi / 2, SUITB, HAIRM, B), ((1.36, 1.50, 0), math.pi / 2 + .1, SUIT, HAIRM, A), ((0, 3.38, 0), math.pi, SH2, GREY, B)]; MEN = [person(l, t, s, SKIN, h, *q, bow=.05, headbow=.16, shirt=SHIRT) for l, t, s, h, q in who]
    for l, t, *_ in who: d = Vector((math.sin(t), -math.cos(t), 0)); q = Vector(l) + d * .20; box((q.x, q.y, .85), (.46, .06, .62), BLACK, .03, (0, 0, t)); box((l[0], l[1], .58), (.48, .48, .08), BLACK, .03, (0, 0, t))
    g = np.random.default_rng(2); [box((x, y, .758 + .002 * i), (.21, .28, .002), PAPER, 0, (0, 0, g.uniform(-.5, .5))) for i, (x, y) in enumerate([(-.62, .55), (-.58, 1.5), (.62, .6), (.58, 1.48), (0, 2.45), (-.35, .15), (.40, .2)])]
    [cyl((x, y, .756), (x, y, .85), .036, mat('cup', (.6, .58, .52), None, .5, 5, 0), .042) for x, y in ((-.42, .92), (.45, 1.0), (.28, 2.3))]
    SP = [box((0, 1.12, .79), (.30, .25, .07), mat('spk', (.09, .088, .080), None, .45, 20, .1), .018)] + [box((x, 1.12 + dy, .8265), (.007, .012, .006), BLACK, 0) for x in np.arange(-.12, .03, .014) for dy in np.arange(-.09, .1, .022)]; RED = mat('red', (.3, 0, 0), None, .4, 5, 0, emit=(1, .03, .01), power=20); LED = ball((.10, 1.05, .829), (.013, .013, .008), RED); [box((.075 + .033 * i, 1.12 + .034 * j, .829), (.022, .020, .010), PAPER, .003) for i in range(2) for j in range(3)]; rl = light('POINT', (.10, 1.04, .88), (0, 0, 0), (1, .05, .02), 1, .02)
    LP = lamp(0, 1.25, 2.02, 1.2); LP.children[3].data.energy = 260; light('AREA', (0, 4.0, 2.4), (0, 1, .9), (.40, .60, 1), 60, 1.6); light('AREA', (-2.6, -1.4, 2.4), (0, 1, 1), (.4, .55, .9), 16, 1.5); mv, _ = swarm(70, (-1.3, -.4, .8), (1.3, 2.8, 2.0), .0028, mat('dust', (1, .8, .5), None, 1, 5, 0, emit=(1, .75, .45), power=1.2))
    q0 = ws(4, 0); talk, end_ = ws(4, 11) - q0, ws(5, 0) - q0
    def pose(f, n):
        # 0..end_: the call (camera pushes to the speakerphone while the manager's voice comes out of it); later frames: the quiet afterwards
        on = talk - 4 <= f < end_ - 6; v = (.55 + .45 * math.sin(f * 1.7) * math.sin(f * .63)) if on else .12; P(RED)['Emission Strength'].default_value = 4 + 40 * v; rl.data.energy = .4 + 5 * v
        LP.rotation_euler = (.018 * math.sin(f * .05), .022 * math.sin(f * .043 + 1), 0); mv(np.array((.0016 * f, .001 * f, .0009 * f))); jolt = back(ease(talk, talk + 9, f), 2.5)
        for i, (b_, h) in enumerate(MEN):
            far = f > end_ + 8; b_.scale = (1, 1, 1 + .004 * math.sin(f * .08 + i * 1.7)); side = [0, 0, 0, 0, 0][i]
            shake = .16 * math.sin(f * .42) * ease(20, 26, f) * (1 - ease(62, 74, f)) if i in (0, 3) else 0     # two engineers shake their heads: don't launch
            hang = .22 * ease(end_ + 10, end_ + 40, f) if i in (0, 2, 3) else -.05 * ease(end_ + 10, end_ + 40, f); h.rotation_euler = (h['b'] - .10 * jolt * (.7 + .3 * math.sin(i * 2)) - hang + .02 * math.sin(f * .05 + i), .02 * math.sin(f * .04 + 2 * i), shake + .04 * math.sin(f * .033 + i * 2)); b_.location.z = -.004 + .004 * math.sin(f * .07 + i)
        if f < end_: k, k2 = ease(-10, talk, f), ease(talk - 8, talk + 26, f); camera(mix(mix((.25, -2.7, 1.95), (.12, -2.15, 1.75), k), (.10, -.12, 1.28), k2), mix(mix((0, 1.4, .98), (0, 1.35, 1.0), k), (.0, 1.35, .90), k2), 27, mix((0, 1.1, .85), (0, 1.1, .85), k2), 3.2, f)
        else: k = ease(end_, n, f); camera(mix((-.35, -1.35, 1.22), (.35, -1.0, 1.25), k), (0, 2.2, 1.12), 31, (0, 3.3, 1.3), 3.2, f)
elif SHOT == 'P':
    world((.010, .016, .026)); SEAT = mat('seat', (.050, .060, .085), (.075, .088, .115), .9, 30, .4, sheen=.4); PACK = mat('pack', (.060, .115, .062), (.085, .150, .085), .5, 12, .2, coat=.2); STRAP = mat('strap', (.12, .12, .11), (.18, .18, .16), .95, 60, .5); GLV = mat('glove', (.105, .165, .26), (.14, .21, .32), .85, 45, .45, sheen=.5); PAN = mat('panel', (.075, .080, .085), (.10, .105, .11), .5, 10, .1); YEL = mat('yel', (.70, .50, .03), None, .5, 5, 0)
    box((0, .55, 1), (5, .1, 4), PAN); g = np.random.default_rng(5)
    for x in np.arange(-1.5, 1.6, .19):
        for z in np.arange(-.4, 2.6, .17):
            if g.random() < .55: q = g.random(); (cyl((x, .50, z), (x, .44, z), .014, STEEL, n=12) if q < .6 else box((x, .48, z), (.09, .03, .06), BLACK, .006))
    TG, LD, PZ = [], [], (1.72, 1.02, .32)
    for i, z in enumerate(PZ):
        x = (-.10, .14, -.04)[i]; box((x, .30, z), (1.15, .22, .60), SEAT, .06); box((x - .05, .12, z), (.62, .16, .40), PACK, .05); [box((x - .05 + s * .18, .035, z), (.05, .012, .42), STRAP, .003) for s in (-1, 1)]; cyl((x - .24, .06, z - .12), (x - .24, .06, z + .12), .07, PACK, bev=.02); box((x + .10, .025, z), (.15, .03, .20), STEEL, .008); box((x + .10, .007, z + .075), (.13, .006, .022), YEL, 0)
        e = empty((x + .10, .008, z - .01)); t = [cyl((x + .10, .01, z - .01), (x + .10, -.075, z - .01), .010, STEEL, .008), ball((x + .10, -.078, z - .01), .0165, STEEL)]; [parent(o, e) for o in t]; TG.append((e, x + .10, z - .01)); m = mat(f'led{i}', (.02, .05, .02), None, .3, 5, 0, emit=(.10, 1, .30), power=.02); ball((x + .10, .006, z - .075), .012, m); lp = light('POINT', (x + .10, -.04, z - .075), (0, 0, 0), (.15, 1, .35), 0, .02); LD.append((m, lp)); [cyl((x + .27, .10, z - .1), (x + .27 + .22, .16, z + .16), .022, BLACK)]
    def glove(Q):   # index finger points along -... : local +y forward, palm down
        d = su(cap(Q, (0, -.62, -.12), (0, -.16, -.015), .068, .052), ell(Q, (0, -.045, 0), (.050, .075, .032)), .03); d = np.minimum(d, L2(np.stack([Q[..., 0] / 1.0, (Q[..., 1] + .17) * 2.2, (Q[..., 2] + .018)], -1)) - .066)
        d = su(d, cap(Q, (.022, .02, .004), (.024, .078, .008), .0175, .016), .012); d = su(d, cap(Q, (.024, .078, .008), (.019, .160, -.002), .016, .0125), .006)
        for x, c in ((.0, 1), (-.022, 1.0), (-.042, .92)): d = su(d, cap(Q, (x, .02, 0), (x - .002, .062 * c, -.006), .017, .016), .010); d = su(d, cap(Q, (x - .002, .062 * c, -.006), (x, .050 * c, -.045), .016, .014), .006)
        return su(d, cap(Q, (.045, -.03, -.01), (.040, .045, -.034), .018, .014), .012)
    hg = empty(); go = sdf(glove, (-.13, -.7, -.22), (.13, .19, .1), .0055, GLV); parent(go, hg); key = light('AREA', (-1.1, -1.5, 2.2), (0, 0, 1), (.62, .78, 1), 26, .5); emg = light('AREA', (1.5, -.8, .4), (0, 0, 1), (1, .16, .06), 14, .4); mv, _ = swarm(90, (-.9, -.9, -.2), (.9, 0, 2.3), .0022, mat('dust', (1, 1, 1), None, 1, 5, 0, emit=(.7, .85, 1), power=1))
    q0 = ws(10, 0); FLIP = [ws(10, 1) - q0 + 4, ws(10, 7) - q0 + 4, ws(10, 25) - q0 + 10]
    def pose(f, n):
        emg.data.energy = 8 + 12 * max(0, math.sin(f * .21)) ** 2; key.data.energy = 46 + 8 * math.sin(f * .3) * math.sin(f * .07); mv(np.array((.002 * math.sin(f * .02) * 30, .0008 * f, .0022 * f)))
        i = 0 if f < FLIP[0] + 16 else 1 if f < FLIP[1] + 22 else 2; a = [-40, FLIP[0] + 16, FLIP[1] + 22][i]
        for j, (e, x, z) in enumerate(TG): t = back(ease(FLIP[j], FLIP[j] + 5, f), 3) if f > FLIP[j] else 0; e.rotation_euler = (.62 - 1.24 * t, 0, 0); m, lp = LD[j]; on = f > FLIP[j] + 3; P(m)['Emission Strength'].default_value = 9 if on else .02; lp.data.energy = .28 if on else 0
        e, x, z = TG[i]; g0 = FLIP[i]; r = ease(g0 - (13 if i < 2 else 46), g0 - 2, f); up = ease(g0, g0 + 5, f); aw = ease(g0 + 9, g0 + 24, f); tr = .010 * (1 - up) * math.sin(f * .8) * (1 if i == 2 else .4)   # the last one trembles on the way
        hg.location = Vector(mix((x + .34, -.62, z - .38), (x - .016, -.232, z - .052), r)) + Vector((tr, 0, tr * .7 + .085 * up)) + Vector((.10, -.26, -.10)) * aw; hg.rotation_euler = (.12 + .10 * up, 0, .34 * (1 - r) + .06)
        yz = [PZ[0], PZ[1], PZ[2]]; prev = max(0, i - 1); k = ease(a, a + 16, f) if i else 1; z = yz[prev] + (yz[i] - yz[prev]) * k; pu = ease(FLIP[2] - 60, FLIP[2] + 10, f) if i == 2 else 0; camera((-.34 + .12 * pu, -1.42 + .30 * pu, z + .26), (.05, .0, z + .0), 33, (.06, -.05, z), 3.4, f, 1.8)
elif SHOT == 'U':
    world((.004, .020, .030)); nx = 160; X, Y = [a.ravel() for a in np.meshgrid(np.linspace(-9, 9, nx), np.linspace(-3, 17, nx))]; hz = lambda x, y: .16 * np.sin(x * .9 + 1) * np.cos(y * .7) + .05 * np.sin(x * 3.1 + y * 2) + .02 * np.sin(y * 9 + 2 * np.sin(x * 2)); obj('sand', np.c_[X, Y, hz(X, Y)], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(nx - 1) for i in range(nx - 1)], mat('sand', (.12, .12, .095), (.20, .19, .15), .95, 14, .6))
    PL = mat('plate', (.17, .18, .18), (.28, .25, .20), .6, 5, .5); TILE = mat('tile', (.014, .015, .016), (.035, .038, .036), .7, 9, .3); g = np.random.default_rng(11)
    def plate(c, w, h, bend, rot, m2):   # curved, torn hull panel with tile grid
        n1, n2 = 30, 22; u, v = np.meshgrid(np.linspace(-1, 1, n1), np.linspace(-1, 1, n2)); ed = 1 + .10 * np.sin(v * 9 + c[0]) + .06 * np.sin(v * 23); x = u * w * np.where(u > 0, ed, 1); z = v * h * np.where(v > 0, 1 + .12 * np.sin(u * 8 + 2) + .05 * np.sin(u * 27), 1); y = bend * (u ** 2) + .03 * np.sin(u * 5 + v * 4); o = obj('plate', np.c_[x.ravel(), y.ravel(), z.ravel()], [(j * n1 + i, j * n1 + i + 1, (j + 1) * n1 + i + 1, (j + 1) * n1 + i) for j in range(n2 - 1) for i in range(n1 - 1) if g.random() > .02], m2); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; o.location = c; o.rotation_euler = rot; return o
    plate((-.6, 5.2, .75), 1.5, 1.0, -.55, (.35, .25, .2), PL); plate((1.5, 6.4, .55), 1.1, .8, .4, (-.5, -.3, -.5), TILE); plate((-2.2, 7.2, .4), 1.0, .8, .3, (.9, .1, .6), TILE); plate((.9, 3.6, .16), .5, .4, .1, (1.35, .2, .3), PL)
    for k in range(9): x, y = g.uniform(-2.6, 2.6), g.uniform(3.2, 7.5); a = g.uniform(0, 3); cyl((x, y, .05), (x + 1.0 * math.cos(a), y + .8 * math.sin(a), .1 + g.uniform(0, .8)), .03, PL)
    [cyl((-1.7 + .42 * i, 5.55, .1), (-1.55 + .42 * i, 5.0 + .1 * i, 1.75 - .12 * i), .035, PL) for i in range(5)]
    NEO = mat('neo', (.010, .012, .016), (.022, .026, .032), .5, 20, .2, coat=.2); TANK = mat('tank', (.50, .38, .06), (.60, .46, .10), .4, 6, .1, metal=.4)
    def diver(loc, yaw, s):
        r = empty(); d0 = lambda Q: su(su(su(cap(Q, (0, -.25, 0), (0, .28, .02), .15, .19), ell(Q, (0, .55, .05), (.105, .125, .12)), .06), cap(Q, (.2, .25, 0), (.24, .62, -.10), .065, .045), .05), su(cap(Q, (-.2, .25, 0), (-.30, .10, -.20), .065, .05), cap(Q, (-.30, .10, -.20), (-.18, .42, -.24), .05, .04), .03), .04)
        ps = [sdf(d0, (-.5, -.6, -.45), (.5, .85, .35), .02, NEO), cyl((-.075, -.28, .25), (-.075, .26, .25), .072, TANK, bev=.03), cyl((.075, -.28, .25), (.075, .26, .25), .072, TANK, bev=.03)]; legs = []
        for q in (-1, 1): e = empty((q * .09, -.32, 0)); lg = sdf(lambda Q, q=q: su(cap(Q, (q * .09, -.30, 0), (q * .11, -.72, -.02), .095, .07), cap(Q, (q * .11, -.72, -.02), (q * .11, -1.12, .0), .066, .045), .04), (q * .1 - .2, -1.25, -.2), (q * .1 + .2, -.1, .2), .02, NEO); fn = box((q * .12, -1.38, 0), (.20, .52, .02), NEO, .008); parent(lg, e); parent(fn, e); parent(e, r); legs.append(e)
        for o in ps: parent(o, r)
        t = empty((.24, .68, -.10)); parent(t, r); ln = light('SPOT', (0, 0, 0), (0, 0, -1), (.72, .95, 1), 260, .04, 26, .5); ln.parent = t; bm = beam((.42, .82, .90), .26, 5.2, 1.05, .05); bm.parent = t; r.location = loc; r.rotation_euler = (0, 0, yaw); r.scale = (s,) * 3; return r, t, legs
    D1 = diver((1.15, 1.9, 2.15), .35, .92); D2 = diver((-2.3, 6.8, 3.0), -.5, .92); sunl = light('AREA', (0, 5, 9), (0, 5, 0), (.12, .55, .68), 420, 6); mv, _ = swarm(900, (-3, -1.5, 0), (3, 8, 4.4), .0065, mat('msnow', (.5, .7, .7), None, 1, 5, 0, emit=(.32, .62, .66), power=.8)); BUB = [ball((0, 0, 0), .012 + .010 * (i % 3), mat('bub', (.6, .9, .95), None, .05, 5, 0, coat=1, emit=(.3, .6, .65), power=.6)) for i in range(16)]
    # murk: depth fog added on every material
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith('beam'): continue
        n, l = m.node_tree.nodes, m.node_tree.links; o = next(q for q in n if q.type == 'OUTPUT_MATERIAL'); s0 = o.inputs[0].links[0].from_socket; cd = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 1.5; mr.inputs['From Max'].default_value = 12.5; mr.inputs['To Max'].default_value = .97; em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (.004, .034, .046, 1); ms = n.new('ShaderNodeMixShader'); l.new(cd.outputs['View Distance'], mr.inputs[0]); l.new(mr.outputs[0], ms.inputs[0]); l.new(s0, ms.inputs[1]); l.new(em.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], o.inputs[0])
    world((.004, .034, .046))
    def pose(f, n):
        k = ease(-20, n, f); mv(np.array((.0035 * f, .002 * f, -.0030 * f)))
        for i, (r, t, legs) in enumerate((D1, D2)):
            r.location = Vector([(1.15, 1.9, 2.15), (-2.3, 6.8, 3.0)][i]) + Vector((-.0035 * f * (1 if i == 0 else -1), .0040 * f * (1 if i == 0 else -.4), .04 * math.sin(f * .05 + i))); r.rotation_euler = (-.32 + .04 * math.sin(f * .06), .06 * math.sin(f * .045 + i), [.35, -2.4][i] + .05 * math.sin(f * .03)); [setattr(e, 'rotation_euler', (.30 * math.sin(f * .13 + q * math.pi + i), 0, 0)) for q, e in enumerate(legs)]; bpy.context.view_layer.update(); loc = r.matrix_world @ Vector((.24, .72, -.10)); tgt = Vector((-.75 + .75 * math.sin(f * .028 + .4), 5.2, .7 + .2 * math.sin(f * .041))) if i == 0 else Vector((.6 + 1.0 * math.sin(f * .025), 5.6, .3)); M = (tgt - loc).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); M.translation = loc; t.matrix_world = M
        for i, o in enumerate(BUB): a = ((f * .011 + i / 16) % 1); o.location = D1[0].location + Vector((-.1 + .10 * math.sin(i * 3 + a * 9), .45 + .06 * math.cos(i * 5), .2 + 2.4 * a))
        camera(mix((.25, -2.0, 1.45), (-.05, -.8, 1.30), k), mix((.0, 5, 1.45), (-.15, 5, 1.10), k), 25, (0, 4.4, 1), 6, f, 2.5)
# ---------- render ----------
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SCALE; sc.render.use_persistent_data = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .8
N = int(os.environ['LEN']); os.makedirs(OUT, exist_ok=True)
frames = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(F0, F1 + 1, STEP)
for f in frames:
    p = f'{OUT}/{SHOT}{f:04d}.png'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    pose(f, N); sc.render.filepath = p; bpy.ops.render.render(write_still=True)

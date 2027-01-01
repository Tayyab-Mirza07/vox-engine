"""Khaufzada cartoon look: ink outlines and real lamps in Blender/Cycles on the CPU (own code, no downloaded models).
Every colour is an emission computed from the surface normal (two flat tones + a cold rim), so a frame needs few samples and never gets noisy.
Ink lines = the same mesh pushed out along its normals, of which only the far side is drawn."""
import bpy, math, numpy as np
MATS, TRACK = {}, []      # materials are shared; TRACK lists every new mesh object (the film hides and shows face parts with it)
def memo(fn):
    def g(*a, **k):
        q = (fn.__name__, tuple(tuple(x) if hasattr(x, '__len__') and not isinstance(x, str) else x for x in a), tuple(sorted((x, tuple(y) if hasattr(y, '__len__') else y) for x, y in k.items())))
        if q not in MATS: MATS[q] = fn(*a, **k)
        return MATS[q]
    return g
from skimage.measure import marching_cubes
from mathutils import Vector
S_, C_ = math.sin, math.cos
# ---------- distance shapes ----------
def ell(Q, c, r): q = (Q - np.array(c)) / np.array(r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
def cap(Q, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb; d = b - a; t = np.clip(((Q - a) @ d) / max(1e-9, d @ d), 0, 1); return np.linalg.norm(Q - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def rbox(Q, c, h, r): q = np.abs(Q - np.array(c)) - np.array(h) + r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def poly(Q, P, r, k=.01):      # a smooth tube through points; r = number or one radius per point
    R = r if hasattr(r, '__len__') else [r] * len(P); d = cap(Q, P[0], P[1], R[0], R[1])
    for i in range(1, len(P) - 1): d = su(d, cap(Q, P[i], P[i + 1], R[i], R[i + 1]), k)
    return d
# ---------- materials ----------
KEY, RIM = Vector((-.45, -.75, .55)).normalized(), Vector((.75, .45, .45)).normalized()
@memo
def toon(name, c, rim=0, rough=.62, wet=0., dirt=.45, grey=.22, **_):
    """a surface that only shows what real lamps give it: everything else stays black (the horror look). Old light arguments are ignored."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], o.inputs[0])
    c = np.array(c, float); g = c.mean(); c = c * (1 - grey) + g * grey; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 16; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .68; l.new(tc.outputs['Object'], t.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (*(c * (1 - dirt)), 1); r.color_ramp.elements[1].color = (*c, 1); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .25; b.inputs['Coat Weight'].default_value = wet; b.inputs['Coat Roughness'].default_value = .12; return m
def lit(name, c, rough=.35, coat=0.): return toon(name, c, rough=rough, wet=coat, dirt=0, grey=0)
@memo
def flat(name, c, k=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = k; l.new(e.outputs[0], o.inputs[0]); return m
INK = None
def ink():
    global INK
    if INK is None:
        INK = bpy.data.materials.new('ink'); INK.use_nodes = True; n, l = INK.node_tree.nodes, INK.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeNewGeometry'); x = n.new('ShaderNodeMixShader')
        t = n.new('ShaderNodeBsdfTransparent'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (.0006, .0005, .0009, 1); l.new(g.outputs['Backfacing'], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(e.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0])
    return INK
# ---------- meshes ----------
def add(v, f, m, parent=None, line=.0032):
    def mk(vv, mm, flip=False):
        me = bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in vv], [], [tuple(int(i) for i in q) for q in f]); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mm); o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.parent = parent; TRACK.append(o); return o
    o = mk(v, m)
    if line:
        N = np.empty(len(v) * 3, 'f4'); o.data.vertices.foreach_get('normal', N); h = mk(np.asarray(v) + N.reshape(-1, 3) * line, ink()); h.visible_shadow = h.visible_diffuse = False; o['hull'] = h.name
    return o
def sdf(fn, lo, hi, h, m, parent=None, line=.0032):
    ax = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; Q = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = fn(Q)
    if D.min() >= 0 or D.max() <= 0: return None      # nothing there (a mouth that is almost shut)
    v, f, _, _ = marching_cubes(D, 0, spacing=(h,) * 3); v = v + np.array(lo); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; f = f if np.einsum('ij,ij->', a, np.cross(b, c)) > 0 else f[:, ::-1]; return add(v, f, m, parent, line)
def empty(p=(0, 0, 0), parent=None, r=(0, 0, 0)): o = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = r; o.parent = parent; return o
def box(c, h, m, r=.02, parent=None, line=.004, res=None): s = res or max(.006, max(h) / 34); return sdf(lambda Q: rbox(Q, c, h, r), np.array(c) - np.array(h) - .02, np.array(c) + np.array(h) + .02, s, m, parent, line)
def quad(p, m): me = bpy.data.meshes.new('q'); me.from_pydata(p, [], [(0, 1, 2, 3)]); me.materials.append(m); o = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(o); return o
def dot2(c, r, m, n=24): me = bpy.data.meshes.new('d'); me.from_pydata([(c[0] + r * C_(a), c[1], c[2] + r * S_(a)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)], [], [tuple(range(n))]); me.materials.append(m); o = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o); return o
# ---------- faces ----------
class Face:
    """a cartoon head around its own origin, looking towards -y. skull = distance function; parts sit on the surface found with .y(x, z)"""
    def __init__(s, skull, skin, parent, blush=None):
        s.fn, s.m, s.p, s.skin = skull, skin, parent, skin; sdf(skull, (-.17, -.19, -.22), (.17, .17, .19), .0042, skin, parent)
    def y(s, x, z):
        t = np.linspace(-.19, 0, 380); d = s.fn(np.stack([np.full_like(t, x), t, np.full_like(t, z)], -1)); i = np.argmax(d < 0); return float(t[i])
    def eye(s, x, z, rx, rz, gaze=(0, 0), lid=0., low=0., iris=(.16, .07, .03), ir=.60, white=(.98, .97, .94), lash=None, tilt=0., lidm=None, pu=.55, hl=.35):
        y = s.y(x, z) + .012; W = lit('w', white, .2, .8); ry = .020; L = lambda Q, k=0.: ell(Q, (x, y, z), (rx + k, ry + k, rz + k)); sdf(L, (x - .06, y - .04, z - .06), (x + .06, y + .04, z + .06), .0016, W, s.p, .0016)
        r = rx * ir; cx, cz = x + gaze[0] * (rx - r * .75), z + gaze[1] * (rz - r * .75); inside = lambda Q: L(Q, .0008)
        for k, (q, col, lift) in enumerate(((1., iris, .0014), (pu, (.008, .006, .012), .0024))): sdf(lambda Q: np.maximum(np.maximum(np.hypot(Q[..., 0] - cx, Q[..., 2] - cz) - r * q, L(Q, lift)), Q[..., 1] - y), (x - .05, y - .035, z - .05), (x + .05, y + .01, z + .05), .0011, lit(f'i{k}', col, .2, .8), s.p, 0)
        if cz + r * .38 < z + rz * (1 - 2 * lid): sdf(lambda Q: ell(Q, (cx - r * .32, y - ry - .003, cz + r * .38), (r * .26, .0025, r * .30)), (cx - .03, y - .035, cz - .03), (cx + .03, y, cz + .03), .0010, flat('hl', (1, 1, 1), hl), s.p, 0)
        for amount, sg in ((lid, 1), (low, -1)):
            if amount > 0: sdf(lambda Q: np.maximum(L(Q, .0045), -sg * (Q[..., 2] - z - (Q[..., 0] - x) * tilt) + sg * 0 + rz * (1 - 2 * amount)), (x - .06, y - .04, z - .06), (x + .06, y + .04, z + .06), .0018, lidm or s.skin, s.p, .0016)
        if lash: a = np.linspace(.12, 1.75, 9) if x > 0 else np.linspace(math.pi - 1.75, math.pi - .12, 9); top = rz * (1 - 2 * lid) if lid else rz; q = [(x + (rx + .002) * C_(t), y - .012 - .006 * S_(t), z + min(top + (rx * C_(t)) * tilt, rz * S_(t)) + .002) for t in a]; o = 0 if x > 0 else -1; d = 1 if x > 0 else -1; e = q[o]; sdf(lambda Q: su(poly(Q, q, .0032, .002), cap(Q, e, (e[0] + d * .012, e[1] + .002, e[2] + .010), .0030, .0008), .003), (x - .07, y - .05, z - .06), (x + .07, y + .04, z + .07), .0016, lash, s.p, 0)
    def line(s, P, r, m, lift=.0, res=.0016, ln=0.): q = [(x, s.y(x, z) - lift, z) for x, z in P]; a = np.array(q); return sdf(lambda Q: poly(Q, q, r, .004), a.min(0) - .02, a.max(0) + .02, res, m, s.p, ln)
    def patch(s, x, z, w, h, m, lift=.0012): y = s.y(x, z); sdf(lambda Q: np.maximum((np.hypot((Q[..., 0] - x) / w, (Q[..., 2] - z) / h) - 1) * min(w, h), np.abs(s.fn(Q)) - lift), (x - w - .01, y - .02, z - h - .01), (x + w + .01, y + .07, z + h + .01), .0016, m, s.p, 0)
    def mouth(s, x, z, w, h, teeth=True, skew=0., dead=False):
        y = s.y(x, z); f = lambda Q, k=0.: np.hypot((Q[..., 0] - x) / (w + k), (Q[..., 2] - z - skew * (Q[..., 0] - x)) / (h + k)) - 1; sh = lambda Q, d: np.abs(s.fn(Q)) - d
        lo, hi = (x - w - .01, y - .012, z - h - .012), (x + w + .01, y + .035, z + h + .012); K = lambda m, g, d: sdf(lambda Q: np.maximum(g(Q) * min(w, h), sh(Q, d)), lo, hi, .0013, m, s.p, 0)
        K(lit('lip', (.03, .008, .012)), lambda Q: f(Q, .003), .0012); K(lit('in', (.10, .010, .014) if not dead else (.006, .002, .003), .6), f, .0020)
        if dead:
            for i in range(9):
                for up in (1, -1): u = (i - 4) / 4.4; tx = x + w * .80 * u; tz = z + up * h * (.93 * math.sqrt(1 - .62 * u * u) - .04); q = .0055 + .0016 * S_(i * 5.1 + up); K(lit(f'tt{i}{up}', (.36 - .04 * (i % 3), .31 - .04 * (i % 3), .20), .5), lambda Q: np.maximum(np.hypot((Q[..., 0] - tx) / q, (Q[..., 2] - tz) / (.0125 + .004 * S_(i * 3.7))) - 1, f(Q, -.001)), .0030)
            return
        if teeth: K(lit('te', (.95, .93, .88)), lambda Q: np.maximum(f(Q, -.002), (z + h * .42 - Q[..., 2]) / min(w, h)), .0027)
        K(lit('to', (.34, .07, .08)), lambda Q: np.maximum(f(Q, -.002), np.hypot((Q[..., 0] - x) / (w * .75), (Q[..., 2] - z + h * 1.05) / (h * .75)) - 1), .0025)

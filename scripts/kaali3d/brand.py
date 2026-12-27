"""Kaali Laalten (Hindi horror channel) brand art: a black hurricane lantern whose flame has a ghost's face.
usage: blender-env/bin/python scripts/kaali3d/brand.py logo|banner OUT.png WIDTH SAMPLES
Everything is built in code, no downloaded assets. The title text is added by brand.mjs."""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
from skimage.measure import marching_cubes

MODE, OUT, W, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
random.seed(5); rng = np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

def mat(name, c1, c2=None, rough=.5, metal=0, scale=8, bump=.2, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*c1, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 8
    no.inputs['Roughness'].default_value = .65; l.new(tc.outputs['Object'], no.inputs['Vector'])
    if c2:
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .52; r.color_ramp.elements[1].position = .72
        r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1)
        l.new(no.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], b.inputs['Base Color'])
    if bump:
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        l.new(no.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
def emission(name, attr=None, color=(1, 1, 1), power=1):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = power
    if attr: a = n.new('ShaderNodeVertexColor'); a.layer_name = attr; l.new(a.outputs[0], e.inputs[0])
    l.new(e.outputs[0], o.inputs[0]); return m
def obj(name, v, f, m, smooth=True, parent=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(int(i) for i in q) for q in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m); o.parent = parent; return o
def lathe(prof, n=72):
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in prof for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    return v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
def tube(name, strands, radii, m, parent=None, res=4):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = res; cu.use_fill_caps = True
    for p, r in zip(strands, radii):
        p = np.asarray(p, float); r = np.full(len(p), r) if np.isscalar(r) else np.asarray(r)
        s = cu.splines.new('POLY'); s.points.add(len(p) - 1); s.use_smooth = True
        s.points.foreach_set('co', np.c_[p, np.ones(len(p))].astype('f').ravel()); s.points.foreach_set('radius', r.astype('f'))
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); col.objects.link(o); o.parent = parent; return o
def spline(pts, n=60):
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n // (len(p) - 3), endpoint=False)[:, None]; a, b, c, d = p[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-2:-1]])
def light(kind, loc, color, power, size=.3, aim=None, parent=None):
    d = bpy.data.lights.new(kind, kind); d.color = color; d.energy = power
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new(kind, d); o.location = loc; col.objects.link(o); o.parent = parent
    o.visible_volume_scatter = kind == 'POINT'     # only the flame lights the haze
    if aim: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

BLACK = mat('black', (.006, .006, .007), (.055, .022, .010), .34, .75, 7, .35, coat=.5)
WICK = mat('brass', (.30, .15, .04), (.08, .035, .012), .3, 1, 9, .2)

# ---------- lantern (about 3.3 units tall, base at z = 0) ----------
L = bpy.data.objects.new('lantern', None); col.objects.link(L)
def turned(name, prof, m): return obj(name, *lathe(prof), m, parent=L)
turned('tank', [(0, 0), (.60, 0), (.66, .03), (.66, .08), (.62, .11), (.65, .16), (.66, .34), (.63, .42), (.52, .50), (.36, .55), (.33, .60), (.33, .66), (0, .66)], BLACK)
turned('ring', [(.655, .20), (.685, .215), (.685, .245), (.655, .26)], BLACK)
turned('burner', [(.24, .64), (.27, .70), (.42, .74), (.46, .78), (.46, .84), (.42, .87), (.20, .90), (.12, .98), (0, .98)], WICK)
turned('collar', [(.36, 2.12), (.42, 2.13), (.44, 2.18), (.42, 2.24), (.34, 2.29), (.31, 2.34), (.31, 2.52), (.44, 2.56), (.47, 2.60), (.45, 2.64), (.30, 2.74), (.16, 2.80), (.07, 2.83), (.06, 2.88), (0, 2.90)], BLACK)
holes = [(.312 * math.cos(a), .312 * math.sin(a), 2.43) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)]
hot = emission('hot', color=(1, .30, .05), power=3)
for i, h in enumerate(holes):
    q = np.linspace(0, 2 * math.pi, 14, endpoint=False); c = np.array(h); rad = c * (1, 1, 0) / .312; tan = np.array((-rad[1], rad[0], 0))
    obj(f'hole{i}', [c + rad * .004 + tan * .035 * math.cos(a) + np.array((0, 0, .055)) * math.sin(a) for a in q], [tuple(range(14))], hot, parent=L)
side = [(.60, 0, .30), (.80, 0, .52), (.86, 0, 1.0), (.85, 0, 1.6), (.76, 0, 2.15), (.56, 0, 2.42), (.30, 0, 2.47)]
tube('sides', [spline([(s * x, y, z) for x, y, z in side], 90) for s in (-1, 1)], [.062, .062], BLACK, L)
a = np.linspace(0, math.pi, 60); tilt = .16
bail = np.c_[.86 * np.cos(a), .10 + tilt * np.sin(a) * 1.4, 1.98 + 1.42 * np.sin(a) ** .9]
tube('bail', [bail], [.030], BLACK, L)
tube('grip', [bail[24:36]], [.060], mat('grip', (.10, .045, .018), (.03, .012, .006), .6, 0, 14, .5), L)
tube('lugs', [[(s * .80, .02, 1.98), (s * .92, .14, 1.98)] for s in (-1, 1)], [.055, .055], BLACK, L)
def hoop(r, z, n=80): t = np.linspace(0, 2 * math.pi, n); return np.c_[r * np.cos(t), r * np.sin(t), np.full(n, z)]
tube('guard', [hoop(.545, 1.02), hoop(.50, 1.96)] + [spline([(.44 * math.cos(q), .44 * math.sin(q), .84), (.58 * math.cos(q), .58 * math.sin(q), 1.2), (.62 * math.cos(q), .62 * math.sin(q), 1.45), (.56 * math.cos(q), .56 * math.sin(q), 1.8), (.42 * math.cos(q), .42 * math.sin(q), 2.15)]) for q in (.55, math.pi - .55, -.42, math.pi + .42)],
     [.018] * 6, BLACK, L)
# glass: see-through with a reflective edge and a little soot
g = bpy.data.materials.new('glass'); g.use_nodes = True; n, l = g.node_tree.nodes, g.node_tree.links; n.clear()
tr = n.new('ShaderNodeBsdfTransparent'); gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .06; gl.inputs[0].default_value = (1, .93, .85, 1)
lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .22; mx = n.new('ShaderNodeMixShader'); o = n.new('ShaderNodeOutputMaterial'); tr.inputs[0].default_value = (.97, .93, .88, 1)
l.new(lw.outputs['Facing'], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
turned('globe', [(.36, .86), (.44, .96), (.53, 1.15), (.57, 1.38), (.55, 1.62), (.47, 1.86), (.39, 2.04), (.36, 2.14)], g)

# ---------- the flame is the ghost: long face, hollow eyes, open mouth ----------
def flame(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = np.clip((z - .93) / 1.17, -.2, 1.2)
    cx = .13 * np.sin((t - .5) * 6.5) * smooth(.5, 1, t)
    u = np.clip(t, 0, 1); r = 1.12 * np.sqrt(u) * (1 - u) ** 1.12 * (1 + .05 * np.sin(u * 11 + 1))
    a = np.sqrt((x - cx) ** 2 + (y * 1.25) ** 2) - r
    for sx, top in ((.20, 1.86), (-.23, 1.74)):       # two smaller tongues of fire beside the main one
        q = np.clip((z - 1.0) / (top - 1.0), 0, 1); bx = sx * (.75 + .55 * q ** 2) ; b = np.sqrt((x - bx) ** 2 + (y * 1.25) ** 2) - .34 * np.sqrt(q) * (1 - q) ** .9
        k = np.clip(.5 + .5 * (b - a) / .06, 0, 1); a = b + (a - b) * k - .06 * k * (1 - k)
    return a
h = .011; lo = np.array((-.55, -.45, .90)); ax = [np.arange(a, b, h) for a, b in ((-.55, .55), (-.45, .45), (.90, 2.12))]
P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); v, f, _, _ = marching_cubes(flame(P), 0, spacing=(h,) * 3); v = v + lo
def el(x, z, cx, cz, rx, rz, rot=0):
    c, s = math.cos(rot), math.sin(rot); u, w = x - cx, z - cz; u, w = u * c + w * s, -u * s + w * c; return np.sqrt((u / rx) ** 2 + (w / rz) ** 2)
x, z = v[:, 0], v[:, 2]; edge = np.clip(np.abs(x) / .42, 0, 1); up = smooth(1.45, 2.05, z)
hotc, mid, rim = np.array((1, .47, .05)), np.array((1, .17, .006)), np.array((.55, .025, .001))
k1 = smooth(.10, .62, edge + up * .7)[:, None]; k2 = smooth(.62, 1.05, edge + up)[:, None]
c = ((hotc * (1 - k1) + mid * k1) * (1 - k2) + rim * k2) * (1.9 - 1.0 * k1)
wob = .05 * np.sin(z * 34 + x * 12) + .04 * np.sin(x * 40 + 1)
# hollow eyes slanting down to the nose, slit nose, stretched screaming mouth
eyes = np.minimum(el(x, z, -.165, 1.455, .118, .082, -.42), el(x, z, .165, 1.455, .118, .082, .42))
mouth = el(x, z - .55 * x * x, 0, 1.145, .165, .135) + wob
dark = np.minimum.reduce([eyes + wob * .4, mouth, el(x, z, -.028, 1.315, .014, .038, .25) + .1, el(x, z, .028, 1.315, .014, .038, -.25) + .1])
cheek = np.minimum(el(x, z, -.27, 1.25, .045, .13, .3), el(x, z, .27, 1.25, .045, .13, -.3))
front = (v[:, 1] < .02)
d = np.where(front, smooth(.84, 1.10, dark), 1.); c = c * (d * np.where(front, .40 + .60 * smooth(.3, 1.4, cheek), 1.))[:, None]
pup = np.minimum(el(x, z, -.135, 1.440, .015, .015), el(x, z, .135, 1.440, .015, .015))     # two tiny lit pupils
c = np.where((front & (pup < 1))[:, None], np.array((1, .85, .55)) * 6, c)
fl = obj('flame', v, f[:, ::-1], emission('flame', 'ghostcol', power=1.0), parent=L)
at = fl.data.color_attributes.new('ghostcol', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel())
fl.visible_shadow = False
light('POINT', (0, .05, 1.45), (1, .42, .11), 150, .22, parent=L)

# ---------- air ----------
def air(density, lo, hi):
    m = bpy.data.materials.new('air'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    s = n.new('ShaderNodeVolumeScatter'); s.inputs['Density'].default_value = density; s.inputs['Anisotropy'].default_value = .35; o = n.new('ShaderNodeOutputMaterial'); l.new(s.outputs[0], o.inputs['Volume'])
    a, b = lo, hi; vs = [(x, y, z) for x in (a[0], b[0]) for y in (a[1], b[1]) for z in (a[2], b[2])]
    obj('air', vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False)
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam
def look(p, q, lens): cam.location = p; cam.data.lens = lens; cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()

if MODE == 'logo':
    world.node_tree.nodes['Background'].inputs[0].default_value = (.004, .009, .014, 1)
    wall = mat('wall', (.006, .030, .042), (.020, .070, .088), .95, 0, 1.1, .5)
    obj('back', [(-14, 5, -9), (14, 5, -9), (14, 5, 13), (-14, 5, 13)], [(0, 1, 2, 3)], wall, False)
    air(.016, (-7, -4.5, -3), (7, 4.9, 8))
    light('AREA', (-4.2, 2.4, 3.4), (.35, .62, 1), 520, 1.6, (0, 0, 1.5)); light('AREA', (4.2, 2.2, 2.2), (.30, .55, 1), 380, 1.6, (0, 0, 1.4))
    light('AREA', (0, -5, 5.2), (.55, .70, 1), 60, 2.5, (0, 0, 1.6))
    light('AREA', (0, 1.6, 7.5), (.40, .75, 1), 420, 3, (0, 5, 2.4))      # cold wall behind
    look((0, -8.6, 1.70), (0, 0, 1.52), 98); sc.render.resolution_x = sc.render.resolution_y = W
else:
    exec(open(__file__.replace('brand.py', 'banner_set.py')).read())
r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.image_settings.file_format = 'PNG'; r.filepath = OUT
cy = sc.cycles; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.sample_clamp_indirect = 3; cy.sample_clamp_direct = 12
cy.max_bounces = 5; cy.volume_bounces = 0; cy.transparent_max_bounces = 12; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_adaptive_sampling = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
bpy.ops.render.render(write_still=True)

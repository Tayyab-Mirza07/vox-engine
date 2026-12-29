"""Reusable speaking head rig for Kaali Laalten (Blender/bpy). Geometry, face targets and face pose units: MakeHuman base mesh (CC0), packed by
pack_heads.py; skin, hair, brows, lashes, tears, cloth and light are our own code.
  h = Head('naina', {target: weight, ...}, SKIN...); h.pose({'JawDrop': .5, 'LeftBrowDown': 1}, gaze=(yaw, pitch), units={'mouth-pursing': .4}, head=(pitch, yaw, roll))
Every pose is computed from scratch, so frames can be rendered in any order. MakeHuman space: decimetres, y up, face towards +z; Blender: metres, face towards -y."""
import bpy, os, math, numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); D = np.load(HERE + '/data/heads.npz')
V0, FACES, GRP, GN = D['V'].astype('f8'), D['F'], D['G'], list(D['groups']); TN = {n: i for i, n in enumerate(D['tnames'])}; BONES = list(D['bones']); PN = {n: i for i, n in enumerate(D['poses'])}
RACE = {'caucasian': .5, 'asian': .15, 'african': .35}          # a South Asian mix of the three base shapes
def tgt(n): i = TN[n]; a, b = D_off[i], D_off[i + 1]; return D_ix[a:b], D_dv[a:b]
D_off, D_ix, D_dv = D['toff'], D['tix'].astype(int), D['tdv'].astype('f8')
def B(p): p = np.asarray(p); return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1) * .1
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def verts_of(g): return np.unique(FACES[GRP == GN.index(g)])

# ---------- shading ----------
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); return m, n, l, o
def princ(name, c, rough=.5, **k):
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    l.new(b.outputs[0], o.inputs[0]); return m
def skin_mat(name, rough=.44, sss=.16, radius=(1, .32, .16), pores=.35, wrinkle=0., wet=.12):
    """colour comes from the vertex colours ('tint'); noise breaks it up, voronoi makes pores, stretched noise makes fine lines"""
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); a = n.new('ShaderNodeVertexColor'); a.layer_name = 'tint'; tc = n.new('ShaderNodeTexCoord')
    def noise(s, d=5, vec=None): q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = d; l.new(vec or tc.outputs['Object'], q.inputs['Vector']); return q.outputs[0]
    def rng_(x, a0, a1, b0, b1): r = n.new('ShaderNodeMapRange'); [setattr(r.inputs[i], 'default_value', v) for i, v in ((1, a0), (2, a1), (3, b0), (4, b1))]; l.new(x, r.inputs[0]); return r.outputs[0]
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; l.new(a.outputs['Color'], mx.inputs[6])
    cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .68; cr.color_ramp.elements[0].color = (.80, .72, .70, 1); cr.color_ramp.elements[1].color = (1.08, 1.06, 1.05, 1); l.new(noise(55, 6), cr.inputs[0]); l.new(cr.outputs[0], mx.inputs[7])
    m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = 1; l.new(mx.outputs[2], m2.inputs[6]); c2 = n.new('ShaderNodeValToRGB'); c2.color_ramp.elements[0].position = .25; c2.color_ramp.elements[1].position = .36; c2.color_ramp.elements[0].color = (.72, .62, .58, 1); c2.color_ramp.elements[1].color = (1, 1, 1, 1); l.new(noise(420, 2), c2.inputs[0]); l.new(c2.outputs[0], m2.inputs[7]); l.new(m2.outputs[2], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = radius; b.inputs['Subsurface Scale'].default_value = .010
    l.new(rng_(noise(160, 3), .3, .7, rough - .08, rough + .10), b.inputs['Roughness']); b.inputs['Coat Weight'].default_value = wet; b.inputs['Coat Roughness'].default_value = .30; b.inputs['Specular IOR Level'].default_value = .45
    vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1100; l.new(tc.outputs['Object'], vo.inputs['Vector']); b1 = n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = pores; b1.inputs['Distance'].default_value = .00035; l.new(rng_(vo.outputs[0], 0, .6, 0, 1), b1.inputs['Height'])
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, .35, 1.5); l.new(tc.outputs['Object'], mp.inputs[0]); b2 = n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .18 + wrinkle * .45; b2.inputs['Distance'].default_value = .0012; l.new(noise(170, 5, mp.outputs[0]), b2.inputs['Height']); l.new(b1.outputs[0], b2.inputs['Normal']); 
    w = n.new('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.inputs['Scale'].default_value = 58; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 2; w.inputs['Detail Scale'].default_value = .5; l.new(tc.outputs['Object'], w.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; l.new(rng_(w.outputs[1], 0, .42, 0, 1), q.inputs[0]); l.new(a.outputs['Alpha'], q.inputs[1]); b3 = n.new('ShaderNodeBump'); b3.inputs['Strength'].default_value = min(1, wrinkle * 1.2); b3.inputs['Distance'].default_value = .0022; l.new(q.outputs[0], b3.inputs['Height']); l.new(b2.outputs[0], b3.inputs['Normal']); l.new(b3.outputs[0], b.inputs['Normal'])
    l.new(b.outputs[0], o.inputs[0]); return m
def hair_mat(name, melanin=.96, redness=.35, rough=.28, tint=(1, 1, 1), wet=0., color=None):
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfHairPrincipled'); b.parametrization = 'COLOR' if color else 'MELANIN'; [setattr(i, 'default_value', (*color, 1)) for i in b.inputs if color and i.identifier == 'Color']
    for a, v in (('Melanin', melanin), ('Melanin Redness', redness), ('Roughness', rough), ('Radial Roughness', .45), ('Random Color', .12), ('Random Roughness', .2), ('Coat', wet)):
        if a in b.inputs: b.inputs[a].default_value = v
    if 'Tint' in b.inputs: b.inputs['Tint'].default_value = (*tint, 1)
    l.new(b.outputs[0], o.inputs[0]); return m
def eye_mat(name, dead=0., iris=(.42, .85, .75), red=.0, pupil=1.):
    """the CC0 iris picture projected from the front; pupil > 1 dilates it; dead = milky; red = bloodshot from crying"""
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sp.inputs[0])
    def mth(op, a, c=None):
        q = n.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: l.new(v, q.inputs[i])
        return q.outputs[0]
    r = mth('SQRT', mth('ADD', mth('MULTIPLY', sp.outputs[0], sp.outputs[0]), mth('MULTIPLY', sp.outputs[2], sp.outputs[2]))); irr = .47; pr = .32 * pupil * irr
    # radius remap: the pupil edge of the picture (32 % of the iris) goes to pr
    mr = n.new('ShaderNodeFloatCurve'); c = mr.mapping.curves[0]; c.points[0].location = (0, 0); c.points[1].location = (1, 1)
    for x_, y_ in ((pr, .32 * irr), (irr, irr)): c.points.new(x_, y_)
    for p in c.points: p.handle_type = 'VECTOR'
    mr.mapping.update(); l.new(r, mr.inputs[1]); k = mth('DIVIDE', mr.outputs[0], mth('MAXIMUM', r, .001)); cb = n.new('ShaderNodeCombineXYZ'); s = 117 / irr / 1024
    l.new(mth('ADD', mth('MULTIPLY', mth('MULTIPLY', sp.outputs[0], k), s), 298 / 1024), cb.inputs[0]); l.new(mth('ADD', mth('MULTIPLY', mth('MULTIPLY', sp.outputs[2], k), s), 1 - 727 / 1024), cb.inputs[1])
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(HERE + '/data/eye.png', check_existing=True); l.new(cb.outputs[0], im.inputs[0]); isr = mth('LESS_THAN', r, irr * 1.02)
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; l.new(im.outputs[0], mx.inputs[6]); t = n.new('ShaderNodeMix'); t.data_type = 'RGBA'; l.new(isr, t.inputs[0]); t.inputs[6].default_value = (1.05, .98 - .30 * red, .95 - .32 * red, 1); t.inputs[7].default_value = (*iris, 1); l.new(t.outputs[2], mx.inputs[7]); src = mx.outputs[2]
    if dead:
        d = n.new('ShaderNodeMix'); d.data_type = 'RGBA'; d.inputs[0].default_value = dead; l.new(src, d.inputs[6]); d.inputs[7].default_value = (.62, .68, .68, 1); src = d.outputs[2]
    l.new(src, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .10; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .015; b.inputs['Subsurface Weight'].default_value = .05; b.inputs['Subsurface Scale'].default_value = .002
    l.new(b.outputs[0], o.inputs[0]); return m
WATER = None
def water():
    global WATER
    if not WATER:          # clear film: only its reflections show, so it never turns into a dark line
        WATER, n, l, o = nodes('water'); f = n.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.7; m = n.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.inputs[1].default_value = 1.6; t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.93, .90, .89, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs[1].default_value = .06; x = n.new('ShaderNodeMixShader'); l.new(f.outputs[0], m.inputs[0]); l.new(m.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0])
    return WATER

# ---------- small geometry helpers ----------
def link(o, parent=None): bpy.context.scene.collection.objects.link(o); o.parent = parent; return o
def mesh(name, v, f, mat, parent=None, sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(dict.fromkeys(int(i) for i in q)) for q in f]); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat); o = link(bpy.data.objects.new(name, me), parent)
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = 1; q.render_levels = sub
    return o
def strands(name, P, R, mat, parent=None):
    """P (n, k, 3) in Blender space, R (n, k) radii -> one hair-curves object"""
    n, k = P.shape[:2]; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n); cu.position_data.foreach_set('vector', P.astype('f').ravel()); a = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', R.astype('f').ravel()); cu.materials.append(mat); return link(bpy.data.objects.new(name, cu), parent)
def set_strands(o, P): o.data.position_data.foreach_set('vector', P.astype('f').ravel()); o.data.update_tag()

def _bag():
    """how deep each body vertex lies inside the mouth (0 outside .. 1): its normal hits the opposite wall of the mouth"""
    f = FACES[GRP == 0]; tri = np.array([t for q in f for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])) if len(set(t)) == 3]); bv = BVHTree.FromPolygons([tuple(p) for p in V0[:13380]], [tuple(int(i) for i in t) for t in tri]); n = np.zeros((len(V0), 3)); c = np.cross(V0[tri[:, 1]] - V0[tri[:, 0]], V0[tri[:, 2]] - V0[tri[:, 0]]); [np.add.at(n, tri[:, k], c) for k in range(3)]
    box = np.where((np.abs(V0[:, 0]) < .42) & (V0[:, 1] > 6.2) & (V0[:, 1] < 7.08) & (V0[:, 2] > .3) & (V0[:, 2] < 1.66) & (np.arange(len(V0)) < 13380))[0]; ins = set()
    for i in box:
        m = n[i] / (np.linalg.norm(n[i]) + 1e-9); h = bv.ray_cast(tuple(V0[i] + m * .004), tuple(m), .9)
        if h[0] is not None and (V0[i, 1] < 6.80 or V0[i, 2] < 1.38): ins.add(int(i))
    adj = {}; [adj.setdefault(int(a), set()).add(int(b)) or adj.setdefault(int(b), set()).add(int(a)) for q in f for a, b in zip(q, np.roll(q, 1))]; d = np.zeros(len(V0)); cur = {i for i in ins if adj[i] - ins}; k = 1; left = set(ins)
    while cur: d[list(cur)] = k; left -= cur; cur = {i for i in left if adj[i] & cur}; k += 1
    return np.clip((d - 1) / 3, 0, 1), sm(.5, 2.5, d)
BAG, INMOUTH = _bag()
def teeth_mat(name, c):
    """the packed teeth are one smooth arch: dark gaps every ~7.5 mm turn it into single teeth"""
    m = princ(name, c, .22, Subsurface_Weight=.1, Subsurface_Scale=.002); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.bands_direction = 'X'; w.inputs['Scale'].default_value = 42; r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .0; r.color_ramp.elements[1].position = .10; r.color_ramp.elements[0].color = (*[x * .10 for x in c], 1); r.color_ramp.elements[1].color = (*c, 1)
    l.new(tc.outputs['Object'], w.inputs[0]); l.new(w.outputs[1], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .8; q.inputs['Distance'].default_value = .0012; mr = n.new('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = .35; l.new(w.outputs[1], mr.inputs[0]); l.new(mr.outputs[0], q.inputs['Height']); l.new(q.outputs[0], b.inputs['Normal']); return m
class Head:
    def __init__(s, name, shape, tint, skin, age='young', weight='averageweight', teeth=(.60, .54, .44), ymin=3.6, sub=2, lashes=1.):
        s.name, s.skin = name, skin; v = V0.copy(); w = dict(shape); ages = age if isinstance(age, dict) else {age: 1.}
        for a, k in ages.items():
            w[f'u-{a}-{weight}'] = k
            for r, q in RACE.items(): w[f'{r}-{a}'] = q * k
        for t, k in w.items():
            if t[0] == '*':                                   # '*' = both sides
                for sd in 'lr': i, d = tgt(sd + t[1:]); v[i] += d * k
            else: i, d = tgt(t); v[i] += d * k
        k = BAG[:13380, None]; ct = np.array([0, v[13380:13606, 1].mean(), v[13380:13606, 2].mean()]); v[:13380] += ((ct - v[:13380]) * [.20, .16, 0] - [0, 0, .06]) * k; v[verts_of('helper-upper-teeth')] += [0, -.035, .015]; v[verts_of('helper-lower-teeth')] += [0, .01, 0]; v[verts_of('helper-tongue')] += [0, .03, .02]
        s.v = v; s.jh = v[D['jv']].mean(1); s.root = link(bpy.data.objects.new(name, None)); s.objs = []; s.soft = []
        body = (GRP == 0) & (v[FACES, 1].min(1) > v[verts_of('helper-l-eye'), 1].mean() - ymin); s.fi = FACES[body]; s.vi = np.unique(s.fi); s.rm = np.full(len(v), -1); s.rm[s.vi] = np.arange(len(s.vi))
        s.eyec = [v[verts_of(f'helper-{sd}-eye')] for sd in 'lr']; s.er = [np.abs(e - (e.min(0) + e.max(0)) / 2)[:, 1].max() for e in s.eyec]; s.eyec = [(e.min(0) + e.max(0)) / 2 for e in s.eyec]; s.ey = s.eyec[0][1]; s.ez = s.eyec[0][2]
        # bone weights, normalised over the bones we keep; the rest of the body stays still
        s.W = np.zeros((len(v), len(BONES))); np.add.at(s.W, (D['wi'], D['bi']), D['ww']); s.W[:, [i for i, b in enumerate(BONES) if b.startswith('eye.')]] = 0
        tg = [i for i, b in enumerate(BONES) if b.startswith('tongue') or b == 'special04']; s.W[:, BONES.index('jaw')] += s.W[:, tg].sum(1); s.W[:, tg] = 0; i = verts_of('helper-tongue'); s.W[i] = 0; s.W[i, BONES.index('jaw')] = 1
        for g, b in (('helper-upper-teeth', 'head'), ('helper-lower-teeth', 'jaw')): i = verts_of(g); s.W[i] = 0; s.W[i, BONES.index(b)] = 1
        for sd in 'lr': i = verts_of(f'helper-{sd}-eye'); s.W[i] = 0; s.W[i, BONES.index('head')] = 1
        t = s.W.sum(1, keepdims=True); up = (V0[:, 1] > 6.6)[:, None]; s.W = np.where((t > 1) | (up & (t > 0)), s.W / np.maximum(t, 1e-6), s.W)      # a few packed weights do not add up to 1
        s.face = mesh(name + '_face', B(v[s.vi]), s.rm[s.fi], skin, s.root, sub); s.paint(tint)
        ivory = teeth_mat(name + '_teeth', teeth); pink = princ(name + '_tongue', (.32, .10, .09), .35, Coat_Weight=.5); s.teethm, s.tonguem = ivory, pink; s.extra = []
        for g, m in (('helper-upper-teeth', ivory), ('helper-lower-teeth', ivory), ('helper-tongue', pink)): f = FACES[GRP == GN.index(g)]; i = np.unique(f); r = np.full(len(v), -1); r[i] = np.arange(len(i)); s.extra.append((mesh(name + g, B(v[i]), r[f], m, s.root, 2), i))
        s.eyes = []; A = np.linspace(0, math.pi, 40); 
        for c, r in zip(s.eyec, s.er):
            pr = [(math.sin(a), math.cos(a) + .085 * math.exp(-(math.sin(a) / .40) ** 4) * (math.cos(a) > 0)) for a in A]; q = [(x * math.cos(t), -z, x * math.sin(t)) for x, z in pr for t in np.linspace(0, 2 * math.pi, 48, endpoint=False)]
            o = mesh(name + '_eye', q, [(i * 48 + j, (i + 1) * 48 + j, (i + 1) * 48 + (j + 1) % 48, i * 48 + (j + 1) % 48) for i in range(39) for j in range(48)], skin, s.root); s.eyes.append(o)
        s.rng = np.random.default_rng(5); s.tri = np.array([t for q in s.fi for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])) if len(set(t)) == 3]); s.hang = []; s.lash = None; s.tears = []
        s.hairm = hair_mat(name + '_lash', .99, .2, .3)
        if lashes: s.lash = [strands(name + '_lash', np.zeros((n, 6, 3)), np.tile(np.array([1, .95, .85, .65, .4, .12]) * r * lashes, (n, 1)), s.hairm, s.root) for n, r in ((90, .000075), (90, .000075), (55, .00004), (55, .00004))]; s.lr = np.random.default_rng(3).normal(0, 1, (90, 4))
    # ---- skin colour: masks from the targets themselves ----
    def mask(s, *ts):
        q = np.zeros(len(s.v))
        for t in ts: i, d = tgt(t); q[i] = np.maximum(q[i], np.sqrt((d ** 2).sum(1)) / np.sqrt((d ** 2).sum(1)).max())
        return q
    def paint(s, c, lips=(.30, .095, .075), dark=.35, blush=.12, tearful=0., dead=0., veins=0., lipk=1.):
        v = s.v; ax = np.abs(v[:, 0]); y = v[:, 1] - s.ey; z = v[:, 2] - s.ez; t = np.ones((len(v), 3)) * np.array(c); ex = abs(s.eyec[0][0]); front = sm(-.35, -.1, z)
        lip = sm(.22, .55, s.mask('mouth-lowerlip-volume-incr', 'mouth-upperlip-volume-incr')) * lipk
        sock = np.exp(-(((ax - ex) / .24) ** 2 + ((y + .03) / .15) ** 2) ** 1.5) * front; under = np.exp(-(((ax - ex) / .20) ** 2 + ((y + .16) / .085) ** 2)) * front; ch = np.exp(-(((ax - ex * 1.35) / .24) ** 2 + ((y + .45) / .22) ** 2)) * front; nose = np.exp(-((ax / .16) ** 2 + ((y + .42) / .14) ** 2)) * sm(.2, .35, z)
        def mul(m, k): nonlocal t; t = t * (1 - m[:, None] * (1 - np.array(k)))
        mul(sock * dark, (.42, .36, .40)); mul(under * dark * 1.1, (.55, .46, .52)); mul(ch * blush, (1.35, .62, .58)); mul(nose * (blush * .7 + tearful * .55), (1.25, .62, .60)); mul(sock * tearful * .40, (1.1, .62, .60)); mul(ch * tearful * .22, (1.15, .70, .66)); lk = np.clip(lip, 0, 1)[:, None] * .85; t = t * (1 - lk) + lk * np.array(lips)
        t = t * (1 - INMOUTH[:, None]) + INMOUTH[:, None] * np.array([.16, .025, .022])
        if dead: hol = np.exp(-(((ax - .52) / .16) ** 2 + ((y + .62) / .28) ** 2)) * front; mul(hol * .55 * dead, (.42, .45, .50)); mul(np.clip(sock * 1.4, 0, 1) * dead, (.10, .08, .10))
        if veins: q = np.clip(1 - np.abs(np.sin(v[:, 0] * 7 + 2 * np.sin(v[:, 1] * 5) + 1.5 * np.sin(v[:, 2] * 6))) * 5, 0, 1); mul(q * veins, (.45, .50, .62))
        me = s.face.data; a = me.color_attributes.get('tint') or me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); wr = np.exp(-((y - .42) / .16) ** 2) * sm(-.35, .05, z) * sm(.62, .35, ax) + .8 * np.exp(-(((ax - ex - .24) / .09) ** 2 + ((y + .02) / .16) ** 2)) * front + .5 * np.exp(-(((ax - ex) / .20) ** 2 + ((y + .20) / .07) ** 2)) * front
        a.data.foreach_set('color', np.c_[np.clip(t[s.vi], 0, 1), np.clip(wr[s.vi], 0, 1)].astype('f').ravel()); me.update()
    # ---- things that ride on the skin ----
    def bary(s, p, v=None):
        """nearest triangle of the neutral face to each point -> (triangle, weights)"""
        v = s.v if v is None else v; bv = BVHTree.FromPolygons([tuple(q) for q in v], [tuple(int(i) for i in t) for t in s.tri]); T, W = [], []
        for q in p:
            c, n, i, d = bv.find_nearest(tuple(q)); a, b, e = v[s.tri[i]]; m = np.linalg.lstsq(np.stack([a, b, e, np.array([1, 1, 1]) * 5], 0).T[:3] if False else np.vstack([np.stack([a, b, e], 1), [5, 5, 5]]), np.r_[np.array(c), 5], rcond=None)[0]; T.append(i); W.append(m)
        return np.array(T), np.array(W)
    def ride(s, o, P):
        """strand points P (n, k, 3) in MakeHuman space follow the triangle under their root"""
        T, W = s.bary(P[:, 0]); s.hang.append((o, T, W, P, s.v[s.tri[T]])); return o
    def frames(s, v, T):
        a, b, c = (v[s.tri[T][:, i]] for i in range(3)); x = b - a; x /= np.linalg.norm(x, axis=1)[:, None]; n = np.cross(x, c - a); n /= np.linalg.norm(n, axis=1)[:, None]; return np.stack([x, np.cross(n, x), n], 2)
    def brows(s, mat, n=420, thick=1., lift=0., rad=.00007, tilt=0.):
        g = np.random.default_rng(8); bv = BVHTree.FromPolygons([tuple(q) for q in s.v], [tuple(int(i) for i in t) for t in s.tri]); P = []
        for sd in (-1, 1):
            for _ in range(n):
                u = g.uniform(0, 1) ** .9; x = .092 + .47 * u; yc = .150 + lift + .105 * math.sin(min(u, .72) / .72 * math.pi / 2) - .13 * max(0, u - .62) ** 1.2 / .4 ** .2 + tilt * (u - .5); hw = (.036 * (1 - .75 * sm(.45, 1, u)) + .006) * thick * sm(-.06, .10, u); y = yc + g.uniform(-1, 1) * hw
                h = bv.ray_cast((sd * x, s.ey + y, 4), (0, 0, -1)); 
                if h[0] is None: continue
                p, nr = np.array(h[0]), np.array(h[1]); nr *= np.sign(nr[2]); d = np.array([sd * (.35 + .75 * u), .95 * (1 - u) ** 1.3 - .25 * u - 1.2 * (y - yc) / max(hw, .01) * .35, 0]); d -= nr * (d @ nr); d /= np.linalg.norm(d); L = g.uniform(.045, .085) * (1 - .3 * u); t = np.linspace(0, 1, 5)[:, None]; P.append(p - nr * .004 + d * L * t + nr * (.020 * np.sin(t * 2.6)) + np.array([sd * .012, -.010, 0]) * t ** 2)
        P = np.array(P); o = strands(s.name + '_brow', B(P), np.tile(np.array([1, 1, .85, .55, .12]) * rad * 1.15, (len(P), 1)), mat, s.root); return s.ride(o, P)
    def hairline(s, z): return np.interp(z - s.ez, [-1.8, -1.5, -1.2, -1.0, -.80, -.62, -.50, -.36, -.18, 0., .2], [-.75, -.70, -.50, -.10, .10, -.02, .14, .34, .50, .58, .62])
    def scalp(s, n, seed=1, low=0., front=None):
        g = np.random.default_rng(seed); a, b, c = (s.v[s.tri[:, i]] for i in range(3)); m = (a + b + c) / 3; ok = (m[:, 1] - s.ey > s.hairline(m[:, 2]) - .05 - low) & (s.W[s.tri[:, 0]][:, BONES.index('head')] > .2); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) * ok
        ar = ar * front(m) if front else ar; i = g.choice(len(ar), n * 2, p=ar / ar.sum()); r1, r2 = np.sqrt(g.uniform(0, 1, n * 2)), g.uniform(0, 1, n * 2); p = a[i] * (1 - r1)[:, None] + b[i] * (r1 * (1 - r2))[:, None] + c[i] * (r1 * r2)[:, None]; ed = p[:, 1] - s.ey - s.hairline(p[:, 2]) + low; p = p[ed > g.uniform(0, .10, n * 2) ** 1.0 - .02][:n]; return p
    def hair(s, mat, mode='back', n=2600, kids=12, seed=1, gather=(0, -.35, -1.95), length=2.2, puff=.05, rad=.00004, part=0., steps=26, wild=.012, low=0., over=()):
        """guides combed over the skull (mode back: to a knot at `gather`, relative to the eyes; mode down: centre parting, then falling), then `kids` strands round each guide"""
        g = np.random.default_rng(seed); root = s.scalp(n, seed, low, (lambda m: (m[:, 2] > s.ez - .35) * (np.abs(m[:, 0]) < .42)) if mode == 'face' else None); n = len(root); bv = BVHTree.FromPolygons([tuple(q) for q in s.v], [tuple(int(i) for i in t) for t in s.tri]); G_ = np.array(gather) + [0, s.ey, s.ez]; P = np.zeros((n, steps, 3)); hc = np.array([0, s.ey + .45, s.ez - .85])
        for i, p in enumerate(root):
            sd = 1. if p[0] - part + g.normal(0, .012) > 0 else -1.; q = p.copy(); P[i, 0] = p; ln_ = length * g.uniform(.8, 1.1); st = None; lay = g.uniform(.25, 1); hf = g.uniform(0, 1)
            if mode == 'back': D_ = np.linalg.norm(G_ - p); step = (D_ * 1.22 + .02) / (steps - 1)
            else: step = ln_ / (steps - 1)
            for k in range(1, steps):
                c, nr, _, d = bv.find_nearest(tuple(q)); c, nr = np.array(c), np.array(nr); nr = nr if nr @ (c - hc) > 0 or c[1] < s.ey - .4 else -nr
                if mode == 'back':
                    dr = G_ - q; dl = np.linalg.norm(dr); dr /= max(dl, 1e-6); up = max(0, 1 - k / 7) * max(0, (q[2] - s.ez + .55)) * .5; dr = dr + np.array([sd * up * .55, .1 * up, 0]); 
                    if dl > .30: dr -= nr * (dr @ nr)
                    dr /= np.linalg.norm(dr); q = q + dr * min(step, dl); off = puff * lay * min(1, k / 5) 
                else:
                    f = k / steps; dr = np.array([.10 * g.normal(), -1, 0.]) if mode == 'face' else np.array([sd * .95, -.35 - .9 * f, -.42]) if q[1] > s.ey + .45 else np.array([sd * .03, -1, -.05]); dr -= nr * min(0, dr @ nr) if q[1] < s.ey + .30 else nr * (dr @ nr); dr /= np.linalg.norm(dr); q = q + dr * step; off = puff * (.3 + lay) * min(1, k / 4)
                c, nr, _, d = bv.find_nearest(tuple(q)); c, nr = np.array(c), np.array(nr)
                if mode == 'back' or (mode == 'face' and q[1] > s.ey - 1.1) or q[1] > s.ey + .30 or (q - c) @ nr < off:
                    if np.linalg.norm(G_ - q) > .28 or mode != 'back': q = c + nr * off
                P[i, k] = q
        for _ in range(3): P[:, 1:-1] = (P[:, :-2] + 2 * P[:, 1:-1] + P[:, 2:]) / 4
        t = np.linspace(0, 1, steps)[None, :, None]; Q = np.repeat(P, kids, 0); m = len(Q); jr = g.normal(0, .030, (m, 1, 3)); je = g.normal(0, .016, (m, 1, 3)); ph = g.uniform(0, 6.3, (m, 1, 3)); fr = g.uniform(5, 14, (m, 1, 3)); fly = (g.uniform(0, 1, (m, 1, 1)) < .05) * g.uniform(0, 2.5, (m, 1, 1))
        Q = Q + jr * (1 - t) + je * t + wild * (1 + 3 * fly) * np.sin(ph + fr * t) * np.minimum(1, t * 6); T, W = None, None; tr = np.r_[np.ones(steps - 5), [.9, .75, .55, .35, .12]] if mode != 'back' else np.ones(steps)
        o = strands(s.name + '_hair', B(Q), g.uniform(.7, 1.2, (m, 1)) * tr[None] * rad, mat, s.root); o['rigid'] = 1; s.objs.append((o, Q)); return o
    # ---- pose ----
    def pose(s, units=None, gaze=(0, 0), targets=None, head=(0, 0, 0), jaw=0.):
        """units: MakeHuman face pose units (0..1+); targets: extra shape targets (x- expression units use the racial mix); head = pitch, yaw, roll (rad)"""
        v = s.v.copy(); units = dict(units or {})
        for t, k in (targets or {}).items():
            for nm, q in ([(f'x-{r}-{t}', w) for r, w in RACE.items()] if f'x-asian-{t}' in TN else [(t, 1.)]): i, d = tgt(nm); v[i] += d * k * q
        e = sum((D['prot'][PN[u]] * k for u, k in units.items()), np.zeros((len(BONES), 3))).astype(float); e[BONES.index('jaw'), 0] += jaw * 20
        for b, k in (('neck01', .22), ('neck02', .22), ('neck03', .22), ('head', .34)): e[BONES.index(b)] += np.degrees(head) * k
        RR, TT = [], []
        for i, b in enumerate(BONES):
            L = np.array(Euler(np.radians(e[i]), 'ZYX').to_matrix()) if b in ('neck01', 'neck02', 'neck03', 'head') else (np.array(Matrix.Rotation(math.radians(e[i][0]), 3, 'X') @ Matrix.Rotation(math.radians(e[i][1]), 3, 'Y') @ Matrix.Rotation(math.radians(e[i][2]), 3, 'Z')))
            p = D['parent'][i]; h = s.jh[i]
            if p < 0: R_, h2 = L, h
            else: R_ = RR[p] @ L; h2 = RR[p] @ h + TT[p]
            RR.append(R_); TT.append(h2 - R_ @ h)
        RR, TT = np.array(RR), np.array(TT); rest = 1 - s.W.sum(1); hi = BONES.index('head'); s.Hd = (RR[hi], TT[hi])
        r = np.einsum('vb,bij,vj->vi', s.W, RR, v) + s.W @ TT + rest[:, None].clip(0) * v; s.p = r
        s.face.data.vertices.foreach_set('co', B(r[s.vi]).astype('f').ravel()); s.face.data.update()
        for o, i in s.extra: o.data.vertices.foreach_set('co', B(r[i]).astype('f').ravel()); o.data.update()
        H = np.eye(4); H[:3, :3] = RR[hi]
        for o, c, er, sg in zip(s.eyes, s.eyec, s.er, (1, -1)):
            M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))); R3 = M @ Matrix(RR[hi]) @ M.transposed() @ Matrix.Rotation(gaze[0] - sg * (gaze[2] if len(gaze) > 2 else 0), 3, 'Z') @ Matrix.Rotation(-gaze[1], 3, 'X')
            o.matrix_basis = Matrix.Translation(B(RR[hi] @ c + TT[hi])) @ R3.to_4x4() @ Matrix.Scale(er * .1 * .985, 4)
        for o, T, W, P, F0 in s.hang:
            base = np.einsum('ni,nij->nj', W, r[s.tri[T]]); bn = P[:, 0]; Hr, Ht = s.Hd; mv = (base - Ht) @ Hr - bn                     # skin movement without the head turn
            for sd in (-1, 1):                                                          # smooth it along the brow, and lean each hair with the slope of that movement
                m = bn[:, 0] * sd > 0; x = np.abs(bn[m, 0]); f = np.polyfit(x, mv[m][:, 1], 2); mv[m, 1] = .35 * mv[m, 1] + .65 * np.polyval(f, x); a = np.arctan(np.polyval(np.polyder(f), x)).clip(-.5, .5) * sd * .8; d = P[m] - P[m][:, :1]; c_, s_ = np.cos(a)[:, None], np.sin(a)[:, None]
                q = np.stack([d[..., 0] * c_ - d[..., 1] * s_, d[..., 0] * s_ + d[..., 1] * c_, d[..., 2]], -1); P2 = (bn[m] + mv[m])[:, None] + q; idx = np.where(m)[0]; F0[idx, 0] = F0[idx, 0]; Z = Z if sd == 1 else np.zeros_like(P); Z[idx] = P2
            set_strands(o, B(Z @ Hr.T + Ht))
        for o, Q, k in s.soft: o.data.vertices.foreach_set('co', B(Q * (1 - k) + (Q @ RR[hi].T + TT[hi]) * k).astype('f').ravel()); o.data.update()      # cloth follows the head at the top only
        for o, Q in s.objs: set_strands(o, B(Q @ RR[hi].T + TT[hi]))
        if s.lash: s.lashes(r)
        return r
    def lashes(s, r):
        for k, (sd, part) in enumerate((('l', 2), ('r', 2), ('l', 1), ('r', 1))):
            i = verts_of(f'helper-{sd}-eyelashes-{part}'); Hr, Ht = s.Hd; q = (r[i] - Ht) @ Hr; c = s.eyec[0 if sd == 'l' else 1]; d = np.linalg.norm(q - c, axis=1); x = q[:, 0]; x0, x1 = x.min(), x.max(); bins = np.clip(((x - x0) / (x1 - x0 + 1e-6) * 9).astype(int), 0, 8); lo = np.zeros(len(i), bool); hi = lo.copy()
            for b in range(9):
                j = np.where(bins == b)[0]
                if len(j) > 1: lo[j[np.argsort(d[j])[:max(1, len(j) // 3)]]] = 1; hi[j[np.argsort(-d[j])[:max(1, len(j) // 3)]]] = 1
            xs = (x - x0) / (x1 - x0); fa = [np.polyfit(xs[lo], q[lo][:, a], 4) for a in (1, 2)]; fb = [np.polyfit(xs[hi], q[hi][:, a], 3) for a in (1, 2)]; n = len(s.lash[k].data.curves); z = s.lr[:n]; u = np.linspace(.07, .90, n) if sd == 'l' else np.linspace(.10, .93, n) + z[:, 0] * .006
            A_ = np.stack([x0 + u * (x1 - x0), np.polyval(fa[0], u), np.polyval(fa[1], u)], 1); out = (u if sd == 'l' else 1 - u); u2 = np.clip(u + (.10 * (out - .35) + z[:, 1] * .012) * (1 if sd == 'l' else -1), 0, 1); up = 1 if part == 2 else -1
            C_ = np.stack([x0 + u2 * (x1 - x0), np.polyval(fb[0], u2), np.polyval(fb[1], u2)], 1); L = (.085 if part == 2 else .045) * (.72 + .5 * out + .10 * z[:, 2]); dr = C_ - A_; dr = dr / np.linalg.norm(dr, axis=1)[:, None] + np.array([0, .10 * up, .5]); dr /= np.linalg.norm(dr, axis=1)[:, None]; t = np.linspace(0, 1, 6)[None, :, None]
            P = A_[:, None] + dr[:, None] * L[:, None, None] * t + np.array([0, up, 0]) * (L[:, None, None] * .45 * t ** 2); set_strands(s.lash[k], B(P @ Hr.T + Ht))
    def tear(s, side, x, y0, y1, width=.010, drop=.022, seed=0):
        """a wet track down the posed skin (relative to the eye centre), ending in a drop; call after pose()"""
        c = s.eyec[0 if side > 0 else 1]; bv = BVHTree.FromPolygons([tuple(q) for q in s.p], [tuple(int(i) for i in t) for t in s.tri]); Hr, Ht = s.Hd; g = np.random.default_rng(seed); P, N = [], []; f = Hr @ np.array([0, 0, 1.])
        for k, t in enumerate(np.linspace(0, 1, 60)):
            q = Hr @ (c + np.array([side * (x + .05 * t + .012 * math.sin(t * 7 + seed)), y0 + (y1 - y0) * t, 0])) + Ht; h = bv.ray_cast(tuple(q + f * 1.2), tuple(-f)); 
            if h[0] is None: continue
            P.append(np.array(h[0])); n_ = np.array(h[1]); N.append(n_ * np.sign(n_ @ f))
        P, N = np.array(P), np.array(N); V_, F_ = [], []; m = len(P); sdv = np.cross(N, np.gradient(P, axis=0)); sdv /= np.linalg.norm(sdv, axis=1)[:, None]
        for k in range(m):
            t = k / (m - 1); w = width * (.7 + .3 * math.sin(t * 23 + seed)) + (drop - width) * math.exp(-((t - .955) / .035) ** 2); w *= min(1, (1 - t) * 26 + .05) * min(1, t * 12 + .2); hgt = w * .42
            for a in np.linspace(0, math.pi, 9): V_.append(P[k] + sdv[k] * w * math.cos(a) + N[k] * (hgt * math.sin(a) - .0012))
        F_ = [(k * 9 + j, (k + 1) * 9 + j, (k + 1) * 9 + j + 1, k * 9 + j + 1) for k in range(m - 1) for j in range(8)]; o = mesh(s.name + '_tear', B(V_), F_, water(), s.root); s.tears.append(o); return o

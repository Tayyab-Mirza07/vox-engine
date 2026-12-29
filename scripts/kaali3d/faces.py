"""Characters of Kaali Laalten #3 (stills for the owner). usage: <py> scripts/kaali3d/faces.py OUTDIR scale% samples shot,shot..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from heads import *
OUT, SC, SPP, WHO = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(',')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 16; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SC; sc.view_settings.look = 'AgX - Medium High Contrast'
W_ = bpy.data.worlds.new('w'); sc.world = W_; W_.use_nodes = True; BG = W_.node_tree.nodes['Background']; BG.inputs[0].default_value = (.010, .020, .034, 1); BG.inputs[1].default_value = 1
def area(loc, at, c, p, size, sy=None):
    d = bpy.data.lights.new('a', 'AREA'); d.color = c; d.energy = p; d.size = size; o = link(bpy.data.objects.new('a', d)); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if sy: d.shape = 'RECTANGLE'; d.size_y = sy
    return o
cam = link(bpy.data.objects.new('c', bpy.data.cameras.new('c'))); sc.camera = cam
WARM, COLD = (1, .72, .46), (.36, .60, 1)
def shoot(c, off, lens=70, look=(0, 0, 0), roll=0, fst=2.8, focus=None): cam.location = c + Vector(off); t = c + Vector(look); cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.rotate_axis('Z', roll); cam.data.lens = lens; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fst; cam.data.dof.focus_distance = ((focus or c) - cam.location).length - .02
# ---- cloth: rings round the neck/shoulders or over the head, with pleats that never repeat ----
def cloth_mat(name, c, weave=900, rough=.85, thin=.0):
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .4; b.inputs['Transmission Weight'].default_value = 0; tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 38; no.inputs['Detail'].default_value = 6; l.new(tc.outputs['Object'], no.inputs[0]); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[x * .72 for x in c], 1); r.color_ramp.elements[1].color = (*[min(1, x * 1.15) for x in c], 1); l.new(no.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    w1, w2 = n.new('ShaderNodeTexWave'), n.new('ShaderNodeTexWave'); w1.bands_direction = 'X'; w2.bands_direction = 'Z'; ad = n.new('ShaderNodeMath')
    for w in (w1, w2): w.inputs['Scale'].default_value = weave / 6; w.inputs['Distortion'].default_value = .6; l.new(tc.outputs['Object'], w.inputs[0])
    l.new(w1.outputs[1], ad.inputs[0]); l.new(w2.outputs[1], ad.inputs[1]); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .0004; l.new(ad.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.new(b.outputs[0], o.inputs[0]); return m
def rings(h, name, prof, mat, open_=0., pleat=.04, nth=260, seed=0, twist=0., thick=.012, border=None):
    """prof: (height, half width, half depth, z centre, pleat factor) in MakeHuman units relative to the eyes; open_ = half angle left open at the front"""
    g = np.random.default_rng(seed); fr = [(k, g.uniform(0, 6.3), g.uniform(.4, 1) / (1 + k / 14)) for k in (3, 5, 8, 11, 15, 19, 26)]; pr = np.array(prof, float); u = np.linspace(0, 1, 90); P = np.stack([np.interp(u, np.linspace(0, 1, len(pr)), pr[:, i]) for i in range(5)], 1)
    for _ in range(6): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    th = np.linspace(open_, 2 * math.pi - open_, nth) + (0 if open_ else math.pi); V_ = []
    for j, (y, a, b, z, k) in enumerate(P):
        f = sum(q * np.sin(n * (th + twist * u[j]) + p + 1.3 * math.sin(u[j] * 3 + n)) for n, p, q in fr) * pleat * k; V_.append(np.stack([(a + f) * np.sin(th), h.ey + y + .25 * f, h.ez + z + (b + f) * np.cos(th)], 1))
    F_ = [(j * nth + i, j * nth + i + 1, (j + 1) * nth + i + 1, (j + 1) * nth + i) for j in range(89) for i in range(nth - 1)]; Q = np.concatenate(V_); o = mesh(h.name + name, B(Q), F_, mat, h.root); h.soft.append((o, Q, sm(-1.5, -.5, Q[:, 1] - h.ey)[:, None]))
    if border: o.data.materials.append(border[0]); o.data.polygons.foreach_set('material_index', [int(i < border[1] or i >= nth - 1 - border[1]) for j in range(89) for i in range(nth - 1)])
    q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = thick * .1; return o
def shirt(h, mat, drop=.25, off=.035):
    """a kurta grown from the body itself, pushed outwards; the neckline is cut by one tilted plane (drop = lower at the front)"""
    import bmesh
    v = h.v; y = v[h.fi].mean(1)[:, 1] - h.ey; f = h.fi[y < -1.15]; i = np.unique(f); r = np.full(len(v), -1); r[i] = np.arange(len(i)); n = np.zeros_like(v); c = np.cross(v[h.tri[:, 1]] - v[h.tri[:, 0]], v[h.tri[:, 2]] - v[h.tri[:, 0]]); [np.add.at(n, h.tri[:, k], c) for k in range(3)]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    o = mesh(h.name + '_kurta', B(v[i] + n[i] * off), r[f], mat, h.root); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=B([0, h.ey - 1.50 - drop * .5, h.ez - .75]), plane_no=B([0, 1, drop]), clear_outer=True); bm.to_mesh(me); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .0022; return o
def garment(h, mat, seed=0, neck=0.):
    """a loose, plain long top with sleeves: draped surfaces from the collar to the hips (no body shape shows)"""
    for sd in (-1, 1):
        n, m = 40, 60; g = np.random.default_rng(seed + sd + 5); V_ = []; pr = np.array([(-1.72, .95, .30, .34), (-1.90, 1.28, .42, .44), (-2.25, 1.50, .46, .50), (-3.2, 1.62, .44, .50), (-4.6, 1.72, .42, .48), (-7.2, 1.78, .42, .46)]); u = np.linspace(0, 1, n); P = np.stack([np.interp(u, np.linspace(0, 1, 6), pr[:, k]) for k in range(4)], 1); ph = g.uniform(0, 6, 4)
        for _ in range(5): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
        for y, x, a, b in P:
            for t in np.linspace(0, 2 * math.pi, m, endpoint=False): r = 1 + .035 * math.sin(3 * t + y * 2.1 + ph[0]) + .03 * math.sin(5 * t - y * 3.3 + ph[1]) + .02 * math.sin(y * 9 + 2 * t + ph[2]); V_.append((sd * x + a * r * math.sin(t), h.ey + y, h.ez - .66 + b * r * math.cos(t)))
        mesh(h.name + '_sleeve', B(V_), [(i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n - 1) for j in range(m)] + [tuple(range(m))], mat, h.root)
    return rings(h, '_top', [(-1.50 - neck, .58, .50, -.66, .1), (-1.58 - neck, .80, .62, -.66, .2), (-1.72, 1.10, .72, -.66, .3), (-1.95, 1.36, .82, -.64, .4), (-2.45, 1.44, .92, -.60, .7), (-3.2, 1.42, 1.00, -.55, 1.), (-4.6, 1.42, 1.04, -.52, 1.2), (-7.2, 1.55, 1.12, -.52, 1.4)], mat, 0, .034, seed=seed, thick=.02)
def show(*heads):
    for h in ALL:
        for o in [h.root, *h.root.children_recursive]: o.hide_render = h not in heads
ALL = []
def lr(d):       # '*' in a name = both sides
    o = {}
    for k, v in d.items(): o.update({k.replace('*', x): v for x in (('left', 'right') if '-*-' in k else ('Left', 'Right'))} if '*' in k else {k: v})
    return o
# ---- NAINA: 22, first night on the job ----
def naina():
    sk = skin_mat('nsk', .43, .16, pores=.30, wet=.10); h = Head('naina', {'head-oval': .55, 'head-fat-decr': .15, '*-eye-scale-incr': .42, '*-eye-height2-incr': .30, 'nose-scale-horiz-decr': .25, 'nose-point-up': .15, 'nose-hump-decr': .2, 'mouth-scale-horiz-decr': .20, 'mouth-lowerlip-volume-incr': .20, 'chin-width-decr': .35, 'chin-jaw-drop-decr': .2, '*-cheek-bones-incr': .15, 'neck-scale-horiz-decr': .25, '*-eye-bag-decr': .4}, (.43, .235, .145), sk, {'young': .82, 'child': .18}, lashes=1.15, ymin=1.72)
    e = eye_mat('ne', pupil=1.25); [o.data.materials.__setitem__(0, e) for o in h.eyes]; h.brows(h.hairm, 460, .95, lift=.005, tilt=-.02); hm = hair_mat('nh', .985, .25, .26); h.hair(hm, 'down', 3400, 12, seed=1, length=2.5, puff=.13, rad=.000045, wild=.022); yel = cloth_mat('mustard', (.62, .24, .025)); mar = cloth_mat('kurta', (.16, .022, .028)); garment(h, mar, 8, .08)
    rings(h, '_dup', [(-1.62, .50, .46, -.60, .3), (-1.40, .60, .54, -.56, .7), (-1.30, .74, .66, -.54, 1), (-1.42, .92, .80, -.52, 1.3), (-1.72, 1.12, .90, -.50, 1.5), (-2.02, 1.32, .98, -.50, 1.5), (-2.16, 1.26, .92, -.50, 1.2), (-2.08, 1.10, .78, -.50, .8)], yel, 0, .060, seed=3, twist=2.4); ALL.append(h); return h
# ---- KAMLA: the old night nurse everybody trusts ----
K0 = (.33, .175, .11)
def sari_hood(h, k=1.):
    white = cloth_mat('sari', tuple(k * x for x in (.66, .66, .62))); bord = cloth_mat('border', (.20, .018, .022))
    rings(h, '_hood', [(1.24, .03, .03, -.50, 0), (1.21, .36, .46, -.62, .2), (1.07, .66, .82, -.72, .35), (.72, .86, 1.00, -.78, .5), (.15, .93, 1.03, -.82, .6), (-.45, .92, 1.00, -.82, .8), (-1.05, .86, .92, -.80, 1.1), (-1.7, 1.42, 1.02, -.66, 1.4), (-2.3, 1.80, 1.12, -.60, 1.6), (-3.6, 1.95, 1.22, -.58, 1.7)], white, .62, .042, seed=6, border=(bord, 8))
def kamla(dead=False):
    sk = skin_mat('ksk', .50, .13, pores=.45, wrinkle=.34, wet=.05); h = Head('kamla', {'head-age-incr': .9, 'head-fat-decr': .30, '*-eye-bag-incr': .6, 'mouth-laugh-lines-in': .55, 'nose-hump-incr': .3, 'nose-scale-vert-incr': .2, '*-cheek-inner-decr': .45, 'mouth-upperlip-volume-decr': .4, 'mouth-lowerlip-volume-decr': .3, 'neck-double-incr': .15, '*-eye-scale-incr': .25, '*-eye-height2-incr': .15}, K0, sk, {'old': 1.}, teeth=(.50, .43, .30), weight='minweight', lashes=.6, ymin=1.72)
    e = eye_mat('ke', iris=(.55, 1.0, 1.0), pupil=.9, red=.12); [o.data.materials.__setitem__(0, e) for o in h.eyes]; gr = hair_mat('kh', rough=.35, color=(.46, .47, .50)); h.brows(hair_mat('kb', rough=.35, color=(.07, .07, .075)), 230, .85, rad=.000075); h.hair(gr, 'back', 5200, 12, seed=4, puff=.06, rad=.000085, wild=.012, low=.20)
    blouse = cloth_mat('blouse', (.09, .10, .11) if dead else (.52, .54, .54)); garment(h, blouse, 9, .10); sari_hood(h, .45 if dead else 1.)
    if dead:             # the same woman, the way she really looks
        h.paint(G0, lips=(.10, .085, .10), dark=1., blush=0, dead=1., veins=.6); e = eye_mat('gke', dead=.85, pupil=.45, red=.25); [o.data.materials.__setitem__(0, e) for o in h.eyes]; h.hair(hair_mat('gkh', .995, .1, .16, wet=.6), 'face', 12, 26, seed=11, length=1.7, puff=.035, rad=.000055, wild=.02)
    ALL.append(h); return h
KIND = lr({'*CheekUp': .6, '*LowerLidUp': .25}), lr({'mouth-corner-puller': .8, 'eyebrows-*-inner-up': .35})
WRONG = lr({'*UpperLidOpen': .9, 'JawDrop': .05, 'UpperLipUp': .25, '*CheekUp': .3}), lr({'mouth-corner-puller': 1.15, 'mouth-retraction': .7, 'mouth-part-later': .7, 'eyebrows-*-down': .35, 'neck-platysma': .4})
# ---- NUMBER EIGHT: the one under the sheet that was never counted ----
G0 = (.30, .345, .355)
def eight():
    sk = skin_mat('gsk', .36, .10, radius=(.5, .6, .7), pores=.40, wrinkle=.05, wet=.40); h = Head('eight', {'head-fat-decr': .9, '*-cheek-inner-decr': .9, '*-cheek-volume-decr': .5, '*-cheek-bones-incr': .7, '*-eye-scale-incr': .55, 'head-scale-vert-incr': .25, 'nose-scale-horiz-decr': .4, 'chin-width-decr': .5, 'neck-scale-horiz-decr': .5, 'head-age-incr': .35}, G0, sk, teeth=(.34, .28, .17), age={'young': .55, 'old': .45}, weight='minweight', lashes=.5, ymin=1.72)
    h.paint(G0, lips=(.10, .085, .10), dark=.9, blush=0, dead=1., veins=.45); e = eye_mat('ge', dead=.80, pupil=.55, red=.25); [o.data.materials.__setitem__(0, e) for o in h.eyes]; h.brows(h.hairm, 160, .8); hm = hair_mat('gh', .995, .1, .16, wet=.6); h.hair(hm, 'down', 2600, 12, seed=2, length=3.4, puff=.05, rad=.00005, wild=.035, part=.05); h.hair(hm, 'face', 15, 26, seed=11, length=1.9, puff=.035, rad=.000055, wild=.02)
    h.v[verts_of('helper-upper-teeth')] += [0, -.07, -.03]; garment(h, cloth_mat('shroud', (.30, .33, .34)), 10, .16); ALL.append(h); return h
# expression = (pose units, shape targets): brows and mouth corners come from the shape targets, jaw/lids/cheeks from the pose units
CALM = lr({'*CheekUp': .10}), lr({'mouth-corner-puller': .12})
FEAR = lr({'*UpperLidOpen': 1.15, 'JawDrop': .30, 'lowerLipDown': .5, 'Mouth*PullSide': .25}), lr({'eyebrows-*-inner-up': 1.1, 'eyebrows-*-up': .75, 'mouth-retraction': .55, 'neck-platysma': .6, 'nose-*-dilatation': .7})
CRY = lr({'*LowerLidUp': .55, '*CheekUp': .45, 'JawDrop': .13, 'NasolabialDeepener': .5}), lr({'eyebrows-*-inner-up': 1.35, 'eyebrows-*-down': .35, 'eye-*-slit': .12, 'mouth-depression': .95, 'mouth-retraction': .35, 'mouth-elevation': .35, 'nose-*-dilatation': .5, 'neck-platysma': .5})
N0 = (.43, .235, .145)
def light_warm(c, k=1., cold=1.): area(c + Vector((-.55, -.55, .28)), c, WARM, 7.5 * k, .28); area(c + Vector((.55, .35, .30)), c, COLD, 13 * cold, .35, .7); area(c + Vector((.45, -.65, -.05)), c, (.55, .70, 1), .9 * cold, .6)
def bokeh(c, y=2.6): 
    m, n, l, o = nodes('bulb'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .50, .16, 1); e.inputs[1].default_value = 16; l.new(e.outputs[0], o.inputs[0])
    for x, z, r in ((-.55, .62, .030), (.62, .95, .022)): q = mesh('bulb', *ball(r), m); q.location = c + Vector((x, y, z))
def ball(r): n = 16; v = [(r * math.sin(a) * math.cos(b), r * math.sin(a) * math.sin(b), r * math.cos(a)) for a in np.linspace(0, math.pi, n) for b in np.linspace(0, 2 * math.pi, 24, endpoint=False)]; return v, [(i * 24 + j, (i + 1) * 24 + j, (i + 1) * 24 + (j + 1) % 24, i * 24 + (j + 1) % 24) for i in range(n - 1) for j in range(24)]
def wall(c, col, y=3.2):
    m, n, l, o = nodes('wall'); b = n.new('ShaderNodeBsdfPrincipled'); t = n.new('ShaderNodeTexBrick'); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); t.inputs['Scale'].default_value = 3.2; t.offset = 0; t.inputs['Color1'].default_value = (*col, 1); t.inputs['Color2'].default_value = (*[x * .8 for x in col], 1); t.inputs['Mortar'].default_value = (.01, .012, .014, 1); t.inputs['Mortar Size'].default_value = .012; t.inputs['Brick Width'].default_value = .5; t.inputs['Row Height'].default_value = .5; l.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .35; l.new(b.outputs[0], o.inputs[0]); mesh('wall', [(-4, 0, -3), (4, 0, -3), (4, 0, 4), (-4, 0, 4)], [(0, 1, 2, 3)], m).location = c + Vector((0, y, 0)); area(c + Vector((-1.2, 1.6, 1.6)), c + Vector((-.7, y, .3)), (.45, .75, .85), 26, .6); area(c + Vector((1.4, 1.8, 1.4)), c + Vector((1, y, 0)), WARM, 9, .3)
def ec(h, dy=-.18): return Vector(B(h.Hd[0] @ np.array([0, h.ey + dy, h.ez]) + h.Hd[1]))
def out(n): sc.render.filepath = f'{OUT}/t_{n}.png'; bpy.ops.render.render(write_still=True)
if WHO[0][0] == 'k':
    h = kamla(); h.pose({}); c = ec(h); light_warm(c, .9); bokeh(c); wall(c, (.10, .17, .17))
    for s_ in WHO:
        if s_ == 'k_kind': h.paint(K0, lips=(.22, .085, .07), dark=.35, blush=.10); h.pose(KIND[0], targets=KIND[1], gaze=(.06, -.03), head=(.04, .14, -.05)); shoot(ec(h), (.03, -.92, .02), 70, (0, 0, -.03))
        if s_ == 'k_wrong': h.paint(K0, lips=(.20, .06, .055), dark=.75, blush=.0); h.pose(WRONG[0], targets=WRONG[1], gaze=(0, .20), head=(.20, .0, .10)); shoot(ec(h), (0, -.72, .02), 70, (0, 0, -.015))
        out(s_)
if WHO[0][0] == 'g':
    h = eight(); h.pose({}); c = ec(h); wall(c, (.05, .09, .10))
    for s_ in WHO:
        L = []
        if s_ == 'g_still': h.pose(lr({'*UpperLidOpen': .3}), targets=lr({'mouth-corner-puller': .5}), gaze=(0, .06), head=(.10, 0, .16)); L += [area(c + Vector((-.5, -.35, .45)), c, COLD, 9, .25), area(c + Vector((.5, .4, .2)), c, (.4, .8, .9), 9, .3), area(c + Vector((.35, -.7, -.1)), c, COLD, 1.6, .3)]; shoot(ec(h), (0, -.80, -.02), 70, (0, 0, -.02))
        if s_ == 'g_scream': h.pose(lr({'*UpperLidOpen': 1.6, 'JawDrop': 1.55, 'UpperLipUp': 1.6}), targets=lr({'mouth-open': .8, 'mouth-retraction': .4, 'eyebrows-*-down': 1.2, 'nose-*-elevation': .9, 'nose-*-dilatation': 1, 'neck-platysma': 1}), gaze=(0, .05, .05), head=(-.02, 0, -.09)); L += [area(c + Vector((-.25, -.6, -.45)), c, (1, .13, .06), 5.5, .2), area(c + Vector((.4, -.45, .4)), c, (.65, .85, 1), 3.6, .2), area(c + Vector((.4, .5, .2)), c, (1, .1, .05), 12, .3)]; shoot(ec(h), (.0, -.42, -.03), 42, (0, 0, -.035), fst=4)
        out(s_); [bpy.data.objects.remove(o) for o in L]
if WHO[0][0] == 'n':
    h = naina(); h.pose({}); c = ec(h); light_warm(c); bokeh(c); wall(c, (.10, .17, .17))
    for s_ in WHO:
        for o in h.tears: bpy.data.objects.remove(o)
        h.tears = []
        if s_ == 'n_calm': h.paint(N0, blush=.16, dark=.30); h.pose(CALM[0], targets=CALM[1], gaze=(.10, -.02), head=(.02, .16, .03)); shoot(ec(h), (.03, -1.0, .02), 70, (0, 0, -.045))
        if s_ == 'n_fear': h.paint(N0, blush=.08, dark=.42); h.pose(FEAR[0], targets=FEAR[1], gaze=(-.42, .02), head=(-.03, .20, .05)); shoot(ec(h), (.02, -.80, -.02), 70, (0, 0, -.02))
        if s_ == 'n_cry': h.paint(N0, blush=.20, dark=.45, tearful=1.); h.pose(CRY[0], targets=CRY[1], gaze=(.03, .16), head=(.12, -.10, -.06)); [h.tear(*t) for t in ((1, .02, -.13, -.95, .011, .024, 1), (-1, .03, -.13, -.62, .010, .024, 2), (-1, -.07, -.14, -.42, .007, .014, 5))]; shoot(ec(h), (-.02, -.72, -.03), 70, (0, 0, -.015))
        sc.render.filepath = f'{OUT}/t_{s_}.png'; bpy.ops.render.render(write_still=True)
if WHO[0][0] == 'm':          # m0/2 = every 2nd frame from 0: a 3 s acting test (12.5 pictures/s): calm, a blink, a sound, fear, two spoken words
    a, st = map(int, WHO[0][1:].split('/')); h = naina(); h.pose({}); c = ec(h); light_warm(c); bokeh(c); wall(c, (.10, .17, .17)); h.paint(N0, blush=.12, dark=.36); N = 38
    def bump(t, at, w): return max(0, 1 - abs(t - at) / w)
    for f in range(a, N, st):
        t = f / 12.5; k = float(sm(1.05, 1.30, t)); k += .18 * math.sin(min(1, max(0, t - 1.3) / .4) * math.pi); bl = max(bump(t, .55, .11), bump(t, 2.72, .11)); talk = k * (.9 * bump(t, 1.85, .14) + .6 * bump(t, 2.12, .10) + .95 * bump(t, 2.42, .16)); U, T = {}, {}
        for (u, tt), q in ((CALM, 1 - k), (FEAR, k)):
            for x, v in u.items(): U[x] = U.get(x, 0) + v * q
            for x, v in tt.items(): T[x] = T.get(x, 0) + v * q
        U['JawDrop'] = U.get('JawDrop', 0) * .5 + .55 * talk; U['LipsKiss'] = .45 * bump(t, 2.12, .12); s_ = float(sm(1.0, 1.12, t)); sh = .006 * k * math.sin(f * 2.3)
        for sd in ('Left', 'Right'): U[sd + 'UpperLidOpen'] = U.get(sd + 'UpperLidOpen', 0) * (1 - bl); U[sd + 'UpperLidClosed'] = 1.0 * bl
        h.pose(U, targets=T, gaze=(.10 - .55 * s_, -.02), head=(.02 - .05 * k + sh, .16 - .20 * float(sm(1.15, 1.6, t)), .03 + .03 * k + sh)); shoot(c, (.03, -.98 + .16 * t / 3, .02), 70, (0, 0, -.03 + .005 * math.sin(t * 2)), focus=ec(h)); sc.render.filepath = f'{OUT}/m_{f:03d}.png'; bpy.ops.render.render(write_still=True)

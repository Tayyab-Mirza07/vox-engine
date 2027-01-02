"""Blender film for FINAL HOURS #19 (src/bunker): one absolute timeline (frame numbers = frames of the Short), faceless figures only, no emblems.
usage: blender-env/bin/python scripts/bunker3d/film.py OUTDIR SHOT worker workers scale% samples    env THREADS, FRAMES=a,b (absolute), FORCE
   film.py OUTDIR shots 0 1 50 1   -> only writes OUTDIR/shots.json (cuts for scripts/kaali3d/assemble.py)
Helpers (materials, SDF people, lamps, camera) are shared with scripts/challenger3d/film.py."""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, SHOT, WK, NW, SCALE, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
_T = json.load(open(HERE + '/../../src/bunker/timings.json'))['lines']; q = lambda l, k: round([w for s in _T[l]['sentences'] for w in s['words']][k]['start'] * 30)
E_ = 4
CUTS = [(0, 'photo'), (q(1, 0) - E_, 'B1'), (q(1, 7) - E_, 'C1'), (q(2, 0) - E_, 'R1'), (q(2, 3) - E_, 'X1'), (q(2, 13) - E_, 'R2'), (q(3, 0) - E_, 'T1'), (q(3, 7) - E_, 'H1'), (q(4, 0) - E_, 'V1'), (q(5, 0) - E_, 'quiz'), (q(6, 0) - E_, 'D1'),
        (q(7, 0) - E_, 'W1'), (q(8, 0) - E_, 'Z1'), (q(8, 10) - E_, 'G1'), (q(9, 0) - E_, 'S1'), (q(9, 13) - E_, 'J1'), (q(9, 18) - E_, 'B2'), (q(10, 5) - E_, 'Q1'), (q(11, 0) - E_, 'chart'), (q(11, 9) - E_, 'B3'), (q(11, 14) - E_, 'chart2'), (q(12, 0) - E_, 'Q2'),
        (q(12, 3) - E_, 'photo2'), (q(12, 10) - E_, 'map'), (q(13, 0) - E_, 'photo3'), (q(13, 8) - E_, 'map2'), (q(14, 0) - E_, 'Q3'), (q(14, 5) - E_, 'C2'), (q(14, 20) - E_, 'C3'), (q(15, 0) - E_, 'A1'), (q(15, 8) - E_, 'L1'), (q(15, 17) - E_, 'photo4'), (q(16, 0) - E_, 'end')]
END = round(json.load(open(HERE + '/../../src/bunker/timings.json'))['total'] * 30); SH = [[a, (CUTS[i + 1][0] if i + 1 < len(CUTS) else END), n] for i, (a, n) in enumerate(CUTS)]; os.makedirs(OUT, exist_ok=True)
json.dump({'J': 0, 'shots': SH}, open(OUT + '/shots.json', 'w'))
if SHOT == 'shots': print(SH); sys.exit()
src = open(HERE + '/../challenger3d/film.py').read().split('# ================= shots')[0].replace('/challenger/', '/bunker/'); sys.argv = ['x', OUT, SHOT, '0', '0', '1', str(SCALE), str(SPP)]; exec(src)
MY = {n: (a, b) for a, b, n in SH if n[0] == SHOT and n[1:].isdigit()}
CON = mat('con', (.085, .088, .090), (.15, .15, .145), .88, 2.2, .5); CONF = mat('conf', (.045, .046, .048), (.085, .083, .080), .55, 3, .35, coat=.25); IRON = mat('iron', (.075, .085, .085), (.13, .115, .09), .5, 5, .35, metal=.5); GOLD = mat('gold', (.85, .52, .14), (.95, .64, .22), .18, 9, .12, metal=1); RED_ = mat('redbox', (.16, .012, .018), (.22, .022, .026), .45, 26, .25, coat=.35)
DUST = mat('dust', (1, .8, .5), None, 1, 5, 0, emit=(1, .78, .5), power=1.1); UNI = mat('uni', (.042, .042, .027), (.060, .058, .038), .9, 45, .3, sheen=.4); DARKU = mat('darku', (.030, .032, .034), (.045, .047, .05), .85, 40, .2, sheen=.4); DRESS = mat('dress', (.075, .085, .115), (.10, .11, .145), .92, 40, .3, sheen=.5); BRN = mat('brn', (.050, .022, .010), (.085, .040, .018), .5, 70, .5)
LAP = ((.09, .34, .80), (-.07, .35, .80)), ((.31, .12, .92), (-.31, .12, .92)); TAB = ((.17, .55, .81), (-.15, .56, .81)), ((.34, .26, .86), (-.34, .26, .86)); STAND = ((.24, .06, .74), (-.24, .06, .74)), ((.27, -.02, 1.0), (-.27, -.02, 1.0))
def boom(f, *hits):
    """0..1 after each shell hit"""
    return max([math.exp(-(f - h) / 9) for h in hits if f >= h] or [0])
def woman(loc, turn, hands=LAP, **k):
    r, h = person(loc, turn, DRESS, SKIN, BRN, *hands, shirt=SHIRT, **k); by = k.get('bow', 0)
    bob = sdf(lambda Q: np.maximum(su(ell(Q, (0, -.022, 1.60), (.103, .108, .112)), ell(Q, (0, -.045, 1.50), (.112, .075, .085)), .05), Q[..., 1] * .75 - (Q[..., 2] - 1.60) * .55 - .012 - .05 * np.abs(Q[..., 0]) / .1 * 0), (-.16, -.18, 1.36), (.16, .14, 1.76), .008, BRN); bob.location = (0, by, -.062)
    bun = ball((0, 0, 0), (.045, .040, .042), BRN); bun.location = (0, by - .135, 1.50); bpy.context.view_layer.update(); M = [bob, bun]
    for o in M: o.parent = h; o.matrix_parent_inverse = Matrix.Translation((0, by + .01, 1.40)).inverted()
    return r, h
from mathutils import Matrix
def cap_(h, by, m):   # plain peaked cap, no badge
    a = [cyl((0, by + .0, 1.575), (0, by + .0, 1.618), .098, m, .100), cyl((0, by + .0, 1.618), (0, by - .01, 1.655), .125, m, .118, bev=.012)]; v = box((0, by + .115, 1.572), (.13, .075, .010), BLACK, .004, (-.35, 0, 0))
    for o in a + [v]: o.parent = h; o.matrix_parent_inverse = Matrix.Translation((0, by + .01, 1.40)).inverted()
def helmet(h, by, m):
    o = sdf(lambda Q: np.maximum(ell(Q, (0, .0, 1.60), (.118, .138, .125)), 1.565 - Q[..., 2] + .10 * Q[..., 1]), (-.16, -.17, 1.5), (.16, .17, 1.76), .009, m); o.location = (0, by, -.055); o.parent = h; o.matrix_parent_inverse = Matrix.Translation((0, by + .01, 1.40)).inverted()
def minibox(loc, open_=True):
    """the small burgundy box; returns (root, lid empty, inner light)"""
    r = empty(); a, b, c = .20, .14, .055; ps = [box((0, 0, .006), (a, b, .012), RED_, .003)] + [box((s * (a / 2 - .006), 0, c / 2), (.012, b, c), RED_, .003) for s in (-1, 1)] + [box((0, s * (b / 2 - .006), c / 2), (a, .012, c), RED_, .003) for s in (-1, 1)] + [box((0, 0, .016), (a - .03, b - .03, .012), mat('satin', (.55, .50, .40), None, .5, 30, .5, sheen=.6), .004)]
    lid = empty((0, b / 2, c)); lp = [box((0, 0, c + .012), (a + .006, b + .006, .024), RED_, .006), box((0, -b / 2 - .005, c + .002), (.026, .006, .03), GOLD, .003)] + [cyl((x, b / 2 + .004, c), (x + .03, b / 2 + .004, c), .006, GOLD) for x in (-.07, .04)]
    for o in lp: parent(o, lid)
    br = bridge(.55); br.location = (0, 0, .034); L_ = light('POINT', (0, 0, .10), (0, 0, 0), (1, .62, .22), 0, .03)
    for o in ps + [lid, br, L_]: parent(o, r)
    r.location = loc; return r, lid, L_
def bridge(s=1., m=None):
    """a gold dental bridge (an object: four joined crowns), about 7 cm * s wide in the scene"""
    def fn(Q):
        d = None
        for i, x in enumerate((-.033, -.011, .012, .034)):
            y = -.35 * x * x * 30; e = ell(Q, (x, y, .0), (.0135, .0115 + .001 * (i % 2), .016)); e = np.maximum(e, -(L2(Q - np.array((x, y, .021))) - .0085)); d = e if d is None else su(d, e, .005)
        return su(d, cap(Q, (.034, -.012, -.006), (.056, -.028, -.012), .0035, .0022), .005)
    o = sdf(fn, (-.056, -.05, -.026), (.066, .026, .024), .0011, m or GOLD, 'bridge'); o.scale = (s,) * 3; return o
def table(x, y, w, d, z=.75, m=None): box((x, y, z - .025), (w, d, .05), m or WOOD, .015); [cyl((x + a * (w / 2 - .08), y + b * (d / 2 - .08), 0), (x + a * (w / 2 - .08), y + b * (d / 2 - .08), z - .05), .03, WOOD) for a in (-1, 1) for b in (-1, 1)]
def room(w, y0, y1, h=2.6, m=None, end=True):
    m = m or CON; box((0, (y0 + y1) / 2, -.05), (w, y1 - y0, .1), CONF, 0); box((0, (y0 + y1) / 2, h + .05), (w, y1 - y0, .1), m, 0); [box((s * (w / 2 + .05), (y0 + y1) / 2, h / 2), (.1, y1 - y0, h), m, 0) for s in (-1, 1)]
    if end: box((0, y1 + .05, h / 2), (w, .1, h), m, 0)
def cage(x, y, z, p=60):   # bulkhead lamp in a wire cage; returns its light
    ball((x, y, z), (.05, .05, .065), BULB); [cyl((x + .075 * math.cos(a), y + .075 * math.sin(a), z + .07), (x + .06 * math.cos(a), y + .06 * math.sin(a), z - .09), .004, BLACK) for a in np.arange(0, 6.28, 1.05)]; cyl((x, y, z + .06), (x, y, z + .10), .085, BLACK); L = light('POINT', (x, y, z - .10), (0, 0, 0), (1, .66, .34), p, .06); L.visible_glossy = False; return L
def fog(col_, a, b, mx=.97):
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith(('beam', 'fire')): continue
        n, l = m.node_tree.nodes, m.node_tree.links; o = next(q_ for q_ in n if q_.type == 'OUTPUT_MATERIAL')
        if not o.inputs[0].links: continue
        s0 = o.inputs[0].links[0].from_socket; cd = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = a; mr.inputs['From Max'].default_value = b; mr.inputs['To Max'].default_value = mx; em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*col_, 1); ms = n.new('ShaderNodeMixShader'); l.new(cd.outputs['View Distance'], mr.inputs[0]); l.new(mr.outputs[0], ms.inputs[0]); l.new(s0, ms.inputs[1]); l.new(em.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], o.inputs[0])
def fire(c, w, h, power=1.6):
    """additive fire card facing -y at c (bottom centre); returns update(f, amount)"""
    fx, fz = 84, 110; GX, GZ = [a.ravel() for a in np.meshgrid(np.linspace(-1, 1, fx), np.linspace(0, 1, fz))]; fm = bpy.data.materials.new('fire'); fm.use_nodes = True; n, l = fm.node_tree.nodes, fm.node_tree.links; n.clear(); ou = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs[1].default_value = power; tr = n.new('ShaderNodeBsdfTransparent'); ad = n.new('ShaderNodeAddShader'); vc = n.new('ShaderNodeVertexColor'); vc.layer_name = 'c'; l.new(vc.outputs['Color'], em.inputs[0]); l.new(em.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ou.inputs[0])
    o = obj('fire', np.c_[c[0] + GX * w, GX * 0 + c[1], c[2] + GZ * h], [(j * fx + i, j * fx + i + 1, (j + 1) * fx + i + 1, (j + 1) * fx + i) for j in range(fz - 1) for i in range(fx - 1)], fm); o.visible_shadow = False; ca = o.data.color_attributes.new('c', 'FLOAT_COLOR', 'POINT')
    def up(f, a=1.):
        t = f / 30; u = GX + .15 * np.sin(GZ * 4.5 - t * 9 + GX) * GZ + .04 * np.sin(GZ * 11 - t * 15 + GX * 3) * GZ + .05 * np.sin(GZ * 29 - t * 23 + GX * 6); H = .34 + .26 * np.abs(np.sin(u * 4.3 + .6 * np.sin(t * 3))) + .16 * np.sin(u * 9 + t * 4) + .14 * (1 - u * u)
        k = np.clip((H * 1.15 - GZ) / .42, 0, 1) * np.clip((.98 - np.abs(u)) / .35, 0, 1) * np.clip(GZ / .05, 0, 1) * (.75 + .25 * np.sin(u * 21 + GZ * 12 - t * 19)) * a; ca.data.foreach_set('color', np.c_[k ** .8, .40 * k ** 1.9, .07 * k ** 3.6, k * 0 + 1].astype('f').ravel()); o.data.update()
    return up
def ground(lo, hi, fn, m, n=170):
    X, Y = [a.ravel() for a in np.meshgrid(np.linspace(lo[0], hi[0], n), np.linspace(lo[1], hi[1], n))]; return obj('ground', np.c_[X, Y, fn(X, Y)], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], m)
def tree(x, y, h, seed, m, z=0):
    g = np.random.default_rng(seed)
    def br(p, d, L, r, k):
        e = p + d * L; cyl(p, e, r, m, r * .68, 9)
        if k: [br(p + d * L * g.uniform(.6, 1), (lambda v: v / np.linalg.norm(v))(d + g.normal(0, .55, 3) + np.array((0, 0, .1))), L * g.uniform(.55, .75), r * .55, k - 1) for _ in range(3)]
    br(np.array((x, y, z), float), np.array((.04, 0, 1.)), h * .42, h * .032, 3)
SEG = lambda f: next((n for n, (a, b) in MY.items() if a <= f < b), None)
S_ = {n: v[0] for n, v in MY.items()}; K = lambda f, n, pre=20: ease(MY[n][0] - pre, MY[n][1], f)

# ================= shots =================
if SHOT == 'B':
    world((.006, .008, .014)); room(4, -3, 2.6, 2.7); table(0, .15, 1.6, .95); LP = lamp(.06, .25, 1.72, .9); LP.children[3].data.energy = 95
    who, wh = person((0, .82, 0), math.pi, UNI, SKIN, BRN, ((.155, .60, .800), (-.150, .60, .800)), ((.36, .30, .84), (-.36, .30, .84)), bow=.06, headbow=.3, shirt=None); BX, LID, GL = minibox((0, .16, .752)); BX.scale = (1.12,) * 3
    light('AREA', (-1.6, -.9, 1.7), (0, .2, .8), (.40, .58, 1), 32, .7); light('AREA', (1.4, 1.9, 1.9), (0, .6, 1.1), (.45, .62, 1), 34, .7); mv, _ = swarm(90, (-.6, -.05, .76), (.6, .9, 1.7), .0013, DUST); shut = q(9, 24)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.0012 * f, .0008 * f, .0009 * f))); LP.rotation_euler = (.02 * math.sin(f * .05), .03 * math.sin(f * .043), 0)
        if n == 'B1': t = 1.05 * back(ease(MY[n][0] + 6, MY[n][0] + 30, f), 1.2) - .85 * ease(MY[n][1] - 22, MY[n][1] - 4, f); c = camera(mix((-.10, -1.02, 1.38), (.02, -.52, 1.16), k), mix((0, .17, .84), (0, .17, .80), k), 34, (0, .12, .80), 2.6, f)
        elif n == 'B2': t = 1.25 * (1 - ease(shut - 12, shut, f)); b = boom(f, shut); camera(mix((.32, -.72, 1.22), (.16, -.60, 1.12), k), (0, .17, .80 - .006 * b), 34, (0, .12, .80), 2.8, f)
        else: o = q(11, 11); t = 1.75 * back(ease(o - 3, o + 13, f), 1.1); camera(mix((-.20, -.55, 1.20), (0, -.22, 1.14), k), mix((0, .17, .80), (0, .17, .785), k), 36, (0, .15, .79), 3, f)
        LID.rotation_euler = (max(0, t), 0, 0); GL.data.energy = 1.5 * min(1, max(0, t)); wh.rotation_euler = (wh['b'] - .05 * math.sin(f * .04), 0, .03 * math.sin(f * .031))
elif SHOT == 'C':
    world((.004, .006, .012)); W_, D_ = 2.3, 3.2; box((0, D_ / 2, -.05), (W_, D_, .1), CONF, 0); box((0, D_ / 2, 2.75), (W_ + .4, D_, .1), CON, 0); [box((s * (W_ / 2 + .05), D_ / 2, 1.35), (.1, D_, 2.8), CON, 0) for s in (-1, 1)]
    # back wall with a barred window
    wz, ww, wh_ = 2.05, .62, .46; box((0, D_ + .1, (wz - wh_ / 2) / 2), (W_, .2, wz - wh_ / 2), CON, 0); box((0, D_ + .1, (2.8 + wz + wh_ / 2) / 2), (W_, .2, 2.8 - wz - wh_ / 2), CON, 0); [box((s * (W_ / 4 + ww / 4), D_ + .1, wz), (W_ / 2 - ww / 2, .2, wh_ + .02), CON, 0) for s in (-1, 1)]; [cyl((x, D_ + .06, wz - .25), (x, D_ + .06, wz + .25), .014, IRON) for x in np.linspace(-.24, .24, 5)]
    SKY = mat('sky', (0, 0, 0), None, .5, 5, 0, emit=(.42, .60, 1), power=1.2); box((0, D_ + .6, wz), (1.6, .02, 1.4), SKY, 0); sun = light('SPOT', (.5, D_ + 1.6, 3.2), (-.1, 1.2, .2), (.70, .82, 1), 900, .05, 40, .3); shaft = beam((.55, .70, 1), .10, 3.6, .75, .24); shaft.scale = (1, .75, 1)
    # bed along the left wall, a tin mug and bowl
    box((-.72, 2.15, .40), (.74, 1.8, .10), mat('matt', (.14, .14, .13), (.20, .19, .17), .95, 25, .6), .04); [cyl((x, y, 0), (x, y, .62), .02, IRON) for x in (-1.07, -.37) for y in (1.27, 3.03)]; cyl((-1.07, 1.27, .60), (-.37, 1.27, .60), .018, IRON); cyl((.70, 2.8, 0), (.70, 2.8, .45), .16, WOOD); cyl((.66, 2.76, .45), (.66, 2.76, .53), .035, STEEL, .038)
    w, wh = woman((-.42, 2.10, -.10), -math.pi / 2 - .35, headbow=.45, bow=.10)
    # corridor and the steel door (hinged on the right), seen from outside in C1
    box((0, -1.6, -.05), (2.7, 3.4, .1), CONF, 0); [box((s * (.42 + (W_ / 2 - .42 + .2) / 2), -.10, 1.4), (W_ / 2 - .42 + .2, .2, 2.8), CON, 0) for s in (-1, 1)]; box((0, -.10, 2.42), (.86, .2, .80), CON, 0); hinge = empty((.42, -.20, 0)); dp = [box((0, -.22, 1.01), (.84, .06, 2.0), IRON, .012)] + [box((0, -.262, z), (.80, .02, .07), IRON, .004) for z in (.3, 1.0, 1.75)] + [box((0, -.262, 1.48), (.24, .02, .10), BLACK, .004)] + [ball((x, -.262, z), .014, STEEL) for x in (-.36, .36) for z in np.arange(.15, 1.95, .2)] + [cyl((-.44, -.29, 1.0), (-.20, -.29, 1.0), .022, STEEL), box((-.32, -.27, 1.0), (.10, .05, .12), IRON, .01)]; [parent(o, hinge) for o in dp]
    cl = cage(-.75, -1.0, 2.35, 26); inn = light('POINT', (.45, 1.2, 2.35), (0, 0, 0), (1, .74, .45), 5, .1); fl_ = light('AREA', (1.0, .3, 1.6), (-.4, 2.1, .9), (.45, .60, 1), 30, .8); mv, _ = swarm(170, (-1.1, .2, .1), (1.1, 3.1, 2.5), .0022, mat('dustb', (1, 1, 1), None, 1, 5, 0, emit=(.75, .85, 1), power=1)); slam = q(1, 15) + 2
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.0013 * f, .0007 * f, -.0010 * f))); w.scale = (1, 1, 1 + .005 * math.sin(f * .08)); wh.rotation_euler = (wh['b'] + .03 * math.sin(f * .05), 0, .03 * math.sin(f * .037)); d = 0; e = 1; cl.data.energy = 26 if n == 'C1' else 0
        if n == 'C1':
            t = ease(slam - 26, slam, f); d = 1.75 * (1 - t ** 1.6); b = boom(f, slam); camera(mix((-.28, -2.75, 1.45), (-.10, -2.05, 1.42), k), mix((-.04, .6, 1.16), (-.02, .2, 1.22 + .012 * b), k), 29, (0, .6, 1.2) if f < slam - 8 else (0, -.2, 1.2), 3.6, f, 1.5 + 5 * b); x = 0.3
        elif n == 'C2': x = ((f - MY[n][0]) / 24.) % 1; e = max(0, math.sin(x * math.pi)) if f > q(14, 13) - 6 else .7; camera(mix((.86, .15, 1.62), (.62, .62, 1.42), k), mix((-.35, 2.2, 1.0), (-.38, 2.1, 1.0), k), 25, (-.4, 2.1, 1.2), 3.4, f)   # days and nights race past the window
        else: x = .5; e = .55; camera(mix((.92, 1.02, 1.12), (.62, 1.42, 1.16), k), (-.36, 2.10, 1.16), 27, (-.38, 2.1, 1.35), 2.6, f); wh.rotation_euler = (wh['b'] + .42 * ease(q(14, 26) - 4, q(14, 29), f), 0, .02 * math.sin(f * .04))
        hinge.rotation_euler = (0, 0, d); xx = .95 - 1.9 * x if n == 'C2' else .5; aim(sun, (xx, D_ + 1.5, 3.3), (-.3 - xx * .5, 1.7, .35)); sun.data.energy = 1500 * e; c_ = mix((.85, .72, .55), (.35, .5, 1), 1 - e); P(SKY)['Emission Strength'].default_value = .10 + 2.4 * e; P(SKY)['Emission Color'].default_value = (*c_, 1); aim(shaft, (0, D_ - .02, wz + .02), (-.3 - xx * .5, 1.7, .35)); shaft.data.materials[0].node_tree.nodes['Emission'].inputs[0].default_value = (*mix((.8, .75, .6), (.3, .45, 1), 1 - e), 1); shaft.hide_render = e < .12; inn.data.energy = 9
elif SHOT == 'R':
    world((.020, .018, .026)); g = np.random.default_rng(4); BR = mat('br', (.040, .034, .032), (.075, .060, .052), .95, 4, .6); GLOW = mat('glow', (0, 0, 0), None, .5, 5, 0, emit=(1, .30, .06), power=4)
    def ruin(x, y, w, h, s, lit):   # facade with window holes and a broken top
        nx, nz = max(2, int(w / .8)), max(2, int(h / 1.1)); cw, ch = w / nx, h / nz
        for i in range(nx):
            top = nz - int(g.integers(0, max(1, nz // 2 + 1)))
            for j in range(top):
                X, Z = x - w / 2 + (i + .5) * cw, (j + .5) * ch; J_ = lambda v: v * g.uniform(.9, 1.05)
                box((X, y, Z - ch * .34), (cw * 1.01, .29, ch * .36), BR, .01); box((X, y, Z + ch * .36), (cw * 1.01, .29, ch * .34), BR, .01); [box((X + s_ * cw * .40, y, Z), (cw * .42, .3, ch), BR, .01) for s_ in (-1, 1)]
                box((X, y + .35, Z), (cw * .7, .02, ch * .7), GLOW if lit and g.random() < .38 else BLACK, 0)
            box((x - w / 2 + (i + .5) * cw, y, top * ch + .1), (cw * g.uniform(.3, .9), .3, g.uniform(.2, .8)), BR, .02, (0, g.uniform(-.5, .5), 0))
    for a in ((-4.4, 9, 5.5, 7.5, 1, 0), (4.6, 10, 5.5, 8.5, 2, 1), (-2.2, 18, 6, 10, 3, 1), (4, 21, 7, 11, 4, 0), (-9, 15, 6, 11, 5, 1)): ruin(*a)
    ground((-9, -4), (9, 24), lambda X, Y:   .03 * np.sin(X * 1.7 + 1) * np.cos(Y * 1.3) + .22 * np.exp(-((np.abs(X) - 3.6) / 1.2) ** 2) + .008 * np.sin(X * 6 + Y * 5), mat('street', (.030, .029, .030), (.060, .056, .052), .72, 9, .8, coat=.12)); [box((g.choice((-1, 1)) * abs(g.normal(2.9, .8)), g.uniform(1.5, 14), .15), g.uniform(.12, .6, 3), BR, .02, g.uniform(-1, 1, 3)) for _ in range(70)]
    MENS, LEGS = [], []
    def stride(i, u):   # legs swing under the coat, boots stay on the street
        bd, B0, bt = LEGS[i]; w = np.clip((.66 - B0[:, 2]) / .55, 0, 1); C = B0.copy()
        for s_, o in ((1, bt[0]), (-1, bt[1])): p_ = u + (0 if s_ > 0 else math.pi); dy, dz = .17 * math.sin(p_), .085 * max(0, math.cos(p_)); m_ = (B0[:, 0] * s_ > 0); C[m_, 1] += (w * dy)[m_]; C[m_, 2] += (w * dz)[m_]; o.location = (s_ * .10, dy, dz); o.rotation_euler = (-.35 * max(0, math.cos(p_)), 0, 0)
        bd.data.vertices.foreach_set('co', C.ravel()); bd.data.update()
    for i, (x, y) in enumerate(((-.75, 2.5), (.55, 3.3), (-.15, 4.9), (1.5, 5.6))):
        r, h = person((x, y, 0), .06 * (i - 1), UNI, SKIN, BRN, ((.12, .34, 1.02), (-.16, .20, 1.12)), ((.33, .02, .98), (-.32, .02, .98)), seated=False, bow=.05, headbow=.10); helmet(h, .05, UNI); rf = [cyl((.16, .02, .86), (-.24, .60, 1.34), .016, BLACK), cyl((.20, -.05, .80), (.10, .10, .94), .032, WOOD)]; [setattr(o, 'parent', r) for o in rf]; sk = sdf(lambda Q: cap(Q, (0, .02, 1.0), (0, 0, .42), .165, .205), (-.32, -.32, .3), (.32, .32, 1.25), .02, UNI); sk.parent = r; MENS.append((r, h, x, y))
        bd = next(o for o in r.children if o.name.startswith('body')); B0 = np.array([v.co[:] for v in bd.data.vertices]); bt = [sdf(lambda Q: su(cap(Q, (0, -.02, .055), (0, .13, .045), .055, .046), cap(Q, (0, 0, .06), (0, 0, .22), .052, .066), .03), (-.09, -.10, -.01), (.09, .20, .30), .012, BLACK, 'boot') for _ in (0, 1)]
        for o in bt: o.parent = r
        LEGS.append((bd, B0, bt))
    FI = [fire((-2.9, 8.7, 2.2), 1.3, 3.2), fire((3.4, 17, .2), 2.6, 5)]; fl = [light('POINT', (-2.9, 8.0, 3), (0, 0, 0), (1, .42, .12), 900, .8), light('POINT', (3.4, 15, 2), (0, 0, 0), (1, .42, .12), 2200, 1)]; sh = light('POINT', (.5, 27, 7), (0, 0, 0), (1, .74, .46), 0, 2); moon = light('AREA', (-5, -4, 7), (0, 4, 0), (.38, .52, 1), 420, 2); mv, _ = swarm(420, (-4, -1, 0), (4, 12, 7), .012, mat('emb', (1, .4, .1), None, 1, 5, 0, emit=(1, .36, .08), power=6)); bm = beam((.55, .68, 1), .05, 30, 2.2, .3)
    fog((.060, .040, .036), 5, 30, .92); world((.050, .036, .036)); H_ = [S_['R1'] + 12, S_['R1'] + 47, S_['R2'] + 8, S_['R2'] + 52]
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.012 * f, -.004 * f, .020 * f))); b = boom(f, *H_); sh.data.energy = 30000 * b; world(mix((.050, .036, .036), (.30, .17, .10), b * .6)); [u(f + 40 * i) for i, u in enumerate(FI)]; fl[0].data.energy = 900 * (.8 + .2 * math.sin(f * .7) + .15 * math.sin(f * 1.9)); aim(bm, (-3, 24, 1), (-3 + 6 * math.sin(f * .012), 26, 14))
        for i, (r, h, x, y) in enumerate(MENS): u = f * .16 + i * 1.7; X_, Y_ = x + .02 * math.sin(u), y + (.020 * (f - S_['R2']) if n == 'R2' else -9); r.location = (X_, Y_, .03 * math.sin(X_ * 1.7 + 1) * math.cos(Y_ * 1.3) - .012); r.rotation_euler = (-.05, .025 * math.sin(u), .06 * (i - 1) + .05 * math.sin(u)); h.rotation_euler = (h['b'], 0, .30 * math.sin(f * .05 + i * 2)); stride(i, u)
        if n == 'R1': camera(mix((.6, -2.6, 1.1), (.2, -.6, 1.7), k), mix((0, 9, 4.0), (0, 9, 3.6), k), 25, (0, 8, 3), 5, f, 1.5 + 6 * b)
        else: camera(mix((-.10, -.35, 1.42), (.05, .55, 1.50), k), (.1, 6, 1.75), 27, (0, 3.6, 1.4), 3.6, f, 2.5 + 6 * b)
elif SHOT == 'X':   # the garden cut open: the camera sinks through soil and concrete into the bunker
    world((.022, .022, .040)); SOIL = mat('soil', (.050, .030, .018), (.105, .066, .040), .98, 2.4, .9); g = np.random.default_rng(3); R0, R1, RW = -6.3, -3.9, 2.6
    [box((s * (RW / 2 + .55 + 3), 1.8, (R0 - 1.5 + 0) / 2), (6, 3.6, -R0 + 1.5), SOIL, 0) for s in (-1, 1)]; box((0, 1.8, (R1 + 1.3) / 2), (RW + 1.2, 3.6, -(R1 + 1.3)), SOIL, 0); box((0, 1.8, R0 - 1.0), (RW + 1.2, 3.6, 1.2), SOIL, 0)
    box((0, 1.8, R1 + .65), (RW + 1.1, 3.58, 1.3), CON, .02); box((0, 1.8, R0 - .2), (RW + 1.1, 3.58, .4), CON, .02); [box((s * (RW / 2 + .275), 1.8, (R0 + R1) / 2), (.55, 3.58, R1 - R0 + .02), CON, .02) for s in (-1, 1)]; box((0, 3.4, (R0 + R1) / 2), (RW, .2, R1 - R0), CON, 0); [cyl((x, -.02, R1 + .15), (x, -.02, R1 + 1.2), .012, IRON) for x in np.arange(-1.7, 1.8, .24)]
    [ball((g.uniform(-3.4, 3.4), -.0 + g.uniform(-.02, .06), z), g.uniform(.04, .17, 3), mat('st', (.10, .092, .085), (.15, .14, .12), .9, 5, .5)) for z in g.uniform(-8, -.2, 60) if not R0 - .5 < z < R1 + 1.4]
    for i in range(16): x = g.uniform(-3, 3); cyl((x, -.01, -.02), (x + g.normal(0, .3), -.02, -g.uniform(.3, 1.1)), .016, WOOD, .003, 7)
    ground((-6, 0), (6, 12), lambda X, Y: .05 * np.sin(X * 3) + .07 * np.sin(Y * 2 + X) - .5 * np.exp(-((X - 1.3) ** 2 + (Y - 2.6) ** 2) / .5), SOIL); tree(-1.5, 1.6, 4.2, 5, BLACK); tree(2.1, 3.5, 4.6, 8, BLACK); tree(-2.8, 6, 5.2, 12, BLACK); cyl((.5, 5.2, 0), (.5, 5.2, 2.3), .85, CON, bev=.05); cyl((.5, 5.2, 2.3), (.5, 5.2, 3.2), .95, CON, .05); [box((x, 11, 2.2), (2.2, .4, 4.4 + g.uniform(-1, 1.5)), BLACK, .05) for x in (-4, -1.6, 2.4, 4.8)]
    zt = R0 + .75; box((.1, 1.7, zt - .025), (1.4, .8, .05), WOOD, .015); [cyl((.1 + a * .6, 1.7 + b_ * .3, R0), (.1 + a * .6, 1.7 + b_ * .3, zt - .04), .03, WOOD) for a in (-1, 1) for b_ in (-1, 1)]; box((.05, 1.66, zt + .004), (.8, .5, .004), PAPER, 0); mn, mh = person((.95, 2.35, R0), math.pi * .72, DARKU, SKIN, BRN, *TAB, bow=.10, headbow=.45, shirt=SHIRT); box((.98, 2.40, R0 + .42), (.46, .46, .06), WOOD, .02); LP = lamp(.05, 1.75, R0 + 1.75, .62); LP.children[3].data.energy = 190
    [box((-1.0, 3.0, R0 + z), (.55, .4, .03), WOOD) for z in (.3, .9, 1.5)]; box((-1.0, 3.1, R0 + .8), (.6, .35, 1.6), IRON, .02); fill = light('AREA', (-.6, -.8, R0 + 1.6), (.3, 2, R0 + .8), (.45, .6, 1), 22, .8); face = light('AREA', (0, -5, -2.5), (0, 0, -3), (.42, .50, .72), 260, 3); moon = light('AREA', (-4, 1, 7), (0, 4, 0), (.42, .56, 1), 300, 1.6); sh = light('POINT', (1, 13, 4), (0, 0, 0), (1, .62, .32), 0, 1.5); mv, C_ = swarm(260, (-1.25, .2, R0), (1.25, 3.2, R1), .006, DUST); H_ = [S_['X1'] + 6, S_['X1'] + 58]
    def pose(f):
        n = 'X1'; b = boom(f, *H_); sh.data.energy = 9000 * b; world(mix((.022, .022, .040), (.22, .12, .07), b * .6)); mv(np.array((.001 * f, 0, -.010 * f))); a, e_ = MY[n]; k = ease(a + 4, a + 56, f); k2 = ease(a + 50, e_ + 10, f); LP.rotation_euler = (.05 * math.sin(f * .12), .13 * math.exp(-max(0, f - H_[1]) / 40) * math.sin(f * .16) + .03, 0); LP.children[3].data.energy = 190 * (1 - .55 * b * (1 + math.sin(f * 2.2)) / 2)
        mh.rotation_euler = (mh['b'] + .22 * boom(f, H_[1] + 2), 0, .02 * math.sin(f * .05)); camera(mix(mix((0, -5.2, 1.5), (0, -4.8, R0 + 1.35), k), (.05, -2.6, R0 + 1.22), k2), mix(mix((0, 3, 1.4), (0, 2, R0 + 1.3), k), (.25, 2, R0 + 1.05), k2), 25, (0, .8, -2) if k < .9 else (.6, 1.6, R0 + 1), 6, f, 1.5 + 5 * b)
elif SHOT == 'T':
    world((.006, .008, .014)); room(4.2, -3, 3.2, 2.5); table(0, .55, 1.9, 1.1); g = np.random.default_rng(6); MAPP = mat('mapp', (.50, .46, .34), (.60, .56, .42), .9, 5, .1); box((0, .5, .753), (1.25, .78, .004), MAPP, 0); INKM = mat('ink', (.09, .07, .05), None, .8, 5, 0); REDP = mat('redp', (.45, .02, .015), None, .7, 5, 0)
    for i in range(9):   # rivers and front lines on the map
        p = np.array((g.uniform(-.55, .55), .14)); a = g.uniform(.9, 2.2)
        for _ in range(16): a += g.normal(0, .28); e = p + .05 * np.array((math.cos(a), math.sin(a) * .9)); (abs(e[0]) < .6 and .13 < e[1] < .87) and cyl((*p, .756), (*e, .756), .0022 if i < 6 else .005, INKM if i < 6 else REDP, n=6); p = e
    mn, mh = person((0, 1.28, 0), math.pi, DARKU, SKIN, BRN, ((.24, .50, .80), (-.27, .52, .80)), ((.40, .20, .86), (-.40, .20, .86)), bow=.14, headbow=.10, shirt=SHIRT); o1, h1 = person((-1.05, 1.75, 0), math.pi * 1.22, UNI, SKIN, BRN, *STAND, seated=False, headbow=.15); o2, h2 = person((1.10, 1.85, 0), math.pi * .80, DARKU, SKIN, GREY, *STAND, seated=False, headbow=.2); [cap_(h, 0, DARKU) for h in (h2,)]
    TG = box((0, 0, 0), (.21, .15, .0022), PAPER, 0); [parent(box((.0 - .02 * (i % 2), .045 - .02 * i, .0016), (.16 - .04 * (i % 2), .006, .0006), INKM, 0), TG) for i in range(5)]; LP = lamp(0, .62, 1.78, .72); LP.children[3].data.energy = 150; light('AREA', (0, 3.0, 2.2), (0, 1, 1.3), (.40, .58, 1), 34, 1.2); light('AREA', (-1.7, -1.2, 1.8), (0, .8, 1), (.42, .56, 1), 12, .9); mv, _ = swarm(110, (-1, -.4, .78), (1, 1.6, 2.2), .0024, DUST); cue = q(3, 3); br_ = q(3, 5)
    def pose(f):
        k = K(f, 'T1'); mv(np.array((.0014 * f, 0, -.0016 * f))); LP.rotation_euler = (.03 * math.sin(f * .07), .05 * math.sin(f * .06 + 1), 0); t = back(ease(cue - 14, cue, f), .8); TG.location = mix((-.75, .35, .764), (-.02, .42, .764), t); TG.rotation_euler = (0, 0, .9 - .82 * t); d = ease(br_ - 3, br_ + 14, f); mh.rotation_euler = (mh['b'] - .22 * ease(cue, cue + 8, f) - .42 * d, 0, 0); mn.scale = (1, 1, 1 - .03 * d); h1.rotation_euler = (h1['b'], 0, .12 * ease(cue, cue + 14, f)); h2.rotation_euler = (h2['b'] - .1 * d, 0, 0)
        camera(mix((.16, -1.18, 1.52), (.04, -.72, 1.44), k), mix((0, .8, 1.02), (0, .85, 1.02), k), 25, (0, .75, .95), 3.4, f)
elif SHOT == 'H':
    world((.008, .012, .022)); box((0, 1, -.05), (6, 7, .1), CONF, 0); box((-2.1, 1, 1.5), (.1, 7, 3), WALL, 0); box((2.1, 1, 1.5), (.1, 7, 3), WALL, 0); box((0, 3.6, 1.5), (4.4, .1, 3), WALL, 0); WN = mat('wn', (0, 0, 0), None, .5, 5, 0, emit=(.30, .44, .78), power=1.25); box((-.25, 3.54, 1.62), (1.7, .02, 1.7), WN, 0); [box((-.25, 3.47, z), (1.74, .05, .016), BLACK, 0, (.5, 0, 0)) for z in np.arange(.80, 2.46, .062)]; [box((x, 3.46, 1.62), (.05, .06, 1.8), WOOD) for x in (-1.12, -.25, .62)]
    table(-.1, 1.55, 1.5, .8); PH = phone((-.48, 1.45, .75), BLACK, .3); [setattr(o, 'hide_render', True) for o in PH.children[1:17]]; [parent(cyl((-.48, 1.44, .815), (-.48, 1.44, .832), .075, STEEL, .070), PH), parent(cyl((-.48, 1.44, .832), (-.48, 1.44, .836), .030, PAPER), PH)]; [o.hide_render or setattr(o, 'hide_render', True) for o in PH.children[-3:]]; box((.30, 1.5, .756), (.24, .32, .008), PAPER, .001, (0, 0, .2)); mn, mh = person((.02, 2.35, 0), math.pi + .30, DARKU, SKIN, BRN, ((.135, .085, 1.50), (-.16, .54, .81)), ((.36, .16, 1.22), (-.35, .26, .86)), bow=.03, headbow=.10, shirt=SHIRT); hs = [cyl((.105, .075, 1.42), (.105, .02, 1.62), .013, BLACK), ball((.095, .055, 1.43), (.030, .030, .022), BLACK), ball((.090, .015, 1.62), (.030, .030, .022), BLACK)]
    for o in hs: o.parent = mn
    gl = mat('hall', (0, 0, 0), None, .5, 5, 0, emit=(1, .62, .30), power=1.5); box((1.72, 3.53, 1.05), (.40, .02, 2.0), gl, 0); LP = [cyl((.62, 1.75, .75), (.62, 1.75, 1.02), .012, GOLD), cyl((.62, 1.75, 1.0), (.62, 1.75, 1.14), .13, mat('shd', (.10, .20, .12), None, .4, 6, 0, coat=.5), .06)]; light('SPOT', (.62, 1.75, 1.04), (.50, 1.6, 0), (1, .70, .38), 60, .04, 130, .6); light('POINT', (.62, 1.75, .98), (0, 0, 0), (1, .68, .36), 3, .04); light('AREA', (-.25, 3.3, 1.9), (0, 2, 1.2), (.42, .60, 1), 60, 1.2); light('AREA', (-1.7, .2, 1.7), (0, 2.2, 1.2), (.40, .54, 1), 8, .8); door = light('AREA', (1.75, 3.2, 1.2), (.2, 2.2, 1.2), (1, .60, .30), 12, .4); mv, _ = swarm(120, (-1.4, .4, .7), (1.4, 3.3, 2.4), .0024, mat('dustb', (1, 1, 1), None, 1, 5, 0, emit=(.7, .82, 1), power=.9)); sec, tk = q(3, 15), q(3, 16)
    def pose(f):
        k = K(f, 'H1'); mv(np.array((.0014 * f, 0, .0007 * f))); t = ease(sec - 2, sec + 12, f) * (1 - ease(sec + 26, sec + 40, f)); v = math.sin(f * .55) * math.sin(f * .21) * (.05 if f > tk else .02); mh.rotation_euler = (mh['b'] + v, .06 * math.sin(f * .05), -.75 * t); mn.rotation_euler = (0, 0, math.pi + .30 - .10 * t); mn.scale = (1, 1, 1 + .004 * math.sin(f * .09)); camera(mix((-1.15, -.75, 1.35), (-.52, -.12, 1.40), k), mix((.12, 2.2, 1.18), (.08, 2.3, 1.27), k), 27, (0, 2.3, 1.4), 2.8, f, 1.4)
elif SHOT == 'V':
    world((.006, .008, .014)); box((0, .5, -.03), (3, 3, .06), WOOD, 0); GLS = mat('gls', (.62, .72, .70), None, .04, 5, 0, coat=1, trans=.92); LIQ = mat('liq', (.80, .72, .45), None, .06, 5, 0, coat=1, trans=.6, emit=(1, .78, .35), power=.10); CASE = mat('case', (.45, .32, .13), (.55, .40, .18), .30, 12, .2, metal=1); VEL = mat('vel', (.030, .012, .030), (.045, .02, .045), .95, 60, .6, sheen=1)
    def vial(loc):
        r = empty(); ps = [cyl((-.036, 0, 0), (.026, 0, 0), .0088, GLS, bev=.003), cyl((-.033, 0, -.0005), (.004, 0, -.0005), .0066, LIQ, bev=.002), cyl((.026, 0, 0), (.040, 0, 0), .0085, GLS, .0022), cyl((.040, 0, 0), (.054, 0, 0), .0022, GLS, .0016), ball((.055, 0, 0), .0028, GLS)]; [parent(o, r) for o in ps]; r.location = loc; return r
    # the open brass case with three bedded vials (a fourth place is empty: that one is rolling out)
    box((0, .24, .012), (.20, .135, .024), CASE, .006); box((0, .24, .022), (.184, .119, .012), VEL, .004); lid = box((0, .325, .085), (.20, .014, .135), CASE, .006, (-.35, 0, 0)); [cyl((x, .306, .024), (x + .03, .306, .024), .005, CASE) for x in (-.07, .04)]; VS = [vial((-.006, .205 + .036 * i, .037)) for i in range(3)]; V0 = vial((0, 0, .0095)); key = light('SPOT', (.35, .75, .85), (0, .12, 0), (1, .72, .42), 34, .05, 60, .6); key.visible_glossy = False; light('AREA', (-.7, -.2, .6), (0, .1, 0), (.42, .60, 1), 7, .35); light('AREA', (.1, 1.4, .5), (0, .2, .1), (.42, .60, 1), 12, .5); mv, _ = swarm(80, (-.4, -.4, 0), (.4, .7, .5), .0004, DUST); a0, one = S_['V1'], q(4, 15)
    def pose(f):
        k = ease(a0 - 10, q(4, 13), f); k2 = ease(q(4, 13) - 6, one + 14, f); mv(np.array((.0004 * f, .0002 * f, .0003 * f))); x = one - 6; r = back(ease(x - 22, x + 10, f), .5); wob = .10 * math.exp(-max(0, f - x - 8) / 9) * math.sin((f - x) * .5) * (f > x); y = .150 - .185 * r; V0.location = (.0, y, .0095); V0.rotation_euler = (-(y / .0088) + wob, 0, .10 + .22 * r); key.data.energy = 34 * (1 - .35 * boom(f, a0 + 60, a0 + 150) * (1 + math.sin(f * 2)) / 2); camera(mix(mix((-.26, -.36, .33), (-.06, -.27, .25), k), (.05, -.30, .125), k2), mix(mix((0, .22, .03), (0, .20, .028), k), (.0, -.03, .016), k2), 36, mix((0, .19, .03), (0, -.035, .014), k2), 5.6, f, .25)
elif SHOT == 'D':
    world((.004, .006, .010)); room(2.2, -3.2, 5, 2.4); cg = [cage(-.8, y, 2.1, 26) for y in (.5, 3.4)]; FUR = mat('fur', (.055, .030, .014), (.16, .085, .036), .85, 34, .8, sheen=.5); FURB = mat('furb', (.010, .008, .007), (.026, .019, .014), .8, 46, .9, sheen=.5); NOSE = mat('nose', (.008, .008, .009), None, .25, 9, .1, coat=.8); LEA = mat('lea', (.09, .035, .014), None, .5, 20, .2); EYE = mat('eye', (.05, .02, .006), None, .05, 5, 0, coat=1); TON = mat('tongue', (.42, .10, .10), None, .35, 9, .1, coat=.4)
    fur = lambda Q, a=.0055: a * (np.sin(Q[..., 2] * 95 + 9 * np.sin(Q[..., 0] * 34) + Q[..., 1] * 60) * .5 + np.sin(Q[..., 0] * 130 + Q[..., 2] * 41) * .35)
    def torso(Q):
        d = su(ell(Q, (0, .10, .50), (.118, .125, .215)), ell(Q, (0, -.10, .36), (.120, .155, .195)), .12); d = su(d, ell(Q, (0, -.24, .19), (.150, .150, .165)), .10); d = su(d, cap(Q, (0, .10, .60), (0, .175, .80), .098, .076), .08)
        for s in (-1, 1): d = su(d, cap(Q, (s * .082, .145, .45), (s * .082, .175, .08), .046, .031), .04); d = su(d, cap(Q, (s * .082, .175, .05), (s * .082, .225, .032), .036, .032), .03); d = su(d, ell(Q, (s * .135, -.13, .16), (.062, .150, .125)), .04); d = su(d, cap(Q, (s * .150, -.12, .045), (s * .155, .08, .032), .040, .034), .03)
        return d + fur(Q)
    def head(Q):   # origin at the neck joint
        d = su(ell(Q, (0, .045, .085), (.077, .092, .080)), cap(Q, (0, .10, .060), (0, .235, .034), .045, .031), .05); d = su(d, cap(Q, (0, .11, .030), (0, .205, .006), .028, .020), .015); d = su(d, cap(Q, (0, 0, .03), (0, -.03, -.06), .070, .078), .05)
        for s in (-1, 1): d = su(d, cap(Q, (s * .045, .015, .135), (s * .062, .0, .245), .034, .006), .018)
        return d + fur(Q, .003)
    dog = empty(); T_ = sdf(torso, (-.30, -.48, .0), (.30, .36, .95), .0105, FUR); saddle = sdf(lambda Q: np.maximum(torso(Q) - .007, np.maximum(.30 + .55 * (Q[..., 1] + .02) - Q[..., 2] + .10 * np.sin(Q[..., 2] * 22) * .25, Q[..., 1] - .115 + .35 * (.62 - Q[..., 2]))), (-.30, -.48, .05), (.30, .3, .95), .0105, FURB); hd = empty((0, .185, .83)); Hh = sdf(head, (-.14, -.14, -.16), (.14, .30, .27), .0062, FUR); mask = sdf(lambda Q: np.maximum(head(Q) - .0035, -(Q[..., 1] - .135 + .5 * np.maximum(0, Q[..., 2] - .06))), (-.14, .05, -.05), (.14, .30, .12), .0062, FURB)
    hp = [Hh, mask, ball((0, .268, .050), (.019, .016, .015), NOSE)] + [ball((s * .040, .112, .098), (.0125, .0105, .0125), EYE) for s in (-1, 1)]; tong = sdf(lambda Q: cap(Q, (0, .17, .002), (0, .222, -.050), .014, .012), (-.04, .12, -.09), (.04, .27, .04), .004, TON); hp.append(tong)
    for o in hp: o.parent = hd
    te = empty((0, -.36, .07)); tl = sdf(lambda Q: su(cap(Q, (0, 0, .0), (.10, -.20, -.01), .038, .050), cap(Q, (.10, -.20, -.01), (.28, -.28, .0), .050, .022), .04) + fur(Q, .008), (-.09, -.40, -.09), (.36, .09, .09), .0105, FURB); tl.parent = te
    bpy.ops.mesh.primitive_torus_add(location=(0, .148, .735), rotation=(-.42, 0, 0), major_radius=.092, minor_radius=.011); co = last(LEA, 0, True); co.scale = (1, 1, 1.5); [parent(o, dog) for o in (T_, saddle, hd, te, co)]; dog.rotation_euler = (0, 0, math.pi + .50); dog.location = (.05, .75, 0)
    le = [cyl(a, b_, .006, LEA) for a, b_ in (((.0, .62, .70), (.45, .75, .30)), ((.45, .75, .30), (.95, 1.0, .75)))]; key = light('SPOT', (-.8, -.7, 1.9), (0, .7, .5), (1, .72, .42), 70, .1, 50, .7); rim = light('AREA', (.75, 2.3, 1.7), (0, .75, .6), (.45, .64, 1), 46, .5); light('AREA', (1.0, -1.2, .9), (0, .7, .5), (.42, .56, 1), 5, .7); mv, _ = swarm(110, (-1, -1, 0), (1, 2.5, 2.2), .0022, DUST); a0, dark = S_['D1'], q(6, 7)
    def pose(f):
        k = K(f, 'D1'); mv(np.array((.0012 * f, 0, -.0012 * f))); off = ease(dark - 2, dark + 7, f); fk = 1 - .5 * max(0, math.sin(f * 1.7)) * (dark - 14 < f < dark); key.data.energy = 70 * fk * (1 - off) + .8; [setattr(c_.data, 'energy', 26 * fk * (1 - off) + .2) for c_ in cg]; P(BULB)['Emission Strength'].default_value = 14 * fk * (1 - off) + .1; rim.data.energy = 46 - 18 * off
        tilt = back(ease(a0 + 34, a0 + 44, f), 1.6) * (1 - ease(a0 + 74, a0 + 86, f)); hd.rotation_euler = (.04 * math.sin(f * .42) * (1 - off) - .22 * off, .34 * tilt, -.22 + .10 * math.sin(f * .05)); te.rotation_euler = (0, 0, .42 * math.sin(f * .55) * (1 - off)); T_.scale = saddle.scale = (1 + .012 * math.sin(f * .42), 1, 1); tong.location.z = .004 * math.sin(f * .42)
        camera(mix((-.55, -1.55, .72), (-.30, -.98, .82), k), mix((.02, .7, .58), (.0, .65, .70), k), 29, (-.02, .55, .85), 3, f)
elif SHOT == 'W':
    world((.006, .008, .014)); table(0, .2, 3, 2, .0, WOOD); WAX = mat('wax', (.75, .66, .48), (.82, .74, .56), .45, 8, .15, emit=(1, .45, .12), power=.10); FLM = mat('flm', (1, .6, .2), None, .5, 5, 0, emit=(1, .55, .18), power=9); DOC = box((.02, .16, .0015), (.44, .32, .003), PAPER, 0, (0, 0, .12)); [box((.02 - .02 * (i % 3) - .0, .27 - .022 * i, .0034), (.30 - .05 * (i % 3), .0035, .0006), BLACK, 0, (0, 0, .12)) for i in range(8)]; pen = cyl((.17, .08, .012), (.30, .20, .012), .0055, BLACK, .003)
    def ring():
        bpy.ops.mesh.primitive_torus_add(major_radius=.034, minor_radius=.0052, major_segments=72, minor_segments=20); o = last(GOLD, 0, True); o.scale = (1, 1, 1.5); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return o
    r1, r2 = ring(), ring(); r1.location = (-.045, .02, .011); cn = cyl((-.17, .30, 0), (-.17, .30, .20), .030, WAX, bev=.004); cyl((-.17, .30, 0), (-.17, .30, .014), .068, GOLD, .058, bev=.004); wick = cyl((-.17, .30, .19), (-.17, .30, .222), .0018, BLACK); fm = ball((0, 0, 0), (.0115, .0115, .032), FLM); fl = light('POINT', (-.17, .27, .26), (0, 0, 0), (1, .60, .26), .30, .012); fl.visible_glossy = False; cold = light('AREA', (.6, 1.1, .8), (0, .1, 0), (.42, .60, 1), 1.6, .4); light('AREA', (-.7, -.5, .6), (0, .1, 0), (.5, .64, 1), .5, .4); mv, _ = swarm(80, (-.5, -.3, 0), (.5, .8, .6), .0004, DUST); a0, less, out = S_['W1'], q(7, 8), q(7, 14) + 6; WM, _ = swarm(90, (-.176, .294, .0), (-.164, .306, .12), .0016, mat("smk", (.5, .5, .5), None, 1, 5, 0, emit=(.35, .42, .55), power=.4))
    def pose(f):
        k = K(f, 'W1'); mv(np.array((.0004 * f, 0, .0003 * f))); t = max(0, f - a0 - 4) / 30; amp = 1.15 * math.exp(-t * 1.05) if t < 2.9 else 0; ph_ = 9 * t + 4.5 * t * t   # a spinning ring settles faster and faster
        r2.rotation_mode = 'XYZ'; r2.rotation_euler = (amp, 0, ph_); r2.location = (.040 + .06 * math.exp(-t * 2), .055, .010 + .034 * math.sin(min(amp, 1.5))); h = 1 - .80 * ease(less, out, f); cn.scale = (1, 1, h); cn.location.z = .10 * h; wick.location.z = .206 - .20 * (1 - h); lit = f < out; w_ = 1 + .12 * math.sin(f * .9) + .08 * math.sin(f * 2.3); fm.location = (-.17 + .002 * math.sin(f * .7), .30, .20 * h + .045); fm.scale = (.0115, .0115, .032 * w_); fm.hide_render = not lit; fl.location.z = .20 * h + .06; fl.data.energy = .30 * w_ if lit else 0
        WM(np.array((.0, 0, .004 * f))); wm = bpy.data.objects['swarm.001']; wm.hide_render = lit; wm.location = (0, 0, .055); cold.data.energy = 1.6 if lit else 3.4; camera(mix((.22, -.52, .42), (.02, -.36, .30), k), mix((-.03, .14, .05), (-.05, .13, .055), k), 33, (0, .05, .015), 4.5, f, .4)
elif SHOT == 'Z':
    world((.004, .006, .010)); room(2.3, -4, 3, 2.5, end=False); [box((s * .81, 3.12, 1.25), (.68, .25, 2.5), CON, 0) for s in (-1, 1)]; box((0, 3.12, 2.3), (1, .25, .5), CON, 0); cg = [cage(-.95, y, 2.1, 9) for y in (-.6, 2.2)]; [cyl((1.06, -4, z), (1.06, 3, z), .035, IRON) for z in (2.2, 2.32)]; [cyl((-1.06, -4, 2.38), (-1.06, 3, 2.38), .025, IRON)]
    # the lit room behind: a sofa, two seated people seen only as soft shapes, a lamp
    box((0, 5, -.05), (3, 3.6, .1), CONF, 0); box((0, 6.6, 1.25), (3, .1, 2.6), WALL, 0); [box((s * 1.5, 5, 1.25), (.1, 3.6, 2.6), WALL, 0) for s in (-1, 1)]; box((0, 5, 2.55), (3, 3.6, .1), WALL, 0); SOF = mat('sof', (.10, .05, .035), (.14, .075, .05), .9, 20, .4, sheen=.5); box((0, 6.0, .30), (1.7, .8, .34), SOF, .06); box((0, 6.38, .70), (1.7, .20, .75), SOF, .07); m1, mh1 = person((-.32, 5.92, -.08), math.pi + .15, DARKU, SKIN, BRN, *LAP, headbow=.4, bow=.05); m2, mh2 = woman((.34, 5.92, -.10), math.pi - .30, headbow=.3); rl = light('POINT', (.0, 5.3, 2.1), (0, 0, 0), (1, .64, .32), 70, .15); spill = light('SPOT', (0, 5.2, 1.9), (0, 1, 0), (1, .62, .30), 170, .12, 60, .6)
    hinge = empty((.52, 2.97, 0)); dp = [box((0, 2.94, 1.02), (1.02, .10, 2.02), IRON, .015)] + [box((0, 2.88, z), (.95, .03, .08), IRON, .005) for z in (.35, 1.02, 1.7)] + [ball((x, 2.88, z), .016, STEEL) for x in (-.45, .45) for z in np.arange(.15, 2, .22)]; bpy.ops.mesh.primitive_torus_add(location=(-.18, 2.82, 1.10), rotation=(math.pi / 2, 0, 0), major_radius=.13, minor_radius=.014); wl = last(STEEL, 0, True); we = empty((-.18, 2.82, 1.10)); parent(wl, we); [parent(cyl((-.18 - .13 * math.cos(a), 2.82, 1.10 - .13 * math.sin(a)), (-.18 + .13 * math.cos(a), 2.82, 1.10 + .13 * math.sin(a)), .010, STEEL), we) for a in (0, 1.05, 2.1)]; [parent(o, hinge) for o in dp + [we]]
    light('AREA', (0, -2.6, 2.2), (0, 1, 1), (.40, .56, 1), 12, 1); mv, _ = swarm(170, (-1, -2.5, 0), (1, 3, 2.4), .0026, DUST); shut = q(8, 4) + 3
    def pose(f):
        k = K(f, 'Z1'); mv(np.array((.0011 * f, 0, -.0022 * f - .10 * (1 - boom(f, shut)) * (f > shut)))); t = ease(shut - 40, shut, f); b = boom(f, shut); hinge.rotation_euler = (0, 0, 1.85 * (1 - t ** 1.7)); we.rotation_euler = (0, 3.4 * ease(shut + 8, shut + 34, f), 0); fk = 1 - .75 * max(0, math.sin(f * 1.9)) * (shut < f < shut + 16); [setattr(c_.data, 'energy', 9 * fk * (1 - .55 * ease(shut + 30, shut + 60, f))) for c_ in cg]; mh1.rotation_euler = (mh1['b'], 0, .03 * math.sin(f * .04)); camera(mix((-.12, -1.75, 1.42), (-.02, -.10, 1.30), k), mix((.0, 3.2, 1.10), (-.04, 3, 1.10), k), 26, (0, 3, 1.1), 4, f, 1.2 + 6 * b)
elif SHOT in 'GS':
    day = SHOT == 'S'; g = np.random.default_rng(9); SOIL = mat('soil', (.045, .034, .024), (.095, .072, .050), .97, 5, .9); hz = lambda X, Y: .05 * np.sin(X * 2.6 + 1) * np.cos(Y * 1.9) + .018 * np.sin(X * 11 + Y * 7) + .012 * np.sin(Y * 23 + 3 * np.sin(X * 5)) - .42 * np.exp(-((X - .1) ** 2 / .55 + (Y - 2.7) ** 2 / .40)) + .16 * np.exp(-((np.hypot((X - .1) / 1.15, Y - 2.7) - 1.0) / .22) ** 2)
    ground((-6, -3), (6, 11), hz, SOIL, 260); [ball((x, y, hz(x, y) + .005), g.uniform(.02, .085, 3) * np.array((1, 1, .45)), CON) for x, y in zip(g.uniform(-3, 3, 90), g.uniform(-.6, 6, 90))]; tree(-2.0, 5.4, 4.6, 5, BLACK); tree(2.7, 6.6, 5.0, 8, BLACK); tree(-3.9, 8, 5.4, 15, BLACK); cyl((1.7, 8.6, 0), (1.7, 8.6, 2.6), .95, CON, bev=.05); cyl((1.7, 8.6, 2.6), (1.7, 8.6, 3.5), 1.06, CON, .05, bev=.03); box((-1.7, 9.8, 1.5), (5, .5, 3.2), CON, .05); box((-1.0, 9.5, .95), (.9, .1, 1.9), BLACK, 0); [box((x, 13, 3), (2.4, .5, 6 + g.uniform(-2, 2)), BLACK, .05) for x in (-6, -3, 0, 3.2, 6)]
    if not day:
        world((.010, .013, .026)); CANM = mat('can', (.075, .080, .052), (.11, .10, .065), .5, 8, .3, metal=.4)
        for x, y, r_ in ((-1.15, 1.7, .3), (-.80, 1.55, -.5)): z = hz(x, y); box((x, y, z + .22), (.34, .16, .44), CANM, .03, (0, 0, r_)); cyl((x - .05, y, z + .47), (x + .10, y, z + .47), .012, CANM); cyl((x + .11, y, z + .43), (x + .13, y, z + .50), .025, CANM)
        UP = [fire((.1, 2.75, -.34), .62, 1.35, 1.5), fire((.0, 3.05, -.34), .48, 1.05, 1.2)]; fl = light('POINT', (.1, 2.6, .35), (0, 0, 0), (1, .42, .12), 90, .25); moon = light('AREA', (-4, 6, 6), (0, 3, 0), (.40, .56, 1), 260, 1.5); mv, _ = swarm(260, (-.75, 2.1, -.3), (.95, 3.4, 4.0), .007, mat('emb', (1, .4, .1), None, 1, 5, 0, emit=(1, .36, .08), power=7)); ash, _ = swarm(200, (-2.5, .2, 0), (2.5, 6, 4), .006, mat('ash', (.4, .4, .42), None, 1, 5, 0, emit=(.12, .12, .14), power=1)); sh = light('POINT', (0, 15, 5), (0, 0, 0), (1, .62, .32), 0, 1.5); fog((.016, .017, .028), 5, 24, .9); a0 = S_['G1']
        def pose(f):
            k = K(f, 'G1'); b = boom(f, a0 + 30, a0 + 84); sh.data.energy = 14000 * b; amt = 1 - .60 * ease(q(8, 15), q(8, 22), f); UP[0](f, amt); UP[1](f + 77, amt); fl.data.energy = 95 * amt * (.8 + .2 * math.sin(f * .8) + .14 * math.sin(f * 2.1)); mv(np.array((.006 * f + 0, 0, .030 * f))); ash(np.array((.006 * f, 0, -.006 * f))); camera(mix((-.75, -1.7, .78), (.30, -1.0, 1.05), k), mix((.05, 3, .75), (.08, 3, .62), k), 26, (0, 2.6, .4), 4, f, 1.6 + 4 * b)
    else:
        world((.20, .23, .27)); sun = light('AREA', (-5, 1, 7), (0, 3, 0), (.80, .88, 1), 900, 3); light('AREA', (4, 1, 4), (0, 2.6, .5), (1, .80, .58), 160, 1.4); p1, h1 = person((-.62, 3.05, -.06), -math.pi / 2 - .15, UNI, SKIN, BRN, ((.05, .46, .88), (-.02, .30, 1.12)), ((.31, .20, .98), (-.30, .08, 1.02)), seated=False, bow=.14, headbow=.45); helmet(h1, .14, UNI); sk = sdf(lambda Q: cap(Q, (0, .02, 1.0), (0, .0, .52), .165, .195), (-.32, -.32, .35), (.32, .32, 1.25), .02, UNI); sk.parent = p1; p2, h2 = person((1.35, 3.9, .05), math.pi * .75, UNI, SKIN, BRN, *STAND, seated=False, headbow=.35); helmet(h2, 0, UNI)
        sp = empty((.02, .36, 1.0)); sp.parent = p1; a = [cyl((-.05, .235, 1.22), (.225, .86, .28), .016, WOOD), sdf(lambda Q: np.maximum(ell(Q, (.235, .885, .15), (.10, .055, .17)), -ell(Q, (.235, .965, .18), (.10, .075, .19))), (.10, .72, -.06), (.37, 1.07, .36), .008, STEEL)]; [setattr(o, 'parent', p1) for o in a]; clod = [sdf(lambda Q, s_=s_: ell(Q, (0, 0, 0), (.05, .04, .035)) + .008 * np.sin(Q[..., 0] * 90 + s_) * np.sin(Q[..., 1] * 70), (-.08,) * 3, (.08,) * 3, .008, SOIL) for s_ in range(9)]; mv, _ = swarm(120, (-2, .5, 0), (2, 6, 3), .005, mat('ash', (.4, .4, .42), None, 1, 5, 0)); fog((.20, .22, .25), 4, 20, .93); a0, dig = S_['S1'], q(9, 6); G_ = np.random.default_rng(2).normal(0, 1, (9, 3))
        def pose(f):
            k = K(f, 'S1'); mv(np.array((.004 * f, 0, -.003 * f))); T0 = 44; u = (f - dig + 6 + 2 * T0) % T0; down = ease(0, 9, u) * (1 - ease(17, 30, u)); p1.rotation_euler = (-.30 * down + .10 * ease(20, 30, u) * (1 - ease(34, 44, u)), 0, -math.pi / 2 - .15 + .30 * ease(20, 30, u) * (1 - ease(34, 44, u))); p1.location.z = -.06 - .05 * down; h1.rotation_euler = (h1['b'] + .1 * down, 0, 0); h2.rotation_euler = (h2['b'], 0, .06 * math.sin(f * .05))
            for i, o in enumerate(clod): t = max(0, u - 25 - i * .4) / 30; o.hide_render = not 25 <= u <= 43; o.location = Vector((.02, 2.95, .35)) + Vector((1.5 + .35 * G_[i, 0], -.3 + .3 * G_[i, 1], 2.2 + .5 * G_[i, 2])) * t - Vector((0, 0, 4.9 * t * t)); o.rotation_euler = (f * .3 + i, f * .2, i)
            camera(mix((.95, -.55, .72), (.45, .35, .80), k), mix((-.08, 3, .72), (-.05, 3, .55), k), 27, (-.1, 2.8, .7), 4, f, 1.5)
elif SHOT == 'J':
    world((.10, .12, .15)); g = np.random.default_rng(5); SOIL = mat('soil', (.040, .028, .018), (.100, .070, .045), .97, 26, 1); hz = lambda X, Y: .012 * np.sin(X * 21 + 1) * np.cos(Y * 17) + .006 * np.sin(X * 63 + Y * 40) + .004 * np.sin(Y * 110 + 4 * np.sin(X * 60)) - .026 * np.exp(-(X ** 2 / .006 + Y ** 2 / .004)); ground((-.5, -.5), (.5, .8), hz, SOIL, 300); [ball((x, y, hz(x, y) + .001), g.uniform(.002, .013, 3), SOIL if g.random() < .7 else CON) for x, y in zip(g.uniform(-.3, .3, 260), g.uniform(-.25, .5, 260)) if math.hypot(x, y) > .058]
    b_ = bridge(1.05); a0 = S_['J1']; GR = [ball((0, 0, 0), g.uniform(.003, .008), SOIL) for _ in range(26)]; G_ = g.uniform(-1, 1, (26, 2)); key = light('SPOT', (-.5, .4, .6), (0, 0, 0), (1, .84, .60), 12, .02, 30, .7); light('AREA', (.6, -.4, .6), (0, 0, 0), (.6, .75, 1), 5, .3); light('AREA', (0, .9, .5), (0, 0, 0), (.7, .82, 1), 8, .4); mv, _ = swarm(60, (-.2, -.2, 0), (.2, .3, .3), .0003, DUST)
    def pose(f):
        k = K(f, 'J1'); r = ease(a0 + 4, a0 + 40, f); b_.location = (0, 0, -.012 + .020 * r); b_.rotation_euler = (.55 - .20 * r, .10, .25); mv(np.array((.0003 * f, 0, .0002 * f)))
        for i, o in enumerate(GR): s_ = ease(a0 + 2 + i * .8, a0 + 22 + i * .8, f); x, y = G_[i] * np.array((.048, .022)); o.location = (x * (1 + .9 * s_), y * (1 + 1.5 * s_) - .012 * s_, .020 * (1 - s_) + .008 * r * (1 - s_) - .012 * s_ + .004)
        u = ease(a0 + 34, a0 + 72, f); aim(key, (-.6 + 1.2 * u, .30, .55), (0, 0, .01)); camera(mix((-.07, -.27, .24), (.03, -.185, .155), k), (0, 0, .010), 36, (0, -.005, .012), 6.5, f, .18)
elif SHOT == 'Q':
    world((.006, .008, .014)); room(4.4, -3.4, 3.4, 2.7); table(0, .55, 1.7, .95); w, wh = woman((0, 1.30, 0), math.pi, (((.15, .56, .81), (-.13, .57, .81)), ((.34, .26, .86), (-.34, .26, .86))), bow=.04, headbow=.12); w.children[0]; box((0, 1.36, .45), (.44, .44, .05), WOOD, .02); [box((0, 1.58, z), (.42, .025, .07), WOOD) for z in (.75, .95)]; PEN = cyl((.13, .72, .80), (.17, .80, .93), .0045, mat('pencil', (.60, .30, .03), None, .4, 5, 0)); PG = box((.02, .62, .754), (.30, .22, .003), PAPER, 0, (0, 0, .05)); BX, LID, GL = minibox((-.42, .42, .752)); GL.data.energy = 0
    OF = []
    for x, y, t_, m, hm in ((-.98, -.10, -.36, UNI, BRN), (1.02, .05, .42, UNI, GREY)): r, h = person((x, y, 0), t_, m, SKIN, hm, *STAND, seated=False, headbow=.12); cap_(h, 0, UNI); sk = sdf(lambda Q: cap(Q, (0, .02, 1.0), (0, .0, .52), .165, .195), (-.32, -.32, .35), (.32, .32, 1.25), .02, UNI); sk.parent = r; OF.append((r, h))
    # case folder with a cover that falls shut
    FOL = mat('fol', (.30, .20, .09), (.36, .25, .12), .85, 14, .25); box((.45, .40, .756), (.25, .33, .008), FOL, .001, (0, 0, -.12)); fe = empty((.33, .415, .760)); fc = box((.45, .40, .764), (.25, .33, .003), FOL, .001, (0, 0, -.12)); parent(fc, fe)
    LP = lamp(0, .72, 1.88, .82); LP.children[3].data.energy = 210; light('AREA', (0, 3.1, 2.3), (0, 1.2, 1.2), (.40, .58, 1), 46, 1.2); light('AREA', (-1.9, -1.0, 1.8), (0, 1, 1.1), (.42, .56, 1), 14, .9); fill = light('AREA', (.5, -.2, 1.0), (0, 1.3, 1.3), (1, .72, .46), 5, .4); mv, _ = swarm(120, (-1, -.4, .8), (1, 1.8, 2.3), .0024, DUST); name = q(10, 9)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.0013 * f, 0, .0006 * f))); LP.rotation_euler = (.02 * math.sin(f * .06), .03 * math.sin(f * .05 + 1), 0); w.scale = (1, 1, 1 + .004 * math.sin(f * .08)); [setattr(h, 'rotation_euler', (h['b'] + .02 * math.sin(f * .04 + i), 0, .04 * math.sin(f * .035 + 2 * i))) for i, (r, h) in enumerate(OF)]; fe.rotation_euler = (0, -2.6, 0); wh.rotation_euler = (wh['b'] + .02 * math.sin(f * .05), 0, .03 * math.sin(f * .04))
        if n == 'Q1': u = back(ease(name - 4, name + 10, f), .9); wh.rotation_euler = (wh['b'] - .30 * (1 - u) + .04 * u, 0, .02 * math.sin(f * .04)); camera(mix((.12, -2.05, 1.62), (.02, -.35, 1.44), k), mix((0, 1.1, 1.10), (0, 1.25, 1.22), k), 26, (0, 1.2, 1.35), 3, f, 1.3)
        elif n == 'Q2': s_ = q(12, 1); t = ease(s_ - 6, s_ + 6, f); fe.rotation_euler = (0, -2.6 * (1 - t), 0); b = boom(f, s_ + 6); camera(mix((.62, -.58, 1.42), (.50, -.28, 1.26), k), (.38, .46, .78 - .004 * b), 31, (.42, .4, .77), 3.2, f, 1 + 3 * b)
        else: u = ease(MY[n][0], MY[n][0] + 26, f); wh.rotation_euler = (wh['b'] - .28 + .42 * u, 0, .10 * u); camera(mix((-.42, .18, 1.22), (-.26, .42, 1.30), k), (.0, 1.3, 1.36), 27, (0, 1.25, 1.44), 2.6, f)
elif SHOT == 'A':
    world((.004, .006, .012)); g = np.random.default_rng(12); room(2.2, -2, 9, 3, WALL); CB = [mat(f'cb{i}', tuple(np.array((.20, .145, .085)) * v), tuple(np.array((.26, .19, .115)) * v), .9, 9, .3) for i, v in enumerate((1, .7, .5))]; LBL = PAPER
    for s in (-1, 1):
        for z in np.arange(.15, 2.7, .50): box((s * .86, 3.4, z), (.46, 9, .03), IRON, .004)
        for y in np.arange(-1, 8, 1.0): [cyl((s * (.86 + e * .21), y, 0), (s * (.86 + e * .21), y, 2.8), .016, IRON) for e in (-1, 1)]
        for z in np.arange(.15, 2.6, .50):
            y = -.9
            while y < 7.6:
                d = g.uniform(.16, .34); hh = g.uniform(.22, .40)
                if not (s == 1 and abs(z - 1.15) < .1 and 1.75 < y + d / 2 < 2.55): box((s * .86, y + d / 2, z + .015 + hh / 2), (.36, d * .94, hh), CB[g.integers(3)], .008); box((s * .678, y + d / 2, z + .015 + hh * .6), (.003, d * .5, .05), LBL, 0)
                y += d
    BX, LID, GL = minibox((.80, 2.15, 1.165)); BX.rotation_euler = (0, 0, -math.pi / 2); GL.data.energy = 0; tag = box((.685, 2.15, 1.185), (.002, .07, .045), PAPER, 0); cyl((.69, 2.15, 1.21), (.71, 2.15, 1.235), .001, BLACK); cone = beam((1, .78, .5), .10, 2.3, .34, .10); aim(cone, (.10, 2.10, 2.75), (.72, 2.15, 1.18)); key = light('SPOT', (.10, 2.10, 2.75), (.74, 2.15, 1.2), (1, .74, .44), 55, .04, 24, .6); [light('POINT', (0, y, 2.8), (0, 0, 0), (.50, .66, 1), 12, .15) for y in (0, 3.6, 6.6)]; mv, _ = swarm(170, (-.6, -.5, .3), (.7, 4, 2.8), .0013, DUST)
    def pose(f):
        k = K(f, 'A1'); mv(np.array((.001 * f, 0, -.0011 * f))); key.data.energy = 55 * (.94 + .06 * math.sin(f * .7)); camera(mix((-.10, -.55, 1.50), (-.12, 1.42, 1.36), k), mix((.18, 3, 1.35), (.72, 2.15, 1.21), ease(MY['A1'][0] + 6, MY['A1'][0] + 70, f)), 27, (.70, 2.12, 1.2), 3.4, f, 1.2)
elif SHOT == 'L':
    world((.030, .042, .055)); BLK = mat('blk', (.010, .012, .016), None, .12, 5, 0, coat=1); box((0, .3, -.03), (3, 3, .06), BLK, 0); b_ = bridge(1.0); b_.rotation_euler = (.35, 0, .2); cyl((0, 0, 0), (0, 0, .012), .055, STEEL, bev=.003); cyl((0, .004, .012), (0, .004, .040), .010, STEEL, .006)
    LE = empty(); bpy.ops.mesh.primitive_torus_add(major_radius=.062, minor_radius=.0055, major_segments=80); t0 = last(STEEL, 0, True); lens = sdf(lambda Q: np.maximum(L2(Q - np.array((0, 0, -.6975))) - .7, L2(Q - np.array((0, 0, .6975))) - .7), (-.066, -.066, -.006), (.066, .066, .006), .0012, mat('lens', (.95, .98, 1), None, .0, 5, 0, coat=0, trans=1)); hn = cyl((.066, 0, 0), (.20, -.03, 0), .008, BLACK, .011, bev=.003); [setattr(o, 'parent', LE) for o in (t0, lens, hn)]
    [box((x, 1.0, .22), (.20, .02, .30), mat('scr', (0, 0, 0), None, .5, 5, 0, emit=(.10, .42, .62), power=.9), .01) for x in (-.27, .27)]; [cyl((x, .55, 0), (x, .55, .16), .018, GLASSM) for x in ()]; scan = light('AREA', (0, 0, .3), (0, 0, 0), (.30, .75, 1), 0, .02); k1 = light('AREA', (-.4, -.1, .55), (0, 0, .05), (1, .93, .82), 9, .25); k1.visible_glossy = True; k9 = light('AREA', (.1, .55, .45), (0, 0, .06), (.75, .88, 1), 7, .4); k9.visible_glossy = True; light('AREA', (.5, .4, .4), (0, 0, .05), (.45, .70, 1), 8, .25); light('AREA', (0, -.6, .3), (0, 0, .05), (.6, .8, 1), 1.5, .3); a0 = S_['L1']; mv, _ = swarm(50, (-.25, -.2, 0), (.25, .5, .4), .0003, mat('dustb', (1, 1, 1), None, 1, 5, 0, emit=(.7, .85, 1), power=.9))
    def pose(f):
        k = K(f, 'L1'); mv(np.array((.0003 * f, 0, .0002 * f))); b_.location = (0, 0, .058); b_.rotation_euler = (.35, 0, .2 + .010 * (f - a0)); e = ease(q(15, 12) - 14, q(15, 12) + 10, f); LE.location = Vector(mix((.30, -.16, .14), (.0, -.078, .105), e)); LE.rotation_euler = (.72, 0, .06 * math.sin(f * .05)); u = ((f - a0) / 40) % 1; scan.location = (-.12 + .24 * u, 0, .20); aim(scan, scan.location, (-.12 + .24 * u, 0, 0)); scan.data.energy = .9; camera(mix((-.10, -.44, .27), (.02, -.26, .225), k), (0, 0, .062), 34, (0, -.005, .062), 5.6, f, .25)
# ---------- render ----------
if os.environ.get('LITE'):   # fewer noise octaves: invisible at this size, much faster
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type == 'TEX_NOISE': n.inputs['Detail'].default_value = min(n.inputs['Detail'].default_value, 2.5)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 5; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SCALE; sc.render.use_persistent_data = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .8
FR_ = os.environ.get('FRAMES'); fr = [int(x) for x in FR_.split(',')] if FR_ else [f for a, b in MY.values() for f in range(a + a % 2, b, 2)][WK::NW]
for f in fr:
    p = f'{OUT}/{f:04d}.png'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    import time; pose(f); sc.render.filepath = p; t0 = time.time(); bpy.ops.render.render(write_still=True); print('T', f, round(time.time() - t0, 1), flush=True)

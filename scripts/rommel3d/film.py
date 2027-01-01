"""Blender film for FINAL HOURS #20 (src/rommel), from docs/storyboards/rommel.md: one absolute timeline (frame numbers = frames of the Short), faceless figures only, no emblems.
usage: blender-env/bin/python scripts/rommel3d/film.py OUTDIR SET worker workers scale% samples    env THREADS, FRAMES=a,b (absolute), FORCE
   film.py OUTDIR shots 0 1 50 1   -> only writes OUTDIR/shots.json (cuts for scripts/kaali3d/assemble.py)
Helpers come from scripts/challenger3d/film.py (materials, SDF people, lamps, camera) and scripts/bunker3d/film.py (concrete, caps, helmets, fire, trees, fog)."""
import sys, os, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, SHOT, WK, NW, SCALE, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
_J = json.load(open(HERE + '/../../src/rommel/timings.json')); q = lambda l, k: round([w for s in _J['lines'][l]['sentences'] for w in s['words']][k]['start'] * 30)
E_ = 4; END = round(_J['total'] * 30)
CUTS = [(0, 'photo'), (q(0, 8) - E_, 'N1'), (q(1, 0) - E_, 'news'), (q(1, 7) - E_, 'K1'), (q(2, 0) - E_, 'photo2'), (q(2, 5) - E_, 'T1'), (q(2, 9) - E_, 'photo3'), (q(3, 0) - E_, 'eyes'), (q(4, 0) - E_, 'E1'), (q(4, 8) - E_, 'E2'), (q(4, 10) - E_, 'list'),
        (q(5, 0) - E_, 'split'), (q(5, 9) - E_, 'O1'), (q(6, 0) - E_, 'X1'), (q(6, 11) - E_, 'O2'), (q(7, 0) - E_, 'H1'), (q(7, 12) - E_, 'H2'), (q(7, 19) - E_, 'B1'), (q(8, 0) - E_, 'O3'), (q(8, 5) - E_, 'O4'), (q(8, 12) - E_, 'H4'), (q(9, 0) - E_, 'S1'), (q(9, 7) - E_, 'F1'),
        (q(10, 0) - E_, 'C1'), (q(11, 0) - E_, 'C2'), (q(11, 4) - E_, 'K2'), (q(12, 0) - E_, 'D1'), (q(12, 5) - E_, 'F2'), (q(13, 0) - E_, 'D2'), (q(13, 7) - E_, 'R1'), (q(13, 13) - E_, 'R2'), (q(14, 0) - E_, 'P1'), (q(14, 7) - E_, 'P2'), (q(15, 0) - E_, 'type'), (q(15, 15) - E_, 'news2'),
        (q(16, 0) - E_, 'N2'), (q(16, 6) - E_, 'N3'), (q(16, 8) - E_, 'N4'), (q(16, 14) - E_, 'N5'), (q(17, 0) - E_, 'N6'), (q(18, 2) - E_, 'A1'), (q(18, 16) - E_, 'A2'), (q(19, 0) - E_, 'G1'), (q(19, 9) - E_, 'G2'), (q(20, 0) - E_, 'end')]
SH = [[a, (CUTS[i + 1][0] if i + 1 < len(CUTS) else END), n] for i, (a, n) in enumerate(CUTS)]; os.makedirs(OUT, exist_ok=True)
json.dump({'J': 0, 'shots': SH}, open(OUT + '/shots.json', 'w'))
if SHOT == 'shots': print(SH); sys.exit()
src = open(HERE + '/../challenger3d/film.py').read().split('# ================= shots')[0].replace('/challenger/', '/rommel/'); _a = [OUT, SHOT, SCALE, SPP]; sys.argv = ['x', OUT, SHOT, '0', '0', '1', str(SCALE), str(SPP)]; exec(src)
MY = {n: (a, b) for a, b, n in SH if n[0] == SHOT and n[1:].isdigit()}
_b = open(HERE + '/../bunker3d/film.py').read().split("CON = mat('con'")[1].split('# ================= shots')[0]; exec("CON = mat('con'" + _b)
FLDU = mat('fldu', (.075, .088, .072), (.10, .115, .095), .88, 45, .25, sheen=.4); TAN = mat('tan', (.26, .19, .105), (.33, .25, .145), .9, 45, .3, sheen=.4); LEATH = mat('leath', (.014, .015, .017), (.024, .025, .028), .42, 12, .2, coat=.35); SWEAT = mat('sweat', (.045, .055, .085), (.065, .078, .115), .95, 60, .5, sheen=.5)
PLAS = mat('plas', (.42, .40, .36), (.52, .50, .45), .9, 3, .25); TILE = mat('tile', (.10, .040, .026), (.15, .062, .040), .8, 14, .5); GRASS = mat('grass', (.040, .046, .020), (.085, .075, .032), .97, 7, .8); GRAV = mat('grav', (.16, .145, .12), (.24, .22, .19), .95, 40, .9); BARK = mat('bark', (.020, .016, .013), (.040, .032, .026), .95, 20, .6)
LEAF = mat('leaf', (.38, .13, .025), (.50, .24, .04), .8, 9, .1); CAR = mat('car', (.006, .007, .009), None, .16, 5, 0, coat=1); GLASSW = mat('glassw', (.010, .014, .018), None, .08, 5, 0, coat=1); HEADL = mat('headl', (1, .9, .7), None, .3, 5, 0, emit=(1, .80, .48), power=7); WINL = mat('winl', (1, .7, .3), None, .5, 5, 0, emit=(1, .58, .22), power=2.2)
def coat(root, m, z=.34, by=0.):
    def f(Q):
        t = np.clip((1.20 - Q[..., 2]) / (1.20 - z), 0, 1); rx, ry = .165 + .075 * t ** .8, .090 + .100 * t ** .7; a = np.arctan2(Q[..., 0], Q[..., 1]); c_ = (Q[..., 1] - .012 - by * .5 * np.clip((Q[..., 2] - .7) / .5, 0, 1))
        return np.maximum((np.hypot(Q[..., 0] / rx, c_ / ry) - 1 - .035 * t * np.sin(a * 7 + 1)) * ry, np.maximum(z - Q[..., 2], Q[..., 2] - 1.19))
    o = sdf(f, (-.36, -.34, z - .03), (.36, .40, 1.24), .016, m); o.parent = root; return o
_lamp = lamp
def lamp(*a):
    r = _lamp(*a); [setattr(o, 'visible_shadow', False) for o in r.children if o.type == 'MESH']; return r
def boots(root, m=BLACK):
    for s in (-1, 1): o = sdf(lambda Q, s=s: np.maximum(su(cap(Q, (s * .10, .03, .42), (s * .10, .035, .08), .068, .052), cap(Q, (s * .10, .03, .045), (s * .11, .20, .038), .048, .042), .04), .004 - Q[..., 2]), (-.25, -.10, -.01), (.25, .30, .46), .010, m); o.parent = root
def general(loc, turn, **k):
    r, h = person(loc, turn, LEATH, SKIN, GREY, *STAND, seated=False, **k); cap_(h, k.get('bow', 0), FLDU); coat(r, LEATH, .36); boots(r); return r, h
def rommel(loc, turn, m=None, hands=STAND, **k):
    r, h = person(loc, turn, m or FLDU, SKIN, HAIRM, *hands, seated=False, **k); coat(r, m or FLDU, .60); return r, h
def boy(loc, turn, hands=STAND, seated=False, **k): r, h = person(loc, turn, SWEAT, SKIN, BRN, *hands, seated=seated, shirt=SHIRT, **k); r.scale = (.90,) * 3; return r, h
def clone(root, loc, rz, s=1.):
    """linked copy of a whole figure"""
    def cp(o, p):
        n = o.copy(); col.objects.link(n); n.parent = p; n.matrix_parent_inverse = o.matrix_parent_inverse.copy(); [cp(c_, n) for c_ in o.children]; return n
    n = cp(root, None); n.location = loc; n.rotation_euler = (0, 0, rz); n.scale = (s,) * 3; return n
def sh(o, hide):
    o.hide_render = hide; [sh(c_, hide) for c_ in o.children]
def rb(Q, c_, h, r): d = np.abs(Q - np.array(c_)) - np.array(h) + r; return L2(np.maximum(d, 0)) + np.minimum(d.max(-1), 0) - r
def saloon():
    """plain black 1930s saloon, no badge, front towards +y; returns (root, rear left door on a hinge, headlight lights, wheels)"""
    r = empty(); DR = lambda Q, g=0.: np.maximum(np.abs(Q[..., 1] + .62) - .42 + g, np.maximum(Q[..., 0] + .35, np.maximum(.46 + g - Q[..., 2], Q[..., 2] - 1.50 + g)))
    def hull(Q):
        d = su(rb(Q, (0, -.35, .74), (.74, 1.55, .32), .14), rb(Q, (0, 1.20, .84), (.40, .95, .28), .16), .14); d = su(d, rb(Q, (0, -.52, 1.26), (.64, 1.10, .36), .20), .08)
        for s in (-1, 1): d = su(d, ell(Q, (s * .72, 1.52, .55), (.19, .66, .34)), .06); d = su(d, ell(Q, (s * .72, -1.42, .55), (.19, .62, .36)), .06); d = su(d, rb(Q, (s * .80, .05, .34), (.13, 1.0, .03), .02), .05); d = np.maximum(d, -np.maximum(np.hypot(Q[..., 1] - s * 0 - 1.52, Q[..., 2] - .36) - .40, .62 - s * Q[..., 0])); d = np.maximum(d, -np.maximum(np.hypot(Q[..., 1] + 1.42, Q[..., 2] - .36) - .40, .62 - s * Q[..., 0]))
        return d
    win = lambda Q: np.minimum.reduce([rb(Q, (0, y, 1.34), (1, w, .15), .04) for y, w in ((-.60, .33), (.17, .28))] + [rb(Q, (0, 0, 1.34), (.46, 3, .15), .05)])
    lo, hi, h = (-1.0, -2.2, .1), (1.0, 2.35, 1.72), .026
    body = sdf(lambda Q: np.maximum(np.maximum(hull(Q), -DR(Q)), -np.maximum(win(Q), -(hull(Q) + .035))), lo, hi, h, CAR); gl = sdf(lambda Q: np.maximum(np.maximum(hull(Q) + .030, -DR(Q)), .9 - Q[..., 2]), lo, hi, h, GLASSW)
    dsh = sdf(lambda Q: np.maximum(np.maximum(hull(Q), DR(Q, .010)), np.maximum(-(hull(Q) + .07), -win(Q))), (-1, -1.15, .4), (-.2, -.1, 1.6), .018, CAR); dg = sdf(lambda Q: np.maximum(np.maximum(hull(Q) + .030, -(hull(Q) + .05)), np.maximum(DR(Q, .03), np.minimum(.9 - Q[..., 2], 9))), (-1, -1.15, .9), (-.2, -.1, 1.6), .018, GLASSW)
    hinge = empty((-.74, -1.04, 0)); hd = cyl((-.785, -.34, .98), (-.785, -.24, .98), .012, STEEL); [parent(o, hinge) for o in (dsh, dg, hd)]; seat = box((.05, -.75, .78), (1.1, .5, .5), mat('seat', (.06, .022, .012), None, .6, 20, .2), .06); dark = box((.33, -.6, 1.0), (.06, 1.2, .9), BLACK, 0)
    WH = []
    for x in (-.74, .74):
        for y in (1.52, -1.42): e = empty((x, y, .36)); a = cyl((x - .09, y, .36), (x + .09, y, .36), .35, BLACK, bev=.04); b_ = cyl((x - .10, y, .36), (x + .10, y, .36), .17, STEEL, bev=.02); sp = [box((x + s * .102, y + .11 * math.cos(t), .36 + .11 * math.sin(t)), (.008, .03, .03), BLACK, 0) for s in (-1, 1) for t in np.arange(0, 6.28, 1.05)]; [parent(o, e) for o in [a, b_] + sp]; WH.append(e)
    G_ = [cyl((x, 2.155, .62), (x, 2.155, 1.06), .009, STEEL) for x in np.linspace(-.24, .24, 11)]; BM = [cyl((-.85, 2.25, .42), (.85, 2.25, .42), .035, STEEL), cyl((-.85, -2.1, .42), (.85, -2.1, .42), .035, STEEL)]; HL = [ball((s * .52, 2.02, .86), (.115, .13, .115), STEEL) for s in (-1, 1)] + [ball((s * .52, 2.09, .86), (.095, .075, .095), HEADL) for s in (-1, 1)]; TL = [ball((s * .66, -2.02, .72), .035, mat('tl', (1, .05, .02), None, .5, 5, 0, emit=(1, .04, .01), power=5)) for s in (-1, 1)]
    LI = [light('SPOT', (s * .52, 2.20, .86), (s * .55, 9, .25), (1, .80, .5), 160, .06, 46, .7) for s in (-1, 1)]
    for o in [body, gl, seat, dark, hinge] + WH + G_ + BM + HL + TL + LI: parent(o, r)
    return r, hinge, LI, WH
def drive(car, WH, x, y, rz, dist): car.location = (x, y, 0); car.rotation_euler = (0, 0, rz); [setattr(w_, 'rotation_euler', (-dist / .35, 0, 0)) for w_ in WH]
def fog2(col_, a, b, mx=.97):
    before = set(bpy.data.materials); n0 = {m.name: {n.name for n in m.node_tree.nodes} for m in before if m.use_nodes}; fog(col_, a, b, mx); return [n for m in before if m.use_nodes for n in m.node_tree.nodes if n.type == 'MAP_RANGE' and n.name not in n0[m.name]]
def leaves(n, lo, hi, seed=3, r=.035, m=None, sx=.62, flat=False):
    """n thin bent sheets that tumble while they drift; move(offset)"""
    g = np.random.default_rng(seed); lo, hi = np.array(lo, float), np.array(hi, float); C = g.uniform(lo, hi, (n, 3)); R = r * g.uniform(.6, 1.5, n); A, B = g.uniform(0, 6.28, (2, n)); L = np.array([(-1, 0, 0), (0, -sx, .18), (1, 0, 0), (0, sx, .18)] if m is None else [(-1, -sx, 0), (1, -sx, .12), (1, sx, 0), (-1, sx, .12)], float)
    o = obj('leaves', np.zeros((n * 4, 3)), [tuple(i * 4 + q_ for q_ in range(4)) for i in range(n)], m or LEAF, False)
    def move(d):
        d = np.array(d, float); w_ = 0 if flat else np.abs(d).sum() * 2.2; a, b = A + w_ * (.6 + (B % 1)), (B % .5 if flat else B + w_ * .7); ca, sa, cb, sb_ = np.cos(a), np.sin(a), np.cos(b), np.sin(b); P_ = L[None] * R[:, None, None]; x, y, z = P_[..., 0], P_[..., 1], P_[..., 2]; y, z = y * cb[:, None] - z * sb_[:, None], y * sb_[:, None] + z * cb[:, None]; x, y = x * ca[:, None] - y * sa[:, None], x * sa[:, None] + y * ca[:, None]
        o.data.vertices.foreach_set('co', (((lo + (C - lo + d) % (hi - lo))[:, None]) + np.stack([x, y, z], -1)).astype('f').ravel()); o.data.update()
    move((0, 0, 0)); return move, o
def capobj(loc, rz):   # a plain peaked cap lying on a table
    CF = mat('capf', (.040, .048, .040), (.055, .065, .054), .8, 60, .2, sheen=.3); CB = mat('capb', (.018, .022, .018), None, .7, 60, .1); r = empty(); a = [cyl((0, 0, .0), (0, 0, .045), .098, CB, .100), cyl((0, 0, .045), (0, -.012, .080), .100, CF, .136, bev=.004), cyl((0, -.012, .080), (0, -.016, .096), .136, CF, .112, bev=.012), cyl((0, 0, .040), (0, 0, .050), .102, BLACK), box((0, .118, .008), (.13, .075, .008), BLACK, .004, (-.35, 0, 0))]; [parent(o, r) for o in a]; r.location = loc; r.rotation_euler = (0, 0, rz); return r
def table(x, y, w, d, z=.75, m=None): box((x, y, z - .025), (w, d, .05), m or WOOD, .015); [cyl((x + a * (w / 2 - .08), y + b * (d / 2 - .08), 0), (x + a * (w / 2 - .08), y + b * (d / 2 - .08), z - .05), .03, WOOD) for a in (-1, 1) for b in (-1, 1)]
def chair(x, y, rz=0.):
    r = empty(); a = [box((0, 0, .45), (.46, .46, .05), WOOD, .015), box((0, -.21, 1.02), (.44, .035, .16), WOOD, .015), box((0, -.21, .80), (.44, .03, .07), WOOD, .01)] + [cyl((s * .2, t * .2, 0), (s * .2, t * .2, .45 if t > 0 else 1.10), .020, WOOD) for s in (-1, 1) for t in (-1, 1)]; [parent(o, r) for o in a]; r.location = (x, y, 0); r.rotation_euler = (0, 0, rz); return r
WARMW = mat('warmw', (.20, .145, .095), (.25, .185, .12), .9, 2.2, .15); FLOOR = mat('floorw', (.075, .038, .018), (.13, .068, .032), .35, 3, .1, coat=.4)
def hero_img(path, m='img'):
    M_ = bpy.data.materials.new(m); M_.use_nodes = True; n, l = M_.node_tree.nodes, M_.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); l.new(t.outputs[0], n['Principled BSDF'].inputs['Base Color']); n['Principled BSDF'].inputs['Roughness'].default_value = .8; return M_
def walk(r, x, y, rz, f, v=1.15, a=1.):   # upper bodies only: bob and sway at walking pace
    p = f * .21; r.location = (x + .018 * a * math.sin(p), y, -.02 * a * abs(math.sin(p))); r.rotation_euler = (0, .018 * a * math.sin(p), rz + .03 * a * math.sin(p))

# ================= shots =================
if SHOT == 'N':   # the state funeral: grey square, coffin, wreath, helmets, one boy
    world((.20, .22, .25), .9); BLKC = mat('blkc', (.010, .010, .012), (.018, .018, .021), .9, 30, .4, sheen=.5); WHT = mat('wht', (.75, .74, .70), None, .7, 30, .2); GRN = mat('grn', (.012, .035, .014), (.028, .062, .024), .55, 20, .3); STONE = mat('stone', (.20, .20, .20), (.28, .275, .27), .9, 1.5, .3)
    box((0, 6, -.05), (30, 40, .1), STONE, 0); [box((0, 9 + i * .4, .09 + .17 * i), (7 - .5 * i, .4, .18), STONE, .01) for i in range(5)]; box((0, 13.6, .42), (6, 5, .86), STONE, .02)
    for s in (-1, 1): [cyl((s * 2.3, y, .85), (s * 2.3, y, 7), .32, STONE, .28) for y in (11.8, 14.5)]; [box((s * (3.9 + 1.9 * i), 15.2, 3.4), (.9, .05, 5.6), BLKC, .01) for i in range(2)]
    box((0, 15.6, 3.5), (22, .4, 7.4), STONE, .02); box((0, 15.35, 2.4), (1.9, .2, 3.1), BLACK, .02)
    box((0, 11.3, 1.18), (1.5, 2.9, .62), BLKC, .05); cof = sdf(lambda Q: su(rb(Q, (0, 0, .22), (.36, 1.02, .20), .05), rb(Q, (0, 0, .42), (.26, .94, .10), .05), .05), (-.5, -1.2, -.05), (.5, 1.2, .62), .02, WOOD); cof.location = (0, 11.3, 1.5)
    # wreath: a ring of leaves and white flowers on an easel with a plain black ribbon
    g = np.random.default_rng(4); WR = empty((0, 0, 0)); R0 = .62; V, F = [], []
    for i in range(1500):
        t, p_, l_ = g.uniform(0, 6.283), g.uniform(0, 6.283), g.uniform(.09, .17); c_ = np.array((math.cos(t) * (R0 + .105 * math.cos(p_)), .105 * math.sin(p_), math.sin(t) * (R0 + .105 * math.cos(p_)))); d_ = np.array((math.cos(t + 1.2), 0, math.sin(t + 1.2))) * .8 + g.normal(0, .45, 3) + np.array((math.cos(t) * math.cos(p_), math.sin(p_), math.sin(t) * math.cos(p_))) * .9; d_ /= np.linalg.norm(d_); w_ = np.cross(d_, g.normal(0, 1, 3)); w_ *= .020 / np.linalg.norm(w_); b0 = len(V); V += [c_, c_ + d_ * l_ * .45 + w_, c_ + d_ * l_, c_ + d_ * l_ * .45 - w_]; F.append((b0, b0 + 1, b0 + 2, b0 + 3))
    bpy.ops.mesh.primitive_torus_add(major_radius=R0, minor_radius=.10, rotation=(math.pi / 2, 0, 0)); ps = [last(GRN, 0, True), obj('lv', V, F, GRN, False)]
    for i in range(44): t = i / 44 * 6.283 + g.normal(0, .05); p_ = g.uniform(-2.5, -.6); ps.append(ball((math.cos(t) * (R0 + .12 * math.cos(p_)), .125 * math.sin(p_), math.sin(t) * (R0 + .12 * math.cos(p_))), g.uniform(.024, .040), WHT))
    ps += [box((s * .13, -.13, -.72), (.15, .012, .62), BLKC, .003, (.04, s * .16, 0)) for s in (-1, 1)] + [ball((0, -.13, -.44), (.10, .05, .07), BLKC)] + [cyl((s * .45, .30, -1.18), (0, .10, .55), .018, WOOD) for s in (-1, 1)]; [parent(o, WR) for o in ps]; WR.location = (0, 8.55, 1.18); WR.rotation_euler = (-.12, 0, 0)
    sol, sh_ = person((0, 0, 0), 0, FLDU, SKIN, BRN, *STAND, seated=False); helmet(sh_, 0, UNI); coat(sol, FLDU, .42); boots(sol)
    for s in (-1, 1): [clone(sol, (s * 1.75, y, 0), s * math.pi / 2, g.uniform(.98, 1.04)) for y in np.arange(2.4, 7.0, .95)]; clone(sol, (s * 1.15, 10.2, .86), math.pi, 1.02); clone(sol, (s * 1.15, 12.5, .86), math.pi, 1.02)
    sh(sol, True)
    # speaker and microphone (left of the coffin)
    spk, sph = person((-1.55, 8.9, .05), math.pi - .35, FLDU, SKIN, GREY, *STAND, seated=False); coat(spk, FLDU, .40); cap_(sph, 0, FLDU); cyl((-1.38, 8.28, 0), (-1.38, 8.28, 1.34), .014, STEEL); mic = ball((-1.38, 8.28, 1.40), (.045, .045, .065), STEEL)
    # crowd in mourning dress, far right; the boy stands among them
    m1, _h1 = person((0, 0, 0), 0, BLKC, SKIN, HAIRM, *STAND, seated=False, headbow=.25); coat(m1, BLKC, .30); m2, _h2 = woman((0, 0, 0), 0, STAND, seated=False, headbow=.3); coat(m2, BLKC, .25); CR = []
    bx, by_ = 5.2, 3.2
    for i in range(7):
        for j in range(5):
            x, y = bx - 2.1 + i * .70 + g.normal(0, .06), by_ - 1.3 + j * .72 + g.normal(0, .06)
            if abs(x - bx) < .45 and abs(y - by_) < .5 or (abs(x - bx) < .40 and y < by_): continue
            CR.append(clone(m1 if g.random() < .6 else m2, (x, y, 0), math.pi + g.normal(0, .10), g.uniform(.95, 1.05)))
    sh(m1, True); sh(m2, True); bo, boh = boy((bx, by_, 0), math.pi, headbow=.22); coat(bo, SWEAT, .55)
    for s in (-1, 1): cyl((s * 2.95, 9.4, 0), (s * 2.95, 9.4, 1.5), .09, BLACK, .05); cyl((s * 2.95, 9.4, 1.5), (s * 2.95, 9.4, 1.72), .10, BLACK, .26)
    FI = [fire((s * 2.95, 9.38, 1.66), .24, .75, 1.4) for s in (-1, 1)]; [light('POINT', (s * 2.95, 9.1, 2.1), (0, 0, 0), (1, .45, .15), 60, .2) for s in (-1, 1)]
    top = light('AREA', (-5, 2, 11), (0, 9, 0), (.72, .82, 1), 900, 4); rim = light('AREA', (5, 16, 8), (0, 8, 1), (.80, .88, 1), 700, 3); wk_ = light('SPOT', (-2.6, 4.2, 4.0), (0, 8.55, 1.2), (1, .78, .55), 420, .3, 30, .7); bs = light('SPOT', (bx + 1.2, by_ - 3.0, 4.4), (bx, by_, 1.1), (1, .80, .56), 0, .12, 17, .5); mv, _ = swarm(330, (-5, 0, 0), (8, 12, 6), .010, mat('ash', (.5, .5, .5), None, 1, 5, 0, emit=(.3, .3, .32), power=.5)); fog2((.20, .22, .25), 9, 34, .9)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.004 * f, 0, -.010 * f))); [u_(f + 50 * i) for i, u_ in enumerate(FI)]; n6 = n == 'N6'; top.data.energy = 900 if not n6 else 900 - 680 * k; rim.data.energy = 700 if not n6 else 700 - 480 * k; bs.data.energy = 900 * k if n6 else 0; wk_.data.energy = 420 * (not n6); WB[1].default_value = .9 if not n6 else .9 - .5 * k
        boh.rotation_euler = (boh['b'] + .02 * math.sin(f * .05), 0, .03 * math.sin(f * .03)); sph.rotation_euler = (sph['b'] + .05 * math.sin(f * .16), 0, .08 * math.sin(f * .06))
        if n == 'N1': u = ease(MY[n][0] - 2, MY[n][0] + 26, f); camera(mix(mix((-.25, 7.35, 1.30), (-.45, 3.4, 1.62), u), (-.45, 3.0, 1.66), k), mix((.1, 8.6, 1.20), (0, 9.0, 1.45), u), 27, (0, 8.5, 1.2), 4, f)
        elif n == 'N2': camera(mix((1.3, -2.6, 6.2), (.35, .2, 2.1), k), mix((0, 9, .8), (0, 10, 1.9), k), 23, (0, 9, 1.4), 7, f)
        elif n == 'N3': camera(mix((-.55, 2.1, 1.60), (-.55, 4.2, 1.60), k), mix((1.9, 5.4, 1.42), (1.9, 7.6, 1.42), k), 30, (1.75, 4.9 + 2.1 * k, 1.5), 3, f)
        elif n == 'N4': camera(mix((.62, 7.25, 1.28), (-.55, 7.15, 1.12), k), mix((.16, 8.55, 1.30), (-.10, 8.55, 1.10), k), 33, (0, 8.45, 1.2), 3.4, f)
        elif n == 'N5': camera(mix((-.66, 6.95, 1.02), (-.92, 7.35, 1.16), k), (-1.50, 8.8, 1.50), 31, (-1.55, 8.8, 1.5), 3, f)
        else: camera(mix((bx - .5, by_ - 6.6, 2.15), (bx - .06, by_ - 2.05, 1.42), k), mix((bx, by_, 1.20), (bx, by_, 1.30), k), 31, (bx, by_, 1.35), 2.6, f)
elif SHOT == 'K':   # the boy at the window
    world((.17, .19, .22)); W2 = mat('w2', (.10, .085, .070), (.13, .11, .09), .9, 3, .2); wz0, wz1, wx = .92, 2.18, .62
    box((0, .5, -.05), (5, 4, .1), FLOOR, 0); box((0, 1.95, wz0 / 2), (5, .22, wz0), W2, 0); box((0, 1.95, (wz1 + 3) / 2), (5, .22, 3 - wz1), W2, 0); [box((s * (wx + .95 + .02), 1.95, 2.0), (1.94, .22, 4), W2, 0) for s in (-1, 1)]; box((0, 1.95, 3.5), (5, .22, 1.0), W2, 0); FRM = mat('frm', (.40, .38, .33), None, .6, 9, .1); [box((x, 1.90, (wz0 + wz1) / 2), (.05, .07, wz1 - wz0), FRM, .005) for x in (-wx, 0, wx)]; [box((0, 1.90, z), (2 * wx, .060, .05), FRM, .003) for z in (wz0, 1.72, wz1)]; box((0, 1.78, wz0 - .03), (1.5, .30, .05), FRM, .01)
    CURT = mat('curt', (.16, .035, .025), (.22, .05, .035), .95, 30, .3, sheen=.6)
    for s in (-1, 1): n_ = 60; U = np.linspace(0, 1, n_); obj('curt', [(s * (wx - .10 + .55 * u), 1.74 + .035 * math.sin(u * 42), z) for z in (.1, 3.7) for u in U], [(i, i + 1, n_ + i + 1, n_ + i) for i in range(n_ - 1)], CURT)
    bo, bh = boy((.14, 1.18, 0), .06); g = np.random.default_rng(6); ground((-14, 2.2), (14, 40), lambda X, Y: -.35 + .03 * np.sin(X * 3) * np.cos(Y * 2), GRASS, 120); box((0, 9.0, -.32), (40, 3.4, .03), GRAV, 0); [tree(x, y, h, i + 3, BARK, -.3) for i, (x, y, h) in enumerate(((-1.9, 7.0, 6), (2.0, 7.3, 6.6), (-3.9, 12, 7), (1.0, 13.2, 7), (4.2, 12, 7.5), (-.9, 15, 7), (3, 17, 8), (-3, 19, 8)))]; mvl, _ = leaves(260, (-5, 3, -.35), (5, 14, 5), r=.030)
    GC = []
    for x, y, r_ in ((-1.15, 11.3, .1), (-.38, 12.6, -.2), (.36, 11.6, .15), (1.02, 12.8, -.1), (1.9, 12.0, .1)): r, h = (general((x, y, -.32), math.pi + r_) if not GC else (clone(GC[0], (x, y, -.32), math.pi + r_, 1), None)); GC.append(r)
    CARR, HG, LI, WH = saloon(); [setattr(l_.data, 'energy', 60) for l_ in LI]; key = light('AREA', (-1.5, -.6, 2.1), (0, 1.2, 1.1), (1, .62, .32), 16, .5); light('AREA', (0, 4, 3.6), (.1, 1.2, 1.2), (.66, .80, 1), 120, 1.6); light('AREA', (-6, 6, 9), (0, 10, 0), (.75, .84, 1), 900, 4); mv, _ = swarm(120, (-1, .2, .5), (1, 1.8, 2.4), .0014, DUST); fog2((.17, .19, .22), 7, 21, .93)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.001 * f, 0, .0008 * f))); mvl(np.array((.012 * f, 0, -.022 * f))); bh.rotation_euler = (bh['b'] - .03 - .05 * k, 0, .05 * math.sin(f * .03)); x = -4.4 + 4.4 * ease(MY['K1'][0] - 20, MY['K1'][0] + 62, f); drive(CARR, WH, x - .4, 8.9, -math.pi / 2, x); CARR.location.z = -.32; k1 = n == 'K1'; sh(CARR, not k1); sh(bo, False); [sh(c_, k1) for c_ in GC]
        if k1: camera(mix((-.62, -1.05, 1.62), (-.30, -.10, 1.52), k), mix((.05, 2.6, 1.30), (0, 3.4, 1.18), k), 28, mix((.1, 1.1, 1.4), (0, 8, .6), ease(MY[n][0] + 20, MY[n][0] + 60, f)), 2.8, f)
        else: u = ease(MY[n][0], MY[n][0] + 30, f); camera(mix((-.34, .35, 1.56), (-.22, .85, 1.52), k), (.10, 6, 1.28), 36, mix((.14, 1.3, 1.4), (0, 12, 1), u), 1.8, f)
elif SHOT == 'T':   # desert, tanks at sunset
    world((.66, .39, .21), .60); SAND = mat('sand', (.50, .29, .13), (.62, .38, .18), .95, 3, .5); TK = mat('tk', (.16, .115, .06), (.22, .16, .085), .8, 9, .4, metal=.2)
    hz = lambda X, Y: .10 * np.sin(X * .7 + 1) * np.cos(Y * .5) + .012 * np.sin(Y * 9 + X * 2 + 1.5 * np.sin(X * 1.3)) + 1.6 * np.exp(-((Y - 34) / 7) ** 2) * (1 + .6 * np.sin(X * .16)); ground((-26, -4), (26, 44), hz, SAND, 300)
    def tank():
        r = empty(); a = [sdf(lambda Q: su(rb(Q, (0, 0, .95), (1.0, 2.2, .32), .10), rb(Q, (0, .1, 1.28), (.9, 1.5, .14), .06), .08), (-1.2, -2.4, .5), (1.2, 2.4, 1.6), .05, TK), sdf(lambda Q: su(rb(Q, (0, -.2, 1.68), (.68, .85, .26), .14), cap(Q, (0, .6, 1.68), (0, .85, 1.68), .20), .1), (-.9, -1.3, 1.3), (.9, 1.2, 2.1), .045, TK), cyl((0, .8, 1.70), (0, 2.7, 1.76), .055, TK), cyl((0, 2.6, 1.755), (0, 2.85, 1.765), .08, TK), cyl((-.2, -.45, 1.9), (-.2, -.45, 2.12), .24, TK)] + [sdf(lambda Q, s=s: np.maximum(cap(Q, (s * 1.18, -1.9, .46), (s * 1.18, 1.9, .46), .42), np.abs(Q[..., 0] - s * 1.18) - .19), (s * 1.18 - .3, -2.5, -.02), (s * 1.18 + .3, 2.5, .95), .045, BLACK) for s in (-1, 1)] + [cyl((s * 1.16, y, .42), (s * 1.40, y, .42), .27, TK, bev=.03) for s in (-1, 1) for y in np.linspace(-1.75, 1.75, 6)] + [ball((-.2, -.45, 2.25), (.12, .12, .15), BRN), cyl((-.2, -.45, 2.0), (-.2, -.45, 2.16), .16, TAN)]; [parent(o, r) for o in a]; return r
    t0 = tank(); TK_ = [t0] + [clone(t0, (0, 0, 0), 0) for _ in range(3)]; PS = [(1.9, 4.2), (-3.3, 9.0), (5.2, 14.5), (-.3, 20)]; sun = light('AREA', (-9, 26, 6), (0, 6, 0), (1, .58, .26), 17000, 2.5); ball((-7.5, 90, 9.5), 3.6, mat('sunb', (1, .7, .3), None, .5, 5, 0, emit=(1, .62, .26), power=9)); light('AREA', (5, -2, 7), (1, 6, 0), (1, .70, .42), 420, 3); DS = mat('dst', (.6, .4, .2), None, 1, 5, 0, emit=(1, .62, .30), power=.9); mv, _ = swarm(1100, (-8, 0, 0), (9, 24, 2.4), .017, DS); fog2((.66, .38, .20), 8, 70, .85)
    def pose(f):
        k = K(f, 'T1'); t = f - MY['T1'][0]; mv(np.array((-.05 * t, -.02 * t, .01 * t)))
        for i, (r, (x, y)) in enumerate(zip(TK_, PS)): r.location = (x + .9 - .040 * t, y + .6 - .022 * t, .03 + .02 * math.sin(f * .31 + i * 2)); r.rotation_euler = (.016 * math.sin(f * .23 + i), .010 * math.sin(f * .29 + i), math.pi - 1.05 - .05 * i)
        camera(mix((-.9, -1.6, .55), (-2.0, -1.3, .62), k), mix((1.2, 6, 1.35), (.3, 6, 1.35), k), 24, (1.2, 4.2, 1.2), 5, f, 2.4)
elif SHOT == 'E':   # the conference hut: a bomb under the map table
    world((.05, .07, .10)); PL = mat('pl', (.16, .105, .058), (.22, .15, .085), .7, 3, .3); room(5, -3, 5, 2.7, PL); table(0, 1.6, 1.6, 3.4, .80); MAPM = mat('mapm', (.50, .46, .34), (.34, .40, .30), .9, 5, .05); mp = box((0, 1.6, .806), (1.3, 2.9, .006), MAPM, 0); [box((g_, y, .811), (.5, .006, .002), BLACK, 0, (0, 0, a)) for g_, y, a in ((-.2, .8, .5), (.25, 1.2, -.7), (-.1, 1.7, 1.1), (.2, 2.2, .2), (-.25, 2.6, -.4))]; WN = mat('wn', (0, 0, 0), None, .5, 5, 0, emit=(.62, .78, 1), power=1.6)
    for s in (-1, 1): [box((s * 2.48, y, 1.6), (.05, 1.1, 1.2), WN, 0) for y in (.3, 2.6)]
    LPS = [lamp(0, y, 1.95, .75) for y in (.9, 2.4)]; g = np.random.default_rng(8); base, bh0 = person((0, 0, 0), 0, FLDU, SKIN, BRN, ((.17, .46, .93), (-.17, .46, .93)), ((.30, .18, .98), (-.30, .18, .98)), seated=False, bow=.16, headbow=.35); coat(base, FLDU, .5, .16); ME = [clone(base, (s * 1.22, y, 0), -s * -math.pi / 2, 1) for s in (-1, 1) for y in (.7, 1.6, 2.5)]; sh(base, True)
    boss, bsh = person((0, 3.72, 0), math.pi, DARKU, SKIN, HAIRM, ((.20, .46, .93), (-.20, .46, .93)), ((.32, .18, .98), (-.32, .18, .98)), seated=False, bow=.14, headbow=.30); CASEB = box((.45, 1.15, .20), (.42, .14, .32), mat('lea', (.10, .045, .018), None, .5, 20, .2), .03); cyl((.38, 1.15, .36), (.52, 1.15, .36), .012, BLACK)
    fl = light('POINT', (.3, 1.3, .8), (0, 0, 0), (1, .62, .25), 0, .5); cool = light('AREA', (-2.2, .4, 1.9), (0, 1.6, .8), (.55, .72, 1), 40, 1.1); light('AREA', (2.2, 2.5, 1.9), (0, 1.6, .8), (.55, .72, 1), 40, 1.1); ems = light('POINT', (.3, 1.3, .25), (0, 0, 0), (1, .33, .08), 0, .2); PPR, PPO = leaves(150, (-2.2, -1.0, 0), (2.2, 4.4, 2.6), 4, .095, PAPER, 1.4); SP, _ = swarm(420, (-2.2, -2.2, 0), (2.2, 4.4, 2.6), .010, mat('spk', (1, .5, .1), None, 1, 5, 0, emit=(1, .45, .10), power=6), 9); DB = [box((0, 0, 0), g.uniform(.04, .34, 3) * np.array((1, .25, .35)), PL, .004) for _ in range(34)]; Gd = g.normal(0, 1, (34, 3)); pap, spk = PPO, next(o for o in bpy.data.objects if o.name.startswith('swarm')); FG = fog2((.16, .125, .095), .8, 40, .0); BOOMF = q(4, 3) + 3
    sun = [beam((.62, .76, 1), .05, 3.4, .55, .45) for _ in range(2)]; [aim(o, (2.4, y, 1.7), (-.3, y - .6, .1)) for o, y in zip(sun, (.3, 2.6))]
    def pose(f):
        n = SEG(f); k = K(f, n); t = (f - BOOMF) / 30; on = t >= 0; b = math.exp(-t * 3.2) if on else 0; fl.data.energy = 9000 * math.exp(-t * 9) if on else 0; ems.data.energy = 90 * (.7 + .3 * math.sin(f * .9)) if on else 0; pap.hide_render = spk.hide_render = not on; [setattr(l_.children[3].data, 'energy', 0 if on else 120) for l_ in LPS]; P(BULB)['Emission Strength'].default_value = .05 if on else 14; [setattr(o, 'hide_render', on and t < .8) for o in sun]
        for l_ in LPS: l_.children[-1].hide_render = on; l_.rotation_euler = (.9 * b * math.sin(t * 7), 1.0 * b * math.sin(t * 6 + 1), 0) if on else (.02 * math.sin(f * .06), 0, 0)
        for mr in FG: mr.inputs['From Max'].default_value = 1.9 + 2.6 * max(0, t - .1) if on else 40; mr.inputs['To Max'].default_value = min(.94, max(0, t) * 5) if on else 0
        for o in ME + [boss]: sh(o, on)
        if on: tt = min(t, 2.5); PPR(np.array((.10 * math.sin(t * 2), .2 * t, .9 * (1 - math.exp(-t * 2)) - .45 * t))); SP(np.array((.3 * t, -.4 * t, 1.4 * (1 - math.exp(-t * 3)) - .5 * t)))
        for i, o in enumerate(DB): o.hide_render = not on; tt = max(0, t); o.location = Vector((.3, 1.3, .6)) + Vector((Gd[i, 0] * 2.2, Gd[i, 1] * 2.2 - 1.2, 2.2 + Gd[i, 2])) * tt - Vector((0, 0, 4.9 * tt * tt)); o.location.z = max(.05, o.location.z); o.rotation_euler = tuple(Gd[i] * 9 * min(tt, .9))
        if n == 'E1': w_ = .85 * (1 - math.exp(-max(0, t) * 5)); camera(mix(mix((.55, -2.3, .95), (.42, -1.35, .80), ease(MY[n][0] - 10, BOOMF, f)), (.3, -2.7, 1.15), w_), mix((.25, 1.6, .72), (.1, 1.6, .9), w_), 25, (.3, 1.2, .7), 3.4, f, 1 + 16 * b)
        else: camera(mix((-.9, -1.7, 1.25), (-.5, -1.2, 1.15), k), (.1, 1.9, .85), 25, (0, 1.4, .8), 4, f, 1.5)
elif SHOT == 'O':   # two caps on a table, an empty chair
    world((.006, .008, .013)); room(4.4, -3, 4, 2.7, WARMW); box((0, .5, -.03), (4.4, 7, .08), FLOOR, 0); table(0, .5, 1.7, 1.0); CH = chair(0, 1.35, math.pi); cs = [capobj((-.30, .46, .752), math.pi - .35), capobj((.28, .54, .752), math.pi + .30)]; box((.02, .30, .753), (.22, .30, .004), PAPER, .0, (0, 0, .12)); fg = [general((s * .62, 2.75, 0), math.pi + s * .12, headbow=.08)[0] for s in (-1, 1)]
    FRM = mat('frm', (.05, .03, .02), None, .5, 9, .1, coat=.3); box((-1.35, 3.97, 1.65), (.9, .04, 1.2), mat('ng', (0, 0, 0), None, .5, 5, 0, emit=(.10, .17, .30), power=1), 0); [box((x, 3.93, 1.65), (.05, .06, 1.25), FRM) for x in (-1.8, -1.35, -.9)]; box((-1.35, 3.93, 1.65), (.95, .06, .05), FRM)
    LP = lamp(0, .55, 1.86, .84); LS = LP.children[3]; rim = light('AREA', (0, 3.9, 2.5), (0, 1.2, 1), (.42, .60, 1), 34, 1.2); cl_ = light('AREA', (-2.0, -1.2, 1.7), (0, .5, .8), (.42, .58, 1), 34, .8); ENV = [box((x, .28, .756), (.30, .20, .006), PAPER, .001, (0, 0, a)) for x, a in ((-.24, .08), (.24, -.07))]; mv, _ = swarm(120, (-1, -.5, .8), (1, 1.6, 2.2), .0014, DUST); off = q(5, 11) + 4; c0 = [tuple(o.location) for o in cs]
    cone = next(o for o in LP.children if o.name.startswith('beam'))
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.0012 * f, 0, .0007 * f))); LP.rotation_euler = (.02 * math.sin(f * .05), .03 * math.sin(f * .043), 0); t = ease(off - 2, off + 3, f) if n == 'O1' else 0; LS.data.energy = 62 * (1 - t) + .01; P(BULB)['Emission Strength'].default_value = 14 * (1 - t) + .05; cone.hide_render = t > .5; rim.data.energy = 34 + 30 * t; [sh(o, n not in ('O1', 'O3')) for o in fg]; sh(CH, n == 'O1'); [setattr(o, 'hide_render', n != 'O4') for o in ENV]; [setattr(o, 'location', (c_[0], c_[1] + (.36 if n == 'O4' else 0), c_[2])) for o, c_ in zip(cs, c0)]; [sh(o, n == 'O1' and False) for o in cs]
        if n == 'O1': camera(mix((.05, -1.9, 1.50), (.02, -1.55, 1.46), k), (0, 2.2, 1.24), 27, (0, 2.6, 1.4), 3, f)
        elif n == 'O2': camera(mix((-.55, -.95, 1.12), (.10, -.62, 1.04), k), mix((-.06, .5, .80), (.0, .55, .80), k), 32, (-.1, .42, .78), 2.8, f)
        elif n == 'O3': a = -.75 + .62 * k; camera((1.75 * math.sin(a), .6 - 1.75 * math.cos(a), 1.34), (0, .95, .92), 27, (0, .5, .8), 3.4, f)
        else: u = ease(q(8, 9) - 7, q(8, 9) + 5, f); camera(mix((-.24, -.42, 1.34), (.24, -.42, 1.34), u), mix((-.24, .30, .75), (.24, .30, .75), u), mix((30,), (34,), k)[0], mix((-.24, .28, .755), (.24, .28, .755), u), 4, f, .6)
elif SHOT == 'X':   # the hero's crowd in front of a big portrait
    world((.05, .065, .095)); STN = mat('stn', (.17, .165, .16), (.24, .23, .22), .9, 1.5, .3); box((0, 6, -.05), (30, 30, .1), STN, 0); box((0, 15, 4), (26, .5, 9), STN, .02); [cyl((x, 14.3, 0), (x, 14.3, 8), .34, STN, .30) for x in (-4.6, 4.6, 7.4, -7.4)]; PM = hero_img(HERE + '/../../public/rommel/photos/poster.jpg'); pw, ph_ = 4.6, 6.1; po = obj('poster', [(-pw / 2, 14.2, 2.2), (pw / 2, 14.2, 2.2), (pw / 2, 14.2, 2.2 + ph_), (-pw / 2, 14.2, 2.2 + ph_)], [(0, 1, 2, 3)], PM, False); uv = po.data.uv_layers.new(name='u'); [setattr(uv.data[i], 'uv', p_) for i, p_ in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; [box((x, 14.15, 2.2 + ph_ / 2), (.12, .12, ph_ + .2), GOLD, .01) for x in (-pw / 2, pw / 2)]; [box((0, 14.15, z), (pw + .2, .12, .12), GOLD, .01) for z in (2.2, 2.2 + ph_)]
    g = np.random.default_rng(3); a0, _h = person((0, 0, 0), 0, DARKU, SKIN, BRN, *STAND, seated=False, headbow=-.22); coat(a0, DARKU, .3); a1, _h = woman((0, 0, 0), 0, STAND, seated=False, headbow=-.22); a2, h2 = person((0, 0, 0), 0, UNI, SKIN, GREY, *STAND, seated=False, headbow=-.2); hat = [cyl((0, 0, 1.575), (0, 0, 1.586), .165, DARKU), cyl((0, 0, 1.58), (0, 0, 1.69), .105, DARKU, .085, bev=.02)]
    for o in hat: o.parent = h2; o.matrix_parent_inverse = Matrix.Translation((0, .01, 1.40)).inverted()
    CR = []
    for j in range(11):
        for i in range(-7, 8):
            x, y = i * .72 + (j % 2) * .36 + g.normal(0, .09), 1.0 + j * .95 + g.normal(0, .1)
            if abs(x) > 1.2 + .55 * y: continue
            CR.append((clone((a0, a1, a2)[g.integers(3)], (x, y, 0), g.normal(0, .08), g.uniform(.93, 1.06)), g.uniform(0, 6), g.uniform(.10, .17)))
    [sh(o, True) for o in (a0, a1, a2)]; [light('SPOT', (x, 9.5, .9), (x * .3, 14.2, 5.4), (1, .78, .50), 1500, .2, 52, .7) for x in (-2.6, 2.6)]; light('AREA', (0, 12.5, 5), (0, 4, 1.4), (1, .76, .48), 420, 2.4); light('AREA', (-6, -2, 6), (0, 5, 1), (.42, .58, 1), 260, 3); mv, _ = leaves(420, (-5, 1.5, .5), (5, 13.5, 8), 5, .045, PAPER, .6); FLS = [light('POINT', (x, y, 2.0), (0, 0, 0), (.9, .95, 1), 0, .1) for x, y in ((-2.2, 5), (1.7, 7), (.3, 3.6))]; fog2((.05, .060, .085), 8, 40, .6); drop = q(6, 7)
    def pose(f):
        k = K(f, 'X1'); mv(np.array((.006 * math.sin(f * .05), 0, -.022 * f))); d_ = ease(drop - 8, drop + 10, f)
        for o, p_, v_ in CR: o.location.z = .035 * (1 - d_) * abs(math.sin(f * v_ + p_)); o.rotation_euler.y = .03 * math.sin(f * v_ * .5 + p_)
        for i, l_ in enumerate(FLS): u = (f - MY['X1'][0] - 9 - 17 * i) % 47; l_.data.energy = 700 * math.exp(-u / 2.2) * (1 - d_)
        camera(mix((.5, -2.3, 1.35), (0, -.9, 3.1), k), mix((0, 9, 3.0), (0, 13, 4.3), k), 22, (0, 10, 3), 8, f)
elif SHOT in 'HB':   # the house, the car, two generals
    world((.19, .21, .24)); g = np.random.default_rng(7); ground((-22, -12), (22, 30), lambda X, Y: -.04 + .03 * np.sin(X * 2) * np.cos(Y * 1.7), GRASS, 180); box((0, -2.6, -.01), (44, 3.8, .04), GRAV, 0); box((0, 3.6, -.005), (1.5, 9.4, .04), GRAV, 0)
    hx, hy, hw, hd_, hh_ = 0, 11, 9.6, 6, 5.2; fy = hy - hd_ / 2; box((hx, hy, hh_ / 2), (hw, hd_, hh_), PLAS, .02); ov = .5; rz0, rz1 = hh_, hh_ + 2.9; obj('roof', [(-hw / 2 - ov, fy - ov, rz0), (hw / 2 + ov, fy - ov, rz0), (hw / 2 + ov, hy + hd_ / 2 + ov, rz0), (-hw / 2 - ov, hy + hd_ / 2 + ov, rz0), (-hw / 2 + 2.2, hy, rz1), (hw / 2 - 2.2, hy, rz1)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], TILE, False); box((2.3, hy, rz1 - .2), (.6, .6, 1.7), TILE, .02); FRM = mat('frm', (.50, .48, .43), None, .6, 9, .1); SHU = mat('shu', (.045, .075, .055), (.06, .095, .07), .7, 20, .3); WIN = mat('win', (.02, .025, .03), None, .1, 5, 0, coat=1)
    LIT = {(1, 1.6), (0, -3.3)}
    for fl_, z in ((0, 1.55), (1, 4.0)):
        for x in (-3.3, -1.6, 1.6, 3.3): box((x, fy - .005, z), (.95, .06, 1.35), WINL if (fl_, x) in LIT else WIN, 0); [box((x + s * .47, fy - .05, z), (.07, .10, 1.42), FRM, .005) for s in (-1, 0, 1)]; [box((x, fy - .05, z + t), (1.0, .09, .07), FRM, .005) for t in (-.69, .15, .69)]; [box((x + s * .82, fy - .04, z), (.50, .06, 1.42), SHU, .01) for s in (-1, 1)]
    box((0, fy - .02, 1.15), (1.05, .10, 2.2), WOOD, .01); box((0, fy - .5, 2.55), (1.9, 1.1, .10), TILE, .02); [cyl((s * .8, fy - .95, 0), (s * .8, fy - .95, 2.5), .06, FRM) for s in (-1, 1)]; [box((0, fy - .35 - .25 * i, .24 - .11 * i), (1.6, .5, .12), CON, .01) for i in range(3)]
    HEDGE = mat('hedge', (.018, .030, .012), (.050, .060, .022), .95, 9, 1)
    for s in (-1, 1): sdf(lambda Q: rb(Q, (s * 5.4, 0, .5), (4.2, .32, .55), .2) + .05 * np.sin(Q[..., 0] * 9) * np.sin(Q[..., 2] * 11 + Q[..., 1] * 7), (min(s * 1.1, s * 9.7), -.6, -.05), (max(s * 1.1, s * 9.7), .6, 1.3), .05, HEDGE); box((s * 1.05, 0, .85), (.34, .34, 1.7), PLAS, .02); box((s * 1.05, 0, 1.74), (.44, .44, .10), TILE, .02)
    [tree(x, y, h, i + 2, BARK) for i, (x, y, h) in enumerate(((-4.6, 3.2, 7.5), (5.6, 4.0, 8), (-8.5, 7, 9), (8.8, 9, 9), (-7, 17, 11), (3, 18, 12), (9, 18, 11)))]; mvl, _ = leaves(420, (-9, -6, 0), (9, 9, 7), r=.040); lg, _ = leaves(900, (-10, -6, -.0), (10, 7.5, .05), 11, .05, flat=True); CARR, HG, LI, WH = saloon(); light('AREA', (-9, -7, 13), (0, 5, 0), (.78, .86, 1), 2100, 6); light('AREA', (10, 3, 9), (0, 5, 1), (.80, .87, 1), 900, 5); light('POINT', (1.6, fy - .7, 4), (0, 0, 0), (1, .6, .25), 30, .3)
    if SHOT == 'H':   # mother and son as shadows in the lit upstairs window (H4)
        SIL = mat('sil', (.004, .003, .003), None, 1, 5, 0); w1, _ = woman((1.44, fy - .12, 2.42), math.pi / 2, STAND, seated=False, headbow=.2); b1, _ = boy((1.84, fy - .12, 2.46), -math.pi / 2, headbow=-.1)
        bpy.context.view_layer.update()
        def flat(o):
            if o.type == 'MESH':
                M_ = np.array(o.matrix_world); n_ = len(o.data.vertices); v = np.empty(n_ * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ M_[:3, :3].T + M_[:3, 3]; v[:, 1] = fy - .060 + (v[:, 1] - fy + .12) * .04; v[:, 2] = np.maximum(v[:, 2], 3.33); o.data.vertices.foreach_set('co', v.ravel()); o.data.materials.clear(); o.data.materials.append(SIL); MS.append(o)
            [flat(c_) for c_ in list(o.children)]
        MS = []; flat(w1); flat(b1)
        for o in MS: o.parent = None; o.matrix_world = Matrix(); o.data.update()
    else:
        gs = [general((x, y, 0), math.pi + r_) for x, y, r_ in ((-.52, -4.75, .10), (.48, -4.95, -.12))]; light('AREA', (3.2, -9, 1.4), (0, -4.8, .6), (.75, .85, 1), 90, 1.2)
    FG = fog2((.19, .21, .24), 9, 42, .92)
    def pose(f):
        n = SEG(f); k = K(f, n); mvl(np.array((.010 * f, 0, -.020 * f))); a = MY['H2'][0] if 'H2' in MY else 0; u = 1 - (1 - min(1, max(0, (f - a + 14) / 76))) ** 2.2; x = -9.5 + 10.6 * u if n == 'H2' else 0
        if n == 'H1': sh(CARR, True); camera(mix((2.2, -13.5, 7.6), (.45, -8.2, 2.1), k), mix((0, 9, 1.6), (0, 9, 2.9), k), 24, (0, 9, 3), 8, f)
        elif n == 'H2': sh(CARR, False); drive(CARR, WH, x - 1.0, -2.7, -math.pi / 2, x); stop = a + 62; CARR.rotation_euler.y = 0; CARR.rotation_euler.x = -.018 * math.exp(-max(0, f - stop) / 7) * math.cos((f - stop) * .4) * (f > stop - 8); camera(mix((3.0, -5.3, .42), (2.7, -4.7, .50), k), mix((-.3, -2.2, .95), (.3, -2.0, .98), u), 24, (x + .9, -2.9, .7), 3.4, f, 1.3)
        elif n == 'B1':
            drive(CARR, WH, .2, -2.5, -math.pi / 2, 0); t = ease(MY[n][0] + 12, MY[n][1] + 4, f); sh(CARR, False)
            for i, (r, h) in enumerate(gs): d_ = MY[n][0] + 1 + 9 * i; s_ = back(ease(d_ - 6, d_ + 3, f), .6); r.location.z = .24 * (1 - s_); h.rotation_euler = (h['b'] + .04 * math.sin(f * .05 + i), 0, .05 * math.sin(f * .04 + i))
            camera(mix((.10, -6.35, .16), (.05, -7.75, .72), t), mix((-.05, -4.8, .26), (0, -4.6, 1.30), t), 29, (0, -4.8, .9), 3.2, f, 1.2)
        else: sh(CARR, True); camera(mix((1.30, 1.9, 2.9), (1.62, 4.3, 3.60), k), (1.62, fy, 3.95), 30, (1.6, fy, 4), 5, f)
elif SHOT == 'S':   # the stairs: his shadow climbs the wall
    world((.006, .008, .013)); WS = mat('ws', (.30, .24, .17), (.36, .29, .20), .9, 2, .15); n_ = 13; [box((-.1, .3 * i, .17 * i / 2 + .085), (1.3, .31, .17 * (i + 1)), FLOOR, .008) for i in range(n_)]; box((.62, 2, 2.6), (.1, 9, 6), WS, 0); box((0, 5.5, 2.6), (6, .1, 6), WS, 0); box((-1.9, 1.0, -.05), (6, 9, .1), FLOOR, 0); [cyl((-.72, .3 * i, .17 * (i + 1)), (-.72, .3 * i, .17 * (i + 1) + .85), .020, WOOD) for i in range(n_)]; cyl((-.72, -.15, .95), (-.72, .3 * n_, .95 + .17 * n_), .035, WOOD)
    r, h = rommel((-.05, 0, 0), 0, headbow=.25, bow=.06); key = light('SPOT', (-3.1, -1.9, .55), (.5, 1.9, 2.0), (1, .66, .34), 420, .035, 62, .5); light('AREA', (-1.5, 4.6, 4.6), (0, 2, 1.6), (.40, .58, 1), 40, .9); light('AREA', (-2.5, -2, 3), (0, 1, 1), (.40, .56, 1), 9, 1); mv, _ = swarm(120, (-1.4, -1, .2), (.5, 4, 3.5), .0017, DUST)
    def pose(f):
        k = K(f, 'S1'); t = (f - MY['S1'][0]) / 30; st = .55 + 1.45 * t; i0 = math.floor(st); u = ease(.15, .85, st - i0); s_ = i0 + u; mv(np.array((.001 * f, 0, .0008 * f))); r.location = (-.05 + .02 * math.sin(s_ * math.pi), .3 * s_ + .02, .17 * (s_ + 1) - .02 - .03 * math.sin(u * math.pi)); r.rotation_euler = (.04, .025 * math.sin(s_ * math.pi), 0); h.rotation_euler = (h['b'], 0, 0); camera(mix((-1.75, -2.25, 1.35), (-1.45, -1.55, 1.95), k), mix((.30, 1.2, 1.55), (.35, 2.1, 2.15), k), 25, (0, 1.0, 1.7), 4, f, 1.3)
elif SHOT == 'F':   # father and son, one lamp between them
    world((.006, .008, .013)); room(4.6, -3, 2.4, 2.7, WARMW); box((0, 0, -.03), (4.6, 6, .08), FLOOR, 0); r, h = rommel((-.44, .55, 0), -math.pi / 2 + .12, headbow=.16); b, bh = boy((.42, .58, 0), math.pi / 2 - .12, headbow=-.20); table(0, 1.45, .7, .5, .78); SHD = mat('shd', (.8, .55, .28), None, .8, 20, .1, emit=(1, .58, .24), power=2.0); cyl((0, 1.45, .78), (0, 1.45, 1.08), .022, GOLD); cyl((0, 1.45, 1.05), (0, 1.45, 1.30), .17, SHD, .10); lp = light('POINT', (0, 1.36, 1.18), (0, 0, 0), (1, .60, .28), 42, .10); lp.visible_glossy = False; back_ = light('AREA', (0, 2.2, 2.4), (0, .5, 1.2), (1, .66, .36), 26, .9); cold = light('AREA', (-2.0, -1.6, 2.0), (0, .6, 1.2), (.42, .58, 1), 14, .9); light('AREA', (2.0, -1.6, 2.0), (0, .6, 1.2), (.42, .58, 1), 14, .9); box((-1.2, 2.36, 1.7), (.7, .03, .9), mat('pic', (.07, .09, .07), (.14, .13, .08), .6, 5, .1), 0); box((-1.2, 2.38, 1.7), (.8, .03, 1.0), GOLD, .01); box((1.25, 2.2, 1.0), (.9, .35, 2.0), WOOD, .02); mv, _ = swarm(130, (-1, -.2, .7), (1, 1.8, 2.3), .0014, DUST)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.001 * f, 0, .0008 * f))); fk = 1 + .03 * math.sin(f * .7); d_ = 0 if n == 'F1' else .55 * k; lp.data.energy = 42 * fk * (1 - d_); back_.data.energy = 26 * (1 - d_); P(SHD)['Emission Strength'].default_value = 2.0 * (1 - d_); w_ = q(9, 17); dn = ease(w_, w_ + 30, f) if n == 'F1' else 1; r.scale = (1, 1, 1 + .004 * math.sin(f * .08)); h.rotation_euler = (h['b'] + .015 * math.sin(f * .05), 0, .03 * math.sin(f * .04)); bh.rotation_euler = (bh['b'] - .38 * dn, 0, .03 * math.sin(f * .035))
        if n == 'F1': camera(mix((.0, -2.55, 1.42), (.0, -1.55, 1.40), k), (0, .9, 1.28), 29, (0, .5, 1.4), 3.4, f)
        else: camera(mix((-.95, -.75, 1.62), (-.72, -.42, 1.52), k), (.40, .62, 1.27), 31, (.42, .5, 1.35), 2.6, f)
elif SHOT == 'C':   # the clock: fifteen minutes
    world((.006, .008, .013)); box((0, .12, 0), (6, .1, 6), WARMW, 0); IV = mat('iv', (.72, .66, .52), (.80, .74, .60), .6, 4, .05); cyl((0, .06, 0), (0, -.02, 0), 1.0, WOOD, bev=.02, n=96); cyl((0, .0, 0), (0, -.045, 0), .88, IV, n=96); bpy.ops.mesh.primitive_torus_add(major_radius=.92, minor_radius=.055, major_segments=128, rotation=(math.pi / 2, 0, 0), location=(0, -.03, 0)); last(GOLD, 0, True)
    for i in range(60): a = i * math.pi / 30; big = i % 5 == 0; L_ = .09 if big else .045; rr = .80; box((rr * math.sin(a), -.050, rr * math.cos(a)), (.018 if big else .007, .006, L_), BLACK, 0, (0, a, 0))
    for i in range(1, 13): bpy.ops.object.text_add(location=(.63 * math.sin(i * math.pi / 6), -.048, .63 * math.cos(i * math.pi / 6)), rotation=(math.pi / 2, 0, 0)); t_ = bpy.context.object; t_.data.body = str(i); t_.data.size = .19; t_.data.align_x = t_.data.align_y = 'CENTER'; t_.data.extrude = .003; t_.data.materials.append(BLACK)
    def hand(L, w, m, y): e = empty((0, y, 0)); o = [obj('hand', [(-w, y, -.10), (w, y, -.10), (w * .8, y, L * .75), (0, y, L), (-w * .8, y, L * .75)], [(0, 1, 2, 3, 4)], m, False), cyl((0, y + .004, 0), (0, y - .006, 0), .035, m)]; so = o[0].modifiers.new('s', 'SOLIDIFY'); so.thickness = .008; [parent(x, e) for x in o]; return e
    REDH = mat('redh', (.55, .03, .02), None, .4, 5, 0, coat=.3); HH, MH, SE = hand(.44, .030, BLACK, -.064), hand(.72, .021, BLACK, -.078), hand(.76, .006, REDH, -.092); WED = mat('wed', (.70, .03, .02), None, .5, 5, 0, emit=(1, .05, .02), power=.9); ws_ = [obj('w', [(0, -.0485, 0), (.78 * math.sin(a), -.0485, .78 * math.cos(a)), (.78 * math.sin(a + .036), -.0485, .78 * math.cos(a + .036))], [(0, 1, 2)], WED, False) for a in np.linspace(0, math.pi / 2 - .035, 45)]
    key = light('SPOT', (-1.8, -2.2, 2.0), (0, 0, 0), (1, .74, .44), 190, .10, 50, .7); rd = light('POINT', (.5, -.6, .5), (0, 0, 0), (1, .08, .03), 0, .2); light('AREA', (2.2, -1.4, -.6), (0, 0, 0), (.42, .60, 1), 26, .9); mv, _ = swarm(100, (-1, -1.6, -1), (1, -.1, 1), .0035, DUST); op = [q(10, 4), q(10, 7), q(10, 10)]
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.0015 * f, 0, .001 * f))); s_ = math.floor(f / 15); u = back(min(1, (f / 15 - s_) * 3.2), 2.5); SE.rotation_euler = (0, (s_ + u) * math.pi / 30, 0); mn = 60.0 + (f - MY['C1'][0]) / 1800; MH.rotation_euler = (0, mn * math.pi / 30, 0); HH.rotation_euler = (0, mn * math.pi / 360, 0); h0 = q(11, 2); w_ = ease(h0 - 3, h0 + 22, f); [setattr(o, 'hide_render', not (n == 'C2' and i < 45 * w_)) for i, o in enumerate(ws_)]; rd.data.energy = 14 * w_ if n == 'C2' else 0
        if n == 'C1': pn = sum(.05 * math.exp(-(f - o) / 7) for o in op if f >= o); camera(mix((-.55, -3.5, .55), (.0, -2.75 + 0, .10), k), (0, 0, -.02), 31 * (1 + pn), (0, -.05, 0), 5, f)
        else: u = ease(h0 - 8, h0 + 5, f); camera(mix(mix((0, -2.7, .1), (.34, -1.55, .42), u), (.34, -1.40, .42), k), mix((0, 0, 0), (.34, 0, .40), u), 31, (.3, -.05, .3), 5, f)
elif SHOT == 'D':   # the boy at the closed door; the jacket on its hook
    world((.006, .008, .013)); room(2.6, -3, 2.2, 2.7, WARMW, end=False); box((0, -.4, -.03), (2.6, 5.2, .08), FLOOR, 0); [box((s * .90, 2.25, 1.35), (.82, .12, 2.7), WARMW, 0) for s in (-1, 1)]; box((0, 2.25, 2.42), (1, .12, .6), WARMW, 0); DW = mat('dw', (.16, .075, .032), (.22, .11, .05), .5, 4, .2, coat=.3); box((0, 2.27, 1.07), (.96, .05, 2.09), DW, .01); [box((x, 2.235, z), (.34, .02, h_), DW, .012) for x in (-.22, .22) for z, h_ in ((.50, .70), (1.45, .95))]; cyl((.38, 2.22, 1.02), (.38, 2.16, 1.02), .014, GOLD); cyl((.39, 2.165, 1.02), (.27, 2.165, 1.02), .013, GOLD, .011); gap = box((0, 2.30, .012), (.94, .02, .022), mat('gap', (1, .7, .3), None, .5, 5, 0, emit=(1, .62, .26), power=14), 0); spill = light('AREA', (0, 2.12, .03), (0, 0, .0), (1, .62, .28), 7, .5)
    bo, bh = boy((-.06, 1.42, 0), 0, headbow=.10); hk = [box((.90, -.05 + .30 * i, 1.84), (.02, .05, .05), GOLD, .004) for i in range(3)]; RAIL = box((1.27, .25, 1.86), (.05, 1.3, .12), WOOD, .01); HK = [cyl((1.25, .25 + .36 * i, 1.84), (1.17, .25 + .36 * i, 1.80), .010, GOLD) for i in (-1, 0, 1)] + [ball((1.16, .25 + .36 * i, 1.805), .016, GOLD) for i in (-1, 0, 1)]; [setattr(o, 'hide_render', True) for o in hk]
    def jac(Q):   # an empty jacket seen from its front (-x side): shoulders, body, hanging sleeves, collar
        X, Y, Z = Q[..., 0], Q[..., 1], Q[..., 2]; w_ = .150 + .035 * np.abs(np.clip((Z + .42) / .42, -1, 1)) ** 1.5; yy = np.abs(Y); body = (np.hypot(X / .060, np.maximum(yy - .02, 0) / w_) - 1) * .060; d = np.maximum(body, np.maximum(-.84 - Z, Z + .10)); d = su(d, cap(Q, (0, -.13, -.115), (0, .13, -.115), .040), .05); d = su(d, cap(Q, (0, -.04, -.085), (0, .04, -.085), .045), .05)
        for s in (-1, 1): d = su(d, cap(Q, (0, s * .165, -.135), (.005, s * .255, -.42), .056, .050), .030); d = su(d, cap(Q, (.005, s * .255, -.42), (-.01, s * .262, -.74), .050, .040), .02); d = np.minimum(d, rb(Q, (-.010, s * .262, -.72), (.050, .050, .030), .02))
        d = np.minimum(d, np.maximum(body - .006, np.abs(Z + .42) - .022))                                        # belt
        for s in (-1, 1): a = np.abs(Y - s * (.018 + .30 * np.clip(-.085 - Z, 0, 1) * 0 + .060 * np.clip((Z + .32) / .22, 0, 1))) - (.012 + .030 * np.clip((Z + .32) / .22, 0, 1)); d = np.minimum(d, np.maximum(np.maximum(a, body - .010), np.maximum(-.32 - Z, Z + .09))); d = np.minimum(d, np.maximum(np.maximum(body - .008, np.abs(yy - .095) - .046), np.abs(Z + .60) - .062)); d = np.minimum(d, np.maximum(np.maximum(body - .008, np.abs(yy - .095) - .036), np.abs(Z + .345) - .036))
        return d + .0022 * np.sin(Y * 46 + 4 * np.sin(Z * 11)) + .0015 * np.sin(Z * 70 + Y * 31)
    JK = empty((1.15, .25, 1.80)); TAN2 = mat('tan2', (.27, .195, .105), (.33, .245, .14), .85, 130, .25, sheen=.15); jm = sdf(jac, (-.13, -.36, -.88), (.11, .36, .0), .0065, TAN2); jm.parent = JK; BT = [ball((-.066, .0, z), (.006, .010, .010), GOLD) for z in (-.36, -.49, -.58, -.67, -.76)]; BT.append(box((-.068, 0, -.42), (.010, .050, .050), GOLD, .004)); [setattr(o, 'parent', JK) for o in BT]
    key = light('SPOT', (-.75, -1.1, 2.45), (1.15, .25, 1.45), (1, .74, .44), 130, .06, 46, .7); cold = light('AREA', (0, -2.6, 2.2), (0, 1, 1.1), (.42, .58, 1), 22, 1.0); light('AREA', (-1.1, 1.0, 2.5), (0, 1.4, 1.3), (1, .66, .36), 9, .4); mv, _ = swarm(140, (-1.1, -1.5, .1), (1.2, 2.0, 2.5), .0014, DUST); up = q(13, 1) + 6
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.001 * f, 0, .0008 * f))); d2 = n == 'D2'; sh(bo, d2); key.data.energy = 130 if d2 else 12; bh.rotation_euler = (bh['b'] + .02 * math.sin(f * .06), .10 * ease(MY['D1'][0] + 10, MY['D1'][0] + 40, f), .10 * math.sin(f * .03)); t = ease(up, up + 26, f); sw = .07 * math.sin((f - up) * .25) * math.exp(-max(0, f - up) / 30) if f > up else .012 * math.sin(f * .06); JK.location = (1.15 - .30 * t, .25, 1.80 + .05 * math.sin(t * math.pi) + .62 * max(0, t - .35) * 1.2); JK.rotation_euler = (sw, .12 * t, 0)
        if d2: camera(mix((-.30, -.62, 1.28), (-.10, -.42, 1.42), k), mix((1.15, .22, 1.30), (1.10, .25, 1.62), k), 27, (1.10, .2, 1.45), 3, f, 1.2)
        else: camera(mix((.16, -1.75, 1.52), (.08, -.62, 1.44), k), (.02, 1.9, 1.12), 27, (0, 1.4, 1.3), 3, f, 1.2)
elif SHOT == 'R':   # the road: the car, the door, and then nothing
    world((.22, .245, .28)); g = np.random.default_rng(12); ground((-16, -8), (16, 70), lambda X, Y: -.05 + .04 * np.sin(X * 1.6) * np.cos(Y * .9) + .10 * np.clip((np.abs(X) - 2.6) / 2, 0, 1), GRASS, 170); obj('rd', [(x, y, .0) for y in (-9, 75) for x in (-2.3, 2.3)], [(0, 1, 3, 2)], GRAV, False); [tree(s * (3.5 + g.uniform(0, .5)), y, g.uniform(7, 9), int(y * 7 + s + 9), BARK) for y in np.arange(2.5, 40, 5.0) for s in (-1, 1)]; mvl, _ = leaves(420, (-5, 1.6, 0), (5, 22, 6), r=.045); lg, LC = leaves(900, (-4, -1, .01), (4, 22, .05), 11, .05, flat=True); CARR, HG, LI, WH = saloon(); [setattr(l_.data, 'energy', 420) for l_ in LI]
    r, h = rommel((0, 0, 0), 0, TAN, headbow=.06); b, bh = boy((0, 0, 0), 0, headbow=.05); coat(b, SWEAT, .55); light('AREA', (-7, -4, 11), (0, 6, 0), (.80, .88, 1), 1500, 5); light('AREA', (6, 16, 8), (0, 4, 1), (.82, .90, 1), 900, 4); [sh(o, False) for o in (r,)]; FG = fog2((.22, .245, .28), 6, 27, .97); shut = q(13, 15) + 2; go = shut + 16
    def pose(f):
        n = SEG(f); k = K(f, n); mvl(np.array((.012 * f, .004 * f, -.020 * f))); t = max(0, f - go) / 30; dist = .5 * 2.1 * min(t, 2.6) ** 2 + 2.1 * 2.6 * max(0, t - 2.6); drive(CARR, WH, .35, 7.2 + dist, 0, dist); u = ease(shut - 17, shut, f) if n == 'R2' else 0; HG.rotation_euler = (0, 0, -1.15 * (1 - u ** 1.5)) if n == 'R2' else (0, 0, -1.15); bo_ = math.exp(-(f - shut) / 6) if f >= shut and n == 'R2' else 0; CARR.rotation_euler = (0, .010 * bo_ * math.sin((f - shut) * .9), 0)
        if n == 'R1': y = 1.2 + 2.2 * (f - MY[n][0]) / (MY[n][1] - MY[n][0]); walk(r, -.62, y, -.04, f); walk(b, .02, y - .10, .05, f + 9); bh.rotation_euler = (bh['b'], 0, .42 * ease(MY[n][0] + 14, MY[n][0] + 34, f)); camera((-.25 + .025 * math.sin(f * .21), y - 2.35, 1.56 + .018 * abs(math.sin(f * .21))), (-.10, y + 3, 1.20), 27, (-.3, y, 1.4), 3, f, 2.2)
        else: sh(r, True); b.location = (-1.02, 3.9, 0); b.rotation_euler = (0, 0, -.14); bh.rotation_euler = (bh['b'] + .22 * ease(shut + 50, shut + 76, f), 0, -.05); camera((-.42, .35, 1.50), (-.02, 7, 1.02), 27, mix((-.1, 6.4, 1), (-1, 3.9, 1.4), ease(go + 20, go + 50, f)), 4, f, 0)
elif SHOT == 'P':   # the phone in the hallway
    world((.006, .008, .014)); WH2 = mat('wh2', (.17, .175, .175), (.21, .215, .21), .9, 2, .15); room(2.0, -5, 3.4, 2.6, WH2); box((0, -.8, -.03), (2, 8.6, .08), FLOOR, 0); [box((s * .97, y, 1.05), (.06, .95, 2.1), WOOD, .01) for s in (-1, 1) for y in (-3.2, -.6)]; table(0, 3.05, .75, .45, .82); BK = mat('bk', (.008, .008, .009), None, .18, 5, 0, coat=1)
    base = sdf(lambda Q: su(rb(Q, (0, 0, .035), (.11, .095, .035), .03), cap(Q, (0, .02, .06), (0, .02, .105), .060, .045), .03), (-.16, -.14, -.01), (.16, .14, .17), .005, BK); base.location = (0, 3.02, .82); dl = cyl((0, 2.958, .885), (0, 2.935, .878), .055, STEEL); [cyl((.036 * math.cos(a), 2.9335, .8785 + .036 * math.sin(a)), (.036 * math.cos(a), 2.928, .877 + .036 * math.sin(a)), .0075, BLACK) for a in np.arange(0, 5.6, .58)]
    def hs(Q): return su(su(cap(Q, (-.085, 0, .012), (.085, 0, .012), .014), cap(Q, (-.095, 0, .005), (-.100, 0, -.028), .022, .032), .015), cap(Q, (.095, 0, .005), (.100, 0, -.028), .022, .032), .015)
    HS = sdf(hs, (-.15, -.05, -.08), (.15, .05, .05), .004, BK); cordv = [cyl((0, 0, 0), (0, 0, .03), .004, BLACK) for _ in range(22)]; LPc = light('SPOT', (0, 2.5, 2.55), (0, 3.05, .8), (.78, .88, 1), 80, .06, 50, .7); [light('AREA', (0, y, 2.5), (0, y, 0), (.40, .56, 1), 6, .6) for y in (-3, 0)]; win = light('AREA', (.95, 1.2, 1.6), (-.9, 1.6, .6), (.55, .70, 1), 16, .7); HKS = [cyl((-.98, 2.35 + .22 * i, 1.72), (-.90, 2.35 + .22 * i, 1.68), .010, GOLD) for i in range(3)] + [ball((-.895, 2.35 + .22 * i, 1.685), .016, GOLD) for i in range(3)] + [box((-.985, 2.57, 1.74), (.03, .75, .11), WOOD, .01)]; hl = light('SPOT', (-.1, 1.5, 2.45), (-.95, 2.55, 1.65), (.80, .89, 1), 26, .05, 34, .7); mv, _ = swarm(130, (-.9, -3, .2), (.9, 3.2, 2.4), .0014, DUST); cone = beam((.75, .86, 1), .05, 1.75, .55, .08); cone.location = (0, 2.75, 2.58); rg = q(14, 5); light('AREA', (.62, 2.25, 1.05), (.30, 2.82, .45), (.80, .90, 1), 7, .25).visible_glossy = True; light('AREA', (-.35, 2.2, .5), (.3, 2.8, .45), (.55, .70, 1), 4, .3)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.001 * f, 0, .0008 * f))); rr = max(0, math.sin((f - rg + 4) * .13)) > .1; j_ = .0035 * math.sin(f * 2.6) * (f > rg - 4) * rr
        if n == 'P1': HS.location = (j_, 3.03, .945 + abs(j_)); HS.rotation_euler = (0, j_ * 9, 0); [setattr(o, 'hide_render', True) for o in cordv]; camera(mix((.10, -3.9, 1.42), (.02, 1.55, 1.18), k ** .8), mix((0, 3, 1.05), (0, 3.05, .93), k), 27, (0, 3, .9), 3.6, f)
        else:
            a = .30 * math.sin((f - MY[n][0]) * .115 + .5) * math.exp(-(f - MY[n][0]) / 130); L_ = .46; ex = Vector((.30, 2.80, .83)); HS.location = ex + Vector((L_ * math.sin(a), 0, -L_ * math.cos(a))); HS.rotation_euler = (0, math.pi / 2 - a, 0)
            for i, o in enumerate(cordv): t = i / 21; p_ = ex + Vector((t * (L_ - .10) * math.sin(a * t ** .3) + .006 * math.cos(i * 2.2), .006 * math.sin(i * 2.2), -t * (L_ - .10) * math.cos(a))); o.location = p_; o.hide_render = False
            u = ease(MY[n][0] + 18, MY[n][0] + 52, f); camera(mix((.16, 1.75, .78), (.16, 1.30, 1.42), u), mix((.26, 2.85, .55), (-.93, 2.57, 1.60), u), mix((34,), (30,), u)[0], mix((.3, 2.8, .5), (-.9, 2.5, 1.68), u), 3.2, f)
elif SHOT == 'A':   # the Allied office
    world((.008, .010, .014)); room(4, -4.2, 2.6, 2.7, mat('wg', (.10, .115, .095), (.13, .145, .12), .9, 2, .15)); table(0, 1.05, 1.6, .85); bo, bh = boy((0, .18, -.02), 0, (((.16, .46, .88), (-.14, .47, .88)), ((.33, .18, .92), (-.33, .18, .92))), True, headbow=.22); chair(0, .10, 0); of, oh = person((0, 1.95, 0), math.pi, TAN, SKIN, BRN, ((.10, .58, .81), (-.20, .56, .81)), ((.34, .26, .86), (-.34, .26, .86)), bow=.10, headbow=.30)
    PG = [box((-.12, .98, .752 + .004 * i), (.24, .32, .003), PAPER, 0, (0, 0, .05 * i - .06)) for i in range(4)]; LNS = [box((-.12 - (.0 if i % 4 else .02), 1.10 - .019 * i, .7665), (.19 - .04 * (i % 4 == 0), .0035, .0006), BLACK, 0, (0, 0, .09)) for i in range(13)]; cyl((-.62, 1.15, .75), (-.62, 1.15, .77), .085, BLACK); cyl((-.62, 1.15, .77), (-.62, 1.15, 1.12), .012, GOLD); SHG = mat('shg', (.02, .11, .05), None, .3, 5, 0, coat=.8); cyl((-.72, 1.12, 1.10), (-.52, 1.12, 1.10), .075, SHG, bev=.02); dl = light('SPOT', (-.50, 1.10, 1.04), (-.10, .95, .7), (1, .76, .44), 70, .06, 120, .7); key = light('SPOT', (1.3, -2.2, 2.6), (0, .2, 1.1), (1, .82, .60), 150, .1, 30, .6); rim = light('AREA', (-1.4, 2.4, 2.3), (0, .3, 1.2), (.45, .62, 1), 44, .8); fc_ = light('POINT', (.30, 1.25, 1.35), (0, 0, 0), (1, .78, .52), 15, .15); box((-.9, 2.55, 1.7), (1.3, .03, .9), mat('mapm', (.46, .43, .32), (.32, .38, .29), .9, 4, .05), 0); mv, _ = swarm(120, (-1, -1, .7), (1, 2, 2.3), .0014, DUST); PEN = cyl((-.06, 1.0, .772), (-.02, 1.07, .90), .005, BLACK, .003)
    PEN2 = empty((-.06, 1.0, .772)); parent(PEN, PEN2)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.001 * f, 0, .0008 * f))); a0 = MY['A1'][0]; up = ease(a0 + 55, a0 + 90, f); bh.rotation_euler = (bh['b'] + .30 * up + .02 * math.sin(f * .05), 0, .03 * math.sin(f * .04)); oh.rotation_euler = (oh['b'] + .03 * math.sin(f * .05), 0, .04 * math.sin(f * .04)); w_ = (f - MY['A2'][0] + 24) * .14; i = int(max(0, min(12, w_))); u = w_ - i; [setattr(o, 'hide_render', j > i) for j, o in enumerate(LNS)]; PEN2.location = (-.21 + .18 * min(1, max(0, u)), 1.10 - .019 * i, .770 + .003 * abs(math.sin(f * 1.3)))
        # A1 starts behind nobody: the boy from the front-left like the funeral shot, then drifts round
        if n == 'A1': key.data.energy = 150 - 60 * k; camera(mix((.95, 2.12 - .3, 1.52), (1.15, 1.35, 1.38), k), mix((0, .2, 1.15), (0, .45, 1.08), k), 27, (0, .25, 1.3), 2.8, f); sh(of, k < .0)
        else: a = -.5 + .7 * k; camera((-.12 + .62 * math.sin(a), .98 - .62 * math.cos(a), 1.34), (-.11, 1.01, .76), 33, (-.1, 1.0, .77), 4, f, .6)
elif SHOT == 'G':   # Stuttgart, a warm morning
    world((.78, .62, .54), .60); g = np.random.default_rng(21); HZ = lambda X, Y: -13 + 9 * np.exp(-((Y - 75) / 22) ** 2) * (1 + .4 * np.sin(X * .05 + 1)) + .0 * Y; ground((-70, 4), (70, 110), HZ, mat('hill', (.07, .085, .035), (.11, .12, .05), .95, .6, .4), 120); WLS = [mat(f'wl{i}', c_, None, .9, 3, .1) for i, c_ in enumerate(((.55, .46, .36), (.62, .52, .40), (.48, .42, .36)))]; RF = mat('rf', (.24, .085, .045), (.32, .12, .06), .8, 5, .3); V, F, V2, F2, V3, F3 = [], [], [], [], [], []
    def hs_(x, y, z, w, d, h, rz):
        c_, s_ = math.cos(rz), math.sin(rz); T = lambda p: (x + p[0] * c_ - p[1] * s_, y + p[0] * s_ + p[1] * c_, z + p[2]); b0 = len(V); V.extend([T((a * w / 2, b * d / 2, e)) for e in (0, h) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); F.extend([tuple(b0 + i for i in t) for t in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]); b0 = len(V2); V2.extend([T((a * (w / 2 + .3), b * (d / 2 + .3), h)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [T((0, b * (d / 2 + .3), h + w * .55)) for b in (-1, 1)]); F2.extend([tuple(b0 + i for i in t) for t in ((0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5))])
        for i in range(int(w / 1.6)):
            for j in range(int(h / 2.4)):
                if g.random() < .5: b0 = len(V3); cx, cz = -w / 2 + 1 + 1.6 * i, 1.3 + 2.3 * j; V3.extend([T((cx + a * .35, -d / 2 - .03, cz + e * .55)) for a, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); F3.append((b0, b0 + 1, b0 + 2, b0 + 3))
    for _ in range(430): x, y = g.uniform(-48, 48), g.uniform(22, 86); hs_(x, y, float(HZ(x, y)) - .2, g.uniform(4, 7), g.uniform(6, 10), g.uniform(4.5, 9), g.normal(0, .35))
    obj('hw', V, F, WLS[1], False); obj('hr', V2, F2, RF, False); obj('hl', V3, F3, mat('hl', (1, .7, .3), None, .5, 5, 0, emit=(1, .66, .30), power=1.1), False)
    for x, y, h_ in ((-7.5, 46, 21), (-3.0, 47, 18)): box((x, y, -13 + h_ / 2), (3.2, 3.2, h_), WLS[2], .05); cyl((x, y, -13 + h_), (x, y, -13 + h_ + 7.5), 2.2, RF, .05, n=8); ball((x, y, -13 + h_ + 7.6), .18, GOLD)
    box((0, 1.6, -.1), (16, 5.2, .2), CON, .02); [cyl((x, 3.6, 0), (x, 3.6, .92), .045, CON) for x in np.arange(-6, 6.1, .6)]; box((0, 3.6, .97), (14, .22, .12), CON, .02); SUIT2 = mat('suit2', (.045, .050, .070), (.060, .066, .09), .85, 45, .2, sheen=.4); SUIT3 = mat('suit3', (.10, .085, .065), (.13, .11, .085), .85, 45, .2, sheen=.4); ps = [person((x, 2.9, 0), rz, m, SKIN, hm, *STAND, seated=False, headbow=.0, shirt=SHIRT) for x, rz, m, hm in ((0, 0, SUIT2, GREY), (-.66, -.08, SUIT3, BRN), (.66, .08, SUITB, GREY))]; [coat(r, m, .62) for (r, h), m in zip(ps, (SUIT2, SUIT3, SUITB))]; [cyl((x + s * .10, 2.9, 0), (x + s * .10, 2.9, .68), .075, m) for (x, m) in ((0, SUIT2), (-.66, SUIT3), (.66, SUITB)) for s in (-1, 1)]
    SB = mat('sunb', (1, .8, .4), None, .5, 5, 0, emit=(1, .70, .34), power=12); sb = ball((14, 170, 8), 8, SB); sun = light('AREA', (12, 60, 26), (0, 10, -2), (1, .66, .34), 60000, 9); light('AREA', (3.5, 9, 4.5), (0, 2.9, 1.2), (1, .66, .34), 620, 1.5); light('AREA', (-4, -4, 5), (0, 3, 1), (.70, .78, 1), 130, 3); mv, _ = swarm(60, (-30, 20, 4), (30, 60, 14), .10, BLACK, 6); fog2((.86, .62, .46), 22, 190, .80)
    def pose(f):
        n = SEG(f); k = K(f, n); mv(np.array((.05 * f, .01 * f, .3 * math.sin(f * .03)))); tt = (f - MY['G1'][0]) / 240; sb.location.z = 3 + 7 * min(1, tt); [sh(ps[i][0], n == 'G1') for i in (1, 2)]; t3 = ease(q(19, 17) - 8, q(19, 17) + 6, f); legs = [o for o in bpy.data.objects if o.type == 'MESH' and abs(abs(o.location.x) - .66) < .15 and abs(o.location.y - 2.9) < .01 and o.parent is None]; [setattr(o, 'hide_render', n == 'G1') for o in legs]
        for i, (r, h) in enumerate(ps): h.rotation_euler = (h['b'] + .02 * math.sin(f * .04 + i), 0, .06 * math.sin(f * .03 + i * 2) + (0 if i == 0 else (-.5 if i == 1 else .5) * ease(MY['G2'][0] + 20 + 30 * i, MY['G2'][0] + 50 + 30 * i, f)))
        if n == 'G1': camera(mix((.9, -1.2, .95), (.35, -.9, 2.25), k), mix((.1, 6, 1.35), (0, 8, 1.35), k), 25, (0, 2.9, 1.4), 5, f)
        else: camera(mix((0, .35, 1.62), (0, -1.9, 1.85), k), (0, 6, 1.18), 26, (0, 2.9, 1.4), 5, f)
# ---------- render ----------
if os.environ.get('LITE'):
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type == 'TEX_NOISE': n.inputs['Detail'].default_value = min(n.inputs['Detail'].default_value, 2.5)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'; c.max_bounces = 3; c.diffuse_bounces = int(os.environ.get("DB", 1)); c.glossy_bounces = 2; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SCALE; sc.render.use_persistent_data = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .8
ODD = [(q(0, 8) - 4, q(0, 8) + 26), (q(4, 3) - 2, q(4, 3) + 20), (q(8, 9) - 8, q(8, 9) + 6), (q(11, 2) - 9, q(11, 2) + 6), (q(13, 15) - 14, q(13, 15) + 8)]   # whips, blast, door slam: every frame
FR_ = os.environ.get('FRAMES'); fr = [int(x) for x in FR_.split(',')] if FR_ else [f for a, b in MY.values() for f in range(a, b) if f % 2 == 0 or any(x <= f <= y for x, y in ODD)][WK::NW]
import time
for f in fr:
    p = f'{OUT}/{f:04d}.png'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    pose(f); sc.render.filepath = p; t0 = time.time(); bpy.ops.render.render(write_still=True); print('T', f, round(time.time() - t0, 1), flush=True)

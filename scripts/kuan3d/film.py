"""The whole Hindi horror short in Blender, posed from the voice-over timings (src/kuan/cues.json).
usage: blender-env/bin/python scripts/kuan3d/film.py OUTDIR first last [step] [scale%] [samples]     (global 30 fps frame numbers)
Uses the village set and the ghost from well.py; adds Raju, Dadi, the woman in the doorway and the deep well.
"""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from well import *
import well as W
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TM = json.load(open(ROOT + '/src/kuan/cues.json')); L = TM['lines']
def wd(l): return [w for s_ in L[l]['sentences'] for w in s_['words']]
def ws(l, k): return round(wd(l)[k]['start'] * FPS)
def we(l, k): return round(wd(l)[k]['end'] * FPS)
END = round(TM['total'] * FPS)
CUT = [0] + [round((L[i]['start'] - .12) * FPS) for i in range(1, 10)]
J = we(7, 8) + 8
# loudness of the voice per frame (for lips and glow)
env = np.zeros(END + 60)
for l in L:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{ROOT}/public/{l['file']}", '-f', 's16le', '-ac', '1', '-ar', '9000', '-'], capture_output=True).stdout, '<i2') / 32768
    n_ = len(a) // 300; e = np.sqrt((a[:n_ * 300].reshape(n_, 300) ** 2).mean(1)); s0 = round(l['start'] * FPS); env[s0:s0 + n_] = np.maximum(env[s0:s0 + n_], e[:max(0, len(env) - s0)])
env = np.minimum(1, env / np.percentile(env[env > .01], 88)); env = np.convolve(env, [.25, .5, .25], 'same')

# ---------- more materials ----------
SK_B = material('skinboy', (.27, .115, .055), (.37, .175, .085), .5, 4, .10, sss=.10, attr='tint', coat=.15)
SK_D = material('skinold', (.21, .095, .055), (.33, .16, .095), .6, 7, .30, sss=.08, attr='tint', coat=.1)
SK_B2 = material('sb2', (.27, .115, .055), (.37, .175, .085), .5, 9, .10); SK_D2 = material('sd2', (.21, .095, .055), (.33, .16, .095), .6, 12, .30); RHAIR = material('rhair', (.010, .008, .007), None, .5, 1, 0)
WHITE = material('eyewhite', (.72, .70, .64), None, .1, 1, 0, coat=1); IRIS = material('iris', (.045, .018, .008), None, .1, 1, 0, coat=1); PUP = material('pupil2', (.002, .002, .002), None, .05, 1, 0, coat=1)
KURTA = material('kurta', (.42, .39, .32), (.60, .57, .49), .9, 8, .25, sheen=.3)
VEST = material('vest', (.30, .135, .012), (.46, .23, .03), .95, 55, .9, sheen=.5)
PYJ = material('pyjama', (.16, .16, .17), (.26, .26, .27), .9, 8, .3)
OFFW = material('offwhite', (.34, .31, .26), (.52, .48, .41), .9, 6, .3, sheen=.4); BLUEB = material('bluebord', (.012, .035, .13), (.02, .06, .20), .8, 9, .2)
GREY = material('greyhair', (.20, .19, .18), (.42, .41, .39), .5, 9, 0)
MAROON = material('maroon', (.075, .008, .012), (.14, .018, .020), .85, 6, .3)
METAL = material('metal', (.10, .11, .12), (.2, .2, .2), .3, 9, .1, coat=.4); LENS = material('lens', (0, 0, 0), None, 1, 1, 0, emit=(1, .93, .78), power=14, fog=False)
VOID = material('void', (.004, .004, .005), None, 1, 1, 0)
SPOOK = material('spook', (0, 0, 0), None, 1, 1, 0, emit=(.75, .92, 1), power=5, fog=False)

# ---------- character parts ----------
def human_sdf(old):
    def fn(P):
        X = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1); x, y, z = P[..., 0], P[..., 1], P[..., 2]
        d = ell(P, (0, .14, .27), (.80, .92, .88))
        d = su(d, ell(P, (0, -.20, -.40), (.58, .60, .70) if old else (.66, .60, .60)), .32)
        d = su(d, ell(P, (0, -.64, -1.0), (.20, .19, .16)) if old else ell(P, (0, -.60, -.90), (.22, .18, .14)), .22)
        if old:
            d = su(d, ell(X, (.44, -.55, -.20), (.18, .20, .13)), .16); d = ss(d, ell(X, (.52, -.66, -.62), (.14, .18, .20)), .18); d = su(d, ell(X, (.34, -.45, -.86), (.13, .17, .15)), .12)
        else: d = su(d, ell(X, (.36, -.56, -.38), (.25, .23, .21)), .18)
        d = su(d, cap(X, (.10, -.79, .22), (.50, -.64, .19), .07, .05), .15)
        d = ss(d, ell(X, (.30, -.95, -.02), (.21, .22, .145)), .11)
        if old: d = su(d, cap(P, (0, -.80, .08), (0, -1.05, -.32), .060, .105), .08); d = su(d, ell(X, (.095, -.95, -.35), (.07, .08, .055)), .04)
        else: d = su(d, cap(P, (0, -.78, .02), (0, -.96, -.27), .045, .088), .10); d = su(d, ell(X, (.080, -.90, -.30), (.055, .07, .05)), .04)
        d = ss(d, ell(X, (.05, -.98 if old else -.94, -.41 if old else -.355), (.03, .05, .03)), .02)
        r_ = .040 if old else .056
        d = su(d, cap(X, (0, -.87, -.57), (.20, -.74, -.635), r_, .02), .05); d = su(d, cap(X, (0, -.85, -.735), (.18, -.74, -.675), r_ * 1.15, .02), .05)
        d = ss(d, ell(P, (0, -.80, -.650), (.22, .34, .026)), .012); d = ss(d, ell(P, (0, -.52, -.655), (.25, .30, .08)), .02)
        d = su(d, cap(P, (0, .12, -.8), (0, .20, -2.0), .30 if old else .27, .34), .20)
        d = su(d, ell(X, (.83, .16, -.08), (.085, .17, .25)), .05); d = ss(d, ell(X, (.93, .08, -.06), (.06, .10, .16)), .03)
        if old:
            d = ss(d, cap(X, (.17, -.95, -.36), (.33, -.74, -.74), .018), .06)
            d = d + .013 * smooth(.28, .5, z) * smooth(-.2, -.6, y) * np.sin(z * 44 + 1.5 * np.sin(x * 3)) + .009 * np.exp(-((X[..., 0] - .60) / .15) ** 2) * np.sin(z * 40 + X[..., 0] * 30) + .008 * smooth(-.6, -.9, z) * np.sin(x * 34)
        return d
    return fn
def jaww(v): 
    ax_ = np.abs(v[:, 0]); b = .012 + .34 * smooth(.15, .44, ax_); return smooth(b, -b, v[:, 2] + .650) * smooth(.30, -.12, v[:, 1]) * smooth(-1.40, -1.08, v[:, 2])
def eyeball(r_, parent):
    A = np.concatenate([[0, .12, .235, .24, .40, .52, .53], np.linspace(.62, math.pi, 12)]); m_ = 28
    v = [(r_ * math.sin(a) * math.cos(b), -r_ * math.cos(a), r_ * math.sin(a) * math.sin(b)) for a in A for b in np.linspace(0, 2 * math.pi, m_, endpoint=False)]
    f = [(i * m_ + j, i * m_ + (j + 1) % m_, (i + 1) * m_ + (j + 1) % m_, (i + 1) * m_ + j) for i in range(len(A) - 1) for j in range(m_)]
    o = obj('eyeb', v, f, [WHITE, IRIS, PUP], parent=parent); o.data.polygons.foreach_set('material_index', [2 if i < 3 else 1 if i < 6 else 0 for i in range(len(A) - 1) for _ in range(m_)]); return o
def lid(r_, lo, hi, mat, parent, col_):
    """spherical strip round the x axis; angle 0 = straight ahead, + = up"""
    T = np.linspace(.10, math.pi - .10, 22); H = np.linspace(lo, hi, 12); v = [(r_ * math.cos(a), -r_ * math.sin(a) * math.cos(h), r_ * math.sin(a) * math.sin(h)) for h in H for a in T]
    f = [(i * 22 + j, i * 22 + j + 1, (i + 1) * 22 + j + 1, (i + 1) * 22 + j) for i in range(11) for j in range(21)]
    o = obj('lid', v, f, mat, parent=parent); paint(o, np.ones((len(v), 3)) * col_); m_ = o.modifiers.new('s', 'SOLIDIFY'); m_.thickness = r_ * .10; m_.offset = 1; return o
def basis(fwd, up):
    y_ = -Vector(fwd).normalized(); z_ = Vector(up); z_ = (z_ - y_ * z_.dot(y_)).normalized(); x_ = y_.cross(z_); return Matrix((x_, y_, z_)).transposed()
class Person:
    def __init__(s, name, old, hs, skin, hands_):
        s.hs, s.skin, s.old = hs, skin, old; s.root = empty(name); s.head = empty(name + 'h', s.root)
        v, f = mesh_sdf(human_sdf(old), (-1.08, -1.25, -1.75), (1.08, 1.2, 1.25), .027); s.v, s.w = v, jaww(v)
        ax_ = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; tn = np.ones((len(v), 3))
        tn *= (1 - (.38 if old else .20) * np.exp(-(((ax_ - .30) / .25) ** 2 + ((z + .03) / .18) ** 2)) * (y < -.4))[:, None]
        lp = np.exp(-((z + .65) / .085) ** 2) * smooth(.27, .18, ax_) * (y < -.6); tn *= 1 - lp[:, None] * np.array([.25, .50, .45])
        if not old: tn *= 1 + (np.exp(-(((ax_ - .42) / .2) ** 2 + ((z + .34) / .16) ** 2)) * (y < -.3))[:, None] * np.array([.22, -.02, -.02])
        ins = (ell(v, (0, -.52, -.655), (.27, .33, .115)) < 0) | ((np.abs(z + .65) < .024) & (ax_ < .21) & (y < -.45)); tn[ins] = (.10, .02, .02)
        if not old: tn[(z > .55) | ((y > .25) & (z > -.2) & (ax_ < .83))] = (.10, .08, .08)
        s.face = obj(name + 'f', v * hs, f, skin, parent=s.head); paint(s.face, tn); s.eyes, s.ul, s.ll = [], [], []
        er = .165 if old else .185
        for sd in (-1, 1):
            c_ = Vector((sd * .295, -.655 if old else -.640, -.02)) * hs
            e = eyeball(er * hs, s.head); e.location = c_; s.eyes.append(e)
            for lo, hi, li in ((0, 1.9, s.ul), (-1.9, 0, s.ll)): o = lid(er * 1.05 * hs, lo, hi, skin, s.head, .74 if old else .86); o.location = c_; li.append(o)
        s.brow = [curves('brow', [np.array([[sd * (.13 + .42 * u), -.905 + .24 * u ** 1.6 + (0 if old else .02), .205 + .085 * math.sin(u * 2.4) - .05 * u] for u in np.linspace(0, 1, 9)]) * hs], [np.array([.020, .032, .036, .036, .034, .030, .024, .016, .006]) * hs * (.75 if old else 1)], GREY if old else HAIR, 2, s.head) for sd in (-1, 1)]
        up = teeth(1); s.tl = teeth(0); up = (up[0] * [.92, 1, .7] + [0, .02, -.19], up[1]); s.tl = (s.tl[0] * [.85, 1, .5] + [0, .05, -.37], s.tl[1]); IV = material(name + 't', (.60, .55, .44), None, .3, 1, 0) if not old else TOOTH
        obj('tu', up[0] * hs, up[1], IV, parent=s.head); s.low = obj('tl', s.tl[0] * hs, s.tl[1], IV, parent=s.head)
        s.arms = {}
        for sd, curl in zip((-1, 1), hands_):
            e = empty('hnd', s.root); hn = hs * (.80 if old else .72); v_, f_, nails, tn_ = hand_mesh(curl, .25); k = np.array([-sd, 1, 1]) * hn
            o = obj('h', v_ * k, f_ if sd < 0 else f_[:, ::-1], skin, parent=e); paint(o, 1 - (1 - tn_) * .45)
            s.arms[sd] = (e, hn, curves('arm', [np.zeros((14, 3))], [np.full(14, .2 * hn)], SK_D2 if old else SK_B2, 6, s.root), curves('slv', [np.zeros((12, 3))], [np.full(12, .3 * hn)], OFFW if old else KURTA, 6, s.root))
    def look(s, gx=0, gz=0, open_=.55, lower=.55, brow=0, jaw_=.02):
        """gx/gz: gaze (rad); open_: upper-lid angle; brow: raise (+) / frown (-)"""
        for e, u_, l_, b_, sd in zip(s.eyes, s.ul, s.ll, s.brow, (-1, 1)):
            e.rotation_euler = (gz, 0, gx); u_.rotation_euler = (-open_, 0, 0); l_.rotation_euler = (lower, 0, 0); b_.location = (0, 0, .07 * brow * s.hs); b_.rotation_euler = (0, sd * .10 * brow, 0)
        s.face.data.vertices.foreach_set('co', (jaw(s.v, s.w, jaw_) * s.hs).astype('f').ravel()); s.face.data.update()
        s.low.data.vertices.foreach_set('co', (jaw(s.tl[0], np.ones(len(s.tl[0])), jaw_) * s.hs).astype('f').ravel()); s.low.data.update()
    def arm(s, sd, sh, el, wr, fwd=None, up=(0, 0, 1)):
        """all in head units, local to the root"""
        e, hn, a, sl = s.arms[sd]; sh, el, wr = [np.array(q, float) * s.hs for q in (sh, el, wr)]; d = Vector(wr - el).normalized(); fw = Vector(fwd) if fwd else d
        M = basis(fw, up); e.matrix_basis = Matrix.Translation(Vector(wr) + fw.normalized() * .72 * hn) @ M.to_4x4()
        c = 2 * el - (sh + wr) / 2; c = el + (c - el) * .55; t_ = np.linspace(0, 1, 24)[:, None]; p = (1 - t_) ** 2 * wr + 2 * t_ * (1 - t_) * c + t_ ** 2 * sh
        setcurve(a, [p[:14]], [np.linspace(.170, .24, 14) * hn]); q = np.arange(12); setcurve(sl, [p[[5, 6, 7, 9, 11, 12, 13, 15, 17, 19, 21, 23]]], [(np.interp(q, [0, 1, 5, 11], [.30, .32, .34, .46]) + .018 * np.sin(q * 2.4)) * hn])
def tube_cloth(name, prof, mat, parent, hs, **k):
    o = cloth(name, prof, mat, parent, **k); n_ = len(o.data.vertices); a = np.empty(n_ * 3, 'f'); o.data.vertices.foreach_get('co', a); o.data.vertices.foreach_set('co', a * (hs / HS)); o.data.update(); return o

# ---------- Raju ----------
RJ = Person('raju', False, .125, SK_B, ([.9, .95, 1.0, 1.1], [1.35, 1.4, 1.45, 1.5])); h_ = RJ.hs
S_, R2 = [], []
for i in range(1500):
    while True:
        q = rng.normal(0, 1, 3); q /= np.linalg.norm(q)
        if q[2] > -.30 and not (q[1] < -.30 and q[2] < .50) and not (abs(q[0]) > .80 and q[2] < .05 and q[1] < .35): break
    d_ = np.array([.35 * np.sign(q[0] + .25) + rng.normal(0, .25), -1.0 if q[2] > .35 else -.1, -.15 if q[2] > .35 else -1.0]); pts = []; p = q.copy(); l_ = rng.uniform(.30, .52) if q[2] > .35 else rng.uniform(.15, .28)
    for j in range(7):
        pts.append(np.array([0, .14, .27]) + p * np.array([.82, .94, .90]) * (1.0 + .10 * math.sin(j / 6 * 2.4))); d2 = d_ - p * (d_ @ p); p = p + d2 / np.linalg.norm(d2) * l_ / 6; p /= np.linalg.norm(p)
    S_.append(np.array(pts) * h_); R2.append(np.array([.020, .026, .027, .025, .021, .014, .003]) * h_)
curves('rhair', S_, R2, RHAIR, 1, RJ.head)
tube_cloth('rk', [(-1.18, .33, .33, .18), (-1.34, .50, .42, .2), (-1.52, .92, .50, .2), (-1.9, 1.02, .58, .2), (-3.2, .96, .62, .2), (-4.4, 1.05, .74, .2), (-5.4, 1.20, .86, .2)], KURTA, RJ.root, h_, wr=.035, seed=9)
tube_cloth('rv', [(-1.36, .66, .54, .2), (-1.54, 1.03, .62, .2), (-1.9, 1.15, .72, .2), (-3.1, 1.12, .77, .2), (-3.7, 1.08, .74, .2)], VEST, RJ.root, h_, wr=.010, seed=9)
legs = [(curves('leg', [np.zeros((12, 3))], [np.full(12, .33 * h_)], PYJ, 5, RJ.root), obj('foot', *boulder((0, 0, 0), (.27 * h_, .56 * h_, .19 * h_), (0, 0, 0), SK_B, 3, 2.6), SK_B, parent=RJ.root)) for _ in range(2)]
for _, o in legs: paint(o, np.ones((len(o.data.vertices), 3)))
t = np.linspace(0, 1, 260); a = t * 2 * math.pi * 5; coil = curves('coil', [np.c_[(1.13 + .10 * np.sin(t * 40)) * np.cos(a), .2 + (.76 + .06 * np.cos(t * 37)) * np.sin(a), -2.65 + 1.25 * np.cos(a) + .22 * (t - .5)] * h_], [np.full(260, .085 * h_)], ROPE, 2, RJ.root)
# torch: body, lens, spot and a faint visible beam; it points along -y
def beam_mat():
    m = bpy.data.materials.new('beam'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); ad = n.new('ShaderNodeAddShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .92, .74, 1)
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1.9; mr.inputs['From Max'].default_value = -.1; lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; iv = n.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .22
    l.new(tc.outputs['Object'], sp.inputs[0]); l.new(sp.outputs[1], mr.inputs['Value']); l.new(lw.outputs['Facing'], iv.inputs[1]); l.new(iv.outputs[0], pw.inputs[0]); l.new(mr.outputs['Result'], mu.inputs[0]); l.new(pw.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], m2.inputs[0]); l.new(m2.outputs[0], em.inputs[1]); l.new(tr.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], o.inputs[0]); return m
def turn(v): return [(x, -z, y) for x, y, z in v]
TO = empty('torch'); v, f = lathe([(0, -.075), (.013, -.075), (.013, .04), (.021, .055), (.023, .078), (.018, .078), (.018, .070)], 24); obj('tb', turn(v), f, METAL, parent=TO)
v, f = lathe([(0, .073), (.018, .073)], 24); obj('tl', turn(v), f, LENS, parent=TO)
v, f = lathe([(.020, .08), (.12, .55), (.44, 2.0)], 36); beam_o = obj('beam', turn(v), f, beam_mat(), parent=TO); beam_o.visible_shadow = False
spot = light('SPOT', (0, -.09, 0), (1, .90, .70), 60, .01, TO); spot.data.spot_size = math.radians(38); spot.data.spot_blend = .6; spot.rotation_euler = (-math.pi / 2, 0, 0)
# ---------- Dadi ----------
DD = Person('dadi', True, .135, SK_D, ([.6, .65, .7, .8], [.02, 1.6, 1.65, 1.7])); g_ = DD.hs       # her raised hand points with one finger
sel = [i for i in range(NH) if HB[i, 0, 1] < .2]
curves('ghair', [HB[i, :8] * np.array([1.0, .97, .98]) * g_ for i in sel], [np.linspace(.024, .012, 8) * g_ for i in sel], GREY, 1, DD.head)
hd_ = tube_cloth('dhood', [(1.33, .05, .05, .30), (1.27, .55, .6, .30), (.95, .95, 1.0, .30), (.3, 1.08, 1.10, .30), (-.5, 1.08, 1.06, .28), (-1.2, 1.15, 1.0, .3), (-1.75, 1.45, .95, .35)], OFFW, DD.head, g_, open_=.92, seed=4, wr=.028)
tube_cloth('dbody', [(-1.22, .42, .42, .2), (-1.45, .80, .55, .22), (-1.72, 1.22, .66, .24), (-2.4, 1.36, .82, .25), (-4.2, 1.40, .9, .25), (-7.6, 1.5, 1.0, .25)], OFFW, DD.root, g_, wr=.05, seed=6)
hd_.data.materials[1] = BLUEB
# ---------- the woman in the doorway: hooded shape, no face, eyes only at the very end ----------
MO = empty('mother'); MH = empty('mh', MO); m_s = .135
obj('mface', hv * m_s, hf, VOID, parent=MH)
tube_cloth('mhood', [(1.33, .05, .05, .25), (1.27, .55, .6, .25), (.95, .95, 1.0, .22), (.3, 1.08, 1.14, .2), (-.5, 1.08, 1.12, .22), (-1.2, 1.15, 1.0, .3), (-1.9, 1.40, .95, .35)], MAROON, MH, m_s, open_=.62, seed=8)
tube_cloth('mbody', [(-1.3, .42, .42, .2), (-1.6, .95, .55, .22), (-1.9, 1.32, .66, .25), (-2.6, 1.36, .74, .25), (-4.4, 1.12, .78, .25), (-6.2, 1.38, .88, .25), (-10.6, 1.55, 1.0, .25)], MAROON, MO, m_s, wr=.055, seed=5)
meyes = []
for sd in (-1, 1): e = obj('se', np.array(ev) * .060 * m_s, ef, SPOOK, parent=MH); e.location = Vector((sd * .285, -.80, -.03)) * m_s; meyes.append(e)
v_, f_, nl, tn_ = hand_mesh([.10, .06, .08, .14], 1.); MHAND = empty('mhand', MO); k = np.array([-1, 1, 1]) * .11; o = obj('h', v_ * k, f_[:, ::-1], VOID, parent=MHAND); marm = curves('marm', [np.zeros((14, 3))], [np.full(14, .03)], MAROON, 6, MO)
# hut dressing: wooden door frame, hanging lantern, wall drawings are left plain
FY = HY - 1.22
D_ = [beam((HX - .43, FY, 0), (HX - .43, FY, 1.92), .05, 11), beam((HX + .43, FY, 0), (HX + .43, FY, 1.92), .05, 12), beam((HX - .56, FY, 1.90), (HX + .56, FY, 1.90), .055, 13)]
dframe = curves('dframe', [b[0] for b in D_], [b[1] for b in D_], WOOD, 4)
LAN = empty('lantern'); LAN.location = (HX - .85, FY - .16, 1.62)
v, f = lathe([(0, .0), (.055, 0), (.055, .03), (.035, .035)]); obj('l1', v, f, METAL, parent=LAN); v, f = lathe([(.035, .16), (.055, .165), (.03, .20), (0, .205)]); obj('l2', v, f, METAL, parent=LAN)
lfl = obj('lf', np.array(fv) * 1.1, ff, FLAME, parent=LAN); lfl.location = (0, 0, .045); curves('lh', [np.array([[.052 * math.cos(a), 0, .10 + .19 * math.sin(a)] for a in np.linspace(-.3, math.pi + .3, 20)]), np.array([[0, 0, .29], [0, 0, .62]])], [np.full(20, .004), np.full(2, .003)], METAL, 1, LAN)
llt = light('POINT', (0, -.05, .10), (1, .50, .18), 12, .05, LAN)
# ---------- deep well (seen from above) at x = -30 ----------
DW = -30.; parts, pm = [], []
for c in range(20):
    for i in range(15):
        a = 2 * math.pi * (i + .5 * (c % 2)) / 15 + random.uniform(-.03, .03); q = boulder((DW + 1.0 * math.cos(a), 1.0 * math.sin(a), .84 - c * .19), (.16, .20, .10 * random.uniform(.92, 1.05)), (random.uniform(-.06, .06), random.uniform(-.06, .06), a), STONE, i + c * 40); (pm if random.random() < .22 else parts).append(q)
deep = [obj('dst', *merge(parts), STONE), obj('dms', *merge(pm), MOSS)]
v, f = lathe([(1.02, 1.0), (1.02, -3.4)]); q = obj('dmo', v, f, MORTAR); q.location.x = DW; deep.append(q)
v = [(DW + r_ * math.cos(a), r_ * math.sin(a), -1.35) for r_ in np.linspace(0, 1, 40) for a in np.linspace(0, 2 * math.pi, 60, endpoint=False)]; wv = np.array(v)
water2 = obj('dwa', v, [(i * 60 + j, i * 60 + (j + 1) % 60, (i + 1) * 60 + (j + 1) % 60, (i + 1) * 60 + j) for i in range(39) for j in range(60)], material('water2', (.004, .010, .011), None, .06, 1, 0)); deep.append(water2)
q = curves('drope', [np.c_[DW + .42 + .02 * np.sin(t * 9), .30 + .02 * np.cos(t * 7), 1.6 - 2.95 * t]], [np.full(260, .014)], ROPE, 3); deep.append(q)

FHN = 420; fha = rng.uniform(0, 2 * math.pi, FHN); fhl = rng.uniform(.18, .62, FHN); fhp = rng.uniform(0, 6, FHN); FT = np.linspace(0, 1, 14)
def fstr(t):
    a = fha[:, None] + .55 * FT * np.sin(fhp[:, None] + t * .7) + .25 * np.sin(FT * 5 + fhp[:, None] * 2 + t); r_ = .10 + fhl[:, None] * FT
    return np.stack([DW + .02 + r_ * np.cos(a), .12 + r_ * np.sin(a) * .9, np.broadcast_to(-1.335 + .006 * np.sin(FT * 9 + fhp[:, None] + t * 2), a.shape)], -1)
fhair = curves('fhair', list(fstr(0)), [np.linspace(.0042, .0010, 14)] * FHN, HAIR, 1); deep.append(fhair)

# ---------- groups ----------
def tree_(o): r_ = [o]; [r_.extend(tree_(c)) for c in o.children]; return r_
GR = dict(raju=tree_(RJ.root), dadi=tree_(DD.root), mother=tree_(MO), torch=tree_(TO), lantern=tree_(LAN) + [dframe], deep=deep, ghost=tree_(G) + [x for e, vs, a_, s_, _ in hands for pr in vs for x in pr] + [x for h in hands for x in (h[2], h[3])])
def show(name, on):
    for o in GR[name]: o.hide_render = not on
TREEOBJ = [o for o in bpy.data.objects if o.name.split('.')[0] in ('tree', 'leaves', 'moon')]
GHOSTPARTS = (W.head, W.hair, W.hood, W.body, W.low, *W.eyes)
fill = light('AREA', (0, 0, 0), (1, 1, 1), 0, .5); rim = light('AREA', (0, 0, 0), (1, 1, 1), 0, .5)
def put(o, loc, at, color, power, size=.5): o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.data.color = color; o.data.energy = power; o.data.size = size
fogn = [n for m in bpy.data.materials if m.node_tree for n in m.node_tree.nodes if n.type == 'EMISSION' and any(l.from_node == n and l.to_node.type == 'MIX_SHADER' for l in m.node_tree.links)]
fogr = [n for m in bpy.data.materials if m.node_tree and any(q.type == 'CAMERA' for q in m.node_tree.nodes) for n in m.node_tree.nodes if n.type == 'MAP_RANGE']
DAWN = (.30, .33, .36)
def daytime(dawn):
    c = DAWN if dawn else FOG
    for n in fogn: n.inputs[0].default_value = (*c, 1)
    for n in fogr: n.inputs['From Min'].default_value = 2.2 if dawn else 4; n.inputs['From Max'].default_value = 13 if dawn else 17
    W.rp.color_ramp.elements[0].color = (*c, 1); W.rp.color_ramp.elements[1].color = (.20, .25, .32, 1) if dawn else (.004, .009, .024, 1)
    W.sun.data.energy = .5 if dawn else 1.7; W.sun.data.color = (1, .82, .66) if dawn else (.50, .68, 1); W.key.data.energy = 26; m_o.hide_render = dawn
m_o = bpy.data.objects['moon']
def house(k): GLOW.node_tree.nodes[GLOW['b']].inputs['Emission Strength'].default_value = .5 * k; W.hutl.data.energy = 22 * k
def camera(loc, look, f, lens=40, focus=None, fst=2.4, hand=1.):
    t = f / FPS; loc = Vector(loc) + Vector((.010 * math.sin(t * 1.9) + .005 * math.sin(t * 4.3), 0, .008 * math.sin(t * 2.3 + 1) + .005 * math.sin(t * 5.1))) * hand
    cam.location = loc; cam.rotation_euler = (Vector(look) - loc).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.z += .005 * math.sin(t * 2.7) * hand; cam.data.lens = lens; cam.data.dof.focus_distance = (Vector(focus or look) - loc).length; cam.data.dof.aperture_fstop = fst
def mix(a, b, k): return tuple(np.array(a) * (1 - k) + np.array(b) * k)
def blink(f, *at): return max([0.] + [max(0, 1 - abs(f - a) / 3.2) for a in at])
def stand(sway=0):
    for sd, (lg, ft) in zip((-1, 1), legs):
        hip = np.array([sd * .38, .2, -4.6]); an = np.array([sd * .42, .2, -8.75]); u = np.linspace(0, 1, 12)[:, None]; setcurve(lg, [(hip * (1 - u) + an * u) * h_]); ft.location = Vector((sd * .42, -.02, -8.98)) * h_; ft.rotation_euler = (0, 0, 0)
def torch_at(M): TO.matrix_world = M
def raju_torch(aim=(0, -1, -.25)):
    """torch sits in his right-hand fist (+x side) and points along aim (local)"""
    e, hn, *_ = RJ.arms[1]; bpy.context.view_layer.update(); p = RJ.root.matrix_world @ (e.matrix_basis @ Vector((0, -.50 * hn, -.22 * hn))); TO.matrix_world = Matrix.Translation(p) @ (RJ.root.matrix_world.to_3x3().normalized() @ basis(aim, (0, 0, 1))).to_4x4()

# ========== SHOTS ==========
def shot_a(f, a, b):                                    # L0: the well at 3 AM
    k = ease(a, b, f); camera(mix((-2.3, -6.3, 2.3), (-.35, -4.1, 1.62), k), mix((.15, .2, 1.55), (.02, 0, 1.22), k), f, 40)
    W.well_glow.data.energy = 7 * ease(ws(0, 11), ws(0, 16), f) * (.6 + .5 * env[f]); W.well_glow.location = (0, -.1, .5)
def dadi_at(loc, yaw=0): DD.root.location = loc; DD.root.rotation_euler = (0, 0, yaw)
def shot_b(f, a, b):                                    # L1: Dadi's warning, by lantern light
    show('dadi', 1); t = f / FPS; k = ease(a, b, f); x0, y0 = HX - 1.35, FY - .95; dadi_at((x0, y0, 1.32 + .004 * math.sin(t * 2)), .10)
    m0 = ws(1, 12); wag = ease(m0 - 7, m0 + 3, f); tk = env[f] * (f > ws(1, 2))
    DD.head.rotation_euler = (.05 + .05 * math.sin(t * 1.7) + .06 * tk, .05 * math.sin(t * 1.1), .10 * math.sin(t * .9) + .10 * wag * math.sin((f - m0) * .42) * math.exp(-max(0, f - m0) / 26))
    DD.look(.04 * math.sin(t * .8), .02, .50 + .30 * wag - 1.1 * blink(f, a + 34, a + 95, b - 30), .42, .3 + .9 * wag, .03 + .20 * tk)
    r_ = ease(ws(1, 4) - 8, ws(1, 4) + 12, f); w_ = .16 * math.sin((f - m0) * .55) * wag
    DD.arm(1, (1.05, .25, -1.85), mix((1.55, .10, -3.5), (1.62, -.55, -2.75), r_), mix((1.35, -.45, -4.4), (1.12 + w_, -1.10, -1.55), r_), mix((-.2, -.6, -1), (w_ * .8, -.05, 1), r_), mix((0, -1, .2), (.2, 1, 0), r_))
    DD.arm(-1, (-1.05, .25, -1.85), (-1.5, .10, -3.5), (-1.0, -.6, -4.4), (.4, -.7, -.8), (0, -1, .3))
    LAN.location = (x0 + .52, y0 - .02, 1.42); LAN.rotation_euler = (.05 * math.sin(t * 1.6), .07 * math.sin(t * 1.3), 0); llt.data.energy = 10 * (1 + .08 * math.sin(t * 13) + .05 * math.sin(t * 29))
    put(fill, (x0 + .35, y0 - 1.3, 1.15), (x0, y0, 1.35), (1, .56, .26), 9, .5); put(rim, (x0 - 1.0, y0 + .3, 1.9), (x0, y0, 1.35), (.40, .60, 1), 14, .4)
    camera(mix((x0 + .10, y0 - 1.62, 1.30), (x0 + .05, y0 - 1.18, 1.33), k), (x0 + .05, y0, mix((1.21,), (1.25,), k)[0]), f, 40, (x0, y0 - .12, 1.33), 2.8)
def shot_c(f, a, b):                                    # L2: the lights fail, two diyas burn
    o = ws(2, 3); fl_ = 1. if f < o - 6 else (.15 + .85 * ((f // 2) % 2)) if f < o + 8 else .0; house(2.2 * fl_ + .10); show('lantern', 0); dframe.hide_render = False
    k = ease(a, b, f); d0, d1 = DIYA; camera(mix((-1.35, -3.2, 1.35), (-.78, -1.72, 1.12), k), mix((-.9, 2.0, 1.15), (-.05, -.30, .98), ease(o, o + 34, f)), f, 40, mix((HX, FY, 1.1), (d0[0], d0[1], d0[2] + .05), ease(o + 2, o + 24, f)), 2.0)
def shot_d(f, a, b):                                    # L3: the voice calls from the well
    k = ease(a, b, f); e_ = env[f] * (f > ws(3, 3) - 2); W.well_glow.data.energy = 5 + 26 * e_; W.well_glow.location = (0, .05, .45)
    camera(mix((.62, -2.15, 2.25), (.30, -1.35, 1.95), k), mix((.02, .05, .95), (.02, .08, .72), k), f, 40, (.05, -.1, .85), 2.8)
def raju(loc, yaw=0, lean=0): RJ.root.location = loc; RJ.root.rotation_euler = (lean, 0, yaw)
RZ = 1.146
def idle_arms(f):
    t = f / FPS; b_ = .04 * math.sin(t * 2.2)
    RJ.arm(-1, (-.84, .22, -1.75), (-1.28, .30, -3.0), (-1.22, -.25, -4.15 + b_), None, (-1, 0, .2)); RJ.arm(1, (.84, .22, -1.75), (1.28, .30, -3.0), (1.22, -.25, -4.15 + b_), None, (1, 0, .2))
def shot_e1(f, a, b):                                   # L4a: "it was exactly mother's voice"
    show('raju', 1); t = f / FPS; k = ease(a, b, f); x0, y0 = HX + .25, FY - .75; raju((x0, y0, RZ), .08); stand(); idle_arms(f); coil.hide_render = True
    n_ = ease(a + 8, a + 22, f); RJ.head.rotation_euler = (.02 * math.sin(t * 2), .10 * n_, -.10 + .30 * n_); RJ.look(.32 * n_ + .03 * math.sin(t * 3), .02, .48 + .32 * n_ - 1.2 * blink(f, a + 12), .50, 1.1 * n_, .02 + .10 * n_)
    put(fill, (x0 + .7, y0 - 1.2, 1.6), (x0, y0, 1.15), (.45, .66, 1), 9, .4); put(rim, (x0 - .5, y0 + .5, 1.6), (x0, y0, 1.2), (1, .5, .2), 14, .3); house(1.0)
    camera((x0 + .12, y0 - 1.30 + .22 * k, 1.13), (x0 + .02, y0, 1.08), f, 40, (x0, y0 - .1, 1.15), 2.4)
def shot_e2(f, a, b):                                   # L4b: he runs with torch and rope
    show('raju', 1); show('torch', 1); k = (f - a) / (b - a); ph = (f - a) * 2 * math.pi / 19; x0, y0 = mix((-1.32, 3.1), (-1.88, -2.75), k); bob = .035 * abs(math.sin(ph)); raju((x0, y0, RZ - .03 + bob), -.06, .20)
    for sd, (lg, ft) in zip((-1, 1), legs):
        p = ph + (0 if sd < 0 else math.pi); th = .85 * math.sin(p); kn = .25 + 1.15 * max(0, math.cos(p + .5)) ; hip = np.array([sd * .36, .2, -4.6]); q = hip + 2.1 * np.array([0, -math.sin(th), -math.cos(th)]); an = q + 2.05 * np.array([0, -math.sin(th - kn), -math.cos(th - kn)])
        u = np.linspace(0, 1, 12)[:, None]; c = q; setcurve(lg, [((1 - u) ** 2 * hip + 2 * u * (1 - u) * (2 * c - (hip + an) / 2) + u ** 2 * an) * h_]); ft.location = Vector(an + np.array([0, -.2, -.16])) * h_; ft.rotation_euler = (-(th - kn) * .9 - .1, 0, 0)
    s_ = math.sin(ph); RJ.arm(-1, (-.84, .22, -1.75), (-1.35, .75 * s_ + .3, -2.9), (-.95, -.9 + .95 * s_, -2.9 + .5 * -s_), None, (-1, 0, .3))
    RJ.arm(1, (.84, .22, -1.75), (1.35, -.05 - .12 * s_, -3.0), (1.02, -1.35, -2.75 + .14 * s_), (-.05, -1, .05), (.3, 0, 1)); raju_torch((-.10 + .10 * s_, -1, -.10 + .08 * math.cos(ph * 2)))
    RJ.head.rotation_euler = (-.16 + .03 * math.cos(ph * 2), .05 * s_, .06 * s_); RJ.look(.05, 0, .78, .55, 1.1, .16 + .05 * math.cos(ph * 2)); spot.data.energy = 45
    put(fill, (x0 - .8, y0 - 1.4, 1.7), (x0, y0, 1.0), (.42, .62, 1), 10, .5); house(.6); camera((-2.05 + .10 * k, -4.15 - .25 * k, .72), (x0 * .55 - .85, y0, .92), f, 34, (x0, y0, 1.1), 3.2, 2.2)
PX, PY = -3.05, -1.0
def mother(on, arm_=0, f=0, yaw=0, tilt=0, step_=0, eyes_=0):
    show('mother', on)
    if not on: return
    t = f / FPS; MO.location = (HX, FY + .30 - step_, 1.43 + .006 * math.sin(t * 1.3)); MO.rotation_euler = (0, 0, .03 * math.sin(t * .8)); MH.rotation_euler = (.05, tilt, yaw)
    for e in meyes: e.hide_render = eyes_ <= 0
    SPOOK.node_tree.nodes[SPOOK['b']].inputs['Emission Strength'].default_value = 5 * eyes_
    sh, el, wr = np.array([1.15, .2, -1.95]) * m_s, np.array(mix((1.42, .05, -3.7), (2.0, -.4, -2.6), arm_)) * m_s, np.array(mix((1.25, -.2, -5.3), (2.05 + .15 * math.sin(f * .28), -1.1, -1.15), arm_)) * m_s
    c = 2 * el - (sh + wr) / 2; c = el + (c - el) * .6; u = np.linspace(0, 1, 14)[:, None]; setcurve(marm, [(1 - u) ** 2 * wr + 2 * u * (1 - u) * c + u ** 2 * sh], [np.linspace(.022, .062, 14)]); fw = Vector(mix((0, -.1, -1), (-.15, -.15 - .5 * max(0, math.sin(f * .28)), 1), arm_)); MHAND.matrix_basis = Matrix.Translation(Vector(wr) + fw.normalized() * .08) @ basis(fw, (0, 1, 0)).to_4x4()
def frozen(f, turn_=0., wide=.85, gx=0., jaw_=.12, lights=True):
    show('raju', 1); show('torch', 1); t = f / FPS; raju((PX, PY, RZ), .06); stand(); tr = .010 * math.sin(f * 2.1)
    RJ.arm(-1, (-.84, .22, -1.75), (-1.26, .28, -3.0), (-1.10, -.45, -4.05), None, (-1, 0, .2)); RJ.arm(1, (.84, .22, -1.75), (1.30, .10, -3.05), (1.10 + tr, -1.10, -3.35 + tr), (0, -1, -.25), (.3, 0, 1)); raju_torch((0, -1, -.45 + tr)); spot.data.energy = 25
    RJ.head.rotation_euler = (.02 + .012 * math.sin(f * 1.9), .06 * turn_, turn_); RJ.look(gx, .02, wide, .56, 1.2, jaw_)
    if lights: put(fill, (PX + .75, PY - 1.1, 1.75), (PX, PY, 1.15), (.45, .66, 1), 8, .4); put(rim, (PX + .5, PY + .7, 1.6), (PX, PY, 1.2), (1, .5, .2), 9, .3)
def shot_f1(f, a, b):                                   # L5a: behind him, inside the house, mother shouts
    s0 = ws(5, 8) - 4; h = ease(a + 6, a + 26, f); house(.25 + 2.0 * ease(a + 14, a + 22, f)); mother(f > a + 14, 0, f)
    frozen(f, .55 * ease(ws(5, 3), ws(5, 3) + 16, f), .80, .30 * ease(ws(5, 2), ws(5, 3), f)); k = ease(a, b, f)
    fc = mix((PX, PY - .1, 1.15), (HX, FY, 1.2), ease(s0 - 14, s0, f)); camera((PX + .07, PY - 1.62 + .10 * k, 1.20), (PX + .30, PY + .6, 1.10), f, 40, fc, 2.0)
def shot_f2(f, a, b):                                   # L5b: "Raju! where are you going? come inside!"
    house(2.2); mother(1, ease(ws(5, 14) - 10, ws(5, 14) + 6, f), f, 0, .05 * env[f]); k = ease(a, b, f)
    LAN.rotation_euler = (0, .06 * math.sin(f / 19), 0); llt.data.energy = 5; put(rim, (HX + 1.3, FY - 1.6, 2.4), (HX, FY, 1.3), (.35, .55, 1), 8, .5)
    camera((HX + .10, FY - 3.9 + .75 * k, 1.10), (HX + .02, FY, 1.13), f, 40, (HX, FY, 1.2), 2.8, 1.6)
def shot_g1(f, a, b):                                   # L6a: he freezes, eyes slide back to the well
    house(1.6); mother(1, 0, f); m0 = ws(6, 3); g = ease(m0, m0 + 12, f); frozen(f, .22 - .34 * g, .92 - 1.4 * blink(f, a + 30), .18 - .55 * g, .07 + .03 * math.sin(f * .35)); k = ease(a, b, f)
    camera((PX + .06, PY - .98 + .16 * k, 1.16), (PX + .04, PY, 1.13), f, 40, (PX, PY - .11, 1.15), 2.0)
def shot_g2(f, a, b):                                   # L6b: the whisper: "that is not me"
    k = ease(a, b, f); e_ = env[f] * (f > ws(6, 11) - 2); W.well_glow.data.energy = 4 + 34 * e_; W.well_glow.location = (0, .05, .5); W.JERK[0] = .5 * e_ * math.sin(f * .9)
    camera(mix((-.25, -2.05, 1.62), (-.05, -1.45, 1.50), k), mix((0, .1, .95), (0, .15, .80), k), f, 40, (0, -.5, .9), 2.4)
def shot_h(f, a, b):                                    # L7: the torch looks down the well
    show('deep', 1); show('torch', 1); show('ghost', 0); k = ease(a, b, f); t = f / FPS; tr = np.array([math.sin(f * 1.7), math.cos(f * 2.3)]) * .018
    camera((DW + .10, -.92 + .22 * k, 2.02 - .32 * k), (DW + .02 + tr[0] * .4, .14 + tr[1] * .4, -1.35), f, 34, (DW, .1, -1.2), 4, 1.6); show('torch', 0); spot.hide_render = False; W.well_glow.data.energy = 5 + 5 * k; W.well_glow.location = (DW - .25, .45, -.95)     # only its light is seen: the torch is in our own hand
    bpy.context.view_layer.update(); C = cam.matrix_world;
    TO.matrix_world = C @ Matrix.Translation((.10 + tr[0] * .3, -.235 + tr[1] * .3, -.60)) @ basis((-.030 + tr[0], .075 + tr[1], -1), (0, 1, 0)).to_4x4(); spot.data.energy = 330 * ease(a, a + 14, f); spot.data.spot_size = math.radians(44)
    x, y = wv[:, 0] - DW, wv[:, 1]; r_ = np.hypot(x, y - .1); z = wv[:, 2] + .012 * np.sin(r_ * 22 - t * 6) * np.exp(-r_ * 1.4) + .004 * np.sin(x * 9 + t * 2) * np.sin(y * 8 - t); water2.data.vertices.foreach_set('co', np.c_[wv[:, :2], z].astype('f').ravel()); water2.data.update()
    setcurve(fhair, fstr(t))
    # she floats face down; just before the scare the head begins to roll over
    q = ease(J - 46, J + 2, f); G.scale = (1.9,) * 3; W.sun.data.energy = .4; G.location = (DW + .02, .12, -1.66 + .24 * ease(a + 20, J, f)); G.rotation_euler = (0, 0, .25 + .05 * math.sin(t)); HD.rotation_euler = (1.0 - 2.2 * q, 0, .1 * math.sin(t * .8)); W.head.hide_render = W.hair.hide_render = False
    for o in W.eyes: o.hide_render = False
    H = HB.copy(); rr = np.linspace(0, 1, NP)[None, :]; H[..., 1] += .7 * smooth(.4, 1, rr); hair.data.update_tag()
    for i in range(NH): hair.data.splines[i].points.foreach_set('co', np.c_[H[i] * HS, np.ones(NP)].astype('f').ravel())
def shot_i(f, a, b):                                    # the jump scare: the lunge from well.py, every frame
    show('ghost', 1); show('lantern', 0); dframe.hide_render = False; W.pose(133 + f - J); house(.0)
def shot_j(f, a, b):                                    # L8: next morning, beside the well
    show('dadi', 1); daytime(True); show('lantern', 0); dframe.hide_render = False; house(.0); t = f / FPS; k = ease(a, b, f); x0, y0 = .10, -2.3; dadi_at((x0, y0, 1.32 + .004 * math.sin(t * 2)), .05)
    for o in flames: o.hide_render = True
    for o in dl: o.data.energy = 0
    s0 = round(49.32 * FPS); tk = env[f] * (f > s0 - 3); up = ease(s0 - 12, s0, f)
    DD.head.rotation_euler = (.30 - .30 * up + .05 * tk, .06 * up, -.35 + .35 * up + .02 * math.sin(t)); DD.look(-.25 + .25 * up, -.18 + .18 * up, .30 + .28 * up - 1.0 * blink(f, a + 26, a + 70, b - 34), .40, -.1 + .5 * up, .02 + .19 * tk)
    for sd in (-1, 1): DD.arm(sd, (sd * 1.05, .25, -1.85), (sd * 1.5, .10, -3.5), (sd * 1.1, -.4, -4.9), (-sd * .2, -.3, -1), (0, -1, .3))
    put(fill, (x0 - 1.1, y0 - 1.3, 1.9), (x0, y0, 1.3), (.80, .88, 1), 22, .9); put(rim, (x0 + 1.0, y0 + .8, 1.9), (x0, y0, 1.35), (1, .78, .55), 16, .5)
    camera(mix((x0 + .02, y0 - 1.60, 1.33), (x0 + .02, y0 - 1.05, 1.35), k), (x0 + .02, y0, mix((1.22,), (1.28,), k)[0]), f, 40, (x0, y0 - .12, 1.33), 2.4)
def shot_k(f, a, b):                                    # L9: then who was inside the house?
    k = ease(a, b, f); q = ws(9, 6); r_ = ease(q - 6, q + 12, f); go = ease(q + 14, b, f); fl_ = 1 + .10 * math.sin(f * .9) - .5 * (f % 23 < 2)
    house(2.0 * fl_ * (1 - .72 * r_)); mother(1, 0, f, .9 - .9 * r_, .30 * r_, .55 * go, r_); show('lantern', 1); llt.data.energy = 4 * (1 - .8 * r_); LAN.rotation_euler = (0, .06 * math.sin(f / 19), 0)
    put(rim, (HX + 1.3, FY - 1.8, 2.4), (HX, FY, 1.3), (.35, .60, 1), 8, .5); camera((HX - .12, FY - 3.5 + 1.0 * k, 1.12), (HX + .01, FY, 1.17 + .05 * k), f, 40, (HX, FY - .1, 1.3), 2.8, 1.4)
E2, F2, G2 = ws(4, 6) - 2, ws(5, 9) - 3, ws(6, 11) - 8
SH = [(0, CUT[1], shot_a), (CUT[1], CUT[2], shot_b), (CUT[2], CUT[3], shot_c), (CUT[3], CUT[4], shot_d), (CUT[4], E2, shot_e1), (E2, CUT[5], shot_e2), (CUT[5], F2, shot_f1), (F2, CUT[6], shot_f2), (CUT[6], G2, shot_g1), (G2, CUT[7], shot_g2), (CUT[7], J, shot_h), (J, J + 30, shot_i), (J + 30, CUT[8], None), (CUT[8], CUT[9], shot_j), (CUT[9], END + 1, shot_k)]
def film(f):
    a, b, fn = next(s_ for s_ in SH if s_[0] <= f < s_[1])
    W.JERK[0] = (env[f] * .8 * math.sin(f * .8)) if fn is shot_d else 0; W.pose(0, f / FPS)
    for g in ('raju', 'dadi', 'mother', 'torch', 'deep', 'ghost'): show(g, 0)
    show('lantern', 1); LAN.location = (HX - .85, FY - .16, 1.62); llt.data.energy = 7; coil.hide_render = beam_o.hide_render = False; spot.data.energy = 0; spot.data.spot_size = math.radians(38); fill.data.energy = rim.data.energy = 0; W.face_light.data.energy = 0; W.well_glow.data.energy = 3; G.scale = (1.12,) * 3
    daytime(False); house(1.0)
    if fn: fn(f, a, b)
if __name__ == '__main__':
    print('SHOTS', [(a, b, fn.__name__ if fn else 'SCARE') for a, b, fn in SH], 'J', J)
    lst = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else [f for f in range(F0, F1 + 1, STEP) if next(s_ for s_ in SH if s_[0] <= f < s_[1])[2]]
    if not os.environ.get('FRAMES'): lst += [f for f in range(J, J + 30) if F0 <= f <= F1 and f % 2 == 1 and (f // 2) % 2 == (F0 // 2) % 2]     # the scare runs at full 30 fps
    run(film, lst)

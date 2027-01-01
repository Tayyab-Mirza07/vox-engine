"""The cast of the cab story (materials + characters); every face and pose is a parameter. Used by scenes.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from toon import *
import random; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; import toon; toon.INK = None
# ---------- colours ----------
WARMK = Vector((-.15, -.80, -.45)).normalized()                    # the phone and the dashboard light the faces from below
SK1 = toon.toon('sana', (.60, .315, .175), key=Vector((-.10, -.85, -.20)).normalized(), sh=(.46, .36, .58), rim=.9); SK2 = toon.toon('driver', (.42, .205, .105), key=Vector((.55, -.70, -.05)).normalized(), sh=(.36, .32, .58), rim=.7)
GH = toon.toon('ghost', (.40, .45, .41), dirt=.62, wet=.35, rough=.45); HA = toon.toon('hair', (.020, .012, .020), rim=.55, rimc=(.35, .45, 1), ao=.2); GHA = toon.toon('ghair', (.010, .012, .014), rough=.55, wet=0, dirt=.5)
KU = toon.toon('kurta', (.50, .035, .085), sh=(.38, .30, .60), rim=.8, key=Vector((-.10, -.85, -.10)).normalized()); DU = toon.toon('dup', (.80, .72, .60), sh=(.45, .42, .68), rim=.8); SH = toon.toon('shirt', (.035, .045, .065), rim=.6, key=Vector((.55, -.7, .1)).normalized()); CAPM = toon.toon('cap', (.28, .10, .05), rim=.6, key=Vector((.55, -.7, .25)).normalized())
SEAT = toon.toon('seat', (.070, .055, .115), rim=.5, ao=.7); SEATB = toon.toon('seatb', (.11, .085, .17), rim=.5, ao=.7); BODY = toon.toon('body', (.050, .042, .080), rim=.35, ao=.7); ROOF = toon.toon('roof', (.115, .090, .150), key=Vector((0, -.3, -.95)).normalized(), rim=.1, ao=.8); GDR = toon.toon('gdress', (.040, .030, .034), dirt=.6, rough=.85); BK = flat('bk', (.0015, .001, .0015)); GREY = toon.toon('stub', (.20, .16, .15), rim=.1)
# ---------- live faces: each group of face parts is built once per value, then only shown or hidden ----------
ACTORS, ARMS, LAMPS = [], [], []
class Actor:
    def __init__(s, kind, root, head, F, groups, **v): s.kind, s.r, s.h, s.F, s.groups, s.v, s.cache, s.now = kind, root, head, F, groups, {}, {}, {}; s.rot, s.loc = tuple(head.rotation_euler), tuple(root.location); s.off = False; ACTORS.append(s); s.set(**v)
    def set(s, **v):
        q = dict(gaze=.07, lid=.16, brow=.006, w=.0015, h=.0022)
        for k, x in v.items(): s.v[k] = tuple(round(y / q[k]) * q[k] for y in x) if k == 'gaze' else round(x / q[k]) * q[k] if k in q else x
        for g, (keys, fn) in s.groups.items():
            key = (g,) + tuple(s.v[k] for k in keys)
            if key not in s.cache: n = len(TRACK); fn(**{k: s.v[k] for k in keys}); s.cache[key] = TRACK[n:]
            if s.now.get(g) != key:
                for o in s.cache.get(s.now.get(g), []): o.hide_render = True
                for o in s.cache[key]: o.hide_render = s.off
                s.now[g] = key
    def parts(s):
        out, todo = [], [s.r]
        while todo: o = todo.pop(); out.append(o); todo += list(o.children)
        return out
    def hide(s, off=True):
        if s.off == off: return
        s.off = off; live = {id(o): k for k, q in s.cache.items() for o in q}
        for o in s.parts(): k = live.get(id(o)) or next((k for k, q in s.cache.items() if o in q), None); o.hide_render = off or (k is not None and s.now[k[0]] != k)
# ---------- the girl: Sana ----------
def arm(r, P, m, skin, fing, R=(.050, .042, .030), spread=.016, L=.055, fr=1., across=(0, 0, 1)):
    ARMS.append(r)
    """sleeve through shoulder, elbow, wrist + a simple hand; fing = direction of the fingers, across = knuckle line"""
    P = [np.array(p, float) for p in P]; a = np.array(P); sdf(lambda Q: su(cap(Q, P[0], P[1], R[0], R[1]), cap(Q, P[1], P[2], R[1], R[2]), .03), a.min(0) - .08, a.max(0) + .08, .0070, m, r, .004)
    f = np.array(fing, float); f /= np.linalg.norm(f); x = np.array(across, float); x /= np.linalg.norm(x); d = P[2] - P[1]; d /= np.linalg.norm(d); g = P[2] + d * .035
    sdf(lambda Q: su(su(cap(Q, P[2] - d * .02, g, .021, .027), np.minimum.reduce([poly(Q, [g + x * (i - 1.5) * spread * .8, g + x * (i - 1.5) * spread + f * L * .6, g + x * (i - 1.5) * spread * 1.15 + f * L * (1.15 if i in (1, 2) else .95)], [.0100 * fr, .0090 * fr, .0068 * fr * fr], .004) for i in range(4)]), .008), poly(Q, [g - x * .02, g - x * .046 + f * .02, g - x * .050 + f * .048], [.011, .0095, .007], .006), .008), g - .12, g + .12, .0026, skin, r, .0026)
PAL = dict(skin=SK1, kurta=KU, dup=DU, hair=HA)
def sana(at, yaw=0., tilt=0., pitch=.03, gaze=(.55, .05), mouth=(.0175, .0125), brow=.024, phone=True, lid=0., smile=False, pal=PAL, iris=(.20, .085, .030), glasses=False, bun=False, hair=True):
    SK1, KU, DU, HA = pal['skin'], pal['kurta'], pal['dup'], pal['hair']
    r = empty(at); h = empty((0, 0, 0), r, (pitch, tilt, yaw)); skull = lambda Q: su(su(ell(Q, (0, .005, .030), (.112, .112, .118)), ell(Q, (0, -.022, -.052), (.083, .078, .078)), .05), ell(Q, (0, -.040, -.112), (.030, .030, .022)), .035)
    sk = lambda Q: su(su(skull(Q), ell(Q, (0, -.118, -.028), (.013, .016, .012)), .018), np.minimum(ell(Q, (.113, .012, -.015), (.014, .024, .032)), ell(Q, (-.113, .012, -.015), (.014, .024, .032))), .008); F = Face(sk, SK1, h)
    for sd in (-1, 1): sdf(lambda Q: ell(Q, (sd * .112, -.004, -.056), (.008, .008, .010)), (sd * .112 - .02, -.03, -.08), (sd * .112 + .02, .02, -.03), .0015, toon.toon('gold', (.9, .55, .10), rim=.5), h, .0016)
    def eyes(gaze, lid): [F.eye(sd * .045, .008, .0270, .0262, gaze=gaze, iris=iris, ir=.58, low=.06, lash=BK, lid=min(lid, .97)) for sd in (-1, 1)]
    def brows(brow): [F.line([(sd * (.020 + .050 * u), .043 + .020 * glasses + .009 * S_(math.pi * u * .9) + brow * .6 * (1 - u)) for u in np.linspace(0, 1, 6)], [.0036, .0052, .0056, .0050, .0040, .0022], BK, .001) for sd in (-1, 1)]
    def lips(w, h, smile):
        if smile and h < .004: F.line([(-.034, -.066), (-.018, -.078), (0, -.082), (.018, -.078), (.034, -.066)], [.0012, .0024, .0027, .0024, .0012], BK)
        elif h < .003: F.line([(-.018, -.080), (0, -.077), (.018, -.080)], [.0010, .0024, .0010], toon.toon('lipl', (.16, .04, .05), rim=0))
        else: F.mouth(.002, -.078, max(w, .006), h)
    act = Actor('sana', r, h, F, dict(eyes=(('gaze', 'lid'), eyes), brows=(('brow',), brows), lips=(('w', 'h', 'smile'), lips)), gaze=gaze, lid=lid, brow=brow, w=mouth[0], h=0 if smile else mouth[1], smile=smile)
    if glasses:
        for sd in (-1, 1): y = F.y(sd * .047, .010) - .028; w = [(sd * .047 + .043 * C_(a), y, .008 + .040 * S_(a)) for a in np.linspace(0, 2 * math.pi, 25)]; sdf(lambda Q: np.minimum.reduce([cap(Q, a, b, .0026) for a, b in zip(w, w[1:])]), (sd * .047 - .06, y - .01, -.05), (sd * .047 + .06, y + .01, .06), .0018, BK, h, 0)
        sdf(lambda Q: cap(Q, (-.006, y, .012), (.006, y, .012), .0026), (-.02, y - .01, 0), (.02, y + .01, .025), .0018, BK, h, 0)
    F.line([(-.009, -.036), (0, -.040), (.009, -.036)], .0014, toon.toon('nose', (.30, .12, .08), rim=0))
    hair = lambda Q: np.maximum(np.maximum(ell(Q, (0, .018, .040), (.126, .124, .130)), -(ell(Q, (.008, -.115, -.022), (.102, .090, .134)))), -.10 - Q[..., 2]); part = lambda Q: su(hair(Q), su(poly(Q, [(.015, -.075, .140), (-.060, -.100, .100), (-.105, -.065, .030), (-.118, -.030, -.050), (-.112, -.020, -.130)], [.016, .022, .018, .014, .006], .02), poly(Q, [(.015, -.075, .140), (.075, -.090, .100), (.112, -.050, .030), (.122, -.015, -.060)], [.016, .020, .017, .008], .02), .02), .012)
    sdf(part, (-.18, -.17, -.16), (.18, .17, .20), .0040, HA, h)
    if bun: sdf(lambda Q: ell(Q, (0, .085, .135), (.060, .055, .052)), (-.08, .01, .07), (.08, .16, .21), .004, HA, h)
    for a, b, ra in () if bun else (((-.085, .05, -.04), (-.105, .02, -.33), .050), ((.085, .06, -.04), (.100, .04, -.30), .045)): sdf(lambda Q: poly(Q, [a, ((a[0] + b[0]) / 2 - .01, a[1], (a[2] + b[2]) / 2), b], [ra, ra * .95, ra * .25], .03) + .004 * np.sin(Q[..., 0] * 130 + Q[..., 2] * 14), (min(a[0], b[0]) - .07, -.06, b[2] - .05), (max(a[0], b[0]) + .07, .13, .03), .0052, HA, h)
    sdf(lambda Q: cap(Q, (0, .02, -.10), (0, .03, -.22), .036, .042), (-.07, -.05, -.27), (.07, .1, -.06), .006, SK1, r)
    sdf(lambda Q: su(su(ell(Q, (0, .05, -.42), (.140, .095, .20)), cap(Q, (-.135, .05, -.285), (.135, .05, -.285), .052), .06), cap(Q, (0, .03, -.22), (0, .04, -.27), .050, .07), .05), (-.24, -.09, -.66), (.24, .18, -.18), .0085, KU, r, .004)
    sdf(lambda Q: su(poly(Q, [(-.125, .10, -.235), (-.085, .005, -.245), (-.020, -.045, -.330), (.06, -.030, -.280), (.125, .035, -.232), (.135, .12, -.235)], [.020, .026, .030, .028, .024, .018], .02), cap(Q, (-.02, -.045, -.33), (-.035, -.065, -.56), .030, .022), .02) + .0030 * np.sin(Q[..., 0] * 90 + Q[..., 2] * 120), (-.19, -.13, -.62), (.19, .17, -.18), .0052, DU, r, .0036)
    if not phone: return r
    sdf(lambda Q: su(cap(Q, (-.165, .03, -.30), (-.190, -.10, -.50), .050, .042), cap(Q, (-.190, -.10, -.50), (-.120, -.205, -.345), .042, .032), .03), (-.26, -.27, -.58), (-.05, .10, -.22), .0070, KU, r, .004)
    hp = np.array((-.108, -.225, -.300)); sdf(lambda Q: su(su(ell(Q, hp, (.032, .020, .036)), cap(Q, hp - (.012, -.012, .05), hp, .020, .026), .02), np.minimum.reduce([cap(Q, hp + (-.030, .0, .012 - .016 * i), hp + (.030, -.024, .020 - .016 * i), .0085) for i in range(4)]), .006), hp - .08, hp + .08, .0026, SK1, r, .0026)
    ph = empty(tuple(hp + (.010, -.008, .040)), r, (-.25, 0, .12)); box((0, 0, 0), (.036, .0055, .070), toon.toon('ph', (.03, .03, .05), rim=.8), .006, ph, .0026, .0035)
    return r
# ---------- the driver ----------
def driver(at, yaw=0., tilt=.05, pitch=0., gaze=(.85, .25), lid=.34, mood='smirk', wheel=True, skin=None, shirt=None, cap_=None, stubble=True):
    SK2, SH, CAPM = skin or globals()['SK2'], shirt or globals()['SH'], cap_ or globals()['CAPM']
    r = empty(at); h = empty((0, 0, 0), r, (pitch, tilt, yaw)); skull = lambda Q: su(su(ell(Q, (0, .01, .030), (.100, .110, .112)), ell(Q, (0, -.018, -.075), (.073, .076, .085)), .05), ell(Q, (0, -.045, -.140), (.034, .030, .026)), .03)
    sk = lambda Q: su(su(skull(Q), cap(Q, (0, -.105, .012), (0, -.135, -.036), .0085, .0165), .016), np.minimum(ell(Q, (.100, .015, -.010), (.015, .026, .036)), ell(Q, (-.100, .015, -.010), (.015, .026, .036))), .008); F = Face(sk, SK2, h)
    for sd in (-1, 1): F.line([(sd * .030, -.022), (sd * .046, -.028), (sd * .060, -.020)], .0013, toon.toon('bag', (.17, .075, .05), rim=0))
    def eyes(gaze, lid, mood): [F.eye(sd * .040, .010, .0215, .0190, gaze=gaze, lid=min(lid, .97), iris=(.05, .03, .02), ir=.46 if mood != 'terror' else .30, tilt=-sd * .18 * (lid < .8), lidm=toon.toon('lid', (.25, .115, .07), rim=.1)) for sd in (-1, 1)]
    def brows(mood): [F.line([(sd * (.014 + .054 * u), (.046 + .018 * u) if mood == 'smirk' else (.058 + .010 * S_(math.pi * u)) if mood in ('kind', 'blank') else (.074 - .022 * u)) for u in np.linspace(0, 1, 5)], [.0062, .0070, .0066, .0050, .0024], BK, .001) for sd in (-1, 1)]
    def lips(w, h, mood):
        if h >= .003: F.mouth(0, -.100, max(w, .008), h)
        elif mood == 'kind': F.line([(-.036, -.084), (-.018, -.096), (0, -.100), (.018, -.096), (.036, -.084)], [.0014, .0024, .0026, .0024, .0014], BK)
        elif mood == 'smirk': F.line([(-.034, -.096), (-.012, -.098), (.014, -.095), (.036, -.084), (.042, -.078)], [.0016, .0024, .0026, .0022, .0012], BK, .0)
        else: F.line([(-.030, -.097), (0, -.096), (.030, -.097)], [.0014, .0025, .0014], BK, .0)
    act = Actor('driver', r, h, F, dict(eyes=(('gaze', 'lid', 'mood'), eyes), brows=(('mood',), brows), lips=(('w', 'h', 'mood'), lips)), gaze=gaze, lid=lid, mood=mood, w=.026, h=.024 if mood == 'terror' else 0)
    for x in np.linspace(-.060, .060, 13) if stubble else ():
        for z in np.linspace(-.150, -.066, 8):
            X, Z = x + random.uniform(-.004, .004), z + random.uniform(-.005, .005)
            if abs(X) < .045 and (-.130 if mood == 'terror' else -.110) < Z < -.070 or skull(np.array((X, -.02, Z))) > -.006: continue
            F.line([(X, Z), (X + .0006, Z - .0052)], .0009, flat('st', (.055, .030, .025)), .0, .0011)
    F.line([(-.046, -.060), (-.024, -.050), (0, -.055), (.024, -.050), (.046, -.060)], [.0030, .0074, .0068, .0074, .0030], BK, .002)
    sdf(lambda Q: su(np.maximum(ell(Q, (0, .015, .050), (.114, .124, .116)), .058 - Q[..., 2] - .15 * Q[..., 1]), np.maximum(np.abs(ell(Q, (0, .012, .055), (.116, .126, .5))) - .007, np.abs(Q[..., 2] - .066 + .15 * (Q[..., 1])) - .019), .004), (-.15, -.16, .02), (.15, .17, .20), .0040, CAPM, h)
    sdf(lambda Q: cap(Q, (0, .03, -.12), (0, .04, -.25), .045, .052), (-.08, -.05, -.31), (.08, .12, -.07), .006, SK2, r)
    sdf(lambda Q: su(su(ell(Q, (0, .06, -.48), (.185, .125, .24)), cap(Q, (-.17, .06, -.315), (.17, .06, -.315), .066), .06), cap(Q, (0, .03, -.27), (0, .03, -.31), .080, .085), .01), (-.30, -.14, -.76), (.30, .22, -.20), .0090, SH, r, .0045)
    if not wheel: return r
    for sd in (-1, 1): sdf(lambda Q: su(cap(Q, (sd * .205, .05, -.33), (sd * .235, -.09, -.57), .062, .050), cap(Q, (sd * .235, -.09, -.57), (sd * .13, -.27, -.50), .048, .036), .03), (min(sd * .1, sd * .33), -.34, -.68), (max(sd * .1, sd * .33), .15, -.24), .0085, SH, r, .0045); g = np.array((sd * .125, -.30, -.475)); sdf(lambda Q: su(ell(Q, g, (.036, .030, .034)), np.minimum.reduce([cap(Q, g + (sd * .01, -.030, .022 - .015 * i), g + (-sd * .025, -.036, .022 - .015 * i), .0105) for i in range(4)]), .008), g - .075, g + .075, .0030, SK2, r, .003)
    w = [(.185 * C_(a), -.345 - .055 * S_(a), -.515 + .150 * S_(a)) for a in np.linspace(0, 2 * math.pi, 41)]; sdf(lambda Q: np.minimum.reduce([cap(Q, a, b, .0135) for a, b in zip(w, w[1:])]), (-.22, -.44, -.70), (.22, -.26, -.34), .0055, BODY, r, .004)
    return r
# ---------- the girl nobody sees ----------
def ghost(at, yaw=0., tilt=.1, pitch=.07, face='hidden', gaze=(-.55, 0), hand=True):
    op = face != 'hidden'
    r = empty(at); h = empty((0, 0, 0), r, (pitch, tilt, yaw)); sc_ = face == 'scare'; skull = lambda Q: su(su(ell(Q, (0, .005, .032), (.100, .106, .118)), ell(Q, (0, -.018, -.066 - .030 * sc_), (.064, .072, .092 + .030 * sc_)), .05), ell(Q, (0, -.040, -.132 - .062 * sc_), (.024, .027, .022)), .03); F = Face(lambda Q: su(skull(Q), ell(Q, (0, -.098, -.026), (.011, .012, .012)), .016), GH, h)
    sk_ = next(o for o in TRACK[::-1] if o.data.materials and o.data.materials[0] == GH and o.parent == h); V = np.empty(len(sk_.data.vertices) * 3, 'f4'); sk_.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); A_ = np.ones(len(V))
    for sd in (-1, 1): q = np.hypot((V[:, 0] - sd * .041) / .046, (V[:, 2] + .002) / .050); A_ *= np.where(V[:, 1] < 0, 1 - (.93 if face != 'kind' else .50) * np.clip(1.15 - q, 0, 1) ** .55 * (q < 1.15), 1)
    A_ *= np.where(V[:, 1] < 0, 1 - .45 * np.exp(-((np.abs(V[:, 0]) - .055) / .016) ** 2 - ((V[:, 2] + .070) / .035) ** 2), 1); at_ = sk_.data.attributes.new('soc', 'FLOAT', 'POINT'); at_.data.foreach_set('value', (1 - A_).astype('f4'))      # darkness, so that a hand without this attribute stays pale
    if 'soc' not in GH.node_tree.nodes:
        n, l = GH.node_tree.nodes, GH.node_tree.links; t = n.new('ShaderNodeAttribute'); t.name = 'soc'; t.attribute_name = 'soc'; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); c0 = b.inputs['Base Color'].links[0].from_socket; i_ = n.new('ShaderNodeMath'); i_.operation = 'SUBTRACT'; i_.inputs[0].default_value = 1; l.new(t.outputs['Fac'], i_.inputs[1]); x = n.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; l.new(c0, x.inputs[0]); l.new(i_.outputs[0], x.inputs['Scale']); l.new(x.outputs[0], b.inputs['Base Color'])
    SOC = toon.toon('soc', (.030, .028, .034), dirt=.3); VN = toon.toon('vein', (.10, .12, .15), dirt=0); k_ = face == 'kind'
    for sd in (-1, 1) if op else (-1,):
        0 and [F.patch(sd * .041, -.002, a, a * 1.04, toon.toon(f'so{a}', tuple(np.array((.40, .45, .41)) * q), dirt=.3), .0008 + .0003 * n_) for n_, (a, q) in enumerate(((.043, .62), (.039, .36), (.035, .17), (.031, .07)) if not k_ else ((.033, .55),))]
        for P in ([(.066, .034), (.074, .052), (.070, .070)], [(.060, -.034), (.066, -.056), (.058, -.078), (.062, -.092)], [(.022, .050), (.028, .070), (.022, .086)], [(.052, -.058), (.044, -.070)]): F.line([(sd * x, z) for x, z in P], [.0016, .0013, .0009, .0005][:len(P)], VN, -.0006)
    if sc_: F.mouth(0, -.124, .033, .064, dead=True); [F.line([(sd * .034, -.100), (sd * .050, -.078), (sd * .058, -.060)], [.0034, .0024, .0006], lit('cut', (.10, .008, .012), .3, .5), -.0004) for sd in (-1, 1)]
    elif not k_: F.line([(-.046, -.066), (-.030, -.084), (0, -.090), (.030, -.084), (.046, -.066)], [.0008, .0024, .0028, .0024, .0008], lit('gl', (.05, .012, .018)))
    def eyes(gaze, lid):
        for sd in (-1, 1) if op else (-1,): F.eye(sd * .041, .002, .0225, .0205 if not sc_ else .0250, gaze=gaze, iris=(.55, .62, .60), ir=.52 if not sc_ else .24, white=(.72, .74, .68) if not sc_ else (.012, .010, .012), pu=.34, lid=min(lid, .97), lidm=SOC, hl=.8 if not sc_ else 0)
    def lips(w, h):
        if not k_: return
        if h < .003: F.line([(-.024, -.090), (-.008, -.088), (.008, -.087), (.024, -.092)], [.0012, .0026, .0026, .0012], lit('gl', (.07, .035, .05)))
        else: F.mouth(0, -.090, max(w, .008), h)
    act = Actor('ghost', r, h, F, dict(eyes=(('gaze', 'lid'), eyes), lips=(('w', 'h'), lips)), gaze=gaze, lid=.16 if not sc_ else 0, w=.01, h=0)
    top = lambda Q: np.maximum(np.maximum(ell(Q, (0, .018, .040), (.122, .126, .130)), -(ell(Q, (0, -.125, -.040), (.098, .100, .150)) if op else ell(Q, (-.030, -.125, -.050), (.062, .100, .150)))), -.12 - Q[..., 2]); sdf(top, (-.16, -.15, -.15), (.16, .17, .20), .0042, GHA, h)
    R = random.Random(7)       # wet strands: a curtain over her face with a gap at one eye
    for i in range(64):
        u = (i + R.uniform(-.3, .3)) / 63; x0 = -.112 + .224 * u; gap = -.082 < x0 < -.004; 
        if gap and i % 4: continue
        if op and abs(x0) < (.072 if face == 'kind' else .066): continue
        if op: gap = False
        L = R.uniform(.30, .52) if not gap else R.uniform(.10, .16); y0 = F.y(x0 * .85, .02) if abs(x0) < .09 else -.05; P = [(x0 * .35, -.045, .158), (x0 * .85, y0 - .014, .085 + R.uniform(-.022, .022)), (x0 * 1.02 + R.uniform(-.004, .004), y0 - .016, -.01 + R.uniform(-.035, .035)), (x0 * (1.05 + R.uniform(-.1, .1)), y0 - .010, -.12 + R.uniform(-.05, .05)), (x0 * 1.05 + R.uniform(-.012, .012), y0 + .005, -.02 - L)]; w = R.uniform(.0030, .0060); a = np.array(P); sdf(lambda Q: poly(Q, P, [w * .8, w, w, w * .7, .0010], .01), a.min(0) - .012, a.max(0) + .012, .0026, GHA, h, .0006)
    for sd in (-1, 1): sdf(lambda Q: poly(Q, [(sd * .095, .03, .02), (sd * .118, .02, -.16), (sd * .105, .0, -.50)], [.045, .042, .008], .03) + .0035 * np.sin(Q[..., 0] * 170), (sd * .11 - .07, -.06, -.54), (sd * .11 + .07, .10, .08), .0055, GHA, h)
    sdf(lambda Q: su(su(ell(Q, (0, .05, -.44), (.125, .085, .22)), cap(Q, (-.120, .05, -.300), (.120, .05, -.300), .044), .05), cap(Q, (0, .03, -.12), (0, .04, -.27), .030, .05), .05), (-.22, -.08, -.70), (.22, .17, -.07), .0085, GDR, r, .004)
    sdf(lambda Q: np.maximum(np.abs(cap(Q, (0, .035, -.215), (0, .045, -.31), .060, .100)) - .007, np.abs(Q[..., 2] + .262 + .010 * np.sin(Q[..., 0] * 90)) - .046), (-.13, -.08, -.33), (.13, .17, -.19), .0055, toon.toon('coll', (.095, .080, .075), dirt=.7), r, .003)
    sdf(lambda Q: poly(Q, [(-.125, .10, -.270), (-.085, .0, -.290), (.0, -.045, -.345), (.085, .0, -.290), (.125, .10, -.270)], [.024, .030, .036, .030, .024], .02) + .0045 * np.sin(Q[..., 0] * 95 + Q[..., 2] * 130), (-.20, -.12, -.42), (.20, .16, -.20), .0060, toon.toon('shawl', (.085, .070, .066), dirt=.75), r, .003)
    if not hand: return r
    sdf(lambda Q: su(cap(Q, (-.150, .03, -.32), (-.160, -.07, -.53), .036, .028), cap(Q, (-.160, -.07, -.53), (-.235, -.150, -.50), .026, .018), .02), (-.30, -.20, -.59), (-.09, .09, -.26), .0060, GDR, r, .003)
    g = np.array((-.262, -.165, -.492)); sdf(lambda Q: su(ell(Q, g, (.026, .024, .014)), np.minimum.reduce([poly(Q, [g, g + (-.030, -.016 + .012 * i, .006), g + (-.062, -.026 + .018 * i, -.012)], [.0075, .0066, .0030], .004) for i in range(4)]), .006), g - .09, g + .05, .0026, GH, r, .0022)
    return r

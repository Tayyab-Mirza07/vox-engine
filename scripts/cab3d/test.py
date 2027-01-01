"""Cab test picture: blender-env/bin/python scripts/cab3d/test.py OUT.png [percent] [samples]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from toon import *
import random; random.seed(4); OUT = sys.argv[1]; PC = int(sys.argv[2]) if len(sys.argv) > 2 else 50; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 12
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; import toon; toon.INK = None
# ---------- colours ----------
WARMK = Vector((-.15, -.80, -.45)).normalized()                    # the phone and the dashboard light the faces from below
SK1 = toon.toon('sana', (.60, .315, .175), key=Vector((-.10, -.85, -.20)).normalized(), sh=(.46, .36, .58), rim=.9); SK2 = toon.toon('driver', (.42, .205, .105), key=Vector((.55, -.70, -.05)).normalized(), sh=(.36, .32, .58), rim=.7)
GH = toon.toon('ghost', (.34, .47, .50), key=Vector((.55, -.6, .55)).normalized(), sh=(.30, .40, .62), rim=1.3, rimc=(.3, .8, 1), tint=(.9, 1, 1.05)); HA = toon.toon('hair', (.020, .012, .020), rim=.55, rimc=(.35, .45, 1), ao=.2); GHA = toon.toon('ghair', (.010, .016, .026), rim=.45, rimc=(.25, .75, 1), ao=.2, rd=Vector((.90, -.1, .35)).normalized())
KU = toon.toon('kurta', (.50, .035, .085), sh=(.38, .30, .60), rim=.8, key=Vector((-.10, -.85, -.10)).normalized()); DU = toon.toon('dup', (.80, .72, .60), sh=(.45, .42, .68), rim=.8); SH = toon.toon('shirt', (.16, .19, .13), rim=.6, key=Vector((.55, -.7, .1)).normalized()); CAPM = toon.toon('cap', (.28, .10, .05), rim=.6, key=Vector((.55, -.7, .25)).normalized())
SEAT = toon.toon('seat', (.070, .055, .115), rim=.5, ao=.7); SEATB = toon.toon('seatb', (.11, .085, .17), rim=.5, ao=.7); BODY = toon.toon('body', (.050, .042, .080), rim=.35, ao=.7); ROOF = toon.toon('roof', (.115, .090, .150), key=Vector((0, -.3, -.95)).normalized(), rim=.1, ao=.8); GDR = toon.toon('gdress', (.16, .24, .25), sh=(.35, .42, .62), rim=1.2, rimc=(.3, .8, 1)); BK = flat('bk', (.012, .008, .016)); GREY = toon.toon('stub', (.20, .16, .15), rim=.1)
# ---------- the girl: Sana ----------
def sana(at, yaw=0., tilt=0.):
    r = empty(at); h = empty((0, 0, 0), r, (.03, tilt, yaw)); skull = lambda Q: su(su(ell(Q, (0, .005, .030), (.112, .112, .118)), ell(Q, (0, -.022, -.052), (.083, .078, .078)), .05), ell(Q, (0, -.040, -.112), (.030, .030, .022)), .035)
    sk = lambda Q: su(su(skull(Q), ell(Q, (0, -.118, -.028), (.013, .016, .012)), .018), np.minimum(ell(Q, (.113, .012, -.015), (.014, .024, .032)), ell(Q, (-.113, .012, -.015), (.014, .024, .032))), .008); F = Face(sk, SK1, h)
    for sd in (-1, 1):
        F.eye(sd * .047, .010, .0345, .0400, gaze=(.55, .05), iris=(.20, .085, .030), ir=.56, lash=BK); F.line([(sd * (.020 + .050 * u), .058 + .012 * S_(math.pi * u * .9) + .024 * (1 - u)) for u in np.linspace(0, 1, 6)], [.0036, .0052, .0056, .0050, .0040, .0022], BK, .001); sdf(lambda Q: ell(Q, (sd * .112, -.004, -.056), (.008, .008, .010)), (sd * .112 - .02, -.03, -.08), (sd * .112 + .02, .02, -.03), .0015, toon.toon('gold', (.9, .55, .10), rim=.5), h, .0016)
    F.mouth(.002, -.078, .0175, .0125); F.line([(-.009, -.036), (0, -.040), (.009, -.036)], .0014, toon.toon('nose', (.30, .12, .08), rim=0))
    hair = lambda Q: np.maximum(np.maximum(ell(Q, (0, .018, .040), (.126, .124, .130)), -(ell(Q, (.008, -.115, -.022), (.102, .090, .134)))), -.10 - Q[..., 2]); part = lambda Q: su(hair(Q), su(poly(Q, [(.015, -.075, .140), (-.060, -.100, .100), (-.105, -.065, .030), (-.118, -.030, -.050), (-.112, -.020, -.130)], [.016, .022, .018, .014, .006], .02), poly(Q, [(.015, -.075, .140), (.075, -.090, .100), (.112, -.050, .030), (.122, -.015, -.060)], [.016, .020, .017, .008], .02), .02), .012)
    sdf(part, (-.18, -.17, -.16), (.18, .17, .20), .0040, HA, h)
    for a, b, ra in (((-.085, .05, -.04), (-.105, .02, -.33), .050), ((.085, .06, -.04), (.100, .04, -.30), .045)): sdf(lambda Q: poly(Q, [a, ((a[0] + b[0]) / 2 - .01, a[1], (a[2] + b[2]) / 2), b], [ra, ra * .95, ra * .25], .03) + .004 * np.sin(Q[..., 0] * 130 + Q[..., 2] * 14), (min(a[0], b[0]) - .07, -.06, b[2] - .05), (max(a[0], b[0]) + .07, .13, .03), .0052, HA, h)
    sdf(lambda Q: cap(Q, (0, .02, -.10), (0, .03, -.22), .036, .042), (-.07, -.05, -.27), (.07, .1, -.06), .006, SK1, r)
    sdf(lambda Q: su(su(ell(Q, (0, .05, -.42), (.140, .095, .20)), cap(Q, (-.135, .05, -.285), (.135, .05, -.285), .052), .06), cap(Q, (0, .03, -.22), (0, .04, -.27), .050, .07), .05), (-.24, -.09, -.66), (.24, .18, -.18), .0085, KU, r, .004)
    sdf(lambda Q: su(poly(Q, [(-.125, .10, -.235), (-.085, .005, -.245), (-.020, -.045, -.330), (.06, -.030, -.280), (.125, .035, -.232), (.135, .12, -.235)], [.020, .026, .030, .028, .024, .018], .02), cap(Q, (-.02, -.045, -.33), (-.035, -.065, -.56), .030, .022), .02) + .0030 * np.sin(Q[..., 0] * 90 + Q[..., 2] * 120), (-.19, -.13, -.62), (.19, .17, -.18), .0052, DU, r, .0036)
    # the arm with the phone
    sdf(lambda Q: su(cap(Q, (-.165, .03, -.30), (-.190, -.10, -.50), .050, .042), cap(Q, (-.190, -.10, -.50), (-.120, -.205, -.345), .042, .032), .03), (-.26, -.27, -.58), (-.05, .10, -.22), .0070, KU, r, .004)
    hp = np.array((-.108, -.225, -.300)); sdf(lambda Q: su(su(ell(Q, hp, (.032, .020, .036)), cap(Q, hp - (.012, -.012, .05), hp, .020, .026), .02), np.minimum.reduce([cap(Q, hp + (-.030, .0, .012 - .016 * i), hp + (.030, -.024, .020 - .016 * i), .0085) for i in range(4)]), .006), hp - .08, hp + .08, .0026, SK1, r, .0026)
    ph = empty(tuple(hp + (.010, -.008, .040)), r, (-.25, 0, .12)); box((0, 0, 0), (.036, .0055, .070), toon.toon('ph', (.03, .03, .05), rim=.8), .006, ph, .0026, .0035)
    return r
# ---------- the driver ----------
def driver(at, yaw=0.):
    r = empty(at); h = empty((0, 0, 0), r, (0, .05, yaw)); skull = lambda Q: su(su(ell(Q, (0, .01, .030), (.100, .110, .112)), ell(Q, (0, -.018, -.075), (.073, .076, .085)), .05), ell(Q, (0, -.045, -.140), (.034, .030, .026)), .03)
    sk = lambda Q: su(su(skull(Q), cap(Q, (0, -.105, .012), (0, -.135, -.036), .0085, .0165), .016), np.minimum(ell(Q, (.100, .015, -.010), (.015, .026, .036)), ell(Q, (-.100, .015, -.010), (.015, .026, .036))), .008); F = Face(sk, SK2, h)
    for sd in (-1, 1): F.eye(sd * .042, .012, .0260, .0270, gaze=(.85, .25), lid=.34, iris=(.05, .03, .02), ir=.46, tilt=-sd * .18, lidm=toon.toon('lid', (.25, .115, .07), rim=.1)); F.line([(sd * (.014 + .054 * u), .046 + .018 * u) for u in np.linspace(0, 1, 5)], [.0062, .0070, .0066, .0050, .0024], BK, .001); F.line([(sd * .030, -.022), (sd * .046, -.028), (sd * .060, -.020)], .0013, toon.toon('bag', (.17, .075, .05), rim=0))
    F.line([(-.034, -.096), (-.012, -.098), (.014, -.095), (.036, -.084), (.042, -.078)], [.0016, .0024, .0026, .0022, .0012], BK, .0); 
    for x in np.linspace(-.060, .060, 13):
        for z in np.linspace(-.150, -.066, 8):
            X, Z = x + random.uniform(-.004, .004), z + random.uniform(-.005, .005)
            if abs(X) < .045 and -.110 < Z < -.070 or skull(np.array((X, -.02, Z))) > -.006: continue
            F.line([(X, Z), (X + .0006, Z - .0052)], .0009, flat('st', (.055, .030, .025)), .0, .0011)
    F.line([(-.046, -.060), (-.024, -.050), (0, -.055), (.024, -.050), (.046, -.060)], [.0030, .0074, .0068, .0074, .0030], BK, .002)
    sdf(lambda Q: su(np.maximum(ell(Q, (0, .015, .050), (.114, .124, .116)), .058 - Q[..., 2] - .15 * Q[..., 1]), np.maximum(np.abs(ell(Q, (0, .012, .055), (.116, .126, .5))) - .007, np.abs(Q[..., 2] - .066 + .15 * (Q[..., 1])) - .019), .004), (-.15, -.16, .02), (.15, .17, .20), .0040, CAPM, h)
    sdf(lambda Q: cap(Q, (0, .03, -.12), (0, .04, -.25), .045, .052), (-.08, -.05, -.31), (.08, .12, -.07), .006, SK2, r)
    sdf(lambda Q: su(su(ell(Q, (0, .06, -.48), (.185, .125, .24)), cap(Q, (-.17, .06, -.315), (.17, .06, -.315), .066), .06), cap(Q, (0, .03, -.27), (0, .03, -.31), .080, .085), .01), (-.30, -.14, -.76), (.30, .22, -.20), .0090, SH, r, .0045)
    for sd in (-1, 1): sdf(lambda Q: su(cap(Q, (sd * .205, .05, -.33), (sd * .235, -.09, -.57), .062, .050), cap(Q, (sd * .235, -.09, -.57), (sd * .13, -.27, -.50), .048, .036), .03), (min(sd * .1, sd * .33), -.34, -.68), (max(sd * .1, sd * .33), .15, -.24), .0085, SH, r, .0045); g = np.array((sd * .125, -.30, -.475)); sdf(lambda Q: su(ell(Q, g, (.036, .030, .034)), np.minimum.reduce([cap(Q, g + (sd * .01, -.030, .022 - .015 * i), g + (-sd * .025, -.036, .022 - .015 * i), .0105) for i in range(4)]), .008), g - .075, g + .075, .0030, SK2, r, .003)
    w = [(.185 * C_(a), -.345 - .055 * S_(a), -.515 + .150 * S_(a)) for a in np.linspace(0, 2 * math.pi, 41)]; sdf(lambda Q: np.minimum.reduce([cap(Q, a, b, .0135) for a, b in zip(w, w[1:])]), (-.22, -.44, -.70), (.22, -.26, -.34), .0055, BODY, r, .004)
    return r
# ---------- the girl nobody sees ----------
def ghost(at, yaw=0., tilt=.1):
    r = empty(at); h = empty((0, 0, 0), r, (.07, tilt, yaw)); skull = lambda Q: su(su(ell(Q, (0, .005, .030), (.106, .108, .116)), ell(Q, (0, -.020, -.058), (.074, .074, .082)), .05), ell(Q, (0, -.040, -.118), (.026, .028, .022)), .03); F = Face(lambda Q: su(skull(Q), ell(Q, (0, -.098, -.026), (.011, .012, .012)), .016), GH, h)
    for sd in (-1,): F.eye(sd * .045, .008, .0330, .0360, gaze=(-.55, 0), iris=(.55, .75, .80), ir=.50, white=(.86, .93, .95), pu=.42, low=.0); F.line([(sd * .016, -.040), (sd * .040, -.050), (sd * .064, -.036)], .0032, toon.toon('gbag', (.10, .15, .20), rim=0))
    F.line([(-.020, -.090), (0, -.086), (.020, -.090)], .0022, BK)
    top = lambda Q: np.maximum(np.maximum(ell(Q, (0, .018, .040), (.122, .126, .130)), -(ell(Q, (-.030, -.125, -.050), (.062, .100, .150)))), -.12 - Q[..., 2]); sdf(top, (-.16, -.15, -.15), (.16, .17, .20), .0042, GHA, h)
    R = random.Random(7)       # wet strands: a curtain over her face with a gap at one eye
    for i in range(30):
        u = i / 29; x0 = -.112 + .224 * u; gap = -.082 < x0 < -.004; 
        if gap and i % 4: continue
        L = R.uniform(.30, .52) if not gap else R.uniform(.10, .16); y0 = F.y(x0 * .85, .02) if abs(x0) < .09 else -.05; P = [(x0 * .35, -.045, .158), (x0 * .85, y0 - .014, .085), (x0 * 1.02, y0 - .016, -.01), (x0 * (1.05 + R.uniform(-.1, .1)), y0 - .010, -.12), (x0 * 1.05 + R.uniform(-.012, .012), y0 + .005, -.02 - L)]; w = R.uniform(.0065, .0105); a = np.array(P); sdf(lambda Q: poly(Q, P, [w * .7, w, w, w * .8, .0012], .01), a.min(0) - .016, a.max(0) + .016, .0032, GHA, h, .0014)
    for sd in (-1, 1): sdf(lambda Q: poly(Q, [(sd * .095, .03, .02), (sd * .118, .02, -.16), (sd * .105, .0, -.50)], [.045, .042, .008], .03) + .0035 * np.sin(Q[..., 0] * 170), (sd * .11 - .07, -.06, -.54), (sd * .11 + .07, .10, .08), .0055, GHA, h)
    sdf(lambda Q: su(su(ell(Q, (0, .05, -.44), (.125, .085, .22)), cap(Q, (-.120, .05, -.300), (.120, .05, -.300), .044), .05), cap(Q, (0, .03, -.12), (0, .04, -.27), .030, .05), .05), (-.22, -.08, -.70), (.22, .17, -.07), .0085, GDR, r, .004)
    # her hand, reaching along the seat
    sdf(lambda Q: su(cap(Q, (-.150, .03, -.32), (-.160, -.07, -.53), .036, .028), cap(Q, (-.160, -.07, -.53), (-.235, -.150, -.50), .026, .018), .02), (-.30, -.20, -.59), (-.09, .09, -.26), .0060, GDR, r, .003)
    g = np.array((-.262, -.165, -.492)); sdf(lambda Q: su(ell(Q, g, (.026, .024, .014)), np.minimum.reduce([poly(Q, [g, g + (-.030, -.016 + .012 * i, .006), g + (-.062, -.026 + .018 * i, -.012)], [.0075, .0066, .0030], .004) for i in range(4)]), .006), g - .09, g + .05, .0026, GH, r, .0022)
    return r
sana((.045, .0, 1.06), yaw=-.16, tilt=-.05); ghost((.325, .03, 1.07), yaw=-.30, tilt=-.10); driver((-.285, -.83, .985), yaw=.16)
box((0, -.05, .36), (.72, .30, .12), SEATB, .07, line=.006, res=.014)
for x, m in ((.035, KU), (.335, GDR)): sdf(lambda Q: su(rbox(Q, (x, -.14, .53), (.150, .26, .075), .07), ell(Q, (x, .05, .60), (.150, .12, .14)), .08), (x - .20, -.44, .40), (x + .20, .22, .78), .0095, m, None, .004)
# ---------- the car ----------
box((0, .30, .72), (.72, .13, .36), SEAT, .07, line=.006, res=.014); [box((x, .245, .74), (.215, .11, .30), SEATB, .06, line=.005, res=.011) for x in (-.46, -.01, .44)]; [box((x, .30, 1.13), (.135, .055, .075), SEATB, .04, line=.005, res=.008) for x in (-.46, .44)]
box((-.285, -.62, .72), (.235, .07, .36), SEAT, .06, line=.006, res=.011); box((-.285, -.60, 1.125), (.125, .05, .075), SEATB, .04, line=.005, res=.008); box((.52, -.62, .60), (.235, .07, .30), SEAT, .06, line=.006, res=.011)
sdf(lambda Q: np.maximum(np.maximum(rbox(Q, (0, -.2, .90), (.94, 1.25, .60), .20), -rbox(Q, (0, -.35, .88), (.86, 1.30, .54), .17)), -np.minimum(np.minimum(rbox(Q, (0, 1.0, 1.245), (.56, .45, .125), .06), rbox(Q, (.9, -.02, 1.22), (.3, .36, .15), .05)), np.minimum(rbox(Q, (-.9, -.02, 1.22), (.3, .36, .15), .05), np.minimum(rbox(Q, (-.9, -.90, 1.22), (.3, .40, .15), .05), rbox(Q, (.9, -.90, 1.22), (.3, .40, .15), .05))))), (-1, -1.28, .24), (1, 1.12, 1.56), .016, ROOF, None, .007)
# ---------- the night street ----------
def street(y, sgn=0):
    quad([(-4, y + 4, -1), (4, y + 4, -1), (4, y + 4, 4), (-4, y + 4, 4)], flat('sky', (.012, .016, .055)))
street(1.5); cols = [(1, .55, .15), (1, .75, .35), (.95, .15, .12), (.25, .55, 1), (.9, .25, .6), (.3, .9, .7)]
for i in range(90):
    x, z, y = random.uniform(-2.6, 2.6), random.uniform(.75, 2.1), random.uniform(3.2, 5); c = random.choice(cols); dot2((x, y, z), random.uniform(.030, .085), flat(f'b{i}', tuple(np.array(c) * random.uniform(.25, .85))))
for i in range(13): x = -2.4 + i * .4 + random.uniform(-.1, .1); w, h = random.uniform(.15, .30), random.uniform(.9, 1.9); quad([(x - w, 5.2, -1), (x + w, 5.2, -1), (x + w, 5.2, h), (x - w, 5.2, h)], flat(f'h{i}', tuple(np.array((.030, .030, .085)) * random.uniform(.6, 1.3)))); [quad([(x + a, 5.1, b), (x + a + .05, 5.1, b), (x + a + .05, 5.1, b + .07), (x + a, 5.1, b + .07)], flag) for a in np.arange(-w + .04, w - .08, .10) for b in np.arange(.8, h - .1, .15) if random.random() < .35 for flag in (flat('win', (.75, .48, .16)),)]
for x in (-1.9, 1.9):
    for i in range(16): y = random.uniform(-2, 1.2); z = random.uniform(1.06, 1.42); c = random.choice(cols); q = 1 if x > 0 else -1; me = bpy.data.meshes.new('s'); a = np.linspace(0, 2 * math.pi, 20, endpoint=False); rr = random.uniform(.03, .08); me.from_pydata([(x, y + rr * C_(t), z + rr * S_(t)) for t in a], [], [tuple(range(20))]); me.materials.append(flat(f's{i}', tuple(np.array(c) * .5))); bpy.context.scene.collection.objects.link(bpy.data.objects.new('s', me))
    quad([(x * 1.2, -4, 0), (x * 1.2, 3, 0), (x * 1.2, 3, 3), (x * 1.2, -4, 3)], flat('side', (.014, .018, .060)))
# ---------- camera ----------
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (-.075, -2.12, 1.14); cam.rotation_euler = (Vector((-.035, 0, 1.03)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36; cd.lens = 45; cd.clip_start = .01
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.01, .012, .03, 1)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = False; c.max_bounces = 2; c.transparent_max_bounces = 40; c.use_adaptive_sampling = False; c.pixel_filter_type = 'BLACKMAN_HARRIS'; c.filter_width = 1.4
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PC; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = OUT
import time; t = time.time(); bpy.ops.render.render(write_still=True); print('render', round(time.time() - t, 1))

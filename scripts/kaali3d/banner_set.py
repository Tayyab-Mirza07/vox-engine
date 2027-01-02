# banner set, run by brand.py in 'banner' mode: the lantern on a village path at night. Everything important sits in the
# middle strip (YouTube safe area 1546x423 of 2560x1440); 1 unit = 123 px at the lantern's distance when WIDTH = 2560.
FOGC = (.018, .045, .072)
def fog(m, near, far, most=.94):
    n, l = m.node_tree.nodes, m.node_tree.links; o = [q for q in n if q.type == 'OUTPUT_MATERIAL'][0]; s = o.inputs[0].links[0].from_socket
    c = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = near; mr.inputs['From Max'].default_value = far; mr.inputs['To Max'].default_value = most
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*FOGC, 1); mx = n.new('ShaderNodeMixShader')
    l.new(c.outputs['View Distance'], mr.inputs['Value']); l.new(mr.outputs[0], mx.inputs[0]); l.new(s, mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); return m
world.node_tree.nodes['Background'].inputs[0].default_value = (.006, .014, .024, 1)
MUD = fog(mat('mud', (.020, .015, .011), (.055, .040, .028), .97, 0, 2.6, 1), 24, 58)
DARK = fog(mat('dark', (.010, .009, .009), (.03, .024, .02), .95, 0, 3, .8), 22, 62)
GRASS = fog(mat('grass', (.030, .040, .014), (.075, .060, .022), .8, 0, 3, 0), 24, 58)
LX = -5.0; L.location = (LX, 0, 0); L.rotation_euler = (0, 0, -.06)
# ground: a worn path between grassy banks
nx, ny = 260, 200; X, Y = np.meshgrid(np.linspace(-34, 34, nx), np.linspace(-19, 48, ny))
def ground(x, y):
    z = sum(a * np.sin(x * p + s) * np.sin(y * q + t) for a, p, q, s, t in [(.16, .35, .4, 1, 2), (.07, 1.1, .9, 0, 1), (.03, 2.7, 2.3, 2, 0), (.014, 6, 5, 1, 1)])
    flat = np.exp(-((x - LX) ** 2 + y ** 2) / 3.0); return (z - .05) * (1 - flat) + .02 * (y > 8) * (y - 8) - .012 * flat
Z = ground(X, Y)
obj('ground', np.c_[X.ravel(), Y.ravel(), Z.ravel()], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], MUD)
st, ra = [], []
for _ in range(15000):
    x, y = rng.uniform(-20, 20), rng.uniform(-13, 14)
    if abs(x - LX) < 1.0 and abs(y) < 1.1 or rng.random() < .75 * math.exp(-((x - LX - 1 - .25 * y) / 2.4) ** 2): continue
    hh = rng.uniform(.16, .58) * (1.25 if y > 0 else .9); b = rng.normal(0, .22, 2); z0 = float(ground(np.array(x), np.array(y)))
    st.append([(x + b[0] * t * t, y + b[1] * t * t, z0 - .03 + hh * t) for t in (0, .35, .7, 1)]); ra.append([.013, .011, .007, .002])
tube('grass', st, ra, GRASS, res=0)
# bare trees
def tree(x, y, size, lean, seed):
    R = random.Random(seed); S_, R_ = [], []
    def grow(p, d, ln_, r, k):
        pts, rr = [p.copy()], [r]
        for i in range(6):
            d = d + np.array([R.gauss(0, .16), R.gauss(0, .10), R.gauss(.02, .10)]); d /= np.linalg.norm(d); p = p + d * ln_ / 6; pts.append(p.copy()); rr.append(r * (1 - .075 * (i + 1)))
        S_.append(pts); R_.append(rr)
        if k: [grow(p, d + np.array([R.gauss(0, .62), R.gauss(0, .3), R.gauss(.05, .38)]), ln_ * R.uniform(.58, .82), r * .55 * R.uniform(.75, 1.05), k - 1) for _ in range(3)]
    grow(np.array([x, y, -.3]), np.array([lean, 0, 1.]), size, size * .085, 5); tube('tree', S_, R_, DARK, res=1)
tree(-12.6, 3, 3.9, .22, 3); tree(14.2, 7, 4.6, -.25, 11); tree(3.5, 26, 4.2, .05, 8)
# huts far behind
def hut(x, y, w, h_, turn):
    e = bpy.data.objects.new('hut', None); col.objects.link(e); e.location = (x, y, .1); e.rotation_euler = (0, 0, turn); d = w * .7
    v = [(sx * w / 2, sy * d / 2, z) for z in (-.5, h_) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    obj('walls', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], DARK, False, e)
    k = 1.32; v = [(sx * w / 2 * k, sy * d / 2 * k, h_ - .25) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(-w * .25, 0, h_ + w * .36), (w * .25, 0, h_ + w * .36)]
    obj('roof', v, [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], DARK, False, e); return e
hut(-15.5, 19, 5.5, 2.4, .25); hut(-3.2, 24, 5, 2.3, -.2); hut(9.6, 21, 6, 2.5, -.3); hut(19, 26, 5, 2.4, .2)
# she stands at the edge of the light
G = bpy.data.objects.new('ghost', None); col.objects.link(G); G.location = (8.75, 5.5, 0); G.rotation_euler = (0, 0, -.25)
ROBE = fog(mat('robe', (.10, .115, .115), (.21, .22, .21), .9, 0, 4, .5), 26, 60); HAIR = fog(mat('hair', (.002, .002, .003), None, .35, 0, 5, 0), 26, 70)
v, f = lathe([(.02, 0), (.62, .02), (.50, .9), (.36, 1.7), (.30, 2.15), (.38, 2.55), (.33, 2.75), (.12, 2.9), (.11, 3.05), (0, 3.06)], 64)
v = [((r_ := math.hypot(x, y)) and x * (1 + .10 * math.sin(9 * math.atan2(y, x) + z)) , y * .7 * (1 + .10 * math.sin(9 * math.atan2(y, x) + z)), z + .06 * math.sin(7 * math.atan2(y, x)) * (z < .1)) for x, y, z in v]
obj('robe', v, f, ROBE, parent=G)
v, f = lathe([(.225 * math.sin(q), 3.26 - .30 * math.cos(q)) for q in np.linspace(.01, math.pi - .01, 24)], 32); obj('head', v, f, ROBE, parent=G)
S_, R_ = [], []
for i in range(420):
    q = rng.uniform(0, 2 * math.pi); fr = abs((q + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi); q0 = q
    if fr < .50: continue
    r0 = .245; e = rng.uniform(1.1, 1.9); dx, dy = math.cos(q0), math.sin(q0)
    S_.append([(.05 * dx, .05 * dy, 3.59), (r0 * .75 * dx, r0 * .75 * dy, 3.50), (r0 * dx, r0 * 1.05 * dy, 3.25), (r0 * 1.15 * dx, r0 * dy, 2.95), (.33 * dx, .27 * dy, 2.6), (.36 * dx + rng.normal(0, .03), .30 * dy, 3.0 - e)]); R_.append([.016, .018, .018, .017, .014, .003])
tube('hair', S_, R_, HAIR, G, 1)
tube('arms', [spline([(s * .34, -.02, 2.55), (s * .46, -.03, 2.0), (s * .47, -.10, 1.45), (s * .45, -.13, 1.15)], 30) for s in (-1, 1)], [np.linspace(.085, .045, 31)] * 2, ROBE, G)
eye = emission('eye', color=(1, .62, .25), power=9)
for s in (-1, 1): v, f = lathe([(.022 * math.sin(q), .022 * math.cos(q)) for q in np.linspace(.01, math.pi - .01, 8)], 10); obj('eye', [(x + s * .085, y - .215, z + 3.29) for x, y, z in v], f, eye, parent=G)
# sky: blue haze, brightest behind the huts, and a veiled moon
m = bpy.data.materials.new('sky'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
nx, nz = 240, 140; X, Q = np.meshgrid(np.linspace(-60, 60, nx), np.linspace(-6, 60, nz)); MX, MZ = 13., 15.5
dist = np.hypot(X - MX, Q - MZ); cl = .75 + .25 * np.sin(X * .22 + 2 * np.sin(Q * .16)) * np.sin(Q * .5 + 1.5 * np.sin(X * .11))
lum = (.95 * np.exp(-np.clip(Q, 0, 99) / 9) + .16 + .9 * np.exp(-dist / 5.5)) * cl
c = np.stack([lum * k for k in FOGC], -1).reshape(-1, 3); c = c * np.array((1, 1, 1))
sk = obj('sky', np.c_[X.ravel(), np.full(X.size, 60.), Q.ravel()], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(nz - 1) for i in range(nx - 1)], emission('sky', 'skycol'))
at = sk.data.color_attributes.new('skycol', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel())
q = np.linspace(0, 2 * math.pi, 80, endpoint=False); obj('moon', np.c_[MX + 1.35 * np.cos(q), np.full(80, 59.), MZ + 1.35 * np.sin(q)], [tuple(range(80))], emission('moon', color=(.62, .78, 1), power=1.6))
air(.010, (-34, -20, -1), (34, 14, 14))
light('POINT', (LX, -1.0, 2.2), (1, .45, .13), 420, .4)              # the pool of light round the lantern
light('AREA', (LX - 4, 4, 5), (.35, .62, 1), 700, 2, (LX, 0, 1.6)); light('AREA', (LX + 4.5, 4, 4), (.30, .55, 1), 450, 2, (LX, 0, 1.6))
light('AREA', (12, 12, 9), (.40, .65, 1), 2600, 2, (8.7, 5.5, 2)); light('AREA', (6.4, 1.5, 3.4), (.45, .70, 1), 60, .6, (8.75, 5.5, 2.9)); light('AREA', (0, -14, 12), (.35, .55, .9), 420, 6, (0, 4, 0))
look((0, -24, 2.0), (0, 0, 1.80), 41.5); sc.render.resolution_x, sc.render.resolution_y = W, W * 9 // 16

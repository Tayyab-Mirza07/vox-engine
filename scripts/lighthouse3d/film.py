"""Hindi horror short #2 "Aakhri Lighthouse" (FICTION), built and animated in code with Blender, posed from src/lighthouse/timings.json.
usage: blender-env/bin/python scripts/lighthouse3d/film.py OUTDIR first last [step] [scale%] [samples]    env: THREADS, SKIP=1, FRAMES=a,b,c
Reuses the material/cloth/hand/face helpers of kuan3d (well.py, film.py) and the channel's black lantern (kaali3d/brand.py); own sets and characters.
"""
import sys, os, json, subprocess, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); sys.path.insert(0, HERE + '/../kuan3d')
from well import *
import well as W
for o in list(bpy.data.objects):
    if o is not W.cam: bpy.data.objects.remove(o)
src = open(HERE + '/../kuan3d/film.py').read()
exec(src[src.index('# ---------- more materials'):src.index('# ---------- Raju ----------')])        # Person, eyes, lids, tube_cloth
exec(src[src.index('def beam_mat'):src.index('TO = empty(')])                                            # beam material, turn()
b_ = open(HERE + '/../kaali3d/brand.py').read(); LN = dict(bpy=bpy, np=np, math=math, random=random, rng=np.random.default_rng(5), Vector=Vector, marching_cubes=marching_cubes, col=col, sc=sc)
exec(b_[b_.index('def mat('):b_.index('# ---------- air')], LN); LANT = LN['L']; LANT.scale = (.125,) * 3
LFLAME = [o for o in LANT.children if o.type == 'LIGHT'][0]
TM = json.load(open(ROOT + '/src/lighthouse/timings.json')); L = TM['lines']
def wd(l): return [w for s_ in L[l]['sentences'] for w in s_['words']]
def ws(l, k): return round(wd(l)[k]['start'] * FPS)
def we(l, k): return round(wd(l)[k]['end'] * FPS)
END = round(TM['total'] * FPS); env = np.zeros(END + 60); who = np.array([''] * (END + 60), dtype=object)
for l in L:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{ROOT}/public/{l['file']}", '-f', 's16le', '-ac', '1', '-ar', '9000', '-'], capture_output=True).stdout, '<i2') / 32768
    n_ = len(a) // 300; e = np.sqrt((a[:n_ * 300].reshape(n_, 300) ** 2).mean(1)); s0 = round(l['start'] * FPS); env[s0:s0 + n_] = np.maximum(env[s0:s0 + n_], e[:max(0, len(env) - s0)]); who[s0:s0 + n_] = l['who']
env = np.minimum(1, env / np.percentile(env[env > .01], 88)); env = np.convolve(env, [.25, .5, .25], 'same')
def voice(name, f): return env[f] if who[f] == name else 0.
J = we(9, -1) + 27; JF = 30
BOLTS = [8, 13, ws(1, 5) - 3, ws(1, 5) + 3, ws(3, 1) - 22, we(5, -1) + 2, ws(7, 4) + 6, ws(9, 3) - 2]          # lightning (frames)
def bolt(f): return sum(math.exp(-(f - b) / 3.2) for b in BOLTS if 0 <= f - b < 16)

G_ = {}; _seen = set(bpy.data.objects) ; G_['lantern'] = [LANT, *LANT.children]
def group(name): global _seen; now = set(bpy.data.objects); G_[name] = G_.get(name, []) + [o for o in now - _seen]; _seen = now
def show(name, on=True):
    for o in G_[name]: o.hide_render = not bool(on)
def tex(name, png, rough=.8, emit=0, bump=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{os.path.abspath(ROOT)}/public/lighthouse/3d/tex/{png}.png'); l.new(t.outputs[0], b.inputs['Base Color'])
    if emit: l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    m['b'] = b.name; return m
def card(name, c, ux, uz, m, parent=None):
    """textured quad: centre c, half-axes ux (right) and uz (up)"""
    c, ux, uz = [np.array(q, float) for q in (c, ux, uz)]; o = obj(name, [c - ux - uz, c + ux - uz, c + ux + uz, c - ux + uz], [(0, 1, 2, 3)], m, False, parent); u = o.data.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); return o
def boxes(name, list_, m, bev=.008, parent=None):
    o = obj(name, *merge([box(c, s_) for c, s_ in list_]), m, False, parent); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; return o
def mat_power(m, p): m.node_tree.nodes[m['b']].inputs['Emission Strength'].default_value = p

# ---------- materials ----------
WHITEW = material('whitewash', (.30, .31, .30), (.52, .52, .49), .85, 2.2, .5); REDB = material('redband', (.20, .02, .015), (.33, .045, .03), .8, 2.5, .5)
ROCK = material('rock', (.012, .014, .016), (.060, .062, .062), .42, 2.4, .9, coat=.3); IRON = material('iron', (.018, .017, .017), (.075, .035, .02), .5, 9, .5)
PLANK = material('plank', (.060, .030, .016), (.15, .080, .042), .7, 5, .5); PLANKD = material('plankd', (.030, .016, .010), (.085, .045, .025), .65, 6, .6); WALLP = material('wallp', (.052, .070, .068), (.105, .130, .120), .85, 3, .4)
OLIVE = material('olive', (.045, .055, .035), (.085, .095, .06), .45, 14, .15, coat=.3); BLACKP = material('blackp', (.010, .010, .011), None, .4, 1, 0, coat=.3); BRASS = material('brass2', (.42, .24, .07), (.25, .13, .04), .3, 9, .1)
REDCOAT = material('redcoat', (.33, .016, .012), (.46, .030, .020), .36, 5, .2, coat=.5); OIL = material('oilskin', (.010, .012, .013), (.030, .034, .034), .28, 5, .4, coat=.8); BOOT = material('boot', (.012, .010, .010), None, .35, 1, 0, coat=.4)
SK_M = material('skinm', (.33, .185, .125), (.43, .260, .185), .55, 4, .06, sss=.10, attr='tint', coat=.05); SK_M2 = material('skinm2', (.33, .185, .125), (.43, .260, .185), .45, 9, .08)
PALE = material('pale', (.17, .225, .23), (.36, .43, .42), .32, 3.4, .45, sss=.10, attr='tint', coat=.7); PALE2 = material('pale2', (.12, .16, .165), (.27, .33, .33), .35, 9, .4, coat=.6)
BEARD = material('beard', (.030, .036, .036), (.10, .115, .11), .25, 9, 0); DEADE = material('deadeye', (.55, .60, .58), None, .06, 1, 0, emit=(.75, .93, 1), power=7, fog=False, coat=1)
PANE = material('pane', (0, 0, 0), None, 1, 1, 0, emit=(1, .55, .20), power=5, fog=False); LAMPG = material('lampg', (0, 0, 0), None, 1, 1, 0, emit=(1, .92, .72), power=22, fog=False)
BULB = material('bulb', (0, 0, 0), None, 1, 1, 0, emit=(1, .56, .20), power=9, fog=False); SLIT = material('slit', (0, 0, 0), None, 1, 1, 0, emit=(.45, .72, 1), power=2.2, fog=False); LED = material('led', (0, 0, 0), None, 1, 1, 0, emit=(1, .05, .02), power=6, fog=False); SECH = material('sech', (.45, .02, .015), None, .5, 1, 0)
SKYIN = material('skyin', (0, 0, 0), None, 1, 1, 0, emit=(.014, .030, .050), power=1, fog=False); DROP = material('drop', (.03, .04, .05), None, .05, 1, 0, coat=1)
PAGE, PAGE2, CLOCKF, SIGN, DIAL = tex('page', 'page'), tex('page2', 'page2'), tex('clockf', 'clock', .5), tex('sign', 'sign'), tex('dial', 'dial', .4, 1.6)
sunl = light('SUN', (0, 0, 30), (.50, .68, 1), .5); sunl.data.angle = .05; sunl.rotation_euler = (math.radians(-50), math.radians(24), 0); fill = light('AREA', (0, 0, 0), (1, 1, 1), 0, .5); rim = light('AREA', (0, 0, 0), (1, 1, 1), 0, .5); group('common')

# ========== EXTERIOR: storm sea, rocks, the tower (origin = foot of the tower) ==========
nx, ny = 170, 210; SX, SY = np.meshgrid(np.linspace(-26, 26, nx), np.linspace(-34, 30, ny)); SX, SY = SX.ravel(), SY.ravel()
WV = [(.34, .55, .28, 1.5, 0), (.22, -.42, .75, 1.9, 1), (.13, 1.3, .9, 2.6, 2), (.08, -1.9, 1.6, 3.3, 3), (.045, 3.4, -2.6, 4.4, 4), (.03, 5.2, 4.1, 5.5, 5)]
def seah(x, y, t): return sum(a * (1 - 2 * np.abs(np.sin((x * kx + y * ky + w_ * t + p) / 2))) for a, kx, ky, w_, p in WV)
def sea_mat():
    m = material('sea', (.004, .013, .018), None, .13, 14, .35); n, l = m.node_tree.nodes, m.node_tree.links; b = n[m['b']]; a = n.new('ShaderNodeVertexColor'); a.layer_name = 'foam'
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.5; no.inputs['Detail'].default_value = 8; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .30; mr.inputs['From Max'].default_value = .52
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.004, .013, .018, 1); mx.inputs[7].default_value = (.42, .50, .52, 1)
    l.new(a.outputs['Color'], mu.inputs[0]); l.new(no.outputs['Fac'], mu.inputs[1]); l.new(mu.outputs[0], mr.inputs['Value']); l.new(mr.outputs[0], mx.inputs[0]); l.new(mx.outputs[2], b.inputs['Base Color']); return m
sea = obj('sea', np.c_[SX, SY, SX * 0], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], sea_mat()); sfo = sea.data.color_attributes.new('foam', 'FLOAT_COLOR', 'POINT')
FAR, NEAR = (-1.0, -13.2), (.85, -6.4); parts = []; RR = random.Random(4)
def rk(x, y, z, r, flat=.7): parts.append(boulder((x, y, z), (r * RR.uniform(.85, 1.2), r * RR.uniform(.85, 1.2), r * flat * RR.uniform(.8, 1.15)), (RR.uniform(-.25, .25), RR.uniform(-.25, .25), RR.uniform(0, 3)), ROCK, RR.randrange(9999), 2.8)); ISL.append((x, y, r))
ISL = []
rk(0, 0, .2, 2.5, .52)
for _ in range(46): a, d = RR.uniform(0, 6.28), RR.uniform(1.9, 4.1); rk(d * math.cos(a), d * math.sin(a), .85 - .32 * (d - 1.5), RR.uniform(.35, .95))
for x, y in (FAR, NEAR):
    rk(x, y, .05, 1.15, .62)
    for _ in range(11): a, d = RR.uniform(0, 6.28), RR.uniform(.9, 2.0); rk(x + d * math.cos(a), y + d * math.sin(a), -.05, RR.uniform(.3, .7))
for _ in range(16): rk(RR.uniform(-6, 6), RR.uniform(-17, -4), -.25, RR.uniform(.3, .8))
rv, rf = merge(parts); rv = np.array(rv, float); rv += .10 * np.sin(rv[:, [1, 2, 0]] * 5.1 + 1) + .055 * np.sin(rv[:, [2, 0, 1]] * 11.3 + 2) + .03 * np.sin(rv[:, [1, 0, 2]] * 23); rocks = obj('rocks', rv, rf, ROCK, False); isl = np.array(ISL); FOAMB = np.exp(-np.clip((np.hypot(SX[:, None] - isl[:, 0], SY[:, None] - isl[:, 1]) - isl[:, 2]).min(1), 0, 9) / .55)
def sea_at(f):
    t = f / FPS; h = seah(SX, SY, t); sea.data.vertices.foreach_set('co', np.c_[SX + .10 * np.sin(SY * 1.3 + t), SY, h - .25].astype('f').ravel()); fo = np.clip(1.15 * smooth(.30, .62, h) + 1.2 * FOAMB * (.7 + .3 * np.sin(t * 2.2 + SX * 2)), 0, 1.25)
    sfo.data.foreach_set('color', np.c_[fo, fo, fo, np.ones(len(fo))].astype('f').ravel()); sea.data.polygons.foreach_set('use_smooth', [True] * len(sea.data.polygons)); sea.data.update()
group('ext')
TZ = 1.35
v, f = lathe([(1.35, TZ - .7), (1.32, TZ), (1.18, TZ + .35), (1.10, TZ + 1.5), (.97, TZ + 3.6), (.86, TZ + 5.6), (.82, TZ + 6.8)], 64); obj('tower', v, f, WHITEW)
def rad(z): return float(np.interp(z - TZ, [0, .35, 1.5, 3.6, 5.6, 6.8], [1.32, 1.18, 1.10, .97, .86, .82]))
for z0, z1 in ((TZ + 1.75, TZ + 2.95), (TZ + 4.5, TZ + 5.7)): obj('band', *lathe([(rad(z) + .012, z) for z in np.linspace(z0, z1, 9)], 64), REDB)
obj('gallery', *lathe([(.80, TZ + 6.7), (1.12, TZ + 6.95), (1.20, TZ + 7.0), (1.20, TZ + 7.1), (0, TZ + 7.1)], 48), IRON); ZL = TZ + 7.1
q = np.linspace(0, 2 * math.pi, 49); ring = lambda r_, z: np.c_[r_ * np.cos(q), r_ * np.sin(q), np.full(49, z)]
curves('rail', [ring(1.15, ZL + .36), ring(1.15, ZL + .18)] + [np.array([[1.15 * math.cos(a), 1.15 * math.sin(a), ZL], [1.15 * math.cos(a), 1.15 * math.sin(a), ZL + .38]]) for a in q[::2]] + [np.array([[.60 * math.cos(a), .60 * math.sin(a), ZL], [.60 * math.cos(a), .60 * math.sin(a), ZL + .98]]) for a in q[::6]], [np.full(49, .018)] * 2 + [np.full(2, .015)] * 25 + [np.full(2, .028)] * 9, IRON, 2)
obj('dome', *lathe([(.62, ZL), (.62, ZL + .10), (.56, ZL + .11)], 48), IRON); obj('dome2', *lathe([(.74, ZL + .94), (.74, ZL + 1.0), (.62, ZL + 1.12), (.42, ZL + 1.34), (.16, ZL + 1.48), (.07, ZL + 1.55), (.07, ZL + 1.72), (0, ZL + 1.76)], 48), REDB); obj('lens', *lathe([(0, ZL + .22), (.20, ZL + .30), (.27, ZL + .52), (.20, ZL + .76), (0, ZL + .84)], 24), LAMPG)
boxes('wfr', [((0, -rad(TZ + 3.3) - .0, TZ + 3.3), (.30, .06, .40))], IRON); boxes('wpn', [((s_ * .125, -rad(TZ + 3.3) - .05, TZ + 3.3 + z * .165), (.105, .02, .145)) for s_ in (-1, 1) for z in (-1, 1)], PANE, .002)
boxes('tdoor', [((0, -1.27, TZ + .55), (.36, .08, .62))], PLANKD)
lampl = light('POINT', (0, 0, ZL + .52), (1, .82, .55), 260, .2); winl = light('POINT', (0, -1.35, TZ + 3.2), (1, .5, .2), 14, .1); group('tower')
# rotating beam: origin at the lamp; beam cones and a spot point along -y
BM = empty('beamroot'); BM.location = (0, 0, ZL + .52); bmat = beam_mat(); bmat2 = [n for n in bmat.node_tree.nodes if n.type == 'MATH' and n.operation == 'MULTIPLY'][-1]
v, f = lathe([(.018, .03), (.05, .5), (.155, 2.0)], 40); cones = []
for r_ in (0, math.pi): o = obj('bcone', turn(v), f, bmat, parent=BM); o.scale = (14,) * 3; o.rotation_euler = (0, 0, r_); o.visible_shadow = o.visible_glossy = o.visible_diffuse = False; cones.append(o)
bspot = light('SPOT', (0, -.6, 0), (1, .92, .74), 0, .15, BM); bspot.data.spot_size = math.radians(15); bspot.data.spot_blend = .55; bspot.rotation_euler = (-math.pi / 2, 0, 0); group('beam')
def beam(az, pitch=0, power=0, vis=.22): BM.rotation_euler = Euler((pitch, 0, az), 'XYZ'); bspot.data.energy = power; bmat2.inputs[1].default_value = vis

# ========== THE WATCH ROOM (x = 60): window wall at y = 1.3, desk, radio, lamp, logbook, clock ==========
RX = 60.; WW, WH, WZ = .56, .60, 1.52            # window half size and centre height
def P3(x, y, z): return (RX + x, y, z)
boxes('wallb', [(P3(-1.30, 1.36, 1.3), (.74, .06, 1.3)), (P3(1.30, 1.36, 1.3), (.74, .06, 1.3)), (P3(0, 1.36, .46), (.56, .06, .46)), (P3(0, 1.36, 2.36), (.56, .06, .24))] + [(P3(s_ * 2.0, .0, 1.3), (.06, 1.4, 1.3)) for s_ in (-1, 1)] + [(P3(0, 0, 2.62), (2.1, 1.5, .05))], WALLP)
boxes('battens', [(P3(x, 1.29, .45), (.012, .012, .45)) for x in np.linspace(-1.9, 1.9, 20)] + [(P3(0, 1.285, .91), (2, .02, .03))], PLANKD, .003)
boxes('under', [(P3(0, -.6, -.08), (2.2, 2.1, .03))], BLACKP); boxes('floor', [(P3(-2 + .1 + .2 * i, -.6, -.02), (.097, 2.0, .02)) for i in range(20)], PLANKD, .006)
boxes('wframe', [(P3(s_ * (WW + .03), 1.28, WZ), (.05, .05, WH + .08)) for s_ in (-1, 1)] + [(P3(0, 1.28, WZ + s_ * (WH + .03)), (WW + .08, .05, .05)) for s_ in (-1, 1)] + [(P3(0, 1.24, WZ - WH - .05), (WW + .14, .10, .022))], PLANK)
group('room'); boxes('mull', [(P3(0, 1.33, WZ), (.018, .016, WH)), (P3(0, 1.33, WZ + .10), (WW, .016, .016))], PLANK, .004); group('mull')
gr = np.random.default_rng(3); V, F = [], []; dv, df = lathe([(math.sin(a), -math.cos(a)) for a in np.linspace(0, math.pi, 6)], 8); dv = np.array(dv)
for _ in range(900): c = np.array(P3(gr.uniform(-WW, WW), 1.352, WZ + gr.uniform(-WH, WH))); s_ = gr.uniform(.0011, .0038); k = len(V); V.extend(dv * [s_, s_ * .35, s_ * gr.uniform(1, 2.2)] + c); F.extend([tuple(i + k for i in q_) for q_ in df])
obj('drops', V, F, DROP); group('drops'); obj('skyin', [P3(-7, 7, -4), P3(7, 7, -4), P3(7, 7, 8), P3(-7, 7, 8)], [(0, 1, 2, 3)], SKYIN, False); group('skyin')
boxes('desk', [(P3(0, 1.0, .72), (1.25, .30, .025)), (P3(-1.15, 1.0, .35), (.05, .26, .35)), (P3(1.15, 1.0, .35), (.05, .26, .35)), (P3(0, .74, .64), (1.2, .015, .05))], PLANK)
bk = empty('book'); bk.location = P3(.12, .90, .752); bk.rotation_euler = (0, 0, -.10)
u = np.linspace(0, 1, 9)
for sd, m in ((-1, PAGE2), (1, PAGE)):
    v = [(sd * .165 * a, y_, .012 + .020 * math.sin(math.pi * min(1, a * 1.25 + .05)) * (1 - .35 * a)) for a in u for y_ in (-.115, .115)]; F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) if sd > 0 else (2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i) for i in range(8)]; o = obj('pg', v, F, m, True, bk); uv = o.data.uv_layers.new(name='UVMap')
    uv.data.foreach_set('uv', [c for p in o.data.polygons for vi in p.vertices for c in ((u[vi // 2] if sd > 0 else 1 - u[vi // 2]), vi % 2)])
boxes('cover', [((0, 0, .004), (.175, .124, .004))], PLANKD, .002, bk); curves('pen', [np.array([[.20, -.08, .012], [.245, .07, .012]])], [np.array([.0045, .0055])], BRASS, 3, bk)
RD = empty('radio'); RD.location = P3(-.68, 1.0, .748); RD.rotation_euler = (0, 0, .30)
boxes('rbody', [((0, 0, .16), (.26, .11, .16))], OLIVE, .018, RD); boxes('rface', [((0, -.112, .16), (.235, .006, .135))], BLACKP, .006, RD); card('rdial', (.055, -.1195, .215), (.150, 0, 0), (0, 0, .058), DIAL, RD)
needle = boxes('needle', [((0, -.122, 0), (.0022, .0015, .050))], LED, .0005, RD); boxes('grille', [((-.165, -.121, .10 + .020 * i), (.052, .004, .0055)) for i in range(9)], OLIVE, .002, RD)
for x in (-.045, .055, .155): v, f = lathe([(0, .030), (.019, .028), (.025, .020), (.026, 0)], 20); o = obj('knob', [(a, -c, b) for a, b, c in v], f, BRASS, parent=RD); o.location = (x, -.118, .085)
led = obj('led', np.array(ev) * .007, ef, LED, parent=RD); led.location = (-.165, -.122, .285); curves('ant', [np.array([[.22, .06, .32], [.33, .10, 1.15]])], [np.array([.005, .002])], BRASS, 2, RD)
radl = light('POINT', (.05, -.26, .22), (1, .48, .12), 1.2, .06, RD); dvs = np.linspace(0, 1, 60); curves('cord', [np.c_[.27 + .10 * dvs + .012 * np.cos(dvs * 90), -.02 - .10 * dvs + .012 * np.sin(dvs * 90), .10 * (1 - dvs) + .012]], [np.full(60, .0045)], BLACKP, 2, RD); mic = boxes('mic', [((.40, -.15, .02), (.030, .045, .018))], BLACKP, .012, RD)
LP = empty('dlamp'); LP.location = P3(.72, .98, .748); obj('lb', *lathe([(0, 0), (.09, 0), (.09, .015), (.03, .035), (.014, .06), (.014, .24), (.03, .26)], 28), BRASS, parent=LP); obj('lg', *lathe([(.03, .26), (.055, .30), (.062, .345), (.045, .39), (.02, .42), (0, .425)], 24), BULB, parent=LP); curves('lgu', [np.c_[.085 * np.cos(q), .085 * np.sin(q), np.full(49, z)] for z in (.27, .34, .41)], [np.full(49, .003)] * 3, BRASS, 1, LP)
dlamp = light('POINT', (0, -.03, .36), (1, .52, .20), 26, .07, LP)
CK = empty('clock'); CK.location = P3(1.02, 1.27, 1.86); o = obj('cring', [(a, -c, b) for a, b, c in lathe([(.165, 0), (.185, .01), (.185, .035), (.165, .045), (.158, .03)], 48)[0]], lathe([(0, 0)] * 5, 48)[1], BRASS, parent=CK); cq = np.linspace(0, 2 * math.pi, 64, endpoint=False); o = obj('cface', [(.165 * math.cos(a), -.025, .165 * math.sin(a)) for a in cq], [tuple(range(64))], CLOCKF, False, CK); u_ = o.data.uv_layers.new(name='UVMap'); u_.data.foreach_set('uv', [c for a in cq for c in (.5 + .5 * math.cos(a), .5 + .5 * math.sin(a))])
hands_c = [boxes('hh', [((0, -.030, .038), (.006, .0015, .048))], BLACKP, .001, CK), boxes('mh', [((0, -.033, .058), (.004, .0015, .070))], BLACKP, .001, CK), boxes('sh', [((0, -.036, .050), (.0015, .001, .080))], SECH, .0003, CK)]
def clock(sec):
    """sec relative to 3:00:00"""
    s_ = math.floor(sec); fr = sec - s_; tick = s_ + (1 - math.exp(-fr * 14) * math.cos(fr * 40)) - 1
    for o, a in zip(hands_c, (90 + sec / 120, sec / 10, tick * 6)): o.rotation_euler = (0, math.radians(a), 0)
card('note', P3(-1.05, 1.285, 1.72), (.15, 0, .01), (-.006, 0, .20), PAGE2); boxes('chair', [(P3(.95, -.1, .42), (.20, .20, .02))] + [(P3(.95 + a * .17, -.1 + b * .17, .2), (.018, .018, .2)) for a in (-1, 1) for b in (-1, 1)] + [(P3(.95 + .19, -.1, z), (.012, .19, .03)) for z in (.62, .78)] + [(P3(.95 + .19, -.1 + b * .17, .62), (.016, .016, .22)) for b in (-1, 1)], PLANKD); group('room')
boxes('fwall', [(P3(0, -2.1, 1.3), (2.1, .05, 1.35))] + [(P3(x, -2.03, 1.3), (.012, .02, 1.3)) for x in np.linspace(-1.8, 1.8, 10)] + [(P3(-.95, -1.9, 1.65), (.5, .13, .018))], PLANKD); boxes('jars', [(P3(-1.3 + .2 * i, -1.88, 1.74 + .02 * (i % 3)), (.05, .05, .07 + .02 * (i % 3))) for i in range(5)], OLIVE, .02); group('fwall')
wbeam = light('SPOT', P3(0, 6, 3), (1, .93, .78), 0, .10); wbeam.data.spot_size = math.radians(24); wbeam.data.spot_blend = .4; wcold = light('AREA', P3(0, 2.0, 1.9), (.40, .62, 1), 6, 1.0); wcold.rotation_euler = Vector((0, -1, -.35)).to_track_quat('-Z', 'Y').to_euler(); group('roomlights')
def window_beam(k, power=900, y=6.):
    """k from -1 to 1: the lighthouse beam swings past the window"""
    p = Vector(P3(5.2 * k, y, 2.7)); wbeam.location = p; wbeam.rotation_euler = (Vector(P3(.15 * k, 0, 1.15)) - p).to_track_quat('-Z', 'Y').to_euler(); wbeam.data.energy = power * math.exp(-(k / .42) ** 2)

# ========== THE DOOR (x = 120) ==========
DX = 120.; parts = []
for r_ in range(9):
    for i in range(9):
        x, z = -1.95 + .46 * i + .23 * (r_ % 2), .16 + .31 * r_
        if abs(x) < .72 and z < 2.15: continue
        parts.append(boulder((DX + x, .16, z), (.225, .16, .150), (RR.uniform(-.04, .04), 0, RR.uniform(-.04, .04)), STONE, RR.randrange(9999), 5.))
for s_ in (-1, 1):
    for i in range(8): parts.append(boulder((DX + s_ * .66, .12, .14 + .29 * i), (.13, .20, .14), (0, 0, 0), STONE, RR.randrange(9999), 5.))
for i in range(6): parts.append(boulder((DX - .62 + .25 * i, .12, 2.32), (.12, .20, .17), (0, .10 * (i - 2.5), 0), STONE, RR.randrange(9999), 5.))
obj('dstone', *merge(parts), STONE); boxes('dback', [((DX, .32, 1.4), (2.6, .03, 1.5))], MORTAR); boxes('dunder', [((DX, -1.6, -.09), (2.6, 2, .03))], BLACKP); boxes('dfloor', [((DX - 2.4 + .3 * i, -1.6, -.03), (.147, 1.9, .03)) for i in range(17)], PLANKD, .008); boxes('dside', [((DX + s_ * 1.9, -1.6, 1.4), (.05, 1.9, 1.5)) for s_ in (-1, 1)], WALLP)
boxes('dslit', [((DX, .20, 1.06), (.56, .01, 1.10))], SLIT)
DR = empty('door'); DR.location = (DX - .53, .12, 0)         # hinge on the left
boxes('dpl', [((.09 + .1475 * i, 0, 1.09), (.0715, .035, 1.055)) for i in range(7)], PLANK, .010, DR); boxes('dbkg', [((.53, .030, 1.09), (.515, .012, 1.05))], PLANKD, .002, DR); boxes('dir', [((.50, -.042, z), (.50, .010, .045)) for z in (.42, 1.72)], IRON, .006, DR)
V, F = [], []
for z in (.42, 1.72):
    for i in range(7): k = len(V); V.extend(dv * .020 + [.09 + .1475 * i, -.054, z]); F.extend([tuple(a + k for a in q_) for q_ in df])
obj('dnail', V, F, IRON, parent=DR); card('dsign', (.53, -.050, 1.36), (.235, 0, 0), (0, 0, .136), SIGN, DR); boxes('dhandle', [((.92, -.065, 1.02), (.030, .02, .10)), ((.92, -.11, 1.02), (.012, .012, .075))], IRON, .005, DR)
BR = empty('bar'); boxes('dbar', [((DX, -.045, .98), (.74, .035, .055))], PLANKD, .010, BR); boxes('dbk', [((DX + s_ * .62, -.02, .98), (.035, .085, .10)) for s_ in (-1, 1)], IRON, .006)
CH = curves('chain', [np.c_[np.zeros(13), .011 * np.cos(np.linspace(0, 2 * math.pi, 13)), .019 * np.sin(np.linspace(0, 2 * math.pi, 13))] for _ in range(26)], [np.full(13, .0042)] * 26, IRON, 2)
def chain(sw):
    P = []; q0 = np.linspace(0, 2 * math.pi, 13)
    for i in range(26):
        a = i / 25; x = DX + .30 + .52 * a; z = 1.20 - .30 * math.sin(math.pi * a) + .03 * sw * math.sin(a * 9 + sw * 5); y = -.13 - .05 * abs(sw) * math.sin(math.pi * a); c, s_ = .011 * np.cos(q0), .021 * np.sin(q0); sl = -math.pi * .30 * math.cos(math.pi * a) / .52; ca, sa = 1 / math.hypot(1, sl), sl / math.hypot(1, sl)
        P.append(np.c_[x + s_ * ca, y + (c if i % 2 else 0 * c), z + s_ * sa + (0 * c if i % 2 else c)])
    setcurve(CH, P)
dl_ = light('POINT', (DX - .95, -.75, 1.75), (1, .50, .18), 22, .08); obj('dlg', *lathe([(0, -.05), (.04, -.03), (.05, .02), (.03, .07), (0, .08)], 20), BULB).location = (DX - 1.12, -.35, 1.80); curves('dlc', [np.array([[DX - 1.12, -.35, 1.88], [DX - 1.12, -.35, 2.9]])], [np.full(2, .006)], IRON); slitl = light('AREA', (DX, .02, .03), (.45, .70, 1), 0, .9); slitl.rotation_euler = Vector((0, -1, -.12)).to_track_quat('-Z', 'Y').to_euler()
DU = [obj('dust', np.array(ev) * .006, ef, WHITEW) for _ in range(46)]; DUP = np.random.default_rng(8).uniform(0, 1, (46, 4)); group('door')
KN = [ws(7, 0) - 40, ws(7, 0) - 29, ws(7, 0) - 18]                                    # the three knocks
VK = [ws(7, 1) + 2, ws(7, 1) + 9, ws(7, 2) + 4, ws(7, 3) + 2, ws(7, 5) + 6, ws(7, 7) + 4]     # he beats on it while he shouts
def hits(f, list_): return sum(math.exp(-(f - k) / 4.2) * math.cos((f - k) * 1.9) for k in list_ if f >= k)
def dust(f, list_):
    ks = [k for k in list_ if k <= f]
    for o, p in zip(DU, DUP):
        s_ = (f - ks[-1]) / FPS - p[3] * .10 if ks else -1; o.hide_render = bool(s_ < 0); o.location = (DX - .6 + 1.2 * p[0], -.10 - .28 * p[1] * min(1, max(0, s_) * 2), 2.12 - .3 * p[2] - 1.1 * max(0, s_) ** 1.7 - .06 * max(0, s_))

# ========== CHARACTERS ==========
def long_hair(name, parent, hs, mat, n_, seed, zend=(-3.0, -2.1)):
    g = np.random.default_rng(seed); S_, R2 = [], []
    for i in range(n_):
        s_ = -1 if i % 2 else 1; y0 = -.60 + 1.45 * g.uniform(0, 1) ** .85; root = np.array([s_ * g.uniform(.005, .05), y0, .27 + .93 * math.sqrt(max(0, 1 - ((y0 - .15) / .99) ** 2))]); back_ = (y0 + .6) / 1.45
        ang = np.linspace(.03, 1.0, 9); r_ = .97 + g.uniform(0, .07); p = [root]
        for a in ang[1:]: th = a * (1.62 - .10 * g.uniform()); yy = y0 + .34 * a * (1 - back_ * .3); kk = math.sqrt(max(.14, 1 - ((yy - .15) / 1.04) ** 2)); p.append(np.array([s_ * math.sin(th) * r_ * .93 * (kk * (1 - .35 * a) + .35 * a), yy, .27 + math.cos(th) * r_ * .97 * kk]))
        e = p[-1]; zt = g.uniform(*zend); x1 = e[0] * g.uniform(.86, 1.05); y1 = max(e[1], .10) + g.uniform(-.05, .30)
        for a in (.22, .45, .7, 1): p.append(np.array([e[0] + (x1 - e[0]) * a + .05 * math.sin(a * 6 + i), e[1] + (y1 - e[1]) * a, e[2] + (zt - e[2]) * a]))
        S_.append(np.array(p) * hs); R2.append(np.array([.022] + [.036] * 8 + [.034, .031, .025, .006]) * hs)
    return curves(name, S_, R2, mat, 1, parent)
MR = Person('meera', False, .130, SK_M, ([.35, .40, .45, .5], [.35, .40, .45, .5])); m_ = MR.hs
for b in MR.brow: b.data.splines[0].points.foreach_set('radius', (np.array([.012, .022, .026, .026, .023, .018, .013, .008, .003]) * m_).astype('f'))
MH = long_hair('mhair', MR.head, m_, HAIR, 1900, 21); cap_ = obj('mcap', *mesh_sdf(lambda P: np.maximum(ell(P, (0, .17, .29), (.850, .945, .890)), -(P[..., 2] - .12 + .9 * np.clip(-P[..., 1] - .30, -.6, 1) * -1.0)), (-1, -1, -.3), (1, 1.3, 1.3), .022), HAIR, parent=MR.head); cap_.scale = (m_,) * 3
tube_cloth('mcoat', [(-1.30, .46, .44, .2), (-1.50, .82, .60, .2), (-1.75, 1.12, .66, .22), (-2.4, 1.20, .76, .24), (-4.2, 1.18, .82, .25), (-8.5, 1.52, 1.10, .25)], REDCOAT, MR.root, m_, wr=.035, seed=3); tube_cloth('mcol', [(-1.10, .62, .62, .16), (-1.28, .70, .66, .18), (-1.50, .92, .70, .2), (-1.72, 1.08, .72, .2)], REDCOAT, MR.root, m_, wr=.020, open_=.35, seed=5)
curves('mbtn', [np.array([[.0, -.60 - .03 * i, z], [.0, -.66 - .03 * i, z]]) * m_ for i, z in enumerate((-2.2, -3.0, -3.8, -4.6))], [np.full(2, .055 * m_)] * 4, BRASS, 3, MR.root)
for o_ in MR.root.children:
    if o_.name.startswith('mco'): o_.data.materials[1] = REDCOAT
for sd in (-1, 1): obj('mboot', *boulder((sd * .5 * m_, -.1 * m_, -8.95 * m_), (.32 * m_, .60 * m_, .24 * m_), (0, 0, 0), BOOT, 3, 2.6), BOOT, parent=MR.root); MR.arms[sd][2].data.materials[0] = SK_M2; MR.arms[sd][3].data.materials[0] = REDCOAT
group('meera'); MZ = 9.17 * m_
KP = Person('keeper', True, .150, PALE, ([.10, .06, .08, .14], [.9, .95, 1.0, 1.1])); k_ = KP.hs
for e in KP.eyes: e.data.materials[0] = PUP; e.data.materials[1] = PUP; e.data.materials[2] = DEADE
for sd in (-1, 1): KP.arms[sd][2].data.materials[0] = PALE2; KP.arms[sd][3].data.materials[0] = OIL
for b in KP.brow: b.data.materials[0] = BEARD
g = np.random.default_rng(12); S_, R2 = [], []
for i in range(900):
    a = g.uniform(-1.35, 1.35); lo = g.uniform(0, 1); r0 = np.array([.56 * math.sin(a), .10 - .84 * math.cos(a) * (1 - .10 * lo), -.62 - .46 * lo - .10 * math.cos(a)]); 
    if abs(a) < .34 and lo < .30: continue
    l_ = g.uniform(.25, .75) * (.6 + .4 * math.cos(a)); S_.append(np.array([r0, r0 + [.05 * math.sin(a), -.05 * math.cos(a), -.30 * l_], r0 + [.02 + g.normal(0, .05), .04, -.68 * l_], r0 + [g.normal(0, .10), .12, -l_]]) * k_); R2.append(np.array([.020, .022, .016, .003]) * k_)
beard = curves('beard', S_, R2, BEARD, 1, KP.head); BC = [s_.copy() for s_ in S_]
side_h = long_hair('khair', KP.head, k_, BEARD, 260, 5, (-1.5, -.9))
hat = obj('hat', *lathe([(0, 1.36), (.35, 1.34), (.72, 1.18), (.92, .86), (.97, .56), (1.02, .47), (1.30, .30), (1.52, .12), (1.50, .09), (1.25, .24), (.96, .40)], 60), OIL, parent=KP.head); a = np.empty(len(hat.data.vertices) * 3, 'f'); hat.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3); a[:, 1] = a[:, 1] * 1.08 + .15 + .22 * np.clip(a[:, 1], 0, 2) * (a[:, 2] < .45); a[:, 2] -= .32 * np.clip(a[:, 1] - .6, 0, 2) * (a[:, 2] < .45); hat.data.vertices.foreach_set('co', (a * k_).ravel())
tube_cloth('kcoat', [(-1.15, .55, .55, .2), (-1.45, .98, .68, .2), (-1.80, 1.48, .78, .22), (-2.6, 1.55, .90, .25), (-4.4, 1.45, .95, .25), (-9.0, 1.85, 1.25, .25)], OIL, KP.root, k_, wr=.06, seed=7); tube_cloth('kcol', [(-.95, .78, .78, .22), (-1.2, .86, .80, .22), (-1.55, 1.20, .82, .22)], OIL, KP.root, k_, wr=.02, open_=.45, seed=9)
for o_ in KP.root.children:
    if o_.name.startswith('kco'): o_.data.materials[1] = OIL
v = KP.v; ax_ = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; at = KP.face.data.color_attributes['tint']; c_ = np.empty(len(v) * 4, 'f'); at.data.foreach_get('color', c_); c_ = c_.reshape(-1, 4)
soc = np.exp(-(((ax_ - .30) / .21) ** 2 + ((z + .03) / .19) ** 2) ** 2) * (y < -.35); chk = np.exp(-(((ax_ - .52) / .17) ** 2 + ((z + .60) / .30) ** 2)) * (y < -.2); vein = np.clip(1 - np.abs(np.sin(v[:, 0] * 9 + 2 * np.sin(z * 7) + 1.5 * np.sin(y * 8))) * 7, 0, 1) * .35 * (y < 0)
c_[:, :3] *= (1 - .94 * soc[:, None]) * (1 - .6 * chk[:, None]) * (1 - vein[:, None] * np.array([.8, .55, .4])); at.data.foreach_set('color', c_.ravel())
for o_ in (*KP.ul, *KP.ll): paint_ = o_.data.color_attributes['tint']; paint_.data.foreach_set('color', np.tile(np.array([.07, .07, .07, 1], 'f'), len(o_.data.vertices)))
group('keeper'); KZ = 9.17 * k_

# ---------- acting ----------
def blink(f, *at): return max([0.] + [max(0, 1 - abs(f - a) / 3.2) for a in at])
def mix(a, b, k): return tuple(np.array(a) * (1 - k) + np.array(b) * k)
def meera(f, loc, yaw=0, lean=0, head=(0, 0, 0), gaze=(0, 0), fear=.5, jaw_=.02, bl=()):
    show('meera'); t = f / FPS; sh = fear * .006 * math.sin(f * 1.9); MR.root.location = (loc[0] + sh, loc[1], MZ + .004 * math.sin(t * 2.4)); MR.root.rotation_euler = (lean, 0, yaw)
    MR.head.rotation_euler = (head[0] + .02 * math.sin(t * 1.7) + sh, head[1] + .02 * math.sin(t * 1.1), head[2] + .03 * math.sin(t * .9)); br = .035 * math.sin(t * (2.2 + 2 * fear))
    jaw_ = jaw_ - .055 if jaw_ < .06 else jaw_
    MR.look(gaze[0], gaze[1], .42 + .42 * fear - 1.2 * blink(f, *bl), .42 + .12 * fear, 1.15 * fear, jaw_)
    for o in MR.head.children:
        if o.name.startswith('tl'): o.hide_render = True
        elif o.name.startswith('tu'): o.hide_render = bool(jaw_ < .10)
    for sd in (-1, 1): MR.arm(sd, (sd * .92, .22, -1.85), (sd * 1.42, .32, -3.2), (sd * 1.25, -.25, -4.45 + br), None, (sd, 0, .2))
def meera_hands_up(f, k):
    br = .04 * math.sin(f / FPS * 5)
    for sd in (-1, 1): MR.arm(sd, (sd * .92, .22, -1.85), mix((sd * 1.42, .32, -3.2), (sd * 1.55, -.25, -3.0), k), mix((sd * 1.25, -.25, -4.45), (sd * .42, -1.15, -1.75 + br), k), mix((0, -.2, -1), (-sd * .25, -.15, 1), k), mix((sd, 0, .2), (0, 1, .1), k))
def lantern_at(M, power=5.): show('lantern'); LANT.matrix_world = M @ Matrix.Scale(.125, 4); LFLAME.data.energy = power; LFLAME.data.shadow_soft_size = .05
def keeper(f, loc, yaw=0, head=(0, 0, 0), jaw_=.04, open_=.5, brow=-.4, raise_=0., palm=None, lean=0):
    """raise_: 0 lantern hangs at his side, 1 held up beside the face; palm: (x, z) in head units presses the other hand on the glass"""
    show('keeper'); t = f / FPS; KP.root.location = loc; KP.root.rotation_euler = (lean, .012 * math.sin(t * .8), yaw); KP.head.rotation_euler = head; KP.look(0, 0, open_, open_ * .8, brow, jaw_)
    wr = mix((1.72, -.55, -4.3), (1.30, -.80, -1.75), raise_); KP.arm(1, (1.15, .2, -1.95), mix((1.75, .3, -3.2), (2.05, -.05, -2.9), raise_), wr, mix((0, -.25, -1), (0, -.35, 1), raise_), (0, 1, 0))
    if palm: KP.arm(-1, (-1.15, .2, -1.95), (-1.95, .05, -2.7), (palm[0], -.92, palm[1] - .62), (0, -.02, 1), (0, 1, 0))
    else: KP.arm(-1, (-1.15, .2, -1.95), (-1.7, .3, -3.4), (-1.55, -.2, -4.9), None, (-1, 0, .2))
    sw = .10 * math.sin(t * 2.1); bpy.context.view_layer.update(); p = KP.root.matrix_world @ (Vector(wr) * k_); 
    M = Matrix.Translation(p + Vector((0, 0, -.44 if raise_ < .5 else -.36))) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(sw, 4, 'Y'); lantern_at(M)
def put(o, loc, at, color, power, size=.5): o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.data.color = color; o.data.energy = power; o.data.size = size
def camera(loc, look, f, lens=40, focus=None, fst=2.8, hand=1., roll=0):
    t = f / FPS; loc = Vector(loc) + Vector((.010 * math.sin(t * 1.9) + .005 * math.sin(t * 4.3), 0, .008 * math.sin(t * 2.3 + 1) + .005 * math.sin(t * 5.1))) * hand; cam = W.cam
    cam.location = loc; cam.rotation_euler = (Vector(look) - loc).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.z += .005 * math.sin(t * 2.7) * hand; cam.data.lens = lens; cam.data.dof.use_dof = fst < 90; cam.data.dof.focus_distance = (Vector(focus or look) - loc).length; cam.data.dof.aperture_fstop = fst
fogn = [n for m in bpy.data.materials if m.node_tree and any(q.type == 'CAMERA' for q in m.node_tree.nodes) for n in m.node_tree.nodes if n.type == 'EMISSION']; fogr = [n for m in bpy.data.materials if m.node_tree and any(q.type == 'CAMERA' for q in m.node_tree.nodes) for n in m.node_tree.nodes if n.type == 'MAP_RANGE' and n.inputs['Value'].links and n.inputs['Value'].links[0].from_node.type == 'CAMERA']
def air(c, near, far):
    for n in fogn: n.inputs[0].default_value = (*c, 1)
    for n in fogr: n.inputs['From Min'].default_value = near; n.inputs['From Max'].default_value = far
    W.rp.color_ramp.elements[0].color = (*c, 1)
STORM = (.016, .034, .052)
_n = W.wn.new('ShaderNodeTexNoise'); _n.inputs['Scale'].default_value = 5; _n.inputs['Detail'].default_value = 7; _n.noise_dimensions = '4D'; _mp = W.wn.new('ShaderNodeMapping'); _mp.inputs['Scale'].default_value = (1, 1, 3.2); _mr = W.wn.new('ShaderNodeMapRange'); _mr.inputs['From Min'].default_value = .36; _mr.inputs['From Max'].default_value = .68; _mr.inputs['To Min'].default_value = .45; _mr.inputs['To Max'].default_value = 2.6
W.wl.new(W.tc.outputs['Generated'], _mp.inputs[0]); W.wl.new(_mp.outputs[0], _n.inputs['Vector']); W.wl.new(_n.outputs[0], _mr.inputs['Value']); W.wl.new(_mr.outputs[0], W.bg.inputs[1])
def exterior(f, near=12, far=52, tower=True):
    lt = bolt(f); show('ext'); show('beam'); show('tower', tower); sea_at(f); c = np.array(STORM) * (1 + 3.2 * lt); air(tuple(c), near, far); W.rp.color_ramp.elements[1].color = (*(np.array((.005, .010, .018)) * (1 + 4 * lt)), 1); sunl.data.energy = .55 + 5 * lt; sunl.data.color = (.55, .72, 1)
def room(f, lamp=1., cold=5., front=False, mull=True, drops=True, dawn=False):
    show('room'); show('roomlights'); show('skyin'); show('mull', mull); show('drops', drops); show('fwall', front); lt = bolt(f); air((.02, .03, .04), 90, 200); fl = 1 + .05 * math.sin(f * .43) + .04 * math.sin(f * 1.1)
    dlamp.data.energy = 26 * lamp * fl; mat_power(BULB, 9 * lamp * fl); wcold.data.energy = cold + 90 * lt; wcold.data.color = (.62, .72, .82) if dawn else (.40, .62, 1); mat_power(SKYIN, (16 if dawn else 1) + 30 * lt); sunl.data.energy = 0; wbeam.data.energy = 0; clock(-600)
def radio(f, on=1.):
    e = voice('radio', f); mat_power(DIAL, on * (1.0 + 2.2 * e + .12 * math.sin(f * .7))); radl.data.energy = on * (.8 + 2.6 * e); mat_power(LED, on * (3 + 9 * e)); needle.location = (.055 + .10 * math.sin(f * .021) + .035 * e * math.sin(f * 2.3) + .004 * math.sin(f * 1.7), 0, .215)
def door(f, h_=0., slit=1., lamp=1.):
    show('door'); air((.02, .03, .04), 90, 200); sunl.data.energy = 0; DR.rotation_euler = (0, 0, -.030 * abs(h_) - .004 * h_); BR.location = (0, -.010 * abs(h_), .012 * h_); chain(h_); fl = 1 + .06 * math.sin(f * .5) - .25 * min(1, abs(h_)); dl_.data.energy = 22 * lamp * fl; mat_power(BULB, 9 * lamp * fl); mat_power(SLIT, 2.2 * slit); slitl.data.energy = 5 * slit

# ========== SHOTS (f = global frame, a..b = shot range) ==========
def az_to(x, y): return math.atan2(x, -y)
def s_wide(f, a, b):                       # L0a, L12c: the tower in the storm, the beam turning
    k = ease(a, b, f); exterior(f); az = (f - a) * .042 + (-.95 if a == 0 else -1.2); beam(az, 0, 900, .17); mat_power(LAMPG, 22 + 40 * math.exp(-((az % math.pi) / .16) ** 2)); lampl.data.energy = 260
    camera(mix((-2.8, -17.4, 3.3), (-1.9, -14.6, 3.2), k), mix((.1, 0, 5.0), (0, 0, 5.0), k), f, 30, (0, 0, 5), 99, 3)
    if a > 0: keeper(f, (FAR[0] + .15, FAR[1] + 3.0 if False else FAR[1], .70 + KZ), math.pi, raise_=0)
def s_sign(f, a, b):                       # L0b: the rule on the door
    k = ease(a, b, f); door(f, .10 * math.sin(f * .3), .8); put(rim, (DX + 1.2, -1.2, 2.2), (DX, 0, 1.2), (.35, .55, 1), 10); chain(.2 * math.sin(f * .12)); camera((DX + .02, mix((-2.2,), (-1.25,), k)[0], 1.36), (DX + .01, 0, mix((1.22,), (1.33,), k)[0]), f, 40, (DX, 0, 1.36), 3.5)
def s_room(f, a, b):                       # L1: her first night, alone
    k = ease(a, b, f); room(f, 1, 6); radio(f, .8); window_beam((f - a - 62) / 26); wbeam.data.energy *= 1.2; tn = ease(ws(1, 5) - 4, ws(1, 5) + 12, f)
    meera(f, P3(-.02, .30, 0), math.pi - .35 + .20 * tn, .04, (-.06 * tn, 0, .30 - .5 * tn), (0, 0), .35 + .35 * tn); put(rim, P3(-1.6, .9, 2.2), P3(0, .3, 1.2), (.4, .62, 1), 7); put(fill, P3(1.4, -1.3, 1.9), P3(0, .5, 1.0), (1, .62, .34), 6, .8)
    camera(P3(*mix((.75, -2.35, 1.62), (.42, -1.75, 1.48), k)), P3(0, 1.0, 1.22), f, 27, P3(0, .6, 1.2), 4)
def s_radio(f, a, b):                      # L2a, L8a, L12a: the radio speaks
    k = ease(a, b, f); d_ = a > J; room(f, .85 if not d_ else 0, 4 if not d_ else 9, dawn=d_); radio(f, 1); e = voice('radio', f)
    if a > ws(12, 0) - 30: on = ease(a + 8, a + 11, f) * (1 - .8 * (f - a in (13, 14, 18))); radio(f, on); radl.data.energy += 2.0 * on
    c = RD.matrix_world @ Vector((0, 0, 0)); x, y = -.68, 1.0; s_ = -1 if a == CUT[8] else 1
    camera(P3(*mix((x + .34 * s_ + .10, .22, 1.02), (x + .20 * s_ + .08, .42, .98), k)), P3(x + .02, y - .1, .925), f, 38, P3(x, y - .12, .95), 2.0, .6); put(fill, P3(-.2, -.2, 1.7), P3(x, y, .9), (.45, .62, 1), 1.6 if not d_ else 3)
def s_listen(f, a, b):                     # L2b: she listens (seen from the desk)
    k = ease(a, b, f); room(f, .9, 0, front=True); radio(f, 1); meera(f, P3(-.32, .42, 0), math.pi, .03, (.04, .06, .16 - .10 * k), (.10, -.12), .45 + .25 * k, .02, (a + 16, b - 14)); radl.data.energy *= 2.2
    put(rim, P3(-1.4, -.6, 2.0), P3(-.3, .4, 1.2), (.35, .58, 1), 14, .4); put(fill, P3(.5, 1.15, 1.25), P3(-.3, .4, 1.2), (1, .62, .36), 5.0, .3); camera(P3(-.40, mix((1.42,), (1.24,), k)[0], 1.13), P3(-.32, .4, 1.215), f, 42, P3(-.32, .53, 1.2), 2.4)
def pov(f, a, b, tgt, hit, dist):          # the beam finds him on the rocks
    exterior(f, 9, 40, False); x, y = tgt; az0 = az_to(x, y); s_ = (f - hit) / FPS; az = az0 + (.62 * s_ if s_ < 0 else .02 * s_ if s_ < 1.0 else .02 + .8 * (s_ - 1.0) ** 1.5); d_ = math.hypot(x, y); beam(az, math.atan2(ZL + .52 - 1.7, d_), 30000 * (d_ / 13) ** 1.6, .035); keeper(f, (x, y, .72 + KZ), math.pi + az0, (.10, 0, 0), raise_=0); return x, y
def s_far(f, a, b):                        # L3: someone on the far rock
    k = ease(a, b, f); x, y = pov(f, a, b, FAR, ws(3, 7) - 2, 0); camera(mix((.15, -1.7, 4.3), (.02, -2.6, 4.0), k), (x * .8, y, 1.75), f, mix((36,), (48,), k)[0], (x, y, 1.8), 99, 1.6)
def s_near(f, a, b):                       # L4: closer
    k = ease(a, b, f); x, y = pov(f, a, b, NEAR, ws(4, 3) - 1, 0); camera(mix((.1, -.9, 3.9), (.12, -1.3, 3.75), k), (x * .85, y, 1.65), f, mix((36,), (44,), k)[0], (x, y, 1.8), 99, 1.8)
def s_scared(f, a, b):                     # L5: seen through the wet window, "someone is there!"
    k = ease(a, b, f); room(f, 1.1, 0, front=True); G_['skyin'][0].hide_render = True; tk = voice('meera', f); radio(f, .5); window_beam((f - a - 40) / 22, 500, 5); bk_ = ease(ws(5, 1), ws(5, 1) + 14, f)
    meera(f, P3(.27, .84 - .30 * bk_, 0), math.pi, .05 - .10 * bk_, (.06 - .05 * bk_, .03, .02), (.03 * math.sin(f * .4), -.08), .75 + .35 * bk_, .03 + .26 * tk, (a + 9,)); meera_hands_up(f, ease(ws(5, 1) + 2, ws(5, 1) + 20, f) * .9)
    put(rim, P3(1.2, -.3, 2.0), P3(0, .7, 1.2), (1, .52, .2), 12, .4); put(fill, P3(-.7, 2.3, 1.7), P3(.27, .7, 1.2), (.45, .68, 1), 13, .5); camera(P3(.30, mix((2.35,), (1.95,), k)[0], 1.34), P3(.27, .8, 1.235), f, 42, P3(.27, .75, 1.2), 2.8)
def s_clock(f, a, b):                      # L6a: 2:59:57 → 3:00
    k = ease(a, b, f); room(f, .8, 3); clock((f - ws(6, 1) - 6) / FPS); put(fill, P3(.5, .1, 2.0), P3(1.02, 1.3, 1.86), (1, .6, .3), 3.2, .3); camera(P3(*mix((.86, .35, 1.80), (.97, .62, 1.84), k)), P3(1.02, 1.25, 1.86), f, 42, P3(1.02, 1.24, 1.86), 2.4, .5)
def s_knock(f, a, b):                      # L6b: three knocks
    k = ease(a, b, f); h_ = hits(f, KN); door(f, h_, 1.0); dust(f, KN); put(rim, (DX + 1.3, -1.6, 2.3), (DX, 0, 1.1), (.35, .55, 1), 12); q_ = .02 * h_; camera((DX + .25 - .15 * k + q_, -2.9 + .75 * k, 1.05 + q_), (DX, 0, 1.16), f, 35, (DX, 0, 1.2), 4)
def s_shout(f, a, b):                      # L7: he screams behind the door; she stands frozen
    k = ease(a, b, f); h_ = hits(f, VK) * 1.15 + .5 * voice('door', f) * math.sin(f * 2.1); door(f, h_, 1.0 + .5 * voice('door', f)); dust(f, VK); q_ = .018 * h_
    meera(f, (DX - .23, -1.45 - .16 * ease(ws(7, 3), ws(7, 3) + 12, f), 0), math.pi - .12, 0, (-.03, 0, -.10), (0, 0), 1); put(rim, (DX - 1.3, -.9, 2.2), (DX - .3, -1.4, 1.2), (1, .5, .2), 7); put(fill, (DX + 1.5, -1.8, 2.0), (DX, -.6, 1.1), (.35, .56, 1), 12)
    camera((DX + .42 - .16 * k + q_, -3.35 + .5 * k, 1.24 + q_), (DX + .03, -.2, 1.18), f, 34, (DX, -.1, 1.3), 3.2, 1.4)
def s_torn(f, a, b):                       # L8b: she looks from the radio to the door
    k = ease(a, b, f); room(f, .8, 0, front=True); radio(f, 1); tn = ease(ws(8, 4), ws(8, 4) + 14, f); meera(f, P3(-.25, .45, 0), math.pi, .02, (.02, .10 - .16 * tn, .30 - .62 * tn), (.30 - .62 * tn, -.08), .95, .05 + .03 * tn, (ws(8, 4) + 4,)); radl.data.energy *= 2.6
    put(rim, P3(1.2, -.5, 2.0), P3(-.2, .4, 1.2), (.35, .58, 1), 15, .4); put(fill, P3(-.7, 1.15, 1.15), P3(-.25, .4, 1.2), (1, .55, .28), 4.5 + 2.5 * voice('radio', f), .25); camera(P3(-.28, mix((1.28,), (1.12,), k)[0], 1.16), P3(-.25, .45, 1.22), f, 42, P3(-.25, .56, 1.2), 2.4)
def s_window(f, a, b):                     # L9: she goes to the dark window; we go past her to the glass
    k = ease(a, we(9, -1), f); q_ = ease(we(9, -1) - 4, J - 2, f); room(f, .75 - .45 * q_, 3.5 * (1 - .8 * q_)); radio(f, .5); mat_power(SKYIN, .30 + 22 * bolt(f)); meera(f, P3(-.25 + .10 * k, -.42 + .75 * k, 0), math.pi - .10, .03, (0, 0, -.10), (0, 0), .9)
    put(rim, P3(-1.5, .4, 2.2), P3(-.3, .2, 1.2), (.35, .58, 1), 9 * (1 - q_)); camera(P3(*mix(mix((.40, -1.95, 1.42), (.22, -.95, 1.46), k), (.06, .18, 1.52), q_)), P3(.02, 1.33, 1.52), f, 32, P3(.0, 1.3, 1.5), 2.8, 1.2)
def s_scare(f, a, b):                      # the beam hits the window: his face is on the glass
    d_ = f - a; room(f, .10, 0, mull=False); G_['skyin'][0].hide_render = False; mat_power(SKYIN, .10); ln_ = 1 - math.exp(-d_ / 3.0); sh = .010 * math.sin(d_ * 2.9) * math.exp(-d_ / 14)
    keeper(f, P3(.02 + sh, 1.70 - .10 * ln_, 1.50 - .06), 0, (.02 - .10 * ln_, .10 * math.sin(d_ * .5) + .06, .04 * math.sin(d_ * 1.3)), .12 + .85 * min(1, d_ / 5) + .03 * math.sin(d_ * 1.9), 1.0, -1.0, 1., (-1.02, .55))
    LFLAME.data.energy = 9; put(fill, P3(.22, .85, 1.02), P3(0, 1.6, 1.45), (.62, .86, 1), 8.5 * (.8 + .2 * math.sin(d_ * 2.2)), .20); put(rim, P3(-.9, 2.5, 2.2), P3(0, 1.7, 1.5), (.45, .75, 1), 30, .4); camera(P3(.02, .90 + .17 * (1 - math.exp(-d_ / 7)), 1.425), P3(.035, 1.6, 1.445), f, 30, P3(0, 1.50, 1.47), 7, 1)
def s_empty(f, a, b):                      # L10: grey morning, nobody
    k = ease(a, b, f); room(f, 0, 55, dawn=True); radio(f, 0); put(fill, P3(0, -1.6, 2.2), P3(0, .6, .8), (.62, .72, .82), 34, 1.4); clock(4 * 3600 + 12 * 60)
    camera(P3(*mix((-.62, -2.2, 1.55), (.02, -.55, 1.42), k)), P3(*mix((.1, 1.0, 1.15), (.12, .92, .86), k)), f, 27, P3(.12, .9, .8), 4)
def s_book(f, a, b):                       # L11: her handwriting, and the date
    q_ = ease(ws(11, 7) - 6, ws(11, 9) + 4, f); k = ease(a, b, f); room(f, 0, 40, dawn=True); radio(f, 0); bpy.context.view_layer.update(); M = bk.matrix_world; c = mix((.092, -.012, .02), (.074, .078, .02), q_); hgt = mix((.42,), (.225,), q_)[0] - .02 * k
    if a == CUT[12]: c = mix((.088, -.052, .02), (.096, -.064, .02), k); hgt = .30 - .05 * k
    put(fill, P3(-.5, .4, 1.7), P3(.15, .9, .75), (.80, .84, .88), 5, .5); camera(M @ Vector((c[0], c[1] - .05 * (1 - q_) - .025, hgt)), M @ Vector(c), f, 36, M @ Vector(c), 5.6, .35)
def s_doorq(f, a, b):                      # L12b: … or the door?
    k = ease(a, b, f); door(f, .12 * math.sin(f * .9), 1.6, .25); put(rim, (DX + 1.3, -1.6, 2.3), (DX, 0, 1.1), (.40, .62, 1), 9); camera((DX + .05, -2.4 + .5 * k, 1.0), (DX, 0, 1.12), f, 36, (DX, 0, 1.2), 4)
CUT = [0] + [round((L[i]['start'] - .12) * FPS) for i in range(1, 13)]; CUT[3] -= 8; CUT[4] = we(3, -1) + 12; CUT[10] = round((L[10]['start'] - .25) * FPS)
A2, C2, G2, I2, O1, O2 = ws(0, 6) - 4, ws(2, 7) - 4, KN[0] - 14, ws(8, 3) - 3, ws(12, 6) - 5, ws(12, 7) - 4
SH = [(0, A2, s_wide), (A2, CUT[1], s_sign), (CUT[1], CUT[2], s_room), (CUT[2], C2, s_radio), (C2, CUT[3], s_listen), (CUT[3], CUT[4], s_far), (CUT[4], CUT[5], s_near), (CUT[5], CUT[6], s_scared), (CUT[6], G2, s_clock), (G2, CUT[7], s_knock), (CUT[7], CUT[8], s_shout), (CUT[8], I2, s_radio), (I2, CUT[9], s_torn), (CUT[9], J, s_window), (J, J + JF, s_scare), (J + JF, CUT[10], None), (CUT[10], CUT[11], s_empty), (CUT[11], CUT[12], s_book), (CUT[12], O1, s_book), (O1, O2, s_radio), (O2, we(12, 8) + 8, s_doorq), (we(12, 8) + 8, END + 1, s_wide)]
def film(f):
    a, b, fn = next(s_ for s_ in SH if s_[0] <= f < s_[1])
    for g_ in G_:
        if g_ != 'common': show(g_, False)
    fill.data.energy = rim.data.energy = 0; _n.inputs['W'].default_value = f * .0012; W.rp.color_ramp.elements[1].color = (.005, .010, .018, 1)
    if fn: fn(f, a, b)
json.dump(dict(shots=[[a, b, fn.__name__ if fn else 'black'] for a, b, fn in SH], J=J, JF=JF, knocks=KN, beats=VK, bolts=BOLTS), open(ROOT + '/src/lighthouse/shots.json', 'w'))
if __name__ == '__main__':
    lst = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else [f for f in range(F0, F1 + 1, STEP) if next(s_ for s_ in SH if s_[0] <= f < s_[1])[2]]
    if not os.environ.get('FRAMES'): lst += [f for f in range(J, J + JF) if F0 <= f <= F1 and f % 2 == 1 and (f // 2) % 2 == (F0 // 2) % 2]     # the scare runs at full 30 fps
    run(film, lst)

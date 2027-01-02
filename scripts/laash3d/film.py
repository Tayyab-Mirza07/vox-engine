"""Hindi horror short #3 "Aathvi Laash" (FICTION), channel Khaufzada: built, acted and lit in code with Blender, posed from src/laash/timings.json.
usage: blender-env/bin/python scripts/laash3d/film.py OUTDIR first last [step] [scale%] [samples]   env: THREADS, SKIP=1, FRAMES=a,b,c, SHOTS=1 (only write shots.json)
Cast and head rig: scripts/kaali3d/{faces,heads}.py; sheets baked by sheets.py; the channel's lantern: kaali3d/brand.py. Nobody is ever shown under the sheets."""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); sys.path.insert(0, HERE + '/../kaali3d'); A_ = sys.argv[:]
OUTD, F0, F1 = A_[1], int(A_[2]), int(A_[3]); STEP = int(A_[4]) if len(A_) > 4 else 1; SCL = int(A_[5]) if len(A_) > 5 else 50; SMP = int(A_[6]) if len(A_) > 6 else 10; FPS = 30
TM = json.load(open(ROOT + '/src/laash/timings.json')); L = TM['lines']; END = round(TM['total'] * FPS)
def wd(l): return [w for s_ in L[l]['sentences'] for w in s_['words']]
def ws(l, k): return round(wd(l)[k]['start'] * FPS)
def we(l, k): return round(wd(l)[k]['end'] * FPS)
J = we(10, -1) + 26; JF = 30; BACK = J + JF + 16
RING = we(7, -1) + 4                                              # the phone rings until it is picked up
S = [(0, 'wide7'), (ws(0, 6) - 4, 'tag8'), (ws(0, 9) - 6, 'n_fear'), (ws(1, 0) - 10, 'n_first'), (ws(1, 6) - 5, 'k_in'), (ws(2, 0) - 6, 'k_talk'), (ws(2, 6) - 5, 'two'), (ws(3, 0) - 10, 'count1'), (ws(3, 4) - 7, 'n_count'), (ws(3, 6) - 8, 'tag7'),
     (ws(4, 0) - 6, 'flick'), (ws(4, 5) - 6, 'n_turn'), (ws(5, 0) - 7, 'count2'), (ws(5, 3) - 9, 'eight'), (ws(5, 4) - 7, 'n_cry'), (ws(6, 0) - 10, 'k_wrong'), (ws(7, 0) - 8, 'recount'), (ws(7, 4) - 8, 'empty'), (ws(7, 9) - 6, 'phone'),
     (ws(8, 0) - 8, 'n_phone'), (ws(8, 5) - 6, 'k_far'), (we(8, -1) + 4, 'n_who'), (we(9, -1) + 12, 'final'), (J, 'scare'), (J + JF, 'black'), (BACK, 'dawn'), (ws(11, 6) - 8, 'tag8b'), (ws(12, 0) - 8, 'under'), (ws(12, 9) - 6, 'lantern')]
SH = [(a, (S[i + 1][0] if i + 1 < len(S) else END), n) for i, (a, n) in enumerate(S)]
FLICK = [ws(4, 3) - 2, ws(4, 3) + 7, ws(4, 3) + 15]               # the light drops at these frames, longest at the end
if os.environ.get('SHOTS'): json.dump(dict(shots=SH, J=J, JF=JF, BACK=BACK, RING=RING, flick=FLICK, END=END), open(ROOT + '/src/laash/shots.json', 'w')); print(SH); sys.exit()
def at(f): return next(q for q in SH if q[0] <= f < q[1])
FR = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else list(range(F0, min(F1, END), STEP))
FR = [f for f in FR if at(f)[2] != 'black' and not (os.environ.get('SKIP') and os.path.exists(f'{OUTD}/{f:04d}.png'))]
if not FR: print('nothing to do'); sys.exit()
sys.argv = ['faces', OUTD, str(SCL), str(SMP), 'x']; _h = HERE; from faces import *; HERE = _h; from skimage.measure import marching_cubes; import random
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4)); sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 4
env = np.zeros(END + 60); who = np.array([''] * (END + 60), dtype=object); mouth = np.zeros(END + 60)
for l in L:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{ROOT}/public/{l['file']}", '-f', 's16le', '-ac', '1', '-ar', '9000', '-'], capture_output=True).stdout, '<i2') / 32768
    n_ = len(a) // 300; e = np.sqrt((a[:n_ * 300].reshape(n_, 300) ** 2).mean(1)); s0 = round(l['start'] * FPS); env[s0:s0 + n_] = np.maximum(env[s0:s0 + n_], e[:max(0, len(env) - s0)]); who[s0:s0 + n_] = l['who']
    for s_ in l['sentences']:
        for w in s_['words']:
            a0, b0 = int(w['start'] * FPS), int(w['end'] * FPS); mouth[a0:b0] = .55 if any(c in w['w'] for c in 'ोूुौउओऊ') else -.15       # rounded or spread lips
env = np.minimum(1, env / np.percentile(env[env > .01], 88)); env = np.convolve(env, [.25, .5, .25], 'same'); mouth = np.convolve(mouth, np.ones(5) / 5, 'same')
used = {at(f)[2] for f in FR}
# ---------- the room: aisle along +y, four tables on each side; the count goes up the left side and comes back down the right; table 8 is the nearest on the right ----------
def tiles(name, c, scale, rough, axis, grout=(.02, .025, .027), spec=.5):
    m, n, l, o = nodes(name); b = n.new('ShaderNodeBsdfPrincipled'); t = n.new('ShaderNodeTexBrick'); g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = {'z': (0, 0, 0), 'y': (math.pi / 2, 0, 0), 'x': (0, math.pi / 2, math.pi / 2)}[axis]
    l.new(g.outputs['Position'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); t.offset = 0; t.inputs['Scale'].default_value = scale; t.inputs['Color1'].default_value = (*c, 1); t.inputs['Color2'].default_value = (*[x * .80 for x in c], 1); t.inputs['Mortar'].default_value = (*grout, 1); t.inputs['Mortar Size'].default_value = .012; t.inputs['Brick Width'].default_value = .5; t.inputs['Row Height'].default_value = .5
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.7; no.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], no.inputs[0]); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (.42, .40, .34, 1); r.color_ramp.elements[1].color = (1, 1, 1, 1); l.new(no.outputs[0], r.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .85; l.new(t.outputs[0], x.inputs[6]); l.new(r.outputs[0], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color']); q = n.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = rough + .25; q.inputs['To Max'].default_value = rough - .10; l.new(no.outputs[0], q.inputs[0]); l.new(q.outputs[0], b.inputs['Roughness'])
    bp = n.new('ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .003; l.new(t.outputs[1], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.new(b.outputs[0], o.inputs[0]); return m
def quad(name, p, m, par=None): return mesh(name, p, [(0, 1, 2, 3)], m, par)
def box(name, c, s_, m, par=None, bevel=.004):
    x, y, z = (np.array(s_) / 2); v = [(c[0] + i * x, c[1] + j * y, c[2] + k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]; o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, par); o.data.polygons.foreach_set('use_smooth', [False] * 6)
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 2
    return o
def rod(name, a, b, r, m, par=None):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y'); v = [a + q @ Vector((r * math.cos(t), r * math.sin(t), z * d.length)) for z in (0, 1) for t in np.linspace(0, 2 * math.pi, 14, endpoint=False)]; return mesh(name, v, [(i, (i + 1) % 14, 14 + (i + 1) % 14, 14 + i) for i in range(14)], m, par)
def glow(name, c, k): m, n, l, o = nodes(name); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = k; l.new(e.outputs[0], o.inputs[0]); m['e'] = e.name; return m
def setglow(m, k): m.node_tree.nodes[m['e']].inputs[1].default_value = k
TW, TH, TD = tiles('t_end', (.13, .24, .23), 3.0, .32, 'y'), tiles('t_side', (.13, .24, .23), 3.0, .32, 'x'), tiles('t_floor', (.15, .17, .17), 1.6, .26, 'z')
X0, Y0, Y1, H_ = 2.95, -3.2, 6.6, 3.1; paint = princ('paint', (.07, .10, .10), .7)
quad('floor', [(-X0, Y0, 0), (X0, Y0, 0), (X0, Y1, 0), (-X0, Y1, 0)], TD); quad('ceil', [(-X0, Y0, H_), (-X0, Y1, H_), (X0, Y1, H_), (X0, Y0, H_)], paint); quad('end', [(-X0, Y1, 0), (X0, Y1, 0), (X0, Y1, H_), (-X0, Y1, H_)], TW); quad('back', [(-X0, Y0, 0), (-X0, Y0, H_), (X0, Y0, H_), (X0, Y0, 0)], TW)
for sx in (-1, 1): quad('side', [(sx * X0, Y0, 0), (sx * X0, Y1, 0), (sx * X0, Y1, H_), (sx * X0, Y0, H_)], TH)
steel = princ('steel', (.42, .45, .46), .30, Metallic=1.); dark = princ('dark', (.035, .04, .042), .5); door = princ('door', (.085, .125, .12), .45); cardm = princ('card', (.62, .57, .44), .8); ink = princ('ink', (.33, .012, .012), .7)
for sx in (-1, 1): box('leaf', (sx * .47, Y1 - .04, 1.10), (.90, .05, 2.2), door); box('kick', (sx * .47, Y1 - .075, .25), (.86, .01, .4), steel); rod('handle', (sx * .10, Y1 - .10, .95), (sx * .10, Y1 - .10, 1.30), .014, steel)
WINM = glow('win', (.45, .75, 1.), 2.2)
for sx in (-1, 1): quad('glass', [(sx * .47 - .14, Y1 - .07, 1.45), (sx * .47 + .14, Y1 - .07, 1.45), (sx * .47 + .14, Y1 - .07, 1.85), (sx * .47 - .14, Y1 - .07, 1.85)], WINM); rod('bar', (sx * .47, Y1 - .075, 1.45), (sx * .47, Y1 - .075, 1.85), .008, dark)
for k, y in enumerate((-.9, 1.5, 3.9)): box('conduit', (-.9, y, H_ - .03), (.04, 2.4, .04), dark)
# pendant enamel lamps over the aisle
LAMPY = (.35, 2.55, 4.75); BULB = [glow(f'bulb{k}', (.70, .90, 1.), 9) for k in range(3)]; LAMP = []; enam = princ('enamel', (.05, .11, .10), .25, Coat_Weight=.6)
for k, y in enumerate(LAMPY):
    prof = [(.025, 2.62), (.05, 2.60), (.09, 2.56), (.20, 2.49), (.23, 2.46), (.225, 2.455), (.19, 2.48), (.08, 2.54)]; n = 40; mesh('shade', [(r * math.cos(t), y + r * math.sin(t), z) for r, z in prof for t in np.linspace(0, 2 * math.pi, n, endpoint=False)], [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)], enam); rod('cord', (0, y, 2.6), (0, y, H_), .006, dark); v, f = ball(.05); mesh('bulb', [(a, b + y, c + 2.49) for a, b, c in v], f, BULB[k]); LAMP.append(area((0, y, 2.43), (0, y, 0), (.62, .84, 1), 60, .34))
FILL = area((0, 1.2, 3.0), (0, 1.2, 0), (.30, .52, .80), 26, 4.5, 7)
# tables and sheets
SHZ = np.load(HERE + '/sheets.npz')['s'].astype('f4'); nx, ny = SHZ.shape[1:3]; SF = [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)]
def linen():
    m, n, l, o = nodes('linen'); b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.60, .64, .64, 1); b.inputs['Roughness'].default_value = .9; b.inputs['Sheen Weight'].default_value = .3; tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 14; no.inputs['Detail'].default_value = 8; no.inputs['Distortion'].default_value = 1.2; l.new(tc.outputs['Object'], no.inputs[0]); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .010; l.new(no.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    t = n.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (.5, .54, .55, 1); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = .16; l.new(b.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m
LIN = linen(); TZ = .86; TX = 1.78; TY = [0.10, 1.45, 2.80, 4.15, 4.15, 2.80, 1.45, .10]; TS = [-1] * 4 + [1] * 4; TAB = []
def text(s_, m, par, loc, rot, size): c = bpy.data.curves.new('n', 'FONT'); c.body = s_; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .0006; c.offset = .0035; c.materials.append(m); o = link(bpy.data.objects.new('n', c), par); o.location = loc; o.rotation_euler = rot; return o
def table(i):
    e = link(bpy.data.objects.new(f'tab{i}', None)); e.location = (TS[i] * TX, TY[i], TZ); e.rotation_euler = (0, 0, 0 if TS[i] < 0 else math.pi)      # local +x = towards the aisle (the feet)
    box('top', (0, 0, -.025), (1.98, .72, .05), steel, e, .008); [rod('leg', (a, b, -.05), (a, b, -TZ + .06), .018, steel, e) for a in (-.85, .85) for b in (-.28, .28)]; [rod('rail', (-.85, b, -.55), (.85, b, -.55), .010, steel, e) for b in (-.28, .28)]
    for a in (-.85, .85):
        for b in (-.28, .28): v, f = ball(.045); q = mesh('wheel', v, f, dark, e); q.location = (a, b, -TZ + .045); q.scale = (1, .5, 1)
    k = 3 if i == 9 else (i * 2 + 1) % 3; P = SHZ[k].copy()
    if i % 2: P[..., 1] *= -1
    sh = mesh('sheet', P.reshape(-1, 3), SF if not i % 2 else [q[::-1] for q in SF], LIN, e); em = mesh('empty', SHZ[3].reshape(-1, 3), SF, LIN, e); em.hide_render = True
    t = link(bpy.data.objects.new('tag', None), e); t.location = (1.095, .0, -.155); t.rotation_euler = (0, -.12, 0); box('card', (0, 0, 0), (.006, .20, .15), cardm, t, .002); text(str(i + 1), ink, t, (.005, 0, -.004), (math.pi / 2, 0, math.pi / 2), .155); rod('str', (0, -.06, .075), (-.05, -.03, .16), .0015, dark, t); rod('str', (0, .06, .075), (-.05, .03, .16), .0015, dark, t)
    return dict(e=e, sheet=sh, empty=em, P=P.reshape(-1, 3), tag=t)
CLUE = []; TAB = [table(i) for i in range(8)]
def set8(mode):           # 'none' = only the free floor, 'body', 'empty'
    for o in [TAB[7]['e'], *TAB[7]['e'].children_recursive]: o.hide_render = mode == 'none' or o in CLUE
    TAB[7]['sheet'].hide_render = mode != 'body'; TAB[7]['empty'].hide_render = mode != 'empty'
def breathe(k): P = TAB[7]['P'].copy(); d = np.exp(-((P[:, 0] + .36) / .20) ** 2 - (P[:, 1] / .20) ** 2) * (P[:, 2] > .02); P[:, 2] += .030 * k * d; o = TAB[7]['sheet'].data; o.vertices.foreach_set('co', P.astype('f').ravel()); o.update()
# wall phone on a post near the desk (used close), its red lamp blinks with the bell
PH = link(bpy.data.objects.new('phone', None)); PH.location = (-X0 + .02, -1.25, 1.42); PH.rotation_euler = (0, 0, math.pi / 2); red = glow('red', (1, .05, .02), 0); bak = princ('bakelite', (.012, .012, .014), .22, Coat_Weight=1.); chrome = princ('chrome', (.7, .7, .7), .12, Metallic=1.)
box('pb', (0, -.05, 0), (.24, .10, .30), bak, PH, .02); v, f = ball(.012); q = mesh('lamp', v, f, red, PH); q.location = (.085, -.105, .115)
def torus(c, R, r, m, par): n, k = 48, 12; v = [((R + r * math.cos(b)) * math.cos(a) + c[0], r * math.sin(b) + c[1], (R + r * math.cos(b)) * math.sin(a) + c[2]) for a in np.linspace(0, 2 * math.pi, n, endpoint=False) for b in np.linspace(0, 2 * math.pi, k, endpoint=False)]; return mesh('tor', v, [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], m, par)
torus((0, -.105, -.03), .072, .010, chrome, PH); [torus((.055 * math.cos(a), -.108, -.03 + .055 * math.sin(a)), .010, .0035, chrome, PH) for a in np.linspace(.6, 5.6, 10)]; v, f = ball(.024); q = mesh('hub', v, f, chrome, PH); q.location = (0, -.10, -.03); q.scale = (1, .4, 1)
def handset(par):
    t = np.linspace(-1, 1, 40); c = np.stack([.095 * t, 0 * t, .035 * (1 - t ** 2)], 1); r = .013 + .004 * t ** 2; n = 16; v = [(p[0], p[1] + q * math.cos(a), p[2] + q * math.sin(a)) for p, q in zip(c, r) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]; mesh('grip', v, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(39) for j in range(n)], bak, par)
    for sx in (-1, 1):
        pr = [(0, .012), (.020, .012), (.029, .004), (.031, -.014), (.027, -.024), (0, -.026)]; v = [(sx * .092 + a * math.cos(b), a * math.sin(b), z - .004) for a, z in pr for b in np.linspace(0, 2 * math.pi, 28, endpoint=False)]; mesh('cup', v, [(i * 28 + j, (i + 1) * 28 + j, (i + 1) * 28 + (j + 1) % 28, i * 28 + (j + 1) % 28) for i in range(5) for j in range(28)], bak, par)
HS1 = link(bpy.data.objects.new('hs1', None), PH); HS1.location = (0, -.125, .125); HS1.rotation_euler = (0, 0, 0); handset(HS1); [box('cradle', (sx * .055, -.105, .115), (.018, .05, .03), chrome, PH, .004) for sx in (-1, 1)]
HS2 = link(bpy.data.objects.new('hs2', None)); handset(HS2)
# the channel's lantern on a small steel trolley at the head of the aisle
b_ = open(HERE + '/../kaali3d/brand.py').read(); LN = dict(bpy=bpy, np=np, math=math, random=random, rng=np.random.default_rng(5), Vector=Vector, marching_cubes=marching_cubes, col=sc.collection, sc=sc); exec(b_[b_.index('def mat('):b_.index('# ---------- air')], LN); LANT = LN['L']; LANT.scale = (.115,) * 3; LFL = [o for o in LANT.children if o.type == 'LIGHT'][0]; LFM = next(o for o in LANT.children if o.name.startswith('flame'))
TR = link(bpy.data.objects.new('trolley', None)); TR.location = (0, 5.55, 0); box('tt', (0, 0, .80), (.70, .42, .025), steel, TR); [rod('tl', (a, b, 0), (a, b, .80), .012, steel, TR) for a in (-.32, .32) for b in (-.18, .18)]; LANT.location = (0, 5.55, .815)
# things that hang out from under the eighth sheet at dawn: a mustard scarf and a maroon saree border
def hang(name, x, w, ln, m, seed):
    g = np.random.default_rng(seed); a, b = 60, 50; V_ = []
    for i in range(a):
        t = i / (a - 1)
        for j in range(b): u = j / (b - 1) - .5; q = .016 * math.sin(u * 26 + seed + 2 * t) * (.4 + t) + .010 * math.sin(u * 47 + 3 * t); V_.append((x + u * w * (1 + .15 * t), .350 + .03 * float(sm(.55, .8, t)) + q * t * t, -.08 - ln * t + .02 * t * math.sin(u * 9 + seed)))
    return mesh(name, V_, [(i * b + j, (i + 1) * b + j, (i + 1) * b + j + 1, i * b + j + 1) for i in range(a - 1) for j in range(b - 1)], m, TAB[7]['e'])
CLUE = [hang('scarf', -.10, .30, .56, cloth_mat('mustard2', (.62, .24, .025)), 3), hang('saree', .52, .26, .50, LIN, 5), hang('saree2', .36, .07, .505, cloth_mat('border2', (.20, .018, .022)), 5)]
# ---------- cast ----------
NN = used & {'n_fear', 'n_first', 'two', 'n_count', 'n_turn', 'n_cry', 'n_phone', 'n_who', 'final'}; KK = used & {'k_in', 'k_talk', 'two', 'k_wrong', 'k_far', 'final'}
NA = naina() if NN else None; KA = kamla() if KK else None; GH = (eight() if os.environ.get('EIGHT') else kamla(True)) if 'scare' in used else None
def tree(o): return [o, *o.children_recursive]
def put(h, p, yaw=0.):                                           # the eyes of h go to the world point p, turned by yaw
    q = Matrix.Rotation(yaw, 3, 'Z'); h.root.rotation_euler = (0, 0, yaw); h.root.location = Vector(p) - q @ Vector(B([0, h.ey - .18, h.ez])); [setattr(o, 'hide_render', False) for o in tree(h.root)]; return Vector(p)
def eyew(h): return h.root.matrix_basis @ ec(h)
def mixx(*pairs):
    U, T = {}, {}
    for (u, t), k in pairs:
        for x, v in u.items(): U[x] = U.get(x, 0) + v * k
        for x, v in t.items(): T[x] = T.get(x, 0) + v * k
    return U, T
def act(h, f, ex, gaze, head, name=None, open_=.62, nerve=0., seed=0, blink=True):
    """expression + lips from the voice + blinks + small eye jumps + breathing"""
    U, T = ex; t = f / FPS; k = env[f] if name and who[f] == name else 0.; m = mouth[f]
    U = dict(U); U['JawDrop'] = U.get('JawDrop', 0) * (1 - .5 * k) + open_ * k * (1 - .35 * max(0, m)); U['LipsKiss'] = U.get('LipsKiss', 0) + max(0, m) * k * .8
    for sd in ('Left', 'Right'): U[f'Mouth{sd}PullSide'] = U.get(f'Mouth{sd}PullSide', 0) + max(0, -m) * k * .8
    g = np.random.default_rng(seed + 100); bl = 0.
    if blink:
        b = 0.
        while b < 80: b += g.uniform(1.6, 3.6); bl = max(bl, 1 - abs(t - b) / .10)
    for sd in ('Left', 'Right'): U[sd + 'UpperLidOpen'] = U.get(sd + 'UpperLidOpen', 0) * (1 - bl); U[sd + 'UpperLidClosed'] = U.get(sd + 'UpperLidClosed', 0) + bl
    j = np.random.default_rng(seed + int(t / .7)).normal(0, 1, 2) * .022; sh = nerve * np.array([math.sin(f * 1.9), math.sin(f * 2.4 + 1), math.sin(f * 1.5 + 2)]) * .007
    h.pose(U, targets=T, gaze=(gaze[0] + j[0], gaze[1] + j[1], *gaze[2:]), head=(head[0] + .012 * math.sin(t * 2.1 + seed) + .045 * k * math.sin(t * 7 + seed) + sh[0], head[1] + .015 * math.sin(t * 1.3 + seed) + sh[1], head[2] + .010 * math.sin(t * 1.7 + seed) + sh[2]))
WORRY = mixx((CALM, .4), (FEAR, .30)); SMILE = lr({'*CheekUp': .45, '*LowerLidUp': .2}), lr({'mouth-corner-puller': .75, 'eyebrows-*-inner-up': .25}); SCREAM = lr({'*UpperLidOpen': 1.6, 'JawDrop': 1.55, 'UpperLipUp': 1.6}), lr({'mouth-open': .8, 'mouth-retraction': .4, 'eyebrows-*-down': 1.2, 'nose-*-elevation': .9, 'nose-*-dilatation': 1, 'neck-platysma': 1})
STILL = lr({'*UpperLidOpen': .35}), {}
TMP = []; FACEC = Vector((.0, -1.05, 1.52))                       # where the people stand: at the near end of the aisle, the tables behind them
def lt(*a): TMP.append(area(*a)); return TMP[-1]
def face_light(c, warm=1., cold=1., rim=1.): lt(c + Vector((-.55, -.55, .28)), c, WARM, 7.5 * warm, .28); lt(c + Vector((.55, .38, .30)), c, COLD, 13 * rim, .35, .7); lt(c + Vector((.45, -.65, -.05)), c, (.55, .70, 1), .9 * cold, .6)
def look(p, q, lens, fst=8., focus=None, roll=0.):
    p, q = Vector(p), Vector(q); cam.location = p; cam.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.rotate_axis('Z', roll); cam.data.lens = lens; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fst; cam.data.dof.focus_distance = max(.1, ((Vector(focus) if focus is not None else q) - p).length)
def ease(a, b, x): return float(sm(a, b, x))
def feet(i): return Vector((TS[i] * (TX - 1.09), TY[i], TZ))
def cam_table(i, d=1.0):          # looking at table i from the aisle: number card in front, the shape behind it
    q = feet(i); return Vector((q.x - TS[i] * 1.30 * d, q.y - .42, 1.72)), Vector((q.x + TS[i] * .34, q.y, TZ + .02))
def count_cam(f, marks):          # marks: [(frame, table)]: a quick turn just before each number, then a slow push
    i = max([k for k, (a, _) in enumerate(marks) if f >= a - 5] or [0]); a, b = marks[i]; p1, q1 = cam_table(b); d = Vector((0, 0, 0))
    if i: p0, q0 = cam_table(marks[i - 1][1]); k = ease(a - 5, a + 4, f); p, q = p0.lerp(p1, k), q0.lerp(q1, k)
    else: p, q = p1, q1
    z = .06 * ease(a, a + 40, f); return p.lerp(q, z), q
def pose(f):
    a, b, n = at(f); t = (f - a) / FPS; u = (f - a) / max(1, b - a); hh = .006
    [bpy.data.objects.remove(o) for o in TMP]; TMP.clear()
    for h in (NA, KA, GH):
        if h: [setattr(o, 'hide_render', True) for o in tree(h.root)]; [bpy.data.objects.remove(o) for o in h.tears]; h.tears = []
    dawn = n in ('dawn', 'tag8b', 'under', 'lantern'); k = 1.; set8('none'); breathe(0); [setattr(o, 'hide_render', True) for o in [*CLUE, *tree(HS2)]]; [setattr(o, 'hide_render', False) for o in tree(HS1)]
    after = f >= ws(5, 0) - 7
    if after: set8('body')
    if n in ('tag8',): set8('body')
    if n in ('empty', 'phone', 'n_phone', 'k_far', 'n_who', 'final'): set8('empty')
    if n == 'flick':
        for q, w in zip(FLICK, (3, 3, 13)):
            if q <= f < q + w: k = .10 if (f - q) % 5 else .5
    k *= 1 + .03 * math.sin(f * 1.7) * math.sin(f * .31); fl = 1 + .16 * math.sin(f * .9) * math.sin(f * .37 + 1); close = n[0] in 'nk' and n != 'k_far' or n in ('two', 'final')
    for q, m, w in zip(LAMP, BULB, (1, 1, 1)): q.data.energy = (26 if dawn else 75 if not close else 60) * k; q.data.color = (.80, .88, 1) if dawn else (.55, .80, 1); setglow(m, (1.5 if dawn else 11) * k)
    FILL.data.energy = (190 if dawn else 24) * (k if not dawn else 1); FILL.data.color = (.66, .76, .92) if dawn else (.26, .50, .82); setglow(WINM, 9 if dawn else 2.2); BG.inputs[1].default_value = 1; setglow(red, 0); LFL.data.energy = 5.5 * fl; LFM.scale = (1, 1, 1 + .03 * math.sin(f * 1.1))
    if n == 'wide7': look((.10, -3.05 + .55 * u, 1.86), (.02, 2.2, .72), 27, 11, (0, 1.0, .9), .006 * math.sin(t))
    elif n == 'tag8': p, q = cam_table(7, .92); breathe(math.sin(max(0, t - .35) * 4.2) * (t > .35)); look(p.lerp(q, .10 * u), q, 34, 8, feet(7)); lt(Vector((1.2, -1.3, 1.9)), TAB[7]['e'].location, COLD, 14, .4)
    elif n in ('wide', 'flick'): look((-.35 + .10 * u, -3.0 + .25 * u, 2.45), (.15, 2.0, .55), 26, 11, (0, 1.5, .9), .012); 
    elif n == 'count1': look(*count_cam(f, [(ws(3, i), i) for i in range(4)]), 33, 8, None)
    elif n == 'tag7': p, q = count_cam(f, [(ws(3, 5) - 3, 5), (ws(3, 6), 6)]); look(p, q, 33, 8)
    elif n == 'count2': look(*count_cam(f, [(ws(5, 0), 4), (ws(5, 1), 5), (ws(5, 2), 6)]), 33, 8)
    elif n == 'eight': p, q = count_cam(f, [(ws(5, 2), 6), (ws(5, 3), 7)]); z = ease(ws(5, 3), ws(5, 3) + 18, f); look(p.lerp(q, .16 * z), q, 33, 8, None, .05 * z); lt(Vector((1.2, -1.3, 1.9)), TAB[7]['e'].location, COLD, 10, .4)
    elif n == 'recount': 
        v = min(1, u * 1.02) * 7; i = min(6, int(v)); e_ = ease(.35, 1, v - i); p0, q0 = cam_table(i); p1, q1 = cam_table(i + 1); look(p0.lerp(p1, e_), q0.lerp(q1, e_), 30, 8)
    elif n == 'empty': c = TAB[7]['e'].location; look((.35 - .10 * u, -1.25 + .10 * u, 1.95 - .10 * u), c + Vector((-.55 + .75 * ease(0, .8, u), .0, .0)), 34, 8, c); lt(Vector((1.0, -1.4, 2.1)), c, COLD, 16, .35)
    elif n == 'phone':
        c = PH.location; r_ = f >= RING and (f - RING) % 26 < 17; sh = .004 * math.sin(f * 2.9) * r_; HS1.location = (sh, -.125, .125 + abs(sh)); setglow(red, 40 if r_ else 0); look(c + Vector((1.05 - .35 * u, -.42 + .12 * u, .10)), c + Vector((.06, 0, .0)), 50, 5); lt(c + Vector((.6, -.7, .5)), c, WARM, 5, .2); lt(c + Vector((.6, .8, .3)), c, COLD, 7, .3)
        if r_: lt(c + Vector((.35, -.12, .22)), c, (1, .06, .03), 2.2, .08)
    elif n == 'k_far':            # she stands at the far end of the aisle, against the lamp
        c = put(KA, (0, 4.95, 1.42)); act(KA, f, STILL, (0, 0), (.16, 0, .10), blink=False, seed=4); look((.0, -1.9 + .9 * u, 1.50), (0, 4.9, 1.18), 58, 9, c); [setattr(o, 'hide_render', True) for o in [*tree(TR), *tree(LANT)]]; LAMP[2].data.energy = 16; lt((-.7, 6.35, 2.3), c, (.5, .8, 1), 60, .8); lt((.8, 6.3, 1.2), c, (.5, .8, 1), 22, .5); FILL.data.energy = 5; LAMP[1].data.energy = 14; LAMP[0].data.energy = 30; setglow(BULB[2], 3)
        BODY.hide_render = False; [setattr(o, 'hide_render', True) for o in tree(KA.root) if '_sleeve' in o.name]
        for o, Q, kk in KA.soft:
            if '_top' in o.name: o.hide_render = True; continue
            y_ = Q[:, 1] - KA.ey; w_ = sm(-.9, -2.0, y_)[:, None] if False else np.clip((-.9 - y_) / 1.1, 0, 1)[:, None]; q_ = Q.copy(); q_[:, 0] *= 1 - .22 * w_[:, 0]; q_[:, 2] = KA.ez - .6 + (Q[:, 2] - KA.ez + .6) * (1 + .25 * w_[:, 0]); q_[:, 1] -= .4 * w_[:, 0]; o.data.vertices.foreach_set('co', B(q_).astype('f').ravel()); o.data.update()
    elif n == 'scare':
        c = put(GH, FACEC); act(GH, f, SCREAM, (0, .05, .05), (-.02, .03 * math.sin(f * 2.1), -.09 + .05 * math.sin(f * 1.6)), blink=False); c = eyew(GH); d = .40 - .07 * u; cam.location = c; look(c + Vector((0, -d, -.03)), c + Vector((0, 0, -.012)), 42, 5, c + Vector((0, -.06, 0))); lt(c + Vector((-.25, -.6, -.45)), c, (1, .13, .06), 5.5, .2); lt(c + Vector((.4, -.45, .4)), c, (.65, .85, 1), 3.6, .2); lt(c + Vector((.4, .5, .2)), c, (1, .1, .05), 12, .3); [setattr(q.data, 'energy', 8) for q in LAMP]
    elif n == 'dawn': look((.10, -2.35 - .55 * u, 1.80), (.05, 2.2, .70), 27, 11, (0, 1.0, .9))
    elif n == 'tag8b': p, q = cam_table(7, .95); look(p.lerp(q, .02 + .16 * u), q, 34, 8, feet(7))
    elif n == 'under': c = TAB[7]['e'].location; z = ease(ws(12, 6) - 14, ws(12, 6) + 4, f); z2 = ease(ws(12, 7) - 10, ws(12, 7) + 6, f); [setattr(o, 'hide_render', False) for o in CLUE]; xa = -.95 + .43 * z + .62 * z2; look((c.x + xa - .12, -1.50 + .10 * u, .95), (c.x + xa, c.y, .58), 40, 7, (c.x + xa, c.y - .45, .7)); lt(Vector((c.x - .6, -1.7, 1.9)), c, (.80, .88, 1), 14, .5)
    elif n == 'lantern': c = Vector(LANT.location) + Vector((0, 0, .19)); set8('body'); LFL.data.energy = 9 * fl; [setattr(q.data, 'energy', 16) for q in LAMP]; FILL.data.energy = 40; look((-.32 + .10 * u, 4.15 + .35 * u, 1.22), c + Vector((0, 0, .02)), 52, 3.2, c)
    else:                                                             # the faces
        c = put(NA if n[0] == 'n' or n in ('two', 'final') else KA, FACEC)
        LFL.data.energy = 9 * fl
        if n == 'n_fear': face_light(c); NA.paint(N0, blush=.08, dark=.42); act(NA, f, FEAR, (-.10 + .30 * math.sin(t * 2.2), .02), (-.03, .10, .04), nerve=1.3, seed=1); shoot(eyew(NA), (.02, -.80 + .14 * u, -.02), 66, (0, 0, -.02))
        if n == 'n_first': face_light(c); NA.paint(N0, blush=.16, dark=.30); act(NA, f, mixx((CALM, .7), (FEAR, .22)), (.25 * math.sin(t * 1.4 + .6), -.04), (.03, .20 * math.sin(t * .9 + .5), .03), seed=2); shoot(c, (.05 - .06 * u, -1.28 + .24 * u, .03), 60, (0, 0, -.07))
        if n in ('k_in', 'k_talk'): r_ = ease(0, 1.0, t) if n == 'k_in' else 1; face_light(c, .9 * r_, .9, .55 + .45 * r_); KA.paint(K0, lips=(.22, .085, .07), dark=.35, blush=.10); act(KA, f, mixx((STILL, 1 - r_), (KIND, r_)), (.06, -.03), (.10 - .06 * r_, .14, -.05 + .02 * math.sin(t)), 'kamla', .50, seed=4); shoot(c, (.03, (-1.12 if n == 'k_in' else -.94) + .10 * u, .02), 66, (0, 0, -.04))
        if n == 'two': face_light(c); d = put(KA, c + Vector((.27, .26, .015)), -.32); NA.paint(N0, blush=.16, dark=.30); KA.paint(K0, lips=(.22, .085, .07), dark=.35, blush=.10); act(NA, f, mixx((CALM, .5), (SMILE, .45 * ease(.6, 1.4, t)), (FEAR, .12)), (.30 - .30 * ease(.5, .9, t), .0), (.02 + .07 * math.sin(min(1, max(0, t - 1.0) / .5) * math.pi), -.16, .03), seed=2); act(KA, f, KIND, (-.42, -.05), (.04, -.12, .03), 'kamla', .50, seed=4); lt(d + Vector((-.25, -.75, .30)), d, WARM, 3.2, .3); shoot(c + Vector((.085, .05, 0)), (.0, -1.24 + .08 * u, .02), 60, (0, 0, -.05), fst=5.6, focus=c + Vector((.1, .08, 0)))
        if n == 'n_count': face_light(c); NA.paint(N0, blush=.12, dark=.34); act(NA, f, mixx((CALM, .5), (FEAR, .22)), (.38 - .10 * ease(ws(3, 5) - 6, ws(3, 5), f), -.10), (.06 + .06 * math.sin(max(0, f - ws(3, 4)) / 29 * math.pi) ** 2, .16 - .14 * ease(ws(3, 5) - 6, ws(3, 5), f), .0), 'naina', .55, seed=5); shoot(c, (.10, -.92 + .06 * u, -.01), 66, (0, 0, -.04))
        if n == 'n_turn': face_light(c, .75, 1, 1.1); NA.paint(N0, blush=.08, dark=.40); z = ease(.15, .55, t); act(NA, f, mixx((CALM, .3), (FEAR, .30 + .35 * z)), (.30 - .62 * z, -.02), (.0, .34 - .52 * z, .03), nerve=.7, seed=6); shoot(c, (.03, -.98 + .12 * u, -.01), 66, (0, 0, -.03))
        if n == 'n_cry': face_light(c, .85, 1, 1.1); NA.paint(N0, blush=.20, dark=.45, tearful=1.); act(NA, f, mixx((CRY, .75), (FEAR, .45)), (.34 * ease(.3, .6, t) * (1 - ease(1.0, 1.4, t)), .10), (.06, -.10 + .14 * math.sin(t * 1.1), -.05), 'naina', .85, nerve=1.4, seed=7); z = .35 + .65 * u; [NA.tear(sd, x, y0, y0 + (y1 - y0) * z, w, d, s_) for sd, x, y0, y1, w, d, s_ in ((1, .02, -.13, -.95, .011, .024, 1), (-1, .03, -.13, -.70, .010, .024, 2))]; shoot(eyew(NA), (-.02, -.78 + .10 * u, -.03), 66, (0, 0, -.02))
        if n == 'k_wrong': z = ease(ws(6, 4) - 6, ws(6, 4) + 16, f); face_light(c, .75 - .35 * z, 1, 1.2); lt(c + Vector((.05, -.5, -.5)), c, (.55, .80, 1), 1.6 * z + .3, .2); KA.paint(K0, lips=(.20, .06, .055), dark=.45 + .35 * z, blush=0); act(KA, f, mixx((KIND, 1 - z), (WRONG, z)), (0, .02 + .16 * z), (.05 + .15 * z, .02, .10 * z), 'kamla', .5, blink=False, seed=8); shoot(eyew(KA), (0, -.92 + .22 * u, .02), 66, (0, 0, -.02))
        if n == 'n_phone':
            face_light(c, .8, 1, 1.1); NA.paint(N0, blush=.10, dark=.40, tearful=.4); z = ease(ws(8, 1), ws(8, 4), f); act(NA, f, mixx((WORRY, 1 - z), (FEAR, .75 * z)), (-.10 - .25 * math.sin(t * 1.2), .02), (.04, .22 - .10 * z, .20), nerve=.5 + .6 * z, seed=9); HS2.parent = None; Hh = eyew(NA); [setattr(o, 'hide_render', False) for o in tree(HS2)]; ax_ = Vector((.10, -.36, -.93)).normalized(); az_ = Vector((-1, -.22, 0)); az_ = (az_ - ax_ * az_.dot(ax_)).normalized(); ay_ = az_.cross(ax_); HS2.rotation_euler = Matrix((ax_, ay_, az_)).transposed().to_euler(); HS2.location = Hh + Vector((-.112, .035, -.012)) + ax_ * .092; shoot(Hh, (.02, -.98 + .14 * u, -.01), 66, (-.01, 0, -.035))
        if n == 'n_who': NA.paint(N0, blush=.12, dark=.48, tearful=.9); face_light(c, .55, 1, 1.0); act(NA, f, mixx((FEAR, .85), (CRY, .35)), (.05, .04), (.02, .04, -.03), 'naina', .6, nerve=1.6, seed=10); NA.tear(1, .02, -.13, -.13 - .85 * u, .011, .024, 1); shoot(eyew(NA), (.0, -.74 + .10 * u, -.02), 66, (0, 0, -.02))
        if n == 'final':       # the same picture as 'two', but now we know
            z = ease(4, 40, f - a); w = ease(ws(10, 3) - 4, ws(10, 3) + 22, f); e_ = ease(we(10, -1) - 4, we(10, -1) + 14, f); face_light(c, .50, 1, .9); d = put(KA, c + Vector((.25 - .02 * w, .30 - .06 * w, -.20 + .20 * z)), -.30); NA.paint(N0, blush=.08, dark=.50, tearful=.9); KA.paint(K0, lips=(.20, .06, .055), dark=.80, blush=0); act(NA, f, mixx((FEAR, .85 + .2 * w), (CRY, .3)), (.05 + .52 * e_, .02), (.02, -.04 - .06 * e_, -.02), nerve=1.8, seed=10); act(KA, f, mixx((KIND, 1 - w), (WRONG, w)), (-.40, .04), (.12, -.10, .16 * w), 'kamla', .45, blink=False, seed=4); lt(d + Vector((.10, -.55, -.45)), d, (.50, .78, 1), 1.0 + 1.4 * z, .2); shoot(c + Vector((.085, .05, 0)), (.0, -1.20 + .22 * u, .02), 60, (0, 0, -.05), fst=4., focus=c.lerp(d, .15 + .75 * ease(ws(10, 0) - 10, ws(10, 0) + 8, f)))
    j_ = Vector((math.sin(t * 1.9 + a), math.sin(t * 1.4 + a * 2), math.sin(t * 2.3 + a))) * (.0016 if close else .006); cam.location += j_
# a dark saree column for the far shot (her body below the head rig)
if 'k_far' in used:
    pr = [(.06, 1.36, .05), (.17, 1.27, .10), (.225, 1.12, .13), (.215, .85, .135), (.225, .55, .15), (.25, .25, .17), (.28, .01, .20)]; n = 120; q = np.linspace(0, 1, 40); pz = np.array(pr); I = [np.interp(q, np.linspace(0, 1, 7), pz[:, i]) for i in range(3)]; I = [np.convolve(np.pad(x, 3, 'edge'), np.ones(7) / 7, 'valid') for x in I]; th = np.linspace(0, 2 * math.pi, n, endpoint=False)
    V_ = [((I[0][i] + .012 * q[i] * math.sin(t_ * 17 + 2 * math.sin(q[i] * 4))) * math.cos(t_), 5.02 + (I[2][i] + .012 * q[i] * math.sin(t_ * 17)) * math.sin(t_), I[1][i]) for i in range(40) for t_ in th]; BODY = mesh('kbody', V_, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(39) for j in range(n)], princ('sari3', (.42, .44, .43), .9))
    for f_ in [0]: BODY.hide_render = True
_p = pose
def pose(f):
    if 'k_far' in used: BODY.hide_render = True
    [setattr(o, 'hide_render', False) for o in [*tree(TR), *tree(LANT)]]; _p(f)
import time
for f in FR:
    if os.environ.get('SKIP') and os.path.exists(f'{OUTD}/{f:04d}.png'): continue
    t0 = time.time(); pose(f); sc.cycles.seed = f; sc.render.filepath = f'{OUTD}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', f, at(f)[2], round(time.time() - t0, 1), flush=True)

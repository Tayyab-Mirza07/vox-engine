"""3D props for MH370 Part 2 (plain, unbranded): <blender python> scripts/mh370b/props.py <name> [px] -> public/mh370b/props/<name>.png (alpha)."""
import bpy, math, sys
from mathutils import Vector
name = sys.argv[1]; px = int(sys.argv[2]) if len(sys.argv) > 2 else 1100
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def mat(n, c, r=.4, m=0., e=0.):
    k = bpy.data.materials.new(n); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    return k
WHITE = mat('w', (.82, .84, .87), .28); GREY = mat('g', (.42, .45, .5), .35, .3); DARK = mat('d', (.03, .035, .045), .45); METAL = mat('m', (.6, .62, .66), .25, .9)
GOLD = mat('gold', (.75, .45, .12), .3, .9); PANEL = mat('pan', (.02, .05, .16), .15, .3); RED = mat('r', (.55, .03, .03), .4); BLUE = mat('b', (.03, .08, .3), .35); GLASS = mat('gl', (.01, .012, .02), .05)
def mesh(n, v, f, m, smooth=True):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.materials.append(m)
    if smooth: me.shade_smooth()
    return o
def tube(n, prof, m, seg=48, loc=(0, 0, 0)):
    """prof: [(x, radius, zoffset)] lathe along X."""
    v = []; f = []
    for x, r, z in prof:
        for k in range(seg):
            a = 2 * math.pi * k / seg; v.append((x + loc[0], r * math.sin(a) + loc[1], z + r * math.cos(a) + loc[2]))
    for i in range(len(prof) - 1):
        for k in range(seg):
            a = i * seg + k; b = i * seg + (k + 1) % seg; f.append((a, b, b + seg, a + seg))
    return mesh(n, v, f, m)
def foil(n, secs, m):
    """secs: [(leading x, y, z, chord, thickness)], a wing skin; x forward is +."""
    P = [(0, 0), (.03, .5), (.12, .85), (.3, 1), (.55, .75), (.8, .33), (1, 0), (.8, -.2), (.55, -.4), (.3, -.55), (.12, -.5), (.03, -.3)]
    v = []; f = []; N = len(P); up = n.startswith('fin')
    for x, y, z, c, t in secs:
        for u, w in P: v.append((x - u * c, y + (w * t if up else 0), z + (0 if up else w * t)))
    for i in range(len(secs) - 1):
        for k in range(N): f.append((i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k))
    f.append(tuple(range(N))); f.append(tuple(range((len(secs) - 1) * N, len(secs) * N)))
    o = mesh(n, v, f, m, True)
    return o
def box(n, s, l, m, bev=.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=l, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4
    return o
def cyl(r, d, l, m, rot=(0, 0, 0), v=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=l, rotation=rot, vertices=v); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(); return o
def light(l, e, s, c=(1, 1, 1), t=(0, 0, 0)):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.size = s; d.color = c; o = bpy.data.objects.new('l', d); o.location = l; o.rotation_euler = (Vector(t) - Vector(l)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
def cam(l, t, ortho=None, lens=60):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = l; o.rotation_euler = (Vector(t) - Vector(l)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    sc.collection.objects.link(o); sc.camera = o; c.clip_end = 1000; return o
def jet():
    # 777-200 proportions in metres: 63.7 long, 60.9 span, 6.2 wide
    L = 31.8
    tube('fus', [(L, .02, -.7), (L - .5, .7, -.65), (L - 1.6, 1.45, -.45), (L - 3.4, 2.2, -.22), (L - 6, 2.85, -.04), (L - 9, 3.1, 0), (-10, 3.1, 0), (-17, 2.75, .32), (-23, 1.9, 1.05), (-28, 1.0, 1.75), (-L + .6, .35, 2.1), (-L, .05, 2.15)], WHITE, 64)
    # cockpit glass
    for s in (1, -1):
        for y, x, w in ((.42, L - 3.05, .75), (1.2, L - 3.35, .8), (1.78, L - 4.1, .75)):
            box('cg', (.75, w, .06), (x - .1, s * y, -.2 + math.sqrt(2.28 ** 2 - y * y)), GLASS, .02, (s * -math.asin(min(.95, y / 2.4)), .46, 0))
    for s in (1, -1):
        foil('w', [(9.5, s * 1.5, -1.5, 14.5, 1.0), (6.6, s * 4.6, -1.35, 11.6, .85), (1.2, s * 11, -.75, 7.8, .5), (-6.5, s * 21, .3, 4.6, .28), (-12.2, s * 29, 1.15, 2.0, .12), (-13.6, s * 30.4, 1.35, .6, .05)], WHITE)
        foil('h', [(-22.5, s * .8, 1.3, 6.4, .4), (-28.2, s * 10.6, 1.9, 2.3, .14)], WHITE)
        # flap and aileron lines, leading-edge metal
        foil('le', [(9.62, s * 3.2, -1.38, .5, .5), (6.72, s * 4.6, -1.3, .45, .45), (1.32, s * 11, -.72, .35, .3), (-6.4, s * 21, .32, .25, .18), (-12.1, s * 29, 1.16, .16, .09)], METAL)
        for y0, y1 in ((4, 8.6), (9.4, 10.8), (11.4, 20.4), (21, 27.5)):
            te = lambda y: (-4.8 if y < 11 else -4.8) if y < 9.5 else -5.2 - (y - 9.5) * .47
            x0, x1 = te(y0) + 1.3, te(y1) + 1.1; z0, z1 = -1.1 + .06 * y0 + .35, -1.1 + .075 * y1 + .3
            v = [(x0, s * y0, z0), (x1, s * y1, z1), (x1 - .13, s * y1, z1), (x0 - .13, s * y0, z0)]; mesh('fl', v, [(0, 1, 2, 3)], DARK, False)
        e = (3.6, s * 9.6, -2.9)
        tube('nac', [(4.0, 1.62, 0), (4.35, 1.8, 0), (3.6, 1.98, 0), (1.5, 2.0, 0), (-.6, 1.75, 0), (-1.7, 1.45, 0)], WHITE, 40, e)
        tube('lip', [(4.36, 1.62, 0), (4.44, 1.78, 0), (4.1, 1.93, 0)], METAL, 40, e)
        tube('core', [(-1, 1.3, 0), (-2.6, .85, 0), (-3.6, .1, 0)], GREY, 32, e)
        cyl(1.6, .1, (e[0] + 3.4, e[1], e[2]), DARK, (0, math.pi / 2, 0))
        tube('spin', [(4.0, .02, 0), (3.6, .45, 0)], METAL, 24, e)
        box('pyl', (5.0, .35, 1.2), (e[0] - .4, e[1], -1.35), WHITE, .1)
        n = 0
        for k in range(58):
            x = 25 - k * .82
            if k in (6, 7, 21, 22, 41) or x > 22.4 or x < -11.5: continue
            box('win', (.3, .05, .42), (x, s * 3.06, .62), GLASS, .02)
        box('st1', (32.5, .04, .22), (6, s * 3.09, -.32), RED, 0); box('st2', (32.5, .04, .3), (6, s * 3.08, -.62), BLUE, 0)
        for x in (21.6, 8.5, -9.2): box('door', (1.05, .03, 1.9), (x, s * 3.075, .35), GREY, .05)
    foil('fin', [(-19.5, 0, 2.2, 8.8, .5), (-28.4, 0, 12.2, 3.3, .18)], WHITE)
    foil('fintop', [(-24.6, 0, 7.6, 6.2, .36), (-28.3, 0, 12.0, 3.45, .2)], BLUE)
if name.startswith('jet'):
    jet()
    if name == 'jet-top':
        cam((0, 0, 100), (0, 0, 0), 67); light((30, 40, 60), 90000, 25, (1, .97, .9)); light((-40, -50, 40), 22000, 30, (.5, .65, 1))
    else:  # high three-quarter view from ahead and to the side, lit like dawn
        cam((74, -78, 30), (-2, -4, 0), None, 52); light((-20, -90, 6), 160000, 30, (1, .72, .42)); light((40, 30, 80), 60000, 40, (.45, .6, 1)); light((80, -20, 10), 30000, 30, (.6, .72, 1))
elif name == 'sat':
    box('bus', (2.2, 2.2, 3), (0, 0, 0), GOLD, .08)
    for s in (1, -1):
        cyl(.06, 1.6, (s * 1.9, 0, 0), METAL, (0, math.pi / 2, 0))
        for k in range(3):
            box('p', (3.1, .06, 2.7), (s * (4.2 + k * 3.25), 0, 0), PANEL, .01)
            for j in range(1, 6): box('pl', (.03, .08, 2.7), (s * (4.2 + k * 3.25) - 1.55 + j * .52, 0, 0), METAL, 0)
            for j in range(1, 5): box('pl', (3.1, .08, .03), (s * (4.2 + k * 3.25), 0, -1.35 + j * .54), METAL, 0)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.9, segments=48, ring_count=24, location=(0, 0, -.4)); o = bpy.context.object
    me = o.data; import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z > -1.05], context='VERTS'); b.to_mesh(me); me.materials.append(WHITE); me.shade_smooth()
    o.scale = (1, 1, -.7); o.location = (0, 0, -3.35); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .05
    cyl(.05, 1.6, (0, 0, -2.6), METAL); cyl(.2, .3, (0, 0, -3.3), GREY)
    cam((9, -24, 7), (.6, 0, -.8), None, 36); light((-14, -20, 16), 9000, 8, (1, .95, .85)); light((16, -6, -10), 3000, 8, (.4, .6, 1))
elif name == 'box':
    box('b', (5.4, 3.2, 1.5), (0, 0, 0), GREY, .12); box('face', (5.0, .06, 1.2), (0, -1.62, 0), DARK, .04)
    for k in range(9): box('vent', (.12, 2.0, .05), (-1.9 + k * .28, .1, .76), DARK, .02)
    for k in range(4): cyl(.09, .08, (-1.95 + k * .45, -1.67, .2), GLASS, (math.pi / 2, 0, 0))
    box('lab', (1.7, .04, .5), (1.4, -1.66, .15), WHITE, .02)
    for x in (-1.9, 1.9): cyl(.11, .5, (x, 1.75, .1), GOLD, (math.pi / 2, 0, 0))
    for x in (-2.95, 2.95): box('fl', (.5, 2.6, .1), (x, 0, -.7), METAL, .03); 
    for x in (-2.98, 2.98):
        for y in (-.9, .9): cyl(.12, .1, (x, y, -.62), DARK)
    for s in (-1, 1): cyl(.07, .7, (s * 1.0 + .2, -1.95, -.35), METAL, (0, 0, 0)) if False else None
    cam((4.5, -11, 5.6), (0, 0, -.1), None, 55); light((-6, -7, 9), 1300, 5, (1, .93, .82)); light((8, -3, 3), 500, 4, (.4, .6, 1)); light((0, 6, 7), 700, 4)
elif name == 'ship':
    H = [(-14, 3.0), (-13.4, 3.3), (4, 3.4), (9, 2.6), (12.4, 1.2), (14, .05)]
    v = []; 
    for z, k in ((-1.4, .82), (1.6, 1.0)):
        for x, w in H: v.append((x * (1 if z > 0 else .97), w * k, z + (max(0, x - 6) * .16 if z > 0 else 0)))
        for x, w in reversed(H): v.append((x * (1 if z > 0 else .97), -w * k, z + (max(0, x - 6) * .16 if z > 0 else 0)))
    n = 12; f = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))]
    mesh('hull', v, f, BLUE, False); box('deck', (17, 6, .1), (-4.5, 0, 1.66), mat('dk', (.12, .2, .16), .7), 0)
    for k in range(4): box('sup', (5.6 - k * .7, 5.6 - k * .5, 1.05), (5.2 + k * .1, 0, 2.2 + k * 1.06), WHITE, .08); box('sw', (5.62 - k * .7, 5.0 - k * .5, .3), (5.2 + k * .1, 0, 2.35 + k * 1.06), GLASS, .02)
    cyl(.1, 3.4, (5, 0, 7.6), METAL); cyl(.5, .3, (5, .9, 6.5), WHITE); cyl(.6, .9, (3.2, -1.2, 6.2), WHITE)
    box('crane', (.5, .5, 3.6), (-9, 2, 3.4), mat('y', (.75, .5, .05), .4), .05); box('cr2', (6, .4, .4), (-6.6, 2, 5.2), mat('y2', (.75, .5, .05), .4), .05, (0, -.18, 0))
    for x in (-11.5, -4.5, -1.5): box('cont', (2.2, 1.6, 1.4), (x, -1.4, 2.4), RED if x < -5 else GREY, .04)
    cam((26, -40, 13), (0, 0, 1.8), None, 58); light((-20, -30, 26), 26000, 14, (1, .9, .75)); light((30, -5, 14), 9000, 10, (.4, .6, 1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .55, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.render.resolution_x = px; sc.render.resolution_y = px if name in ('jet-top',) else int(px * .72); sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'//{name}.png'
import os; sc.render.filepath = os.path.abspath(f'public/mh370b/props/{name}.png'); bpy.ops.render.render(write_still=True)

"""Bakes the white sheets of the mortuary with Blender's cloth solver (code-made body shape as collider, nobody is ever shown).
usage: <blender python> scripts/laash3d/sheets.py VARIANT OUT.npy    variants 0-2 = a body under the sheet, 3 = the sheet lies empty"""
import bpy, sys, numpy as np, math
from skimage.measure import marching_cubes
K, OUT = int(sys.argv[1]), sys.argv[2]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; g = np.random.default_rng(K + 3)
def mesh(n, v, f): me = bpy.data.meshes.new(n); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); me.update(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); return o
# the body lies along x (head at -x, feet at +x), table top z = 0, 1.98 x .72
def cap(P, a, b, r0, r1): a, b = np.array(a), np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t)
s = .022; ax = [np.arange(-1.02, 1.02, s), np.arange(-.40, .40, s), np.arange(-.04, .40, s)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); t = g.normal(0, .012, 8)
parts = [cap(P, (-.80, t[0], .115), (-.76, t[0], .12), .095, .10), cap(P, (-.66, 0, .08), (-.55, 0, .09), .05, .07), cap(P, (-.52, -.10, .10), (-.18, -.07, .095), .105, .095), cap(P, (-.52, .10, .10), (-.18, .07, .095), .105, .095), cap(P, (-.15, 0, .09), (.0, 0, .09), .12, .12),
  *[cap(P, (-.50, sd * .20, .08), (-.18, sd * (.24 + t[1]), .06), .05, .042) for sd in (-1, 1)], cap(P, (-.18, -.24, .06), (.02, -.10, .19), .04, .035), cap(P, (-.18, .24, .06), (.04, .08, .20), .04, .035),
  *[cap(P, (.0, sd * .09, .085), (.42, sd * (.10 + t[2 + (sd > 0)]), .075), .08, .055) for sd in (-1, 1)], *[cap(P, (.42, sd * (.10 + t[2 + (sd > 0)]), .075), (.80, sd * (.11 + t[4]), .05), .052, .038) for sd in (-1, 1)], *[cap(P, (.82, sd * (.11 + t[4]), .05), (.83, sd * (.13 + t[5]), .185), .042, .045) for sd in (-1, 1)]]
parts.append(cap(P, (.83, -.13, .17), (.83, .13, .17), .055, .055))      # one soft ridge over both feet, so the sheet does not pinch
F = parts[0]
for q in parts[1:]: k = np.clip(.5 + .5 * (q - F) / .05, 0, 1); F = q + (F - q) * k - .05 * k * (1 - k)
if K < 3: v, f, _, _ = marching_cubes(F, 0, spacing=(s,) * 3); body = mesh('body', v + [a[0] for a in ax], f)
top = mesh('top', [(x * .99, y * .36, z) for z in (-.05, 0) for x in (-1, 1) for y in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
for o in sc.collection.objects[:]: o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .006; o.collision.cloth_friction = 30
nx, ny = 210, 120; x = np.linspace(-1.10, 1.30, nx); y = np.linspace(-.72, .72, ny); X, Y = np.meshgrid(x, y, indexing='ij'); X = X - .10 * np.clip(np.abs(Y) / .72, 0, 1) ** 4 * np.clip((X - .6) / .7, 0, 1); Z = np.full_like(X, .30 if K < 3 else .05)
if K == 3: Z += .10 * np.exp(-((X + .3 - .5 * Y) / .10) ** 2) + .08 * np.exp(-((X - .35 + .3 * Y) / .07) ** 2) + .16 * np.exp(-((X - .80) / .14) ** 2); X = X * .93 + .08 * np.sin(Y * 6) + .10
Z += .01 * np.sin(X * 23 + 3 * Y) * np.sin(Y * 17 + K); c = mesh('cloth', np.stack([X, Y, Z], -1).reshape(-1, 3), [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)])
m = c.modifiers.new('cl', 'CLOTH'); q = m.settings; q.quality = 7; q.mass = .25; q.tension_stiffness = q.compression_stiffness = 14; q.shear_stiffness = 5; q.bending_stiffness = .06; q.air_damping = 2; m.collision_settings.distance_min = .006; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = 60
for fr in range(1, 61): sc.frame_set(fr); e = c.evaluated_get(bpy.context.evaluated_depsgraph_get())
p = np.zeros(nx * ny * 3, 'f'); e.data.vertices.foreach_get('co', p); p = p.reshape(nx, ny, 3); 
for _ in range(5): q = p.copy(); q[1:-1, 1:-1] = .5 * p[1:-1, 1:-1] + .125 * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]); p = q
print(K, p.min((0, 1)), p.max((0, 1))); np.save(OUT, p.astype('f2'))

"""Real terrain map for the Cooper Short. Inputs (scratch dir): far/near/core.npz from tiles.py (open Terrain Tiles on AWS), water.pkl from water.py (Overture/OSM water).
python bake.py <scratch dir> -> public/dbcooper2/map/{far.jpg,near.webp,core.webp}, src/dbcooper2/geo.json"""
import sys, json, math, pickle, re, numpy as np, cv2, shapely
S = sys.argv[1]; O = 'public/dbcooper2/map/'; R = [(n, s, c, shapely.from_wkb(g)) for n, s, c, g in pickle.load(open(S + '/water.pkl', 'rb'))]
C = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)   # bgr
W = C('#17427f')
def bake(name, zf, up=1, feather=0, blur=0):
    d = np.load(f'{S}/{name}.npz'); H = d['h']; z, x0, y0 = int(d['z']), int(d['x0']), int(d['y0'])
    if up != 1: H = cv2.resize(H, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    h, w = H.shape; k = 256 * up; mpp = 156543 * math.cos(math.radians(45.8)) / 2 ** z / up
    px = lambda lo, la: (((lo + 180) / 360 * 2 ** z - x0) * k, ((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * 2 ** z - y0) * k)
    G = cv2.GaussianBlur(H, (0, 0), blur) if blur else H; gy, gx = np.gradient(G, mpp); n = np.dstack([-gx * zf, -gy * zf, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.55, -.62, .56]); L /= np.linalg.norm(L); sh = np.clip(n @ L, 0, 1); flat = L[2]
    t = np.clip(H / 2600, 0, 1)[..., None] ** .6; base = C('#46505f') * (1 - t) + C('#8d97a8') * t
    rel = (sh / flat)[..., None]; im = base * np.clip(.28 + .72 * rel, .1, 1.75)
    big = cv2.GaussianBlur(H, (0, 0), 18 * up); ao = np.clip((H - big) / 260, -.35, .2)[..., None]; im *= 1 + ao
    m = np.zeros((h, w), np.uint8)
    if name in ('far', 'mid'): m[H <= .5] = 255
    else:
        for nm, s, c, q in R:
            for p in getattr(q, 'geoms', [q]):
                if p.geom_type == 'Polygon':
                    cv2.fillPoly(m, [np.int32([[v * 16 for v in px(*a[:2])] for a in r.coords]) for r in [p.exterior, *p.interiors]], 255, cv2.LINE_AA, 4)
                elif p.geom_type == 'LineString' and nm and re.search(r'Lewis River$|Washougal River$|Kalama River$|Willamette River$', nm):
                    cv2.polylines(m, [np.int32([[v * 16 for v in px(*a[:2])] for a in p.coords])], False, 255, max(1, round(1.6 * up)), cv2.LINE_AA, 4)
    a = (m / 255.)[..., None]; dist = cv2.distanceTransform((m > 127).astype(np.uint8), cv2.DIST_L2, 5); wt = W * (1 + .35 * np.exp(-dist / (5 * up)))[..., None]
    rim = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2.2 * up)[..., None]; im = im * (1 - .35 * rim * (1 - a)); im = im * (1 - a) + wt * a
    im = np.clip(im, 0, 255).astype(np.uint8); n = 2 ** z * k
    box = [x0 * k, y0 * k, w, h]; lon = lambda x: x / n * 360 - 180; lat = lambda y: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
    if feather:
        e = np.minimum.reduce([*np.meshgrid(np.minimum(np.arange(w), np.arange(w)[::-1]), np.minimum(np.arange(h), np.arange(h)[::-1]))]); al = np.clip(e / feather, 0, 1); al = (al * al * (3 - 2 * al) * 255).astype(np.uint8)
        cv2.imwrite(O + name + '.webp', np.dstack([im, al]), [cv2.IMWRITE_WEBP_QUALITY, 88])
    else: cv2.imwrite(O + name + '.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(name, im.shape); return {'w': lon(box[0]), 'n': lat(box[1]), 'e': lon(box[0] + w), 's': lat(box[1] + h)}
geo = {'far': bake('far', 7, 1, 0, 1), 'mid': bake('mid', 4.5, 1, 160, .8), 'near': bake('near', 2.6, 1, 260, .8), 'core': bake('core', 2.4, 1.5, 300, 1.2)}
def chain(name, a, b):   # follow flow lines from near a to near b
    P = [list(p.coords) for n, s, c, q in R if n == name for p in getattr(q, 'geoms', [q]) if p.geom_type == 'LineString']; out = []; cur = a
    while P:
        i = min(range(len(P)), key=lambda i: math.dist(P[i][0][:2], cur)); q = P.pop(i)
        if math.dist(q[0][:2], cur) > .12: break
        out += [x[:2] for x in q]; cur = q[-1][:2]
        if math.dist(cur, b) < .02: break
    s = shapely.LineString(out).simplify(.0008); return [[round(x, 5), round(y, 5)] for x, y in s.coords]
geo['lewis'] = chain('Lewis River', (-122.556, 45.957), (-122.784, 45.852)); geo['columbia'] = chain('Columbia River', (-121.964, 45.633), (-124.086, 46.249))
print(len(geo['lewis']), geo['lewis'][0], geo['lewis'][-1], len(geo['columbia']), geo['columbia'][0], geo['columbia'][-1])
json.dump(geo, open('src/dbcooper2/geo.json', 'w'))

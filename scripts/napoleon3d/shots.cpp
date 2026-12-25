// Napoleon (ESCAPED) — code-made 3D shot (v2, scripts/lib3d/look.h: the 8-keyword look): A, a small two-masted brig slipping out to sea at night past a dark island
// with harbour lights; moonlight on the sails, one stern lantern, foam along the hull. Derived from scripts/colton3d/shots.cpp.
// SDF ray marcher derived from scripts/birdman3d/shots.cpp. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run: ./shots <A|B> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <functional>
using std::max; using std::min; using std::vector;

constexpr float PI = 3.14159265f, TAU = 6.2831853f, FPS = 30.f;
struct V { float x = 0, y = 0, z = 0;
  constexpr V() = default; constexpr V(float a) : x(a), y(a), z(a) {} constexpr V(float a, float b, float c) : x(a), y(b), z(c) {}
  V operator+(V o) const { return {x + o.x, y + o.y, z + o.z}; } V operator-(V o) const { return {x - o.x, y - o.y, z - o.z}; }
  V operator*(V o) const { return {x * o.x, y * o.y, z * o.z}; } V operator*(float a) const { return {x * a, y * a, z * a}; }
  V operator-() const { return {-x, -y, -z}; } V &operator+=(V o) { return *this = *this + o; } };
inline V operator*(float a, V v) { return v * a; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline float len(V a) { return sqrtf(dot(a, a)); }
inline V unit(V a) { return a * (1.f / max(1e-9f, len(a))); }
inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline float sat(float t) { return min(1.f, max(0.f, t)); }
inline float smooth(float a, float b, float t) { t = sat((t - a) / (b - a)); return t * t * (3 - 2 * t); }
template <class T> inline T mix(T a, T b, float t) { return a + (b - a) * t; }
inline V reflect(V d, V n) { return d - n * (2 * dot(d, n)); }
inline V rotX(V p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
inline V rotY(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
inline V rotZ(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
inline V rotAxis(V v, V k, float a) { float c = cosf(a), s = sinf(a); return v * c + cross(k, v) * s + k * (dot(k, v) * (1 - c)); }
inline uint32_t hu(uint32_t x) { x ^= x >> 16; x *= 0x7feb352d; x ^= x >> 15; x *= 0x846ca68b; return x ^ (x >> 16); }
inline float hf(int a, int b = 0, int c = 0) { return (hu((uint32_t)a * 73856093u ^ hu((uint32_t)b * 19349663u ^ hu((uint32_t)c * 83492791u + 7))) >> 8) * (1.f / 16777216.f); }
inline float vnoise(float x, float y) { int ix = (int)floorf(x), iy = (int)floorf(y); float u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mix(mix(hf(ix, iy), hf(ix + 1, iy), u), mix(hf(ix, iy + 1), hf(ix + 1, iy + 1), u), v); }
inline float fbm(float x, float y) { float s = 0, a = .5f; for (int i = 0; i < 4; i++) { s += a * vnoise(x, y); x = x * 2.03f + 17; y = y * 2.03f + 9; a *= .5f; } return s; }
inline float sdBox(V p, V b) { V q = {fabsf(p.x) - b.x, fabsf(p.y) - b.y, fabsf(p.z) - b.z};
  return len({max(q.x, 0.f), max(q.y, 0.f), max(q.z, 0.f)}) + min(max(q.x, max(q.y, q.z)), 0.f); }
inline float sdCapY(V p, float h, float r) { p.y -= sat(p.y / h) * h; return len(p) - r; }   // vertical capsule from y=0 to y=h
inline float sdSeg(V p, V a, V b, float r) { V pa = p - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - r; }



#include "../lib3d/look.h"
using look::Mat; using look::Lamp;

int SHOT = 'A';
float T = 0;
enum { M_NONE, M_HULL, M_SAIL, M_MAST, M_DECK, M_ROPE, M_RAIL, M_LAMP };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
// ship frame: bow along +x, up +y, port side -z. shipPos at the waterline.
V shipPos; float shipRoll = 0, shipPitch = 0;
V toShip(V p) { V q = p - shipPos; q = rotZ(q, -shipPitch); q = rotX(q, -shipRoll); return q; }
V dirToShip(V d) { d = rotZ(d, -shipPitch); return rotX(d, -shipRoll); }
float hull(V q) {
  float u = (q.x + 12.f) / 26.f;
  float beam = 1.8f * min(1.f, smooth(0.f, .12f, u) * .35f + .65f) * (1.f - smooth(.62f, 1.f, u) * .92f);
  float depth = q.y < 0 ? 1.6f * (1.f - .5f * smooth(.75f, 1.f, u)) : 2.6f + .6f * smooth(.88f, 1.f, u) + .5f * smooth(.1f, 0.f, u);
  float ry = q.y / depth;
  float rz = q.z / max(.05f, beam * (q.y < 0 ? sqrtf(max(0.f, 1 - ry * ry)) * .9f + .1f : 1.f));
  float side = (fabsf(rz) - 1.f) * beam * .7f;
  return max(max(side, max(q.y - depth, -q.y - depth)), max(-12.f - q.x, q.x - 14.f));
}
float halfBeam(float x) { float u = (x + 12.f) / 26.f; return 1.8f * min(1.f, smooth(0.f, .12f, u) * .35f + .65f) * (1.f - smooth(.62f, 1.f, u) * .92f); }
const V MAST_F(5.f, 23.f, 0), MAST_A(-3.5f, 22.f, 0);
float rigging(V q) {   // 1 procedural modeling: shrouds to the sides, stays fore and aft
  float d = 1e9f;
  if (fabsf(q.z) > 3.f || q.y < 2.f || q.y > 23.5f) return d;
  for (int mi = 0; mi < 2; mi++) { V top = mi ? MAST_F - V(0, 1.f, 0) : MAST_A - V(0, 1.f, 0);
    for (int k = 0; k < 3; k++) { float x = top.x - 1.f + k * 1.f; float bz = halfBeam(x) * .98f;
      d = min(d, sdSeg(q, top, V(x, 2.7f, bz), .035f)); d = min(d, sdSeg(q, top, V(x, 2.7f, -bz), .035f)); } }
  d = min(d, sdSeg(q, MAST_F, V(21.f, 6.f, 0), .04f));         // forestay to the bowsprit tip
  d = min(d, sdSeg(q, MAST_A, MAST_F - V(0, 3.f, 0), .035f));   // mainstay between the masts
  d = min(d, sdSeg(q, MAST_A - V(0, 2.f, 0), V(-11.5f, 3.9f, 0), .035f));   // backstay to the stern
  return d;
}
float rail(V q) {   // 3 instancing: one post repeated along both sides, plus a top rail
  if (q.y < 2.5f || q.y > 3.7f || q.x < -9.f || q.x > 12.f) return 1e9f;
  float bz = halfBeam(q.x) - .08f; V r = V(look::opRep(q.x, .9f), q.y - 3.05f, fabsf(q.z) - bz);
  float posts = sdBox(r, V(.05f, .4f, .05f));
  float top = sdBox(V(0, q.y - 3.45f, fabsf(q.z) - bz), V(1e3f, .04f, .06f));
  return min(posts, top);
}
float ship(V p, int &m) {
  V q = toShip(p);
  float d = hull(q); m = M_HULL;
  float deck = sdBox(q - V(.5f, 2.65f, 0), V(11.5f, .05f, 1.5f)); if (deck < d) { d = deck; m = M_DECK; }
  float poop = sdBox(q - V(-10.5f, 3.2f, 0), V(1.4f, .6f, 1.6f)); if (poop < d) { d = poop; m = M_HULL; }
  float mast = min(sdSeg(q, V(-3.5f, 2.6f, 0), MAST_A, .22f), sdSeg(q, V(5.f, 2.6f, 0), MAST_F, .24f));
  mast = min(mast, sdSeg(q, V(13.f, 3.4f, 0), V(21.f, 6.f, 0), .14f));
  for (int k = 0; k < 3; k++) { float y = 7.5f + k * 5.f, w = 6.8f - k * 1.5f;
    mast = min(mast, min(sdSeg(q, V(-3.2f, y + 4.2f, -w), V(-3.2f, y + 4.2f, w), .1f), sdSeg(q, V(5.3f, y + 4.4f, -w * 1.05f), V(5.3f, y + 4.4f, w * 1.05f), .1f))); }
  // the stern lantern on its post (6 emissive): a small glowing box
  float post = sdSeg(q, V(-11.8f, 3.8f, 0), V(-12.3f, 4.4f, 0), .05f); mast = min(mast, post);
  if (mast < d) { d = mast; m = M_MAST; }
  float lamp = sdBox(q - V(-12.35f, 4.6f, 0), V(.16f, .22f, .16f)); if (lamp < d) { d = lamp; m = M_LAMP; }
  float r = rail(q); if (r < d) { d = r; m = M_RAIL; }
  float rg = rigging(q); if (rg < d) { d = rg; m = M_ROPE; }
  float sail = 1e9f;
  for (int k = 0; k < 3; k++) { float y = 7.5f + k * 5.f, w = 6.6f - k * 1.5f;
    for (int j = 0; j < 2; j++) { float mx = j ? 5.3f : -3.2f, ww = j ? w * 1.05f : w; V s = q - V(mx, y + 2.f, 0);
      float bil = .9f * (1 - (s.z * s.z) / (ww * ww)) * (1 - .3f * (s.y * s.y) / 4.f) * (1 + .05f * sinf(T * 1.3f + k));
      sail = min(sail, sdBox(s - V(bil, 0, 0), V(.05f, 2.1f, ww))); } }
  { V s = q - V(10.f, 9.f, 0); s = rotZ(s, -.62f); sail = min(sail, sdBox(s, V(5.5f, .04f, .04f))); }
  if (sail < d) { d = sail; m = M_SAIL; }
  return d;
}
float scene(V p, int &m) { return ship(p, m); }
float sceneD(V p) { int m; return scene(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
bool inBound(V ro, V rd, float &t0, float &t1) { V oc = ro - (shipPos + V(2, 10, 0)); float bb = dot(oc, rd), cc = dot(oc, oc) - 22.f * 22.f, disc = bb * bb - cc;
  if (disc < 0) return false; t0 = -bb - sqrtf(disc); t1 = -bb + sqrtf(disc); return t1 > 0; }
Hit march(V ro, V rd, float tmax) {
  float t0, t1; if (!inBound(ro, rd, t0, t1)) return {1e9f, M_NONE};
  float t = max(.05f, t0), tend = min(tmax, t1); int m = 0;
  for (int i = 0; i < 260 && t < tend; i++) { float d = scene(ro + rd * t, m); if (d < .003f * (1 + t * .02f)) return {t, m}; t += d * .8f; }
  return {1e9f, M_NONE};
}
const V MOON = unit(V(.75f, .16f, -.64f));
const V MOONC = V(.46f, .48f, .56f);
std::vector<Lamp> lamps;
V worldOf(V q) { q = rotX(q, shipRoll); q = rotZ(q, shipPitch); return q + shipPos; }
void buildLamps() {
  lamps.clear(); float fl = .85f + .15f * sinf(T * 9.f) * sinf(T * 5.3f);
  lamps.push_back({worldOf(V(-12.35f, 4.6f, 0)), V(1.f, .6f, .24f), 2.2f * fl, .1f});    // stern lantern
  lamps.push_back({worldOf(V(-9.5f, 2.f, 1.9f)), V(1.f, .55f, .2f), .45f * fl, .06f});   // cabin windows
  lamps.push_back({worldOf(V(-8.3f, 2.f, 1.9f)), V(1.f, .55f, .2f), .4f * fl, .06f});
}
float islandH(float az) { float k = smooth(-1.2f, -.2f, az) * smooth(1.3f, .3f, az); return k * (.07f * fbm(az * 3.f + 4, 3.1f) + .02f) + max(0.f, .03f * fbm(az * 6.f + 11, 1.f) - .02f); }
V sky(V d) {
  float up = max(d.y, 0.f);
  V c = mix(V(.020f, .028f, .048f), V(.002f, .003f, .010f), powf(up, .45f));
  float md = dot(d, MOON); c += V(.9f, .9f, .85f) * (smooth(.9996f, .9999f, md) * 6.f) + V(.25f, .27f, .33f) * powf(max(0.f, md), 60) * .5f;
  float su = atan2f(d.x, d.z) * 260, sv = asinf(min(1.f, d.y)) * 260; int iu = (int)floorf(su), iv = (int)floorf(sv);
  if (hf(iu, iv, 5) < .006f && d.y > .06f) { float dx = su - iu - .5f, dy = sv - iv - .5f; c += V(.8f, .85f, 1.f) * expf(-(dx * dx + dy * dy) * 14) * (.4f + hf(iu, iv, 9)); }
  if (d.y > .02f) { float cl = fbm(d.x / d.y * .35f + T * .01f, d.z / d.y * .35f); c = mix(c, V(.05f, .055f, .07f) + V(.14f, .14f, .15f) * powf(max(0.f, md), 8), smooth(.5f, .8f, cl) * .6f * smooth(.02f, .15f, d.y)); }
  float az = atan2f(d.x, -d.z), h = islandH(az);
  if (d.y < h && d.y > -.01f) { c = V(.004f, .005f, .007f);
    float cu = az * 900, cv = d.y * 900; int ju = (int)floorf(cu), jv = (int)floorf(cv);
    if (hf(ju, jv, 31) < .05f && d.y < .012f + .3f * h * hf(ju, 3, 3)) { float dx = cu - ju - .5f, dy = cv - jv - .5f; c += V(1.f, .7f, .38f) * expf(-(dx * dx + dy * dy) * 9) * .8f; } }
  return c;
}
float waveH(float x, float z) { return .25f * sinf(x * .05f + z * .03f + T * .6f) + .18f * (fbm(x * .06f + T * .05f, z * .06f) - .5f); }
float shadowTo(V p, V l, float tmax) {   // 4 soft shadows from the ship only (bounded)
  float t0, t1; if (!inBound(p, l, t0, t1)) return 1.f;
  return look::softShadow(sceneD, p, l, max(.03f, t0), min(tmax, t1), 9.f, 48);
}
V waterColor(V p, V rd) {
  float dist = len(p - camPos);
  V n = look::waterNormal(waveH, p, dist, T);                            // 5 water shader
  V r = reflect(rd, n); if (r.y < .003f) r.y = .003f; r = unit(r);
  float fr = look::fresnel(max(0.f, -dot(rd, n)), .02f);
  // reflect the ship itself when the reflected ray meets it (the hull and the lantern in the water)
  V refl; Hit hr = march(p + V(0, .02f, 0), r, 120.f);
  if (hr.t < 1e8f) { V hp = p + r * hr.t; int m = hr.m; V nn = normalAt(hp, .01f); refl = (m == M_LAMP ? V(4.f, 2.4f, 1.f) : V(.02f, .018f, .016f) + V(.04f, .03f, .02f) * max(0.f, dot(nn, MOON))); }
  else refl = sky(r);
  V c = mix(V(.0015f, .003f, .005f), refl, fr);
  float sh = dist < 140.f ? shadowTo(p + V(0, .05f, 0), MOON, 80.f) : 1.f;
  c += MOONC * powf(max(0.f, dot(r, MOON)), 400) * 1.6f * sh;
  c = c * (.55f + .45f * sh);
  for (auto &L : lamps) { V dl = L.p - p; float dd = len(dl); V hv = unit(unit(dl) - rd); c += L.c * L.s * powf(max(0.f, dot(n, hv)), 70) * (3.f / (1 + dd * dd * .02f)); }
  V q = toShip(p);
  float hd = hull(V(q.x, .0f, q.z));
  float wake = q.x < -11.f ? smooth(4.f + (-11.f - q.x) * .25f, 0.f, fabsf(q.z)) * smooth(-60.f, -11.f, q.x) : 0.f;
  float bow = smooth(18.f, 13.f, q.x) * smooth(9.f, 13.f, q.x) * smooth(2.5f, .3f, fabsf(q.z) - halfBeam(q.x));
  float foam = max(max(smooth(1.2f, 0.f, hd) * (q.x > -12 && q.x < 14 ? 1.f : 0.f), wake * .7f), bow) * smooth(.35f, .7f, fbm(p.x * 1.3f - T * 2.f, p.z * 1.3f));
  c = mix(c, V(.2f, .21f, .25f) * (.5f + .5f * sh) + lamps[0].c * (lamps[0].s * .02f), foam * .85f);
  return c;
}
Mat matAt(V p, int m, V n) {   // 2 PBR materials + 1 procedural surface detail
  V q = toShip(p); Mat M;
  if (m == M_HULL) { float rough, groove; V base = V(.11f, .07f, .045f);
    M.albedo = look::woodPlanks(q.x * 1.3f, q.y + 2.f, base, .26f, rough, groove); M.rough = rough;
    if (fabsf(q.y - 1.9f) < .22f) {                                          // pale gun stripe with dark painted ports
      float gx = look::opRep(q.x + 1.f, 2.4f); bool port = fabsf(gx) < .32f && fabsf(q.y - 1.9f) < .17f && q.x > -9.f && q.x < 10.f;
      M.albedo = port ? V(.015f, .012f, .01f) : V(.42f, .38f, .28f) * (.85f + .25f * fbm(q.x * 3.f, q.y * 9.f)); M.rough = .6f; }
    if (fabsf(q.y - 2.45f) < .06f || fabsf(q.y - 1.35f) < .05f) { M.albedo = V(.05f, .035f, .025f); M.rough = .4f; }   // wales
  }
  else if (m == M_DECK) { float rough, groove; M.albedo = look::woodPlanks(q.x, q.z + 5.f, V(.2f, .15f, .1f), .22f, rough, groove); M.rough = rough; }
  else if (m == M_MAST) { M.albedo = V(.08f, .055f, .038f) * (.8f + .4f * fbm(q.y * 2.f, q.x * 9.f)); M.rough = .55f; }
  else if (m == M_RAIL) { M.albedo = V(.12f, .08f, .05f); M.rough = .45f; }
  else if (m == M_ROPE) { M.albedo = V(.06f, .05f, .04f); M.rough = .9f; }
  else if (m == M_LAMP) { M.albedo = V(.3f, .22f, .1f); M.metal = .8f; M.rough = .35f; M.emit = V(3.6f, 2.1f, .8f) * (lamps.empty() ? 1.f : lamps[0].s / 2.2f); }
  else if (m == M_SAIL) { M.albedo = look::sailCloth(q.z * 1.f, q.y, V(.36f, .32f, .25f)); M.rough = .95f; M.trans = 2.4f; }
  return M;
}
V shadeSurf(V p, V rd, int m) {
  V n = normalAt(p, .006f); V v = -rd;
  Mat M = matAt(p, m, n);
  if (m == M_LAMP) return M.emit;
  if (m == M_SAIL && dot(n, v) < 0) n = -n;                                // two-sided cloth
  V pp = p + n * .02f;
  float sh = shadowTo(pp, MOON, 60.f);
  float occ = look::ao(sceneD, p, n, .3f);
  V c = look::shadePBR(M, n, v, MOON, MOONC * sh) + look::ambient(M, n, V(.09f, .1f, .14f), V(.02f, .022f, .03f), occ);
  { V fl = unit(V(-.4f, .35f, .85f)); c += look::shadePBR(M, n, v, fl, V(.05f, .055f, .075f)); }   // soft sky fill from the camera side
  for (auto &L : lamps) { V l; V lc = look::lampLight(L, p, l); float ls = (m == M_SAIL || m == M_ROPE) ? 1.f : shadowTo(pp, l, len(L.p - p) - .3f);
    c += look::shadePBR(M, n, v, l, lc * (2.2f * ls)); }
  return c;
}
float depthT;
V traceRay(V ro, V rd) {
  Hit h = march(ro, rd, 1e9f);
  float tw = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  V c; float t;
  if (h.t < 1e8f && h.t < tw) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m); }
  else if (tw < 1e8f) { t = tw; c = waterColor(ro + rd * tw, rd); float fog = 1 - expf(-t * .0006f); c = mix(c, V(.018f, .024f, .036f), fog); }
  else { depthT = 1e9f; return sky(rd) + look::lampGlow(lamps, ro, rd, 1e9f); }
  depthT = t;
  return c + look::lampGlow(lamps, ro, rd, t);
}
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  shipPos = V(t * 2.2f, 0, 0); shipRoll = .035f * sinf(t * .8f); shipPitch = .015f * sinf(t * .6f + 1);
  buildLamps();
  float u = easeIO(t / 9.f);
  V off = mix(V(-34, 2.2f, 30), V(-14, 3.f, 34), u);
  camPos = shipPos + off + V(.1f * sinf(t * 1.1f), .25f * sinf(t * .9f), 0);
  camFwd = unit(shipPos + V(1.f, 9.5f, 0) - camPos); fovY = 60 * PI / 180; camRoll = (1.5f * sinf(t * .5f)) * PI / 180;
}
// 7 particles: spray thrown up at the bow and in the wake, lit by the moon and the lantern
std::vector<look::Particle> spray() {
  return look::emitParticles(700, T, 1.6f, [](int i, float age, float r) {
    bool wake = i % 3 == 0;
    V q0 = wake ? V(-12.5f - 3.f * r, .2f, (r - .5f) * 3.f) : V(12.5f + 1.5f * hf(i, 1), .3f, (hf(i, 2) > .5f ? 1 : -1) * (halfBeam(12.5f) + .2f));
    V vel = wake ? V(-1.f, 1.2f + r, (hf(i, 3) - .5f) * 1.f) : V(1.2f + r, 2.2f + 1.5f * hf(i, 4), (q0.z > 0 ? 1 : -1) * (1.f + hf(i, 5)));
    float tt = age * 1.6f; V q = q0 + vel * tt + V(0, -4.9f * tt * tt, 0);
    V w = worldOf(q); if (w.y < 0) w.y = -100;                          // gone once back in the sea
    float fade = (1 - age) * smooth(0.f, .1f, age);
    V col = V(.6f, .65f, .72f) * (.35f * fade) + V(1.f, .6f, .25f) * (wake ? .3f * fade : 0.f);
    return look::Particle{w, col, .018f + .02f * hf(i, 6)};
  });
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "shots <A> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  look::Grade g; g.exposure = 1.75f; g.bloom = .7f; g.thresh = .65f; g.contrast = 1.1f; g.sat = 1.05f; g.grain = .022f;
  g.highs = V(1.1f, 1.f, .84f); g.shadows = V(.86f, .95f, 1.14f);       // 8 golden lantern light, deep blue night
  std::vector<V> img(W * H); std::vector<float> depth(W * H); std::vector<uint8_t> out(W * H * 3);
  const float jit[4][2] = {{.125f, .375f}, {.625f, .125f}, {.375f, .875f}, {.875f, .625f}};
  for (int f = first; f < first + count; f++) {
    setup(f / FPS);
    V fw = camFwd, rt = unit(cross(fw, V(0, 1, 0))), up = cross(rt, fw);
    rt = rotAxis(rt, fw, camRoll); up = rotAxis(up, fw, camRoll);
    float th = tanf(fovY / 2), asp = (float)W / H;
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      V acc; float dmin = 1e9f;
      for (int s = 0; s < 4; s++) {
        float sx = ((x + jit[s][0]) / W * 2 - 1) * th * asp, sy = (1 - (y + jit[s][1]) / H * 2) * th;
        V rd = unit(fw + rt * sx + up * sy); acc += traceRay(camPos, rd); dmin = min(dmin, depthT * dot(rd, fw));
      }
      img[y * W + x] = acc * .25f; depth[y * W + x] = dmin;
    }
    look::splatParticles(img, depth, W, H, spray(), [&](V p, float &x, float &y, float &z) {
      V d = p - camPos; z = dot(d, fw); if (z <= .1f) return false;
      x = (dot(d, rt) / (z * th * asp) * .5f + .5f) * W; y = (.5f - dot(d, up) / (z * th) * .5f) * H; return true; });
    look::postFrame(img, out, W, H, f, g);
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "\rshot %c frame %d", SHOT, f);
  }
  fprintf(stderr, "\n");
}

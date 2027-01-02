// Joughin (Titanic baker) — four code-made 3D shots for the hybrid Short.
// Night sea, stars, the stern, falling deck chairs, a rail POV and a dawn upturned boat.
// SDF ray marcher with water reflection, bloom and a filmic curve.
// Technique borrowed from cpp-3d-styles #450 "A lake keeps the stars" (MIT): stars mirrored in calm water.
// Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run:   ./shots <shot A|B|C|D> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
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

int SHOT = 'A';
float T = 0;      // seconds in the shot
// ---------------------------------------------------------------- materials
enum { M_NONE, M_HULL, M_WHITE, M_RAIL, M_WOOD, M_BOAT, M_MAN, M_ICE, M_FUNNEL, M_LAMP };
struct Hit { float t; int m; };

// ------------------------------------------------------------ shot state
struct Chair { V p0, v0, axis; float w, t0, tHit; V pHit; float yaw; };
vector<Chair> chairs;
float tiltA = 0, lightsA = 1; float DECK = 13;
V camPos, camFwd, camUp; float fovY = 1.0f; float camRoll = 0;
struct Light { V p, c; }; vector<Light> lights;

// ---------------------------------------------------------------- the ship (local: x beam, y up from waterline, z along, stern at z=-100)
inline float hull(V p, int &m) {
  float d = sdBox(p - V(0, (DECK - 11) / 2, -30), V(13, (DECK + 11) / 2, 70));  // y -11..DECK, z -100..40
  if (p.z < -88) { float e = len(V(p.x / 13.f, 0, (p.z + 88) / 12.f)) - 1; d = max(d, e * 12.f); }
  m = M_HULL;
  // stern rail: straight runs + elliptic run round the counter
  float rail;
  { V q = p; float ry = DECK + 1.3f;
    float runs = min(sdBox(q - V(12.6f, ry, -44), V(.09f, .07f, 44)), sdBox(q - V(-12.6f, ry, -44), V(.09f, .07f, 44)));
    float el = 1e9; if (q.z < -88) { float k = len(V(q.x / 12.6f, 0, (q.z + 88) / 11.6f)); el = len(V((k - 1) * 12.f, q.y - ry, 0)) - .09f; }
    rail = min(runs, el);
    // stanchions
    float sz = q.z - roundf(q.z / 1.6f) * 1.6f;
    float st = min(sdBox(V(fabsf(q.x) - 12.6f, q.y - (DECK + .65f), sz), V(.05f, .65f, .05f)), 1e9f);
    if (q.z < -88 || q.z > 0) st = 1e9;
    rail = min(rail, st); }
  if (rail < d) { d = rail; m = M_RAIL; }
  float house = sdBox(p - V(0, DECK + 2.2f, -62), V(7, 2.2f, 9));            // poop deck house
  float bridge = sdBox(p - V(0, DECK + 5.f, -82), V(11, .25f, 1.2f));       // docking bridge
  float mast = sdCapY(p - V(0, DECK, -98), 9, .16f);                     // ensign staff
  float crane = sdCapY(p - V(5, DECK, -40), 6, .35f);
  V fq = rotX(p - V(0, DECK + 3, -30), .1f);
  float fun = max(len(V(fq.x / 5.5f, 0, fq.z / 7.5f)) - 1, fabsf(fq.y - 9) - 9) * 5.5f;
  if (fun < d) { d = fun; m = fq.y > 15 ? M_HULL : M_FUNNEL; }
  float w = min(min(house, bridge), min(mast, crane));
  if (w < d) { d = w; m = M_WHITE; }
  return d;
}
inline float portholeGlow(V p, float level, float big) {          // emissive windows on the hull side, local coords
  if (fabsf(fabsf(p.x) - 13) > .12f || p.z < -86 || p.z > 38) return 0;
  float g = 0;
  for (int row = 0; row < 4; row++) {
    float y = 2.6f + row * 3.0f; if (fabsf(p.y - y) > .6f) continue;
    float cell = floorf(p.z / 2.2f); float cz = (cell + .5f) * 2.2f;
    if (hf((int)cell, row, p.x > 0) < .22f) continue;                  // some cabins dark
    float r = len(V(0, p.y - y, p.z - cz));
    float on = level > .999f ? 1 : (hf((int)cell, row, 77) < level ? 1.f : 0.f);
    g += on * smooth(.38f * big, .2f * big, r) * (.7f + .6f * hf((int)cell, row, 9));
  }
  return g;
}

// ---------------------------------------------------------------- a deck chair (steamer chair), local coords
inline float chair(V p) {
  float seat = sdBox(p - V(0, .34f, .05f), V(.27f, .025f, .42f));
  V b = rotX(p - V(0, .55f, -.45f), -1.05f);
  float back = sdBox(b, V(.27f, .025f, .33f));
  float foot = sdBox(rotX(p - V(0, .25f, .62f), .5f), V(.25f, .02f, .2f));
  float legs = 1e9;
  for (int i = 0; i < 4; i++) { float sx = (i & 1) ? .25f : -.25f, sz = (i & 2) ? .4f : -.35f; legs = min(legs, sdBox(p - V(sx, .17f, sz), V(.025f, .17f, .025f))); }
  float arms = min(sdBox(p - V(.29f, .5f, -.05f), V(.025f, .02f, .3f)), sdBox(p - V(-.29f, .5f, -.05f), V(.025f, .02f, .3f)));
  return min(min(min(seat, back), min(foot, legs)), arms);
}
V chairPos(const Chair &c, float t, V *ax, float *ang) {
  float dt = t - c.t0;
  if (dt < 0) { *ax = c.axis; *ang = 0; return V(1e4f); }
  if (t < c.tHit) { *ax = c.axis; *ang = c.w * dt; return c.p0 + c.v0 * dt + V(0, -4.9f * dt * dt, 0); }
  float f = t - c.tHit; *ax = c.axis; *ang = c.w * (c.tHit - c.t0) + c.w * .15f * (1 - expf(-f * 3));
  return c.pHit + V(c.v0.x * .25f * f, -0.12f + .05f * sinf(f * 2.1f + c.t0) - .25f * expf(-f * 2.5f), c.v0.z * .2f * f);
}

// ---------------------------------------------------------------- per-shot scene SDF
float scene(V p, int &m) {
  m = M_NONE; float d = 1e9;
  if (SHOT == 'A') {
    V l = rotX(p, -tiltA);                     // world -> local: undo tilt about the pivot at origin
    d = hull(l, m);
  } else if (SHOT == 'B') {
    V l = rotY(p, 0) - V(0, 0, 0);
    d = hull(V(l.x - 0, l.y, l.z + 0), m);
    for (auto &c : chairs) { V ax; float ang; V cp = chairPos(c, T, &ax, &ang);
      V q = rotAxis(rotY(p - cp, -c.yaw), ax, -ang);
      if (len(p - cp) > 2.2f) { float b = len(p - cp) - 1.5f; if (b < d) { d = b; m = M_NONE; } continue; }
      float cd = chair(q); if (cd < d) { d = cd; m = M_WOOD; } }
    if (m == M_NONE && d < .01f) m = M_WOOD;
  } else if (SHOT == 'C') {
    // rail in front of the camera (moves with the camera), plus floating chairs and far lifeboats
    V c = p - camPos; V fw = camFwd, rt = unit(cross(fw, V(0, 1, 0))), up = cross(rt, fw);
    rt = rotAxis(rt, fw, camRoll); up = rotAxis(up, fw, camRoll);
    V q = {dot(c, rt), dot(c, up), dot(c, fw)};
    float top = sdBox(q - V(0, -.60f, 1.25f), V(5, .05f, .07f));
    float sx = q.x - roundf(q.x / .8f) * .8f;
    float st = sdBox(V(sx, q.y + 1.2f, q.z - 1.25f), V(.035f, .6f, .035f));
    d = min(top, st); m = M_RAIL;
    // lanterns of the lifeboats, far out on the water
    for (int i = 0; i < 4; i++) { V lp = V(-160 + 95 * i + 30 * hf(i, 21), .9f, -260 - 140 * hf(i, 22)); float ld = len(p - lp) - .5f; if (ld < d) { d = ld; m = M_LAMP; } }
    for (int i = 0; i < 7; i++) {
      V cp = V(-9 + 3.1f * i + 1.3f * hf(i, 4), -.12f + .05f * sinf(T * 1.7f + i), -14 - 9 * hf(i, 5));
      V qq = rotY(rotX(p - cp, .25f * hf(i, 6) - .1f), 6.28f * hf(i, 7));
      if (len(p - cp) < 2.f) { float cd = chair(qq); if (cd < d) { d = cd; m = M_WOOD; } }
      else d = min(d, len(p - cp) - 1.5f);
    }
  } else {  // 'D' dawn: upturned collapsible + men on the keel + far icebergs
    V b = p - V(0, 0, 0);
    b = rotZ(b, .03f * sinf(T * .9f));
    float hullD = len(V(b.x / 1.35f, (b.y + .35f) / .75f, b.z / 4.2f)) - 1; hullD *= .7f;
    float keel = sdBox(b - V(0, .42f, 0), V(.06f, .08f, 3.6f));
    d = min(hullD, keel); m = M_BOAT;
    for (int i = 0; i < 9; i++) {
      float z = -3.0f + i * .72f, x = (i % 2 ? .18f : -.16f) + .12f * (hf(i, 2) - .5f);
      V q = b - V(x, .42f, z);
      q = rotZ(q, .05f * sinf(T * 1.3f + i * 1.7f) + .04f * (hf(i, 3) - .5f));
      float h = 1.42f + .18f * hf(i, 1);
      float body = sdCapY(q - V(0, .25f, 0), h - .55f, .19f + .03f * hf(i, 8));
      float legs = sdCapY(q - V(0, 0, 0), .5f, .1f);
      float head = len(q - V(0, h, 0)) - .11f;
      float man = min(min(body, legs), head);
      if (man < d) { d = man; m = M_MAN; }
    }
    // icebergs far away on the horizon
    for (int i = 0; i < 3; i++) {
      V c = V(-520 + 380 * i + 60 * hf(i, 9), 0, -900 - 300 * hf(i, 11));
      V q = p - c; float bnd = len(V(q.x / 95, q.y / 65, q.z / 65)) - 1; if (bnd > .3f) { d = min(d, bnd * 55); continue; } float n = fbm(q.x * .02f + i * 7, q.z * .02f + q.y * .03f);
      float ice = len(V(q.x / (60 + 30 * hf(i, 12)), q.y / (35 + 25 * hf(i, 13)), q.z / 60)) - 1 + .35f * n;
      ice *= 30;
      if (ice < d) { d = ice; m = M_ICE; }
    }
  }
  return d;
}
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = .05f; int m = 0;
  for (int i = 0; i < 220 && t < tmax; i++) {
    float d = scene(ro + rd * t, m);
    if (d < max(.0015f, .0009f * t)) return {t, m == M_NONE ? M_WOOD : m};
    t += d * (SHOT == 'D' ? .8f : .9f);
  }
  return {1e9f, M_NONE};
}

// ---------------------------------------------------------------- sky
bool DAWN() { return SHOT == 'D'; }
V sky(V d) {
  float up = max(d.y, 0.f);
  if (DAWN()) {
    V zen = V(.10f, .14f, .22f), mid = V(.30f, .34f, .42f), hor = V(.62f, .47f, .46f);
    float az = atan2f(d.x, -d.z);
    V c = mix(hor, mid, smooth(0, .12f, up)); c = mix(c, zen, smooth(.12f, .7f, up));
    float glow = expf(-powf(fabsf(az - .55f), 2) * 3) * expf(-up * 9);
    c += V(.55f, .32f, .22f) * glow * .8f;
    float cl = fbm(d.x / (up + .08f) * 1.5f, d.z / (up + .08f) * 1.5f);
    c = mix(c, c * V(.95f, .9f, .92f) + V(.05f), smooth(.45f, .75f, cl) * smooth(.02f, .2f, up) * .5f);
    return c * 1.25f;
  }
  V zen = V(.0035f, .0055f, .014f), hor = V(.012f, .02f, .042f);
  V c = mix(hor, zen, powf(up, .45f));
  // milky way band
  V n = unit(V(.35f, .45f, .82f)); float bd = dot(d, n);
  float band = expf(-bd * bd / .035f) * (.4f + .9f * fbm(d.x * 9 + 3, d.z * 9 + d.y * 5));
  c += V(.012f, .013f, .018f) * band * smooth(0, .25f, up);
  // stars: equal-area cells
  const float NU = 1100.f, NV = NU / PI;
  float az = atan2f(d.z, d.x), u = (az / TAU + .5f) * NU, v = (d.y * .5f + .5f) * NV;
  float ce = sqrtf(max(1e-4f, 1 - d.y * d.y));
  for (int dv = -1; dv <= 1; dv++) for (int du = -1; du <= 1; du++) {
    int iu = (int)floorf(u) + du, iv = (int)floorf(v) + dv; int iuw = ((iu % (int)NU) + (int)NU) % (int)NU;
    if (hf(iuw, iv, 1) > .16f) continue;
    float su = iu + .15f + .7f * hf(iuw, iv, 2), sv = iv + .15f + .7f * hf(iuw, iv, 3);
    float dA = (u - su) * (TAU / NU) * ce, dE = (v - sv) * (2 / NV) / ce;
    float r2 = (dA * dA + dE * dE) / (.00075f * .00075f);
    if (r2 > 9) continue;
    float b = .025f + 6 * powf(hf(iuw, iv, 4), 12) + .35f * powf(hf(iuw, iv, 5), 4);
    b *= .85f + .3f * sinf(T * (3 + 4 * hf(iuw, iv, 6)) + 40 * hf(iuw, iv, 7));
    float tint = hf(iuw, iv, 8);
    V col = tint < .3f ? V(1, .82f, .62f) : tint > .8f ? V(.7f, .82f, 1.1f) : V(1);
    c += col * (b * expf(-r2) * 1.3f);
  }
  return c * smooth(-.02f, .05f, d.y + .03f) + hor * (1 - smooth(-.02f, .05f, d.y + .03f));
}

// ---------------------------------------------------------------- water
struct Splash { float x, z, t0; };
vector<Splash> splashes;
float waveH(float x, float z) {
  float t = T;
  if (DAWN()) return .22f * sinf(x * .11f + z * .07f + t * .9f) + .12f * sinf(x * -.17f + z * .21f + t * 1.3f) + .06f * sinf(x * .5f - z * .37f + t * 1.9f)
                     + .05f * (fbm(x * .35f + t * .2f, z * .35f) - .5f);
  float h = .012f * sinf(x * .23f + z * .11f + t * .7f) + .008f * sinf(-x * .31f + z * .29f + t * .9f) + (SHOT == 'C' ? .002f : .008f) * (fbm(x * .9f + t * .15f, z * .9f - t * .1f) - .5f);
  for (auto &s : splashes) { float dt = T - s.t0; if (dt < 0) continue; float r = len(V(x - s.x, 0, z - s.z));
    float c = 2.6f * dt; float k = r - c; h += .09f * sinf(k * 3.2f) * expf(-k * k * .5f) * expf(-dt * .7f) * (r < c + 4 ? 1.f : 0.f); }
  return h;
}
float foamAt(float x, float z) {
  float f = 0;
  for (auto &s : splashes) { float dt = T - s.t0; if (dt < 0) continue; float r = len(V(x - s.x, 0, z - s.z));
    f += expf(-powf(r - 2.4f * dt, 2) * 2.5f) * expf(-dt * 1.1f) + expf(-r * r * 1.6f) * expf(-dt * 2.2f) * 1.5f; }
  return min(f, 1.5f);
}

// ---------------------------------------------------------------- shading
V emission(V p, int m) {
  if (SHOT == 'A' && m == M_HULL) { V l = rotX(p, -tiltA); return V(1.0f, .72f, .42f) * (portholeGlow(l, lightsA, 1) * 9.f); }
  if (SHOT == 'B' && m == M_HULL) { V l = p; float g = portholeGlow(l, 1, 1) * 3.f;
    // promenade windows (B deck), where the chairs come out
    if (fabsf(l.x - 13) < .12f && fabsf(l.y - 17.2f) < .55f) { float cz = l.z - roundf(l.z / 2.6f) * 2.6f; if (fabsf(cz) < .75f) g += 3.f * smooth(.75f, .6f, fabsf(cz)) * smooth(.55f, .42f, fabsf(l.y - 17.2f)); }
    return V(1.0f, .74f, .45f) * g; }
  return V(0);
}
V shadeSurf(V p, V rd, int m, int depth);
V traceRay(V ro, V rd, int depth);
V ambientOf(V n) {
  if (DAWN()) return V(.30f, .32f, .38f) * (.55f + .45f * n.y) + V(.25f, .16f, .14f) * max(0.f, dot(n, unit(V(.5f, .15f, -.85f)))) * .8f;
  return V(.010f, .014f, .028f) * (.5f + .5f * n.y);
}
V shadeSurf(V p, V rd, int m, int depth) {
  V n = normalAt(p, max(.002f, .0006f * len(p - camPos)));
  V base = m == M_HULL ? V(.022f, .022f, .025f) : m == M_WHITE ? V(.55f, .53f, .48f) : m == M_RAIL ? V(.62f, .55f, .44f)
         : m == M_WOOD ? V(.42f, .28f, .16f) : m == M_BOAT ? V(.36f, .34f, .30f) : m == M_FUNNEL ? V(.55f, .38f, .18f) : m == M_MAN ? V(.07f, .07f, .075f) : V(.75f, .82f, .9f);
  if (m == M_HULL && p.y < 0.6f && SHOT != 'A') base = V(.12f, .03f, .025f);      // red bottom paint near the waterline
  V c = base * ambientOf(n);
  for (auto &L : lights) { V dl = L.p - p; float d2 = dot(dl, dl); float nd = max(0.f, dot(n, dl * (1 / sqrtf(d2)))); c += base * L.c * (nd / (d2 + 1)); }
  c += emission(p, m);
  if (m == M_LAMP) c += V(1.0f, .7f, .35f) * 14.f;
  if (m == M_HULL || m == M_WHITE || m == M_ICE) {   // a faint sheen of the sky
    float fr = .04f + .5f * powf(1 - max(0.f, -dot(rd, n)), 5);
    if (depth < 1) c += sky(reflect(rd, n)) * fr * (m == M_ICE ? .6f : .5f);
  }
  return c;
}
V waterColor(V p, V rd, int depth) {
  float e = .05f + .002f * len(p - camPos);
  float h0 = waveH(p.x, p.z), hx = waveH(p.x + e, p.z), hz = waveH(p.x, p.z + e);
  float fade = 1.f / (1 + len(p - camPos) * (DAWN() ? .004f : .012f));
  V n = unit(V(-(hx - h0) / e * fade, 1, -(hz - h0) / e * fade));
  V r = reflect(rd, n); if (r.y < .002f) r.y = .002f; r = unit(r);
  float cosi = max(0.f, -dot(rd, n));
  float fr = .02f + .98f * powf(1 - cosi, 5);
  V refl = depth < 1 ? traceRay(p + n * .02f, r, depth + 1) : sky(r);
  V deep = DAWN() ? V(.03f, .05f, .07f) : V(.0015f, .0025f, .005f);
  V c = mix(deep, refl, fr);
  float f = foamAt(p.x, p.z);
  if (f > 0) c += (DAWN() ? V(.6f) : V(.08f, .085f, .09f)) * f;
  for (auto &L : lights) { V dl = L.p - p; float d2 = dot(dl, dl); c += L.c * .02f * (max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 1)); }
  return c;
}
V traceRay(V ro, V rd, int depth) {
  float tp = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  float tmax = min(tp, DAWN() ? 1600.f : 900.f);
  Hit h = march(ro, rd, tmax);
  V c; float t;
  if (h.t < tmax) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m, depth); }
  else if (tp < 1e8f) { t = tp; c = waterColor(ro + rd * tp, rd, depth); }
  else return sky(rd);
  if (DAWN()) { float fog = 1 - expf(-t * .0022f); V fc = mix(V(.50f, .46f, .48f), sky(unit(V(rd.x, .015f, rd.z))), smooth(150, 900, t)); c = mix(c, fc, fog); }
  else { float fog = 1 - expf(-t * .0011f); c = mix(c, V(.010f, .017f, .036f), fog * .8f); }
  return c;
}

// ---------------------------------------------------------------- shot timelines
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t; lights.clear();
  if (SHOT == 'A') {                                   // 7 s: stern rising under the stars, the lights die
    float u = t / 7.f;
    tiltA = (21 + 9 * easeIO(u)) * PI / 180;
    lightsA = t < 4.3f ? 1.f : t < 5.0f ? (fmodf(t * 13, 1) > .45f ? .8f : .25f) : max(0.f, .25f - (t - 5) * .6f);
    camPos = mix(V(-100, 2.6f, -160), V(-88, 3.2f, -138), easeIO(u));
    V target = mix(V(0, 24, -62), V(0, 27, -64), easeIO(u));
    camFwd = unit(target - camPos); fovY = 56 * PI / 180; camRoll = 0;
  } else if (SHOT == 'B') {                            // 6 s: deck chairs tumbling from the promenade into the black sea
    float u = t / 6.f;
    camPos = mix(V(23.5f, 5.0f, -29), V(23, 4.0f, -27.5f), easeIO(u));
    V target = mix(V(15, 15.5f, -17), V(17.5f, 1.5f, -15), easeIO(sat((t - .9f) / 4.2f)));
    camFwd = unit(target - camPos); fovY = 62 * PI / 180; camRoll = 0;
    for (int z = -48; z <= 6; z += 6) for (int row = 0; row < 4; row++) lights.push_back({V(14.4f, 2.6f + 3 * row, (float)z), V(1.0f, .72f, .42f) * 1.2f});
    for (int z = -48; z <= 6; z += 5) lights.push_back({V(14.6f, 17.2f, (float)z), V(1.0f, .74f, .45f) * 2.5f});
  } else if (SHOT == 'C') {                            // 7 s: POV at the stern rail, the sea rising like an elevator floor
    float u = t / 7.f; float k = powf(sat(u), 1.6f);
    camPos = V(0, mix(24.f, .55f, easeIO(k * 1.05f)), 0);
    float pitch = mix(-34.f, -9.f, easeIO(u)) * PI / 180;
    camFwd = unit(V(0, sinf(pitch), -cosf(pitch)));
    camRoll = (2.5f + 1.5f * sinf(t * .9f)) * PI / 180;
    fovY = 64 * PI / 180;
    lights.push_back({camPos + V(1.6f, -1.3f, -.6f), V(1.0f, .7f, .4f) * 1.6f});
  } else {                                             // 7 s: dawn, the upturned boat in the mist
    float u = t / 7.f;
    camPos = mix(V(-8, 1.55f, 19), V(-5.5f, 1.35f, 13), easeIO(u));
    camFwd = unit(V(0, 1.1f, 0) - camPos); fovY = 54 * PI / 180; camRoll = 0;
  }
}
void initShot() {
  if (SHOT == 'B') {
    for (int i = 0; i < 8; i++) {
      Chair c; c.t0 = .25f + i * .55f + .2f * hf(i, 31);
      c.p0 = V(13.6f, 17.3f, -24.f + 2.3f * i + 1.0f * hf(i, 32));
      c.v0 = V(2.2f + 1.6f * hf(i, 33), .6f + 1.2f * hf(i, 34), -.8f + 1.6f * hf(i, 35));
      c.axis = unit(V(hf(i, 36) - .5f, hf(i, 37) - .3f, hf(i, 38) - .5f));
      c.w = 2.2f + 2.5f * hf(i, 39); c.yaw = TAU * hf(i, 40);
      // time to hit water from y0 with vy: solve y0 + vy t - 4.9 t^2 = 0
      float y0 = c.p0.y, vy = c.v0.y; float th = (vy + sqrtf(vy * vy + 4 * 4.9f * y0)) / (2 * 4.9f);
      c.tHit = c.t0 + th; c.pHit = c.p0 + c.v0 * th + V(0, -4.9f * th * th, 0);
      chairs.push_back(c); splashes.push_back({c.pHit.x, c.pHit.z, c.tHit});
    }
  }
}

// ---------------------------------------------------------------- film
V aces(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
void blur(vector<V> &img, int w, int h, int r) {
  vector<V> tmp(img.size()); vector<float> k(2 * r + 1); float s = 0;
  for (int i = -r; i <= r; i++) { k[i + r] = expf(-i * i / (2.f * (r / 2.f) * (r / 2.f))); s += k[i + r]; } for (auto &v : k) v /= s;
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { V a; for (int i = -r; i <= r; i++) { int xx = min(w - 1, max(0, x + i)); a += img[y * w + xx] * k[i + r]; } tmp[y * w + x] = a; }
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { V a; for (int i = -r; i <= r; i++) { int yy = min(h - 1, max(0, y + i)); a += tmp[yy * w + x] * k[i + r]; } img[y * w + x] = a; }
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "shots <A|B|C|D> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  if (SHOT == 'B') DECK = 20.5f;
  initShot();
  float bloomK = SHOT == 'B' ? .5f : SHOT == 'D' ? .12f : 1.f; float exposure = SHOT == 'D' ? 1.0f : SHOT == 'B' ? 2.6f : 4.0f;
  vector<V> img(W * H); vector<uint8_t> out(W * H * 3);
  const float jit[4][2] = {{.125f, .375f}, {.625f, .125f}, {.375f, .875f}, {.875f, .625f}};
  for (int f = first; f < first + count; f++) {
    setup(f / FPS);
    V fw = camFwd, rt = unit(cross(fw, V(0, 1, 0))), up = cross(rt, fw);
    rt = rotAxis(rt, fw, camRoll); up = rotAxis(up, fw, camRoll);
    float th = tanf(fovY / 2), asp = (float)W / H;
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      V acc;
      for (int s = 0; s < 4; s++) {
        float sx = ((x + jit[s][0]) / W * 2 - 1) * th * asp, sy = (1 - (y + jit[s][1]) / H * 2) * th;
        V rd = unit(fw + rt * sx + up * sy);
        acc += traceRay(camPos, rd, 0);
      }
      img[y * W + x] = acc * (.25f * exposure);
    }
    // bloom
    int bw = W / 4, bh = H / 4; vector<V> br(bw * bh);
    for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) { V a; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { V c = img[(y * 4 + j) * W + x * 4 + i]; a += V(max(0.f, c.x - .7f), max(0.f, c.y - .7f), max(0.f, c.z - .7f)); } br[y * bw + x] = a * (1 / 16.f); }
    vector<V> wide = br; blur(br, bw, bh, 6); blur(wide, bw, bh, 22);
    #pragma omp parallel for
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      float fx = min(bw - 1.f, max(0.f, x / 4.f - .5f)), fy = min(bh - 1.f, max(0.f, y / 4.f - .5f)); int ix = (int)fx, iy = (int)fy; int ix1 = min(bw - 1, ix + 1), iy1 = min(bh - 1, iy + 1); float ax = fx - ix, ay = fy - iy;
      auto bil = [&](vector<V> &b) { return mix(mix(b[iy * bw + ix], b[iy * bw + ix1], ax), mix(b[iy1 * bw + ix], b[iy1 * bw + ix1], ax), ay); };
      V c = img[y * W + x] + (bil(br) * .55f + bil(wide) * .35f) * bloomK;
      float vx = (x + .5f) / W - .5f, vy = (y + .5f) / H - .5f; c = c * (1 - .55f * (vx * vx + vy * vy) * 1.6f);
      c = aces(c);
      float g = (hf(x, y, f) - .5f) * .022f;
      for (int k = 0; k < 3; k++) { float v = k == 0 ? c.x : k == 1 ? c.y : c.z; v = powf(sat(v), 1 / 2.2f) + g; out[(y * W + x) * 3 + k] = (uint8_t)(sat(v) * 255 + .5f); }
    }
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "\rshot %c frame %d", SHOT, f);
  }
  fprintf(stderr, "\n");
}

// Birdman of Alcatraz — three code-made 3D shots for the hybrid Short.
// A: Alcatraz at night (lit cellhouse, rotating lighthouse beams, city lights across the bay); B: the island in morning fog;
// C: a 1920s Leavenworth cell full of canary cages, sun shaft through the barred window, pull-back through the cell bars.
// SDF ray marcher derived from scripts/joughin3d/shots.cpp. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run: ./shots <A|B|C> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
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
enum { M_NONE, M_ROCK, M_BLDG, M_TOWER, M_LAMP, M_WOOD, M_IRON, M_WIRE, M_BIRD, M_WALL, M_GLASS };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
bool FOG() { return SHOT == 'B'; }
bool ROOM() { return SHOT == 'C'; }

// =================================================================== the island (x along the island, y up, z towards the city side = -z)
const V LAMP = V(-95, 61, 6);
V beamDir(float t, float k) { float a = 1.25f * t + k * PI + .9f; return unit(V(cosf(a), -.035f, sinf(a))); }
float island(V p, int &m) {
  float bnd = len(V(p.x / 300, p.y / 90, p.z / 130)) - 1; if (bnd > .25f) { m = M_ROCK; return bnd * 80; }
  float n = fbm(p.x * .035f + 3, p.z * .035f + p.y * .025f);
  float rock = (len(V(p.x / 265, (p.y + 6) / 40, p.z / 92)) - 1) * 40;
  rock = max(rock, p.y - 30 - 3 * (fbm(p.x * .01f, p.z * .01f) - .5f));
  rock += (n - .5f) * 16 * smooth(32, 4, p.y);
  float shelf = sdBox(p - V(-185, 10, 20), V(45, 10, 40)) + (n - .5f) * 6;      // low end where the dock is
  rock = min(rock, shelf);
  m = M_ROCK; float d = rock;
  float house = sdBox(p - V(15, 37, 0), V(76, 8, 18));                         // main cellhouse
  float wing = sdBox(p - V(-58, 34, -2), V(10, 5, 13));
  float b64 = sdBox(p - V(-190, 26, 38), V(26, 6, 10));                          // building by the dock
  float wh = sdBox(p - V(-78, 33, 22), V(9, 4, 6));                              // warden's house
  float bl = min(min(house, wing), min(b64, wh));
  if (bl < d) { d = bl; m = M_BLDG; }
  float tower = sdCapY(p - V(-95, 28, 6), 30, 2.6f);
  float tank = sdBox(p - V(160, 55, -18), V(7, 5, 7));
  float legs = 1e9; for (int i = 0; i < 4; i++) legs = min(legs, sdSeg(p, V(160 + ((i & 1) ? 6.f : -6.f), 24, -18 + ((i & 2) ? 6.f : -6.f)), V(160 + ((i & 1) ? 5.f : -5.f), 50, -18 + ((i & 2) ? 5.f : -5.f)), .5f));
  float tw = min(min(tower, tank), legs);
  if (tw < d) { d = tw; m = M_TOWER; }
  float lamp = len(p - LAMP) - 2.4f;
  if (lamp < d) { d = lamp; m = M_LAMP; }
  return d;
}
float windowGlow(V p, float level) {             // rows of tall cellhouse windows on both long faces
  float g = 0;
  if (fabsf(fabsf(p.z) - 18) < .3f && fabsf(p.x - 15) < 74 && p.y > 31 && p.y < 44) {
    float cx = p.x - (roundf((p.x - 15) / 5.2f) * 5.2f + 15);
    if (fabsf(cx) < 1.1f && p.y > 32.5f && p.y < 43) {
      float bar = fabsf(fmodf(p.y + 100, .9f) - .45f) < .06f ? .45f : 1.f;
      int id = (int)roundf((p.x - 15) / 5.2f) + (p.z > 0 ? 100 : 0);
      g += bar * (.55f + .6f * hf(id, 3)) * (hf(id, 4) < level ? 1.f : .08f);
    }
  }
  if (fabsf(p.z - 48) < .3f && fabsf(p.x + 190) < 25 && fabsf(p.y - 27) < 2) {       // building 64
    float cx = p.x - roundf(p.x / 3.f) * 3; int id = (int)roundf(p.x / 3.f);
    if (fabsf(cx) < .7f && fabsf(p.y - 27) < 1.1f && hf(id, 8) < .55f) g += .8f;
  }
  if (fabsf(p.z - 28) < .3f && fabsf(p.x + 78) < 8 && fabsf(p.y - 33) < 1.4f) { float cx = p.x - roundf(p.x / 3.f) * 3; if (fabsf(cx) < .7f) g += .9f; }
  return g;
}

// =================================================================== the cell at Leavenworth (C)
const float WX = .5f, WY0 = 1.7f, WY1 = 2.5f;           // window opening on the back wall z = -3
const V SUN = unit(V(.18f, .62f, -1.f));                 // direction towards the sun, outside behind the window
float sunVis(V p) {
  if (p.z < -3.0f) return 0;
  float v = 1;
  for (float z0 : {-3.0f, -3.3f}) { V h = p + SUN * ((z0 - p.z) / SUN.z);
    v *= smooth(WX + .02f, WX - .02f, fabsf(h.x)) * smooth(WY0 - .02f, WY0 + .02f, h.y) * smooth(WY1 + .02f, WY1 - .02f, h.y); }
  V h = p + SUN * ((-3.15f - p.z) / SUN.z);
  float bx = h.x - (roundf((h.x - .125f) / .25f) * .25f + .125f);
  v *= smooth(.012f, .022f, fabsf(bx));
  return v;
}
float cage(V q, int id, int &m) {               // q: cage-local, cage half size (.2,.21,.24)
  float base = sdBox(q - V(0, -.205f, 0), V(.205f, .014f, .245f));
  float roof = sdBox(q - V(0, .205f, 0), V(.205f, .01f, .245f));
  float d = min(base, roof); m = M_WOOD;
  float fx = fabsf(q.x - roundf(q.x / .034f) * .034f), fz = fabsf(q.z - roundf(q.z / .034f) * .034f);
  float faceX = max(fabsf(fabsf(q.x) - .2f) - .0022f, max(fabsf(q.y) - .21f, fabsf(q.z) - .24f));
  float faceZ = max(fabsf(fabsf(q.z) - .24f) - .0022f, max(fabsf(q.y) - .21f, fabsf(q.x) - .2f));
  float wires = min(max(faceX, fz - .0022f), max(faceZ, fx - .0022f));
  if (wires < d) { d = wires; m = M_WIRE; }
  float perch = sdSeg(q, V(0, -.06f, -.22f), V(0, -.06f, .22f), .005f);
  if (perch < d) { d = perch; m = M_WOOD; }
  if (fabsf(q.x) < .2f && fabsf(q.z) < .24f && fabsf(q.y) < .21f) {
    for (int i = 0; i < 3; i++) {
      if (hf(id, i, 5) < .12f) continue;
      float z = -.15f + .15f * i + .03f * (hf(id, i, 6) - .5f);
      float bob = .006f * sinf(T * (5 + 4 * hf(id, i, 7)) + 9 * hf(id, i, 8));
      float hop = hf(id, i, 9) < .3f ? .02f * max(0.f, sinf(T * 2.3f + 6 * hf(id, i, 10))) : 0.f;
      V b = q - V(0, -.025f + bob + hop, z);
      float body = (len(V(b.x / .055f, b.y / .038f, b.z / .036f)) - 1) * .036f;
      float head = len(b - V(-.046f, .04f, 0)) - .025f;
      float beak = sdSeg(b, V(-.066f, .04f, 0), V(-.08f, .036f, 0), .005f);
      float tail = sdSeg(b, V(.04f, -.006f, 0), V(.09f, -.04f, 0), .009f);
      head = min(head, beak);
      float bird = min(min(body, head), tail);
      if (bird < d) { d = bird; m = M_BIRD; }
    }
  }
  return d;
}
float room(V p, int &m) {
  V c = V(0, 1.5f, .5f);
  float walls = max(sdBox(p - c, V(1.9f, 1.8f, 3.8f)), -sdBox(p - c, V(1.6f, 1.5f, 3.5f)));
  walls = max(walls, -sdBox(p - V(0, (WY0 + WY1) / 2, -3.15f), V(WX, (WY1 - WY0) / 2, .3f)));
  float d = walls; m = M_WALL;
  float wbars = sdBox(V(p.x - (roundf((p.x - .125f) / .25f) * .25f + .125f), p.y - 2.1f, p.z + 3.15f), V(.013f, .42f, .013f));
  float cx = p.x - (roundf((p.x - .06f) / .12f) * .12f + .06f);
  float fbars = len(V(cx, 0, p.z - 1.f)) - .014f;
  float bands = min(sdBox(p - V(0, 1.0f, 1), V(1.6f, .03f, .025f)), sdBox(p - V(0, 2.5f, 1), V(1.6f, .03f, .025f)));
  float iron = min(wbars, min(fbars, bands));
  if (iron < d) { d = iron; m = M_IRON; }
  // desk under the window, with jars and a microscope
  float desk = min(sdBox(p - V(0, .76f, -2.6f), V(.62f, .025f, .3f)), sdBox(V(fabsf(p.x) - .57f, p.y - .37f, fabsf(p.z + 2.6f) - .25f), V(.025f, .37f, .025f)));
  if (desk < d) { d = desk; m = M_WOOD; }
  float jars = 1e9; for (int i = 0; i < 5; i++) { V q = p - V(-.5f + .14f * i + (i > 2 ? .45f : 0.f), .785f, -2.7f + .08f * hf(i, 2)); float r = .035f + .015f * hf(i, 3), h = .06f + .05f * hf(i, 4); jars = min(jars, max(len(V(q.x, 0, q.z)) - r, fabsf(q.y - h) - h)); }
  float scope = min(sdSeg(p, V(.12f, .8f, -2.62f), V(.16f, 1.02f, -2.66f), .022f), sdBox(p - V(.12f, .8f, -2.6f), V(.06f, .012f, .07f)));
  float things = min(jars, scope);
  if (things < d) { d = things; m = M_GLASS; }
  // shelves and cages on both side walls
  if (fabsf(p.x) > .95f) {
    float ax = fabsf(p.x); int side = p.x > 0;
    int k = (int)fminf(1, fmaxf(-1, roundf((p.y - 1.68f) / .6f))); float cy = 1.68f + .6f * k;
    float shelf = sdBox(V(ax - 1.33f, p.y - (cy - .235f), p.z + 1.4f), V(.27f, .018f, 1.5f));
    if (shelf < d) { d = shelf; m = M_WOOD; }
    int j = (int)fminf(2, fmaxf(-2, roundf((p.z + 1.4f) / .58f))); float zc = -1.4f + .58f * j;
    int cm; float cd = cage(V(ax - 1.33f, p.y - cy, p.z - zc), side * 100 + (k + 1) * 10 + j + 2, cm);
    if (cd < d) { d = cd; m = cm; }
  }
  return d;
}

// =================================================================== scene / march
float scene(V p, int &m) { return ROOM() ? room(p, m) : island(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = ROOM() ? .01f : .5f; int m = 0;
  for (int i = 0; i < (ROOM() ? 260 : 200) && t < tmax; i++) {
    float d = scene(ro + rd * t, m);
    if (d < max(ROOM() ? .0006f : .01f, .0008f * t)) return {t, m};
    t += d * .85f;
  }
  return {1e9f, M_NONE};
}

// =================================================================== sky
const V MOON = unit(V(.55f, .32f, -.75f));
V sky(V d) {
  float up = max(d.y, 0.f);
  if (FOG()) {
    V zen = V(.16f, .19f, .26f), hor = V(.70f, .58f, .55f);
    V c = mix(hor, zen, smooth(0, .5f, up));
    float glow = expf(-powf(fabsf(atan2f(d.x, -d.z) + .9f), 2) * 2.5f) * expf(-up * 7);
    c += V(.6f, .38f, .25f) * glow;
    return c * 1.2f;
  }
  V zen = V(.0018f, .0026f, .0075f), hor = V(.006f, .010f, .022f);
  V c = mix(hor, zen, powf(up, .45f));
  const float NU = 1100.f, NV = NU / PI;
  float az = atan2f(d.z, d.x), u = (az / TAU + .5f) * NU, v = (d.y * .5f + .5f) * NV;
  float ce = sqrtf(max(1e-4f, 1 - d.y * d.y));
  for (int dv = -1; dv <= 1; dv++) for (int du = -1; du <= 1; du++) {
    int iu = (int)floorf(u) + du, iv = (int)floorf(v) + dv; int iuw = ((iu % (int)NU) + (int)NU) % (int)NU;
    if (hf(iuw, iv, 1) > .14f) continue;
    float su = iu + .15f + .7f * hf(iuw, iv, 2), sv = iv + .15f + .7f * hf(iuw, iv, 3);
    float dA = (u - su) * (TAU / NU) * ce, dE = (v - sv) * (2 / NV) / ce;
    float r2 = (dA * dA + dE * dE) / (.00075f * .00075f); if (r2 > 9) continue;
    float b = .02f + 5 * powf(hf(iuw, iv, 4), 12) + .3f * powf(hf(iuw, iv, 5), 4);
    b *= .85f + .3f * sinf(T * (3 + 4 * hf(iuw, iv, 6)) + 40 * hf(iuw, iv, 7));
    c += V(1, .95f, .9f) * (b * expf(-r2) * .75f) * smooth(.0f, .08f, up);
  }
  float md = dot(d, MOON);                                    // moon + halo
  c += V(.9f, .9f, .85f) * smooth(.99985f, .99992f, md) * 3.f + V(.05f, .06f, .08f) * powf(max(0.f, md), 300) ;
  // San Francisco across the water: warm city lights on the horizon
  float caz = atan2f(d.x, -d.z);
  if (fabsf(caz) < .75f && d.y > -.01f && d.y < .03f) {
    float h = .012f + .008f * fbm(caz * 6, 1.f) + .006f * (hf((int)floorf(caz * 40), 5) > .7f ? 1.f : 0.f);
    c += V(.06f, .04f, .02f) * expf(-max(0.f, d.y) * 70) * smooth(.75f, .5f, fabsf(caz));
    if (d.y < h) {
      float cu = caz * 900, cv = d.y * 900; int iu = (int)floorf(cu), iv = (int)floorf(cv);
      if (hf(iu, iv, 11) < .3f) { float dx = cu - iu - .5f, dy = cv - iv - .5f; float r2 = (dx * dx + dy * dy) * 9;
        V col = hf(iu, iv, 12) < .7f ? V(1, .72f, .38f) : V(.85f, .9f, 1); c += col * expf(-r2) * (.5f + 1.5f * hf(iu, iv, 13)) * smooth(.75f, .5f, fabsf(caz)); }
    }
  }
  return c;
}

// =================================================================== water
float waveH(float x, float z) {
  float t = T;
  if (FOG()) return .25f * sinf(x * .05f + z * .04f + t * .8f) + .12f * sinf(-x * .09f + z * .13f + t * 1.1f) + .1f * (fbm(x * .15f + t * .1f, z * .15f) - .5f);
  return .05f * sinf(x * .08f + z * .05f + t * .7f) + .03f * sinf(-x * .13f + z * .11f + t * .9f) + .03f * (fbm(x * .3f + t * .15f, z * .3f - t * .1f) - .5f);
}

// =================================================================== shading
float lightsLvl = 1;
V traceRay(V ro, V rd, int depth);
float ao(V p, V n) { int m; float o = 0, w = 1; for (int i = 1; i <= 4; i++) { float h = .025f * i; o += w * (h - scene(p + n * h, m)); w *= .6f; } return sat(1 - 4 * o); }
V shadeSurf(V p, V rd, int m, int depth) {
  if (ROOM()) {
    V n = normalAt(p, .0006f);
    V base = m == M_WALL ? V(.42f, .40f, .36f) : m == M_WOOD ? V(.28f, .19f, .12f) : m == M_IRON ? V(.08f, .08f, .085f) : m == M_WIRE ? V(.55f, .45f, .25f)
           : m == M_BIRD ? V(.95f, .75f, .08f) : V(.35f, .45f, .42f);
    if (m == M_WALL && p.y < .02f) base = V(.25f, .24f, .22f);
    if (m == M_WALL) base = base * (.85f + .3f * fbm(p.x * 3 + p.z * 3, p.y * 3));
    float vis = sunVis(p + n * .003f);
    V c = base * V(3.2f, 2.6f, 1.8f) * (max(0.f, dot(n, SUN)) * vis);
    float a = ao(p, n);
    V amb = V(.22f, .18f, .14f) * (.55f + .45f * n.y) + V(.10f, .08f, .06f) * max(0.f, -n.z) ;
    c += base * amb * a;
    float pool = expf(-powf(len(V(p.x * .7f, 0, p.z + 1.4f)), 2) * .8f);           // bounce from the sunlit floor
    c += base * V(.12f, .09f, .06f) * pool * a;
    if (m == M_GLASS || m == M_WIRE) { V h = unit(SUN - rd); c += V(2.5f, 2.f, 1.4f) * powf(max(0.f, dot(n, h)), 60) * vis * (m == M_GLASS ? 1.f : .4f); }
    return c;
  }
  V n = normalAt(p, max(.01f, .0008f * len(p - camPos)));
  V base = m == M_ROCK ? V(.16f, .14f, .12f) : m == M_BLDG ? V(.58f, .56f, .52f) : m == M_TOWER ? V(.62f, .60f, .56f) : V(1);
  if (m == M_ROCK) { float g = fbm(p.x * .06f, p.z * .06f); base = mix(base, V(.10f, .13f, .08f), smooth(.5f, .7f, g) * smooth(12, 26, p.y)); }
  V c;
  if (FOG()) {
    V sunD = unit(V(-.75f, .22f, -.6f));
    c = base * (V(.40f, .42f, .48f) * (.6f + .4f * n.y) + V(.9f, .62f, .45f) * max(0.f, dot(n, sunD)) * .9f);
    c += V(1.f, .8f, .55f) * windowGlow(p, .3f) * .25f;
    return c;
  }
  c = base * (V(.012f, .016f, .03f) * (.5f + .5f * n.y) + V(.05f, .06f, .085f) * max(0.f, dot(n, MOON)));
  // floodlights on the cellhouse walls + the lamp
  if (m == M_BLDG || m == M_ROCK || m == M_TOWER) {
    V fl[3] = {V(15, 52, 40), V(-60, 48, 35), V(100, 50, 36)};
    for (auto &L : fl) { V dl = L - p; float d2 = dot(dl, dl); c += base * V(1.f, .82f, .6f) * (900.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 50)) * lightsLvl; }
    V dl = LAMP - p; float d2 = dot(dl, dl); c += base * V(1, .9f, .7f) * (300.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 30));
  }
  c += V(1.f, .78f, .5f) * windowGlow(p, lightsLvl) * 1.3f;
  if (m == M_LAMP) c += V(1.f, .9f, .7f) * 30.f;
  return c;
}
V waterColor(V p, V rd, int depth) {
  float e = .1f + .002f * len(p - camPos);
  float h0 = waveH(p.x, p.z), hx = waveH(p.x + e, p.z), hz = waveH(p.x, p.z + e);
  float fade = 1.f / (1 + len(p - camPos) * .004f);
  V n = unit(V(-(hx - h0) / e * fade, 1, -(hz - h0) / e * fade));
  V r = reflect(rd, n); if (r.y < .002f) r.y = .002f; r = unit(r);
  float fr = .02f + .98f * powf(1 - max(0.f, -dot(rd, n)), 5);
  V refl = depth < 1 ? traceRay(p + n * .05f, r, depth + 1) : sky(r);
  V deep = FOG() ? V(.05f, .07f, .08f) : V(.002f, .003f, .006f);
  return mix(deep, refl, fr);
}
// the lighthouse beams: glow from the closest approach between the view ray and each beam
V beams(V ro, V rd, float tmax) {
  if (FOG() || ROOM()) return V(0);
  V acc;
  for (int k = 0; k < 2; k++) {
    V b = beamDir(T, (float)k);
    V w0 = ro - LAMP; float a = dot(rd, rd), bb = dot(rd, b), c = dot(b, b), d = dot(rd, w0), e = dot(b, w0);
    float den = a * c - bb * bb; if (fabsf(den) < 1e-6f) continue;
    float s = (bb * e - c * d) / den, u = (a * e - bb * d) / den;
    s = min(max(s, 0.f), tmax); u = min(max(u, 0.f), 1400.f);
    V pa = ro + rd * s, pb = LAMP + b * u; float dist = len(pa - pb);
    float wid = 1.2f + .012f * u;
    float facing = powf(max(0.f, dot(-rd, b)), 900);                           // looking straight down the beam
    acc += V(1.f, .9f, .7f) * (expf(-dist * dist / (2 * wid * wid)) * .035f * expf(-u * .002f) + facing * .6f);
  }
  return acc;
}
V traceRay(V ro, V rd, int depth) {
  if (ROOM()) {
    Hit h = march(ro, rd, 14);
    V c;
    if (h.t < 14) c = shadeSurf(ro + rd * h.t, rd, h.m, depth);
    else c = mix(V(2.6f, 2.3f, 1.9f), V(1.4f, 1.6f, 1.9f), sat(rd.y * 2));     // bright day outside the window
    // dusty sun shaft through the window
    float tm = min(h.t, 6.f), st = tm / 22; float j = hf((int)(rd.x * 9e3f), (int)(rd.y * 9e3f), (int)(T * 30)) * st; float sh = 0;
    for (int i = 0; i < 22; i++) { V q = ro + rd * (j + st * i); sh += sunVis(q) * st; }
    float ph = .6f + .9f * powf(max(0.f, dot(rd, -SUN) * -1 + 1) * .5f, 2);
    c += V(1.f, .82f, .55f) * sh * .16f * ph;
    return c;
  }
  float tp = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  float tmax = min(tp, 3000.f);
  Hit h = march(ro, rd, tmax);
  V c; float t;
  if (h.t < tmax) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m, depth); }
  else if (tp < 1e8f) { t = tp; c = waterColor(ro + rd * tp, rd, depth); }
  else { return sky(rd) + beams(ro, rd, 4000); }
  if (FOG()) { float fog = 1 - expf(-t * .0014f); V fc = sky(unit(V(rd.x, .02f, rd.z))) * .95f; c = mix(c, fc, fog);
    float low = expf(-max(0.f, ro.y + rd.y * min(t, 400.f)) * .08f) * (1 - expf(-t * .006f)); c = mix(c, V(.75f, .68f, .66f), low * .3f); }
  else { float fog = 1 - expf(-t * .0004f); c = mix(c, V(.012f, .018f, .036f), fog * .8f); }
  return c + beams(ro, rd, t) * (depth ? .5f : 1.f);
}

// =================================================================== shot timelines
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  if (SHOT == 'A') {                     // 7 s: night push-in across the bay towards the lit cellhouse
    float u = easeIO(t / 7.f);
    camPos = mix(V(110, 6, 880), V(45, 11, 400), u);
    V target = mix(V(-10, 30, 0), V(-15, 34, 0), u);
    camFwd = unit(target - camPos); fovY = 46 * PI / 180; camRoll = (.6f * sinf(t * .7f)) * PI / 180;
    lightsLvl = 1;
  } else if (SHOT == 'B') {              // 7 s: morning fog, slow drift past the island from the city side
    float u = easeIO(t / 7.f);
    camPos = mix(V(-330, 6, -430), V(-230, 7, -450), u);
    V target = mix(V(-40, 30, 0), V(20, 32, 0), u);
    camFwd = unit(target - camPos); fovY = 48 * PI / 180; camRoll = 0;
  } else {                               // 7 s: from a canary cage, pull back out through the cell bars
    float u = easeIO(t / 7.f);
    camPos = mix(V(.25f, 1.74f, -.95f), V(0, 1.55f, 2.35f), u);
    V target = mix(V(1.3f, 1.66f, -1.5f), V(0, 1.45f, -2.6f), easeIO(t / 6.f));
    camFwd = unit(target - camPos); fovY = 54 * PI / 180; camRoll = 0;
  }
}

// =================================================================== film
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
  if (argc < 6) { fprintf(stderr, "shots <A|B|C> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  float bloomK = SHOT == 'B' ? .15f : SHOT == 'C' ? .45f : 1.f; float exposure = SHOT == 'B' ? 1.0f : SHOT == 'C' ? 1.15f : 3.2f;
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
        acc += traceRay(camPos, unit(fw + rt * sx + up * sy), 0);
      }
      img[y * W + x] = acc * (.25f * exposure);
    }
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

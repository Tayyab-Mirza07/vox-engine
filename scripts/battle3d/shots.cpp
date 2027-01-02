// Battle of Alcatraz (May 1946) — three code-made 3D shots for the hybrid Short.
// A: Alcatraz at night, smoke rising from the cellhouse roof, searchlights sweeping, patrol boats on the bay (push-in);
// B: inside the cellhouse — three tiers of barred cells, hanging lamps, haze, dolly down the corridor to the gun gallery cage;
// C: the cellhouse roof at night — crouching silhouettes, quick grenade flashes lighting the smoke (real time, no slow motion).
// SDF ray marcher derived from scripts/birdman3d/shots.cpp. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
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
inline V rotAxis(V v, V k, float a) { float c = cosf(a), s = sinf(a); return v * c + cross(k, v) * s + k * (dot(k, v) * (1 - c)); }
inline uint32_t hu(uint32_t x) { x ^= x >> 16; x *= 0x7feb352d; x ^= x >> 15; x *= 0x846ca68b; return x ^ (x >> 16); }
inline float hf(int a, int b = 0, int c = 0) { return (hu((uint32_t)a * 73856093u ^ hu((uint32_t)b * 19349663u ^ hu((uint32_t)c * 83492791u + 7))) >> 8) * (1.f / 16777216.f); }
inline float vnoise(float x, float y) { int ix = (int)floorf(x), iy = (int)floorf(y); float u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mix(mix(hf(ix, iy), hf(ix + 1, iy), u), mix(hf(ix, iy + 1), hf(ix + 1, iy + 1), u), v); }
inline float fbm(float x, float y) { float s = 0, a = .5f; for (int i = 0; i < 4; i++) { s += a * vnoise(x, y); x = x * 2.03f + 17; y = y * 2.03f + 9; a *= .5f; } return s; }
inline float noise3(V p) { return .5f * (fbm(p.x + p.z * .7f, p.y) + fbm(p.z - p.y * .6f + 31, p.x * .8f + 7)); }
inline float sdBox(V p, V b) { V q = {fabsf(p.x) - b.x, fabsf(p.y) - b.y, fabsf(p.z) - b.z};
  return len({max(q.x, 0.f), max(q.y, 0.f), max(q.z, 0.f)}) + min(max(q.x, max(q.y, q.z)), 0.f); }
inline float sdCapY(V p, float h, float r) { p.y -= sat(p.y / h) * h; return len(p) - r; }
inline float sdSeg(V p, V a, V b, float r) { V pa = p - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - r; }

int SHOT = 'A';
float T = 0;
enum { M_NONE, M_ROCK, M_BLDG, M_TOWER, M_LAMP, M_BOAT, M_MAN, M_FLOOR, M_CELL, M_BAR, M_RAIL, M_WALL, M_BULB };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
bool IN() { return SHOT == 'B'; }

// =================================================================== the island (x along the island, y up, -z = city side)
const V LAMP = V(-95, 61, 6);
const V BOATS[2] = {V(-40, 0, 150), V(210, 0, 95)};
V beamDir(float t, float k) { float a = 1.25f * t + k * PI + .9f; return unit(V(cosf(a), -.035f, sinf(a))); }
// flash times for shot C (grenades through the roof) — seconds, quick decay, real time
const float FT[3] = {1.1f, 3.0f, 4.6f}; const V FP[3] = {V(10, 46, -2), V(32, 46, 3), V(-14, 46, 1)};
float flashAt(int i) { float d = T - FT[i]; return d < 0 ? 0.f : (d < .04f ? d / .04f : expf(-(d - .04f) * 13.f)); }
float island(V p, int &m) {
  float bnd = len(V(p.x / 300, p.y / 90, p.z / 130)) - 1;
  float d = 1e9f; m = M_ROCK;
  if (bnd > .25f) d = bnd * 80;
  else {
    float n = fbm(p.x * .035f + 3, p.z * .035f + p.y * .025f);
    float rock = (len(V(p.x / 265, (p.y + 6) / 40, p.z / 92)) - 1) * 40;
    rock = max(rock, p.y - 30 - 3 * (fbm(p.x * .01f, p.z * .01f) - .5f));
    rock += (n - .5f) * 16 * smooth(32, 4, p.y);
    float shelf = sdBox(p - V(-185, 10, 20), V(45, 10, 40)) + (n - .5f) * 6;
    d = min(rock, shelf);
    float house = sdBox(p - V(15, 37, 0), V(76, 8, 18));
    float ridge = sdBox(p - V(15, 45.6f, 0), V(70, .6f, 4));                        // skylight ridge on the roof
    float wing = sdBox(p - V(-58, 34, -2), V(10, 5, 13));
    float b64 = sdBox(p - V(-190, 26, 38), V(26, 6, 10));
    float wh = sdBox(p - V(-78, 33, 22), V(9, 4, 6));
    float bl = min(min(min(house, ridge), wing), min(b64, wh));
    if (bl < d) { d = bl; m = M_BLDG; }
    float tower = sdCapY(p - V(-95, 28, 6), 30, 2.6f);
    float tank = sdBox(p - V(160, 55, -18), V(7, 5, 7));
    float legs = 1e9; for (int i = 0; i < 4; i++) legs = min(legs, sdSeg(p, V(160 + ((i & 1) ? 6.f : -6.f), 24, -18 + ((i & 2) ? 6.f : -6.f)), V(160 + ((i & 1) ? 5.f : -5.f), 50, -18 + ((i & 2) ? 5.f : -5.f)), .5f));
    float tw = min(min(tower, tank), legs);
    if (tw < d) { d = tw; m = M_TOWER; }
    float lamp = len(p - LAMP) - 2.4f;
    if (lamp < d) { d = lamp; m = M_LAMP; }
    if (SHOT == 'C') {                                                              // crouching figures on the roof
      float men = 1e9f;
      for (int i = 0; i < 4; i++) { V b = V(4.f + 7.f * i + 2 * hf(i, 1), 45.f, 7.5f - 2.5f * hf(i, 2));
        float sway = .06f * sinf(T * 1.3f + i);
        float body = sdSeg(p, b + V(0, .45f, 0), b + V(.25f + sway, 1.15f, 0), .3f);
        float head = len(p - (b + V(.38f + sway, 1.55f, 0))) - .2f;
        float helm = max(len(p - (b + V(.38f + sway, 1.6f, 0))) - .27f, -(p.y - (b.y + 1.56f)));
        float legs2 = sdSeg(p, b + V(0, .45f, -.15f), b + V(-.35f, .05f, -.2f), .14f);
        men = min(men, min(min(body, head), min(helm, legs2))); }
      if (men < d) { d = men; m = M_MAN; }
    }
  }
  for (int i = 0; i < 2; i++) {                                                     // patrol boats
    V q = p - BOATS[i] - V(0, .2f * sinf(T * 1.4f + i), 0);
    float hull = sdBox(q - V(0, .6f, 0), V(5.5f, .7f, 1.7f)) - .3f;
    float cab = sdBox(q - V(-1, 1.9f, 0), V(1.6f, .7f, 1.1f));
    float b = min(hull, cab);
    if (b < d) { d = b; m = M_BOAT; }
  }
  return d;
}
float windowGlow(V p, float level) {
  float g = 0;
  if (fabsf(fabsf(p.z) - 18) < .3f && fabsf(p.x - 15) < 74 && p.y > 31 && p.y < 44) {
    float cx = p.x - (roundf((p.x - 15) / 5.2f) * 5.2f + 15);
    if (fabsf(cx) < 1.1f && p.y > 32.5f && p.y < 43) {
      float bar = fabsf(fmodf(p.y + 100, .9f) - .45f) < .06f ? .45f : 1.f;
      int id = (int)roundf((p.x - 15) / 5.2f) + (p.z > 0 ? 100 : 0);
      g += bar * (.55f + .6f * hf(id, 3)) * (hf(id, 4) < level ? 1.f : .08f);
    }
  }
  if (fabsf(p.z - 48) < .3f && fabsf(p.x + 190) < 25 && fabsf(p.y - 27) < 2) {
    float cx = p.x - roundf(p.x / 3.f) * 3; int id = (int)roundf(p.x / 3.f);
    if (fabsf(cx) < .7f && fabsf(p.y - 27) < 1.1f && hf(id, 8) < .55f) g += .8f;
  }
  return g;
}

// =================================================================== inside the cellhouse (B): corridor along z, cells on both sides
const float CF = 3.5f, CD = 2.8f, CW = 1.6f, TH = 2.75f, LZ = 6.f, GZ = -58.f;   // cell front x, depth, width, tier height, lamp spacing, gallery z
float cellhouse(V p, int &m) {
  float ax = fabsf(p.x);
  float d = p.y; m = M_FLOOR;                                                       // floor
  float shell = -sdBox(p - V(0, 6, -20), V(9, 6.5f, 44));                          // outer room
  if (shell < d) { d = shell; m = M_WALL; }
  // cell blocks: |x| in [CF, CF+CD], 3 tiers, z in [GZ+4, 14]
  float zc = p.z - (roundf(p.z / CW) * CW);
  float blockOuter = sdBox(V(ax - (CF + CD / 2), p.y - 4.2f, p.z + 20), V(CD / 2, 4.2f, 33));
  if (blockOuter < d + 1.f) {
    int tier = (int)fminf(2, fmaxf(0, floorf(p.y / TH)));
    float ty = p.y - tier * TH;
    // hollow cell: walls between cells (along z), ceiling slabs, back wall
    float inside = sdBox(V(ax - (CF + CD / 2 - .05f), ty - 1.25f, zc), V(CD / 2 - .1f, 1.15f, CW / 2 - .08f));
    float cells = max(blockOuter, -inside);
    if (cells < d) { d = cells; m = M_CELL; }
    // bars across the open front
    float bx = p.z - (roundf(p.z / .14f) * .14f);
    float bars = max(len(V(ax - CF + .02f, 0, bx)) - .018f, fabsf(p.y - 4.2f) - 4.1f);
    bars = max(bars, fabsf(p.z + 20) - 33);
    float band = sdBox(V(ax - CF + .02f, ty - 2.42f, p.z + 20), V(.04f, .05f, 33));
    bars = min(bars, band);
    if (bars < d) { d = bars; m = M_BAR; }
    // bunk inside each cell
    float bunk = sdBox(V(ax - (CF + CD - .9f), ty - .45f, zc - .45f), V(.85f, .05f, .3f));
    if (bunk < d) { d = bunk; m = M_RAIL; }
  }
  // walkways + railings in front of tiers 2 and 3
  for (int k = 1; k <= 2; k++) {
    float wy = k * TH;
    float walk = sdBox(V(ax - (CF - .55f), p.y - wy + .05f, p.z + 20), V(.55f, .05f, 33));
    float rail = sdBox(V(ax - (CF - 1.08f), p.y - wy - 1.0f, p.z + 20), V(.025f, .025f, 33));
    float rz = p.z - roundf(p.z / 1.6f) * 1.6f;
    float post = max(sdBox(V(ax - (CF - 1.08f), p.y - wy - .5f, rz), V(.02f, .5f, .02f)), fabsf(p.z + 20) - 33);
    float w = min(walk, min(rail, post));
    if (w < d) { d = w; m = M_RAIL; }
  }
  // the gun gallery: a barred cage across the far end, raised, with a floor slab
  {
    V q = p - V(0, 5.2f, GZ + 1.2f);
    float box = sdBox(q, V(7.f, 2.3f, 1.2f));
    if (box < .5f) {
      float gx = q.x - roundf(q.x / .2f) * .2f, gy = q.y - roundf(q.y / .4f) * .4f;
      float front = max(fabsf(q.z - 1.2f) - .02f, max(min(fabsf(gx), fabsf(gy)) - .018f, sdBox(q, V(7, 2.3f, 1.3f))));
      float slab = sdBox(q - V(0, -2.3f, 0), V(7.f, .12f, 1.25f));
      float g = min(front, slab);
      if (g < d) { d = g; m = M_BAR; }
    }
  }
  // hanging lamps
  float lz = p.z - roundf(p.z / LZ) * LZ;
  float shade = max(len(V(p.x, p.y - 9.3f, lz)) - .38f, -(p.y - 9.3f)); shade = max(shade, -(len(V(p.x, p.y - 9.3f, lz)) - .34f));
  float wire = max(len(V(p.x, 0, lz)) - .015f, -(p.y - 9.6f));
  float lampAll = max(min(shade, wire), p.z - 14);
  if (lampAll < d) { d = lampAll; m = M_RAIL; }
  float bulb = max(len(V(p.x, p.y - 9.22f, lz)) - .12f, p.z - 14);
  if (bulb < d) { d = bulb; m = M_BULB; }
  return d;
}

// =================================================================== scene / march
float scene(V p, int &m) { return IN() ? cellhouse(p, m) : island(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = IN() ? .02f : .5f; int m = 0;
  for (int i = 0; i < (IN() ? 220 : 200) && t < tmax; i++) {
    float d = scene(ro + rd * t, m);
    if (d < max(IN() ? .0015f : .01f, .0008f * t)) return {t, m};
    t += d * (IN() ? .8f : .85f);
  }
  return {1e9f, M_NONE};
}

// =================================================================== sky
const V MOON = unit(V(.55f, .32f, -.75f));
V sky(V d) {
  float up = max(d.y, 0.f);
  V zen = V(.0018f, .0026f, .0075f), hor = V(.006f, .010f, .022f);
  V c = mix(hor, zen, powf(up, .45f));
  const float NU = 1100.f, NV = NU / PI;
  float az = atan2f(d.z, d.x), u = (az / TAU + .5f) * NU, v = (d.y * .5f + .5f) * NV;
  float ce = sqrtf(max(1e-4f, 1 - d.y * d.y));
  for (int dv = -1; dv <= 1; dv++) for (int du = -1; du <= 1; du++) {
    int iu = (int)floorf(u) + du, iv = (int)floorf(v) + dv; int iuw = ((iu % (int)NU) + (int)NU) % (int)NU;
    if (hf(iuw, iv, 1) > .12f) continue;
    float su = iu + .15f + .7f * hf(iuw, iv, 2), sv = iv + .15f + .7f * hf(iuw, iv, 3);
    float dA = (u - su) * (TAU / NU) * ce, dE = (v - sv) * (2 / NV) / ce;
    float r2 = (dA * dA + dE * dE) / (.00075f * .00075f); if (r2 > 9) continue;
    float b = .02f + 5 * powf(hf(iuw, iv, 4), 12) + .3f * powf(hf(iuw, iv, 5), 4);
    c += V(1, .95f, .9f) * (b * expf(-r2) * .6f) * smooth(.0f, .08f, up);
  }
  float md = dot(d, MOON);
  c += V(.9f, .9f, .85f) * smooth(.99985f, .99992f, md) * 3.f + V(.05f, .06f, .08f) * powf(max(0.f, md), 300);
  float caz = atan2f(d.x, -d.z);                                                    // San Francisco on the horizon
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
float waveH(float x, float z) { float t = T;
  return .05f * sinf(x * .08f + z * .05f + t * .7f) + .03f * sinf(-x * .13f + z * .11f + t * .9f) + .03f * (fbm(x * .3f + t * .15f, z * .3f - t * .1f) - .5f); }

// =================================================================== lights
// searchlights on the cellhouse roof, swinging down over the water
const V SL[2] = {V(-50, 47, 14), V(85, 47, 14)};
V slDir(int i) { float a = (i ? -1.f : 1.f) * (.55f * sinf(T * .55f + i * 2.1f)) + (i ? .5f : -.4f); return unit(V(sinf(a), -.16f - .05f * sinf(T * .4f + i), cosf(a))); }
V fireGlow(V p) {                                                                   // warm light from fires inside the roof
  V c(0); V F = V(15, 47, 0);
  V dl = F - p; float d2 = dot(dl, dl); c += V(1.f, .45f, .15f) * ((SHOT == 'C' ? 12.f : 70.f) * (.75f + .25f * sinf(T * 9) * sinf(T * 5.3f)) / (d2 + 120));
  if (SHOT == 'C') for (int i = 0; i < 3; i++) { float f = flashAt(i); if (f <= 0) continue; V dl2 = FP[i] - p; c += V(1.f, .85f, .6f) * (f * 260.f / (dot(dl2, dl2) + 60)); }
  return c;
}
float lightsLvl = 1;
V traceRay(V ro, V rd, int depth);
float ao(V p, V n, float s) { int m; float o = 0, w = 1; for (int i = 1; i <= 4; i++) { float h = s * i; o += w * (h - scene(p + n * h, m)); w *= .6f; } return sat(1 - 1.f / s * .1f * o); }
V lampLight(V p, V n) {                                                             // nearest hanging lamps (B)
  V c(0); float zk = roundf(p.z / LZ) * LZ;
  for (int k = -2; k <= 2; k++) { float z = zk + k * LZ; if (z > 14) continue; V L = V(0, 9.1f, z); V dl = L - p; float d2 = dot(dl, dl);
    c += V(1.f, .78f, .5f) * (38.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 1.5f)); }
  return c;
}
V shadeSurf(V p, V rd, int m, int depth) {
  if (IN()) {
    V n = normalAt(p, .002f);
    if (m == M_BULB) return V(1.f, .85f, .6f) * 40.f;
    V base = m == M_FLOOR ? V(.26f, .27f, .25f) : m == M_CELL ? V(.55f, .58f, .50f) : m == M_WALL ? V(.40f, .40f, .37f) : m == M_BAR ? V(.07f, .075f, .08f) : V(.12f, .12f, .12f);
    if (m == M_FLOOR) base = base * (.8f + .4f * fbm(p.x * .8f, p.z * .8f));
    if (m == M_CELL || m == M_WALL) base = base * (.85f + .3f * fbm(p.x * 2 + p.z * 2, p.y * 2));
    float a = ao(p, n, .06f);
    float inCell = fabsf(p.x) > CF + .03f ? .3f : 1.f;
    V c = base * lampLight(p, n) * inCell * a;
    c += base * V(.025f, .035f, .055f) * (.6f + .4f * n.y) * a;                                // cold ambient from the skylights
    if (m == M_BAR || m == M_RAIL) { V L = V(0, 9.1f, roundf(p.z / LZ) * LZ); V h = unit(unit(L - p) - rd); c += V(.8f, .6f, .4f) * powf(max(0.f, dot(n, h)), 40) * .6f; }
    if (m == M_FLOOR) { V r = reflect(rd, n); float zk = roundf(p.z / LZ) * LZ; for (int k = -1; k <= 1; k++) { V L = V(0, 9.1f, zk + k * LZ); c += V(1.f, .8f, .5f) * powf(max(0.f, dot(r, unit(L - p))), 300) * .5f; } }
    return c;
  }
  V n = normalAt(p, max(.01f, .0008f * len(p - camPos)));
  V base = m == M_ROCK ? V(.16f, .14f, .12f) : m == M_BLDG ? V(.58f, .56f, .52f) : m == M_TOWER ? V(.62f, .60f, .56f) : m == M_BOAT ? V(.25f, .27f, .3f) : m == M_MAN ? V(.006f) : V(1);
  if (m == M_ROCK) { float g = fbm(p.x * .06f, p.z * .06f); base = mix(base, V(.10f, .13f, .08f), smooth(.5f, .7f, g) * smooth(12, 26, p.y)); }
  V c = base * (V(.012f, .016f, .03f) * (.5f + .5f * n.y) + V(.05f, .06f, .085f) * max(0.f, dot(n, MOON)));
  if (m == M_BLDG || m == M_ROCK || m == M_TOWER) {
    V fl[3] = {V(15, 52, 40), V(-60, 48, 35), V(100, 50, 36)};
    for (auto &L : fl) { V dl = L - p; float d2 = dot(dl, dl); c += base * V(1.f, .82f, .6f) * (700.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 50)) * (SHOT == 'C' ? .12f : 1.f); }
    V dl = LAMP - p; float d2 = dot(dl, dl); c += base * V(1, .9f, .7f) * (300.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 30));
  }
  c += base * fireGlow(p) * max(0.f, n.y * .5f + .5f);
  c += V(1.f, .78f, .5f) * windowGlow(p, lightsLvl) * 1.3f;
  if (m == M_LAMP) c += V(1.f, .9f, .7f) * 30.f;
  if (SHOT == 'C' && m == M_BLDG && p.y > 44.9f) {                                  // holes drilled in the roof, glowing from the fire below
    for (int i = 0; i < 3; i++) { V q = p - FP[i]; float hole = max(fabsf(q.x), fabsf(q.z)); if (hole < .6f) c = V(1.f, .5f, .18f) * (1.5f + 30.f * flashAt(i)); }
  }
  if (m == M_BOAT && fabsf(p.y - BOATS[0].y - 1.9f) < .3f) c += V(1.f, .85f, .6f) * .8f;   // cabin windows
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
  V c = mix(V(.002f, .003f, .006f), refl, fr);
  for (int i = 0; i < 2; i++) {                                                     // searchlight pools on the water
    V o = SL[i], b = slDir(i); float u = -o.y / b.y; V hit = o + b * u; float dd = len(V(p.x - hit.x, 0, p.z - hit.z));
    float r0 = 4 + .05f * u; c += V(1.f, .95f, .85f) * expf(-dd * dd / (r0 * r0)) * .12f;
  }
  return c;
}
V beamGlow(V ro, V rd, float tmax, V o, V b, float umax, float w0, float wk, float k, float fk = .5f) {
  V w = ro - o; float a = dot(rd, rd), bb = dot(rd, b), c = dot(b, b), d = dot(rd, w), e = dot(b, w);
  float den = a * c - bb * bb; if (fabsf(den) < 1e-6f) return V(0);
  float s = (bb * e - c * d) / den, u = (a * e - bb * d) / den;
  s = min(max(s, 0.f), tmax); u = min(max(u, 0.f), umax);
  V pa = ro + rd * s, pb = o + b * u; float dist = len(pa - pb), wid = w0 + wk * u;
  float facing = powf(max(0.f, dot(-rd, b)), 900);
  return V(1.f, .93f, .8f) * (expf(-dist * dist / (2 * wid * wid)) * k * expf(-u * .002f) + facing * fk);
}
V beams(V ro, V rd, float tmax) {
  if (IN()) return V(0);
  V acc;
  for (int k = 0; k < 2; k++) acc += beamGlow(ro, rd, tmax, LAMP, beamDir(T, (float)k), 1400.f, 1.2f, .012f, .03f);
  for (int i = 0; i < 2; i++) { V b = slDir(i); acc += beamGlow(ro, rd, tmax, SL[i], b, -SL[i].y / b.y, .5f, .03f, .05f, 0.f); }
  return acc;
}
// volumetric smoke plume rising from the cellhouse roof, drifting east with the wind
float smokeDens(V p) {
  float h = p.y - 45.5f; if (h < 0) return 0;
  V c = V(15 + .6f * h + 5 * sinf(h * .04f + T * .3f), 0, .2f * h);
  float r = (SHOT == 'C' ? 6.f : 5.f) + .22f * h;
  float dist = len(V(p.x - c.x, 0, p.z - c.z)) / r;
  if (dist > 1.2f) return 0;
  V q = p - V(T * 2.2f, T * 3.f, 0);
  float nn = noise3(q * .045f) * .65f + noise3(q * .14f + V(9)) * .35f;
  float den = smooth(1.1f, .25f, dist + (nn - .5f) * 1.2f) * smooth(0, 3, h) * expf(-h * .004f);
  return den * smooth(.38f, .58f, nn) * 3.f;
}
V smoke(V ro, V rd, float tmax, V col) {
  // bounding box of the plume
  V lo = V(-60, 45, -70), hi = V(190, 240, 90);
  float t0 = 0, t1 = tmax;
  for (int a = 0; a < 3; a++) { float o = a == 0 ? ro.x : a == 1 ? ro.y : ro.z, dd = a == 0 ? rd.x : a == 1 ? rd.y : rd.z, l = a == 0 ? lo.x : a == 1 ? lo.y : lo.z, h = a == 0 ? hi.x : a == 1 ? hi.y : hi.z;
    if (fabsf(dd) < 1e-6f) { if (o < l || o > h) return col; continue; }
    float ta = (l - o) / dd, tb = (h - o) / dd; if (ta > tb) std::swap(ta, tb); t0 = max(t0, ta); t1 = min(t1, tb); }
  if (t0 >= t1) return col;
  const int N = 40; float st = (t1 - t0) / N; float j = hf((int)(rd.x * 7e3f), (int)(rd.y * 7e3f), (int)(T * 30));
  V acc(0); float tr = 1;
  for (int i = 0; i < N && tr > .02f; i++) {
    V p = ro + rd * (t0 + st * (i + j)); float dn = smokeDens(p); if (dn <= 0) continue;
    float a = 1 - expf(-dn * st * .18f);
    float top = smooth(-10, 25, (p.y - 45.5f) - .6f * (p.x - 15)); // moonlit top side
    V lit = V(.012f, .013f, .018f) + V(.03f, .034f, .045f) * top + fireGlow(p) * .35f;
    for (int k = 0; k < 2; k++) { V o = SL[k], b = slDir(k); V w = p - o; float u = dot(w, b); if (u > 0) { float dd = len(w - b * u); float wid = .5f + .03f * u; lit += V(1, .95f, .85f) * expf(-dd * dd / (2 * wid * wid)) * .25f; } }
    acc += lit * a * tr; tr *= 1 - a;
  }
  return col * tr + acc;
}
V traceRay(V ro, V rd, int depth) {
  if (IN()) {
    Hit h = march(ro, rd, 90);
    V c = h.t < 90 ? shadeSurf(ro + rd * h.t, rd, h.m, depth) : V(0);
    // haze lit by the lamps + drifting smoke
    float tm = min(h.t, 60.f); const int N = 28; float st = tm / N; float j = hf((int)(rd.x * 9e3f), (int)(rd.y * 9e3f), (int)(T * 30)) * st; V sc(0);
    for (int i = 0; i < N; i++) { V q = ro + rd * (j + st * i); float zk = roundf(q.z / LZ) * LZ;
      float den = .5f + 1.2f * noise3(q * .5f + V(T * .15f, T * .25f, 0));
      for (int k = -1; k <= 1; k++) { float z = zk + k * LZ; if (z > 14) continue; V dl = V(0, 9.1f, z) - q; sc += V(1.f, .8f, .55f) * (den * st / (dot(dl, dl) + 1.f)); } }
    return c * expf(-tm * .02f) + sc * .05f;
  }
  float tp = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  float tmax = min(tp, 3000.f);
  Hit h = march(ro, rd, tmax);
  V c; float t;
  if (h.t < tmax) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m, depth); }
  else if (tp < 1e8f) { t = tp; c = waterColor(ro + rd * tp, rd, depth); }
  else { t = 4000; c = sky(rd); }
  if (t < 3999) { float fog = 1 - expf(-t * .0004f); c = mix(c, V(.012f, .018f, .036f), fog * .8f); }
  c = c + beams(ro, rd, t) * (depth ? .5f : 1.f);
  for (int i = 0; i < 2; i++) {                                                     // boat running lights
    V L = BOATS[i] + V(-1, 3.f, 0); V w = L - ro; float s = dot(w, rd); if (s < 0 || s > t + 2) continue;
    float dd = len(w - rd * s); c += V(1.f, .9f, .7f) * expf(-dd * dd / (.05f + .00002f * s * s)) * .5f; }
  if (depth == 0) c = smoke(ro, rd, t, c);
  return c;
}

// =================================================================== shot timelines
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  if (SHOT == 'A') {                     // 7 s: night push-in from the bay, smoke rising from the roof
    float u = easeIO(t / 7.f);
    camPos = mix(V(240, 9, 620), V(120, 13, 270), u);
    V target = mix(V(20, 55, 0), V(15, 50, 0), u);
    camFwd = unit(target - camPos); fovY = 50 * PI / 180; camRoll = (.5f * sinf(t * .7f)) * PI / 180;
  } else if (SHOT == 'B') {              // 7 s: dolly down the corridor towards the gun gallery
    float u = easeIO(t / 7.f);
    camPos = V(.35f * sinf(t * .9f), 1.7f + .03f * sinf(t * 2.1f), mix(10.f, -28.f, u));
    V target = V(0, mix(3.2f, 4.8f, u), GZ);
    camFwd = unit(target - camPos); fovY = 58 * PI / 180; camRoll = (.4f * sinf(t * .8f)) * PI / 180;
  } else {                               // 6 s: on the roof line, grenades flash through the roof holes
    float u = easeIO(t / 6.f);
    camPos = mix(V(48, 64, 40), V(41, 61, 31), u);
    V target = V(12, 45.5f, 1);
    float shake = 0; for (int i = 0; i < 3; i++) shake += flashAt(i);
    camFwd = unit(target - camPos + V(0, shake * .25f * sinf(t * 70), shake * .2f * sinf(t * 53)));
    fovY = 48 * PI / 180; camRoll = 0;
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
  float bloomK = SHOT == 'B' ? .5f : SHOT == 'C' ? .7f : 1.f; float exposure = SHOT == 'B' ? .6f : SHOT == 'C' ? 1.3f : 3.2f;
  int SPP = argc > 6 ? atoi(argv[6]) : 4;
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
      for (int s = 0; s < SPP; s++) {
        float sx = ((x + jit[s][0]) / W * 2 - 1) * th * asp, sy = (1 - (y + jit[s][1]) / H * 2) * th;
        acc += traceRay(camPos, unit(fw + rt * sx + up * sy), 0);
      }
      img[y * W + x] = acc * (exposure / SPP);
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

// Diana (FINAL HOURS #16) — code-made 3D shots in the lighthouse 3D look. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run: ./shots <A|B|C|D> <w> <h> <first> <count> [spp] > frames.rgb   (30 fps, RGB24 to stdout)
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

// ---------------------------------------------------------------------------------------------------------------
// Diana (FINAL HOURS) — "lighthouse 3D" look: night city, warm lamps vs cold blue, glossy black car, bloom + particles,
// handheld drift. Animation follows skills/animation-director (ease, anticipation, settle, lagging parts, never still).
//   A  hotel back door at night: lit doorway + wall lanterns, black unbadged sedan waits, camera flashes in the dark,
//      the car settles back, then pulls away (anticipation + rear squat), camera pushes in with a handheld drift
//   B  river road at night: camera follows the car's tail lights along the river, lamp posts reflected in the water,
//      a bridge with an underpass ahead glowing orange
//   C  inside the underpass: a row of square pillars, sodium lamps, dust; the camera slows and stops beside one pillar
//      (no car, no crash: the peak is told by the silence, not shown)
//   D  palace gates at dawn: iron railings with gold tips, a sea of flowers and candles, mist; slow crane down
// ---------------------------------------------------------------------------------------------------------------
int SHOT = 'A';
float T = 0;
enum { M_NONE, M_STONE, M_GLASSW, M_DOOR, M_STREET, M_KERB, M_CAR, M_GLASS, M_TYRE, M_TAIL, M_HEAD, M_LAMPB, M_METAL,
       M_CONC, M_PILLAR, M_IRON, M_GOLD, M_FLOWER, M_CANDLE, M_FLAME, M_ROAD, M_PARAPET, M_BRIDGE, M_TREE, M_POST };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
inline float settle(float t, float amp, float freq, float damp) { return t < 0 ? 0 : amp * expf(-damp * t) * sinf(freq * t); }
inline float sdRBox(V p, V b, float r) { return sdBox(p, b - V(r)) - r; }
inline float sdCylX(V p, float r, float h) { float d = sqrtf(p.y * p.y + p.z * p.z) - r; return max(d, fabsf(p.x) - h); }
inline float sdCylZ(V p, float r, float h) { float d = sqrtf(p.x * p.x + p.y * p.y) - r; return max(d, fabsf(p.z) - h); }
inline float sdCylY(V p, float r, float h) { float d = sqrtf(p.x * p.x + p.z * p.z) - r; return max(d, fabsf(p.y) - h); }

// ---------------------------------------------------------------- the car (unbadged black saloon), car frame: +x forward, +y up
V carPos; float carYaw = 0, carPitch = 0, carRoll = 0;
V toCar(V p) { V q = p - carPos; q = rotY(q, -carYaw); q = rotZ(q, -carPitch); return rotX(q, -carRoll); }
float carSDF(V q, int &m) {
  if (fabsf(q.x) > 3.f || q.y > 1.9f || fabsf(q.z) > 1.3f) { m = M_CAR; return max(max(fabsf(q.x) - 2.6f, fabsf(q.z) - 1.f), max(q.y - 1.6f, -q.y)) ; }
  // body: long rounded block, hood and boot a touch lower than the belt line
  float body = sdRBox(q - V(0, .68f, 0), V(2.45f, .36f, .9f), .16f);
  float noseCut = q.y - (1.02f - .12f * smooth(1.5f, 2.5f, q.x) - .08f * smooth(-1.6f, -2.5f, q.x));
  body = max(body, noseCut);
  // cabin with sloped screens
  V c = q - V(-.25f, 1.28f, 0);
  float cab = sdRBox(c, V(1.25f, .3f, .78f), .12f);
  cab = max(cab, (c.x - .9f) * .78f + c.y * .62f - .02f);                // windscreen slope
  cab = max(cab, (-c.x - 1.f) * .75f + c.y * .66f - .02f);               // rear screen slope
  float d = min(body, cab); m = M_CAR;
  // glass: inside the cabin above the waist
  if (cab < .02f && q.y > 1.08f) {
    float gl = cab + .012f; float frame = fabsf(c.x + .1f) < .05f ? .02f : 0;   // B-pillar
    if (q.y < 1.52f && frame == 0) m = M_GLASS; }
  // wheels
  for (int i = 0; i < 4; i++) { float wx = i < 2 ? 1.52f : -1.48f, wz = (i % 2 ? 1 : -1) * .82f;
    float w = sdCylZ(q - V(wx, .34f, wz), .34f, .12f); if (w < d) { d = w; m = M_TYRE; } }
  // lights: tail lamps (red) and headlamps (white), small boxes on the ends
  float tl = sdBox(q - V(-2.58f, .86f, 0), V(.04f, .07f, .78f)); if (tl < d) { d = tl; m = M_TAIL; }
  float hl = sdBox(q - V(2.58f, .76f, 0), V(.04f, .06f, .72f)); if (hl < d) { d = hl; m = M_HEAD; }
  if (m == M_TAIL && fabsf(q.z) < .45f) m = M_CAR;                       // two separate tail lamps
  if (m == M_HEAD && fabsf(q.z) < .38f) m = M_CAR;
  return d;
}

// ---------------------------------------------------------------- lamps
std::vector<Lamp> lamps;
struct Flash { float t, x, y, z; };
const Flash FLASHES[] = {{1.1f, -13, 1.7f, 7.5f}, {2.4f, -10, 1.5f, 9.f}, {3.3f, -15, 1.9f, 6.f}, {4.6f, -9, 1.6f, 10.f}, {5.9f, -12, 1.8f, 8.f},
                         {6.5f, -8, 1.5f, 9.5f}, {7.4f, -14, 1.7f, 7.f}, {8.3f, -11, 1.6f, 8.5f}};
float flashAmt(float ft) { float d = T - ft; return d < 0 ? 0 : (d < .035f ? 1.f : expf(-(d - .035f) * 22.f)); }   // sharp pop, fast fade (the spill lags)

// ---------------------------------------------------------------- shot A: hotel back door
float facadeA(V p, int &m) {
  // facade plane z = 0 (front face), building depth behind; windows recessed, door arch recessed
  float d = p.z + 0.f; m = M_STONE;
  d = max(d, -p.z - 6.f);
  // window recesses (instanced): columns every 3.3 m from y 4.6, rows every 3.6 m
  if (p.y > 4.f) { float wx = look::opRep(p.x - 1.65f, 3.3f), wy = look::opRep(p.y - 6.2f, 3.6f);
    float win = sdBox(V(wx, wy, p.z), V(.65f, 1.15f, .35f)); if (-win > d) { d = -win; m = M_STONE; }
    float pane = sdBox(V(wx, wy, p.z + .3f), V(.65f, 1.15f, .02f)); if (pane < d) { d = pane; m = M_GLASSW; } }
  // ground floor: shuttered bays either side, door in the middle
  { V q = p - V(0, 1.85f, 0); float arch = sdBox(q, V(1.25f, 1.85f, .7f)); float top = len(V(q.x, q.y - 1.85f, 0)) - 1.25f;
    float hole = min(arch, max(top, fabsf(q.z) - .7f)); if (-hole > d) { d = -hole; m = M_STONE; }
    float door = sdBox(p - V(0, 1.9f, -.6f), V(1.25f, 3.1f, .02f)); if (door < d) { d = door; m = M_DOOR; } }
  // cornice ledge above the ground floor
  float led = sdBox(p - V(0, 4.f, .15f), V(40.f, .12f, .18f)); if (led < d) { d = led; m = M_STONE; }
  // wall lanterns either side of the door: bracket + glowing box
  for (int s = -1; s <= 1; s += 2) { V lq = p - V(s * 1.95f, 3.05f, .32f);
    float br = sdBox(lq - V(0, .26f, -.16f), V(.03f, .03f, .16f)); if (br < d) { d = br; m = M_METAL; }
    float lb = sdBox(lq, V(.13f, .2f, .13f)); if (lb < d) { d = lb; m = M_LAMPB; } }
  // pavement + kerb, cobbled street
  float pav = sdBox(p - V(0, .07f, 1.7f), V(60.f, .07f, 1.7f)); if (pav < d) { d = pav; m = M_KERB; }
  float st = p.y; if (st < d) { d = st; m = M_STREET; }
  // bollards along the kerb (instanced)
  { V bq = V(look::opRep(p.x, 2.6f), p.y - .45f, p.z - 3.25f); float bo = sdCylY(bq, .07f, .45f); bo = min(bo, len(bq - V(0, .46f, 0)) - .09f);
    if (fabsf(p.x) > 3.f && bo < d) { d = bo; m = M_METAL; } }
  return d;
}

// ---------------------------------------------------------------- shot B: river road
const float BR_X = 152.f;   // bridge / underpass mouth along +x
float waveB(float x, float z) { return .05f * sinf(x * .3f + T * 1.1f) + .04f * (fbm(x * .2f + T * .2f, z * .2f) - .5f); }
float sceneB(V p, int &m) {
  float d = p.y; m = M_ROAD;                                             // road surface, z in (-4.5, 6)
  // river: below the road level, beyond the parapet (z < -5)
  if (p.z < -5.f) { d = p.y + 2.2f; m = M_NONE; }                        // water handled separately: keep a floor far below
  float par = sdBox(V(p.x, p.y - .5f, p.z + 5.f), V(1e4f, .5f, .25f)); if (par < d) { d = par; m = M_PARAPET; }
  float wall = sdBox(V(p.x, p.y + 1.2f, p.z + 5.4f), V(1e4f, 1.3f, .2f)); if (wall < d) { d = wall; m = M_PARAPET; }
  // embankment on the right (z > 6) with trees
  float emb = sdBox(V(p.x, p.y - .3f, p.z - 7.5f), V(1e4f, .3f, 1.5f)); if (emb < d) { d = emb; m = M_KERB; }
  { V tq = V(look::opRep(p.x - 6.f, 12.f), p.y - 5.5f, p.z - 8.4f); int id = look::cellId(p.x - 6.f, 12.f);
    float tr = len(V(tq.x, (tq.y) * .8f, tq.z)) - (2.6f + .5f * look::cellRand(id)) + .5f * (fbm(p.x * .5f, p.y * .6f + p.z) - .5f);
    float trunk = sdCylY(tq + V(0, 3.f, 0), .18f, 2.5f); if (min(tr, trunk) < d) { d = min(tr, trunk); m = tr < trunk ? M_TREE : M_STONE; } }
  // lamp posts along the parapet and the embankment (instanced)
  for (int side = 0; side < 2; side++) { float pz = side ? 6.3f : -5.f, off = side ? 12.5f : 0.f;
    V lq = V(look::opRep(p.x - off, 25.f), p.y, p.z - pz);
    float po = sdCylY(lq - V(0, 2.6f, 0), .07f, 2.6f); float arm = sdBox(lq - V(0, 5.2f, side ? -.4f : .4f), V(.05f, .05f, .4f));
    float head = sdBox(lq - V(0, 5.05f, side ? -.75f : .75f), V(.16f, .14f, .16f));
    if (min(po, arm) < d) { d = min(po, arm); m = M_POST; }
    if (head < d) { d = head; m = M_LAMPB; } }
  // bridge across the road + river with the underpass mouth: a deck slab with a rectangular opening over the road
  { V bq = p - V(BR_X, 0, 0);
    float deck = sdBox(bq - V(0, 7.5f, 0), V(9.f, 2.f, 120.f));
    float face = sdBox(bq - V(-1.f, 3.f, 0), V(8.f, 3.f, 120.f));       // embankment wall the road dives into
    float hole = sdBox(bq - V(0, 2.4f, .75f), V(30.f, 2.6f, 5.4f));
    float br = max(min(deck, face), -hole);
    if (br < d) { d = br; m = M_BRIDGE; } }
  // the far bank: a row of buildings with lit windows across the river (big boxes, detail in the shader)
  float far = sdBox(V(p.x, p.y - 12.f, p.z + 95.f), V(1e4f, 12.f, 10.f)); if (far < d) { d = far; m = M_STONE; }
  int cm; float car = carSDF(toCar(p), cm); if (car < d) { d = car; m = cm; }
  return d;
}

// ---------------------------------------------------------------- shot C: the underpass
const float PIL = 3.7f;
float sceneC(V p, int &m) {
  float d = p.y; m = M_ROAD;
  float ceil_ = 5.2f - p.y; if (ceil_ < d) { d = ceil_; m = M_CONC; }
  float wallR = 8.2f - p.z; if (wallR < d) { d = wallR; m = M_CONC; }
  float wallL = p.z + 8.2f; if (wallL < d) { d = wallL; m = M_CONC; }
  // central row of square pillars along x at z = 0 (instanced)
  V q = V(look::opRep(p.x, PIL), p.y - 2.6f, p.z);
  float pil = sdRBox(q, V(.42f, 2.6f, .42f), .03f); if (pil < d) { d = pil; m = M_PILLAR; }
  // ceiling lamp housings: two rows (z = 2.2 and 6) every 6 m
  for (int r = 0; r < 2; r++) { V lq = V(look::opRep(p.x - r * 3.f, 6.f), p.y - 5.05f, p.z - (r ? 6.f : 2.2f));
    float lb = sdBox(lq, V(.6f, .08f, .16f)); if (lb < d) { d = lb; m = M_LAMPB; } }
  // kerb along the right wall
  float kb = sdBox(V(p.x, p.y - .1f, p.z - 7.6f), V(1e4f, .1f, .6f)); if (kb < d) { d = kb; m = M_KERB; }
  return d;
}

// ---------------------------------------------------------------- shot D: palace gates at dawn
float flowerH(float x, float z) {   // height of the flower bank in front of the railings (z in 0.2..3.5)
  float bank = smooth(3.8f, .3f, z) * (.55f + .35f * fbm(x * .3f, z * .3f));
  return bank * (1 + .18f * (fbm(x * 4.f, z * 4.f) - .5f));
}
const int NCAND = 9;
V candlePos(int i) { return V(-5.5f + i * 1.35f + .4f * (hf(i, 1) - .5f), 0, 2.9f + .6f * hf(i, 2)); }
float sceneD(V p, int &m);
float sceneD(V p, int &m) {
  float d = p.y; m = M_KERB;
  // stone piers and a low plinth under the railings (z = 0)
  float pl = sdBox(p - V(0, .3f, 0), V(30.f, .3f, .3f)); if (pl < d) { d = pl; m = M_KERB; }
  { V pq = V(look::opRep(p.x - 4.f, 8.f), p.y - 2.2f, p.z); float pier = sdBox(pq, V(.45f, 2.2f, .45f));
    float cap = sdBox(pq - V(0, 2.3f, 0), V(.55f, .12f, .55f)); if (min(pier, cap) < d) { d = min(pier, cap); m = M_KERB; } }
  // railings: one bar instanced every 0.16 m, top rail, gold spear tips
  if (fabsf(p.z) >= .4f || p.y >= 3.8f) d = min(d, sdBox(p - V(0, 1.9f, 0), V(30.f, 1.9f, .38f)) + .01f);
  else {
    V bq = V(look::opRep(p.x, .16f), p.y - 1.85f, p.z);
    float bar = sdCylY(bq, .022f, 1.6f); if (bar < d) { d = bar; m = M_IRON; }
    V tq = bq - V(0, 1.72f, 0); float tip = max(len(V(tq.x * 1.8f, tq.y * .55f, tq.z * 1.8f)) - .06f, -tq.y - .05f);
    if (tip < d) { d = tip; m = M_GOLD; }
    float rail = min(sdBox(V(p.x, p.y - 3.3f, p.z), V(30.f, .03f, .03f)), sdBox(V(p.x, p.y - .75f, p.z), V(30.f, .03f, .03f)));
    if (rail < d) { d = rail; m = M_IRON; } }
  // the bank of flowers in front (heightfield bump, stepped as an SDF with a safety factor)
  if (!(p.z > .2f && p.z < 4.2f && p.y < 1.6f)) d = min(d, sdBox(p - V(0, .8f, 2.2f), V(30.f, .79f, 1.98f)) + .01f);
  else {   // 3 instancing: one bouquet blob per 0.34 m cell, jittered and sized per cell
    float bed = p.y - (flowerH(p.x, p.z) + .1f); float fl = bed * .7f;
    float cs = .24f; int ix = look::cellId(p.x, cs), iz = look::cellId(p.z, cs);
    int sx = (p.x - ix * cs) > 0 ? 1 : -1, sz = (p.z - iz * cs) > 0 ? 1 : -1;
    for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { int cx = ix + i * sx, cz = iz + j * sz;
      V c = V(cx * cs + (look::cellRand(cx, cz, 1) - .5f) * .2f, 0, cz * cs + (look::cellRand(cx, cz, 2) - .5f) * .2f);
      if (c.z < .3f || c.z > 4.f) continue; c.y = flowerH(c.x, c.z) + .1f + .06f * look::cellRand(cx, cz, 4);
      float r = .085f + .055f * look::cellRand(cx, cz, 3); V q = p - c;
      float b = len(V(q.x, q.y * 1.25f, q.z)) - r; fl = min(fl, b * .8f); }
    if (fl < d) { d = fl; m = M_FLOWER; } }
  // candles standing in the flowers
  if (p.y < 1.4f && p.z > 2.6f && p.z < 3.7f) for (int i = 0; i < NCAND; i++) { V c = candlePos(i); if (fabsf(p.x - c.x) > .6f) continue; c.y = flowerH(c.x, c.z) + .35f; V cq = p - c;
    float cd = sdCylY(cq - V(0, .09f, 0), .035f, .09f); if (cd < d) { d = cd; m = M_CANDLE; }
    float fl = len(V(cq.x, (cq.y - .23f) * .55f, cq.z)) - .022f; if (fl < d) { d = fl; m = M_FLAME; } }
  // trees behind the gates (dark mass)
  { float tr = (p.z + 16.f) + 6.f * (fbm(p.x * .08f, p.y * .1f) - .5f) - 2.f * smooth(4.f, 12.f, p.y) * 3.f; if (p.y > 12.f + 4.f * fbm(p.x * .1f, 3.f)) tr = 1e3f;
    if (tr < d) { d = tr; m = M_TREE; } }
  return d;
}

float scene(V p, int &m) {
  switch (SHOT) { case 'A': { float d = facadeA(p, m); int cm; float c = carSDF(toCar(p), cm); if (c < d) { d = c; m = cm; } return d; }
    case 'B': return sceneB(p, m); case 'C': return sceneC(p, m); default: return sceneD(p, m); }
}
float sceneDist(V p) { int m; return scene(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = .02f; int m = 0;
  for (int i = 0; i < 300 && t < tmax; i++) { float d = scene(ro + rd * t, m); if (d < .0015f * (1 + t * .03f)) return {t, m}; t += d * .85f; }
  return {1e9f, M_NONE};
}

// ---------------------------------------------------------------- lights per shot
V sunDir = unit(V(-.3f, .18f, -1.f)); V sunC = V(0); V skyAmb = V(.05f, .06f, .09f), gndAmb = V(.02f, .018f, .02f);
void buildLamps() {
  lamps.clear(); float fl = .92f + .08f * sinf(T * 7.f) * sinf(T * 3.1f);
  if (SHOT == 'A') {
    for (int s = -1; s <= 1; s += 2) lamps.push_back({V(s * 1.95f, 3.05f, .32f), V(1.f, .66f, .3f), 3.2f * fl, .1f});
    lamps.push_back({V(0, 2.f, -.3f), V(1.f, .72f, .42f), 3.f, .01f});                 // the doorway itself (light spills out)
    for (auto &f : FLASHES) { float a = flashAmt(f.t); if (a > .002f) lamps.push_back({V(f.x, f.y, f.z), V(.9f, .95f, 1.f), 60.f * a, .05f}); }
    // the car's own lamps once it moves (headlamps on from the start, tail lamps glow)
    V hl = carPos + rotY(V(2.7f, .76f, 0), carYaw); lamps.push_back({hl + V(1.2f, -.3f, 0), V(1.f, .95f, .85f), 2.2f, .01f});
    V tl = carPos + rotY(V(-2.75f, .86f, 0), carYaw); lamps.push_back({tl, V(1.f, .08f, .04f), .9f, .01f});
    sunC = V(0); skyAmb = V(.035f, .045f, .075f); gndAmb = V(.02f, .016f, .014f);
  } else if (SHOT == 'B') {
    V tl = carPos + V(-2.8f, .86f, 0); lamps.push_back({tl, V(1.f, .06f, .03f), 2.4f, .01f});
    lamps.push_back({carPos + V(9.f, .5f, 0), V(1.f, .95f, .85f), 10.f, .01f});        // headlight pool ahead of the car
    lamps.push_back({V(BR_X + 6.f, 2.5f, .75f), V(1.f, .55f, .18f), 40.f, .01f});        // orange glow out of the underpass
    sunC = V(0); skyAmb = V(.04f, .05f, .08f); gndAmb = V(.015f, .014f, .014f);
  } else if (SHOT == 'C') {
    sunC = V(0); skyAmb = V(.08f, .05f, .025f); gndAmb = V(.03f, .02f, .012f);
  } else {
    for (int i = 0; i < NCAND; i++) { V c = candlePos(i); c.y = flowerH(c.x, c.z) + .35f + .23f;
      float f = .8f + .2f * sinf(T * (9.f + i) + i * 2.f) * sinf(T * (4.3f + i * .7f));
      lamps.push_back({c, V(1.f, .6f, .25f), .5f * f, .02f}); }
    sunDir = unit(V(-.35f, .12f, -1.f)); sunC = V(1.f, .62f, .42f) * 1.4f; skyAmb = V(.16f, .16f, .24f); gndAmb = V(.05f, .04f, .04f);
  }
}
// nearest repeated lamps (instanced lights): returns up to n lamps near p
void localLamps(V p, std::vector<Lamp> &out) {
  out.clear();
  if (SHOT == 'B') { for (int side = 0; side < 2; side++) { float pz = side ? 6.3f - .75f : -5.f + .75f, off = side ? 12.5f : 0.f; int k = (int)floorf((p.x - off) / 25.f + .5f);
      for (int j = k - 1; j <= k + 1; j++) out.push_back({V(j * 25.f + off, 4.9f, pz), V(1.f, .72f, .38f), 9.f, .12f}); } }
  if (SHOT == 'C') { for (int r = 0; r < 2; r++) { float z = r ? 6.f : 2.2f; int k = (int)floorf((p.x - r * 3.f) / 6.f + .5f);
      for (int j = k - 1; j <= k + 1; j++) { float flick = (j == 21 && r == 0) ? (.55f + .45f * (sinf(T * 31.f) > .2f)) : 1.f;
        out.push_back({V(j * 6.f + r * 3.f, 4.9f, z), V(1.f, .58f, .2f), 5.5f * flick, .1f}); } } }
}
V skyCol(V d) {
  if (SHOT == 'D') {   // dawn: pink-gold near the horizon behind the gates, blue above
    float up = max(d.y, 0.f); V c = mix(V(1.f, .6f, .38f), V(.12f, .17f, .36f), powf(up, .35f)); c += V(.3f, .2f, .25f) * (fbm(d.x * 3.f / (d.y + .2f), d.z * 3.f) - .5f) * smooth(.02f, .3f, up);
    c += V(1.f, .7f, .45f) * powf(max(0.f, dot(d, sunDir)), 12) * .8f;
    float az = atan2f(d.x, -d.z); if (d.y < .1f + .07f * fbm(az * 6.f, 1.f) && d.y > -.05f) c = mix(c, V(.05f, .045f, .07f), .9f);   // tree line
    return c * .7f; }
  float up = max(d.y, 0.f);
  V c = mix(V(.05f, .045f, .06f), V(.006f, .009f, .02f), powf(up, .4f));   // city glow at the horizon
  return c;
}
V farBank(V p) {   // lit windows on the far bank (shot B)
  float u = p.x * 1.2f, v = p.y * 1.4f; int iu = (int)floorf(u), iv = (int)floorf(v);
  float lit = hf(iu, iv, 13) < .3f ? 1.f : 0.f; float fu = u - iu, fv = v - iv;
  float win = smooth(.15f, .25f, fu) * smooth(.85f, .75f, fu) * smooth(.2f, .3f, fv) * smooth(.8f, .7f, fv);
  return V(.012f, .012f, .016f) + V(1.f, .7f, .35f) * (lit * win * (.6f + .8f * hf(iu, iv, 3)));
}
Mat matAt(V p, int m, V n) {
  Mat M;
  switch (m) {
    case M_STONE: { float rowH = .45f, row = floorf(p.y / rowH), fv = p.y / rowH - row, off = hf((int)row, 3) * 1.3f, fu = (p.x + off) / 1.1f - floorf((p.x + off) / 1.1f);
      float seam = smooth(0.f, .05f, fv) * smooth(1.f, .95f, fv) * smooth(0.f, .03f, fu) * smooth(1.f, .97f, fu);
      float g = fbm(p.x * 2.f, p.y * 2.f + p.z); M.albedo = V(.42f, .37f, .3f) * (.75f + .35f * g) * (.6f + .4f * seam); M.rough = .85f; break; }
    case M_GLASSW: M.albedo = V(.02f, .025f, .03f); M.rough = .08f; M.metal = .2f; break;
    case M_DOOR: M.albedo = V(.3f, .2f, .1f); { float g = fbm(p.x * 3.f, p.y * 2.f); float fall = .55f + .45f * smooth(0.f, 3.f, p.y); M.emit = V(.85f, .5f, .22f) * (.75f + .3f * g) * fall; } break;
    case M_STREET: { float cv = p.z * 5.f, cu = p.x * 4.f + .5f * floorf(cv) + .3f * hf((int)floorf(cv), 1, 2); float fu = cu - floorf(cu), fv = cv - floorf(cv);   // cobbles
      float edge = smooth(0.f, .12f, fu) * smooth(1.f, .88f, fu) * smooth(0.f, .12f, fv) * smooth(1.f, .88f, fv);
      M.albedo = V(.09f, .085f, .08f) * (.7f + .5f * hf((int)floorf(cu), (int)floorf(cv), 4)) * (.5f + .5f * edge); M.rough = .35f + .35f * (1 - edge); break; }
    case M_KERB: M.albedo = V(.28f, .26f, .24f) * (.8f + .3f * fbm(p.x * 3.f, p.z * 3.f)); M.rough = .8f; break;
    case M_CAR: M.albedo = V(.012f, .013f, .016f); M.rough = .12f; M.metal = .3f; break;
    case M_GLASS: M.albedo = V(.005f, .006f, .008f); M.rough = .04f; M.metal = .5f; break;
    case M_TYRE: M.albedo = V(.02f); M.rough = .9f; break;
    case M_TAIL: M.albedo = V(.3f, .02f, .02f); M.emit = V(3.2f, .15f, .08f); break;
    case M_HEAD: M.albedo = V(.8f); M.emit = V(4.f, 3.8f, 3.4f); break;
    case M_LAMPB: M.albedo = V(.4f, .3f, .15f); M.emit = (SHOT == 'C' ? V(4.f, 2.1f, .7f) : V(3.6f, 2.4f, 1.1f)); break;
    case M_METAL: case M_POST: M.albedo = V(.05f, .055f, .05f); M.rough = .4f; M.metal = .8f; break;
    case M_CONC: { float g = fbm(p.x * .8f, p.y * 1.5f + p.z * .8f), streak = fbm(p.x * 4.f, p.y * .3f);
      M.albedo = V(.3f, .28f, .25f) * (.75f + .25f * g - .1f * streak); M.rough = .9f; break; }
    case M_PILLAR: { float g = fbm(p.y * 1.2f + p.x, p.z * 3.f); g = fbm(p.x * 2.5f + p.z * 2.5f, p.y * 2.5f); float st = fbm(p.x * 6.f + p.z * 6.f, p.y * .4f); M.albedo = V(.36f, .34f, .3f) * (.75f + .3f * g - .12f * st) * (p.y < .6f ? .55f : 1.f); M.rough = .85f; break; }
    case M_ROAD: { float lane = (SHOT == 'C') ? (fabsf(p.z - 4.2f) < .07f && look::opRep(p.x, 6.f) < 1.5f ? 1.f : 0.f)
                              : (fabsf(p.z - .75f) < .08f && look::opRep(p.x, 9.f) < 3.f ? 1.f : 0.f);
      float g = hf((int)(p.x * 20), (int)(p.z * 20), 8);
      M.albedo = mix(V(.04f, .04f, .042f) * (.8f + .4f * g), V(.6f, .58f, .5f), lane); M.rough = .45f + .2f * g; break; }
    case M_PARAPET: case M_BRIDGE: { float g = fbm(p.x * 1.5f, p.y * 1.5f + p.z * .2f); M.albedo = V(.34f, .31f, .27f) * (.7f + .35f * g); M.rough = .85f; break; }
    case M_TREE: M.albedo = SHOT == 'D' ? V(.03f, .04f, .035f) : V(.025f, .035f, .02f) * (.7f + .6f * fbm(p.x * 2.f, p.y * 2.f)); M.rough = .95f; break;
    case M_IRON: M.albedo = V(.03f, .032f, .03f); M.rough = .4f; M.metal = .95f; break;
    case M_GOLD: M.albedo = V(1.f, .72f, .3f); M.rough = .25f; M.metal = 1.f; break;
    case M_FLOWER: { int cx = look::cellId(p.x, .24f), cz = look::cellId(p.z, .24f); float k = look::cellRand(cx, cz, 9);
      float u = p.x * 80.f + p.z * 23.f, v = p.y * 80.f + p.z * 61.f; int iu = (int)floorf(u), iv = (int)floorf(v);
      const V pal[6] = {V(.75f, .12f, .14f), V(.95f, .9f, .85f), V(.9f, .55f, .1f), V(.85f, .45f, .6f), V(.95f, .85f, .2f), V(.15f, .3f, .12f)};
      float petal = smooth(.4f, .6f, fbm(u, v));
      M.albedo = mix(V(.05f, .1f, .04f), pal[(int)(k * 5.99f)] * (.75f + .5f * hf(iu, iv, 5)), .35f + .6f * petal); M.rough = .9f; M.trans = .4f;
      if (look::cellRand(cx, cz, 33) < .18f) { M.albedo = V(.75f, .78f, .82f) * (.6f + .4f * petal); M.rough = .12f; }   // cellophane wrap glints
      break; }
    case M_CANDLE: M.albedo = V(.85f, .8f, .7f); M.rough = .6f; M.trans = .8f; break;
    case M_FLAME: M.albedo = V(1.f); M.emit = V(6.f, 3.f, .9f); break;
    default: M.albedo = V(.1f); break;
  }
  return M;
}
float shadowTo(V p, V l, float tmax) { return look::softShadow(sceneDist, p, l, .03f, tmax, 10.f, 40); }
float depthT;
V waterB(V p, V rd) {   // the river (shot B): reflect lamps, far bank and bridge glow
  float dist = len(p - camPos); V n = look::waterNormal(waveB, p, dist, T);
  V r = reflect(rd, n); if (r.y < .002f) r.y = .002f; r = unit(r);
  float fr = look::fresnel(max(0.f, -dot(rd, n)), .02f);
  V refl;
  float tf = (-95.f + 10.f - p.z) / r.z;                                  // far bank plane
  if (r.z < 0 && tf > 0) { V fp = p + r * tf; refl = fp.y < 24.f ? farBank(fp) : skyCol(r); } else refl = skyCol(r);
  V c = mix(V(.002f, .003f, .005f), refl, max(fr, .35f));
  std::vector<Lamp> ls; localLamps(p, ls);
  for (int j = -3; j <= 6; j++) {   // streaks of the parapet lamps in the water (long anisotropic highlights)
    V L = V(floorf(p.x / 25.f) * 25.f + j * 25.f, 4.9f, -4.25f); V dl = L - p; float dd = len(dl); V hv = unit(unit(dl) - rd);
    c += V(1.f, .7f, .35f) * (powf(max(0.f, dot(n, hv)), 90) * 18.f / (1 + dd * .05f)); }
  { V L = V(BR_X + 6.f, 2.5f, .75f); V dl = L - p; float dd = len(dl); V hv = unit(unit(dl) - rd); c += V(1.f, .55f, .18f) * (powf(max(0.f, dot(n, hv)), 60) * 30.f / (1 + dd * .03f)); }
  return c;
}
V shadeSurf(V p, V rd, int m) {
  V n = normalAt(p, .004f); V v = -rd;
  if (m == M_FLOWER) n = unit(n + V(fbm(p.x * 60.f, p.y * 60.f) - .5f, fbm(p.y * 60.f + 3, p.z * 60.f) - .5f, fbm(p.z * 60.f + 7, p.x * 60.f) - .5f) * 1.6f);   // petals, not balls
  Mat M = matAt(p, m, n);
  if (M.emit.x > 0 && m != M_DOOR) return M.emit;
  if (m == M_DOOR) return M.emit;
  V pp = p + n * .01f; float occ = look::ao(sceneDist, p, n, .25f);
  V c = look::ambient(M, n, skyAmb, gndAmb, occ);
  if (sunC.x > 0) c += look::shadePBR(M, n, v, sunDir, sunC * shadowTo(pp, sunDir, 30.f));
  std::vector<Lamp> ls; localLamps(p, ls); for (auto &L : lamps) ls.push_back(L);
  for (auto &L : ls) { V l; V lc = look::lampLight(L, p, l); float dl = len(L.p - p); if (dot(n, l) <= 0 && M.trans == 0) continue;
    float sh = (dl < 14.f && L.s > .4f && dl > .8f) ? shadowTo(pp, l, dl - .45f) : 1.f; c += look::shadePBR(M, n, v, l, lc * sh); }
  // glossy car paint / glass / gold / cobbles: a cheap reflection of the lamps' glow and the sky
  if (M.rough < .4f) { V r = reflect(rd, n); float fr = look::fresnel(max(0.f, dot(n, v)), M.metal > .5f ? .6f : .05f);
    V env = skyCol(r) + look::lampGlow(ls, p + n * .02f, r, 40.f) * .6f;
    c += env * fr * (1 - M.rough) * (M.metal > .9f ? M.albedo : V(1)); }
  return c;
}
V traceRay(V ro, V rd) {
  float tmax = SHOT == 'B' ? 400.f : 120.f;
  Hit h = march(ro, rd, tmax);
  V c; float t;
  if (SHOT == 'B') {   // water plane below the road beyond the parapet
    float tw = rd.y < 0 ? (-1.6f - ro.y) / rd.y : 1e9f; V wp = ro + rd * tw;
    if (tw < 1e8f && wp.z < -5.6f && (h.t > tw)) { depthT = tw; c = waterB(wp, rd); float fog = 1 - expf(-tw * .004f); return mix(c, V(.03f, .028f, .035f), fog) + look::lampGlow(lamps, ro, rd, tw); }
  }
  if (h.t < 1e8f) { t = h.t; V hp = ro + rd * t; c = (SHOT == 'B' && h.m == M_STONE && hp.z < -80.f) ? farBank(hp) : shadeSurf(hp, rd, h.m); }
  else { depthT = 1e9f; std::vector<Lamp> ls; localLamps(ro + rd * 20.f, ls); for (auto &L : lamps) ls.push_back(L); return skyCol(rd) + look::lampGlow(ls, ro, rd, 1e9f); }
  depthT = t;
  float fogK = SHOT == 'C' ? .02f : SHOT == 'D' ? .012f : SHOT == 'B' ? .004f : .012f;
  V fogC = SHOT == 'C' ? V(.16f, .09f, .035f) : SHOT == 'D' ? V(.45f, .35f, .38f) : V(.03f, .03f, .04f);
  c = mix(c, fogC, 1 - expf(-t * fogK));
  std::vector<Lamp> ls; localLamps(ro + rd * min(t, 30.f), ls); for (auto &L : lamps) ls.push_back(L);
  return c + look::lampGlow(ls, ro, rd, t);
}
// camera with a handheld drift (never fully still)
void handheld(float amt) { camPos += V(.03f * sinf(T * 1.3f) + .015f * sinf(T * 3.1f), .025f * sinf(T * 1.7f + 1) + .01f * sinf(T * 4.3f), 0) * amt;
  camRoll = (.8f * sinf(T * .7f) + .3f * sinf(T * 2.3f)) * PI / 180 * amt; }
void setup(float t) {
  T = t;
  if (SHOT == 'A') {
    // the car waits, settles back a touch (anticipation) at 5.0 s, then pulls away to the right with a rear squat (follow-through)
    float go = max(0.f, t - 5.4f);
    float x = -1.f - .12f * smooth(4.9f, 5.4f, t) * (1 - smooth(5.4f, 5.9f, t)) + 1.6f * go * go;
    carPos = V(x, 0, 4.55f); carYaw = 0;
    carPitch = (t > 5.4f ? -.025f * smooth(5.4f, 5.8f, t) * (1 - smooth(6.6f, 7.6f, t)) : 0) + settle(t - 5.0f, .008f, 9.f, 4.f) + settle(t - 7.4f, -.006f, 8.f, 3.f);
    float u = easeIO(t / 9.f);
    camPos = mix(V(-6.5f, 1.55f, 13.f), V(-4.2f, 1.5f, 10.8f), u); handheld(1.f);
    V look = mix(V(.3f, 1.9f, 0), V(1.8f, 1.6f, 2.f), easeIO((t - 5.f) / 4.f));   // the camera's eye follows the car late (drag)
    camFwd = unit(look - camPos); fovY = 52 * PI / 180;
  } else if (SHOT == 'B') {
    float sp = 17.f; float x = 20.f + sp * t; carPos = V(x, 0, .75f); carYaw = 0; carPitch = .004f * sinf(t * 3.1f); carRoll = .006f * sinf(t * 1.9f);
    float lag = 9.f + .8f * sinf(t * .6f);                                // the camera lags the car a little (follow-through)
    camPos = V(x - lag, 2.1f + .1f * sinf(t * 1.3f), .2f + .25f * sinf(t * .45f)); handheld(.6f);
    camFwd = unit(carPos + V(14.f, .9f, -.6f) - camPos); fovY = 54 * PI / 180;
  } else if (SHOT == 'C') {
    // push down the underpass, slow in, stop beside one pillar (x = 13 * PIL); a tiny settle when it stops
    float u = easeIO(min(1.f, t / 6.5f)); float x = mix(4.f, 13 * PIL - 3.2f, u) + settle(t - 6.5f, .04f, 6.f, 3.f);
    camPos = V(x, 1.35f, 3.3f); handheld(.8f);
    V look = V(x + 8.f, 1.6f, mix(1.8f, .9f, u)); camFwd = unit(look - camPos); fovY = 60 * PI / 180;
  } else {
    float u = easeIO(t / 9.f);
    camPos = mix(V(-1.2f, 2.4f, 7.2f), V(-.5f, 1.05f, 5.2f), u); handheld(.5f);
    camFwd = unit(mix(V(0, 1.7f, 0), V(.3f, 1.1f, 1.8f), u) - camPos); fovY = 48 * PI / 180;
  }
  buildLamps();
}
// particles: dust in the lamp light (A, C), embers rising from the candles (D), moths/spray none
std::vector<look::Particle> particles() {
  if (SHOT == 'A') return look::emitParticles(260, T, 9.f, [](int i, float age, float r) {
      V p0 = V(-2.5f + 5.f * hf(i, 1), .5f + 3.5f * hf(i, 2), .2f + 3.f * hf(i, 3));
      V p = p0 + V(.25f * sinf(age * 6.f + i), .15f * age, .2f * cosf(age * 5.f + i * .3f));
      float near = smooth(3.f, .5f, min(len(p - V(-1.95f, 3.05f, .32f)), len(p - V(1.95f, 3.05f, .32f))));
      return look::Particle{p, V(1.f, .7f, .35f) * (.25f * near + .02f), .006f + .006f * r}; });
  if (SHOT == 'C') return look::emitParticles(500, T, 8.f, [](int i, float age, float r) {
      V p = V(camPos.x - 2.f + 24.f * hf(i, 1), .3f + 4.5f * hf(i, 2), .5f + 7.f * hf(i, 3)) + V(.3f * sinf(age * 4.f + i), .2f * sinf(age * 3.f + i * .7f), 0);
      return look::Particle{p, V(1.f, .6f, .25f) * .05f, .007f + .006f * r}; });
  if (SHOT == 'D') return look::emitParticles(180, T, 3.f, [](int i, float age, float r) {
      V c = candlePos(i % NCAND); c.y = flowerH(c.x, c.z) + .35f + .25f;
      V p = c + V(.05f * sinf(age * 9.f + i), age * .9f, .04f * cosf(age * 7.f + i));
      float fade = (1 - age) * smooth(0.f, .1f, age);
      return look::Particle{p, V(1.f, .55f, .2f) * (.6f * fade), .004f + .004f * r}; });
  return {};
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "shots <A|B|C|D> w h first count [spp]\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]); int SPP = argc > 6 ? atoi(argv[6]) : 4;
  look::Grade g; g.exposure = 1.6f; g.bloom = .75f; g.thresh = .6f; g.contrast = 1.12f; g.sat = 1.08f; g.grain = .022f;
  g.highs = V(1.1f, 1.f, .84f); g.shadows = V(.84f, .95f, 1.16f);       // golden lamps, deep blue night
  if (SHOT == 'C') { g.exposure = 1.3f; g.highs = V(1.12f, 1.f, .82f); g.shadows = V(.95f, .92f, 1.05f); }
  if (SHOT == 'D') { g.exposure = 1.1f; g.bloom = .6f; g.shadows = V(.9f, .94f, 1.12f); }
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
      for (int s = 0; s < SPP; s++) {
        float sx = ((x + jit[s][0]) / W * 2 - 1) * th * asp, sy = (1 - (y + jit[s][1]) / H * 2) * th;
        V rd = unit(fw + rt * sx + up * sy); acc += traceRay(camPos, rd); dmin = min(dmin, depthT * dot(rd, fw));
      }
      img[y * W + x] = acc * (1.f / SPP); depth[y * W + x] = dmin;
    }
    look::splatParticles(img, depth, W, H, particles(), [&](V p, float &x, float &y, float &z) {
      V d = p - camPos; z = dot(d, fw); if (z <= .1f) return false;
      x = (dot(d, rt) / (z * th * asp) * .5f + .5f) * W; y = (.5f - dot(d, up) / (z * th) * .5f) * H; return true; });
    look::postFrame(img, out, W, H, f, g);
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "\rshot %c frame %d", SHOT, f);
  }
  fprintf(stderr, "\n");
}

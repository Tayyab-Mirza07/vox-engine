// Elvis (FINAL HOURS #17) — code-made 3D shots in the lighthouse 3D look. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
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
// Elvis (FINAL HOURS #17) — "lighthouse 3D" look: warm lamps vs night blue, bloom, particles, handheld drift.
//   A  a generic white-columned Southern mansion at night on a hill: four columns, lit windows, lawn, two big oaks,
//      fireflies; slow push up the drive (never Graceland's exact facade)
//   B  a dark lounge at 4 AM: a grand piano under one hanging lamp, wooden floor, a glass wall behind; slow orbit,
//      the lamp sways a little (lagging follow-through), dust in the beam
//   D  a night garden: a round fountain with water, a low curved stone wall, flowers and candles along the path;
//      slow crane down (no graves shown, no names)
// ---------------------------------------------------------------------------------------------------------------
int SHOT = 'A';
float T = 0;
enum { M_NONE, M_WALL, M_COL, M_ROOF, M_WIN, M_DOOR, M_GRASS, M_DRIVE, M_TREE, M_TRUNK, M_LAMPB, M_METAL,
       M_FLOOR, M_PIANO, M_KEYS, M_BLACKKEY, M_GLASS, M_STONE, M_FLOWER, M_CANDLE, M_FLAME, M_SHADE };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
inline float settle(float t, float amp, float freq, float damp) { return t < 0 ? 0 : amp * expf(-damp * t) * sinf(freq * t); }
inline float sdRBox(V p, V b, float r) { return sdBox(p, b - V(r)) - r; }
inline float sdCylY(V p, float r, float h) { float d = sqrtf(p.x * p.x + p.z * p.z) - r; return max(d, fabsf(p.y) - h); }
std::vector<Lamp> lamps;

// ---------------------------------------------------------------- A: mansion on a hill (house front at z = 0, faces +z)
float hillY(float x, float z) { return .045f * z * (z > 0 ? 1.f : 0.f) * -1.f + .25f * (fbm(x * .05f, z * .05f) - .5f); }  // ground falls away towards the camera
float sceneA(V p, int &m) {
  float g = p.y - hillY(p.x, p.z); float d = g; m = M_GRASS;
  // drive: a lighter strip up the middle
  if (fabsf(p.x) < 2.2f && p.z > 3.f && g < .05f) m = M_DRIVE;
  // house body: two storeys, wide
  V h = p - V(0, 0, -6.f);
  float body = sdBox(h - V(0, 4.f, 0), V(9.f, 4.f, 6.f)); if (body < d) { d = body; m = M_WALL; }
  // window recesses (instanced) on the front face, 2 rows, skip the middle bay
  { float wx = look::opRep(p.x - 1.f, 2.6f); int cx = look::cellId(p.x - 1.f, 2.6f); float wy = p.y < 4.f ? p.y - 2.f : p.y - 5.8f;
    if (fabsf(p.x) < 8.3f && fabsf(p.x) > 1.4f) { float win = sdBox(V(wx, wy, p.z), V(.55f, 1.f, .18f)); if (-win > d && body < .3f) { d = max(d, -win); m = M_WALL; }
      float pane = sdBox(V(wx, wy, p.z + .12f), V(.55f, 1.f, .02f)); if (pane < d) { d = pane; m = M_WIN; } (void)cx; } }
  // front door in the middle bay
  float door = sdBox(p - V(0, 1.4f, .04f), V(.8f, 1.4f, .06f)); if (door < d) { d = door; m = M_DOOR; }
  // portico: a slab roof + pediment + four columns standing forward of the facade
  float slab = sdBox(p - V(0, 7.7f, 2.2f), V(4.6f, .25f, 2.3f)); if (slab < d) { d = slab; m = M_COL; }
  { V q = p - V(0, 7.95f, 4.3f); float ped = max(sdBox(q - V(0, .9f, -2.f), V(4.6f, .9f, 2.1f)), fabsf(q.x) * .36f + q.y - 1.6f); if (ped < d) { d = ped; m = M_COL; } }
  for (int i = 0; i < 4; i++) { float cx = -3.6f + i * 2.4f; V cq = p - V(cx, 3.8f, 4.1f);
    float r = .32f - .03f * sat(cq.y / 3.8f) + .012f * cosf(atan2f(cq.z, cq.x) * 16.f);   // fluting (procedural detail)
    float col = max(sqrtf(cq.x * cq.x + cq.z * cq.z) - r, fabsf(cq.y) - 3.8f);
    float caps = min(sdBox(cq - V(0, 3.75f, 0), V(.45f, .12f, .45f)), sdBox(cq + V(0, 3.72f, 0), V(.45f, .1f, .45f)));
    if (min(col, caps) < d) { d = min(col, caps); m = M_COL; } }
  // steps up to the porch
  for (int s = 0; s < 4; s++) { float st = sdBox(p - V(0, .12f + s * .2f, 5.6f - s * .35f), V(3.6f, .12f, .2f)); if (st < d) { d = st; m = M_COL; } }
  // roof
  { V rq = p - V(0, 8.f, -6.f); float roof = max(sdBox(rq - V(0, 1.2f, 0), V(9.4f, 1.2f, 6.4f)), fabsf(rq.z) * .38f + rq.y - 2.4f); if (roof < d) { d = roof; m = M_ROOF; } }
  // two oaks either side (blobby crowns with noise) + trunks
  for (int s = -1; s <= 1; s += 2) { V tq = p - V(s * 14.f, 0, 2.f);
    float cr = len(V(tq.x, (tq.y - 8.f) * 1.3f, tq.z)) - 6.f + 1.6f * (fbm(p.x * .35f, p.y * .35f + p.z * .2f) - .5f);
    float tr = sdCylY(tq - V(0, 3.f, 0), .6f, 3.f); if (cr < d) { d = cr * .7f; m = M_TREE; } if (tr < d) { d = tr; m = M_TRUNK; } }
  // lamp posts along the drive (instanced, both sides)
  { V lq = V(fabsf(p.x) - 2.8f, p.y - hillY(2.8f, p.z), look::opRep(p.z - 9.f, 7.f)); if (p.z > 6.f && p.z < 24.f) {
      float po = sdCylY(lq - V(0, 1.2f, 0), .05f, 1.2f); float hd = sdBox(lq - V(0, 2.5f, 0), V(.14f, .18f, .14f));
      if (po < d) { d = po; m = M_METAL; } if (hd < d) { d = hd; m = M_LAMPB; } } }
  return d;
}
// ---------------------------------------------------------------- B: lounge with a grand piano
float lampSway() { return .06f * sinf(T * 1.1f) + .02f * sinf(T * 2.7f); }   // the hanging lamp swings, lagging the camera's drift
float sceneB(V p, int &m) {
  float d = p.y; m = M_FLOOR;
  float back = 7.f + p.z; if (back < d) { d = back; m = M_GLASS; }        // glass wall at z = -7
  float ceil_ = 4.2f - p.y; if (ceil_ < d) { d = ceil_; m = M_WALL; }
  // window mullions on the glass wall (instanced)
  { float mx = look::opRep(p.x, 2.2f); float mul = sdBox(V(mx, p.y - 2.1f, p.z + 6.95f), V(.05f, 2.1f, .06f)); if (mul < d) { d = mul; m = M_METAL; } }
  // grand piano: case (rounded box with a curved tail), lid propped open, legs, keyboard
  V q = rotY(p - V(0, 0, 0), .35f);
  { V c = q - V(0, .95f, 0);
    float cs = sdRBox(c, V(.75f, .17f, 1.2f), .06f);
    float tail = len(V(c.x - .35f, 0, c.z + .45f)) - 1.05f; cs = max(cs, min(tail, -(c.z + .45f) + .0f > 0 ? 1e3f : tail));   // rounded right/back
    cs = max(sdRBox(c, V(.75f, .17f, 1.2f), .06f), min(-c.z + .2f, len(V(c.x - .2f, 0, c.z + .2f)) - 1.2f));
    if (cs < d) { d = cs; m = M_PIANO; }
    V l = rotZ(c - V(-.75f, .2f, 0), -.5f); float lid = sdBox(l - V(.75f, 0, 0), V(.75f, .015f, 1.15f)); if (lid < d) { d = lid; m = M_PIANO; }
    float stick = sdSeg(c, V(.62f, .17f, 0), V(.55f, .9f, 0), .015f); if (stick < d) { d = stick; m = M_METAL; }
    for (int i = 0; i < 3; i++) { V lg = c - V(i == 2 ? 0.f : (i ? .6f : -.6f), -.55f, i == 2 ? -1.f : .95f); float leg = sdCylY(lg, .06f, .42f); if (leg < d) { d = leg; m = M_PIANO; } }
    V k = c - V(0, .06f, 1.35f); float kb = sdBox(k, V(.72f, .04f, .16f)); if (kb < d) { d = kb; m = M_KEYS; }
    float bk = sdBox(V(look::opRep(k.x, .055f), k.y - .045f, k.z + .04f), V(.014f, .02f, .1f)); if (fabsf(k.x) < .7f && bk < d) { d = bk; m = M_BLACKKEY; }
    float bench = sdBox(c - V(0, -.45f, 1.9f), V(.45f, .04f, .16f)); if (bench < d) { d = bench; m = M_PIANO; } }
  // the hanging lamp: cord + cone shade above the piano
  { V lp = V(lampSway(), 2.75f, .2f); float cord = sdSeg(p, V(0, 4.2f, .2f), lp + V(0, .2f, 0), .008f); if (cord < d) { d = cord; m = M_METAL; }
    V s = p - lp; float shade = max(fabsf(len(V(s.x, 0, s.z)) - (.12f + .22f * sat(-s.y / .35f + .5f))) - .01f, fabsf(s.y) - .17f); if (shade < d) { d = shade; m = M_SHADE; } }
  return d;
}
// ---------------------------------------------------------------- D: night garden with a fountain
const int NCAND = 12;
V candlePos(int i) { float a = -1.25f + i * .21f; return V(4.6f * sinf(a), 0, 4.6f * cosf(a) - .5f); }
float sceneD(V p, int &m) {
  float d = p.y; m = M_GRASS;
  // path ring around the fountain
  float rr = len(V(p.x, 0, p.z)); if (rr > 2.6f && rr < 3.6f && p.y < .05f) m = M_DRIVE;
  // fountain: basin ring + bowl on a pedestal
  float basin = max(fabsf(rr - 2.2f) - .14f, fabsf(p.y - .3f) - .3f); if (basin < d) { d = basin; m = M_STONE; }
  float ped = sdCylY(p - V(0, .7f, 0), .22f, .7f); if (ped < d) { d = ped; m = M_STONE; }
  { V b = p - V(0, 1.45f, 0); float bowl = max(fabsf(len(b + V(0, .6f, 0)) - .95f) - .05f, b.y - .02f); bowl = max(bowl, -b.y - .35f); if (bowl < d) { d = bowl; m = M_STONE; } }
  // low curved stone wall behind (a half ring, radius 7.5) with piers (instanced by angle)
  { float a = atan2f(p.x, -p.z); if (fabsf(a) < 1.3f) { float wall = max(fabsf(rr - 7.5f) - .25f, fabsf(p.y - .55f) - .55f); if (wall < d) { d = wall; m = M_STONE; }
      float cell = .26f; float ap = look::opRep(a, cell) * 7.5f; float pier = sdBox(V(ap, p.y - .75f, rr - 7.5f), V(.32f, .75f, .32f)); if (pier < d) { d = pier; m = M_STONE; } } }
  // flower beds along the wall (bumpy band, instanced blobs)
  { float band = max(fabsf(rr - 6.6f) - .6f, -p.z - 10.f); if (band < .4f && p.y < .8f) {
      float cs = .3f; int ix = look::cellId(p.x, cs), iz = look::cellId(p.z, cs); V c = V(ix * cs + (look::cellRand(ix, iz, 1) - .5f) * .2f, 0, iz * cs + (look::cellRand(ix, iz, 2) - .5f) * .2f);
      float cr = len(V(c.x, 0, c.z)); if (fabsf(cr - 6.6f) < .6f && atan2f(c.x, -c.z) < 1.3f && atan2f(c.x, -c.z) > -1.3f) { c.y = .2f + .1f * look::cellRand(ix, iz, 3);
        float fl = len(p - c) - (.13f + .06f * look::cellRand(ix, iz, 4)); if (fl < d) { d = fl; m = M_FLOWER; } } } }
  // candles on the path
  if (p.y < .5f) for (int i = 0; i < NCAND; i++) { V c = candlePos(i); if (fabsf(p.x - c.x) > .4f || fabsf(p.z - c.z) > .4f) continue; V cq = p - c;
    float cd = sdCylY(cq - V(0, .1f, 0), .04f, .1f); if (cd < d) { d = cd; m = M_CANDLE; }
    float fl = len(V(cq.x, (cq.y - .25f) * .55f, cq.z)) - .022f; if (fl < d) { d = fl; m = M_FLAME; } }
  // trees behind
  { float tr = (p.z + 12.f) + 3.f * (fbm(p.x * .15f, p.y * .15f) - .5f); if (p.y > 9.f + 3.f * fbm(p.x * .1f, 2.f)) tr = 1e3f; if (tr < d) { d = tr; m = M_TREE; } }
  return d;
}

float scene(V p, int &m) { switch (SHOT) { case 'A': return sceneA(p, m); case 'B': return sceneB(p, m); default: return sceneD(p, m); } }
float sceneDist(V p) { int m; return scene(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = .02f; int m = 0;
  for (int i = 0; i < 300 && t < tmax; i++) { float d = scene(ro + rd * t, m); if (d < .0015f * (1 + t * .03f)) return {t, m}; t += d * .8f; }
  return {1e9f, M_NONE};
}
V sunDir = unit(V(-.4f, .5f, .6f)); V sunC = V(0); V skyAmb = V(.05f, .06f, .09f), gndAmb = V(.02f, .018f, .02f);
void buildLamps() {
  lamps.clear(); float fl = .93f + .07f * sinf(T * 6.f) * sinf(T * 2.7f);
  if (SHOT == 'A') {
    lamps.push_back({V(0, 6.6f, 3.6f), V(1.f, .7f, .38f), 9.f * fl, .12f});           // porch lantern
    lamps.push_back({V(0, 2.f, 2.f), V(1.f, .7f, .4f), 4.f, .01f});                  // light out of the door glass
    sunDir = unit(V(.5f, .6f, .6f)); sunC = V(.16f, .2f, .34f) * .6f;               // moonlight
    skyAmb = V(.04f, .055f, .1f); gndAmb = V(.015f, .018f, .02f);
  } else if (SHOT == 'B') {
    lamps.push_back({V(lampSway(), 2.55f, .2f), V(1.f, .72f, .42f), 3.4f * fl, .05f});
    sunC = V(0); skyAmb = V(.02f, .025f, .045f); gndAmb = V(.01f, .009f, .01f);
  } else {
    for (int i = 0; i < NCAND; i++) { V c = candlePos(i) + V(0, .25f, 0); float f = .8f + .2f * sinf(T * (9.f + i) + i * 2.f) * sinf(T * (4.3f + i * .7f));
      lamps.push_back({c, V(1.f, .6f, .25f), .45f * f, .02f}); }
    lamps.push_back({V(0, .55f, 0), V(.5f, .7f, 1.f), 1.6f, .01f});                  // underwater basin light
    sunDir = unit(V(.4f, .55f, .7f)); sunC = V(.15f, .19f, .32f) * .55f; skyAmb = V(.035f, .05f, .09f); gndAmb = V(.012f, .015f, .018f);
  }
}
void localLamps(V p, std::vector<Lamp> &out) {
  out.clear();
  if (SHOT == 'A') { int k = (int)floorf((p.z - 9.f) / 7.f + .5f);
    for (int j = max(0, k - 1); j <= min(2, k + 1); j++) for (int s = -1; s <= 1; s += 2) { float z = 9.f + j * 7.f; out.push_back({V(s * 2.8f, hillY(2.8f, z) + 2.5f, z), V(1.f, .7f, .36f), 1.4f, .06f}); } }
}
V skyCol(V d) {
  float up = max(d.y, 0.f); V c = mix(V(.05f, .06f, .1f), V(.006f, .01f, .028f), powf(up, .45f));
  float st = hf((int)(d.x * 300), (int)(d.y * 300), (int)(d.z * 300)); if (st > .9985f && up > .15f) c += V(.8f, .85f, 1.f) * (st - .9985f) * 500.f;   // stars
  V md = unit(V(.35f, .45f, -.8f)); float mo = dot(d, md); if (SHOT != 'B') { c += V(.9f, .92f, 1.f) * smooth(.9993f, .9996f, mo) * 2.f + V(.2f, .25f, .4f) * powf(max(0.f, mo), 60) * .3f; }
  return c;
}
Mat matAt(V p, int m, V n) {
  Mat M;
  switch (m) {
    case M_WALL: { float g = fbm(p.x * 1.2f, p.y * 1.5f + p.z); M.albedo = SHOT == 'B' ? V(.08f, .06f, .05f) : V(.62f, .58f, .5f) * (.8f + .25f * g); M.rough = .85f; break; }
    case M_COL: M.albedo = V(.85f, .83f, .78f) * (.9f + .1f * fbm(p.y * 3.f, p.x * 3.f)); M.rough = .6f; break;
    case M_ROOF: M.albedo = V(.06f, .065f, .07f); M.rough = .7f; break;
    case M_WIN: { int cx = look::cellId(p.x - 1.f, 2.6f), cy = p.y < 4.f ? 0 : 1; float lit = look::cellRand(cx, cy, 5) < .55f ? 1.f : .08f;
      float fl = .9f + .1f * sinf(T * 1.3f + cx); M.albedo = V(.02f); M.rough = .1f; M.emit = V(1.6f, .95f, .45f) * lit * fl * (.8f + .4f * fbm(p.x * 4.f, p.y * 4.f)); break; }
    case M_DOOR: M.albedo = V(.2f, .12f, .06f); M.emit = V(.9f, .55f, .25f) * (fabsf(p.x) < .5f && p.y > 1.9f ? 1.f : .05f); M.rough = .5f; break;
    case M_GRASS: { float g = fbm(p.x * 3.f, p.z * 3.f); M.albedo = V(.05f, .09f, .04f) * (.7f + .6f * g); M.rough = .95f; break; }
    case M_DRIVE: M.albedo = V(.22f, .2f, .18f) * (.8f + .3f * hf((int)(p.x * 30), (int)(p.z * 30), 4)); M.rough = .8f; break;
    case M_TREE: M.albedo = V(.02f, .035f, .02f) * (.6f + .8f * fbm(p.x * 2.f, p.y * 2.f)); M.rough = .95f; M.trans = .2f; break;
    case M_TRUNK: M.albedo = V(.06f, .045f, .03f); M.rough = .9f; break;
    case M_LAMPB: M.albedo = V(.4f, .3f, .15f); M.emit = V(3.2f, 2.f, .9f); break;
    case M_METAL: M.albedo = V(.06f); M.rough = .35f; M.metal = .85f; break;
    case M_FLOOR: { float r, gr; M.albedo = look::woodPlanks(p.x, p.z, V(.22f, .12f, .06f), .22f, r, gr); M.rough = r * .6f; break; }
    case M_PIANO: M.albedo = V(.008f, .008f, .01f); M.rough = .06f; M.metal = .2f; break;
    case M_KEYS: M.albedo = V(.9f, .88f, .82f); M.rough = .25f; break;
    case M_BLACKKEY: M.albedo = V(.01f); M.rough = .2f; break;
    case M_GLASS: { float u = p.x * .9f, v = p.y * 1.1f; float lit = (hf((int)floorf(u), (int)floorf(v), 21) < .08f && p.y > 1.f && p.y < 2.f) ? 1.f : 0.f;
      M.albedo = V(.004f, .005f, .01f); M.rough = .95f; M.emit = V(.012f, .02f, .05f) * (.7f + .6f * fbm(p.x * .4f, p.y * .4f)) + V(.5f, .35f, .18f) * lit * .25f; break; }
    case M_SHADE: M.albedo = V(.6f, .45f, .2f); M.emit = V(.5f, .3f, .1f) * .4f; M.rough = .5f; M.trans = .6f; break;
    case M_STONE: { float g = fbm(p.x * 2.f + p.z, p.y * 2.f); M.albedo = V(.42f, .4f, .37f) * (.7f + .4f * g); M.rough = .85f; break; }
    case M_FLOWER: { int cx = look::cellId(p.x, .3f), cz = look::cellId(p.z, .3f); float k = look::cellRand(cx, cz, 9);
      const V pal[5] = {V(.75f, .1f, .12f), V(.95f, .92f, .88f), V(.9f, .5f, .1f), V(.85f, .4f, .6f), V(.95f, .85f, .2f)};
      M.albedo = mix(V(.04f, .09f, .03f), pal[(int)(k * 4.99f)], .3f + .6f * smooth(.4f, .6f, fbm(p.x * 40.f, p.y * 40.f + p.z * 20.f))); M.rough = .9f; M.trans = .4f; break; }
    case M_CANDLE: M.albedo = V(.85f, .8f, .7f); M.rough = .6f; M.trans = .8f; break;
    case M_FLAME: M.albedo = V(1.f); M.emit = V(6.f, 3.f, .9f); break;
    default: M.albedo = V(.1f); break;
  }
  return M;
}
float shadowTo(V p, V l, float tmax) { return look::softShadow(sceneDist, p, l, .03f, tmax, 10.f, 40); }
float depthT;
V shadeSurf(V p, V rd, int m) {
  V n = normalAt(p, .004f); V v = -rd;
  if (m == M_FLOWER) n = unit(n + V(fbm(p.x * 50.f, p.y * 50.f) - .5f, fbm(p.y * 50.f + 3, p.z * 50.f) - .5f, fbm(p.z * 50.f + 7, p.x * 50.f) - .5f) * 1.4f);
  Mat M = matAt(p, m, n);
  if (m == M_FLAME || m == M_LAMPB || m == M_WIN) return M.emit;
  V pp = p + n * .01f; float occ = look::ao(sceneDist, p, n, .25f);
  V c = look::ambient(M, n, skyAmb, gndAmb, occ) + M.emit;
  if (sunC.x > 0) c += look::shadePBR(M, n, v, sunDir, sunC * shadowTo(pp, sunDir, 40.f));
  std::vector<Lamp> ls; localLamps(p, ls); for (auto &L : lamps) ls.push_back(L);
  for (auto &L : ls) { V l; V lc = look::lampLight(L, p, l); float dl = len(L.p - p); if (dot(n, l) <= 0 && M.trans == 0) continue;
    float sh = (dl < 16.f && L.s > .4f && dl > .3f) ? shadowTo(pp, l, dl - .2f) : 1.f;
    if (SHOT == 'B') { V sd = unit(p - L.p); sh *= smooth(.35f, .75f, -sd.y); }       // cone shade: light only falls downward
    c += look::shadePBR(M, n, v, l, lc * sh); }
  if (M.rough < .4f) { V r = reflect(rd, n); float fr = look::fresnel(max(0.f, dot(n, v)), M.metal > .5f ? .6f : .05f);
    V env = skyCol(r) * (SHOT == 'B' ? .05f : 1.f) + look::lampGlow(ls, p + n * .02f, r, 30.f) * .7f;
    c += env * fr * (1 - M.rough); }
  return c;
}
float waveD(float x, float z) { return .012f * sinf(len(V(x, 0, z)) * 9.f - T * 4.f) + .006f * (fbm(x * 2.f + T * .3f, z * 2.f) - .5f); }
V traceRay(V ro, V rd) {
  float tmax = SHOT == 'A' ? 200.f : 60.f;
  Hit h = march(ro, rd, tmax);
  if (SHOT == 'D') {   // water in the basin (r < 2.06, y = .5)
    float tw = rd.y < 0 ? (.5f - ro.y) / rd.y : 1e9f; V wp = ro + rd * tw;
    if (tw < h.t && len(V(wp.x, 0, wp.z)) < 2.06f) { depthT = tw; V n = look::waterNormal(waveD, wp, tw, T); V r = reflect(rd, n); r.y = max(r.y, .01f); r = unit(r);
      float fr = look::fresnel(max(0.f, -dot(rd, n)), .02f); V c = mix(V(.01f, .03f, .06f) * 1.6f, skyCol(r) + look::lampGlow(lamps, wp, r, 20.f), max(fr, .3f));
      return c + look::lampGlow(lamps, ro, rd, tw); }
  }
  V c; float t;
  if (h.t < 1e8f) { t = h.t; c = shadeSurf(ro + rd * t, rd, h.m); }
  else { depthT = 1e9f; std::vector<Lamp> ls; localLamps(ro + rd * 20.f, ls); for (auto &L : lamps) ls.push_back(L); return skyCol(rd) + look::lampGlow(ls, ro, rd, 1e9f); }
  depthT = t;
  float fogK = SHOT == 'A' ? .012f : SHOT == 'B' ? .03f : .02f; V fogC = SHOT == 'B' ? V(.03f, .025f, .03f) : V(.03f, .04f, .07f);
  c = mix(c, fogC, 1 - expf(-t * fogK));
  std::vector<Lamp> ls; localLamps(ro + rd * min(t, 30.f), ls); for (auto &L : lamps) ls.push_back(L);
  return c + look::lampGlow(ls, ro, rd, t);
}
void handheld(float amt) { camPos += V(.03f * sinf(T * 1.3f) + .015f * sinf(T * 3.1f), .025f * sinf(T * 1.7f + 1) + .01f * sinf(T * 4.3f), 0) * amt;
  camRoll = (.8f * sinf(T * .7f) + .3f * sinf(T * 2.3f)) * PI / 180 * amt; }
void setup(float t) {
  T = t;
  if (SHOT == 'A') { float u = easeIO(t / 9.f); camPos = mix(V(-3.f, 2.2f, 44.f), V(-1.6f, 2.6f, 26.f), u); camPos.y += hillY(camPos.x, camPos.z); handheld(1.f);
    camFwd = unit(V(0, 5.2f + .3f * u, -2.f) - camPos); fovY = 50 * PI / 180; }
  else if (SHOT == 'B') { float a = mix(-.55f, .25f, easeIO(t / 9.f)); float r = 4.2f; camPos = V(r * sinf(a), 1.7f + .15f * sinf(t * .5f), r * cosf(a) + .4f); handheld(.6f);
    camFwd = unit(V(0, 1.f, 0) - camPos); fovY = 46 * PI / 180; }
  else { float u = easeIO(t / 9.f); camPos = mix(V(.8f, 5.2f, 9.5f), V(.3f, 1.5f, 6.4f), u); handheld(.5f);
    camFwd = unit(mix(V(0, .3f, -1.f), V(0, .9f, -2.f), u) - camPos); fovY = 50 * PI / 180; }
  buildLamps();
}
std::vector<look::Particle> particles() {
  if (SHOT == 'A') return look::emitParticles(160, T, 6.f, [](int i, float age, float r) {   // fireflies over the lawn: blink on and off
      V p = V(-14.f + 28.f * hf(i, 1), .4f + 2.f * hf(i, 2), 8.f + 30.f * hf(i, 3)) + V(.4f * sinf(age * 1.3f + i), .25f * sinf(age * 1.7f + i * .3f), .3f * cosf(age + i));
      float blink = smooth(.6f, .9f, sinf(age * 2.2f + i * 1.7f));
      return look::Particle{p, V(.9f, 1.f, .35f) * (.5f * blink), .012f + .01f * r}; });
  if (SHOT == 'B') return look::emitParticles(300, T, 9.f, [](int i, float age, float r) {   // dust in the lamp beam
      V p = V(-1.2f + 2.4f * hf(i, 1), .9f + 1.7f * hf(i, 2), -1.f + 2.4f * hf(i, 3)) + V(.12f * sinf(age * 2.f + i), -.05f * age, .1f * cosf(age * 1.6f + i));
      float inBeam = smooth(.9f, .3f, len(V(p.x - lampSway(), 0, p.z - .2f)) / max(.2f, (2.55f - p.y) * .9f));
      return look::Particle{p, V(1.f, .75f, .45f) * (.22f * inBeam + .01f), .004f + .004f * r}; });
  return look::emitParticles(150, T, 3.f, [](int i, float age, float r) {                  // embers rising from the candles
      V c = candlePos(i % NCAND) + V(0, .28f, 0); V p = c + V(.05f * sinf(age * 9.f + i), age * .8f, .04f * cosf(age * 7.f + i));
      float fade = (1 - age) * smooth(0.f, .1f, age); return look::Particle{p, V(1.f, .55f, .2f) * (.6f * fade), .004f + .004f * r}; });
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "shots <A|B|D> w h first count [spp]\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]); int SPP = argc > 6 ? atoi(argv[6]) : 4;
  look::Grade g; g.exposure = 1.6f; g.bloom = .75f; g.thresh = .6f; g.contrast = 1.12f; g.sat = 1.08f; g.grain = .022f;
  g.highs = V(1.1f, 1.f, .84f); g.shadows = V(.84f, .95f, 1.16f);
  if (SHOT == 'B') g.exposure = 1.5f;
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

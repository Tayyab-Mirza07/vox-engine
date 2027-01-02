// JFK (FINAL HOURS 12) - code-made 3D shots with a more realistic lighting pipeline than the earlier episodes:
// soft sphere-traced shadows, 5-tap ambient occlusion, sky/ground hemisphere fill, one wet-surface reflection bounce,
// in-scattering for volumetric light (vault), screen-space god rays from the sun, bloom, ACES filmic tone mapping,
// vignette and film grain.
//   A  an unmarked four-engine jet landing on a wet runway as the clouds break (Love Field, the sun came out)
//   B  a red-brick seven-storey warehouse by a curving street, slow push-in to one open corner window (no people)
//   C  an archive vault: steel shelves, a single sealed box under one beam of light, dust in the air
// Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run:   [SPP=n] ./shots <A|B|C> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using std::max; using std::min; using std::vector;

constexpr float PI = 3.14159265f, FPS = 30.f;
struct V { float x = 0, y = 0, z = 0;
  constexpr V() = default; constexpr V(float a) : x(a), y(a), z(a) {} constexpr V(float a, float b, float c) : x(a), y(b), z(c) {}
  V operator+(V o) const { return {x + o.x, y + o.y, z + o.z}; } V operator-(V o) const { return {x - o.x, y - o.y, z - o.z}; }
  V operator*(V o) const { return {x * o.x, y * o.y, z * o.z}; } V operator*(float a) const { return {x * a, y * a, z * a}; }
  V operator/(float a) const { return {x / a, y / a, z / a}; }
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
inline V rotY(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
inline V rotX(V p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
inline V rotZ(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
inline uint32_t hu(uint32_t x) { x ^= x >> 16; x *= 0x7feb352d; x ^= x >> 15; x *= 0x846ca68b; return x ^ (x >> 16); }
inline float hf(int a, int b = 0, int c = 0) { return (hu((uint32_t)a * 73856093u ^ hu((uint32_t)b * 19349663u ^ hu((uint32_t)c * 83492791u + 7))) >> 8) * (1.f / 16777216.f); }
inline float vnoise(float x, float y) { int ix = (int)floorf(x), iy = (int)floorf(y); float u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mix(mix(hf(ix, iy), hf(ix + 1, iy), u), mix(hf(ix, iy + 1), hf(ix + 1, iy + 1), u), v); }
inline float fbm(float x, float y, int oct = 5) { float s = 0, a = .5f; for (int i = 0; i < oct; i++) { s += a * vnoise(x, y); x = x * 2.03f + 17; y = y * 2.03f + 9; a *= .5f; } return s; }
inline float sdBox(V p, V b) { V q = {fabsf(p.x) - b.x, fabsf(p.y) - b.y, fabsf(p.z) - b.z};
  return len({max(q.x, 0.f), max(q.y, 0.f), max(q.z, 0.f)}) + min(max(q.x, max(q.y, q.z)), 0.f); }
inline float sdSeg(V p, V a, V b, float r) { V pa = p - a, ba = b - a; float h = sat(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - r; }
inline float sdCylY(V p, float h, float r) { float dx = sqrtf(p.x * p.x + p.z * p.z) - r, dy = fabsf(p.y - h * .5f) - h * .5f;
  return min(max(dx, dy), 0.f) + sqrtf(max(dx, 0.f) * max(dx, 0.f) + max(dy, 0.f) * max(dy, 0.f)); }
inline float smin(float a, float b, float k) { float h = sat(.5f + .5f * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); }

inline float sq(float x) { return x * x; }
int SHOT = 'A';
float T = 0;
enum { M_NONE, M_ASPHALT, M_GRASS, M_WHITE, M_METAL, M_DARK, M_STRIPE, M_TIRE, M_BRICK, M_STONE, M_GLASS, M_WINDOWDARK, M_TREE, M_CONCRETE, M_CURB,
       M_STEEL, M_BOX, M_FLOOR, M_CEIL, M_TABLE, M_KEYBOX, M_LAMP, M_SASH };
struct Hit { float t; int m; };
V SUN = unit(V(.25f, .42f, .87f)); V SUNCOL = V(1.f, .93f, .82f) * 3.2f;

// ======================================================================== A: jet landing
V planePos; float planePitch = 0;
float jet(V p, int &m) {
  V q = p - planePos;
  float bb = len(q) - 26; if (bb > 2) { m = M_WHITE; return bb; }
  q = rotX(q, planePitch);                     // nose +z
  // fuselage: capsule with tapered tail
  float fz = q.z; float r = 1.85f * (fz < -10 ? mix(1.f, .45f, sat((-10 - fz) / 11)) : 1.f);
  float body = sdSeg(q, V(0, 0, -21), V(0, 0, 19), 1.f) - (r - 1.f);
  if (fz < -10) body = sdSeg(q, V(0, (fz + 10) * -.06f, -21), V(0, 0, 19), 1.f) - (r - 1.f);
  m = q.y > .25f ? M_WHITE : M_METAL;
  if (fabsf(q.y - .55f) < .22f && q.z > -14 && q.z < 15) m = M_STRIPE;            // cheat line (no lettering)
  // wings: swept thin boxes, small dihedral
  float d = body;
  for (int s = -1; s <= 1; s += 2) {
    V w = q - V(s * 1.5f, -1.1f, 0.f); w.x *= s; w = rotY(w, -.62f); w = rotZ(w, -.06f);
    float wing = sdBox(w - V(10.5f, 0, -1.f), V(10.5f, .2f, 2.7f - .1f * w.x));
    if (wing < d) { d = wing; m = M_METAL; }
    // two engines per side
    for (int e = 0; e < 2; e++) {
      float ex = (e == 0 ? 7.f : 13.5f), ez = (e == 0 ? 3.6f : -.2f);
      V ep = q - V(s * ex, -2.4f, ez);
      float eng = sdSeg(ep, V(0, 0, -2.2f), V(0, 0, 2.4f), .72f);
      float pyl = sdBox(ep - V(0, .9f, 0), V(.12f, .7f, 1.6f));
      if (min(eng, pyl) < d) { d = min(eng, pyl); m = M_METAL; }
    }
    V ht = q - V(s * 1.f, .3f, -18.5f); ht.x *= s; ht = rotY(ht, -.6f);
    float hs = sdBox(ht - V(3.8f, 0, 0), V(3.8f, .12f, 1.3f)); if (hs < d) { d = hs; m = M_WHITE; }
  }
  V vt = rotX(q - V(0, 2.f, -18.f), .55f);
  float fin = sdBox(vt - V(0, 2.6f, 0), V(.15f, 3.1f, 1.8f)); if (fin < d) { d = fin; m = M_WHITE; }
  // landing gear (down)
  for (int s = -1; s <= 1; s += 2) { float g = sdSeg(q, V(s * 3.f, -1.5f, -1.f), V(s * 3.f, -3.6f, -1.f), .14f); float wh = sdSeg(q, V(s * 3.f - .3f, -3.7f, -1.f), V(s * 3.f + .3f, -3.7f, -1.f), .55f);
    if (g < d) { d = g; m = M_METAL; } if (wh < d) { d = wh; m = M_TIRE; } }
  float ng = sdSeg(q, V(0, -1.6f, 15.f), V(0, -3.5f, 15.f), .12f); if (ng < d) { d = ng; m = M_METAL; }
  return d;
}

// ======================================================================== B: brick warehouse by a curving street
const float FL = 4.2f;                  // floor height
const V BLD = V(16, 0, 16);             // half extents in x/z, building centred at origin
float building(V p, int &m) {
  float H = FL * 7 + 1.4f;
  float bb = sdBox(p - V(0, H * .5f, 0), V(BLD.x + 1, H * .5f + 1, BLD.z + 1)); if (bb > 1.5f) { m = M_BRICK; return bb; }
  float d = sdBox(p - V(0, H * .5f, 0), V(BLD.x, H * .5f, BLD.z)); m = M_BRICK;
  // stone cornice and floor bands
  float band = 1e9f;
  for (int k = 1; k <= 7; k++) band = min(band, sdBox(p - V(0, k * FL, 0), V(BLD.x + .18f, .16f, BLD.z + .18f)));
  band = min(band, sdBox(p - V(0, H - .2f, 0), V(BLD.x + .45f, .35f, BLD.z + .45f)));
  if (band < d) { d = band; m = M_STONE; }
  // window recesses on the two faces toward the camera (+x and -z), repeated every 3.2 m, floors 1..7
  float fy = p.y / FL; int floor_ = (int)floorf(fy); float ly = (fy - floor_) * FL;
  if (floor_ >= 0 && floor_ < 7) {
    for (int face = 0; face < 2; face++) {
      float u = face == 0 ? p.z : p.x;               // along the face
      float w = face == 0 ? p.x - BLD.x : -p.z - BLD.z; // outward distance (0 at the wall)
      float cell = 3.2f, cu = u - cell * floorf(u / cell + .5f); int ci = (int)floorf(u / cell + .5f);
      if (fabsf(ci * cell) > BLD.x - 2.f) continue;
      float wy = floor_ == 0 ? 2.1f : 2.15f, wh = floor_ == 0 ? 1.7f : 1.25f;
      float open = (floor_ == 5 && face == 1 && ci == 4) ? 1.f : 0.f;      // the sixth-floor corner window
      float hole = sdBox(V(cu, ly - wy, w), V(.85f, wh, .45f + open * .9f));
      if (-hole > d) { d = -hole; m = M_BRICK; }
      // glass / dark sash set back inside the recess
      float pane = sdBox(V(cu, ly - wy, w + .42f + open * 1.4f), V(.8f, wh, .03f));
      if (open > 0) { // a half-raised lower sash only
        float sash = sdBox(V(cu, ly - wy - .55f, w + .38f), V(.8f, .1f, .05f));
        if (sash < d) { d = sash; m = M_SASH; }
        pane = sdBox(V(cu, ly - wy + .62f, w + .4f), V(.8f, .62f, .03f));
      }
      if (pane < d) { d = pane; m = open > 0 && ly - wy < 0 ? M_WINDOWDARK : M_GLASS; }
    }
  }
  return d;
}
// curving street centre line: an arc in the xz plane
const V ARC_C = V(46, 0, -70); const float ARC_R = 62;
float streetDist(V p) { return fabsf(len(V(p.x - ARC_C.x, 0, p.z - ARC_C.z)) - ARC_R); }
float tree(V p, V c, float r, int &m) {
  float bb = len(p - c - V(0, r * .9f, 0)) - r * 1.8f; if (bb > 1) { m = M_TREE; return bb; }
  float trunk = sdSeg(p, c, c + V(0, r * 1.1f, 0), r * .13f);
  float crown = len(V((p.x - c.x) / 1.25f, p.y - c.y - r * 1.5f, (p.z - c.z) / 1.25f)) - r * .85f;
  crown += .35f * (fbm(p.x * .9f + p.y * .3f, p.z * .9f - p.y * .4f, 3) - .5f) * r * .5f;
  if (trunk < crown) { m = M_DARK; return trunk; }
  m = M_TREE; return crown * .7f;
}
float sceneB(V p, int &m) {
  float d = p.y; m = M_GRASS;
  float sd = streetDist(p);
  if (sd < 7.5f) m = M_ASPHALT; else if (sd < 7.9f) m = M_CURB;
  int mb; float b = building(p, mb); if (b < d) { d = b; m = mb; }
  const V trees[] = {V(26, 0, -30), V(30, 0, -42), V(-6, 0, -36), V(-22, 0, -24), V(36, 0, -18)};
  for (auto &c : trees) { int mt; float t = tree(p, c, 4.6f, mt); if (t < d) { d = t; m = mt; } }
  for (int k = 0; k < 3; k++) { V c = V(14 + k * 12, 0, -24 - k * 3); float lp = sdSeg(p, c, c + V(0, 6, 0), .09f); if (lp < d) { d = lp; m = M_DARK; } }
  return d;
}

// ======================================================================== C: archive vault
V SPOT = V(0, 4.6f, 0); V SPOTDIR = V(0, -1, 0); float SPOTCOS = .93f;
float sceneC(V p, int &m) {
  float d = p.y; m = M_FLOOR;
  float ceil_ = 5.f - p.y; if (ceil_ < d) { d = ceil_; m = M_CEIL; }
  float walls = 3.6f - fabsf(p.x); if (walls < d) { d = walls; m = M_CONCRETE; }
  float back = 3.f - p.z; if (back < d) { d = back; m = M_CONCRETE; }
  // shelving units on both sides, repeated along z every 2.4 m, for z < -2
  if (p.z < -1.6f) {
    float ax = fabsf(p.x);
    float cell = 2.4f; float cz = p.z - cell * floorf(p.z / cell + .5f); int ci = (int)floorf(p.z / cell + .5f);
    V q = V(ax - 2.75f, p.y, cz);
    float post = min(sdBox(q - V(-.55f, 2.1f, 1.18f), V(.04f, 2.1f, .04f)), sdBox(q - V(.55f, 2.1f, 1.18f), V(.04f, 2.1f, .04f)));
    float shelf = 1e9f;
    for (int k = 0; k < 5; k++) shelf = min(shelf, sdBox(q - V(0, .25f + k * .92f, 0), V(.6f, .025f, 1.2f)));
    float st = min(post, shelf); if (st < d) { d = st; m = M_STEEL; }
    for (int k = 0; k < 4; k++) {
      float y0 = .275f + k * .92f;
      for (int b = 0; b < 3; b++) {
        float h = .3f + .12f * hf(ci, k, b + (p.x > 0 ? 7 : 0)); float bz = -.75f + b * .75f;
        float bx = sdBox(q - V(-.05f, y0 + h, bz), V(.42f, h, .32f));
        if (hf(ci, k * 3 + b, p.x > 0) < .12f) continue;
        if (bx < d) { d = bx; m = M_BOX; }
      }
    }
  }
  // the table and the one box under the light
  float table = min(sdBox(p - V(0, .9f, 0), V(.9f, .04f, .6f)), min(sdBox(V(fabsf(p.x) - .8f, p.y - .45f, fabsf(p.z) - .5f), V(.04f, .45f, .04f)), 1e9f));
  if (table < d) { d = table; m = M_TABLE; }
  float box = sdBox(p - V(0, 1.12f, 0), V(.42f, .18f, .3f)) - .01f; if (box < d) { d = box; m = M_KEYBOX; }
  float lid = sdBox(p - V(0, 1.31f, 0), V(.44f, .025f, .32f)); if (lid < d) { d = lid; m = M_KEYBOX; }
  float lamp = sdBox(p - V(0, 4.85f, 0), V(.5f, .12f, .25f)); if (lamp < d) { d = lamp; m = M_LAMP; }
  return d;
}

float GROUND_Y = 0;
float sceneA(V p, int &m) { float d = p.y; m = M_ASPHALT; int mj; float j = jet(p, mj); if (j < d) { d = j; m = mj; } return d; }
float scene(V p, int &m) { return SHOT == 'A' ? sceneA(p, m) : SHOT == 'B' ? sceneB(p, m) : sceneC(p, m); }
float sceneD(V p) { int m; return scene(p, m); }

Hit march(V ro, V rd, float tmax) {
  float t = .02f;
  for (int i = 0; i < 220 && t < tmax; i++) {
    int m; float d = scene(ro + rd * t, m);
    if (d < .0015f * t + .002f) return {t, m};
    t += d * .9f;
  }
  return {1e9f, M_NONE};
}
V normal(V p) { const float e = .004f; return unit(V(sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) + sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) + sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e))) * .25f); }
float softShadow(V p, V L, float tmax, float k) {
  float res = 1, t = .05f, ph = 1e9f;
  for (int i = 0; i < 64 && t < tmax; i++) {
    float h = sceneD(p + L * t);
    if (h < .001f) return 0;
    float y = h * h / (2 * ph), dd = sqrtf(max(0.f, h * h - y * y));
    res = min(res, k * dd / max(1e-4f, t - y)); ph = h; t += min(max(h, .02f), 4.f);
  }
  return sat(res);
}
float ambientOcc(V p, V n, float scale) { float o = 0, w = 1; for (int i = 1; i <= 5; i++) { float h = scale * i * .12f; o += w * (h - sceneD(p + n * h)); w *= .7f; } return sat(1 - 1.6f * o / scale); }

// ------------------------------------------------------------------------ sky (A, B)
float coverage = .5f;
V skyCol(V rd, bool clouds = true) {
  float y = max(rd.y, 0.f);
  V zen = SHOT == 'A' ? V(.17f, .32f, .58f) : V(.2f, .42f, .78f), hor = V(.72f, .78f, .84f);
  V c = mix(hor, zen, powf(y, .45f));
  float sd = max(0.f, dot(rd, SUN));
  c += V(1.f, .85f, .6f) * (powf(sd, 6.f) * .35f + powf(sd, 60.f) * .9f);
  if (clouds && rd.y > .01f) {
    float tt = 1500.f / rd.y; float px = rd.x * tt * .0007f + T * .018f, pz = rd.z * tt * .0007f + T * .006f;
    float n = fbm(px, pz, 6);
    float dens = smooth(coverage, coverage + .28f, n);
    float lit = .55f + .45f * sat(fbm(px + SUN.x * .06f, pz + SUN.z * .06f, 4) - n + .5f);
    V cc = mix(V(.42f, .45f, .5f), V(1.05f, 1.f, .95f), lit) + V(1.f, .9f, .7f) * powf(sd, 8.f) * (1 - dens) * 1.5f;
    float fade = smooth(.01f, .12f, rd.y);
    c = mix(c, cc, dens * fade * (SHOT == 'A' ? 1.f : .7f));
  }
  if (SHOT == 'A') c = c * .6f;
  if (sd > .99993f) c += V(30.f, 27.f, 22.f);   // the sun disc (blooms)
  return c;
}

// ------------------------------------------------------------------------ materials and lighting
struct Mat { V alb; float rough; float spec; float wet; V emit; };
Mat material(int m, V p, V n) {
  Mat M{V(.5f), .8f, .04f, 0, V(0)};
  switch (m) {
    case M_ASPHALT: {
      float g = .055f + .03f * fbm(p.x * .8f, p.z * .8f, 3); M.alb = V(g, g, g * 1.05f); M.rough = .9f;
      if (SHOT == 'A') {
        float ax = fabsf(p.x);
        if (ax > 23) { M.alb = mix(V(.16f, .2f, .09f), V(.24f, .25f, .12f), fbm(p.x * .05f, p.z * .05f, 3)); M.rough = 1; }
        else {
          bool dash = ax < .45f && fmodf(fabsf(p.z), 60.f) < 30.f; bool edge = fabsf(ax - 21.5f) < .45f;
          bool bars = p.z > -60 && p.z < -10 && fmodf(ax, 3.6f) < 1.8f && ax < 18;
          if (dash || edge || bars) M.alb = V(.62f, .62f, .6f);
          float puddle = smooth(.42f, .62f, fbm(p.x * .07f + 3, p.z * .03f, 4));
          M.wet = .25f + .75f * puddle; M.rough = mix(.5f, .04f, puddle);
        }
      } else {
        float sd = streetDist(p); if (fabsf(sd) < .12f) M.alb = V(.55f, .5f, .3f);  // centre line
        M.rough = .85f;
      }
      break; }
    case M_GRASS: { float f = fbm(p.x * .3f, p.z * .3f, 4); M.alb = mix(V(.13f, .2f, .07f), V(.3f, .32f, .13f), f); M.rough = 1; break; }
    case M_CURB: M.alb = V(.55f, .53f, .5f); break;
    case M_WHITE: M.alb = V(.82f, .83f, .85f); M.rough = .35f; M.spec = .06f; break;
    case M_METAL: M.alb = V(.62f, .64f, .67f); M.rough = .25f; M.spec = .5f; break;
    case M_STRIPE: M.alb = V(.16f, .3f, .55f); M.rough = .35f; M.spec = .06f; break;
    case M_TIRE: case M_DARK: M.alb = V(.035f); M.rough = .7f; break;
    case M_BRICK: {
      float bx = p.x + p.z, by = p.y;                         // brick courses
      float row = floorf(by / .09f); float off = fmodf(row, 2.f) * .11f;
      float mortar = (fmodf(by, .09f) < .012f || fmodf(fabsf(bx + off), .22f) < .012f) ? 1.f : 0.f;
      float var = .85f + .3f * hf((int)row, (int)floorf((bx + off) / .22f));
      M.alb = mix(V(.36f, .12f, .07f) * var, V(.5f, .46f, .4f), mortar * .6f);
      M.alb = M.alb * (.85f + .3f * fbm(p.x * .2f + p.y * .1f, p.z * .2f, 3));
      M.rough = .95f; break; }
    case M_STONE: M.alb = V(.62f, .55f, .44f); M.rough = .9f; break;
    case M_GLASS: M.alb = V(.03f, .035f, .04f); M.rough = .05f; M.spec = .9f; break;
    case M_WINDOWDARK: M.alb = V(.004f); M.rough = 1; break;
    case M_SASH: M.alb = V(.55f, .5f, .42f); M.rough = .8f; break;
    case M_TREE: { float f = fbm(p.x * 1.4f, p.y * 1.4f + p.z, 3); M.alb = mix(V(.05f, .1f, .03f), V(.17f, .22f, .07f), f); M.rough = 1; break; }
    case M_CONCRETE: { float f = fbm(p.z * .6f + p.x, p.y * .6f, 4); M.alb = V(.2f + .06f * f); M.rough = .95f; break; }
    case M_FLOOR: { float f = fbm(p.x * .8f, p.z * .8f, 4); M.alb = V(.16f + .05f * f, .16f + .05f * f, .17f + .05f * f); M.rough = .18f; M.spec = .25f; M.wet = .35f; break; }
    case M_CEIL: M.alb = V(.08f); break;
    case M_STEEL: M.alb = V(.32f, .35f, .37f); M.rough = .4f; M.spec = .4f; break;
    case M_BOX: { float v = .8f + .3f * hf((int)floorf(p.z * 1.3f), (int)floorf(p.y * 1.1f), p.x > 0); M.alb = V(.34f, .35f, .36f) * v; M.rough = .9f; break; }
    case M_TABLE: M.alb = V(.12f, .09f, .06f); M.rough = .5f; M.spec = .1f; break;
    case M_KEYBOX: M.alb = V(.42f, .43f, .45f); M.rough = .85f; break;
    case M_LAMP: M.alb = V(.05f); M.emit = V(4.f, 3.7f, 3.2f); break;
  }
  return M;
}

V shadeSurface(V p, V rd, V n, int m, bool allowRefl, int depth);
V background(V rd) {
  if (SHOT == 'C') return V(0);
  return skyCol(rd);
}
// direct + ambient lighting
V lightSurface(V p, V rd, V n, const Mat &M) {
  V col = M.emit;
  V v = -rd;
  auto spec = [&](V L) { V h = unit(L + v); float a = max(.02f, M.rough * M.rough); float ndh = max(0.f, dot(n, h));
    float D = (a * a) / (PI * sq(ndh * ndh * (a * a - 1) + 1)); return D * M.spec * .25f; };
  if (SHOT != 'C') {
    float ndl = max(0.f, dot(n, SUN));
    float sh = ndl > 0 ? softShadow(p + n * .01f, SUN, 260.f, 14.f) : 0;
    col += (M.alb * (ndl / PI) + V(spec(SUN)) * ndl) * SUNCOL * sh * PI;
    float ao = ambientOcc(p, n, SHOT == 'A' ? 2.f : 1.6f);
    V skyAmb = SHOT == 'A' ? V(.32f, .38f, .48f) : V(.3f, .4f, .58f);
    V gndAmb = V(.12f, .1f, .07f);
    col += M.alb * mix(gndAmb, skyAmb, .5f + .5f * n.y) * ao;
    // bounce light from the sunlit ground
    col += M.alb * V(.09f, .07f, .05f) * sat(-n.y + .3f) * ao;
  } else {
    // spotlight over the table + a dim cool row of ceiling fills down the aisle
    V Ld = SPOT - p; float dist = len(Ld); V L = Ld / dist;
    float cone = smooth(SPOTCOS, SPOTCOS + .04f, dot(-L, SPOTDIR));
    if (cone > 0) { float ndl = max(0.f, dot(n, L)); float sh = ndl > 0 ? softShadow(p + n * .01f, L, dist - .3f, 10.f) : 0;
      col += (M.alb * (ndl / PI) + V(spec(L)) * ndl) * V(1.f, .9f, .75f) * (15.f / (dist * dist)) * cone * sh * PI; }
    for (int k = 1; k <= 4; k++) {
      V lp = V(0, 4.7f, -k * 6.f); V Lk = lp - p; float dk = len(Lk); Lk = Lk / dk;
      float ndl = max(0.f, dot(n, Lk));
      col += M.alb * ndl * V(.5f, .62f, .8f) * (1.6f / (dk * dk + 1.f));
    }
    float ao = ambientOcc(p, n, .9f);
    col += M.alb * V(.018f, .02f, .026f) * ao;
  }
  return col;
}
V shadeSurface(V p, V rd, V n, int m, bool allowRefl, int depth) {
  Mat M = material(m, p, n);
  V col = lightSurface(p, rd, n, M);
  // reflection bounce: wet runway / polished floor / glass / metal
  float F0 = M.wet > 0 ? .02f + .5f * M.wet : M.spec * .5f;
  if (allowRefl && depth == 0 && F0 > .03f) {
    V r = reflect(rd, n);
    if (M.wet > 0 && SHOT == 'A') { // ripple the puddles a little
      r = unit(r + V(.02f * (vnoise(p.x * 3, p.z * 3) - .5f), 0, .02f * (vnoise(p.z * 3 + 5, p.x * 3) - .5f)) * (1 - M.wet));
    }
    float fres = F0 + (1 - F0) * powf(1 - max(0.f, dot(n, -rd)), 5.f);
    Hit h = march(p + n * .02f, r, SHOT == 'C' ? 40.f : 600.f);
    V rc;
    if (h.m == M_NONE) { rc = background(r); rc = V(min(rc.x, 1.2f), min(rc.y, 1.2f), min(rc.z, 1.2f)); }
    else { V q = p + n * .02f + r * h.t; V nq = normal(q); rc = lightSurface(q, r, nq, material(h.m, q, nq)); }
    float blur = sat(M.rough * 1.5f);
    col = mix(col, rc, fres * (1 - blur * .7f));
  }
  return col;
}
// aerial perspective
V haze(V c, V rd, float t) {
  if (SHOT == 'C') return c;
  float k = 1 - expf(-t * (SHOT == 'A' ? .00045f : .0012f));
  V hz = mix(V(.62f, .68f, .76f), V(1.f, .9f, .75f), powf(max(0.f, dot(rd, SUN)), 8.f));
  return mix(c, hz, k);
}
// volumetric in-scattering from the spotlight (vault)
V spotScatter(V ro, V rd, float tmax, float jit) {
  V acc = V(0); const int N = 28; float stepL = min(tmax, 22.f) / N;
  for (int i = 0; i < N; i++) {
    float t = (i + jit) * stepL; V p = ro + rd * t;
    V Ld = SPOT - p; float dist = len(Ld); V L = Ld / dist;
    float cone = smooth(SPOTCOS - .01f, SPOTCOS + .05f, dot(-L, SPOTDIR)); if (cone <= 0) continue;
    float vis = softShadow(p, L, dist - .3f, 20.f);
    float dust = .55f + .9f * vnoise(p.x * 3 + T * .4f, p.y * 3 + p.z * 2 - T * .3f);
    float phase = .6f + .8f * powf(max(0.f, dot(rd, -L)), 3.f);
    acc += V(1.f, .88f, .7f) * (cone * vis * dust * phase * 2.2f / (dist * dist + .5f)) * stepL;
  }
  return acc * .5f;
}

// ------------------------------------------------------------------------ camera per shot
V camPos, camTgt; float fovY = 1.f;
void setupShot() {
  if (SHOT == 'A') {
    float z = 520 - 66 * T; planePos = V(4, max(3.9f, 3.9f + (z + 40) * .052f), z);
    planePitch = -.05f + .1f * smooth(-10, -40, z);          // flare: nose up near touchdown
    coverage = .46f - .16f * smooth(0, 8, T);                 // the clouds break
    SUN = unit(V(.16f, .23f, 1.f));
    camPos = V(-17, 1.3f, -130); camTgt = mix(planePos + V(0, 1, 0), V(4, 40, 400), .25f);
    fovY = .62f;
  } else if (SHOT == 'B') {
    coverage = .62f;
    SUN = unit(V(.55f, .78f, .3f));
    float e = smooth(0, 1, T / 8.f);
    // from the street below the curve, up toward the sixth-floor corner window (face -z, column 4, floor 5)
    V win = V(4 * 3.2f, 5 * FL + 2.15f, -BLD.z);
    camPos = mix(V(30, 1.7f, -58), V(19, 14.f, -36), e) + V(.15f * sinf(T * 1.3f), .1f * sinf(T * 1.7f + 1), 0);
    camTgt = mix(V(4, 12, 0), win + V(0, 0, -.5f), e);
    fovY = mix(.95f, .58f, e);
  } else {
    float e = smooth(0, 1, T / 8.f);
    camPos = mix(V(.35f, 1.75f, -19.f), V(.08f, 1.65f, -3.2f), e) + V(.02f * sinf(T * 1.1f), .015f * sinf(T * 1.6f), 0);
    camTgt = mix(V(0, 1.6f, 0), V(0, 1.15f, 0), e);
    fovY = .72f;
  }
}
V render(float px, float py, int W, int H, float jit) {
  V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
  float th = tanf(fovY * .5f), u = (2 * px / W - 1) * th * W / H, v = (1 - 2 * py / H) * th;
  V rd = unit(fwd + right * u + up * v), ro = camPos;
  Hit h = march(ro, rd, SHOT == 'C' ? 40.f : 3000.f);
  V col;
  if (h.m == M_NONE) col = background(rd);
  else { V p = ro + rd * h.t; V n = normal(p); col = shadeSurface(p, rd, n, h.m, true, 0); col = haze(col, rd, h.t); }
  if (SHOT == 'C') col += spotScatter(ro, rd, h.m == M_NONE ? 40.f : h.t, jit);
  return col;
}

// ------------------------------------------------------------------------ post: god rays, bloom, ACES, grain
V aces(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
void blur(vector<V> &img, int W, int H, int r) {
  vector<V> tmp(img.size());
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int xx = min(W - 1, max(0, x + k)); float g = expf(-k * k / (r * r * .5f)); s += img[y * W + xx] * g; w += g; } tmp[y * W + x] = s / w; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int yy = min(H - 1, max(0, y + k)); float g = expf(-k * k / (r * r * .5f)); s += tmp[yy * W + x] * g; w += g; } img[y * W + x] = s / w; }
}

int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "usage: shots <A|B|C> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  int SPP = getenv("SPP") ? atoi(getenv("SPP")) : 2;
  vector<V> img(W * H); vector<uint8_t> out(W * H * 3);
  for (int f = first; f < first + count; f++) {
    T = f / FPS; setupShot();
#pragma omp parallel for schedule(dynamic, 4)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      V c(0);
      for (int s = 0; s < SPP; s++) { float jx = hf(x, y, f * 7 + s), jy = hf(y, x, f * 13 + s + 3); c += render(x + jx, y + jy, W, H, hf(x * 3 + s, y, f)); }
      img[y * W + x] = c / (float)SPP;
    }
    // screen-space god rays from the sun (A, B): radial blur of the bright sky toward the sun's screen position
    if (SHOT != 'C' && !getenv("NORAYS")) {
      V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
      float th = tanf(fovY * .5f); float sz = dot(SUN, fwd);
      if (sz > .05f) {
        float sx = (dot(SUN, right) / sz) / (th * W / H), sy = (dot(SUN, up) / sz) / th;
        float cx = (sx + 1) * .5f * W, cy = (1 - sy) * .5f * H;
        vector<V> mask(W * H);
        for (int i = 0; i < W * H; i++) { V c = img[i]; float l = (c.x + c.y + c.z) / 3; mask[i] = l > 2.5f ? c * .25f : V(0); }
        vector<V> rays(W * H);
#pragma omp parallel for
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
          V s(0); float dx = (cx - x) / 48.f, dy = (cy - y) / 48.f, fx = x, fy = y, w = 1;
          for (int k = 0; k < 48; k++) { int ix = (int)fx, iy = (int)fy; if (ix >= 0 && iy >= 0 && ix < W && iy < H) s += mask[iy * W + ix] * w; w *= .965f; fx += dx; fy += dy; }
          rays[y * W + x] = s * (SHOT == 'A' ? .006f : .004f);
        }
        for (int i = 0; i < W * H; i++) img[i] += rays[i];
      }
    }
    // bloom
    vector<V> bright(W * H);
    for (int i = 0; i < W * H; i++) { V c = img[i]; float l = max(c.x, max(c.y, c.z)); bright[i] = l > 1.f ? c * ((l - 1.f) / l) : V(0); }
    if (getenv("NOBLOOM")) for (auto &b : bright) b = V(0);
    blur(bright, W, H, max(3, W / 60)); vector<V> wide = bright; blur(wide, W, H, max(6, W / 18));
    float EXP = SHOT == 'C' ? 1.5f : 1.f;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; V c = (img[i] + bright[i] * .35f + wide[i] * .25f) * EXP;
      float ux = (x + .5f) / W - .5f, uy = (y + .5f) / H - .5f; float vig = 1 - .55f * powf(ux * ux * 1.6f + uy * uy, 1.1f) * 1.6f;
      c = aces(c * max(.2f, vig) * .9f);
      V g = V(powf(c.x, 1 / 2.2f), powf(c.y, 1 / 2.2f), powf(c.z, 1 / 2.2f));
      float grain = (hf(x, y, f * 31) - .5f) * .035f;
      out[i * 3] = (uint8_t)(sat(g.x + grain) * 255); out[i * 3 + 1] = (uint8_t)(sat(g.y + grain) * 255); out[i * 3 + 2] = (uint8_t)(sat(g.z * .98f + grain) * 255);
    }
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "frame %d\n", f);
  }
}

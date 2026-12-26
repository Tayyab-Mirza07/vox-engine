// Stalin (FINAL HOURS 14) - code-made 3D shots, JFK/Hitler lighting pipeline. No people, symbols or lettering.
//   A  a two-storey country house in a snowy pine forest at night, one lit window, falling snow, slow push-in
//   B  a dark wood-panelled corridor, push-in to a closed door with warm light under it, a wall clock, a chair
//   C  a red brick fortress wall with swallowtail merlons and a pointed tower at night, lamps, snow, side track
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
int SHOT = 'A'; float T = 0;
enum { M_NONE, M_SNOW, M_WOODWALL, M_ROOF, M_WINDOW, M_PINE, M_TRUNK, M_FLOOR, M_RUNNER, M_PANEL, M_DOOR, M_DOORGAP, M_CLOCK, M_BRICK, M_TOWERROOF, M_LAMP };
struct Hit { float t; int m; };

// ======================================================================== A: country house in a snowy pine forest
float pine(V p, float h, int &m) {
  float trunk = sdCylY(p, h * .4f, .25f); m = M_TRUNK; float d = trunk;
  for (int k = 0; k < 4; k++) { float y0 = h * (.18f + k * .2f), r = h * (.32f - k * .065f), hh = h * .32f;
    V q = p - V(0, y0, 0); float rr = sqrtf(q.x * q.x + q.z * q.z);
    float cone = max((rr - r * (1 - q.y / hh)) * .75f, max(-q.y, q.y - hh));
    if (cone < d) { d = cone; m = M_PINE; } }
  return d;
}
float sceneA(V p, int &m) {
  float d = p.y - .25f * fbm(p.x * .08f, p.z * .08f, 3); m = M_SNOW;
  // house: two storeys, low pitched roof, porch
  V q = p - V(0, 0, 0);
  float body = sdBox(q - V(0, 3.2f, 0), V(9, 3.2f, 6)); if (body < d) { d = body; m = M_WOODWALL; }
  float wing = sdBox(q - V(-6, 5.f, 0), V(4, 1.6f, 5)); if (wing < d) { d = wing; m = M_WOODWALL; }
  { V r = q - V(0, 6.4f, 0); float roof = max(sdBox(r, V(9.6f, 2.f, 6.6f)), (fabsf(r.z) * .5f + r.y - 1.3f)); roof = max(roof, -r.y);
    if (roof < d) { d = roof; m = M_ROOF; } }
  // windows: recesses on the front face (z = -6)
  if (fabsf(q.z + 6) < .6f) for (int s = 0; s < 2; s++) {
    float cx = q.x - 3.f * floorf(q.x / 3.f + .5f);
    if (fabsf(q.x) < 8) { float hole = sdBox(V(cx, q.y - (1.9f + s * 3.2f), q.z + 6), V(.75f, 1.f, .3f)); if (-hole > d) { d = -hole; m = M_WINDOW; } } }
  // forest
  for (int i = 0; i < 1; i++) {
    float cell = 7.f; float gx = floorf(p.x / cell), gz = floorf(p.z / cell);
    for (int ox = 0; ox <= 1; ox++) for (int oz = 0; oz <= 1; oz++) {
      float ax = gx + ox - (p.x / cell - gx < .5f ? 1 : 0), az = gz + oz - (p.z / cell - gz < .5f ? 1 : 0);
      V c = V((ax + .5f + (hf((int)ax, (int)az) - .5f) * .7f) * cell, 0, (az + .5f + (hf((int)az, (int)ax, 3) - .5f) * .7f) * cell);
      if (fabsf(c.x) < 15 && c.z > -62 && c.z < 10) continue;       // clearing in front of the house
      if (c.z < -60 && fabsf(c.x) < 6) continue;
      int mm; float tr = pine(p - c, 11 + 7 * hf((int)ax, (int)az, 9), mm); if (tr < d) { d = tr; m = mm; } }
  }
  return d;
}
// ======================================================================== B: dark corridor to a closed door
float sceneB(V p, int &m) {
  float d = p.y; m = M_FLOOR;
  if (fabsf(p.x) < .8f && p.y < .02f) m = M_RUNNER;
  float ceil_ = 3.4f - p.y; if (ceil_ < d) { d = ceil_; m = M_PANEL; }
  float side = 1.6f - fabsf(p.x); if (side < d) { d = side; m = M_PANEL; }
  // door frame at z = 0 (end wall), door slightly recessed, a light gap underneath
  float wallEnd = -p.z; if (wallEnd < d) { d = wallEnd; m = M_PANEL; }
  { float rec = sdBox(p - V(0, 1.15f, 0), V(.64f, 1.15f, .06f)); if (-rec > d) { d = -rec; m = M_DOOR; } }
  { float gap = sdBox(p - V(0, .02f, 0), V(.6f, .022f, .08f)); if (-gap > d) { d = -gap; m = M_DOORGAP; } }
  // wall clock on the left
  { float ck = sdCylY(rotZ(p - V(-1.6f, 2.35f, -3.5f), PI * .5f), .08f, .26f); if (ck < d) { d = ck; m = M_CLOCK; } }
  // a chair against the right wall
  { float seat = sdBox(p - V(1.3f, .45f, -4.6f), V(.22f, .03f, .22f)); float back = sdBox(p - V(1.5f, .8f, -4.6f), V(.03f, .35f, .22f));
    float legs = 1e9f; for (int a = -1; a <= 1; a += 2) for (int b = -1; b <= 1; b += 2) legs = min(legs, sdBox(p - V(1.3f + a * .19f, .22f, -4.6f + b * .19f), V(.02f, .22f, .02f)));
    float ch = min(seat, min(back, legs)); if (ch < d) { d = ch; m = M_DOOR; } }
  return d;
}
// ======================================================================== C: red brick fortress wall at night, snow
float merlons(V p) { // swallowtail merlons along x on top of the wall
  float cx = p.x - 2.4f * floorf(p.x / 2.4f + .5f); V q = V(cx, p.y - 12.9f, p.z);
  float b = sdBox(q, V(.75f, .9f, .9f)); float notch = sdBox(V(cx, q.y - .95f, q.z), V(.15f, .55f, 1.2f));
  return max(b, -notch);
}
float sceneC(V p, int &m) {
  float d = p.y - .15f * fbm(p.x * .1f, p.z * .1f, 3); m = M_SNOW;
  float wall = sdBox(p - V(0, 6, 0), V(400, 6, 1.6f)); if (wall < d) { d = wall; m = M_BRICK; }
  float mer = merlons(p); if (mer < d) { d = mer; m = M_BRICK; }
  // towers every 70 m: square shaft, upper stage, pointed roof
  float tx = p.x - 70.f * floorf(p.x / 70.f + .5f); V q = V(tx, p.y, p.z + .5f);
  float sh = sdBox(q - V(0, 10, 0), V(5, 10, 5)); if (sh < d) { d = sh; m = M_BRICK; }
  float st = sdBox(q - V(0, 22, 0), V(3.4f, 2.5f, 3.4f)); if (st < d) { d = st; m = M_BRICK; }
  { V r = q - V(0, 24.5f, 0); float rr = max(fabsf(r.x), fabsf(r.z)); float cone = max(rr - 3.6f * (1 - r.y / 13.f), max(-r.y, r.y - 13.f)); if (cone * .7f < d) { d = cone * .7f; m = M_TOWERROOF; } }
  // lamp posts along the square
  float lx = p.x - 18.f * floorf(p.x / 18.f + .5f); V l = V(lx, p.y, p.z + 9);
  float post = sdCylY(l, 4.2f, .09f); if (post < d) { d = post; m = M_TOWERROOF; }
  float lamp = len(l - V(0, 4.4f, 0)) - .28f; if (lamp < d) { d = lamp; m = M_LAMP; }
  return d;
}
float scene(V p, int &m) { return SHOT == 'A' ? sceneA(p, m) : SHOT == 'B' ? sceneB(p, m) : sceneC(p, m); }
float sceneD(V p) { int m; return scene(p, m); }

Hit march(V ro, V rd, float tmax) {
  float t = .02f;
  for (int i = 0; i < 240 && t < tmax; i++) { int m; float d = scene(ro + rd * t, m); if (d < .0015f * t + .002f) return {t, m}; t += d * .85f; }
  return {1e9f, M_NONE};
}
V normal(V p) { const float e = .004f; return unit(V(sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) + sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) + sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e))) * .25f); }
float softShadow(V p, V L, float tmax, float k) {
  float res = 1, t = .05f;
  for (int i = 0; i < 64 && t < tmax; i++) { float h = sceneD(p + L * t); if (h < .001f) return 0; res = min(res, k * h / t); t += min(max(h, .02f), 4.f); }
  return sat(res);
}
float ambientOcc(V p, V n, float scale) { float o = 0, w = 1; for (int i = 1; i <= 5; i++) { float h = scale * i * .12f; o += w * (h - sceneD(p + n * h)); w *= .7f; } return sat(1 - 1.6f * o / scale); }

V MOON = unit(V(.45f, .5f, -.6f));
struct Mat { V alb; float rough; float spec; V emit; };
Mat material(int m, V p) {
  Mat M{V(.5f), .8f, .04f, V(0)};
  switch (m) {
    case M_SNOW: { float g = .75f + .2f * fbm(p.x * .5f, p.z * .5f, 3); M.alb = V(g, g, g * 1.04f); M.rough = .6f; M.spec = .06f; break; }
    case M_WOODWALL: { float pl = fmodf(fabsf(p.y), .35f) < .03f ? .6f : 1.f; M.alb = V(.16f, .2f, .13f) * pl * (.8f + .4f * fbm(p.x * 2, p.y * 6, 3)); break; }
    case M_ROOF: { float sn = smooth(-.3f, .4f, p.y - 6.6f); M.alb = mix(V(.12f, .14f, .12f), V(.85f), sn); M.rough = .7f; break; }
    case M_WINDOW: { M.alb = V(.02f); bool lit = (p.x > 1.5f && p.x < 4.5f && p.y < 3.2f);      // one lit room, ground floor
      M.emit = lit ? V(2.4f, 1.5f, .6f) : V(.015f, .02f, .03f); M.spec = .3f; M.rough = .1f; break; }
    case M_PINE: { float sn = smooth(.2f, .9f, fbm(p.x * 1.3f, p.y * 2.f + p.z, 3) + .25f); M.alb = mix(V(.02f, .05f, .03f), V(.7f, .72f, .75f), sn * .55f); M.rough = .9f; break; }
    case M_TRUNK: M.alb = V(.06f, .04f, .03f); break;
    case M_FLOOR: { float pl = fmodf(fabsf(p.x) + 10, .18f) < .01f ? .5f : 1.f; M.alb = V(.16f, .08f, .04f) * pl; M.rough = .35f; M.spec = .2f; break; }
    case M_RUNNER: { float st = fabsf(fabsf(p.x) - .65f) < .05f ? 1.f : 0.f; M.alb = mix(V(.22f, .03f, .03f), V(.5f, .4f, .15f), st); M.rough = .9f; break; }
    case M_PANEL: { float pl = (fmodf(fabsf(p.z) + 10, 1.2f) < .04f || fabsf(p.y - 1.1f) < .03f) ? .55f : 1.f; M.alb = V(.2f, .12f, .07f) * pl; M.rough = .45f; M.spec = .12f; break; }
    case M_DOOR: { float pn = (fabsf(fabsf(p.x) - .3f) < .03f || fabsf(fabsf(p.y - 1.15f) - .5f) < .03f) ? .6f : 1.f; M.alb = V(.17f, .09f, .05f) * pn; M.rough = .35f; M.spec = .15f; break; }
    case M_DOORGAP: M.alb = V(0); M.emit = V(4.f, 2.8f, 1.3f); break;
    case M_CLOCK: { V q = p - V(-1.6f, 2.35f, -3.5f); float r = sqrtf(q.y * q.y + q.z * q.z); M.alb = r < .22f ? V(.75f, .7f, .6f) : V(.1f, .07f, .04f);
      float a1 = atan2f(q.z, q.y); if (r < .2f && (fabsf(sinf(a1 - 3.6f)) * r < .012f && cosf(a1 - 3.6f) > 0)) M.alb = V(.02f);
      if (r < .14f && (fabsf(sinf(a1 - .9f)) * r < .014f && cosf(a1 - .9f) > 0)) M.alb = V(.02f); M.spec = .2f; M.rough = .3f; break; }
    case M_BRICK: { float by = fmodf(fabsf(p.y), .3f), off = fmodf(floorf(p.y / .3f), 2.f) * .3f; float bx = fmodf(fabsf(p.x + off) + fabsf(p.z), .6f);
      float mort = (by < .03f || bx < .03f) ? .8f : 1.f; auto band = [&](float y0) { return fabsf(p.y - y0) < .06f; };
      float sn = (band(12.f) || band(13.8f) || band(20.f) || band(24.5f) || p.y < .35f) ? 1.f : 0.f;
      M.alb = mix(V(.42f, .1f, .07f) * mort * (.85f + .3f * fbm(p.x * .2f, p.y * .2f, 3)), V(.8f), sn); M.rough = .85f; break; }
    case M_TOWERROOF: M.alb = V(.08f, .12f, .1f); M.rough = .4f; M.spec = .15f; break;
    case M_LAMP: M.alb = V(0); M.emit = V(4.f, 2.8f, 1.3f); break;
  }
  return M;
}
V lampPos(V p) { float lx = 18.f * floorf(p.x / 18.f + .5f); return V(lx, 4.4f, -9); }
V lightSurface(V p, V rd, V n, const Mat &M) {
  V col = M.emit; V v = -rd;
  auto spec = [&](V L) { V h = unit(L + v); float a = max(.02f, M.rough * M.rough); float ndh = max(0.f, dot(n, h));
    float D = (a * a) / (PI * sq(ndh * ndh * (a * a - 1) + 1)); return D * M.spec * .25f; };
  auto point = [&](V lp, V c, float power, float shk) { V Ld = lp - p; float dist = len(Ld); V L = Ld / dist; float ndl = max(0.f, dot(n, L)); if (ndl <= 0) return;
    float sh = shk > 0 ? softShadow(p + n * .02f, L, dist - .3f, shk) : 1.f; col += (M.alb * (ndl / PI) + V(spec(L)) * ndl) * c * (power / (dist * dist + .5f)) * sh * PI; };
  if (SHOT == 'A') {
    float ndl = max(0.f, dot(n, MOON)); float sh = ndl > 0 ? softShadow(p + n * .02f, MOON, 200.f, 10.f) : 0;
    col += (M.alb * (ndl / PI) + V(spec(MOON)) * ndl) * V(.45f, .55f, .9f) * .5f * sh * PI;
    point(V(3, 1.9f, -7.2f), V(1.f, .62f, .28f), 26.f, 8.f);
    col += M.alb * mix(V(.01f, .012f, .02f), V(.05f, .06f, .1f), .5f + .5f * n.y) * ambientOcc(p, n, 2.f);
  } else if (SHOT == 'B') {
    point(V(0, .08f, .25f), V(1.f, .7f, .35f), 1.6f, 12.f);
    point(V(0, 3.1f, -6.f), V(.9f, .75f, .55f), 1.6f, 0); point(V(0, 3.1f, -11.f), V(.9f, .75f, .55f), 1.4f, 0);
    col += M.alb * V(.03f, .028f, .03f) * ambientOcc(p, n, .5f);
  } else {
    float ndl = max(0.f, dot(n, MOON)); float sh = ndl > 0 ? softShadow(p + n * .02f, MOON, 200.f, 10.f) : 0;
    col += (M.alb * (ndl / PI) + V(spec(MOON)) * ndl) * V(.4f, .5f, .85f) * .3f * sh * PI;
    V lp = lampPos(p); point(lp, V(1.f, .7f, .35f), 22.f, 6.f); point(lp + V(18, 0, 0), V(1.f, .7f, .35f), 22.f, 0); point(lp - V(18, 0, 0), V(1.f, .7f, .35f), 22.f, 0);
    // warm floodlight wash on the wall from below
    if (p.z < -1.4f && p.y > .3f) col += M.alb * V(1.f, .55f, .3f) * .5f * expf(-p.y * .12f) * max(0.f, -n.z);
    col += M.alb * mix(V(.01f, .01f, .015f), V(.04f, .05f, .08f), .5f + .5f * n.y) * ambientOcc(p, n, 1.5f);
  }
  return col;
}
V background(V rd) {
  if (SHOT == 'B') return V(0);
  float y = max(rd.y, 0.f); V c = mix(V(.05f, .06f, .09f), V(.008f, .012f, .03f), powf(y, .5f));
  float h = hf((int)floorf(rd.x * 900), (int)floorf(rd.y * 900)); if (h > .998f && rd.y > .12f) c += V(.5f) * (h - .998f) * 500;
  float md = dot(rd, MOON); c += V(.6f, .7f, 1.f) * (smooth(.9995f, .9998f, md) * 3.f + powf(max(0.f, md), 200.f) * .25f);
  return c;
}
V doorScatter(V ro, V rd, float tmax, float jit) {   // dusty glow spilling from the gap under the door
  V acc(0); const int N = 24; float st = min(tmax, 12.f) / N;
  for (int i = 0; i < N; i++) { V p = ro + rd * ((i + jit) * st); V d = p - V(0, .03f, .2f); float r2 = dot(d, d);
    acc += V(1.f, .65f, .3f) * (expf(-p.y * 3.f) * .9f / (r2 * 2.f + .2f)) * (.6f + .8f * vnoise(p.x * 3 + T * .2f, p.z * 3 + p.y * 2)) * st; }
  return acc * .08f;
}
V camPos, camTgt; float fovY = 1.f;
void setupShot() {
  float e = smooth(0, 1, T / 9.f);
  if (SHOT == 'A') { camPos = mix(V(-14, 3.2f, -44), V(-4, 2.6f, -26), e); camTgt = mix(V(1, 4.f, 0), V(2.5f, 3.f, -6), e); fovY = .8f; }
  else if (SHOT == 'B') { camPos = mix(V(.25f, 1.55f, -9.5f), V(.05f, 1.15f, -3.8f), e) + V(.01f * sinf(T * 1.3f), .008f * sinf(T * 1.9f), 0); camTgt = mix(V(0, 1.2f, 0), V(0, .5f, 0), e); fovY = .85f; }
  else { camPos = V(-46 + 16 * e, 2.6f, -62); camTgt = V(-20 + 16 * e, 13.f, 0); fovY = .8f; }
}
V render(float px, float py, int W, int H, float jit) {
  V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
  float th = tanf(fovY * .5f), u = (2 * px / W - 1) * th * W / H, v = (1 - 2 * py / H) * th;
  V rd = unit(fwd + right * u + up * v), ro = camPos;
  float tmax = SHOT == 'B' ? 30.f : 600.f;
  Hit h = march(ro, rd, tmax);
  V col;
  if (h.m == M_NONE) col = background(rd);
  else {
    V p = ro + rd * h.t; V n = normal(p); Mat M = material(h.m, p); col = lightSurface(p, rd, n, M);
    if (M.spec > .1f) { V r = reflect(rd, n); Hit h2 = march(p + n * .03f, r, SHOT == 'B' ? 20.f : 100.f);
      V rc = h2.m == M_NONE ? background(r) : [&] { V q = p + n * .03f + r * h2.t; V nq = normal(q); return lightSurface(q, r, nq, material(h2.m, q)); }();
      float fres = .04f + .96f * powf(1 - max(0.f, dot(n, -rd)), 5.f); col = mix(col, rc, min(.3f, fres + M.spec * .4f)); }
    if (SHOT != 'B') col = mix(col, V(.03f, .035f, .05f), 1 - expf(-h.t * (SHOT == 'A' ? .012f : .006f)));
  }
  if (SHOT == 'B') col += doorScatter(ro, rd, h.m == M_NONE ? 30.f : h.t, jit);
  return col;
}
V aces(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
void blur(vector<V> &img, int W, int H, int r) {
  vector<V> tmp(img.size());
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int xx = min(W - 1, max(0, x + k)); float g = expf(-k * k / (r * r * .5f)); s += img[y * W + xx] * g; w += g; } tmp[y * W + x] = s / w; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int yy = min(H - 1, max(0, y + k)); float g = expf(-k * k / (r * r * .5f)); s += tmp[yy * W + x] * g; w += g; } img[y * W + x] = s / w; }
}
// falling snow in screen space: three depth layers of soft flakes
float snowAt(float x, float y, int W, int H) {
  float s = 0;
  for (int L = 0; L < 3; L++) { float sc = (18.f + L * 14.f) * W / 540.f, sp = (60.f - L * 15.f) * W / 540.f;
    float yy = y - T * sp * 1.6f, xx = x + sinf(T * .7f + L) * 12 * W / 540.f + yy * .08f; int cx = (int)floorf(xx / sc), cy = (int)floorf(yy / sc);
    float fx = (cx + .2f + .6f * hf(cx, cy, L)) * sc, fy = (cy + .2f + .6f * hf(cy, cx, L + 5)) * sc; if (hf(cx, cy, L + 9) > .22f) continue;
    float r = (2.2f - L * .5f) * W / 540.f; float dd = sq(xx - fx) + sq(yy - fy); s += expf(-dd / (r * r)) * (1.f - L * .25f); }
  return s;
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
    vector<V> bright(W * H);
    for (int i = 0; i < W * H; i++) { V c = img[i]; float l = max(c.x, max(c.y, c.z)); bright[i] = l > 1.f ? c * ((l - 1.f) / l) : V(0); }
    blur(bright, W, H, max(3, W / 60)); vector<V> wide = bright; blur(wide, W, H, max(6, W / 18));
    float EXP = SHOT == 'B' ? 1.6f : 1.3f;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; V c = (img[i] + bright[i] * .4f + wide[i] * .35f) * EXP;
      if (SHOT != 'B') c += V(.75f, .8f, .9f) * min(1.f, snowAt(x, y, W, H)) * .22f;
      float ux = (x + .5f) / W - .5f, uy = (y + .5f) / H - .5f; float vig = 1 - .55f * powf(ux * ux * 1.6f + uy * uy, 1.1f) * 1.6f;
      c = aces(c * max(.2f, vig) * .9f);
      V g = V(powf(c.x, 1 / 2.2f), powf(c.y, 1 / 2.2f), powf(c.z, 1 / 2.2f));
      float grain = (hf(x, y, f * 31) - .5f) * .04f;
      out[i * 3] = (uint8_t)(sat(g.x + grain) * 255); out[i * 3 + 1] = (uint8_t)(sat(g.y + grain) * 255); out[i * 3 + 2] = (uint8_t)(sat(g.z + grain) * 255);
    }
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "frame %d\n", f);
  }
}

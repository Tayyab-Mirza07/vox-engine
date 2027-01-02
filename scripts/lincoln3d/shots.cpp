// Lincoln (FINAL HOURS 15) - code-made 3D shots, JFK/Stalin lighting pipeline. No people, symbols or lettering.
//   A  a narrow gaslit theatre passage behind a private box: the box door ajar with stage light spilling out,
//      an EMPTY wooden chair beside it (the guard's post), slow push-in
//   B  a generic 1860s theatre seen from the dark stalls: footlit stage, proscenium arch, a draped private box
//      high on the right with red/white/blue bunting, gas chandelier, slow drift
// Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run:   [SPP=n] ./shots <A|B> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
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
enum { M_NONE, M_FLOOR, M_CARPET, M_PAPER, M_WAINSCOT, M_DOOR, M_GLOW, M_CHAIR, M_FLAME, M_BRASS, M_STAGE, M_CURTAIN, M_FOOT, M_WALLDARK, M_SEAT, M_GILT, M_BUNT, M_BACKDROP };
struct Hit { float t; int m; };
inline void U(float &d, int &m, float nd, int nm) { if (nd < d) { d = nd; m = nm; } }

// ======================================================================== A: passage behind the box, empty chair
// passage along -z, 1.5 m wide, box door in the right wall at z = 0
float chair(V p) {
  float seat = sdBox(p - V(0, .46f, 0), V(.21f, .025f, .2f));
  float back = sdBox(p - V(-.19f, .85f, 0), V(.02f, .36f, .19f));
  float rail = sdBox(p - V(-.19f, 1.17f, 0), V(.03f, .04f, .22f));
  float legs = 1e9f; for (int a = -1; a <= 1; a += 2) for (int b = -1; b <= 1; b += 2) legs = min(legs, sdCylY(p - V(a * .18f, 0, b * .17f), .45f, .018f));
  return min(min(seat, back), min(rail, legs));
}
float sceneA(V p, int &m) {
  float d = p.y; m = M_FLOOR;
  if (fabsf(p.x) < .55f && p.y < .02f) m = M_CARPET;
  U(d, m, 3.2f - p.y, M_WALLDARK);
  U(d, m, .75f + p.x, p.y < 1.f ? M_WAINSCOT : M_PAPER);          // left wall
  float rw = .75f - p.x;                                              // right wall with the box door opening
  float open = sdBox(p - V(.75f, 1.05f, 0), V(.2f, 1.05f, .45f));
  rw = max(rw, -open); U(d, m, rw, p.y < 1.f ? M_WAINSCOT : M_PAPER);
  U(d, m, sdBox(p - V(.9f, 1.05f, 0), V(.05f, 1.06f, .46f)), M_GLOW); // light beyond the doorway
  // door swung into the passage ~35 degrees, hinged at the far edge
  { V q = rotY(p - V(.75f, 0, -.45f), -.6f); U(d, m, sdBox(q - V(-.02f, 1.05f, .45f), V(.025f, 1.04f, .44f)), M_DOOR);
    U(d, m, len(q - V(-.07f, 1.0f, .78f)) - .03f, M_BRASS); }
  // the empty chair, against the right wall just before the door
  U(d, m, chair(rotY(p - V(.45f, 0, -1.25f), PI)), M_CHAIR);
  // gas sconces on the left wall
  for (int k = 0; k < 3; k++) { V s = p - V(-.7f, 1.95f, -1.f - 3.5f * k);
    U(d, m, sdSeg(s, V(0, 0, 0), V(.16f, 0, 0), .015f), M_BRASS);
    U(d, m, len((s - V(.17f, .07f, 0)) * V(1.f, .55f, 1.f)) - .03f, M_FLAME); }
  U(d, m, -p.z - 0.f + 1e9f, M_PAPER);
  U(d, m, p.z + 14.f, M_PAPER);  // far end
  return d;
}
// ======================================================================== B: the theatre from the stalls
float sceneB(V p, int &m) {
  float d = p.y + .0f; m = M_FLOOR;
  // stage: platform z in [14, 22], top at 1.1, width 14
  U(d, m, sdBox(p - V(0, .55f, 18), V(7.f, .55f, 4.f)), M_STAGE);
  U(d, m, sdBox(p - V(0, 1.12f, 14.05f), V(6.8f, .05f, .06f)), M_FOOT);           // footlight trough
  U(d, m, 22.5f - p.z, M_BACKDROP);
  // proscenium: thick wall at z = 14 with an arch opening 12 x 8
  { float wall = fabsf(p.z - 13.6f) - .4f; float hole = sdBox(p - V(0, 5.f, 13.6f), V(6.2f, 3.9f, 1.f)); float top = len(V(p.x * .55f, p.y - 7.4f, 0)) - 3.45f;
    hole = min(hole, max(top, fabsf(p.z - 13.6f) - 1.f)); U(d, m, max(wall, -hole), M_GILT); }
  // side curtains in the arch
  for (int s = -1; s <= 1; s += 2) { V c = p - V(s * 5.4f, 5.f, 13.1f); float fold = .12f * sinf(c.x * 9.f + c.y * .3f);
    U(d, m, sdBox(c, V(.9f, 4.2f, .12f)) + fold * .5f, M_CURTAIN); }
  { V c = p - V(0, 9.3f, 13.1f); U(d, m, sdBox(c, V(6.4f, .8f, .12f)) + .08f * sinf(c.x * 6.f), M_CURTAIN); }
  // side walls with tiers
  U(d, m, 9.f - fabsf(p.x), M_WALLDARK);
  U(d, m, 16.f - p.y, M_WALLDARK);
  // private box high on the right, just in front of the arch: balcony front with bunting
  { V b = p - V(7.3f, 4.6f, 11.8f); U(d, m, sdBox(b, V(1.f, .55f, 1.3f)), M_GILT);
    float sw = sdBox(b - V(-1.02f, -.05f, 0), V(.06f, .45f, 1.25f)) - .04f * sinf(b.z * 5.f); U(d, m, sw, M_BUNT);
    for (int k = -1; k <= 1; k += 2) U(d, m, sdBox(b - V(-.95f, 1.5f, k * 1.15f), V(.08f, 1.1f, .22f)) + .03f * sinf(b.y * 8.f), M_CURTAIN);
    U(d, m, sdBox(b - V(-.95f, 2.55f, 0), V(.1f, .18f, 1.35f)) + .03f * sinf(b.z * 9.f), M_CURTAIN); }
  { V b = p - V(-7.3f, 4.6f, 11.8f); U(d, m, sdBox(b, V(1.f, .55f, 1.3f)), M_GILT); }
  // dress circle front along the sides
  for (int s = -1; s <= 1; s += 2) U(d, m, sdBox(p - V(s * 8.4f, 3.9f, 2.f), V(.5f, .45f, 8.5f)), M_GILT);
  // rows of seats in the stalls
  if (p.z < 12.f && p.z > -8.f && fabsf(p.x) < 6.5f) { float rz = fmodf(p.z + 80.f, 1.1f) - .55f;
    U(d, m, sdBox(V(p.x, p.y - .45f, rz), V(6.3f, .45f, .22f)), M_SEAT); }
  // gas chandelier
  { V c = p - V(0, 11.5f, 4.f); U(d, m, sdSeg(c, V(0, 0, 0), V(0, 4.5f, 0), .03f), M_BRASS);
    float ring = len(V(sqrtf(c.x * c.x + c.z * c.z) - 1.3f, c.y, 0)) - .05f; U(d, m, ring, M_BRASS);
    for (int k = 0; k < 10; k++) { float a = k * PI * .2f; U(d, m, len(c - V(1.3f * cosf(a), .14f, 1.3f * sinf(a))) - .07f, M_FLAME); } }
  return d;
}
float scene(V p, int &m) { return SHOT == 'A' ? sceneA(p, m) : sceneB(p, m); }
float sceneD(V p) { int m; return scene(p, m); }

Hit march(V ro, V rd, float tmax) {
  float t = .02f;
  for (int i = 0; i < 260 && t < tmax; i++) { int m; float d = scene(ro + rd * t, m); if (d < .0015f * t + .002f) return {t, m}; t += d * .85f; }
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

float flick(float ph) { return .88f + .07f * sinf(T * 9.f + ph) + .05f * sinf(T * 23.f + ph * 2.f); }
struct Mat { V alb; float rough; float spec; V emit; };
Mat material(int m, V p) {
  Mat M{V(.5f), .8f, .04f, V(0)};
  switch (m) {
    case M_FLOOR: { float pl = fmodf(fabsf(p.z) + 10, .16f) < .01f ? .55f : 1.f; M.alb = V(.15f, .08f, .04f) * pl * (.85f + .3f * fbm(p.x * 4, p.z * .5f, 3)); M.rough = .4f; M.spec = .18f; break; }
    case M_CARPET: { float pat = (fmodf(fabsf(p.z) + 10, .5f) < .25f) ^ (fmodf(fabsf(p.x) + 10, .5f) < .25f) ? 1.f : .8f; float edge = fabsf(fabsf(p.x) - .48f) < .04f ? 1.f : 0.f;
      M.alb = mix(V(.2f, .04f, .03f) * pat, V(.45f, .33f, .12f), edge); M.rough = .95f; break; }
    case M_PAPER: { float st = .85f + .15f * sinf(p.z * 22.f) * sinf(p.y * 18.f); M.alb = V(.32f, .22f, .14f) * st * (.85f + .3f * fbm(p.z * 2, p.y * 2, 3)); M.rough = .8f; break; }
    case M_WAINSCOT: { float pn = (fmodf(fabsf(p.z) + 10, .9f) < .04f || fabsf(p.y - .95f) < .04f) ? .55f : 1.f; M.alb = V(.17f, .09f, .05f) * pn; M.rough = .35f; M.spec = .15f; break; }
    case M_DOOR: { float pn = (fabsf(fmodf(fabsf(p.y) + 10, .7f) - .35f) < .03f) ? .6f : 1.f; M.alb = V(.2f, .11f, .06f) * pn; M.rough = .35f; M.spec = .15f; break; }
    case M_GLOW: M.alb = V(0); M.emit = V(3.2f, 2.2f, 1.05f); break;
    case M_CHAIR: { float gr = .8f + .4f * fbm(p.y * 14, p.x * 3 + p.z * 3, 3); M.alb = V(.22f, .12f, .06f) * gr; M.rough = .4f; M.spec = .12f; break; }
    case M_FLAME: M.alb = V(0); M.emit = V(6.f, 3.6f, 1.4f) * flick(p.z * 3.f + p.x); break;
    case M_BRASS: M.alb = V(.55f, .4f, .16f); M.rough = .25f; M.spec = .5f; break;
    case M_STAGE: { float pl = fmodf(fabsf(p.x) + 10, .22f) < .012f ? .6f : 1.f; M.alb = V(.25f, .15f, .08f) * pl; M.rough = .4f; M.spec = .15f; break; }
    case M_CURTAIN: { float f = .75f + .25f * sinf(p.x * 9.f); M.alb = V(.38f, .04f, .04f) * f; M.rough = .9f; break; }
    case M_FOOT: M.alb = V(0); M.emit = V(5.f, 3.4f, 1.5f) * flick(p.x); break;
    case M_WALLDARK: { M.alb = V(.12f, .07f, .05f) * (.8f + .4f * fbm(p.y * .8f, p.z * .8f + p.x, 3)); M.rough = .8f; break; }
    case M_SEAT: { M.alb = V(.25f, .05f, .04f); M.rough = .9f; break; }
    case M_GILT: { float b = fabsf(sinf(p.y * 7.f)) > .9f ? 1.2f : 1.f; M.alb = V(.55f, .42f, .2f) * b; M.rough = .35f; M.spec = .35f; break; }
    case M_BUNT: { float y = p.y - 4.6f; float band = y > .15f ? 2 : y > -.15f ? 1 : 0;   // blue / white / red bands, plain, no stars or lettering
      M.alb = band == 2 ? V(.05f, .08f, .3f) : band == 1 ? V(.7f, .68f, .62f) : V(.45f, .05f, .05f); M.rough = .9f; break; }
    case M_BACKDROP: { float h = fbm(p.x * .35f, p.y * .35f, 4); float hill = p.y < 3.2f + 1.2f * sinf(p.x * .5f) ? 1.f : 0.f;   // painted garden scene, no figures
      M.alb = mix(mix(V(.1f, .14f, .16f), V(.22f, .2f, .14f), h), V(.06f, .1f, .05f) * (.7f + .6f * h), hill); M.rough = .95f; break; }
  }
  return M;
}
V lightSurface(V p, V rd, V n, const Mat &M) {
  V col = M.emit; V v = -rd;
  auto spec = [&](V L) { V h = unit(L + v); float a = max(.02f, M.rough * M.rough); float ndh = max(0.f, dot(n, h));
    float D = (a * a) / (PI * sq(ndh * ndh * (a * a - 1) + 1)); return D * M.spec * .25f; };
  auto point = [&](V lp, V c, float power, float shk) { V Ld = lp - p; float dist = len(Ld); V L = Ld / dist; float ndl = max(0.f, dot(n, L)); if (ndl <= 0) return;
    float sh = shk > 0 ? softShadow(p + n * .02f, L, dist - .1f, shk) : 1.f; col += (M.alb * (ndl / PI) + V(spec(L)) * ndl) * c * (power / (dist * dist + .3f)) * sh * PI; };
  if (SHOT == 'A') {
    point(V(.6f, 1.2f, 0), V(1.f, .72f, .38f), 1.5f, 10.f);                     // spill from the open box door
    for (int k = 0; k < 3; k++) point(V(-.5f, 2.f, -1.f - 3.5f * k), V(1.f, .68f, .32f), .55f * flick(k * 1.7f), k == 0 ? 8.f : 0);
    col += M.alb * V(.02f, .018f, .02f) * ambientOcc(p, n, .5f);
  } else {
    // footlights wash the stage and the arch; chandelier lights the house dimly
    point(V(0, 1.3f, 13.6f), V(1.f, .72f, .38f), 9.f * flick(1.f), 6.f);
    point(V(-4, 1.3f, 13.6f), V(1.f, .72f, .38f), 6.f * flick(2.f), 0); point(V(4, 1.3f, 13.6f), V(1.f, .72f, .38f), 6.f * flick(3.f), 0);
    point(V(0, 11.3f, 4.f), V(1.f, .7f, .35f), 4.f * flick(.5f), 8.f);
    point(V(0, 6.f, 17.f), V(1.f, .8f, .55f), 7.f, 6.f);   // stage lamp
    point(V(6.f, 5.6f, 11.8f), V(1.f, .7f, .35f), 1.2f, 0);                    // a lamp inside the private box
    col += M.alb * V(.015f, .013f, .015f) * ambientOcc(p, n, 1.f);
  }
  return col;
}
V haze(V ro, V rd, float tmax, float jit) {   // dusty air lit by the lights
  V acc(0); const int N = 22; float st = min(tmax, SHOT == 'A' ? 10.f : 30.f) / N;
  for (int i = 0; i < N; i++) { V p = ro + rd * ((i + jit) * st); float n = .6f + .8f * vnoise(p.x * 2 + T * .15f, p.z * 2 + p.y * 1.5f);
    if (SHOT == 'A') { V d = p - V(.7f, 1.1f, 0); acc += V(1.f, .7f, .35f) * (1.f / (dot(d, d) * 3.f + .25f)) * n * st; }
    else { V d = p - V(0, 1.4f, 13.8f); V c = p - V(0, 11.3f, 4.f); acc += V(1.f, .72f, .38f) * (2.2f / (dot(d, d) * .08f + 1.f) + .6f / (dot(c, c) * .2f + 1.f)) * n * st; } }
  return acc * (SHOT == 'A' ? .035f : .006f);
}
V camPos, camTgt; float fovY = 1.f;
void setupShot() {
  float e = smooth(0, 1, T / 9.f);
  if (SHOT == 'A') { camPos = mix(V(-.15f, 1.5f, -6.8f), V(-.1f, 1.3f, -3.5f), e) + V(.008f * sinf(T * 1.3f), .006f * sinf(T * 1.9f), 0); camTgt = mix(V(.2f, 1.1f, 0), V(.42f, .75f, -1.1f), e); fovY = .9f; }
  else { camPos = mix(V(-2.5f, 2.6f, -6.f), V(1.f, 3.f, -1.5f), e); camTgt = mix(V(1.5f, 4.2f, 13.f), V(5.f, 4.6f, 12.f), e); fovY = .95f; }
}
V render(float px, float py, int W, int H, float jit) {
  V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
  float th = tanf(fovY * .5f), u = (2 * px / W - 1) * th * W / H, v = (1 - 2 * py / H) * th;
  V rd = unit(fwd + right * u + up * v), ro = camPos;
  Hit h = march(ro, rd, 60.f);
  V col(0);
  if (h.m != M_NONE) {
    V p = ro + rd * h.t; V n = normal(p); Mat M = material(h.m, p); col = lightSurface(p, rd, n, M);
    if (M.spec > .1f) { V r = reflect(rd, n); Hit h2 = march(p + n * .03f, r, 20.f);
      V rc = h2.m == M_NONE ? V(0) : [&] { V q = p + n * .03f + r * h2.t; V nq = normal(q); return lightSurface(q, r, nq, material(h2.m, q)); }();
      float fres = .04f + .96f * powf(1 - max(0.f, dot(n, -rd)), 5.f); col = mix(col, rc, min(.3f, fres + M.spec * .4f)); }
  }
  col += haze(ro, rd, h.m == M_NONE ? 60.f : h.t, jit);
  return col;
}
V aces(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
void blur(vector<V> &img, int W, int H, int r) {
  vector<V> tmp(img.size());
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int xx = min(W - 1, max(0, x + k)); float g = expf(-k * k / (r * r * .5f)); s += img[y * W + xx] * g; w += g; } tmp[y * W + x] = s / w; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int yy = min(H - 1, max(0, y + k)); float g = expf(-k * k / (r * r * .5f)); s += tmp[yy * W + x] * g; w += g; } img[y * W + x] = s / w; }
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "usage: shots <A|B> w h first count\n"); return 1; }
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
    float EXP = SHOT == 'A' ? 1.5f : 1.4f;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; V c = (img[i] + bright[i] * .4f + wide[i] * .35f) * EXP;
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

// Hitler (FINAL HOURS 13) - code-made 3D shots, same lighting pipeline as scripts/jfk3d (soft shadows, AO, haze,
// volumetric in-scattering, bloom, ACES, grain). No flags, symbols or lettering anywhere.
//   A  a generic domed parliament building at night, fire glowing through the glass dome, smoke, slow push-in
//   B  a dark opera-house hall turned parliament: curved rows of seated faceless deputies, one figure standing under a
//      single spotlight, slow dolly down the aisle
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
enum { M_NONE, M_PAVE, M_STONE, M_ROOF, M_GLASSFIRE, M_WINDOW, M_FLOOR, M_SEAT, M_PERSON, M_WALL, M_STAGE, M_BOXES, M_LECTERN };
struct Hit { float t; int m; };

// ======================================================================== A: domed parliament at night
const float BW = 46, BD = 30, BH = 22;    // half width, half depth, height
float parliament(V p, int &m) {
  float bb = sdBox(p - V(0, 30, 0), V(BW + 4, 32, BD + 4)); if (bb > 2) { m = M_STONE; return bb; }
  float d = sdBox(p - V(0, BH * .5f, 0), V(BW, BH * .5f, BD)); m = M_STONE;
  // four corner towers
  for (int sx = -1; sx <= 1; sx += 2) for (int sz = -1; sz <= 1; sz += 2) {
    float t = sdBox(p - V(sx * (BW - 5), (BH + 6) * .5f, sz * (BD - 5)), V(6, (BH + 6) * .5f, 6)); if (t < d) { d = t; m = M_STONE; } }
  // portico: steps + columns on the front (-z)
  float steps = sdBox(p - V(0, 1.5f, -BD - 4), V(20, 1.5f, 4)); if (steps < d) { d = steps; m = M_STONE; }
  float cx = p.x - 5.f * floorf(p.x / 5.f + .5f);
  if (fabsf(p.x) < 18) { float col = sdCylY(V(cx, p.y - 3, p.z + BD + 2.5f), 15, .9f); if (col < d) { d = col; m = M_STONE; } }
  float ped = sdBox(p - V(0, 19.5f, -BD - 2.5f), V(19, 1.6f, 2.6f)); if (ped < d) { d = ped; m = M_STONE; }
  // window recesses along the front and side, two storeys
  {
    float u = p.x, w = -p.z - BD; float cu = u - 4.f * floorf(u / 4.f + .5f);
    if (fabsf(u) > 20 && fabsf(u) < BW - 11) for (int s = 0; s < 2; s++) {
      float hole = sdBox(V(cu, p.y - (6.5f + s * 8.f), w), V(1.f, 2.6f, .5f)); if (-hole > d) { d = -hole; m = M_WINDOW; } }
  }
  // glass dome on a drum
  V q = p - V(0, BH, 0);
  float drum = sdCylY(q, 4, 13); if (drum < d) { d = drum; m = M_STONE; }
  float dome = max(len(q - V(0, 4, 0)) - 13.f, -(q.y - 4)); dome = max(dome, -(len(q - V(0, 4, 0)) - 12.6f));
  if (dome < d) { d = dome; m = M_GLASSFIRE; }
  return d;
}
float sceneA(V p, int &m) {
  float d = p.y; m = M_PAVE;
  int mp; float b = parliament(p - V(0, 0, 0), mp); if (b < d) { d = b; m = mp; }
  return d;
}

// ======================================================================== B: opera-house hall
V SPOT = V(4.5f, 15.f, 0.f); V SPOTTGT = V(4.5f, 2.6f, 6.65f); V SPOTDIR; float SPOTCOS = .9965f;
V STANDER = V(4.5f, 0, 6.65f);
float person(V p, V c, float h, int &m) {   // faceless figure: body capsule + head sphere
  m = M_PERSON;
  float body = sdSeg(p, c + V(0, .45f, 0), c + V(0, h - .55f, 0), .26f);
  float head = len(p - c - V(0, h - .18f, 0)) - .14f;
  return min(body, head);
}
float sceneB(V p, int &m) {
  float d = p.y; m = M_FLOOR;
  float ceil_ = 16 - p.y; if (ceil_ < d) { d = ceil_; m = M_WALL; }
  float side = 13 - fabsf(p.x); if (side < d) { d = side; m = M_WALL; }
  float back = 14 - p.z; if (back < d) { d = back; m = M_WALL; }
  // stage at the front (-z) with a lectern
  float stage = sdBox(p - V(0, .7f, -14), V(13, .7f, 4)); if (stage < d) { d = stage; m = M_STAGE; }
  float lect = sdBox(p - V(0, 2.1f, -11.5f), V(.6f, .7f, .4f)); if (lect < d) { d = lect; m = M_LECTERN; }
  float frontWall = p.z + 18; if (frontWall < d) { d = frontWall; m = M_WALL; }
  // side boxes (balcony fronts) on the walls
  for (int s = 0; s < 2; s++) { float bx = sdBox(V(fabsf(p.x) - 12.2f, p.y - (6.5f + s * 4.f), p.z), V(.8f, .5f, 12.f)); if (bx < d) { d = bx; m = M_BOXES; } }
  // rows of seats with seated figures: rows every 1.3 m from z=-7 to z=12, two blocks split by a centre aisle
  if (p.z > -8 && p.z < 12.6f && fabsf(p.x) > 1.2f && fabsf(p.x) < 11.5f && p.y < 3) {
    float rz = p.z - 1.3f * floorf((p.z + 7) / 1.3f) + 7 - .65f; int row = (int)floorf((p.z + 7) / 1.3f);
    float ry = row * .12f;                                  // raked floor rise
    float cx = p.x - .75f * floorf(p.x / .75f + .5f); int ci = (int)floorf(p.x / .75f + .5f);
    V q = V(cx, p.y - ry, rz);
    float seat = min(sdBox(q - V(0, .45f, 0), V(.3f, .06f, .28f)), sdBox(q - V(0, .8f, .3f), V(.3f, .38f, .05f)));
    if (seat < d) { d = seat; m = M_SEAT; }
    bool standing = (row == 10 && ci == 6);
    if (!standing && hf(row, ci) > .12f) {
      float body = sdSeg(q, V(0, .6f, .05f), V(0, 1.15f, .12f), .22f);
      float head = len(q - V(0, 1.38f, .12f)) - .13f;
      float pb = min(body, head); if (pb < d) { d = pb; m = M_PERSON; }
    }
  }
  // the one standing figure
  { int mm; float st = person(p, STANDER + V(0, 10 * .12f, 0), 2.35f, mm); if (st < d) { d = st; m = M_PERSON; } }
  // the rake itself
  if (p.z > -8 && p.z < 12.6f) { float rake = p.y - max(0.f, floorf((p.z + 7) / 1.3f) * .12f); if (rake < d) { d = rake; m = M_FLOOR; } }
  return d;
}
float scene(V p, int &m) { return SHOT == 'A' ? sceneA(p, m) : sceneB(p, m); }
float sceneD(V p) { int m; return scene(p, m); }

Hit march(V ro, V rd, float tmax) {
  float t = .02f;
  for (int i = 0; i < 220 && t < tmax; i++) { int m; float d = scene(ro + rd * t, m); if (d < .0015f * t + .002f) return {t, m}; t += d * .9f; }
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

// fire inside the dome: flickering orange point light
V FIRE = V(0, 27, 0);
float flicker() { return .75f + .25f * vnoise(T * 9.f, 1.3f) + .15f * vnoise(T * 23.f, 7.f); }
V MOON = unit(V(-.5f, .45f, -.7f));

struct Mat { V alb; float rough; float spec; V emit; };
Mat material(int m, V p) {
  Mat M{V(.5f), .8f, .04f, V(0)};
  switch (m) {
    case M_PAVE: { float g = .07f + .03f * fbm(p.x * .3f, p.z * .3f, 3); float tile = (fmodf(fabsf(p.x), 3.f) < .06f || fmodf(fabsf(p.z), 3.f) < .06f) ? .6f : 1.f; M.alb = V(g * tile); M.rough = .5f; M.spec = .1f; break; }
    case M_STONE: { float f = fbm(p.x * .15f + p.y * .2f, p.z * .15f + p.y * .1f, 4); M.alb = V(.42f, .38f, .32f) * (.75f + .5f * f); M.rough = .9f; break; }
    case M_WINDOW: { M.alb = V(.02f); float fl = flicker(); M.emit = V(1.6f, .55f, .12f) * fl * (.4f + .6f * hf((int)floorf(p.x / 4), (int)floorf(p.y / 8))) * smooth(-4.f, 10.f, -fabsf(p.x) + 30); break; }
    case M_GLASSFIRE: { float fl = flicker(); float n = fbm(p.x * .4f + T * .8f, p.y * .5f - T * 2.f, 4);
      M.alb = V(.05f); M.emit = V(3.2f, 1.1f, .25f) * fl * (.5f + 1.1f * n);
      float rib = fmodf(atan2f(p.z, p.x) * 24 / PI + 48, 2.f); if (rib < .18f) M.emit = M.emit * .25f; break; }
    case M_FLOOR: M.alb = V(.09f, .05f, .04f); M.rough = .4f; M.spec = .15f; break;
    case M_SEAT: M.alb = V(.28f, .05f, .05f); M.rough = .8f; break;
    case M_PERSON: M.alb = V(.06f, .06f, .07f); M.rough = .7f; break;
    case M_WALL: { float f = fbm(p.z * .3f, p.y * .3f + p.x * .1f, 3); M.alb = V(.12f, .09f, .07f) * (.8f + .4f * f); M.rough = .9f; break; }
    case M_STAGE: M.alb = V(.12f, .08f, .05f); M.rough = .5f; M.spec = .1f; break;
    case M_BOXES: M.alb = V(.5f, .38f, .18f); M.rough = .5f; M.spec = .25f; break;
    case M_LECTERN: M.alb = V(.15f, .1f, .06f); M.rough = .5f; break;
  }
  return M;
}
V lightSurface(V p, V rd, V n, const Mat &M) {
  V col = M.emit; V v = -rd;
  auto spec = [&](V L) { V h = unit(L + v); float a = max(.02f, M.rough * M.rough); float ndh = max(0.f, dot(n, h));
    float D = (a * a) / (PI * sq(ndh * ndh * (a * a - 1) + 1)); return D * M.spec * .25f; };
  if (SHOT == 'A') {
    // cold moonlight
    float ndl = max(0.f, dot(n, MOON)); float sh = ndl > 0 ? softShadow(p + n * .02f, MOON, 200.f, 12.f) : 0;
    col += (M.alb * (ndl / PI) + V(spec(MOON)) * ndl) * V(.35f, .45f, .7f) * .32f * sh * PI;
    // fire glow from the dome
    V Ld = FIRE - p; float dist = len(Ld); V L = Ld / dist; float ndf = max(0.f, dot(n, L));
    float shf = ndf > 0 ? softShadow(p + n * .02f, L, dist - 14.f, 6.f) : 0;
    col += (M.alb * (ndf / PI) + V(spec(L)) * ndf) * V(1.f, .45f, .12f) * flicker() * (2600.f / (dist * dist + 60.f)) * max(.25f, shf) * PI;
    float ao = ambientOcc(p, n, 2.f);
    col += M.alb * mix(V(.02f, .015f, .01f), V(.05f, .06f, .09f), .5f + .5f * n.y) * ao;
  } else {
    V Ld = SPOT - p; float dist = len(Ld); V L = Ld / dist;
    float cone = smooth(SPOTCOS, SPOTCOS + .002f, dot(-L, SPOTDIR));
    if (cone > 0) { float ndl = max(0.f, dot(n, L)); float sh = ndl > 0 ? softShadow(p + n * .01f, L, dist - .3f, 10.f) : 0;
      col += (M.alb * (ndl / PI) + V(spec(L)) * ndl) * V(1.f, .92f, .8f) * (700.f / (dist * dist)) * cone * sh * PI; }
    // warm dim house lights along the side boxes + stage wash
    for (int s = -1; s <= 1; s += 2) for (int k = 0; k < 4; k++) {
      V lp = V(s * 11.f, 8.5f, -8.f + k * 6.f); V Lk = lp - p; float dk = len(Lk); Lk = Lk / dk;
      col += M.alb * max(0.f, dot(n, Lk)) * V(.9f, .6f, .3f) * (.45f / (dk * dk * .15f + 1.f)); }
    { V lp = V(0, 6, -12); V Lk = lp - p; float dk = len(Lk); Lk = Lk / dk; col += M.alb * max(0.f, dot(n, Lk)) * V(.8f, .7f, .55f) * (5.f / (dk * dk + 4.f)); }
    float ao = ambientOcc(p, n, .9f); col += M.alb * V(.02f, .018f, .016f) * ao;
  }
  return col;
}
V background(V rd) {
  if (SHOT == 'B') return V(0);
  // night sky, smoke lit orange from below near the dome
  float y = max(rd.y, 0.f); V c = mix(V(.03f, .035f, .05f), V(.005f, .008f, .02f), powf(y, .5f));
  float h = hf((int)floorf(rd.x * 900), (int)floorf(rd.y * 900)); if (h > .9985f && rd.y > .15f) c += V(.6f);
  return c;
}
// smoke column above the dome + its orange underglow
V smoke(V ro, V rd, float tmax, V col) {
  const int N = 40; float t0 = 20, t1 = min(tmax, 260.f); if (t1 <= t0) return col; float st = (t1 - t0) / N; float trans = 1; V acc(0);
  for (int i = 0; i < N; i++) {
    V p = ro + rd * (t0 + (i + .5f) * st); if (p.y < BH + 4) continue;
    float hgt = p.y - BH - 4; V c = V(-hgt * .35f, 0, hgt * .1f);           // drifts left
    float r = 9 + hgt * .45f; float dd = len(V(p.x - c.x, 0, p.z - c.z));
    float dens = smooth(r, r * .3f, dd) * (.5f + .9f * fbm(p.x * .06f + T * .3f, p.y * .06f - T * .9f, 4)) * smooth(140.f, 40.f, hgt);
    if (dens <= 0) continue;
    V glow = V(1.f, .4f, .1f) * flicker() * (.9f * expf(-hgt * .05f)) * (.4f + .8f * fbm(p.x * .1f, p.y * .1f - T, 3)) + V(.02f, .02f, .025f);
    float a = 1 - expf(-dens * .045f * st); acc += glow * a * trans; trans *= 1 - a; if (trans < .02f) break;
  }
  return col * trans + acc;
}
V spotScatter(V ro, V rd, float tmax, float jit) {
  V acc(0); const int N = 32; float stepL = min(tmax, 34.f) / N;
  for (int i = 0; i < N; i++) {
    float t = (i + jit) * stepL; V p = ro + rd * t; V Ld = SPOT - p; float dist = len(Ld); V L = Ld / dist;
    float cone = smooth(SPOTCOS - .001f, SPOTCOS + .002f, dot(-L, SPOTDIR)); if (cone <= 0) continue;
    float dust = .55f + .9f * vnoise(p.x * 2 + T * .3f, p.y * 2 + p.z * 1.5f - T * .2f);
    acc += V(1.f, .9f, .75f) * (cone * dust * 6.f / (dist * dist * .2f + 1.f)) * stepL;
  }
  return acc * .12f;
}
V camPos, camTgt; float fovY = 1.f;
void setupShot() {
  float e = smooth(0, 1, T / 9.f);
  if (SHOT == 'A') {
    camPos = mix(V(-38, 4, -190), V(-18, 7, -110), e); camTgt = mix(V(0, 22, 0), V(0, 26, 0), e); fovY = .78f;
  } else {
    SPOTDIR = unit(SPOTTGT - SPOT);
    camPos = mix(V(-1.f, 5.6f, 13.8f), V(1.6f, 4.7f, 12.4f), e) + V(.03f * sinf(T * 1.1f), .02f * sinf(T * 1.5f), 0);
    camTgt = mix(V(2.f, 2.2f, -4.f), V(4.5f, 2.6f, 5.f), e); fovY = mix(.95f, .62f, e);
  }
}
V render(float px, float py, int W, int H, float jit) {
  V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
  float th = tanf(fovY * .5f), u = (2 * px / W - 1) * th * W / H, v = (1 - 2 * py / H) * th;
  V rd = unit(fwd + right * u + up * v), ro = camPos;
  Hit h = march(ro, rd, SHOT == 'A' ? 1500.f : 60.f);
  V col;
  if (h.m == M_NONE) col = background(rd);
  else {
    V p = ro + rd * h.t; V n = normal(p); Mat M = material(h.m, p); col = lightSurface(p, rd, n, M);
    if (M.spec > .08f) { V r = reflect(rd, n); Hit h2 = march(p + n * .03f, r, SHOT == 'A' ? 400.f : 40.f);
      V rc = h2.m == M_NONE ? background(r) : [&] { V q = p + n * .03f + r * h2.t; V nq = normal(q); return lightSurface(q, r, nq, material(h2.m, q)); }();
      float fres = .04f + .96f * powf(1 - max(0.f, dot(n, -rd)), 5.f); col = mix(col, rc, min(.35f, fres + M.spec * .5f)); }
    if (SHOT == 'A') col = mix(col, V(.04f, .035f, .04f), 1 - expf(-h.t * .0016f));
  }
  if (SHOT == 'A') col = smoke(ro, rd, h.m == M_NONE ? 1e9f : h.t, col);
  else col += spotScatter(ro, rd, h.m == M_NONE ? 60.f : h.t, jit);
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
    float EXP = SHOT == 'A' ? 1.2f : 1.4f;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; V c = (img[i] + bright[i] * .4f + wide[i] * .35f) * EXP;
      float ux = (x + .5f) / W - .5f, uy = (y + .5f) / H - .5f; float vig = 1 - .55f * powf(ux * ux * 1.6f + uy * uy, 1.1f) * 1.6f;
      c = aces(c * max(.2f, vig) * .9f);
      V g = V(powf(c.x, 1 / 2.2f), powf(c.y, 1 / 2.2f), powf(c.z, 1 / 2.2f));
      float grain = (hf(x, y, f * 31) - .5f) * .04f;
      out[i * 3] = (uint8_t)(sat(g.x + grain) * 255); out[i * 3 + 1] = (uint8_t)(sat(g.y + grain) * 255); out[i * 3 + 2] = (uint8_t)(sat(g.z * .98f + grain) * 255);
    }
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "frame %d\n", f);
  }
}

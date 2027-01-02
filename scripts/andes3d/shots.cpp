// Andes 1972 (SURVIVED 5) - code-made 3D shots, same lighting pipeline as scripts/jfk3d (soft shadows, AO, sky fill,
// haze, sun glow, bloom, ACES, vignette, grain) on a ridged-noise mountain heightfield with snow and rock.
//   A  an unmarked twin-turboprop high-wing plane flying between snow peaks above a sea of cloud (chase camera)
//   B  night: the wrecked cabin (no wings, no tail) half-buried on a glacier under stars and a cold moon, slow push-in
//   C  dawn: two tiny figures walking along a snow ridge, endless peaks, long shadows, slow lateral drift
//   D  morning: a helicopter flying up the glacier valley toward the camera
//   E  the view from the summit: snow-covered peaks in every direction, slow 50-degree pan
// No people are recognisable (figures are tiny silhouettes). Nothing of the dead is shown.
// Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run:   [SPP=n] ./shots <A..E> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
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
inline float sq(float x) { return x * x; }

int SHOT = 'A';
float T = 0;
enum { M_NONE, M_SNOW, M_ROCK, M_CLOUD, M_WHITE, M_METAL, M_DARK, M_HOLE, M_FIG, M_PROP, M_GLASS };
struct Hit { float t; int m; };
V SUN = unit(V(.3f, .5f, .8f)); V SUNCOL = V(1.f, .95f, .85f) * 3.4f;
bool NIGHT = false;

// ======================================================================== terrain: ridged multifractal (metres)
float ridged(float x, float z, int oct) {
  float s = 0, a = .55f, w = 1, fx = x, fz = z;
  for (int i = 0; i < oct; i++) {
    float n = vnoise(fx, fz); n = 1 - fabsf(2 * n - 1); n = n * n;
    s += n * a * w; w = sat(n * 1.6f);
    fx = fx * 2.07f + 31.7f; fz = fz * 2.07f - 11.3f; a *= .48f;
  }
  return s;
}
float VALLEY = 0, RIDGE = 0;   // > 0 carves a glacier valley along z near x = 0
float terrainH(float x, float z, int oct = 7) {
  float h = ridged(x * .0007f, z * .0007f, oct) * 1100.f - 200.f;
  if (VALLEY > 0) { float v = smooth(60, 520, fabsf(x)); float fl = -60.f + z * .06f + .0004f * x * x + 30.f * fbm(x * .003f, z * .003f, 4) + 8.f * fbm(x * .01f, z * .01f, 3); h = mix(min(h, fl), max(h, fl), v); }
  if (RIDGE > 0) { float rz = 700.f - .55f * fabsf(z) - .004f * z * z + 6.f * fbm(x * .02f, z * .02f, 3) + 3.f * sinf(x * .01f); h = max(h * .75f - 150.f, rz); }
  return h;
}
V terrainN(float x, float z, float t) {
  float e = max(.6f, t * .0016f);
  float hx = terrainH(x + e, z) - terrainH(x - e, z), hz = terrainH(x, z + e) - terrainH(x, z - e);
  return unit(V(-hx, 2 * e, -hz));
}

// ======================================================================== the plane (A): unmarked twin turboprop, high wing
V planePos; float planeYaw = 0, planeRoll = 0;
float plane(V p, int &m) {
  V q = p - planePos; float bb = len(q) - 16; if (bb > 2) { m = M_WHITE; return bb; }
  q = rotZ(rotY(q, -planeYaw), -planeRoll);   // nose +z
  float fz = q.z; float r = 1.3f * (fz < -6 ? mix(1.f, .35f, sat((-6 - fz) / 7)) : 1.f) * (fz > 9 ? mix(1.f, .55f, sat((fz - 9) / 3)) : 1.f);
  float body = sdSeg(q, V(0, (fz < -6 ? (fz + 6) * -.08f : 0), -13), V(0, 0, 12), 1.f) - (r - 1.f);
  m = q.y > -.2f ? M_WHITE : M_METAL;
  if (q.y > .35f && q.y < .65f && fabsf(q.x) > .9f && q.z > -5 && q.z < 8 && fmodf(fabsf(q.z), 1.2f) < .55f) m = M_GLASS;   // cabin windows
  if (q.z > 10.3f && q.y > .2f) m = M_GLASS;
  float d = body;
  float wing = sdBox(q - V(0, 1.35f, 1.5f), V(14.5f, .17f, 1.6f - .04f * fabsf(q.x)));
  if (wing < d) { d = wing; m = M_WHITE; }
  for (int s = -1; s <= 1; s += 2) {
    V e = q - V(s * 4.3f, .9f, 3.f);
    float nac = sdSeg(e, V(0, 0, -2.5f), V(0, 0, 1.8f), .62f); if (nac < d) { d = nac; m = M_METAL; }
    V pr = e - V(0, 0, 2.25f);   // spinning prop = thin translucent disc, darkened
    float disc = max(fabsf(pr.z) - .03f, sqrtf(pr.x * pr.x + pr.y * pr.y) - 1.9f);
    if (disc < d) { d = disc; m = M_PROP; }
  }
  V ht = q - V(0, .5f, -11.5f); float hs = sdBox(ht, V(4.6f, .1f, 1.1f)); if (hs < d) { d = hs; m = M_WHITE; }
  V vt = rotX(q - V(0, 1.f, -11.5f), .45f); float fin = sdBox(vt - V(0, 2.f, 0), V(.12f, 2.3f, 1.3f)); if (fin < d) { d = fin; m = M_WHITE; }
  return d;
}

// ======================================================================== the wreck (B): cabin only, open rear end, half buried
V wreckPos = V(0, 0, 0); float wreckYaw = .5f;
float wreck(V p, int &m) {
  V q = rotY(p - wreckPos, -wreckYaw); q = rotX(q, .12f);
  float bb = len(q) - 14; if (bb > 2) { m = M_METAL; return bb; }
  float outer = sdSeg(q, V(0, 0, -7), V(0, 0, 8), 1.35f);
  float inner = sdSeg(q, V(0, 0, -9.5f), V(0, 0, 7.4f), 1.22f);
  float d = max(outer, -inner);
  m = M_METAL;
  // jagged torn rear: cut the tube with a noisy plane
  float cut = -7.f + .5f * vnoise(atan2f(q.y, q.x) * 3.f + 7, 1.f) + .3f * sinf(atan2f(q.y, q.x) * 7.f);
  d = max(d, cut - q.z);
  if (q.z < cut + .15f) m = M_DARK;
  if (q.y > .3f && q.y < .65f && fabsf(q.x) > 1.f && q.z > -5 && q.z < 6 && fmodf(fabsf(q.z), 1.1f) < .5f) m = M_HOLE;
  if (q.z > 7.f && q.y > .1f) m = M_HOLE;
  // a bent wing stub
  float stub = sdBox(rotZ(q - V(2.4f, 1.3f, 1.f), .2f), V(1.6f, .12f, 1.2f)); if (stub < d) { d = stub; m = M_METAL; }
  return d;
}
// ======================================================================== figures (C) and helicopter (D)
float figure(V p, V base, float phase, int &m) {
  V q = p - base; float bb = len(q - V(0, .9f, 0)) - 1.4f; if (bb > .5f) { m = M_FIG; return bb; }
  float sw = .28f * sinf(phase);
  float torso = sdSeg(q, V(0, .95f, 0), V(0, 1.45f, 0), .2f);
  float head = len(q - V(0, 1.68f, 0)) - .13f;
  float pack = sdBox(q - V(0, 1.25f, -.22f), V(.18f, .22f, .1f));     // the sleeping-bag roll on the back
  float l1 = sdSeg(q, V(.09f, .95f, 0), V(.09f, .05f, sw), .085f), l2 = sdSeg(q, V(-.09f, .95f, 0), V(-.09f, .05f, -sw), .085f);
  float a1 = sdSeg(q, V(.24f, 1.4f, 0), V(.28f, .9f, -sw * .8f), .06f), a2 = sdSeg(q, V(-.24f, 1.4f, 0), V(-.28f, .9f, sw * .8f), .06f);
  m = M_FIG; return min(min(min(torso, head), min(pack, min(l1, l2))), min(a1, a2));
}
V heliPos; float heliYaw = 0, heliPitch = .1f;
float heli(V p, int &m) {
  V q = p - heliPos; float bb = len(q) - 9; if (bb > 2) { m = M_WHITE; return bb; }
  q = rotX(rotY(q, -heliYaw), -heliPitch);
  float cab = len(V(q.x / 1.25f, q.y / 1.2f, (q.z - .6f) / 2.4f)) - 1.f;
  float d = cab * 1.1f; m = M_WHITE;
  if (q.z > 1.6f && q.y > -.2f) m = M_GLASS;
  if (q.y < -.4f) m = M_METAL;
  float boom = sdSeg(q, V(0, .3f, -1.5f), V(0, .6f, -7.2f), .28f); if (boom < d) { d = boom; m = M_WHITE; }
  float tfin = sdBox(q - V(0, 1.f, -7.2f), V(.08f, .8f, .4f)); if (tfin < d) { d = tfin; m = M_WHITE; }
  float mast = sdSeg(q, V(0, 1.f, .4f), V(0, 1.6f, .4f), .14f); if (mast < d) { d = mast; m = M_METAL; }
  V rp = rotY(q - V(0, 1.65f, .4f), T * 7.3f); float rotor = sdBox(rp, V(7.2f, .04f, .22f)); if (rotor < d) { d = rotor; m = M_PROP; }
  for (int s = -1; s <= 1; s += 2) { float sk = sdSeg(q, V(s * 1.1f, -1.55f, -1.4f), V(s * 1.1f, -1.55f, 2.2f), .07f); if (sk < d) { d = sk; m = M_METAL; } }
  return d;
}

float CLOUDY = -1e9f;  // height of the cloud sea (A, E)
float scene(V p, int &m, float t) {
  float h = terrainH(p.x, p.z, t < 600 ? 7 : t < 2500 ? 5 : 4);
  float d = (p.y - h) * .55f; m = M_SNOW;
  if (CLOUDY > -1e8f) { float c = p.y - (CLOUDY + 30.f * fbm(p.x * .006f + T * .02f, p.z * .006f, 4)); if (c < d) { d = c; m = M_CLOUD; } }
  int mm;
  if (SHOT == 'A') { float pl = plane(p, mm); if (pl < d) { d = pl; m = mm; } }
  if (SHOT == 'B') { float w = wreck(p, mm); if (w < d) { d = w; m = mm; } }
  if (SHOT == 'C') { for (int k = 0; k < 2; k++) { V b = V(-1.6f + k * 3.4f + .9f * T, 0, 0); b.y = terrainH(b.x, b.z); float fg = figure(p, b, T * 4.2f + k * 2.1f, mm); if (fg < d) { d = fg; m = mm; } } }
  if (SHOT == 'D') { float hl = heli(p, mm); if (hl < d) { d = hl; m = mm; } }
  return d;
}
float sceneD(V p) { int m; return scene(p, m, 0); }
Hit march(V ro, V rd, float tmax) {
  float t = .05f;
  for (int i = 0; i < 400 && t < tmax; i++) {
    int m; V p = ro + rd * t; float d = scene(p, m, t);
    if (d < .0012f * t + .003f) return {t, m};
    t += max(d, .002f * t);
  }
  return {1e9f, M_NONE};
}
V objNormal(V p) { const float e = .004f; return unit(V(sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) - sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) + sceneD(p + V(-e, e, -e)),
  -sceneD(p + V(e, -e, -e)) + sceneD(p + V(-e, -e, e)) + sceneD(p + V(e, e, e)) - sceneD(p + V(-e, e, -e))) * .25f); }
float softShadow(V p, V L, float tmax, float k) {
  float res = 1, t = .1f;
  for (int i = 0; i < 70 && t < tmax; i++) {
    int m; float h = scene(p + L * t, m, t + 400);
    if (h < .002f) return 0;
    res = min(res, k * h / t); t += min(max(h, .05f + t * .01f), 60.f);
  }
  return sat(res);
}

// ------------------------------------------------------------------------ sky
V skyCol(V rd) {
  float y = max(rd.y, 0.f);
  float sd = max(0.f, dot(rd, SUN));
  if (NIGHT) {
    V c = mix(V(.02f, .03f, .06f), V(.003f, .006f, .02f), powf(y, .5f));
    // stars
    float u = atan2f(rd.x, rd.z) * 380.f, v = asinf(sat(rd.y)) * 380.f; int iu = (int)floorf(u), iv = (int)floorf(v);
    float s = hf(iu, iv, 3); if (s > .992f && rd.y > .02f) { float fu = u - iu - .5f, fv = v - iv - .5f; float b = expf(-(fu * fu + fv * fv) * 18.f) * (s - .992f) * 260.f; c += V(b, b, b * 1.1f) * (.6f + .4f * sinf(T * 3 + s * 90)); }
    float mw = expf(-sq((rd.y - .55f - .2f * rd.x) * 5.f)) * .025f * fbm(rd.x * 9, rd.z * 9, 4); c += V(mw * .8f, mw * .85f, mw);   // milky band
    c += V(.5f, .6f, .8f) * (powf(sd, 30.f) * .05f);
    if (sd > .99985f) c += V(6.f, 6.3f, 7.f);   // the moon
    return c;
  }
  V zen = V(.12f, .28f, .62f), hor = SHOT == 'C' ? V(.95f, .68f, .5f) : V(.68f, .78f, .9f);
  V c = mix(hor, zen, powf(y, .4f));
  c += V(1.f, .78f, .5f) * (powf(sd, 5.f) * (SHOT == 'C' ? .8f : .3f) + powf(sd, 80.f) * .9f);
  if (sd > .99993f) c += V(30.f, 26.f, 20.f);
  return c;
}

struct Mat { V alb; float rough; float spec; V emit; };
Mat material(int m, V p, V n) {
  Mat M{V(.5f), .8f, .04f, V(0)};
  switch (m) {
    case M_SNOW: {
      float slope = n.y;
      float rock = smooth(.66f, .48f, slope + .1f * (fbm(p.x * .05f, p.z * .05f, 3) - .5f));
      V snow = V(.9f, .93f, .98f) * (.92f + .08f * fbm(p.x * .3f, p.z * .3f, 3));
      V rk = mix(V(.13f, .12f, .11f), V(.32f, .29f, .26f), fbm(p.x * .02f + p.y * .03f, p.z * .02f, 4));
      M.alb = mix(snow, rk, rock); M.rough = mix(.55f, .95f, rock); M.spec = mix(.12f, .02f, rock);
      break; }
    case M_CLOUD: M.alb = V(.95f, .96f, 1.f); M.rough = 1; M.spec = 0; break;
    case M_WHITE: M.alb = V(.8f, .81f, .83f); M.rough = .35f; M.spec = .08f; break;
    case M_METAL: M.alb = V(.5f, .52f, .55f); M.rough = .4f; M.spec = .35f; break;
    case M_DARK: case M_HOLE: M.alb = V(.012f); M.rough = 1; break;
    case M_GLASS: M.alb = V(.03f, .04f, .05f); M.rough = .08f; M.spec = .9f; break;
    case M_FIG: M.alb = V(.035f, .03f, .03f); M.rough = .9f; break;
    case M_PROP: M.alb = V(.05f); M.rough = .9f; break;
  }
  return M;
}
V light(V p, V rd, V n, const Mat &M, float t) {
  V col = M.emit; V v = -rd;
  float ndl = max(0.f, dot(n, SUN));
  float sh = ndl > 0 ? softShadow(p + n * (.02f + t * .0008f), SUN, 3000.f, 12.f) : 0;
  V h = unit(SUN + v); float a = max(.02f, M.rough * M.rough); float ndh = max(0.f, dot(n, h));
  float D = (a * a) / (PI * sq(ndh * ndh * (a * a - 1) + 1));
  V sc = NIGHT ? V(.42f, .52f, .85f) * .9f : SUNCOL;
  col += (M.alb * (ndl / PI) + V(D * M.spec * .25f) * ndl) * sc * sh * PI;
  // sky fill with cheap AO from the heightfield
  float ao = sat(.4f + .6f * n.y);
  if (t < 200) { float o = 0, w = 1; for (int i = 1; i <= 4; i++) { float hh = i * .35f; o += w * (hh - sceneD(p + n * hh)); w *= .65f; } ao *= sat(1 - .9f * o); }
  V skyAmb = NIGHT ? V(.012f, .018f, .035f) : SHOT == 'C' ? V(.28f, .32f, .5f) : V(.3f, .4f, .6f);
  col += M.alb * skyAmb * ao * (.6f + .4f * n.y);
  if (!NIGHT) col += M.alb * V(.12f, .11f, .1f) * sat(-n.y + .4f) * ao;   // bounce off the snow
  // sparkle on snow
  if (M.spec > .1f && M.alb.x > .8f) { float g = hf((int)floorf(p.x * 40), (int)floorf(p.z * 40), (int)floorf(p.y * 40)); if (g > .997f) col += sc * sh * 2.f * ndl; }
  return col;
}
V haze(V c, V rd, float t) {
  float k = 1 - expf(-t * (NIGHT ? .00008f : SHOT == 'C' ? .00018f : .00014f));
  V hz = NIGHT ? V(.02f, .03f, .06f) : mix(V(.66f, .76f, .9f), V(1.f, .85f, .65f), powf(max(0.f, dot(rd, SUN)), 6.f));
  if (SHOT == 'C') hz = mix(V(.75f, .66f, .7f), V(1.2f, .75f, .45f), powf(max(0.f, dot(rd, SUN)), 4.f));
  return mix(c, hz, k);
}

// ------------------------------------------------------------------------ camera per shot
V camPos, camTgt; float fovY = 1.f;
void setupShot() {
  NIGHT = false; CLOUDY = -1e9f; VALLEY = 0; RIDGE = 0; SUNCOL = V(1.f, .95f, .85f) * 3.4f;
  if (SHOT == 'A') {
    SUN = unit(V(-.4f, .45f, .8f)); CLOUDY = 380.f;
    float z = -200 + 70 * T;
    planeYaw = .08f * sinf(T * .4f); planeRoll = .12f * sinf(T * .5f + .4f);
    planePos = V(40 * sinf(T * .2f), 1250 - 10 * T, z);
    camPos = planePos + V(-34 + 6 * sinf(T * .3f), 9 - .5f * T, -52 + 2.f * T);
    camTgt = planePos + V(4, -2, 14);
    fovY = .72f;
  } else if (SHOT == 'B') {
    NIGHT = true; VALLEY = 1; SUN = unit(V(-.5f, .35f, .78f));
    wreckPos = V(0, terrainH(0, 0) + .55f, 0);
    float e = smooth(0, 1, T / 9.f);
    V c0 = V(-15, 0, -19), c1 = V(-8, 0, -10);
    camPos = mix(c0, c1, e); camPos.y = terrainH(camPos.x, camPos.z) + mix(1.9f, 1.5f, e);
    camTgt = wreckPos + V(0, 3.2f, 0);
    fovY = .95f;
  } else if (SHOT == 'C') {
    SUN = unit(V(.85f, .1f, .5f)); SUNCOL = V(1.f, .72f, .45f) * 3.8f;
    RIDGE = 1; float mx = .9f * T;
    camPos = V(-26 + 2.2f * T, 0, -30); camPos.y = terrainH(mx, 0) - 2.f;
    camTgt = V(mx + 1, terrainH(mx, 0) + 3.f, 0);
    fovY = .62f;
  } else if (SHOT == 'D') {
    SUN = unit(V(.45f, .55f, .7f)); VALLEY = 1;
    float z = 260 - 34 * T; heliPos = V(6 * sinf(T * .5f), terrainH(0, z) + 32 + 2 * sinf(T), z); heliYaw = PI + .1f * sinf(T * .4f);
    camPos = V(-14, terrainH(-14, 0) + 40, 0);
    camTgt = mix(heliPos, V(0, terrainH(0, 120) + 40, 120), .3f);
    fovY = .7f;
  } else {   // E: summit view, pan
    SUN = unit(V(.2f, .55f, .8f)); CLOUDY = 300.f;
    float a = -.5f + .9f * smooth(0, 1, T / 8.f);
    float bx = 0, bz = 0, bh = -1e9f;
    for (int i = -20; i <= 20; i++) for (int j = -20; j <= 20; j++) { float hh = terrainH(i * 40.f, j * 40.f, 5); if (hh > bh) { bh = hh; bx = i * 40.f; bz = j * 40.f; } }
    camPos = V(bx, bh + 25, bz);
    camTgt = camPos + V(sinf(a), -.12f, cosf(a)) * 100.f;
    fovY = .85f;
  }
}
V render(float px, float py, int W, int H) {
  V fwd = unit(camTgt - camPos), right = unit(cross(fwd, V(0, 1, 0))), up = cross(right, fwd);
  float th = tanf(fovY * .5f), u = (2 * px / W - 1) * th * W / H, v = (1 - 2 * py / H) * th;
  V rd = unit(fwd + right * u + up * v), ro = camPos;
  Hit h = march(ro, rd, 14000.f);
  if (h.m == M_NONE) return skyCol(rd);
  V p = ro + rd * h.t; V n;
  if (h.m == M_SNOW) n = terrainN(p.x, p.z, h.t);
  else if (h.m == M_CLOUD) { float e = 2; float c0 = fbm(p.x * .006f + T * .02f, p.z * .006f, 4); float cx = fbm((p.x + e) * .006f + T * .02f, p.z * .006f, 4), cz = fbm(p.x * .006f + T * .02f, (p.z + e) * .006f, 4);
    n = unit(V(-(cx - c0) * 30 / e * 3, 1, -(cz - c0) * 30 / e * 3)); }
  else n = objNormal(p);
  Mat M = material(h.m, p, n);
  V col = light(p, rd, n, M, h.t);
  if (h.m == M_CLOUD) col = col * .85f + skyCol(V(rd.x, .2f, rd.z)) * .15f;
  if (h.m == M_GLASS) col = mix(col, skyCol(rd - n * 2 * dot(rd, n)) * .6f, .5f);
  return haze(col, rd, h.t);
}

V aces(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
void blur(vector<V> &img, int W, int H, int r) {
  vector<V> tmp(img.size());
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int xx = min(W - 1, max(0, x + k)); float g = expf(-k * k / (r * r * .5f)); s += img[y * W + xx] * g; w += g; } tmp[y * W + x] = s / w; }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V s(0); float w = 0; for (int k = -r; k <= r; k++) { int yy = min(H - 1, max(0, y + k)); float g = expf(-k * k / (r * r * .5f)); s += tmp[yy * W + x] * g; w += g; } img[y * W + x] = s / w; }
}
int main(int argc, char **argv) {
  if (argc < 6) { fprintf(stderr, "usage: shots <A..E> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  int SPP = getenv("SPP") ? atoi(getenv("SPP")) : 1;
  vector<V> img(W * H); vector<uint8_t> out(W * H * 3);
  for (int f = first; f < first + count; f++) {
    T = f / FPS; setupShot();
#pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      V c(0);
      for (int s = 0; s < SPP; s++) { float jx = SPP > 1 ? hf(x, y, f * 7 + s) : .5f, jy = SPP > 1 ? hf(y, x, f * 13 + s + 3) : .5f; c += render(x + jx, y + jy, W, H); }
      img[y * W + x] = c / (float)SPP;
    }
    vector<V> bright(W * H);
    for (int i = 0; i < W * H; i++) { V c = img[i]; float l = max(c.x, max(c.y, c.z)); bright[i] = l > 1.f ? c * ((l - 1.f) / l) : V(0); }
    blur(bright, W, H, max(3, W / 60)); vector<V> wide = bright; blur(wide, W, H, max(6, W / 18));
    float EXP = NIGHT ? 2.2f : .95f;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; V c = (img[i] + bright[i] * .35f + wide[i] * .25f) * EXP;
      float ux = (x + .5f) / W - .5f, uy = (y + .5f) / H - .5f; float vig = 1 - .5f * powf(ux * ux * 1.6f + uy * uy, 1.1f) * 1.6f;
      c = aces(c * max(.2f, vig) * .9f);
      V g = V(powf(c.x, 1 / 2.2f), powf(c.y, 1 / 2.2f), powf(c.z, 1 / 2.2f));
      float grain = (hf(x, y, f * 31) - .5f) * .03f;
      out[i * 3] = (uint8_t)(sat(g.x + grain) * 255); out[i * 3 + 1] = (uint8_t)(sat(g.y + grain) * 255); out[i * 3 + 2] = (uint8_t)(sat(g.z + grain) * 255);
    }
    fwrite(out.data(), 1, out.size(), stdout); fflush(stdout);
    fprintf(stderr, "frame %d\n", f);
  }
}

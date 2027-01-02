// Colton Harris-Moore (Barefoot Bandit, Part 1) — code-made 3D shot for the hybrid Short.
// A: a small unmarked high-wing plane flying alone at night over black water and dark islands, camera chasing beside it;
// moonlight, wing navigation lights, island house lights. SDF ray marcher derived from scripts/scott3d/shots.cpp.
// SDF ray marcher derived from scripts/birdman3d/shots.cpp. Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run: ./shots <A|B> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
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
float T = 0;
enum { M_NONE, M_BODY, M_WING, M_GLASS, M_PROP };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
// plane frame: nose along +x, up +y, right wing -z. planePos/planeRot set per frame.
V planePos; float planeBank = 0, planePitch = 0, planeYaw = 0;
V toPlane(V p) { V q = p - planePos; q = rotY(q, -planeYaw); q = rotZ(q, -planePitch); q = rotX(q, -planeBank); return q; }
float plane(V p, int &m) {
  V q = toPlane(p);
  // fuselage: tapered capsule from tail (-4.2) to nose (+3.6)
  float u = sat((q.x + 4.2f) / 7.8f);
  float r = mix(.22f, .62f, smooth(0.f, .55f, u)) * mix(1.f, .8f, smooth(.8f, 1.f, u));
  V a = V(-4.2f, .25f, 0), b = V(3.6f, 0, 0);
  float body = sdSeg(q, a, b, 0) - r;
  m = M_BODY; float d = body;
  float wing = sdBox(q - V(.6f, .78f, 0), V(.7f, .06f, 5.4f));
  if (wing < d) { d = wing; m = M_WING; }
  float strut = min(sdSeg(q, V(.4f, -.2f, -.5f), V(.6f, .72f, -2.4f), .05f), sdSeg(q, V(.4f, -.2f, .5f), V(.6f, .72f, 2.4f), .05f));
  if (strut < d) { d = strut; m = M_BODY; }
  float hs = sdBox(q - V(-3.9f, .3f, 0), V(.45f, .04f, 1.7f)); if (hs < d) { d = hs; m = M_WING; }
  float fin = sdBox(rotZ(q - V(-3.9f, .85f, 0), -.35f), V(.4f, .65f, .04f)); if (fin < d) { d = fin; m = M_WING; }
  float glass = sdBox(q - V(1.2f, .45f, 0), V(.55f, .22f, .5f)); if (glass < d) { d = glass; m = M_GLASS; }
  float gear = min(sdSeg(q, V(.2f, -.4f, .7f), V(-.1f, -1.0f, 1.1f), .05f), sdSeg(q, V(.2f, -.4f, -.7f), V(-.1f, -1.0f, -1.1f), .05f));
  gear = min(gear, min(len(q - V(-.1f, -1.05f, 1.1f)) - .18f, len(q - V(-.1f, -1.05f, -1.1f)) - .18f));
  if (gear < d) { d = gear; m = M_BODY; }
  return d;
}
float scene(V p, int &m) { return plane(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  // bounding sphere around the plane
  V oc = ro - planePos; float bb = dot(oc, rd), cc = dot(oc, oc) - 7.f * 7.f; float disc = bb * bb - cc;
  if (disc < 0) return {1e9f, M_NONE};
  float t = max(.05f, -bb - sqrtf(disc)); float tend = min(tmax, -bb + sqrtf(disc)); int m = 0;
  for (int i = 0; i < 160 && t < tend; i++) { float d = scene(ro + rd * t, m); if (d < .003f) return {t, m}; t += d * .9f; }
  return {1e9f, M_NONE};
}
const V MOON = unit(V(.35f, .22f, -.91f));
struct Lamp { V p; V c; float s; };
vector<Lamp> lamps;
V worldOf(V q) { q = rotX(q, planeBank); q = rotZ(q, planePitch); q = rotY(q, planeYaw); return q + planePos; }
void buildLamps() {
  lamps.clear();
  float blink = fmodf(T, 1.3f) < .08f ? 3.f : 0.f;
  lamps.push_back({worldOf(V(.6f, .78f, -5.45f)), V(1.f, .06f, .04f), 1.6f});   // left/right nav lights
  lamps.push_back({worldOf(V(.6f, .78f, 5.45f)), V(.1f, 1.f, .3f), 1.6f});
  lamps.push_back({worldOf(V(-4.1f, 1.5f, 0)), V(1.f, 1.f, 1.f), blink * .5f});        // tail strobe
  lamps.push_back({worldOf(V(.6f, .9f, -5.45f)), V(1, 1, 1), blink * .6f});
}
V lampGlow(V ro, V rd, float tmax) {
  V acc;
  for (auto &L : lamps) {
    V w = L.p - ro; float t = dot(w, rd); if (t < 0 || t > tmax + .5f) continue;
    float d2 = dot(w, w) - t * t; float r = .002f * t + .06f;
    acc += L.c * (L.s * expf(-d2 / (r * r)) * 2.f + L.s * .02f * expf(-sqrtf(max(0.f, d2)) / (.8f + .02f * t)));
  }
  return acc;
}
// islands far away: silhouette heights by azimuth, with scattered house lights
float islandH(float az) { return max(0.f, .055f * fbm(az * 2.2f + 4, 3.1f) - .018f) + max(0.f, .04f * fbm(az * 5.f + 11, 1.f) - .022f); }
V sky(V d) {
  float up = max(d.y, 0.f);
  V c = mix(V(.020f, .028f, .045f), V(.002f, .003f, .009f), powf(up, .45f));
  float md = dot(d, MOON); c += V(.9f, .9f, .85f) * (smooth(.9996f, .9999f, md) * 6.f) + V(.25f, .27f, .33f) * powf(max(0.f, md), 60) * .5f;
  // stars
  float su = atan2f(d.x, d.z) * 260, sv = asinf(min(1.f, d.y)) * 260; int iu = (int)floorf(su), iv = (int)floorf(sv);
  if (hf(iu, iv, 5) < .006f && d.y > .06f) { float dx = su - iu - .5f, dy = sv - iv - .5f; c += V(.8f, .85f, 1.f) * expf(-(dx * dx + dy * dy) * 14) * (.4f + hf(iu, iv, 9)); }
  // thin moonlit clouds
  if (d.y > .02f) { float cl = fbm(d.x / d.y * .35f + T * .01f, d.z / d.y * .35f); c = mix(c, V(.05f, .055f, .07f) + V(.12f, .12f, .13f) * powf(max(0.f, md), 8), smooth(.5f, .8f, cl) * .6f * smooth(.02f, .15f, d.y)); }
  float az = atan2f(d.x, -d.z);
  float h = islandH(az);
  if (d.y < h && d.y > -.01f) { c = V(.004f, .005f, .007f);
    float cu = az * 900, cv = d.y * 900; int ju = (int)floorf(cu), jv = (int)floorf(cv);
    if (hf(ju, jv, 31) < .02f && d.y < h * .8f) { float dx = cu - ju - .5f, dy = cv - jv - .5f; c += V(1.f, .72f, .4f) * expf(-(dx * dx + dy * dy) * 9) * .7f; } }
  return c;
}
float waveH(float x, float z) { return .25f * sinf(x * .05f + z * .03f + T * .6f) + .18f * (fbm(x * .06f + T * .05f, z * .06f) - .5f); }
V waterColor(V p, V rd) {
  float e = .3f + .002f * len(p - camPos);
  float h0 = waveH(p.x, p.z), hx = waveH(p.x + e, p.z), hz = waveH(p.x, p.z + e);
  float n1 = fbm(p.x * .5f + T * .3f, p.z * .5f) - .5f, n2 = fbm(p.x * .5f + 31, p.z * .5f - T * .3f) - .5f;
  float fade = 1.f / (1 + len(p - camPos) * .004f);
  V n = unit(V(-(hx - h0) / e * fade + n1 * .25f * fade, 1, -(hz - h0) / e * fade + n2 * .25f * fade));
  V r = reflect(rd, n); if (r.y < .003f) r.y = .003f; r = unit(r);
  float fr = .02f + .98f * powf(1 - max(0.f, -dot(rd, n)), 5);
  V c = mix(V(.002f, .004f, .006f), sky(r), fr);
  c += V(.7f, .72f, .75f) * powf(max(0.f, dot(r, MOON)), 400) * 2.f;   // moon glitter path
  return c;
}
V shadeSurf(V p, V rd, int m) {
  V n = normalAt(p, .004f);
  V base = m == M_BODY ? V(.75f, .75f, .73f) : m == M_WING ? V(.8f, .8f, .78f) : V(.03f, .04f, .05f);
  float dif = max(0.f, dot(n, MOON));
  V c = base * (V(.42f, .44f, .5f) * dif + V(.020f, .025f, .04f) * (.6f + .4f * n.y) + V(.008f, .01f, .013f) * max(0.f, -n.y));
  for (auto &L : lamps) { V dl = L.p - p; float d2 = dot(dl, dl); c += base * L.c * (L.s * .06f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 1.5f)); }
  V h = unit(MOON - rd); float sp = powf(max(0.f, dot(n, h)), m == M_GLASS ? 120.f : 30.f);
  c += V(.5f, .52f, .58f) * sp * (m == M_GLASS ? 1.2f : .25f);
  if (m == M_GLASS) { V q = toPlane(p); c += V(.15f, .5f, .35f) * .05f * smooth(.3f, 0.f, fabsf(q.y - .35f)); }   // instrument glow
  return c;
}
V traceRay(V ro, V rd) {
  Hit h = march(ro, rd, 1e9f);
  float tw = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  V c; float t;
  if (h.t < 1e8f && h.t < tw) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m); }
  else if (tw < 1e8f) { t = tw; c = waterColor(ro + rd * tw, rd); float fog = 1 - expf(-t * .0006f); c = mix(c, V(.018f, .024f, .036f), fog); }
  else { return sky(rd) + lampGlow(ro, rd, 1e9f); }
  // propeller disc (motion blur) in front of the nose
  {
    V oc = toPlane(ro), dd = toPlane(ro + rd) - oc; if (fabsf(dd.x) > 1e-4f) { float tp = (3.75f - oc.x) / dd.x; V q = oc + dd * tp;
      if (tp > 0 && tp < t) { float rr = sqrtf(q.y * q.y + q.z * q.z); if (rr < 1.0f) { float bl = .18f * smooth(1.f, .7f, rr) * (.6f + .4f * sinf(atan2f(q.y, q.z) * 2 + T * 90)); c = mix(c, V(.08f, .08f, .09f), bl); } } }
  }
  return c + lampGlow(ro, rd, t);
}
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  // the plane flies along +x at ~45 m altitude, gently banking
  planePos = V(t * 55.f, 45 + .6f * sinf(t * .7f), 0); planeYaw = 0; planePitch = .04f + .015f * sinf(t * .5f);
  planeBank = .12f * sinf(t * .35f) - .05f;
  buildLamps();
  float u = easeIO(t / 8.f);
  // camera: starts behind-left low, swings to the side, slight lag and shake
  V off = mix(V(-24, 3.f, 15), V(-8, 4.f, 21), u);
  camPos = planePos + off + V(.15f * sinf(t * 3.1f), .12f * sinf(t * 2.3f), 0);
  camFwd = unit(planePos + V(1.5f, .2f, 0) - camPos); fovY = 52 * PI / 180; camRoll = (-2.f + 1.5f * sinf(t * .6f)) * PI / 180;
}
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
  if (argc < 6) { fprintf(stderr, "shots <A> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  float exposure = 2.6f;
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
        acc += traceRay(camPos, unit(fw + rt * sx + up * sy));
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
      V c = img[y * W + x] + (bil(br) * .55f + bil(wide) * .35f);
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

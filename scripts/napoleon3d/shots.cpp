// Napoleon (ESCAPED) — code-made 3D shot: A, a small two-masted brig slipping out to sea at night past a dark island
// with harbour lights; moonlight on the sails, one stern lantern, foam along the hull. Derived from scripts/colton3d/shots.cpp.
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
enum { M_NONE, M_HULL, M_SAIL, M_MAST, M_DECK };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;
// ship frame: bow along +x, up +y, port side -z. shipPos at the waterline.
V shipPos; float shipRoll = 0, shipPitch = 0;
V toShip(V p) { V q = p - shipPos; q = rotZ(q, -shipPitch); q = rotX(q, -shipRoll); return q; }
float hull(V q) {
  // length 26 (x -12..14), beam 3.6, from keel -1.6 to deck 1.4; tapered bow and a slightly narrower stern
  float u = (q.x + 12.f) / 26.f;
  float beam = 1.8f * min(1.f, smooth(0.f, .12f, u) * .35f + .65f) * (1.f - smooth(.62f, 1.f, u) * .92f);
  float depth = q.y < 0 ? 1.6f * (1.f - .5f * smooth(.75f, 1.f, u)) : 2.6f + .6f * smooth(.88f, 1.f, u) + .5f * smooth(.1f, 0.f, u);
  float ry = q.y < 0 ? q.y / depth : q.y / depth;
  float rz = q.z / max(.05f, beam * (q.y < 0 ? sqrtf(max(0.f, 1 - ry * ry)) * .9f + .1f : 1.f));
  float side = (fabsf(rz) - 1.f) * beam * .7f;
  float top = q.y - depth;
  float bottom = -q.y - depth;
  float ends = max(-12.f - q.x, q.x - 14.f);
  return max(max(side, max(top, bottom)), ends);
}
float ship(V p, int &m) {
  V q = toShip(p);
  float d = hull(q); m = M_HULL;
  float deck = sdBox(q - V(.5f, 2.65f, 0), V(11.5f, .05f, 1.5f)); if (deck < d) { d = deck; m = M_DECK; }
  float rail = sdBox(q - V(-10.5f, 3.2f, 0), V(1.4f, .6f, 1.6f)); if (rail < d) { d = rail; m = M_HULL; }   // raised stern
  // masts and bowsprit
  float mast = min(sdSeg(q, V(-3.5f, 2.6f, 0), V(-3.5f, 22.f, 0), .22f), sdSeg(q, V(5.f, 2.6f, 0), V(5.f, 23.f, 0), .24f));
  mast = min(mast, sdSeg(q, V(13.f, 3.4f, 0), V(21.f, 6.f, 0), .14f));
  // yards
  for (int k = 0; k < 3; k++) { float y = 7.5f + k * 5.f, w = 6.8f - k * 1.5f;
    mast = min(mast, min(sdSeg(q, V(-3.2f, y + 4.2f, -w), V(-3.2f, y + 4.2f, w), .1f), sdSeg(q, V(5.3f, y + 4.4f, -w * 1.05f), V(5.3f, y + 4.4f, w * 1.05f), .1f))); }
  if (mast < d) { d = mast; m = M_MAST; }
  // square sails, gently billowed forward (+x) and swaying
  float sail = 1e9f;
  for (int k = 0; k < 3; k++) {
    float y = 7.5f + k * 5.f, w = 6.6f - k * 1.5f;
    for (int j = 0; j < 2; j++) {
      float mx = j ? 5.3f : -3.2f, ww = j ? w * 1.05f : w;
      V s = q - V(mx, y + 2.f, 0);
      float bil = .9f * (1 - (s.z * s.z) / (ww * ww)) * (1 - .3f * (s.y * s.y) / 4.f) * (1 + .05f * sinf(T * 1.3f + k));
      sail = min(sail, sdBox(s - V(bil, 0, 0), V(.05f, 2.1f, ww)));
    }
  }
  // jib: a thin triangle-ish box from the bowsprit to the fore mast
  { V s = q - V(10.f, 9.f, 0); s = rotZ(s, -.62f); sail = min(sail, sdBox(s, V(5.5f, .04f, .04f)) ); }
  if (sail < d) { d = sail; m = M_SAIL; }
  return d;
}
float scene(V p, int &m) { return ship(p, m); }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  V oc = ro - (shipPos + V(2, 10, 0)); float bb = dot(oc, rd), cc = dot(oc, oc) - 22.f * 22.f; float disc = bb * bb - cc;
  if (disc < 0) return {1e9f, M_NONE};
  float t = max(.05f, -bb - sqrtf(disc)); float tend = min(tmax, -bb + sqrtf(disc)); int m = 0;
  for (int i = 0; i < 220 && t < tend; i++) { float d = scene(ro + rd * t, m); if (d < .004f * (1 + t * .02f)) return {t, m}; t += d * .8f; }
  return {1e9f, M_NONE};
}
const V MOON = unit(V(.75f, .16f, -.64f));
struct Lamp { V p; V c; float s; };
vector<Lamp> lamps;
V worldOf(V q) { q = rotX(q, shipRoll); q = rotZ(q, shipPitch); return q + shipPos; }
void buildLamps() {
  lamps.clear();
  float fl = .85f + .15f * sinf(T * 9.f) * sinf(T * 5.3f);
  lamps.push_back({worldOf(V(-12.3f, 4.6f, 0)), V(1.f, .62f, .25f), 1.4f * fl});   // stern lantern
  lamps.push_back({worldOf(V(-9.5f, 2.f, 1.85f)), V(1.f, .55f, .2f), .35f * fl});   // cabin windows
  lamps.push_back({worldOf(V(-8.3f, 2.f, 1.85f)), V(1.f, .55f, .2f), .3f * fl});
}
V lampGlow(V ro, V rd, float tmax) {
  V acc;
  for (auto &L : lamps) {
    V w = L.p - ro; float t = dot(w, rd); if (t < 0 || t > tmax + .5f) continue;
    float d2 = dot(w, w) - t * t; float r = .002f * t + .08f;
    acc += L.c * (L.s * expf(-d2 / (r * r)) * 2.f + L.s * .03f * expf(-sqrtf(max(0.f, d2)) / (1.2f + .02f * t)));
  }
  return acc;
}
// the island behind (left of frame): silhouette by azimuth, harbour town lights low down
float islandH(float az) { float k = smooth(-1.2f, -.2f, az) * smooth(1.3f, .3f, az); return k * (.07f * fbm(az * 3.f + 4, 3.1f) + .02f) + max(0.f, .03f * fbm(az * 6.f + 11, 1.f) - .02f); }
V sky(V d) {
  float up = max(d.y, 0.f);
  V c = mix(V(.020f, .028f, .045f), V(.002f, .003f, .009f), powf(up, .45f));
  float md = dot(d, MOON); c += V(.9f, .9f, .85f) * (smooth(.9996f, .9999f, md) * 6.f) + V(.25f, .27f, .33f) * powf(max(0.f, md), 60) * .5f;
  float su = atan2f(d.x, d.z) * 260, sv = asinf(min(1.f, d.y)) * 260; int iu = (int)floorf(su), iv = (int)floorf(sv);
  if (hf(iu, iv, 5) < .006f && d.y > .06f) { float dx = su - iu - .5f, dy = sv - iv - .5f; c += V(.8f, .85f, 1.f) * expf(-(dx * dx + dy * dy) * 14) * (.4f + hf(iu, iv, 9)); }
  if (d.y > .02f) { float cl = fbm(d.x / d.y * .35f + T * .01f, d.z / d.y * .35f); c = mix(c, V(.05f, .055f, .07f) + V(.12f, .12f, .13f) * powf(max(0.f, md), 8), smooth(.5f, .8f, cl) * .6f * smooth(.02f, .15f, d.y)); }
  float az = atan2f(d.x, -d.z);
  float h = islandH(az);
  if (d.y < h && d.y > -.01f) { c = V(.004f, .005f, .007f);
    float cu = az * 900, cv = d.y * 900; int ju = (int)floorf(cu), jv = (int)floorf(cv);
    if (hf(ju, jv, 31) < .05f && d.y < .012f + .3f * h * hf(ju, 3, 3)) { float dx = cu - ju - .5f, dy = cv - jv - .5f; c += V(1.f, .7f, .38f) * expf(-(dx * dx + dy * dy) * 9) * .8f; } }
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
  c += V(.7f, .72f, .75f) * powf(max(0.f, dot(r, MOON)), 400) * .9f;
  // lantern reflection streak
  for (auto &L : lamps) { V dl = L.p - p; float dd = len(dl); V hv = unit(unit(dl) - rd); c += L.c * L.s * powf(max(0.f, dot(n, hv)), 60) * (3.f / (1 + dd * dd * .02f)); }
  // foam along the hull and a wake behind the stern
  V q = toShip(p);
  float hd = hull(V(q.x, .0f, q.z));
  float wake = q.x < -11.f ? smooth(4.f + (-11.f - q.x) * .25f, 0.f, fabsf(q.z)) * smooth(-60.f, -11.f, q.x) : 0.f;
  float foam = max(smooth(1.2f, 0.f, hd) * (q.x > -12 && q.x < 14 ? 1.f : 0.f), wake * .7f) * smooth(.35f, .7f, fbm(p.x * 1.3f - T * 2.f, p.z * 1.3f));
  c = mix(c, V(.16f, .17f, .2f), foam * .8f);
  return c;
}
V shadeSurf(V p, V rd, int m) {
  V n = normalAt(p, .006f);
  V base = m == M_HULL ? V(.09f, .06f, .045f) : m == M_DECK ? V(.16f, .12f, .08f) : m == M_MAST ? V(.07f, .05f, .035f) : V(.36f, .33f, .27f);
  if (m == M_HULL) { V q = toShip(p); if (fabsf(q.y - 1.9f) < .2f) base = V(.55f, .5f, .38f); }   // a pale stripe along the side
  float dif = m == M_SAIL ? fabsf(dot(n, MOON)) * .8f + .2f : max(0.f, dot(n, MOON));
  V c = base * (V(.42f, .44f, .5f) * dif + V(.020f, .025f, .04f) * (.6f + .4f * n.y));
  for (auto &L : lamps) { V dl = L.p - p; float d2 = dot(dl, dl); c += base * L.c * (L.s * .5f * (m == M_SAIL ? 1.f : max(0.f, dot(n, dl * (1 / sqrtf(d2))))) * (1.f / (d2 + 1.5f))); }
  if (m != M_SAIL) { V h = unit(MOON - rd); c += V(.3f, .32f, .36f) * powf(max(0.f, dot(n, h)), 30) * .2f; }
  if (m == M_SAIL) c += V(.5f, .52f, .58f) * powf(max(0.f, dot(rd, MOON)), 6) * .08f;   // moon shining through the cloth
  return c;
}
V traceRay(V ro, V rd) {
  Hit h = march(ro, rd, 1e9f);
  float tw = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  V c; float t;
  if (h.t < 1e8f && (h.t < tw || (ro + rd * h.t).y > -0.05f) && h.t < tw + 0.f) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m); }
  else if (tw < 1e8f) { t = tw; c = waterColor(ro + rd * tw, rd); float fog = 1 - expf(-t * .0006f); c = mix(c, V(.018f, .024f, .036f), fog); }
  else { return sky(rd) + lampGlow(ro, rd, 1e9f); }
  return c + lampGlow(ro, rd, t);
}
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  shipPos = V(t * 2.2f, 0, 0); shipRoll = .035f * sinf(t * .8f); shipPitch = .015f * sinf(t * .6f + 1);
  buildLamps();
  float u = easeIO(t / 9.f);
  // camera: low on the water off the starboard quarter, slowly drifting forward and closer
  V off = mix(V(-34, 2.2f, 30), V(-14, 3.f, 34), u);
  camPos = shipPos + off + V(.1f * sinf(t * 1.1f), .25f * sinf(t * .9f), 0);
  camFwd = unit(shipPos + V(1.f, 9.5f, 0) - camPos); fovY = 60 * PI / 180; camRoll = (1.5f * sinf(t * .5f)) * PI / 180;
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
  float exposure = 1.7f;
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

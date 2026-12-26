// John Paul Scott (Alcatraz swim, Dec 1962) — code-made 3D shots for the hybrid Short.
// A: swimmer's-eye POV at night, bobbing in black water, drifting towards a lit suspension-bridge tower (Golden Gate, unbranded);
// B: wet rocks and an old brick fort under the bridge deck at night, a flashlight sweeping the rocks, camera tilting up to the deck.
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
enum { M_NONE, M_TOWER, M_DECK, M_CABLE, M_ROCK, M_FORT };
struct Hit { float t; int m; };
V camPos, camFwd; float fovY = 1.f, camRoll = 0;

// =================================================================== the bridge (axis along x, deck at y 64..70, towers at x = ±640)
const float TX = 640, TOP = 227, DECK = 67, ANCH = 983, CZ = 14;
float cableY(float x) { float ax = fabsf(x);
  if (ax < TX) return 72 + (TOP - 72) * (ax / TX) * (ax / TX);
  float u = (ax - TX) / (ANCH - TX); return TOP - (TOP - 40) * (2 * u - u * u) * .5f - (TOP - 40) * .5f * u; }
float cableSlope(float x) { float e = .5f; return (cableY(x + e) - cableY(x - e)) / (2 * e); }
float tower(V p) {             // p relative to tower base centre
  float d = 1e9;
  for (int s = -1; s <= 1; s += 2) {
    float w = mix(6.f, 4.2f, sat(p.y / TOP));
    V q = p - V(0, TOP / 2, s * 16.f);
    float leg = sdBox(V(q.x, q.y, q.z), V(w * .9f, TOP / 2, w));
    // vertical recessed grooves (art-deco stepping)
    leg = max(leg, -sdBox(V(fabsf(q.x) - w * .9f, q.y, q.z), V(.6f, TOP / 2 - 4, w * .35f)));
    d = min(d, leg);
  }
  for (float y : {28.f, 105.f, 145.f, 182.f, 216.f}) {
    float hgt = y > 200 ? 9.f : 5.f;
    d = min(d, sdBox(p - V(0, y, 0), V(4.f, hgt, 16)));
  }
  d = max(d, p.y - TOP - 2);
  return d;
}
float bridge(V p, int &m) {
  float bnd = max(fabsf(p.z) - 40, max(p.y - 240, fabsf(p.x) - 1500)); if (bnd > 5) { m = M_DECK; return bnd; }
  float d = 1e9; m = M_TOWER;
  float tw = tower(V(fabsf(p.x) - TX, p.y, p.z)); d = tw;
  float deck = sdBox(p - V(0, DECK, 0), V(1500, 3.5f, CZ + 1));
  float truss = sdBox(p - V(0, DECK - 7, 0), V(1500, 4.f, CZ));
  // open truss: cut diagonal holes in the side faces
  float hx = fabsf(p.x - roundf(p.x / 7.6f) * 7.6f);
  truss = max(truss, -max(sdBox(V(hx, p.y - (DECK - 7), p.z), V(3.f, 3.f, CZ + 2)), -(fabsf(p.z) - CZ + 1.2f)));
  float dk = min(deck, truss);
  if (dk < d) { d = dk; m = M_DECK; }
  if (fabsf(p.x) < ANCH) {
    float yc = cableY(p.x), c = 1 / sqrtf(1 + cableSlope(p.x) * cableSlope(p.x));
    for (int s = -1; s <= 1; s += 2) {
      float cab = len(V(0, (p.y - yc) * c, p.z - s * CZ)) - .9f;
      // suspenders every 15 m
      float sx = p.x - roundf(p.x / 15.2f) * 15.2f;
      float sus = max(len(V(sx, 0, p.z - s * CZ)) - .18f, max(p.y - yc, DECK + 3 - p.y));
      float cc = min(cab, sus);
      if (cc < d) { d = cc; m = M_CABLE; }
    }
  }
  return d;
}

// =================================================================== the shore at the fort (shot B), around x 720..800, z 20..140
float shore(V p, int &m) {
  m = M_ROCK;
  if (p.x < 600 || p.z < -60 || p.y > 40) return 1e9;
  float n = fbm(p.x * .25f, p.z * .25f), n2 = fbm(p.x * 1.1f + 7, p.z * 1.1f);
  float ground = p.y - (-1.2f + 4.5f * smooth(110, 40, p.z) + 2.2f * n + .7f * n2);
  float boulders = 1e9;
  for (int i = 0; i < 9; i++) {
    V c = V(718 + 30 * hf(i, 1), .2f + .8f * hf(i, 2), 70 + 30 * hf(i, 3)); float r = .8f + 1.6f * hf(i, 4);
    boulders = min(boulders, (len(V((p.x - c.x) / 1.3f, (p.y - c.y), (p.z - c.z))) - r) * .8f + .25f * (vnoise(p.x * 2, p.z * 2 + p.y * 2) - .5f));
  }
  float d = min(ground, boulders);
  float fort = sdBox(p - V(690, 9, -10), V(26, 12, 22));
  fort = min(fort, sdBox(p - V(690, 22, -10), V(27, 1, 23)));
  if (fort < d) { d = fort; m = M_FORT; }
  return d;
}
float scene(V p, int &m) { int m2; float a = bridge(p, m); if (SHOT == 'B') { float b = shore(p, m2); if (b < a) { m = m2; return b; } } return a; }
V normalAt(V p, float e) { int m;
  return unit(V(scene(p + V(e, 0, 0), m) - scene(p - V(e, 0, 0), m), scene(p + V(0, e, 0), m) - scene(p - V(0, e, 0), m), scene(p + V(0, 0, e), m) - scene(p - V(0, 0, e), m))); }
Hit march(V ro, V rd, float tmax) {
  float t = .05f; int m = 0;
  for (int i = 0; i < 220 && t < tmax; i++) {
    float d = scene(ro + rd * t, m);
    if (d < max(.004f, .0007f * t)) return {t, m};
    t += d * .8f;
  }
  return {1e9f, M_NONE};
}

// =================================================================== lights: deck lamps, red aircraft lights, the flashlight
struct Lamp { V p; V c; float s; };
vector<Lamp> lamps;
void buildLamps() {
  lamps.clear();
  for (float x = -1450; x <= 1450; x += 52) for (int s = -1; s <= 1; s += 2) lamps.push_back({V(x, DECK + 6.5f, s * (CZ + .5f)), V(1.f, .62f, .25f), 1.f});
  float blink = .5f + .5f * sinf(T * 3.2f) > .4f ? 1.f : .15f;
  for (int a = -1; a <= 1; a += 2) for (int s = -1; s <= 1; s += 2) lamps.push_back({V(a * TX, TOP + 3, s * 16.f), V(1.f, .08f, .04f), 2.2f * blink});
  for (int a = -1; a <= 1; a += 2) lamps.push_back({V(a * TX, 150, 0), V(1.f, .12f, .05f), 1.4f});
}
V lampGlow(V ro, V rd, float tmax) {
  V acc;
  for (auto &L : lamps) {
    V w = L.p - ro; float t = dot(w, rd); if (t < 0 || t > tmax + 3) continue;
    float d2 = dot(w, w) - t * t; float r = .0016f * t + .35f;
    acc += L.c * (L.s * expf(-d2 / (r * r)) * 1.6f + L.s * .010f * expf(-sqrtf(max(0.f, d2)) / (6 + .02f * t)));
  }
  return acc;
}
V flashO, flashD;
float flashOn = 0;
V flashLight(V p, V n) {
  if (flashOn <= 0) return V(0);
  V dl = p - flashO; float dd = len(dl); V l = dl * (1 / dd);
  float cone = smooth(.965f, .992f, dot(l, flashD));
  return V(1.f, .93f, .78f) * (cone * flashOn * 55.f * max(0.f, -dot(n, l)) / (dd * dd + 4));
}

// =================================================================== sky (night, fog-lit by the city)
V sky(V d) {
  float up = max(d.y, 0.f);
  V zen = V(.004f, .006f, .014f), hor = V(.05f, .035f, .03f);
  V c = mix(hor, zen, powf(up, .35f));
  float az = atan2f(d.x, -d.z);
  // dark headlands behind the bridge
  float hill = .018f + .03f * fbm(az * 3 + 2, 1.3f) + .02f * smooth(-.2f, -.6f, az);
  if (d.y < hill && d.y > -.02f) { c = V(.006f, .006f, .008f);
    float cu = az * 700, cv = d.y * 700; int iu = (int)floorf(cu), iv = (int)floorf(cv);
    if (hf(iu, iv, 21) < .03f) { float dx = cu - iu - .5f, dy = cv - iv - .5f; c += V(1, .75f, .45f) * expf(-(dx * dx + dy * dy) * 10) * .6f; } }
  // drifting fog band
  float f = fbm(az * 2.5f + T * .03f, d.y * 9 - T * .02f);
  c += V(.09f, .065f, .05f) * smooth(.35f, .75f, f) * expf(-up * 6);
  return c;
}

// =================================================================== water
float waveH(float x, float z) {
  float t = T;
  float a = SHOT == 'A' ? 1.f : .6f;
  return a * (.22f * sinf(x * .31f + z * .17f + t * 1.6f) + .14f * sinf(-x * .23f + z * .41f + t * 2.1f) + .09f * sinf(x * .7f - z * .5f + t * 2.9f)
            + .12f * (fbm(x * .4f + t * .25f, z * .4f - t * .2f) - .5f));
}
bool waterHit(V ro, V rd, float tmax, float &tw) {
  float t = .02f, prev = 0, pd = ro.y - waveH(ro.x, ro.z);
  for (int i = 0; i < 140 && t < min(tmax, 90.f); i++) {
    V p = ro + rd * t; float d = p.y - waveH(p.x, p.z);
    if (d < 0) { float a = prev, b = t; for (int k = 0; k < 6; k++) { float mm = (a + b) * .5f; V q = ro + rd * mm; if (q.y - waveH(q.x, q.z) < 0) b = mm; else a = mm; } tw = b; return true; }
    prev = t; pd = d; t += max(.03f, min(1.5f, d * .6f)) + t * .01f;
  }
  if (rd.y < 0) { float tp = -ro.y / rd.y; if (tp > 90 && tp < tmax) { tw = tp; return true; } }
  return false;
}

// =================================================================== shading
V traceRay(V ro, V rd, int depth);
V shadeSurf(V p, V rd, int m) {
  float dist = len(p - camPos);
  V n = normalAt(p, max(.006f, .0007f * dist));
  V base = m == M_TOWER ? V(.62f, .16f, .07f) : m == M_DECK ? V(.5f, .14f, .07f) : m == M_CABLE ? V(.55f, .16f, .08f) : m == M_ROCK ? V(.09f, .085f, .08f) : V(.30f, .17f, .12f);
  if (m == M_ROCK) { float wet = smooth(1.4f, .1f, p.y); base = base * (1 - .5f * wet); }
  if (m == M_FORT) { float bx = fabsf(fmodf(p.x * 2.2f + (fmodf(floorf(p.y * 6), 2.f)) * .5f + 100, 1.f) - .5f), by = fabsf(fmodf(p.y * 6 + 100, 1.f) - .5f); if (bx > .46f || by > .42f) base = base * .5f; }
  V c = base * V(.010f, .012f, .022f) * (.5f + .5f * n.y);
  if (m == M_FORT && n.z > .7f) { float ax = p.x - (roundf((p.x - 690) / 6.5f) * 6.5f + 690); float ay = fmodf(p.y + 100, 7.f) - 3.5f; if (fabsf(ax) < 1.1f && fabsf(ay) < 1.6f && p.y > 2 && p.y < 19 && hf((int)roundf(p.x / 6.5f), (int)floorf(p.y / 7)) < .35f) c += V(1.f, .7f, .35f) * .25f; }
  if (m == M_TOWER || m == M_CABLE) {   // floodlit from below
    float fl = .35f * expf(-max(0.f, p.y - DECK) / 120) + .12f;
    c += base * V(1.f, .7f, .45f) * fl * (.3f + .7f * max(0.f, n.z + .3f * n.y + .4f));
  }
  if (m == M_DECK) { float under = smooth(DECK - 2, DECK - 11, p.y); c += base * V(1.f, .6f, .3f) * (.10f + .15f * under) ; }
  // nearest deck lamps
  float lx = roundf(p.x / 52) * 52;
  for (int k = -1; k <= 1; k++) for (int s = -1; s <= 1; s += 2) {
    V L = V(lx + 52 * k, DECK + 6.5f, s * (CZ + .5f)); V dl = L - p; float d2 = dot(dl, dl);
    c += base * V(1.f, .62f, .25f) * (120.f * max(0.f, dot(n, dl * (1 / sqrtf(d2)))) / (d2 + 20));
  }
  c += base * flashLight(p, n);
  if (m == M_ROCK && p.y < 1.5f) { V h = unit(unit(flashO - p) - rd); c += V(1.f, .9f, .75f) * powf(max(0.f, dot(n, h)), 40) * flashOn * .8f * smooth(.95f, .99f, dot(unit(p - flashO), flashD)); }
  // high fog swallowing the tower tops
  float fogTop = smooth(150, 235, p.y) * smooth(.3f, .7f, fbm(p.x * .004f + T * .05f, p.y * .01f));
  c = mix(c, V(.07f, .05f, .045f), fogTop * .8f);
  return c;
}
V waterColor(V p, V rd, int depth) {
  float e = .05f + .002f * len(p - camPos);
  float h0 = waveH(p.x, p.z), hx = waveH(p.x + e, p.z), hz = waveH(p.x, p.z + e);
  float fade = 1.f / (1 + len(p - camPos) * .06f);
  V n = unit(V(-(hx - h0) / e * fade, 1, -(hz - h0) / e * fade));
  V r = reflect(rd, n); if (r.y < .004f) r.y = .004f; r = unit(r);
  float fr = .02f + .98f * powf(1 - max(0.f, -dot(rd, n)), 5);
  V refl = depth < 1 ? traceRay(p + n * .05f, r, depth + 1) : sky(r);
  V deep = V(.002f, .004f, .006f);
  V c = mix(deep, refl, fr);
  c += flashLight(p, n) * .05f;
  float foam = SHOT == 'B' ? smooth(.55f, .8f, fbm(p.x * 1.5f + T * .6f, p.z * 1.5f)) * smooth(110, 85, p.z) : 0.f;
  c = mix(c, V(.05f, .05f, .055f) + flashLight(p, V(0, 1, 0)) * .5f, foam * .6f);
  return c;
}
V traceRay(V ro, V rd, int depth) {
  float tmax = 6000;
  Hit h = march(ro, rd, tmax);
  float tw; bool w = waterHit(ro, rd, h.t < tmax ? h.t : tmax, tw);
  V c; float t;
  if (w && (h.t >= tmax || tw < h.t)) { t = tw; c = waterColor(ro + rd * tw, rd, depth); }
  else if (h.t < tmax) { t = h.t; c = shadeSurf(ro + rd * h.t, rd, h.m); }
  else { return sky(rd) + lampGlow(ro, rd, 1e9f) * (depth ? .6f : 1.f); }
  float fog = 1 - expf(-t * .00045f); c = mix(c, V(.04f, .03f, .028f), fog * .85f);
  return c + lampGlow(ro, rd, t) * (depth ? .6f : 1.f) * (1 - fog * .6f);
}

// =================================================================== shot timelines
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t; buildLamps(); flashOn = 0;
  if (SHOT == 'A') {        // 7 s: swimmer POV, bobbing, drifting towards the south tower
    float u = t / 7.f;
    float bob = .28f * sinf(t * 1.25f) + .12f * sinf(t * 2.3f + 1);
    camPos = mix(V(430, 0, 820), V(500, 0, 560), u); camPos.y = .55f + bob;
    V target = V(560, 62 + 6 * sinf(t * .9f), 0);
    camFwd = unit(target - camPos); fovY = 56 * PI / 180; camRoll = (3.f * sinf(t * 1.1f) + 1.5f * sinf(t * 2.1f)) * PI / 180;
  } else {                  // 7 s: on the rocks by the fort, flashlight sweep, tilt up to the deck
    float u = easeIO(t / 7.f);
    camPos = mix(V(752, 2.6f, 150), V(748, 2.4f, 144), u);
    V low = V(738, -.8f, 105), high = V(680, 80, 0);
    camFwd = unit(mix(low, high, easeIO((t - 2.2f) / 4.5f)) - camPos); fovY = 62 * PI / 180; camRoll = 0;
    flashOn = 1; flashO = camPos + V(1.2f, -.4f, -.5f);
    float a = -1.1f + .55f * sinf(t * .8f);
    flashD = unit(V(sinf(a) * .5f - .3f, -.42f, -cosf(a) * .2f - .6f));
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
  if (argc < 6) { fprintf(stderr, "shots <A|B> w h first count\n"); return 1; }
  SHOT = argv[1][0]; int W = atoi(argv[2]), H = atoi(argv[3]), first = atoi(argv[4]), count = atoi(argv[5]);
  float bloomK = 1.f; float exposure = SHOT == 'B' ? 2.4f : 2.8f;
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
        acc += traceRay(camPos, unit(fw + rt * sx + up * sy), 0);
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

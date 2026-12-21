// Apollo 8 (SURVIVED 4) - code-made 3D shots for the hybrid Short. SDF/heightfield ray marcher derived from scripts/colton3d/shots.cpp.
// A Saturn V lift-off (morning, smoke, launch tower); B command/service module over the lunar far side, engine burn;
// C Earth rising over the lunar horizon (12 s); E the far side from above, no Earth; D the capsule under three orange-white parachutes over the Pacific at dawn.
// Build: g++ -O3 -march=native -fopenmp -std=c++20 shots.cpp -o shots
// Run: [SPP=n] ./shots <A|B|C|D> <w> <h> <first> <count> > frames.rgb   (30 fps, RGB24 to stdout)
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
enum { M_NONE, M_WHITE, M_SILVER, M_DARK, M_RED, M_TOWER, M_SMOKE, M_PAD, M_CANOPY, M_LINE, M_SHIELD, M_BELL, M_MOON, M_GROUND };
struct Hit { float t; int m; };
V camPos, camFwd, SUN; float fovY = 1.f, camRoll = 0;
float sdCone(V p, float h, float r1, float r2) {   // axis y, from y=0 (radius r1) to y=h (radius r2)
  float hh = h * .5f; p.y -= hh; float qx = sqrtf(p.x * p.x + p.z * p.z), qy = p.y;
  float k2x = r2 - r1, k2y = 2 * hh;
  float cax = qx - min(qx, qy < 0 ? r1 : r2), cay = fabsf(qy) - hh;
  float tt = sat(((r2 - qx) * k2x + (hh - qy) * k2y) / (k2x * k2x + k2y * k2y));
  float cbx = qx - r2 + k2x * tt, cby = qy - hh + k2y * tt;
  float s = (cbx < 0 && cay < 0) ? -1.f : 1.f;
  return s * sqrtf(min(cax * cax + cay * cay, cbx * cbx + cby * cby)); }
float sdCyl(V p, float h, float r) { float dx = sqrtf(p.x * p.x + p.z * p.z) - r, dy = fabsf(p.y - h * .5f) - h * .5f;
  return min(max(dx, dy), 0.f) + sqrtf(max(dx, 0.f) * max(dx, 0.f) + max(dy, 0.f) * max(dy, 0.f)); }
inline float n3(V p) { return (vnoise(p.x + p.y * .71f, p.z - p.y * .53f) + vnoise(p.z * 1.3f + 7 - p.y * .4f, p.x * 1.3f + p.y * .9f)) * .5f; }
float exposure = 1.3f;

// ---------------- A: Saturn V ----------------
float rocketY = 0, smokeT = 0;
float saturn(V p, int &m) {
  p.y -= rocketY;
  float bb = sdCyl(p - V(0, -7, 0), 119, 7.5f); if (bb > 1.5f) { m = M_WHITE; return bb; }
  float d = sdCyl(p, 66.7f, 5.05f); m = M_WHITE;
  d = min(d, sdCone(p - V(0, 66.7f, 0), 6.3f, 5.05f, 3.3f));
  d = min(d, sdCyl(p - V(0, 73, 0), 18.5f, 3.3f));
  d = min(d, sdCone(p - V(0, 91.5f, 0), 8.f, 3.3f, 1.95f));
  float cm = sdCone(p - V(0, 99.5f, 0), 3.6f, 1.95f, .3f); if (cm < d) { d = cm; m = M_SILVER; }
  float les = min(sdCyl(p - V(0, 103, 0), 4.5f, .32f), sdCone(p - V(0, 107.5f, 0), 3.f, .55f, .08f)); if (les < d) { d = les; m = M_RED; }
  float eng = 1e9f; const float ex[5][2] = {{0, 0}, {2.9f, 2.9f}, {-2.9f, 2.9f}, {2.9f, -2.9f}, {-2.9f, -2.9f}};
  for (auto &e : ex) eng = min(eng, sdCone(p - V(e[0], -5.8f, e[1]), 5.8f, 1.8f, .9f));
  if (eng < d) { d = eng; m = M_BELL; }
  for (int k = 0; k < 4; k++) { V q = rotY(p, PI / 4 + k * PI / 2); float fin = sdBox(q - V(6.3f, 3.5f, 0), V(1.6f, 3.5f, .18f)); if (fin < d) { d = fin; m = M_DARK; } }
  return d;
}
float tower(V p, int &m) {
  float d = sdBox(p - V(24, 60, -3), V(5.5f, 60, 5.5f)); m = M_TOWER;
  d = min(d, sdBox(p - V(24, 122, -3), V(13, 1.6f, 1.6f)));
  for (int k = 0; k < 4; k++) { float y = 30 + k * 20; V q = rotY(p - V(19, y, -3), .9f + .1f * k); d = min(d, sdBox(q - V(-6, 0, 0), V(6, 1.2f, 1.2f))); }
  return d;
}
float smoke(V p) {
  if (smokeT <= 0 || p.y > 60) return 1e9f;
  float d = 1e9f;
  for (int i = 0; i < 14; i++) {
    float a = i * TAU / 14 + hf(i, 3) * .4f; float r0 = 16 + 7 * hf(i, 1) + smokeT * (4 + 3 * hf(i, 2));
    float rad = 5 + 4 * hf(i, 4) + smokeT * 1.3f;
    V c = V(cosf(a) * r0, -8 + rad * .55f, sinf(a) * r0);
    d = min(d, len(p - c) - rad);
  }
  float col = sdCyl(p - V(0, -8, 0), 6 + smokeT * 3, 9 + smokeT * 2.5f) ; d = min(d, col);
  float k = 4.f; float h = sat(.5f + .5f * (d - (len(p) - 1e9f)) / k);
  (void)h;
  return d - 2.6f * (n3(p * .18f + V(0, -T * .6f, 0)) - .5f) - 1.2f * (n3(p * .5f) - .5f);
}
float sceneA(V p, int &m) {
  float d = saturn(p, m); int m2;
  float t = tower(p, m2); if (t < d) { d = t; m = m2; }
  float pad = max(sdBox(p - V(0, -4, 0), V(22, 4, 22)), -sdCyl(p - V(0, -9, 0), 10, 7)); if (pad < d) { d = pad; m = M_PAD; }
  float g = p.y + 8; if (g < d) { d = g; m = M_GROUND; }
  float s = smoke(p); if (s < d) { d = s; m = M_SMOKE; }
  return d;
}

// ---------------- B/C: the Moon ----------------
const float RM = 1700.f; float moonBase = -120.f;
float crater(float x, float z, float s, float dep) {
  int cx = (int)floorf(x / s), cz = (int)floorf(z / s); float h = 0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int a = cx + i, b = cz + j; if (hf(a, b, 3) > .42f) continue;
    float px = (a + hf(a, b, 1)) * s, pz = (b + hf(a, b, 2)) * s, r = s * (.15f + .3f * hf(a, b, 4));
    float dd = sqrtf((x - px) * (x - px) + (z - pz) * (z - pz)) / r; if (dd > 1.8f) continue;
    float pr = (dd < 1 ? dd * dd - 1 : 0) + .35f * expf(-(dd - 1) * (dd - 1) / .09f);
    h += dep * (r / (s * .3f)) * pr; }
  return h; }
float moonH(float x, float z) { return 26 * (fbm(x * .003f, z * .003f) - .5f) + crater(x, z, 160, 16) + crater(x + 37, z - 91, 50, 5) + crater(x - 13, z + 7, 16, 1.4f); }
float groundY(float x, float z) { float dx = x - camPos.x, dz = z - camPos.z; return moonBase + moonH(x, z) - (dx * dx + dz * dz) / (2 * RM); }
Hit marchMoon(V ro, V rd, float tmax) {
  float t = .5f, pt = t;
  for (int i = 0; i < 260 && t < tmax; i++) { V p = ro + rd * t; float dh = p.y - groundY(p.x, p.z);
    if (dh < .01f + t * .0008f) { float a = pt, b = t; for (int k = 0; k < 6; k++) { float c = (a + b) * .5f; V q = ro + rd * c; if (q.y - groundY(q.x, q.z) < 0) b = c; else a = c; } return {b, M_MOON}; }
    if (rd.y > 0 && p.y > moonBase + 60) break;
    pt = t; t += max(.08f + t * .003f, dh * .5f); }
  return {1e9f, M_NONE}; }
V moonNormal(V p, float t) { float e = .15f + t * .002f; float h = groundY(p.x, p.z);
  return unit(V(h - groundY(p.x + e, p.z), e, h - groundY(p.x, p.z + e))); }
float moonShadow(V p) { float res = 1, t = 1.f; for (int i = 0; i < 22; i++) { V q = p + SUN * t; float dh = q.y - groundY(q.x, q.z); res = min(res, 10 * dh / t); if (res < 0) return 0; t *= 1.35f; if (q.y > moonBase + 40) break; } return sat(res); }
V moonColor(V p, V rd, float t) {
  V n = moonNormal(p, t);
  float alb = .26f * (.8f + .4f * fbm(p.x * .02f, p.z * .02f)) * (1 - .3f * smooth(.55f, .7f, fbm(p.x * .0015f + 5, p.z * .0015f)));
  float dif = max(0.f, dot(n, SUN)); float sh = dif > 0 ? moonShadow(p + n * .2f) : 0;
  V c = V(alb) * V(1.f, .98f, .95f) * (dif * sh * (SHOT == 'B' ? 2.1f : 1.15f) + .01f);
  if (SHOT == 'C') c += V(alb) * V(.3f, .4f, .6f) * .025f * max(0.f, n.z);   // faint earthshine
  return c; }
V stars(V d) { V c; float su = atan2f(d.x, d.z) * 300, sv = asinf(max(-1.f, min(1.f, d.y))) * 300; int iu = (int)floorf(su), iv = (int)floorf(sv);
  if (hf(iu, iv, 5) < .004f) { float dx = su - iu - .5f, dy = sv - iv - .5f; c += V(.8f, .85f, 1.f) * expf(-(dx * dx + dy * dy) * 14) * (.15f + .35f * hf(iu, iv, 9)); } return c; }
V EDIR; float EAR = .04f;
bool earth(V ro, V rd, V &col) {
  float D = 1000; V ce = ro + EDIR * D; float R = D * sinf(EAR);
  V oc = ro - ce; float b = dot(oc, rd), c = dot(oc, oc) - R * R, h = b * b - c;
  float ang = acosf(min(1.f, dot(rd, EDIR)));
  if (h < 0) { float g = smooth(EAR * 1.12f, EAR, ang); col = V(.25f, .45f, 1.f) * g * .25f * max(0.f, dot(unit(rd - EDIR * dot(rd, EDIR)), SUN) + .2f); return false; }
  V n = unit(oc + rd * (-b - sqrtf(h)));
  V tn = rotY(n, .3f + T * .01f);
  float land = fbm(tn.x * 2.3f + tn.y * 1.2f + 3, tn.z * 2.3f - tn.y * 1.7f);
  V base = mix(V(.03f, .09f, .3f), V(.32f, .28f, .17f), smooth(.56f, .6f, land));
  float cl = fbm(tn.x * 5.f + tn.y * 3 + 11, tn.z * 5 - tn.y * 4); cl = smooth(.48f, .72f, cl + .15f * sinf(tn.y * 9 + tn.x * 4));
  base = mix(base, V(.95f), cl);
  float dif = dot(n, SUN); float lit = smooth(-.06f, .25f, dif);
  col = base * lit * 2.2f;
  float rim = powf(1 - max(0.f, -dot(n, rd)), 3); col += V(.2f, .45f, 1.f) * rim * lit * .8f;
  return true; }

// ---------------- B: command/service module ----------------
V shipPos; float shipRoll = 0, burn = 0;
V toShip(V p) { V q = p - shipPos; q = rotZ(q, PI / 2); return rotY(q, shipRoll); }   // world +x -> local +y (nose)
float csm(V p, int &m) {
  V q = toShip(p); if (len(q - V(0, -4, 0)) > 10) { m = M_WHITE; return len(q - V(0, -4, 0)) - 9; }
  float d = sdCyl(q - V(0, -7.4f, 0), 7.4f, 1.96f); m = M_WHITE;
  float cm = sdCone(q, 3.4f, 1.96f, .32f); if (cm < d) { d = cm; m = M_SILVER; }
  float bell = sdCone(q - V(0, -11.3f, 0), 3.9f, 1.25f, .5f); if (bell < d) { d = bell; m = M_BELL; }
  for (int k = 0; k < 4; k++) { V r = rotY(q, k * PI / 2); float b = sdBox(r - V(2.05f, -2.2f, 0), V(.25f, .45f, .3f)); if (b < d) { d = b; m = M_DARK; } }
  float boom = min(sdSeg(q, V(0, -7.1f, 1.8f), V(0, -9.3f, 3.3f), .07f), (len(q - V(0, -9.6f, 3.6f)) - .55f)); if (boom < d) { d = boom; m = M_SILVER; }
  return d; }
Hit marchObj(V ro, V rd, float tmax, float (*f)(V, int &)) {
  float t = .05f; int m = 0;
  for (int i = 0; i < 200 && t < tmax; i++) { float d = f(ro + rd * t, m); if (d < .002f * (1 + t * .02f)) return {t, m}; t += d * .9f; }
  return {1e9f, M_NONE}; }

// ---------------- D: parachutes ----------------
V capPos; float sway = 0;
V chuteC[3]; V chuteUp[3];
float chutes(V p, int &m) {
  V q0 = p - capPos; if (len(q0 - V(0, 26, 0)) > 34) { m = M_LINE; return len(q0 - V(0, 26, 0)) - 33; }
  float d = 1e9f; m = M_CANOPY;
  V conf = capPos + V(0, 9, 0);
  for (int k = 0; k < 3; k++) {
    V c = chuteC[k], up = chuteUp[k]; V q = p - c;
    float y = dot(q, up); float sh = fabsf(len(q) - 11.f) - .12f; sh = max(sh, 3.f - y);
    if (sh < d) { d = sh; m = M_CANOPY; }
    float rimY = 3.f, rr = sqrtf(121 - 9.f);
    V ax = unit(cross(up, V(0, 0, 1))), az = cross(ax, up);
    for (int i = 0; i < 6; i++) { float a = i * TAU / 6 + k; V e = c + up * rimY + (ax * cosf(a) + az * sinf(a)) * rr; float l = sdSeg(p, e, conf, .05f); if (l < d) { d = l; m = M_LINE; } }
  }
  float lc = sdSeg(p, conf, capPos + V(0, 3.4f, 0), .08f); if (lc < d) { d = lc; m = M_LINE; }
  float cap = sdCone(q0, 3.4f, 1.96f, .35f); if (cap < d) { d = cap; m = M_SILVER; }
  float sh = sdCyl(q0 - V(0, -.25f, 0), .3f, 1.98f); if (sh < d) { d = sh; m = M_SHIELD; }
  return d; }
float waveH(float x, float z) { return .35f * sinf(x * .04f + z * .03f + T * .6f) + .25f * (fbm(x * .05f + T * .05f, z * .05f) - .5f); }

// ---------------- skies ----------------
V skyA(V d) { float up = max(d.y, 0.f); V c = mix(V(.72f, .8f, .9f), V(.2f, .4f, .78f), powf(up, .5f));
  c += V(1.f, .9f, .7f) * powf(max(0.f, dot(d, SUN)), 200) * 3 + V(1.f, .85f, .6f) * powf(max(0.f, dot(d, SUN)), 8) * .15f;
  if (d.y > .01f) { float cl = fbm(d.x / d.y * .4f + T * .02f, d.z / d.y * .4f); c = mix(c, V(.95f, .95f, .97f), smooth(.55f, .8f, cl) * .7f * smooth(.01f, .2f, d.y)); }
  return c; }
V skyD(V d) { float up = max(d.y, 0.f); float sa = max(0.f, dot(unit(V(d.x, 0, d.z)), unit(V(SUN.x, 0, SUN.z))));
  V hor = mix(V(.55f, .32f, .38f), V(1.f, .55f, .25f), powf(sa, 3));
  V c = mix(hor, V(.06f, .1f, .26f), powf(up, .38f));
  c += V(1.f, .75f, .45f) * (smooth(.9993f, .9997f, dot(d, SUN)) * 8 + powf(max(0.f, dot(d, SUN)), 30) * .5f);
  if (d.y > .005f) { float cl = fbm(d.x / d.y * .25f + 3, d.z / d.y * .9f); float k = smooth(.5f, .75f, cl) * smooth(.005f, .08f, d.y) * smooth(.35f, .1f, d.y);
    c = mix(c, mix(V(.35f, .2f, .3f), V(1.f, .6f, .4f), powf(sa, 2)), k * .8f); }
  return c; }
V waterD(V p, V rd) {
  float dist = len(p - camPos); float e = .3f + .002f * dist;
  float h0 = waveH(p.x, p.z), hx = waveH(p.x + e, p.z), hz = waveH(p.x, p.z + e);
  float fade = 1.f / (1 + dist * .004f);
  float n1 = fbm(p.x * .4f + T * .3f, p.z * .4f) - .5f, n2 = fbm(p.x * .4f + 31, p.z * .4f - T * .3f) - .5f;
  V n = unit(V(-(hx - h0) / e * fade + n1 * .3f * fade, 1, -(hz - h0) / e * fade + n2 * .3f * fade));
  V r = reflect(rd, n); if (r.y < .003f) r.y = .003f; r = unit(r);
  float fr = .02f + .98f * powf(1 - max(0.f, -dot(rd, n)), 5);
  V c = mix(V(.01f, .02f, .04f), skyD(r), fr);
  c += V(1.f, .7f, .4f) * powf(max(0.f, dot(r, SUN)), 300) * 3.f;
  return mix(c, skyD(V(rd.x, .002f, rd.z)), 1 - expf(-dist * .0008f)); }

// ---------------- shading ----------------
V baseColor(int m, V p) {
  switch (m) {
    case M_WHITE: {
      if (SHOT == 'A') { V q = p - V(0, rocketY, 0); float a = atan2f(q.z, q.x); int qd = (int)floorf((a + PI) / (PI / 2)) & 1;
        if ((q.y < 9 && q.y > 0 && qd == 0) || (q.y > 36 && q.y < 42 && qd == 1) || (q.y > 73 && q.y < 79 && qd == 0) || (q.y > 66.2f && q.y < 66.9f)) return V(.04f);
        return V(.86f); }
      V q = toShip(p); float st = (fmodf(atan2f(q.z, q.x) + PI, PI / 12) < .05f && q.y < -1 && q.y > -6.5f) ? .55f : 1.f; return V(.8f, .8f, .78f) * st; }
    case M_SILVER: return V(.7f, .72f, .75f);
    case M_DARK: return V(.05f);
    case M_RED: return V(.7f, .12f, .06f);
    case M_TOWER: { float gx = fmodf(fabsf(p.y), 4.f), gz = fmodf(fabsf(p.x + p.z), 3.f); return (gx < .5f || gz < .4f) ? V(.5f, .12f, .07f) : V(.12f, .05f, .04f); }
    case M_SMOKE: return V(.82f, .8f, .78f);
    case M_PAD: return V(.38f, .37f, .35f);
    case M_GROUND: return V(.25f, .27f, .2f) * (.8f + .4f * fbm(p.x * .05f, p.z * .05f));
    case M_CANOPY: { V q = p - capPos; float a = atan2f(q.z, q.x) * 7.f / PI + q.y * .4f; return (((int)floorf(a)) & 1) ? V(.95f, .42f, .12f) : V(.92f, .9f, .86f); }
    case M_LINE: return V(.35f);
    case M_SHIELD: return V(.18f, .1f, .06f);
    case M_BELL: return V(.12f, .12f, .13f);
  }
  return V(.5f); }
V normalF(V p, float e, float (*f)(V, int &)) { int m;
  return unit(V(f(p + V(e, 0, 0), m) - f(p - V(e, 0, 0), m), f(p + V(0, e, 0), m) - f(p - V(0, e, 0), m), f(p + V(0, 0, e), m) - f(p - V(0, 0, e), m))); }
float ao(V p, V n, float (*f)(V, int &), float s) { float o = 0; int m; for (int i = 1; i <= 4; i++) { float h = s * i; o += (h - f(p + n * h, m)) / (float)(1 << i); } return sat(1 - o * 2.f / s); }
float plumeBright() { return SHOT == 'A' ? 1.f : burn; }
V plumeGlowA(V ro, V rd, float tmax) {   // Saturn V exhaust: emissive column from the engines down into the trench and smoke
  float top = rocketY - 5.8f, bot = -14.f; if (top <= bot + .5f) top = bot + .5f;
  float dx = rd.x, dz = rd.z, dd = dx * dx + dz * dz; if (dd < 1e-6f) return V();
  float t0 = -(ro.x * dx + ro.z * dz) / dd; if (t0 < 0) return V();
  V acc; const int N = 24; float span = 26.f, dt = 2 * span / N;
  for (int i = 0; i < N; i++) { float t = t0 - span + (i + .5f) * dt; if (t < 0 || t > tmax) continue; V p = ro + rd * t;
    if (p.y > top + 1 || p.y < bot) continue; float w = 2.4f + (top - p.y) * .16f; float r2 = p.x * p.x + p.z * p.z;
    float k = expf(-r2 / (w * w)) * smooth(top + 1.f, top - 1.f, p.y); float core = expf(-(top - p.y) * .04f);
    acc += mix(V(1.f, .42f, .1f), V(1.f, .92f, .7f), core) * (k * dt * .55f); }
  return acc; }
V lightAt(V p, V n, int m) {
  V c;
  if (SHOT == 'A') {
    float dif = max(0.f, dot(n, SUN)); c = V(1.f, .96f, .9f) * dif * 1.1f + V(.35f, .45f, .6f) * (.35f + .25f * n.y);
    V L = V(0, rocketY - 14, 0) - p; float d2 = dot(L, L); c += V(1.f, .6f, .25f) * (900.f * max(0.f, dot(n, L * (1 / sqrtf(d2)))) / (d2 + 60)) * (m == M_SMOKE ? 1.5f : 1.f);
  } else if (SHOT == 'B') {
    float dif = max(0.f, dot(n, SUN)); c = V(1.f) * dif * .75f + V(.3f) * .08f * max(0.f, -n.y) + V(.02f);
    if (burn > 0) { V L = shipPos - V(14, 0, 0) - p; float d2 = dot(L, L); c += V(1.f, .65f, .35f) * (burn * 30.f * max(0.f, dot(n, L * (1 / sqrtf(d2)))) / (d2 + 4)); }
  } else {
    float dif = max(0.f, dot(n, SUN)); c = V(1.f, .7f, .45f) * dif * 1.3f + mix(V(.25f, .18f, .22f), V(.12f, .16f, .32f), .5f + .5f * n.y) * .6f;
  }
  return c; }
V shade(V ro, V rd, Hit h, float (*f)(V, int &)) {
  V p = ro + rd * h.t; V n = normalF(p, .003f + h.t * .0005f, f);
  V b = baseColor(h.m, p); V c = b * lightAt(p, n, h.m) * (h.m == M_LINE ? 1.f : ao(p, n, f, h.m == M_SMOKE ? 3.f : .6f));
  float sp = (h.m == M_SILVER) ? 1.f : (h.m == M_WHITE || h.m == M_BELL) ? .25f : 0.f;
  if (sp > 0) { V hh = unit(SUN - rd); c += V(1.f, .95f, .9f) * powf(max(0.f, dot(n, hh)), h.m == M_SILVER ? 90.f : 25.f) * sp * 1.5f;
    if (h.m == M_SILVER) { V r = reflect(rd, n); c += (SHOT == 'D' ? skyD(r) : SHOT == 'A' ? skyA(r) : V(r.y < 0 ? .05f : 0.f)) * .35f; } }
  if (h.m == M_CANOPY) c += b * V(1.f, .7f, .4f) * powf(max(0.f, dot(rd, SUN)), 3) * .9f;   // light through the canopy
  if (h.m == M_BELL && SHOT == 'B' && burn > 0) { V q = toShip(p); c += V(1.f, .7f, .4f) * burn * 2.f * smooth(-9.5f, -11.3f, q.y) * max(0.f, -n.y * 0 + 1) * .6f; }
  return c; }
V traceRay(V ro, V rd) {
  if (SHOT == 'A') {
    Hit h = marchObj(ro, rd, 2500, sceneA); V c; float t = h.t;
    if (h.t < 1e8f) { c = shade(ro, rd, h, sceneA); float fog = 1 - expf(-h.t * .00035f); c = mix(c, V(.7f, .78f, .88f), fog); }
    else { c = skyA(rd); t = 1e9f; }
    return c + plumeGlowA(ro, rd, t);
  }
  if (SHOT == 'B') {
    Hit hs = marchObj(ro, rd, 200, csm); Hit hm = marchMoon(ro, rd, hs.t < 1e8f ? hs.t : 4000);
    V c; float t;
    if (hs.t < hm.t) { c = shade(ro, rd, hs, csm); t = hs.t; } else if (hm.t < 1e8f) { c = moonColor(ro + rd * hm.t, rd, hm.t); t = hm.t; } else { c = stars(rd); t = 1e9f; }
    if (burn > 0) {   // faint exhaust plume behind the engine bell
      V a = shipPos - V(11.3f, 0, 0), bdir = V(-1, 0, 0); V w = ro - a; float b = dot(rd, bdir);
      float den = 1 - b * b; if (den > 1e-5f) { float s = (dot(w, bdir) - dot(w, rd) * b) / den; s = max(0.f, min(40.f, s)); float tt = dot(a + bdir * s - ro, rd);
        if (tt > 0 && tt < t) { V cp = ro + rd * tt; float dd = len(cp - (a + bdir * s)); float wd = .5f + s * .18f; c += V(1.f, .7f, .45f) * burn * expf(-dd * dd / (wd * wd)) * expf(-s * .08f) * 1.6f; } } }
    return c;
  }
  if (SHOT == 'C' || SHOT == 'E') {
    Hit hm = marchMoon(ro, rd, 4000);
    if (hm.t < 1e8f) return moonColor(ro + rd * hm.t, rd, hm.t);
    V e; if (earth(ro, rd, e)) return e; return stars(rd) + e;
  }
  // D
  Hit h = marchObj(ro, rd, 1500, chutes); float tw = rd.y < 0 ? -ro.y / rd.y : 1e9f;
  if (h.t < 1e8f && h.t < tw) { V c = shade(ro, rd, h, chutes); return mix(c, skyD(V(rd.x, .02f, rd.z)), 1 - expf(-h.t * .0006f)); }
  if (tw < 1e8f) return waterD(ro + rd * tw, rd);
  return skyD(rd);
}
inline float easeIO(float t) { t = sat(t); return t * t * (3 - 2 * t); }
void setup(float t) {
  T = t;
  if (SHOT == 'A') {   // ignition hold, lift-off at 1.5 s, camera low on the ground tilting up with the rocket
    SUN = unit(V(-.55f, .5f, .65f)); exposure = .95f;
    float tl = max(0.f, t - 1.2f); rocketY = .5f * 3.2f * tl * tl; smokeT = t + .5f;
    camPos = V(-70 + 6 * easeIO(t / 7), 6.f, 105 - 8 * easeIO(t / 7));
    V look = V(0, mix(48.f, rocketY + 62, easeIO(t / 7)), 0);
    camFwd = unit(look - camPos); fovY = 58 * PI / 180; camRoll = 0;
  } else if (SHOT == 'B') {   // CSM over the far side; engine lights at 2.4 s
    SUN = unit(V(.35f, .32f, .88f)); exposure = 1.2f;
    shipPos = V(t * 32.f, 0, 0); shipRoll = t * .05f; burn = smooth(2.4f, 2.7f, t) * (.85f + .15f * sinf(t * 37));
    float u = easeIO(t / 7);
    V off = V(mix(-34.f, 2.f, u), mix(9.f, 5.f, u), mix(30.f, 36.f, u));
    camPos = shipPos + off + V(.1f * sinf(t * 2.1f), .08f * sinf(t * 1.7f), 0);
    camFwd = unit(shipPos + V(-4, -6.f, 0) - camPos); fovY = 52 * PI / 180; camRoll = -3 * PI / 180;
  } else if (SHOT == 'C') {   // over the lunar horizon, Earth climbing into view
    SUN = unit(V(-.85f, .3f, .4f)); exposure = 1.25f; moonBase = -45.f;
    camPos = V(0, 0, -t * 28.f);
    float dip = sqrtf(2 * 45.f / RM);
    float el = -dip - EAR * 2.3f + EAR * 4.7f * easeIO((t - 3.f) / 4.5f) + .004f;
    EDIR = unit(V(sinf(.05f) * cosf(el), sinf(el), -cosf(.05f) * cosf(el)));
    float pitch = -dip + .02f; camFwd = unit(V(.03f, sinf(pitch), -cosf(pitch))); fovY = 22 * PI / 180; camRoll = 0;
  } else if (SHOT == 'E') {   // E: looking down on the far side, low sun, long crater shadows, drifting forward
    SUN = unit(V(-.9f, .22f, .1f)); exposure = 1.3f; moonBase = -260.f;
    camPos = V(t * 4.f, 0, -t * 34.f); EDIR = V(0, -1, 0);
    camFwd = unit(V(.05f, -.62f, -1.f)); fovY = 50 * PI / 180; camRoll = 4 * PI / 180 * sinf(t * .3f);
  } else {   // D: capsule under three chutes, dawn over the Pacific
    SUN = unit(V(.85f, .06f, -.52f)); exposure = 1.35f;
    capPos = V(0, 420 - 9 * t, 0); sway = .06f * sinf(t * .8f);
    for (int k = 0; k < 3; k++) { float a = k * TAU / 3 + .3f; V up = unit(V(cosf(a) * .38f + sway, 1, sinf(a) * .38f)); chuteUp[k] = up; chuteC[k] = capPos + V(0, 9, 0) + up * 25.f; }
    float u = easeIO(t / 7); float ca = mix(-.5f, .1f, u);
    camPos = capPos + V(sinf(ca) * 50, mix(-18.f, -10.f, u), cosf(ca) * 50);
    camFwd = unit(capPos + V(0, 20, 0) - camPos); fovY = 60 * PI / 180; camRoll = 2 * PI / 180;
  }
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
    vector<V> img(W * H); vector<uint8_t> out(W * H * 3);
  int SPP = getenv("SPP") ? atoi(getenv("SPP")) : 4;
  const float jit[4][2] = {{.125f, .375f}, {.625f, .125f}, {.375f, .875f}, {.875f, .625f}};
  for (int f = first; f < first + count; f++) {
    setup(f / FPS);
    V fw = camFwd, rt = unit(cross(fw, V(0, 1, 0))), up = cross(rt, fw);
    rt = rotAxis(rt, fw, camRoll); up = rotAxis(up, fw, camRoll);
    float th = tanf(fovY / 2), asp = (float)W / H;
    #pragma omp parallel for schedule(dynamic, 2)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      V acc;
      for (int s = 0; s < SPP; s++) {
        float sx = ((x + jit[s][0]) / W * 2 - 1) * th * asp, sy = (1 - (y + jit[s][1]) / H * 2) * th;
        acc += traceRay(camPos, unit(fw + rt * sx + up * sy));
      }
      img[y * W + x] = acc * (exposure / SPP);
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


// Chronos Galaxy shared 3D look — the "8 keywords" (owner, 25 Dec 2026) as ready helpers for our C++ SDF ray marchers.
//   1 procedural modeling  -> woodPlanks(), sailCloth(), opRep()/cellId() for repeated detail (gunports, posts, windows)
//   2 PBR materials        -> Mat + shadePBR() (GGX specular, roughness, metalness, Fresnel)
//   3 instancing           -> opRep()/cellId()/cellRand(): one SDF drawn many times, each copy varied by its cell hash
//   4 shadow mapping       -> softShadow() (penumbra soft shadows by sphere tracing)
//   5 water shader         -> waterNormal() + fresnel() (moving waves; reflect the scene with the returned normal)
//   6 emissive lighting    -> Lamp, lampLight(), lampGlow() (glowing source + warm light it throws on nearby surfaces)
//   7 particle systems     -> Particle, emitParticles(), splatParticles() (sparks, spray, embers, dust, snow; screen-space splats)
//   8 bloom & color grade  -> postFrame(): bloom (two radii), vignette, ACES, split-tone grade (golden highs, deep blue shadows), grain
// Include AFTER the episode file defines V, dot, len, unit, cross, mix, sat, smooth, reflect, hf, fbm (the shared header block of
// every scripts/*3d/shots.cpp). Header-only, no dependencies, OpenMP-friendly.
#pragma once
#include <functional>

namespace look {

// ---------------------------------------------------------------- 2 PBR materials
struct Mat { V albedo; float rough = .7f, metal = 0.f; V emit = V(0); float trans = 0.f; };   // trans: light through thin cloth
inline float fresnel(float cosT, float f0 = .04f) { return f0 + (1 - f0) * powf(1 - sat(cosT), 5); }
// One light. n normal, v towards the eye, l towards the light, lc light colour * intensity (already attenuated, shadowed).
inline V shadePBR(const Mat &m, V n, V v, V l, V lc) {
  float ndl = dot(n, l);
  V diff = m.albedo * (1 - m.metal) * (1 / PI);
  V out = diff * lc * max(0.f, ndl) * PI;                                    // Lambert (PI folded into lc scale)
  if (m.trans > 0 && ndl < 0) out += m.albedo * lc * (-ndl * m.trans);      // backlit cloth / paper
  if (ndl <= 0) return out;
  V h = unit(l + v); float ndh = max(0.f, dot(n, h)), ndv = max(1e-3f, dot(n, v)), a = max(.03f, m.rough * m.rough), a2 = a * a;
  float D = a2 / (PI * powf(ndh * ndh * (a2 - 1) + 1, 2));
  float k = (m.rough + 1) * (m.rough + 1) / 8, G = (ndl / (ndl * (1 - k) + k)) * (ndv / (ndv * (1 - k) + k));
  V f0 = mix(V(.04f), m.albedo, m.metal); float fh = powf(1 - max(0.f, dot(h, v)), 5);
  V F = f0 + (V(1) - f0) * fh;
  return out + F * lc * (D * G / (4 * ndv * ndl + 1e-4f) * ndl * PI * .25f);
}
// ambient: sky light from above + bounce from below, scaled by an AO term
inline V ambient(const Mat &m, V n, V skyC, V groundC, float ao = 1.f) { return m.albedo * (1 - m.metal * .7f) * mix(groundC, skyC, n.y * .5f + .5f) * ao; }

// ---------------------------------------------------------------- 4 shadow mapping (soft)
// scene(p) -> distance. k: penumbra sharpness (8 = soft, 32 = hard).
template <class F> inline float softShadow(F scene, V ro, V rd, float tmin, float tmax, float k = 10.f, int steps = 40) {
  float res = 1, t = tmin, ph = 1e9f;
  for (int i = 0; i < steps && t < tmax; i++) {
    float h = scene(ro + rd * t); if (h < 1e-3f) return 0;
    float y = h * h / (2 * ph), d = sqrtf(max(0.f, h * h - y * y)); res = min(res, k * d / max(1e-4f, t - y)); ph = h; t += max(.02f, h * .9f);
  }
  return sat(res) * sat(res) * (3 - 2 * sat(res));
}
template <class F> inline float ao(F scene, V p, V n, float s = .25f) {   // 5-tap ambient occlusion
  float o = 0, w = 1; for (int i = 1; i <= 5; i++) { float h = s * i; o += w * (h - scene(p + n * h)); w *= .6f; } return sat(1 - o * 1.4f / s);
}

// ---------------------------------------------------------------- 1 procedural detail (albedo/roughness/normal bumps, no extra geometry)
// Wood planks along u (length) stacked in v; returns albedo, writes roughness and a groove factor (0 in a seam).
inline V woodPlanks(float u, float v, V base, float plank, float &rough, float &groove) {
  float row = floorf(v / plank), fv = v / plank - row;
  float off = hf((int)row, 3) * 7.f, seg = floorf((u + off) / 6.f), fu = (u + off) / 6.f - seg;
  groove = smooth(0.f, .06f, fv) * smooth(1.f, .94f, fv) * smooth(0.f, .01f, fu) * smooth(1.f, .99f, fu);
  float grain = fbm(u * 1.7f, v * 18.f + row * 3.1f), tone = .78f + .34f * hf((int)row, (int)seg, 5);
  rough = .55f + .3f * grain;
  return base * (tone * (.8f + .4f * grain)) * (.55f + .45f * groove);
}
// Sail cloth: vertical panels with seams, a little weathering. u across, v down (metres).
inline V sailCloth(float u, float v, V base) {
  float panel = fabsf(fmodf(u + 100.f, 1.1f) - .55f), seam = smooth(.53f, .55f, panel);
  float dirt = fbm(u * .3f, v * .3f), streak = fbm(u * 2.f, v * .15f);
  return base * (.86f + .2f * dirt - .1f * streak) * (1 - .22f * seam);
}

// ---------------------------------------------------------------- 3 instancing (domain repetition)
inline float opRep(float x, float c) { return x - c * floorf(x / c + .5f); }
inline int cellId(float x, float c) { return (int)floorf(x / c + .5f); }
inline float cellRand(int i, int j = 0, int salt = 0) { return hf(i, j, 101 + salt); }

// ---------------------------------------------------------------- 5 water shader
// h(x,z): the big swell; returns a normal with fine moving ripples, faded with distance.
template <class H> inline V waterNormal(H h, V p, float dist, float t) {
  float e = .25f + .002f * dist, h0 = h(p.x, p.z), hx = h(p.x + e, p.z), hz = h(p.x, p.z + e);
  float fade = 1.f / (1 + dist * .004f);
  float r1 = fbm(p.x * .55f + t * .35f, p.z * .55f) - .5f, r2 = fbm(p.x * .55f + 31, p.z * .55f - t * .35f) - .5f;
  float r3 = fbm(p.x * 2.1f - t * .9f, p.z * 2.1f + 5) - .5f;
  return unit(V(-(hx - h0) / e * fade + (r1 * .3f + r3 * .12f) * fade, 1, -(hz - h0) / e * fade + (r2 * .3f + r3 * .12f) * fade));
}

// ---------------------------------------------------------------- 6 emissive lighting
struct Lamp { V p; V c; float s; float r = .08f; };   // position, colour, strength, visible core radius
inline V lampLight(const Lamp &L, V p, V &l) { V d = L.p - p; float d2 = dot(d, d); l = d * (1 / sqrtf(d2)); return L.c * (L.s / (d2 + 1.f)); }
inline V lampGlow(const std::vector<Lamp> &ls, V ro, V rd, float tmax) {   // the lamp core + a halo in the air along the ray
  V acc;
  for (auto &L : ls) { V w = L.p - ro; float t = dot(w, rd); if (t < 0 || t > tmax + .5f) continue;
    float d2 = max(0.f, dot(w, w) - t * t), r = L.r + .0015f * t;
    acc += L.c * (L.s * (expf(-d2 / (r * r)) * 2.f + .045f * expf(-sqrtf(d2) / (1.f + .02f * t)))); }
  return acc;
}

// ---------------------------------------------------------------- 7 particle systems
struct Particle { V p; V c; float size; };
// n particles from a deterministic emitter: pos(i, age) and colour/size per particle; life = loop length in seconds.
inline std::vector<Particle> emitParticles(int n, float t, float life, const std::function<Particle(int, float, float)> &spawn) {
  std::vector<Particle> out; out.reserve(n);
  for (int i = 0; i < n; i++) { float ph = hf(i, 7, 77) * life, age = fmodf(t + ph, life) / life; out.push_back(spawn(i, age, hf(i, 9, 99))); }
  return out;
}
// Splat particles into an HDR image (before postFrame). project: world -> (x, y, depth) in pixels; depthBuf to hide them behind geometry.
template <class P> inline void splatParticles(std::vector<V> &img, const std::vector<float> &depth, int w, int h, const std::vector<Particle> &ps, P project) {
  for (auto &q : ps) { float x, y, z; if (!project(q.p, x, y, z) || z <= 0) continue;
    float r = max(.6f, q.size * h / z); int x0 = (int)(x - 3 * r), x1 = (int)(x + 3 * r), y0 = (int)(y - 3 * r), y1 = (int)(y + 3 * r);
    for (int yy = max(0, y0); yy <= min(h - 1, y1); yy++) for (int xx = max(0, x0); xx <= min(w - 1, x1); xx++) {
      if (depth[yy * w + xx] < z) continue; float dx = xx + .5f - x, dy = yy + .5f - y; img[yy * w + xx] += q.c * expf(-(dx * dx + dy * dy) / (r * r)); } }
}

// ---------------------------------------------------------------- 8 bloom & colour grading
struct Grade { float exposure = 1.f, bloom = .6f, thresh = .7f, vignette = .55f, contrast = 1.12f, sat = 1.f, grain = .02f;
  V highs = V(1.06f, 1.f, .9f), shadows = V(.88f, .95f, 1.1f); };     // golden highlights, deep blue shadows
inline V acesFit(V x) { auto f = [](float v) { return sat((v * (2.51f * v + .03f)) / (v * (2.43f * v + .59f) + .14f)); }; return {f(x.x), f(x.y), f(x.z)}; }
inline void blurBuf(std::vector<V> &img, int w, int h, int r) {
  std::vector<V> tmp(img.size()); std::vector<float> k(2 * r + 1); float s = 0;
  for (int i = -r; i <= r; i++) { k[i + r] = expf(-i * i / (2.f * (r / 2.f) * (r / 2.f))); s += k[i + r]; } for (auto &v : k) v /= s;
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { V a; for (int i = -r; i <= r; i++) a += img[y * w + min(w - 1, max(0, x + i))] * k[i + r]; tmp[y * w + x] = a; }
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { V a; for (int i = -r; i <= r; i++) a += tmp[min(h - 1, max(0, y + i)) * w + x] * k[i + r]; img[y * w + x] = a; }
}
// HDR linear image -> 8-bit sRGB with bloom, vignette, ACES, split-tone grade, contrast and grain.
inline void postFrame(const std::vector<V> &hdr, std::vector<uint8_t> &out, int W, int H, int frame, const Grade &g) {
  int bw = W / 4, bh = H / 4; std::vector<V> br(bw * bh);
  for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) { V a; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { V c = hdr[(y * 4 + j) * W + x * 4 + i] * g.exposure;
    a += V(max(0.f, c.x - g.thresh), max(0.f, c.y - g.thresh), max(0.f, c.z - g.thresh)); } br[y * bw + x] = a * (1 / 16.f); }
  std::vector<V> wide = br; blurBuf(br, bw, bh, 6); blurBuf(wide, bw, bh, 22);
  #pragma omp parallel for
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
    float fx = min(bw - 1.f, max(0.f, x / 4.f - .5f)), fy = min(bh - 1.f, max(0.f, y / 4.f - .5f)); int ix = (int)fx, iy = (int)fy, ix1 = min(bw - 1, ix + 1), iy1 = min(bh - 1, iy + 1);
    float ax = fx - ix, ay = fy - iy;
    auto bil = [&](std::vector<V> &b) { return mix(mix(b[iy * bw + ix], b[iy * bw + ix1], ax), mix(b[iy1 * bw + ix], b[iy1 * bw + ix1], ax), ay); };
    V c = hdr[y * W + x] * g.exposure + (bil(br) * .6f + bil(wide) * .4f) * g.bloom;
    float vx = (x + .5f) / W - .5f, vy = (y + .5f) / H - .5f; c = c * (1 - g.vignette * (vx * vx + vy * vy) * 1.6f);
    c = acesFit(c);
    float lum = dot(c, V(.2126f, .7152f, .0722f)), t = smooth(.05f, .6f, lum);
    c = c * mix(g.shadows, g.highs, t);                                       // split tone
    c = mix(V(lum), c, g.sat);
    for (int k = 0; k < 3; k++) { float v = k == 0 ? c.x : k == 1 ? c.y : c.z; v = powf(sat(v), 1 / 2.2f);
      v = sat((v - .5f) * g.contrast + .5f) + (hf(x, y, frame) - .5f) * g.grain; out[(y * W + x) * 3 + k] = (uint8_t)(sat(v) * 255 + .5f); }
  }
}

}  // namespace look

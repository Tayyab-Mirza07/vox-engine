#!/usr/bin/env python3
""""Alive photo": a still (old PD photo or AI still) turned into a short living shot.
Builds on scripts/parallax.py (MiDaS depth, 2.5D camera move) and adds light:

  * relighting from depth normals: a soft key light that slowly travels across the picture
  * a warm light pool (gas lamp / window) whose centre drifts, with a gentle flicker
  * optional light rays (god rays) from a point, dust motes that sparkle when they cross the light
  * depth haze, sepia/warm grade for old photos, vignette, film grain, tiny gate weave

  python3 scripts/alive.py <image> <out.mp4> [--frames 300] [--move dolly|left|right|up|down|orbit]
         [--amp 0.03] [--zoom 1.0:1.07] [--focus 0.45] [--pos 0.5:0.5]
         [--key 0.6] [--light 0.3:0.25] [--drift 0.15] [--pool 0.35] [--flicker 0.04]
         [--rays] [--dust 120] [--haze 0.15] [--tone sepia|warm|cool|none] [--grain 0.04]

Output: 1080x1920, 30 fps, crf 20 capped at 9 Mbit/s (film grain makes uncapped files ~100 MB).
"""
import argparse
import os
import subprocess
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parallax import W, H, cover, depth_map  # noqa: E402

TONES = {  # BGR multipliers applied to a luminance image
    'sepia': (0.84, 0.95, 1.05),
    'warm': (0.90, 0.98, 1.06),
    'cool': (1.06, 1.0, 0.92),
}


def smoothstep(t: float) -> float:
    return t * t * (3 - 2 * t)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('image')
    ap.add_argument('out')
    ap.add_argument('--frames', type=int, default=300)
    ap.add_argument('--move', default='dolly', choices=['dolly', 'left', 'right', 'up', 'down', 'orbit'])
    ap.add_argument('--amp', type=float, default=0.03)
    ap.add_argument('--zoom', default='1.0:1.07')
    ap.add_argument('--focus', type=float, default=0.45)
    ap.add_argument('--pos', default='0.5:0.5')
    ap.add_argument('--key', type=float, default=0.55, help='strength of the depth-normal relight')
    ap.add_argument('--light', default='0.3:0.25', help='light position x:y (0..1) at the start')
    ap.add_argument('--drift', type=float, default=0.15, help='how far the light travels (fraction of the frame)')
    ap.add_argument('--pool', type=float, default=0.35, help='strength of the warm light pool')
    ap.add_argument('--flicker', type=float, default=0.035)
    ap.add_argument('--rays', action='store_true')
    ap.add_argument('--dust', type=int, default=110)
    ap.add_argument('--haze', type=float, default=0.12)
    ap.add_argument('--tone', default='sepia', choices=['sepia', 'warm', 'cool', 'none'])
    ap.add_argument('--grain', type=float, default=0.035)
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--model', default=os.environ.get('MIDAS_ONNX', os.path.expanduser('~/.cache/midas/model-small.onnx')))
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)

    z0, z1 = (float(v) for v in a.zoom.split(':'))
    pos = tuple(float(v) for v in a.pos.split(':'))
    lx0, ly0 = (float(v) for v in a.light.split(':'))
    margin = 1.0 + 2.5 * a.amp
    img = cv2.imread(a.image, cv2.IMREAD_COLOR)
    src = cover(img, margin, pos).astype(np.float32) / 255.0
    sh, sw = src.shape[:2]
    if a.tone != 'none':  # old photos: rebuild colour from luminance so stains and colour casts become one even tone
        lum = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY)
        lum = cv2.createCLAHE(clipLimit=1.15, tileGridSize=(8, 8)).apply((lum * 255).astype(np.uint8)).astype(np.float32) / 255
        t = np.array(TONES[a.tone], np.float32)
        src = np.clip(lum[..., None] * t, 0, 1) * 0.85 + src * 0.15 if a.tone != 'sepia' else np.clip(lum[..., None] * t, 0, 1)

    d_raw = depth_map((src * 255).astype(np.uint8), a.model)  # 1 near .. 0 far
    d = d_raw - a.focus
    # normals from a well-smoothed depth (old photos give noisy depth)
    # relief normals from the photo's own shading (local folds, faces, cloth): no silhouette rim like depth normals
    hgt = cv2.GaussianBlur(cv2.cvtColor(src, cv2.COLOR_BGR2GRAY), (0, 0), 9)
    gx_ = cv2.Sobel(hgt, cv2.CV_32F, 1, 0, ksize=5)
    gy_ = cv2.Sobel(hgt, cv2.CV_32F, 0, 1, ksize=5)
    k = 0.45
    nx, ny, nz = -gx_ * k, -gy_ * k, np.ones_like(hgt)
    # subject light: near things catch a little more light (smooth, so no edge band)
    dsm = cv2.GaussianBlur(d_raw, (0, 0), 30)
    nl = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx, ny, nz = nx / nl, ny / nl, nz / nl

    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    # dust motes in source space: x, y, depth, size, phase
    motes = np.column_stack([rng.random(a.dust), rng.random(a.dust), rng.random(a.dust),
                             rng.uniform(1.0, 3.2, a.dust), rng.random(a.dust) * 6.28])
    flick_phase = rng.random(4) * 6.28
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                           '-c:v', 'libx264', '-crf', '20', '-maxrate', '9M', '-bufsize', '18M', '-preset', 'medium', '-pix_fmt', 'yuv420p', a.out], stdin=subprocess.PIPE)
    vign = ((gx / W - 0.5) ** 2 * 1.2 + (gy / H - 0.47) ** 2 * 0.9)
    vign = np.clip(1.0 - vign * 1.35, 0.35, 1.0)[..., None]
    for i in range(a.frames):
        t = i / max(1, a.frames - 1)
        e = smoothstep(t)
        u = e * 2 - 1
        if a.move == 'dolly':
            dx, dy, zp = 0.0, 0.0, e
        elif a.move == 'left':
            dx, dy, zp = u, 0.0, 0.0
        elif a.move == 'right':
            dx, dy, zp = -u, 0.0, 0.0
        elif a.move == 'up':
            dx, dy, zp = 0.0, u, 0.0
        elif a.move == 'down':
            dx, dy, zp = 0.0, -u, 0.0
        else:
            dx, dy, zp = np.sin(u * 1.3), 0.25 * np.cos(u * 1.3), 0.3 * e
        z = z0 + (z1 - z0) * e
        amp = a.amp * W
        cx, cy = sw / 2, sh / 2
        # tiny gate weave, like a projected print
        wx = 0.6 * np.sin(i * 0.37) + 0.4 * np.sin(i * 0.11 + 1)
        wy = 0.5 * np.sin(i * 0.29 + 2)
        bx = (cx + (gx - W / 2) / z).astype(np.float32)
        by = (cy + (gy - H / 2) / z).astype(np.float32)
        dd = cv2.remap(d, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        zz = z * (1.0 + 0.06 * zp * np.clip(dd, -1, 1))
        mx = (cx + (gx - W / 2) / zz - dd * dx * amp + wx).astype(np.float32)
        my = (cy + (gy - H / 2) / zz - dd * dy * amp + wy).astype(np.float32)
        frame = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fnx = cv2.remap(nx, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fny = cv2.remap(ny, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fnz = cv2.remap(nz, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fd = cv2.remap(d_raw, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

        # light that travels: position in screen space
        lx = (lx0 + a.drift * e) * W
        ly = (ly0 + 0.35 * a.drift * np.sin(e * 3.14)) * H
        fl = 1.0 + a.flicker * (0.6 * np.sin(i * 0.9 + flick_phase[0]) + 0.4 * np.sin(i * 2.3 + flick_phase[1])
                                + 0.3 * np.sin(i * 5.1 + flick_phase[2]))
        Lx, Ly, Lz = (lx - gx) / W, (ly - gy) / H, 0.55
        ll = np.sqrt(Lx * Lx + Ly * Ly + Lz * Lz)
        ndl = np.clip((fnx * Lx + fny * Ly + fnz * Lz) / ll, 0, 1)
        relight = 1.0 + a.key * (ndl - Lz / ll) + 0.18 * a.key * (cv2.remap(dsm, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) - 0.5)
        r2 = ((gx - lx) / W) ** 2 + ((gy - ly) / H) ** 2 * 0.55
        pool = np.exp(-r2 / 0.09)
        light = (relight * (1.0 - 0.25 * a.pool + a.pool * 0.9 * pool) * fl)[..., None]
        warm = np.stack([1.0 - 0.10 * pool, 1.0 - 0.03 * pool, 1.0 + 0.06 * pool], -1)
        out = frame * light * warm
        if a.haze > 0:  # far things fade into a warm haze, lit more near the light
            hz = (a.haze * (1 - fd) * (0.55 + 0.45 * pool))[..., None]
            out = out * (1 - hz) + np.array([0.42, 0.50, 0.58], np.float32) * hz
        if a.rays:  # radial blur of the bright parts towards the light
            br = np.clip(out.mean(-1) - 0.55, 0, 1)
            small = cv2.resize(br, (W // 4, H // 4))
            acc = np.zeros_like(small)
            for s in range(14):
                sc = 1.0 - s * 0.03
                M = np.float32([[sc, 0, (1 - sc) * lx / 4], [0, sc, (1 - sc) * ly / 4]])
                acc += cv2.warpAffine(small, M, (W // 4, H // 4), borderMode=cv2.BORDER_CONSTANT) * (1 - s / 14)
            rays = cv2.resize(acc / 7.0, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
            out = out + rays * np.array([0.30, 0.42, 0.55], np.float32) * fl
        out *= vign
        # dust motes drawn after grading so they read as light
        if a.dust:
            ov = np.zeros((H, W), np.float32)
            for (mx0, my0, mz, ms, ph) in motes:
                px = ((mx0 + 0.02 * np.sin(t * 2 + ph) + t * 0.03 * (0.5 + mz)) % 1.0) * W - dx * amp * (mz - 0.5)
                py = ((my0 - t * 0.05 * (0.4 + mz) + 0.015 * np.cos(t * 3 + ph)) % 1.0) * H
                pr = np.exp(-(((px - lx) / W) ** 2 + ((py - ly) / H) ** 2 * 0.55) / 0.06)
                cv2.circle(ov, (int(px), int(py)), int(ms * (0.6 + mz)), float(0.25 + 0.75 * pr), -1, cv2.LINE_AA)
            ov = cv2.GaussianBlur(ov, (0, 0), 1.3)[..., None]
            out = out + ov * np.array([0.55, 0.75, 0.95], np.float32) * 0.35
        if a.grain:
            out = out + rng.normal(0, a.grain, (H // 2, W // 2)).astype(np.float32).repeat(2, 0).repeat(2, 1)[..., None]
        out = np.clip(out, 0, 1)
        out = out / (1 + 0.12 * out) * 1.12  # gentle highlight roll-off
        ff.stdin.write((np.clip(out, 0, 1) * 255).astype(np.uint8).tobytes())
    ff.stdin.close()
    ff.wait()


if __name__ == '__main__':
    main()

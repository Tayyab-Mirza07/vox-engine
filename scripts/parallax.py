#!/usr/bin/env python3
"""2.5D "3D photo" camera move for a still: estimates depth with MiDaS (small, ONNX) and renders a short
parallax clip in which near things move more than far things, like a camera drifting through the picture.

  python3 scripts/parallax.py <image> <out.mp4> [--frames 180] [--move dolly|left|right|up|orbit]
                              [--amp 0.035] [--zoom 1.0:1.08] [--focus 0.5] [--pos 0.5:0.5]

Model: MiDaS v2.1 small ONNX (github.com/isl-org/MiDaS releases, MIT), path from $MIDAS_ONNX
(default ~/.cache/midas/model-small.onnx, downloaded on first use from the isl-org/MiDaS v2.1 release). Output: 1080x1920, 30 fps, crf 16.
"""
import argparse
import os
import subprocess

import cv2
import numpy as np
import onnxruntime as ort

W, H = 1080, 1920


def depth_map(img: np.ndarray, model: str) -> np.ndarray:
    sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
    inp = sess.get_inputs()[0]
    size = inp.shape[2] if isinstance(inp.shape[2], int) else 256
    x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (size, size), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    x = (x - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
    out = sess.run(None, {inp.name: x.transpose(2, 0, 1)[None]})[0]
    d = np.squeeze(out).astype(np.float32)
    d = cv2.resize(d, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)
    lo, hi = np.percentile(d, 2), np.percentile(d, 98)
    d = np.clip((d - lo) / max(1e-6, hi - lo), 0, 1)  # 1 = near, 0 = far (MiDaS gives inverse depth)
    # soften, then grow the foreground a little so edges tear less
    d = cv2.bilateralFilter(d, 9, 0.1, 9)
    d = cv2.dilate(d, np.ones((9, 9), np.uint8))
    return cv2.GaussianBlur(d, (0, 0), 3)


def cover(img: np.ndarray, scale: float, pos: tuple[float, float]) -> np.ndarray:
    h, w = img.shape[:2]
    s = max(W * scale / w, H * scale / h)
    r = cv2.resize(img, (round(w * s), round(h * s)), interpolation=cv2.INTER_LANCZOS4)
    cw, ch = round(W * scale), round(H * scale)
    x0 = int((r.shape[1] - cw) * pos[0])
    y0 = int((r.shape[0] - ch) * pos[1])
    return r[y0:y0 + ch, x0:x0 + cw]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('image')
    ap.add_argument('out')
    ap.add_argument('--frames', type=int, default=180)
    ap.add_argument('--move', default='dolly', choices=['dolly', 'left', 'right', 'up', 'down', 'orbit'])
    ap.add_argument('--amp', type=float, default=0.035, help='max parallax shift as a fraction of the width')
    ap.add_argument('--zoom', default='1.0:1.08')
    ap.add_argument('--focus', type=float, default=0.45, help='depth that stays still (0 far .. 1 near)')
    ap.add_argument('--pos', default='0.5:0.5', help='crop position x:y (0..1)')
    ap.add_argument('--model', default=os.environ.get('MIDAS_ONNX', os.path.expanduser('~/.cache/midas/model-small.onnx')))
    a = ap.parse_args()

    z0, z1 = (float(v) for v in a.zoom.split(':'))
    pos = tuple(float(v) for v in a.pos.split(':'))
    margin = 1.0 + 2.5 * a.amp  # room for the shift without showing edges
    src = cover(cv2.imread(a.image, cv2.IMREAD_COLOR), margin, pos)
    if not os.path.exists(a.model):
        import urllib.request
        os.makedirs(os.path.dirname(a.model), exist_ok=True)
        urllib.request.urlretrieve('https://github.com/isl-org/MiDaS/releases/download/v2_1/model-small.onnx', a.model)
    d = depth_map(src, a.model) - a.focus
    sh, sw = src.shape[:2]
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                           '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', a.out], stdin=subprocess.PIPE)
    for i in range(a.frames):
        t = i / max(1, a.frames - 1)
        e = t * t * (3 - 2 * t)
        u = e * 2 - 1  # -1 .. 1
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
        else:  # orbit: a slow arc
            dx, dy, zp = np.sin(u * 1.3), 0.25 * np.cos(u * 1.3), 0.3 * e
        z = z0 + (z1 - z0) * e
        amp = a.amp * W
        cx, cy = sw / 2, sh / 2
        # depth under each output pixel (sampled at the un-shifted source position)
        bx = (cx + (gx - W / 2) / z).astype(np.float32)
        by = (cy + (gy - H / 2) / z).astype(np.float32)
        dd = cv2.remap(d, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        # depth-driven dolly: near things grow faster than far things
        zz = z * (1.0 + 0.06 * zp * np.clip(dd, -1, 1))
        mx = cx + (gx - W / 2) / zz - dd * dx * amp
        my = cy + (gy - H / 2) / zz - dd * dy * amp
        frame = cv2.remap(src, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        ff.stdin.write(frame.tobytes())
    ff.stdin.close()
    ff.wait()


if __name__ == '__main__':
    main()

"""Textures for the sandbank panel: nostep.png (two stencilled words) and blank.png (the hook must not give the quiz away)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
for name, t in (('nostep', 'NO STEP'), ('blank', '')):
    g = np.random.default_rng(4); n = 1600
    def noise(s): return np.asarray(Image.fromarray((g.random((s, s)) * 255).astype('uint8')).resize((n, n), 3)) / 255.
    b = .66 + .10 * (noise(5) - .5) + .10 * (noise(24) - .5) + .07 * (noise(160) - .5) + .05 * (noise(800) - .5); im = np.stack([b * .985, b * .985, b * .95], -1); w300, w70, n9 = noise(300), noise(70), noise(9)
    m = Image.new('L', (n, n), 0); d = ImageDraw.Draw(m); F = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 190); d.text((n / 2 - d.textlength(t, font=F) / 2 - 30, n / 2 - 70), t, font=F, fill=255)
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))) / 255. * (.25 + .75 * np.clip((w300 + .5 * w70 - .42) * 4, 0, 1)); im = im * (1 - a[..., None]) + np.array([.05, .05, .055]) * a[..., None]
    S = Image.new('L', (n, n), 0); d = ImageDraw.Draw(S)
    for _ in range(150): x, y = g.uniform(0, n, 2); q = g.normal(.4, .5); L = g.uniform(20, 260); d.line((x, y, x + L * np.cos(q), y + L * np.sin(q)), fill=int(g.uniform(40, 150)), width=int(g.integers(1, 4)))
    s = np.asarray(S.filter(ImageFilter.GaussianBlur(.8))) / 255. * .6; im = im * (1 - s[..., None]) + np.array([.30, .27, .22]) * s[..., None]; st = np.clip((n9 - .58) * 2.4, 0, .5 if t else .12); im = im * (1 - st[..., None]) + np.array([.38, .31, .21]) * st[..., None]
    Image.fromarray((im.clip(0, 1) * 255).astype('uint8')).save(f'public/mh370c/props/{name}.png')

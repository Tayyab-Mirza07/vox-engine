"""glow + vignette + grain on a brand render: finish.py IN OUT [glow]"""
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1]).astype('f4') / 255; g = float(sys.argv[3]) if len(sys.argv) > 3 else .5; h, w = a.shape[:2]
b = a * np.clip((a.max(2, keepdims=True) - .55) / .45, 0, 1)
glow = sum(cv2.GaussianBlur(b, (0, 0), h * s) * k for s, k in ((.006, .5), (.025, .6), (.08, .9)))
a = 1 - (1 - a) * (1 - np.clip(glow * g * np.array((.45, .75, 1.)), 0, 1))
y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]; a = a * (1 - .45 * np.clip(np.hypot(x, y) - .55, 0, 1))[..., None]
a += np.random.default_rng(1).normal(0, .010, (h, w, 1)); cv2.imwrite(sys.argv[2], (np.clip(a, 0, 1) * 255).round().astype('u1'))

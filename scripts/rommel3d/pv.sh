#!/usr/bin/env bash
# preview strip: pv.sh OUTDIR "SHOT:pct,pct SHOT:pct" [scale] [spp]   (shot names as in shots.json; pct = where inside the shot; 4 one-thread workers)
O=${1:?}; PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"; $PY scripts/rommel3d/film.py "$O" shots 0 1 50 1 >/dev/null
J=$(python3 - "$O" "$2" <<'P'
import sys, json
S = {n: (a, b) for a, b, n in json.load(open(sys.argv[1] + '/shots.json'))['shots']}; D = {}
for t in sys.argv[2].split():
    n, p = t.split(':'); a, b = S[n]; D.setdefault(n[0], []).extend(str(round(a + (b - 1 - a) * int(x) / 100)) for x in p.split(','))
print(' '.join(f"{k}:{','.join(v)}" for k, v in D.items()))
P
); echo "$J"
echo $J | tr ' ' '\n' | xargs -P${W:-4} -I{} sh -c 'j={}; LITE=1 FORCE=1 THREADS=1 FRAMES=${j#*:} '$PY' scripts/rommel3d/film.py '$O' ${j%%:*} 0 1 '${3:-26}' '${4:-8}' >'$O'/${j%%:*}.log 2>&1 || { echo FAIL $j; tail -4 '$O'/${j%%:*}.log; }'
python3 - "$O" "$J" "${COLS:-8}" <<'P'
import sys, os
from PIL import Image, ImageDraw
o, js, c = sys.argv[1], sys.argv[2], int(sys.argv[3]); F = sorted(int(f) for j in js.split() for f in j.split(':')[1].split(',')); I = [(f, Image.open(f'{o}/{f:04d}.png').convert('RGB')) for f in F if os.path.exists(f'{o}/{f:04d}.png')]
w, h = I[0][1].size; S = Image.new('RGB', (c * w, -(-len(I) // c) * h))
for i, (f, m) in enumerate(I): ImageDraw.Draw(m).text((6, 6), str(f), fill=(255, 255, 0)); S.paste(m, (i % c * w, i // c * h))
S.save(o + '/strip.jpg', quality=90); print(F)
P

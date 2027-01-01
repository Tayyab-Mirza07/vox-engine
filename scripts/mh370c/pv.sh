#!/usr/bin/env bash
# preview strip: pv.sh OUTDIR "SHOT:f1,f2 SHOT:f3" (one shot of S and U per entry) [scale] [spp]   (4 one-thread workers; overwrites only the asked frames)
O=${1:?}; PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"
echo $2 | tr ' ' '\n' | xargs -P4 -I{} sh -c 'j={}; FORCE=1 THREADS=1 FRAMES=${j#*:} '$PY' scripts/mh370c/film.py '$O' ${j%%:*} 0 1 '${3:-26}' '${4:-14}' >'$O'/${j%%:*}.log 2>&1 || { echo FAIL $j; tail -4 '$O'/${j%%:*}.log; }'
python3 - "$O" "$2" "${COLS:-8}" <<'P'
import sys, os
from PIL import Image, ImageDraw
o, js, c = sys.argv[1], sys.argv[2], int(sys.argv[3]); F = sorted(int(f) for j in js.split() for f in j.split(':')[1].split(',')); I = [(f, Image.open(f'{o}/{f:04d}.png').convert('RGB')) for f in F if os.path.exists(f'{o}/{f:04d}.png')]
w, h = I[0][1].size; S = Image.new('RGB', (c * w, -(-len(I) // c) * h))
for i, (f, m) in enumerate(I): ImageDraw.Draw(m).text((6, 6), str(f), fill=(255, 255, 0)); S.paste(m, (i % c * w, i // c * h))
S.save(o + '/strip.jpg', quality=90); print(F)
P

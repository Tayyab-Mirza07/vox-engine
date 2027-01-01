#!/usr/bin/env bash
# the whole film: scripts/cab3d/render.sh DIR [shots…]   4 one-thread workers; every shot is split into parts of ~45 frames; safe to rerun (keeps finished frames)
D=$1; shift; mkdir -p "$D"; cd "$(dirname "$0")/../.."; python3 scripts/cab3d/film.py >/dev/null
python3 - "$@" > "$D/units" <<'P'
import json,sys; J=json.load(open('src/cab/shots.json')); U=[]
for a,b,n in J['shots']:
    if sys.argv[1:] and n not in sys.argv[1:]: continue
    m=(b-a)//(1 if n in J['fast'] else 2); k=max(1,round(m/45)); U+=[(-m/k,n,i,k) for i in range(k)]
[print(n,i,k) for _,n,i,k in sorted(U)]
P
SKIP=1 THREADS=1 xargs -P4 -L1 sh -c '/home/user/ext/blender-env/bin/python scripts/cab3d/film.py '"$D"' $0 $1 $2 '"${K:-50} ${N:-3}"' > '"$D"'/log_$0_$1 2>&1 || echo "FAIL $0 $1"' < "$D/units"; echo done

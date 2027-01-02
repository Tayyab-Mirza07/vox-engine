#!/usr/bin/env bash
# preview: scripts/cab3d/pv.sh DIR PERCENT SPP shot:f1,f2 shot:f3 ... -> DIR/strip.jpg  (f = percent of the shot, 0..100)
D=$1 P=$2 S=$3; shift 3; mkdir -p "$D"; cd "$(dirname "$0")/../.."; python3 scripts/cab3d/film.py >/dev/null
for a in "$@"; do python3 - "$a" <<'P'
import json,sys; n,q=sys.argv[1].split(':'); a,b,_=next(s for s in json.load(open('src/cab/shots.json'))['shots'] if s[2]==n); print(n,','.join(str(a+round((b-a-1)*float(x)/100)) for x in q.split(',')))
P
done > "$D/list"; cut -d' ' -f2 "$D/list" | tr ',\n' '  ' > "$D/fr"
xargs -P4 -L1 sh -c 'FRAMES=$1 THREADS=1 /home/user/ext/blender-env/bin/python scripts/cab3d/film.py '"$D"' $0 0 1 '"$P $S"' > '"$D"'/$0.log 2>&1 || { echo "FAIL $0"; tail -5 '"$D"'/$0.log; }' < "$D/list"
grep -hE "^(FRAME|built)" "$D"/*.log | awk '{print $2,$3,$4,$5}' | sort -n | tr '\n' ';'; echo
montage $(for f in $(cat "$D/fr"); do printf "$D/%04d.png " $f; done) -tile ${TILE:-8}x -geometry +4+4 -background black "$D/strip.jpg"

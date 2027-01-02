#!/bin/bash
# preview strip: scripts/raatcall3d/pv.sh OUTDIR scale samples f1,f2 f3,f4 …  (each group in its own process, 1 thread) -> OUTDIR/strip.png
S=$1; k=$2; n=$3; shift 3; mkdir -p $S; a=(); rm -f $S/log_*
for g in "$@"; do FRAMES=$g THREADS=1 timeout ${T:-280} /home/user/ext/blender-env/bin/python $(dirname $0)/film.py $S 0 1 1 $k $n >$S/log_$g 2>&1 & for f in ${g//,/ }; do a+=($(printf %04d $f)); done; done; wait
grep -hE "FRAME|Error|line " $S/log_* | grep -v "^ *0" | tail -40
fs=(); for f in $(printf '%s\n' "${a[@]}" | sort -n); do [ -f $S/$f.png ] && fs+=($S/$f.png); done; montage "${fs[@]}" -tile ${TILE:-6}x -geometry +4+4 -background black $S/strip.png 2>/dev/null || python3 - "$S/strip.png" ${TILE:-6} "${fs[@]}" <<'P'
import sys; from PIL import Image
o,t,fs=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; im=[Image.open(f).convert('RGB') for f in fs]; w,h=im[0].size; r=(len(im)+t-1)//t; c=Image.new('RGB',((w+4)*min(t,len(im)),(h+4)*r)); [c.paste(q,((i%t)*(w+4),(i//t)*(h+4))) for i,q in enumerate(im)]; c.save(o)
P

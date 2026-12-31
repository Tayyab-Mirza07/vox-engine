#!/bin/bash
# scripts/raatcall3d/render.sh OUTDIR  – the whole film: every 2nd frame, the scare at full rate; 4 one-thread workers take interleaved frames; safe to rerun (SKIP=1)
O=$1; mkdir -p $O; P=/home/user/ext/blender-env/bin/python; J=$(python3 -c "import json;d=json.load(open('src/apnacall/shots.json'));print(d['J'])"); 
for w in 0 1 2 3; do ( SKIP=1 THREADS=1 $P scripts/raatcall3d/film.py $O $((J+w)) $((J+30)) 4 ${K:-50} ${N:-8}; SKIP=1 THREADS=1 $P scripts/raatcall3d/film.py $O $((w*2)) 9999 8 ${K:-50} ${N:-8} ) >$O/log$w 2>&1 & sleep 1; done; wait

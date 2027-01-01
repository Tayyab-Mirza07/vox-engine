#!/usr/bin/env bash
# whole film: render.sh OUTDIR [scale]   (4 one-thread workers, every 2nd frame, every frame inside whips/blast/door slam; rerun = resume)
O=${1:?}; PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"; $PY scripts/rommel3d/film.py "$O" shots 0 1 50 1 >/dev/null
for j in "N 0 2" "O 0 2" "H 0 2" "K 0 1" "N 1 2" "E 0 1" "O 1 2" "H 1 2" "C 0 2" "F 0 1" "R 0 1" "C 1 2" "A 0 2" "D 0 1" "P 0 1" "A 1 2" "G 0 2" "X 0 1" "G 1 2" "S 0 1" "T 0 1" "B 0 1"; do echo $j; done |
xargs -P4 -L1 sh -c 'LITE=1 THREADS=1 '$PY' scripts/rommel3d/film.py '$O' $0 $1 $2 '${2:-60}' ${SPP:-4} >>'$O'/log-$0$1.txt 2>&1 || echo FAIL $0 $1'
echo done $(ls $O/*.png | wc -l)

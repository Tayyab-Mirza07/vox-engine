#!/usr/bin/env bash
# whole film: render.sh OUTDIR   (4 one-thread workers, every 2nd frame, 50 %; rerun = resume)
O=${1:?}; export O PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"
printf '%s\n' "P 0 3 -" "P 1 3 -" "P 2 3 -" "B 0 2 -" "B 1 2 -" "F 0 2 -" "F 1 2 -" "R 0 2 -" "R 1 2 -" "T 0 1 -" "L 0 1 -" "G 0 1 -" "W 0 1 -" "N 0 1 -" "S 0 1 S2" "U 0 1 U3" "S 0 1 S1" "U 0 1 U4" "O 0 1 -" "U 0 1 U2" "D 0 1 -" "U 0 1 U1" |
xargs -P4 -L1 sh -c 'P=$3; [ "$P" = - ] && P=; LITE=1 THREADS=1 PART=$P $PY scripts/mh370c/film.py $O $0 $1 $2 50 ${SPP:-5} >>$O/log-$0$3$1.txt 2>&1 || echo FAIL $0 $1 $3'
echo done $(ls $O/*.png | wc -l)

#!/usr/bin/env bash
# whole film: render.sh OUTDIR   (4 one-thread workers, every 2nd frame; every frame of the jump, where interpolation tears; rerun = resume)
O=${1:?}; PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"; o() { seq -s, $(($1 | 1)) 2 $2; }
{ for s in J S F W M D P C; do case $s in F|S) n=2;; *) n=1;; esac; for i in $(seq 0 $((n-1))); do echo "$s $i $n -"; done; done; echo "J 0 1 $(o 489 598)"; } |
xargs -P4 -L1 sh -c 'F=$3; [ "$F" = - ] && F=; LITE=1 THREADS=1 FRAMES=$F '$PY' scripts/dbcooper2/film.py '$O' $0 $1 $2 50 ${SPP:-5} >>'$O'/log-$0$1.txt 2>&1 || echo FAIL $0 $1'
echo done $(ls $O/*.png | wc -l)

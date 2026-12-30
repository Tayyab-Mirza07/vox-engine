#!/usr/bin/env bash
# whole film: render.sh OUTDIR   (4 one-thread workers, every 2nd frame; every frame where doors slam and the camera dives; rerun = resume)
O=${1:?}; PY=${PY:-/home/user/ext/blender-env/bin/python}; mkdir -p "$O"; o() { seq -s, $(($1 | 1)) 2 $2; }
{ for s in X C Z B Q H V D W S G T J A L R; do case $s in C|B|Q|R|V|W) n=2;; *) n=1;; esac; for i in $(seq 0 $((n-1))); do echo "$s $i $n -"; done; done
  echo "X 0 1 $(o 451 539)"; echo "C 0 1 $(o 270 312)"; echo "Z 0 1 $(o 1600 1642)"; echo "W 0 1 $(o 1385 1470)"; echo "S 0 1 $(o 1860 1940)"; } |
xargs -P4 -L1 sh -c 'F=$3; [ "$F" = - ] && F=; LITE=1 THREADS=1 FRAMES=$F '$PY' scripts/bunker3d/film.py '$O' $0 $1 $2 50 ${SPP:-4} >>'$O'/log-$0$1.txt 2>&1 || echo FAIL $0 $1'
echo done $(ls $O/*.png | wc -l)

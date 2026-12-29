#!/bin/bash
# scripts/kaali3d/ft.sh <scale> <samples> a,b c,d  -> contact strip t.png
S=${OUT:-/tmp/heads}; mkdir -p $S; k=$1; n=$2; shift 2; a=(); 
for g in "$@"; do /home/user/ext/blender-env/bin/python ${SCRIPT:-scripts/kaali3d/face_test.py} $S $k $n $g >$S/log_$g 2>&1 & for x in ${g//,/ }; do a+=(-i $S/t_$x.png); done; done; wait
grep -hE "Error|line " $S/log_* | head; ffmpeg -v error -y "${a[@]}" -filter_complex hstack=$((${#a[@]}/2)) $S/t.png

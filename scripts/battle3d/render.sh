#!/bin/bash
# Renders the three code-made 3D shots for the Battle of Alcatraz Short.
# Build first: g++ -O3 -march=native -fopenmp -std=c++20 scripts/battle3d/shots.cpp -o shots
set -e
S=${SHOTS_BIN:-./shots}
OUT=public/battle/3d; mkdir -p $OUT
for spec in ${SPECS:-A:210 C:180 B:210}; do
  s=${spec%:*}; n=${spec#*:}
  $S $s 540 960 0 $n 2>/dev/null | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 540x960 -r 30 -i - -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p $OUT/$s.mp4
  echo "done $s"
done

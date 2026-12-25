#!/bin/bash
# Renders the code-made 3D shots for the Diana Short (lighthouse 3D look).
# Build first: g++ -O3 -march=native -fopenmp -std=c++20 scripts/diana3d/shots.cpp -o shots
# SPECS="A:270:4 B:240:4 C:240:4 D:210:2"  (shot:frames:samples per pixel)
set -e
S=${SHOTS_BIN:-./shots}
OUT=public/diana/3d; mkdir -p $OUT
for spec in ${SPECS:-A:270:4 B:240:4 C:240:4 D:210:2}; do
  IFS=: read s n spp <<< "$spec"
  $S $s 540 960 0 $n $spp 2>/dev/null | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 540x960 -r 30 -i - -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p $OUT/$s.mp4
  echo "done $s"
done

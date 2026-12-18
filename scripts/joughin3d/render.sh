#!/bin/bash
# Renders the four code-made 3D shots for the Joughin Short (~75 min on 4 cores).
# Build first: g++ -O3 -march=native -fopenmp -std=c++20 scripts/joughin3d/shots.cpp -o shots
set -e
S=${SHOTS_BIN:-./shots}
OUT=public/joughin/3d; mkdir -p $OUT
for spec in A:210 B:180 C:210 D:210; do
  s=${spec%:*}; n=${spec#*:}
  $S $s 720 1280 0 $n 2>/dev/null | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 720x1280 -r 30 -i - -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p $OUT/$s.mp4
  echo "done $s"
done

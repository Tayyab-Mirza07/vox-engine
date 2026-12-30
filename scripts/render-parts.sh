#!/usr/bin/env bash
# scripts/render-parts.sh <Composition> <name> <totalFrames> [parts=4]  (ENTRY=<bundle dir>)
# Muted video in parallel parts, ONE browser tab per process. Several tabs in one browser repeated a screen tile in half of the
# frames of the map style (MH370 Part 2), so never raise the concurrency for it. Check with scripts/check-tiles.py.
set -euo pipefail
COMP=$1; NAME=$2; TOTAL=$3; N=${4:-4}; D=out/parts/$NAME; mkdir -p "$D"; rm -f "$D"/p*.mp4 "$D"/list.txt
ENTRY=${ENTRY:-src/index.tsx}; pids=()
for ((i = 0; i < N; i++)); do
  a=$((TOTAL * i / N)); b=$((TOTAL * (i + 1) / N - 1)); echo "file 'p$i.mp4'" >> "$D/list.txt"
  npx remotion render "$ENTRY" "$COMP" "$D/p$i.mp4" --frames=$a-$b --concurrency=1 --muted --codec=h264 --crf=18 --offthreadvideo-cache-size-in-bytes=${CACHE:-400000000} --browser-executable=/opt/pw-browsers/chromium --log=error & pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -c copy "out/$NAME-video.mp4"; echo "wrote out/$NAME-video.mp4"

#!/usr/bin/env bash
# scripts/cab3d/board.sh DIR PERCENT SPP scene...   : four scenes at a time, one thread each
D=$1 P=$2 S=$3; shift 3; mkdir -p "$D"; cd "$(dirname "$0")/../.."
printf '%s\n' "$@" | THREADS=1 xargs -P4 -I{} sh -c '/home/user/ext/blender-env/bin/python scripts/cab3d/scenes.py {} '"$D"'/{}.png '"$P $S"' > '"$D"'/{}.log 2>&1 || { echo "FAIL {}"; tail -4 '"$D"'/{}.log; }'

#!/usr/bin/env bash
# rawN.mp3 -> lineN.mp3 (pauses trimmed, -17 LUFS) + three written pauses, then exact word times
set -e; V=public/mh370c/vo; export KEEP=0.24
python3 scripts/trim-vo.py $V >/dev/null
pad() { ffmpeg -v error -y -i $V/line$1.mp3 -af apad=pad_dur=$2 -b:a 192k $V/p.mp3; mv $V/p.mp3 $V/line$1.mp3; }
pad 6 1.5; pad 15 0.45; pad 16 1.1
node scripts/build-timings.mjs mh370c
python3 scripts/word-times.py mh370c scripts/mh370c/words.json '{"MH370":4,"MH370.":4,"2014.":2,"2015.":2,"2018,":2,"239":5,"370.":2,"27.":2}'

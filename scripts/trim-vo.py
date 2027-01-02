#!/usr/bin/env python3
"""Shorten long pauses inside voice lines and loudness-normalize them.

    python3 scripts/trim-vo.py public/<ep>/vo        # rawN.mp3 -> lineN.mp3

Interior silences longer than KEEP seconds are cut down to KEEP; leading/trailing
silence is trimmed to 0.05 s. Every line is normalized to -17 LUFS (CLAUDE.md voice rule).
"""
import re, subprocess, sys
from pathlib import Path

KEEP = float(__import__("os").environ.get("KEEP", 0.3))
d = Path(sys.argv[1])
for raw in sorted(d.glob('raw*.mp3'), key=lambda p: int(p.stem[3:])):
    n = raw.stem[3:]
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(raw), '-af', 'silencedetect=noise=-40dB:d=0.3', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(raw)]))
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
    keep, t = [], 0.0
    for s, e in sil:
        if s <= 0.01:  # leading
            t = max(0.0, e - 0.05)
            continue
        if e >= dur - 0.01:  # trailing
            keep.append((t, min(dur, s + 0.05)))
            t = None
            break
        keep.append((t, s + KEEP / 2))
        t = e - KEEP / 2
    if t is not None:
        keep.append((t, dur))
    sel = '+'.join(f'between(t,{a:.3f},{b:.3f})' for a, b in keep)
    out = d / f'line{n}.mp3'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-af',
                    f"aselect='{sel}',asetpts=N/SR/TB,loudnorm=I=-17:TP=-1.5:LRA=11", '-ar', '44100', '-b:a', '192k', str(out)], check=True)
    nd = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out)]))
    print(f'line{n}: {dur:.2f}s -> {nd:.2f}s')

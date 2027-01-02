#!/usr/bin/env python3
"""Exact caption times for any episode: ElevenLabs' own word times (words.json, measured on rawN.mp3) carried through the pause trimming of
scripts/trim-vo.py. Run after build-timings.mjs with the SAME KEEP.   KEEP=0.26 python3 scripts/word-times.py <ep> <words.json> '{"1945.": 3}'
The last argument lists caption words that are spoken as several words. Extra leading pause: PRE is not supported (use apad at the end of a line)."""
import json, os, re, subprocess, sys
KEEP = float(os.environ.get('KEEP', .3)); ep, W, N = sys.argv[1], json.load(open(sys.argv[2])), json.loads(sys.argv[3] if len(sys.argv) > 3 else '{}'); P = f'src/{ep}/timings.json'; T = json.load(open(P))
for l in T['lines']:
    i = l['index']; raw = f'public/{ep}/vo/raw{i}.mp3'
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'silencedetect=noise=-40dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]))
    st, en = [[float(x) for x in re.findall(rf'silence_{k}: ([\d.]+)', err)] for k in ('start', 'end')]; cut = []
    for s, e in zip(st, en + [dur] * (len(st) - len(en))): cut.append((0, max(0, e - .05)) if s <= .01 else (min(dur, s + .05), dur) if e >= dur - .01 else (s + KEEP / 2, e - KEEP / 2))
    m = lambda t: l['start'] + t - sum(max(0, min(t, b) - a) for a, b in cut if t > a); ws, k = W[str(i)], 0
    for s in l['sentences']:
        for w in s['words']: n = N.get(w['w'].strip('“”'), 1); w['start'] = round(m(ws[k]['start']), 3); w['end'] = round(m(ws[k + n - 1]['end']), 3); k += n
        s['start'], s['end'] = s['words'][0]['start'], s['words'][-1]['end']
    assert k == len(ws), (i, k, len(ws), [x['text'] for x in ws])
json.dump(T, open(P, 'w'), indent=1, ensure_ascii=False); print('ok', T['total'])

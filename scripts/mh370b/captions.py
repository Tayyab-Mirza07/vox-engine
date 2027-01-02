#!/usr/bin/env python3
"""Exact caption times for MH370 Part 2: the voice service's own word times (words.json, on rawN.mp3), carried through the
pause trimming of scripts/trim-vo.py (KEEP=0.24) into src/mh370b/timings.json. Run after build-timings.mjs.
"""
import json, re, subprocess
KEEP = 0.24
W = json.load(open('scripts/mh370b/words.json'))
T = json.load(open('src/mh370b/timings.json'))
N = {'MH370': 3, '2014.': 2, '1:19': 2, 'AM,': 2, 'AM.': 2, '2:22,': 2, '8:19': 2, '239': 4, '2026,': 2}
for l in T['lines']:
    i = l['index']; raw = f'public/mh370b/vo/raw{i}.mp3'
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'silencedetect=noise=-40dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]))
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    cut = []
    for s, e in zip(st, en + [dur] * (len(st) - len(en))):
        cut.append((0, max(0, e - .05)) if s <= .01 else (min(dur, s + .05), dur) if e >= dur - .01 else (s + KEEP / 2, e - KEEP / 2))
    m = lambda t: l['start'] + t - sum(max(0, min(t, b) - a) for a, b in cut if t > a)
    ws, k = W[str(i)], 0
    for s in l['sentences']:
        for w in s['words']:
            n = N.get(w['w'].strip('“”'), 1)
            w['start'] = round(m(ws[k]['start']), 3); w['end'] = round(m(ws[k + n - 1]['end']), 3); k += n
        s['start'] = s['words'][0]['start']; s['end'] = s['words'][-1]['end']
    assert k == len(ws), (i, k, len(ws), [x['text'] for x in ws])
json.dump(T, open('src/mh370b/timings.json', 'w'), indent=1, ensure_ascii=False)
print('ok', T['total'])

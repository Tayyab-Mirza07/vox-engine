"""raw takes -> lineN.mp3 + exact Roman captions. Word times come from ElevenLabs (words.json, measured on rawN.mp3), carried through the pause trimming.
usage: python3 scripts/cab3d/voices.py    writes public/cab/vo/lineN.mp3, src/cab/timings.json, src/cab/script.json"""
import json, re, subprocess
VO = 'public/cab/vo'; W = json.load(open('scripts/cab3d/words.json'))
D, S, A, P, N, D2 = 'DRIVER', 'SANA', 'AMMI', 'PAPA', 'NEHA', 'NAYI DRIVER'
# (who, second of the film where the first word starts, caption word by word; *red*, longest pause kept)
L = [(D, .04, 'Madam, aap *DONO* ko kahan utarna hai?', .3), (S, 2.72, '*Dono?* Bhaiya, main *akeli* hoon.', .42), (S, 7.50, 'Ammi, cab mil gayi. *Nau* minute mein ghar.', .36),
 (A, 10.25, 'Saath mein *kaun* hai, beta? Kisi ke *rone* ki awaaz aa rahi hai.', .6), (S, 17.50, 'Bhaiya, AC *band* kar dijiye.', .3), (D, 24.50, 'AC to chal hi *nahi* raha, madam.', .4),
 (S, 30.50, 'Bhaiya, *left* lena tha!', .3), (D, 35.10, 'Aage road band hai. *Shortcut* hai.', .6), (S, 42.10, 'Ye phone *kiska* hai?', .6), (D, 44.40, '*Pichli* sawari bhool gayi hogi.', .34),
 (P, 47.70, 'Neha? Beta, *teen din* se kahan ho?', .5), (S, 55.50, 'Lock? Lock *kyun* kiya?', .3), (D, 58.30, 'Raat ka waqt hai, madam. Aap ki *safety* ke liye.', .55),
 (N, 69.20, 'Darr mat. Main bhi *yahin* baithi thi.', .8), (N, 72.95, '*Utar ja.* Abhi!', .3), (N, 87.00, 'Bhaiya, mujhe kahan *utaroge?*', .9), (D2, 94.30, 'Madam, aap *DONO* ko kahan utarna hai?', .3)]
TOTAL = 104.6
PH = 'highpass=f=380,lowpass=f=3100,acrusher=bits=9:mix=.22:mode=log:aa=1,acompressor=threshold=.08:ratio=6:attack=4:release=90'; CAR = 'highpass=f=90,aecho=.9:.35:17|29:.10|.06'
FX = {D: CAR, S: 'highpass=f=110,aecho=.9:.35:17|29:.10|.06', A: PH, P: PH, D2: CAR, N: 'highpass=f=110,aecho=.9:.6:67|131:.20|.12'}
def run(*a): return subprocess.run(a, capture_output=True, text=True, check=True)
def dur(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout)
out = []
for i, (who, t, cap, KEEP) in enumerate(L):
    ws = W[i]; cs = cap.split(); red, mark = [], False
    for c in cs:
        mark = mark or c.startswith('*'); red.append(mark); mark = mark and not c.endswith('*')
    cs = [c.replace('*', '') for c in cs]
    # "aap ki" is one Hindi word: two caption words share its time
    if len(cs) != len(ws): k = cs.index('ki') - 1; a, b = ws[k]['start'], ws[k]['end']; ws = ws[:k] + [dict(start=a, end=(a + b) / 2), dict(start=(a + b) / 2, end=b)] + ws[k + 1:]
    assert len(cs) == len(ws), (i, cs, [w.get('text') for w in ws])
    raw = f'{VO}/raw{i}.mp3'; n = dur(raw); e = run('ffmpeg', '-hide_banner', '-i', raw, '-af', 'silencedetect=-35dB:d=0.16', '-f', 'null', '-').stderr
    a = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', e)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]; cut = []
    for s, q in zip(a, b + [n] * (len(a) - len(b))):
        if s < .05: cut.append((0, max(0, q - .04))); lead = .04
        elif q > n - .06: cut.append((min(s + .10, n), n))
        elif q - s > KEEP: cut.append((s + KEEP / 2, q - KEEP / 2))
    keep, p = [], 0.
    for s, q in cut:
        if s > p: keep.append((p, s))
        p = q
    if p < n: keep.append((p, n))
    m = lambda x: x - sum(max(0, min(x, q) - s) for s, q in cut if x > s); off = .04 if cut and cut[0][0] == 0 else 0.
    st = t - off; sel = '+'.join(f'between(t,{x:.3f},{y:.3f})' for x, y in keep); f = f'{VO}/line{i}.mp3'
    run('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f"aselect='{sel}',asetpts=N/SR/TB,{FX[who]},loudnorm=I=-17:TP=-1.5:LRA=11", '-ar', '44100', '-b:a', '192k', f)
    words = [dict(w=c, start=round(st + m(max(w['start'], keep[0][0])), 3), end=round(st + m(w['end']), 3), **({'red': 1} if r else {})) for c, w, r in zip(cs, ws, red)]; sent, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.?!]$', w['w']): sent.append(dict(text=' '.join(x['w'] for x in cur), start=cur[0]['start'], end=cur[-1]['end'], words=cur)); cur = []
    out.append(dict(index=i, who=who, file=f'cab/vo/line{i}.mp3', start=round(st, 3), dur=round(dur(f), 3), sentences=sent)); print(i, who, f"{words[0]['start']:.2f}-{words[-1]['end']:.2f}", sent[0]['text'])
for x, y in zip(out, out[1:]): assert x['sentences'][-1]['end'] < y['start'], (x['index'], 'overlaps the next line')
json.dump(dict(total=TOTAL, lines=out), open('src/cab/timings.json', 'w'), ensure_ascii=False, indent=1)
json.dump(dict(title='Cab mein akeli ho. UTROGI? - Hindi horror short #5, channel Khaufzada, FICTION', speakers=[x[0] for x in L], lines=[x[2].replace('*', '') for x in L], structure='docs/khaufzada-5-cab.md'), open('src/cab/script.json', 'w'), ensure_ascii=False, indent=1)
# afterwards these quiet lines were raised by hand (dB, limiter 0.84): 1:+2  2:+5.5  4:+5.5  8:+2.5  11:+1.5  13:+6  (the music covered them)

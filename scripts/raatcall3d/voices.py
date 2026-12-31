"""raw voice takes -> lineN.mp3 + exact Roman caption timings from the measured pauses (see laash3d/voices.py). '' = a sob or breath: heard, no caption.
usage: python3 scripts/raatcall3d/voices.py    writes public/apnacall/vo/lineN.mp3 and src/apnacall/timings.json"""
import json, re, subprocess
VO = 'public/apnacall/vo'
K, T, C, G = 'narrator', 'tara', 'caller', 'girl'
# (speaker, gap before the line, [phrases, one per run of speech between pauses], longest pause kept)
L = [
 (K, .12, ['Agar raat ko tumhare apne hi number se call aaye…', 'to mat uthana.'], .42),
 (K, .55, ['Helpline ke daftar mein,', 'yeh Tara ki pehli raat thi.', 'Teesri kursi khaali thi.', 'Bas ek headset…', 'jiski hari batti jal rahi thi.'], .36),
 (K, .75, ['Raat', 'teen baje,', 'phone baja.', 'Number…', 'uska apna tha.'], .50),
 (T, .55, ['Nahi', 'uthaungi.', 'Par…', 'koi sach mein musibat mein hua,', 'to?'], .40),
 (K, .55, ['Usne call utha li.', 'Udhar koi ro raha tha…', 'usi ki awaaz mein.'], .60),
 (C, .70, ['Tara,', 'phone rakh do.', 'Abhi batti jayegi.'], .40),
 (K, .95, ['Batti chali gayi.'], .3),
 (C, .70, ['', 'Ab', 'teesri kursi ghoomegi.'], .30),
 (K, 1.30, ['Kursi…', 'apne aap ghoom gayi.'], .34),
 (T, .90, ['Tum…', 'kahan se bol rahi ho?'], .30),
 (C, 1.10, ['Usi kursi se.'], .3),
 (G, 3.10, ['Maine bhi…', 'kisi ki madad ke liye hi phone uthaya tha.'], .60),
 (K, 1.00, ['Subah,', 'do kursiyan khaali thin.', 'Do headset.', 'Do hari battiyan.'], .50),
 (K, .75, ['Agli raat,', 'Riya ka phone baja.', 'Number…', 'uska apna tha.'], .50),
 (C, .80, ['', 'Please…', 'mat uthana.'], .36),
 (K, .60, ['Riya call uthayegi,', 'ya nahi?', 'Comment mein batao.', 'Aur Khaufzada ko follow karo.'], .36),
]
TAIL = 1.1
PH = 'highpass=f=380,lowpass=f=3100,acrusher=bits=9:mix=.22:mode=log:aa=1,acompressor=threshold=.08:ratio=6:attack=4:release=90'
FX = {K: 'highpass=f=70', T: 'highpass=f=110,aecho=.9:.4:31|53:.10|.05', C: PH, G: 'highpass=f=110,aecho=.9:.6:67|131:.22|.13'}
def run(*a): return subprocess.run(a, capture_output=True, text=True, check=True)
def dur(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout)
t, out = 0., []
for i, (who, gap, ph, KEEP) in enumerate(L):
    raw = f'{VO}/raw{i}.mp3'; n = dur(raw); e = run('ffmpeg', '-hide_banner', '-i', raw, '-af', 'silencedetect=-35dB:d=0.18', '-f', 'null', '-').stderr
    a = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', e)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    seg, p = [], 0.
    for s, q in zip(a, b + [n] * (len(a) - len(b))):
        if s - p > .08: seg.append((p, s))
        p = q
    if n - p > .12: seg.append((p, n))
    assert len(seg) == len(ph), (i, seg, ph)
    keep, pos, sent, cur = [], 0., [], []; t += gap
    for j, ((s, q), text) in enumerate(zip(seg, ph)):
        g0 = min(.05, s) if j == 0 else min(KEEP, s - seg[j - 1][1]) / 2; g1 = .10 if j == len(seg) - 1 else min(KEEP, seg[j + 1][0] - q) / 2
        lo, hi = max(0, s - g0), min(n, q + g1); keep.append((lo, hi)); st = t + pos + s - lo; en = t + pos + q - lo; pos += hi - lo
        if not text: continue
        w = text.split(); wt = [len(re.sub(r'[ािीुूृेैोौंँ़्,।?!…]', '', x)) + 1.6 for x in w]; c = st
        for x, k in zip(w, wt): cur.append(dict(w=x, start=round(c, 3), end=round(c + (en - st) * k / sum(wt), 3))); c += (en - st) * k / sum(wt)
        if re.search(r'[.?!]$', text) or j == len(seg) - 1: cur and sent.append(dict(text=' '.join(x['w'] for x in cur), start=cur[0]['start'], end=cur[-1]['end'], words=cur)); cur = []
    sel = '+'.join(f'between(t,{x:.3f},{y:.3f})' for x, y in keep); f = f'{VO}/line{i}.mp3'
    run('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f"aselect='{sel}',asetpts=N/SR/TB,{FX[who]},loudnorm=I=-17:TP=-1.5:LRA=11", '-ar', '44100', '-b:a', '192k', f)
    out.append(dict(index=i, who=who, file=f'apnacall/vo/line{i}.mp3', start=round(t, 3), dur=round(dur(f), 3), sentences=sent)); print(i, who, f'{t:.2f}-{t + pos:.2f}'); t += pos
json.dump(dict(total=round(t + TAIL, 3), lines=out), open('src/apnacall/timings.json', 'w'), ensure_ascii=False, indent=1); print('total', t + TAIL)
d = json.load(open('src/apnacall/script.json')); d['tail'] = TAIL; d['lines'] = [' '.join(q for q in p if q) for _, _, p, _ in L]; d['speakers'] = [x[0] for x in L]; json.dump(d, open('src/apnacall/script.json', 'w'), ensure_ascii=False, indent=1)

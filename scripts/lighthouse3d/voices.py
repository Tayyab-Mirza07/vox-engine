"""raw voice takes -> lineN.mp3 (one sound per character) + exact caption timings from the measured pauses.
usage: python3 scripts/lighthouse3d/voices.py    writes public/lighthouse/vo/lineN.mp3 and src/lighthouse/{timings,script}.json"""
import json, re, subprocess
VO = 'public/lighthouse/vo'
K, R, D, M = 'narrator', 'radio', 'door', 'meera'
# (speaker, gap before the line, [phrases, one per run of speech between pauses]); a trailing '|' joins the phrase to the next sentence part
L = [
 (K, .25, ['इस लाइटहाउस का बस एक नियम था।', 'रात', 'तीन बजे,', 'दरवाज़ा मत खोलना।']),
 (K, .40, ['मीरा की यहाँ पहली रात थी।', 'बाहर तूफ़ान,', 'और अंदर वो', 'बिल्कुल अकेली।']),
 (R, .55, ['मीरा…', 'मैं', 'पुराना चौकीदार बोल रहा हूँ।', 'कोई भी आए,', 'दरवाज़ा मत खोलना।']),
 (K, .45, ['तभी रोशनी घूमी,', 'और दूर चट्टान पर कोई खड़ा दिखा।']),
 (K, .75, ['रोशनी फिर घूमी।', 'अब वो और क़रीब था।']),
 (M, .35, ['वहाँ…', 'वहाँ कोई है!']),
 (K, .45, ['ठीक तीन बजे,', 'दरवाज़े पर दस्तक हुई।']),
 (D, 1.75, ['मीरा!', 'दरवाज़ा खोलो!', 'रेडियो पर मैं नहीं हूँ!']),
 (R, .55, ['मत खोलना, मीरा।', 'वो झूठ बोल रहा है।']),
 (K, .50, ['मीरा ने काँपते हुए,', 'खिड़की से बाहर देखा…']),
 (K, 3.30, ['सुबह लाइटहाउस ख़ाली मिला।', 'मेज़ पर बस एक लॉगबुक खुली थी।']),
 (K, .40, ['आख़िरी पन्ने पर मीरा की लिखाई थी।', 'और तारीख़…', 'दस साल पुरानी।']),
 (K, .50, ['तो सच कौन बोल रहा था?', 'रेडियो,', 'या दरवाज़ा?', 'कमेंट में बताओ।', 'और काली लालटेन को फ़ॉलो करो।']),
]
TAIL, KEEP = 1.3, .34
FX = {K: 'highpass=f=70', M: 'highpass=f=110,aecho=.9:.5:38|61:.16|.09',
      R: 'highpass=f=420,lowpass=f=2700,acrusher=bits=9:mix=.35:mode=log:aa=1,acompressor=threshold=.08:ratio=6:attack=4:release=90,aecho=.9:.4:22:.12',
      D: 'highpass=f=130,lowpass=f=2100,aecho=.9:.6:55|97|150:.26|.17|.10'}
def run(*a): return subprocess.run(a, capture_output=True, text=True, check=True)
def dur(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout)
t, out = 0., []
for i, (who, gap, ph) in enumerate(L):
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
        w = text.split(); wt = [len(re.sub(r'[ािीुूृेैोौंँ़्,।?!…]', '', x)) + 1.2 for x in w]; c = st
        for x, k in zip(w, wt): cur.append(dict(w=x, start=round(c, 3), end=round(c + (en - st) * k / sum(wt), 3))); c += (en - st) * k / sum(wt)
        if re.search(r'[।?!]$', text) or j == len(seg) - 1: sent.append(dict(text=' '.join(x['w'] for x in cur), start=cur[0]['start'], end=cur[-1]['end'], words=cur)); cur = []
    sel = '+'.join(f'between(t,{x:.3f},{y:.3f})' for x, y in keep); f = f'{VO}/line{i}.mp3'
    run('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f"aselect='{sel}',asetpts=N/SR/TB,{FX[who]},loudnorm=I={-18 if who == D else -17}:TP=-1.5:LRA=11", '-ar', '44100', '-b:a', '192k', f)
    out.append(dict(index=i, who=who, file=f'lighthouse/vo/line{i}.mp3', start=round(t, 3), dur=round(dur(f), 3), sentences=sent)); print(i, who, f'{t:.2f}-{t + pos:.2f}'); t += pos
json.dump(dict(total=round(t + TAIL, 3), lines=out), open('src/lighthouse/timings.json', 'w'), ensure_ascii=False, indent=1); print('total', t + TAIL)
json.dump(dict(title='आख़िरी लाइटहाउस (The Last Lighthouse) — Hindi horror short #2, channel Kaali Laalten, FICTION', tail=TAIL, lines=[' '.join(p) for _, _, p in L], speakers=[w for w, _, _ in L],
  structure=dict(label='FICTION — original story, not a true event. Series: "Akele ki Night Duty" (one person, one lonely place, one night, one rule).',
    oneLiner="A lighthouse keeper's one rule: never open the door at 3 AM.", hook='line 0: the rule',
    hookCheck=dict(simple='one rule, everyday words', stakes='something comes to the door at 3 AM', subject='the word lighthouse is 2nd; tower and beam in frame 1', curiosity='what is at the door at 3 AM?'),
    masterLoop=dict(opens=0, question='what happens if the door is opened at 3 AM?', closes=11, twist='the logbook: Meera opened it, ten years ago'),
    loops=[dict(opens=3, question='who stands on the rocks?', closes=6), dict(opens=7, question='who is the real keeper: radio or door?', closes=12)],
    jumpscare='after line 9: the beam sweeps over the window and his face is on the glass',
    direction=dict(peak='the held silence at the dark window after line 9, then the face', light='warm oil lamp inside against cold storm blue; the rotating beam is the clock of the story', camera='slow push-ins, handheld drift, never locked', signature='he carries the black lantern of the channel'),
    voices=dict(narrator='Kanika mSYK1wXyDo9la60dBOyK', meera='Kriti 49QFhMCjH5UKXIZ8gs7u', radio='Danish Khan CpNnySMkmwruhz4pkGpo (radio filter)', door='Danish Khan (through the door)', model='eleven_v4', credits=390),
    reference="owner's Light_House_1.mp4 (setting and 3D style only); story, characters and shots are our own")), open('src/lighthouse/script.json', 'w'), ensure_ascii=False, indent=1)

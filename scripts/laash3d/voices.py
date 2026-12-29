"""raw voice takes -> lineN.mp3 + exact caption timings from the measured pauses (see lighthouse3d/voices.py).
usage: python3 scripts/laash3d/voices.py    writes public/laash/vo/lineN.mp3 and src/laash/{timings,script}.json"""
import json, re, subprocess
VO = 'public/laash/vo'
K, A, N, P = 'narrator', 'kamla', 'naina', 'phone'
# (speaker, gap before the line, [phrases, one per run of speech between pauses], longest pause kept)
L = [
 (K, .15, ['इस मुर्दाघर में सात लाशें हैं।', 'अगर आठ निकलें…', 'तो दोबारा मत गिनना।'], .34),
 (K, .55, ['नैना की यहाँ पहली रात थी।', 'साथ में थी बूढ़ी नर्स,', 'कमला।'], .34),
 (A, .40, ['डर मत, बेटी।', 'मैं हूँ ना।', 'चल,', 'साथ में गिनते हैं।'], .30),
 (N, .55, ['एक…', 'दो…', 'तीन…', 'चार…', 'पाँच…', 'छह…', 'सात।'], .36),
 (K, .70, ['एक घंटे बाद,', 'बत्ती झपकी।', 'नैना ने फिर गिना।'], .45),
 (N, .55, ['पाँच…', 'छह…', 'सात…', 'आठ?', 'अम्मा, यहाँ आठ हैं!'], .50),
 (A, .75, ['तो फिर से गिन,', 'बेटी।'], .34),
 (K, .70, ['नैना ने', 'दोबारा गिना।', 'इस बार', 'आठवीं चादर ख़ाली थी।', 'तभी फ़ोन बजा।'], .40),
 (P, 1.55, ['नैना,', 'आज तुम अकेली हो।', 'नर्स कमला…', 'कल रात गुज़र गईं।'], .50),
 (N, .95, ['तो…', 'मेरे साथ कौन है?'], .34),
 (A, 1.35, ['गिनती पूरी हुई,', 'बेटी?'], .34),
 (K, 3.05, ['सुबह कमरा ख़ाली मिला।', 'बस चादरें थीं…', 'अब पूरी आठ।'], .45),
 (K, .50, ['आठवीं चादर के नीचे', 'कौन था?', 'कमला,', 'या नैना?', 'कमेंट में बताओ।', 'और खौफ़ज़दा को फ़ॉलो करो।'], .36),
]
TAIL = 1.1
FX = {K: 'highpass=f=70', N: 'highpass=f=110,aecho=.9:.5:41|67:.15|.08', A: 'highpass=f=100,aecho=.9:.5:41|67:.13|.07',
      P: 'highpass=f=420,lowpass=f=2900,acrusher=bits=9:mix=.3:mode=log:aa=1,acompressor=threshold=.08:ratio=6:attack=4:release=90'}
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
        w = text.split(); wt = [len(re.sub(r'[ािीुूृेैोौंँ़्,।?!…]', '', x)) + 1.2 for x in w]; c = st
        for x, k in zip(w, wt): cur.append(dict(w=x, start=round(c, 3), end=round(c + (en - st) * k / sum(wt), 3))); c += (en - st) * k / sum(wt)
        if re.search(r'[।?!]$', text) or j == len(seg) - 1: sent.append(dict(text=' '.join(x['w'] for x in cur), start=cur[0]['start'], end=cur[-1]['end'], words=cur)); cur = []
    sel = '+'.join(f'between(t,{x:.3f},{y:.3f})' for x, y in keep); f = f'{VO}/line{i}.mp3'
    run('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f"aselect='{sel}',asetpts=N/SR/TB,{FX[who]},loudnorm=I=-17:TP=-1.5:LRA=11", '-ar', '44100', '-b:a', '192k', f)
    out.append(dict(index=i, who=who, file=f'laash/vo/line{i}.mp3', start=round(t, 3), dur=round(dur(f), 3), sentences=sent)); print(i, who, f'{t:.2f}-{t + pos:.2f}'); t += pos
json.dump(dict(total=round(t + TAIL, 3), lines=out), open('src/laash/timings.json', 'w'), ensure_ascii=False, indent=1); print('total', t + TAIL)
json.dump(dict(title='आठवीं लाश (The Eighth Body) — Hindi horror short #3, channel Khaufzada, FICTION', tail=TAIL, lines=[' '.join(p) for _, _, p, _ in L], speakers=[x[0] for x in L],
  structure=dict(label='FICTION — original story, not a true event. Series: "Akele ki Night Duty".',
    oneLiner='A mortuary has seven bodies. If you count eight, never count again.', hook='line 0: the rule',
    hookCheck=dict(simple='one rule, everyday words', stakes='something extra is lying among the dead', subject='mortuary + seven sheets in frame 1', curiosity='who is the eighth?'),
    masterLoop=dict(opens=0, question='who is the eighth?', closes=10, twist='the kind old nurse who counts with her died last night'),
    loops=[dict(opens=4, question='why did the light flicker?', closes=5), dict(opens=6, question='why does Kamla ask her to break the rule?', closes=8), dict(opens=9, question='who is with me?', closes=10), dict(opens=11, question='who lies under the eighth sheet?', closes=None)],
    skyscraper=dict(rule_to_count='the viewer counts along: seven, then eight', one_character='Naina, first night'),
    ladder=dict(reporter='one night, clear order', illusionist='lean: Kamla protects her / snap: Kamla is the eighth; lean: eight bodies / snap: the eighth sheet is empty', champion='Naina, alone on her first night', architect='count - relief - count - fear - quiet - scare', translator='sheets with big numbers 1-8', maestro='narrator Kanika, black lantern, question ending'),
    jumpscare='after line 10', direction=dict(peak='0.9 s of dead quiet after "beti?"', light='warm = Naina and her lamp, cold blue = the dead', camera='slow push-ins; the count moves table by table', signature='the black lantern of the channel on the last table'),
    voices=dict(narrator='Kanika mSYK1wXyDo9la60dBOyK', kamla='Dulari Didi wSMP2ehaozb5I36yi8vg', naina='Kriti 49QFhMCjH5UKXIZ8gs7u', phone='Danish Khan CpNnySMkmwruhz4pkGpo (phone filter)', model='eleven_v4', credits=426))),
  open('src/laash/script.json', 'w'), ensure_ascii=False, indent=1)

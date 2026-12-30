"""Caption times for D.B. Cooper Part 2: build-timings, join "D." + "B." into one word, then the exact ElevenLabs word times. Run: python3 scripts/dbcooper2/captions.py"""
import json, os, subprocess
P = 'src/dbcooper2/timings.json'
subprocess.run(['node', 'scripts/build-timings.mjs', 'dbcooper2'], check=True, stdout=subprocess.DEVNULL)
T = json.load(open(P)); s = T['lines'][0]['sentences']
W = json.load(open('scripts/dbcooper2/words.json'))
ws = [w for x in s for w in x['words']]
if ws[0]['w'] == 'D.':
    ws[1]['w'] = 'D.B.'; ws = ws[1:]; k = next(i for i, w in enumerate(ws) if w['w'] == 'November.') + 1
    mk = lambda a: {**s[-1], 'text': ' '.join(w['w'] for w in a), 'words': a}
    T['lines'][0]['sentences'] = [mk(ws[:k]), mk(ws[k:])]
json.dump(T, open(P, 'w'), indent=1, ensure_ascii=False)
subprocess.run(['python3', 'scripts/word-times.py', 'dbcooper2', 'scripts/dbcooper2/words.json', '{"1971.":2,"2020,":2,"D.B.":%d}' % (2 if W['0'][0]['text'] == 'D.' else 1)], check=True, env={**os.environ, 'KEEP': '0.26'})

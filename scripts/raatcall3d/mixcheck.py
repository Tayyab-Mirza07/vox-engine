"""levels of the ducked stems against the voice, per spoken line, plus the scare. usage: mixcheck.py STEMDIR (runs in a few seconds)"""
import sys, json, subprocess, numpy as np
D = sys.argv[1]; T = json.load(open('src/apnacall/timings.json')); S = json.load(open('src/apnacall/shots.json')); G = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
F = f"[0:a]asplit=2[a][b];[1:a][a]sidechaincompress=threshold=0.02:ratio=6:attack=5:release=250[fx];[2:a]volume={G}[m];[m][b]sidechaincompress=threshold=0.022:ratio=7:attack=15:release=450[mu]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/voice.wav', '-i', f'{D}/fx.wav', '-i', f'{D}/music.wav', '-filter_complex', F, '-map', '[fx]', f'{D}/fx-ducked.wav', '-map', '[mu]', f'{D}/music-ducked.wav'], check=True)
def rd(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{n}.wav', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, 'f4')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6); v, f, m = rd('voice'), rd('fx-ducked'), rd('music-ducked')
for l in T['lines']:
    a, b = int(l['sentences'][0]['start'] * 16000), int(l['sentences'][-1]['end'] * 16000); q = db(v[a:b]); print(l['index'], l['who'], f'voice {q:.1f}  fx {db(f[a:b]) - q:+.1f}  music {db(m[a:b]) - q:+.1f}')
j = int(S['J'] / 30 * 16000); print(f"quiet before scare {db((v + f + m)[j - 9600:j - 1600]):.1f}  scare {db((v + f + m)[j:j + 8000]):.1f} dB")
g = 4800; w = [(k * g / 16000, db(f[k * g:(k + 1) * g]) - db(v[k * g:(k + 1) * g])) for k in range(len(v) // g) if db(v[k * g:(k + 1) * g]) > -32]; print('moments where fx beat the voice:', [(round(a, 1), round(b, 1)) for a, b in w if b > -3])

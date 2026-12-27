"""Caption timing of Kuan, set by hand from the pauses in the voice (src/kuan/cues.json keeps the first timings, which the film is cut to)."""
import json
d = json.load(open('src/kuan/cues.json'))
P = {  # line: [(phrase, start, end), ...]
 0: [('गाँव के पुराने कुएँ से,', .37, 1.92), ('रात', 2.15, 2.36), ('तीन बजे,', 2.54, 3.13), ('किसी ने मेरी माँ की आवाज़ में मुझे पुकारा।', 3.36, 5.70)],
 1: [('दादी कहती थीं,', 6.38, 7.72), ('आधी रात के बाद', 7.93, 9.27), ('कुआँ नाम पुकारे,', 9.43, 10.60), ('तो जवाब मत देना।', 10.85, 12.02)],
 4: [('वो बिल्कुल', 22.30, 22.98), ('माँ की आवाज़ थी।', 23.18, 24.70), ('मैं टॉर्च और रस्सी लेकर', 24.94, 26.28), ('कुएँ की तरफ़ भागा।', 26.41, 27.32)],
 7: [('मैंने', 40.51, 41.06), ('काँपते हाथों से', 41.23, 42.20), ('टॉर्च', 42.36, 42.69), ('कुएँ के अंदर की…', 42.86, 43.72)],
 8: [('अगली सुबह', 46.13, 47.14), ('दादी ने बस', 47.38, 48.29), ('इतना कहा।', 48.39, 49.11), ('कुएँ वाली', 49.32, 49.96), ('कभी झूठ नहीं बोलती।', 50.19, 51.58)],
 9: [('तो उस रात,', 52.11, 52.97), ('घर के अंदर कौन था?', 53.18, 54.33), ('कमेंट में बताओ।', 54.54, 55.25), ('ऐसी और कहानियों के लिए', 55.50, 56.82), ('फ़ॉलो करो।', 57.09, 57.61)],
}
for n, ph in P.items():
    ws = []
    for t, a, b in ph:
        w = t.split(); tot = sum(len(x) + 1 for x in w); p = a
        for x in w: q = p + (b - a) * (len(x) + 1) / tot; ws.append({'w': x, 'start': round(p, 3), 'end': round(q, 3)}); p = q
    old = [w['w'] for s in d['lines'][n]['sentences'] for w in s['words']]; assert old == [w['w'] for w in ws], (n, old)
    i = 0
    for s in d['lines'][n]['sentences']:
        k = len(s['words']); s['words'] = ws[i:i + k]; s['start'], s['end'] = ws[i]['start'], ws[i + k - 1]['end']; i += k
json.dump(d, open('src/kuan/timings.json', 'w'), ensure_ascii=False, indent=2)

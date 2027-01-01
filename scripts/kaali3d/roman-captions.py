"""Khaufzada captions in Hinglish (owner, 1 Jan 2027): swaps the caption words in src/<ep>/timings.json, times stay as they are.
usage: python3 scripts/kaali3d/roman-captions.py   (one word here = one spoken word there; it stops when a line does not match)"""
import json
L = {
 'kuan': ["Gaon ke purane kuen se, raat teen baje, kisi ne meri maa ki awaaz mein mujhe pukara.", "Dadi kehti thin, aadhi raat ke baad kuan naam pukare, to jawab mat dena.",
  "Us raat bijli gayi hui thi. Aangan mein bas do diye jal rahe the.", "Phir awaaz aayi. Raju… beta… main gir gayi hoon. Rassi phenko.",
  "Wo bilkul maa ki awaaz thi. Main torch aur rassi lekar kuen ki taraf bhaga.", "Tabhi peeche se, ghar ke andar se, maa chillayi. Raju! Kahan ja raha hai? Andar aa!",
  "Main wahin jam gaya. Kuen se phir awaaz aayi, bahut dheemi. Wo main nahin hoon.", "Maine kaanpte haathon se torch kuen ke andar ki…",
  "Agli subah dadi ne bas itna kaha. Kuen wali kabhi jhooth nahin bolti.", "To us raat, ghar ke andar kaun tha? Comment mein batao. Aisi aur kahaniyon ke liye follow karo."],
 'lighthouse': ["Is lighthouse ka bas ek niyam tha. Raat teen baje, darwaza mat kholna.", "Meera ki yahan pehli raat thi. Bahar toofan, aur andar wo bilkul akeli.",
  "Meera… main purana chowkidar bol raha hoon. Koi bhi aaye, darwaza mat kholna.", "Tabhi roshni ghoomi, aur door chattan par koi khada dikha.", "Roshni phir ghoomi. Ab wo aur kareeb tha.",
  "Wahan… wahan koi hai!", "Theek teen baje, darwaze par dastak hui.", "Meera! Darwaza kholo! Radio par main nahin hoon!", "Mat kholna, Meera. Wo jhooth bol raha hai.",
  "Meera ne kaanpte hue, khidki se bahar dekha…", "Subah lighthouse khaali mila. Mez par bas ek logbook khuli thi.", "Aakhri panne par Meera ki likhai thi. Aur tareekh… das saal purani.",
  "To sach kaun bol raha tha? Radio, ya darwaza? Comment mein batao. Aur Khaufzada ko follow karo."],
 'laash': ["Is murdaghar mein saat laashein hain. Agar aath niklein… to dobara mat ginna.", "Naina ki yahan pehli raat thi. Saath mein thi boodhi nurse, Kamla.",
  "Dar mat, beti. Main hoon na. Chal, saath mein ginte hain.", "Ek… do… teen… chaar… paanch… chhah… saat.", "Ek ghante baad, batti jhapki. Naina ne phir gina.",
  "Paanch… chhah… saat… aath? Amma, yahan aath hain!", "To phir se gin, beti.", "Naina ne dobara gina. Is baar aathvi chadar khaali thi. Tabhi phone baja.",
  "Naina, aaj tum akeli ho. Nurse Kamla… kal raat guzar gayin.", "To… mere saath kaun hai?", "Ginti poori hui, beti?", "Subah kamra khaali mila. Bas chadarein thin… ab poori aath.",
  "Aathvi chadar ke neeche kaun tha? Kamla, ya Naina? Comment mein batao. Aur Khaufzada ko follow karo."],
}
for ep, lines in L.items():
    p = f'src/{ep}/timings.json'; d = json.load(open(p)); assert len(lines) == len(d['lines'])
    for i, (r, l) in enumerate(zip(lines, d['lines'])):
        w = r.split(); o = [x for s in l['sentences'] for x in s['words']]
        assert len(w) == len(o), (ep, i, len(w), len(o))
        for a, b in zip(w, o):
            b['w'] = a
        for s in l['sentences']: s['text'] = ' '.join(x['w'] for x in s['words'])
    json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)

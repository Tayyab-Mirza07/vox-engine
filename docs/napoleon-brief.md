# ESCAPED · NAPOLEON — brief (draft 25 Dec 2026)

**Series:** ESCAPED (famous name + unknown angle: most people know Waterloo, few know the Elba escape and the soldiers at Laffrey).
**One-liner:** Napoleon escaped from his island prison and took France back without a battle.
**Length:** ~2:20–2:30 (ESCAPED rule: one escape + one gimmick).
**Frame 1:** David's PD portrait of Napoleon (1812) + poster "HE ESCAPED. / TOOK FRANCE BACK."
**Cover:** `CoverNapoleon`, hero layout, face from the David portrait, stamp "NO SHOT FIRED"? → use "1,000 MEN".
**CTA:** Alcatraz Part 1 ("another island built so no one could leave").

## Hook check
- Simple: "They locked Napoleon on a tiny island. Ten months later, he sailed back to take France." (16 words)
- Stakes: an empire, a new war for Europe; the soldiers sent to stop him had loaded guns.
- Subject: "Napoleon" is the 4th word; his face is on screen in frame 1.
- Curiosity gap (master loop): "And the army sent to shoot him… joined him. How?" → closes at Laffrey (~1:10) and fully at Paris.

## Draft lines (≈340 words)
1. They locked Napoleon on a tiny island. Ten months later, he sailed back to take France.
2. And the soldiers sent to shoot him… cheered him instead. How?
3. April 1814. Europe's armies take Paris. Napoleon gives up his throne.
4. His prize is Elba, a small island off Italy. He can call himself Emperor — of 12,000 people. A British officer watches him.
5. So why let him keep a thousand soldiers? Because the winners thought he was finished.
6. He wasn't. From Elba he reads the French papers. The new king, Louis the Eighteenth, is unpopular. Soldiers are angry, pay is cut.
7. February 1815. The British officer leaves for the mainland. Napoleon moves fast.
8. On 26 February, he slips out of the harbour on a small warship with about a thousand men.
9. Two British ships patrol these waters. Would they spot him? They don't. On 1 March he lands in the south of France.
10. Now the hard part: France has a king, and an army that swore loyalty to him.
11. Napoleon avoids the royal cities and marches north through the Alps. Today it's called the Route Napoléon.
12. 7 March, near Grenoble, at a place called Laffrey. A regiment blocks the road. Their muskets are loaded.
13. Quiz: What did Napoleon do next? A) He ran. B) He walked up to them alone and opened his coat. C) He paid them. Comment now — answer in five seconds.
14. B. The story goes he walked up and said: "If any of you wants to kill his Emperor… here I am."
15. Nobody fired. They threw their caps in the air and joined him.
16. Remember the question? That's how. Not with guns — with nerve.
17. The king sends Marshal Ney, his old general. Ney promises to bring Napoleon back "in an iron cage."
18. Instead, Ney joins him too.
19. On 19 March, the king flees Paris at night. The next evening, Napoleon walks into the palace. No battle.
20. Legend says the Paris papers changed their headlines day by day, from "monster" to "His Majesty". Historians say that list was made up later.
21. But the comeback was real. It lasted about a hundred days.
22. It ended at Waterloo, on 18 June 1815.
23. This time, Britain sent him to Saint Helena: an island in the middle of the South Atlantic, about 1,200 miles from Africa.
24. There was no ship to steal. He died there in 1821, aged 51.
25. Europe built a prison he couldn't escape. America built another one, on an island in San Francisco Bay. Watch Alcatraz next.
26. Follow — every story here is true.

## Loops
| opens | question | closes |
|---|---|---|
| 2 | How did the soldiers sent to shoot him cheer him? (master) | 14–16 |
| 5 | Why let him keep a thousand soldiers? | 5–6 |
| 7 | Where is the British guard? → how does he get out? | 8 |
| 9 | Would the patrol ships spot him? | 9 |
| 10 | How do you take a country with a king and an army? | 11–15 |
| 13 | Quiz A/B/C | 14 |
| 17 | Will Ney bring him back in a cage? | 18 |
| 20 | Did the headlines really change? (legend vs truth) | 20 |
| 22 | What happens after Waterloo? | 23–24 |
| 25 | CTA → Alcatraz | next Short |

**Quiz:** `{line: 13, question: "What did Napoleon do at Laffrey?", options: ["He ran", "He walked up alone and opened his coat", "He paid them"], answer: 1}`
**Pinned comment:** "Quiz: How far is Saint Helena from Africa? A) 12 miles B) 120 miles C) 1,200 miles. The answer is in the video."

## Visuals
- Real PD: David *Napoleon in His Study* (1812, hero + frame 1), Elba/Portoferraio painting, Napoleon's return from Elba painting
  (Steuben, 1818, Laffrey scene), Louis XVIII portrait, Ney portrait (Gérard), Waterloo painting, Saint Helena engraving.
  All as `scripts/alive.py` alive clips. Fetch from LOC first (Commons rate-limits), check "No known restrictions".
- 3D (C++): A small brig slipping out of a moonlit harbour; B mountain road at dawn with a line of soldiers (faceless, generic).
- Icons: map of the Mediterranean (Elba → Golfe-Juan → Grenoble → Paris), crown, musket, 100-day counter.
- **Painted-plate test (skills/horror-story-studio), 3 shots:**
  1. Line 6–7: empty study on Elba at night, candle, maps on the table (AI plate) + Napoleon's **bicorne shadow** on the wall,
     swaying with the flame.
  2. Line 8: empty stone harbour steps at night, lantern (AI plate) + light flicker + slow push-in.
  3. Line 24: empty bare room on Saint Helena, window with grey sea light, empty chair (AI plate) + drifting light shaft.
  Record as `structure.paintedPlateTest` with the line numbers.

## Fact-check notes
- Abdication 6 Apr 1814 (Fontainebleau); arrived Elba early May 1814; kept the title Emperor and a guard of several hundred to ~1,000.
- British commissioner Sir Neil Campbell was away on the mainland when he left; sailed 26 Feb 1815 on the brig *Inconstant*
  with ~1,000–1,100 men; landed Golfe-Juan 1 Mar 1815.
- Laffrey 7 Mar 1815, 5th Line Infantry; his exact words vary by source → "the story goes".
- Ney's "iron cage" promise is well attested; he joined Napoleon on 14 Mar at Lons-le-Saunier.
- Louis XVIII left Paris on the night of 19–20 Mar; Napoleon entered the Tuileries on 20 Mar.
- The "changing headlines" list is widely considered apocryphal → used as LEGEND vs TRUTH.
- Saint Helena ≈ 1,900 km (~1,200 mi) west of Africa; Napoleon died 5 May 1821, aged 51 (cause: stomach cancer per autopsy; arsenic theory not proven — not used).
- Elba population ~12,000 in 1814 (check before voicing).

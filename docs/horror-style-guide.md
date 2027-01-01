# Kaali Laalten — style guide from the owner's reference videos (28 Dec 2026)

Read this before every Hindi horror Short. The references show the *level and the craft* the owner wants. Never copy their story,
characters, names, captions or shots. Studied from frames, cut times and loudness only (the voices were not transcribed).

| | Ref A "Maut ke baad galat pata" (@kyugatha) | Ref B "Ammi ne kaha tha: mat rona, Part 1" |
|---|---|---|
| Length / cuts | 2:11, ~42 cuts → a new shot every ~3 s | 1:28, ~43 cuts → a new shot every ~2 s |
| Look | red-orange house vs blue night, lantern, torches, marigolds, knitted jumper, wrinkled carved faces | one hall, black + deep red carpet, orange heroine vs white shroud and grey crowd |
| Story engine | a village ritual with one rule (whisper a wrong address to the dead) → a boy breaks it → the dead come home | one rule said in the first 3 s ("if I cry they will eat me") → a creature smells for tears → counting to ten |
| Ending | the one who protects him is the dead one; then the mother opens her eyes | the mother herself says "count to ten" with the wrong smile; hard cut to the monster's face |
| Loudness | −14.3 LUFS | −14.1 LUFS; the voice bed drops ~7 dB for ~2 s, then the scare hits at −7 LUFS momentary |

## What both do (and we did not do well enough yet)
1. **Faces carry the film.** Half of the shots are close-ups: big wet eyes that look around, brows that move, lips that speak, tears.
   Our first films used small or faceless figures. → Build ONE good reusable head rig first (eyes with iris + highlight, lids, brows,
   jaw + lip shapes, tears, hair strands, dupatta), then re-dress it for each character.
2. **One rule, said in the first 3 seconds by the person in danger**, then a scene that forces them to break it.
3. **Emotion before fear:** a father's funeral, a doll in a dead hand. The viewer must care before the monster comes.
4. **The safe person is the twist** (Dadi, Ammi).
5. **Two colours only:** warm = the living, cold blue = the dead. The hero wears the one strong colour.
6. **Shot ladder:** wide (place) → medium → close → extreme close as the danger grows; low angles; over-the-body foreground; bars, shroud or
   door in front; a shadow on the wall before the thing itself.
7. **Crowds of still figures with white eyes**: cheap to render, very strong.
8. **A countdown or repeated line** (ek… do… teen…) that comes back at the end with a new meaning.
9. **Scare recipe:** quiet ~2 s → calm close-up, slightly wrong smile → hard cut to a full-screen face with the mouth opening, camera shake,
   red light, about 1 s → black.
10. **End on an open question, "Part 1"** → comments and a reason to follow.
11. **Captions:** 2–5 words, centred low, one key word in orange/yellow, never over the mouth.

## Rules that stay
Fiction label, no gore close-ups for their own sake, no copying, no real people, faith and funerals treated with respect (no holy words
used as a scare). Cuts 2–3 s. 60–90 s. Female narrator Kanika + a separate voice per character. 0 image credits (Blender).

## Order of work for video #3
1. Head rig + 3 test expressions (calm, fear, crying) + 1 creature face → show the owner stills BEFORE writing the full film.
2. Story with one rule + countdown + safe-person twist. 3. Voices. 4. Shots cut to the voice. 5. Scare check on a phone at low volume.

## Skyscraper check (28 Dec 2026)
Before each story: bigger number? a rule the viewer can count (ek… do… teen…)? one named character? If all three are no, it is only a copy.

## Head rig (29 Dec 2026)
`scripts/kaali3d/heads.py` = the reusable speaking head: MakeHuman CC0 base mesh + 60 face pose units (packed once by `pack_heads.py` into `data/heads.npz`), our own
skin, strand hair, brows, lashes, wet eyes, tears, teeth, cloth. `h.pose(units, targets=…, gaze=(yaw, pitch), head=(pitch, yaw, roll))` poses any frame from scratch.
Brows and mouth corners: use the shape targets (`eyebrows-left-inner-up`, `mouth-depression`), not the brow pose units (they slide sideways).
`scripts/kaali3d/faces.py OUT scale% samples <shot,…>` renders the cast proposed for #3: Naina (`n_calm n_fear n_cry`), Kamla the old night nurse
(`k_kind k_wrong`), Number Eight (`g_still g_scream`), and `m0/2` + `m1/2` = a 3 s acting test. Quick strip: `SCRIPT=scripts/kaali3d/faces.py scripts/kaali3d/ft.sh 38 14 n_fear k_wrong`.
Status: shown to the owner, waiting for approval before the film.

## Ref C: "Paani hamesha thanda" by @andheriraatkahani (owner, 31 Dec 2026; watched without transcribing the voice)
Style only, never copy story, characters, rule or lines. 78 s, a cut about every 2.6 s, 3D cartoon with carved, wrinkled faces.
- Account: 32 posts, 680 followers. 3D reels 451K, 332K, 20.7K, 9.5K, 7.3K, 2.6K, 1.7K; all visible 2D reels under 5K. So a small account can break out,
  but only about 2 of 7 3D reels did. Both big ones have a dead person's face in close-up (one caption: "MAR CHUKA HU!").
- Hook: first frame is already the strange act (water poured over a dead face), first line = a family member's odd nightly habit; the rule comes by ~5 s.
- The rule is broken out of pity. The dead are sad, not only scary. The big scare is at 63-70 % (0:50-0:56), about 8 dB louder than the speech, several faces in 1 s cuts.
- After the scare a second, quiet twist with tears: the loved one is dead too. One object (the hands) is shown three times and explains it.
- Captions in ROMAN Hindi, 2-4 words, white with one yellow word, big red words for screams. Last 3 s: a host with a candle asks for the follow.
Use for us: scare at ~65 %, then an emotional twist; one object planted three times; test Roman captions on one Short.

## Ref D: "Phuppo ginti kar rahi hain" (owner, 31 Dec 2026; uploaded file, watched from frames + burned-in captions, voice not transcribed)
Style only, never copy story, characters or lines (zombie family film, 98 s; the upload has a coloured frame round the picture).
- Hook: starts in the middle of the action (an attack on the TV news), seen past the dinner table; the family does not believe it → 8 s of normal, funny family talk → then the street outside.
- No narrator: the whole film is dialogue between 5 family members, each with an own voice. The camera is one of the children (POV): his hands hold the remote, the phone, reach for the shutter.
- The monster is somebody the family loves. Transformation is shown in steps: bleeding hand → strange face → black face with shining eyes → crawls on all fours.
- One child's game turns into the threat: hide and seek, the monster counts "ek… do… teen…" from ~0:67 on. The child tells the rule at "saat": "she always catches at nine". The viewer counts along.
- Choice at the end: two big cards A (yellow) / B (green) with a verb, each over a picture of that option, then "A ya B? Comment karo". The scare is the very LAST frame ("Nau."), so the film loops.
- Dark grey-green picture, but the faces and eyes stay readable; signs and packets in the set make the place feel real.
Use for us: A/B card on the last question (first used in Raat ki Call); one story with a spoken countdown; one story told only in dialogue, POV with hands (needs a hand rig first); scare on the last frame as a test.

## Ref: Kaagaz Lab "Sadak pe koi pada hai. Rukoge?" (owner, 1 Jan 2027; 197K subs with 27 videos, Shorts at 66M / 11M / 8.1M views)
Formula only, never their stories, characters, logo or title layout.
1. Title and first frame = a situation + one 1–2 word question to the viewer ("RUKOGE?", "KHEENCHOGE?", "GHAR JAOGE?").
2. The two choices stay on screen the whole time; the wrong one is struck out when the story proves it.
3. The viewer knows more than the characters: a family refuses to stop, while the phone beside the injured boy rings "Mummy" and his own mother is calling him from their car.
4. A visible countdown (traffic light 52 → 21 → 02). 5. No narrator: dialogue only, a speaker name in its own colour in front of every caption.
6. A cut about every 3 s, big-eyed faces close up, hands and phones in the foreground. 7. Flat cartoon shading with outlines. 8. About 2:10 long, one real fact card (they use true facts; ours is fiction, so no fact cards).

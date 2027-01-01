# vox-engine

Remotion project that turns a script into vertical shorts for the owner's YouTube channel and Facebook page.

## Standing preferences (from the owner, Nov 2026)

- Every video must have sound effects (hits on reveals/stamps, whooshes on map jumps and cuts) AND a music track
  that follows the story (ElevenLabs `eleven_music_v2_5`, instrumental, prompt describes how the energy evolves;
  fit it to the video length with `atempo`, loudnorm it, drop it out just before big reveals and swell back after).
- Voice comes first in the mix: effects and music must never be louder than the narrator. Normalize every voice line
  (loudnorm I=-17), duck effects/music under speech (`src/mix.ts`), and build the final audio with `scripts/mix.sh`
  (sidechain compression on voice). Check with `python3 scripts/check-mix.py out/stems/<name>` before delivering.
- Music: the owner prefers piano-led scores, a bit louder than the first Kemper mix (Mary Celeste settings:
  `musicGain 0.8, musicUnderVoice 0.65`, `MUSIC_GAIN=0.55 MUSIC_THRESHOLD=0.022 MUSIC_RATIO=7 scripts/mix.sh …` → music ≈23 dB under the voice
  while speaking, ≈13 dB in gaps). Ratio 4 / threshold 0.03 made the piano louder than the voice — don't use it.
  Dynamic piano scores (Fitzgerald) also need their peaks tamed first:
  `MUSIC_PRECOMP=acompressor=threshold=0.08:ratio=6:attack=10:release=250 MUSIC_GAIN=0.85 MUSIC_THRESHOLD=0.02 MUSIC_RATIO=8 MUSIC_RELEASE=600`.
  Raising the music further made it louder than the narrator in >1% of moments.
- Hooks: never whispered. The first 3–4 seconds must land the most shocking image/line at normal-to-intense volume
  (open cold on the shock, explain after). Whisper tags are fine later in the story.
- **Hook rules (owner, 18 Dec 2026, "make the hook impossible to skip"):** check every first line (first ~3 s) against
  (1) **Simple** — one idea, everyday words, ≤ ~15 words, no date or name first; (2) **Stakes** — what is at risk is said or shown
  at once (a life, a ship, a mystery that cost lives); (3) **Subject super clear** — the viewer knows WHO/WHAT it is about in 1–2 s,
  with the famous anchor word spoken early ("Titanic", "Alcatraz") and the same subject on screen in frame 1; (4) **Curiosity gap** — the line
  leaves one clear question the viewer needs answered (how? why? who?), opened in the hook and paid off later (the master loop). Record the check in `structure.hookCheck`.
- **One-sentence idea / eye test (owner, 18 Dec 2026, Paddy Galloway reel):** before any script, write the video's idea as ONE
  plain sentence a stranger gets in ~1 second ("I get that… I want to watch that"). If it needs a second clause or a complicated
  title, the idea isn't ready — sharpen it or pick another topic. The title, the cover headline and the hook all say that same
  sentence. Record it in `structure.oneLiner`.
- **Play-the-game quiz (owner, 19 Dec 2026, Adley/Viralish "human psychology" reel):** (1) target **90% retention in the first 6 s**
  (hook rules above + subject on screen in frame 1); (2) every Short has **one A/B/C quiz moment** mid-story that turns the viewer
  into a player ("Guess: how many birds did he keep on Alcatraz? A) 300 B) 2 C) 0 — comment, answer in 10 seconds" or POV
  "You're on the stern at 2:15 AM. What do you do? A/B/C"): a spoken question + an on-screen A/B/C card, a short pause, then the
  reveal (it is a loop: opens and closes within ~10–20 s). People comment because they want to feel smart → more reach.
  (3) The **pinned comment repeats a quiz** (A/B/C) the viewer can answer before the end. Record it in `structure.quiz`
  (`{line, question, options, answer}`).
- **Channel playbook (owner, 20 Dec 2026) — every new Short must pass these before any script work:**
  (1) **One promise:** "Famous stories — the part nobody told you." Keep to 3 series: **ESCAPED** (Alcatraz, Barefoot Bandit…),
  **FINAL HOURS** (Titanic, Pompeii, Bundy: 74–90% retention) and **SURVIVED** (Joughin, Apollo 13); no new series names.
  (2) **Famous topic + unknown angle:** a 50-year-old American must recognise the topic's name at once AND find the angle new.
  Famous + new angle worked (Alcatraz Part 2: 1.5K views, 71% stayed; Pompeii/Bundy FINAL HOURS); a little-known name with a
  puzzle hook failed (Birdman: 25 views, 46% stayed). If either answer is "no", pick another topic.
  (3) **Signature look:** keep the illustrated + 3D hybrid style. Frame 1 always uses the same design: a picture of the famous anchor
  + 2–3 big words of stakes ("NEVER FOUND."); one cover template; one closing line ("Follow — every story here is true.").
  (4) **Sequel the winners, drop the losers:** a Short with ≥65% "stayed to watch" gets a Part 2 / same-world follow-up; below that,
  move on. Multi-part stories: build and test Part 1 first; every part opens with its own fresh hook (no recap) so it works alone
  in the feed; link the next part via YouTube "Related video", a playlist and the pinned comment; don't post parts back to back.
  (5) **Make the viewer play:** the A/B/C quiz (and POV lines) stay in every Short.
  **Cover = famous face in front (owner, 23 Dec 2026):** every new cover uses the `hero` layout of `src/thumbs/Covers.tsx`
  (`hero`, `heroPos`, `heroZoom`, `heroCredit`): the famous person's real PD/CC photo fills the cover, face big in the top half,
  the 2-line headline over a dark fade below it, stamp kept off the face. No face available (a ship, a place) → the old exhibit layout.
  Time goes into the topic and the first 2 seconds first, visuals second. Ask the owner for "Viewed vs. swiped away" after ~48 h
  and record the result under the episode.
- **YouTube data check (vidIQ, 28 Dec 2026; views since 10 Nov):** Alcatraz 2,794 · MH370 2,060 (13 subs, the most) · Kemper 2,031 · D.B. Cooper 2,018 ·
  Alcatraz 2 1,509 · Hiroshima 1,475 · Dillinger 1,463 · Fitzgerald 1,387 · Mary Celeste 1,306 · Pompeii 1,287 · McNair 1,271 · JFK 1,211 (10 subs) ·
  Choi 1,129 · Apollo 8 992. Escapes, crime and unsolved disappearances lead; last-day-of-a-famous-person stories (except JFK) are not in the YouTube top 20
  but do well on Facebook. Fame + face cover is not enough (Apollo 13: 27 views, Stalin: 9) and small-sample retention does not predict the push.
  Small-channel Shorts that broke out: Challenger (543 subs → 51K, 0:48; 11.8K subs → 362K, 1:37), Lennon (12.9K → 140K, 1:27): mostly 0:45–1:40 long.
- **Skyscraper check (owner's reference reel by Tamoor Pardasi, 28 Dec 2026):** take an idea that already worked, but build it visibly BIGGER; the same title
  again is only a copy (his examples: 15 channels reused one title, 12 of them got ~500 views, the one that made the idea bigger got 1M). Before a topic
  that others already covered, answer three questions and need at least one clear yes: (1) can the number be bigger? (2) is there a rule/countdown the
  viewer can count along with? (3) can it follow ONE named character? For our true stories "bigger" means a stronger real fact, never an exaggerated one.
  Record it in `structure.skyscraper`.
- **Story ladder check (owner's reference reel by @kallawaymarketing, 29 Dec 2026):** before recording the voice, rate the script on six levels and fix the
  lowest missing one first: (1) **Reporter** = facts in a predictable "this happened, then this happened" order (never stop here); (2) **Illusionist** = hooks
  in the intro AND the body: lean the viewer one way, then snap to the other, at least twice; (3) **Champion** = stakes: one person or problem the viewer
  cares about, set up by the second line and seen again in the middle and at the end; (4) **Architect** = tension/release waves + open and closed loops;
  (5) **Translator** = clear 100 % of the time: every technical word gets an everyday comparison and a picture that shows it; (6) **Maestro** = our signature
  (same frame-1 design, narrator, closing line, "the part nobody told you"). Applies to Chronos and Kaali Laalten. Record it in `structure.ladder`
  (one short proof line per level, plus the two misdirections).
- **Motion blur on camera moves (owner, 29 Dec 2026):** from the next video on, every fast zoom in/out, pan and whip transition gets real motion blur like After
  Effects (180° shutter: blur along the direction of movement, radial on zooms), and none while the camera is slow or still, so text and captions stay sharp.
  MH370 Part 2 only has a soft overall blur on fast moves and stays as it is (owner: "abhi rehne do"). Test it on one zoom first and check the render time.
- **Storyboard for every video (owner, 1 Jan 2027, Chronos and Khaufzada):** the script always comes with a shot-by-shot storyboard: picture, ONE camera move, sound and time per shot
  (new picture every ~3-5 s), plus camera, light and limits. Save it as `docs/storyboards/<ep>.md` (example: `rommel.md`), show it to the owner with the script, and wait for the OK before voice and rendering.
- Every script uses a strong hook, re-hooks (roughly every 40–60 s, e.g. a question or "what he did next…"),
  tension → release, a clear payoff, and ends with a CTA that sends viewers to earlier Shorts on the channel
  (show their thumbnails; stills taken from our own rendered videos). 5W1H covered. Record the structure in the episode's `script.json` (`structure` key).
  Shorts must stay under 3:00 — set `gap`/`tail` in `script.json` to tighten pacing if needed.
- **Story loop (owner, 8 Dec 2026, from a "story loop" reference reel):** care → curious → surprise → curious again.
  (1) Stakes in the first lines: who to care about, what is at risk, why it matters. (2) A spoken **big question** in line 1–2
  ("How do you find one bomber in 800 square miles of wreckage?"). (3) Twists that break what the viewer expects.
  (4) **Every answer opens a new question**: leave an open question roughly every 30–40 s, so no stretch of the script only lists facts.
  Record it in `structure` as `bigQuestion` and `loops` (the answer → next-question pairs).
- **Open and close loops (owner, 11 Dec 2026):** the script is a chain of loops: open a question → close it soon → open the next
  one in the same breath. The viewer keeps getting answers (satisfaction) and a new question (curiosity), so they never swipe.
  (1) **Short cycles:** each loop closes within ~10–30 s; the line that closes a loop also opens the next ("Clear skies. So the
  bomber came. But why that bridge?"). (2) **One master loop** in line 1–2 that teases the biggest payoff and closes only in the last
  third ("…and one man here would survive it twice."). (3) Apart from the master loop, never leave a stretch with no open question,
  and never stack many unanswered questions — close one before opening two more. (4) **Close every loop on screen**, with a callback
  ("Remember the man who survived twice?"); no fake teasers. (5) The CTA opens one last loop that points to the next Short.
  Record it in `structure` as `loops`: `[{opens: line, question, closes: line}]`; check every loop is closed and no gap > ~30 s.
- Normalize the audio for YouTube and Facebook before delivering: run `npm run master` after `npm run render`
  (targets -14 LUFS integrated, -1.5 dBTP) and deliver the mastered file.
- Show real, properly licensed photos/video of the person the video is about (e.g. Wikimedia Commons CC BY),
  keep the on-screen credit, and record sources in `public/photos/CREDITS.md`. Not just silhouettes/graphics.
- Voiceover: generate with the owner's ElevenLabs connector (paid plan). Voice: "Justin Time"
  (voice_id `uFIXVu9mmnDZ7dTKCBTX`), model Eleven v4, English. Generate one line per scene into `public/vo/lineN.mp3`
  with `generations_count: 1` to save credits. Audio downloads from `elevenlabsusercontent.com`.
  Plan: ElevenLabs Creator (~123K credits/month, from 21 Nov 2026). Budget: 1 short/day (~3K voice) + 1 long/week (~9K);
  reuse the music library instead of generating new music per video; thumbnails ~191 credits per image.
  Only fall back to vidIQ voiceover (limited credits) if ElevenLabs is not connected, and say so.
- The owner often cannot download from the chat preview: also copy the mastered file to `videos/` and push it,
  then give the GitHub link.
- Daily cadence (from 22 Nov 2026): one high-quality ~3-minute Short every day (keep it under 3:00, aim 2:40–2:55).
  Default format = the Annabelle/Flannan recipe: fact-checked script (hook / re-hooks / legend-vs-truth twist / CTA),
  evidence-board graphics + 3–4 AI cinematic stills (labelled "AI illustration") + real CC/PD photos with credits,
  re-used music, and a portrait 1080×1920 thumbnail composition (`<Ep>Thumb`) delivered with the video for the Shorts cover.
  Pick topics from vidIQ data (US/UK audience; "N people vanished / never found" performs best). Budget ≈3.3K ElevenLabs
  credits per Short (voice ~2.6K + 4 stills ~0.8K) → ~100K/month.
- The owner writes in Roman Urdu/Hinglish; reply in the same.
- Length/strategy (owner, 5 Dec 2026): no viral cuts of old Shorts — growth must come from picking a topic that is viral on its own;
  new Shorts ≈2:00 (1:50–2:15). Channel 5 Dec: 75 subs, 20.4K views, 29 videos; views/day fell from ~1.3K (late Nov) to ~150.
  Pompeii FINAL HOURS (2:55, published 5 Dec) got 1.1K views / 74.3% APV / 30 likes on day 1 (#1 of last 10): famous, recognizable
  topics in FINAL HOURS format hold viewers even near 3:00 — keep ~2:00 for obscure topics, allow up to ~2:50 for big famous ones.
  Audience (owner, 6 Dec 2026): mostly age 35–65+. Lifetime geography (16 Nov–5 Dec): US 28.4%, Philippines 6.5%, India 6.4%, UK 5.5%,
  Canada 3.1%, Pakistan 2.4%, South Africa 2.3%, Australia 2.1%, Malaysia 1.9%, Kenya 1.4% → a global English-speaking audience, US-led. Write for them: 20th-century
  events they remember (1950s–2000s), WWII/Cold War, famous disasters and cases; calm documentary tone, no slang/memes, big readable
  captions, no hyper-fast cuts; give places a one-phrase context for non-US viewers ("Baltimore, on the US East Coast"); mix in UK/Commonwealth topics; don't speed the narrator up (no atempo >1.0) on big topics — let them run to ~2:50 instead.
  Facebook matters for this age group: post every Short there too.
- **Production skills (from 4 Dec 2026, owner request — use them for every new video):** clone read-only at session start
  (`GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/Tayyab-Mirza07/<repo> /home/user/tayyab-mirza07/<repo>`):
  - `lemo-opuscar` — 99 code-made film styles (`styles/README.md` index, each `styles/<slug>/STYLE.md`; follow `AGENTS.md`/`DIRECTOR.md`).
    Render vertical with `--size 1080x1920`. Pick one style per series: Halftone Dossier (`halftone-dossier`) for "N vanished"/case files,
    Visual Investigation (`visual-investigation`) for FINAL HOURS (one clock, sources meet), Archive Light Table (`archive-lighttable`)
    for PD-photo history/ESCAPED, Radar Sweep (`dark-documentary`) for sea/air disappearances, Liminal Found Footage (`backrooms`) for
    LEGEND vs TRUTH. Their rules on real disasters apply (no slow-mo catastrophe, casualties as counts). Don't reuse a style's demo topic.
  - `documentaire-motion-design` — Remotion documentary kit (French): one idea per scene, elements appear on the spoken word
    (`instantDuMot`), contact-sheet check at ~80 % of every scene before rendering, YouTube chapters from real durations.
  - `earshot` (owner request 8 Dec 2026) — sound effects from words. Read-only clone at `/home/user/tayyab-mirza07/earshot`,
    installed with `pip install /home/user/tayyab-mirza07/earshot` (base install only: the `listen` extra needs Hugging Face, which the
    proxy blocks). `earshot make "<sound>" -o public/sfx/<ep>-<name>.wav` renders a fresh take (e.g. `waves/sand`, `typewriter/key`);
    use it for episode-specific effects (sea, radio static, typewriter, crowd) on top of the shared `public/sfx/` set.
  - `cpp-3d-styles` (owner request 18 Dec 2026, third-party MIT repo by petergpt) — 630 code-made 3D film styles rendered in C++
    (clang++/g++ + FFmpeg, no network). Install each session: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/petergpt/cpp-3d-styles
    /home/user/ext/cpp-3d-styles && mkdir -p ~/.claude/skills && cp -r /home/user/ext/cpp-3d-styles/skills/code-to-video-cpp ~/.claude/skills/`
    → skill `code-to-video-cpp`. `python3 -I ~/.claude/skills/code-to-video-cpp/scripts/styles.py find "<look>"` / `show N` / `extract N <dir>`,
    then `<dir>/run.sh --preview <frame>` (tested: #503 rainy tram street renders fine). Use for 3D cinematic shots (ships, cities,
    night streets) as full-frame stills/clips inside Remotion; render 1080×1920 for Shorts. Its "GPT-6.3-Astra review" step is not available here.
  - **3D look checklist (owner, 25 Dec 2026, "8 keywords for better 3D scenes" PDF)** — every new `scripts/<ep>3d/shots.cpp` includes
    the shared header `scripts/lib3d/look.h` and ticks all 8: (1) procedural detail, no plain boxes (`woodPlanks`, `sailCloth`, repeated
    posts/windows/ports, ropes); (2) PBR materials (`Mat` + `shadePBR`: rough stone/rope, grainy wood, shiny brass/wet surfaces);
    (3) instancing (`opRep`/`cellId`/`cellRand`: crowds as faceless silhouettes, rails, windows, varied per copy); (4) soft shadows
    (`softShadow`, `ao`); (5) water shader (`waterNormal` + `fresnel`, reflect the scene and lamps); (6) emissive lights (`Lamp`,
    `lampLight`, `lampGlow`: the lamp glows AND lights the walls near it); (7) particles (`emitParticles` + `splatParticles`: spray,
    sparks, embers, snow, dust, slow but visible); (8) bloom + grade (`postFrame` with `Grade`: golden highs, deep blue shadows, contrast).
    First user: Napoleon brig v2 (`docs/img/napoleon-3d-before-after.jpg`, ~3 s/frame at 540×960 × 4 spp). No ElevenLabs credits: all local.
  - `image-multiple-angles-3d-camera` (owner request 20 Dec 2026) — Gradio + Three.js app that re-renders one image from a chosen camera
    angle (8 azimuths × 4 elevations × close/medium/wide) with Qwen-Image-Edit-Plus via Alibaba DashScope. Not a Claude skill itself:
    wrapped as the repo skill `skills/multi-angle-camera/SKILL.md` — install each session with
    `mkdir -p ~/.claude/skills && cp -r skills/multi-angle-camera ~/.claude/skills/`. The DashScope backend needs a DashScope key and the
    host `dashscope.aliyuncs.com` allowed; without them use the skill's ElevenLabs `creative_edit_image` path (approximate angles).
    Owner decision 20 Dec 2026: use the ElevenLabs path by default (no DashScope key). Only for our own AI stills / 3D frames, never real people's photos.
  - `horror-story-studio` (owner request 25 Dec 2026, adapted from the owner's third-party "Horror Story Studio" skill text) —
    `skills/horror-story-studio/SKILL.md`, install with `cp -r skills/horror-story-studio ~/.claude/skills/`. Only the painted-plate
    shot grammar: EMPTY AI background plates (no people), code-drawn shadows/hands/props, flame flicker, push-ins, red circle on covers.
    No fiction, no AI faces. First test: 3 shots in ESCAPED · Napoleon (`docs/napoleon-brief.md`).
  - `animation-director` (owner request 25 Dec 2026, third-party MIT skill by @techmahawar) — `skills/animation-director/`
    (install with `cp -r skills/animation-director ~/.claude/skills/`; our rules in `skills/animation-director/CHRONOS.md`).
    **Every new video:** write the direction sheet (story beats + one peak with quiet before it, movement, light, camera, sound) into
    `structure.direction` and apply Disney's 12 principles to all drawn props and 3D shots (ease, wind-up, overshoot/settle, lagging
    ropes/cloth, never fully still). **Lighthouse 3D look** is the owner's preferred 3D style: storm/rain, warm lamp vs cold blue,
    glowing screens, POV hands, handheld drift, bloom + particles, faceless figures, captions with one highlighted keyword.
  - `motion-director` (owner request 25 Dec 2026, third-party skill by Pawan Joshi @b.w.pawan, text-only) — its rules are restated as
    "Motion numbers" in `skills/animation-director/CHRONOS.md` (easing curves, 30–80 ms stagger, exits faster than entrances, soft tinted
    shadows, bloom on the brightest ~5 %, vignette + 2–4 % grain, camera never locked, parallax, a one-line shot plan per beat). Use them
    in every new video together with the direction sheet. First user: Diana (clip push-in/drift + `Grade` vignette/grain).
  - `VoiceStudio` — local TTS/transcription server (`http://localhost:3900`); needs the owner's PC (Remote Control) or a running backend.
    ElevenLabs stays the narrator voice; use VoiceStudio for word-level transcription/caption timing when it is reachable.

## Episodes

Channel: "Chronos Galaxy" (YouTube + Facebook), US audience, 3-minute-max vertical mystery/history documentaries.
Scripts use a strong hook, re-hooks, 5W1H and tension/release; narration should sound like a storyteller
(Eleven v4 audio tags such as `[whispers]`, `[softly]`, kept out of the caption text).

- `Short` — first reel (Jensen Huang); files at the top level of `src/` and `public/vo`, `public/photos`.
- `DBCooper` — episode 1 of the mystery series; `src/dbcooper/`, `public/dbcooper/{vo,photos}`.
- `Fitz` — episode 4 (Edmund Fitzgerald); `src/fitz/`, `public/fitz/{vo,photos,cta,music.mp3}`.
- `Celeste` — episode 3 (Mary Celeste ghost ship); `src/celeste/`, `public/celeste/{vo,photos,cta,music.mp3}`.
- `Kemper` — episode 2 (Edmund Kemper); `src/kemper/`, `public/kemper/{vo,photos,music.mp3}`. Leaves out the most
  graphic details and victim photos/names on purpose (advertiser-friendly, respectful).
- `Hoffa` — Jimmy Hoffa (1975); `src/hoffa/`, `public/hoffa/{vo,photos,cta,music.mp3}`. Mobsters and O'Brien shown only as
  silhouettes; music re-used from MH370.
- `BakerSt` — Baker Street "walkie-talkie" bank job (1971); `src/bakerst/`, `public/bakerst/{vo,photos,cta,music.mp3}`.
  Minimal flat-silhouette red/blue duotone style with light sweeps; music re-used from Alcatraz.
- `Room1046` — Room 1046 / Artemus Ogletree (1935); `src/room1046/`, `public/room1046/{vo,photos,cta,music.mp3}`. 1930s noir
  motion graphics + Hotel President photos; injuries described, not shown; music re-used from Dyatlov.
- `Annabelle` — the Annabelle doll (1970 / 2025); `src/annabelle/`, `public/annabelle/{vo,ai,photos,cta,music.mp3}`. New
  "evidence board" style (cork board, polaroids, red strings, stamps) + 3 AI cinematic stills; max 2:40 by owner request.
- `Flannan` — Flannan Isles lighthouse keepers (1900); `src/flannan/`, `public/flannan/{vo,ai,photos,cta,music.mp3}`. Evidence-board
  style + 4 AI stills + real geograph photos; portrait Shorts thumbnail via the `FlannanThumb` composition.
- `Flight19` — Flight 19 (1945); `src/flight19/`, `public/flight19/{vo,ai,photos,cta,music.mp3}`. Evidence-board style + 4 AI stills
  + PD Navy photos; music re-used from MH370; portrait thumbnail `Flight19Thumb`.
- `Sodder` — the Sodder children (1945); `src/sodder/`, `public/sodder/{vo,ai,photos,cta,music.mp3}`. Evidence-board style +
  4 AI stills; children shown only as silhouettes (no licensed photos); music re-used from Mary Celeste; thumbnail `SodderThumb`.
- `Zodiac` — the Zodiac Killer (1968–1974); `src/zodiac/`, `public/zodiac/{vo,ai,photos,cta,music.mp3}`. Evidence-board style + 3 AI stills,
  SFPD wanted poster + suspect DMV photo (PD); victims not named or shown; music re-used from Kemper; first Short with the
  "follow for a new unsolved mystery every day" line; thumbnail `ZodiacThumb`.
- `Dunbar` — Bobby Dunbar (1912 / DNA 2004); `src/dunbar/`, `public/dunbar/{vo,ai,photos,music.mp3}`. First "viral short" format
  (~67 s, one reveal, loop ending, on-screen FOLLOW button); 3 PD photos + 2 AI stills; music re-used from Sodder; thumbnail `DunbarThumb`.
- `Somerton` — the Somerton Man / Tamám Shud (1948 / named 2022); `src/somerton/`, `public/somerton/{vo,ai,photos,cta,music.mp3}`.
  2:39 deep-dive, evidence board + 5 PD police photos + 3 AI stills; nurse not named, her son only a silhouette;
  music re-used from Fitzgerald; CTA to Zodiac; thumbnail `SomertonThumb`.
- `Dillinger` — John Dillinger's wooden-gun escape (1934); `src/dillinger/`, `public/dillinger/{vo,photos,cta,music.mp3}`. New
  flat cartoon-silhouette poster style (cream/ink/red/gold, `src/dillinger/parts.tsx`) with every scene cut and camera
  move locked to the music beat (`scripts/beats.py <music> <beats.json>`); original piano-noir track; 3 PD FBI photos;
  CTA to Alcatraz; thumbnail `DillingerThumb`.
- `Magee` — Alan Magee, fell ~22,000 ft without a parachute (1943); `src/magee/`, `public/magee/{vo,photos,music.mp3}`. ~68 s viral
  format in the Dillinger cartoon style but softer (no cut flash, small beat punch, new framing every 8 beats);
  2 PD B-17 photos; music re-used from Flight 19; loop ending + on-screen FOLLOW; thumbnail `MageeThumb`.
- `Isdal` — the Isdal Woman (1970, still unidentified); `src/isdal/`, `public/isdal/{vo,photos,cta,music.mp3}`. First episode in the
  new **vintage collage** style (owner's favourite: Vox/Fing-like) built from the reusable kit `src/collage/parts.tsx`
  (paper texture, torn-edge cut-out photos with tape + halftone, typewriter `Typed`, marker `Circle`/`Arrow`, highlighter `Hi`,
  `Redact`, `Stamp`, `Headline`, 12 fps `jitter`, paper-slide page transitions, fonts Playfair Display + Special Elite);
  4 real place photos; 2:42; CTA to Somerton; thumbnail `IsdalThumb`. Use this kit for new episodes.
- `Mcnair` — ESCAPED #2: Richard Lee McNair (1987 / 1992 / 2006 escapes); `src/mcnair/`, `public/mcnair/{vo,photos,cta,music.mp3}`.
  Dillinger cartoon beat-synced style (parts from `src/dillinger/parts.tsx`, milder camera: max scale 1.16, punch 0.016, softer cut
  flash) + new props (dash-cam overlay, railroad tracks, patrol car, mailbag pod, fence, Mountie); 2 PD photos (US Marshals mugshot,
  BOP USP Pollock); Dillinger music re-fitted (atempo 1.0497); victim not named; CTA to Dillinger (ESCAPED #1); thumbnail `McnairThumb`.
- `Choi` — ESCAPED #3: Choi Gap-bok, the "Korean Houdini" food-slot escape (Daegu 2012); `src/choi/`, `public/choi/{vo,photos,cta,music.mp3}`.
  Same ESCAPED cartoon beat-synced style; imports helpers exported from `src/mcnair/scenes.tsx` (Title, Tag, Photo, Calendar, DashCam…);
  new props: steel cell `Door` with food slot, `Squeeze` body pouring out, `Dim` measurement arrows, sleeping-officer desks,
  helicopter, octopus, newspaper; Choi only a silhouette (no licensed photo); 1 PD Miryang photo; 2:27; CTA to McNair; thumbnail `ChoiThumb`.
- `Vaujour` — ESCAPED #4: Michel & Nadine Vaujour helicopter escape from La Santé (Paris 1986); `src/vaujour/`,
  `public/vaujour/{vo,photos,cta,music.mp3}`. ESCAPED style, 2:05 (Choi's 2:27 got 84% APV vs McNair's 2:51 at 51% — keep
  ESCAPED episodes to one escape + one gimmick, 2:00–2:30); 2 CC BY-SA La Santé photos; couple as silhouettes; CTA to Choi.
- `Bundy` — ESCAPED #5: Ted Bundy's two 1977 Colorado escapes (courthouse window; ~1 ft ceiling hole after losing ~30 lb);
  `src/bundy/`, `public/bundy/{vo,photos,cta,music.mp3}`. ESCAPED style, 1:57; PD Florida DOC mugshot; victims never named or shown,
  Florida killings mentioned in one line over a candle; CTA to Vaujour; thumbnail `BundyThumb`.
- `Chapo` — ESCAPED #6: El Chapo's 2015 Altiplano shower-tunnel escape → 2016 sewer flight → US supermax; `src/chapo/`,
  `public/chapo/{vo,photos,cta,music.mp3}`. ESCAPED style, 2:19; 3 PD DEA/DOJ photos; owner supplied a Google Doc source list;
  biopic/Sean Penn link stated as an official claim; CTA to Bundy; thumbnail `ChapoThumb`.
- `BundyFinal` — FINAL HOURS #1: Ted Bundy's last ~24 hours (23–24 Jan 1989, Florida State Prison); `src/bundyfinal/`,
  `public/bundyfinal/{vo,photos,cta,music.mp3}`. New FINAL HOURS series (idea from a 105K-view "final 24 hours" competitor video; own
  script/visuals). ESCAPED cartoon style with calmer camera (new framing every 8 beats, punch 0.01) + clocks/countdown props;
  PD Florida DOC mugshot; victims never named or shown and the execution itself not shown; Kemper music re-used; 2:49;
  CTA to ESCAPED #5 Bundy; thumbnail `BundyFinalThumb`.
- `Titanic` — FINAL HOURS #2: the Titanic's final 160 minutes (11:40 pm 14 Apr → 2:20 am 15 Apr 1912); `src/titanic/`,
  `public/titanic/{vo,photos,cta,music.mp3}`. FINAL HOURS cartoon style + 5 PD 1912 photos (departure, Marconi room, iceberg, lifeboat,
  Stöwer painting) + a "ship's time" clock HUD anchored to documented times; Fitzgerald music re-used (atempo 0.982); 2:45;
  CTA to FINAL HOURS #1; thumbnail `TitanicThumb`. Also `DBCooperThumbWide/Tall` (`src/dbcooper/thumbs.tsx`): AI storm-727 background + FBI sketch.
- `Chernobyl` — FINAL HOURS #3: Chernobyl's final night (25–26 Apr 1986, 1:23:04 test → AZ-5 → explosions → Pripyat evacuation);
  `src/chernobyl/`, `public/chernobyl/{vo,photos,cta,music.mp3}`. FINAL HOURS cartoon style (gauge, control rods with graphite tips,
  AZ-5 button, plant silhouette) + IAEA CC BY-SA reactor photo + 2 CC0 photos + a "control room" HH:MM:SS clock HUD; operators not
  named; Dyatlov music re-used; 2:40; CTA to FINAL HOURS #2; thumbnail `ChernobylThumb`. (Bundy Final Hours #1 got 90.5% APV at 2:49.)
  `AquiryTeaser` (`src/aquiry/Teaser.tsx`): 1:11 vertical cut of the long video with big captions + "full documentary" CTA.
- `Cropsey` — LEGEND vs TRUTH #1 (new series, tested after vidIQ showed "urban legends explained" 112K/mo, low competition): the Cropsey
  legend → Willowbrook State School → Andre Rand's 1988/2004 kidnapping convictions; `src/cropsey/`, `public/cropsey/{vo,ai,photos,cta,music.mp3}`.
  FINAL HOURS cartoon style + LEGEND/TRUTH split stamps + NYPL PD Willowbrook photo + 3 labelled AI stills; child victims never named or
  shown (blank missing posters), Rand only a silhouette; Kemper music re-used; 2:25; CTA to FINAL HOURS #1; thumbnail `CropseyThumb`.
- `Watcher` — LEGEND vs TRUTH #2: The Watcher letters (Westfield NJ, 2014 → sold 2019 → 2022 TV series; never solved); `src/watcher/`,
  `public/watcher/{vo,ai,photos,cta,music.mp3}`. LEGEND vs TRUTH cartoon style + typed-letter cards (Special Elite, paraphrased quotes),
  drawn house/envelopes/DNA props + 3 labelled AI stills (house, letter on porch, figure in rain); family never named, real house not shown;
  Annabelle music re-used; 2:13; CTA to LEGEND vs TRUTH #1 Cropsey; thumbnail `WatcherThumb`.
- `Pompeii` — FINAL HOURS #4: Vesuvius AD 79 (~1 pm eruption → pumice fall → column collapse after midnight → ~7 am surge; Pliny's
  letters; Fiorelli casts 1863; 2018 October-date twist); `src/pompeii/`, `public/pompeii/{vo,photos,cta,music.mp3}`. FINAL HOURS cartoon style
  (drawn volcano with growing column/collapse, falling pumice, Roman town, bay map) + 8 real PD/CC photos (forum + Vesuvius, Via dell'Abbondanza,
  2 plaster casts, Bryullov painting, Pliny statue, Kauffman engraving, labelled 1944 eruption photo) + "DAY 1 · 1:00 PM" eruption clock HUD;
  MH370 music re-used (atempo 0.972); 2:55; CTA to FINAL HOURS #3 Chernobyl; thumbnail `PompeiiThumb`.
  Wikimedia note: `thumb.wikimedia.org` is blocked by the proxy (so Special:FilePath?width= fails) — fetch
  `upload.wikimedia.org/wikipedia/commons/thumb/<h0>/<h01>/<name>/1280px-<name>` instead (1600px returned errors).
- `Bhopal` — FINAL HOURS #5: the Bhopal gas tragedy (2–3 Dec 1984: ~11 pm water into Tank 610 → MIC leak after midnight → siren
  switched off → leak stops ~2 am → sunrise; toll, Anderson, 1989 $470M settlement, 2010 verdict, 2025 waste removal); `src/bhopal/`,
  `public/bhopal/{vo,photos,cta,music.mp3}`. FINAL HOURS cartoon style (drawn plant + vent plume, Tank 610 with pressure gauge, low rolling
  gas `Fog`, slum rows, siren, hospital) + 6 CC BY-SA photos (1985 plant, abandoned plant, memorial) + "☣ 2 DEC · 11:00 PM" clock HUD;
  victims never shown, Anderson only a silhouette; Isdal music re-used (atempo 1.041); 2:46; CTA to FINAL HOURS #4 Pompeii; thumbnail `BhopalThumb`.
- `Kursk` — FINAL HOURS #6: the K-141 Kursk (12 Aug 2000: 11:28 torpedo HTP blast → +2:15 warheads → seabed 108 m → 23 men in
  compartment 9, the 13:15 note → slow alarm, failed rescue subs, foreign help refused, Putin on vacation → 21 Aug Norwegian divers →
  "It sank" → official torpedo vs collision theory → 2001 raising); `src/kursk/`, `public/kursk/{vo,photos,cta,music.mp3}`. FINAL HOURS
  cartoon style (underwater `Under` backdrop, `Sub` cutaway with 9 compartments, typed `Note` card, rescue sub, O₂ gauge, TV) + 5 PD/CC
  photos (DoD Oscar-class, museum model, NORSAR seismogram, Moscow memorial, 2023 ceremony) + "⚓ 12 AUG 2000 · 11:28 AM" clock HUD;
  officer not named, no crew photos; Flannan music re-used (atempo 1.028); 2:43; CTA to FINAL HOURS #5 Bhopal; thumbnail `KurskThumb`.
  Script lines in script.json must not contain Eleven v4 tags (only the TTS prompts do) or they show in captions.
- `Yuba` — N VANISHED: the Yuba County Five (24 Feb 1978 → car found 28 Feb ~70 mi off route → trailer 4 Jun → fifth man never found);
  `src/yuba/`, `public/yuba/{vo,photos,cta,music.mp3}`. First episode in the **Halftone Dossier** style (lemo-opuscar grammar rebuilt in
  Remotion as the reusable kit `src/dossier/kit.tsx`: paper + specks, halftone `Halftone` fields, per-char `Head`, `BigNum`, slamming `Stamp`,
  `Exhibit` duotone photos, `CaptionBar` pill captions, `DotWipe` transitions, faceless `Person`, `Car`, `Trailer`, `Pin`/`Route` maps, case HUD).
  The five men are never named or pictured (numbered faceless figures); 4 PD/CC0 photos (USFS Region 5, Chico State); Dyatlov music re-used
  (atempo 1.024); 2:38; CTA to Flight 19; thumbnail `YubaThumb`. Use this kit for future "N vanished" / case-file episodes.
  Halftone rule (owner feedback 4 Dec 2026, "jaha need nahi hai waha bhi"): no halftone dot backgrounds on normal scenes —
  plain paper by default; dots only on `BigNum` numerals, light glows (headlights) and a light edge vignette on 3–4 night scenes;
  `Exhibit` photo dot overlay kept at opacity 0.07.
  Design rules (owner feedback 5 Dec 2026: "visual hierarchy, text placement bekaar, font sahi nahi — graphic design principles"):
  one type family per role — Anton for headlines/numerals/stamps, Inter 800 for captions and quotes, JetBrains Mono only for small
  letter-spaced labels (no Alfa Slab / Bagel / Archivo). Hierarchy per scene = kicker (mono, red rule) → ONE headline → ONE visual;
  use the kit's `Title`/`Kicker` on the grid (`GRID`: 80 px margins, title block from y 270, visuals 620–1330, caption pill at 1390,
  nothing important below 1520 or in the right 110 px lower half). Cards straight (rot 0), small offset shadows, stamps never on top
  of busy art or in the caption zone. Check a contact sheet at ~80 % of every scene for overlaps before rendering.
- `Springfield` — N VANISHED: the Springfield Three (6–7 Jun 1992, Springfield MO: three women vanish overnight from one house, purses/cars
  left, porch-light globe broken, scene walked through, answering-machine message erased; 2007 garage radar; FBI appeal Nov 2026);
  `src/springfield/`, `public/springfield/{vo,photos,cta,music.mp3}`. First 2-minute Short (2:00) on the redesigned dossier kit (Title/Kicker
  grid, Anton/Inter); women never named or pictured (faceless figures), kidnapper claim unnamed; drawn `House`/`Purse`/porch light/garage
  props; 3 CC/PD photos (Springfield skyline, message tape, Navy GPR labelled example); Sodder music re-used (trimmed); CTA to Yuba;
  thumbnail `SpringfieldThumb`.
- `Roanoke` — N VANISHED: the Lost Colony of Roanoke (1587 landing of 115 settlers → White sails home → Armada delay → 18 Aug 1590 return,
  houses dismantled, "CRO" on a tree + "CROATOAN" on a fort post, no cross → storm drives White back → Hatteras digs; finds not peer-reviewed);
  `src/roanoke/`, `public/roanoke/{vo,photos,cta,music.mp3}`. Dossier kit + drawn props (`Carved` post/tree, `Ship`, `Waves`, `Fort` palisade,
  `Crowd` of 115 figures, Atlantic map); 7 PD/CC images (de Bry 1590, White's Secotan watercolour + La Virginea Pars map, Sheppard Virginia Dare
  + CROATOAN engravings, Loutherbourg Armada, Fort Raleigh CC BY 4.0); VO sped up with atempo 1.04 to fit 2:14; Annabelle music re-used;
  CTA to Springfield Three; thumbnail `RoanokeThumb`.
- `Cyclops` — N VANISHED: USS Cyclops (Feb–Mar 1918: Rio → unplanned Barbados stop → left 4 Mar for Baltimore, due 13 Mar, 306 aboard,
  no SOS/wreckage; ~10,800 t manganese ore, overloaded, cracked starboard engine, German-born captain → German records cleared sabotage →
  sister ships Proteus/Nereus lost 1941 → structural-failure theory → Bermuda Triangle legend); `src/cyclops/`, `public/cyclops/{vo,photos,cta,music.mp3}`.
  Dossier kit + drawn `Collier` (A-frame derricks; `sink`/`split`/`ghost`), sea, cracked-engine, route and triangle maps; captain and crew never
  named (faceless figure with officer's cap); 4 PD Navy/Wilson photos + CC BY-SA ore photo; Fitzgerald music re-used (trimmed); VO atempo 1.04; 2:16;
  CTA to Roanoke; thumbnail `CyclopsThumb`.
- `Earhart` — FINAL HOURS #7: Amelia Earhart's last flight (2 Jul 1937: 10 AM Lae take-off → Howland 2,500+ mi → Itasca one-way radio →
  6:14 "200 miles out" → 7:42 "we must be on you" → 7:58 circling → 8:43 line 157/337 → static → 16-day search → fuel / Nikumaroro (1940 bones,
  2018 study) / Japan (2017 photo found in a 1935 book) → 2024 sonar "plane" was a rock); `src/earhart/`, `public/earhart/{vo,photos,cta,music.mp3}`.
  Dossier kit + drawn `Electra`, typed `RadioCard`, `FuelGauge`, one-way radio diagram, `PacificMap`, line-of-position card, static, sonar;
  navigator never named or shown; 5 PD photos (Underwood, Smithsonian, USCG Itasca, USFWS Howland, NASA Nikumaroro); 2017 photo and sonar image
  only as labelled drawings; "ship's time" clock HUD; Flannan music re-used (trimmed, no atempo); 2:43; CTA to USS Cyclops; thumbnail `EarhartThumb`.
- `Hindenburg` — FINAL HOURS #8: the Hindenburg (3 May 1937 Frankfurt → headwinds, due 6 AM 6 May → afternoon over Manhattan → storms over
  Lakehurst → 7:21 ropes down → 7:25 flame near the tail → down in ~30 s → "Oh, the humanity" → 62 of 97 survive, 36 die (13 pax, 22 crew,
  1 ground) → sabotage (no proof) / 1997 paint theory (disputed) / accepted: leak after sharp turn + static spark from the storm → last survivor
  d. 2019); `src/hindenburg/`, `public/hindenburg/{vo,photos,cta,music.mp3}`. Dossier kit + drawn unmarked `Airship` (`fire` skin-to-skeleton,
  `flame`, `cells`, `leak`), storm/lightning, mast field, length bars, H₂/He cards, 97-dot toll grid; 5 PD photos with the swastika tail fins
  cropped out (never show them); no victims named or shown; Dyatlov music re-used (trimmed, no atempo); 2:50; CTA to Earhart (same year);
  cover via the shared `Cover<Ep>` template (`src/thumbs/Covers.tsx` — one theme for all Shorts covers from 7 Dec 2026).
- `TitanicDead` — AFTERMATH #1 (new series: "what happened after" a famous disaster; angle-first titles per the owner's
  "topic vs idea" reference video): what happened to the Titanic's dead (Mackay-Bennett recovery, coffins vs canvas, 116 buried at sea,
  body No. 124 Astor, ~330 found / 1,100+ never found, Halifax 150 graves / 121 Fairview, the Unknown Child DNA 2002 → 2007, J. Dawson
  grave, wreck with no skeletons → only shoes, UNESCO 2012); `src/titanicdead/`, `public/titanicdead/{vo,photos,cta,music.mp3}`. Dossier kit +
  drawn coffins/canvas, recovery tag, headstones, DNA helix, seabed shoes; 8 PD/CC photos (no body photos); the child is never named;
  Mary Celeste music re-used (trimmed); 2:48 (two lines cut to stay under 3:00); CTA to Titanic FINAL HOURS #2; cover `CoverTitanicDead`.
- `Lockerbie` — FINAL HOURS #9: Pan Am Flight 103 (21 Dec 1988: Heathrow 6:25 PM → 7:02:50 bomb in a radio-cassette player in the forward hold → nose breaks away → wing hits Sherwood Crescent, crater, seismic record → 259 + 11 = 270 → 845 sq mi search → shirt scrap with MST-13 timer fragment → Swiss maker → Malta shop → 1991 charges → 1999 handover → 2001 Megrahi guilty (Netherlands, Scottish law) → 2009 release → 2021 appeal rejected → 2003 Libya pays → 2022 third suspect in US); `src/lockerbie/`,
  `public/lockerbie/{vo,photos,cta,music.mp3}`. Dossier kit + drawn 747 `Jet` (`split`/`hold`/`flash`), suitcase/radio cutaway, ATC card, street plan, seismograph, 270-dot toll, timer fragment, Malta map; first episode with **earshot** effects (`public/sfx/lk-*.wav`: wind, drone, distant blast, radio static, zipper, steps, gavel, fire, rain); AAIB OGL photos + FBI Megrahi photo + Arlington cairn; victims and shopkeeper never named; disputed "delay saved the evidence" claim not used; Kemper music re-used (trimmed); CTA to Hindenburg; cover `CoverLockerbie`.
- `Hiroshima` — FINAL HOURS #10: Hiroshima (6 Aug 1945: target kept unbombed → 2:45 AM Tinian take-off, Enola Gay → three cities on
  the list, weather decides → 7:09 weather scout → 7:31 all-clear → 8:15 drop from 31,000 ft, T-shaped bridge, 43 s fall → ~1,900 ft burst →
  firestorm, black rain → ~70,000 die that day / ~140,000 by year end → Tokyo hears it from Truman → Kokura clouded → Nagasaki → Yamaguchi
  survived both → 15 Aug emperor's broadcast → Atomic Bomb Dome → 2024 Nobel for Nihon Hidankyo); `src/hiroshima/`,
  `public/hiroshima/{vo,photos,cta,music.mp3}`. Dossier kit + drawn B-29 (bomb doors), bomb, Japan map, T-bridge, clock, cloud, old radio,
  quick flash (no slow-mo); 4 photos (NARA cloud, US Navy ruins with no people, Enola Gay, Atomic Bomb Dome); no victims shown or named;
  voice silences trimmed instead of atempo; Isdal music re-used (atempo <1); 2:56; CTA to Pompeii FINAL HOURS #4; cover `CoverHiroshima`.
- `PearlHarbor` — FINAL HOURS #11, first script on the **open-and-close loops** rule: Pearl Harbor (26 Nov 1941 six carriers leave
  northern Japan, radio silence → 7 Dec 6:45 USS Ward sinks a midget sub → 7:02 Opana radar, "don't worry about it" → 7:55 first wave 183,
  "Tora Tora Tora" → ~8:10 Arizona, 1,177 → Oklahoma capsizes, 32 cut out → 8:54 second wave 171 → toll 2,403 / 19 ships / 188 planes / Japan 29
  → Japan's final message ~1 h late, already decoded → "infamy" → master-loop payoff: carriers away, fuel tanks + yards untouched, 6 of 8
  battleships return → Midway sinks 4 of the 6 carriers → Arizona still leaks oil); `src/pearlharbor/`, `public/pearlharbor/{vo,photos,cta,music.mp3}`.
  Dossier kit + drawn unmarked planes/swarm, carriers, battleships (`roll`), Pacific map, radar scope, message timeline; 4 PD photos (Arizona
  burning NARA, Japanese aerial of Battleship Row, FDR signing, Arizona Memorial); no victims named or shown; MH370 music re-used (atempo 0.96);
  voice pauses trimmed (no speed-up); 2:57; CTA to Hiroshima FINAL HOURS #10 ("the war ended there"); cover `CoverPearlHarbor`.
- `Onoda` — WWII · THE LAST SOLDIER: Hiroo Onoda (Dec 1944 Lubang → orders never to surrender → Feb 1945 US landing, hills → Oct 1945
  leaflet "the war is over" called a trick → surrender-order leaflets called fake → 1949 one man leaves, 1954 one shot → family letters,
  brother on a loudspeaker → declared dead 1959 → legend vs truth: ~30 Lubang people killed (stated as "believed") → 1972 alone →
  master loop: 24-year-old dropout Norio Suzuki hunting "Onoda, a panda, the yeti" finds him in 4 days (20 Feb 1974) → only his commander
  can order it → Maj. Taniguchi, now a bookseller, reads the order 9 Mar 1974 → sword to Marcos, pardon → d. 2014; Suzuki found his panda,
  died 1986 in a Himalayan avalanche looking for the yeti); `src/onoda/`, `public/onoda/{vo,photos,cta,music.mp3}`. Picked after Hiroshima's
  WWII comments + Philippines audience. Dossier kit + drawn jungle/palms, leaflets, loudspeaker, checklist, Philippines map; 3 PD photos
  (1944 portrait, 1974 surrender + Marcos, Malacañang); victims never named or shown; Flannan music re-used (trimmed); voice pauses trimmed;
  2:45; CTA to Pearl Harbor FINAL HOURS #11 ("his war began there"); cover `CoverOnoda`.
- `Shackleton` — SURVIVED #1 (new series): Shackleton's Endurance (1914 sails → Jan 1915 frozen in a day from land → 10-month drift →
  Nov 1915 crushed and sunk → floe camps → Apr 1916 three boats, Elephant Island after 497 days → James Caird, 22 ft, 800 mi, Worsley's sextant,
  sun seen 4 times → South Georgia wrong side → 36 h mountain crossing, screws in boots → Stromness manager doesn't recognise him → 3 rescue ships
  blocked → Yelcho 30 Aug 1916, "All safe, all well" → legend vs truth: the "men wanted" ad never found → master loop: wreck found 2022, 3,008 m,
  ~4 mi from Worsley's position); `src/shackleton/`, `public/shackleton/{vo,photos,cta,music.mp3}`. Hook opens on the crushed ship, not a date
  (owner request). Dossier kit + drawn ship/ice field/boats/South Atlantic map/sextant/suns/mountains/boot/wreck (2022 wreck photos are copyrighted,
  so drawn and labelled); Hurley PD photos; Mary Celeste music re-used (trimmed); voice pauses trimmed; ~2:45; CTA to Titanic FINAL HOURS #2;
  cover `CoverShackleton`.
- `Apollo13` — SURVIVED #2: Apollo 13 (Apr 1970: hook on the oxygen-tank explosion 200,000 mi out → master loop "how did a disaster set a
  record for 56 years?" → Mattingly measles swap ("remember him") → 55:54 stir → "Houston, we've had a problem" → O₂ = power + water →
  Aquarius lifeboat (2 men / 2 days) → near-freezing → CO₂, square vs round filters → the "mailbox" → free-return slingshot, farthest humans
  → dead command module restart → callback: Mattingly in the simulator → 6-minute blackout, "Okay, Joe" → legend vs truth: "Failure is not an
  option" written for the 1995 film → payoff: 248,655 mi record, beaten by Artemis II in April 2026); `src/apollo13/`, `public/apollo13/{vo,photos,cta,music.mp3}`.
  Dossier kit + drawn Apollo stack (`Craft`: blast/vent/panel/lm/dark), O₂ gauges, thermometer, square-vs-round filter, box items,
  Earth–Moon `Loop`, blackout `Timer`, record bars; 5 NASA PD photos; MH370 music re-used (atempo 0.965); voice pauses trimmed; 2:56;
  CTA to Shackleton SURVIVED #1; cover `CoverApollo13`.
- `Truce` — WWI · THE TRUCE, first full Short in the **illustrated + POV style** (owner request 16 Dec 2026, after comparing with
  BizLeak/Saanjh Explanation): the Christmas Truce (hook: unarmed German walks toward British guns, nobody fires → master loop "how do you
  stop a world war for one night / why never again?" → POV "you", a composite 19-year-old British private, Belgium Dec 1914 → Pope's appeal
  refused → candles + trees, "Stille Nacht", "you no shoot, we no shoot" → Christmas morning in No Man's Land → swaps, barber, shared
  burials → legend vs truth: the 3–2 match never proven → up to 100,000 men → generals' orders → 1915 artillery → 1916 never again →
  last veteran Alfred Anderson d. 2005 aged 109); `src/truce/Video.tsx` (one file: SHOTS list of full-frame AI stills with Ken Burns +
  cross-fades, pinned `Tag`s, `Label`s, spoken `Question`s, kit stamps/BigNum, drawn Western Front map, order card, snowfall),
  `public/truce/{vo,ai,photos,cta,music.mp3}`. 21 ElevenLabs gpt-image-2.5-sunburst stills (~95 credits each with the MCP discount) +
  PD photos (IWM truce photos, Benedict XV, ILN) as framed prints; Flannan music re-used (atempo 0.964); voice pauses trimmed with
  `KEEP=0.22 python3 scripts/trim-vo.py public/truce/vo` (rawN → lineN, loudnorm -17); 2:54; CTA to Pearl Harbor FINAL HOURS #11;
  cover `CoverTruce`. Test #1 of 3 for the illustrated style — compare its APV with the dossier Shorts.
- `Alcatraz2` — ESCAPED · ALCATRAZ PART 2, "did they survive?" (sequel to the top Short; illustrated style test #2): hook "never
  found a single body" on a poster first frame (empty raincoat raft + NEVER FOUND.) → master loop "why is the government still hunting
  them?" → 50°F water → 2014 TU Delft tide model (leave 11:30–midnight = land north of the Golden Gate; FBI's ~10 PM guess too early) →
  paddle, vests, Anglin photo packet → freighter body sighting, never recovered → FBI closed 31 Dec 1979 → family claims (cards, FBI at
  the funeral) → 1975 Brazil photo (expert "highly likely" vs doubters; photo itself not shown, only an illustration of the claim) → 2013
  letter, inconclusive → Alcatraz closed Mar 1963 for cost → payoff: Marshals keep it open with no body, Morris b. 1926 = 100 in 2026;
  `src/alcatraz2/Video.tsx` (Truce illustrated template + `trio` mugshot shot, drawn `BayMap`, typed `LetterCard`, rain),
  `public/alcatraz2/{vo,ai,photos,cta,music.mp3}`; 16 AI stills + reused PD FBI/NPS photos; first earshot `az-*` effects (rain on water,
  current, ship horn, helicopter, shutter, stamp, envelope); Fitzgerald music re-used (trimmed); voice pauses trimmed (KEEP 0.22); 2:43;
  CTA to Alcatraz Part 1; cover `CoverAlcatraz2`.
  Result (owner, 19 Dec 2026, 25 h): 1.4K views ("1.3K more than usual", second push at ~23 h), 71% stayed to watch, AVD 2:08 of 2:43
  (~78%), +7 subs, shared more than usual, 98.4% from the Shorts feed → the illustrated style + Alcatraz franchise works; make more Alcatraz episodes.
- `Joughin` — SURVIVED #3, first **hybrid 3D** Short: Charles Joughin, the Titanic's chief baker (hook: rode the stern down "like
  an elevator", had been drinking → master loop "was it the alcohol that saved him?" → bread to the boats, a drink → boat 10 (already
  manned), stays → deck chairs overboard → ~2:15 crash, stern rail → rides it down, head barely under → 28°F, "paddling and treading
  water" ~2 h → upturned collapsible at dawn, a cook holds his hand → another boat, Carpathia, swollen feet → legend vs truth: Walter
  Lord's whisky bottle vs science (alcohol speeds heat loss) and his own "half a glass of liqueur" → d. 1956 NJ aged 78 → the man with
  the flask in the 1997 film); `src/joughin/Video.tsx` (Alcatraz2 illustrated template + `clip` shots playing code-made 3D MP4s),
  `public/joughin/{vo,ai,photos,3d,cta,music.mp3}`. 3D shots from our own C++ SDF ray marcher `scripts/joughin3d/shots.cpp`
  (`./shots A|B|C|D w h first count` → RGB24 on stdout; A stern rising under stars, B deck chairs falling past the lit hull, C POV from
  the stern rail riding down, D dawn upturned boat with silhouettes), rendered 720×1280 → lanczos 1080×1920, labelled "3D RECONSTRUCTION";
  7 AI stills (water still redone as a back view: the first looked like a famous actor) + PD Joughin portrait, Titanic departure,
  Carpathia lifeboat photo; earshot `jg-*` effects; Mary Celeste music re-used (trimmed); voice pauses trimmed; 2:37;
  CTA to Titanic FINAL HOURS #2; cover `CoverJoughin`.
- `Birdman` — ALCATRAZ · THE BIRDMAN, second **hybrid 3D** Short: Robert Stroud, "the Birdman of Alcatraz" who never kept a bird on
  Alcatraz (hook "Hollywood made him the gentle hero… killed two men… never kept a single bird" on a poster first frame "NOT ONE BIRD."
  → master loop "how did a double killer become the Birdman?" → Juneau 1909 manslaughter, 12 years → 1916 Leavenworth guard killed →
  death sentence, mother's plea to the First Lady → Wilson commutes 1920, solitary → sparrows, canaries, *Diseases of Canaries* (1933) →
  officials: lab used to brew alcohol → 1942 Alcatraz, inmate 594, no birds for 17 years → 1955 book, 1962 Burt Lancaster film, 4 Oscar
  nominations, campaigns → never freed, 1959 Springfield MO prison hospital, d. 21 Nov 1963 aged 73, 54 years inside (~42 alone), death
  buried by the Kennedy assassination next day → payoff: birds at Leavenworth, Alcatraz = a killer in a cell, legend from a book + movie);
  `src/birdman/Video.tsx` (Joughin template + `Compare` Leavenworth-vs-Alcatraz card), `public/birdman/{vo,ai,photos,3d,cta,music.mp3}`.
  3D from `scripts/birdman3d/shots.cpp` (A Alcatraz at night: lit cellhouse, rotating lighthouse beams, SF lights; B island in morning fog;
  C Leavenworth cell with canary cages + sun shaft, pull-back through the bars; ~7 min per 7 s shot at 720×1280), labelled "3D ILLUSTRATION";
  8 AI stills + PD 1951 DOJ mugshot (Commons File:RobertStroud.jpg) + Wilson; earshot `bm-*` effects; Alcatraz Part 2 (Fitzgerald) music
  re-used (trimmed); voice pauses trimmed; 2:41; CTA to Alcatraz Part 1; cover `CoverBirdman`.
  Result (owner, 20 Dec 2026, 25 h): 25 views, only 45.8% stayed to watch (54.2% swiped) vs Alcatraz Part 2 at 71% → the "NOT ONE BIRD."
  poster first frame + a nickname most viewers no longer know lost them in the first second. Lesson: frame 1 must show the famous
  anchor (Alcatraz island / the prison) as a picture with one plain stakes line; no puzzle text that needs context.
- `Battle` — ALCATRAZ · THE BATTLE, third **hybrid 3D** Short and first with the **A/B/C quiz card**: the Battle of Alcatraz (hook "Six
  prisoners on Alcatraz got guns. The US Marines had to come…" on a poster first frame "THEY GOT GUNS." → master loop "one small key"
  → Bernard Coy sweeps, watches the gun gallery → homemade bar spreader, loses weight → 2 May 1946 through the bars, pistol + rifle →
  key 107 to the yard door → 9 officers in 2 cells, key not found → wrong keys jam the lock → Cretzer fires on the hostages → an officer
  killed, Marines drill the roof and drop grenades → 2 days, San Francisco watches → quiz "where did the officer hide key 107? A swallowed
  B toilet C window" → B, his cell toilet (BOP) → Coy/Cretzer/Hubbard dead 4 May, Shockley + Thompson executed 1948 → Carnes, 19, spared,
  the only survivor → CTA 1962 escape); `src/battle/Video.tsx` (Birdman template + `Quiz` card, `wk(line, k)` word-index cues),
  `public/battle/{vo,ai,photos,3d,cta,music.mp3}`. 3D from `scripts/battle3d/shots.cpp` (A island at night with smoke plume, roof
  searchlights, patrol boats; B cellhouse dolly towards the gun gallery; C Marines on the roof with grenade flashes; 540×960 → lanczos
  1080×1920 via `scripts/battle3d/render.sh`), labelled "3D ILLUSTRATION"; 6 AI stills + NPS PD photos; officers not named, no victims shown;
  earshot `bt-*` effects; Alcatraz Part 1 music re-used (trimmed); voice pauses trimmed; 2:29; CTA to Alcatraz Part 1; cover `CoverBattle`.
  Result (owner screenshot, 22 Dec 2026): 11 views after 1 d 20 h — the feed never pushed it.
- `Scott` — ALCATRAZ · THE SWIMMER, fourth **hybrid 3D** Short: John Paul Scott, the only prisoner known to have swum off Alcatraz
  and reached the mainland (hook "One prisoner swam off Alcatraz and reached the shore alive… under the Golden Gate Bridge" on a poster
  first frame "HE MADE IT TO SHORE." → master loop "why do the records say he never escaped?" → six months after the June raft men →
  kitchen worker, basement window bars cut with string + cleaning powder → 16 Dec 1962 with Darl Parker, 50°F water → quiz "what did they
  use to float? A raincoat raft B rubber gloves C a wooden door" → B, gloves blown up in shirt sleeves → Parker hurt his foot, caught on
  Little Alcatraz → current west, ~3 mi (drawn bay map) → teenagers find him unconscious at Fort Point → Presidio army hospital, prison
  clothes → back on the Rock within hours → "recaptured, not escaped", but a man could swim off Alcatraz and live → closed March 1963 →
  CTA: could the June men? → Alcatraz Part 2); `src/scott/Video.tsx` (Battle template + `trio` mugshots, `BayMap`, titled `Quiz`),
  `public/scott/{vo,ai,photos,3d,cta,music.mp3}`. 3D from `scripts/scott3d/shots.cpp` (A swimmer POV bobbing towards a lit unbranded
  suspension-bridge tower, B wet rocks + old fort under the deck, flashlight sweep, tilt up; 540×960 → 1080×1920 via `scripts/scott3d/render.sh`,
  ~18 min per 7 s shot) + Birdman island shots; 5 AI stills; PD National Archives Scott photo (#1403, 1959) + FBI/NPS photos; earshot `sc-*`
  effects; Alcatraz Part 2 music re-used (trimmed); 2-s pause after the quiz (apad on line 5); 2:30; CTA to Alcatraz Part 2; cover `CoverScott`.
  Wikimedia thumbs: only standard widths work (500px OK, 600px → HTTP 400).
- `Colton` — ESCAPED · THE BAREFOOT BANDIT · PART 1 of 3 ("No Lessons"), first multi-part series (Part 1 tested first): Colton
  Harris-Moore (hook "a teenager who had never taken a single flying lesson… stole a plane" on a poster first frame over the hangar still,
  plane visible, "NO LESSONS. / STOLE A PLANE." → master loop "how do you fly a plane you have never flown?" → Camano Island → left alone,
  break-ins by 10 (police say), felony by 12 → Apr 2008 walks out of a group home → forest "ghost" → Nov 2008 Orcas Island hangar Cessna →
  quiz "how did he learn to fly? A pilot friend B sim game + manuals C air cadets" → B (investigators believe; never proved) → 12 Nov 2008
  Cessna down on the Yakama reservation ~200 mi, cockpit empty → "Barefoot Bandit" nickname vs police: never barefoot at home → at least
  four more planes, "next time a message" → Part 2 cliffhanger + CTA to Alcatraz Part 2); `src/colton/Video.tsx` (Scott template + drawn
  `WaMap` home/orcas/flight, `Paper` headline card), `public/colton/{vo,ai,photos,3d,cta,music.mp3}`. He is alive: no photo, no AI likeness,
  only a hooded figure from behind; plane owner/victims never named. 4 AI stills + 3D `scripts/colton3d/shots.cpp` (A: unmarked high-wing
  plane over moonlit islands with nav lights/strobe) + CC BY-SA Camano aerial (Joe Mabel); earshot `ct-*` effects; Dillinger piano-noir
  music re-used (trimmed); 2:12; cover `CoverColton`. Parts 2 ("C'ya!", chalk footprints, FBI) and 3 (Bahamas, boat chase, film money to
  victims) only if Part 1 gets ≥65% stayed to watch.
  Result (owner screenshot, 22 Dec 2026): 12 views / 1 like after 21 h — flop; Parts 2–3 dropped.
  Cover redone 25 Dec 2026 (owner request): hero layout with the AI cockpit still (hooded teen from behind, moonlit islands), labelled
  "AI ILLUSTRATION · NOT A REAL PHOTO" (he is alive: never a real or AI face), tag "THE BAREFOOT BANDIT · 2008".
- `Apollo8` — SURVIVED #4 (post 24 Dec 2026), first Short with **no written labels** (owner request 21 Dec 2026: "text likha hua
  NAHI, uski jagah animated icons" + "3D photo" camera effect): hook "On Christmas Eve, three men flew behind the Moon. If one engine
  failed, they would never come home." on the real Earthrise photo + poster "ONE ENGINE. / NO BACKUP." → master loop "would that one
  engine bring them home?" → crew → sent early (landing craft not ready) → Soviet Zond with two tortoises → Saturn V 21 Dec → behind
  the Moon, radio silence → LOI burn → far side → Earthrise → Christmas Eve broadcast, Genesis → TEI burn in silence → quiz "what did
  Lovell say first? A home B Santa Claus C Merry Christmas" → B → splashdown 27 Dec, "You saved 1968" telegram → Anders "we discovered
  the Earth" → CTA Apollo 13; `src/apollo8/Video.tsx` (lucide-react line icons in round badges, drawn on via `--off` stroke-dashoffset,
  `Icons`/`Big`/`Badge` with pop + idle motion + red strike for "none", `MoonLoop` Earth→Moon diagram, icon quiz options),
  `public/apollo8/{vo,ai,photos,3d,cta,music.mp3}`. 3D from `scripts/apollo8_3d/shots.cpp` (A Saturn V lift-off, B CSM burn over the
  far side, C Earthrise 12 s, D three chutes at dawn, E far side from above; `render.sh`); depth-parallax "3D photo" clips from
  `scripts/parallax.py <img> <out.mp4> --frames N --move dolly|left|right|up|down|orbit` (MiDaS v2.1 small ONNX, auto-downloaded to
  ~/.cache/midas from the isl-org/MiDaS GitHub release; `pip install onnxruntime opencv-python-headless`). 6 NASA PD photos + 3 AI stills
  (TV screen showed an Apollo 11 landing → replaced with the real lunar horizon); earshot `a8-*` effects; Shackleton (Mary Celeste)
  music re-used (trimmed); 2:30; CTA to Apollo 13 SURVIVED #2; cover `CoverApollo8`.
  Result (owner screenshots, 23 Dec 2026, 21 h; actually published 22 Dec): 326 views ("139 more than usual"), 79.9% APV, 12 likes,
  #2 of last 10, 95.3% Shorts feed. Flat at ~25 views for 20 h, then the feed pushed it (55 → 319 in ~1 h) right after the cover was
  switched to the hero layout (crew faces in front) on 23 Dec → keep the famous-face cover; post JFK with its hero cover.
- `Jfk` — FINAL HOURS #12: JFK's last day (22 Nov 1963: hook "on the morning he died, Kennedy said how easy it would be to shoot a
  president" → master loop "one thing from that day is locked away until 2103" → Fort Worth rain → black-bordered ad, "nut country" →
  aides later wrote: high building, rifle → Air Force One lands, sun comes out → quiz "why was the roof left off? A hot B rain stopped C broken"
  → B, bubble top not bulletproof → "you can't say Dallas doesn't love you" → 12:30 Depository, sixth-floor window → Parkland 1 PM, 46 →
  Oswald "patsy", shot on live TV → LBJ oath, pink suit → "let them see what they've done" → payoff: the suit, never cleaned, sealed in
  the National Archives until 2103); `src/jfk/Video.tsx` (Apollo 8 icon template), `public/jfk/{vo,photos,3d,cta,music.mp3}`. First 3D
  shots with the **realistic lighting pipeline** in `scripts/jfk3d/shots.cpp` (soft shadows, AO, wet reflections, haze, spotlight volumetrics,
  god rays, bloom, ACES, grain; A jet landing as clouds break, B generic brick building push-in to one open window, C archive vault box under
  a beam); 5 PD photos as depth-parallax clips (Stoughton portrait + oath, Cisco motorcade, Dallas Police booking photo, Warren CE360); no AI
  stills (ElevenLabs generation was down ~3 h); shooting, wounds and Zapruder film never shown; Kemper music re-used (trimmed); 2:36;
  CTA to Pearl Harbor FINAL HOURS #11; cover `CoverJfk`.
  Result (owner screenshot, 23 Dec 2026, 3 h 40 min): 530 views, 5 likes — fastest start on the channel, posted with the hero cover
  (JFK face). Same screen: Apollo 8 at 915 views / 24 likes after 1 d 3 h; channel hit 100 subscribers (12.6K views, 276 h watch time in 28 days).
  → famous face cover + famous topic works; keep FINAL HOURS / SURVIVED on big names.
- `Andes` — SURVIVED #5: the 1972 Andes crash (hook "a plane crashed high in the Andes. Within ten days, the world stopped looking." on a
  poster first frame over the 3D night wreck, "SEARCH / CALLED OFF." → master loop "their rescue began with a note, tied to a rock. How?" →
  Friday 13 Oct 1972, rugby team, 45 aboard → co-pilot thinks they are past the mountains, wing hits a ridge, glacier ~12,000 ft → 33 alive the
  first night → quiz "how did they get drinking water? A radio battery B metal trays in the sun C body heat" → B → day 11 radio: search called off
  → the pact (one spoken line, nothing shown) → late-October avalanche, 8 more die → 12 Dec three set off, one turns back, Parrado + Canessa →
  summit, only peaks → river, a man on a horse → Sergio Catalán throws paper + pencil wrapped round a rock → callback "remember the note?" →
  Catalán rides ~10 h, 22 Dec helicopters, last 8 on 23 Dec → 16 survived 72 days, Canessa became a children's heart doctor → CTA Shackleton);
  `src/andes/Video.tsx` (JFK/Apollo 8 icon template + `Snow`, `Avalanche` wall, typed `Note` card), `public/andes/{vo,ai,3d,cta,music.mp3}`.
  3D from `scripts/andes3d/shots.cpp` (ridged-multifractal Andes terrain with VALLEY/RIDGE modes, cloud sea, night sky; A unmarked twin-prop
  over the peaks, B the wreck at night, C two figures on a ridge at dawn, D helicopter up the glacier, E summit 360° view; `render.sh`,
  540×960 → 1080×1920) + 5 AI stills as depth-parallax clips (cabin, water trays, radio, river, rock). Survivors are alive and no free photos
  exist: no faces, no real photos (Commons was rate-limiting); the dead are never named or shown. Flannan music re-used (atempo 0.953, music
  only); earshot `an-*` effects; ~2:55; cover `CoverAndes` (exhibit layout, no face available).
- `Hitler` — FINAL HOURS #13: the 52 days that ended German democracy (hook "He never won a majority. Yet in less than two months,
  Adolf Hitler took control of Germany." on the real Potsdam photo + poster "NEVER WON / A MAJORITY." → master loop "how does a democracy
  vote itself away?" → 1923 beer-hall putsch fails, prison → "next time he would use the law" → 1932: 6 million unemployed, biggest party →
  quiz "his share in the last free election? A 33% B 51% C 70%" → A, and he had lost 2 million votes → a few old politicians, Hindenburg (85)
  appoints him 30 Jan 1933, Papen's reported "two months… corner" boast → 27 Feb Reichstag fire, "communist plot" → next-day decree →
  Enabling Act, 23 Mar in the Kroll Opera House, SA inside, KPD banned, SPD deputies in custody → Otto Wels's speech → 444 to 94 (callback) →
  Hindenburg dies Aug 1934, offices merged, army oath to Hitler personally → war + six million Jews murdered (count over a dark frame) →
  CTA Hiroshima FINAL HOURS #10); `src/hitler/Video.tsx` (Andes icon template + typed quote `Card`s, `VoteCount` 444-vs-94 bars, quiz with
  `answer` index), `public/hitler/{vo,ai,photos,3d,cta,music.mp3}`. 3D from `scripts/hitler3d/shots.cpp` (A generic domed parliament burning at
  night with smoke, B dark opera hall with seated faceless deputies and one standing figure under a spotlight; `render.sh`, ~4 min per 8 s at
  SPP 1) + 4 AI stills and 2 real photos (Bundesarchiv Potsdam handshake CC BY-SA, Reichstag fire PD) as depth-parallax clips. **No swastikas,
  flags, armbands or party symbols anywhere.** Earshot `ht-*` effects (murmur, fire, rain, typewriter); Dyatlov music re-used (trimmed);
  2:41; cover `CoverHitler` (hero = frontal Bundesarchiv portrait 183-H1216-0500-002 cropped above the armband/badges, stamp "444 – 94").
  Result (owner, 24 Dec 2026, 2 h after upload): 200 views, 5 likes, APV not calculated yet (JFK pace for comparison: 530 views in 3 h 40 min).
  Owner, 25 Dec 2026: Hitler and JFK also did well ("hit chali") on the Facebook page and Instagram → keep posting every Short
  on FB + IG; big-name FINAL HOURS (dictators, presidents) work across all three platforms. Numbers still to collect.
  Facebook reel result (owner screenshots, 25 Dec 2026, ~24 h): 1,527 views / 1.3K viewers, #1 of last 10 posts, non-follower views +577%
  vs usual, 98.5% from Reels, 98.8% non-followers; 653 three-second views (~43%), 122 one-minute views (~8%): the curve loses most
  viewers in the first 2–3 s; 21 reactions, 7 comments, 6 shares, 8 follows; audience 65+ 40%, 55–64 25%, 45–54 17%; US 38%, UK 11%, AU 8%.
  Followers since the JFK + Hitler uploads (owner, 25 Dec 2026): Facebook profile ~25, Instagram ~30.
  Facebook page, last 7 days (owner screenshot, 26 Dec 2026): 4,572 views (+231%), 71 engagement (+446%), 23 follows (+1K%), 35 followers.
- `Stalin` — FINAL HOURS #14: Stalin's last days (28 Feb – 5 Mar 1953: hook "Stalin lay dying on the floor for hours, his own
  guards too scared to open the door" on the real Yalta photo + poster "NOBODY OPENED / THE DOOR." → master loop "did his own men
  let him die?" → dinner at the country house with his four closest men until ~4 AM → "go to bed, I won't need you" (a guard's
  account) → nobody dares go in all day → fear: even his doctors not safe → quiz "where was his personal doctor? A holiday B prison
  C asleep next door" → B (Doctors' Plot) → late-night package, guard finds him on the floor, awake, unable to speak → Malenkov + Beria
  arrive hours later, "Comrade Stalin is sleeping soundly. Don't disturb him." (guard's account) → no doctor until morning, >10 h
  after he was found, stroke → dies 5 Mar 9:50 PM, daughter: raised one hand → funeral crush, at least 100 die (count only) → payoff:
  Beria's "I took him out" (Molotov's recollection), poison never proven, but they waited; Beria shot that December → 1961 body
  out of Lenin's tomb at night, Stalingrad renamed → CTA Hitler FINAL HOURS #13); `src/stalin/Video.tsx` (Hitler icon template +
  typed quote `Card`s), `public/stalin/{vo,ai,photos,3d,cta,music.mp3}`. 3D from `scripts/stalin3d/shots.cpp` (A country house in a
  snowy pine forest, one lit window, screen-space snowfall; B wood-panelled corridor to a closed door with light under it; C generic
  red brick fortress wall with swallowtail merlons and a tower; `render.sh`, ~5–12 min per 9 s at SPP 1) + 6 AI stills and the
  Yalta photo as depth-parallax clips. Commons was HTTP 429 the whole session → photo from the Library of Congress instead
  (`www.loc.gov` search JSON `?fo=json` + `tile.loc.gov` master TIFF; added `www.loc.gov` to the environment 24 Dec 2026; use only
  items marked "No known restrictions"; NYWT&S/AP items are "publication may be restricted"). No Beria photo. Earshot `st-*`
  effects (door creak/open/shut/knock, floor creak, snow step, glasses, clock); Isdal music re-used (trimmed); 2:41; cover
  `CoverStalin` (hero = Stalin crop from the Yalta photo).
  Upload planned by the owner: 25 Dec 2026, 7:30 PM (owner's local time).
  Result (owner screenshots, 26 Dec 2026): Facebook ~1,009 views, #1 of last 10, non-follower views +355%, 15 engagement, 2 follows;
  YouTube after 15 h 37 min only 9 views, 13.4% APV, 0 likes (9 of 10) — the Shorts feed did not push it (cause unknown; check
  restrictions/claims and swipe rate). Channel same day: 107 subs, 13.7K views / 301 h watch time in 28 days.
  Facebook update (Meta assistant report pasted by the owner, 30 Dec 2026): Stalin 3,543 views = the page's best (17× the typical 205; the other four recent reels 164–231), 99.2% non-followers,
  1,776 three-second views (Challenger is next with 104), 430 one-minute views (others 4–17), average watch 24 s (others 5–15 s), 36 reactions; page has 53 followers. Retention: 48% at 0:04, 38% at 0:08,
  20% by 0:24, 7–8% from 1:30 (Diana 13.5% and Lincoln 27% at 0:04).
  Our own check: all these reels share the same first-frame design AND an A/B/C quiz (Stalin 0:45, Challenger 0:28, Elvis 0:52, Lincoln 1:24, Diana 1:26), so neither explains the gap (the report wrongly says only Stalin has a quiz).
  What differs: the topic (dictators: Stalin 3,543, Hitler 1,527) and a hook that is strange and still unanswered at 0:04. Working rules for Facebook (hypothesis, test on the next reels): dictators / WWII–Cold War first;
  at 0:04 the viewer must still be missing the answer; biggest loss is 0:04–0:24, so no background there, only the next step of the mystery; quiz by ~0:45.
- `Lincoln` — FINAL HOURS #15: Lincoln's last day (14–15 Apr 1865: hook "the night Abraham Lincoln was shot, the one guard outside
  his door had left. His chair was empty." on the real Gardner 1865 photo + poster "HIS GUARD / WAS GONE." → master loop "the killer's own
  brother had saved Lincoln's son. How?" → war almost over → the ship dream ("before big news") → Ford's Theatre, Grant says no → Booth knew
  the theatre → 8:30 Hail to the Chief → guard John Parker, "evidence" of a drink next door (NPS) → Booth waits for the biggest laugh → one shot
  (never shown) → jump, spur on a flag, horse → quiz "where did Lincoln die? A theatre B White House C house across the street" → C, laid at an
  angle → 7:22 AM, 56 → Seward stabbed, survived; Johnson's man got drunk → Booth in a Virginia barn, guard never punished → payoff: Edwin Booth
  pulled Robert Lincoln off a New Jersey train platform → CTA JFK FINAL HOURS #12); `src/lincoln/Video.tsx` (Stalin icon template + dream
  `Card`), `public/lincoln/{vo,photos,ai,3d,cta,music.mp3}`. Owner request: PD photos must look alive with perfect lighting → new
  **`scripts/alive.py`** "alive photo" tool (MiDaS depth parallax from `scripts/parallax.py` + relighting from luminance relief normals, a moving
  warm key light, light pool with flicker, optional `--rays`, `--dust`, depth `--haze`, sepia/warm/cool `--tone`, vignette, grain, gate weave):
  `python3 scripts/alive.py <img> <out.mp4> --frames 330 --move dolly|left|right|up --light x:y --drift 0.3 [--pool 0.4 --rays --dust 140 --haze 0.1 --tone none]`
  (~55 s per 90 frames; a blurred-depth relight gave halos round heads, so keep the luminance-relief normals). 8 LOC PD photos (all "No known
  restrictions") + 5 AI stills, all as alive clips; 3D from `scripts/lincoln3d/shots.cpp` (A gaslit passage to the box door with the empty chair,
  B the 1865 theatre from the stalls, plain unstarred bunting); earshot `lc-*` effects (laugh, applause, cheer, gasp, steam, horse, timpani, waves);
  Mary Celeste music re-used (trimmed); 2:43; cover `CoverLincoln` (hero Gardner 1865, stamp "EMPTY CHAIR").
- `Napoleon` — ESCAPED · NAPOLEON: the escape from Elba (hook "They locked Napoleon on a tiny island. Ten months later, he sailed
  back to take France." on David's 1812 portrait + poster "HE ESCAPED. / TOOK FRANCE BACK." → master loop "the soldiers sent to shoot him
  cheered him instead. How?" → Apr 1814 abdication → Elba, emperor of ~12,000, British officer watching, ~1,000 soldiers → papers, unpopular
  Louis XVIII, half-pay veterans → officer away, 26 Feb 1815 brig out of the harbour → royal warship passes, men below deck → 1 Mar landing,
  Alps road (Route Napoléon) → 7 Mar Laffrey, regiment blocks the road → quiz "what did he do? A turned back B walked up alone C paid them" → B,
  "here I am" (as the story is told) → they join him → Ney's "iron cage" → Ney joins, king flees 19 Mar, palace 20 Mar, no battle → legend vs
  truth: the "monster → His Majesty" headlines list was made up later → ~100 days, Waterloo → Saint Helena, ~1,200 mi from Africa → d. 1821 aged 51
  → CTA Alcatraz); `src/napoleon/Video.tsx` (Lincoln icon template + `RouteMap`, `BigCount`, `Stamp`), `public/napoleon/{vo,photos,ai,3d,cta,music.mp3}`.
  **First `horror-story-studio` painted-plate test** (lines 5, 7, 19): EMPTY AI plates (Elba study, harbour steps, Saint Helena room) +
  code-drawn bicorne shadow with candle flicker (`StudyShadow`), lantern flicker (`LanternGlow`), drifting light shaft (`LightShaft`).
  PD paintings (David, Steuben engraving via LOC, Ney portrait, Andrieux Waterloo) + 5 AI stills, all as `scripts/alive.py` clips; 3D brig from
  `scripts/napoleon3d/shots.cpp`; earshot `np-*` effects (drum roll, cheer, flag, hooves, march, reload, thunder, rip, page); Mary Celeste
  music re-used (atempo 0.974); 2:56; cover `CoverNapoleon` (hero David face, stamp "1,000 MEN").
- `Diana` — FINAL HOURS #16, first Short in the owner's preferred **lighthouse 3D look** + `animation-director` direction sheet
  (`structure.direction`): Princess Diana's last night (hook "To escape the cameras, Princess Diana slipped out a back door. Three minutes
  later, her car crashed." on the real 1997 photo + poster "SHE ESCAPED / THE CAMERAS." → master loop "four people in that car, only one
  survived and he can't remember — so what happened?" → most photographed woman → summer with Dodi Fayed → 30 Aug Paris, motorbikes → the
  ring (inquest: no proof of an engagement) → restaurant, private suite → decoy at the front, real car out the back (drawn `PlanCard`) →
  Henri Paul, ~3× the French limit → 12:20 AM black Mercedes → Seine, Alma tunnel → quiz "how fast? A 30 B 60+ C 120" → B, ~65 →
  12:23 small white car, 13th pillar (hard cut to black, never shown), no seatbelts → 4 AM, sons asleep in Scotland → 2.5 bn funeral,
  sea of flowers → callback, 2008 London jury: unlawful killing, grossly negligent driving of Henri Paul and the chasing photographers,
  white car never found → "the back door plan put her in the one car that crashed" → CTA JFK FINAL HOURS #12); `src/diana/Video.tsx`
  (Napoleon icon template + `PlanCard`, `BigText`, `Blackout`; captions with one red keyword via the new `CaptionBar keys` prop),
  `public/diana/{vo,photos,ai,3d,cta,music.mp3}`. 3D from `scripts/diana3d/shots.cpp` (look.h; A hotel back door + unbadged car with
  anticipation/settle and camera flashes, B river road with lamp posts and water, C the underpass pillars (no car), D palace gates
  with flowers + candles; `render.sh`, 540×960 → 1080×1920) + 5 EMPTY AI plates and the CC BY-SA 2.0 John Mathew Smith photo as alive
  clips. No photos of Dodi, Henri Paul, Rees-Jones (alive) or the sons; paparazzi not named. Earshot `di-*` effects (shutters,
  motorbike, engine, car doors, jet, glass, heart, gong); Kemper music re-used (trimmed); 2:56; cover `CoverDiana` (hero 1997 photo).
- `Elvis` — FINAL HOURS #17: Elvis Presley's last day (hook "One day before a sold-out show, Elvis Presley was found dead in his own
  home." on the 1957 PD publicity photo + poster "ONE DAY / BEFORE THE SHOW." → master loop "the fans already holding tickets did
  something nobody expected" → Aug 1977 Graceland, 42 → tired, pills, "the King is finished" → tour starts tomorrow, Portland, Maine,
  sold out → sore tooth, late-evening dentist → home after midnight with Ginger Alden, Lisa Marie (9) visiting → quiz "what was he
  doing at 4 AM? A TV B racquetball C recording" → B, with cousin Billy → piano in the same building, last song "Blue Eyes Crying in
  the Rain" → dawn, a book, "Okay, I won't." → PEAK: ~2 PM she finds him (hard cut to black, nothing shown) → 3:30 PM Baptist
  Memorial, 42 → official cause heart, drugs debated → the plane to Maine never left, Carter "deprives our country of a part of
  itself" → crowds, buried next to his mother → 29 Aug three men arrested near the grave, charged only with trespassing → Oct 1977
  moved to the Graceland garden → payoff: many Maine fans never asked for their $15 back and still keep the tickets → CTA Diana
  FINAL HOURS #16); `src/elvis/Video.tsx` (Diana template + drawn `Ticket` card with stamps), `public/elvis/{vo,photos,ai,3d,cta,music.mp3}`.
  Lighthouse 3D from `scripts/elvis3d/shots.cpp` (look.h; A generic columned mansion at night with fireflies, B grand piano under a
  swaying lamp with dust, D night garden with a fountain + candles; `render.sh`) + 5 EMPTY AI plates and 2 PD photos (1957 MGM
  publicity, 1970 Nixon meeting by Ollie Atkins) as alive clips (`--tone none`). Ginger Alden and Lisa Marie never pictured; the
  arrested men not named; no AI likeness. Earshot `el-*` effects (ball bounces, siren, phone, crowd, ticket rip, page, fountain,
  engine, car door); Fitzgerald music re-used (atempo 0.953); 1.2 s pause after the quiz (apad on line 8); 2:52; cover `CoverElvis`
  (hero 1957 photo, stamp "AUG 16, 1977"). Commons search API and LOC were both down/429 this session: the two photos came straight
  from `upload.wikimedia.org/.../thumb/<h0>/<h01>/<name>/1280px-<name>` (md5 of the file name gives the hash path).
- `Challenger` — FINAL HOURS #18, ~1:40 length test (owner asked for ~90 s): the night before Challenger (hook "The night before Challenger
  exploded, an engineer told his wife: 'It's going to blow up.'" → master loop "what divers found, weeks later, is harder to forget" → freezing
  night, stiff rubber seals → "launch, next April?" → quiz "what did the bosses decide? A back the engineers B overrule them C one more day" → B,
  "management hat" → ice, liftoff, "we just dodged a bullet" → smoke, 73 seconds → cabin almost in one piece → three air packs switched on by
  hand, one the pilot's → crew probably survived the explosion, consciousness unknown → the engineer's thirty years of guilt → CTA Apollo 8);
  `src/challenger/Video.tsx` (Elvis template), `public/challenger/{vo,photos,3d,cta,music.mp3}`. All story shots are **Blender animation**
  (`scripts/challenger3d/film.py` K kitchen, O rubber seal, I ice on the tower, M phone meeting, P three air packs, U divers, L the engineer alone; every 2nd frame at 48 % scale,
  ~2.5 h on 4 cores in 4 parallel workers; then `assemble.py <frames dir>`; always run `captions.py` after build-timings) + 5 NASA PD photos as
  alive clips. Faceless figures, no bodies, no crew faces in the 3D cabin shots; quotes carry the speaker (Ebeling, Boisjoly) on a card. Apollo 8 music re-used (trimmed); earshot
  `ch-switch`, `ch-under`; ~826 ElevenLabs credits, 0 for images; cover `CoverChallenger` (hero crew photo, "NASA WAS WARNED. / THEY LAUNCHED.").
- `Bunker` — FINAL HOURS #19: the proof Stalin hid (topic picked because the Stalin and Hitler reels lead on Facebook; dictators first): hook "Stalin had proof that Hitler was dead. And he hid it
  from the whole world." on both real faces side by side (poster "STALIN KNEW. / HE HID IT.", a black strip + HIDDEN stamp land on "hid") → master loop "why hide it?" → bunker, Himmler's secret talks → are his
  capsules real? quiz "who did he test it on? A prisoner B guard C his own dog" (0:34, answer 0:42) → marriage under 2 days → a door closes, fire in the garden → a jaw with gold bridges in a small red box → Käthe
  Heusermann, the dentist's assistant, describes the teeth from memory, they match → Stalin tells the Americans he escaped (Spain/Argentina) → one theory why → she gets six years alone, then ten years → 2017 French
  scientists: his teeth → CTA Stalin FINAL HOURS #14; `src/bunker/Video.tsx`, `public/bunker/{vo,photos,3d,cta,music.mp3}`. **One Blender film on the Short's own timeline** (frame number = Short frame):
  `scripts/bunker3d/film.py` (16 sets, reuses the helpers of challenger3d), `pv.sh` (preview strip), `render.sh DIR` (4 one-thread workers, rerun = resume), then `scripts/kaali3d/assemble.py`. Speed: `LITE=1` + 4 samples
  looks the same as 12 after denoising and is 3x faster: test samples before every long render. Exact captions from ElevenLabs word times with the generic `scripts/word-times.py`. Map with 180° motion blur on the whips
  (`MapScene`, own projection: `src/mapkit` skips countries far west). Deaths never shown, dog only alive, no remains (only the gold bridge), no emblems, Heusermann faceless; Kemper music; 2:08; 906 ElevenLabs credits, 0 for
  images; cover `CoverBunker` (both faces).
- `MH370b` — N VANISHED · MH370 PART 2, first Short in the **map style** (owner liked a moving-map MH370 reel, 28 Dec 2026; look only, own story):
  hook "MH370 vanished from air traffic radar. One hour later, it came back online." → master loop "why is a ship searching an empty ocean today?" →
  239 aboard, last words 1:19, off the screens 1:21 → military radar until 2:22 → 2:25 satellite unit logs back on, power cut and return, nobody knows how →
  quiz "how long did it keep flying? A 20 min B 2 h C 6 h" → C → two unanswered calls → hourly "are you still there?" → reply delay = distance
  (lightning/thunder) → 8:19 last signal → the curve in the Indian Ocean → Réunion wing piece July 2015 → Dec 2026 search, no find no fee, $70M → CTA Part 1;
  `src/mh370b/Video.tsx`, `public/mh370b/{vo,props,music.mp3}`. Built on the new reusable **`src/mapkit/kit.tsx`**: `MapSheet` (world-atlas map, tilt, cloth
  texture), one `Cam[]` list = one continuous camera, `Route`, `along`, `arcPts` (distance rings), `Sprite`, glowing country highlights (`hot`). Max 4 colours: red =
  the plane, yellow = the signal, blue = sea/search, paper = quotes. Blender props with alpha from `scripts/mh370b/props.py` (jet from above, jet 3/4, satellite, box,
  ship). Path after 2:22 AM always dashed and labelled "ESTIMATED"; no crew/passenger named, shown or blamed. Exact word times from ElevenLabs:
  `scripts/mh370b/captions.py` after build-timings. MH370 music re-used; `m2-ping`/`m2-low` signal sounds (ffmpeg); 2:06; 911 ElevenLabs credits, 0 for images;
  cover `MH370bThumb` (jet + rings over Malaysia).
  Speed: `PUBLIC_DIR=<copy of only this episode's public folders + sfx> node scripts/contact-sheet.mjs <Comp> <out> <t1,t2,…>` bundles in seconds instead of
  minutes, and `ENTRY=<out>/bundle scripts/mix.sh …` renders from that bundle.
  **Render the map style with `ENTRY=… scripts/render-parts.sh MH370b mh370b <frames>`** (one tab per process) and check it with `scripts/check-tiles.py`: the normal
  multi-tab render repeated a screen tile in half of the frames. Then `SKIP_VIDEO=1 scripts/mix.sh`.
  Result (owner screenshot, 30 Dec 2026, YouTube): MH370 Part 2 had 633 views / 7 likes after 3 h 6 min, the fastest start so far (JFK: 530 in 3 h 40 min). Same screen: Challenger 18 views after 1 d 3 h,
  Lincoln 4 after 2 d 3 h; channel 111 subs, 10.7K views / 246 h in 28 days. A sequel to a proven topic (Part 1: 2,060 views) in the map style; one video, so topic and style can't be separated yet → test with another sequel.
  Update (owner screenshot, 31 Dec 2026, 23 h 7 min): 1.5K views, #1 of last 10, 90.4% APV (~1:54 of 2:06), 21 likes, 0 comments; channel 113 subs, 11.9K views / 272 h in 28 days.
  Viewed 78 % (owner, 1 Jan 2027). Plan: D.B. Cooper Part 2 is the next YouTube test of sequel + map style; Bunker (dictators) goes to Facebook first.
- `MH370c` — N VANISHED · MH370 PART 3: hook "ships couldn't find MH370. Then one man, on his own, found a piece." (poster "ONE MAN / FOUND A PIECE.") → master loop "the pieces pointed at ONE SPOT: what was down there?" → 239 aboard,
  July 2015 wing part on Réunion → Blaine Gibson, an American lawyer, follows the currents → Mozambique → quiz "which two words? A FLIGHT 370 B NO STEP C EMERGENCY EXIT" → B → not a small plane, a Boeing 777 → a teenager's piece, up to 27 pieces (only 3
  confirmed for certain) → message in a bottle → Australian scientists float a real wing part, one spot → 2018 ship scans it: nothing → was the ocean lying? wider area → Dec 2026 search → CTA Part 2; `src/mh370c/Video.tsx`,
  `public/mh370c/{vo,3d,props,music.mp3}`, film `scripts/mh370c/film.py` (half of the film is Blender, half the map kit). 2:20, voice 1,973 ElevenLabs credits (more than twice the usual), images 0; cover `MH370cThumb`.
  Render + mix took 14 min with `render-parts.sh` from a prebuilt bundle.
- `DBCooper2` — ESCAPED · D.B. COOPER PART 2 (sequel to a 2K-view Short, picked after MH370 Part 2's fast start): hook "D.B. Cooper jumped in November. But his money seems to have
  reached the river months later." on the FBI sketch (poster "THE MONEY / CAME LATER.") → master loop "where was it, and who or what moved it?" → 1971 hijack, $200,000, jump → FBI search zone, nothing →
  1980 boy finds 3 bundles at the river, serials match → ~20 miles from the zone → peak: the river from the zone joins DOWNSTREAM of the money, it would have to float upstream → 2020 microscope test →
  quiz "what gave the date? A ink B tiny algae C fingerprint" → B, warm-month algae (one bill tested, always hedged) → three unproved possibilities → 10,000 taken, 290 found, 9,710 missing → CTA Part 1;
  `src/dbcooper2/{script.json,geo.json,Video.tsx}`, `public/dbcooper2/{vo,map,props,3d,music.mp3}`, 1:59, 847 ElevenLabs credits, 0 for images. No suspect named; the boy not named or shown; serials masked.
  **Real terrain map (reusable):** `src/mapkit/terrain.tsx` (`TerrainMap`) + `scripts/dbcooper2/{tiles,water,bake}.py`: open elevation tiles (AWS Terrain Tiles) + OSM/Overture water → hillshade images at 4 scales.
  **Real 180° motion blur:** `TerrainMap` draws fast frames up to 14× inside the open shutter and averages them; slow frames once, so text stays sharp (`least` = extra samples when only an object on the map is fast).
  Blender film on the Short's timeline: `scripts/dbcooper2/film.py` (jump from the rear stairs, sand, microscope, algae, forest, stranger, night river; fast rain/lightning shots need the odd frames rendered too); the notes are cut out of the FBI photo (`bills.py`); `render.sh DIR`, then `scripts/kaali3d/assemble.py`. Mix `MUSIC_GAIN=0.66 MUSIC_THRESHOLD=0.022 MUSIC_RATIO=7`; cover `CoverDBCooper2`.
  Result (owner screenshot, 1 Jan 2027, 20 h 5 min, YouTube): 51 views, 61.5% APV (~1:13 of 1:59), 1 like, 6 of last 10; channel 112 subs, 12.0K views / 274 h in 28 days. Same format as MH370 Part 2 (1.5K in 23 h), so
  "sequel + map style" alone is not a formula. By the rule set before the upload (<300 views) no Alcatraz Part 3 now. Look again at 48 h (Apollo 8 was flat for 20 h, then pushed).
  Viewed (not swiped away), owner, 1 Jan 2027: Cooper 2 84 % (only ~50 views), MH370 Part 2 78 %. So the hook held; Cooper lost viewers later (61.5% vs 90.4% APV). Check the middle of the script (several places, dates and a river explanation) next time.
- `Rommel` — FINAL HOURS #20 (dictators first; approved script + the first **storyboard**, `docs/storyboards/rommel.md`): hook "Hitler forced his most famous general to die. Then he gave him a hero's funeral." on both real faces
  (poster "HITLER KILLED / HIS OWN HERO.", red X on "die") → master loop "one person knew the truth: a fifteen-year-old boy" → Desert Fox → bomb of 20 July 1944, his name comes up (how much he knew is still argued) → two generals, trial or poison →
  quiz "how long did he say he had? A day B hour C 15 minutes" → C → silence or the deal is off → car door, near silence, phone → typed "heart attack", false front page → funeral with Hitler's wreath → Manfred tells the Allies, April 1945 → mayor of
  Stuttgart, friend of Patton's and Montgomery's sons → CTA Bunker FINAL HOURS #19; `src/rommel/Video.tsx`, `public/rommel/{vo,photos,3d,cta,music.mp3}`, film `scripts/rommel3d/film.py` (16 sets), `pv.sh`, `render.sh DIR` (60 %, 4 samples: ~2.5 h;
  `denoising_quality='FAST'` + 3 bounces looked the same and was faster: use it always), then `scripts/kaali3d/assemble.py FRAMES shots.json OUT N1,O4,C2` (shot names with COMMAS, not spaces). Death and poison never shown, no symbols, generals/wife/son faceless;
  Stalin music; 2:24; **1,986 ElevenLabs credits for the voice: Eleven v4 now costs about 1 credit per character (the early discount is gone), so estimate by counting characters**; 0 for images; cover `CoverRommel`.
- `Aquiry` — UNEXPLAINED EARTH #1, first **long 16:9 video** (1920×1080, 7:33): "The Lost Cities of the Amazon" (Orellana 1542 →
  Fawcett 1925 → Meggers → terra preta → LiDAR → Pärssinen et al. 2026 *Nature* Aquiry results); `src/aquiry/{gfx,scenes,Video}.tsx`,
  `public/aquiry/{vo,photos,music.mp3}`. Pure motion graphics (d3-geo globe/maps, procedural parallax jungle, LiDAR sweep, glowing
  earthworks); 16 segments with 12-frame cross-fades; music = Isdal+Flannan+Fitz library tracks cross-faded; thumbnail `AquiryThumb` (16:9).
- `Kuan` — **Hindi horror short #1 (FICTION, owner request 26 Dec 2026, for a NEW Hindi horror channel, never Chronos)**: "कुएँ वाली
  आवाज़" (a boy hears his mother's voice from the village well at 3 AM, then her voice from inside the house too; the well says "it isn't
  me"; jump scare = hard cut to the face in the well; loop question "who was in the house?"); `src/kuan/{script.json,Video.tsx}`
  (`Kuan`, cover `KuanThumb`), `public/kuan/{vo,ai,3d,music.mp3}`. Style after the owner's @aakhriframe_ village reel (style only, own
  story). The first cut (6 AI stills as alive clips) was **rejected by the owner: "static pictures jod di hain, animated nahi"** → horror
  Shorts must be really animated. Now the whole film is code-built **Blender** 3D, 0 credits: `scripts/kuan3d/well.py` (village, well, ghost,
  jump scare) + `film.py` (Raju, Dadi, doorway woman, all shots cut to `timings.json`, lips follow the voice), Cycles CPU ~15 s/frame, every
  second frame (scare at full 30 fps), ~3.5 h: `SKIP=1 THREADS=2 <py> scripts/kuan3d/film.py <dir> 0 1773 4 75 12` and the same with start 2 in
  parallel (background limit is 2 h → rerun, SKIP=1 resumes; `FRAMES=a,b` previews), then `scripts/kuan3d/assemble_film.py` → `public/kuan/3d/film.mp4`. The film and sounds are cut to `src/kuan/cues.json`; captions use `timings.json`, hand-corrected from the voice pauses by `scripts/kuan3d/captions.py` (the automatic Hindi timings were up to ~2 s off: always compare with `silencedetect` BEFORE animating).
  Blender setup: `uv venv --python /usr/bin/python3.13 /home/user/ext/blender-env && uv pip install --python
  /home/user/ext/blender-env/bin/python bpy==5.2.6 scikit-image` (download.blender.org is blocked). Hindi captions in Mukta 800, title in Rozha One, "काल्पनिक कहानी · FICTION" tag;
  voice "Shardul K - Deep Horror Storyteller" (`Aano0MRpH01ekWzUtv60`, eleven_v4, Hindi); earshot `ku-*` + `ku-sting`; ffmpeg drone
  bed that cuts out ~1.3 s before the scare; 0:59; ~1,500 ElevenLabs credits in the first cut, 0 for the Blender version. `build-timings.mjs` now splits sentences on "।" and "…".
- **Cadence (owner, 27 Dec 2026):** Chronos Galaxy 1 Short every day + Hindi horror channel **3 Shorts per week** (was 2; changed the same day),
  60–75 s each, Blender animation, fiction, no AI images. Voices: one **female narrator** (the same in every video = the channel's identity)
  and **a separate voice for each character** (Dadi, Raju, mother/ghost with an ffmpeg echo effect); lips follow each character's own voice.
  **Narrator = Kanika** (owner's choice, `mSYK1wXyDo9la60dBOyK`, eleven_v4, Hindi), from horror video #2 on. Character voices (proposed, not yet
  heard by the owner in our mix): ghost Anjura `nersejR7R1Z5oU9HjCpV`, frightened girl/woman Kriti `49QFhMCjH5UKXIZ8gs7u`, Dadi = Dulari Didi
  `wSMP2ehaozb5I36yi8vg`; no good Hindi boy voice found yet → prefer a girl as the main character.
  Budget ≈400–500 ElevenLabs credits per video (~850 for 2 min), ~20 h of Blender render per week. A 2-minute Part 2 only for a video that
  does well; review after the first 3 videos. No extra credits bought (106K left on 27 Dec, reset 21 Jan 2027; image discount slots are used
  up, so stills now cost the full ~190 each). Both channels share one ElevenLabs account: Chronos daily needs ~105K/month of 126K.
- **Hindi horror channel = "Kaali Laalten" (काली लालटेन), owner's choice 27 Dec 2026.** Brand made in Blender (`scripts/kaali3d/`, 0 credits): `public/kaali/logo.png`,
  `youtube-banner.jpg`, `facebook-cover.jpg` (black lantern with a screaming ghost flame; the lantern may appear in every story). Series "Akele ki Night Duty": one person alone on a
  night job (lighthouse, mortuary, petrol pump, toll booth…), one rule, one jump scare, a question for the comments, CTA "काली लालटेन को फ़ॉलो करो".
- `Lighthouse` — Kaali Laalten #2 (FICTION), "आख़िरी लाइटहाउस": Meera's first night, rule "never open the door at 3 AM", the old keeper warns her on the radio while the same
  voice begs at the door; jump scare = the drowned keeper's face on the glass; dawn: empty room, logbook dated ten years ago; "who told the truth, the radio or the door?"; `src/lighthouse/`
  (`Lighthouse`, cover `LighthouseThumb`), `public/lighthouse/`. 1:10, 390 ElevenLabs credits (voices only): Kanika narrates, separate voices for Meera, radio, door.
  `scripts/lighthouse3d/voices.py` (exact timings from measured pauses), `textures.mjs` (Hindi sign/logbook/clock), `film.py` (3 sets: storm exterior, watch room, door; writes `shots.json`,
  which also drives the sounds), assembled with `scripts/kuan3d/assemble_film.py`. Render: two workers `SKIP=1 THREADS=2 <py> scripts/lighthouse3d/film.py <dir> 0|2 2087 4 75 10`, ~3 h. Finished 27 Dec 2026 (0 image credits).
  Mix: `MUSIC_GAIN=1.2 MUSIC_THRESHOLD=0.022 MUSIC_RATIO=7`; `scripts/check-mix.py` misreports this episode, compare the stems directly. Captions move above any handwriting that must be read.
- **Horror channel renamed: "Khaufzada" (खौफ़ज़दा), owner's choice 29 Dec 2026** ("Kaali Laalten" is already used by other channels; wherever these notes say Kaali Laalten, read
  Khaufzada). Same lantern logo; brand files in `public/khaufzada/` (`scripts/kaali3d/title.mjs` writes the name). Owner still has to confirm the name/handle is free on YouTube, FB, IG.
  `Lighthouse`'s last line now says खौफ़ज़दा (fixed 29 Dec 2026, words cut from the #3 take, 0 credits).
- **Khaufzada is in Hinglish (Roman Hindi) everywhere (owner, 1 Jan 2027):** channel description, banner, on-screen captions, covers, titles and post captions. Devanagari only in the TTS text.
  #1–#3 were converted with `scripts/kaali3d/roman-captions.py` (word times unchanged). The owner wrote the handle as `Khofzada01`. Profile picture `public/khaufzada/profile-picture.jpg`; signs and handwriting inside
  new 3D films must be Roman too.
- `Laash` — Khaufzada #3 (FICTION), "आठवीं लाश": Naina's first night in a mortuary, rule "seven bodies; if you count eight, never count again"; the kind old nurse Kamla counts with her,
  the count becomes eight, the eighth sheet is empty, the phone says nurse Kamla died last night; scare = Kamla's real face; dawn: eight sheets, "who was under the eighth?"; `src/laash/`
  (`Laash`, cover `LaashThumb`), `public/laash/`; 1:14, 426 ElevenLabs credits (voices only). First Short with the **speaking head rig** (`scripts/kaali3d/{heads,faces}.py`: `naina()`, `kamla(dead)`,
  `eight()`, `garment`, `sari_hood`). `scripts/laash3d/`: `voices.py` → `sheets.py` (cloth bake → sheets.npz) → `SHOTS=1 film.py` (cuts only) → `pv.sh DIR scale spp f1,f2 …` (preview strip, ~1 min)
  → `render.sh DIR` (4 one-thread workers, rerun = resume) → `scripts/kaali3d/assemble.py FRAMES shots.json OUT <whip shots>` (use this one from now on: rendered odd frames replace interpolated ones, 180° motion blur on fast camera moves; in shots with
  fast camera moves render the odd frames too, `FRAMES=…`, because interpolation tears there; view frames INSIDE the whips, not only at shot middles); `audio.sh` (ring, lamp buzz, hum, drone), `mixcheck.py`. No hands in frame (code-made hands look bad); nobody is shown under a sheet.
- `ApnaCall` — Khaufzada #4 (FICTION), "Raat ki Call": Tara's first night at a helpline, rule "if a call comes from your own number, don't pick up"; the voice in the headset is her own and names what
  happens next (light, third chair); scare at 0:50 (~65 %) = the pale girl on the third chair, then she is only sad ("I also picked up someone's phone"); morning: two empty chairs, two headsets; next girl Riya
  gets the same call → A/B card "Call uthao / Mat uthao"; `src/apnacall/` (`ApnaCall`, cover `ApnaCallThumb`), `public/apnacall/`; 1:18, 467 ElevenLabs credits (voices only). First Short with **Roman Hindi captions**
  (test) and the **A/B choice card** (from Ref D in the style guide; keep it in the top band, it covered the mouth lower down). `scripts/raatcall3d/`: `voices.py`, `textures.mjs`, `film.py`, `render.sh` (`K=50 N=4`, ~2 h),
  `pv.sh`, `audio.sh`, `mixcheck.py`, `framecheck.py` (compares every rendered frame with the film: the multi-tab render broke 1 frame of 2,349, always run it);  `COVER=1 FRAMES=1640` renders the cover face. Same horror mix settings as `Lighthouse`.
- `Cab` — Khaufzada #5 (FICTION), "Cab mein akeli ho. UTROGI?": dialogue only, no narrator (Sana alone in a cab at night; the driver asks "aap DONO ko kahan utarna hai?"; the wet-haired girl beside her is Neha,
  his last passenger, who writes UTAR on the glass and helps Sana out at the signal; scare = Neha beside the driver; next night another cab, same question); script `docs/khaufzada-5-cab.md`; `src/cab/` (`Cab`, cover `CabThumb`), `public/cab/`; 1:44,
  759 ElevenLabs credits (17 lines), 0 for images. Two countdowns (GHAR 9 > 6 > 14 minutes, red signal 10 > 1), the viewer's choice boxes BAITHI RAHOGI / UTAR JAOGI, A/B/C end card.
  **Cartoon figures with ink outlines. The first, evenly lit flat version was rejected (owner, 1 Jan 2027: "horror ka feel hi nahi, rozmarra ki video")** → horror = real small lamps in a black set (phone light, red dashboard,
  red signal, one bulb), rain, bare trees, grimy textures, dark UI with one red; never flat light or bright colours. Owner approves pictures of the scenes first (`docs/img/khaufzada-5/`).
  `scripts/cab3d/` (own code): `toon.py` (materials, SDF shapes, `Face`), `cast.py` (`Actor`: every eye/brow/mouth shape is built once, then shown/hidden; lips follow the voice), `scenes.py` (sets), `voices.py`, `audio.sh`, `film.py` (31 shots;
  `DRY=1` lists the blink frames), `pv.sh DIR PERCENT SPP shot:pct,…` (preview strip), `render.sh DIR`, then `scripts/kaali3d/assemble.py`, `mixcheck.py`, `framecheck.py`.
  Speed: 50 %, 3 samples, 1 bounce, FAST denoiser looked the same as 10 samples / 3 bounces: 12 s instead of 45 s a frame (~1,850 frames = 80 min). No motion blur on a shaking scare face (it smears the eyes); check closed eyes for a light dot.
  Owner feedback on the finished video (1 Jan 2027): storytelling perfect, but more drama than horror; visuals could be clearer and more engaging.
- **Horror style guide (owner's reference videos, 28 Dec 2026): `docs/horror-style-guide.md` — read it before every Kaali Laalten Short.** Speaking close-up faces with
  moving eyes/brows/tears (build one reusable Blender head rig first and show the owner stills), one rule in the first 3 s, a cut every 2–3 s, warm = living /
  blue = dead, the safe person is the twist, quiet ~2 s before a full-screen face scare, open ending "Part 1". Style only, never copy story or characters.
- **Hindi horror-mystery channel (planned, owner 25 Dec 2026):** plan in `docs/horror-channel-plan.md` (true haunted places, legend vs records,
  lighthouse 3D + painted plates, Hindi ElevenLabs narrator). Not before 3–4 weeks of daily Chronos Shorts; then 3 test Shorts (Bhangarh,
  Kuldhara, Dumas) and keep it only if one reaches ≥65% stayed to watch or 1K+ views.
- **German long-form channel (planned, owner 19 Dec 2026):** new German-language channel, Simplicissimus-like narrated illustrated
  documentaries (16:9, 12–25 min), riding topics that trend in German with our own research/angle (never copy scripts/visuals/titles);
  video #1 without a proofreader (owner decision 19 Dec): write directly in German, self-check twice, transcribe the voice for mispronunciations, and add a native proofreader if German viewers complain. First video brief saved in `docs/de/weihnachtsfrieden-brief.md`
  (Weihnachtsfrieden 1914) — build it once ElevenLabs credits renew after 20 Dec (owner also buying ~30K extra credits).
- Disk: Remotion leaves ~750 MB `/tmp/remotion-webpack-bundle-*` per render — delete them (`rm -rf /tmp/remotion-webpack-bundle-*`)
  before each long render or the disk fills ("No space left on device").
- Viral cuts of finished Shorts: `scripts/cut-short.py <in> <out> a-b c-d …` (covers the progress bar, loudnorms) →
  `videos/mh370-cut.mp4`, `videos/sodder-cut.mp4`.
  New episodes follow this layout: `src/<ep>/{script.json,timings.json,scenes.tsx,Video.tsx}`.

## Commands

- `node scripts/build-timings.mjs <ep>` — rebuild an episode's caption timings (no argument = first reel)
- `scripts/mix.sh <Composition> <name>` — render muted video + voice/fx/music stems, mix with ducking → `out/<name>-final.mp4`
  (episodes need a `stem` prop; see `src/kemper/Video.tsx`)
- `npm run render:dbcooper` then `npm run master:dbcooper` — older single-pass render for D.B. Cooper
- A 3-minute render takes ~12 minutes: run it in the background.
- Wikimedia rate-limits this environment hard (HTTP 429): fetch files one at a time via
  `commons.wikimedia.org/wiki/Special:FilePath/<name>` with long pauses.

- `npm run timings` — rebuild caption timings from the voiceover in `public/vo/`
- `npm run render` — render `out/reform-school-billionaire.mp4`
- `npm run master` — loudness-normalize to `out/reform-school-billionaire-final.mp4`
- In cloud sessions pass `--browser-executable=/opt/pw-browsers/chromium` to Remotion.

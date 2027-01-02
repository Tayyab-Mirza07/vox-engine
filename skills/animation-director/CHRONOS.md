# Animation Director — Chronos Galaxy rules (owner, 25 Dec 2026)

Third-party skill by @techmahawar (MIT, see LICENSE). SKILL.md is kept unchanged; this file says how we use it.
CLAUDE.md always wins.

## Every new Short: write the direction sheet first
Save it as `structure.direction` in the episode's `script.json`:
- `story`: 3–5 beats with times (from timings.json), ONE peak, a quiet moment (~0.5 s near-silence) just before it.
- `movement`: per drawn prop / 3D shot — what moves first, what lags, weight, wind-up.
- `light`: one source per shot, brightest spot = where the story is, max 3 colours (see light.md table).
- `camera`: one move per beat with a reason (push in = tension, pull back = reveal, drift on holds, 2 % pulse on impacts).
- `sound`: which movement makes which effect (earshot), where the silence is (pairs with our music DIPS).

## The 12 principles in our code (Remotion props + C++ 3D)
Use `references/movement.md` helpers (`ease`, `pr`, `settle`) — never a bare linear `frame*speed` except loops/machines.
1 squash & stretch on stamps/badges landing · 2 anticipation: 0.3–0.8 s counter-move before big moves (icons, cards, ships)
3 staging: one idea per shot, readable as a silhouette · 4 pose to pose for props, straight-ahead for particles
5 follow-through: ropes, flags, coats, sails, hair lag 0.06–0.17 s · 6 slow in/out everywhere
7 arcs for anything alive · 8 secondary action: breathing, drift, dust, flicker during holds (never fully still)
9 heavy is slow (ships, doors, planes) · 10 exaggerate 10–20 % · 11 solid volume, one shaded side
12 appeal: one clear shape per shot. Break the mirror: left/right parts offset ~0.03 s.

## Lighthouse 3D look (owner favourite, reference reel 25 Dec 2026)
Game-engine-like cinematic 3D: storm sea, rain on glass, warm interior lamp vs cold blue outside, radar/radio
props with glowing screens, POV hands, handheld camera drift, bloom + particles. Build it in our C++ ray marcher
with `scripts/lib3d/look.h` (8-keyword checklist) — no copying of the reel's story, characters or shots.
- Characters: faceless stylised figures (from behind, hooded, in shadow, hands only) — never AI or 3D faces of real people.
- Captions: 2 short lines, bold, one keyword highlighted (yellow / red) — still big and readable for 35–65+.
- No jump scares, no fiction, no ghosts: true stories only; the "tension" comes from real stakes.

## Checklist before render (from SKILL.md)
Brightest spot right? silhouette clear? wind-up + settle on big actions? outer parts lag? detail kept in highlights?
nothing cut at the widest pose? one peak with quiet before it? < 3 flashes per second.

## Motion numbers (owner request 25 Dec 2026, from the third-party "Motion Director" skill by Pawan Joshi, @b.w.pawan — rules restated, not copied)
Shot plan first: one line per beat — `[time] what moves (from → to), duration, easing | light | camera | sound`, timed to the spoken words.
- Movement: never linear (only machines/loops). Enter/land `cubic-bezier(0.16,1,0.3,1)` 400–700 ms; exit `(0.7,0,0.84,0)` 250–400 ms
  (exits faster than entrances); travel `(0.65,0,0.35,1)`; pop `(0.34,1.56,0.64,1)`. Springs: soft k≈170 c≈26, snappy k≈300 c≈20.
  Stagger groups 30–80 ms (never 10 things on one frame). Anticipation 3–8 % of the distance, 80–150 ms. Attached parts follow
  40–120 ms late; chains (ropes, tails) follow the leader's past path. Idle life 1–2 % breathing/drift. At 30 fps: small 6–10 frames,
  medium 12–18, hero 20–36; hold key poses 8–15 frames.
- Light: one key light per shot; shadows soft, offset 4–12 % of the object, blur 1.5–3× the offset, 20–45 % opacity, tinted (never pure
  black). Bloom only on the brightest ~5 %. Vignette 25–45 % at the edges. 2–4 % film grain.
- Camera: never locked for long — push-in 1.00→1.08–1.30 over 2–4 s, drift ±0.5–1 %, every move motivated; parallax layers
  (bg 0.85×, fg 1.3–1.8×, nearest fg blurred). 9:16: keep text out of the top ~8 %, bottom ~20 % and the right button column.
- Sound: every visible event has a cue; land cuts and key poses on stressed words; voice loudest, music 8–12 dB under speech.
- Before render: frames from the 3 busiest moments checked; nothing organic linear; groups stagger; one light direction; camera moves
  at least once per shot; every beat has a sound.

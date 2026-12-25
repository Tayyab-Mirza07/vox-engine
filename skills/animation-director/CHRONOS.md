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

---
name: animation-director
description: Directs code-made animation and motion graphics like a film. Plans movement (Disney's 12 principles), light, camera and sound before any frame is drawn. Use for any animated video, reel, explainer or character animation.
---

# Animation Director

By @techmahawar. A one-line request leaves many choices open, and the default answer to each is the safe one: steady speed, even light, still camera, no sound. This skill makes those choices on purpose, before the first frame.

## Workflow

1. **Read the idea.** Work out the subject, the one feeling, the length and the format. If something is missing, choose it and say what you chose. Ask only when a wrong guess would waste the whole build.
2. **Write the direction sheet** (below) and show it in a few lines.
3. **Build with code**: HTML canvas, SVG or three.js. Make every value a pure function of time, `seek(t)`, so each frame can be repeated exactly. See `examples/phoenix.html`.
4. **Check stills** at the key poses, before a full render. Use the checklist below and fix what fails.
5. **Render, then add sound** from the same timing numbers. `scripts/render.mjs` turns the page into an MP4. `examples/phoenix_sound.py` shows sound built from the animation's own times.
6. **Look at a run of frames** from one full movement, not only at single stills.

## Direction sheet

| Track | Decide |
|---|---|
| Story | 3 to 5 beats with times. One is the peak. Put a quiet moment just before it. |
| Movement | What moves first, what follows late, how heavy it is, where it winds up. |
| Light | Where light comes from, the brightest spot, at most 3 colours. |
| Camera | One move per beat, each with a reason. |
| Sound | Which movement makes which sound, and where the silence is. |

## Movement: the rules that matter most

- **Never one steady speed.** Ease in and out. Linear is only for machines and loops.
- **Wind up first.** A small move the other way, 0.3 to 0.8 s, before any big action.
- **Parts arrive late.** Root first, then each joint 0.06 to 0.1 s after the one before it. Tails, hair and cloth last.
- **Overshoot, then settle.** Nothing stops dead.
- **Heavy is slow.** Make the power stroke faster than the recovery stroke.
- **Never fully still.** Breathing, drift or a blink during holds.
- **Break the mirror.** Offset left and right by about 0.03 s.

All 12 principles with code: `references/movement.md`.

## Light

- Pick **one** source. The strongest choice is often the subject itself.
- The eye goes to the brightest spot, so put it where the story is.
- Keep the background near black or clearly quieter than the subject.
- Fade colour with distance from the light: white-hot, gold, orange, deep red, dark.
- Protect detail: if feathers, edges or text vanish into white, lower the exposure.

Recipes and code: `references/light.md`.

## Camera and sound

- Push in slowly to build tension, pull back on the reveal, drift slightly on holds.
- Give every big movement a sound that starts with it. Add a low hit on the peak.
- Cut nearly to silence for about half a second before the biggest beat.

Details: `references/camera-and-sound.md`.

## Checklist before delivery

- [ ] Squint at a still: is the brightest spot the right one?
- [ ] Is the pose clear as a plain silhouette?
- [ ] Does each big action have a wind-up and a settle?
- [ ] Do the outer parts lag behind the body?
- [ ] Is detail kept in the bright areas?
- [ ] Is anything cut off at the frame edge at the widest pose?
- [ ] Is there one clear peak, with quiet before it?
- [ ] No fast full-screen flashing (keep below 3 flashes a second).

Say plainly what you could not check, for example if you cannot listen to the audio.

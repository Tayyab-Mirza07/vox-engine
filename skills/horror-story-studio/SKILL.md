---
name: horror-story-studio
description: Chronos Galaxy adaptation of the third-party "Horror Story Studio" skill. Adds painted-plate shot grammar to our true-history Shorts - AI backgrounds generated EMPTY (no people) with ElevenLabs, our own code-drawn foreground (silhouettes, shadows, hands, props), light flicker and slow push-ins, plus a red circle/arrow cover accent. Use when a Short needs tense, atmospheric shots without AI faces (living people, famous faces we must not fake) or when the owner asks for the "horror studio" / painted-plate look.
---
# Horror Story Studio (adapted for Chronos Galaxy)

Source: the owner's "Horror Story Studio - Visual Upgrade v2" skill text (25 Dec 2026). We keep only the parts
that fit our channel ("Famous stories — the part nobody told you", every story true). No fiction, no urban-legend
horror, no gore. CLAUDE.md rules always win over this file.

## What we take from it
1. **Empty background plates.** Generate AI stills of places with NO people, using ElevenLabs `creative_generate_image`
   (portrait 1080x1920 for Shorts). Every prompt ends with:
   `completely empty environment, no people, no human figures, no silhouettes, no creatures, no animals, no vehicles, no text, no letters, no logos`.
   Look: hand-painted gouache/watercolour, ink contour lines, paper grain, dark vignette, strong value contrast,
   one warm in-world light (candle, lantern, stove, window moon). Leave an empty zone where our foreground goes.
   Inspect every plate; reject any with accidental figures or lettering. Label on screen "AI ILLUSTRATION".
2. **Code-drawn foreground, kept simple.** We do NOT try to draw full articulated humans (too slow for a daily Short).
   We use the shot grammar that hides animation:
   - a character's **shadow on a wall** (a recognisable silhouette: bicorne hat, top hat, cap), drawn as an SVG path,
     stretched by the light source and swaying with the flame;
   - **hands-only / object inserts** (a hand on a map, a letter, a key), real PD photo cut-outs or simple SVG;
   - **light under a door**, a window shaft drifting, a lamp flickering;
   - **slow continuous push-ins** (Ken Burns 1.00 → 1.08 over the shot) and small parallax between the plate and a
     foreground occluder (door frame, curtain, window bars, table edge) cut out as a separate layer.
3. **Animated light.** Flame flicker (noise-driven brightness 0.85–1.0 + a warm radial glow), drifting shafts,
   a soft pulse on the reveal. Rim colour comes from the plate's own light source.
4. **Pacing.** A visual beat every 2–4 s; hard cuts on the narration beat; no constant shake, no random zooms.
5. **Cover accent.** On the hero cover, a crimson (#E52222) circle + short arrow may point at the key detail; keep the
   bottom-right corner free of text (YouTube timestamp). The hero face layout of `src/thumbs/Covers.tsx` stays.

## What we do NOT take
- Fictional / urban-legend horror stories, Hindi Profile V, 16:9 parts, its SEO template and its 1280x720 StickBait
  thumbnail (we use our own cover template and title rules).
- AI likenesses of real people. Real people = real PD/CC photos or a faceless silhouette/shadow only.
- Synthesised numpy BGM: we keep ElevenLabs music / the music library and earshot effects, mixed with `scripts/mix.sh`.

## How to test it in an episode
Use it for 2–3 shots only at first, next to the usual photos/3D/icons, and compare retention on those seconds.
Record which shots used it in the episode's `script.json` under `structure.paintedPlateTest`.

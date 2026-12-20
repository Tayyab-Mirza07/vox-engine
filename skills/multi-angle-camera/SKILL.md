---
name: multi-angle-camera
description: Re-shoot one still (an AI illustration, a 3D frame, a product/scene picture) from a new camera angle — front/side/back/quarter views, low/eye/elevated/high angle, close-up/medium/wide — so a Short can cut between angles of the SAME scene. Uses the camera-prompt vocabulary of Tayyab-Mirza07/image-multiple-angles-3d-camera (Qwen-Image-Edit-Plus) with either that app's DashScope backend or the ElevenLabs creative_edit_image tool.
---

# Multi-angle camera

Source: `https://github.com/Tayyab-Mirza07/image-multiple-angles-3d-camera` (MIT, Gradio + Three.js).
Read-only clone: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/Tayyab-Mirza07/image-multiple-angles-3d-camera /home/user/tayyab-mirza07/image-multiple-angles-3d-camera`

## Camera vocabulary (from `camera_geometry.py`)
Snap every request to these values and build the prompt in this order:

| Azimuth | prompt | | Elevation | prompt | | Distance | prompt |
|---|---|---|---|---|---|---|---|
| 0 | front view | | -30 | low-angle shot | | 0.6 | close-up |
| 45 | front-right quarter view | | 0 | eye-level shot | | 1.0 | medium shot |
| 90 | right side view | | 30 | elevated shot | | 1.8 | wide shot |
| 135 | back-right quarter view | | 60 | high-angle shot | | | |
| 180 | back view | | | | | | |
| 225 | back-left quarter view | | | | | | |
| 270 | left side view | | | | | | |
| 315 | front-left quarter view | | | | | | |

Qwen LoRA prompt: `<sks> {azimuth} {elevation} {distance}` (e.g. `<sks> back-right quarter view low-angle shot wide shot`).
Presets: Front (0,0,1.0), Right (90,0,1.0), Back (180,0,1.0), Left (270,0,1.0), Aerial (0,60,1.8), Close-up (0,0,0.6).

## Backend A — DashScope (exact angles, the repo's own app)
Needs a DashScope API key (Alibaba Cloud Model Studio) and the host `dashscope.aliyuncs.com` allowed in the environment.
`pip install "gradio>=6.31,<7" "dashscope>=1.20" pillow`, then `DASHSCOPE_API_KEY=… python3 app_en.py` (UI), or call
`core.infer_camera_edit(image, azimuth, elevation, distance, seed, randomize_seed, negative_prompt)` from a script.
Never commit the key; the repo's default in `core.py` is a placeholder.

## Backend B — ElevenLabs creative_edit_image (DEFAULT for Chronos Galaxy, owner 20 Dec 2026; no extra key, approximate angles)
Put the source still on a flow (creative_attach_reference_file or an asset node), then creative_edit_image with
`connect_from` = that node and a prompt like:
"Re-photograph this exact scene from a {azimuth}, {elevation}, {distance}. Keep the same place, objects, lighting, colours,
time of day and art style; only the camera moves. No new people, no text."
Other models do not follow angles as precisely as Qwen's LoRA — check every result and redo once at most.
Costs ElevenLabs credits like an image (~95–190): estimate before several.

## Rules for Chronos Galaxy
- Only for our own AI stills, our 3D frames or props — never to make new angles of real people's photos or to invent a face
  of a real person (no lookalikes); keep the "AI illustration" label on every result.
- Use 2–3 angles of one key still to give a scene coverage (wide → close-up → reverse) instead of generating new stills.

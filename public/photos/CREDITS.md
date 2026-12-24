Photos of Jensen Huang at Stanford, 30 April 2026, by Anders Eidesvik, via Wikimedia Commons.
Licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Resized and cropped.

- close.jpg  — File:Jensen huang stanford 2026-04-30 010.jpg
- talk.jpg   — File:Jensen huang stanford 2026-04-30 005.jpg
- seated.jpg — File:Jensen huang stanford 2026-04-30 011.jpg

## Apollo 8 (`public/apollo8/photos/`)

All NASA photographs, public domain (works of the US federal government), via Wikimedia Commons. Shown as depth-parallax
"3D photo" clips (`scripts/parallax.py`, MiDaS small depth model) in `public/apollo8/3d/p-*.mp4`; credit kept on screen.

- earthrise.jpg — File:NASA-Apollo8-Dec24-Earthrise.jpg (Bill Anders, 24 Dec 1968)
- crew.jpg      — File:Apollo 8 Crewmembers - 46334205322.jpg
- launch.jpg    — File:Apollo 8 launch.jpg
- pad.jpg       — File:Apollo 8 on the pad at twilight.jpg
- control.jpg   — File:Cliff Charlesworth at his console during the Apollo 8 lunar mission, 21. December 1968.jpg
- reentry.jpg   — File:Apollo 8 reentry photograph (S69-15592).jpg

AI illustrations (ElevenLabs, labelled on screen): `public/apollo8/ai/` tv (TV screen replaced with a grainy crop of the
real Earthrise lunar horizon), control, tortoise. 3D shots: `scripts/apollo8_3d/shots.cpp`.

## JFK — FINAL HOURS #12 (`public/jfk/photos/`)
- `portrait.jpg` — John F. Kennedy, White House color photo portrait, Cecil Stoughton (White House), public domain (US federal work). Wikimedia Commons: File:John F. Kennedy, White House color photo portrait.jpg
- `limo.jpg` — the Kennedys in the Dallas motorcade, 22 Nov 1963, Walt Cisco / Dallas Morning News, public domain on Wikimedia Commons (File:JFK limousine.png).
- `oswald.jpg` / `oswald-front.jpg` — Dallas Police booking photo, 23 Nov 1963, public domain on Wikimedia Commons (File:Lee Harvey Oswald arrest card 1963.jpg).
- `depository.jpg` / `depository-crop.jpg` — Warren Commission Exhibit 360, Texas School Book Depository from Houston Street, public domain (US federal work). Commons: File:Texas School Book Depository from Houston Street, CE360.jpg
- `oath.jpg` / `oath-crop.jpg` — Lyndon B. Johnson taking the oath of office aboard Air Force One, 22 Nov 1963, Cecil Stoughton (White House), public domain.
- 3D shots (`public/jfk/3d/A|B|C.mp4`) are our own code renders (`scripts/jfk3d/shots.cpp`), labelled "3D ILLUSTRATION"; the building is generic, not a model of the real one. Zapruder film and photos of the shooting are not used.

## Hitler 1933 — FINAL HOURS #13 (`public/hitler/`)
- `photos/potsdam.jpg` (+ crops `potsdam-h/-hb/-shake.jpg`): "Tag von Potsdam, Adolf Hitler, Paul v. Hindenburg", 21 March 1933,
  Bundesarchiv, Bild 183-S38324 / Theo Eisenhart, CC BY-SA 3.0 DE (Wikimedia Commons). Credit shown on screen and on the cover.
- `photos/portrait.jpg` (cover only): "Hitler portrait crop.jpg", from Bundesarchiv, Bild 183-H1216-0500-002, CC BY-SA 3.0 DE
  (Wikimedia Commons); cropped to head and collar so the armband and badges (party symbols) are not shown.
- `photos/fire.jpg` (+ crop `fire-v.jpg`): "Reichstagsbrand.jpg", the Reichstag fire, 27 Feb 1933, Wikimedia Commons, listed as
  public domain (credit "public domain" shown on screen). The Commons file page could not be re-checked in this session
  (HTTP 429 rate limit) — confirm the licence tag before reusing the photo elsewhere.
- No swastikas, party flags, armbands or emblems appear anywhere (photos and AI stills checked frame by frame).
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION"): `ai/` beerhall, cell, queue, opera
  (also as depth-parallax clips `3d/p-*.mp4`, `scripts/parallax.py`).
- 3D shots `3d/A.mp4` (a generic domed parliament burning at night) and `3d/B.mp4` (an opera-house hall, one figure standing)
  are our own code renders (`scripts/hitler3d/shots.cpp`), labelled "3D ILLUSTRATION"; no real building is modelled.
- CTA still: a frame from our own Hiroshima Short (`videos/hiroshima-final.mp4`).

## Andes 1972 — SURVIVED #5 (`public/andes/`)
- No photos of the survivors or the dead are used: the survivors are alive and the 1972 photos are not freely licensed;
  people appear only as small figures from behind or far away. Nothing of the dead is shown.
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION" on screen): `public/andes/ai/`
  cabin, water, radio, river, rock (also as depth-parallax clips `public/andes/3d/p-*.mp4`, `scripts/parallax.py`).
- 3D shots (`public/andes/3d/A–E.mp4`) are our own code renders (`scripts/andes3d/shots.cpp`), labelled "3D ILLUSTRATION";
  the plane, wreck and helicopter are generic and unmarked, the mountains are procedural.
- CTA still: a frame from our own Shackleton Short (`videos/shackleton-final.mp4`).

## Stalin 1953 — FINAL HOURS #14 (`public/stalin/`)
- `photos/portrait.jpg` (frame 1, cover, depth-parallax `3d/p-portrait.mp4`): cropped from "Marshal Stalin and President
  Roosevelt in conference" (Yalta, Feb 1945), AP wire photo from an original U.S. Army Signal Corps photo; Library of Congress
  Prints & Photographs, LC-USZ62-113220, item 95508667 (https://www.loc.gov/item/95508667/), rights: "No known restrictions on
  publication". Credit shown on screen and on the cover.
- No photo of Beria or the other leaders is used (the LOC copies are AP/NYWT&S with "publication may be restricted"; Wikimedia
  Commons was rate-limiting, HTTP 429). Stalin is never shown ill, dying or dead.
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION"): `ai/` guards, table, doctor, package,
  watch, crowd (also as depth-parallax clips `3d/p-*.mp4`, `scripts/parallax.py`); checked: no text, flags or emblems in focus.
- 3D shots `3d/A|B|C.mp4` (a generic country house in a snowy forest, a corridor to a closed door, a generic red brick
  fortress wall) are our own code renders (`scripts/stalin3d/shots.cpp`), labelled "3D ILLUSTRATION"; no real building is modelled.
- CTA still: a frame from our own Hitler Short (`videos/hitler-final.mp4`).

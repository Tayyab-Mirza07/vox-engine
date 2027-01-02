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

## Lincoln 1865 — FINAL HOURS #15 (`public/lincoln/`)
All photos: Library of Congress Prints & Photographs, rights "No known restrictions on publication"; credits shown on screen.
Each is used as an "alive" clip (`3d/a-*.mp4`, `scripts/alive.py`: depth parallax + relighting, labelled with the photo credit).
- `photos/lincoln.jpg` (frame 1, cover): Alexander Gardner, "Abraham Lincoln, Pres't U.S.", 1865, LC-DIG-ppmsca-19217, item 2008680385.
- `photos/lincoln63.jpg`: Alexander Gardner, 8 Nov 1863, item scsm000972.
- `photos/theatre.jpg`: "Ford's Theatre as it was in April 1865", stereograph, LC-DIG-stereo-1s53426, item 2024722981.
- `photos/box.jpg`: the President's box at Ford's Theatre, April 1865, LC-DIG-cwpb-02961, item 2018671198.
- `photos/booth.jpg`: John Wilkes Booth, Alexander Gardner c. 1865, LC-DIG-ppmsca-19233, item 2008680389.
- `photos/poster.jpg`: War Department $100,000 reward poster, April 1865, LC-USZC4-5341, item 96521960.
- `photos/edwin.jpg`: Edwin Booth, T. R. Burnham c. 1865, LC-DIG-ppmsca-49711, item 2016652136.
- `photos/robert.jpg`: Robert Todd Lincoln, Brady studio c. 1865, LC-DIG-ppmsca-19229, item 2008680396.
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION"): `ai/` ship (the dream), saloon, room,
  barn, train (also as alive clips); checked: no text, flags or readable signs, no real person's likeness.
- 3D shots `3d/A|B.mp4` (gaslit passage with the empty chair, an 1860s theatre with plain unstarred bunting) are our own code
  renders (`scripts/lincoln3d/shots.cpp`), labelled "3D ILLUSTRATION". The shooting and the wound are never shown.
- CTA still: a frame from our own JFK Short (`videos/jfk-final.mp4`).

## Napoleon 1815 — ESCAPED (`public/napoleon/`)
All real images are public domain; credits shown on screen. Each is used as an "alive" clip (`3d/a-*.mp4`, `scripts/alive.py`).
- `photos/david.jpg`, `photos/david-face.jpg` (frame 1, cover): Jacques-Louis David, "The Emperor Napoleon in His Study at the
  Tuileries", 1812, National Gallery of Art, Washington (Samuel H. Kress Collection), PD, via Wikimedia Commons.
- `photos/elba.jpg`, `photos/elba-close.jpg`: "Napoleon's return from the Island of Elba, March 7th 1815", engraving by
  J. Sanders after Charles de Steuben, c. 1875, Library of Congress item 2009633691, "No known restrictions on publication".
- `photos/ney.jpg`: portrait of Marshal Michel Ney (Commons File:Marechal_Ney.jpg), PD (19th-century painting).
- `photos/waterloo.jpg`: Clément-Auguste Andrieux, "La bataille de Waterloo", 1852, PD, via Wikimedia Commons (crop).
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION"): `ai/` study, harbour, helena (EMPTY
  painted plates, the `horror-story-studio` test: no people; the bicorne shadow on the study wall is drawn in code), alps
  (a column of soldiers seen from far behind, no faces), palace (a carriage leaving in rain, figures from behind). No text,
  flags or real person's likeness.
- 3D shot `3d/A.mp4` (an unmarked brig leaving a moonlit island harbour) is our own code render (`scripts/napoleon3d/shots.cpp`),
  labelled "3D ILLUSTRATION".
- CTA still: a frame from our own Alcatraz Short (same still as `public/alcatraz2/cta/alcatraz.jpg`).

## Princess Diana 1997 — FINAL HOURS #16 (`public/diana/`)
- `photos/d1997.jpg` (frame 1, cover, alive clips `3d/a-diana.mp4`, `3d/a-face.mp4`): Diana, Princess of Wales, 1997, photo by
  John Mathew Smith (celebrity-photos.com), CC BY-SA 2.0, via Wikimedia Commons (File:Diana,_Princess_of_Wales_1997_(2).jpg).
  Credit shown on screen and on the cover.
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION · EMPTY SCENE"): `ai/` yacht, jet (with parked,
  unmanned motorbikes), suite (an empty dinner table), hospital (an empty corridor), castle (Highlands at night). All EMPTY plates:
  no people, no text, no likeness of a real person.
- 3D shots `3d/A–D.mp4` (hotel back door + unbadged car, river road, the underpass pillars — no car, no crash —, palace gates with
  flowers and candles) are our own code renders (`scripts/diana3d/shots.cpp`), labelled "3D ILLUSTRATION".
- No photos of Dodi Fayed, Henri Paul, Trevor Rees-Jones or the princes. CTA still: our own JFK cover (`videos/jfk-thumbnail.png`).

## Elvis Presley 1977 — FINAL HOURS #17 (`public/elvis/`)
- `photos/e1957.jpg` (frame 1, cover, alive clip `3d/a-1957.mp4`): Elvis Presley in a publicity photo for *Jailhouse Rock*
  (MGM, 1957), public domain (published without a copyright notice), via Wikimedia Commons
  (File:Elvis_Presley_promoting_Jailhouse_Rock.jpg). Credit shown on screen and on the cover.
- `photos/nixon1970.jpg` (alive clip `3d/a-nixon.mp4`): Elvis Presley meets President Richard Nixon in the Oval Office,
  21 Dec 1970, photo by Ollie Atkins, White House Photo Office (National Archives), public domain (US federal work), via
  Wikimedia Commons (File:Elvis-nixon.jpg).
- AI illustrations (ElevenLabs gpt-image-2.5-sunburst, labelled "AI ILLUSTRATION · EMPTY SCENE"): `ai/` court (empty racquetball
  court, racquets on the floor), hall (empty upstairs hallway, a book on a chair), hospital (empty corridor), gates (closed iron
  gates with flowers and candles), arena (empty concert arena, one spotlight). All EMPTY plates: no people, no likeness of Elvis.
- 3D shots `3d/A.mp4`, `B.mp4`, `D.mp4` (a generic white-columned mansion at night — not Graceland's exact facade —, a grand piano
  under one hanging lamp, a night garden with a fountain and candles — no graves —) are our own code renders
  (`scripts/elvis3d/shots.cpp`), labelled "3D ILLUSTRATION". The concert ticket is drawn in code (generic, no real ticket design).
- No photos of Ginger Alden or Lisa Marie Presley; the men arrested at the cemetery are not named. CTA still: our own Diana cover
  (`videos/diana-thumbnail.png`).

## Hindi horror short #1 — "कुएँ वाली आवाज़" (`public/kuan/`, FICTION, separate horror channel)
- Original fictional story. All pictures are AI illustrations (ElevenLabs gpt-image-2.5-sunburst) of fictional characters and
  places: `ai/` well, dadi, raju, door, down, ghost; animated with `scripts/alive.py` (`3d/a-*.mp4`). No real person or place.
- Voice: ElevenLabs library voice "Shardul K - Deep Horror Storyteller". Sound effects: earshot `ku-*`; drone bed made in ffmpeg.

**Update (Dec 2026):** the picture is now one code-built Blender film (`scripts/kuan3d/`, our own models, no AI images); the stills in
`public/kuan/ai/` and `a-*.mp4` belong to the first cut and are no longer used in the video.

## The night before Challenger — FINAL HOURS #18 (`public/challenger/`)
- `photos/{launch,explosion,cabin,smoke,crew,fog}.jpg` — NASA, public domain, via Wikimedia Commons (STS-51-L.jpg, Challenger explosion.jpg,
  Challenger breakup cabin.jpg, STS-51-L grey smoke on SRB.jpg, Challenger flight 51-l crew.jpg, Space Shuttle Challenger moving through fog.jpg [1982 rollout]).
- `3d/` — our own Blender models (`scripts/challenger3d/film.py`, faceless figures) and `scripts/alive.py` photo clips. No AI images.
- Voice: ElevenLabs "Justin Time". Music re-used from the Apollo 8 Short. Effects: shared set + earshot `ch-switch`, `ch-under`.

## FINAL HOURS #19 — Bunker (Stalin hid the proof of Hitler's death)
- Joseph Stalin, Yalta, February 1945: crop of the U.S. Army Signal Corps photo, Library of Congress, no known restrictions (same source as the Stalin episode).
- Adolf Hitler, portrait: Bundesarchiv, Bild 183-H1216-0500-002 / CC BY-SA 3.0 DE (cropped above the badges, same source as the Hitler episode).
- Both are shown toned and with a slow camera move (`scripts/alive.py`). All other scenes are our own 3D illustrations (`scripts/bunker3d/film.py`); the dental chart is an illustration, not a medical record.

## FINAL HOURS #20 — Rommel (`public/rommel/`)
- Erwin Rommel, portrait: Bundesarchiv, Bild 146-1977-018-13A / CC BY-SA 3.0 DE, via Wikimedia Commons. Cropped at the collar (no badges or medals), dust spots
  retouched, toned, slow camera move (`scripts/alive.py`); also used on the drawn newspaper, the hero poster and the cover.
- Adolf Hitler, portrait: Bundesarchiv, Bild 183-H1216-0500-002 / CC BY-SA 3.0 DE (cropped above the badges, same source as the Hitler episode).
- Everything else is our own 3D illustration (`scripts/rommel3d/film.py`: faceless figures, no emblems). The newspaper, the list of suspects and the medical
  report are drawings, not real documents. The death is not shown. CTA still: our own Bunker cover.
- Voice: ElevenLabs "Justin Time". Music re-used from the Stalin Short. Effects: shared set + `rm-*` (made with earshot and ffmpeg).

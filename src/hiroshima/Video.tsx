import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Air, AllClear, BothCities, Dome, Drop, Emperor, Ending, Firestorm, Hook, Kokura, Nobel, SceneProps, Scout, Silent, Spared, Targets, Tinian, TitleCard, Toll, Truman} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Spared, Tinian, Targets, Scout, AllClear, Drop, Air, Firestorm, Toll, Silent, Truman, Kokura, BothCities, Emperor, Dome, Nobel, Ending];
const NIGHT = new Set([0, 3]);
const CHAPTER = ['FINAL HOURS', 'FINAL HOURS', 'THE CHOSEN CITY', 'TINIAN', 'THE TARGETS', 'THE SCOUT', 'ALL-CLEAR', 'THE DROP', 'THE BLAST', 'THE FIRES', 'THE TOLL', 'SILENCE', 'THE NEWS', 'THE SECOND BOMB', 'BOTH CITIES', 'SURRENDER', 'THE DOME', 'THE SURVIVORS', 'NEXT FILE'];
/** Clock HUD: Hiroshima time on 6 Aug 1945, dates after. */
const CLOCK = ['6 AUG · 8:15 AM', '1945', '1945', '6 AUG · 2:45 AM', '6 AUG 1945', '6 AUG · 7:09 AM', '6 AUG · 7:31 AM', '6 AUG · 8:15 AM', '6 AUG · 8:16 AM', '6 AUG · 8:30 AM', '6 AUG 1945', '6 AUG · EVENING', '6–7 AUG', '9 AUG 1945', '6–9 AUG', '15 AUG 1945', 'TODAY', '2024', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 8, 10, 14]);
const WIPE = [INK, OVER, RED, HI];

const BEATS = (beatData.beats as number[]).map((t) => Math.round(t * 30));
const nearestBeat = (fr: number) => BEATS.reduce((a, b) => (Math.abs(b - fr) < Math.abs(a - fr) ? b : a), BEATS[0]);
const VSTART = SCENES.map((_, i) => (i === 0 ? 0 : (() => {
  const b = nearestBeat(T.sceneStart(i));
  return Math.abs(b - T.sceneStart(i)) <= 9 ? b : T.sceneStart(i);
})()));
const VEND = (i: number) => (i === SCENES.length - 1 ? T.totalFrames : VSTART[i + 1]);
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SCENES.length && frame >= VSTART[i + 1]) i++;
  return i;
};
const at = (scene: number, c: (q: Cues) => number) => T.sceneStart(scene) + c(T.cues(scene));

type Fx = {scene: number; at: (c: Cues) => number; file: string; vol: number; until?: (c: Cues) => number; shake?: number};
const SFX: Fx[] = [
  {scene: 0, at: () => 0, file: 'lk-drone', vol: 0.35},
  {scene: 0, at: () => 0, file: 'clock', vol: 0.25, until: (c) => c.w('plane')},
  {scene: 0, at: (c) => c.w('plane'), file: 'jet', vol: 0.3},
  {scene: 0, at: (c) => c.w('bomb'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 0, at: (c) => c.w('gone'), file: 'lk-blast', vol: 0.6, shake: 14},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: (c) => c.w('final'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 1, at: (c) => c.w('question'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 2, at: (c) => c.w('accident'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 2, at: (c) => c.w('untouched'), file: 'impact', vol: 0.55, shake: 10},
  {scene: 3, at: () => 0, file: 'lk-wind', vol: 0.2, until: (c) => c.dur},
  {scene: 3, at: (c) => c.w('takes'), file: 'jet', vol: 0.45},
  {scene: 3, at: (c) => c.w('Enola'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 4, at: (c) => c.w('Two'), file: 'pop', vol: 0.45},
  {scene: 4, at: (c) => c.w('Two') + 8, file: 'pop', vol: 0.4},
  {scene: 4, at: (c) => c.w('weather'), file: 'thunder', vol: 0.35, shake: 6},
  {scene: 5, at: () => 0, file: 'siren', vol: 0.22, until: (c) => c.w('scout')},
  {scene: 5, at: (c) => c.w('circles'), file: 'jet', vol: 0.3},
  {scene: 5, at: (c) => c.w('message'), file: 'lk-static', vol: 0.35, until: (c) => c.w('message') + 20},
  {scene: 5, at: (c) => c.w('message'), file: 'type', vol: 0.3, until: (c) => c.dur},
  {scene: 6, at: (c) => c.w('all-clear'), file: 'siren', vol: 0.15, until: (c) => c.w('People')},
  ...[0, 14, 28, 42, 56, 70].map((k) => ({scene: 6, at: (c: Cues) => c.w('People') + k, file: 'lk-steps', vol: 0.35})),
  {scene: 6, at: (c) => c.w('Monday'), file: 'chime', vol: 0.25},
  {scene: 7, at: () => 0, file: 'jet', vol: 0.35},
  {scene: 7, at: (c) => c.w('doors'), file: 'lk-zip', vol: 0.4},
  {scene: 7, at: (c) => c.w('target'), file: 'swipe', vol: 0.4},
  {scene: 7, at: (c) => c.w('falls'), file: 'clock', vol: 0.4, until: (c) => c.dur},
  {scene: 7, at: (c) => c.w('falls'), file: 'heartbeat', vol: 0.3, until: (c) => c.dur},
  {scene: 8, at: (c) => c.w('explodes'), file: 'lk-blast', vol: 0.75, shake: 18},
  {scene: 8, at: (c) => c.w('flash'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 9, at: () => 0, file: 'lk-wind', vol: 0.3, until: (c) => c.w('Fires')},
  {scene: 9, at: (c) => c.w('Fires'), file: 'lk-fire', vol: 0.25, until: (c) => c.w('rain')},
  {scene: 9, at: (c) => c.w('rain'), file: 'lk-rain', vol: 0.25, until: (c) => c.dur},
  {scene: 10, at: (c) => c.w('70,000'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 10, at: (c) => c.w('end'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 11, at: () => 4, file: 'lk-static', vol: 0.3, until: (c) => c.w('Sixteen')},
  {scene: 11, at: () => 4, file: 'type', vol: 0.25, until: () => 60},
  {scene: 11, at: (c) => c.w('Sixteen'), file: 'whoosh', vol: 0.4},
  {scene: 12, at: () => 4, file: 'type', vol: 0.25, until: () => 34},
  {scene: 12, at: (c) => c.w('surrender'), file: 'impact', vol: 0.7, shake: 12},
  {scene: 13, at: (c) => c.w('Clouds'), file: 'wind', vol: 0.3, until: (c) => c.w('Nagasaki')},
  {scene: 13, at: (c) => c.w('Nagasaki'), file: 'whoosh2', vol: 0.45},
  {scene: 14, at: (c) => c.w('Tsutomu'), file: 'pop', vol: 0.4},
  {scene: 14, at: (c) => c.w('home'), file: 'whoosh2', vol: 0.4},
  {scene: 14, at: (c) => c.w('survived'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 15, at: (c) => c.w('radio'), file: 'lk-static', vol: 0.3, until: (c) => c.w('over')},
  {scene: 15, at: (c) => c.w('over'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 16, at: (c) => c.w('forgets') - 20, file: 'chime', vol: 0.25},
  {scene: 17, at: (c) => c.w('Nobel'), file: 'chime', vol: 0.35},
  {scene: 17, at: (c) => c.w('stories'), file: 'pop', vol: 0.35},
  {scene: 18, at: (c) => c.w('below'), file: 'pop', vol: 0.4},
  {scene: 18, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 18, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.95, 0.95, 1.0, 0.85, 1.05, 1.1, 1.0, 0.7, 0.9, 0.95, 0.95, 1.0, 0.9, 0.85, 0.9, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('gone')), at(2, (c) => c.w('untouched')), at(8, (c) => c.w('explodes')), at(10, (c) => c.w('70,000')), at(14, (c) => c.w('survived'))];
const MIXER = createMix(T.lines, T.totalFrames, {dips: DIPS, intensity, musicGain: 0.85, musicUnderVoice: 0.65});
const SHAKES = SFX.filter((x) => x.shake).map((x) => ({frame: T.sceneStart(x.scene) + Math.max(0, x.at(T.cues(x.scene))), amp: x.shake as number}));


/** 2D camera over the page: slow push-in per scene, a small beat pulse, quadratic-decay shake on stamps. */
const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const g = useCurrentFrame();
  const i = sceneAt(g);
  const push = 1 + 0.05 * Math.min(1, (g - VSTART[i]) / Math.max(1, VEND(i) - VSTART[i]));
  const last = BEATS.filter((b) => b <= g).pop() ?? -100;
  const pulse = 0.006 * Math.exp(-(g - last) / 4);
  let sx = 0;
  let sy = 0;
  for (const s of SHAKES) {
    const d = g - s.frame;
    if (d < 0 || d > 14) continue;
    const a = s.amp * (1 - d / 14) ** 2;
    sx += Math.sin(d * 2.7 + s.frame) * a;
    sy += Math.cos(d * 3.1 + s.frame) * a;
  }
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${push + pulse})`}}>{children}</AbsoluteFill>;
};

const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {VSTART.map((s, i) => (i === 0 || HARD.has(i) ? null : <DotWipe key={i} t={frame - s} color={WIPE[i % WIPE.length]} />))}
    </>
  );
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="FINAL HOURS #10" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Hiroshima: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{background: INK}}>
      <Camera>
        {SCENES.map((Scene, i) => {
          const start = VSTART[i];
          const off = T.sceneStart(i) - start;
          const c = T.cues(i);
          const cue: Cues = {...c, dur: VEND(i) - start, s: (n: number) => c.s(n) + off, e: (n: number) => c.e(n) + off, w: (m: string, nth?: number) => c.w(m, nth) + off};
          return (
            <Sequence key={i} from={start} durationInFrames={VEND(i) - start}>
              <Scene cue={cue} beat={(fr) => fr} />
            </Sequence>
          );
        })}
      </Camera>
      <Wipes />
      <HudLayer />
      <CaptionBar lines={T.lines} />
      <ProgressBar total={T.totalFrames} color={RED} />
      {play('fx')
        ? VSTART.map((s, i) => (i === 0 ? null : (
            <Sequence key={`cut${i}`} from={Math.max(0, s - 6)} durationInFrames={40}>
              <Audio src={staticFile(`sfx/${HARD.has(i) ? 'hit' : 'whoosh2'}.wav`)} volume={(fr) => MIXER.fx(HARD.has(i) ? 0.5 : 0.3, s - 6 + fr)} />
            </Sequence>
          )))
        : null}
      {play('voice')
        ? T.lines.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SFX.map((x, k) => {
            const c = T.cues(x.scene);
            const from = T.sceneStart(x.scene) + Math.max(0, x.at(c));
            return (
              <Sequence key={`sfx${k}`} from={from} durationInFrames={x.until ? Math.max(1, T.sceneStart(x.scene) + x.until(c) - from) : undefined}>
                <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, from + fr)} />
              </Sequence>
            );
          })
        : null}
      {play('music') ? <Audio src={staticFile('hiroshima/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

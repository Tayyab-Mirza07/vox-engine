import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Aftermath, Blast, Boarding, Bomb, Charged, Clearance, Crater, Doubt, Ending, Hook, Lives, Malta, Release, Scene800, Search, SceneProps, Takeoff, Timer, TitleCard, Town, Trial} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Boarding, Takeoff, Bomb, Clearance, Blast, Town, Crater, Lives, Scene800, Search, Timer, Malta, Charged, Trial, Release, Doubt, Aftermath, Ending];
const NIGHT = new Set([0, 3, 5, 6]);
const CHAPTER = ['FINAL HOURS', 'FINAL HOURS', 'HEATHROW', 'TAKEOFF', 'THE BOMB', 'OVER SCOTLAND', 'THE BLAST', 'LOCKERBIE', 'THE CRATER', 'THE TOLL', 'THE CRIME SCENE', 'THE SEARCH', 'THE CLUE', 'THE TRAIL', 'THE CHARGES', 'THE TRIAL', 'RELEASED', 'THE DOUBTS', 'AFTERMATH', 'NEXT FILE'];
/** Clock HUD: UK time on 21 Dec 1988, dates after. */
const CLOCK = ['21 DEC · 7:02 PM', '1988', '21 DEC · 6 PM', '21 DEC · 6:25 PM', '21 DEC · 6:25 PM', '21 DEC · 7:02 PM', '21 DEC · 7:02:50 PM', '21 DEC · 7:03 PM', '21 DEC · 7:03 PM', '21 DEC 1988', '1988–1990', '1988–1990', '1990', '1989', '1991–1999', '2000–2001', '2009 · 2012', '2021', '2003 · 2022', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 6, 9, 15]);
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
  {scene: 0, at: () => 0, file: 'lk-wind', vol: 0.3, until: (c) => c.w('tears')},
  {scene: 0, at: () => 0, file: 'lk-drone', vol: 0.35},
  {scene: 0, at: (c) => c.w('Thirty'), file: 'clock', vol: 0.25, until: (c) => c.w('bomb')},
  {scene: 0, at: (c) => c.w('bomb'), file: 'impact', vol: 0.7, shake: 12},
  {scene: 0, at: (c) => c.w('tears'), file: 'lk-blast', vol: 0.55, shake: 10},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: (c) => c.w('final'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 2, at: (c) => c.w('243'), file: 'pop', vol: 0.45},
  {scene: 2, at: (c) => c.w('Students'), file: 'pop', vol: 0.35},
  {scene: 2, at: (c) => c.w('Families'), file: 'pop', vol: 0.35},
  {scene: 2, at: (c) => c.w('Holiday'), file: 'pop', vol: 0.35},
  {scene: 3, at: () => 0, file: 'jet', vol: 0.35},
  {scene: 3, at: (c) => c.w('forward'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 3, at: (c) => c.w('suitcase'), file: 'swipe', vol: 0.4},
  {scene: 4, at: (c) => c.w('radio') - 8, file: 'lk-zip', vol: 0.55},
  {scene: 4, at: (c) => c.w('that'), file: 'heartbeat', vol: 0.3, until: (c) => c.dur},
  {scene: 4, at: (c) => c.w('timer'), file: 'clock', vol: 0.35, until: (c) => c.dur},
  {scene: 5, at: () => 0, file: 'lk-wind', vol: 0.25, until: (c) => c.w('Air')},
  {scene: 5, at: (c) => c.w('Air'), file: 'lk-static', vol: 0.4, until: (c) => c.w('never')},
  {scene: 5, at: (c) => c.w('Air'), file: 'type', vol: 0.25, until: (c) => c.w('Air') + 30},
  {scene: 5, at: (c) => c.w('never'), file: 'impact', vol: 0.75, shake: 12},
  {scene: 6, at: () => 0, file: 'clock', vol: 0.3, until: (c) => c.w('goes')},
  {scene: 6, at: (c) => c.w('goes'), file: 'lk-blast', vol: 0.8, shake: 18},
  {scene: 6, at: (c) => c.w('nose'), file: 'lk-wind', vol: 0.35, until: (c) => c.dur},
  {scene: 7, at: (c) => c.w('wing'), file: 'whoosh2', vol: 0.45},
  {scene: 7, at: (c) => c.w('Sherwood') + 10, file: 'impact', vol: 0.75, shake: 14},
  {scene: 7, at: (c) => c.w('Sherwood') + 10, file: 'lk-fire', vol: 0.18, until: (c) => c.dur},
  {scene: 8, at: () => 0, file: 'lk-fire', vol: 0.15, until: (c) => c.w('Earthquake')},
  {scene: 8, at: (c) => c.w('150'), file: 'swipe', vol: 0.4},
  {scene: 8, at: (c) => c.w('impact'), file: 'thunder', vol: 0.45, shake: 10},
  {scene: 9, at: (c) => c.w('Eleven'), file: 'chime', vol: 0.25},
  {scene: 9, at: (c) => c.w('270'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 10, at: (c) => c.w('clue'), file: 'whoosh', vol: 0.4},
  {scene: 10, at: (c) => c.w('fingernail'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 11, at: () => 0, file: 'lk-rain', vol: 0.18, until: (c) => c.dur},
  ...[0, 14, 28, 42, 56, 70, 84, 98].map((k) => ({scene: 11, at: (c: Cues) => c.w('search') + k, file: 'lk-steps', vol: 0.4})),
  {scene: 11, at: (c) => c.w('shirt'), file: 'pop', vol: 0.45},
  {scene: 12, at: (c) => c.w('Swiss'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('Libya'), file: 'impact', vol: 0.75, shake: 12},
  {scene: 13, at: (c) => c.w('Malta'), file: 'whoosh2', vol: 0.4},
  {scene: 13, at: (c) => c.w('shopkeeper'), file: 'pop', vol: 0.4},
  {scene: 14, at: (c) => c.w('charged'), file: 'hit', vol: 0.6, shake: 8},
  {scene: 14, at: (c) => c.w('1999'), file: 'swipe', vol: 0.4},
  {scene: 15, at: (c) => c.w('Netherlands'), file: 'whoosh', vol: 0.35},
  {scene: 15, at: (c) => c.w('guilty'), file: 'lk-gavel', vol: 0.8, shake: 10},
  {scene: 15, at: (c) => c.w('other'), file: 'pop', vol: 0.35},
  {scene: 16, at: (c) => c.w('cancer'), file: 'heartbeat', vol: 0.3, until: (c) => c.w('flew')},
  {scene: 16, at: (c) => c.w('flew'), file: 'jet', vol: 0.3},
  {scene: 16, at: (c) => c.w('lived'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 17, at: (c) => c.w('doubt'), file: 'riser', vol: 0.25, until: (c) => c.w('upheld')},
  {scene: 17, at: (c) => c.w('upheld'), file: 'lk-gavel', vol: 0.75, shake: 10},
  {scene: 18, at: (c) => c.w('responsibility'), file: 'chime', vol: 0.3},
  {scene: 18, at: (c) => c.w('2022'), file: 'swipe', vol: 0.4},
  {scene: 19, at: (c) => c.w('below'), file: 'pop', vol: 0.4},
  {scene: 19, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 19, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.95, 1.0, 1.0, 1.1, 1.0, 0.95, 0.7, 0.9, 0.9, 0.95, 0.9, 0.9, 1.0, 0.95, 0.9, 0.85, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('bomb')), at(5, (c) => c.w('never')), at(6, (c) => c.w('goes')), at(9, (c) => c.w('270')), at(15, (c) => c.w('guilty'))];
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
  return <Hud caseNo="FINAL HOURS #9" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Lockerbie: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('lockerbie/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

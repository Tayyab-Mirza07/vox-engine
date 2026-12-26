import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Ending, Garage, Grad, Hook, Mistakes, Morning, NoBodies, NoSigns, Parties, Porch, Purses, SceneProps, Tape, Tips, TitleCard, Today, TwoAM, Walk} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Grad, Parties, TwoAM, Morning, Purses, Porch, Mistakes, Walk, Tape, NoSigns, Tips, Garage, NoBodies, Today, Ending];
const NIGHT = new Set([0, 4, 8, 14]);
const CHAPTER = ['THE CASE', 'THE CASE', 'JUNE 6', 'JUNE 6', '2:00 AM', 'JUNE 7', 'EXHIBIT 1', 'EXHIBIT 2', 'JUNE 7', 'THE SCENE', 'EXHIBIT 3', 'FINDINGS', 'SUSPECTS', '2007', 'MISSING', 'TODAY', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 8, 14]);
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
  {scene: 0, at: () => 0, file: 'impact', vol: 0.55, shake: 10},
  {scene: 0, at: () => 6, file: 'pop', vol: 0.3},
  {scene: 0, at: (c) => c.w('gone'), file: 'hit', vol: 0.7, shake: 16},
  {scene: 0, at: (c) => c.w('purses'), file: 'whoosh2', vol: 0.4},
  {scene: 0, at: (c) => c.w('cars'), file: 'impact', vol: 0.75, shake: 14},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: (c) => Math.max(24, c.w('Three') + 6), file: 'impact', vol: 0.85, shake: 20},
  {scene: 2, at: () => 2, file: 'pop', vol: 0.35},
  {scene: 2, at: (c) => c.w('Springfield'), file: 'swipe', vol: 0.4},
  {scene: 2, at: (c) => c.w('graduate'), file: 'chime', vol: 0.3},
  {scene: 2, at: (c) => c.w('eighteen'), file: 'pop', vol: 0.4},
  {scene: 3, at: () => 8, file: 'pop', vol: 0.35},
  {scene: 3, at: () => 18, file: 'pop', vol: 0.35},
  {scene: 3, at: () => 28, file: 'pop', vol: 0.35},
  {scene: 3, at: (c) => c.w('water'), file: 'chime', vol: 0.3},
  {scene: 4, at: () => 0, file: 'clock', vol: 0.3, until: (c) => c.w('drive')},
  {scene: 4, at: (c) => c.w('drive'), file: 'whoosh', vol: 0.45},
  {scene: 4, at: (c) => c.w('bed') + 6, file: 'hit', vol: 0.35},
  {scene: 5, at: (c) => c.w('friends'), file: 'pop', vol: 0.35},
  {scene: 5, at: (c) => c.w('unlocked') + 4, file: 'impact', vol: 0.8, shake: 16},
  {scene: 6, at: (c) => c.w('purses'), file: 'pop', vol: 0.4},
  {scene: 6, at: (c) => c.w('money'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('keys'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('cigarettes'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('dog'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 7, at: (c) => c.w('shattered'), file: 'impact', vol: 0.85, shake: 20},
  {scene: 7, at: (c) => c.w('sweeps'), file: 'swipe', vol: 0.35},
  {scene: 8, at: () => 0, file: 'hit', vol: 0.6, shake: 10},
  {scene: 8, at: () => 0, file: 'bed', vol: 0.25, until: (c) => c.dur},
  {scene: 9, at: (c) => c.w('Ten'), file: 'ticks-fast', vol: 0.25, until: (c) => c.w('twenty') + 22},
  {scene: 9, at: (c) => c.w('lost'), file: 'impact', vol: 0.85, shake: 18},
  {scene: 10, at: () => 2, file: 'swipe', vol: 0.4},
  {scene: 10, at: (c) => c.w('Erased'), file: 'impact', vol: 0.9, shake: 20},
  {scene: 11, at: (c) => c.w('forced'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 11, at: (c) => c.w('struggle'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 11, at: (c) => c.w('blood'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 11, at: (c) => c.w('adults'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 12, at: () => 8, file: 'type', vol: 0.3, until: () => 34},
  {scene: 12, at: (c) => c.w('kidnapper'), file: 'whoosh2', vol: 0.4},
  {scene: 12, at: (c) => c.w('charged'), file: 'impact', vol: 0.85, shake: 18},
  {scene: 13, at: () => 2, file: 'swipe', vol: 0.4},
  {scene: 13, at: (c) => c.w('scan'), file: 'riser', vol: 0.25, until: (c) => c.w('shapes')},
  {scene: 13, at: (c) => c.w('shapes'), file: 'impact', vol: 0.9, shake: 20},
  {scene: 14, at: () => 0, file: 'hit', vol: 0.6, shake: 10},
  {scene: 14, at: () => 0, file: 'wind', vol: 0.3, until: (c) => c.dur},
  {scene: 15, at: () => 0, file: 'ticks-fast', vol: 0.25, until: () => 26},
  {scene: 15, at: (c) => c.w('FBI'), file: 'pop', vol: 0.4},
  {scene: 15, at: (c) => c.w('not'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 16, at: (c) => c.w('comments'), file: 'pop', vol: 0.4},
  {scene: 16, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 16, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.95, 0.85, 0.9, 0.9, 1.0, 0.6, 1.0, 0.95, 0.9, 1.0, 1.0, 0.6, 0.9, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('gone')), at(7, (c) => c.w('shattered')), at(10, (c) => c.w('Erased')), at(13, (c) => c.w('shapes')), at(14, () => 0)];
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
  return <Hud caseNo="FILE 92-0607" chapter={CHAPTER[i]} date="JUN 7 1992" night={NIGHT.has(i)} />;
};

export const Springfield: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('springfield/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

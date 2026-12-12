import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Approach, Departure, Ending, Fire, Flame, Gases, Hook, Humanity, Late, Leak, Legacy, Luxury, Paint, Sabotage, SceneProps, Size, Spark, Storms, Survivors, TitleCard} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Size, Luxury, Gases, Departure, Late, Storms, Approach, Flame, Fire, Humanity, Survivors, Sabotage, Paint, Leak, Spark, Legacy, Ending];
const NIGHT = new Set([0, 7, 9, 10, 11, 16]);
const CHAPTER = ['FINAL HOURS', 'FINAL HOURS', 'LZ 129', 'ON BOARD', 'THE GAS', 'DEPARTURE', 'RUNNING LATE', 'THE STORMS', 'LANDING', 'THE FLAME', 'THE FIRE', 'ON THE RECORD', 'THE TOLL', 'THEORY 1', 'THEORY 2', 'THE LEAK', 'THE SPARK', 'THE END', 'NEXT FILE'];
/** Clock HUD: ship's (Itasca) time for the flight, dates after. */
const CLOCK = ['6 MAY · 7:25 PM', '1937', '1937', 'ON BOARD', '1937', '3 MAY · FRANKFURT', '6 MAY · AFTERNOON', '6 MAY · 4–7 PM', '6 MAY · 7:21 PM', '6 MAY · 7:25 PM', '6 MAY · 7:25 PM', '6 MAY · 7:26 PM', '6 MAY 1937', 'INQUIRY 1937', '1997', 'TODAY', 'TODAY', '1937 · 2019', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 9, 12, 13]);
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
  {scene: 0, at: () => 0, file: 'impact', vol: 0.6, shake: 12},
  {scene: 0, at: () => 0, file: 'wind', vol: 0.22, until: (c) => c.w('thirty')},
  {scene: 0, at: (c) => c.w('giant'), file: 'whoosh2', vol: 0.35},
  {scene: 0, at: (c) => c.w('thirty'), file: 'riser', vol: 0.25, until: (c) => c.w('skeleton')},
  {scene: 0, at: (c) => c.w('skeleton'), file: 'impact', vol: 0.85, shake: 16},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: (c) => c.w('final'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 2, at: (c) => c.w('Eight'), file: 'swipe', vol: 0.35},
  {scene: 2, at: (c) => c.w('Titanic'), file: 'swipe', vol: 0.35},
  {scene: 2, at: (c) => c.w('luxury'), file: 'chime', vol: 0.3},
  {scene: 3, at: (c) => c.w('smoking'), file: 'pop', vol: 0.4},
  {scene: 3, at: (c) => c.w('held'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 4, at: () => 0, file: 'pop', vol: 0.4},
  {scene: 4, at: (c) => c.w('helium'), file: 'pop', vol: 0.4},
  {scene: 4, at: (c) => c.w('sell'), file: 'impact', vol: 0.7, shake: 12},
  {scene: 5, at: (c) => c.w('leaves'), file: 'whoosh', vol: 0.45},
  {scene: 5, at: (c) => c.w('Ninety'), file: 'pop', vol: 0.45},
  {scene: 6, at: () => 0, file: 'wind', vol: 0.25, until: (c) => c.w('afternoon')},
  {scene: 6, at: (c) => c.w('due'), file: 'clock', vol: 0.25, until: (c) => c.w('afternoon')},
  {scene: 6, at: (c) => c.w('Manhattan'), file: 'swipe', vol: 0.4},
  {scene: 7, at: (c) => c.w('thunderstorms'), file: 'thunder', vol: 0.45},
  {scene: 7, at: (c) => c.w('thunderstorms'), file: 'rain', vol: 0.22, until: (c) => c.dur},
  {scene: 7, at: (c) => c.w('Remember'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 8, at: (c) => c.w('sharp'), file: 'whoosh2', vol: 0.4},
  {scene: 8, at: (c) => c.w('ropes'), file: 'pop', vol: 0.4},
  {scene: 9, at: () => 0, file: 'heartbeat', vol: 0.35, until: (c) => c.dur},
  {scene: 9, at: (c) => c.w('flame'), file: 'hit', vol: 0.6, shake: 8},
  {scene: 10, at: (c) => c.w('erupts'), file: 'impact', vol: 0.9, shake: 20},
  {scene: 10, at: (c) => c.w('drops'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 11, at: (c) => c.w('recording'), file: 'glitch', vol: 0.25},
  {scene: 11, at: (c) => c.w('burst'), file: 'type', vol: 0.3, until: (c) => c.w('burst') + 25},
  {scene: 12, at: () => 0, file: 'hit', vol: 0.5, shake: 6},
  {scene: 12, at: (c) => c.w('sixty'), file: 'chime', vol: 0.3},
  {scene: 12, at: (c) => c.w('Thirty'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 13, at: () => 0, file: 'hit', vol: 0.55, shake: 8},
  {scene: 13, at: (c) => c.w('sabotage'), file: 'swipe', vol: 0.4},
  {scene: 13, at: (c) => c.w('proof'), file: 'impact', vol: 0.8, shake: 14},
  {scene: 14, at: (c) => c.w('paint'), file: 'swipe', vol: 0.4},
  {scene: 14, at: (c) => c.w('disagree'), file: 'impact', vol: 0.75, shake: 12},
  {scene: 15, at: (c) => c.w('wire'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 15, at: (c) => c.w('leaked'), file: 'whoosh', vol: 0.35},
  {scene: 16, at: () => 0, file: 'thunder', vol: 0.35},
  {scene: 16, at: () => 0, file: 'rain', vol: 0.2, until: (c) => c.dur},
  {scene: 16, at: (c) => c.w('spark'), file: 'glitch', vol: 0.4, shake: 8},
  {scene: 16, at: (c) => c.w('match'), file: 'impact', vol: 0.9, shake: 18},
  {scene: 17, at: (c) => c.w('survivor'), file: 'chime', vol: 0.3},
  {scene: 18, at: (c) => c.w('comments'), file: 'pop', vol: 0.4},
  {scene: 18, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 18, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.9, 0.95, 0.9, 0.9, 1.0, 1.0, 1.0, 1.1, 0.7, 0.8, 0.9, 0.9, 0.95, 1.05, 0.85, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('skeleton')), at(10, (c) => c.w('erupts')), at(11, (c) => c.w('burst')), at(16, (c) => c.w('match'))];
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
  return <Hud caseNo="FINAL HOURS #8" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Hindenburg: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('hindenburg/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

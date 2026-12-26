import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Advert, AllSafe, Boats, Caird, Crossing, Crushed, Ending, Floes, Found, Hook, Landed, NoShip, Rescue, SceneProps, Stromness, TitleCard, Trapped, Who, Worsley} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Who, Trapped, Crushed, Floes, Boats, NoShip, Caird, Worsley, Landed, Crossing, Stromness, Rescue, AllSafe, Advert, Found, Ending];
const NIGHT = new Set([0, 16]);
const CHAPTER = ['SURVIVED', 'SURVIVED', 'WHO', 'TRAPPED', 'CRUSHED', 'THE FLOES', 'THE BOATS', 'ELEPHANT ISLAND', 'THE JAMES CAIRD', 'THE NAVIGATOR', 'SOUTH GEORGIA', 'THE CROSSING', 'STROMNESS', 'THE RESCUE', 'ALL SAFE', 'LEGEND VS TRUTH', 'THE WRECK', 'NEXT FILE'];
/** Date HUD. */
const CLOCK = ['1915', '1914 → 2022', 'AUG 1914', 'JAN 1915', 'NOV 1915', 'APR 1916', 'APR 1916', 'APR 1916', '24 APR 1916', 'APR–MAY 1916', '10 MAY 1916', '19 MAY 1916', '20 MAY 1916', '30 AUG 1916', '30 AUG 1916', 'THE LEGEND', '5 MAR 2022', 'NEXT FILE'];
/** Scenes that start on a hard cut (on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 4, 14, 16]);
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
  {scene: 0, at: () => 0, file: 'lk-wind', vol: 0.3, until: (c) => c.dur},
  {scene: 0, at: () => 2, file: 'impact', vol: 0.55, shake: 10},
  {scene: 0, at: (c) => c.w('28'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 0, at: (c) => c.w('nobody'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 1, at: (c) => c.w('why'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 2, at: (c) => c.w('Endurance'), file: 'pop', vol: 0.4},
  {scene: 2, at: (c) => c.w('plan'), file: 'whoosh2', vol: 0.4},
  {scene: 3, at: (c) => c.w('froze'), file: 'wind', vol: 0.18, until: (c) => c.dur},
  {scene: 3, at: (c) => c.w('ten'), file: 'ticks-fast', vol: 0.2, until: (c) => c.w('spring')},
  {scene: 4, at: (c) => c.w('crushed'), file: 'lk-blast', vol: 0.35, shake: 8},
  {scene: 4, at: (c) => c.w('sank'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 5, at: () => 0, file: 'lk-wind', vol: 0.15, until: (c) => c.dur},
  {scene: 5, at: (c) => c.w('seals'), file: 'pop', vol: 0.35},
  {scene: 5, at: (c) => c.w('penguins'), file: 'pop', vol: 0.35},
  {scene: 5, at: (c) => c.w('break'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 6, at: (c) => c.w('Elephant'), file: 'pop', vol: 0.4},
  {scene: 6, at: (c) => c.w('497'), file: 'impact', vol: 0.5, shake: 8},
  {scene: 7, at: () => 0, file: 'wind', vol: 0.15, until: (c) => c.dur},
  {scene: 7, at: (c) => c.w('who'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 8, at: (c) => c.w('22'), file: 'pop', vol: 0.4},
  {scene: 8, at: (c) => c.w('800'), file: 'whoosh2', vol: 0.4},
  {scene: 8, at: (c) => c.w('dangerous'), file: 'thunder', vol: 0.25},
  {scene: 9, at: (c) => c.w('Worsley'), file: 'pop', vol: 0.4},
  {scene: 9, at: (c) => c.w('four'), file: 'chime', vol: 0.3},
  {scene: 10, at: (c) => c.w('found'), file: 'chime', vol: 0.35},
  {scene: 10, at: (c) => c.w('wrong'), file: 'impact', vol: 0.55, shake: 10},
  {scene: 11, at: () => 0, file: 'lk-wind', vol: 0.18, until: (c) => c.dur},
  {scene: 11, at: (c) => c.w('36'), file: 'lk-steps', vol: 0.35},
  {scene: 11, at: (c) => c.w('screws'), file: 'hit', vol: 0.4, shake: 5},
  {scene: 12, at: (c) => c.w('staggered'), file: 'lk-steps', vol: 0.35},
  {scene: 12, at: (c) => c.w('recognize'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 12, at: (c) => c.w('But'), file: 'impact', vol: 0.5, shake: 8},
  {scene: 13, at: (c) => c.w('back'), file: 'hit', vol: 0.4, shake: 5},
  {scene: 13, at: (c) => c.w('fourth'), file: 'whoosh2', vol: 0.4},
  {scene: 13, at: (c) => c.w('alive'), file: 'heartbeat', vol: 0.3, until: (c) => c.dur},
  {scene: 14, at: (c) => c.w('answer'), file: 'chime', vol: 0.35},
  {scene: 14, at: (c) => c.w('Every') + 34, file: 'impact', vol: 0.55, shake: 10},
  {scene: 15, at: (c) => c.w('wanted') - 10, file: 'swipe', vol: 0.35},
  {scene: 15, at: (c) => c.w('copy'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 16, at: () => 0, file: 'lk-drone', vol: 0.25, until: (c) => c.dur},
  {scene: 16, at: (c) => c.w('Endurance'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 16, at: (c) => c.w('four'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 17, at: (c) => c.w('Titanic'), file: 'swipe', vol: 0.4},
  {scene: 17, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.1, 1.0, 0.9, 0.9, 1.05, 0.9, 0.95, 0.95, 1.0, 0.9, 1.0, 1.0, 0.95, 1.0, 1.05, 0.85, 1.05, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('nobody')), at(4, (c) => c.w('sank')), at(14, (c) => c.w('Every')), at(16, (c) => c.w('four'))];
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
  return <Hud caseNo="SURVIVED #1 · ENDURANCE" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Shackleton: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('shackleton/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

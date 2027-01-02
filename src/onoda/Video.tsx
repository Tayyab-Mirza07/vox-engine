import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Alone, Brother, Condition, Dead, Ending, Found, Hills, Hook, Men, Order, Orders, SceneProps, Suzuki, Sword, TitleCard, Toll, Trick, Truth, Who, Yeti, Years} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Who, Orders, Hills, Trick, Years, Men, Brother, Dead, Truth, Toll, Alone, Suzuki, Found, Condition, Order, Sword, Yeti, Ending];
const NIGHT = new Set([0, 12, 14]);
const CHAPTER = ['THE LAST SOLDIER', 'THE LAST SOLDIER', 'WHO', 'THE ORDERS', 'THE LEAFLET', 'A TRICK?', 'THE LONG WAR', 'FOUR MEN', 'THE SEARCH', 'DECLARED DEAD', 'LEGEND VS TRUTH', 'THE COST', 'ALONE', 'THE YETI HUNTER', 'FOUND', 'ONE CONDITION', 'THE FINAL ORDER', 'SURRENDER', 'AFTERWARDS', 'NEXT FILE'];
/** Date HUD. */
const CLOCK = ['MARCH 1974', '1945 → 1974', 'DEC 1944', 'DEC 1944', 'FEB–OCT 1945', 'LATE 1945', '1946 → 1972', '1949 · 1954', '1950s', '1959', 'LUBANG', '1945–1972', 'OCT 1972', 'FEB 1974', '20 FEB 1974', 'FEB 1974', '9 MAR 1974', '11 MAR 1974', '2014 · 1986', 'NEXT FILE'];
/** Scenes that start on a hard cut (on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 10, 13, 16]);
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
  {scene: 0, at: () => 0, file: 'lk-drone', vol: 0.3, until: (c) => c.dur},
  {scene: 0, at: (c) => c.w('rifle'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 0, at: (c) => c.w('never'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 1, at: () => 2, file: 'hit', vol: 0.5, shake: 6},
  {scene: 1, at: (c) => c.w('why'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 2, at: (c) => c.w('sent'), file: 'whoosh2', vol: 0.4},
  {scene: 2, at: (c) => c.w('Lubang'), file: 'pop', vol: 0.45},
  {scene: 3, at: () => 4, file: 'type', vol: 0.3, until: (c) => c.w('promised')},
  {scene: 3, at: (c) => c.w('promised'), file: 'chime', vol: 0.3},
  {scene: 4, at: () => 0, file: 'wind', vol: 0.15, until: (c) => c.dur},
  {scene: 4, at: (c) => c.w('fled'), file: 'lk-steps', vol: 0.35},
  {scene: 4, at: (c) => c.w('leaflet'), file: 'swipe', vol: 0.4},
  {scene: 5, at: (c) => c.w('trick'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 5, at: (c) => c.w('planes'), file: 'jet', vol: 0.3},
  {scene: 5, at: (c) => c.w('fake'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 6, at: () => 6, file: 'ticks-fast', vol: 0.22, until: (c) => c.dur},
  {scene: 6, at: (c) => c.w('banana'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('coconuts'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('rice'), file: 'pop', vol: 0.35},
  {scene: 7, at: (c) => c.w('walked'), file: 'lk-steps', vol: 0.3},
  {scene: 7, at: (c) => c.w('shot'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 8, at: (c) => c.w('letters'), file: 'swipe', vol: 0.35},
  {scene: 8, at: (c) => c.w('loudspeaker'), file: 'lk-static', vol: 0.3, until: (c) => c.w('brother') + 20},
  {scene: 8, at: (c) => c.w('brother'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 9, at: (c) => c.w('dead'), file: 'impact', vol: 0.55, shake: 10},
  {scene: 10, at: (c) => c.w('legend'), file: 'whoosh2', vol: 0.35},
  {scene: 10, at: (c) => c.w('hero'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 11, at: (c) => c.w('30'), file: 'chime', vol: 0.25},
  {scene: 12, at: () => 0, file: 'lk-rain', vol: 0.12, until: (c) => c.dur},
  {scene: 12, at: (c) => c.w('shot'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 12, at: (c) => c.w('reach'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 13, at: (c) => c.w('Lieutenant'), file: 'pop', vol: 0.4},
  {scene: 13, at: (c) => c.w('panda'), file: 'pop', vol: 0.4},
  {scene: 13, at: (c) => c.w('Abominable'), file: 'pop', vol: 0.45},
  {scene: 14, at: () => 0, file: 'heartbeat', vol: 0.25, until: (c) => c.w('Onoda')},
  {scene: 14, at: (c) => c.w('rifle'), file: 'lk-steps', vol: 0.35},
  {scene: 14, at: (c) => c.w('Onoda'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 15, at: (c) => c.w('only'), file: 'type', vol: 0.3, until: (c) => c.w('alive')},
  {scene: 15, at: (c) => c.w('alive'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 16, at: (c) => c.w('promise'), file: 'chime', vol: 0.35},
  {scene: 16, at: (c) => c.w('read'), file: 'type', vol: 0.3, until: (c) => c.dur},
  {scene: 16, at: (c) => c.w('stop'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 17, at: (c) => c.w('sword'), file: 'lk-gavel', vol: 0.3},
  {scene: 17, at: (c) => c.w('hero'), file: 'chime', vol: 0.3},
  {scene: 18, at: (c) => c.w('yeti'), file: 'whoosh2', vol: 0.4},
  {scene: 18, at: (c) => c.w('panda'), file: 'pop', vol: 0.4},
  {scene: 18, at: (c) => c.w('1986'), file: 'wind', vol: 0.2, until: (c) => c.dur},
  {scene: 19, at: (c) => c.w('below'), file: 'pop', vol: 0.4},
  {scene: 19, at: (c) => c.w('Pearl'), file: 'swipe', vol: 0.4},
  {scene: 19, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.1, 1.0, 0.9, 0.9, 0.95, 1.0, 0.9, 0.95, 0.95, 1.0, 1.05, 0.7, 0.9, 1.0, 1.05, 0.95, 1.05, 1.0, 0.9, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('never')), at(10, (c) => c.w('hero')), at(14, (c) => c.w('Onoda')), at(16, (c) => c.w('stop'))];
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
  return <Hud caseNo="WWII · THE LAST SOLDIER" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Onoda: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('onoda/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

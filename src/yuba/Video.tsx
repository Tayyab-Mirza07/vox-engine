import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {DateCard, Ending, Explain, Families, Found, Hook, Inside, June, Keys, Lights, MapScene, Market, Never, NeverFound, Questions, SceneProps, Shed, Shoes, SnowScene, Team, Three, TitleCard, Witness} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, DateCard, Team, Market, Never, Found, MapScene, Keys, Families, Witness, Lights, SnowScene, June, Inside, Explain, Shed, Three, Shoes, NeverFound, Questions, Ending];
const NIGHT = new Set([0, 5, 11, 19]);
const CHAPTER = ['THE CASE', 'THE CASE', 'FEB 24', 'FEB 24', 'FEB 24 · 10 PM', 'MISSING', 'EXHIBIT 1', 'EXHIBIT B', 'EXHIBIT 2', 'THE FAMILIES', 'EXHIBIT 3', 'EXHIBIT 3', 'MAR–MAY', 'JUNE 4', 'EXHIBIT 4', 'FINDINGS', 'EXHIBIT 4', 'JUNE 1978', 'EXHIBIT 5', 'MISSING', 'OPEN', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 5, 15, 19]);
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
  {scene: 0, at: () => 4, file: 'pop', vol: 0.35},
  {scene: 0, at: (c) => c.w('car'), file: 'whoosh', vol: 0.45},
  {scene: 0, at: (c) => c.w('car'), file: 'wind', vol: 0.3, until: (c) => c.w('Four')},
  {scene: 0, at: (c) => c.w('seventy'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 0, at: (c) => c.w('wrong'), file: 'impact', vol: 0.7, shake: 16},
  {scene: 0, at: (c) => c.w('Four'), file: 'hit', vol: 0.5},
  {scene: 0, at: (c) => c.w('fifth'), file: 'riser', vol: 0.3, until: (c) => c.w('never') + 4},
  {scene: 0, at: (c) => c.w('never') + 4, file: 'impact', vol: 0.9, shake: 22},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: () => 6, file: 'pop', vol: 0.35},
  {scene: 1, at: (c) => Math.max(26, c.w('Five') + 6), file: 'impact', vol: 0.85, shake: 20},
  {scene: 2, at: () => 2, file: 'hit', vol: 0.45, shake: 6},
  {scene: 2, at: (c) => c.w('Yuba') + 4, file: 'pop', vol: 0.4},
  {scene: 2, at: (c) => c.w('Chico'), file: 'whoosh2', vol: 0.35},
  {scene: 2, at: (c) => c.w('college'), file: 'swipe', vol: 0.4},
  {scene: 3, at: () => 6, file: 'pop', vol: 0.35},
  {scene: 3, at: (c) => c.w('next'), file: 'pop', vol: 0.4},
  {scene: 3, at: (c) => c.w('excited'), file: 'chime', vol: 0.3},
  {scene: 4, at: () => 2, file: 'swipe', vol: 0.4},
  {scene: 4, at: (c) => c.w('ten'), file: 'type', vol: 0.3, until: (c) => c.w('milk') + 12},
  {scene: 4, at: (c) => c.w('drive'), file: 'whoosh', vol: 0.45},
  {scene: 5, at: () => 0, file: 'hit', vol: 0.6, shake: 10},
  {scene: 5, at: () => 0, file: 'wind', vol: 0.35, until: (c) => c.dur},
  {scene: 6, at: () => 2, file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('car'), file: 'hit', vol: 0.45},
  {scene: 6, at: (c) => c.w('nothing') + 4, file: 'impact', vol: 0.8, shake: 18},
  {scene: 7, at: (c) => Math.max(2, c.w('Plumas') - 8), file: 'swipe', vol: 0.4},
  {scene: 7, at: (c) => c.w('seventy') - 10, file: 'whoosh2', vol: 0.45},
  {scene: 7, at: (c) => c.w('seventy') + 10, file: 'hit', vol: 0.55, shake: 8},
  {scene: 8, at: (c) => c.w('keys') + 8, file: 'hit', vol: 0.55, shake: 8},
  {scene: 8, at: (c) => c.w('starts') + 2, file: 'impact', vol: 0.8, shake: 18},
  {scene: 9, at: () => 2, file: 'swipe', vol: 0.35},
  {scene: 9, at: (c) => c.w('why'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 10, at: () => 2, file: 'pop', vol: 0.35},
  {scene: 10, at: (c) => c.w('heart'), file: 'heartbeat', vol: 0.45, until: (c) => c.dur},
  {scene: 11, at: () => 0, file: 'wind', vol: 0.35, until: (c) => c.dur},
  {scene: 11, at: (c) => c.w('headlights'), file: 'riser', vol: 0.22, until: (c) => c.w('off')},
  {scene: 11, at: (c) => c.w('off'), file: 'hit', vol: 0.7, shake: 12},
  {scene: 12, at: () => 0, file: 'wind', vol: 0.3, until: (c) => c.w('melted')},
  {scene: 12, at: (c) => c.w('worse') - 4, file: 'impact', vol: 0.85, shake: 20},
  {scene: 13, at: () => 2, file: 'hit', vol: 0.45, shake: 6},
  {scene: 13, at: (c) => c.w('twenty') + 4, file: 'whoosh2', vol: 0.4},
  {scene: 13, at: (c) => c.w('trailer') + 6, file: 'swipe', vol: 0.35},
  {scene: 14, at: (c) => c.w('eight'), file: 'ticks-fast', vol: 0.25, until: (c) => c.w('eight') + 24},
  {scene: 14, at: (c) => c.w('half') - 4, file: 'pop', vol: 0.4},
  {scene: 14, at: (c) => c.w('beard'), file: 'pop', vol: 0.4},
  {scene: 15, at: () => 0, file: 'bed', vol: 0.2, until: (c) => c.dur},
  {scene: 15, at: () => 4, file: 'type', vol: 0.3, until: () => 30},
  {scene: 16, at: (c) => c.w('food') - 6, file: 'pop', vol: 0.4},
  {scene: 16, at: (c) => c.w('year'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 16, at: (c) => c.w('opened'), file: 'impact', vol: 0.85, shake: 18},
  {scene: 16, at: (c) => c.w('Fuel'), file: 'pop', vol: 0.4},
  {scene: 16, at: (c) => c.w('used'), file: 'impact', vol: 0.85, shake: 18},
  {scene: 17, at: (c) => c.w('Three'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 17, at: () => 0, file: 'wind', vol: 0.25, until: (c) => c.dur},
  {scene: 18, at: (c) => c.w('shoes'), file: 'pop', vol: 0.45},
  {scene: 18, at: (c) => c.w('fifth'), file: 'impact', vol: 0.8, shake: 14},
  {scene: 19, at: () => 0, file: 'bed', vol: 0.2, until: (c) => c.dur},
  {scene: 19, at: (c) => c.w('found') + 2, file: 'impact', vol: 0.9, shake: 22},
  {scene: 19, at: (c) => c.w('body'), file: 'hit', vol: 0.45},
  {scene: 19, at: (c) => c.w('trace'), file: 'hit', vol: 0.45},
  {scene: 19, at: (c) => c.w('fifty'), file: 'ticks-fast', vol: 0.25, until: (c) => c.w('fifty') + 30},
  {scene: 20, at: (c) => c.w('Why'), file: 'pop', vol: 0.4},
  {scene: 20, at: (c) => c.w('Who'), file: 'pop', vol: 0.4},
  {scene: 20, at: (c) => c.w('where'), file: 'pop', vol: 0.4},
  {scene: 20, at: (c) => c.w('open') - 4, file: 'impact', vol: 0.9, shake: 22},
  {scene: 21, at: (c) => c.w('comments'), file: 'pop', vol: 0.4},
  {scene: 21, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 21, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake).map((x) => ({frame: T.sceneStart(x.scene) + Math.max(0, x.at(T.cues(x.scene))), amp: x.shake as number}));

const INTENSITY = [1.15, 1.0, 0.9, 1.0, 0.9, 0.7, 0.95, 0.95, 1.0, 0.95, 1.0, 0.75, 0.9, 0.95, 0.85, 0.6, 1.0, 0.85, 0.9, 0.8, 1.0, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('never')), at(11, (c) => c.w('off')), at(16, (c) => c.w('opened')), at(18, (c) => c.w('belonged')), at(20, (c) => c.w('open'))];
const MIXER = createMix(T.lines, T.totalFrames, {dips: DIPS, intensity, musicGain: 0.85, musicUnderVoice: 0.65});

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
  return <Hud caseNo="FILE 78-0224" chapter={CHAPTER[i]} date="FEB 24 1978" night={NIGHT.has(i)} />;
};

export const Yuba: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      <CaptionBar lines={T.lines} top={1500} />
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
      {play('music') ? <Audio src={staticFile('yuba/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

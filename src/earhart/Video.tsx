import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Circling, Ending, Fuel, Hook, Howland, Itasca, Japan, Lae, LastMsg, Msg742, Niku, Night, Problem, SceneProps, Search, Silence, Sonar, Takeoff, Three, TitleCard} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Lae, Takeoff, Howland, Itasca, Night, Problem, Msg742, Circling, LastMsg, Silence, Search, Three, Fuel, Niku, Japan, Sonar, Ending];
const NIGHT = new Set([0, 6, 8, 9, 10, 11]);
const CHAPTER = ['FINAL HOURS', 'FINAL HOURS', 'LAE', 'TAKE-OFF', 'THE TARGET', 'THE SHIP', 'THE NIGHT', 'THE PROBLEM', 'RADIO LOG', 'RADIO LOG', 'LAST CALL', 'SILENCE', 'THE SEARCH', 'THEORIES', 'THEORY 1', 'THEORY 2', 'THEORY 3', '2024', 'NEXT FILE'];
/** Clock HUD: ship's (Itasca) time for the flight, dates after. */
const CLOCK = ['7:42 AM', '2 JUL 1937', '2 JUL 1937', 'LAE 10:00 AM', 'LAE 10:00 AM', 'HOWLAND', '6:14 AM', '6:14 AM', '7:42 AM', '7:58 AM', '8:43 AM', '8:44 AM', '2–18 JUL 1937', 'OPEN CASE', '1937', '1940 · 2018', '1935 · 2017', '2024', 'NEXT FILE'];
/** Scenes that start on a hard cut (the contrast tool, on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 7, 11, 13]);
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
  {scene: 0, at: () => 0, file: 'wind', vol: 0.22, until: (c) => c.w('later')},
  {scene: 0, at: (c) => c.w('voice'), file: 'type', vol: 0.3, until: (c) => c.w('voice') + 40},
  {scene: 0, at: (c) => c.w('Gas'), file: 'heartbeat', vol: 0.35, until: (c) => c.w('later')},
  {scene: 0, at: (c) => c.w('later'), file: 'whoosh2', vol: 0.4},
  {scene: 0, at: (c) => c.w('gone'), file: 'impact', vol: 0.9, shake: 18},
  {scene: 1, at: () => 0, file: 'swipe', vol: 0.45},
  {scene: 1, at: (c) => c.w('final'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 2, at: (c) => c.w('twenty') - 6, file: 'ticks-fast', vol: 0.25, until: (c) => c.w('twenty') + 30},
  {scene: 2, at: (c) => c.w('Seven'), file: 'pop', vol: 0.45},
  {scene: 3, at: (c) => c.w('take'), file: 'jet', vol: 0.3, until: (c) => c.dur},
  {scene: 3, at: (c) => c.w('silver'), file: 'swipe', vol: 0.4},
  {scene: 3, at: (c) => c.w('fuel'), file: 'pop', vol: 0.4},
  {scene: 4, at: (c) => c.w('mile'), file: 'pop', vol: 0.4},
  {scene: 4, at: (c) => c.w('thousand'), file: 'whoosh', vol: 0.45},
  {scene: 5, at: (c) => c.w('Coast'), file: 'swipe', vol: 0.4},
  {scene: 5, at: (c) => c.w('radio'), file: 'glitch', vol: 0.25},
  {scene: 6, at: () => 0, file: 'wind', vol: 0.25, until: (c) => c.dur},
  {scene: 6, at: (c) => c.w('6'), file: 'clock', vol: 0.3, until: (c) => c.w('6') + 40},
  {scene: 7, at: () => 0, file: 'hit', vol: 0.55, shake: 8},
  {scene: 7, at: (c) => c.w("can't"), file: 'glitch', vol: 0.4, shake: 6},
  {scene: 8, at: (c) => c.w('We'), file: 'type', vol: 0.3, until: (c) => c.w('We') + 40},
  {scene: 8, at: (c) => c.w('Gas'), file: 'heartbeat', vol: 0.35, until: (c) => c.dur},
  {scene: 8, at: (c) => c.w('half'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 9, at: (c) => c.w('We'), file: 'type', vol: 0.3, until: (c) => c.w('We') + 35},
  {scene: 9, at: (c) => c.w('circling'), file: 'jet', vol: 0.2, until: (c) => c.dur},
  {scene: 10, at: () => 0, file: 'clock', vol: 0.25, until: (c) => c.w('line')},
  {scene: 10, at: (c) => c.w('last'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 10, at: (c) => c.w('line'), file: 'glitch', vol: 0.3},
  {scene: 11, at: () => 0, file: 'impact', vol: 0.8, shake: 16},
  {scene: 11, at: (c) => c.w('static'), file: 'glitch', vol: 0.35, until: (c) => c.dur},
  {scene: 12, at: (c) => c.w('Sixteen'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('square'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('trace'), file: 'impact', vol: 0.85, shake: 16},
  {scene: 13, at: () => 0, file: 'hit', vol: 0.55, shake: 8},
  {scene: 13, at: (c) => c.w('three'), file: 'swipe', vol: 0.4},
  {scene: 14, at: (c) => c.w('sank'), file: 'whoosh2', vol: 0.4},
  {scene: 14, at: (c) => c.w('Navy'), file: 'pop', vol: 0.4},
  {scene: 15, at: (c) => c.w('four'), file: 'whoosh', vol: 0.4},
  {scene: 15, at: (c) => c.w('1940'), file: 'hit', vol: 0.6, shake: 10},
  {scene: 15, at: (c) => c.w('2018'), file: 'pop', vol: 0.45},
  {scene: 16, at: (c) => c.w('Japan'), file: 'swipe', vol: 0.4},
  {scene: 16, at: (c) => c.w('2017'), file: 'pop', vol: 0.45},
  {scene: 16, at: (c) => c.w('book'), file: 'impact', vol: 0.8, shake: 14},
  {scene: 17, at: (c) => c.w('sonar'), file: 'riser', vol: 0.25, until: (c) => c.w('rock')},
  {scene: 17, at: (c) => c.w('rock'), file: 'impact', vol: 0.9, shake: 18},
  {scene: 18, at: (c) => c.w('comments'), file: 'pop', vol: 0.4},
  {scene: 18, at: (c) => c.w('watch'), file: 'swipe', vol: 0.4},
  {scene: 18, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.95, 0.9, 0.9, 0.85, 0.9, 1.0, 1.0, 1.05, 0.5, 0.95, 0.85, 0.9, 0.95, 0.95, 1.0, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('gone')), at(11, () => 0), at(16, (c) => c.w('book')), at(17, (c) => c.w('rock'))];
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
  return <Hud caseNo="FINAL HOURS #7" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Earhart: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('earhart/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

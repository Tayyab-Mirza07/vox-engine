import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Blackout, Cold, Crew, DeadCM, Dying, Ending, Hook, Legend, Lifeboat, Mailbox, Mattingly, Problem, Record, SceneProps, Simulator, Slingshot, SquarePeg, Stir, TheBox, TitleCard} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Crew, Mattingly, Stir, Problem, Dying, Lifeboat, Cold, SquarePeg, TheBox, Mailbox, Slingshot, DeadCM, Simulator, Blackout, Legend, Record, Ending];
const NIGHT = new Set([0, 4, 7, 12]);
const CHAPTER = ['SURVIVED', 'SURVIVED', 'THE CREW', 'THE SWAP', 'THE SWITCH', 'THE CALL', 'NO POWER', 'THE LIFEBOAT', 'THE COLD', 'THE AIR', 'THE BOX', 'THE MAILBOX', 'THE MOON', 'THE RESTART', 'THE SIMULATOR', 'RE-ENTRY', 'LEGEND VS TRUTH', 'THE RECORD', 'NEXT FILE'];
/** Date HUD. */
const CLOCK = ['13 APR 1970', '1970 → 2026', '11 APR 1970', 'APR 1970', '13 APR 1970', '13 APR 1970', '13 APR 1970', '13 APR 1970', '14 APR 1970', '14 APR 1970', '14 APR 1970', '14 APR 1970', '14 APR 1970', '16 APR 1970', '16 APR 1970', '17 APR 1970', 'THE LEGEND', 'APR 2026', 'NEXT FILE'];
/** Scenes that start on a hard cut (on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 4, 15, 17]);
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
  {scene: 0, at: () => 0, file: 'lk-drone', vol: 0.25, until: (c) => c.dur},
  {scene: 0, at: (c) => c.w('explosion'), file: 'lk-blast', vol: 0.5, shake: 12},
  {scene: 0, at: (c) => c.w('200,000'), file: 'hit', vol: 0.45, shake: 5},
  {scene: 0, at: (c) => c.w('oxygen'), file: 'lk-static', vol: 0.2, until: (c) => c.dur},
  {scene: 0, at: (c) => c.w('pouring'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 1, at: (c) => c.w('record'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 2, at: (c) => c.w('third'), file: 'pop', vol: 0.4},
  {scene: 2, at: (c) => c.w('crew'), file: 'whoosh2', vol: 0.4},
  {scene: 2, at: (c) => c.w('supposed'), file: 'hit', vol: 0.4, shake: 4},
  {scene: 3, at: (c) => c.w('measles'), file: 'pop', vol: 0.4},
  {scene: 3, at: (c) => c.w('never'), file: 'impact', vol: 0.5, shake: 6},
  {scene: 4, at: () => 0, file: 'lk-drone', vol: 0.2, until: (c) => c.w('shook')},
  {scene: 4, at: (c) => c.w('switch'), file: 'lk-zip', vol: 0.3},
  {scene: 4, at: (c) => c.w('shook'), file: 'lk-blast', vol: 0.55, shake: 14},
  {scene: 5, at: (c) => c.w('Houston'), file: 'lk-static', vol: 0.3, until: (c) => c.w('gone')},
  {scene: 5, at: (c) => c.w('Houston') + 3, file: 'type', vol: 0.3, until: (c) => c.w('gone')},
  {scene: 5, at: (c) => c.w('gone'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 5, at: (c) => c.w('draining'), file: 'heartbeat', vol: 0.25, until: (c) => c.dur},
  {scene: 6, at: (c) => c.w('power'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('water'), file: 'pop', vol: 0.35},
  {scene: 6, at: (c) => c.w('dying'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 7, at: (c) => c.w('Aquarius'), file: 'chime', vol: 0.3},
  {scene: 7, at: (c) => c.w('built'), file: 'hit', vol: 0.45, shake: 5},
  {scene: 8, at: (c) => c.w('shut'), file: 'lk-zip', vol: 0.3},
  {scene: 8, at: (c) => c.w('cabin'), file: 'lk-wind', vol: 0.2, until: (c) => c.w('killer')},
  {scene: 8, at: (c) => c.w('killer'), file: 'impact', vol: 0.5, shake: 8},
  {scene: 9, at: (c) => c.w('filters'), file: 'heartbeat', vol: 0.25, until: (c) => c.w('square')},
  {scene: 9, at: (c) => c.w('square'), file: 'pop', vol: 0.4},
  {scene: 9, at: (c) => c.w('round'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 10, at: (c) => c.w('plastic'), file: 'pop', vol: 0.35},
  {scene: 10, at: (c) => c.w('cardboard'), file: 'pop', vol: 0.35},
  {scene: 10, at: (c) => c.w('hose'), file: 'pop', vol: 0.35},
  {scene: 10, at: (c) => c.w('duct'), file: 'pop', vol: 0.35},
  {scene: 10, at: (c) => c.w('Could'), file: 'riser', vol: 0.22, until: (c) => c.dur},
  {scene: 11, at: (c) => c.w('radio'), file: 'lk-static', vol: 0.2, until: (c) => c.w('fell')},
  {scene: 11, at: (c) => c.w('fell'), file: 'chime', vol: 0.35},
  {scene: 11, at: (c) => c.w('But'), file: 'whoosh2', vol: 0.35},
  {scene: 12, at: () => 0, file: 'lk-drone', vol: 0.2, until: (c) => c.dur},
  {scene: 12, at: (c) => c.w('swung'), file: 'whoosh', vol: 0.4},
  {scene: 12, at: (c) => c.w('farther'), file: 'impact', vol: 0.5, shake: 6},
  {scene: 13, at: (c) => c.w('dead'), file: 'hit', vol: 0.4, shake: 4},
  {scene: 13, at: (c) => c.w('restarted'), file: 'impact', vol: 0.5, shake: 6},
  {scene: 14, at: (c) => c.w('steps'), file: 'type', vol: 0.25, until: (c) => c.w('remember')},
  {scene: 14, at: (c) => c.w('remember'), file: 'swipe', vol: 0.35},
  {scene: 14, at: (c) => c.w('simulator'), file: 'pop', vol: 0.4},
  {scene: 15, at: (c) => c.w('blackout'), file: 'lk-static', vol: 0.22, until: (c) => c.w('Okay')},
  {scene: 15, at: (c) => c.w('Four', 1), file: 'heartbeat', vol: 0.3, until: (c) => c.w('Okay')},
  {scene: 15, at: (c) => c.w('Okay'), file: 'chime', vol: 0.4},
  {scene: 15, at: (c) => c.w('alive'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 16, at: (c) => c.w('Failure') - 10, file: 'swipe', vol: 0.35},
  {scene: 16, at: (c) => c.w('never'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 17, at: (c) => c.w('248'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 17, at: (c) => c.w('Artemis'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 18, at: (c) => c.w('Watch'), file: 'swipe', vol: 0.4},
  {scene: 18, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.9, 1.05, 1.0, 1.0, 0.95, 0.9, 0.95, 0.95, 1.0, 1.0, 0.95, 1.0, 1.05, 0.85, 1.05, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('explosion')), at(4, (c) => c.w('shook')), at(15, (c) => c.w('alive')), at(17, (c) => c.w('Artemis'))];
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
  return <Hud caseNo="SURVIVED #2 · APOLLO 13" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const Apollo13: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('apollo13/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

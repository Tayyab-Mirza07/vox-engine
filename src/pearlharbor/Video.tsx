import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, DotWipe, FONT_LOADS, HI, Hud, INK, OVER, RED} from '../dossier/kit';
import {Arizona, Attack, Crossing, Ending, Hook, Infamy, Message, Midway, Mistake, Officer, Oklahoma, RadarScene, Row, SceneProps, Second, Tears, TitleCard, Toll, Unseen, Ward} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, Crossing, Unseen, Ward, RadarScene, Officer, Attack, Row, Arizona, Oklahoma, Second, Toll, Message, Infamy, Mistake, Midway, Tears, Ending];
const NIGHT = new Set([0]);
const CHAPTER = ['FINAL HOURS', 'FINAL HOURS', 'THE CROSSING', 'UNSEEN', 'WARNING 1', 'WARNING 2', 'THE ANSWER', 'THE FIRST WAVE', 'BATTLESHIP ROW', 'USS ARIZONA', 'USS OKLAHOMA', 'THE SECOND WAVE', 'THE COST', 'THE MESSAGE', 'INFAMY', 'THE MISTAKE', 'MIDWAY', 'TODAY', 'NEXT FILE'];
/** Clock HUD: Hawaii time on 7 Dec 1941, dates after. */
const CLOCK = ['7 DEC · 7:55 AM', '1941', '26 NOV 1941', '26 NOV → 7 DEC', '7 DEC · 6:45 AM', '7 DEC · 7:02 AM', '7 DEC · 7:20 AM', '7 DEC · 7:55 AM', '7 DEC · 7:55 AM', '7 DEC · ~8:10 AM', '7 DEC · 8:00 AM', '7 DEC · 8:54 AM', '7 DEC 1941', '7 DEC · ~8:50 AM', '8 DEC 1941', '7 DEC 1941', 'JUNE 1942', 'TODAY', 'NEXT FILE'];
/** Scenes that start on a hard cut (on a big hit) instead of a dot wipe. */
const HARD = new Set([1, 7, 9, 15]);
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
  {scene: 0, at: () => 0, file: 'lk-fire', vol: 0.2, until: (c) => c.dur},
  {scene: 0, at: (c) => c.w('2,400'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 0, at: (c) => c.w('burning'), file: 'lk-blast', vol: 0.55, shake: 12},
  {scene: 1, at: (c) => c.w('final'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 1, at: (c) => c.w('How'), file: 'riser', vol: 0.25, until: (c) => c.dur},
  {scene: 2, at: () => 0, file: 'wind', vol: 0.2, until: (c) => c.dur},
  {scene: 2, at: (c) => c.w('November'), file: 'whoosh2', vol: 0.4},
  {scene: 2, at: (c) => c.w('silent'), file: 'lk-static', vol: 0.3, until: (c) => c.w('silent') + 24},
  {scene: 3, at: (c) => c.w('eleven'), file: 'clock', vol: 0.3, until: (c) => c.w('warnings')},
  {scene: 3, at: (c) => c.w('warnings'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 4, at: (c) => c.w('sinks'), file: 'impact', vol: 0.55, shake: 8},
  {scene: 4, at: (c) => c.w('slowly'), file: 'type', vol: 0.3, until: (c) => c.dur},
  {scene: 5, at: () => 4, file: 'ticks-fast', vol: 0.25, until: (c) => c.dur},
  {scene: 5, at: (c) => c.w('fifty'), file: 'pop', vol: 0.45},
  {scene: 5, at: (c) => c.w('closer'), file: 'heartbeat', vol: 0.3, until: (c) => c.dur},
  {scene: 6, at: (c) => c.w('worry') - 6, file: 'type', vol: 0.3, until: (c) => c.w('worry') + 30},
  {scene: 6, at: (c) => c.w('wrong'), file: 'impact', vol: 0.65, shake: 12},
  {scene: 7, at: () => 0, file: 'lk-drone', vol: 0.4, until: (c) => c.w('Tora')},
  {scene: 7, at: () => 10, file: 'jet', vol: 0.35},
  {scene: 7, at: (c) => c.w('Tora'), file: 'lk-static', vol: 0.35, until: (c) => c.w('Tora') + 30},
  {scene: 7, at: (c) => c.w('Surprise'), file: 'hit', vol: 0.55, shake: 8},
  {scene: 8, at: (c) => c.w('church') - 10, file: 'chime', vol: 0.25},
  {scene: 9, at: () => 0, file: 'jet', vol: 0.3},
  {scene: 9, at: (c) => c.w('ammunition'), file: 'lk-blast', vol: 0.75, shake: 18},
  {scene: 9, at: (c) => c.w('ammunition') + 20, file: 'lk-fire', vol: 0.25, until: (c) => c.dur},
  {scene: 9, at: (c) => c.w('1,177'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 10, at: () => 6, file: 'whoosh', vol: 0.35},
  {scene: 10, at: (c) => c.w('Rescuers'), file: 'lk-steps', vol: 0.35},
  {scene: 10, at: (c) => c.w('32'), file: 'chime', vol: 0.3},
  {scene: 11, at: () => 4, file: 'jet', vol: 0.35},
  {scene: 11, at: (c) => c.w('171'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 11, at: (c) => c.w('over'), file: 'impact', vol: 0.55, shake: 10},
  {scene: 12, at: (c) => c.w('2,403'), file: 'hit', vol: 0.45, shake: 6},
  {scene: 12, at: (c) => c.w('19'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('188'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('29'), file: 'pop', vol: 0.4},
  {scene: 12, at: (c) => c.w('Washington'), file: 'type', vol: 0.3, until: (c) => c.dur},
  {scene: 13, at: (c) => c.w('attack'), file: 'pop', vol: 0.4},
  {scene: 13, at: (c) => c.w('arrived'), file: 'pop', vol: 0.4},
  {scene: 13, at: (c) => c.w('codebreakers'), file: 'impact', vol: 0.6, shake: 10},
  {scene: 14, at: () => 4, file: 'lk-static', vol: 0.25, until: (c) => c.w('infamy')},
  {scene: 14, at: (c) => c.w('infamy'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 14, at: (c) => c.w('mistake'), file: 'riser', vol: 0.3, until: (c) => c.dur},
  {scene: 15, at: (c) => c.w('carriers'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 15, at: (c) => c.w('fuel'), file: 'pop', vol: 0.45},
  {scene: 15, at: (c) => c.w('repair'), file: 'pop', vol: 0.45},
  {scene: 15, at: (c) => c.w('Six'), file: 'chime', vol: 0.3},
  {scene: 16, at: (c) => c.w('Midway'), file: 'whoosh2', vol: 0.45},
  {scene: 16, at: (c) => c.w('four'), file: 'impact', vol: 0.55, shake: 10},
  {scene: 16, at: (c) => c.w('All'), file: 'hit', vol: 0.5, shake: 6},
  {scene: 17, at: () => 0, file: 'lk-rain', vol: 0.12, until: (c) => c.dur},
  {scene: 17, at: (c) => c.w('black'), file: 'chime', vol: 0.25},
  {scene: 18, at: (c) => c.w('below'), file: 'pop', vol: 0.4},
  {scene: 18, at: (c) => c.w('Hiroshima'), file: 'swipe', vol: 0.4},
  {scene: 18, at: (c) => c.w('follow'), file: 'chime', vol: 0.35},
];
const INTENSITY = [1.15, 1.0, 0.9, 0.95, 0.95, 1.0, 0.95, 1.1, 0.8, 1.05, 0.9, 1.0, 0.75, 0.95, 0.9, 1.0, 1.05, 0.85, 1.0];
const intensity = (frame: number) => INTENSITY[sceneAt(frame)];
// Music drops out just before the big reveals and swells back after them.
const DIPS = [at(0, (c) => c.w('2,400')), at(6, (c) => c.w('wrong')), at(9, (c) => c.w('ammunition')), at(13, (c) => c.w('codebreakers')), at(15, (c) => c.w('carriers'))];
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
  return <Hud caseNo="FINAL HOURS #11" chapter={CHAPTER[i]} date={CLOCK[i]} night={NIGHT.has(i)} />;
};

export const PearlHarbor: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      {play('music') ? <Audio src={staticFile('pearlharbor/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

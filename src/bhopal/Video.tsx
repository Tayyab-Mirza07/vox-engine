import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/inter/800.css';
import '@fontsource/special-elite/400.css';
import {Cues, createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {Captions, ProgressBar} from '../ui';
import {Anderson, Boil, Cuts, DateCard, Ending, Failed, Heavy, Hook, Hospitals, Pressure, Ran, RED, SceneProps, Settlement, SirenScene, Sunrise, Systems, TankScene, TitleCard, Today, Toll, TwoAM, Verdict, Water} from './scenes';
import timings from './timings.json';
import beatData from './beats.json';

export const T = createTimeline(timings);
const SCENES: React.FC<SceneProps>[] = [Hook, TitleCard, DateCard, TankScene, Cuts, Water, Pressure, Boil, Failed, Systems, Heavy, Ran, SirenScene, Hospitals, TwoAM, Sunrise, Toll, Anderson, Settlement, Verdict, Today, Ending];

// ── Beat grid (from scripts/beats.py on the time-fitted score) ──
const BEATS = (beatData.beats as number[]).map((t) => Math.round(t * 30));
const nearestBeat = (fr: number) => BEATS.reduce((a, b) => (Math.abs(b - fr) < Math.abs(a - fr) ? b : a), BEATS[0]);
const nextBeat = (fr: number) => BEATS.find((b) => b >= fr) ?? fr;
/** Visual cut points: every scene starts on the beat nearest its narration. */
const VSTART = SCENES.map((_, i) => (i === 0 ? 0 : (() => {
  const b = nearestBeat(T.sceneStart(i));
  return Math.abs(b - T.sceneStart(i)) <= 12 ? b : T.sceneStart(i);
})()));
const VEND = (i: number) => (i === SCENES.length - 1 ? T.totalFrames : VSTART[i + 1]);

// Camera framings cycled every 4 beats inside a scene (hard cut on the beat).
const SHOTS = [
  {s: 1, x: 0, y: 0, r: 0},
  {s: 1.12, x: -30, y: 40, r: -1},
  {s: 1.08, x: 30, y: -20, r: 0.8},
  {s: 1.16, x: 0, y: 60, r: 0},
];
const Camera: React.FC<{start: number; seed: number; children: React.ReactNode}> = ({start, seed, children}) => {
  const frame = useCurrentFrame();
  const g = start + frame;
  const sceneBeats = BEATS.filter((b) => b >= start && b <= g);
  const k = Math.floor(Math.max(0, sceneBeats.length - 1) / 8);
  const shot = SHOTS[(k + seed) % SHOTS.length];
  const shotStart = sceneBeats.length ? sceneBeats[Math.floor((sceneBeats.length - 1) / 8) * 8] : start;
  const drift = Math.min(1, (g - shotStart) / 70);
  const last = sceneBeats.length ? sceneBeats[sceneBeats.length - 1] : -100;
  const punch = 0.01 * Math.exp(-(g - last) / 3);
  const enter = Math.exp(-frame / 3) * 0.08;
  const s = shot.s * (1 + 0.025 * drift) * (1 + punch + enter);
  return (
    <AbsoluteFill style={{transform: `translate(${shot.x}px, ${shot.y}px) rotate(${shot.r}deg) scale(${s})`}}>{children}</AbsoluteFill>
  );
};
/** Cut flash + film grain on top. */
const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 3) return null;
  return <AbsoluteFill style={{background: '#fff8e6', opacity: 0.25 * (1 - frame / 3)}} />;
};
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: 0.06, backgroundImage: 'radial-gradient(#000 1px, transparent 1.2px)', backgroundSize: '4px 4px', backgroundPosition: `${(frame * 7) % 4}px ${(frame * 3) % 4}px`, pointerEvents: 'none'}} />;
};

const INTENSITY = [1.15, 1.0, 0.9, 0.95, 0.95, 1.0, 1.05, 1.15, 1.1, 1.05, 1.1, 1.15, 1.05, 1.05, 0.95, 0.7, 0.85, 0.95, 0.9, 0.9, 0.9, 0.95];
const intensity = (frame: number) => {
  let i = 0;
  while (i + 1 < SCENES.length && frame >= VSTART[i + 1]) i++;
  return INTENSITY[i];
};
const at = (scene: number, c: (q: Cues) => number) => T.sceneStart(scene) + c(T.cues(scene));
// Music drops out before the leak, the siren switched off and the sunrise, and swells back after.
const DIPS = [at(7, (c) => c.s(1)), at(12, (c) => c.w('switched')), at(15, () => 0)];
const MIXER = createMix(T.lines, T.totalFrames, {dips: DIPS, intensity, musicGain: 0.85, musicUnderVoice: 0.65});

// Plant clock HUD (minutes after midnight of 2 Dec), anchored to the documented night:
// ~11 pm water enters Tank 610, leak just after midnight, siren ~12:50, leak stops ~2 am, sunrise ~6:30.
const ANCHORS: [number, number][] = [[5, 23 * 60], [6, 23 * 60 + 15], [7, 24 * 60 + 15], [8, 24 * 60 + 30], [10, 24 * 60 + 40], [12, 24 * 60 + 50], [13, 25 * 60 + 30], [14, 26 * 60], [15, 30 * 60 + 30]];
const GasClock: React.FC = () => {
  const frame = useCurrentFrame();
  const xs = ANCHORS.map(([l]) => T.sceneStart(l));
  if (frame < xs[0] || frame >= T.sceneStart(16)) return null;
  const m = Math.round(interpolate(frame, xs, ANCHORS.map(([, v]) => v), {extrapolateRight: 'clamp'}));
  const day = m >= 24 * 60 ? 3 : 2;
  const h24 = Math.floor(m / 60) % 24;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const label = `${day} DEC · ${h}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
  return (
    <div style={{position: 'absolute', top: 1196, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 20}}>
      <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 40, color: '#d6f05a', background: '#0b1004dd', border: '4px solid #000', borderRadius: 14, padding: '2px 22px', textShadow: '0 0 16px #a8d020'}}>☣ {label}</div>
    </div>
  );
};

type Sfx = {scene: number; at: (c: Cues) => number; file: string; vol: number; until?: (c: Cues) => number};
const SFX: Sfx[] = [
  {scene: 0, at: () => 0, file: 'impact', vol: 0.9},
  {scene: 0, at: () => 0, file: 'wind', vol: 0.35, until: (c) => c.dur},
  {scene: 0, at: (c) => c.s(1), file: 'hit', vol: 0.75},
  {scene: 0, at: (c) => c.s(1) + 8, file: 'pop', vol: 0.45},
  {scene: 1, at: () => 0, file: 'whoosh2', vol: 0.4},
  {scene: 1, at: () => 10, file: 'hit', vol: 0.6},
  {scene: 2, at: () => 2, file: 'pop', vol: 0.45},
  {scene: 2, at: (c) => c.s(1), file: 'pop', vol: 0.45},
  {scene: 2, at: (c) => c.s(2), file: 'whoosh2', vol: 0.4},
  {scene: 3, at: () => 10, file: 'hit', vol: 0.6},
  {scene: 3, at: (c) => c.s(1), file: 'impact', vol: 0.75},
  {scene: 4, at: () => 4, file: 'pop', vol: 0.45},
  {scene: 4, at: (c) => c.s(1), file: 'pop', vol: 0.45},
  {scene: 4, at: (c) => c.s(2), file: 'pop', vol: 0.45},
  {scene: 4, at: (c) => c.s(2) + 24, file: 'hit', vol: 0.7},
  {scene: 5, at: () => 0, file: 'clock', vol: 0.3, until: (c) => c.dur},
  {scene: 5, at: (c) => c.s(1), file: 'hit', vol: 0.5},
  {scene: 6, at: () => 0, file: 'heartbeat', vol: 0.3, until: (c) => c.dur},
  {scene: 6, at: (c) => c.s(1), file: 'riser', vol: 0.3, until: (c) => c.s(2)},
  {scene: 6, at: (c) => c.s(2), file: 'hit', vol: 0.6},
  {scene: 7, at: () => 0, file: 'ticks-fast', vol: 0.25, until: (c) => c.s(1)},
  {scene: 7, at: () => 20, file: 'hit', vol: 0.6},
  {scene: 7, at: (c) => c.s(1), file: 'impact', vol: 1.0},
  {scene: 7, at: (c) => c.s(1), file: 'wind', vol: 0.45, until: (c) => c.dur},
  {scene: 8, at: () => 26, file: 'impact', vol: 0.8},
  {scene: 9, at: () => 4, file: 'glitch', vol: 0.2, until: () => 20},
  {scene: 9, at: (c) => c.s(1), file: 'glitch', vol: 0.2, until: (c) => c.s(1) + 16},
  {scene: 9, at: (c) => c.s(2), file: 'glitch', vol: 0.2, until: (c) => c.s(2) + 16},
  {scene: 10, at: () => 0, file: 'wind', vol: 0.35, until: (c) => c.dur},
  {scene: 10, at: (c) => c.s(1), file: 'hit', vol: 0.55},
  {scene: 11, at: () => 0, file: 'heartbeat', vol: 0.35, until: (c) => c.dur},
  {scene: 11, at: (c) => c.s(1), file: 'whoosh', vol: 0.45},
  {scene: 12, at: () => 0, file: 'siren', vol: 0.3, until: (c) => c.w('switched')},
  {scene: 12, at: (c) => c.w('switched'), file: 'impact', vol: 0.8},
  {scene: 13, at: () => 4, file: 'siren', vol: 0.12, until: (c) => c.s(1)},
  {scene: 13, at: (c) => c.s(1), file: 'hit', vol: 0.55},
  {scene: 14, at: () => 0, file: 'clock', vol: 0.3, until: (c) => c.dur},
  {scene: 14, at: () => 60, file: 'whoosh2', vol: 0.4},
  {scene: 15, at: () => 0, file: 'bed', vol: 0.15, until: (c) => c.dur},
  {scene: 15, at: () => 40, file: 'chime', vol: 0.3},
  {scene: 16, at: () => 8, file: 'hit', vol: 0.6},
  {scene: 16, at: (c) => c.s(1) + 4, file: 'hit', vol: 0.7},
  {scene: 16, at: (c) => c.s(2) + 6, file: 'impact', vol: 0.85},
  {scene: 17, at: (c) => c.s(1), file: 'hit', vol: 0.6},
  {scene: 17, at: (c) => c.s(2), file: 'pop', vol: 0.45},
  {scene: 17, at: (c) => c.s(2) + 14, file: 'pop', vol: 0.45},
  {scene: 17, at: (c) => c.s(2) + 28, file: 'pop', vol: 0.45},
  {scene: 17, at: (c) => c.s(3), file: 'jet', vol: 0.4, until: (c) => c.dur},
  {scene: 18, at: () => 10, file: 'ticks-fast', vol: 0.25, until: () => 50},
  {scene: 18, at: () => 50, file: 'hit', vol: 0.6},
  {scene: 18, at: (c) => c.s(1) + 16, file: 'impact', vol: 0.75},
  {scene: 19, at: () => 20, file: 'pop', vol: 0.45},
  {scene: 19, at: (c) => c.s(1), file: 'impact', vol: 0.9},
  {scene: 20, at: () => 0, file: 'wind', vol: 0.25, until: (c) => c.dur},
  {scene: 20, at: (c) => c.s(1), file: 'hit', vol: 0.65},
  {scene: 21, at: () => 6, file: 'pop', vol: 0.45},
  {scene: 21, at: () => 14, file: 'pop', vol: 0.45},
  {scene: 21, at: (c) => c.s(2), file: 'whoosh2', vol: 0.45},
  {scene: 21, at: (c) => c.s(2) + 4, file: 'chime', vol: 0.4},
  {scene: 21, at: (c) => c.s(3), file: 'pop', vol: 0.5},
];

export const Bhopal: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('400 80px Anton'), document.fonts.load('800 40px Inter'), document.fonts.load('400 40px "Special Elite"')])
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{background: '#0b0a09'}}>
      {SCENES.map((Scene, i) => {
        const start = VSTART[i];
        const off = T.sceneStart(i) - start;
        const c = T.cues(i);
        const cue: Cues = {...c, dur: VEND(i) - start, s: (n: number) => c.s(n) + off, e: (n: number) => c.e(n) + off, w: (m: string, nth?: number) => c.w(m, nth) + off};
        const beat = (fr: number) => nextBeat(start + fr) - start;
        return (
          <Sequence key={i} from={start} durationInFrames={VEND(i) - start}>
            <Camera start={start} seed={i}>
              <Scene cue={cue} beat={beat} />
            </Camera>
            {i > 0 ? <CutFlash /> : null}
            {play('fx') && i > 0 ? <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.35, start + fr)} /> : null}
          </Sequence>
        );
      })}
      <Grain />
      <GasClock />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 66%, rgba(0,0,0,0.62) 72%, rgba(0,0,0,0.62) 84%, transparent 90%)', pointerEvents: 'none'}} />
      <Captions lines={T.lines} accent={RED} />
      <ProgressBar total={T.totalFrames} color={RED} />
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
      {play('music') ? <Audio src={staticFile('bhopal/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

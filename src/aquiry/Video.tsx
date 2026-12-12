import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/800.css';
import '@fontsource/anton/400.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {Captions} from '../ui';
import {C, Grain} from './gfx';
import {SegAquiry, SegCollapse, SegConfirm, SegDiary, SegEnd, SegFawcett, SegHook, SegLetter, SegLiars, SegLidar, SegOrellana, SegPayoff, SegPeople, SegProps, SegSkeptics, SegSoil, SegVanish} from './scenes';
import timings from './timings.json';

export const T = createTimeline(timings);
const N = T.lines.length;
type Seg = {C: React.FC<SegProps>; from: number; to: number};
const SEGS: Seg[] = [
  {C: SegHook, from: 0, to: 2},
  {C: SegLiars, from: 3, to: 4},
  {C: SegOrellana, from: 5, to: 6},
  {C: SegDiary, from: 7, to: 9},
  {C: SegVanish, from: 10, to: 12},
  {C: SegFawcett, from: 13, to: 16},
  {C: SegLetter, from: 17, to: 19},
  {C: SegSkeptics, from: 20, to: 22},
  {C: SegSoil, from: 23, to: 26},
  {C: SegLidar, from: 27, to: 29},
  {C: SegConfirm, from: 30, to: 32},
  {C: SegAquiry, from: 33, to: 37},
  {C: SegPeople, from: 38, to: 39},
  {C: SegCollapse, from: 40, to: 42},
  {C: SegPayoff, from: 43, to: 45},
  {C: SegEnd, from: 46, to: 46},
];
const segStart = (s: Seg) => (s.from === 0 ? 0 : T.sceneStart(s.from));
const segEnd = (s: Seg) => (s.to >= N - 1 ? T.totalFrames : T.sceneStart(s.to + 1));
const XF = 12; // cross-fade frames between segments

const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const frame = useCurrentFrame();
  const o = first ? 1 : interpolate(frame, [0, XF], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

// Music: three library scores cross-faded (mystery → discovery → epic), built by scripts in the notes.
const at = (line: number, s = 0) => T.sceneStart(line) + (s ? T.cues(line).s(s) : 0);
const DIPS = [at(4), at(27), at(33), at(40)];
const MIXER = createMix(T.lines, T.totalFrames, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.6});

type Sfx = {frame: number; file: string; vol: number; len?: number};
const SFX: Sfx[] = [
  ...SEGS.slice(1).map((s) => ({frame: segStart(s) - 6, file: 'whoosh2', vol: 0.4})),
  {frame: 0, file: 'wind', vol: 0.25, len: 150},
  {frame: at(1, 1), file: 'pop', vol: 0.4},
  {frame: at(1, 2), file: 'pop', vol: 0.4},
  {frame: at(1, 3), file: 'pop', vol: 0.4},
  {frame: at(2), file: 'riser', vol: 0.25, len: 60},
  {frame: at(2, 1) + 20, file: 'impact', vol: 0.8},
  {frame: T.sceneStart(3) + T.cues(3).w('liar'), file: 'hit', vol: 0.7},
  {frame: at(3, 1), file: 'hit', vol: 0.7},
  {frame: at(3, 2), file: 'impact', vol: 0.8},
  {frame: at(4), file: 'chime', vol: 0.4},
  {frame: at(8), file: 'type', vol: 0.25, len: 240},
  {frame: at(11, 1), file: 'bed', vol: 0.15, len: 200},
  {frame: at(14, 1), file: 'hit', vol: 0.6},
  {frame: at(17), file: 'type', vol: 0.2, len: 150},
  {frame: at(19), file: 'impact', vol: 0.7},
  {frame: at(21, 1), file: 'hit', vol: 0.7},
  {frame: at(27, 1), file: 'impact', vol: 0.8},
  {frame: at(28) - 20, file: 'jet', vol: 0.25, len: 300},
  {frame: at(29), file: 'riser', vol: 0.3, len: 70},
  {frame: at(32), file: 'hit', vol: 0.7},
  {frame: at(33), file: 'impact', vol: 0.85},
  {frame: at(35), file: 'ticks-fast', vol: 0.25, len: 60},
  {frame: at(36), file: 'riser', vol: 0.3, len: 90},
  {frame: at(40) + 30, file: 'impact', vol: 0.85},
  {frame: at(41, 2), file: 'pop', vol: 0.45},
  {frame: at(41, 3), file: 'pop', vol: 0.45},
  {frame: at(42), file: 'wind', vol: 0.3, len: 300},
  {frame: at(45), file: 'whoosh', vol: 0.45},
  {frame: at(46, 1), file: 'chime', vol: 0.45},
];

export const Aquiry: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('900 80px "Playfair Display"'), document.fonts.load('400 40px "Special Elite"'), document.fonts.load('800 40px Inter'), document.fonts.load('400 40px Anton')])
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      {SEGS.map((s, i) => {
        const from = segStart(s);
        const dur = segEnd(s) - from + (i < SEGS.length - 1 ? XF : 0);
        const atS = (line: number, sn = 0) => at(line, sn) - from;
        const w = (line: number, word: string) => T.sceneStart(line) + T.cues(line).w(word) - from;
        const Comp = s.C;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <FadeIn first={i === 0}>
              <Comp at={atS} w={w} dur={dur} />
            </FadeIn>
          </Sequence>
        );
      })}
      <Grain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 78%, rgba(0,0,0,0.55) 90%, rgba(0,0,0,0.7) 100%)', pointerEvents: 'none'}} />
      <Captions lines={T.lines} accent={C.gold} top={960} size={50} side={300} />
      {play('voice')
        ? T.lines.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={`sfx${k}`} from={Math.max(0, x.frame)} durationInFrames={x.len}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, Math.max(0, x.frame) + fr)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('aquiry/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

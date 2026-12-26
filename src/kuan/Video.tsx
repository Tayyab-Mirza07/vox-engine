import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/mukta/devanagari-800.css';
import '@fontsource/mukta/latin-800.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource/rozha-one/latin-400.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import timings from './timings.json';

/**
 * Hindi horror short #1 — "कुएँ वाली आवाज़" (The Voice in the Well). FICTION: an original story, not a true event, made for a
 * separate Hindi horror channel (not Chronos Galaxy). Style after the owner's reference reel (stylised 3D village at night,
 * diyas, torch, a pale ghost reveal): 6 AI stills as `scripts/alive.py` clips, Hindi captions, one jump scare at the end of
 * line 7 (hard cut to the face in the well, sting + flash + shake, then black), and a loop ending that sends the viewer back to
 * line 0.
 */
export const T = createTimeline(timings);
const S = (l: number) => T.sceneStart(l);
const words = (l: number) => timings.lines[l].sentences.flatMap((s) => s.words);
const wk = (l: number, k: number) => f(words(l)[k].start);
const we = (l: number, k: number) => f(words(l)[k].end);
const END = T.totalFrames;
const XF = 8;

/** The jump scare: just after "…अंदर की" has been said. */
const J = we(7, 8) + 8;
const J_FACE = 30;

type Shot = {src: string; from: number; start?: number; scale?: number; origin?: string; gray?: boolean};
const v = (n: string) => `kuan/3d/a-${n}.mp4`;
const SHOTS: Shot[] = [
  {src: v('well'), from: 0},
  {src: v('dadi'), from: S(1)},
  {src: v('well'), from: S(2), start: 30, scale: 1.25, origin: '30% 62%'},
  {src: v('well'), from: S(3), start: 200, scale: 1.55, origin: '33% 66%'},
  {src: v('raju'), from: S(4)},
  {src: v('door'), from: S(5)},
  {src: v('well'), from: S(6), start: 120, scale: 1.8, origin: '33% 66%'},
  {src: v('down'), from: S(7)},
  {src: v('dadi'), from: S(8), start: 120, scale: 1.12, origin: '45% 35%', gray: true},
  {src: v('door'), from: S(9), start: 90, scale: 1.1},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);

const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const len = shotEnd(i) - s.from;
  const inA = i === 0 ? 1 : interpolate(frame, [0, XF], [0, 1], {extrapolateRight: 'clamp'});
  const drift = interpolate(frame, [0, len], [0, 1]);
  const sc = (s.scale ?? 1) * (1 + 0.04 * drift);
  return (
    <AbsoluteFill style={{opacity: inA}}>
      <OffthreadVideo
        src={staticFile(s.src)}
        startFrom={s.start ?? 0}
        muted
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sc}) translate(${2 * Math.sin(frame / 37)}px, ${2 * Math.cos(frame / 29)}px)`, transformOrigin: s.origin ?? '50% 50%', filter: s.gray ? 'saturate(0.35) brightness(0.9)' : undefined}}
      />
    </AbsoluteFill>
  );
};

/** Vignette, cold grade, film grain, and a slow handheld breath on everything. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)'}} />
      <AbsoluteFill style={{background: 'rgba(20,60,80,0.10)', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
        <svg width="1080" height="1920">
          <filter id="kgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#kgrain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** Hard cut to the face in the well: 1.3× → 1×, a white flash, a shake that dies out, then black. */
const Scare: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - J;
  if (d < 0 || frame >= S(8)) return null;
  if (d >= J_FACE) {
    const o = interpolate(frame, [S(8) - 10, S(8)], [1, 0], {extrapolateLeft: 'clamp'});
    return <AbsoluteFill style={{background: '#000', opacity: o}} />;
  }
  const k = Math.exp(-d / 9);
  const sx = 26 * k * Math.sin(d * 2.7);
  const sy = 20 * k * Math.cos(d * 3.3);
  const sc = interpolate(d, [0, 6, J_FACE], [1.35, 1.05, 1.0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile('kuan/ai/ghost.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${sx}px, ${sy}px) scale(${sc})`, filter: `contrast(1.2) brightness(${1 + 0.4 * k})`}} />
      {d < 4 ? <AbsoluteFill style={{background: '#fff', opacity: 0.85 - d * 0.2}} /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const HIND = '"Mukta", sans-serif';
const TITLE = '"Rozha One", serif';

/** Hindi captions: the current sentence in chunks of ≤ 4 words, spoken word in yellow. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (frame >= J && frame < S(8)) return null;
  for (const l of T.lines)
    for (const s of l.sentences) {
      if (t < s.start - 0.05 || t > s.end + 0.25) continue;
      const ws = s.words;
      const chunks: (typeof ws)[] = [];
      for (let i = 0; i < ws.length; i += 4) chunks.push(ws.slice(i, i + 4));
      if (chunks.length > 1 && chunks.at(-1)!.length === 1) chunks.at(-2)!.push(chunks.pop()![0]);
      const c = chunks.find((ch) => t <= ch.at(-1)!.end + 0.05) ?? chunks.at(-1)!;
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1280, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px'}}>
          {c.map((w, i) => {
            const on = t >= w.start - 0.03 && t < w.end;
            const said = t >= w.end;
            return (
              <span key={i} style={{fontFamily: HIND, fontWeight: 800, fontSize: 92, lineHeight: 1.25, color: on ? '#ffd23f' : '#fff', opacity: on || said ? 1 : 0.55, transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
                {w.w}
              </span>
            );
          })}
        </div>
      );
    }
  return null;
};

/** Frame-1 title (readable at frame 0) + the permanent "fiction" tag. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const until = wk(0, 5);
  const o = interpolate(frame, [until - 8, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      {o > 0 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 230, textAlign: 'center', opacity: o}}>
          <div style={{fontFamily: TITLE, fontSize: 150, lineHeight: 1.1, color: '#f3e7d0', textShadow: '0 10px 40px #000, 0 0 30px rgba(120,220,255,0.35)'}}>कुएँ वाली</div>
          <div style={{fontFamily: TITLE, fontSize: 170, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 10px 40px #000'}}>आवाज़</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', right: 36, top: 40, fontFamily: HIND, fontWeight: 800, fontSize: 30, color: '#fff', background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '2px 14px'}}>काल्पनिक कहानी · FICTION</div>
    </>
  );
};

type Fx = {at: number; file: string; vol: number; until?: number; loop?: boolean};
const SFX: Fx[] = [
  {at: 0, file: 'wind', vol: 0.22, until: J - 40, loop: true},
  {at: 0, file: 'ku-thunder', vol: 0.3},
  {at: wk(0, 11), file: 'ku-rev', vol: 0.3},
  {at: wk(0, 16), file: 'ku-owl', vol: 0.3},
  {at: wk(1, 0), file: 'ku-creak', vol: 0.18},
  {at: wk(1, 12), file: 'ku-puff', vol: 0.25},
  {at: wk(2, 3), file: 'ku-dog', vol: 0.12},
  {at: wk(2, 10), file: 'ku-dog', vol: 0.08},
  {at: S(3), file: 'ku-plop', vol: 0.4},
  {at: wk(3, 3), file: 'ku-swell', vol: 0.3, until: S(4)},
  {at: wk(4, 9), file: 'ku-rope', vol: 0.35},
  {at: wk(4, 14), file: 'ku-pant', vol: 0.25, until: S(5)},
  {at: wk(4, 14), file: 'ku-step', vol: 0.4},
  {at: wk(4, 14) + 9, file: 'ku-step', vol: 0.35},
  {at: S(5), file: 'ku-creak', vol: 0.3},
  {at: wk(5, 9), file: 'ku-boom', vol: 0.35},
  {at: S(6), file: 'ku-heart', vol: 0.35, until: J, loop: true},
  {at: wk(6, 4), file: 'ku-plop', vol: 0.35},
  {at: wk(6, 11) - 30, file: 'ku-rev', vol: 0.35},
  {at: S(7), file: 'ku-swell', vol: 0.35, until: J},
  {at: J - 1, file: 'ku-sting', vol: 1.0},
  {at: J, file: 'ku-splash', vol: 0.7},
  {at: J, file: 'impact', vol: 0.6},
  {at: S(8), file: 'ku-owl', vol: 0.25},
  {at: S(8) + 20, file: 'ku-thunder', vol: 0.2},
  {at: wk(8, 7) - 25, file: 'ku-rev', vol: 0.25},
  {at: wk(9, 6), file: 'ku-boom', vol: 0.4},
  {at: wk(9, 8), file: 'ku-creak', vol: 0.2},
];
/** The music drops out ~1.3 s before the scare (dead quiet), then comes back for the ending. */
const MIXER = createMix(T.lines, END, {dips: [J], musicGain: 0.9, musicUnderVoice: 0.6});
const musicVol = (fr: number) => MIXER.music(fr) * (fr > J - 40 && fr < S(8) ? 0 : 1);

export const Kuan: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Mukta"', '400 60px "Rozha One"'].map((x) => document.fonts.load(x, 'कुआँ').catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
          <ShotView s={s} i={i} />
        </Sequence>
      ))}
      <Grade />
      <Scare />
      <Title />
      <Captions />
      {play('voice')
        ? T.lines.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SHOTS.map((s, i) =>
            i === 0 ? null : (
              <Sequence key={`cut${i}`} from={Math.max(0, s.from - 6)} durationInFrames={40}>
                <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.08, s.from - 6 + fr)} />
              </Sequence>
            ),
          )
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} loop={x.loop} volume={(fr) => (x.file === 'ku-sting' || x.file === 'impact' || x.file === 'ku-splash' ? x.vol : MIXER.fx(x.vol, x.at + fr))} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('kuan/music.mp3')} volume={(fr) => musicVol(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Shorts cover: the face in the well + the title. */
export const KuanThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('kuan/ai/ghost.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)', transformOrigin: '50% 30%'}} />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 45%, rgba(0,0,0,0.92) 75%)'}} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 1180, textAlign: 'center'}}>
      <div style={{fontFamily: TITLE, fontSize: 150, lineHeight: 1.1, color: '#f3e7d0', textShadow: '0 10px 40px #000'}}>कुएँ वाली</div>
      <div style={{fontFamily: TITLE, fontSize: 180, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 10px 40px #000'}}>आवाज़</div>
      <div style={{fontFamily: HIND, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 18}}>रात 3 बजे… माँ की आवाज़ में</div>
    </div>
    <div style={{position: 'absolute', right: 36, top: 40, fontFamily: HIND, fontWeight: 800, fontSize: 30, color: '#fff', background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '2px 14px'}}>काल्पनिक कहानी · FICTION</div>
  </AbsoluteFill>
);

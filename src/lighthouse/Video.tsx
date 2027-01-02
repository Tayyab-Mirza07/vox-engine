import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/mukta/devanagari-800.css';
import '@fontsource/mukta/latin-800.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource/rozha-one/latin-400.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import shots from './shots.json';
import timings from './timings.json';

/**
 * Hindi horror short #2 for the channel "Khaufzada", series "Akele ki Night Duty": "आख़िरी लाइटहाउस" (The Last Lighthouse). FICTION.
 * Built and animated in Blender (`scripts/lighthouse3d/film.py`, which also writes shots.json); a separate voice for each character
 * (`scripts/lighthouse3d/voices.py`). One jump scare after line 9; the last shot is the first one again, so the Short loops.
 */
export const T = createTimeline(timings);
const words = (l: number) => T.lines[l].sentences.flatMap((s) => s.words);
const wk = (l: number, k: number) => f(words(l)[k].start);
const we = (l: number, k: number) => f(words(l).at(k)!.end);
const END = T.totalFrames;
const SH = shots.shots as [number, number, string][];
const J = shots.J;
const J_FACE = shots.JF;
/** The picture comes back (dawn). */
const BACK = J + J_FACE + SH[15][1] - SH[15][0];
const inShot = (fr: number, ...names: string[]) => SH.some(([a, b, n]) => fr >= a && fr < b && names.includes(n));

const Film: React.FC = () => <OffthreadVideo src={staticFile('lighthouse/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
/** Shot changes (soft whoosh on each), without the scare and the return from black. */
const CUTS = SH.slice(1).map((s) => s[0]).filter((c) => c < J || c > BACK);

/** Slanted storm rain over the outside shots; two depths, wraps around. */
const Rain: React.FC = () => {
  const frame = useCurrentFrame();
  if (!inShot(frame, 's_wide', 's_far', 's_near')) return null;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 150}, (_, i) => {
        const near = i % 3 === 0;
        const v = near ? 150 : 95;
        const len = near ? 130 : 70;
        const y = ((random(`y${i}`) * 2200 + frame * v * (0.85 + random(`v${i}`) * 0.3)) % 2200) - 180;
        const x = ((random(`x${i}`) * 1500 - y * 0.22 + 3000) % 1500) - 150;
        return <line key={i} x1={x} y1={y} x2={x - len * 0.22} y2={y + len} stroke="#cfe4f2" strokeWidth={near ? 3 : 1.6} strokeLinecap="round" opacity={near ? 0.2 : 0.13} />;
      })}
    </svg>
  );
};

/** Vignette, cold grade, film grain, and a slow handheld breath on everything. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'rgba(20,60,80,0.10)', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
        <svg width="1080" height="1920">
          <filter id="lgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#lgrain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** Hard cut to the face on the glass: zoom punch, a white flash, a shake that dies out, then black until dawn. */
const Scare: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - J;
  if (d < 0 || frame >= BACK + 14) return null;
  if (d >= J_FACE) return <AbsoluteFill style={{background: '#000', opacity: interpolate(frame, [BACK, BACK + 14], [1, 0], {extrapolateLeft: 'clamp'})}} />;
  const k = Math.exp(-d / 9);
  const sc = interpolate(d, [0, 5, J_FACE], [1.4, 1.1, 1.2], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('lighthouse/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '50% 50%', transform: `translate(${26 * k * Math.sin(d * 2.7)}px, ${20 * k * Math.cos(d * 3.3)}px) scale(${sc})`, filter: `contrast(1.2) brightness(${1 + 0.4 * k})`}} />
      {d < 4 ? <AbsoluteFill style={{background: '#fff', opacity: 0.85 - d * 0.2}} /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const HIND = '"Mukta", sans-serif';
const TITLE = '"Rozha One", serif';

/** Hindi captions: the current sentence in chunks of ≤ 4 words, spoken word in yellow. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (frame >= J && frame < BACK) return null;
  for (const l of T.lines)
    for (const s of l.sentences) {
      if (t < s.start - 0.05 || t > s.end + 0.25) continue;
      const ws = s.words;
      const chunks: (typeof ws)[] = [];
      for (let i = 0; i < ws.length; i += 4) chunks.push(ws.slice(i, i + 4));
      if (chunks.length > 1 && chunks.at(-1)!.length === 1) chunks.at(-2)!.push(chunks.pop()![0]);
      const c = chunks.find((ch) => t <= ch.at(-1)!.end + 0.05) ?? chunks.at(-1)!;
      const book = frame >= 1688 && frame < 1902; // pale logbook page: dark band, and above the handwriting in the wide shot
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: book && frame < 1848 ? 170 : 1280, background: book ? 'rgba(0,0,0,0.72)' : undefined, borderRadius: 24, padding: '8px 10px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px'}}>
          {c.map((w, i) => {
            const on = t >= w.start - 0.03 && t < w.end;
            const said = t >= w.end;
            return (
              <span key={i} style={{fontFamily: HIND, fontWeight: 800, fontSize: 84, lineHeight: 1.2, color: on ? '#ffd23f' : '#fff', opacity: on || said ? 1 : 0.55, transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
                {w.w}
              </span>
            );
          })}
        </div>
      );
    }
  return null;
};

const Tag: React.FC = () => <div style={{position: 'absolute', right: 36, top: 40, fontFamily: HIND, fontWeight: 800, fontSize: 30, color: '#fff', background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '2px 14px'}}>KAALPANIK KAHANI · FICTION</div>;

/** Frame-1 title (readable at frame 0), above the lamp room. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [SH[0][1] - 8, SH[0][1]], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? (
    <div style={{position: 'absolute', left: 40, right: 40, top: 112, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: TITLE, fontSize: 118, lineHeight: 1.12, color: '#f3e7d0', textShadow: '0 8px 34px #000'}}>Aakhri</div>
      <div style={{fontFamily: TITLE, fontSize: 158, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 8px 34px #000'}}>Lighthouse</div>
    </div>
  ) : null;
};

type Fx = {at: number; file: string; vol: number; until?: number; loop?: boolean};
const bed = (names: string[], file: string, vol: number): Fx[] => SH.filter(([, , n]) => names.includes(n)).map(([a, b]) => ({at: a, until: b, file, vol, loop: true}));
const RAW = ['ku-sting', 'impact', 'lc-boom', 'st-knock'];
const SFX: Fx[] = [
  // outside: storm; inside: the same storm, far away
  ...bed(['s_wide', 's_far', 's_near'], 'lc-waves', 0.75),
  ...bed(['s_wide', 's_far', 's_near'], 'lk-wind', 0.55),
  {at: 0, file: 'rain', vol: 0.3, until: J - 27, loop: true},
  {at: SH[16][0], file: 'bm-birds', vol: 0.12, until: SH[18][0], loop: true},
  {at: SH[16][0], file: 'lc-waves', vol: 0.28, until: SH[18][0], loop: true},
  ...shots.bolts.filter((_, i) => i !== 1 && i !== 3).map((b, i) => ({at: b + 5, file: i % 2 ? 'thunder' : 'ku-thunder', vol: 0.55})),
  {at: 20, file: 'sc-foghorn', vol: 0.4},
  // the rule on the door
  {at: SH[1][0], file: 'ku-boom', vol: 0.4},
  {at: SH[1][0] + 6, file: 'bm-chain', vol: 0.22},
  {at: SH[2][0] + 10, file: 'st-floor', vol: 0.2},
  // the radio
  {at: SH[3][0] - 8, file: 'lk-static', vol: 0.5, until: we(2, -1) + 14, loop: true},
  {at: SH[3][0] - 10, file: 'glitch', vol: 0.2},
  {at: SH[11][0] - 4, file: 'lk-static', vol: 0.55, until: we(8, -1) + 10, loop: true},
  {at: SH[11][0] - 6, file: 'glitch', vol: 0.24},
  // he comes closer
  {at: wk(3, 7) - 4, file: 'ku-boom', vol: 0.45},
  {at: wk(4, 3) - 26, file: 'ku-rev', vol: 0.3},
  {at: wk(4, 3) - 2, file: 'ku-boom', vol: 0.55},
  {at: SH[7][0], file: 'ku-gasp', vol: 0.3},
  {at: SH[7][0], file: 'ku-heart', vol: 0.3, until: SH[8][0], loop: true},
  // three o'clock, three knocks
  {at: SH[8][0], file: 'st-clock', vol: 0.7, until: SH[9][0], loop: true},
  ...shots.knocks.map((k) => ({at: k - 1, file: 'st-knock', vol: 0.95})),
  ...shots.knocks.map((k) => ({at: k, file: 'ku-boom', vol: 0.3})),
  ...shots.beats.flatMap((k) => [{at: k - 1, file: 'st-knock', vol: 0.4}, {at: k + 1, file: 'bm-chain', vol: 0.18}]),
  // to the window
  {at: SH[12][0], file: 'ku-heart', vol: 0.55, until: J - 24, loop: true},
  {at: SH[13][0], file: 'st-floor', vol: 0.24},
  {at: SH[13][0] + 34, file: 'st-floor', vol: 0.24},
  {at: SH[13][0], file: 'ku-swell', vol: 0.5, until: J - 24},
  {at: J - 1, file: 'ku-sting', vol: 1},
  {at: J, file: 'impact', vol: 0.6},
  {at: J, file: 'lc-boom', vol: 0.5},
  // morning
  {at: wk(10, 6), file: 'np-page', vol: 0.25},
  {at: wk(11, 7) - 28, file: 'ku-rev', vol: 0.3},
  {at: wk(11, 7), file: 'ku-boom', vol: 0.5},
  {at: SH[18][0], file: 'np-page', vol: 0.2},
  {at: SH[19][0] + 6, file: 'lk-static', vol: 0.4, until: SH[20][0]},
  {at: SH[20][0] + 14, file: 'st-knock', vol: 0.5},
  {at: SH[21][0], file: 'sc-foghorn', vol: 0.22},
];
/** The music drops out before the knocks and before the scare (dead quiet), then comes back at dawn. */
const MIXER = createMix(T.lines, END, {dips: [shots.knocks[0], J], musicGain: 0.85, musicUnderVoice: 0.6});
const musicVol = (fr: number) => MIXER.music(fr) * (fr > J - 28 && fr < BACK ? 0 : 1);

export const Lighthouse: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Mukta"', '400 60px "Rozha One"'].map((x) => document.fonts.load(x, 'Aakhri Lighthouse').catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Film />
      <Rain />
      <Grade />
      <Scare />
      <Title />
      <Tag />
      <Captions />
      {play('voice') ? T.lines.map((line) => <Sequence key={line.index} from={f(line.start)}><Audio src={staticFile(line.file)} /></Sequence>) : null}
      {play('fx') ? CUTS.map((c, i) => <Sequence key={`cut${i}`} from={Math.max(0, c - 6)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.07, c - 6 + fr)} /></Sequence>) : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} loop={x.loop} volume={(fr) => (RAW.includes(x.file) && x.vol > 0.45 ? x.vol : MIXER.fx(x.vol, x.at + fr)) * (x.loop && x.until ? Math.min(1, fr / 5, (x.until - x.at - fr) / 5) : 1)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('lighthouse/music.mp3')} volume={(fr) => musicVol(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Shorts cover: the drowned keeper on the glass + the title. */
export const LighthouseThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('lighthouse/3d/cover.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'translateY(-170px)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 58%, rgba(0,0,0,0.94) 76%, #000 90%)'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 1310, textAlign: 'center'}}>
      <div style={{fontFamily: TITLE, fontSize: 130, lineHeight: 1.12, color: '#f3e7d0', textShadow: '0 10px 40px #000'}}>Aakhri</div>
      <div style={{fontFamily: TITLE, fontSize: 184, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 10px 40px #000'}}>Lighthouse</div>
      <div style={{fontFamily: HIND, fontWeight: 800, fontSize: 56, color: '#fff', marginTop: 14}}>Raat 3 baje darwaza mat kholna</div>
    </div>
    <Tag />
  </AbsoluteFill>
);

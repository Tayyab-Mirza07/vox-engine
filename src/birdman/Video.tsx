import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ALCATRAZ · THE BIRDMAN — Robert Stroud: the "Birdman of Alcatraz" never kept a bird on Alcatraz.
 * Hybrid episode (Joughin template): AI stills with a slow camera, real photos as framed prints,
 * and three code-made 3D shots rendered in C++ (`scripts/birdman3d/shots.cpp` → `public/birdman/3d/{A,B,C}.mp4`):
 * A Alcatraz at night with the lighthouse beams, B the island in morning fog, C a Leavenworth cell full of canary cages.
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const CANARY = '#ffd23f';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pan?: [number, number];
  pos?: string;
  /** a 3D clip (code-made); start offset in frames */
  clip?: {start?: number};
  /** real photo shown as a framed print over a blurred illustration */
  photo?: {bg: string; credit: string; pos?: string; h?: number; w?: number};
  /** blurred background only (a card sits on top) */
  blur?: boolean;
};
const ai = (n: string) => `birdman/ai/${n}.jpg`;
const ph = (n: string) => `birdman/photos/${n}.jpg`;
const d3 = (n: string) => `birdman/3d/${n}.mp4`;
const MUG = 'Robert Stroud, Alcatraz inmate 594, 1951 · U.S. Dept. of Justice · public domain';

const SHOTS: Shot[] = [
  {src: d3('A'), from: 0, clip: {}},
  {src: ph('stroud'), from: g(0, 'killed') - 4, photo: {bg: ai('cell'), credit: MUG, h: 420, w: 900, pos: '50% 40%'}},
  {src: ai('cell'), from: g(0, 'And') - 4, zoom: [1.14, 1.02]},
  {src: d3('A'), from: S(1), clip: {start: 60}},
  {src: ai('juneau'), from: g(1, 'Alaska') - 4, zoom: [1.16, 1.02], pan: [0, 30]},
  {src: ai('juneau'), from: g(2, '12') - 4, zoom: [1.08, 1.2], pos: '60% 60%'},
  {src: ai('dining'), from: S(3), zoom: [1.02, 1.14], pan: [0, -20]},
  {src: ai('dining'), from: g(3, 'Stroud') - 4, zoom: [1.25, 1.4], pos: '50% 45%'},
  {src: ai('dining'), from: S(4), blur: true},
  {src: ai('letter'), from: g(4, 'Then') - 4, zoom: [1.14, 1.02]},
  {src: ph('wilson'), from: S(5), photo: {bg: ai('letter'), credit: 'President Woodrow Wilson, 1919 · Harris & Ewing · public domain', h: 640, w: 520, pos: '50% 30%'}},
  {src: ai('cell'), from: g(5, 'warden') - 4, zoom: [1.2, 1.06], pos: '45% 50%'},
  {src: ai('sparrow'), from: S(6), zoom: [1.14, 1.02], pos: '55% 50%'},
  {src: d3('C'), from: g(6, 'Then') - 4, clip: {}},
  {src: ai('canaries'), from: g(7, 'mixed') - 4, zoom: [1.02, 1.12]},
  {src: ai('canaries'), from: S(8), zoom: [1.22, 1.1], pos: '70% 40%'},
  {src: d3('A'), from: g(8, 'prison') - 4, clip: {start: 110}},
  {src: ph('stroud'), from: S(9), photo: {bg: ai('cell'), credit: MUG, h: 420, w: 900, pos: '50% 40%'}},
  {src: ai('cell'), from: g(9, 'No') - 4, zoom: [1.02, 1.16]},
  {src: ai('theater'), from: S(10), zoom: [1.14, 1.0], pan: [0, -30]},
  {src: ai('theater'), from: S(11), zoom: [1.3, 1.16], pos: '50% 35%'},
  {src: ai('hospital'), from: S(12), blur: true},
  {src: ai('hospital'), from: g(12, 'In') - 4, zoom: [1.02, 1.14]},
  {src: ai('hospital'), from: S(13), zoom: [1.35, 1.5], pos: '45% 70%'},
  {src: ai('canaries'), from: S(14), blur: true},
  {src: ai('canaries'), from: g(14, 'His') - 4, zoom: [1.1, 1.0]},
  {src: d3('B'), from: g(14, 'On') - 4, clip: {}},
  {src: ai('cell'), from: S(15), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(15);

const Blurred: React.FC<{src: string}> = ({src}) =>
  src.endsWith('.mp4') ? (
    <OffthreadVideo src={staticFile(src)} muted startFrom={150} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.5)', transform: 'scale(1.1)'}} />
  ) : (
    <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.42)', transform: 'scale(1.1)'}} />
  );

const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const len = shotEnd(i) - s.from + XF;
  const t = Math.min(1, frame / len);
  const ease = t * t * (3 - 2 * t);
  const zoom = s.zoom ?? [1.0, 1.06];
  const z = zoom[0] + (zoom[1] - zoom[0]) * ease;
  const pan = s.pan ?? [0, 0];
  const op = interpolate(frame, [0, XF], [i === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  if (s.blur) {
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.src} />
      </AbsoluteFill>
    );
  }
  if (s.clip) {
    return (
      <AbsoluteFill style={{opacity: op, background: '#000'}}>
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={s.clip.start ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.5) 100%)'}} />
      </AbsoluteFill>
    );
  }
  if (s.photo) {
    const h = s.photo.h ?? 760;
    const w = s.photo.w ?? 860;
    const e = enter(frame, 0, 14);
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.photo.bg} />
        <div style={{position: 'absolute', left: (1080 - w) / 2, top: 600 + (640 - h) / 2, width: w, transform: `scale(${(0.96 + 0.04 * e.s) * (1 + 0.04 * ease)}) rotate(-1.5deg)`, background: '#fffaf0', padding: 18, paddingBottom: 64, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile(s.src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: s.photo.pos ?? '50% 50%', display: 'block', filter: 'sepia(0.2) contrast(1.05)'}} />
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 16, fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden'}}>REAL PHOTO · {s.photo.credit}</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `translate(${pan[0] * ease}px, ${pan[1] * ease}px) scale(${z})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** A label pinned to something in the picture: a dot, a leader line and a tag. */
const Tag: React.FC<{at: number; until: number; x: number; y: number; dx?: number; dy?: number; text: string; bg?: string; fg?: string; size?: number}> = ({at, until, x, y, dx = 0, dy = -120, text, bg = PAPER_T, fg = INK, size = 44}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at);
  const line = Math.min(1, (frame - at) / 8);
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  const tx = x + dx;
  const ty = y + dy;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={12 + 4 * Math.sin(frame / 5)} fill="none" stroke={bg} strokeWidth={5} />
        <circle cx={x} cy={y} r={7} fill={bg} />
        <line x1={x} y1={y} x2={x + (tx - x) * line} y2={y + (ty - y) * line} stroke={bg} strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: `translate(-50%, ${dy > 0 ? '0' : '-100%'}) scale(${e.s})`, transformOrigin: dy > 0 ? '50% 0' : '50% 100%', whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 22px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>
    </div>
  );
};

const Label: React.FC<{at: number; until: number; y: number; text: string; bg?: string; fg?: string; size?: number; x?: number}> = ({at, until, y, text, bg = PAPER_T, fg = INK, size = 44, x = 540}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at);
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, opacity: out, transform: `translate(-50%, 0) scale(${e.s})`, whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 24px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>;
};

const Question: React.FC<{at: number; until: number; text: string; color?: string; y?: number; size?: number}> = ({at, until, text, color = PAPER_T, y = 330, size = 100}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const fd = Math.max(1, Math.min(6, Math.floor((until - at) / 2) - 1));
  const o = interpolate(frame, [at, at + fd, until - fd, until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: o, fontFamily: F.head, fontSize: size, lineHeight: 1.02, color, textShadow: '0 6px 24px rgba(0,0,0,0.9)', transform: `translateY(${(1 - o) * 20}px)`}}>{text}</div>;
};

const During: React.FC<{at: number; until: number; children: React.ReactNode}> = ({at, until, children}) => {
  const frame = useCurrentFrame();
  return frame >= at && frame < until ? <>{children}</> : null;
};

/** Poster title on the very first frame (no fade-in: readable at frame 0). */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 240, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>THE BIRDMAN OF ALCATRAZ</div>
      <div style={{fontFamily: F.head, fontSize: 176, lineHeight: 0.95, color: PAPER_T, marginTop: 18, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>NOT ONE<br /><span style={{color: CANARY}}>BIRD.</span></div>
    </div>
  );
};

/** Leavenworth vs Alcatraz: where the birds really were. */
const Compare: React.FC<{at: number; until: number; right: number}> = ({at, until, right}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const er = frame >= right ? enter(frame, right, 12) : {s: 0};
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const col = (title: string, years: string, big: string, sub: string, bg: string, fg: string, s: number) => (
    <div style={{flex: 1, background: bg, border: `6px solid ${INK}`, padding: '22px 16px', textAlign: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 1.2)}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: fg}}>{title}</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, color: fg, opacity: 0.7, marginTop: 4}}>{years}</div>
      <div style={{fontFamily: F.head, fontSize: 150, lineHeight: 1, color: fg, marginTop: 16}}>{big}</div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: fg, marginTop: 8}}>{sub}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 620, opacity: out, display: 'flex', gap: 28, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      {col('LEAVENWORTH', '1920 – 1942', 'HUNDREDS', 'OF CANARIES', CANARY, INK, 1)}
      {col('ALCATRAZ', '1942 – 1959', '0', 'BIRDS', '#1d2230', PAPER_T, er.s)}
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || s.blur || frame >= CTA_FROM) return null;
  const text = s.clip ? '3D ILLUSTRATION' : 'AI ILLUSTRATION';
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>{text}</div>;
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = g(15, 'Watch');
  const fol = g(15, 'follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.5)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 2} until={w - 2} text="3 MEN. NEVER FOUND." y={280} size={100} />
      <Question at={w} until={END} text="THE ESCAPE" color={HI} y={300} size={110} />
      <div style={{position: 'absolute', left: 310, top: 470, width: 460, transform: `rotate(-2deg) scale(${enter(frame, CTA_FROM + 4).s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
          <Img src={staticFile('birdman/cta/alcatraz.jpg')} style={{width: '100%', height: 540, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · ESCAPE FROM ALCATRAZ</div>
      </div>
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['NOT ONE BIRD', 'THE QUESTION', 'THE FIRST KILLING', 'THE GUARD', 'THE SENTENCE', 'SPARED', 'THE BIRDS', 'THE BIRD DOCTOR', 'TAKEN AWAY', 'INMATE 594', 'THE LEGEND', 'THE CAMPAIGN', 'THE END', 'THE NEXT DAY', 'THE TRUTH', 'NEXT FILE'];
const DATE = ['ALCATRAZ', 'ALASKA', '1909', '1916', '1916', '1920', '1920', '1920s – 1930s', '1942', '1942 – 1959', '1955 · 1962', '1962', '1959 – 1963', '22 NOV 1963', 'THE TRUTH', 'NEXT FILE'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="ALCATRAZ · THE BIRDMAN" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'az-current', vol: 0.2, until: g(0, 'killed') - 4},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'Alcatraz') - 6, file: 'az-horn', vol: 0.25},
  {at: g(0, 'killed') - 4, file: 'bm-gate', vol: 0.4, shake: 5},
  {at: g(0, 'And') - 4, file: 'whoosh2', vol: 0.25},
  {at: g(0, 'single'), file: 'bm-wings', vol: 0.3},
  {at: S(1), file: 'riser', vol: 0.22, until: g(1, 'Alaska') - 4},
  {at: S(1), file: 'az-current', vol: 0.16, until: g(1, 'Alaska') - 4},
  {at: g(1, 'Alaska') - 4, file: 'lk-wind', vol: 0.16, until: S(3)},
  {at: g(1, 'Alaska'), file: 'bm-snow', vol: 0.35},
  {at: g(1, '1909') + 8, file: 'bm-snow', vol: 0.3},
  {at: g(2, 'shot'), file: 'impact', vol: 0.45, shake: 6},
  {at: g(2, '12'), file: 'bm-gavel', vol: 0.45},
  {at: g(2, 'why'), file: 'heartbeat', vol: 0.3, until: S(3)},
  {at: S(3), file: 'whoosh2', vol: 0.3},
  {at: g(3, 'reported'), file: 'bm-page', vol: 0.4},
  {at: g(3, 'dining'), file: 'jg-clink', vol: 0.35},
  {at: g(3, 'stabbed'), file: 'impact', vol: 0.5, shake: 7},
  {at: g(4, 'death'), file: 'bm-gavel', vol: 0.5},
  {at: g(4, 'hanging'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: g(4, 'mother'), file: 'az-pencil', vol: 0.35},
  {at: g(4, 'plea'), file: 'az-envelope', vol: 0.4},
  {at: g(4, 'Would'), file: 'heartbeat', vol: 0.3, until: S(5)},
  {at: S(5), file: 'az-shutter', vol: 0.45},
  {at: g(5, 'spared'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: g(5, 'solitary'), file: 'bm-gate', vol: 0.45, shake: 4},
  {at: g(5, 'what'), file: 'heartbeat', vol: 0.3, until: S(6)},
  {at: g(6, 'sparrows'), file: 'bm-wings', vol: 0.3},
  {at: g(6, 'Then') - 4, file: 'bm-birds', vol: 0.3, until: S(8)},
  {at: g(6, 'hundreds'), file: 'hit', vol: 0.35, shake: 3},
  {at: g(7, 'science'), file: 'jg-clink', vol: 0.35},
  {at: g(7, 'wrote'), file: 'bm-type', vol: 0.4},
  {at: g(7, 'wrote') + 7, file: 'bm-type', vol: 0.35},
  {at: g(7, 'Diseases', 1), file: 'bm-type', vol: 0.4},
  {at: g(7, 'America'), file: 'bm-page', vol: 0.35},
  {at: g(7, 'why'), file: 'heartbeat', vol: 0.3, until: S(8)},
  {at: g(8, 'brewing'), file: 'jg-pour', vol: 0.35},
  {at: g(8, 'alcohol'), file: 'az-stamp', vol: 0.45, shake: 4},
  {at: g(8, 'prison') - 4, file: 'az-current', vol: 0.22, until: S(9)},
  {at: g(8, 'Alcatraz') - 4, file: 'az-horn', vol: 0.35},
  {at: S(9), file: 'bm-lock', vol: 0.45},
  {at: g(9, '594'), file: 'az-shutter', vol: 0.45},
  {at: g(9, 'No') - 4, file: 'bm-gate', vol: 0.4, shake: 5},
  {at: g(9, 'canaries'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: g(9, '17'), file: 'hit', vol: 0.4, shake: 3},
  {at: g(9, 'Remember'), file: 'riser', vol: 0.22, until: S(10)},
  {at: S(10), file: 'whoosh2', vol: 0.3},
  {at: g(10, 'book'), file: 'bm-page', vol: 0.4},
  {at: g(10, '1962'), file: 'bm-clap', vol: 0.5},
  {at: g(10, 'Burt'), file: 'bm-shutter', vol: 0.4},
  {at: g(10, 'hit'), file: 'bm-crowd', vol: 0.25},
  {at: g(10, 'four'), file: 'chime', vol: 0.3},
  {at: g(11, 'campaigned'), file: 'bm-cheer', vol: 0.2},
  {at: g(11, 'fame'), file: 'heartbeat', vol: 0.3, until: S(12)},
  {at: g(12, 'Never'), file: 'impact', vol: 0.5, shake: 7},
  {at: g(12, 'In') - 4, file: 'whoosh2', vol: 0.28},
  {at: g(12, 'died'), file: 'hit', vol: 0.35},
  {at: g(13, '54'), file: 'hit', vol: 0.4, shake: 3},
  {at: g(13, '42'), file: 'hit', vol: 0.35},
  {at: g(13, 'news'), file: 'bm-type', vol: 0.35},
  {at: g(13, 'Kennedy'), file: 'impact', vol: 0.45, shake: 5},
  {at: S(14), file: 'swipe', vol: 0.3},
  {at: g(14, 'His') - 4, file: 'bm-birds', vol: 0.25, until: g(14, 'On') - 4},
  {at: g(14, 'On') - 4, file: 'az-horn', vol: 0.3},
  {at: g(14, 'On') - 4, file: 'az-current', vol: 0.18, until: S(15)},
  {at: g(14, 'killer'), file: 'bm-gate', vol: 0.4, shake: 4},
  {at: g(14, 'legend'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: S(15), file: 'swipe', vol: 0.4},
  {at: g(15, 'follow'), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [g(9, 'No'), g(13, 'Kennedy'), g(14, 'killer')];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const fr = useCurrentFrame();
  let sx = 0;
  let sy = 0;
  for (const s of SHAKES) {
    const d = fr - s.at;
    if (d < 0 || d > 16) continue;
    const a = (s.shake as number) * (1 - d / 16) ** 2;
    sx += Math.sin(d * 2.7 + s.at) * a;
    sy += Math.cos(d * 3.1 + s.at) * a;
  }
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>{children}</AbsoluteFill>;
};

export const Birdman: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>

      {/* 0 — hook: poster frame on the 3D island */}
      <Poster until={g(0, 'real') - 2} />
      <Label at={g(0, 'killed') - 2} until={g(0, 'And') - 4} y={330} text="IN REAL LIFE: HE KILLED 2 MEN" bg={RED} fg="#fff" size={48} />
      <Label at={g(0, 'And')} until={S(1)} y={330} text="AND ON ALCATRAZ…" size={56} />
      <During at={g(0, 'single')} until={S(1)}><Stamp text="0 BIRDS" at={g(0, 'single')} x={540} y={900} size={150} /></During>
      {/* 1 — master loop */}
      <Question at={S(1)} until={g(1, 'It') - 2} text="HOW DID A KILLER BECOME “THE BIRDMAN”?" color={HI} y={300} size={96} />
      <Label at={g(1, 'Alaska')} until={S(2)} y={330} text="IT STARTED IN ALASKA · 1909" bg={HI} size={46} />
      {/* 2 — Juneau */}
      <Label at={S(2) + 6} until={g(2, 'shot') - 2} y={330} text="ROBERT STROUD · AGE 18" size={52} />
      <Label at={g(2, 'shot')} until={g(2, '12') - 2} y={330} text="SHOT A MAN DEAD · JUNEAU" bg={RED} fg="#fff" size={50} />
      <During at={g(2, '12')} until={g(2, 'So') - 2}>
        <BigNum text="12 YEARS" id="bm12" at={g(2, '12')} y={760} size={200} />
        <Label at={g(2, '12') + 6} until={g(2, 'So') - 2} y={960} text="FOR MANSLAUGHTER" bg={HI} size={44} />
      </During>
      <Question at={g(2, 'So')} until={S(3)} text="SO HOW DID 12 YEARS BECOME A LIFE?" color={HI} y={300} size={96} />
      {/* 3 — Leavenworth, the guard */}
      <Label at={g(3, '1916')} until={g(3, 'guard') - 2} y={330} text="1916 · LEAVENWORTH PRISON, KANSAS" size={42} />
      <Tag at={g(3, 'guard')} until={g(3, 'next') - 2} x={615} y={880} dx={0} dy={-440} text="A GUARD REPORTED HIM" bg={HI} size={44} />
      <Label at={g(3, 'next')} until={g(3, 'stabbed') - 2} y={330} text="THE NEXT DAY · THE DINING HALL" size={44} />
      <During at={g(3, 'stabbed')} until={S(4)}><Stamp text="HE KILLED THE GUARD" at={g(3, 'stabbed')} x={540} y={1180} size={96} /></During>
      {/* 4 — the sentence, the mother */}
      <During at={g(4, 'death')} until={g(4, 'Then') - 4}><Stamp text="DEATH BY HANGING" at={g(4, 'death')} x={540} y={820} size={110} /></During>
      <Label at={g(4, 'mother')} until={g(4, 'Would') - 2} y={330} text="HIS MOTHER WROTE TO THE FIRST LADY" size={40} />
      <Question at={g(4, 'Would')} until={S(5)} text="WOULD IT WORK?" color={HI} y={300} size={120} />
      {/* 5 — spared, solitary */}
      <Label at={g(5, '1920')} until={g(5, 'spared') - 2} y={330} text="1920 · PRESIDENT WOODROW WILSON" size={44} />
      <Label at={g(5, 'spared')} until={g(5, 'warden') - 4} y={330} text="HIS LIFE: SPARED" bg={HI} size={60} />
      <Label at={g(5, 'warden')} until={g(5, 'solitary') - 2} y={330} text="BUT THE WARDEN HAD A RULE" size={48} />
      <During at={g(5, 'solitary')} until={g(5, 'what') - 6}><Stamp text="SOLITARY" at={g(5, 'solitary')} x={540} y={820} size={150} /></During>
      <Question at={g(5, 'what') - 6} until={S(6)} text="WHAT DOES A MAN DO, ALONE, FOR DECADES?" color={HI} y={300} size={90} />
      {/* 6 — sparrows, then canaries (3D) */}
      <Tag at={g(6, 'sparrows')} until={g(6, 'Then') - 4} x={480} y={1020} dx={0} dy={-440} text="INJURED SPARROWS" bg={HI} size={46} />
      <Label at={g(6, 'canaries')} until={g(6, 'hundreds') - 2} y={300} text="THEN… CANARIES" bg={CANARY} size={60} />
      <Label at={g(6, 'hundreds')} until={g(7, 'science') - 2} y={300} text="HUNDREDS OF THEM" bg={CANARY} size={60} />
      {/* 7 — the bird doctor */}
      <Label at={g(7, 'science')} until={g(7, 'mixed') - 4} y={300} text="HE TAUGHT HIMSELF SCIENCE" size={50} />
      <Tag at={g(7, 'medicines')} until={g(7, 'book') - 2} x={786} y={720} dx={-200} dy={-330} text="HIS OWN LAB" bg={HI} size={46} />
      <Label at={g(7, 'book')} until={g(7, 'So') - 2} y={330} text="HIS BOOK: DISEASES OF CANARIES (1933)" size={38} />
      <Label at={g(7, 'America')} until={g(7, 'So') - 2} y={440} text="USED BY BIRD OWNERS ACROSS AMERICA" bg={HI} size={36} />
      <Question at={g(7, 'So')} until={S(8)} text="SO WHY TAKE HIS BIRDS AWAY?" color={HI} y={300} size={100} />
      {/* 8 — alcohol, Alcatraz (3D) */}
      <Label at={g(8, 'brewing')} until={g(8, '1942') - 2} y={330} text="OFFICIALS: HE WAS BREWING ALCOHOL" bg={RED} fg="#fff" size={40} />
      <Label at={g(8, '1942')} until={g(8, 'prison') - 4} y={330} text="1942 · HE IS MOVED" size={52} />
      <Label at={g(8, 'prison')} until={g(8, 'Alcatraz') - 2} y={330} text="THE PRISON NO ONE COULD REACH" size={44} />
      <Label at={g(8, 'Alcatraz')} until={S(9)} y={330} text="ALCATRAZ" bg={HI} size={80} />
      {/* 9 — inmate 594, no birds */}
      <Label at={S(9) + 4} until={g(9, 'No') - 4} y={330} text="INMATE 594" bg={HI} size={76} />
      <During at={g(9, 'canaries')} until={g(9, '17') - 2}><Stamp text="NO BIRDS" at={g(9, 'canaries')} x={540} y={820} size={150} /></During>
      <During at={g(9, '17')} until={g(9, 'Remember') - 2}>
        <BigNum text="17 YEARS" id="bm17" at={g(9, '17')} y={760} size={200} />
        <Label at={g(9, '17') + 6} until={g(9, 'Remember') - 2} y={960} text="NOT ONE BIRD" bg={CANARY} size={48} />
      </During>
      <Question at={g(9, 'Remember')} until={g(9, 'legend') - 2} text="REMEMBER THE “GENTLE HERO”?" color={HI} y={300} size={100} />
      <Label at={g(9, 'legend')} until={S(10)} y={330} text="WHERE THE LEGEND GETS IT WRONG" bg={RED} fg="#fff" size={42} />
      {/* 10 — the book, the film */}
      <Label at={g(10, 'writer')} until={g(10, '1962') - 2} y={330} text="1955 · A SYMPATHETIC BOOK" size={50} />
      <Label at={g(10, '1962')} until={g(10, 'Burt') - 2} y={330} text="1962 · THE MOVIE" bg={HI} size={60} />
      <Label at={g(10, 'Burt')} until={g(10, 'four') - 2} y={330} text="BURT LANCASTER PLAYED HIM" size={48} />
      <Label at={g(10, 'four')} until={S(11)} y={330} text="A HIT · 4 OSCAR NOMINATIONS" bg={HI} size={46} />
      {/* 11 — the campaign */}
      <Label at={g(11, 'gentle')} until={g(11, 'People') - 2} y={330} text="“A GENTLE GENIUS”" bg={CANARY} size={56} />
      <Label at={g(11, 'campaigned')} until={g(11, 'So') - 2} y={330} text="PEOPLE CAMPAIGNED TO FREE HIM" size={44} />
      <Question at={g(11, 'So')} until={S(12)} text="DID FAME SET HIM FREE?" color={HI} y={300} size={110} />
      {/* 12 — never */}
      <During at={g(12, 'Never')} until={g(12, 'In') - 4}><Stamp text="NEVER." at={g(12, 'Never')} x={540} y={820} size={180} /></During>
      <Label at={g(12, '1959')} until={g(12, 'died') - 2} y={330} text="1959 · PRISON HOSPITAL, MISSOURI" size={42} />
      <Label at={g(12, 'died')} until={S(13)} y={330} text="DIED 21 NOV 1963 · AGED 73" bg={HI} size={46} />
      {/* 13 — 54 years, Kennedy */}
      <During at={g(13, '54')} until={g(13, '42') - 2}>
        <BigNum text="54 YEARS" id="bm54" at={g(13, '54')} y={760} size={200} />
        <Label at={g(13, '54') + 6} until={g(13, '42') - 2} y={960} text="BEHIND BARS" bg={HI} size={46} />
      </During>
      <During at={g(13, '42')} until={g(13, 'And') - 2}>
        <BigNum text="≈42" id="bm42" at={g(13, '42')} y={760} size={240} />
        <Label at={g(13, '42') + 6} until={g(13, 'And') - 2} y={1000} text="OF THEM ALONE" bg={HI} size={46} />
      </During>
      <Label at={g(13, 'death')} until={g(13, 'Kennedy') - 2} y={330} text="HIS DEATH BARELY MADE THE NEWS" size={44} />
      <Label at={g(13, 'Kennedy')} until={S(14)} y={330} text="22 NOV 1963 · KENNEDY SHOT" bg={RED} fg="#fff" size={48} />
      {/* 14 — master payoff */}
      <Question at={S(14)} until={g(14, 'His') - 2} text="SO… THE BIRDMAN OF ALCATRAZ?" color={HI} y={300} size={100} />
      <Compare at={g(14, 'His') - 2} until={g(14, 'killer') - 2} right={g(14, 'On')} />
      <During at={g(14, 'killer')} until={g(14, 'legend') - 2}><Stamp text="A KILLER IN A CELL" at={g(14, 'killer')} x={540} y={820} size={100} /></During>
      <Label at={g(14, 'legend')} until={S(15)} y={330} text="THE LEGEND = A BOOK + A MOVIE" bg={RED} fg="#fff" size={44} />
      <Ending />

      <AiLabel />
      <HudLayer />
      <CaptionBar lines={T.lines} />
      <ProgressBar total={END} color={RED} />
      {play('voice')
        ? T.lines.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SHOTS.map((s, i) => (i === 0 ? null : (
            <Sequence key={`cut${i}`} from={Math.max(0, s.from - 6)} durationInFrames={40}>
              <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.14, s.from - 6 + fr)} />
            </Sequence>
          )))
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('birdman/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

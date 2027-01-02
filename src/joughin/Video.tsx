import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * SURVIVED #3 — Charles Joughin, the Titanic's chief baker. First HYBRID episode: the illustrated
 * template (AI stills with a slow camera, real photos as framed prints) plus four code-made 3D shots
 * rendered in C++ (`scripts/joughin3d/shots.cpp` → `public/joughin/3d/{A,B,C,D}.mp4`):
 * A the stern rising under the stars, B deck chairs falling, C a POV from the stern rail, D the upturned boat at dawn.
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const GREEN = '#2f9e5b';
const ICE = '#9fd3e6';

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
const ai = (n: string) => `joughin/ai/${n}.jpg`;
const ph = (n: string) => `joughin/photos/${n}.jpg`;
const d3 = (n: string) => `joughin/3d/${n}.mp4`;

const B_LEN = 180;
const SHOTS: Shot[] = [
  {src: d3('A'), from: 0, clip: {}},
  {src: ai('water'), from: S(1), zoom: [1.12, 1.0]},
  {src: ph('joughin'), from: S(2), photo: {bg: ai('bakery'), credit: 'Charles Joughin, 1912 · public domain', h: 640, w: 520, pos: '50% 35%'}},
  {src: ph('ship'), from: g(2, 'At') - 4, photo: {bg: ai('stern'), credit: 'RMS Titanic leaves Southampton, April 1912 · public domain', h: 560}},
  {src: ai('bakery'), from: S(3), zoom: [1.14, 1.02], pan: [0, 20]},
  {src: ai('cabin'), from: g(3, 'Then') - 4, zoom: [1.02, 1.14]},
  {src: ai('boat10'), from: S(4), zoom: [1.12, 1.0], pan: [0, -20]},
  {src: ai('boat10'), from: S(5), zoom: [1.2, 1.1], pos: '60% 60%'},
  {src: ai('cabin'), from: g(5, 'stayed') - 4, zoom: [1.16, 1.06], pos: '40% 45%'},
  {src: d3('B'), from: S(6), clip: {}},
  {src: ai('stern'), from: S(6) + B_LEN - 8, zoom: [1.02, 1.14]},
  {src: ai('stern'), from: S(7), zoom: [1.14, 1.04], pan: [0, 30]},
  {src: d3('A'), from: S(8), clip: {start: 90}},
  {src: d3('C'), from: g(8, 'Joughin') - 4, clip: {}},
  {src: ai('water'), from: S(9), zoom: [1.0, 1.12]},
  {src: d3('D'), from: S(10), clip: {}},
  {src: ai('hands'), from: g(10, 'cook') - 4, zoom: [1.12, 1.0]},
  {src: ph('lifeboat'), from: S(11), photo: {bg: ai('hands'), credit: 'A Titanic lifeboat, seen from the Carpathia, 15 April 1912 · public domain', h: 560}},
  {src: ai('carpathia'), from: g(11, 'Carpathia') - 4, zoom: [1.12, 1.0]},
  {src: ai('cabin'), from: S(12), zoom: [1.1, 1.0], pos: '45% 45%'},
  {src: ai('water'), from: g(12, 'Science') - 4, blur: true},
  {src: ai('water'), from: S(13), blur: true},
  {src: ph('joughin'), from: S(14), photo: {bg: ai('carpathia'), credit: 'Charles Joughin, 1912 · public domain', h: 640, w: 520, pos: '50% 35%'}},
  {src: ai('stern'), from: g(14, 'film') - 4, zoom: [1.04, 1.16]},
  {src: d3('D'), from: S(15), blur: true},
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
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>TITANIC · 2:20 AM · 15 APRIL 1912</div>
      <div style={{fontFamily: F.head, fontSize: 176, lineHeight: 0.95, color: PAPER_T, marginTop: 18, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HE RODE<br />IT DOWN.</div>
    </div>
  );
};

/** The science card: why alcohol makes the cold worse. */
const ScienceCard: React.FC<{at: number; until: number; heat: number}> = ({at, until, heat}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const h = Math.min(1, Math.max(0, (frame - heat) / 30));
  const arrows = [0, 1, 2, 3, 4, 5].map((k) => {
    const a = -Math.PI / 2 + (k - 2.5) * 0.4;
    const r0 = 165;
    const r1 = 165 + 110 * h + 12 * Math.sin(frame / 6 + k);
    return <line key={k} x1={450 + Math.cos(a) * r0} y1={340 + Math.sin(a) * r0} x2={450 + Math.cos(a) * r1} y2={340 + Math.sin(a) * r1} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={h} markerEnd="url(#ah)" />;
  });
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0', background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: 18}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: RED, marginBottom: 6}}>WHAT ALCOHOL DOES IN COLD WATER</div>
      <svg width={900} height={560} viewBox="0 0 900 560">
        <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={RED} /></marker></defs>
        <circle cx={450} cy={235} r={58} fill="#2b2b33" />
        <path d="M320,470 C320,345 375,312 450,312 C525,312 580,345 580,470 Z" fill="#2b2b33" />
        <path d="M395,360 C425,395 475,395 505,360" stroke="#d9534f" strokeWidth={9} fill="none" opacity={0.5 + 0.5 * h} />
        <path d="M385,410 C425,445 475,445 515,410" stroke="#d9534f" strokeWidth={9} fill="none" opacity={0.5 + 0.5 * h} />
        <rect x={0} y={395} width={900} height={165} fill="#5d7f93" opacity={0.6} />
        <text x={30} y={60} fontFamily="Inter" fontWeight={800} fontSize={30} fill={INK}>28°F · −2°C WATER</text>
        <text x={450} y={460} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={36} fill="#fff">BLOOD VESSELS WIDEN</text>
        <text x={450} y={515} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={36} fill={HI} opacity={h}>SO BODY HEAT ESCAPES FASTER</text>
        <text x={870} y={60} textAnchor="end" fontFamily="Inter" fontWeight={800} fontSize={30} fill={INK} opacity={0.8}>FEELS WARM… IT ISN'T</text>
        {arrows}
      </svg>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.65}}>SIMPLIFIED · ALCOHOL SPEEDS UP HEAT LOSS (HYPOTHERMIA RISK)</div>
    </div>
  );
};

/** Checklist: what probably saved him. */
const SavedCard: React.FC<{at: number; until: number; items: [number, string][]}> = ({at, until, items}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 600, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0', background: '#f6efdc', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '26px 34px'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: RED, marginBottom: 12}}>WHAT PROBABLY SAVED HIM</div>
      {items.map(([t, text], k) => {
        if (frame < t) return null;
        const ee = enter(frame, t, 10);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 22, margin: '14px 0', transform: `translateX(${(1 - ee.s) * 40}px)`, opacity: Math.min(1, ee.s)}}>
            <div style={{width: 58, height: 58, borderRadius: 8, background: k === items.length - 1 ? HI : GREEN, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.head, fontSize: 44, color: k === items.length - 1 ? INK : '#fff'}}>{k === items.length - 1 ? '?' : '✓'}</div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: INK, lineHeight: 1.05}}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || s.blur || frame >= CTA_FROM) return null;
  const text = s.clip ? '3D RECONSTRUCTION' : 'AI ILLUSTRATION';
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
      <Question at={CTA_FROM + 2} until={END} text="THE LAST 160 MINUTES" y={300} size={100} />
      <div style={{position: 'absolute', left: 330, top: 450, width: 420, transform: `rotate(-2deg) scale(${enter(frame, CTA_FROM + 4).s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
          <Img src={staticFile('joughin/cta/titanic.png')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · TITANIC FINAL HOURS</div>
      </div>
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['HE RODE IT DOWN', 'THE QUESTION', 'THE BAKER', 'THE FIRST DRINK', 'LIFEBOAT 10', 'HE STAYED', 'THE CHAIRS', 'THE CRASH', 'THE RIDE DOWN', 'THE WATER', 'DAWN', 'RESCUED', 'THE LEGEND', 'THE TRUTH', 'AFTER', 'NEXT FILE'];
const DATE = ['15 APR 1912', '−2°C WATER', '14 APR 1912', '11:40 PM', '≈12:30 AM', '≈1 AM', '≈1:30 AM', '≈2:15 AM', '≈2:20 AM', '2:20 AM →', 'DAWN', '15 APR 1912', 'THE LEGEND', 'HIS TESTIMONY', '1912 → 1956', 'NEXT FILE'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="SURVIVED · THE BAKER" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'az-current', vol: 0.2, until: S(1)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'stern'), file: 'jg-creak', vol: 0.35},
  {at: g(0, 'elevator'), file: 'hit', vol: 0.4, shake: 4},
  {at: g(0, 'drinking'), file: 'jg-clink', vol: 0.45},
  {at: S(1), file: 'lk-wind', vol: 0.16, until: S(2)},
  {at: g(1, 'freezing'), file: 'jg-icecrack', vol: 0.4},
  {at: g(1, 'two'), file: 'hit', vol: 0.4, shake: 4},
  {at: g(1, 'So'), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'az-shutter', vol: 0.45},
  {at: g(2, 'At') - 4, file: 'az-horn', vol: 0.28},
  {at: g(2, 'iceberg'), file: 'impact', vol: 0.5, shake: 7},
  {at: S(3), file: 'whoosh2', vol: 0.3},
  {at: g(3, 'bread'), file: 'pop', vol: 0.35},
  {at: g(3, 'poured'), file: 'jg-pour', vol: 0.35},
  {at: g(3, 'Why'), file: 'heartbeat', vol: 0.3, until: S(4)},
  {at: g(4, 'Lifeboat'), file: 'chain', vol: 0.0},
  {at: g(4, 'Lifeboat'), file: 'hit', vol: 0.4, shake: 3},
  {at: g(4, 'afraid'), file: 'heartbeat', vol: 0.25, until: g(4, 'climbed')},
  {at: g(4, 'didn'), file: 'az-stamp', vol: 0.55, shake: 5},
  {at: g(5, 'another'), file: 'jg-clink', vol: 0.45},
  {at: S(6), file: 'whoosh2', vol: 0.3},
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({at: S(6) + Math.round((0.25 + k * 0.55 + 0.1) * 30), file: 'jg-plank', vol: 0.25})),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({at: S(6) + Math.round((0.25 + k * 0.55 + 2.0) * 30), file: k % 2 ? 'jg-plunge' : 'az-splash', vol: 0.3})),
  {at: g(6, 'what'), file: 'heartbeat', vol: 0.3, until: S(7)},
  {at: g(7, 'crash'), file: 'impact', vol: 0.55, shake: 10},
  {at: g(7, 'lurched'), file: 'jg-creak', vol: 0.4},
  {at: g(7, 'railing'), file: 'jg-floorcreak', vol: 0.35},
  {at: S(8), file: 'riser', vol: 0.25, until: g(8, 'Joughin')},
  {at: g(8, 'Joughin') - 4, file: 'az-current', vol: 0.25, until: S(9)},
  {at: g(8, 'stepped'), file: 'jg-plunge', vol: 0.45},
  {at: S(9), file: 'lk-wind', vol: 0.18, until: S(10)},
  {at: g(9, 'degrees'), file: 'jg-icecrack', vol: 0.45, shake: 3},
  {at: g(9, 'How'), file: 'heartbeat', vol: 0.32, until: S(10)},
  {at: S(10), file: 'az-current', vol: 0.18, until: g(10, 'cook')},
  {at: g(10, 'no'), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: g(10, 'cook') - 4, file: 'swipe', vol: 0.3},
  {at: S(11), file: 'az-shutter', vol: 0.45},
  {at: g(11, 'Carpathia') - 4, file: 'az-horn', vol: 0.3},
  {at: g(11, 'alive'), file: 'chime', vol: 0.35},
  {at: S(12), file: 'jg-clink', vol: 0.4},
  {at: g(12, 'whisky'), file: 'jg-pour', vol: 0.3},
  {at: g(12, 'opposite'), file: 'az-stamp', vol: 0.55, shake: 6},
  {at: g(12, 'faster'), file: 'hit', vol: 0.35},
  {at: S(13), file: 'whoosh2', vol: 0.3},
  {at: g(13, 'big'), file: 'pop', vol: 0.35},
  {at: g(13, 'moving'), file: 'pop', vol: 0.35},
  {at: g(13, 'head'), file: 'pop', vol: 0.35},
  {at: g(13, 'liqueur'), file: 'hit', vol: 0.4, shake: 4},
  {at: S(14), file: 'az-shutter', vol: 0.45},
  {at: g(14, 'film') - 4, file: 'whoosh2', vol: 0.3},
  {at: g(14, 'him'), file: 'impact', vol: 0.45, shake: 5},
  {at: S(15), file: 'swipe', vol: 0.4},
  {at: g(15, 'follow'), file: 'chime', vol: 0.35},
].filter((x) => x.vol > 0);
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [g(8, 'rode'), g(12, 'opposite'), g(14, 'him')];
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

export const Joughin: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: poster frame on the 3D stern */}
      <Poster until={g(0, 'And') - 2} />
      <Label at={g(0, 'drinking') - 4} until={S(1)} y={330} text="AND HE HAD BEEN DRINKING" bg={RED} fg="#fff" size={52} />
      {/* 1 — master loop */}
      <During at={g(1, 'freezing')} until={g(1, 'Most') - 2}><BigNum text="−2°C" id="jg-2c" at={g(1, 'freezing')} y={760} size={250} /></During>
      <Label at={g(1, 'Most')} until={g(1, 'said') - 2} y={330} text="MOST DIED WITHIN MINUTES" size={50} />
      <Label at={g(1, 'two')} until={g(1, 'So') - 2} y={330} text="HE SAID: ABOUT 2 HOURS" bg={HI} size={54} />
      <Question at={g(1, 'So')} until={S(2)} text="WAS IT THE ALCOHOL?" color={HI} y={330} size={120} />
      {/* 2 — who */}
      <Label at={S(2) + 6} until={g(2, 'At') - 4} y={330} text="CHARLES JOUGHIN · CHIEF BAKER" size={46} />
      <Label at={g(2, 'Liverpool')} until={g(2, 'At') - 4} y={440} text="FROM NEAR LIVERPOOL, ENGLAND" bg={HI} size={40} />
      <Label at={g(2, 'At')} until={S(3)} y={330} text="11:40 PM · 14 APRIL 1912" size={50} />
      <During at={g(2, 'iceberg')} until={S(3)}><Stamp text="ICEBERG" at={g(2, 'iceberg')} x={540} y={1240} size={110} /></During>
      {/* 3 — bread, then a drink */}
      <Tag at={g(3, 'bread')} until={g(3, 'Then') - 4} x={150} y={1010} dx={250} dy={-460} text="BREAD FOR THE LIFEBOATS" bg={HI} size={40} />
      <Tag at={g(3, 'poured')} until={g(3, 'Why') - 2} x={760} y={800} dx={-200} dy={-380} text="A DRINK" size={50} />
      <Question at={g(3, 'Why')} until={S(4)} text="WHY WOULD HE DRINK?" color={HI} y={330} size={110} />
      {/* 4 — lifeboat 10 */}
      <Label at={g(4, 'Lifeboat')} until={g(4, 'deck') - 2} y={330} text="LIFEBOAT No. 10 · HIS BOAT" bg={HI} size={50} />
      <Label at={g(4, 'women')} until={g(4, 'Then') - 2} y={330} text="WOMEN AND CHILDREN FIRST" size={48} />
      <During at={g(4, 'didn')} until={S(5)}><Stamp text="HE DIDN'T" at={g(4, 'didn')} x={540} y={800} size={130} /></During>
      {/* 5 — he stayed */}
      <Label at={g(5, 'seamen')} until={g(5, 'stayed') - 4} y={330} text="IT ALREADY HAD SEAMEN TO ROW" size={44} />
      <Label at={g(5, 'another')} until={S(6)} y={330} text="DRINK No. 2" bg={RED} fg="#fff" size={60} />
      {/* 6 — deck chairs (3D) */}
      <Question at={S(6) + 4} until={g(6, 'threw') - 2} text="THEN… SOMETHING STRANGE" y={300} size={96} />
      <Label at={g(6, 'dozens')} until={g(6, 'But') - 2} y={300} text="DOZENS OF DECK CHAIRS" bg={HI} size={52} />
      <Label at={g(6, 'hold')} until={g(6, 'But') - 2} y={410} text="SOMETHING TO FLOAT ON" size={44} />
      <Question at={g(6, 'what')} until={S(7)} text="BUT WHAT ABOUT HIM?" color={HI} y={330} size={110} />
      {/* 7 — the crash, the rail */}
      <Label at={g(7, 'crash')} until={g(7, 'climbed') - 2} y={330} text="≈2:15 AM · A CRASH" bg={RED} fg="#fff" size={54} />
      <Tag at={g(7, 'railing')} until={S(8)} x={760} y={830} dx={-140} dy={-380} text="THE STERN RAIL" bg={HI} />
      {/* 8 — rode it down (3D) */}
      <Label at={g(8, 'rose')} until={g(8, 'Joughin') - 4} y={300} text="THE STERN RISES" size={52} />
      <Label at={g(8, 'rode')} until={g(8, 'stepped') - 2} y={300} text="HE RODE IT DOWN" bg={HI} size={60} />
      <Label at={g(8, 'head')} until={S(9)} y={300} text="HIS HEAD BARELY WENT UNDER" size={46} />
      {/* 9 — the water */}
      <During at={g(9, 'degrees')} until={g(9, 'told') - 2}>
        <BigNum text="28°F" id="jg28" at={g(9, 'degrees')} y={760} size={260} />
        <Label at={g(9, 'degrees') + 6} until={g(9, 'told') - 2} y={940} text="−2°C · BELOW FREEZING" bg={ICE} size={42} />
      </During>
      <Label at={g(9, 'paddling')} until={g(9, 'How') - 2} y={330} text="“JUST PADDLING AND TREADING WATER”" size={36} />
      <Question at={g(9, 'How')} until={S(10)} text="HOW?" color={HI} y={330} size={170} />
      {/* 10 — dawn, the upturned boat (3D) */}
      <Label at={g(10, 'overturned')} until={g(10, 'no') - 2} y={300} text="AN UPTURNED LIFEBOAT" size={50} />
      <During at={g(10, 'no')} until={g(10, 'cook') - 4}><Stamp text="NO ROOM" at={g(10, 'no')} x={540} y={760} size={130} /></During>
      <Label at={g(10, 'cook')} until={S(11)} y={330} text="A COOK HE KNEW HELD HIS HAND" bg={HI} size={44} />
      {/* 11 — rescued */}
      <Label at={S(11) + 6} until={g(11, 'Carpathia') - 4} y={330} text="ANOTHER LIFEBOAT TOOK HIM IN" size={44} />
      <Label at={g(11, 'Carpathia')} until={g(11, 'alive') - 2} y={330} text="RESCUE SHIP CARPATHIA" size={50} />
      <Tag at={g(11, 'swollen')} until={g(11, 'alive') - 2} x={620} y={1240} dx={-80} dy={-400} text="SWOLLEN FEET" bg={HI} />
      <During at={g(11, 'alive')} until={S(12)}><Stamp text="ALIVE" at={g(11, 'alive')} x={540} y={760} size={150} /></During>
      {/* 12 — legend vs truth */}
      <Question at={S(12)} until={g(12, 'legend') - 2} text="REMEMBER THAT DRINK?" color={HI} y={330} size={100} />
      <Label at={g(12, 'legend')} until={g(12, 'Science') - 4} y={330} text="LEGEND: A BOTTLE OF WHISKY" bg={RED} fg="#fff" size={48} />
      <ScienceCard at={g(12, 'Science')} until={S(13)} heat={g(12, 'Alcohol')} />
      <During at={g(12, 'opposite')} until={g(12, 'Alcohol') - 2}><Stamp text="MYTH" at={g(12, 'opposite')} x={540} y={1320} size={120} /></During>
      {/* 13 — master payoff */}
      <Question at={S(13)} until={g(13, 'big') - 2} text="SO WHAT SAVED HIM?" color={HI} y={330} size={110} />
      <SavedCard at={g(13, 'big') - 6} until={S(14)} items={[[g(13, 'big'), 'A BIG, STRONG BODY'], [g(13, 'moving'), 'HE KEPT MOVING'], [g(13, 'head'), 'HEAD ABOVE WATER'], [g(13, 'liqueur'), 'ONLY ½ GLASS (HE SAID)']]} />
      {/* 14 — after */}
      <Label at={g(14, 'lived')} until={g(14, 'film') - 4} y={330} text="DIED 1956 · NEW JERSEY · AGED 78" size={44} />
      <Label at={g(14, 'film')} until={g(14, 'him') - 2} y={330} text="TITANIC (1997): THE MAN WITH THE FLASK" size={36} />
      <During at={g(14, 'him')} until={S(15)}><Stamp text="THAT'S HIM" at={g(14, 'him')} x={540} y={780} size={120} /></During>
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
      {play('music') ? <Audio src={staticFile('joughin/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

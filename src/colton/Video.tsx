import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ESCAPED · THE BAREFOOT BANDIT · PART 1 — Colton Harris-Moore (2008): a teenager with no flying lessons steals a
 * Cessna from an Orcas Island hangar; it comes down ~200 miles away with an empty cockpit. Hybrid template (Scott):
 * AI stills (no likeness: he is alive, only seen from behind), a drawn Washington map, a headline card, an A/B/C quiz
 * and a code-made 3D shot: `scripts/colton3d/shots.cpp` → `public/colton/3d/A.mp4` (an unmarked plane over the islands at night).
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pan?: [number, number];
  pos?: string;
  clip?: {start?: number};
  photo?: {bg: string; credit: string; pos?: string; h?: number; w?: number};
  blur?: boolean;
  real?: boolean;
};
const ai = (n: string) => `colton/ai/${n}.jpg`;
const ph = (n: string) => `colton/photos/${n}.jpg`;
const d3 = (n: string) => `colton/3d/${n}.mp4`;
const CAMANO = 'Camano Island, Washington · Joe Mabel · CC BY-SA 4.0';

const SHOTS: Shot[] = [
  {src: ai('hangar'), from: 0, zoom: [1.0, 1.08], pos: '36% 50%'},
  {src: d3('A'), from: wk(0, 14) - 4, clip: {start: 0}},
  {src: ai('cockpit'), from: S(1), zoom: [1.0, 1.1], pos: '50% 45%'},
  {src: d3('A'), from: wk(1, 12) - 4, clip: {start: 110}},
  {src: ph('camano'), from: S(2), photo: {bg: ai('forest'), credit: CAMANO, h: 600, w: 900, pos: '45% 55%'}},
  {src: ai('forest'), from: wk(2, 9) - 4, blur: true},
  {src: ai('forest'), from: S(3), zoom: [1.25, 1.12], pos: '70% 40%'},
  {src: ai('forest'), from: S(4), zoom: [1.0, 1.1], pos: '45% 50%'},
  {src: ai('forest'), from: S(5), zoom: [1.12, 1.28], pos: '25% 55%'},
  {src: ai('forest'), from: wk(5, 16) - 4, zoom: [1.0, 1.06], pos: '50% 45%'},
  {src: ai('hangar'), from: S(6), blur: true},
  {src: ai('hangar'), from: wk(6, 13) - 4, zoom: [1.12, 1.0], pos: '38% 50%'},
  {src: ai('hangar'), from: S(7), blur: true},
  {src: ai('cockpit'), from: wk(8, 4) - 4, zoom: [1.0, 1.12], pos: '55% 55%'},
  {src: ai('cockpit'), from: wk(8, 10) - 4, zoom: [1.3, 1.5], pos: '90% 80%'},
  {src: d3('A'), from: S(9), clip: {start: 40}},
  {src: ai('wreck'), from: wk(9, 15) - 4, blur: true},
  {src: ai('wreck'), from: wk(9, 20) - 4, zoom: [1.0, 1.1], pos: '50% 50%'},
  {src: ai('wreck'), from: S(10), zoom: [1.3, 1.45], pos: '75% 45%'},
  {src: ai('forest'), from: S(11), blur: true},
  {src: ai('forest'), from: wk(11, 20) - 4, zoom: [1.02, 1.12], pos: '40% 50%'},
  {src: d3('A'), from: S(12), clip: {start: 120}},
  {src: ai('hangar'), from: wk(12, 20) - 4, zoom: [1.0, 1.1], pos: '60% 50%'},
  {src: ai('hangar'), from: S(13), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(13);

const Blurred: React.FC<{src: string}> = ({src}) =>
  src.endsWith('.mp4') ? (
    <OffthreadVideo src={staticFile(src)} muted startFrom={100} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.5)', transform: 'scale(1.1)'}} />
  ) : (
    <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.42)', transform: 'scale(1.1)'}} />
  );

const Print: React.FC<{src: string; w: number; h: number; pos?: string; caption?: string}> = ({src, w, h, pos, caption}) => (
  <div style={{width: w, background: '#fffaf0', padding: 12, paddingBottom: caption ? 54 : 12, boxShadow: '0 24px 50px rgba(0,0,0,0.6)', position: 'relative'}}>
    <Img src={staticFile(src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: pos ?? '50% 30%', display: 'block', filter: 'sepia(0.2) contrast(1.05)'}} />
    {caption ? <div style={{position: 'absolute', left: 12, right: 12, bottom: 12, textAlign: 'center', fontFamily: F.head, fontSize: 30, color: INK}}>{caption}</div> : null}
  </div>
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
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 940, bottom: 0, background: 'linear-gradient(rgba(6,12,24,0), rgba(6,12,24,0.82) 22%, rgba(6,12,24,0.9))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1010, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>AGE 17 · NO LICENCE</div>
        <div style={{fontFamily: F.head, fontSize: 120, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>NO LESSONS.<br /><span style={{color: HI}}>STOLE A PLANE.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** Washington State, drawn: Camano Island, Orcas Island, Seattle and the Yakama reservation. */
const WaMap: React.FC<{at: number; until: number; mode: 'home' | 'orcas' | 'flight'}> = ({at, until, mode}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const p = Math.min(1, Math.max(0, (frame - at - 8) / 45));
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const C = {seattle: [300, 330], camano: [300, 205], orcas: [205, 95], yakama: [640, 500]};
  const dot = (k: keyof typeof C, label: string, color: string, dx = 22, dy = 8, size = 26) => (
    <g>
      <circle cx={C[k][0]} cy={C[k][1]} r={13} fill={color} stroke={INK} strokeWidth={3} />
      <text x={C[k][0] + dx} y={C[k][1] + dy} fontFamily="Inter" fontWeight={800} fontSize={size} fill={INK}>{label}</text>
    </g>
  );
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0', background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: 16}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: RED, marginBottom: 8}}>WASHINGTON STATE · NORTHWEST USA</div>
      <svg width={908} height={640} viewBox="0 0 900 640">
        <rect x={0} y={0} width={900} height={640} fill="#bcd3da" />
        <path d="M150,0 L900,0 L900,640 L60,640 L80,560 L110,470 L150,420 L230,400 L250,340 L240,270 L260,170 L235,120 L250,40 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <path d="M280,175 L320,165 L325,240 L290,250 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <path d="M150,70 L240,60 L250,115 L200,130 L160,115 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <path d="M440,0 C470,160 460,330 430,640" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 10" opacity={0.45} />
        <text x={470} y={90} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK} opacity={0.55}>CASCADE MOUNTAINS</text>
        <text x={20} y={330} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.6}>PACIFIC</text>
        <text x={680} y={620} fontFamily="Inter" fontWeight={800} fontSize={22} fill={INK} opacity={0.55}>OREGON ↓</text>
        <text x={690} y={40} fontFamily="Inter" fontWeight={800} fontSize={22} fill={INK} opacity={0.55}>CANADA ↑</text>
        {dot('seattle', 'SEATTLE', INK)}
        {dot('camano', 'CAMANO ISLAND · HOME', mode === 'home' ? HI : PAPER_T, 32, 8, 26)}
        {mode !== 'home' ? dot('orcas', 'ORCAS ISLAND', HI, -70, -26, 26) : null}
        {mode === 'orcas' ? <path d={`M${C.camano[0]},${C.camano[1]} L${C.orcas[0]},${C.orcas[1]}`} stroke={RED} strokeWidth={7} strokeDasharray="14 10" strokeDashoffset={-frame} opacity={p} /> : null}
        {mode === 'flight' ? (
          <g>
            <path d={`M${C.orcas[0]},${C.orcas[1]} C380,160 560,330 ${C.yakama[0]},${C.yakama[1]}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={640} strokeDashoffset={640 * (1 - p)} />
            {p > 0.95 ? dot('yakama', 'YAKAMA RESERVATION', RED, -170, 50, 26) : null}
            <text x={505} y={300} fontFamily="Anton" fontSize={48} fill={RED} opacity={p}>≈ 200 MILES</text>
          </g>
        ) : null}
      </svg>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.65, marginTop: 6}}>SIMPLIFIED MAP · ROUTE APPROXIMATE</div>
    </div>
  );
};

/** A newspaper clipping with the nickname (no real paper's name). */
const Paper: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 600, opacity: out, transform: `scale(${e.s}) rotate(-2deg)`, background: '#f4eedf', border: `5px solid ${INK}`, boxShadow: `14px 14px 0 ${OVER}`, padding: '26px 34px'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: INK, opacity: 0.7, borderBottom: `3px solid ${INK}`, paddingBottom: 8}}>NEWS · PACIFIC NORTHWEST · 2009</div>
      <div style={{fontFamily: F.head, fontSize: 118, lineHeight: 0.95, color: INK, marginTop: 18}}>THE<br />BAREFOOT<br />BANDIT</div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: INK, opacity: 0.8, marginTop: 16}}>Teen fugitive still on the run</div>
      <div style={{display: 'flex', gap: 14, marginTop: 18}}>
        {[0, 1, 2].map((k) => <div key={k} style={{flex: 1, height: 70, background: `repeating-linear-gradient(180deg, ${INK}33 0 4px, transparent 4px 12px)`}} />)}
      </div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 16, color: INK, opacity: 0.6, marginTop: 10}}>ILLUSTRATION OF A HEADLINE</div>
    </div>
  );
};

/** The A/B/C quiz: options appear on the spoken letter; the answer lights up on the reveal. */
const Quiz: React.FC<{at: number; until: number; opts: [string, number][]; reveal: number; title: string}> = ({at, until, opts, reveal, title}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const shown = frame >= reveal;
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: RED, display: 'inline-block', padding: '6px 16px'}}>YOUR GUESS · COMMENT IT</div>
      <div style={{fontFamily: F.head, fontSize: 84, lineHeight: 1.02, color: PAPER_T, marginTop: 14, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>{title}</div>
      {opts.map(([text, t], k) => {
        if (frame < t) return null;
        const eo = enter(frame, t, 10);
        const right = shown && k === 1;
        const wrong = shown && k !== 1;
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 22, background: right ? HI : PAPER_T, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`, padding: '10px 22px', transform: `scale(${eo.s * (right ? 1.04 : 1)})`, transformOrigin: '0 50%', opacity: wrong ? 0.35 : 1}}>
            <div style={{fontFamily: F.head, fontSize: 80, lineHeight: 1, color: '#fff', background: right ? RED : INK, width: 96, textAlign: 'center', padding: '4px 0'}}>{'ABC'[k]}</div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 58, color: INK}}>{text}</div>
            {right ? <div style={{marginLeft: 'auto', fontFamily: F.head, fontSize: 70, color: RED}}>✓</div> : null}
          </div>
        );
      })}
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || s.blur || s.real || frame >= CTA_FROM) return null;
  const text = s.clip ? '3D ILLUSTRATION' : 'AI ILLUSTRATION';
  return <div style={{position: 'absolute', right: 40, top: frame < wk(0, 14) ? 960 : 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>{text}</div>;
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const wait = wk(13, 11);
  const w = wk(13, 15);
  const fol = wk(13, 5);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.5)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 2} until={wait - 2} text="PART 2 IS COMING" color={HI} y={280} size={116} />
      <During at={CTA_FROM + 4} until={wait - 2}><Stamp text="C'YA?" at={CTA_FROM + 4} x={540} y={820} size={170} sub="THE MESSAGE · PART 2" /></During>
      <Question at={wait} until={w - 2} text="WHILE YOU WAIT…" y={290} size={110} />
      <Question at={w} until={END} text="ALCATRAZ PART 2" color={HI} y={300} size={110} />
      {frame >= wait ? (
        <div style={{position: 'absolute', left: 310, top: 470, width: 460, transform: `rotate(-2deg) scale(${enter(frame, wait + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('colton/cta/alcatraz2.jpg')} style={{width: '100%', height: 540, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · NEVER SOLVED</div>
        </div>
      ) : null}
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['NO LESSONS', 'THE QUESTION', 'CAMANO ISLAND', 'LEFT ALONE', 'THE ESCAPE', 'THE GHOST', 'ORCAS ISLAND', 'YOUR GUESS', 'THE ANSWER', 'THE WRECK', 'EMPTY COCKPIT', 'THE NICKNAME', 'NOT DONE', 'PART 2'];
const DATE = ['NOV 2008', 'NOV 2008', 'WASHINGTON', 'CAMANO ISLAND', 'APRIL 2008', '2008', 'NOV 2008', 'NOV 2008', 'NOV 2008', '12 NOV 2008', '12 NOV 2008', '2009', '2008–2010', 'COMING SOON'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="ESCAPED · BAREFOOT BANDIT · PT 1" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'ct-garage', vol: 0.25, until: wk(0, 14)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: wk(0, 14) - 6, file: 'ct-engine', vol: 0.35},
  {at: wk(0, 18), file: 'ct-flyby', vol: 0.3},
  {at: S(1), file: 'hit', vol: 0.3},
  {at: wk(1, 2), file: 'hit', vol: 0.3},
  {at: wk(1, 12), file: 'heartbeat', vol: 0.3, until: S(2)},
  {at: S(2) - 4, file: 'ct-shutter', vol: 0.4},
  {at: wk(2, 9) - 4, file: 'swipe', vol: 0.3},
  {at: wk(2, 20), file: 'ct-owl', vol: 0.25},
  {at: wk(3, 7), file: 'pop', vol: 0.4},
  {at: wk(3, 13), file: 'ct-glass', vol: 0.3},
  {at: wk(3, 16), file: 'pop', vol: 0.4},
  {at: wk(3, 22), file: 'bm-gavel', vol: 0.35},
  {at: wk(4, 10), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: wk(4, 19), file: 'ct-twigs', vol: 0.4},
  {at: wk(4, 20) + 10, file: 'ct-leaves', vol: 0.35},
  {at: S(5), file: 'lk-wind', vol: 0.18, until: S(6)},
  {at: wk(5, 7), file: 'ct-rustle', vol: 0.35},
  {at: wk(5, 9), file: 'ct-glass', vol: 0.25},
  {at: wk(5, 16), file: 'ct-owl', vol: 0.3},
  {at: S(6), file: 'swipe', vol: 0.35},
  {at: wk(6, 13), file: 'ct-door', vol: 0.35},
  {at: wk(6, 20), file: 'heartbeat', vol: 0.3, until: S(7)},
  {at: wk(7, 5), file: 'bt-tick', vol: 0.3, until: wk(8, 3)},
  {at: wk(7, 15), file: 'pop', vol: 0.4},
  {at: wk(7, 19), file: 'pop', vol: 0.4},
  {at: wk(7, 25), file: 'pop', vol: 0.4},
  {at: wk(8, 3), file: 'chime', vol: 0.45},
  {at: wk(8, 10), file: 'ct-page', vol: 0.35},
  {at: wk(8, 18), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: S(9), file: 'ct-flyby', vol: 0.3},
  {at: wk(9, 9), file: 'ct-crash', vol: 0.4, shake: 6},
  {at: wk(9, 20), file: 'ct-siren', vol: 0.18, until: wk(9, 26)},
  {at: wk(9, 26), file: 'az-stamp', vol: 0.55, shake: 6},
  {at: S(10), file: 'lk-wind', vol: 0.15, until: S(11)},
  {at: wk(10, 4), file: 'hit', vol: 0.3},
  {at: wk(10, 6), file: 'hit', vol: 0.3},
  {at: wk(10, 11), file: 'riser', vol: 0.2, until: S(11)},
  {at: S(11), file: 'ct-page', vol: 0.35},
  {at: S(11) + 6, file: 'ct-shutter', vol: 0.3},
  {at: wk(11, 27), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: S(12), file: 'ct-engine', vol: 0.3},
  {at: wk(12, 13), file: 'pop', vol: 0.4},
  {at: wk(12, 20), file: 'heartbeat', vol: 0.3, until: S(13)},
  {at: S(13), file: 'swipe', vol: 0.4},
  {at: wk(13, 5), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(4, 10), wk(8, 3), wk(9, 26)];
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
export const Colton: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: poster on the hangar, then the plane in the air */}
      <Poster until={wk(0, 14) - 2} />
      <Label at={wk(0, 14)} until={wk(0, 18) - 2} y={330} text="HE STOLE A PLANE" bg={RED} fg="#fff" size={60} />
      <Label at={wk(0, 18)} until={S(1)} y={330} text="AND TOOK OFF" bg={HI} size={60} />
      {/* 1 — master loop */}
      <Label at={S(1)} until={wk(1, 2) - 2} y={330} text="NO LICENCE" bg={RED} fg="#fff" size={66} />
      <Label at={wk(1, 2)} until={wk(1, 4) - 2} y={330} text="NO TEACHER" bg={RED} fg="#fff" size={66} />
      <Label at={wk(1, 4)} until={wk(1, 12) - 2} y={330} text="17 · A RUNAWAY · ALONE" bg={HI} size={56} />
      <Question at={wk(1, 12)} until={S(2)} text="HOW DO YOU FLY A PLANE YOU'VE NEVER FLOWN?" color={HI} y={280} size={96} />
      {/* 2 — who and where */}
      <Label at={wk(2, 3)} until={wk(2, 9) - 2} y={330} text="COLTON HARRIS-MOORE" bg={HI} size={62} />
      <WaMap at={wk(2, 9) - 2} until={S(3)} mode="home" />
      {/* 3 — childhood */}
      <Label at={S(3) + 2} until={wk(3, 7) - 2} y={330} text="OFTEN LEFT ALONE" size={60} />
      <During at={wk(3, 7)} until={wk(3, 16) - 2}>
        <Label at={wk(3, 7)} until={wk(3, 16) - 2} y={330} text="BY AGE" size={52} />
        <BigNum text="10" id="ct10" at={wk(3, 7)} y={720} size={300} />
        <Label at={wk(3, 9)} until={wk(3, 16) - 2} y={1040} text="BREAK-INS · POLICE SAY" bg={HI} size={50} />
      </During>
      <During at={wk(3, 16)} until={S(4)}>
        <Label at={wk(3, 16)} until={S(4)} y={330} text="BY AGE" size={52} />
        <BigNum text="12" id="ct12" at={wk(3, 16)} y={720} size={300} />
        <Label at={wk(3, 20)} until={S(4)} y={1040} text="FIRST FELONY CONVICTION" bg={RED} fg="#fff" size={50} />
      </During>
      {/* 4 — the escape */}
      <Label at={wk(4, 1)} until={wk(4, 4) - 2} y={330} text="APRIL 2008" bg={HI} size={66} />
      <Label at={wk(4, 4)} until={wk(4, 10) - 2} y={330} text="SERVING 3 YEARS · BURGLARY" size={50} />
      <During at={wk(4, 10)} until={wk(4, 19) - 2}><Stamp text="ESCAPED" at={wk(4, 10)} x={540} y={900} size={160} sub="WALKED OUT OF A GROUP HOME" /></During>
      <Label at={wk(4, 19)} until={S(5)} y={330} text="INTO THE TREES" bg={HI} size={62} />
      {/* 5 — the forest */}
      <Label at={S(5) + 2} until={wk(5, 7) - 2} y={330} text="MONTHS IN THE FOREST" size={58} />
      <Label at={wk(5, 7)} until={wk(5, 9) - 2} y={330} text="HIDDEN CAMPS" bg={HI} size={62} />
      <Label at={wk(5, 9)} until={wk(5, 16) - 2} y={330} text="BREAK-INS AT EMPTY HOLIDAY HOMES" size={42} />
      <Question at={wk(5, 16)} until={S(6)} text='LOCALS CALLED HIM A GHOST' color={HI} y={280} size={96} />
      {/* 6 — Orcas Island, the hangar */}
      <WaMap at={S(6)} until={wk(6, 13) - 2} mode="orcas" />
      <Label at={wk(6, 13)} until={wk(6, 20) - 2} y={330} text="A HANGAR · A CESSNA" bg={HI} size={60} />
      <Label at={wk(6, 20)} until={S(7)} y={330} text="NO ONE GUARDING IT" bg={RED} fg="#fff" size={60} />
      {/* 7 — the quiz */}
      <Label at={S(7) + 2} until={wk(7, 5) - 2} y={330} text="YOUR GUESS" bg={HI} size={66} />
      <Quiz at={wk(7, 5)} until={wk(8, 4) - 2} reveal={wk(8, 3)} title="HOW DID HE LEARN TO FLY?" opts={[['A PILOT FRIEND', wk(7, 15)], ['SIM GAME + MANUALS', wk(7, 19)], ['AIR CADETS', wk(7, 25)]]} />
      {/* 8 — the answer (master loop closes) */}
      <Label at={wk(8, 4)} until={wk(8, 10) - 2} y={330} text="HE TAUGHT HIMSELF" bg={HI} size={62} />
      <Label at={wk(8, 10)} until={wk(8, 18) - 2} y={330} text="MANUALS · A DVD · SIM GAMES" size={50} />
      <During at={wk(8, 18)} until={S(9)}><Stamp text="NEVER PROVED" at={wk(8, 18)} x={540} y={900} size={130} sub="EXACTLY HOW" /></During>
      {/* 9 — the flight and the wreck */}
      <Label at={wk(9, 2)} until={wk(9, 15) - 2} y={330} text="12 NOVEMBER 2008" bg={HI} size={62} />
      <WaMap at={wk(9, 15) - 2} until={wk(9, 20) - 2} mode="flight" />
      <Label at={wk(9, 20)} until={wk(9, 26) - 2} y={330} text="POLICE RUSHED TO THE WRECK" bg={RED} fg="#fff" size={50} />
      <During at={wk(9, 26)} until={S(10)}><Stamp text="COCKPIT EMPTY" at={wk(9, 26)} x={540} y={900} size={130} /></During>
      {/* 10 — no pilot */}
      <Label at={S(10)} until={wk(10, 4) - 2} y={330} text="NO PILOT" bg={RED} fg="#fff" size={66} />
      <Label at={wk(10, 4)} until={wk(10, 6) - 2} y={330} text="NO BODY" bg={RED} fg="#fff" size={66} />
      <Label at={wk(10, 6)} until={wk(10, 11) - 2} y={330} text="NO ONE IN THE PLANE" bg={HI} size={60} />
      <Question at={wk(10, 11)} until={S(11)} text="EVERY CLUE: THE SAME 17-YEAR-OLD" color={HI} y={280} size={100} />
      {/* 11 — the nickname vs the police */}
      <Paper at={S(11) + 2} until={wk(11, 20) - 2} />
      <Label at={wk(11, 13)} until={wk(11, 20) - 2} y={330} text="SOME BREAK-INS · NO SHOES" size={50} />
      <Label at={wk(11, 20)} until={S(12)} y={330} text="POLICE: NEVER BAREFOOT AT HOME" bg={HI} size={46} />
      <During at={wk(11, 27)} until={S(12)}><Stamp text="MYTH" at={wk(11, 27)} x={540} y={900} size={170} /></During>
      {/* 12 — not done: the cliffhanger */}
      <Label at={S(12)} until={wk(12, 8) - 2} y={330} text="FIRST PLANE: CRASHED" bg={RED} fg="#fff" size={58} />
      <Label at={wk(12, 8)} until={wk(12, 13) - 2} y={330} text="BUT HE WAS NOT DONE" bg={HI} size={58} />
      <During at={wk(12, 13)} until={wk(12, 20) - 2}>
        <BigNum text="+4" id="ct4" at={wk(12, 13)} y={720} size={300} />
        <Label at={wk(12, 15)} until={wk(12, 20) - 2} y={1040} text="MORE PLANES" bg={HI} size={60} />
      </During>
      <Question at={wk(12, 20)} until={S(13)} text="NEXT TIME: A MESSAGE FOR THE POLICE" color={HI} y={280} size={100} />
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
      {play('music') ? <Audio src={staticFile('colton/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

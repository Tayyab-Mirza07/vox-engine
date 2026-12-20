import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ALCATRAZ · THE SWIMMER — John Paul Scott (16 Dec 1962), the only prisoner known to have swum off Alcatraz and
 * reached the mainland: found half frozen at Fort Point under the Golden Gate Bridge, back on the Rock within hours.
 * Hybrid episode (Battle template): AI stills with a slow camera, real PD photos as framed prints, an A/B/C quiz,
 * a drawn bay map and code-made 3D shots: `scripts/scott3d/shots.cpp` → `public/scott/3d/{A,B}.mp4`
 * (A swimmer POV towards the bridge, B the rocks and the old fort under the deck) + the Birdman island shots.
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
  trio?: {bg: string};
  blur?: boolean;
  real?: boolean;
};
const ai = (n: string) => `scott/ai/${n}.jpg`;
const ph = (n: string) => `scott/photos/${n}.jpg`;
const d3 = (n: string) => `scott/3d/${n}.mp4`;
const isl3 = (n: string) => `birdman/3d/${n}.mp4`;
const ISLAND = 'Alcatraz Island · National Park Service · public domain';
const SCOTT = 'John Paul Scott, Alcatraz #1403, 1959 · US National Archives at San Francisco · public domain';
const MESS = 'The Alcatraz mess hall · National Park Service · public domain';

const SHOTS: Shot[] = [
  {src: ph('island'), from: 0, zoom: [1.0, 1.08], pos: '57% 30%', real: true},
  {src: d3('B'), from: g(0, 'Teenagers') - 4, clip: {start: 40}},
  {src: ai('rocks'), from: S(1), zoom: [1.18, 1.04], pos: '50% 60%'},
  {src: ph('scott'), from: g(1, 'John') - 4, photo: {bg: ai('swim'), credit: SCOTT, h: 700, w: 560, pos: '50% 35%'}},
  {src: ph('morris'), from: S(2), trio: {bg: ai('swim')}},
  {src: ph('corridor'), from: g(2, 'Scott') - 4, photo: {bg: ai('string'), credit: MESS, h: 560, w: 900}},
  {src: ai('string'), from: g(2, 'basement') - 4, zoom: [1.02, 1.14], pos: '30% 40%'},
  {src: ai('string'), from: wk(2, 32) - 4, zoom: [1.3, 1.45], pos: '20% 45%'},
  {src: ai('string'), from: S(3), zoom: [1.12, 1.0], pos: '20% 50%'},
  {src: ai('string'), from: g(3, 'gave') - 4, zoom: [1.0, 1.08], pos: '60% 40%'},
  {src: ai('swim'), from: S(4), blur: true},
  {src: isl3('A'), from: g(4, 'slipped') - 4, clip: {start: 100}},
  {src: ai('swim'), from: g(4, 'Cold') - 4, zoom: [1.02, 1.12], pos: '50% 60%'},
  {src: ai('gloves'), from: S(5), blur: true},
  {src: ai('gloves'), from: wk(6, 4) - 4, zoom: [1.04, 1.18], pos: '50% 50%'},
  {src: ph('island'), from: S(7), photo: {bg: ai('swim'), credit: ISLAND, h: 560, w: 900}},
  {src: ai('swim'), from: g(7, 'But') - 4, zoom: [1.0, 1.14], pos: '50% 55%'},
  {src: d3('A'), from: S(8), clip: {}},
  {src: ai('swim'), from: g(8, 'About') - 4, blur: true},
  {src: d3('B'), from: S(9), clip: {start: 0}},
  {src: ai('rocks'), from: g(9, 'found') - 4, zoom: [1.0, 1.12], pos: '50% 60%'},
  {src: ai('hospital'), from: S(10), zoom: [1.02, 1.14], pos: '50% 50%'},
  {src: ai('hospital'), from: g(10, 'Prison') - 4, zoom: [1.3, 1.45], pos: '75% 50%'},
  {src: ph('scott'), from: wk(10, 18) - 4, photo: {bg: ai('hospital'), credit: SCOTT, h: 700, w: 560, pos: '50% 35%'}},
  {src: isl3('B'), from: S(11), clip: {start: 0}},
  {src: isl3('A'), from: g(11, 'Within') - 4, clip: {start: 150}},
  {src: ai('rocks'), from: S(12), blur: true},
  {src: d3('A'), from: g(12, 'proved') - 4, clip: {start: 90}},
  {src: ph('cells'), from: S(13), photo: {bg: ai('string'), credit: 'The cellhouse, "Broadway" · National Park Service · public domain', h: 560, w: 900}},
  {src: ph('island'), from: g(13, 'cost') - 4, photo: {bg: ai('swim'), credit: ISLAND, h: 560, w: 900, pos: '50% 70%'}},
  {src: ai('swim'), from: S(14), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(14);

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
  if (s.trio) {
    const people: [string, string][] = [['morris', 'FRANK MORRIS'], ['john', 'JOHN ANGLIN'], ['clarence', 'CLARENCE ANGLIN']];
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.trio.bg} />
        {people.map(([n, name], k) => {
          const e = enter(frame, k * 5, 12);
          return (
            <div key={n} style={{position: 'absolute', left: 36 + k * 340, top: 640 + (k === 1 ? -30 : 0), transform: `scale(${e.s * (1 + 0.03 * ease)}) rotate(${[-3, 1.5, -1][k]}deg)`}}>
              <Print src={ph(n)} w={320} h={400} caption={name} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: '#fff', opacity: 0.75}}>REAL PHOTOS · FBI MUGSHOTS · PUBLIC DOMAIN · JUNE 1962 ESCAPE</div>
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
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, bottom: 0, background: 'linear-gradient(rgba(6,12,24,0), rgba(6,12,24,0.82) 22%, rgba(6,12,24,0.9))'}} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 905, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>ALCATRAZ · 1962</div>
        <div style={{fontFamily: F.head, fontSize: 150, lineHeight: 0.98, color: PAPER_T, marginTop: 18, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HE SWAM OFF<br />ALCATRAZ…<br /><span style={{color: HI}}>…AND LIVED.</span></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1530, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: '#fff', textShadow: '0 2px 6px #000', opacity: 0.85}}>REAL PHOTO · {ISLAND}</div>
    </AbsoluteFill>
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
  if (s.photo || s.trio || s.blur || s.real || frame >= CTA_FROM) return null;
  const text = s.clip ? '3D ILLUSTRATION' : 'AI ILLUSTRATION';
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>{text}</div>;
};
/** San Francisco Bay, drawn: Alcatraz → Little Alcatraz (Parker) → Fort Point under the Golden Gate (Scott). */
const BayMap: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const red = Math.min(1, Math.max(0, (frame - at - 8) / 50));
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0', background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: 16}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: RED, marginBottom: 8}}>SAN FRANCISCO BAY · 16 DECEMBER 1962</div>
      <svg width={908} height={640} viewBox="0 0 900 640">
        <rect x={0} y={0} width={900} height={640} fill="#bcd3da" />
        <path d="M0,0 L900,0 L900,110 L640,170 L470,230 L300,240 L205,280 L0,262 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <path d="M0,640 L0,400 L205,390 L330,440 L560,480 L900,520 L900,640 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <ellipse cx={660} cy={250} rx={62} ry={38} fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <line x1={205} y1={280} x2={205} y2={390} stroke="#c0392b" strokeWidth={8} />
        <circle cx={570} cy={370} r={16} fill={INK} />
        <text x={595} y={378} fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>ALCATRAZ</text>
        <circle cx={598} cy={402} r={7} fill={INK} opacity={0.8} />
        <text x={612} y={426} fontFamily="Inter" fontWeight={800} fontSize={18} fill={INK} opacity={0.8}>LITTLE ALCATRAZ · PARKER CAUGHT</text>
        <text x={600} y={204} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK} opacity={0.75}>ANGEL ISLAND</text>
        <text x={60} y={120} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>MARIN</text>
        <text x={470} y={590} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>SAN FRANCISCO</text>
        <text x={20} y={345} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.75}>PACIFIC</text>
        <text x={110} y={250} fontFamily="Inter" fontWeight={800} fontSize={18} fill={INK} opacity={0.8}>GOLDEN GATE BRIDGE</text>
        <path d="M570,370 C470,350 330,360 215,384" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={380} strokeDashoffset={380 * (1 - red)} />
        <circle cx={212} cy={386} r={14} fill={HI} stroke={INK} strokeWidth={3} opacity={red > 0.95 ? 1 : 0} />
        <text x={90} y={440} fontFamily="Inter" fontWeight={800} fontSize={24} fill={RED} opacity={red > 0.95 ? 1 : 0}>FORT POINT · SCOTT FOUND</text>
        <text x={330} y={340} fontFamily="Anton" fontSize={44} fill={RED} opacity={red}>≈ 3 MILES</text>
      </svg>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.65, marginTop: 6}}>SIMPLIFIED MAP · ROUTE APPROXIMATE</div>
    </div>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(14, 17);
  const fol = wk(14, 24);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.5)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 2} until={wk(14, 9) - 2} text="3 MEN ON A RAFT" y={280} size={110} />
      <Question at={wk(14, 9)} until={w - 2} text="COULD THEY?" color={HI} y={290} size={120} />
      <Question at={w} until={END} text="ALCATRAZ PART 2" color={HI} y={300} size={110} />
      <div style={{position: 'absolute', left: 310, top: 470, width: 460, transform: `rotate(-2deg) scale(${enter(frame, CTA_FROM + 4).s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
          <Img src={staticFile('scott/cta/alcatraz2.jpg')} style={{width: '100%', height: 540, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · DID THEY SURVIVE?</div>
      </div>
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['HE MADE IT', 'NEVER ESCAPED?', 'THE KITCHEN', 'THE STRING', 'THE BAY', 'YOUR GUESS', 'THE ANSWER', 'LITTLE ALCATRAZ', 'THE CURRENT', 'FORT POINT', 'THE PRESIDIO', 'DID HE ESCAPE?', 'THE RECORDS', 'THE END OF THE ROCK', 'NEXT FILE'];
const DATE = ['DEC 1962', 'DEC 1962', 'ALCATRAZ', 'ALCATRAZ', '16 DEC 1962', '16 DEC 1962', '16 DEC 1962', '16 DEC 1962', 'GOLDEN GATE', 'FORT POINT', 'THE PRESIDIO', 'ALCATRAZ', 'RECAPTURED', 'MARCH 1963', 'JUNE 1962'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="ALCATRAZ · THE SWIMMER" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'az-current', vol: 0.22, until: S(1)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'swam'), file: 'sc-splash', vol: 0.35},
  {at: g(0, 'alive'), file: 'hit', vol: 0.35, shake: 3},
  {at: g(0, 'Teenagers') - 4, file: 'sc-flash', vol: 0.45},
  {at: g(0, 'Teenagers'), file: 'az-rainbay', vol: 0.15, until: S(1)},
  {at: g(0, 'Golden'), file: 'sc-foghorn', vol: 0.22},
  {at: g(1, 'records'), file: 'bm-page', vol: 0.35},
  {at: g(1, 'never'), file: 'az-stamp', vol: 0.45, shake: 4},
  {at: g(1, 'John') - 4, file: 'az-shutter', vol: 0.4},
  {at: S(2), file: 'bt-whoosh', vol: 0.3},
  {at: g(2, 'raft'), file: 'az-splash', vol: 0.3},
  {at: g(2, 'kitchen'), file: 'bt-clink', vol: 0.3},
  {at: g(2, 'bars'), file: 'bt-bar', vol: 0.35},
  {at: wk(2, 32), file: 'heartbeat', vol: 0.3, until: S(3)},
  {at: g(3, 'rubbed'), file: 'sc-saw', vol: 0.4, until: g(3, 'gave') - 2},
  {at: g(3, 'gave'), file: 'sc-metal', vol: 0.5, shake: 5},
  {at: g(4, '16th'), file: 'hit', vol: 0.35},
  {at: g(4, 'slipped') - 4, file: 'bt-whoosh', vol: 0.3},
  {at: g(4, 'slipped'), file: 'sc-step', vol: 0.35},
  {at: g(4, 'bay'), file: 'az-current', vol: 0.25, until: S(5)},
  {at: g(4, 'wall'), file: 'bt-slam', vol: 0.4, shake: 5},
  {at: g(4, '50'), file: 'impact', vol: 0.35, shake: 3},
  {at: wk(5, 13), file: 'pop', vol: 0.4},
  {at: wk(5, 17), file: 'pop', vol: 0.4},
  {at: wk(5, 20), file: 'pop', vol: 0.4},
  {at: wk(5, 24), file: 'bt-tick', vol: 0.3, until: wk(6, 3)},
  {at: wk(6, 3), file: 'chime', vol: 0.45},
  {at: g(6, 'blew'), file: 'sc-squeak', vol: 0.45},
  {at: g(6, 'blew') + 12, file: 'sc-squeak', vol: 0.35},
  {at: g(6, 'wings'), file: 'sc-splash', vol: 0.35},
  {at: S(7), file: 'az-current', vol: 0.22, until: S(9)},
  {at: g(7, 'hurt'), file: 'sc-gasp', vol: 0.35},
  {at: g(7, 'guards'), file: 'bt-siren', vol: 0.15, until: g(7, 'But') - 2},
  {at: g(7, 'But'), file: 'sc-splash', vol: 0.35},
  {at: g(7, 'Where'), file: 'heartbeat', vol: 0.3, until: S(8)},
  {at: S(8), file: 'sc-bubbles', vol: 0.25},
  {at: g(8, 'Pacific'), file: 'sc-foghorn', vol: 0.25},
  {at: g(8, 'About') - 4, file: 'swipe', vol: 0.35},
  {at: S(9), file: 'az-rainbay', vol: 0.18, until: S(10)},
  {at: g(9, 'Fort'), file: 'sc-flash', vol: 0.45},
  {at: g(9, 'found'), file: 'impact', vol: 0.45, shake: 5},
  {at: g(9, 'death'), file: 'heartbeat', vol: 0.3, until: S(10)},
  {at: g(10, 'Soldiers'), file: 'lk-steps', vol: 0.25, until: g(10, 'Presidio')},
  {at: g(10, 'Prison'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: wk(10, 18) - 4, file: 'az-shutter', vol: 0.4},
  {at: g(10, 'Alcatraz'), file: 'hit', vol: 0.4, shake: 3},
  {at: S(11), file: 'bt-whoosh', vol: 0.3},
  {at: g(11, 'Remember'), file: 'riser', vol: 0.2, until: g(11, 'reached')},
  {at: g(11, 'never'), file: 'sc-gate', vol: 0.4, shake: 4},
  {at: g(11, 'Rock'), file: 'bm-lock', vol: 0.4},
  {at: g(12, 'recaptured'), file: 'az-stamp', vol: 0.55, shake: 6},
  {at: g(12, 'proved') - 4, file: 'bt-whoosh', vol: 0.3},
  {at: g(12, 'live'), file: 'chime', vol: 0.35},
  {at: g(13, 'closed'), file: 'sc-gate', vol: 0.45, shake: 5},
  {at: g(13, 'cost'), file: 'bm-page', vol: 0.3},
  {at: S(14), file: 'swipe', vol: 0.4},
  {at: wk(14, 24), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(6, 3), g(9, 'found'), g(10, 'Prison'), g(12, 'recaptured')];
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
export const Scott: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: poster frame on the 3D island, then the rocks under the bridge */}
      <Poster until={g(0, 'Teenagers') - 2} />
      <Label at={g(0, 'Teenagers')} until={g(0, 'Golden') - 2} y={330} text="FOUND HALF FROZEN" bg={RED} fg="#fff" size={56} />
      <Label at={g(0, 'Golden')} until={S(1)} y={330} text="UNDER THE GOLDEN GATE BRIDGE" bg={HI} size={48} />
      {/* 1 — master loop */}
      <Question at={S(1)} until={g(1, 'John') - 4} text="SO WHY DO THE RECORDS SAY HE NEVER ESCAPED?" color={HI} y={280} size={92} />
      <Label at={g(1, 'John')} until={g(1, 'San') - 2} y={330} text="JOHN PAUL SCOTT" bg={HI} size={66} />
      <Label at={g(1, 'San')} until={S(2)} y={330} text="SAN FRANCISCO · DECEMBER 1962" size={48} />
      {/* 2 — six months after the June escape; the kitchen */}
      <Label at={S(2) + 4} until={g(2, 'Scott') - 4} y={330} text="JUNE 1962: 3 MEN VANISHED" bg={RED} fg="#fff" size={52} />
      <Label at={g(2, 'Scott')} until={g(2, 'basement') - 4} y={330} text="SCOTT · BANK ROBBER · KITCHEN WORKER" size={40} />
      <Label at={g(2, 'basement')} until={wk(2, 32) - 4} y={330} text="A BASEMENT WINDOW WITH BARS" bg={HI} size={48} />
      <Question at={wk(2, 32)} until={S(3)} text="HOW DO YOU CUT STEEL WITH KITCHEN TOOLS?" color={HI} y={280} size={96} />
      {/* 3 — string and cleaning powder */}
      <Label at={S(3) + 2} until={g(3, 'rubbed') - 2} y={330} text="WITH STRING" bg={HI} size={72} />
      <Label at={g(3, 'rubbed')} until={g(3, 'gave') - 2} y={330} text="STRING + CLEANING POWDER = A SAW" size={44} />
      <During at={g(3, 'gave')} until={S(4)}><Stamp text="BARS CUT" at={g(3, 'gave')} x={540} y={900} size={150} /></During>
      {/* 4 — out, into the bay */}
      <Label at={g(4, '16th')} until={g(4, 'Darl') - 2} y={330} text="16 DECEMBER 1962 · AFTER DINNER" bg={HI} size={46} />
      <Label at={g(4, 'Darl')} until={g(4, 'But') - 2} y={330} text="+ DARL PARKER" size={60} />
      <Label at={g(4, 'bay')} until={g(4, 'Cold') - 2} y={330} text="THE BAY WAS THE REAL WALL" bg={RED} fg="#fff" size={50} />
      <During at={g(4, '50')} until={S(5)}>
        <BigNum text="50°F" id="sc50" at={g(4, '50')} y={700} size={260} />
        <Label at={g(4, 'currents') - 6} until={S(5)} y={1010} text="+ STRONG CURRENTS" bg={HI} size={52} />
      </During>
      {/* 5 — the quiz */}
      <Label at={S(5) + 2} until={wk(5, 4) - 2} y={330} text="NO BOAT" bg={RED} fg="#fff" size={72} />
      <Quiz at={wk(5, 4)} until={wk(6, 4) - 2} reveal={wk(6, 3)} title="WHAT DID THEY USE TO FLOAT?" opts={[['A RAINCOAT RAFT', wk(5, 13)], ['RUBBER GLOVES', wk(5, 17)], ['A WOODEN DOOR', wk(5, 20)]]} />
      {/* 6 — the answer */}
      <Label at={g(6, 'blew')} until={g(6, 'like') - 2} y={330} text="GLOVES BLOWN UP · IN SHIRT SLEEVES" bg={HI} size={42} />
      <Label at={g(6, 'like')} until={S(7)} y={330} text="HOMEMADE WATER WINGS" size={56} />
      {/* 7 — Parker stops; Scott swims on */}
      <Label at={g(7, 'hurt')} until={g(7, 'Little') - 2} y={330} text="PARKER HURT HIS FOOT" bg={RED} fg="#fff" size={52} />
      <Label at={g(7, 'Little')} until={g(7, 'But') - 2} y={330} text="LITTLE ALCATRAZ · ~100 YARDS" bg={HI} size={48} />
      <Label at={g(7, 'But')} until={g(7, 'Where') - 2} y={330} text="SCOTT KEPT SWIMMING" size={60} />
      <Question at={g(7, 'Where')} until={S(8)} text="WHERE WOULD THE WATER TAKE HIM?" color={HI} y={280} size={100} />
      {/* 8 — the current, the map */}
      <Label at={g(8, 'current')} until={g(8, 'About') - 4} y={330} text="WEST · TOWARD THE GOLDEN GATE" bg={HI} size={46} />
      <BayMap at={g(8, 'About')} until={S(9)} />
      {/* 9 — Fort Point */}
      <Label at={g(9, 'Fort')} until={g(9, 'found') - 2} y={330} text="FORT POINT · UNDER THE BRIDGE" bg={HI} size={48} />
      <Label at={g(9, 'found')} until={g(9, 'unconscious') - 2} y={330} text="A MAN ON THE ROCKS" size={60} />
      <Label at={g(9, 'unconscious')} until={S(10)} y={330} text="UNCONSCIOUS · FREEZING" bg={RED} fg="#fff" size={56} />
      {/* 10 — the Presidio, the clothes */}
      <Label at={g(10, 'Soldiers')} until={g(10, 'Then') - 2} y={330} text="ARMY HOSPITAL · THE PRESIDIO" bg={HI} size={48} />
      <During at={g(10, 'Prison')} until={wk(10, 18) - 4}><Stamp text="PRISON CLOTHES" at={g(10, 'Prison')} x={540} y={900} size={120} /></During>
      <Label at={wk(10, 18)} until={S(11)} y={330} text="THE MAN FROM ALCATRAZ" bg={RED} fg="#fff" size={56} />
      {/* 11 — master loop answered */}
      <Question at={S(11)} until={g(11, 'Remember') - 2} text="SO DID HE ESCAPE?" color={HI} y={300} size={110} />
      <Label at={g(11, 'Remember')} until={g(11, 'reached') - 2} y={330} text="REMEMBER THE QUESTION?" size={56} />
      <Label at={g(11, 'reached')} until={g(11, 'Within') - 2} y={330} text="HE REACHED THE SHORE · NEVER GOT AWAY" size={40} />
      <Label at={g(11, 'Within')} until={S(12)} y={330} text="BACK ON THE ROCK WITHIN HOURS" bg={RED} fg="#fff" size={46} />
      {/* 12 — recaptured, not escaped */}
      <During at={g(12, 'recaptured')} until={g(12, 'proved') - 4}><Stamp text="RECAPTURED" at={g(12, 'recaptured')} x={540} y={900} size={150} sub="NOT ESCAPED" /></During>
      <Question at={g(12, 'proved')} until={S(13)} text="A MAN COULD SWIM OFF ALCATRAZ — AND LIVE" color={HI} y={280} size={96} />
      {/* 13 — the Rock closes */}
      <Label at={g(13, 'March')} until={g(13, 'cost') - 2} y={330} text="CLOSED · MARCH 1963" bg={RED} fg="#fff" size={60} />
      <Label at={g(13, 'cost')} until={S(14)} y={330} text="TOO COSTLY TO RUN" bg={HI} size={56} />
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
      {play('music') ? <Audio src={staticFile('scott/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

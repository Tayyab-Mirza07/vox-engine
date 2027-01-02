import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Ambulance, Bed, BookOpen, Calendar, Car, CircleDot, CircleHelp, Clock, Crown, Disc3, Flower2, Globe, Heart, HeartPulse, Home, Hospital, MapPin, Mic, Moon, Music, Newspaper, Pill, Plane, Scale, ScrollText, Siren, Stethoscope, Sunrise, Tv, Users} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #17 · Elvis Presley's last day (15–16 Aug 1977, Graceland, Memphis). Master loop = "the fans already holding
 * tickets to that show did something nobody expected" (closes at line 21: many never asked for their $15 back and still keep
 * the tickets). Lighthouse 3D look: code-made night shots from `scripts/elvis3d/shots.cpp` (a generic columned mansion, a grand
 * piano under one lamp, a night garden with a fountain and candles), EMPTY AI plates and two PD photos as `scripts/alive.py`
 * clips, captions with one red keyword. The death scene, the bathroom and the coffin are never shown; Ginger Alden and Lisa
 * Marie are not pictured; the men arrested at the grave are not named; no AI likeness of Elvis.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
const wt = (line: number, k: number) => (timings.lines[line].sentences.flatMap((s) => s.words))[k].start;
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const SPACE = '#07080c';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pos?: string;
  clip?: {start?: number; scale?: number; origin?: string};
  blur?: boolean;
  gray?: boolean;
  label?: string;
};
const d3 = (n: string) => `elvis/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION · EMPTY SCENE';
const LP57 = 'PHOTO: MGM PUBLICITY, 1957 · PUBLIC DOMAIN';
const LPNX = 'PHOTO: OLLIE ATKINS, WHITE HOUSE, 1970 · PUBLIC DOMAIN';

const SHOTS: Shot[] = [
  {src: d3('a-1957'), from: 0, clip: {start: 0}, label: LP57},
  {src: d3('A'), from: wk(0, 9) - 4, clip: {start: 0}, label: L3D},
  {src: d3('a-arena'), from: S(1), clip: {start: 0}, label: LAI},
  {src: d3('a-arena'), from: wk(1, 13) - 2, blur: true},
  {src: d3('A'), from: wk(1, 16) - 4, clip: {start: 60}, label: L3D},
  {src: d3('a-1957'), from: wk(2, 11) - 4, clip: {start: 120, scale: 1.05, origin: '50% 25%'}, label: LP57},
  {src: d3('a-nixon'), from: S(3), clip: {start: 0}, label: LPNX},
  {src: d3('a-arena'), from: S(4), clip: {start: 150, scale: 1.04}, label: LAI},
  {src: d3('A'), from: S(5), clip: {start: 150, scale: 1.1, origin: '50% 40%'}, label: L3D},
  {src: d3('A'), from: S(6), blur: true},
  {src: d3('a-court'), from: S(7), blur: true},
  {src: d3('a-court'), from: S(9), clip: {start: 0}, label: LAI},
  {src: d3('B'), from: S(10), clip: {start: 0}, label: L3D},
  {src: d3('B'), from: wk(11, 6) - 4, clip: {start: 150, scale: 1.08, origin: '40% 60%'}, label: L3D},
  {src: d3('a-hall'), from: S(12), clip: {start: 0}, label: LAI},
  {src: d3('a-hall'), from: S(13), clip: {start: 160, scale: 1.05}, label: LAI},
  {src: d3('a-hall'), from: S(14), clip: {start: 250, scale: 1.08}, gray: true, label: LAI},
  {src: d3('a-hospital'), from: S(15), clip: {start: 0}, label: LAI},
  {src: d3('a-hospital'), from: S(16), blur: true},
  {src: d3('A'), from: S(17), clip: {start: 40}, gray: true, label: L3D},
  {src: d3('A'), from: wk(17, 18) - 2, blur: true},
  {src: d3('a-gates'), from: S(18), clip: {start: 0}, label: LAI},
  {src: d3('a-gates'), from: S(19), blur: true},
  {src: d3('D'), from: S(20), clip: {start: 0}, label: L3D},
  {src: d3('a-arena'), from: S(21), clip: {start: 60}, label: LAI},
  {src: d3('D'), from: S(22), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 270, B: 270, D: 270, 'a-1957': 330, 'a-nixon': 300, 'a-arena': 330, 'a-court': 300, 'a-hall': 330, 'a-hospital': 300, 'a-gates': 330};
const fitClip = (src: string, start: number, len: number) => {
  const n = CLIP_LEN[src.replace(/^.*\//, '').replace('.mp4', '')] ?? 300;
  let st = Math.min(start, Math.max(0, n - 30));
  if ((n - st) / len < 0.5) st = Math.max(0, n - len * 0.5);
  return {start: Math.round(st), rate: Math.min(1, (n - st - 2) / len)};
};

const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const len = shotEnd(i) - s.from + XF;
  const t = Math.min(1, frame / len);
  const ease = t * t * (3 - 2 * t);
  const op = interpolate(frame, [0, XF], [i === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  if (s.blur) {
    const style: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(16px) brightness(0.45)', transform: 'scale(1.1)'};
    return (
      <AbsoluteFill style={{opacity: op, background: SPACE}}>
        {s.src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(s.src)} muted startFrom={fitClip(s.src, 60, len).start} playbackRate={fitClip(s.src, 60, len).rate} style={style} /> : <Img src={staticFile(s.src)} style={style} />}
      </AbsoluteFill>
    );
  }
  if (s.clip) {
    return (
      <AbsoluteFill style={{opacity: op, background: '#000'}}>
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={fitClip(s.src, s.clip.start ?? 0, len).start} playbackRate={fitClip(s.src, s.clip.start ?? 0, len).rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${(s.clip.scale ?? 1) * (1 + 0.05 * ease)}) translate(${0.6 * Math.sin(frame / 53 + i)}%, ${0.4 * Math.cos(frame / 61 + i)}%)`, transformOrigin: s.clip.origin ?? '50% 50%', filter: s.gray ? 'grayscale(1) brightness(0.8)' : undefined}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.55) 100%)'}} />
      </AbsoluteFill>
    );
  }
  const z = (s.zoom ?? [1, 1.06])[0] + ((s.zoom ?? [1, 1.06])[1] - (s.zoom ?? [1, 1.06])[0]) * ease;
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: s.pos ?? '50% 50%', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ animated icons */

/** Global CSS: every stroke inside an `.a8i` icon draws on through the --off custom property. */
const IconCss: React.FC = () => (
  <style>{'.a8i path,.a8i circle,.a8i line,.a8i rect,.a8i polyline,.a8i polygon,.a8i ellipse{stroke-dasharray:80;stroke-dashoffset:var(--off)}'}</style>
);
type Anim = 'bob' | 'pulse' | 'shake' | 'spin' | 'flicker' | 'tilt';
const animT = (anim: Anim, frame: number, at: number) => {
  const d = frame - at;
  switch (anim) {
    case 'pulse': return `scale(${1 + 0.07 * Math.sin(d / 4)})`;
    case 'shake': return `translate(${3 * Math.sin(d * 1.9)}px, ${2 * Math.cos(d * 2.3)}px)`;
    case 'spin': return `rotate(${d * 3}deg)`;
    case 'flicker': return `scale(${1 + 0.05 * Math.sin(d * 0.9) + 0.03 * Math.sin(d * 2.3)})`;
    case 'tilt': return `rotate(${8 * Math.sin(d / 7)}deg)`;
    default: return `translateY(${6 * Math.sin(d / 9)}px)`;
  }
};
/** One round badge with a line icon drawn on, a pop-in, an idle motion and an optional red strike ("none"). */
const Badge: React.FC<{I: LucideIcon; at: number; until: number; size?: number; color?: string; bg?: string; cross?: boolean; anim?: Anim; glow?: boolean}> = ({I, at, until, size = 170, color = INK, bg = PAPER_T, cross, anim = 'bob', glow}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 11);
  const draw = Math.min(1, (frame - at) / 16);
  const crossP = cross ? Math.min(1, Math.max(0, (frame - at - 10) / 8)) : 0;
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  const r = size / 2;
  return (
    <div style={{width: size, height: size, position: 'relative', opacity: out, transform: `scale(${e.s})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: bg, border: `7px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}${glow ? `, 0 0 60px ${HI}` : ''}`}} />
      <div className="a8i" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: animT(anim, frame, at), ['--off' as string]: `${80 * (1 - draw)}`} as React.CSSProperties}>
        <I size={size * 0.56} color={color} strokeWidth={2.3} />
      </div>
      {cross ? (
        <svg width={size} height={size} style={{position: 'absolute', inset: 0}}>
          <line x1={r - r * 0.62} y1={r - r * 0.62} x2={r - r * 0.62 + r * 1.24 * crossP} y2={r - r * 0.62 + r * 1.24 * crossP} stroke={RED} strokeWidth={size * 0.08} strokeLinecap="round" />
        </svg>
      ) : null}
    </div>
  );
};
type Item = {I: LucideIcon; at: number; cross?: boolean; color?: string; bg?: string; anim?: Anim; glow?: boolean};
/** A centred row of badges; each pops in on its own spoken word. */
const Icons: React.FC<{until: number; y?: number; size?: number; items: Item[]}> = ({until, y = 300, size = 170, items}) => {
  const frame = useCurrentFrame();
  if (frame < items[0].at || frame >= until) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 40}}>
      {items.map((it, k) => (frame >= it.at ? <Badge key={k} I={it.I} at={it.at} until={until} size={size} cross={it.cross} color={it.color} bg={it.bg} anim={it.anim} glow={it.glow} /> : <div key={k} style={{width: size, height: size}} />))}
    </div>
  );
};
/** One big icon in the middle of the frame, for the spoken questions and the big beats. */
const Big: React.FC<{I: LucideIcon; at: number; until: number; y?: number; size?: number; color?: string; anim?: Anim; ring?: boolean}> = ({I, at, until, y = 640, size = 380, color = HI, anim = 'pulse', ring = true}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 12);
  const draw = Math.min(1, (frame - at) / 18);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 540 - size / 2, top: y, width: size, height: size, opacity: out, transform: `scale(${e.s})`}}>
      {ring ? <div style={{position: 'absolute', inset: -30, borderRadius: '50%', border: `6px solid ${color}`, opacity: 0.35 + 0.25 * Math.sin((frame - at) / 5), transform: `scale(${1 + 0.06 * Math.sin((frame - at) / 5)})`}} /> : null}
      <div className="a8i" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: animT(anim, frame, at), filter: `drop-shadow(0 0 30px ${color}88) drop-shadow(0 8px 20px rgba(0,0,0,0.8))`, ['--off' as string]: `${80 * (1 - draw)}`} as React.CSSProperties}>
        <I size={size * 0.8} color={color} strokeWidth={1.9} />
      </div>
    </div>
  );
};


/** The A/B/C quiz: options appear on the spoken letter, each with its icon; the answer lights up on the reveal. */
const Quiz: React.FC<{at: number; until: number; opts: [string, number, LucideIcon][]; reveal: number; title: string; answer: number}> = ({at, until, opts, reveal, title, answer}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const shown = frame >= reveal;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 300, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: RED, padding: '6px 16px'}}>YOUR GUESS · COMMENT IT</div>
      </div>
      <div style={{fontFamily: F.head, fontSize: 80, lineHeight: 1.02, color: PAPER_T, marginTop: 14, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>{title}</div>
      {opts.map(([text, t, I], k) => {
        if (frame < t) return null;
        const eo = enter(frame, t, 10);
        const right = shown && k === answer;
        const wrong = shown && k !== answer;
        const draw = Math.min(1, (frame - t) / 14);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 22, background: right ? HI : PAPER_T, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`, padding: '10px 20px', transform: `scale(${eo.s * (right ? 1.04 : 1)})`, transformOrigin: '0 50%', opacity: wrong ? 0.35 : 1}}>
            <div style={{fontFamily: F.head, fontSize: 76, lineHeight: 1, color: '#fff', background: right ? RED : INK, width: 92, textAlign: 'center', padding: '4px 0'}}>{'ABC'[k]}</div>
            <div className="a8i" style={{['--off' as string]: `${80 * (1 - draw)}`, transform: animT('tilt', frame, t)} as React.CSSProperties}><I size={72} color={INK} strokeWidth={2.4} /></div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 50, color: INK, lineHeight: 1.05}}>{text}</div>
            {right ? <div style={{marginLeft: 'auto', fontFamily: F.head, fontSize: 70, color: RED}}>✓</div> : null}
          </div>
        );
      })}
    </div>
  );
};






const FLASH: number[] = [];
const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const at of FLASH) {
    const d = frame - at;
    if (d >= 0 && d < 8) o = Math.max(o, 1 - d / 8);
  }
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o * 0.45, mixBlendMode: 'screen'}} /> : null;
};

/** Grade over every shot (Motion Director light rules): a 35 % edge vignette and ~3 % moving film grain. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 45%, rgba(0,0,0,0) 55%, rgba(4,6,14,0.35) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.05, mixBlendMode: 'overlay'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 24} /></filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** The death is never shown: a hard cut to black on "finds him", the picture comes back slowly (the one peak of the film). */
const BLACK = wk(14, 8);
const Blackout: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - BLACK;
  if (d < 0 || d > 46) return null;
  return <AbsoluteFill style={{background: '#000', opacity: d < 18 ? 1 : 1 - (d - 18) / 28}} />;
};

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



/** A typed quote card (words appear as they are spoken). */
const Card: React.FC<{at: number; until: number; head: string; words: [string, number][]; top?: number}> = ({at, until, head, words, top = 380}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top, opacity: out, transform: `rotate(-1.5deg) scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{background: '#f6efdc', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '40px 44px 46px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18}}>
          <ScrollText size={52} color={INK} strokeWidth={2.4} />
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED}}>{head}</div>
        </div>
        <div style={{fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 58, lineHeight: 1.25, color: INK}}>
          {words.map(([w, t], k) => (frame >= t ? <span key={k}>{w} </span> : null))}
        </div>
      </div>
    </div>
  );
};




/** Which kind of picture is on screen: 3D, AI or a real photo (with its credit). */
const ShotLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (!s.label || s.blur || frame >= CTA_FROM) return null;
  const long = s.label.length > 30;
  return <div style={{position: 'absolute', right: 40, top: frame < SHOTS[1].from ? 100 : 1310, maxWidth: 1000, fontFamily: F.mono, fontWeight: 800, fontSize: long ? 17 : 20, letterSpacing: long ? 1 : 2, color: '#fff', opacity: 0.85, background: 'rgba(0,0,0,0.55)', padding: '4px 10px', whiteSpace: 'nowrap'}}>{s.label}</div>;
};


/** A big word / number with a label under it (2.5 BILLION, 3× THE LIMIT). */
const BigText: React.FC<{at: number; until: number; text: string; label: string; top?: number}> = ({at, until, text, label, top = 420}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 12);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: out, transform: `scale(${e.s})`}}>
      <div style={{fontFamily: F.head, fontSize: 300, lineHeight: 0.9, color: HI, textShadow: '0 10px 40px rgba(0,0,0,0.9)'}}>{text}</div>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: '#fff', background: RED, padding: '6px 20px', marginTop: 10}}>{label}</div>
    </div>
  );
};

/** A slammed stamp (LEGEND vs TRUTH). */
const Stamp: React.FC<{at: number; until: number; text: string; top?: number}> = ({at, until, text, top = 1080}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const k = Math.min(1, (frame - at) / 7);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', fontFamily: F.head, fontSize: 96, letterSpacing: 4, color: RED, border: `10px solid ${RED}`, padding: '0 28px', transform: `rotate(-6deg) scale(${2 - k})`, opacity: k, background: 'rgba(242,230,204,0.9)'}}>{text}</div>
    </div>
  );
};



const CTA_FROM = S(22);

/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.85) 22%, rgba(7,8,12,0.94))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1010, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>ELVIS PRESLEY · MEMPHIS 1977</div>
        <div style={{fontFamily: F.head, fontSize: 132, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>ONE DAY<br /><span style={{color: HI}}>BEFORE THE SHOW.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** The concert ticket (drawn, generic): slides in with a little overshoot, sways while it is on screen; optional stamp. */
const Ticket: React.FC<{at: number; until: number; stamp?: string; stampAt?: number; top?: number}> = ({at, until, stamp, stampAt = 0, top = 420}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const sway = 1.5 * Math.sin((frame - at) / 18);
  const k = stamp ? Math.min(1, Math.max(0, (frame - stampAt) / 7)) : 0;
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top, opacity: out, transform: `rotate(${-3 + sway}deg) scale(${e.s})`, transformOrigin: '50% 50%'}}>
      <div style={{display: 'flex', background: '#f4e3b8', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${OVER}`}}>
        <div style={{flex: 1, padding: '30px 34px', borderRight: `5px dashed ${INK}`}}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: RED}}>ADMIT ONE · IN CONCERT</div>
          <div style={{fontFamily: F.head, fontSize: 96, lineHeight: 0.95, color: INK, marginTop: 8}}>ELVIS</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: INK, marginTop: 10, lineHeight: 1.15}}>CIVIC CENTER · PORTLAND, MAINE</div>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: INK, marginTop: 8}}>WED · AUG 17 · 1977</div>
        </div>
        <div style={{width: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: INK}}>PRICE</div>
          <div style={{fontFamily: F.head, fontSize: 70, color: RED}}>$15</div>
        </div>
      </div>
      {stamp && frame >= stampAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
          <div style={{display: 'inline-block', fontFamily: F.head, fontSize: 92, letterSpacing: 4, color: RED, border: `10px solid ${RED}`, padding: '0 26px', transform: `rotate(-10deg) scale(${2 - k})`, opacity: k, background: 'rgba(244,227,184,0.85)'}}>{stamp}</div>
        </div>
      ) : null}
    </div>
  );
};

/** Small HUD: the series pill and the time of each beat. */
const DAY = ['MEMPHIS · 16 AUG 1977', 'THE BIG QUESTION', 'AUGUST 1977', '1970s', 'TOUR · 17 AUG 1977', '15 AUG · EVENING', '16 AUG · AFTER MIDNIGHT', '16 AUG · 4:00 AM', 'YOUR GUESS', '16 AUG · 4:00 AM', '16 AUG · BEFORE DAWN', 'THE LAST SONG', '16 AUG · MORNING', '16 AUG · MORNING', '16 AUG · 2:00 PM', '16 AUG · 3:30 PM', 'THE CAUSE', '16 AUG · NIGHT', '18 AUG 1977', '29 AUG 1977', '2 OCT 1977', 'PORTLAND, MAINE', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · ELVIS</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(22, 8);
  const fol = wk(22, 11);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Music} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="bob" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('elvis/cta/diana.png')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · DIANA'S FINAL NIGHT</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1200, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'impact', vol: 0.35, shake: 4},
  {at: wk(0, 4), file: 'el-crowd', vol: 0.15, until: wk(0, 9)},
  {at: wk(0, 10), file: 'hit', vol: 0.35, shake: 3},
  {at: wk(0, 13), file: 'di-owl', vol: 0.2},
  {at: wk(1, 5), file: 'el-ticket', vol: 0.4},
  {at: wk(1, 13), file: 'riser', vol: 0.2, until: S(2)},
  {at: S(2), file: 'an-wind', vol: 0.12, until: S(3)},
  {at: wk(2, 4), file: 'pop', vol: 0.3},
  {at: wk(2, 19), file: 'pop', vol: 0.3},
  {at: wk(3, 9), file: 'pop', vol: 0.3},
  {at: wk(3, 14), file: 'pop', vol: 0.3},
  {at: wk(3, 17), file: 'el-page', vol: 0.35},
  {at: wk(3, 22), file: 'hit', vol: 0.3},
  {at: wk(4, 3), file: 'di-jet', vol: 0.2},
  {at: wk(4, 14), file: 'az-stamp', vol: 0.45, shake: 2},
  {at: S(5), file: 'st-clock', vol: 0.2, until: wk(5, 8)},
  {at: wk(5, 7), file: 'pop', vol: 0.3},
  {at: wk(5, 14), file: 'el-engine', vol: 0.35},
  {at: wk(6, 2), file: 'el-cardoor', vol: 0.4},
  {at: wk(6, 7), file: 'pop', vol: 0.25},
  {at: wk(6, 10), file: 'pop', vol: 0.25},
  {at: wk(7, 4), file: 'hit', vol: 0.25},
  {at: wk(7, 6), file: 'bt-tick', vol: 0.25, until: wk(8, 0)},
  {at: wk(8, 0), file: 'pop', vol: 0.4},
  {at: wk(8, 3), file: 'pop', vol: 0.4},
  {at: wk(8, 6), file: 'pop', vol: 0.4},
  {at: wk(8, 11), file: 'di-tick', vol: 0.3, until: S(9)},
  {at: wk(9, 1), file: 'chime', vol: 0.45},
  {at: wk(9, 12), file: 'el-ball', vol: 0.4},
  {at: wk(9, 12) + 10, file: 'el-ball2', vol: 0.35},
  {at: wk(9, 15), file: 'el-ball', vol: 0.35},
  {at: wk(9, 17), file: 'el-ball2', vol: 0.3},
  {at: wk(10, 13), file: 'el-note', vol: 0.25},
  {at: wk(12, 1), file: 'chime', vol: 0.15},
  {at: wk(12, 17), file: 'el-page', vol: 0.4},
  {at: S(13), file: 'st-clock', vol: 0.15, until: wk(13, 7)},
  {at: wk(13, 15), file: 'hit', vol: 0.25},
  {at: S(14), file: 'st-clock', vol: 0.22, until: wk(14, 8)},
  {at: wk(14, 8), file: 'impact', vol: 0.3},
  {at: wk(14, 8) + 8, file: 'di-heart', vol: 0.3, until: S(15)},
  {at: S(15), file: 'el-siren', vol: 0.3},
  {at: wk(15, 8), file: 'di-heart', vol: 0.25, until: wk(15, 13)},
  {at: wk(15, 13), file: 'di-gong', vol: 0.25},
  {at: wk(16, 5), file: 'pop', vol: 0.3},
  {at: wk(16, 11), file: 'pop', vol: 0.3},
  {at: wk(17, 3), file: 'di-jet', vol: 0.15},
  {at: wk(17, 11), file: 'el-phone', vol: 0.3},
  {at: wk(17, 13), file: 'ht-type', vol: 0.3, until: wk(17, 18)},
  {at: S(18), file: 'ht-murmur', vol: 0.18, until: S(19)},
  {at: wk(18, 18), file: 'di-candle', vol: 0.25},
  {at: wk(19, 3), file: 'el-siren', vol: 0.15},
  {at: wk(19, 27), file: 'az-stamp', vol: 0.45, shake: 2},
  {at: S(20), file: 'di-candle', vol: 0.3},
  {at: S(20) + 10, file: 'el-fountain', vol: 0.18, until: S(21)},
  {at: wk(20, 9), file: 'di-owl', vol: 0.2},
  {at: wk(21, 11), file: 'pop', vol: 0.35},
  {at: wk(21, 16), file: 'el-ticket', vol: 0.4},
  {at: wk(21, 25), file: 'hit', vol: 0.3},
  {at: S(22), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(14, 8), wk(21, 14)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const LAST_SONG = span(11, 6, 11, '“Blue Eyes Crying in the Rain.”');
const LAST_WORDS = span(13, 9, 11, '“Okay, I won’t.”');
const CARTER = span(17, 18, 27, '“Elvis Presley’s death deprives our country of a part of itself.”');
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 10], [1, 11], [2, 2], [3, 14], [4, 14], [5, 7], [6, 4], [7, 12], [8, 5], [9, 12], [10, 6], [11, 6], [12, 17], [13, 11], [14, 14], [15, 8], [16, 5], [17, 21], [18, 2], [19, 16], [20, 14], [21, 18], [22, 11]].map(([l, k]) => wt(l, k));

export const Elvis: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <IconCss />
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>
      <Grade />
      <Flash />
      <Blackout />

      {/* 0 — hook: Elvis (1957 photo) + ONE DAY BEFORE THE SHOW., then his own home at night */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} y={1060} items={[{I: Home, at: wk(0, 13), color: RED, anim: 'bob'}]} />
      {/* 1 — master loop: the fans with tickets did something nobody expected */}
      <Ticket at={wk(1, 4)} until={wk(1, 13) - 2} />
      <Big I={CircleHelp} at={wk(1, 13)} until={S(2)} y={560} size={360} />
      {/* 2 — August 1977, Graceland in Memphis; 42, more records than almost anyone */}
      <Icons until={S(3)} y={1060} items={[{I: Calendar, at: wk(2, 0)}, {I: Home, at: wk(2, 4)}, {I: Disc3, at: wk(2, 19), color: RED, anim: 'spin', glow: true}]} />
      {/* 3 — tired, weight, pills, critics: "the King is finished" */}
      <Icons until={S(4)} y={1060} size={150} items={[{I: Scale, at: wk(3, 9), anim: 'tilt'}, {I: Pill, at: wk(3, 14), color: RED, anim: 'shake'}, {I: Newspaper, at: wk(3, 17)}, {I: Crown, at: wk(3, 20), cross: true}]} />
      {/* 4 — tour starts tomorrow, Portland, Maine, sold out */}
      <Icons until={wk(4, 13) - 2} y={1060} items={[{I: Plane, at: wk(4, 3), anim: 'bob'}, {I: MapPin, at: wk(4, 11), color: RED, anim: 'bob'}]} />
      <Ticket at={wk(4, 11)} until={S(5)} stamp="SOLD OUT" stampAt={wk(4, 14)} />
      {/* 5 — a sore tooth; late evening, the dentist */}
      <Icons until={S(6)} y={1060} items={[{I: Moon, at: wk(5, 0), anim: 'bob'}, {I: Stethoscope, at: wk(5, 7), color: RED}, {I: Car, at: wk(5, 14), anim: 'shake'}]} />
      {/* 6 — home after midnight with Ginger Alden; Lisa Marie visiting (neither pictured) */}
      <Icons until={S(7)} y={1060} items={[{I: Home, at: wk(6, 2)}, {I: Clock, at: wk(6, 4), anim: 'spin'}, {I: Heart, at: wk(6, 7), color: RED, anim: 'pulse'}, {I: Users, at: wk(6, 11)}]} size={150} />
      {/* 7–8 — the quiz (answer B, racquetball) */}
      <Icons until={wk(7, 6) - 2} y={1060} items={[{I: Bed, at: wk(7, 3), cross: true}]} />
      <Quiz at={wk(7, 6) - 4} until={wk(9, 2) - 2} reveal={wk(9, 1)} answer={1} title="WHAT WAS ELVIS DOING AT 4 AM?" opts={[['WATCHING TV', wk(8, 0), Tv], ['PLAYING RACQUETBALL', wk(8, 3), CircleDot], ['RECORDING A SONG', wk(8, 6), Mic]]} />
      {/* 9 — racquetball with his cousin Billy behind the house */}
      <Icons until={S(10)} y={1060} items={[{I: Users, at: wk(9, 8)}, {I: CircleDot, at: wk(9, 12), color: RED, anim: 'bob'}]} />
      {/* 10–11 — the piano, the last song */}
      <Icons until={S(11)} y={1060} items={[{I: Music, at: wk(10, 13), color: HI, anim: 'bob', glow: true}]} />
      <Card at={wk(11, 4)} until={S(12)} head="HIS LAST SONG · AS HIS COUSIN REMEMBERED IT" words={LAST_SONG} top={300} />
      {/* 12 — dawn, can't sleep; a book */}
      <Icons until={S(13)} y={1060} items={[{I: Sunrise, at: wk(12, 1), anim: 'bob'}, {I: Bed, at: wk(12, 5)}, {I: BookOpen, at: wk(12, 17), color: RED, anim: 'tilt'}]} />
      {/* 13 — "Okay, I won't." — the last words anyone heard */}
      <Card at={wk(13, 7)} until={S(14)} head="HIS LAST WORDS · AS GINGER ALDEN REMEMBERED THEM" words={LAST_WORDS} top={340} />
      {/* 14 — the peak: around two she finds him (hard cut to black, nothing shown) */}
      <Icons until={wk(14, 8) - 2} y={1060} items={[{I: Clock, at: wk(14, 5), anim: 'spin'}]} />
      {/* 15 — paramedics, Baptist Memorial, 3:30 PM, forty-two */}
      <Icons until={wk(15, 8) - 2} y={1060} items={[{I: Ambulance, at: wk(15, 0), color: RED, anim: 'shake'}, {I: Hospital, at: wk(15, 4)}]} />
      <BigText at={wk(15, 8)} until={S(16)} text="3:30 PM" label="PRONOUNCED DEAD · AGE 42" top={460} />
      {/* 16 — official cause: his heart; drugs; doctors still argue */}
      <Icons until={S(17)} y={1060} items={[{I: HeartPulse, at: wk(16, 5), color: RED, anim: 'pulse'}, {I: Pill, at: wk(16, 11)}, {I: CircleHelp, at: wk(16, 18)}]} />
      {/* 17 — the plane to Maine never left; the news flew; Carter */}
      <Icons until={wk(17, 18) - 2} y={1060} items={[{I: Plane, at: wk(17, 3), cross: true}, {I: Tv, at: wk(17, 13)}, {I: Globe, at: wk(17, 15), color: RED, anim: 'spin'}]} />
      <Card at={wk(17, 18)} until={S(18)} head="PRESIDENT JIMMY CARTER · 17 AUGUST 1977" words={CARTER} top={300} />
      {/* 18 — crowds at Graceland; buried next to his mother */}
      <Icons until={S(19)} y={1060} items={[{I: Users, at: wk(18, 2)}, {I: Flower2, at: wk(18, 7), color: RED, anim: 'bob'}, {I: Heart, at: wk(18, 17)}]} />
      {/* 19 — three men arrested near the grave; charged only with trespassing (not named) */}
      <Icons until={wk(19, 24) - 2} y={1060} items={[{I: Siren, at: wk(19, 3), color: RED, anim: 'shake'}, {I: Users, at: wk(19, 5)}]} />
      <Stamp at={wk(19, 26)} until={S(20)} text="TRESPASSING" top={560} />
      {/* 20 — home: the garden at Graceland */}
      <Icons until={S(21)} y={1060} items={[{I: Home, at: wk(20, 5)}, {I: Flower2, at: wk(20, 14), color: RED, anim: 'bob'}]} />
      {/* 21 — callback, the master loop closes: the $15 never asked back, the tickets kept */}
      <BigText at={wk(21, 11)} until={wk(21, 14) - 2} text="$15" label="NEVER ASKED BACK" top={460} />
      <Ticket at={wk(21, 14)} until={S(22)} stamp="KEPT" stampAt={wk(21, 18)} />
      <Ending />

      <ShotLabel />
      <HudLayer />
      <CaptionBar lines={T.lines} keys={KEYS} />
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
              <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.12, s.from - 6 + fr)} />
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
      {play('music') ? <Audio src={staticFile('elvis/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

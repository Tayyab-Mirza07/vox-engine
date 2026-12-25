import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Anchor, Ban, Calendar, Castle, CircleHelp, Coins, Crown, Eye, EyeOff, Flag, Footprints, Globe, Hand, Hourglass, Lock, Map as MapIcon, Megaphone, Moon, Mountain, Newspaper, Sailboat, ScrollText, Shield, Ship, Swords, Undo2, User, Users, Wallet, Waves} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ESCAPED · Napoleon's escape from Elba (26 Feb – 20 Mar 1815). Master loop = "the soldiers sent to shoot him cheered him
 * instead. How?" (closes at lines 13–14, Laffrey). Lincoln icon template: every real painting / print and every AI still is
 * an "alive" clip from `scripts/alive.py`; code-made 3D brig from `scripts/napoleon3d/shots.cpp`.
 * First test of `skills/horror-story-studio` painted plates (lines 5, 7, 19): EMPTY AI rooms, our own code-drawn shadow of the
 * bicorne on the wall, candle/lantern flicker, a drifting light shaft. No AI likeness of a real person; no battle gore.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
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
const d3 = (n: string) => `napoleon/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION';
const LPL = 'AI ILLUSTRATION · EMPTY ROOM · SHADOW DRAWN';
const LD = 'PAINTING: JACQUES-LOUIS DAVID, 1812 · NATIONAL GALLERY OF ART';
const LE = 'ENGRAVING AFTER STEUBEN, "RETURN FROM ELBA" · LIBRARY OF CONGRESS';
const LN = 'PORTRAIT OF MARSHAL NEY · PUBLIC DOMAIN';
const LW = 'PAINTING: C.-A. ANDRIEUX, WATERLOO, 1852 · PUBLIC DOMAIN';

const SHOTS: Shot[] = [
  {src: d3('a-face'), from: 0, clip: {start: 0}, label: LD},
  {src: d3('A'), from: wk(0, 7) - 4, clip: {start: 0}, label: L3D},
  {src: d3('a-elbaclose'), from: S(1), clip: {start: 0}, label: LE},
  {src: d3('a-elbaclose'), from: wk(1, 10) - 2, blur: true},
  {src: d3('a-david'), from: S(2), clip: {start: 0}, label: LD},
  {src: d3('A'), from: S(3), clip: {start: 90, scale: 1.05}, label: L3D},
  {src: d3('a-face'), from: wk(3, 12) - 4, clip: {start: 120, scale: 1.06, origin: '50% 30%'}, label: LD},
  {src: d3('a-david'), from: S(4), clip: {start: 150, scale: 1.08, origin: '50% 30%'}, label: LD},
  {src: d3('a-study'), from: S(5), clip: {start: 0}, label: LPL},
  {src: d3('a-study'), from: S(6), clip: {start: 170, scale: 1.08, origin: '30% 40%'}, label: LPL},
  {src: d3('a-face'), from: wk(6, 13) - 4, clip: {start: 200, scale: 1.1, origin: '50% 28%'}, label: LD},
  {src: d3('a-harbour'), from: S(7), clip: {start: 0}, label: LPL.replace(' · SHADOW DRAWN', '')},
  {src: d3('A'), from: wk(7, 12) - 4, clip: {start: 30}, label: L3D},
  {src: d3('A'), from: S(8), clip: {start: 150, scale: 1.1, origin: '40% 60%'}, label: L3D},
  {src: d3('a-elba'), from: S(9), blur: true},
  {src: d3('a-alps'), from: wk(9, 14) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-alps'), from: S(10), clip: {start: 120, scale: 1.06}, label: LAI},
  {src: d3('a-elba'), from: S(11), clip: {start: 0}, label: LE},
  {src: d3('a-elba'), from: S(12), blur: true},
  {src: d3('a-elbaclose'), from: wk(13, 4) - 4, clip: {start: 90}, label: LE},
  {src: d3('a-elba'), from: S(14), clip: {start: 150, scale: 1.06}, label: LE},
  {src: d3('a-ney'), from: S(15), clip: {start: 0}, label: LN},
  {src: d3('a-ney'), from: S(16), clip: {start: 160, scale: 1.08, origin: '50% 30%'}, label: LN},
  {src: d3('a-palace'), from: wk(16, 5) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-david'), from: wk(16, 14) - 4, clip: {start: 200, scale: 1.04}, label: LD},
  {src: d3('a-david'), from: S(17), blur: true},
  {src: d3('a-waterloo'), from: S(18), clip: {start: 0}, label: LW},
  {src: d3('a-helena'), from: S(19), clip: {start: 0}, label: LPL.replace(' · SHADOW DRAWN', '')},
  {src: d3('a-face'), from: S(20), clip: {start: 150, scale: 1.08, origin: '50% 30%'}, gray: true, label: LD},
  {src: d3('a-helena'), from: S(21), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 270, 'a-study': 330, 'a-helena': 330};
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
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={fitClip(s.src, s.clip.start ?? 0, len).start} playbackRate={fitClip(s.src, s.clip.start ?? 0, len).rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.clip.scale ?? 1})`, transformOrigin: s.clip.origin ?? '50% 50%', filter: s.gray ? 'grayscale(1) brightness(0.8)' : undefined}} />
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



const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const at of FLASH) {
    const d = frame - at;
    if (d >= 0 && d < 10) o = Math.max(o, 1 - d / 10);
  }
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o * 0.85}} /> : null;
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


const CTA_FROM = S(21);
const FLASH: number[] = [];

/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.85) 22%, rgba(7,8,12,0.94))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1010, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>NAPOLEON · ELBA 1815</div>
        <div style={{fontFamily: F.head, fontSize: 128, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HE ESCAPED.<br /><span style={{color: HI}}>TOOK FRANCE BACK.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ painted-plate test (skills/horror-story-studio) */

/** noise-like candle flicker 0..1 */
const flick = (fr: number, seed = 0) => 0.5 + 0.25 * Math.sin(fr * 0.9 + seed) * Math.sin(fr * 0.37 + seed * 2) + 0.25 * Math.sin(fr * 2.3 + seed * 3);

/** Plate 1: the empty Elba study. Our own code-drawn shadow of a man in a bicorne, thrown on the lit wall by the candle;
 * it sways with the flame and turns a page (the head dips) on the spoken "read". */
const StudyShadow: React.FC<{at: number; until: number; read: number}> = ({at, until, read}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const inn = interpolate(frame, [at, at + 14], [0, 1], {extrapolateRight: 'clamp'});
  const out = interpolate(frame, [until - 8, until], [1, 0], {extrapolateLeft: 'clamp'});
  const fl = flick(frame);
  const nod = frame > read ? 4 * Math.sin(Math.min(1, (frame - read) / 20) * Math.PI) : 0;
  const sway = 1.5 * Math.sin(frame / 11) + (fl - 0.5) * 3;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* warm candle pool on the wall + flicker */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 22% 46%, rgba(255,170,80,${0.20 + 0.10 * fl}) 0%, rgba(255,140,60,0.06) 30%, rgba(0,0,0,0) 55%)`, mixBlendMode: 'screen', opacity: inn * out}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: inn * out * (0.62 + 0.12 * fl), filter: 'blur(7px)', mixBlendMode: 'multiply'}}>
        <g transform={`translate(330 330) rotate(${sway} 160 760) scale(${1.02 + 0.03 * fl} 1)`}>
          <g transform={`rotate(${nod} 170 300)`}>
            {/* bicorne worn side-on: a wide crescent with raised points */}
            <path d="M-30 150 Q40 60 170 70 Q300 60 380 150 Q300 128 170 132 Q50 128 -30 150 Z" fill="#1a120c" />
            <path d="M70 135 Q170 0 280 135 Z" fill="#1a120c" />
            {/* head in profile, facing right, with a nose */}
            <path d="M115 140 Q100 250 140 300 Q175 330 215 312 Q230 290 232 270 L256 258 L236 240 Q240 200 228 150 Z" fill="#1a120c" />
          </g>
          {/* neck, high collar, shoulders, coat */}
          <path d="M140 300 L215 300 L225 350 Q330 370 360 440 Q380 600 372 760 L-12 760 Q-24 600 -2 440 Q20 370 130 350 Z" fill="#1a120c" />
          {/* arm forward, holding a paper */}
          <path d="M300 430 Q380 470 430 540 L470 520 L520 600 L440 640 L410 590 Q340 540 300 520 Z" fill="#1a120c" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Plate 2: the empty harbour steps. The lantern flickers and its pool breathes on the wet stones. */
const LanternGlow: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const inn = interpolate(frame, [at, at + 10], [0, 1], {extrapolateRight: 'clamp'});
  const out = interpolate(frame, [until - 8, until], [1, 0], {extrapolateLeft: 'clamp'});
  const fl = flick(frame, 3);
  return (
    <AbsoluteFill style={{opacity: inn * out, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 19% 9%, rgba(255,190,100,${0.55 + 0.3 * fl}) 0%, rgba(255,150,60,${0.16 + 0.08 * fl}) 10%, rgba(0,0,0,0) 34%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 30% 22% at 30% 45%, rgba(255,160,70,${0.08 + 0.06 * fl}) 0%, rgba(0,0,0,0) 100%)`}} />
    </AbsoluteFill>
  );
};

/** Plate 3: the empty room on Saint Helena. A grey light shaft drifts across the empty chair. */
const LightShaft: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const inn = interpolate(frame, [at, at + 20], [0, 1], {extrapolateRight: 'clamp'});
  const out = interpolate(frame, [until - 10, until], [1, 0], {extrapolateLeft: 'clamp'});
  const dx = 40 * Math.sin((frame - at) / 70);
  const br = 0.16 + 0.05 * Math.sin((frame - at) / 23);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: inn * out, mixBlendMode: 'screen', filter: 'blur(18px)'}}>
      <defs>
        <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe6ee" stopOpacity={br * 1.6} />
          <stop offset="1" stopColor="#dfe6ee" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${600 + dx},260 ${900 + dx},260 ${760 + dx * 2},1720 ${120 + dx * 2},1720`} fill="url(#shaft)" />
    </svg>
  );
};

/* ------------------------------------------------------------------ map + counters */

/** Paper map card: Elba → Golfe-Juan (1 Mar) → the Alps road → Grenoble (7 Mar) → Paris (20 Mar), drawn on with the words. */
const PTS = {elba: [800, 1010], gj: [610, 1000], gre: [600, 770], paris: [470, 300]} as const;
const RouteMap: React.FC<{at: number; until: number; steps: number[]}> = ({at, until, steps}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const seg = (k: number) => Math.min(1, Math.max(0, (frame - steps[k]) / 24));
  const legs: [readonly number[], readonly number[]][] = [[PTS.elba, PTS.gj], [PTS.gj, PTS.gre], [PTS.gre, PTS.paris]];
  const names: [string, readonly number[], number][] = [['ELBA', PTS.elba, at], ['GOLFE-JUAN', PTS.gj, steps[0] + 20], ['GRENOBLE', PTS.gre, steps[1] + 20], ['PARIS', PTS.paris, steps[2] + 20]];
  return (
    <div style={{position: 'absolute', left: 90, top: 250, width: 900, height: 1080, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', inset: 0, background: '#f3ead3', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`}} />
      <svg width={900} height={1080} viewBox="0 0 1000 1200" style={{position: 'absolute', inset: 0}}>
        {/* rough outline of France and the sea */}
        <path d="M330 120 L520 70 L700 170 L830 330 L800 560 L840 760 L760 930 L610 980 L470 960 L300 1010 L250 860 L170 660 L80 540 L170 420 L260 330 Z" fill="#e6dcc0" stroke={INK} strokeWidth={5} />
        <path d="M0 1080 Q300 1020 520 1060 T1000 1040 L1000 1200 L0 1200 Z" fill="#c9d6d6" opacity={0.7} />
        <ellipse cx={PTS.elba[0]} cy={PTS.elba[1]} rx={34} ry={18} fill="#e6dcc0" stroke={INK} strokeWidth={4} />
        {/* the Alps */}
        {[[640, 840], [690, 800], [660, 720], [720, 690]].map(([x, y], k) => <path key={k} d={`M${x - 34} ${y + 26} L${x} ${y - 26} L${x + 34} ${y + 26} Z`} fill="#bdb39a" stroke={INK} strokeWidth={3} />)}
        {legs.map(([p, q], k) => {
          const t = seg(k);
          if (t <= 0) return null;
          return <line key={k} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * t} y2={p[1] + (q[1] - p[1]) * t} stroke={RED} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />;
        })}
        {names.map(([n, p, t], k) => (frame >= t ? (
          <g key={k}>
            <circle cx={p[0]} cy={p[1]} r={16} fill={k === 3 ? RED : INK} />
            <text x={p[0] + (k === 0 ? -20 : 28)} y={p[1] + (k === 0 ? 60 : 10)} fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={40} fill={INK} textAnchor={k === 0 ? 'middle' : 'start'}>{n}</text>
          </g>
        ) : null))}
      </svg>
    </div>
  );
};

/** One big number with a label under it (100 DAYS). */
const BigCount: React.FC<{at: number; until: number; to: number; label: string}> = ({at, until, to, label}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 12);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const n = Math.round(to * Math.min(1, (frame - at) / 26));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', opacity: out, transform: `scale(${e.s})`}}>
      <div style={{fontFamily: F.head, fontSize: 330, lineHeight: 0.9, color: HI, textShadow: '0 10px 40px rgba(0,0,0,0.9)'}}>{n}</div>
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

/** Small HUD: the series pill and the date of each beat. */
const DAY = ['ELBA · 1815', 'THE BIG QUESTION', 'PARIS · APRIL 1814', 'ELBA · MAY 1814', 'ELBA · 1814', 'ELBA · WINTER 1814', 'ELBA · FEB 1815', '26 FEB 1815 · NIGHT', 'AT SEA · 27 FEB', '1 MARCH 1815', 'THE ALPS · MARCH', 'LAFFREY · 7 MARCH', 'YOUR GUESS', 'LAFFREY · 7 MARCH', 'LAFFREY · 7 MARCH', 'PARIS · MARCH', 'PARIS · 19–20 MARCH', 'LEGEND VS TRUTH', '18 JUNE 1815', 'SAINT HELENA · 1815', '5 MAY 1821', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>ESCAPED · NAPOLEON</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(21, 7);
  const fol = wk(21, 0);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Flag} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="tilt" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('napoleon/cta/alcatraz.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · ESCAPE FROM ALCATRAZ</div>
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
  {at: 0, file: 'impact', vol: 0.4, shake: 5},
  {at: wk(0, 1), file: 'bm-lock', vol: 0.35},
  {at: wk(0, 7), file: 'lc-waves', vol: 0.3, until: S(1)},
  {at: wk(0, 11), file: 'np-flag', vol: 0.35},
  {at: wk(0, 15), file: 'hit', vol: 0.3},
  {at: wk(1, 2), file: 'np-reload', vol: 0.35},
  {at: wk(1, 7), file: 'np-cheer', vol: 0.22, until: wk(1, 10)},
  {at: wk(1, 10), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'np-drumroll', vol: 0.25, until: wk(2, 6)},
  {at: wk(2, 5), file: 'lc-timpani', vol: 0.35, shake: 2},
  {at: wk(2, 17), file: 'az-stamp', vol: 0.35},
  {at: S(3), file: 'lc-waves', vol: 0.22, until: wk(3, 12)},
  {at: wk(3, 17), file: 'pop', vol: 0.3},
  {at: wk(3, 23), file: 'lk-steps', vol: 0.3},
  {at: wk(3, 26), file: 'st-knock', vol: 0.25},
  {at: wk(4, 7), file: 'np-march', vol: 0.35},
  {at: wk(4, 9), file: 'pop', vol: 0.3},
  {at: wk(4, 17), file: 'hit', vol: 0.35},
  {at: S(5), file: 'st-clock', vol: 0.18, until: S(6)},
  {at: wk(5, 3), file: 'np-page', vol: 0.45},
  {at: wk(5, 9), file: 'pop', vol: 0.3},
  {at: wk(5, 14), file: 'ht-murmur', vol: 0.2, until: S(6)},
  {at: wk(5, 23), file: 'bt-clink', vol: 0.3},
  {at: wk(6, 5), file: 'lc-waves', vol: 0.2, until: wk(6, 12)},
  {at: wk(6, 13), file: 'whoosh2', vol: 0.3},
  {at: wk(6, 15), file: 'heartbeat', vol: 0.22, until: S(8)},
  {at: S(7), file: 'an-wind', vol: 0.18, until: S(9)},
  {at: wk(7, 7), file: 'jg-creak', vol: 0.35},
  {at: wk(7, 12), file: 'lc-waves', vol: 0.3, until: S(9)},
  {at: wk(8, 3), file: 'az-horn', vol: 0.22},
  {at: wk(8, 12), file: 'st-floor', vol: 0.3},
  {at: wk(8, 15), file: 'bt-tick', vol: 0.25, until: S(9)},
  {at: wk(9, 4), file: 'az-splash', vol: 0.35},
  {at: wk(9, 10), file: 'hit', vol: 0.3},
  {at: wk(9, 17), file: 'np-drumroll', vol: 0.2, until: S(10)},
  {at: S(10), file: 'an-wind', vol: 0.2, until: S(11)},
  {at: wk(10, 7), file: 'np-march', vol: 0.4},
  {at: wk(10, 9), file: 'np-march', vol: 0.4},
  {at: wk(10, 18), file: 'chime', vol: 0.3},
  {at: S(11), file: 'np-drumroll', vol: 0.3, until: wk(11, 13)},
  {at: wk(11, 11), file: 'np-march', vol: 0.45},
  {at: wk(11, 15), file: 'np-reload', vol: 0.5, shake: 2},
  {at: wk(11, 17), file: 'heartbeat', vol: 0.25, until: S(12)},
  {at: wk(12, 5), file: 'riser', vol: 0.15, until: wk(12, 9)},
  {at: wk(12, 9), file: 'pop', vol: 0.4},
  {at: wk(12, 13), file: 'pop', vol: 0.4},
  {at: wk(12, 20), file: 'pop', vol: 0.4},
  {at: wk(12, 24), file: 'bt-tick', vol: 0.3, until: wk(13, 3)},
  {at: wk(13, 3), file: 'chime', vol: 0.45},
  {at: wk(13, 8), file: 'lk-steps', vol: 0.35},
  {at: wk(13, 10), file: 'np-flag', vol: 0.3},
  {at: wk(13, 24), file: 'lc-timpani', vol: 0.4, shake: 3},
  {at: S(14), file: 'lk-drone', vol: 0.15, until: wk(14, 2)},
  {at: wk(14, 3), file: 'np-cheer', vol: 0.45, until: wk(14, 12)},
  {at: wk(14, 4), file: 'lc-cheer', vol: 0.25, until: wk(14, 11)},
  {at: wk(14, 16), file: 'hit', vol: 0.35},
  {at: wk(15, 3), file: 'np-hooves', vol: 0.3},
  {at: wk(15, 18), file: 'bm-chain', vol: 0.4},
  {at: wk(15, 19), file: 'bt-slam', vol: 0.35, shake: 3},
  {at: S(16), file: 'np-cheer', vol: 0.2, until: wk(16, 5)},
  {at: wk(16, 5), file: 'ht-rain', vol: 0.3, until: wk(16, 14)},
  {at: wk(16, 10), file: 'np-hooves', vol: 0.4},
  {at: wk(16, 17), file: 'st-open', vol: 0.35},
  {at: wk(16, 22), file: 'lc-boom', vol: 0.35},
  {at: S(17), file: 'np-rip', vol: 0.35},
  {at: wk(17, 7), file: 'ht-type', vol: 0.3, until: wk(17, 16)},
  {at: wk(17, 21), file: 'az-stamp', vol: 0.45},
  {at: wk(17, 26), file: 'hit', vol: 0.3},
  {at: S(18), file: 'np-drumroll', vol: 0.25, until: wk(18, 7)},
  {at: wk(18, 9), file: 'bt-boom', vol: 0.3, shake: 4},
  {at: wk(18, 9), file: 'np-thunder', vol: 0.25, until: S(19)},
  {at: S(19), file: 'lc-waves', vol: 0.3, until: S(20)},
  {at: wk(19, 6), file: 'an-wind', vol: 0.25, until: S(21)},
  {at: wk(19, 20), file: 'bm-gong', vol: 0.25},
  {at: wk(20, 1), file: 'st-clock', vol: 0.22, until: S(21)},
  {at: S(21), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(13, 24), wk(18, 9)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const LAFFREY = span(13, 15, 26, 'If any of you wants to kill his Emperor... here I am.');
const CAGE = span(15, 10, 19, '“I will bring him back in an iron cage.”');
const HEAD = span(17, 11, 15, '“The monster has landed” … “His Majesty is in Paris”');

export const Napoleon: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
        {/* painted-plate test overlays sit inside the camera so they shake with the picture */}
        <StudyShadow at={S(5)} until={wk(6, 13) - 2} read={wk(5, 3)} />
        <LanternGlow at={S(7)} until={wk(7, 12) - 2} />
        <LightShaft at={S(19)} until={S(20)} />
      </Camera>
      <Flash />

      {/* 0 — hook: Napoleon (David) + HE ESCAPED. TOOK FRANCE BACK., then the brig slipping out */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} items={[{I: Sailboat, at: wk(0, 11), anim: 'bob'}, {I: Crown, at: wk(0, 14), color: RED, anim: 'pulse'}]} />
      {/* 1 — master loop: soldiers sent to shoot him cheered him. How? */}
      <Icons until={wk(1, 10) - 2} items={[{I: Users, at: wk(1, 2)}, {I: Swords, at: wk(1, 5), color: RED}, {I: Megaphone, at: wk(1, 7), anim: 'shake'}]} />
      <Big I={CircleHelp} at={wk(1, 10)} until={S(2)} y={560} size={360} />
      {/* 2 — April 1814, Paris taken, throne given up */}
      <Icons until={S(3)} items={[{I: Calendar, at: wk(2, 0)}, {I: Castle, at: wk(2, 5)}, {I: Globe, at: wk(2, 10)}, {I: Crown, at: wk(2, 17), cross: true, color: RED}]} size={150} />
      {/* 3 — Elba, emperor of 12,000, a British officer watching */}
      <Icons until={wk(3, 12) - 2} items={[{I: MapIcon, at: wk(3, 3)}, {I: Waves, at: wk(3, 6), anim: 'bob'}]} />
      <Icons until={S(4)} y={1080} items={[{I: Crown, at: wk(3, 17), color: RED}, {I: Users, at: wk(3, 20)}, {I: Eye, at: wk(3, 25), anim: 'pulse'}]} />
      {/* 4 — a thousand soldiers; the winners thought he was finished */}
      <BigCount at={wk(4, 5)} until={wk(4, 9) + 6} to={1000} label="SOLDIERS" />
      <Big I={CircleHelp} at={wk(4, 9) + 6} until={wk(4, 17)} y={560} size={320} />
      <Icons until={S(5)} y={1080} items={[{I: Shield, at: wk(4, 17), color: RED, anim: 'pulse', glow: true}]} />
      {/* 5 — PLATE 1: the empty study, his shadow reading the papers; unpopular king, angry old soldiers */}
      <Icons until={S(6)} y={1000} items={[{I: Newspaper, at: wk(5, 3), anim: 'tilt'}, {I: Crown, at: wk(5, 9)}, {I: Users, at: wk(5, 15), color: RED, anim: 'shake'}, {I: Wallet, at: wk(5, 23), cross: true}]} size={140} />
      {/* 6 — the officer sails away; Napoleon moves fast */}
      <Icons until={wk(6, 13) - 2} y={1000} items={[{I: Eye, at: wk(6, 3)}, {I: Ship, at: wk(6, 5), anim: 'bob'}, {I: EyeOff, at: wk(6, 8), color: RED}]} />
      <Icons until={S(7)} y={1080} items={[{I: Footprints, at: wk(6, 14), color: RED, anim: 'shake'}]} />
      {/* 7 — PLATE 2: the empty harbour steps at night; then the brig with a thousand men */}
      <Icons until={wk(7, 12) - 2} y={1000} items={[{I: Moon, at: wk(7, 2), anim: 'bob'}, {I: Anchor, at: wk(7, 8)}]} />
      <Icons until={S(8)} items={[{I: Sailboat, at: wk(7, 14), anim: 'bob'}, {I: Users, at: wk(7, 19)}]} />
      {/* 8 — a royal warship sails past; hidden below deck */}
      <Icons until={S(9)} items={[{I: Ship, at: wk(8, 5), color: RED, anim: 'bob'}, {I: EyeOff, at: wk(8, 12)}, {I: Eye, at: wk(8, 16), cross: true}]} />
      {/* 9–10 — lands 1 March; the hard part; the Alps road */}
      <RouteMap at={S(9)} until={wk(9, 14) - 2} steps={[wk(9, 3), 1e9, 1e9]} />
      <Icons until={S(10)} items={[{I: Crown, at: wk(9, 17)}, {I: Shield, at: wk(9, 20), color: RED}]} />
      <RouteMap at={S(10) - 2} until={wk(10, 12) - 2} steps={[S(10) - 30, wk(10, 7), 1e9]} />
      <Icons until={S(11)} items={[{I: Mountain, at: wk(10, 12)}, {I: Footprints, at: wk(10, 16), anim: 'shake'}]} />
      {/* 11 — Laffrey: a regiment blocks the road, muskets loaded */}
      <Icons until={S(12)} items={[{I: Users, at: wk(11, 10), color: RED}, {I: Ban, at: wk(11, 11)}, {I: Swords, at: wk(11, 15), color: RED, anim: 'shake'}]} />
      {/* 12 — the quiz (answer B, walked up alone) */}
      <Quiz at={wk(12, 5) - 4} until={wk(13, 4) - 2} reveal={wk(13, 3)} answer={1} title="WHAT DID NAPOLEON DO?" opts={[['HE TURNED BACK', wk(12, 9), Undo2], ['WALKED UP, ALONE', wk(12, 13), User], ['HE PAID THEM', wk(12, 20), Coins]]} />
      {/* 13 — "here I am" */}
      <Card at={wk(13, 14)} until={S(14)} head="LAFFREY · 7 MARCH 1815 · AS THE STORY IS TOLD" words={LAFFREY} top={300} />
      {/* 14 — nobody fired; they joined him (master loop closes) */}
      <Icons until={wk(14, 11) - 2} items={[{I: Swords, at: wk(14, 0), cross: true}, {I: Megaphone, at: wk(14, 3), anim: 'shake'}, {I: Users, at: wk(14, 9), color: RED, glow: true}]} />
      <Icons until={S(15)} items={[{I: Hand, at: wk(14, 16), color: RED, anim: 'pulse', glow: true}]} />
      {/* 15 — Marshal Ney: an iron cage */}
      <Card at={wk(15, 10)} until={S(16)} head="MARSHAL NEY · TO THE KING · 1815" words={CAGE} top={1100} />
      <Icons until={S(16)} y={260} items={[{I: Lock, at: wk(15, 18), color: RED, anim: 'shake'}]} />
      {/* 16 — Ney joins; the king flees at night; the palace, no battle */}
      <Icons until={wk(16, 5) - 2} items={[{I: User, at: wk(16, 1)}, {I: Hand, at: wk(16, 2), color: RED}]} />
      <Icons until={wk(16, 14) - 2} items={[{I: Crown, at: wk(16, 9)}, {I: Moon, at: wk(16, 12), anim: 'bob'}]} />
      <Icons until={S(17)} y={1080} items={[{I: Castle, at: wk(16, 19)}, {I: Swords, at: wk(16, 22), cross: true}]} />
      {/* 17 — LEGEND vs TRUTH: the headlines list */}
      <Card at={wk(17, 4)} until={S(18)} head="THE LEGEND · PARIS PAPERS, MARCH 1815" words={HEAD} top={300} />
      <Stamp at={wk(17, 21)} until={S(18)} text="MADE UP LATER" top={1010} />
      {/* 18 — about a hundred days; Waterloo */}
      <BigCount at={wk(18, 2)} until={wk(18, 8)} to={100} label="DAYS" />
      <Icons until={S(19)} items={[{I: Swords, at: wk(18, 9), color: RED, anim: 'shake'}, {I: Flag, at: wk(18, 11), anim: 'tilt'}]} />
      {/* 19 — PLATE 3: Saint Helena, 1,200 miles from Africa; no ship, no way home */}
      <BigCount at={wk(19, 14)} until={wk(19, 20)} to={1200} label="MILES FROM AFRICA" />
      <Icons until={S(20)} y={1000} items={[{I: Ship, at: wk(19, 21), cross: true}, {I: Hourglass, at: wk(19, 24), color: RED, anim: 'tilt'}]} />
      {/* 20 — died 1821, aged 51 */}
      <Icons until={S(21)} y={1080} items={[{I: Calendar, at: wk(20, 3)}, {I: Hourglass, at: wk(20, 6), color: RED}]} />
      <Ending />

      <ShotLabel />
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
      {play('music') ? <Audio src={staticFile('napoleon/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

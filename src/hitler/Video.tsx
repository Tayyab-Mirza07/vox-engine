import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Ban, Beer, Briefcase, Calendar, CircleHelp, Clock, Flag, Flame, Gavel, Globe, Hand, Handshake, Hourglass, Landmark, Lock, Megaphone, MicOff, Newspaper, Percent, ScrollText, Shield, TrendingDown, TrendingUp, User, Users, Vote} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #13 · The 52 days that ended German democracy (30 Jan – 23 Mar 1933): Hitler never won a majority, yet
 * parliament voted him the power; master loop = "how does a democracy vote itself away?" (closes at line 14, 444 to 94).
 * Andes/JFK icon template (no written labels, animated lucide icons), code-made 3D shots (`scripts/hitler3d/shots.cpp`:
 * A a generic domed parliament burning at night, B an opera-house hall with one figure standing under a spotlight),
 * labelled AI stills and two real photos (Bundesarchiv Potsdam handshake CC BY-SA, Reichstag fire PD) as depth-parallax clips.
 * Respect rules: no swastikas, flags, armbands or party symbols anywhere (photos and AI stills checked); victims never
 * shown; the Holocaust is stated as a count over a dark frame.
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
const d3 = (n: string) => `hitler/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION';
const LBA = 'PHOTO: BUNDESARCHIV, BILD 183-S38324 / THEO EISENHART / CC-BY-SA 3.0';
const LFIRE = 'PHOTO: THE REICHSTAG FIRE, 27 FEB 1933 · PUBLIC DOMAIN';

const SHOTS: Shot[] = [
  {src: 'hitler/photos/potsdam-h.jpg', from: 0, zoom: [1.12, 1.2], pos: '55% 30%', gray: true, label: LBA},
  {src: d3('p-potsdam'), from: wk(0, 5) - 4, clip: {start: 0}, label: LBA},
  {src: d3('B'), from: S(1), clip: {start: 90}, label: L3D},
  {src: d3('B'), from: wk(1, 13) - 4, blur: true},
  {src: d3('p-beerhall'), from: S(2), clip: {start: 0}, label: LAI},
  {src: d3('p-cell'), from: wk(2, 22) - 4, clip: {start: 0}, label: LAI},
  {src: d3('p-cell'), from: S(3), clip: {start: 90, scale: 1.12, origin: '50% 40%'}, label: LAI},
  {src: d3('p-queue'), from: S(4), clip: {start: 0}, label: LAI},
  {src: d3('p-beerhall'), from: wk(4, 17) - 4, clip: {start: 170, scale: 1.1}, gray: true, label: LAI},
  {src: d3('p-queue'), from: S(5), blur: true},
  {src: d3('p-queue'), from: S(6), clip: {start: 150, scale: 1.1}, gray: true, label: LAI},
  {src: 'hitler/photos/potsdam-hb.jpg', from: S(7), zoom: [1.1, 1.2], pos: '60% 25%', gray: true, label: LBA},
  {src: d3('p-hinden'), from: S(8), clip: {start: 0}, label: LBA},
  {src: 'hitler/photos/potsdam-shake.jpg', from: wk(8, 12) - 4, zoom: [1.05, 1.2], pos: '55% 85%', gray: true, label: LBA},
  {src: d3('A'), from: S(9), clip: {start: 0}, label: L3D},
  {src: d3('p-fire'), from: wk(9, 11) - 4, clip: {start: 0}, label: LFIRE},
  {src: d3('p-fire'), from: S(10), clip: {start: 160, scale: 1.12}, gray: true, label: LFIRE},
  {src: d3('p-cell'), from: wk(10, 18) - 4, clip: {start: 200}, gray: true, label: LAI},
  {src: d3('B'), from: S(11), clip: {start: 100, scale: 1.05}, label: L3D},
  {src: d3('p-opera'), from: S(12), clip: {start: 0}, label: LAI},
  {src: d3('B'), from: S(13), clip: {start: 110, scale: 1.08}, label: L3D},
  {src: d3('B'), from: S(14), blur: true},
  {src: d3('p-opera'), from: wk(14, 10) - 4, clip: {start: 160, scale: 1.1}, gray: true, label: LAI},
  {src: d3('p-hinden'), from: S(15), clip: {start: 200, scale: 1.1}, gray: true, label: LBA},
  {src: 'hitler/photos/potsdam.jpg', from: wk(15, 13) - 4, zoom: [1.7, 1.85], pos: '55% 32%', gray: true, label: LBA},
  {src: d3('A'), from: S(16), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 240, B: 240, 'p-potsdam': 330, 'p-hinden': 330, 'p-fire': 330, 'p-beerhall': 330, 'p-cell': 330, 'p-queue': 330, 'p-opera': 330};
const fitClip = (src: string, start: number, len: number) => {
  const n = CLIP_LEN[src.replace(/^.*\//, '').replace('.mp4', '')] ?? 9999;
  let st = Math.min(start, Math.max(0, n - 30));
  if ((n - st) / len < 0.5) st = Math.max(0, n - len * 0.5);
  return {start: Math.round(st), rate: Math.min(1, (n - st - 2) / len)};
};
const CTA_FROM = wk(16, 21);
const FLASH = [wk(9, 10)];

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


/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.85) 22%, rgba(7,8,12,0.94))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1010, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>HITLER · GERMANY 1933</div>
        <div style={{fontFamily: F.head, fontSize: 132, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>NEVER WON<br /><span style={{color: HI}}>A MAJORITY.</span></div>
      </div>
    </AbsoluteFill>
  );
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

/** The Enabling Act vote: two bars that count up, 444 YES against 94 NO. */
const VoteCount: React.FC<{at: number; no: number; until: number}> = ({at, no, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const yes = Math.round(interpolate(frame, [at, at + 28], [0, 444], {extrapolateRight: 'clamp'}));
  const nos = Math.round(interpolate(frame, [no, no + 14], [0, 94], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const bar = (n: number, color: string, I: LucideIcon, k: number) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: k ? 40 : 0}}>
      <div style={{width: 120, height: 120, borderRadius: '50%', background: PAPER_T, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `6px 6px 0 ${OVER}`}}><I size={66} color={k ? RED : INK} strokeWidth={2.4} /></div>
      <div style={{height: 110, width: 40 + (n / 444) * 560, background: color, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`}} />
      <div style={{fontFamily: F.head, fontSize: 120, color: PAPER_T, textShadow: '0 6px 20px rgba(0,0,0,0.9)', lineHeight: 1}}>{n}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 70, right: 40, top: 520, opacity: out}}>
      {bar(yes, HI, Vote, 0)}
      {frame >= no ? bar(nos, RED, Ban, 1) : null}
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

/** Small HUD: the series pill and the date, with the day count of the 52 days. */
const DAY = ['GERMANY · 1933', 'MARCH 1933', '9 NOV 1923', '1924', '1932', 'NOV 1932', 'NOV 1932', 'JAN 1933', '30 JAN 1933 · DAY 0', '27 FEB 1933 · DAY 28', '28 FEB 1933 · DAY 29', 'MARCH 1933', '23 MAR 1933 · DAY 52', '23 MAR 1933 · DAY 52', '23 MAR 1933 · DAY 52', '2 AUG 1934', '1939 – 1945'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · GERMANY</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(16, 28);
  const fol = wk(16, 21);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Flag} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="tilt" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('hitler/cta/hiroshima.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · HIROSHIMA</div>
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
  {at: 0, file: 'ht-murmur', vol: 0.18, until: S(1)},
  {at: wk(0, 4), file: 'hit', vol: 0.3},
  {at: wk(0, 9), file: 'a8-clock', vol: 0.25, until: wk(0, 13)},
  {at: wk(0, 13), file: 'az-stamp', vol: 0.4},
  {at: S(1), file: 'ht-murmur', vol: 0.2, until: wk(1, 13)},
  {at: wk(1, 7), file: 'lk-gavel', vol: 0.4},
  {at: wk(1, 13), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'bm-crowd', vol: 0.25, until: wk(2, 17)},
  {at: wk(2, 11), file: 'bt-rifle', vol: 0.3, shake: 4},
  {at: wk(2, 18), file: 'hit', vol: 0.3},
  {at: wk(2, 23), file: 'bt-slam', vol: 0.4, shake: 3},
  {at: S(3), file: 'ht-type', vol: 0.3, until: wk(3, 7)},
  {at: wk(3, 15), file: 'pop', vol: 0.35},
  {at: S(4), file: 'ht-rain', vol: 0.3, until: S(5)},
  {at: wk(4, 5), file: 'pop', vol: 0.3},
  {at: wk(4, 11), file: 'hit', vol: 0.25},
  {at: wk(4, 19), file: 'a8-swell', vol: 0.28},
  {at: wk(5, 1), file: 'ct-rustle', vol: 0.3},
  {at: wk(5, 22), file: 'pop', vol: 0.4},
  {at: wk(5, 25), file: 'pop', vol: 0.4},
  {at: wk(5, 28), file: 'pop', vol: 0.4},
  {at: wk(5, 31), file: 'bt-tick', vol: 0.3, until: wk(6, 3)},
  {at: wk(6, 3), file: 'chime', vol: 0.45},
  {at: wk(6, 13), file: 'hit', vol: 0.3},
  {at: wk(7, 5), file: 'impact', vol: 0.3, shake: 3},
  {at: wk(7, 10), file: 'pop', vol: 0.3},
  {at: S(8), file: 'bm-crowd', vol: 0.18, until: wk(8, 12)},
  {at: wk(8, 9), file: 'az-stamp', vol: 0.4},
  {at: wk(8, 19), file: 'ht-type', vol: 0.3, until: S(9)},
  {at: S(9), file: 'a8-clock', vol: 0.25, until: wk(9, 7)},
  {at: wk(9, 7), file: 'ht-fire', vol: 0.45, until: S(10) + 30},
  {at: wk(9, 10), file: 'lk-blast', vol: 0.3, shake: 6},
  {at: wk(9, 15), file: 'hit', vol: 0.3},
  {at: wk(10, 4), file: 'az-stamp', vol: 0.4},
  {at: wk(10, 8), file: 'pop', vol: 0.3},
  {at: wk(10, 11), file: 'pop', vol: 0.3},
  {at: wk(10, 15), file: 'pop', vol: 0.3},
  {at: wk(10, 22), file: 'bt-slam', vol: 0.45, shake: 4},
  {at: S(11), file: 'ht-murmur', vol: 0.2, until: S(12)},
  {at: wk(11, 12), file: 'lk-gavel', vol: 0.35},
  {at: wk(11, 18), file: 'a8-clock', vol: 0.25, until: S(12)},
  {at: S(12), file: 'ht-murmur', vol: 0.25, until: S(13)},
  {at: wk(12, 11), file: 'lk-steps', vol: 0.35},
  {at: wk(12, 22), file: 'hit', vol: 0.3},
  {at: wk(12, 28), file: 'bm-lock', vol: 0.4},
  {at: wk(13, 0), file: 'heartbeat', vol: 0.25, until: wk(13, 9)},
  {at: wk(13, 2), file: 'sc-step', vol: 0.4},
  {at: wk(13, 11), file: 'ht-type', vol: 0.3, until: S(14)},
  {at: wk(14, 2), file: 'ticks-fast', vol: 0.3, until: wk(14, 6)},
  {at: wk(14, 4), file: 'hit', vol: 0.4},
  {at: wk(14, 6), file: 'impact', vol: 0.4, shake: 5},
  {at: wk(14, 7), file: 'a8-swell', vol: 0.3},
  {at: wk(14, 18), file: 'lk-gavel', vol: 0.45},
  {at: wk(15, 4), file: 'bm-gong', vol: 0.3},
  {at: wk(15, 8), file: 'az-stamp', vol: 0.4},
  {at: wk(15, 15), file: 'lk-steps', vol: 0.35},
  {at: wk(15, 24), file: 'hit', vol: 0.35},
  {at: wk(16, 4), file: 'lk-drone', vol: 0.3, until: wk(16, 16)},
  {at: wk(16, 20), file: 'lk-gavel', vol: 0.35},
  {at: wk(16, 21), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(9, 10), wk(14, 2)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const BOAST = span(8, 19, 28, 'In two months, we will push him into a corner.');
const WELS = span(13, 11, 22, 'You can take our freedom and our lives, but not our honor.');

export const Hitler: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      <Flash />

      {/* 0 — hook: Hitler (real photo) + NEVER WON A MAJORITY., then: less than two months, control of Germany */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} items={[{I: Calendar, at: wk(0, 9)}, {I: Landmark, at: wk(0, 13), color: RED, anim: 'shake'}]} />
      {/* 1 — parliament voted to give him the power; master loop */}
      <Icons until={wk(1, 13) - 2} items={[{I: Landmark, at: wk(1, 6)}, {I: Vote, at: wk(1, 7), anim: 'tilt'}, {I: Hand, at: wk(1, 9), color: RED, anim: 'bob'}]} />
      <Big I={CircleHelp} at={wk(1, 13)} until={S(2)} y={560} size={360} />
      {/* 2 — 1923 beer hall: force fails in a day, prison */}
      <Icons until={wk(2, 17) - 2} items={[{I: Calendar, at: wk(2, 3)}, {I: Beer, at: wk(2, 15), anim: 'tilt'}]} />
      <Icons until={S(3)} items={[{I: Ban, at: wk(2, 18), color: RED}, {I: Lock, at: wk(2, 23), anim: 'shake'}]} />
      {/* 3 — not break the law; use it */}
      <Icons until={S(4)} items={[{I: Gavel, at: wk(3, 12), cross: true}, {I: ScrollText, at: wk(3, 17), color: RED, glow: true, anim: 'pulse'}]} />
      {/* 4 — 1932: six million out of work, street fights, the biggest party */}
      <Icons until={wk(4, 17) - 2} items={[{I: Briefcase, at: wk(4, 5), cross: true}, {I: Users, at: wk(4, 7), anim: 'pulse'}, {I: Shield, at: wk(4, 11), color: RED, anim: 'shake'}]} />
      <Icons until={S(5)} items={[{I: TrendingUp, at: wk(4, 19), color: RED, anim: 'bob'}, {I: Landmark, at: wk(4, 24)}]} />
      {/* 5 — the quiz (answer A, 33%) */}
      <Icons until={wk(5, 13) - 2} items={[{I: Vote, at: wk(5, 9), anim: 'tilt'}]} />
      <Quiz at={wk(5, 13) - 4} until={wk(6, 4) - 2} reveal={wk(6, 3)} answer={0} title="HIS SHARE OF THE VOTE?" opts={[['33 PERCENT', wk(5, 22), Percent], ['51 PERCENT', wk(5, 25), Percent], ['70 PERCENT', wk(5, 28), Percent]]} />
      {/* 6 — one voter in three; lost two million votes */}
      <Icons until={wk(6, 9) - 2} items={[{I: User, at: wk(6, 5), color: RED, glow: true}, {I: User, at: wk(6, 6), color: '#8a8478'}, {I: User, at: wk(6, 7), color: '#8a8478'}]} />
      <Icons until={S(7)} items={[{I: TrendingDown, at: wk(6, 13), color: RED, anim: 'bob'}, {I: Vote, at: wk(6, 16), cross: true}]} />
      {/* 7 — not the voters: a few old politicians */}
      <Icons until={S(8)} items={[{I: Vote, at: wk(7, 6), cross: true}, {I: Users, at: wk(7, 10)}, {I: Handshake, at: wk(7, 16), color: RED, anim: 'tilt'}]} />
      {/* 8 — 30 Jan 1933, Hindenburg (85) makes him chancellor; the boast */}
      <Icons until={wk(8, 12) - 2} items={[{I: Calendar, at: wk(8, 1)}, {I: Hourglass, at: wk(8, 6), anim: 'spin'}, {I: Handshake, at: wk(8, 9), color: RED}]} />
      <Card at={wk(8, 18)} until={S(9)} head="REPORTED BOAST · JANUARY 1933" words={BOAST} />
      {/* 9 — four weeks; the parliament building burns; "a communist plot" */}
      <Icons until={wk(9, 7) - 2} items={[{I: Clock, at: wk(9, 2), anim: 'spin'}]} />
      <Big I={Flame} at={wk(9, 8)} until={wk(9, 11) - 2} y={560} size={360} color={RED} anim="flicker" />
      <Icons until={S(10)} items={[{I: Megaphone, at: wk(9, 12), anim: 'shake'}]} />
      {/* 10 — the decree: speech, press, arrest without trial; thousands locked up */}
      <Icons until={wk(10, 18) - 2} items={[{I: MicOff, at: wk(10, 7), color: RED}, {I: Newspaper, at: wk(10, 10), cross: true}, {I: Gavel, at: wk(10, 15), cross: true}]} />
      <Icons until={S(11)} items={[{I: Users, at: wk(10, 18), anim: 'pulse'}, {I: Lock, at: wk(10, 22), color: RED, anim: 'shake'}]} />
      {/* 11 — the power to make laws without parliament, for four years */}
      <Icons until={S(12)} items={[{I: ScrollText, at: wk(11, 11)}, {I: Landmark, at: wk(11, 13), cross: true}, {I: Calendar, at: wk(11, 18)}]} />
      {/* 12 — the opera house; armed storm troopers; Communists banned; Social Democrats in custody */}
      <Icons until={S(13)} items={[{I: Shield, at: wk(12, 12), color: RED, anim: 'shake'}, {I: Ban, at: wk(12, 22)}, {I: Lock, at: wk(12, 28)}]} />
      {/* 13 — one man stood up: Otto Wels */}
      <Icons until={wk(13, 11) - 2} items={[{I: User, at: wk(13, 1), color: HI, glow: true, anim: 'bob'}]} />
      <Card at={wk(13, 11) - 2} until={S(14)} head="OTTO WELS · 23 MARCH 1933" words={WELS} top={420} />
      {/* 14 — 444 to 94; master loop closes */}
      <VoteCount at={wk(14, 2)} no={wk(14, 5)} until={wk(14, 10) - 2} />
      <Icons until={S(15)} items={[{I: Landmark, at: wk(14, 14)}, {I: Vote, at: wk(14, 15), color: RED, anim: 'tilt'}, {I: Hand, at: wk(14, 21), anim: 'bob'}]} />
      {/* 15 — Hindenburg dies; both offices; the army oath to him personally */}
      <Icons until={wk(15, 13) - 2} items={[{I: Hourglass, at: wk(15, 3)}, {I: Landmark, at: wk(15, 8), color: RED}]} />
      <Icons until={S(16)} items={[{I: Shield, at: wk(15, 15), anim: 'shake'}, {I: Hand, at: wk(15, 16)}, {I: User, at: wk(15, 24), color: RED}]} />
      {/* 16 — the war and the Holocaust (a count over a dark frame), it began with a vote; CTA Hiroshima */}
      <Icons until={wk(16, 6) - 2} items={[{I: Globe, at: wk(16, 4), color: RED, anim: 'spin'}]} />
      <Big I={Flame} at={wk(16, 9)} until={wk(16, 16) - 2} y={560} size={330} color={PAPER_T} anim="flicker" ring={false} />
      <Icons until={CTA_FROM} items={[{I: Vote, at: wk(16, 19), color: RED, anim: 'tilt'}]} />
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
      {play('music') ? <Audio src={staticFile('hitler/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

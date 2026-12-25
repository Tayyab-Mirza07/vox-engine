import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Ban, Bike, Calendar, Camera as CameraIcon, Car, CarFront, Castle, CircleHelp, Clock, DoorOpen, Eye, Flower2, Gauge, Gavel, Gem, Globe, HeartPulse, Hospital, Moon, Plane, Sailboat, Shield, Tv, User, Users, Utensils, Wine, ScrollText} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #16 · Princess Diana's last night (30–31 Aug 1997). Master loop = "only one man survived and he can't remember the
 * crash. So what happened?" (closes at lines 18–19, the 2008 inquest verdict). First Short in the owner's preferred LIGHTHOUSE 3D
 * look: code-made night shots from `scripts/diana3d/shots.cpp` (hotel back door + unbadged car, river road, the underpass pillars,
 * palace gates with flowers), EMPTY AI plates and the real 1997 photo as `scripts/alive.py` clips, captions with one red keyword.
 * The crash is never shown (a cut to black); no photos of Dodi Fayed, Henri Paul or the bodyguard; the sons are not pictured.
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
const d3 = (n: string) => `diana/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION · EMPTY SCENE';
const LP = 'PHOTO: JOHN MATHEW SMITH, 1997 · CC BY-SA 2.0';

const SHOTS: Shot[] = [
  {src: d3('a-diana'), from: 0, clip: {start: 0}, label: LP},
  {src: d3('A'), from: wk(0, 6) - 4, clip: {start: 0}, label: L3D},
  {src: d3('C'), from: wk(0, 11) - 4, clip: {start: 0}, label: L3D},
  {src: d3('B'), from: S(1), clip: {start: 0}, label: L3D},
  {src: d3('C'), from: wk(1, 17) - 2, blur: true},
  {src: d3('a-diana'), from: S(2), clip: {start: 60, scale: 1.04}, label: LP},
  {src: d3('a-yacht'), from: S(3), clip: {start: 0}, label: LAI},
  {src: d3('a-jet'), from: S(4), clip: {start: 0}, label: LAI},
  {src: d3('a-face'), from: S(5), clip: {start: 0}, label: LP},
  {src: d3('a-face'), from: wk(5, 21) - 2, blur: true},
  {src: d3('A'), from: S(6), clip: {start: 0, scale: 1.12, origin: '50% 30%'}, label: L3D},
  {src: d3('a-suite'), from: wk(6, 13) - 4, clip: {start: 0}, label: LAI},
  {src: d3('A'), from: S(7), clip: {start: 0}, label: L3D},
  {src: d3('A'), from: S(8), clip: {start: 130, scale: 1.06, origin: '50% 70%'}, label: L3D},
  {src: d3('a-suite'), from: S(9), blur: true},
  {src: d3('A'), from: S(10), clip: {start: 110}, label: L3D},
  {src: d3('B'), from: S(11), clip: {start: 0}, label: L3D},
  {src: d3('B'), from: S(12), blur: true},
  {src: d3('B'), from: S(13), clip: {start: 110, scale: 1.05}, label: L3D},
  {src: d3('C'), from: S(14), clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(15), clip: {start: 200, scale: 1.04}, gray: true, label: L3D},
  {src: d3('a-hospital'), from: wk(15, 11) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-hospital'), from: S(16), clip: {start: 150, scale: 1.05}, label: LAI},
  {src: d3('a-castle'), from: wk(16, 10) - 4, clip: {start: 0}, label: LAI},
  {src: d3('D'), from: S(17), clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(18), clip: {start: 60}, gray: true, label: L3D},
  {src: d3('D'), from: wk(18, 13) - 4, blur: true},
  {src: d3('C'), from: S(19), blur: true},
  {src: d3('A'), from: S(20), clip: {start: 30, scale: 1.04}, label: L3D},
  {src: d3('a-face'), from: wk(20, 8) - 4, clip: {start: 120, scale: 1.04}, gray: true, label: LP},
  {src: d3('D'), from: S(21), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 270, B: 240, C: 240, D: 210, 'a-diana': 330, 'a-suite': 330};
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




const FLASH: number[] = [wk(4, 11), wk(4, 11) + 7, wk(6, 8), wk(6, 8) + 5, wk(10, 20), wk(10, 21) + 4];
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

/** The crash itself is never shown: a hard cut to black on "hit", the picture comes back slowly (the one peak of the film). */
const BLACK = wk(14, 11);
const Blackout: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - BLACK;
  if (d < 0 || d > 40) return null;
  return <AbsoluteFill style={{background: '#000', opacity: d < 14 ? 1 : 1 - (d - 14) / 26}} />;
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


const CTA_FROM = S(21);

/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.85) 22%, rgba(7,8,12,0.94))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1010, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>PRINCESS DIANA · PARIS 1997</div>
        <div style={{fontFamily: F.head, fontSize: 128, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>SHE ESCAPED<br /><span style={{color: HI}}>THE CAMERAS.</span></div>
      </div>
    </AbsoluteFill>
  );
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

/** The back-door plan, drawn: the hotel from above, the decoy car leaves at the front, the real car slips out the back. */
const PlanCard: React.FC<{at: number; until: number; front: number; back: number}> = ({at, until, front, back}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // decoy: anticipation (backs up 10 px), then drives off left with a little overshoot when it stops
  const fp = (frame - front) / 34;
  const fx = fp < 0 ? 0 : fp < 0.2 ? 10 * Math.sin((fp / 0.2) * Math.PI) : -330 * ease((fp - 0.2) / 0.8);
  const bp = ease((frame - back) / 40);
  const by = 300 * bp + (bp >= 1 ? 6 * Math.sin((frame - back - 40) / 3) * Math.exp(-(frame - back - 40) / 10) : 0);
  const cams = [0, 1, 2, 3, 4];
  return (
    <div style={{position: 'absolute', left: 90, top: 260, width: 900, height: 1060, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', inset: 0, background: '#14182a', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`}} />
      <svg width={900} height={1060} style={{position: 'absolute', inset: 0}}>
        {/* streets */}
        <rect x={0} y={90} width={900} height={120} fill="#262c44" />
        <rect x={0} y={850} width={900} height={120} fill="#262c44" />
        {/* the hotel */}
        <rect x={210} y={270} width={480} height={520} fill="#3a4160" stroke={PAPER_T} strokeWidth={5} />
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={250 + c * 88} y={310 + r * 110} width={50} height={60} fill={HI} opacity={0.18 + 0.1 * ((r + c) % 3)} />))}
        <text x={450} y={250} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={34} fill={PAPER_T}>FRONT</text>
        <text x={450} y={830} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={34} fill={PAPER_T}>BACK</text>
        {/* photographers at the front (camera flashes) */}
        {cams.map((k) => {
          const on = (Math.floor((frame + k * 7) / 5) % 6) === 0;
          return <circle key={k} cx={130 + k * 160} cy={60} r={on ? 18 : 9} fill={on ? '#fff' : PAPER_T} opacity={on ? 1 : 0.6} />;
        })}
        {/* decoy car at the front */}
        <g transform={`translate(${420 + fx} 125)`}>
          <rect x={0} y={0} width={110} height={52} rx={14} fill="#8a93b0" stroke={INK} strokeWidth={4} />
          <text x={55} y={-12} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={800} fontSize={24} fill={PAPER_T}>DECOY</text>
        </g>
        {/* the real car leaves from the back door, unseen */}
        {frame >= back - 6 ? (
          <g transform={`translate(395 ${560 + by})`} opacity={interpolate(frame, [back - 6, back], [0, 1], {extrapolateRight: 'clamp'})}>
            <rect x={0} y={0} width={110} height={52} rx={14} fill="#0b0d14" stroke={RED} strokeWidth={5} />
            <circle cx={14} cy={52} r={6} fill={RED} /><circle cx={96} cy={52} r={6} fill={RED} />
          </g>
        ) : null}
        <rect x={420} y={780} width={60} height={14} fill={HI} />
      </svg>
    </div>
  );
};

/** Small HUD: the series pill and the time of each beat. */
const DAY = ['PARIS · 31 AUG 1997', 'THE BIG QUESTION', 'AUGUST 1997', 'SUMMER 1997', 'SAT 30 AUG · PARIS', 'SAT 30 AUG 1997', 'SAT 30 AUG · NIGHT', 'THE RITZ · NIGHT', 'THE RITZ · NIGHT', 'THE RITZ · NIGHT', '12:20 AM', '12:22 AM', 'YOUR GUESS', '12:23 AM', '12:23 AM', 'PARIS · 12:30 AM', '4:00 AM', '6 SEPT 1997', 'LONDON · 2008', 'INQUEST · 7 APR 2008', 'THE PLAN', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · DIANA</div>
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
      <Big I={Flower2} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="bob" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('diana/cta/jfk.png')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · JFK'S LAST DAY</div>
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
  {at: wk(0, 1), file: 'di-shutter2', vol: 0.4},
  {at: wk(0, 3), file: 'di-shutter', vol: 0.35},
  {at: wk(0, 6), file: 'di-door', vol: 0.4},
  {at: wk(0, 9), file: 'di-engine', vol: 0.3},
  {at: wk(0, 11), file: 'lk-drone', vol: 0.2, until: S(1)},
  {at: wk(0, 16), file: 'hit', vol: 0.35, shake: 3},
  {at: S(1), file: 'di-carpass', vol: 0.2},
  {at: wk(1, 8), file: 'di-heart', vol: 0.25, until: wk(1, 17)},
  {at: wk(1, 17), file: 'riser', vol: 0.2, until: S(2)},
  {at: wk(2, 1), file: 'pop', vol: 0.3},
  {at: wk(2, 15), file: 'di-shutter2', vol: 0.4},
  {at: wk(2, 15) + 5, file: 'di-shutter', vol: 0.35},
  {at: wk(2, 15) + 9, file: 'di-shutter2', vol: 0.3},
  {at: S(3), file: 'lc-waves', vol: 0.25, until: S(4)},
  {at: wk(3, 18), file: 'pop', vol: 0.3},
  {at: S(4), file: 'di-jet', vol: 0.25},
  {at: wk(4, 11), file: 'di-shutter2', vol: 0.4},
  {at: wk(4, 11) + 7, file: 'di-shutter', vol: 0.35},
  {at: wk(4, 13), file: 'di-moto', vol: 0.4},
  {at: wk(5, 8), file: 'chime', vol: 0.3},
  {at: wk(5, 13), file: 'di-shutter', vol: 0.3},
  {at: wk(5, 22), file: 'az-stamp', vol: 0.4},
  {at: S(6), file: 'ht-murmur', vol: 0.18, until: wk(6, 13)},
  {at: wk(6, 8), file: 'di-shutter2', vol: 0.4},
  {at: wk(6, 8) + 5, file: 'di-shutter', vol: 0.35},
  {at: wk(6, 13), file: 'whoosh2', vol: 0.25},
  {at: wk(6, 19), file: 'di-cutlery', vol: 0.35},
  {at: wk(6, 21), file: 'di-glass', vol: 0.3},
  {at: wk(7, 3), file: 'pop', vol: 0.3},
  {at: wk(7, 8), file: 'di-carpass', vol: 0.3},
  {at: wk(7, 19), file: 'di-door', vol: 0.35},
  {at: wk(8, 11), file: 'bt-tick', vol: 0.25, until: wk(8, 16)},
  {at: wk(8, 16), file: 'hit', vol: 0.3},
  {at: wk(9, 9), file: 'di-door', vol: 0.25},
  {at: wk(9, 17), file: 'di-glass', vol: 0.35},
  {at: wk(9, 19), file: 'hit', vol: 0.3},
  {at: S(10), file: 'st-clock', vol: 0.2, until: wk(10, 10)},
  {at: wk(10, 10), file: 'di-cardoor', vol: 0.45},
  {at: wk(10, 12), file: 'di-cardoor', vol: 0.35},
  {at: wk(10, 14), file: 'di-engine', vol: 0.4},
  {at: wk(10, 20), file: 'di-shutter2', vol: 0.45},
  {at: wk(10, 21) + 4, file: 'di-moto', vol: 0.45},
  {at: S(11), file: 'di-carpass', vol: 0.35},
  {at: wk(11, 9), file: 'di-moto', vol: 0.3},
  {at: wk(12, 5), file: 'riser', vol: 0.15, until: wk(12, 14)},
  {at: wk(12, 14), file: 'pop', vol: 0.4},
  {at: wk(12, 19), file: 'pop', vol: 0.4},
  {at: wk(12, 23), file: 'pop', vol: 0.4},
  {at: wk(12, 28), file: 'di-tick', vol: 0.3, until: wk(13, 3)},
  {at: wk(13, 3), file: 'chime', vol: 0.45},
  {at: wk(13, 10), file: 'hit', vol: 0.35, shake: 2},
  {at: S(14), file: 'lk-drone', vol: 0.18, until: wk(14, 11)},
  {at: wk(14, 4), file: 'di-screech', vol: 0.35, until: wk(14, 11)},
  {at: wk(14, 11), file: 'impact', vol: 0.35},
  {at: wk(14, 11) + 6, file: 'di-heart', vol: 0.3, until: S(15)},
  {at: wk(15, 7), file: 'di-shutter', vol: 0.15},
  {at: wk(15, 7) + 9, file: 'di-shutter', vol: 0.12},
  {at: wk(15, 11), file: 'di-heart', vol: 0.3, until: S(16)},
  {at: S(16), file: 'st-clock', vol: 0.22, until: wk(16, 10)},
  {at: wk(16, 9), file: 'di-gong', vol: 0.25},
  {at: wk(16, 10), file: 'di-owl', vol: 0.2},
  {at: wk(16, 10), file: 'an-wind', vol: 0.15, until: S(17)},
  {at: S(17), file: 'ht-murmur', vol: 0.15, until: S(18)},
  {at: wk(17, 8), file: 'hit', vol: 0.3},
  {at: wk(18, 6), file: 'di-heart', vol: 0.2, until: wk(18, 13)},
  {at: wk(18, 17), file: 'bm-gavel', vol: 0.45},
  {at: S(19), file: 'ht-type', vol: 0.3, until: wk(19, 16)},
  {at: wk(19, 1), file: 'az-stamp', vol: 0.45, shake: 2},
  {at: wk(19, 22), file: 'hit', vol: 0.3},
  {at: wk(20, 1), file: 'di-door', vol: 0.3},
  {at: wk(20, 13), file: 'di-candle', vol: 0.3},
  {at: S(21), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(14, 11), wk(19, 0)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const VERDICT = span(19, 0, 16, '“Unlawful killing” … grossly negligent driving … of Henri Paul … and of the photographers chasing the car.');
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 16], [1, 8], [2, 15], [3, 18], [4, 13], [5, 8], [6, 8], [7, 5], [8, 16], [9, 17], [10, 14], [11, 9], [12, 6], [13, 13], [14, 21], [15, 15], [16, 9], [17, 8], [18, 17], [19, 0], [20, 1], [21, 8]].map(([l, k]) => wt(l, k));

export const Diana: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: Diana (1997 photo) + SHE ESCAPED THE CAMERAS., the back door, the tunnel */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} y={1060} items={[{I: DoorOpen, at: wk(0, 9), anim: 'tilt'}, {I: Clock, at: wk(0, 11), color: RED, anim: 'spin'}, {I: CarFront, at: wk(0, 15), color: RED, anim: 'shake'}]} />
      {/* 1 — master loop: four in the car, one survived, he can't remember */}
      <Icons until={wk(1, 9) - 2} items={[{I: Users, at: wk(1, 1)}, {I: User, at: wk(1, 7), color: RED, glow: true}]} />
      <Icons until={wk(1, 17) - 2} y={1060} items={[{I: Eye, at: wk(1, 13), cross: true}]} />
      <Big I={CircleHelp} at={wk(1, 17)} until={S(2)} y={560} size={360} />
      {/* 2 — August 1997, the most photographed woman on Earth */}
      <Icons until={S(3)} y={1060} items={[{I: Calendar, at: wk(2, 0)}, {I: Globe, at: wk(2, 17)}, {I: CameraIcon, at: wk(2, 15), color: RED, anim: 'shake'}]} />
      {/* 3 — summer by the sea with Dodi Fayed (no photo of him) */}
      <Icons until={S(4)} y={1060} items={[{I: Sailboat, at: wk(3, 7), anim: 'bob'}, {I: User, at: wk(3, 9)}]} />
      {/* 4 — fly into Paris; photographers on motorbikes */}
      <Icons until={S(5)} y={1060} items={[{I: Plane, at: wk(4, 5), anim: 'bob'}, {I: CameraIcon, at: wk(4, 11), color: RED, anim: 'shake'}, {I: Bike, at: wk(4, 13), anim: 'shake'}]} />
      {/* 5 — why so many? the ring; the inquest found no proof of an engagement */}
      <Big I={CircleHelp} at={wk(5, 0)} until={wk(5, 3)} y={560} size={300} />
      <Icons until={wk(5, 21) - 2} y={1060} items={[{I: Gem, at: wk(5, 8), color: RED, glow: true, anim: 'pulse'}, {I: CameraIcon, at: wk(5, 13), anim: 'shake'}]} />
      <BigText at={wk(5, 21)} until={S(6)} text="NO" label="PROOF OF AN ENGAGEMENT" top={480} />
      {/* 6 — restaurant, too many cameras, a private suite */}
      <Icons until={wk(6, 13) - 2} y={1060} items={[{I: Utensils, at: wk(6, 4)}, {I: CameraIcon, at: wk(6, 8), color: RED, anim: 'shake'}, {I: Ban, at: wk(6, 10)}]} />
      <Icons until={S(7)} y={1060} items={[{I: DoorOpen, at: wk(6, 22), anim: 'tilt'}]} />
      {/* 7 — the plan: a decoy at the front, the real car out the back */}
      <PlanCard at={wk(7, 3)} until={S(8)} front={wk(7, 8)} back={wk(7, 19)} />
      {/* 8 — the usual drivers are with the decoy; who drives? Henri Paul (never pictured) */}
      <Icons until={wk(8, 10) - 2} y={1060} items={[{I: Users, at: wk(8, 3)}, {I: CarFront, at: wk(8, 9)}]} />
      <Big I={CircleHelp} at={wk(8, 10)} until={wk(8, 16)} y={560} size={300} />
      <Icons until={S(9)} y={1060} items={[{I: User, at: wk(8, 16), color: RED}, {I: Shield, at: wk(8, 21)}]} />
      {/* 9 — off duty, called back; drinking, about three times the French limit */}
      <Icons until={wk(9, 17) - 2} y={1060} items={[{I: Moon, at: wk(9, 3), anim: 'bob'}, {I: User, at: wk(9, 9)}]} />
      <BigText at={wk(9, 17)} until={S(10)} text="3×" label="THE FRENCH LIMIT" />
      <Icons until={S(10)} y={1060} items={[{I: Wine, at: wk(9, 17), color: RED, anim: 'tilt'}]} />
      {/* 10 — 12:20 AM: Diana, Dodi, the bodyguard get in at the back; photographers spot it */}
      <Icons until={S(11)} y={1060} items={[{I: Users, at: wk(10, 3)}, {I: Shield, at: wk(10, 7)}, {I: Car, at: wk(10, 13)}, {I: CameraIcon, at: wk(10, 20), color: RED, anim: 'shake'}]} size={150} />
      {/* 11 — along the Seine to the tunnel under the Alma bridge */}
      <Icons until={S(12)} y={1060} items={[{I: Car, at: wk(11, 1), anim: 'shake'}, {I: Bike, at: wk(11, 6), anim: 'shake'}]} />
      {/* 12 — the quiz (answer B, more than sixty) */}
      <Quiz at={wk(12, 5) - 4} until={wk(13, 4) - 2} reveal={wk(13, 3)} answer={1} title="HOW FAST WAS THE CAR GOING?" opts={[['30 MPH', wk(12, 14), Gauge], ['MORE THAN 60 MPH', wk(12, 19), Gauge], ['120 MPH', wk(12, 23), Gauge]]} />
      {/* 13 — about 65, more than twice the limit */}
      <BigText at={wk(13, 4)} until={S(14)} text="65" label="MPH · LIMIT ABOUT 30" />
      {/* 14 — 12:23 AM: touched a small white car, the 13th pillar (black cut, never shown); no seatbelts */}
      <Icons until={wk(14, 11) - 2} y={1060} items={[{I: Clock, at: wk(14, 1), anim: 'spin'}, {I: Car, at: wk(14, 6)}]} />
      <BigText at={wk(14, 13) + 2} until={wk(14, 15)} text="13" label="TH PILLAR" />
      <Icons until={S(15)} y={1060} items={[{I: Shield, at: wk(14, 19), cross: true, color: RED}]} />
      {/* 15 — two died there; some kept taking pictures; but Diana was still alive */}
      <Icons until={wk(15, 11) - 2} y={1060} items={[{I: CameraIcon, at: wk(15, 7), cross: true}]} />
      <Icons until={S(16)} y={1060} items={[{I: HeartPulse, at: wk(15, 14), color: RED, glow: true, anim: 'pulse'}]} />
      {/* 16 — 4 AM declared dead; her sons asleep in Scotland (not pictured) */}
      <Icons until={wk(16, 10) - 2} y={1060} items={[{I: Hospital, at: wk(16, 1)}, {I: Clock, at: wk(16, 2), anim: 'spin'}]} />
      <Icons until={S(17)} y={1060} items={[{I: Castle, at: wk(16, 17), anim: 'bob'}, {I: Moon, at: wk(16, 18), anim: 'bob'}]} />
      {/* 17 — 2.5 billion watched the funeral; a sea of flowers */}
      <BigText at={wk(17, 4)} until={wk(17, 13)} text="2.5 BN" label="PEOPLE WATCHED" />
      <Icons until={S(18)} y={1060} items={[{I: Tv, at: wk(17, 10)}, {I: Flower2, at: wk(17, 20), color: RED, anim: 'bob'}]} />
      {/* 18 — callback: the survivor who can't remember; a London jury */}
      <Icons until={wk(18, 13) - 2} y={1060} items={[{I: User, at: wk(18, 8), glow: true}, {I: Eye, at: wk(18, 11), cross: true}]} />
      <Big I={Gavel} at={wk(18, 15)} until={S(19)} y={560} size={340} color={PAPER_T} anim="tilt" />
      {/* 19 — the verdict (master loop closes); the white car never found */}
      <Card at={S(19)} until={wk(19, 17) - 2} head="INQUEST VERDICT · LONDON · 7 APRIL 2008" words={VERDICT} top={300} />
      <Icons until={S(20)} y={1060} items={[{I: Car, at: wk(19, 18), cross: true, color: RED}]} />
      {/* 20 — the plan meant to protect her put her in the one car that crashed */}
      <Icons until={S(21)} y={1060} items={[{I: DoorOpen, at: wk(20, 1), anim: 'tilt'}, {I: Shield, at: wk(20, 6)}, {I: CarFront, at: wk(20, 13), color: RED}]} />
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
      {play('music') ? <Audio src={staticFile('diana/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Ban, Building2, Car, CircleHelp, Clock, CloudRain, CloudSun, Eye, Heart, Hospital, Hourglass, Lock, Newspaper, Plane, ShieldOff, Shirt, Siren, Sun, Thermometer, Tv, User, Users, Vault, Wrench, Flag, Landmark, Box} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #12 · JFK (22 Nov 1963): on the morning he died, Kennedy said how easy it would be to shoot a president;
 * master loop = the one thing from that day locked away until 2103 (Jackie's pink suit). Apollo 8 template: animated
 * lucide icons instead of written labels, real PD photos as depth-parallax "3D photos" (`scripts/parallax.py`), and
 * code-made 3D shots with the new lighting pipeline (`scripts/jfk3d/shots.cpp`: A jet landing as the clouds break,
 * B red-brick building push-in to one open window, C archive vault with one box under a beam of light).
 * Respect rules: the shooting itself, wounds and the Zapruder film are never shown; the police officer killed that day is not named.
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
const d3 = (n: string) => `jfk/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LWH = 'REAL PHOTO · WHITE HOUSE · CECIL STOUGHTON';

const SHOTS: Shot[] = [
  {src: d3('p-portrait'), from: 0, clip: {start: 0, scale: 1.2, origin: '50% 40%'}, label: LWH},
  {src: d3('B'), from: wk(0, 13) - 4, clip: {start: 0}, label: L3D},
  {src: d3('p-limo'), from: S(1), clip: {start: 0, scale: 1.15, origin: '30% 60%'}, label: 'REAL PHOTO · DALLAS, 22 NOV 1963'},
  {src: d3('C'), from: wk(1, 6) - 4, clip: {start: 0}, label: L3D},
  {src: d3('C'), from: wk(1, 26) - 4, blur: true},
  {src: d3('A'), from: S(2), clip: {start: 0}, label: L3D},
  {src: d3('p-portrait'), from: wk(2, 10) - 4, clip: {start: 60, scale: 1.1}, label: LWH},
  {src: d3('p-portrait'), from: S(3), blur: true},
  {src: d3('B'), from: S(4), clip: {start: 0}, label: L3D},
  {src: d3('A'), from: S(5), clip: {start: 100}, label: L3D},
  {src: d3('A'), from: wk(5, 13) - 4, blur: true},
  {src: d3('p-limo'), from: S(6), blur: true},
  {src: d3('p-limo'), from: S(7), clip: {start: 0, scale: 1.1, origin: '35% 70%'}, label: 'REAL PHOTO · DALLAS MORNING NEWS / WALT CISCO · 22 NOV 1963'},
  {src: d3('p-limo'), from: S(8), clip: {start: 120, scale: 1.25, origin: '45% 65%'}, label: 'REAL PHOTO · DALLAS MORNING NEWS / WALT CISCO · 22 NOV 1963'},
  {src: d3('p-depository'), from: S(9), clip: {start: 0}, label: 'REAL PHOTO · WARREN COMMISSION EXHIBIT 360'},
  {src: d3('B'), from: wk(9, 19) - 2, clip: {start: 150}, label: L3D},
  {src: d3('p-portrait'), from: S(10), clip: {start: 120}, gray: true, label: LWH},
  {src: d3('p-oswald'), from: S(11), clip: {start: 0}, label: 'REAL PHOTO · DALLAS POLICE · 23 NOV 1963'},
  {src: d3('p-oswald'), from: wk(11, 18) - 4, blur: true},
  {src: d3('p-oath'), from: S(12), clip: {start: 0}, label: LWH + ' · AIR FORCE ONE'},
  {src: d3('p-jackie'), from: wk(12, 14) - 4, clip: {start: 0}, label: LWH + ' · AIR FORCE ONE'},
  {src: d3('C'), from: S(14), clip: {start: 0}, label: L3D},
  {src: d3('p-portrait'), from: S(15), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = wk(15, 11);
const FLASH = [wk(9, 19)];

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
        {s.src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(s.src)} muted startFrom={60} style={style} /> : <Img src={staticFile(s.src)} style={style} />}
      </AbsoluteFill>
    );
  }
  if (s.clip) {
    return (
      <AbsoluteFill style={{opacity: op, background: '#000'}}>
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={s.clip.start ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.clip.scale ?? 1})`, transformOrigin: s.clip.origin ?? '50% 50%', filter: s.gray ? 'grayscale(1) brightness(0.8)' : undefined}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.55) 100%)'}} />
      </AbsoluteFill>
    );
  }
  const z = (s.zoom ?? [1, 1.06])[0] + ((s.zoom ?? [1, 1.06])[1] - (s.zoom ?? [1, 1.06])[0]) * ease;
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `scale(${z})`}} />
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
const Quiz: React.FC<{at: number; until: number; opts: [string, number, LucideIcon][]; reveal: number; title: string}> = ({at, until, opts, reveal, title}) => {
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
        const right = shown && k === 1;
        const wrong = shown && k !== 1;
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
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>JFK · DALLAS · 22 NOV 1963</div>
        <div style={{fontFamily: F.head, fontSize: 124, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HE SAID IT<br /><span style={{color: HI}}>THAT MORNING.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** Rain streaks over the Fort Worth morning. */
const Rain: React.FC<{from: number; until: number}> = ({from, until}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= until) return null;
  const op = Math.min(1, (frame - from) / 10, (until - frame) / 10);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.55 * op}}>
      {[...Array(90)].map((_, k) => {
        const x = (k * 137.7) % 1180 - 50;
        const sp = 46 + (k % 7) * 6;
        const y = ((k * 211 + frame * sp) % 2100) - 120;
        return <line key={k} x1={x} y1={y} x2={x - 10} y2={y + 70} stroke="#cfd8e6" strokeWidth={k % 3 === 0 ? 3 : 2} opacity={0.5 + (k % 5) * 0.1} />;
      })}
    </svg>
  );
};

/** A dark hold after the shots: the picture goes away, a single candle-like glow stays. */
const Dark: React.FC<{from: number; until: number}> = ({from, until}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= until) return null;
  const op = Math.min(1, (frame - from) / 6) * Math.min(1, (until - frame) / 12);
  return <AbsoluteFill style={{background: '#000', opacity: op * 0.85}} />;
};

/** Which kind of picture is on screen: 3D, AI or a real photo. */
const ShotLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (!s.label || s.blur || frame >= CTA_FROM) return null;
  return <div style={{position: 'absolute', right: 40, top: frame < wk(0, 13) - 4 ? 100 : 1310, maxWidth: 900, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.5)', padding: '4px 10px', whiteSpace: 'nowrap'}}>{s.label}</div>;
};

/** Small HUD: the series pill and the clock of that day. */
const DATE = ['22 NOV 1963', '22 NOV 1963', 'FRI · MORNING', 'FRI · MORNING', 'FRI · MORNING', '11:38 AM', '11:40 AM', '11:50 AM', '12:29 PM', '12:30 PM', '1:00 PM', '1:50 PM', '2:38 PM', '2:38 PM', 'TODAY', '7 DEC 1941'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · JFK</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DATE[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(15, 18);
  const fol = wk(15, 11);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Flag} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="tilt" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('jfk/cta/pearlharbor.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · PEARL HARBOR</div>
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
  {at: wk(0, 13), file: 'heartbeat', vol: 0.3, until: S(1)},
  {at: S(1), file: 'bm-crowd', vol: 0.18, until: wk(1, 6)},
  {at: wk(1, 14), file: 'bm-lock', vol: 0.45},
  {at: wk(1, 25), file: 'hit', vol: 0.35},
  {at: wk(1, 26), file: 'riser', vol: 0.2, until: S(2)},
  {at: S(2), file: 'lk-rain', vol: 0.3, until: S(4)},
  {at: wk(2, 10), file: 'pop', vol: 0.35},
  {at: wk(3, 5), file: 'bm-page', vol: 0.45},
  {at: wk(3, 12), file: 'hit', vol: 0.3},
  {at: wk(3, 25), file: 'pop', vol: 0.35},
  {at: wk(4, 8), file: 'heartbeat', vol: 0.3, until: wk(4, 30)},
  {at: wk(4, 22), file: 'hit', vol: 0.3},
  {at: wk(4, 29), file: 'hit', vol: 0.35, shake: 3},
  {at: S(5), file: 'jet', vol: 0.4, until: wk(5, 13)},
  {at: wk(5, 9), file: 'a8-swell', vol: 0.35},
  {at: wk(5, 13), file: 'hit', vol: 0.3},
  {at: wk(6, 19), file: 'pop', vol: 0.4},
  {at: wk(6, 24), file: 'pop', vol: 0.4},
  {at: wk(6, 29), file: 'pop', vol: 0.4},
  {at: wk(6, 33), file: 'bt-tick', vol: 0.3, until: wk(7, 3)},
  {at: wk(7, 3), file: 'chime', vol: 0.45},
  {at: wk(7, 21), file: 'bm-cheer', vol: 0.2},
  {at: wk(7, 29), file: 'hit', vol: 0.35, shake: 3},
  {at: S(8), file: 'bm-crowd', vol: 0.3, until: wk(8, 16)},
  {at: S(8) + 8, file: 'bm-cheer', vol: 0.22},
  {at: wk(8, 24), file: 'pop', vol: 0.3},
  {at: S(9), file: 'bt-tick', vol: 0.25, until: wk(9, 19) - 4},
  {at: wk(9, 19), file: 'impact', vol: 0.35, shake: 4},
  {at: wk(9, 20), file: 'heartbeat', vol: 0.3, until: S(10)},
  {at: S(10), file: 'siren', vol: 0.22, until: wk(10, 6)},
  {at: wk(10, 13), file: 'bm-gong', vol: 0.3},
  {at: S(11) + 6, file: 'a8-shutter', vol: 0.45},
  {at: wk(11, 4), file: 'bm-lock', vol: 0.35},
  {at: wk(11, 17), file: 'hit', vol: 0.3},
  {at: wk(11, 23), file: 'lk-static', vol: 0.25, until: wk(11, 28)},
  {at: S(12), file: 'lk-drone', vol: 0.2, until: S(14)},
  {at: S(12) + 4, file: 'a8-shutter', vol: 0.4},
  {at: wk(12, 21), file: 'hit', vol: 0.3},
  {at: wk(13, 6), file: 'hit', vol: 0.35},
  {at: S(14), file: 'bm-lock', vol: 0.45},
  {at: wk(14, 7), file: 'impact', vol: 0.4, shake: 3},
  {at: wk(14, 19), file: 'bt-slam', vol: 0.35},
  {at: wk(14, 30), file: 'bt-tick', vol: 0.25, until: S(15)},
  {at: wk(15, 2), file: 'clock', vol: 0.3},
  {at: wk(15, 7), file: 'lk-blast', vol: 0.3, shake: 4},
  {at: wk(15, 11), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(9, 19), wk(14, 7)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

export const Jfk: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      <Rain from={S(2)} until={S(4)} />
      <Dark from={wk(9, 21)} until={S(10) + 4} />
      <Flash />

      {/* 0 — hook: Kennedy's portrait + poster, then the building */}
      <Poster until={wk(0, 13) - 2} />
      <Icons until={S(1)} items={[{I: Building2, at: wk(0, 14), anim: 'bob'}, {I: Eye, at: wk(0, 16), anim: 'pulse', color: RED}]} />
      {/* 1 — master loop: locked away until 2103 */}
      <Icons until={wk(1, 6) - 2} items={[{I: Clock, at: wk(1, 0), anim: 'spin'}, {I: Landmark, at: wk(1, 3)}]} />
      <Icons until={wk(1, 26) - 2} items={[{I: Box, at: wk(1, 8)}, {I: Lock, at: wk(1, 14), anim: 'shake', color: RED}, {I: Hourglass, at: wk(1, 22), anim: 'spin'}]} />
      <Big I={CircleHelp} at={wk(1, 26)} until={S(2)} y={560} size={360} />
      {/* 2 — Fort Worth, rain, a two-day trip */}
      <Icons until={wk(2, 10) - 2} items={[{I: CloudRain, at: wk(2, 7), anim: 'bob'}]} />
      <Icons until={S(3)} items={[{I: Plane, at: wk(2, 14), anim: 'tilt'}, {I: Users, at: wk(2, 19), anim: 'pulse'}]} />
      {/* 3 — the black-bordered ad, "nut country" */}
      <Icons until={wk(3, 17) - 2} items={[{I: Newspaper, at: wk(3, 5), anim: 'tilt'}, {I: Ban, at: wk(3, 15), color: RED, anim: 'shake'}]} />
      <Icons until={S(4)} items={[{I: User, at: wk(3, 17)}, {I: Heart, at: wk(3, 20), color: RED, anim: 'pulse'}]} />
      {/* 4 — "a high building, a rifle, and nobody could stop it" */}
      <Icons until={wk(4, 21) - 2} items={[{I: Eye, at: wk(4, 8), anim: 'pulse'}, {I: ShieldOff, at: wk(4, 18), color: RED, anim: 'shake'}]} />
      <Icons until={S(5)} items={[{I: Building2, at: wk(4, 22)}, {I: ShieldOff, at: wk(4, 27), cross: false, color: RED, anim: 'shake'}]} />
      {/* 5 — Air Force One lands, the sun comes out → why did that matter? */}
      <Icons until={wk(5, 13) - 2} items={[{I: Plane, at: wk(5, 2), anim: 'tilt'}, {I: CloudRain, at: wk(5, 8), cross: true}, {I: Sun, at: wk(5, 10), color: '#c8901a', anim: 'spin', glow: true}]} />
      <Big I={CircleHelp} at={wk(5, 13)} until={S(6)} y={560} size={360} />
      {/* 6 — the quiz (answer B: the rain had stopped) */}
      <Quiz at={wk(6, 4) - 4} until={wk(7, 4) - 2} reveal={wk(7, 3)} title="WHY WAS THE ROOF LEFT OFF?" opts={[['IT WAS TOO HOT', wk(6, 19), Thermometer], ['THE RAIN HAD STOPPED', wk(6, 24), CloudSun], ['IT WAS BROKEN', wk(6, 29), Wrench]]} />
      {/* 7 — the answer: take the bubble top off; not even bulletproof */}
      <Icons until={wk(7, 18) - 2} items={[{I: CloudRain, at: wk(7, 8), cross: true}, {I: Car, at: wk(7, 13), anim: 'bob'}]} />
      <Icons until={wk(7, 25) - 2} items={[{I: Users, at: wk(7, 20), anim: 'pulse'}, {I: Eye, at: wk(7, 23)}]} />
      <Big I={ShieldOff} at={wk(7, 25)} until={S(8)} y={560} size={360} color={RED} anim="shake" />
      {/* 8 — crowds, "you can't say Dallas doesn't love you" */}
      <Icons until={wk(8, 17) - 2} items={[{I: Users, at: wk(8, 1), anim: 'pulse'}, {I: Users, at: wk(8, 2), anim: 'pulse'}, {I: Car, at: wk(8, 6)}]} />
      <Icons until={S(9)} items={[{I: Heart, at: wk(8, 24), color: RED, anim: 'pulse', glow: true}]} />
      {/* 9 — 12:30, the turn, the building */}
      <Icons until={wk(9, 9) - 2} items={[{I: Clock, at: wk(9, 1), anim: 'spin'}, {I: Car, at: wk(9, 4), anim: 'bob'}]} />
      {/* 10 — Parkland, 1 PM */}
      <Icons until={wk(10, 6) - 2} items={[{I: Siren, at: wk(10, 2), color: RED, anim: 'flicker'}, {I: Hospital, at: wk(10, 4)}]} />
      <Icons until={S(11)} items={[{I: Clock, at: wk(10, 7)}, {I: Flag, at: wk(10, 13), anim: 'tilt'}]} />
      {/* 11 — Oswald, "a patsy", shot on live TV */}
      <Icons until={wk(11, 18) - 2} items={[{I: Lock, at: wk(11, 4), anim: 'shake'}, {I: CircleHelp, at: wk(11, 17), anim: 'pulse'}]} />
      <Icons until={S(12)} items={[{I: Tv, at: wk(11, 25), anim: 'flicker'}, {I: Ban, at: wk(11, 28), color: RED}]} />
      {/* 12–13 — the oath, the pink suit, "let them see" */}
      <Icons until={wk(12, 14) - 2} items={[{I: Plane, at: wk(12, 11), anim: 'tilt'}]} />
      <Icons until={S(13)} items={[{I: Shirt, at: wk(12, 21), color: '#e07aa0', anim: 'tilt', glow: true}]} />
      <Icons until={S(14)} items={[{I: Shirt, at: wk(13, 1), color: '#e07aa0', anim: 'tilt'}, {I: Ban, at: wk(13, 5), color: RED}, {I: Eye, at: wk(13, 9), anim: 'pulse'}]} />
      {/* 14 — the payoff: that suit, sealed until 2103 */}
      <Icons until={wk(14, 13) - 2} items={[{I: Shirt, at: wk(14, 9), color: '#e07aa0', anim: 'tilt', glow: true}]} />
      <Icons until={S(15)} items={[{I: Box, at: wk(14, 16)}, {I: Vault, at: wk(14, 20), anim: 'bob'}, {I: Lock, at: wk(14, 30), color: RED, anim: 'shake'}, {I: Hourglass, at: wk(14, 36), anim: 'spin'}]} />
      {/* 15 — froze America → Pearl Harbor */}
      <Icons until={CTA_FROM} items={[{I: Clock, at: wk(15, 2), cross: true}, {I: Flag, at: wk(15, 7), anim: 'tilt'}]} />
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
      {play('music') ? <Audio src={staticFile('jfk/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

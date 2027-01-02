import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Bed, Brain, Calendar, CircleHelp, Clock, Crosshair, Crown, DoorClosed, DoorOpen, Eye, FlaskConical, Flag, Gavel, Hand, Hourglass, House, Landmark, Lock, MapPin, MicOff, Moon, Newspaper, Package, Phone, PhoneOff, ScrollText, Shield, Stethoscope, Sunrise, TreePalm, TriangleAlert, User, Users, Wine} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #14 · Stalin's last days (28 Feb – 5 Mar 1953): Stalin lay on the floor for hours because his guards
 * were too scared to open his door; master loop = "did his own men let him die?" (closes at line 15).
 * Hitler/Andes icon template (no written labels, animated lucide icons), code-made 3D shots (`scripts/stalin3d/shots.cpp`:
 * A a country house in a snowy pine forest at night, B a corridor to a closed door with light under it, C a red brick
 * fortress wall at night), labelled AI stills and real PD photos as depth-parallax clips.
 * Respect rules: Stalin is never shown dying or dead, the crush victims are a count, no poisoning claim stated as fact.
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
const d3 = (n: string) => `stalin/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION';
const LST = 'PHOTO: STALIN AT YALTA, 1945 · U.S. ARMY SIGNAL CORPS / LIBRARY OF CONGRESS';

const SHOTS: Shot[] = [
  {src: 'stalin/photos/portrait.jpg', from: 0, zoom: [1.06, 1.14], pos: '50% 28%', gray: true, label: LST},
  {src: d3('B'), from: wk(0, 9) - 4, clip: {start: 0}, label: L3D},
  {src: d3('p-guards'), from: S(1), clip: {start: 0}, label: LAI},
  {src: d3('p-guards'), from: wk(1, 14) - 4, blur: true},
  {src: d3('p-portrait'), from: S(2), clip: {start: 0}, label: LST},
  {src: d3('A'), from: S(3), clip: {start: 50}, label: L3D},
  {src: d3('p-table'), from: wk(3, 8) - 4, clip: {start: 0}, label: LAI},
  {src: d3('p-guards'), from: S(4), clip: {start: 150, scale: 1.1, origin: '30% 60%'}, label: LAI},
  {src: d3('B'), from: S(5), clip: {start: 60}, label: L3D},
  {src: d3('B'), from: wk(5, 20) - 4, blur: true},
  {src: d3('p-portrait'), from: S(6), clip: {start: 180, scale: 1.12, origin: '50% 30%'}, gray: true, label: LST},
  {src: d3('p-doctor'), from: wk(6, 12) - 4, clip: {start: 0}, label: LAI},
  {src: d3('p-doctor'), from: S(7), blur: true},
  {src: d3('p-doctor'), from: wk(8, 4) - 4, clip: {start: 150, scale: 1.08}, gray: true, label: LAI},
  {src: d3('p-package'), from: S(9), clip: {start: 0}, label: LAI},
  {src: d3('p-watch'), from: wk(9, 19) - 4, clip: {start: 0}, label: LAI},
  {src: d3('p-guards'), from: S(10), clip: {start: 230, scale: 1.12, origin: '60% 40%'}, gray: true, label: LAI},
  {src: d3('p-portrait'), from: wk(10, 21) - 4, clip: {start: 120, scale: 1.15, origin: '50% 25%'}, gray: true, label: LST},
  {src: d3('B'), from: wk(11, 18) - 4, clip: {start: 190, scale: 1.05}, label: L3D},
  {src: d3('A'), from: S(12), clip: {start: 150, scale: 1.08}, gray: true, label: L3D},
  {src: d3('p-watch'), from: wk(12, 15) - 4, clip: {start: 200, scale: 1.12}, gray: true, label: LAI},
  {src: d3('p-table'), from: S(13), clip: {start: 180, scale: 1.1}, gray: true, label: LAI},
  {src: d3('B'), from: wk(13, 16) - 4, blur: true},
  {src: d3('p-crowd'), from: S(14), clip: {start: 0}, label: LAI},
  {src: d3('p-crowd'), from: wk(14, 9) - 4, clip: {start: 200, scale: 1.12}, gray: true, label: LAI},
  {src: d3('B'), from: S(15), blur: true},
  {src: d3('p-guards'), from: wk(15, 11) - 4, clip: {start: 60, scale: 1.08}, gray: true, label: LAI},
  {src: d3('B'), from: wk(15, 25) - 4, clip: {start: 120}, label: L3D},
  {src: d3('C'), from: S(16), clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(17), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 270, B: 270, C: 270, 'p-guards': 330, 'p-table': 330, 'p-doctor': 330, 'p-package': 330, 'p-watch': 330, 'p-crowd': 330, 'p-portrait': 330};
const fitClip = (src: string, start: number, len: number) => {
  const n = CLIP_LEN[src.replace(/^.*\//, '').replace('.mp4', '')] ?? 9999;
  let st = Math.min(start, Math.max(0, n - 30));
  if ((n - st) / len < 0.5) st = Math.max(0, n - len * 0.5);
  return {start: Math.round(st), rate: Math.min(1, (n - st - 2) / len)};
};
const CTA_FROM = S(17);
const FLASH: number[] = [];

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
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>STALIN · MOSCOW 1953</div>
        <div style={{fontFamily: F.head, fontSize: 132, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>NOBODY OPENED<br /><span style={{color: HI}}>THE DOOR.</span></div>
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



/** Which kind of picture is on screen: 3D, AI or a real photo (with its credit). */
const ShotLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (!s.label || s.blur || frame >= CTA_FROM) return null;
  const long = s.label.length > 30;
  return <div style={{position: 'absolute', right: 40, top: frame < SHOTS[1].from ? 100 : 1310, maxWidth: 1000, fontFamily: F.mono, fontWeight: 800, fontSize: long ? 17 : 20, letterSpacing: long ? 1 : 2, color: '#fff', opacity: 0.85, background: 'rgba(0,0,0,0.55)', padding: '4px 10px', whiteSpace: 'nowrap'}}>{s.label}</div>;
};

/** Small HUD: the series pill and the date / time of each beat. */
const DAY = ['MOSCOW · 1953', 'MARCH 1953', '28 FEB 1953', '28 FEB · NIGHT', '1 MAR · 4 AM', '1 MAR · ALL DAY', '1953', 'YOUR GUESS', 'NOV 1952 – JAN 1953', '1 MAR · LATE NIGHT', '2 MAR · NIGHT', '2 MAR · NIGHT', '2 MAR · MORNING', '5 MAR · 9:50 PM', '6 – 9 MAR 1953', '1953', '31 OCT 1961', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · STALIN</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(17, 7);
  const fol = wk(17, 0);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Flag} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="tilt" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('stalin/cta/hitler.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · HITLER'S 52 DAYS</div>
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
  {at: 0, file: 'an-wind', vol: 0.2, until: S(1)},
  {at: wk(0, 6), file: 'hit', vol: 0.3},
  {at: wk(0, 9), file: 'a8-clock', vol: 0.25, until: wk(0, 17)},
  {at: wk(0, 17), file: 'st-creak', vol: 0.35},
  {at: S(1), file: 'st-snow', vol: 0.35},
  {at: wk(1, 11), file: 'az-stamp', vol: 0.35},
  {at: wk(1, 14), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'st-floor', vol: 0.35},
  {at: wk(2, 5), file: 'hit', vol: 0.3},
  {at: wk(2, 10), file: 'bm-gong', vol: 0.25},
  {at: S(3), file: 'an-wind', vol: 0.25, until: wk(3, 8)},
  {at: wk(3, 9), file: 'st-glass', vol: 0.35},
  {at: wk(3, 11), file: 'st-glass', vol: 0.25},
  {at: wk(3, 18), file: 'a8-clock', vol: 0.22, until: S(4)},
  {at: wk(4, 2), file: 'st-snow', vol: 0.3},
  {at: wk(4, 10), file: 'pop', vol: 0.3},
  {at: wk(4, 13), file: 'st-shut', vol: 0.35},
  {at: S(5), file: 'bt-tick', vol: 0.25, until: wk(5, 14)},
  {at: wk(5, 8), file: 'pop', vol: 0.3},
  {at: wk(5, 10), file: 'pop', vol: 0.3},
  {at: wk(5, 15), file: 'st-floor', vol: 0.35},
  {at: wk(5, 20), file: 'riser', vol: 0.22, until: S(6)},
  {at: wk(6, 8), file: 'bm-lock', vol: 0.4},
  {at: wk(6, 11), file: 'bt-rifle', vol: 0.25, shake: 3},
  {at: wk(6, 15), file: 'hit', vol: 0.3},
  {at: wk(7, 5), file: 'impact', vol: 0.3, shake: 3},
  {at: wk(7, 12), file: 'pop', vol: 0.4},
  {at: wk(7, 15), file: 'pop', vol: 0.4},
  {at: wk(7, 21), file: 'pop', vol: 0.4},
  {at: wk(7, 27), file: 'bt-tick', vol: 0.3, until: wk(8, 3)},
  {at: wk(8, 3), file: 'chime', vol: 0.45},
  {at: wk(8, 18), file: 'bm-lock', vol: 0.4},
  {at: wk(8, 25), file: 'ht-type', vol: 0.3, until: S(9)},
  {at: S(9), file: 'an-paper', vol: 0.35},
  {at: wk(9, 6), file: 'st-knock', vol: 0.45},
  {at: wk(9, 15), file: 'st-open', vol: 0.45},
  {at: wk(9, 19), file: 'impact', vol: 0.35, shake: 4},
  {at: wk(9, 19), file: 'heartbeat', vol: 0.25, until: S(10)},
  {at: wk(10, 2), file: 'st-knock', vol: 0.1},
  {at: wk(10, 5), file: 'a8-clock', vol: 0.22, until: wk(10, 10)},
  {at: wk(10, 11), file: 'st-snow', vol: 0.35},
  {at: wk(10, 21), file: 'hit', vol: 0.35},
  {at: wk(11, 10), file: 'ht-type', vol: 0.3, until: wk(11, 18)},
  {at: wk(11, 18), file: 'st-shut', vol: 0.45, shake: 3},
  {at: wk(12, 0), file: 'bt-tick', vol: 0.25, until: wk(12, 15)},
  {at: wk(12, 16), file: 'hit', vol: 0.35},
  {at: wk(12, 21), file: 'lk-drone', vol: 0.25, until: S(13)},
  {at: wk(13, 9), file: 'a8-clock', vol: 0.22, until: wk(13, 16)},
  {at: wk(13, 16), file: 'bm-gong', vol: 0.3},
  {at: S(14), file: 'bm-crowd', vol: 0.3, until: wk(14, 11)},
  {at: wk(14, 11), file: 'impact', vol: 0.3, shake: 3},
  {at: wk(15, 1), file: 'riser', vol: 0.2, until: wk(15, 11)},
  {at: wk(15, 13), file: 'ht-type', vol: 0.3, until: wk(15, 21)},
  {at: wk(15, 21), file: 'hit', vol: 0.3},
  {at: wk(15, 26), file: 'a8-clock', vol: 0.22, until: wk(15, 28)},
  {at: wk(15, 33), file: 'bt-rifle', vol: 0.3, shake: 4},
  {at: S(16), file: 'an-wind', vol: 0.25, until: wk(16, 13)},
  {at: wk(16, 6), file: 'st-floor', vol: 0.3},
  {at: wk(16, 14), file: 'bm-lock', vol: 0.35},
  {at: wk(16, 20), file: 'az-stamp', vol: 0.4},
  {at: S(17), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(9, 19), wk(15, 17)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const SLEEP = span(11, 10, 17, "Comrade Stalin is sleeping soundly. Don't disturb him.");
const TOOK = span(15, 17, 20, 'I took him out.');

export const Stalin: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: Stalin (real photo) + NOBODY OPENED THE DOOR., then hours / guards / the closed door */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} items={[{I: Shield, at: wk(0, 12)}, {I: DoorClosed, at: wk(0, 17), color: RED, anim: 'shake'}]} />
      {/* 1 — his most powerful men came, no doctor; master loop */}
      <Icons until={wk(1, 14) - 2} items={[{I: Users, at: wk(1, 5)}, {I: Stethoscope, at: wk(1, 11), cross: true}]} />
      <Big I={CircleHelp} at={wk(1, 14)} until={S(2)} y={560} size={360} />
      {/* 2 — 28 Feb 1953; ruled by fear for almost thirty years */}
      <Icons until={S(3)} items={[{I: Calendar, at: wk(2, 0)}, {I: Crown, at: wk(2, 5), color: RED, anim: 'tilt'}, {I: Eye, at: wk(2, 10), anim: 'pulse'}]} />
      {/* 3 — country house, food and drink, four closest men, until four in the morning */}
      <Icons until={wk(3, 8) - 2} items={[{I: House, at: wk(3, 4)}]} />
      <Icons until={S(4)} items={[{I: Wine, at: wk(3, 9), anim: 'tilt'}, {I: Users, at: wk(3, 14)}, {I: Clock, at: wk(3, 19), color: RED, anim: 'spin'}]} />
      {/* 4 — "go to bed, I won't need you" */}
      <Icons until={S(5)} items={[{I: Shield, at: wk(4, 2)}, {I: Bed, at: wk(4, 10), color: RED, anim: 'bob'}, {I: Hand, at: wk(4, 13)}]} />
      {/* 5 — no call, no order, hours pass, nobody dares go in */}
      <Icons until={wk(5, 20) - 2} items={[{I: Sunrise, at: wk(5, 1)}, {I: PhoneOff, at: wk(5, 8), color: RED}, {I: Hourglass, at: wk(5, 12), anim: 'spin'}, {I: DoorClosed, at: wk(5, 15), cross: true}]} size={150} />
      <Big I={CircleHelp} at={wk(5, 20)} until={S(6)} y={560} size={360} />
      {/* 6 — prison or a bullet; even his doctors were not safe */}
      <Icons until={wk(6, 12) - 2} items={[{I: Lock, at: wk(6, 8), anim: 'shake'}, {I: Crosshair, at: wk(6, 11), color: RED, anim: 'pulse'}]} />
      <Icons until={S(7)} items={[{I: Stethoscope, at: wk(6, 15), color: RED, anim: 'shake'}]} />
      {/* 7 — the quiz (answer B, in prison) */}
      <Quiz at={wk(7, 5) - 4} until={wk(8, 4) - 2} reveal={wk(8, 3)} answer={1} title="WHERE WAS HIS DOCTOR?" opts={[['ON HOLIDAY', wk(7, 12), TreePalm], ['IN PRISON', wk(7, 15), Lock], ['ASLEEP NEXT DOOR', wk(7, 21), Bed]]} />
      {/* 8 — told him to rest; arrested with Moscow's top doctors; accused of a plot */}
      <Icons until={wk(8, 15) - 2} items={[{I: Stethoscope, at: wk(8, 7)}, {I: Bed, at: wk(8, 11), anim: 'bob'}]} />
      <Icons until={S(9)} items={[{I: Lock, at: wk(8, 18), color: RED, anim: 'shake'}, {I: Users, at: wk(8, 22)}, {I: Newspaper, at: wk(8, 25), anim: 'tilt'}]} />
      {/* 9 — the package, the door opens, on the floor, cannot speak */}
      <Icons until={wk(9, 19) - 2} items={[{I: Package, at: wk(9, 4), anim: 'bob'}, {I: DoorOpen, at: wk(9, 16), color: RED}]} />
      <Icons until={S(10)} items={[{I: Eye, at: wk(9, 24)}, {I: MicOff, at: wk(9, 27), color: RED, anim: 'pulse'}]} />
      {/* 10 — call for help; hours later Malenkov and Beria */}
      <Icons until={wk(10, 12) - 2} items={[{I: Phone, at: wk(10, 2), anim: 'shake'}, {I: Hourglass, at: wk(10, 5), anim: 'spin'}]} />
      <Icons until={S(11)} items={[{I: User, at: wk(10, 13)}, {I: User, at: wk(10, 17), color: RED, glow: true}]} />
      {/* 11 — "Comrade Stalin is sleeping soundly. Don't disturb him." And they leave. */}
      <Card at={wk(11, 9)} until={wk(11, 18) - 2} head="BERIA · BY A GUARD'S ACCOUNT" words={SLEEP} />
      <Icons until={S(12)} items={[{I: DoorClosed, at: wk(11, 18), color: RED, anim: 'shake'}]} />
      {/* 12 — no doctor until morning, ten hours; a stroke, bleeding in the brain; too late */}
      <Icons until={wk(12, 15) - 2} items={[{I: Stethoscope, at: wk(12, 1), cross: true}, {I: Sunrise, at: wk(12, 5)}, {I: Clock, at: wk(12, 9), color: RED, anim: 'spin'}]} />
      <Icons until={S(13)} items={[{I: Brain, at: wk(12, 16), color: RED, anim: 'pulse'}, {I: Hourglass, at: wk(12, 21)}]} />
      {/* 13 — four days; 5 March, 9:50 PM; his daughter: he raised one hand */}
      <Icons until={wk(13, 16) - 2} items={[{I: Calendar, at: wk(13, 1)}, {I: Users, at: wk(13, 4)}, {I: Clock, at: wk(13, 13), color: RED}]} />
      <Big I={Hand} at={wk(13, 30)} until={S(14)} y={560} size={340} color={PAPER_T} anim="bob" ring={false} />
      {/* 14 — millions in the streets; the crush, at least a hundred die */}
      <Icons until={wk(14, 9) - 2} items={[{I: Users, at: wk(14, 0), anim: 'pulse'}, {I: Users, at: wk(14, 1), anim: 'pulse'}, {I: Users, at: wk(14, 2), anim: 'pulse'}]} />
      <Icons until={S(15)} items={[{I: TriangleAlert, at: wk(14, 11), color: RED, anim: 'shake'}]} />
      {/* 15 — master loop closes: "I took him out" (a minister's account), poison never proven, they waited, Beria shot */}
      <Big I={CircleHelp} at={wk(15, 1)} until={wk(15, 11) - 2} y={560} size={360} />
      <Card at={wk(15, 11)} until={wk(15, 21) - 2} head="BERIA · AS A MINISTER LATER WROTE" words={TOOK} top={440} />
      <Icons until={wk(15, 28) - 2} items={[{I: FlaskConical, at: wk(15, 21), cross: true}, {I: Hourglass, at: wk(15, 26), color: RED, anim: 'spin'}]} />
      <Icons until={S(16)} items={[{I: Gavel, at: wk(15, 30), color: RED, anim: 'shake'}]} />
      {/* 16 — out of Lenin's tomb at night, buried by the wall; Stalingrad renamed */}
      <Icons until={wk(16, 13) - 2} items={[{I: Landmark, at: wk(16, 9)}, {I: Moon, at: wk(16, 11), anim: 'bob'}]} />
      <Icons until={CTA_FROM} items={[{I: ScrollText, at: wk(16, 14)}, {I: MapPin, at: wk(16, 20), cross: true}]} />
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
      {play('music') ? <Audio src={staticFile('stalin/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

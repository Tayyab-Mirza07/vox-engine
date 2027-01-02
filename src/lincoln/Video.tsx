import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Armchair, Beer, Calendar, CircleHelp, Clock, Crosshair, DoorOpen, Drama, Eye, Flag, Footprints, Gavel, Hand, House, Landmark, Laugh, Megaphone, Moon, Music, Newspaper, ScrollText, Shield, Ship, Stethoscope, Sunrise, Swords, Theater, Ticket, TrainFront, User, Users, Warehouse} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #15 · Lincoln's last day (14–15 Apr 1865): the guard outside the box had left his chair; master loop =
 * "how did the killer's own brother save Lincoln's son?" (closes at line 16, Edwin Booth).
 * Stalin icon template. Every real Library of Congress photo and AI still is an "alive" clip from `scripts/alive.py`
 * (depth parallax + relighting: a moving warm light, light pool, dust, haze, gate weave); code-made 3D shots from
 * `scripts/lincoln3d/shots.cpp` (A gaslit passage to the box door with the empty chair, B the 1865 theatre from the stalls).
 * Respect rules: the shot and the wound are never shown; no one in the box is shown; no AI likeness of a real person.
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
const d3 = (n: string) => `lincoln/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION';
const LOC = ' · LIBRARY OF CONGRESS';
const LL = 'PHOTO: ALEXANDER GARDNER, 1865' + LOC;
const L63 = 'PHOTO: ALEXANDER GARDNER, NOV 1863' + LOC;
const LTH = "PHOTO: FORD'S THEATRE, 1865" + LOC;
const LBX = "PHOTO: THE PRESIDENT'S BOX, APRIL 1865" + LOC;
const LBO = 'PHOTO: JOHN WILKES BOOTH, c. 1865 · GARDNER' + LOC;
const LPO = 'WAR DEPARTMENT REWARD POSTER, APRIL 1865' + LOC;
const LED = 'PHOTO: EDWIN BOOTH, c. 1865' + LOC;
const LRO = 'PHOTO: ROBERT TODD LINCOLN, c. 1865 · BRADY' + LOC;

const SHOTS: Shot[] = [
  {src: d3('a-lincoln'), from: 0, clip: {start: 0}, label: LL},
  {src: d3('A'), from: wk(0, 14) - 4, clip: {start: 0}, label: L3D},
  {src: d3('a-edwin'), from: S(1), clip: {start: 0}, label: LED},
  {src: d3('a-robert'), from: wk(1, 13) - 4, clip: {start: 0}, label: LRO},
  {src: d3('a-robert'), from: wk(1, 15) - 2, blur: true},
  {src: d3('a-lincoln63'), from: S(2), clip: {start: 0}, label: L63},
  {src: d3('a-lincoln'), from: S(3), clip: {start: 120, scale: 1.08, origin: '50% 30%'}, label: LL},
  {src: d3('a-ship'), from: wk(3, 12) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-theatre'), from: S(4), clip: {start: 0}, label: LTH},
  {src: d3('a-booth'), from: wk(5, 8) - 4, clip: {start: 0}, label: LBO},
  {src: d3('B'), from: S(6), clip: {start: 0}, label: L3D},
  {src: d3('a-box'), from: S(7), clip: {start: 0}, label: LBX},
  {src: d3('a-saloon'), from: wk(7, 24) - 4, clip: {start: 0}, label: LAI},
  {src: d3('A'), from: S(8), clip: {start: 120}, label: L3D},
  {src: d3('B'), from: wk(8, 16) - 4, clip: {start: 120, scale: 1.06}, label: L3D},
  {src: d3('a-box'), from: S(9), clip: {start: 160, scale: 1.12, origin: '60% 40%'}, label: LBX},
  {src: d3('a-box'), from: wk(9, 11), blur: true},
  {src: d3('B'), from: S(10), clip: {start: 190, scale: 1.1, origin: '50% 70%'}, label: L3D},
  {src: d3('a-theatre'), from: wk(10, 19) - 4, clip: {start: 180, scale: 1.08}, label: LTH},
  {src: d3('a-theatre'), from: S(11), blur: true},
  {src: d3('a-room'), from: wk(12, 4) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-lincoln'), from: wk(13, 10) - 4, clip: {start: 200, scale: 1.1, origin: '50% 30%'}, gray: true, label: LL},
  {src: d3('a-poster'), from: S(14), clip: {start: 0}, label: LPO},
  {src: d3('a-barn'), from: S(15), clip: {start: 0}, label: LAI},
  {src: d3('A'), from: wk(15, 17) - 4, clip: {start: 180, scale: 1.06}, label: L3D},
  {src: d3('a-robert'), from: S(16), clip: {start: 150, scale: 1.06}, label: LRO},
  {src: d3('a-train'), from: wk(16, 9) - 4, clip: {start: 0}, label: LAI},
  {src: d3('a-edwin'), from: wk(16, 25) - 4, clip: {start: 120, scale: 1.08, origin: '50% 30%'}, label: LED},
  {src: d3('a-edwin'), from: S(17), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 270, B: 270};
const fitClip = (src: string, start: number, len: number) => {
  const n = CLIP_LEN[src.replace(/^.*\//, '').replace('.mp4', '')] ?? 330;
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
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>LINCOLN · WASHINGTON 1865</div>
        <div style={{fontFamily: F.head, fontSize: 132, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HIS GUARD<br /><span style={{color: HI}}>WAS GONE.</span></div>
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
const DAY = ['14 APR 1865 · NIGHT', '1863 – 1865', '14 APR 1865', '14 APR · 11 AM', '14 APR · AFTERNOON', '14 APR · AFTERNOON', '14 APR · 8:30 PM', '14 APR · 9 PM', '14 APR · ~10 PM', '14 APR · 10:15 PM', '14 APR · 10:15 PM', 'YOUR GUESS', '14 APR · NIGHT', '15 APR · 7:22 AM', '14 APR · NIGHT', '26 APR 1865', 'DURING THE WAR', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · LINCOLN</div>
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
            <Img src={staticFile('lincoln/cta/jfk.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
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
  {at: 0, file: 'impact', vol: 0.4, shake: 5},
  {at: 0, file: 'st-clock', vol: 0.18, until: S(1)},
  {at: wk(0, 5), file: 'hit', vol: 0.3},
  {at: wk(0, 8), file: 'lk-steps', vol: 0.3},
  {at: wk(0, 14), file: 'st-creak', vol: 0.35},
  {at: wk(0, 17), file: 'az-stamp', vol: 0.35},
  {at: wk(1, 8), file: 'pop', vol: 0.3},
  {at: wk(1, 13), file: 'pop', vol: 0.3},
  {at: wk(1, 15), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'lc-boom', vol: 0.3},
  {at: wk(2, 12), file: 'az-stamp', vol: 0.35},
  {at: wk(2, 16), file: 'lc-cheer', vol: 0.15, until: S(3)},
  {at: wk(3, 8), file: 'lc-swell', vol: 0.3},
  {at: wk(3, 12), file: 'lc-waves', vol: 0.3, until: wk(3, 22)},
  {at: wk(3, 28), file: 'hit', vol: 0.3},
  {at: wk(4, 12), file: 'lc-laugh', vol: 0.12, until: wk(4, 18)},
  {at: wk(4, 14), file: 'pop', vol: 0.3},
  {at: wk(4, 20), file: 'az-stamp', vol: 0.35},
  {at: wk(5, 8), file: 'hit', vol: 0.3},
  {at: wk(5, 13), file: 'st-floor', vol: 0.3},
  {at: wk(5, 20), file: 'lc-timpani', vol: 0.3, shake: 2},
  {at: S(6), file: 'lc-applause', vol: 0.25, until: wk(6, 9)},
  {at: wk(6, 15), file: 'lc-cheer', vol: 0.3, until: S(7)},
  {at: wk(7, 8), file: 'pop', vol: 0.3},
  {at: wk(7, 12), file: 'st-creak', vol: 0.3},
  {at: wk(7, 25), file: 'lk-steps', vol: 0.3},
  {at: wk(7, 29), file: 'lc-glass', vol: 0.4},
  {at: wk(7, 31), file: 'riser', vol: 0.2, until: S(8)},
  {at: wk(8, 3), file: 'st-open', vol: 0.35},
  {at: wk(8, 11), file: 'bt-tick', vol: 0.25, until: wk(8, 17)},
  {at: wk(8, 17), file: 'lc-laugh', vol: 0.35, until: S(9)},
  {at: wk(9, 3), file: 'st-floor', vol: 0.3},
  {at: wk(9, 9), file: 'lc-boom', vol: 0.4, shake: 6},
  {at: wk(9, 9), file: 'heartbeat', vol: 0.22, until: S(10)},
  {at: wk(10, 2), file: 'whoosh2', vol: 0.3},
  {at: wk(10, 8), file: 'impact', vol: 0.35, shake: 4},
  {at: wk(10, 9), file: 'lc-gasp', vol: 0.3},
  {at: wk(10, 21), file: 'st-shut', vol: 0.3},
  {at: wk(10, 28), file: 'lc-horse', vol: 0.4, until: S(11)},
  {at: wk(11, 5), file: 'riser', vol: 0.15, until: wk(11, 9)},
  {at: wk(11, 9), file: 'pop', vol: 0.4},
  {at: wk(11, 13), file: 'pop', vol: 0.4},
  {at: wk(11, 18), file: 'pop', vol: 0.4},
  {at: wk(11, 26), file: 'bt-tick', vol: 0.3, until: wk(12, 3)},
  {at: wk(12, 3), file: 'chime', vol: 0.45},
  {at: wk(12, 12), file: 'lk-steps', vol: 0.3},
  {at: wk(12, 25), file: 'st-floor', vol: 0.25},
  {at: S(13), file: 'st-clock', vol: 0.22, until: wk(13, 10)},
  {at: wk(13, 11), file: 'bm-gong', vol: 0.3},
  {at: wk(13, 17), file: 'lk-drone', vol: 0.22, until: S(14)},
  {at: wk(14, 5), file: 'hit', vol: 0.3},
  {at: wk(14, 11), file: 'impact', vol: 0.3, shake: 3},
  {at: wk(14, 19), file: 'pop', vol: 0.3},
  {at: wk(14, 28), file: 'lc-glass', vol: 0.3},
  {at: S(15), file: 'an-wind', vol: 0.2, until: wk(15, 10)},
  {at: wk(15, 4), file: 'az-stamp', vol: 0.35},
  {at: wk(15, 12), file: 'bt-rifle', vol: 0.25, shake: 3},
  {at: wk(15, 18), file: 'st-creak', vol: 0.3},
  {at: wk(15, 24), file: 'lk-gavel', vol: 0.3},
  {at: wk(16, 1), file: 'riser', vol: 0.2, until: wk(16, 7)},
  {at: wk(16, 9), file: 'lc-steam', vol: 0.3, until: wk(16, 24)},
  {at: wk(16, 19), file: 'lc-gasp', vol: 0.3},
  {at: wk(16, 27), file: 'lc-timpani', vol: 0.4, shake: 3},
  {at: S(17), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(9, 9), wk(16, 27)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const DREAM = span(3, 12, 21, 'A strange ship, moving fast, toward a far, unknown shore.');

export const Lincoln: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: Lincoln (real photo) + HIS GUARD WAS GONE., then the empty chair */}
      <Poster until={SHOTS[1].from - 2} />
      <Icons until={S(1)} items={[{I: Shield, at: wk(0, 14)}, {I: Armchair, at: wk(0, 16), cross: true}]} />
      {/* 1 — the killer's own brother saved Lincoln's son; master loop */}
      <Icons until={wk(1, 15) - 2} items={[{I: User, at: wk(1, 8), color: RED}, {I: Hand, at: wk(1, 12), anim: 'bob'}, {I: User, at: wk(1, 13)}]} />
      <Big I={CircleHelp} at={wk(1, 15)} until={S(2)} y={560} size={360} />
      {/* 2 — 14 April 1865, the South surrendered, war almost over */}
      <Icons until={S(3)} items={[{I: Calendar, at: wk(2, 0)}, {I: Landmark, at: wk(2, 3)}, {I: Flag, at: wk(2, 11), color: RED, anim: 'tilt'}, {I: Swords, at: wk(2, 14), cross: true}]} size={150} />
      {/* 3 — the dream of a ship, before big news */}
      <Icons until={wk(3, 12) - 2} items={[{I: Users, at: wk(3, 4)}, {I: Moon, at: wk(3, 8), anim: 'bob'}]} />
      <Card at={wk(3, 12)} until={wk(3, 26)} head="LINCOLN'S DREAM · AS A MINISTER WROTE" words={DREAM} top={300} />
      <Icons until={S(4)} items={[{I: Newspaper, at: wk(3, 27), color: RED, anim: 'pulse'}]} />
      {/* 4 — a comedy at Ford's Theatre; Grant said no */}
      <Icons until={S(5)} items={[{I: Ticket, at: wk(4, 8), anim: 'tilt'}, {I: Drama, at: wk(4, 10)}, {I: User, at: wk(4, 14), cross: true}]} />
      {/* 5 — Booth, famous actor; knew the theatre; hated Lincoln */}
      <Icons until={S(6)} items={[{I: Theater, at: wk(5, 11)}, {I: House, at: wk(5, 17)}, {I: Eye, at: wk(5, 20), color: RED, anim: 'pulse'}]} />
      {/* 6 — 8:30, Hail to the Chief, the crowd cheers */}
      <Icons until={S(7)} items={[{I: Clock, at: wk(6, 3), anim: 'spin'}, {I: Music, at: wk(6, 8), anim: 'bob'}, {I: Users, at: wk(6, 15), anim: 'pulse'}]} />
      {/* 7 — the guard, his chair, a drink next door */}
      <Icons until={wk(7, 24) - 2} items={[{I: Shield, at: wk(7, 6)}, {I: Armchair, at: wk(7, 12)}]} />
      <Icons until={S(8)} items={[{I: Beer, at: wk(7, 29), anim: 'tilt'}, {I: CircleHelp, at: wk(7, 31), color: RED}]} />
      {/* 8 — the way was open; he waited for the biggest laugh */}
      <Icons until={wk(8, 16) - 2} items={[{I: DoorOpen, at: wk(8, 2), color: RED}, {I: ScrollText, at: wk(8, 8)}]} />
      <Big I={Laugh} at={wk(8, 17)} until={S(9)} y={560} size={340} color={PAPER_T} anim="shake" ring={false} />
      {/* 9 — just after ten, into the box, one shot (nothing shown, only the box and a target icon) */}
      <Icons until={S(10)} items={[{I: Clock, at: wk(9, 1)}, {I: Footprints, at: wk(9, 4)}, {I: Crosshair, at: wk(9, 9), color: RED, anim: 'pulse'}]} />
      {/* 10 — jump to the stage, spur on a flag, out the back door, a horse */}
      <Icons until={wk(10, 19) - 2} items={[{I: Drama, at: wk(10, 2)}, {I: Flag, at: wk(10, 13), color: RED, anim: 'shake'}]} />
      <Icons until={S(11)} items={[{I: DoorOpen, at: wk(10, 24)}, {I: Footprints, at: wk(10, 28), anim: 'shake'}]} />
      {/* 11 — the quiz (answer C, the house across the street) */}
      <Quiz at={wk(11, 5) - 4} until={wk(12, 4) - 2} reveal={wk(12, 3)} answer={2} title="WHERE DID LINCOLN DIE?" opts={[['IN THE THEATRE', wk(11, 9), Theater], ['AT THE WHITE HOUSE', wk(11, 13), Landmark], ['HOUSE ACROSS THE STREET', wk(11, 18), House]]} />
      {/* 12 — carried across the street; too tall, laid at an angle */}
      <Icons until={S(13)} items={[{I: Users, at: wk(12, 12)}, {I: House, at: wk(12, 18)}]} />
      {/* 13 — doctors all night; 7:22 AM; he was 56 */}
      <Icons until={wk(13, 10) - 2} items={[{I: Stethoscope, at: wk(13, 0)}, {I: Moon, at: wk(13, 4), anim: 'bob'}]} />
      <Icons until={S(14)} items={[{I: Sunrise, at: wk(13, 11)}, {I: Clock, at: wk(13, 12), color: RED}]} />
      {/* 14 — a bigger plot: Secretary of State attacked, survived; the Vice President's man got drunk */}
      <Icons until={wk(14, 20) - 2} items={[{I: Users, at: wk(14, 4), color: RED}, {I: User, at: wk(14, 13)}, {I: Shield, at: wk(14, 19), anim: 'pulse'}]} />
      <Icons until={S(15)} items={[{I: User, at: wk(14, 26)}, {I: Beer, at: wk(14, 29), color: RED, anim: 'tilt'}]} />
      {/* 15 — trapped in a barn, died at dawn; the guard never punished */}
      <Icons until={wk(15, 17) - 2} items={[{I: Warehouse, at: wk(15, 8)}, {I: Sunrise, at: wk(15, 15)}]} />
      <Icons until={S(16)} items={[{I: Armchair, at: wk(15, 18)}, {I: Gavel, at: wk(15, 24), cross: true}]} />
      {/* 16 — master loop closes: Robert slips on a train platform; Edwin Booth pulls him up */}
      <Big I={CircleHelp} at={wk(16, 1)} until={wk(16, 9) - 2} y={560} size={360} />
      <Icons until={wk(16, 25) - 2} items={[{I: TrainFront, at: wk(16, 12), anim: 'shake'}, {I: Hand, at: wk(16, 19), color: RED, anim: 'bob'}]} />
      <Icons until={CTA_FROM} items={[{I: User, at: wk(16, 27), color: RED, glow: true}]} />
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
      {play('music') ? <Audio src={staticFile('lincoln/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

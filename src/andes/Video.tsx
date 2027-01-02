import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Battery, CircleHelp, Cloud, Compass, Droplets, Flag, Flame, Footprints, Heart, HeartPulse, Mountain, MountainSnow, Pencil, Plane, Radio, Search, Snowflake, StickyNote, Sun, ThermometerSnowflake, User, Users, Waves, Wind, Shirt, Calendar, Stethoscope, Gift, Hand} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * SURVIVED #5 · The Andes (13 Oct – 23 Dec 1972): a plane crashed in the Andes, the world stopped looking, and 72 days
 * later 16 people came down alive; master loop = "their rescue began with a note, tied to a rock" (closes at line 13).
 * Apollo 8 / JFK icon template (no written labels, animated lucide icons), code-made 3D shots (`scripts/andes3d/shots.cpp`:
 * A plane over the peaks, B the wreck at night, C two figures on a ridge, D helicopter up the glacier, E the summit view)
 * and labelled AI stills turned into depth-parallax "3D photos" (`scripts/parallax.py`).
 * Respect rules: the dead are never named or shown; the pact is one spoken line over the night wreck, nothing shown;
 * survivors are alive, so no photos or AI likeness of them (figures only from behind or far away).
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
const d3 = (n: string) => `andes/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION';

const SHOTS: Shot[] = [
  {src: 'andes/ai/water.png', from: 0, zoom: [1.75, 1.9], pos: '86% 33%', label: LAI},
  {src: d3('E'), from: wk(0, 7) - 4, clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(1), clip: {start: 0}, label: L3D},
  {src: d3('p-rock'), from: wk(1, 12) - 4, clip: {start: 0}, label: LAI},
  {src: d3('p-rock'), from: wk(1, 19) - 2, blur: true},
  {src: d3('A'), from: S(2), clip: {start: 0}, label: L3D},
  {src: d3('E'), from: wk(2, 23) - 4, clip: {start: 60}, label: L3D},
  {src: d3('A'), from: S(3), clip: {start: 0, scale: 1.12, origin: '40% 45%'}, label: L3D},
  {src: d3('B'), from: wk(3, 24) - 2, clip: {start: 0, scale: 1.15}, label: L3D},
  {src: d3('p-cabin'), from: S(4), clip: {start: 0}, label: LAI},
  {src: d3('B'), from: wk(4, 15) - 4, blur: true},
  {src: d3('p-cabin'), from: S(5), clip: {start: 120, scale: 1.1}, label: LAI},
  {src: d3('p-water'), from: wk(5, 18) - 4, blur: true},
  {src: d3('p-water'), from: S(6), clip: {start: 0}, label: LAI},
  {src: d3('p-radio'), from: S(7), clip: {start: 0}, label: LAI},
  {src: d3('E'), from: wk(7, 19) - 4, clip: {start: 120}, gray: true, label: L3D},
  {src: d3('B'), from: S(8), clip: {start: 100}, label: L3D},
  {src: d3('E'), from: S(9), clip: {start: 0, scale: 1.1}, label: L3D},
  {src: d3('B'), from: wk(9, 14) - 2, clip: {start: 160, scale: 1.2}, gray: true, label: L3D},
  {src: d3('C'), from: wk(9, 21) - 4, clip: {start: 0, scale: 1.15}, label: L3D},
  {src: d3('C'), from: S(10), clip: {start: 0}, label: L3D},
  {src: d3('C'), from: wk(10, 13) - 4, clip: {start: 100, scale: 1.25, origin: '50% 55%'}, label: L3D},
  {src: d3('E'), from: S(11), clip: {start: 0}, label: L3D},
  {src: d3('E'), from: wk(11, 25) - 2, blur: true},
  {src: d3('p-river'), from: S(12), clip: {start: 0}, label: LAI},
  {src: d3('p-river'), from: S(13), clip: {start: 150, scale: 1.15, origin: '60% 40%'}, label: LAI},
  {src: d3('p-rock'), from: wk(13, 17) - 4, clip: {start: 60}, label: LAI},
  {src: d3('p-rock'), from: wk(13, 29) - 4, blur: true},
  {src: d3('p-river'), from: S(14), clip: {start: 0, scale: 1.3, origin: '60% 35%'}, label: LAI},
  {src: d3('D'), from: wk(14, 10) - 4, clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(15), clip: {start: 120, scale: 1.05}, label: L3D},
  {src: d3('E'), from: wk(16, 0) - 4, blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {A: 240, B: 270, C: 180, D: 180, E: 180, 'p-cabin': 330, 'p-water': 330, 'p-radio': 330, 'p-river': 330, 'p-rock': 330};
const fitClip = (src: string, start: number, len: number) => {
  const n = CLIP_LEN[src.replace(/^.*\//, '').replace('.mp4', '')] ?? 9999;
  let st = Math.min(start, Math.max(0, n - 30));
  if ((n - st) / len < 0.5) st = Math.max(0, n - len * 0.5);
  return {start: Math.round(st), rate: Math.min(1, (n - st - 2) / len)};
};
const CTA_FROM = wk(16, 10);
const FLASH = [wk(3, 16), wk(9, 7)];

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
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>THE ANDES · OCTOBER 1972</div>
        <div style={{fontFamily: F.head, fontSize: 132, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>SEARCH<br /><span style={{color: HI}}>CALLED OFF.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** Falling snow over the mountain scenes; `storm` blows it sideways. */
const Snow: React.FC<{from: number; until: number; storm?: boolean; op?: number}> = ({from, until, storm, op = 0.7}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= until) return null;
  const o = Math.min(1, (frame - from) / 10, (until - frame) / 10) * op;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
      {[...Array(storm ? 160 : 90)].map((_, k) => {
        const sp = 2.2 + (k % 5) * 0.9;
        const r = 2 + (k % 4) * 1.3;
        const y = ((k * 233 + frame * sp * (storm ? 3 : 1)) % 2000) - 40;
        const x = (((k * 137.7 + Math.sin((frame + k * 20) / 30) * 30 + (storm ? frame * 9 : 0)) % 1180) + 1180) % 1180 - 50;
        return <circle key={k} cx={x} cy={y} r={r} fill="#fff" opacity={0.45 + (k % 5) * 0.1} />;
      })}
    </svg>
  );
};

/** The avalanche: a white wall that rolls over the frame and leaves it in the dark. */
const Avalanche: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const d = frame - at;
  const y = interpolate(d, [0, 26], [-1100, 0], {extrapolateRight: 'clamp'});
  const op = interpolate(frame, [until - 14, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: op}}>
      <div style={{position: 'absolute', left: -60, right: -60, top: y, height: 1500, background: 'linear-gradient(180deg, rgba(240,244,250,0.98) 0%, rgba(230,236,246,0.96) 70%, rgba(230,236,246,0) 100%)', filter: 'blur(6px)'}} />
    </AbsoluteFill>
  );
};

/** Parrado's note (paraphrased, as reported), typed on a torn page; the words appear as they are spoken. */
const Note: React.FC<{at: number; until: number; words: [string, number][]}> = ({at, until, words}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 380, opacity: out, transform: `rotate(-2deg) scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{background: '#f6efdc', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '46px 44px 50px', clipPath: 'polygon(0 2%, 8% 0, 22% 2%, 40% 0, 58% 2%, 76% 0, 92% 2%, 100% 0, 100% 100%, 0 100%)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18}}>
          <Pencil size={56} color={INK} strokeWidth={2.4} />
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED}}>21 DEC 1972 · PARAPHRASED</div>
        </div>
        <div style={{fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 58, lineHeight: 1.25, color: INK}}>
          {words.map(([w, t], k) => (frame >= t ? <span key={k}>{w} </span> : null))}
        </div>
      </div>
    </div>
  );
};

/** Which kind of picture is on screen: 3D or AI. */
const ShotLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (!s.label || s.blur || frame >= CTA_FROM) return null;
  return <div style={{position: 'absolute', right: 40, top: frame < wk(0, 7) - 4 ? 100 : 1310, maxWidth: 900, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.5)', padding: '4px 10px', whiteSpace: 'nowrap'}}>{s.label}</div>;
};

/** Small HUD: the series pill and the day count on the mountain. */
const DAY = ['THE ANDES · 1972', 'DAY 72', '13 OCT 1972', 'DAY 1', 'DAY 1 · NIGHT', 'DAY 2', 'DAY 3', 'DAY 11', 'DAY 12', 'DAY 17', 'DAY 61', 'DAY 63', 'DAY 69', 'DAY 70', 'DAY 71 · 72', 'DAY 72', 'SHACKLETON'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>SURVIVED · THE ANDES</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(16, 17);
  const fol = wk(16, 10);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Flag} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={PAPER_T} anim="tilt" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('andes/cta/shackleton.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · SHACKLETON</div>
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
  {at: 0, file: 'an-wind', vol: 0.35, until: S(1)},
  {at: 0, file: 'impact', vol: 0.4, shake: 5},
  {at: wk(0, 12), file: 'hit', vol: 0.3},
  {at: S(1), file: 'an-step', vol: 0.4},
  {at: S(1) + 14, file: 'an-step', vol: 0.4},
  {at: wk(1, 7), file: 'a8-swell', vol: 0.3},
  {at: wk(1, 14), file: 'an-paper', vol: 0.4},
  {at: wk(1, 18), file: 'hit', vol: 0.3},
  {at: wk(1, 19), file: 'riser', vol: 0.2, until: S(2)},
  {at: S(2), file: 'ct-flyby', vol: 0.3, until: wk(2, 23)},
  {at: wk(2, 13), file: 'pop', vol: 0.3},
  {at: wk(2, 26), file: 'pop', vol: 0.35},
  {at: S(3), file: 'an-howl', vol: 0.3, until: wk(3, 15)},
  {at: wk(3, 12), file: 'heartbeat', vol: 0.3, until: wk(3, 16)},
  {at: wk(3, 16), file: 'ct-crash', vol: 0.45, shake: 7},
  {at: wk(3, 16), file: 'an-metal', vol: 0.4},
  {at: wk(3, 24), file: 'an-rumble', vol: 0.35, until: S(4)},
  {at: S(4), file: 'an-wind', vol: 0.35, until: S(5)},
  {at: wk(4, 7), file: 'pop', vol: 0.3},
  {at: wk(4, 9), file: 'pop', vol: 0.3},
  {at: wk(4, 12), file: 'an-ice', vol: 0.35},
  {at: wk(4, 15), file: 'hit', vol: 0.3},
  {at: wk(5, 1), file: 'ct-rustle', vol: 0.35},
  {at: wk(5, 16), file: 'hit', vol: 0.3},
  {at: wk(5, 28), file: 'pop', vol: 0.4},
  {at: wk(5, 32), file: 'pop', vol: 0.4},
  {at: wk(5, 38), file: 'pop', vol: 0.4},
  {at: wk(5, 41), file: 'bt-tick', vol: 0.3, until: wk(6, 3)},
  {at: wk(6, 3), file: 'chime', vol: 0.45},
  {at: wk(6, 15), file: 'an-drop', vol: 0.5},
  {at: wk(6, 20), file: 'an-drop', vol: 0.5},
  {at: wk(6, 20) + 12, file: 'an-drop', vol: 0.45},
  {at: S(7), file: 'lk-static', vol: 0.3, until: wk(7, 13)},
  {at: wk(7, 17), file: 'impact', vol: 0.35, shake: 3},
  {at: wk(7, 24), file: 'bm-gong', vol: 0.25},
  {at: S(8), file: 'an-wind', vol: 0.22, until: S(9)},
  {at: wk(8, 10), file: 'heartbeat', vol: 0.22, until: wk(8, 22)},
  {at: wk(9, 7), file: 'an-rumble', vol: 0.55, until: wk(9, 17), shake: 8},
  {at: wk(9, 7), file: 'lk-blast', vol: 0.3},
  {at: wk(9, 16), file: 'bm-gong', vol: 0.25},
  {at: wk(9, 21), file: 'an-step', vol: 0.4},
  {at: S(10), file: 'an-wind', vol: 0.3, until: S(12)},
  {at: S(10) + 10, file: 'an-step', vol: 0.4},
  {at: S(10) + 28, file: 'an-step', vol: 0.4},
  {at: wk(10, 7), file: 'swipe', vol: 0.3},
  {at: wk(10, 31), file: 'an-step', vol: 0.4},
  {at: wk(11, 17), file: 'a8-swell', vol: 0.3},
  {at: wk(11, 25), file: 'hit', vol: 0.3},
  {at: S(12), file: 'an-river', vol: 0.35, until: wk(13, 29)},
  {at: wk(12, 21), file: 'an-horse', vol: 0.4},
  {at: wk(13, 17), file: 'an-paper', vol: 0.4},
  {at: wk(13, 26), file: 'whoosh', vol: 0.35},
  {at: wk(13, 28), file: 'hit', vol: 0.35},
  {at: wk(13, 29), file: 'chime', vol: 0.35},
  {at: wk(13, 32), file: 'type', vol: 0.3, until: S(14)},
  {at: S(14), file: 'an-horse', vol: 0.4},
  {at: wk(14, 10), file: 'an-heli', vol: 0.45, until: S(15)},
  {at: wk(14, 30), file: 'a8-swell', vol: 0.35},
  {at: wk(14, 33), file: 'chime', vol: 0.35},
  {at: wk(15, 0), file: 'a8-cheer', vol: 0.2},
  {at: wk(15, 11), file: 'pop', vol: 0.35},
  {at: wk(16, 10), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(3, 16), wk(13, 29)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const NOTE: [string, number][] = [
  ['I', wk(13, 34)], ['come', wk(13, 35)], ['from', wk(13, 36)], ['a', wk(13, 37)], ['plane', wk(13, 38)], ['that', wk(13, 39)], ['fell', wk(13, 40)], ['in', wk(13, 41)], ['the', wk(13, 42)], ['mountains.', wk(13, 43)],
  ['Fourteen', wk(13, 44)], ['friends', wk(13, 45)], ['are', wk(13, 46)], ['still', wk(13, 47)], ['up', wk(13, 48)], ['there.', wk(13, 49)],
];

export const Andes: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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
      <Snow from={0} until={S(1)} op={0.5} />
      <Snow from={S(3)} until={S(4)} storm />
      <Snow from={S(4)} until={S(5)} op={0.5} />
      <Snow from={S(8)} until={S(9)} op={0.35} />
      <Snow from={S(10)} until={S(11)} op={0.5} />
      <Avalanche at={wk(9, 7)} until={wk(9, 14) + 4} />
      <Flash />

      {/* 0 — hook: the wreck on the glacier + SEARCH CALLED OFF., then the empty peaks */}
      <Poster until={wk(0, 7) - 2} />
      <Icons until={S(1)} items={[{I: Calendar, at: wk(0, 8), anim: 'bob'}, {I: Search, at: wk(0, 12), cross: true, color: RED}]} />
      {/* 1 — 72 days later, 16 alive; master loop: a note tied to a rock */}
      <Icons until={wk(1, 12) - 2} items={[{I: Calendar, at: wk(1, 0)}, {I: Users, at: wk(1, 3), anim: 'pulse'}, {I: HeartPulse, at: wk(1, 7), color: RED, anim: 'pulse', glow: true}]} />
      <Icons until={wk(1, 19) - 2} items={[{I: StickyNote, at: wk(1, 14), anim: 'tilt'}, {I: Mountain, at: wk(1, 18)}]} />
      <Big I={CircleHelp} at={wk(1, 19)} until={S(2)} y={560} size={360} />
      {/* 2 — Friday the 13th, the rugby team, Uruguay → Chile, 45 aboard */}
      <Icons until={wk(2, 12) - 2} items={[{I: Calendar, at: wk(2, 0), anim: 'bob'}, {I: Plane, at: wk(2, 9), anim: 'tilt'}]} />
      <Icons until={wk(2, 23) - 2} items={[{I: Users, at: wk(2, 13), anim: 'pulse'}, {I: Heart, at: wk(2, 18), color: RED, anim: 'pulse'}, {I: Compass, at: wk(2, 19), anim: 'spin'}]} />
      <Icons until={S(3)} items={[{I: MountainSnow, at: wk(2, 25)}, {I: Users, at: wk(2, 26), anim: 'pulse'}]} />
      {/* 3 — cloud, "they are not", the wing hits, the glacier */}
      <Icons until={wk(3, 12) - 2} items={[{I: Cloud, at: wk(3, 1), anim: 'bob'}, {I: User, at: wk(3, 4)}, {I: MountainSnow, at: wk(3, 10), cross: true}]} />
      <Big I={Mountain} at={wk(3, 12)} until={wk(3, 16) - 2} y={560} size={360} color={RED} anim="shake" />
      {/* 4 — 33 alive, no heat, no clothes, below freezing → how do you survive? */}
      <Icons until={wk(4, 15) - 2} items={[{I: Users, at: wk(4, 0), anim: 'pulse'}, {I: Flame, at: wk(4, 7), cross: true, color: RED}, {I: Shirt, at: wk(4, 9), cross: true}, {I: ThermometerSnowflake, at: wk(4, 12), anim: 'shake'}]} />
      <Big I={CircleHelp} at={wk(4, 15)} until={S(5)} y={560} size={360} />
      {/* 5 — seat covers, no fire, the quiz (answer B) */}
      <Icons until={wk(5, 9) - 2} items={[{I: Shirt, at: wk(5, 3), anim: 'tilt'}]} />
      <Icons until={wk(5, 18) - 4} items={[{I: Snowflake, at: wk(5, 10), anim: 'spin'}, {I: Flame, at: wk(5, 16), cross: true, color: RED}]} />
      <Quiz at={wk(5, 18) - 4} until={wk(6, 4) - 2} reveal={wk(6, 3)} title="HOW DID THEY GET WATER?" opts={[['A RADIO BATTERY', wk(5, 28), Battery], ['METAL TRAYS IN THE SUN', wk(5, 32), Sun], ['BODY HEAT', wk(5, 38), Hand]]} />
      {/* 6 — the answer: trays, sun, drops into bottles */}
      <Icons until={wk(6, 13) - 2} items={[{I: Shirt, at: wk(6, 5), cross: true}, {I: Sun, at: wk(6, 12), color: '#c8901a', anim: 'spin', glow: true}]} />
      <Icons until={S(7)} items={[{I: Snowflake, at: wk(6, 15), anim: 'spin'}, {I: Droplets, at: wk(6, 20), color: '#3b82c4', anim: 'bob', glow: true}]} />
      {/* 7 — the radio: the search is off; the world thinks they are dead */}
      <Icons until={wk(7, 13) - 2} items={[{I: Radio, at: wk(7, 7), anim: 'shake'}]} />
      <Icons until={wk(7, 25) - 2} items={[{I: Search, at: wk(7, 14), cross: true, color: RED}]} />
      <Big I={CircleHelp} at={wk(7, 25)} until={S(8)} y={560} size={360} />
      {/* 8 — the food ran out; the pact (nothing shown) */}
      <Icons until={wk(8, 7) - 2} items={[{I: Gift, at: wk(8, 2), cross: true}]} />
      <Icons until={S(9)} items={[{I: Hand, at: wk(8, 10), anim: 'bob'}, {I: Heart, at: wk(8, 19), color: RED, anim: 'pulse'}]} />
      {/* 9 — the avalanche; no one coming; walk out */}
      <Icons until={wk(9, 25) - 2} items={[{I: Plane, at: wk(9, 17), cross: true}]} />
      <Icons until={S(10)} items={[{I: Footprints, at: wk(9, 25), anim: 'bob'}]} />
      {/* 10 — three set off, one turns back; Parrado and Canessa */}
      <Icons until={wk(10, 13) - 2} items={[{I: User, at: wk(10, 2)}, {I: User, at: wk(10, 2) + 3}, {I: User, at: wk(10, 2) + 6, cross: false}]} />
      <Icons until={S(11)} items={[{I: User, at: wk(10, 13)}, {I: Heart, at: wk(10, 19), color: RED}, {I: Stethoscope, at: wk(10, 29), anim: 'tilt'}]} />
      {/* 11 — the summit: only snow, every direction */}
      <Icons until={wk(11, 25) - 2} items={[{I: Mountain, at: wk(11, 4)}, {I: MountainSnow, at: wk(11, 20)}, {I: Compass, at: wk(11, 22), anim: 'spin'}]} />
      <Big I={CircleHelp} at={wk(11, 25)} until={S(12)} y={560} size={360} />
      {/* 12 — a river, a green valley, a man on a horse */}
      <Icons until={S(13)} items={[{I: Footprints, at: wk(12, 4)}, {I: Waves, at: wk(12, 10), color: '#3b82c4', anim: 'bob'}, {I: User, at: wk(12, 21), glow: true}]} />
      {/* 13 — the rock, the paper and the pencil; the note */}
      <Icons until={wk(13, 17) - 2} items={[{I: Waves, at: wk(13, 1), anim: 'shake', color: '#3b82c4'}, {I: Wind, at: wk(13, 6), cross: true}]} />
      <Icons until={wk(13, 29) - 2} items={[{I: StickyNote, at: wk(13, 18), anim: 'tilt'}, {I: Pencil, at: wk(13, 21), anim: 'tilt'}]} />
      <Note at={wk(13, 29)} until={S(14)} words={NOTE} />
      {/* 14 — the ride, the helicopters, two days before Christmas */}
      <Icons until={wk(14, 10) - 2} items={[{I: Compass, at: wk(14, 1), anim: 'spin'}]} />
      <Icons until={S(15)} items={[{I: Calendar, at: wk(14, 30)}, {I: Gift, at: wk(14, 33), color: RED, glow: true, anim: 'pulse'}]} />
      {/* 15 — sixteen survived; a heart doctor for children */}
      <Icons until={S(16)} items={[{I: Users, at: wk(15, 0), anim: 'pulse'}, {I: HeartPulse, at: wk(15, 11), color: RED, anim: 'pulse', glow: true}]} />
      {/* 16 — CTA: Shackleton */}
      <Icons until={CTA_FROM} items={[{I: MountainSnow, at: wk(16, 3)}, {I: Users, at: wk(16, 7), anim: 'pulse'}]} />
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
      {play('music') ? <Audio src={staticFile('andes/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

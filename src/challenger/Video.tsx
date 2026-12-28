import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Ban, Building2, CircleHelp, Clock, Flame, GraduationCap, Hand, Moon, Phone, Rocket, ScrollText, Snowflake, ThumbsUp, Thermometer, Tv, Users, Wind, Wrench} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #18 · the night before Challenger (27–28 Jan 1986): the engineer who told his wife "it's going to blow up".
 * First length test at ~100 s. Master loop = "what divers found, weeks later, is harder to forget" (closes at line 10: three
 * emergency air packs switched on by hand). All drawn scenes are Blender shots from `scripts/challenger3d/film.py`; the rest are
 * real NASA photos as `scripts/alive.py` clips. The crew cabin wreck, bodies and invented last words are never shown or used;
 * the engineers and managers are faceless figures.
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
const d3 = (n: string) => `challenger/3d/${n}.mp4`;
const L3D = '3D ILLUSTRATION';
const LP = 'PHOTO: NASA, 28 JAN 1986 · PUBLIC DOMAIN';
const LPF = 'PHOTO: NASA, CHALLENGER, 1982 · PUBLIC DOMAIN';
const LPC = 'PHOTO: NASA, CREW OF STS-51-L · PUBLIC DOMAIN';

const SHOTS: Shot[] = [
  {src: d3('a-explosion'), from: 0, clip: {start: 0}, label: LP},
  {src: d3('K'), from: wk(0, 6) - 6, clip: {start: 0}, label: L3D},
  {src: d3('O'), from: S(1), clip: {start: 4}, label: L3D},
  {src: d3('U'), from: wk(1, 7) - 4, clip: {start: 0}, label: L3D},
  {src: d3('a-fog'), from: S(2), clip: {start: 0}, label: LPF},
  {src: d3('a-crew'), from: wk(2, 3) - 5, clip: {start: 0}, label: LPC},
  {src: d3('I'), from: wk(2, 14) - 5, clip: {start: 0}, label: L3D},
  {src: d3('O'), from: wk(3, 0), clip: {start: 0}, label: L3D},
  {src: d3('M1'), from: wk(4, 0), clip: {start: 0}, label: L3D},
  {src: d3('M1'), from: wk(5, 6) - 4, blur: true},
  {src: d3('M2'), from: wk(6, 2) - 4, clip: {start: 0}, label: L3D},
  {src: d3('I'), from: S(7), clip: {start: 14}, label: L3D},
  {src: d3('a-launch'), from: wk(7, 7) - 6, clip: {start: 0}, label: LP},
  {src: d3('a-launch'), from: S(8), blur: true},
  {src: d3('a-explosion'), from: wk(8, 13), clip: {start: 28, scale: 1.04}, label: LP},
  {src: d3('U'), from: S(9), clip: {start: 108}, label: L3D},
  {src: d3('a-cabin'), from: wk(9, 9) - 3, clip: {start: 0}, label: LP},
  {src: d3('P'), from: wk(10, 0), clip: {start: 0}, label: L3D},
  {src: d3('a-crew'), from: S(11), clip: {start: 0, scale: 1.06, origin: '50% 40%'}, gray: true, label: LPC},
  {src: d3('U'), from: wk(11, 9) - 5, clip: {start: 180}, label: L3D},
  {src: d3('L'), from: S(12), clip: {start: 0}, label: L3D},
  {src: d3('L'), from: S(13), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
/** Frames in each clip. A shot that would run past the end starts earlier and plays slower (never below half speed when it can). */
const CLIP_LEN: Record<string, number> = {K: 112, O: 200, I: 100, M1: 300, M2: 196, P: 330, U: 270, L: 150, 'a-explosion': 130, 'a-launch': 185, 'a-fog': 100, 'a-crew': 130, 'a-cabin': 110};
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

/** The cut from the counter to the sky: a few black frames and near silence (the one peak of the film). */
const BLACK = wk(8, 13) - 7;
const Blackout: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - BLACK;
  if (d < 0 || d > 6) return null;
  return <AbsoluteFill style={{background: '#000'}} />;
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



const CTA_FROM = S(13);

/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.85) 22%, rgba(7,8,12,0.94))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 960, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>CHALLENGER · 1986</div>
        <div style={{fontFamily: F.head, fontSize: 136, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>HE WARNED THEM.<br /><span style={{color: HI}}>THEY LAUNCHED.</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** The real liftoff photo as a print; a red marker circle is drawn round the dark smoke on the right booster. */
const SmokePrint: React.FC<{at: number; until: number; ring: number}> = ({at, until, ring}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const p = Math.min(1, Math.max(0, (frame - ring) / 12));
  const z = 1 + 0.10 * Math.min(1, (frame - at) / 90);
  return (
    <div style={{position: 'absolute', left: 50, top: 420, width: 980, height: 735, transform: `rotate(-1.5deg) scale(${e.s})`, border: '16px solid #f6efdc', boxShadow: `14px 14px 0 ${OVER}`, overflow: 'hidden', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '80% 55%'}}>
        <Img src={staticFile('challenger/photos/smoke.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <svg viewBox="0 0 800 600" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <ellipse cx={640} cy={322} rx={82} ry={118} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={640} strokeDashoffset={640 * (1 - p)} transform="rotate(-8 640 322)" />
        </svg>
      </div>
    </div>
  );
};

/** Seconds since liftoff, racing up to 73. */
const Counter: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const k = Math.min(1, (frame - at) / (until - at - 14));
  const n = Math.round(73 * (1 - (1 - k) ** 1.6));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', transform: `scale(${1 + 0.10 * k})`}}>
      <div style={{fontFamily: F.head, fontSize: 420, lineHeight: 0.9, color: k >= 1 ? RED : HI, textShadow: '0 10px 40px rgba(0,0,0,0.9)'}}>{String(n).padStart(2, '0')}</div>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: '#fff', background: RED, padding: '6px 20px', marginTop: 14}}>SECONDS AFTER LIFTOFF</div>
    </div>
  );
};

/** Three little lamps that light up with the three switches. */
const Packs: React.FC<{until: number; at: number[]}> = ({until, at}) => {
  const frame = useCurrentFrame();
  if (frame < at[0] - 20 || frame >= until) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center', gap: 34}}>
      {at.map((t, k) => {
        const on = frame >= t;
        const e = on ? 1 + 0.25 * Math.exp(-(frame - t) / 5) : 1;
        return <div key={k} style={{width: 96, height: 96, borderRadius: 48, border: `7px solid ${PAPER_T}`, background: on ? '#48e06a' : 'rgba(0,0,0,0.6)', boxShadow: on ? '0 0 50px #48e06a' : 'none', transform: `scale(${e})`}} />;
      })}
    </div>
  );
};

/** Small HUD: the series pill and the time of each beat. */
const DAY = ['27 JAN 1986 · NIGHT', 'THE BIG QUESTION', 'CAPE CANAVERAL', 'THE RUBBER SEALS', '27 JAN · 9 PM', 'YOUR GUESS', '27 JAN · 11 PM', '28 JAN · 11:38 AM', '28 JAN · 11:39 AM', 'MARCH 1986', 'INSIDE THE CABIN', 'NASA REPORT', '30 YEARS LATER', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · CHALLENGER</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = CTA_FROM + 8;
  const fol = CTA_FROM + 2;
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('challenger/cta/apollo8.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · BEHIND THE MOON</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1200, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const FLIPS = [wk(10, 1) + 6, wk(10, 7) + 6, wk(10, 25) + 12];
const SFX: Fx[] = [
  {at: 0, file: 'bt-boom', vol: 0.45, shake: 7},
  {at: 4, file: 'impact', vol: 0.3},
  {at: wk(0, 6) - 6, file: 'an-wind', vol: 0.14, until: S(1)},
  {at: wk(0, 6), file: 'st-clock', vol: 0.15, until: wk(0, 10)},
  {at: wk(0, 13), file: 'hit', vol: 0.4, shake: 3},
  {at: S(1), file: 'ht-fire', vol: 0.2, until: wk(1, 7)},
  {at: wk(1, 4), file: 'sc-squeak', vol: 0.25},
  {at: wk(1, 7) - 4, file: 'jg-plunge', vol: 0.3},
  {at: wk(1, 7), file: 'sc-bubbles', vol: 0.3, until: S(2)},
  {at: wk(1, 13), file: 'riser', vol: 0.2, until: S(2)},
  {at: S(2), file: 'an-wind', vol: 0.15, until: wk(2, 3)},
  {at: wk(2, 3), file: 'pop', vol: 0.3},
  {at: wk(2, 13), file: 'pop', vol: 0.3},
  {at: wk(2, 14), file: 'an-howl', vol: 0.18, until: S(3)},
  {at: wk(2, 18), file: 'an-ice', vol: 0.4},
  {at: S(3), file: 'ht-fire', vol: 0.25, until: wk(3, 9)},
  {at: wk(3, 0) + 14, file: 'sc-squeak', vol: 0.25},
  {at: wk(3, 9), file: 'an-wind', vol: 0.2, until: S(4)},
  {at: wk(3, 12), file: 'an-ice', vol: 0.35},
  {at: wk(3, 15), file: 'jg-icecrack', vol: 0.45, shake: 3},
  {at: wk(4, 5), file: 'az-stamp', vol: 0.45, shake: 2},
  {at: wk(4, 9), file: 'lk-static', vol: 0.14, until: S(5)},
  {at: wk(4, 11) - 3, file: 'hit', vol: 0.3},
  {at: wk(5, 2), file: 'jg-floorcreak', vol: 0.3},
  {at: wk(5, 6), file: 'bt-tick', vol: 0.25, until: wk(5, 8)},
  {at: wk(5, 8), file: 'pop', vol: 0.4},
  {at: wk(5, 13), file: 'pop', vol: 0.4},
  {at: wk(5, 17), file: 'pop', vol: 0.4},
  {at: wk(5, 21), file: 'di-tick', vol: 0.3, until: S(6)},
  {at: wk(6, 1), file: 'chime', vol: 0.4},
  {at: wk(6, 10), file: 'pop', vol: 0.3},
  {at: wk(6, 16), file: 'bt-slam', vol: 0.35, shake: 2},
  {at: S(7), file: 'an-howl', vol: 0.2, until: wk(7, 7)},
  {at: wk(7, 2), file: 'an-ice', vol: 0.35},
  {at: wk(7, 7) - 6, file: 'a8-ignite', vol: 0.4},
  {at: wk(7, 8), file: 'a8-launch', vol: 0.42, shake: 6, until: S(8)},
  {at: wk(8, 1), file: 'a8-rumble', vol: 0.3, until: wk(8, 9)},
  {at: wk(8, 4), file: 'az-pencil', vol: 0.35},
  {at: wk(8, 9), file: 'ticks-fast', vol: 0.3, until: BLACK},
  {at: wk(8, 9), file: 'riser', vol: 0.28, until: BLACK},
  {at: wk(8, 15), file: 'bm-gong', vol: 0.22},
  {at: S(9), file: 'jg-plunge', vol: 0.25},
  {at: S(9) + 6, file: 'sc-bubbles', vol: 0.3, until: wk(9, 9)},
  {at: wk(9, 0), file: 'ch-under', vol: 0.3, until: wk(9, 9)},
  {at: wk(9, 7), file: 'hit', vol: 0.4, shake: 3},
  {at: wk(9, 9), file: 'an-wind', vol: 0.18, until: S(10)},
  {at: FLIPS[0], file: 'ch-switch', vol: 0.6},
  {at: FLIPS[0], file: 'a8-beep', vol: 0.2},
  {at: FLIPS[1], file: 'ch-switch', vol: 0.6},
  {at: FLIPS[1], file: 'a8-beep', vol: 0.2},
  {at: wk(10, 11), file: 'di-heart', vol: 0.3, until: FLIPS[2]},
  {at: FLIPS[2], file: 'ch-switch', vol: 0.65},
  {at: FLIPS[2], file: 'a8-beep', vol: 0.2},
  {at: wk(11, 5), file: 'di-gong', vol: 0.2},
  {at: wk(11, 9), file: 'ch-under', vol: 0.3, until: S(12)},
  {at: S(12), file: 'st-clock', vol: 0.2, until: S(13)},
  {at: wk(12, 12), file: 'el-note', vol: 0.3},
  {at: S(13), file: 'chime', vol: 0.3},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [BLACK, FLIPS[0], S(12)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const span = (line: number, a: number, b: number, text: string): [string, number][] => text.split(' ').map((w, k) => [w, wk(line, Math.min(b, a + k))]);
const BLOW = span(0, 10, 14, '“It’s going to blow up.”');
const APRIL = span(4, 11, 19, '“When do you want me to launch, next April?”');
const HATS = span(6, 6, 16, '“Take off your engineering hat, and put on your management hat.”');
const BULLET = span(7, 16, 20, '“We just dodged a bullet.”');
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 14], [1, 11], [2, 18], [3, 15], [4, 6], [5, 15], [6, 15], [7, 20], [8, 15], [9, 8], [10, 10], [11, 5], [12, 9], [13, 0]].map(([l, k]) => wt(l, k));

export const Challenger: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: the real sky photo + HE WARNED THEM., then the kitchen the night before */}
      <Poster until={SHOTS[1].from - 2} />
      <Card at={wk(0, 10) - 2} until={S(1)} head="BOB EBELING, ENGINEER · TO HIS WIFE" words={BLOW} top={240} />
      {/* 1 — he knew the part; master loop: what the divers found */}
      <Icons until={wk(1, 7) - 6} y={1080} items={[{I: Wrench, at: wk(1, 2)}, {I: Ban, at: wk(1, 6), color: RED, anim: 'shake'}]} />
      <Big I={CircleHelp} at={wk(1, 13)} until={S(2)} y={300} size={300} />
      {/* 2 — Florida, seven people, a schoolteacher, freezing */}
      <Icons until={wk(2, 14) - 5} y={1100} items={[{I: Users, at: wk(2, 3)}, {I: GraduationCap, at: wk(2, 13), color: RED, anim: 'tilt'}]} />
      <Icons until={S(3)} y={1100} items={[{I: Moon, at: wk(2, 16)}, {I: Snowflake, at: wk(2, 18), color: '#2f6fb5', anim: 'spin'}]} />
      {/* 3 — the seals hold the fire; cold makes them stiff */}
      <Icons until={S(4)} y={240} items={[{I: Flame, at: wk(3, 4), color: RED, anim: 'flicker'}, {I: Rocket, at: wk(3, 7)}, {I: Thermometer, at: wk(3, 12), color: '#2f6fb5', anim: 'shake'}]} />
      {/* 4 — don't launch / next April? */}
      <Icons until={wk(4, 9) - 3} y={1100} items={[{I: Phone, at: wk(4, 3), anim: 'shake'}, {I: Rocket, at: wk(4, 5), cross: true}]} />
      <Card at={wk(4, 11) - 2} until={S(5)} head="A NASA MANAGER · AS TESTIFIED IN 1986" words={APRIL} top={240} />
      {/* 5–6 — the quiz (answer B) */}
      <Quiz at={wk(5, 6) - 4} until={wk(6, 2) - 4} reveal={wk(6, 1) - 4} answer={1} title="WHAT DID THE BOSSES DO?" opts={[['BACK THE ENGINEERS', wk(5, 8), ThumbsUp], ['OVERRULE THEM', wk(5, 13), Building2], ['ASK FOR ONE MORE DAY', wk(5, 17), Clock]]} />
      <Card at={wk(6, 6) - 2} until={S(7)} head="ONE BOSS TO ANOTHER · AS TESTIFIED IN 1986" words={HATS} top={210} />
      {/* 7 — ice, liftoff, relief */}
      <Icons until={wk(7, 7) - 6} y={1100} items={[{I: Snowflake, at: wk(7, 2), color: '#2f6fb5', anim: 'spin'}, {I: Wind, at: wk(7, 5)}]} />
      <Card at={wk(7, 16) - 2} until={S(8)} head="ROGER BOISJOLY, ENGINEER · AS HE RECALLED IT" words={BULLET} top={240} />
      {/* 8 — the smoke; 73 seconds; the sky */}
      <SmokePrint at={wk(8, 1) - 4} until={wk(8, 9) - 2} ring={wk(8, 4)} />
      <Counter at={wk(8, 9) - 2} until={BLACK} />
      <Icons until={S(9)} y={1100} items={[{I: Tv, at: wk(8, 17)}]} />
      {/* 9 — the divers */}
      <Big I={CircleHelp} at={wk(9, 1)} until={wk(9, 6) - 2} y={280} size={260} />
      {/* 10 — the master loop closes: three switches, by hand */}
      <Packs until={S(11)} at={FLIPS} />
      <Icons until={wk(10, 15) - 4} y={260} items={[{I: Hand, at: wk(10, 10), color: RED, anim: 'pulse'}]} />
      {/* 11 — the report */}
      <Big I={CircleHelp} at={wk(11, 14)} until={S(12)} y={300} size={280} />
      {/* 12 — thirty years */}
      <BigText at={wk(12, 11)} until={S(13)} text="30 YEARS" label="HE BLAMED HIMSELF" top={300} />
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
      {play('music') ? <Audio src={staticFile('challenger/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

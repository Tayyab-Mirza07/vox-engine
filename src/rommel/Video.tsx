import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Clock3, Hourglass, ScrollText, Sun} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #20 · Hitler forced Rommel, his most famous general, to die, then gave him a hero's funeral. Master loop = the boy who knew
 * (opens in line 1, closes in line 18). Storyboard: `docs/storyboards/rommel.md`. The Blender film (`scripts/rommel3d/film.py`) is one file on the
 * same timeline as the Short, so its cuts are the `CUT` table below. Real photos only for Hitler and Rommel (cropped: no badges); everybody in the
 * 3D scenes is faceless. The death is never shown.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
const wt = (line: number, k: number) => (timings.lines[line].sentences.flatMap((s) => s.words))[k].start;
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const cl = (x: number, a: number, b: number, u = 0, v = 1, e?: (t: number) => number) => interpolate(x, [a, Math.max(a + 0.001, b)], [u, v], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const io = Easing.bezier(0.65, 0, 0.2, 1);
const E = 4; // pictures cut 4 frames before the word (same as in film.py)
const at = (l: number, k: number) => wk(l, k) - E;

/** Every picture change (first frame), used for the soft cut whooshes. Same table as CUTS in film.py. */
const CUT = ([[0, 8], [1, 0], [1, 7], [2, 0], [2, 5], [2, 9], [3, 0], [4, 0], [4, 8], [4, 10], [5, 0], [5, 9], [6, 0], [6, 11], [7, 0], [7, 12], [7, 19], [8, 0], [8, 5], [8, 12], [9, 0], [9, 7], [10, 0], [11, 0], [11, 4], [12, 0], [12, 5], [13, 0], [13, 7], [15, 0], [15, 15], [16, 0], [16, 6], [16, 8], [16, 14], [17, 0], [18, 2], [18, 16], [19, 0], [19, 9], [20, 0]] as [number, number][]).map(([l, k]) => at(l, k));
const FILM = 'rommel/3d/film.mp4';
const BOOM = wk(4, 3) + 3;
const SHUT = wk(13, 15) + 2;
const RING = wk(14, 5);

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
      <div style={{position: 'absolute', left: -140, right: -140, top: -420, height: 1180, background: 'linear-gradient(180deg, rgba(8,9,14,0.86) 0%, rgba(8,9,14,0.86) 82%, rgba(8,9,14,0) 100%)'}} />
      <div style={{display: 'flex', position: 'relative', alignItems: 'center', gap: 18}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: RED, padding: '6px 16px'}}>YOUR GUESS · COMMENT IT</div>
      </div>
      <div style={{position: 'relative', fontFamily: F.head, fontSize: 80, lineHeight: 1.02, color: PAPER_T, marginTop: 14, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>{title}</div>
      {opts.map(([text, t, I], k) => {
        if (frame < t) return null;
        const eo = enter(frame, t, 10);
        const right = shown && k === answer;
        const wrong = shown && k !== answer;
        const draw = Math.min(1, (frame - t) / 14);
        return (
          <div key={k} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 20, marginTop: 22, background: right ? HI : PAPER_T, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`, padding: '10px 20px', transform: `scale(${eo.s * (right ? 1.04 : 1)})`, transformOrigin: '0 50%', opacity: wrong ? 0.35 : 1}}>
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

/** A big word / number with a label under it (2.5 BILLION, 3× THE LIMIT). */
const BigText: React.FC<{at: number; until: number; text: string; label: string; top?: number}> = ({at, until, text, label, top = 420}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 12);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: out, transform: `scale(${e.s})`}}>
      <div style={{fontFamily: F.head, fontSize: 250, lineHeight: 0.95, color: HI, textShadow: '0 10px 40px rgba(0,0,0,0.9)'}}>{text}</div>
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

/* ------------------------------------------------------------------ this film's own parts */
const CRED_H = 'BUNDESARCHIV 183-H1216-0500-002';
const CRED_R = 'BUNDESARCHIV 146-1977-018-13A';


/** Name plate that slides in: who is this (the figures have no faces). */
const Name: React.FC<{at: number; until: number; name: string; sub: string; top?: number; left?: number}> = ({at, until, name, sub, top = 1130, left = 70}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const p = cl(frame, at, at + 9, 0, 1, Easing.out(Easing.cubic));
  const out = cl(frame, until - 5, until, 1, 0);
  return (
    <div style={{position: 'absolute', left, top, opacity: out, clipPath: `inset(-20px ${100 - 104 * p}% -20px 0)`, transform: `translateX(${-40 * (1 - p)}px)`}}>
      <div style={{display: 'inline-block', fontFamily: F.head, fontSize: 82, lineHeight: 1.05, color: PAPER_T, background: INK, padding: '6px 24px 10px', borderLeft: `14px solid ${RED}`, whiteSpace: 'nowrap'}}>{name}</div>
      <br />
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: INK, background: PAPER_T, padding: '6px 18px', whiteSpace: 'nowrap'}}>{sub}</div>
    </div>
  );
};
/** Headline on the grid: small red kicker + one or two big lines. */
const Head: React.FC<{at: number; until: number; kick: string; lines: string[]; top?: number; left?: number; size?: number}> = ({at, until, kick, lines, top = 200, left = 80, size = 150}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const out = cl(frame, until - 5, until, 1, 0);
  return (
    <div style={{position: 'absolute', left, top, opacity: out}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px', opacity: cl(frame, at, at + 5)}}>{kick}</div>
      {lines.map((l, i) => (
        <div key={i} style={{overflow: 'hidden', height: size * 1.16}}>
          <div style={{fontFamily: F.head, fontSize: size, lineHeight: 1.12, color: i ? HI : PAPER_T, textShadow: '0 8px 30px rgba(0,0,0,0.85)', transform: `translateY(${110 * (1 - cl(frame, at + 2 + i * 3, at + 12 + i * 3, 0, 1, Easing.out(Easing.cubic)))}%)`, whiteSpace: 'nowrap'}}>{l}</div>
        </div>
      ))}
    </div>
  );
};

/** One real photo, full frame, alive. */
const Photo: React.FC<{r: [number, number]; src: string; start?: number; rate?: number; z?: [number, number]; o?: string; credit: string}> = ({r, src, start = 0, rate = 1, z = [1, 1.1], o = '50% 25%', credit}) => {
  const frame = useCurrentFrame();
  if (frame < r[0] || frame >= r[1]) return null;
  const k = cl(frame, r[0], r[1], 0, 1, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{background: '#07080c'}}>
      <Sequence from={r[0]} durationInFrames={r[1] - r[0]}>
        <OffthreadVideo src={staticFile(src)} muted startFrom={start} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z[0] + (z[1] - z[0]) * k})`, transformOrigin: o, filter: 'contrast(1.04) brightness(0.86)'}} />
      </Sequence>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 48%, rgba(5,6,10,0.86) 78%)'}} />
      <div style={{position: 'absolute', right: 40, top: 100, fontFamily: F.mono, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>{credit}</div>
    </AbsoluteFill>
  );
};

/** Frame 1: the two real faces. On "die" the light on the right-hand one goes out. */
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const end = at(0, 8);
  if (frame >= end) return null;
  const die = wk(0, 7);
  const h = cl(frame, die, die + 9, 0, 1, io);
  const z = 1 + 0.07 * (frame / end);
  const x = cl(frame, die - 1, die + 5, 0, 1, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#07080c'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1060, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('rommel/3d/a-hitler.mp4')} muted style={{position: 'absolute', left: -330, top: 60, width: 1180, transform: `scale(${z + 0.03 * h})`, transformOrigin: '50% 22%', filter: 'contrast(1.06) brightness(0.98)'}} />
      </div>
      <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1060, overflow: 'hidden', background: '#0c0c0e'}}>
        <OffthreadVideo src={staticFile('rommel/3d/a-rommel.mp4')} muted style={{position: 'absolute', left: -165, top: 70, width: 860, transform: `scale(${z})`, transformOrigin: '52% 25%', filter: `contrast(1.05) brightness(${1 - 0.66 * h}) saturate(${1 - h})`}} />
        {x > 0 ? <svg viewBox="0 0 540 800" width={540} height={800} style={{position: 'absolute', left: 0, top: 60}}><path d="M70 90 L470 680" stroke={RED} strokeWidth={30} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - x)} /><path d="M470 90 L70 680" stroke={RED} strokeWidth={30} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - cl(frame, die + 4, die + 10))} /></svg> : null}
      </div>
      <div style={{position: 'absolute', left: 535, top: 0, width: 10, height: 1000, background: RED}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 780, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.95) 18%, #07080c 30%)'}} />
      <div style={{position: 'absolute', left: 0, width: 540, top: 890, textAlign: 'center'}}><span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: INK, background: PAPER_T, padding: '6px 18px'}}>HITLER</span></div>
      <div style={{position: 'absolute', left: 540, width: 540, top: 890, textAlign: 'center'}}><span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: INK, background: PAPER_T, padding: '6px 18px'}}>ROMMEL</span></div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 985, textAlign: 'center', fontFamily: F.head, fontSize: 154, lineHeight: 1.04, color: PAPER_T, textShadow: '0 8px 30px rgba(0,0,0,0.95)', whiteSpace: 'nowrap'}}>HITLER KILLED<br /><span style={{color: HI}}>HIS OWN HERO.</span></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#fff', opacity: 0.7}}>PHOTOS: BUNDESARCHIV 183-H1216-0500-002 · 146-1977-018-13A / CC BY-SA 3.0</div>
    </AbsoluteFill>
  );
};

/** A drawn front page (no real newspaper). `strike` = frame on which the LIE stamp lands. */
const News: React.FC<{r: [number, number]; l1: string; l2: string; lie: number; stamp: string; tilt?: number}> = ({r, l1, l2, lie, stamp, tilt = -4}) => {
  const frame = useCurrentFrame();
  if (frame < r[0] || frame >= r[1]) return null;
  const d = frame - r[0];
  const k = cl(frame, r[0], r[1], 0, 1, Easing.out(Easing.quad));
  const drop = cl(d, -6, 10, 0, 1, Easing.out(Easing.cubic));
  const s = cl(frame, lie - 2, lie + 5, 0, 1, Easing.in(Easing.cubic));
  const bars = (n: number, seed: number) => Array.from({length: n}, (_, i) => <div key={i} style={{height: 11, marginTop: 13, width: `${i === n - 1 ? 55 : 88 + ((i * 37 + seed * 11) % 12)}%`, background: '#8d8470', opacity: 0.55}} />);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 40%, #3a2c1e, #0c0907 90%)', overflow: 'hidden', perspective: 1700}}>
      <div style={{position: 'absolute', left: 60, top: 180, width: 960, height: 1300, transform: `translateY(${-1500 * (1 - drop) + 30 - 60 * k}px) rotateX(${16 - 13 * k}deg) rotate(${tilt + 1.5 * k}deg) scale(${0.94 + 0.10 * k})`, transformOrigin: '50% 35%', background: 'linear-gradient(160deg, #efe6cf, #d9ccab)', boxShadow: '0 40px 90px rgba(0,0,0,0.75)', padding: '34px 44px', color: '#1a1712', filter: d < 7 ? `blur(${(7 - d) * 1.3}px)` : undefined}}>
        <div style={{textAlign: 'center', fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 900, fontSize: 64, lineHeight: 1}}>THE DAILY NEWS</div>
        <div style={{borderTop: '5px solid #1a1712', borderBottom: '2px solid #1a1712', marginTop: 14, padding: '6px 0', display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 800, fontSize: 22}}><span>GERMANY</span><span>OCTOBER 1944</span><span>ILLUSTRATION</span></div>
        <div style={{fontFamily: F.head, fontSize: 168, lineHeight: 1.02, marginTop: 20, textAlign: 'center', whiteSpace: 'nowrap'}}>{l1}<br />{l2}</div>
        <div style={{display: 'flex', gap: 30, marginTop: 24}}>
          <div style={{flex: 1}}>{bars(17, 1)}</div>
          <div style={{width: 400, height: 470, overflow: 'hidden', background: '#111', border: '4px solid #1a1712'}}><Img src={staticFile('rommel/photos/poster.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.1) sepia(0.35)'}} /></div>
          <div style={{flex: 1}}>{bars(17, 5)}</div>
        </div>
      </div>
      {s > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center', opacity: s}}><div style={{display: 'inline-block', fontFamily: F.head, fontSize: 210, lineHeight: 1.1, letterSpacing: 6, color: RED, border: `16px solid ${RED}`, padding: '0 44px', background: 'rgba(242,230,204,0.9)', transform: `rotate(-9deg) scale(${2.3 - 1.3 * s})`}}>{stamp}</div></div> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
      <div style={{position: 'absolute', right: 40, top: 100, fontFamily: F.mono, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>PHOTO: {CRED_R} / CC BY-SA 3.0</div>
    </AbsoluteFill>
  );
};

/** The list of suspects: blacked-out names roll by under a pen; the camera snaps onto the last one. */
const NAMES = [340, 420, 300, 460, 380, 280, 440, 360, 400, 320, 450];
const List: React.FC = () => {
  const frame = useCurrentFrame();
  const a = at(4, 10); const b = at(5, 0);
  if (frame < a || frame >= b) return null;
  const hit = wk(4, 21);
  const roll = cl(frame, a, hit - 4, 0, 1, Easing.inOut(Easing.quad));
  const snap = cl(frame, hit - 5, hit + 3, 0, 1, io);
  const row = 150;
  const y = 900 - roll * (NAMES.length * row + 40);
  const ring = cl(frame, hit + 2, hit + 15, 0, 1, io);
  const v = Math.abs(cl(frame + 1, hit - 5, hit + 3, 0, 1, io) - cl(frame - 1, hit - 5, hit + 3, 0, 1, io));
  return (
    <AbsoluteFill style={{background: '#1a130c', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.42 * snap}) rotate(${-3 + 2 * snap}deg)`, transformOrigin: '46% 50%', filter: v > 0.02 ? `blur(${v * 16}px)` : undefined}}>
        <div style={{position: 'absolute', left: 90, top: y - 420, width: 900, height: 2700, background: 'linear-gradient(100deg, #efe6cf, #ddd0b0)', boxShadow: '0 30px 90px rgba(0,0,0,0.7)'}}>
          <div style={{position: 'absolute', left: 70, top: 90, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 62, color: INK, borderBottom: `5px solid ${INK}`, paddingBottom: 8}}>SUSPECTS · JULY 1944</div>
        </div>
        {NAMES.map((w, i) => {
          const yy = y + i * row;
          const done = yy < 860;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: 165, top: yy, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 64, color: INK}}>{i + 1}.</div>
              <div style={{position: 'absolute', left: 290, top: yy - 4, width: w, height: 62, background: '#16130f', transform: `rotate(${(i % 3) - 1}deg)`}} />
              {done ? <svg width={80} height={70} style={{position: 'absolute', left: 800, top: yy - 6}}><path d="M10 36 L30 58 L68 8" stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" /></svg> : null}
            </React.Fragment>
          );
        })}
        <div style={{position: 'absolute', left: 165, top: y + NAMES.length * row, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 64, color: INK}}>12.</div>
        <div style={{position: 'absolute', left: 285, top: y + NAMES.length * row - 30, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 104, lineHeight: 1.1, color: INK}}>{frame >= hit - 5 ? 'ROMMEL' : ''}</div>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><ellipse cx={505} cy={y + NAMES.length * row + 22} rx={290} ry={96} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" strokeDasharray={1290} strokeDashoffset={1290 * (1 - ring)} transform={`rotate(-4 505 ${y + NAMES.length * row + 22})`} /></svg>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 42% at 50% 48%, rgba(0,0,0,0) 30%, rgba(5,4,3,0.82) 100%)'}} />
    </AbsoluteFill>
  );
};

/** KNEW / DIDN'T KNOW: one face, two halves. */
const Split: React.FC = () => {
  const frame = useCurrentFrame();
  const a = at(5, 0); const b = at(5, 9);
  if (frame < a || frame >= b) return null;
  const sway = 540 + 60 * Math.sin((frame - a) / 13) * cl(frame, a + 6, a + 24);
  const z = 1.02 + 0.06 * cl(frame, a, b);
  const t1 = wk(5, 3); const t2 = wk(5, 6);
  const face = (flt: string) => <OffthreadVideo src={staticFile('rommel/3d/a-rommel.mp4')} muted startFrom={60} style={{position: 'absolute', left: -110, top: 120, width: 1300, transform: `scale(${z})`, transformOrigin: '52% 25%', filter: flt}} />;
  return (
    <Sequence from={a} durationInFrames={b - a} layout="none">
      <AbsoluteFill style={{background: '#08080b', overflow: 'hidden'}}>
        {face('grayscale(1) contrast(1.05) brightness(0.8) sepia(1) hue-rotate(185deg) saturate(1.6)')}
        <div style={{position: 'absolute', left: 0, top: 0, width: sway, height: 1920, overflow: 'hidden'}}>{face('grayscale(1) contrast(1.05) brightness(0.8) sepia(1) hue-rotate(-38deg) saturate(3)')}</div>
        <div style={{position: 'absolute', left: sway - 5, top: 0, width: 10, height: 1920, background: PAPER_T}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 50%, rgba(5,6,10,0.9) 76%)'}} />
        <div style={{position: 'absolute', left: 50, width: 440, top: 1080, textAlign: 'center', transform: `scale(${enter(frame, t1, 11).s})`, opacity: frame >= t1 ? 1 : 0, fontFamily: F.head, fontSize: 110, lineHeight: 1, color: '#ff5a48', textShadow: '0 6px 24px #000'}}>HE KNEW?</div>
        <div style={{position: 'absolute', left: 560, width: 480, top: 1080, textAlign: 'center', transform: `scale(${enter(frame, t2, 11).s})`, opacity: frame >= t2 ? 1 : 0, fontFamily: F.head, fontSize: 110, lineHeight: 1, color: '#8fc4ff', textShadow: '0 6px 24px #000'}}>HE DIDN’T?</div>
        <div style={{position: 'absolute', right: 40, top: 100, fontFamily: F.mono, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>PHOTO: {CRED_R} / CC BY-SA 3.0</div>
      </AbsoluteFill>
    </Sequence>
  );
};

/** The choice: two cards above the two sheets on the table; the second one comes in with the camera whip. */
const Choice: React.FC = () => {
  const frame = useCurrentFrame();
  const a = at(8, 5); const b = at(8, 12); const w = wk(8, 9) - 7;
  if (frame < a || frame >= b) return null;
  const k = cl(frame, w, w + 12, 0, 1, io);
  const v = Math.abs(cl(frame + 1, w, w + 12, 0, 1, io) - cl(frame - 1, w, w + 12, 0, 1, io));
  const e = enter(frame, a + 2, 12).s;
  const card = (n: string, t1: string, t2: string, left: number, col: string, tc: string) => (
    <div style={{position: 'absolute', left, top: 0, width: 800}}>
      <div style={{background: col, border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${OVER}`, padding: '24px 40px 34px', color: tc}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 36, letterSpacing: 5}}>{n}</div>
        <div style={{fontFamily: F.head, fontSize: 200, lineHeight: 1.05}}>{t1}</div>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 56}}>{t2}</div>
      </div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 140, top: 250, width: 800, transform: `scale(${e})`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="chw" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${(v * 170).toFixed(1)} 0`} /></filter></svg>
      <div style={{position: 'relative', transform: `translateX(${-1120 * k}px)`, filter: v > 0.01 ? 'url(#chw)' : undefined}}>
        {card('CHOICE 1', 'A TRIAL', 'for treason', 0, PAPER_T, INK)}
        {card('CHOICE 2', 'POISON', 'today', 1120, '#17130f', '#ff5a48')}
      </div>
    </div>
  );
};

/** Typewriter macro: the false cause of death, letter by letter. */
const TYPED = 'HEART ATTACK';
const TY0 = wk(15, 12) - 2; const TY1 = wk(15, 14) + 3;
const Typer: React.FC = () => {
  const frame = useCurrentFrame();
  const a = at(15, 0); const b = at(15, 15);
  if (frame < a || frame >= b) return null;
  const t0 = TY0; const t1 = TY1;
  const n = Math.max(0, Math.min(TYPED.length, Math.floor(cl(frame, t0, t1, 0, TYPED.length + 0.999))));
  const per = (t1 - t0) / TYPED.length;
  const ph = n > 0 && n <= TYPED.length && frame < t1 + 2 ? Math.exp(-(((frame - t0) % per) / per) * 3) : 0;
  const z = 1 + 0.10 * cl(frame, a, b);
  const x = 200 - n * 18; const tip = 288 - n * 18 + n * 72;
  const line = (w: number, top: number) => <div style={{position: 'absolute', left: 90, top, width: w, height: 16, background: '#3a352c', opacity: 0.4}} />;
  return (
    <AbsoluteFill style={{background: '#0c0d10', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z}) translateY(${ph * 5}px)`, transformOrigin: '50% 48%'}}>
        <div style={{position: 'absolute', left: x - 120, top: -40, width: 1500, height: 1130, background: 'linear-gradient(170deg, #cfc4a6, #efe5cc 65%)'}}>
          <div style={{position: 'absolute', left: 190, top: 190, fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: RED}}>MEDICAL REPORT · ILLUSTRATION</div>
          <div style={{position: 'absolute', left: 100, top: 300}}>{line(760, 0)}{line(900, 46)}{line(620, 92)}</div>
          <div style={{position: 'absolute', left: 190, top: 560, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 64, color: '#2a2620'}}>Cause of death:</div>
          <div style={{position: 'absolute', left: 190, top: 700, fontFamily: '"Special Elite", "Courier New", monospace', fontSize: 120, lineHeight: 1, color: '#17130f', whiteSpace: 'pre', letterSpacing: 2}}>{TYPED.slice(0, n)}{Math.floor(frame / 8) % 2 || n < TYPED.length ? '|' : ''}</div>
        </div>
        <div style={{position: 'absolute', left: -60, right: -60, top: 1010, height: 130, background: 'linear-gradient(#4a4d55, #0e0f12 30%, #1d1f24 70%, #08090b)', boxShadow: '0 -14px 40px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: 90, top: 1030, width: 900, height: 12, background: '#b9bcc4', opacity: 0.8}} />
        <svg width={1080} height={700} style={{position: 'absolute', left: 0, top: 1060}}>
          {Array.from({length: 23}, (_, i) => { const u = (i - 11) / 11; const on = n > 0 && i === (n * 7) % 23; const tx = on ? tip + (540 + u * 500 - tip) * (1 - ph) : 540 + u * 500; const ty = on ? 250 + 130 * Math.abs(u) - 430 * ph : 250 + 130 * Math.abs(u); return <g key={i}><line x1={540 + u * 330} y1={640} x2={tx} y2={ty} stroke={on ? '#d8dbe2' : '#8a8e98'} strokeWidth={9} /><rect x={tx - 13} y={ty - 24} width={26} height={34} rx={4} fill={on ? '#eceef2' : '#9a9ea8'} /></g>; })}
        </svg>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

/** The lie is torn in two. */
const Torn: React.FC = () => {
  const frame = useCurrentFrame();
  const a = at(18, 16) + 4; const b = at(19, 0); const rip = wk(18, 20) - 2;
  if (frame < a || frame >= b) return null;
  const k = cl(frame, rip, rip + 26, 0, 1, Easing.out(Easing.quad));
  const e = enter(frame, a, 12).s;
  const half = (left: boolean) => (
    <div style={{position: 'absolute', inset: 0, clipPath: left ? 'polygon(0 0, 52% 0, 47% 22%, 54% 45%, 48% 68%, 53% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 53% 100%, 48% 68%, 54% 45%, 47% 22%)', transform: `translate(${(left ? -1 : 1) * 210 * k}px, ${760 * k * k}px) rotate(${(left ? -1 : 1) * 26 * k}deg)`, opacity: 1 - cl(k, 0.75, 1)}}>
      <div style={{position: 'absolute', inset: 0, background: '#efe5cc', border: `8px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: RED}}>THE OFFICIAL STORY</div>
        <div style={{fontFamily: F.head, fontSize: 140, lineHeight: 1.1, color: INK, whiteSpace: 'nowrap'}}>WAR WOUNDS</div>
      </div>
    </div>
  );
  return <div style={{position: 'absolute', left: 130, top: 260, width: 820, height: 290, transform: `scale(${e}) rotate(-2deg)`}}>{half(true)}{half(false)}</div>;
};

/** Three sons on a balcony: a name over each head. */
const Sons: React.FC = () => {
  const frame = useCurrentFrame();
  const until = at(20, 0);
  const tag = (t: number, x: number, y: number, n: string, c: string) => frame < t || frame >= until ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${enter(frame, t, 11).s})`, fontFamily: F.head, fontSize: 62, lineHeight: 1.1, color: '#fff', background: c, border: `6px solid ${INK}`, padding: '4px 20px 8px', whiteSpace: 'nowrap', boxShadow: `7px 7px 0 ${OVER}`}}>{n}</div>
  );
  return <>{tag(wk(19, 12) - 2, 540, 520, 'ROMMEL', INK)}{tag(wk(19, 17) - 2, 215, 640, 'PATTON', RED)}{tag(wk(19, 19) - 2, 830, 640, 'MONTGOMERY', RED)}</>;
};

/** Small HUD: the series pill and the date of each beat. */
const DAY = ['14 OCT 1944', 'THE BIG LIE', 'WHO WAS HE?', 'WHY?', '20 JULY 1944', 'DID HE KNOW?', 'AUTUMN 1944', '14 OCT 1944', '14 OCT 1944', '14 OCT 1944', 'YOUR GUESS', '14 OCT 1944', '14 OCT 1944', '14 OCT 1944', '14 OCT 1944', 'THE COVER-UP', '18 OCT 1944', '18 OCT 1944', 'APRIL 1945', 'YEARS LATER', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · ROMMEL</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T, textShadow: '0 2px 8px #000'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};
/** The film parts are drawings: say so. */
const NOT3D: [number, number][] = [[0, at(0, 8)], [at(1, 0), at(1, 7)], [at(2, 0), at(2, 5)], [at(2, 9), at(4, 0)], [at(4, 10), at(5, 9)], [at(15, 0), at(16, 0)], [at(20, 0), END]];
const Label3D: React.FC = () => {
  const frame = useCurrentFrame();
  if (NOT3D.some(([a, b]) => frame >= a && frame < b)) return null;
  const crowd = frame >= at(6, 0) && frame < at(6, 11);
  return <div style={{position: 'absolute', right: 40, top: 100, fontFamily: F.mono, fontWeight: 800, fontSize: crowd ? 17 : 20, letterSpacing: crowd ? 1 : 2, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.5)', padding: '4px 10px'}}>{crowd ? `3D ILLUSTRATION · PHOTO: ${CRED_R} / CC BY-SA 3.0` : '3D ILLUSTRATION'}</div>;
};

const CTA_FROM = at(20, 0);
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CTA_FROM) return null;
  const w = wk(20, 6) - 2;
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Sequence from={CTA_FROM} durationInFrames={END - CTA_FROM} layout="none">
        <OffthreadVideo src={staticFile(FILM)} muted startFrom={at(17, 0) + 20} playbackRate={0.4} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(0.55)', transform: 'scale(1.1)'}} />
      </Sequence>
      {frame < w ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 470, textAlign: 'center', fontFamily: F.head, fontSize: 150, lineHeight: 1.1, color: PAPER_T, textShadow: '0 8px 30px #000'}}>
          <div style={{transform: `scale(${enter(frame, wk(20, 1), 12).s})`, opacity: frame >= wk(20, 1) ? 1 : 0}}>EVERY STORY</div>
          <div style={{transform: `scale(${enter(frame, wk(20, 4), 12).s})`, opacity: frame >= wk(20, 4) ? 1 : 0, color: HI}}>IS TRUE.</div>
        </div>
      ) : (
        <div style={{position: 'absolute', left: 250, top: 270, width: 580, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('rommel/cta/bunker.jpg')} style={{width: '100%', height: 800, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: PAPER_T, background: RED, padding: '6px 16px', whiteSpace: 'nowrap'}}>WATCH NEXT · STALIN KNEW</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 540, top: 1200, transform: `translate(-50%, 0) scale(${enter(frame, CTA_FROM + 2).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ sound */
type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const steps = (a: number, b: number, n: number, file: string, vol: number): Fx[] => Array.from({length: n}, (_, i) => ({at: Math.round(a + ((b - a) * i) / n), file, vol: vol * (i % 2 ? 0.85 : 1)}));
const SFX: Fx[] = [
  {at: 0, file: 'bt-boom', vol: 0.5, shake: 7}, {at: 2, file: 'impact', vol: 0.35}, {at: wk(0, 7) - 1, file: 'az-stamp', vol: 0.55, shake: 6}, {at: wk(0, 7) + 4, file: 'swipe', vol: 0.35},
  {at: at(0, 8) - 6, file: 'whoosh', vol: 0.5}, {at: wk(0, 12), file: 'lc-timpani', vol: 0.4}, {at: wk(0, 13) + 6, file: 'an-wind', vol: 0.1, until: at(1, 0)},
  {at: at(1, 0), file: 'bk-paper', vol: 0.5}, {at: wk(1, 6), file: 'az-stamp', vol: 0.65, shake: 6}, {at: at(1, 7), file: 'an-wind', vol: 0.12, until: at(2, 0)}, {at: at(1, 7) + 6, file: 'rm-car', vol: 0.3, until: at(1, 7) + 84}, {at: wk(1, 17) - 3, file: 'hit', vol: 0.3},
  {at: wk(2, 3) - 2, file: 'hit', vol: 0.4, shake: 3}, {at: at(2, 5), file: 'rm-tank', vol: 0.4, until: at(2, 9)}, {at: wk(2, 6), file: 'impact', vol: 0.3}, {at: wk(2, 11), file: 'ht-type', vol: 0.3, until: wk(2, 15) + 10},
  {at: at(3, 0), file: 'heartbeat', vol: 0.3, until: at(4, 0)}, {at: wk(3, 6) - 20, file: 'riser', vol: 0.2},
  {at: at(4, 0), file: 'ht-murmur', vol: 0.25, until: BOOM}, {at: at(4, 0), file: 'di-tick', vol: 0.4, until: BOOM}, {at: BOOM - 1, file: 'bt-grenade', vol: 0.7, shake: 14}, {at: BOOM, file: 'bt-blast', vol: 0.75}, {at: BOOM + 14, file: 'bk-pebbles', vol: 0.35}, {at: BOOM + 20, file: 'ht-fire', vol: 0.2, until: at(4, 10)},
  {at: at(4, 10), file: 'az-page', vol: 0.35}, {at: at(4, 10) + 14, file: 'bk-write', vol: 0.4, until: wk(4, 21) - 5}, {at: wk(4, 21) - 5, file: 'whoosh', vol: 0.5}, {at: wk(4, 21) + 1, file: 'hit', vol: 0.55, shake: 7}, {at: wk(4, 21) + 3, file: 'bk-write', vol: 0.45, until: at(5, 0)},
  {at: wk(5, 3), file: 'pop', vol: 0.35}, {at: wk(5, 6), file: 'pop', vol: 0.35}, {at: wk(5, 11) + 2, file: 'ch-switch', vol: 0.7}, {at: wk(5, 11) + 4, file: 'm2-low', vol: 0.4},
  {at: at(6, 0), file: 'lc-cheer', vol: 0.45, until: wk(6, 7) + 10}, {at: wk(6, 5), file: 'lc-applause', vol: 0.3, until: wk(6, 7) + 16}, {at: wk(6, 16) - 2, file: 'hit', vol: 0.25},
  {at: at(7, 0), file: 'an-wind', vol: 0.14, until: at(8, 0)}, {at: at(7, 12) - 14, file: 'rm-car', vol: 0.5, until: at(7, 12) + 62}, {at: at(7, 12) + 56, file: 'rm-brake', vol: 0.3}, {at: at(7, 19) - 6, file: 'ct-cardoor', vol: 0.6}, {at: at(7, 19) + 1, file: 'sc-step', vol: 0.5}, {at: at(7, 19) + 10, file: 'ct-cardoor', vol: 0.5}, {at: at(7, 19) + 14, file: 'sc-step', vol: 0.5}, {at: at(7, 19) + 22, file: 'lc-timpani', vol: 0.4},
  {at: at(8, 0), file: 'la-buzz', vol: 0.10, until: at(8, 5)}, {at: wk(8, 6) - 2, file: 'bk-paper', vol: 0.4}, {at: wk(8, 9) - 7, file: 'whoosh', vol: 0.5}, {at: wk(8, 10) - 1, file: 'hit', vol: 0.5, shake: 5}, {at: wk(8, 10) + 4, file: 'm2-low', vol: 0.35}, {at: at(8, 12), file: 'an-wind', vol: 0.12, until: at(9, 0)},
  ...steps(at(9, 0) + 9, at(9, 7), 4, 'jg-floorcreak', 0.35), {at: at(9, 7), file: 'st-clock', vol: 0.3}, {at: at(9, 7) + 30, file: 'st-clock', vol: 0.3}, {at: at(9, 7) + 60, file: 'st-clock', vol: 0.3}, {at: wk(9, 17), file: 'heartbeat', vol: 0.25, until: at(10, 0)},
  {at: at(10, 0) + 2, file: 'swipe', vol: 0.35}, {at: wk(10, 4) - 2, file: 'pop', vol: 0.45}, {at: wk(10, 7) - 2, file: 'pop', vol: 0.45}, {at: wk(10, 10) - 2, file: 'pop', vol: 0.45}, {at: wk(10, 12) + 8, file: 'di-tick', vol: 0.5, until: wk(11, 0) - 4},
  {at: wk(11, 1) - 3, file: 'chime', vol: 0.45}, {at: wk(11, 2) - 8, file: 'whoosh', vol: 0.45}, {at: wk(11, 2) + 1, file: 'hit', vol: 0.5, shake: 5}, {at: wk(11, 2) + 3, file: 'ticks-fast', vol: 0.3, until: at(11, 4)}, {at: at(11, 4), file: 'an-wind', vol: 0.14, until: at(12, 0)}, {at: wk(11, 8) - 1, file: 'm2-low', vol: 0.4},
  {at: at(12, 0), file: 'ht-murmur', vol: 0.12, until: at(12, 5)}, {at: at(12, 0) + 14, file: 'st-creak', vol: 0.25}, {at: wk(12, 11), file: 'm2-low', vol: 0.3}, {at: wk(12, 15) - 1, file: 'st-shut', vol: 0.3},
  {at: wk(13, 1) + 6, file: 'sc-metal', vol: 0.2}, {at: wk(13, 2), file: 'ct-rustle', vol: 0.55}, {at: wk(13, 5), file: 'ct-rustle', vol: 0.4}, ...steps(at(13, 7) + 4, at(13, 13), 4, 'sc-step', 0.4), {at: at(13, 7), file: 'an-wind', vol: 0.16, until: at(14, 0)},
  {at: SHUT - 2, file: 'ct-cardoor', vol: 1, shake: 5}, {at: SHUT - 1, file: 'bk-slam', vol: 0.7}, {at: SHUT + 12, file: 'rm-away', vol: 0.55, until: at(14, 0) + 20},
  {at: RING - 4, file: 'la-ring', vol: 0.8, until: RING + 24}, {at: RING + 30, file: 'la-ring', vol: 0.55, until: RING + 46}, {at: at(14, 7) + 2, file: 'jg-plank', vol: 0.35}, {at: at(14, 7) + 20, file: 'st-creak', vol: 0.12}, {at: wk(14, 11) - 1, file: 'lc-timpani', vol: 0.5},
  ...Array.from({length: TYPED.length}, (_, i): Fx => ({at: Math.round(TY0 + ((TY1 - TY0) * (i + 1)) / (TYPED.length + 1)), file: 'cb-tick', vol: 0.75})), {at: TY1 + 2, file: 'bk-ring', vol: 0.35}, {at: at(15, 15), file: 'bk-paper', vol: 0.5}, {at: wk(15, 23) + 8, file: 'az-stamp', vol: 0.7, shake: 6},
  {at: at(16, 0), file: 'rm-drum', vol: 0.45, until: at(16, 8)}, {at: at(16, 0), file: 'an-wind', vol: 0.12, until: at(18, 2)}, {at: at(16, 6), file: 'ht-fire', vol: 0.2, until: at(16, 8)}, {at: wk(16, 11) - 1, file: 'hit', vol: 0.3}, {at: at(16, 14), file: 'lk-static', vol: 0.05, until: at(17, 0)}, {at: wk(16, 22) + 2, file: 'lc-timpani', vol: 0.35},
  {at: at(17, 0), file: 'ku-heart', vol: 0.35, until: at(17, 0) + 100}, {at: wk(18, 1), file: 'chime', vol: 0.3}, {at: at(18, 2), file: 'la-buzz', vol: 0.08, until: at(18, 16)}, {at: wk(18, 12), file: 'bk-gate', vol: 0.25}, {at: at(18, 16), file: 'bk-write', vol: 0.45, until: wk(18, 20) - 3}, {at: wk(18, 20) - 2, file: 'np-rip', vol: 0.65, shake: 4},
  {at: at(19, 0), file: 'bm-birds', vol: 0.3, until: at(20, 0)}, {at: wk(19, 6) - 2, file: 'chime', vol: 0.3}, {at: wk(19, 12) - 2, file: 'pop', vol: 0.3}, {at: wk(19, 17) - 2, file: 'pop', vol: 0.35}, {at: wk(19, 19) - 2, file: 'pop', vol: 0.35},
  {at: S(20), file: 'pop', vol: 0.3}, {at: wk(20, 6), file: 'swipe', vol: 0.3}, {at: wk(20, 12) - 1, file: 'hit', vol: 0.35}, {at: wk(20, 15) + 8, file: 'bk-slam', vol: 0.5},
];
const SHAKES = SFX.filter((x) => x.shake);
const MIXER = createMix(T.lines, END, {dips: [BOOM, wk(4, 21), wk(11, 1), SHUT, wk(15, 23) + 8, wk(18, 20)], musicGain: 0.8, musicUnderVoice: 0.65, intensity: (x) => (x > SHUT - 10 && x < S(14) + 10 ? 0.25 : 1)});
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 7], [0, 13], [1, 6], [1, 18], [2, 7], [2, 14], [3, 6], [4, 3], [4, 21], [5, 5], [6, 6], [6, 15], [7, 11], [7, 20], [8, 6], [8, 10], [8, 20], [9, 6], [9, 12], [10, 1], [11, 2], [11, 8], [12, 4], [12, 11], [13, 6], [13, 15], [14, 5], [14, 11], [15, 13], [15, 22], [16, 5], [16, 11], [16, 18], [17, 12], [18, 12], [18, 20], [19, 6], [19, 12], [20, 5], [20, 15]].map(([l, k]) => wt(l, k));
const q = (l: number, k: number, words: string[]): [string, number][] => words.map((w, i) => [w, wk(l, k + i)]);

export const Rommel: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const pic = stem === 'all';
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const cr = `PHOTO: ${CRED_R} / CC BY-SA 3.0`;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <IconCss />
      {pic ? (
        <Camera>
          <OffthreadVideo src={staticFile(FILM)} muted style={{width: '100%', height: '100%'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.5) 100%)'}} />
          <Hook />
          <News r={[at(1, 0), at(1, 7)]} l1="ROMMEL" l2="IS DEAD" lie={wk(1, 6)} stamp="A LIE" />
          <Photo r={[at(2, 0), at(2, 5)]} src="rommel/3d/a-rommel.mp4" z={[1, 1.14]} o="52% 24%" credit={cr} />
          <Photo r={[at(2, 9), at(3, 0)]} src="rommel/3d/a-rommel.mp4" start={110} z={[1.3, 1.16]} o="52% 20%" credit={cr} />
          <Photo r={[at(3, 0), at(4, 0)]} src="rommel/3d/a-rommel.mp4" start={190} z={[1.5, 2.3]} o="46% 24.5%" credit={cr} />
          <List />
          <Split />
          <Typer />
          <News r={[at(15, 15), at(16, 0)]} l1="DIED OF" l2="WAR WOUNDS" lie={wk(15, 23) + 8} stamp="LIE" tilt={3} />
        </Camera>
      ) : null}
      <Grade />

      <Head at={at(0, 8) + 5} until={at(1, 0)} kick="FOUR DAYS LATER" lines={['A HERO’S', 'FUNERAL']} size={170} />
      <Head at={wk(1, 15) - 6} until={at(2, 0)} kick="HE KNEW THE TRUTH" lines={['AGE 15']} size={210} />
      <Name at={wk(2, 3) - 2} until={at(2, 5)} name="ERWIN ROMMEL" sub="GERMANY’S MOST FAMOUS GENERAL" top={1100} />
      <Head at={at(2, 5) + 2} until={at(2, 9)} kick="NORTH AFRICA" lines={['THE', 'DESERT FOX']} size={170} />
      <Card at={at(2, 9) + 2} until={at(3, 0)} head="CHURCHILL · JANUARY 1942" words={q(2, 13, ['“…a', 'great', 'general.”'])} top={1000} />
      <BigText at={wk(3, 1) - 2} until={at(4, 0)} text="WHY?" label="THE BIG QUESTION" top={900} />
      <Head at={at(4, 0) + 2} until={BOOM - 2} kick="HITLER’S HEADQUARTERS" lines={['20 JULY', '1944']} size={170} />
      <Name at={wk(4, 9) - 2} until={at(4, 10)} name="HE SURVIVES" sub="THE BOMB PLOT FAILS" top={1080} />
      <Head at={wk(6, 4) - 2} until={at(6, 11)} kick="THE PROBLEM" lines={['A NATIONAL', 'HERO']} size={160} />
      <Head at={wk(6, 14) - 2} until={at(7, 0)} kick="THE PLAN" lines={['QUIETER']} size={200} />
      <Head at={at(7, 0) + 2} until={wk(7, 6)} kick="ROMMEL’S HOME · SOUTH GERMANY" lines={['14 OCTOBER']} size={170} />
      <Head at={at(7, 12) + 2} until={at(7, 19)} kick="A DARK CAR" lines={['12:00 NOON']} size={170} />
      <Name at={at(7, 19) + 20} until={at(8, 0)} name="TWO GENERALS" sub="SENT BY HITLER" top={1100} />
      <Choice />
      <Head at={wk(8, 16) - 2} until={at(9, 0)} kick="IF HE TAKES THE POISON" lines={['HIS FAMILY', 'LIVES']} size={160} />
      <Name at={wk(9, 11) - 2} until={at(10, 0)} name="MANFRED" sub="HIS SON · 15 YEARS OLD" top={1100} />
      <Quiz at={at(10, 0) + 2} until={wk(11, 2) - 6} reveal={wk(11, 1) - 4} answer={2} title="HOW LONG DID HE HAVE?" opts={[['ONE DAY', wk(10, 4) - 2, Sun], ['ONE HOUR', wk(10, 7) - 2, Clock3], ['15 MINUTES', wk(10, 10) - 2, Hourglass]]} />
      <BigText at={wk(11, 2) + 3} until={at(11, 4)} text="15" label="MINUTES LEFT" top={170} />
      <Name at={wk(11, 7) - 4} until={at(12, 0)} name="SURROUNDED" sub="NO WAY OUT OF THE HOUSE" top={1100} />
      <Head at={wk(12, 2) - 2} until={at(12, 5)} kick="AND THERE IS" lines={['ONE MORE', 'CONDITION']} size={160} />
      <Head at={wk(12, 10) - 4} until={at(13, 0)} kick="THE PRICE" lines={['SILENCE']} size={210} />
      <Name at={wk(13, 4) - 2} until={at(13, 7)} name="AFRICA JACKET" sub="HE PUTS IT ON ONE LAST TIME" top={1120} />
      <Head at={at(14, 0) + 2} until={RING - 2} kick="14 OCTOBER 1944" lines={['20 MINUTES', 'LATER']} size={160} />
      <Head at={at(16, 0) + 2} until={at(16, 6)} kick="18 OCTOBER 1944 · ULM" lines={['STATE', 'FUNERAL']} size={170} />
      <Name at={at(16, 8) + 6} until={at(16, 14)} name="FROM HITLER" sub="FOR THE MAN HE KILLED" top={1100} />
      <Card at={wk(16, 16)} until={at(17, 0)} head="THE FUNERAL SPEECH" words={q(16, 17, ['“His', 'heart', 'belonged', 'to', 'the', 'Führer.”'])} top={1010} />
      <Head at={wk(17, 10) - 2} until={wk(18, 0) - 4} kick="HE KNEW EVERYTHING" lines={['SILENT']} size={220} />
      <Head at={wk(18, 2) + 2} until={at(18, 16)} kick="SIX MONTHS LATER" lines={['PRISONER', 'OF THE ALLIES']} size={140} />
      <Torn />
      <Name at={wk(19, 4) - 2} until={at(19, 9)} name="MANFRED ROMMEL" sub="MAYOR OF STUTTGART · 1974–1996" top={300} />
      <Head at={wk(19, 11) - 2} until={at(20, 0)} kick="THE SONS OF ENEMIES" lines={['FRIENDS']} size={190} />
      <Sons />
      <Ending />

      <Label3D />
      <HudLayer />
      <CaptionBar lines={T.lines} keys={KEYS} />
      <ProgressBar total={END} color={RED} />
      {play('voice') ? T.lines.map((line) => <Sequence key={line.index} from={f(line.start)}><Audio src={staticFile(line.file)} /></Sequence>) : null}
      {play('fx') ? CUT.map((c, i) => <Sequence key={`cut${i}`} from={Math.max(0, c - 6)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.12, c - 6 + fr)} /></Sequence>) : null}
      {play('fx') ? SFX.map((x, k) => <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}><Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} /></Sequence>) : null}
      {play('music') ? <Audio src={staticFile('rommel/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

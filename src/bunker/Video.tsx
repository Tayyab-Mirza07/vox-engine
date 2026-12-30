import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {CircleHelp, Dog, Lock, ScrollText, Shield} from 'lucide-react';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import countries50 from 'world-atlas/countries-50m.json';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * FINAL HOURS #19 · Stalin had proof that Hitler was dead, and hid it. Master loop = "why hide it?" (opens at line 0, closes at
 * line 13); the thread is one small box and one woman, Käthe Heusermann. The Blender film (`scripts/bunker3d/film.py`) is one
 * file on the same timeline as the Short, so its cuts are the `CUT` table below. Real photos only for Hitler and Stalin; everybody
 * in the 3D scenes is faceless. No deaths, no remains, no party symbols.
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

/** Every picture change (first frame), used for the soft cut whooshes. */
const CUT = [at(1, 0), at(1, 7), at(2, 0), at(2, 3), at(2, 13), at(3, 0), at(3, 7), at(4, 0), at(5, 0), at(6, 2), at(7, 0), at(8, 0), at(8, 10), at(9, 0), at(9, 13), at(9, 18), at(10, 5), at(11, 0), at(11, 9), at(11, 14), at(12, 0), at(12, 3), at(12, 10), at(13, 0), at(13, 8), at(14, 0), at(14, 5), at(14, 20), at(15, 0), at(15, 8), at(15, 17), at(16, 0)];
const FILM = 'bunker/3d/film.mp4';
/** A dark blurred piece of the film as a calm background. */
const Back: React.FC<{r: [number, number]; from: number; rate?: number; dim?: number}> = ({r, from, rate = 0.5, dim = 0.42}) => {
  const frame = useCurrentFrame();
  if (frame < r[0] || frame >= r[1]) return null;
  return (
    <Sequence from={r[0]} durationInFrames={r[1] - r[0]}>
      <OffthreadVideo src={staticFile(FILM)} muted startFrom={from} playbackRate={rate} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `blur(16px) brightness(${dim})`, transform: 'scale(1.1)'}} />
    </Sequence>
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

/** Frame 1: the two real faces side by side. Then a black strip and a stamp hide the right-hand one: "he hid it". */
const HID = wk(0, 7);
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= at(1, 0)) return null;
  const h = cl(frame, HID + 6, HID + 20, 0, 1, io);
  const z = 1 + 0.05 * (frame / 160);
  const hit = wk(0, 9);
  const k = cl(frame, hit - 1, hit + 6, 0, 1, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#07080c'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1060, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('bunker/3d/a-stalin.mp4')} muted style={{position: 'absolute', left: -410, top: 90, width: 1120, transform: `scale(${z + 0.05 * h})`, transformOrigin: '54% 24%', filter: 'contrast(1.05) brightness(0.86)'}} />
      </div>
      <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1060, overflow: 'hidden', background: '#0c0c0e'}}>
        <OffthreadVideo src={staticFile('bunker/3d/a-hitler.mp4')} muted style={{position: 'absolute', left: -330, top: 60, width: 1180, transform: `scale(${z})`, transformOrigin: '50% 22%', filter: `contrast(1.05) brightness(${1 - 0.72 * h})`}} />
        <div style={{position: 'absolute', left: 0, top: 385, height: 140, width: `${100 * h}%`, background: '#050506'}} />
      </div>
      <div style={{position: 'absolute', left: 535, top: 0, width: 10, height: 1000, background: RED}} />
      {k > 0 ? <div style={{position: 'absolute', left: 540, width: 540, top: 640, textAlign: 'center', opacity: k}}><div style={{display: 'inline-block', fontFamily: F.head, fontSize: 104, letterSpacing: 4, color: RED, border: `10px solid ${RED}`, padding: '0 22px', background: 'rgba(242,230,204,0.92)', transform: `rotate(-7deg) scale(${2.1 - 1.1 * k})`}}>HIDDEN</div></div> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 800, bottom: 0, background: 'linear-gradient(rgba(7,8,12,0), rgba(7,8,12,0.95) 18%, #07080c 30%)'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 985, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>HITLER’S DEATH · 1945</div>
        <div style={{fontFamily: F.head, fontSize: 158, lineHeight: 1.0, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>STALIN KNEW.<br /><span style={{color: HI}}>HE HID IT.</span></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#fff', opacity: 0.7}}>PHOTOS: U.S. ARMY SIGNAL CORPS / LOC · BUNDESARCHIV 183-H1216-0500-002, CC BY-SA 3.0</div>
    </AbsoluteFill>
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

/* ---- the dental chart: two rows of teeth drawn tooth by tooth; the gold ones are the bridges (a drawing, not a medical record) */
type Tooth = {x: number; y: number; a: number; w: number; h: number; gold: boolean};
/** angles that share the arch evenly, so neighbouring teeth touch but never overlap */
const ARCH = (() => { const N = 400; const pos = (t: number) => [410 * Math.sin(t), 350 * Math.cos(t)]; const d = [0]; const th = (k: number) => -1.42 + (2.84 * k) / N; for (let k = 1; k <= N; k++) { const a = pos(th(k - 1)); const b = pos(th(k)); d.push(d[k - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } return Array.from({length: 14}, (_, i) => th(d.findIndex((x) => x >= (d[N] * i) / 13 - 1e-6))); })();
const TEETH: Tooth[] = [0, 1].flatMap((row) => Array.from({length: 14}, (_, i) => {
  const u = (i - 6.5) / 6.5;
  const th = ARCH[i];
  const s = row ? -1 : 1;
  const big = Math.abs(u) > 0.5;
  return {x: 400 * Math.sin(th), y: s * (-62 - 325 * Math.cos(th)), a: (s * Math.atan2(325 * Math.sin(th), 400 * Math.cos(th)) * 180) / Math.PI, w: big ? 74 : 66, h: big ? 74 : 86, gold: row === 0 ? i >= 8 && i <= 11 : (i >= 1 && i <= 3) || (i >= 10 && i <= 12)};
}));
const Chart: React.FC<{r: [number, number]; draw: [number, number]; gold: [number, number]; check?: number}> = ({r, draw, gold, check}) => {
  const frame = useCurrentFrame();
  if (frame < r[0] || frame >= r[1]) return null;
  const e = enter(frame, r[0], 14);
  const z = 1 + 0.05 * cl(frame, r[0], r[1]);
  let g = 0;
  return (
    <div style={{position: 'absolute', left: 80, top: 290, width: 920, height: 1000, transform: `rotate(-1.2deg) scale(${(0.9 + 0.1 * e.s) * z})`, background: '#efe5cd', boxShadow: `16px 18px 0 ${OVER}`}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: check ? '#fff' : INK, background: check ? RED : 'transparent', padding: check ? '4px 14px' : 0}}>{check ? 'MEMORY = THE BOX' : 'DRAWN FROM MEMORY'}</div>
      <svg viewBox="-460 -450 920 900" width={920} height={900} style={{position: 'absolute', left: 0, top: 80}}>
        {TEETH.map((t, i) => {
          const p = cl(frame, draw[0] + ((draw[1] - draw[0]) * i) / 30, draw[0] + ((draw[1] - draw[0]) * (i + 2.4)) / 30);
          const gi = t.gold ? g++ : 0;
          const q = t.gold ? cl(frame, gold[0] + ((gold[1] - gold[0]) * gi) / 11, gold[0] + ((gold[1] - gold[0]) * (gi + 1)) / 11) : 0;
          const ck = check && t.gold ? cl(frame, check + gi * 1.6, check + gi * 1.6 + 5, 0, 1, Easing.out(Easing.back(2))) : 0;
          return (
            <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.a})`}>
              <rect x={-t.w / 2} y={-t.h / 2} width={t.w} height={t.h} rx={24} fill={t.gold ? '#e0a52c' : '#fff'} fillOpacity={t.gold ? q : 0.55 * p} stroke={INK} strokeWidth={6} strokeDasharray={320} strokeDashoffset={320 * (1 - p)} strokeLinecap="round" />
              {ck > 0 ? <path d="M-20 2 L-5 18 L24 -18" transform={`rotate(${-t.a}) scale(${ck * 1.5})`} fill="none" stroke={RED} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /> : null}
            </g>
          );
        })}
        <text x={0} y={-8} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} letterSpacing={3} fill={INK} opacity={cl(frame, gold[0], gold[0] + 8)}>GOLD BRIDGES</text>
        <text x={0} y={32} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={22} letterSpacing={2} fill={INK} opacity={0.65 * cl(frame, gold[0], gold[0] + 8)}>ILLUSTRATION</text>
      </svg>
    </div>
  );
};

/* ---- the lie on a map: one camera, Berlin → Spain → Argentina, with real directional motion blur on the whips */
type LL = [number, number];
const BERLIN: LL = [13.4, 52.5]; const MADRID: LL = [-3.7, 40.4]; const BAIRES: LL = [-60.5, -34.6];
const proj = geoMercator().scale(1000).translate([0, 0]).precision(0.3);
const pathOf = geoPath(proj);
const LAND = pathOf(feature(land50 as any, (land50 as any).objects.land) as any) ?? '';
const country = (n: string) => pathOf((feature(countries50 as any, (countries50 as any).objects.countries) as any).features.find((x: any) => x.properties.name === n)) ?? '';
const HOT = {Spain: country('Spain'), Argentina: country('Argentina'), Germany: country('Germany')};
type Cam = {t: number; c: LL; z: number};
const lerpCam = (K: Cam[], t: number) => {
  let i = 0;
  while (i + 1 < K.length && t >= K[i + 1].t) i++;
  const a = K[i]; const b = K[Math.min(i + 1, K.length - 1)];
  const k = a === b ? 0 : cl(t, a.t, b.t, 0, 1, io);
  const p = proj(a.c)!; const q = proj(b.c)!;
  return {x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k)};
};
const SP = wk(12, 14); const AR = wk(12, 16);
const CAMS: Cam[] = [{t: at(12, 10), c: BERLIN, z: 2.7}, {t: SP - 12, c: [12, 51.5], z: 2.9}, {t: SP + 3, c: MADRID, z: 3.1}, {t: AR - 7, c: [-5, 39.6], z: 3.15}, {t: AR + 13, c: BAIRES, z: 1.5}, {t: at(13, 0), c: BAIRES, z: 1.62},
  {t: at(13, 8), c: [-29, 14], z: 0.60}, {t: at(14, 0), c: [-32, 9], z: 0.66}];
/** curved hop between two places, in world units */
const hop = (a: LL, b: LL, bend: number, n = 40): [number, number][] => { const p = proj(a)!; const q = proj(b)!; const m = [(p[0] + q[0]) / 2 + (q[1] - p[1]) * bend, (p[1] + q[1]) / 2 - (q[0] - p[0]) * bend]; return Array.from({length: n + 1}, (_, i) => { const t = i / n; return [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * m[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * m[1] + t * t * q[1]]; }); };
const HOPS = [{p: hop(BERLIN, MADRID, 0.18), a: SP - 12, b: SP + 3}, {p: hop(MADRID, BAIRES, 0.16), a: AR - 7, b: AR + 13}];
const SIGHT: LL[] = [[-74, 5], [18, -20], [-43, -20], [-8, 32], [12, 42], [-100, 25], [30, 60], [-70, -45], [-6, 53], [36, -5]];
const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const one = frame >= at(12, 10) && frame < at(13, 0);
  const two = frame >= at(13, 8) && frame < at(14, 0);
  if (!one && !two) return null;
  const v = lerpCam(CAMS, frame); const w = lerpCam(CAMS, frame + 0.5); const u = lerpCam(CAMS, frame - 0.5);
  const cut = frame === at(13, 8) || frame === at(12, 10);
  // 180° shutter: half a frame of travel, blurred along its own direction
  const dx = cut ? 0 : (w.x - u.x) * v.z; const dy = cut ? 0 : (w.y - u.y) * v.z;
  const dist = Math.hypot(dx, dy); const ang = (Math.atan2(dy, dx) * 180) / Math.PI; const sig = dist > 8 ? Math.min(60, dist * 0.5 * 0.29) : 0;
  const px = (p: [number, number]): [number, number] => [540 + (p[0] - v.x) * v.z, 820 + (p[1] - v.y) * v.z];
  const pt = (c: LL) => px(proj(c)!);
  const dot = (c: LL, t: number, color: string, label: string, q?: boolean) => {
    if (frame < t) return null;
    const [x, y] = pt(c); const e = enter(frame, t, 9).s; const pu = ((frame - t) % 26) / 26;
    return (
      <g key={label} transform={`translate(${x} ${y})`}>
        <circle r={26 + 120 * pu} fill="none" stroke={color} strokeWidth={6} opacity={0.7 * (1 - pu)} />
        <circle r={24 * e} fill={color} stroke="#fff" strokeWidth={6} />
        <g transform={`translate(0 -110) scale(${e})`}><rect x={-label.length * 26 - 24} y={-56} width={label.length * 52 + 48} height={98} fill={INK} /><text y={22} textAnchor="middle" fontFamily={F.head} fontSize={82} fill={q ? HI : PAPER_T}>{label}</text></g>
      </g>
    );
  };
  const map = (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <g transform={`translate(540 820) scale(${v.z}) translate(${-v.x} ${-v.y})`}>
        <path d={LAND} fill="#4a5160" stroke="#8d96a8" strokeWidth={2 / v.z} />
        <path d={HOT.Germany} fill="#6d7587" opacity={one ? 1 : 0} />
        <path d={HOT.Spain} fill="#c9962a" opacity={two ? 0.85 : cl(frame, SP - 3, SP + 5)} />
        <path d={HOT.Argentina} fill="#c9962a" opacity={two ? 0.85 : cl(frame, AR + 2, AR + 12)} />
      </g>
      {HOPS.map((h, i) => { const n = two ? 41 : Math.round(41 * cl(frame, h.a, h.b, 0, 1, io)); return n > 1 ? <path key={i} d={h.p.slice(0, n).map((p, k) => `${k ? 'L' : 'M'}${px(p).map((s) => s.toFixed(1)).join(' ')}`).join('')} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="4 24" strokeLinecap="round" strokeDashoffset={-frame * 1.5} /> : null; })}
      {one ? <>{dot(BERLIN, at(12, 10) + 2, RED, 'BERLIN')}{dot(MADRID, SP, '#c9962a', 'SPAIN?', true)}{dot(BAIRES, AR + 8, '#c9962a', 'ARGENTINA?', true)}</> : null}
      {two ? SIGHT.map((c, i) => { const t = at(13, 8) + 14 + i * 9; if (frame < t) return null; const [x, y] = pt(c); const e = enter(frame, t, 9).s * (y < 720 ? cl(frame, wk(13, 18) - 10, wk(13, 18) - 4, 1, 0) : 1); return <text key={i} x={x} y={y + 40} textAnchor="middle" fontFamily={F.head} fontSize={150} fill={HI} stroke={INK} strokeWidth={14} paintOrder="stroke" transform={`rotate(${8 * Math.sin(frame / 9 + i)} ${x} ${y}) translate(${x} ${y}) scale(${e}) translate(${-x} ${-y})`}>?</text>; }) : null}
    </svg>
  );
  return (
    <AbsoluteFill style={{background: '#121824', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="whip" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${sig.toFixed(1)} 0`} /></filter></svg>
      <div style={{position: 'absolute', left: -700, top: -300, width: 2480, height: 2520, transform: `rotate(${sig ? ang : 0}deg)`, filter: sig ? 'url(#whip)' : undefined}}>
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${sig ? -ang : 0}deg)`}}><div style={{position: 'absolute', left: 700, top: 300, width: 1080, height: 1920}}>{map}</div></div>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 43%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)'}} />
      {one ? <div style={{position: 'absolute', left: 80, top: 210, fontFamily: F.mono, fontWeight: 800, fontSize: 36, letterSpacing: 4, color: '#fff', background: RED, padding: '8px 20px'}}>STALIN’S CLAIM · JULY 1945</div> : null}
    </AbsoluteFill>
  );
};

/** Six years alone: the year counter runs with the light that races past the cell window. */
const Years: React.FC<{at: number; until: number}> = ({at: a, until}) => {
  const frame = useCurrentFrame();
  if (frame < a || frame >= until) return null;
  const n = Math.min(6, 1 + Math.floor(((frame - a) / (until - a - 22)) * 6));
  const t = (frame - a) % ((until - a - 22) / 6);
  return (
    <div style={{position: 'absolute', left: 80, top: 190}}>
      <div style={{fontFamily: F.head, fontSize: 300, lineHeight: 0.95, color: n >= 6 ? RED : HI, textShadow: '0 10px 40px rgba(0,0,0,0.9)', transform: `scale(${1 + 0.12 * Math.exp(-t / 3)})`, transformOrigin: '0 50%'}}>{n}</div>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: '#fff', background: RED, padding: '6px 20px'}}>{n > 1 ? 'YEARS ALONE' : 'YEAR ALONE'}</div>
    </div>
  );
};

/** CASE CLOSED? the stamp lands, then a red line goes through it. */
const Closed: React.FC = () => {
  const frame = useCurrentFrame();
  const a = wk(12, 1); const no = wk(12, 2);
  if (frame < a - 3 || frame >= at(12, 3)) return null;
  const k = cl(frame, a - 3, a + 3, 0, 1, Easing.in(Easing.cubic)); const x = cl(frame, no - 2, no + 5);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 380, textAlign: 'center', opacity: k}}>
      <div style={{position: 'relative', display: 'inline-block', transform: `rotate(-6deg) scale(${1.9 - 0.9 * k})`, fontFamily: F.head, fontSize: 136, whiteSpace: 'nowrap', lineHeight: 1.25, letterSpacing: 3, color: INK, border: `12px solid ${INK}`, background: 'rgba(242,230,204,0.94)', padding: '0 34px'}}>
        CASE CLOSED?
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position: 'absolute', left: -30, top: '22%', width: 'calc(100% + 60px)', height: '56%'}}><path d="M2 17 L98 3" stroke={RED} strokeWidth={20} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100 * (1 - x)} fill="none" /></svg>
      </div>
    </div>
  );
};

/** Small HUD: the series pill and the date of each beat. */
const DAY = ['1945', 'THE BIG QUESTION', 'BERLIN · APRIL 1945', '28 APRIL 1945', '29 APRIL 1945', 'YOUR GUESS', '29 APRIL 1945', '29 APRIL 1945', '30 APRIL 1945', 'MAY 1945', 'MAY 1945', 'MAY 1945', 'JULY 1945', 'WHY?', '1945 – 1951', '2017', 'WATCH NEXT'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>FINAL HOURS · THE BUNKER</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T, textShadow: '0 2px 8px #000'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DAY[i]}
      </div>
    </>
  );
};
/** The film parts are drawings: say so. */
const PHOTOS: [number, number][] = [[0, at(1, 0)], [at(5, 0), at(6, 2)], [at(11, 0), at(11, 9)], [at(11, 14), at(12, 0)], [at(12, 3), at(14, 0)], [at(15, 17), END]];
const Label3D: React.FC = () => {
  const frame = useCurrentFrame();
  if (PHOTOS.some(([a, b]) => frame >= a && frame < b)) return null;
  return <div style={{position: 'absolute', right: 40, top: 100, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.5)', padding: '4px 10px'}}>3D ILLUSTRATION</div>;
};

const CTA_FROM = at(16, 0);
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CTA_FROM) return null;
  const w = wk(16, 6) - 2;
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  const early = frame < w;
  return (
    <AbsoluteFill>
      {early ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 470, textAlign: 'center', fontFamily: F.head, fontSize: 150, lineHeight: 1.1, color: PAPER_T, textShadow: '0 8px 30px #000'}}>
          <div style={{transform: `scale(${enter(frame, wk(16, 1), 12).s})`, opacity: frame >= wk(16, 1) ? 1 : 0}}>EVERY STORY</div>
          <div style={{transform: `scale(${enter(frame, wk(16, 4), 12).s})`, opacity: frame >= wk(16, 4) ? 1 : 0, color: HI}}>IS TRUE.</div>
        </div>
      ) : (
        <div style={{position: 'absolute', left: 270, top: 330, width: 540, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('bunker/cta/stalin.jpg')} style={{width: '100%', height: 740, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: PAPER_T, background: RED, padding: '6px 16px', whiteSpace: 'nowrap'}}>WATCH NEXT · STALIN’S LAST DAYS</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 540, top: 1200, transform: `translate(-50%, 0) scale(${enter(frame, CTA_FROM + 2).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ sound */
type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SLAM = wk(1, 15) + 2; const SHUT = wk(8, 4) + 3; const ONE = wk(4, 15); const DIG = wk(9, 6) - 6;
const SFX: Fx[] = [
  {at: 0, file: 'bt-boom', vol: 0.5, shake: 7}, {at: 3, file: 'impact', vol: 0.35},
  {at: wk(0, 4), file: 'hit', vol: 0.25}, {at: HID + 4, file: 'swipe', vol: 0.4}, {at: wk(0, 9) + 5, file: 'az-stamp', vol: 0.6, shake: 5},
  {at: S(1), file: 'bk-lid', vol: 0.3}, {at: S(1), file: 'la-hum', vol: 0.12, until: at(1, 7)}, {at: at(1, 7) - 12, file: 'bk-lid', vol: 0.4},
  {at: at(1, 7) + 6, file: 'st-creak', vol: 0.35, until: SLAM}, {at: SLAM - 1, file: 'bk-gate', vol: 0.55, shake: 7}, {at: SLAM, file: 'bk-slam', vol: 0.55}, {at: SLAM + 12, file: 'bk-key', vol: 0.4}, {at: wk(1, 19) - 1, file: 'hit', vol: 0.45, shake: 3},
  {at: S(2), file: 'ht-fire', vol: 0.22, until: at(2, 3)}, {at: S(2) + 8, file: 'bk-far', vol: 0.6, shake: 5}, {at: S(2) + 43, file: 'bk-far', vol: 0.5, shake: 4},
  {at: at(2, 3) + 6, file: 'whoosh', vol: 0.35}, {at: at(2, 3) + 58, file: 'bk-far', vol: 0.5, shake: 5}, {at: at(2, 3) + 62, file: 'bk-pebbles', vol: 0.25}, {at: at(2, 3) + 40, file: 'la-buzz', vol: 0.12, until: at(2, 13)},
  {at: at(2, 13), file: 'ht-fire', vol: 0.22, until: S(3)}, {at: at(2, 13), file: 'np-march', vol: 0.3, until: S(3)}, {at: at(2, 13) + 8, file: 'bk-far', vol: 0.45, shake: 4}, {at: at(2, 13) + 52, file: 'bk-far', vol: 0.5, shake: 4},
  {at: wk(3, 3) - 10, file: 'bk-paper', vol: 0.45}, {at: wk(3, 5) + 2, file: 'di-gong', vol: 0.22}, {at: S(3), file: 'la-buzz', vol: 0.10, until: at(3, 7)},
  {at: at(3, 7) + 4, file: 'swipe', vol: 0.3}, {at: wk(3, 14), file: 'ht-murmur', vol: 0.22, until: S(4)}, {at: wk(3, 19), file: 'hit', vol: 0.35},
  {at: S(4) + 4, file: 'bk-latch', vol: 0.4}, {at: S(4) + 56, file: 'bk-far', vol: 0.3}, {at: wk(4, 12) - 1, file: 'hit', vol: 0.35}, {at: ONE - 24, file: 'bk-ring', vol: 0.35}, {at: ONE + 2, file: 'bk-glass', vol: 0.4},
  {at: wk(5, 4) - 2, file: 'pop', vol: 0.45}, {at: wk(5, 7) - 2, file: 'pop', vol: 0.45}, {at: wk(5, 10) - 2, file: 'pop', vol: 0.45}, {at: wk(5, 13) + 8, file: 'di-tick', vol: 0.4, until: S(6)},
  {at: wk(6, 1) - 4, file: 'chime', vol: 0.45}, {at: at(6, 2), file: 'ku-pant', vol: 0.25, until: wk(6, 6)}, {at: wk(6, 7) - 2, file: 'glitch', vol: 0.18}, {at: wk(6, 7) + 3, file: 'm2-low', vol: 0.4},
  {at: S(7) + 2, file: 'bk-ring', vol: 0.4}, {at: S(7) + 40, file: 'jg-clink', vol: 0.22}, {at: wk(7, 14) + 6, file: 'ku-puff', vol: 0.45},
  {at: S(8), file: 'an-wind', vol: 0.10, until: SHUT}, {at: SHUT - 34, file: 'st-creak', vol: 0.4, until: SHUT}, {at: SHUT - 1, file: 'bk-gate', vol: 0.65, shake: 9}, {at: SHUT, file: 'bk-slam', vol: 0.6}, {at: SHUT + 10, file: 'sc-metal', vol: 0.25},
  {at: at(8, 10), file: 'ht-fire', vol: 0.32, until: S(9)}, {at: at(8, 10) + 30, file: 'bk-far', vol: 0.4, shake: 3}, {at: at(8, 10) + 84, file: 'bk-far', vol: 0.35, shake: 3},
  {at: S(9), file: 'an-wind', vol: 0.16, until: at(9, 13)}, {at: DIG - 40, file: 'bk-dirt', vol: 0.4}, {at: DIG + 5, file: 'bk-dirt', vol: 0.5}, {at: DIG + 28, file: 'bk-pebbles', vol: 0.3, until: DIG + 50}, {at: DIG + 49, file: 'bk-dirt', vol: 0.45},
  {at: at(9, 13) + 4, file: 'bk-pebbles', vol: 0.25, until: at(9, 13) + 40}, {at: wk(9, 16), file: 'chime', vol: 0.35}, {at: wk(9, 24) - 1, file: 'bk-lid', vol: 0.6}, {at: wk(9, 24) + 2, file: 'bk-latch', vol: 0.5},
  {at: wk(10, 4), file: 'riser', vol: 0.15, until: at(10, 5)}, {at: at(10, 5), file: 'la-buzz', vol: 0.12, until: S(11)}, {at: wk(10, 9) - 2, file: 'swipe', vol: 0.35},
  {at: at(11, 0), file: 'bk-write', vol: 0.5, until: wk(11, 7)}, {at: wk(11, 7) - 4, file: 'bk-write', vol: 0.45, until: at(11, 9)}, {at: wk(11, 11) - 3, file: 'bk-lid', vol: 0.5}, {at: wk(11, 13), file: 'el-note', vol: 0.3}, {at: wk(11, 15) - 2, file: 'ticks-fast', vol: 0.35, until: at(12, 0)}, {at: wk(11, 15) + 6, file: 'chime', vol: 0.4},
  {at: wk(12, 1), file: 'az-stamp', vol: 0.6, shake: 6}, {at: wk(12, 2) - 2, file: 'np-rip', vol: 0.5, shake: 3}, {at: wk(12, 5), file: 'hit', vol: 0.25}, {at: SP - 12, file: 'whoosh', vol: 0.5}, {at: SP + 2, file: 'pop', vol: 0.4}, {at: AR - 7, file: 'whoosh', vol: 0.6}, {at: AR + 10, file: 'pop', vol: 0.4},
  {at: wk(13, 3), file: 'hit', vol: 0.3}, {at: wk(13, 18), file: 'hit', vol: 0.3},
  {at: S(14), file: 'la-buzz', vol: 0.10, until: at(14, 5)}, {at: at(14, 5), file: 'bk-gate', vol: 0.35}, {at: wk(14, 12), file: 'st-clock', vol: 0.25, until: at(14, 20)}, {at: wk(14, 19) + 4, file: 'm2-low', vol: 0.35}, {at: wk(14, 24) - 1, file: 'lk-gavel', vol: 0.6, shake: 5}, {at: wk(14, 30), file: 'ht-type', vol: 0.35, until: wk(14, 34) + 12},
  {at: S(15), file: 'la-hum', vol: 0.14, until: at(15, 8)}, {at: S(15) + 4, file: 'st-floor', vol: 0.3}, {at: at(15, 8), file: 'a8-beep', vol: 0.15}, {at: wk(15, 12), file: 'swipe', vol: 0.2}, {at: wk(15, 19) + 2, file: 'az-stamp', vol: 0.65, shake: 6}, {at: wk(15, 20), file: 'di-gong', vol: 0.2},
  {at: S(16), file: 'pop', vol: 0.3}, {at: wk(16, 6), file: 'swipe', vol: 0.3}, {at: wk(16, 12), file: 'st-knock', vol: 0.4}, {at: wk(16, 15) + 12, file: 'bk-slam', vol: 0.45},
];
const SHAKES = SFX.filter((x) => x.shake);
const MIXER = createMix(T.lines, END, {dips: [SLAM, wk(6, 1), SHUT, wk(12, 2), wk(14, 24), wk(15, 19)], musicGain: 0.8, musicUnderVoice: 0.65});
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 9], [1, 15], [2, 8], [3, 15], [4, 12], [5, 1], [6, 8], [7, 13], [8, 9], [9, 16], [10, 2], [11, 15], [12, 2], [13, 19], [14, 13], [14, 24], [15, 19], [16, 5]].map(([l, k]) => wt(l, k));

export const Bunker: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const pic = stem === 'all';
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <IconCss />
      {pic ? (
        <Camera>
          <OffthreadVideo src={staticFile(FILM)} muted style={{width: '100%', height: '100%'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.55) 100%)'}} />
          <Hook />
          <Back r={[at(5, 0), at(6, 2)]} from={at(4, 0) + 20} />
          <Back r={[at(11, 0), at(11, 9)]} from={at(10, 5) + 30} rate={0.8} />
          <Back r={[at(11, 14), at(12, 0)]} from={at(11, 9)} rate={0.8} />
          <Photo r={[at(12, 3), at(12, 10)]} src="bunker/3d/a-stalin.mp4" z={[1, 1.12]} o="55% 20%" credit="PHOTO: U.S. ARMY SIGNAL CORPS, YALTA 1945 · LOC" />
          <Photo r={[at(13, 0), at(13, 8)]} src="bunker/3d/a-stalin.mp4" start={120} z={[1.35, 1.55]} o="60% 20%" credit="PHOTO: U.S. ARMY SIGNAL CORPS, YALTA 1945 · LOC" />
          <Photo r={[at(15, 17), at(16, 0)]} src="bunker/3d/a-hitler.mp4" z={[1.12, 1.2]} o="50% 15%" credit="PHOTO: BUNDESARCHIV 183-H1216-0500-002 / CC BY-SA 3.0" />
          <MapScene />
          <Back r={[at(16, 0), END]} from={SHUT + 8} rate={0.2} dim={0.6} />
        </Camera>
      ) : null}
      <Grade />

      {/* 1 — why? */}
      <BigText at={wk(1, 19) - 2} until={at(2, 0)} text="WHY?" label="THE BIG QUESTION" top={230} />
      {/* 2 — Berlin; the bunker */}
      <Head at={at(2, 0) + 2} until={at(2, 3)} kick="APRIL 1945" lines={['BERLIN']} size={210} />
      <Head at={wk(2, 8) - 8} until={at(2, 13)} kick="UNDER THE GARDEN" lines={['THE BUNKER']} />
      {/* 3 — the betrayal */}
      <Name at={at(3, 7) + 4} until={at(4, 0)} name="HEINRICH HIMMLER" sub="HEAD OF THE SS · SECRET TALKS" top={1080} />
      {/* 4 — are they real? */}
      <BigText at={wk(4, 12) - 2} until={wk(4, 15) - 8} text="REAL?" label="THE POISON" top={230} />
      {/* 5 — the quiz (answer C) */}
      <Quiz at={at(5, 0) + 2} until={at(6, 2)} reveal={wk(6, 1) - 4} answer={2} title="WHO DID HE TEST IT ON?" opts={[['A PRISONER', wk(5, 4) - 2, Lock], ['A GUARD', wk(5, 7) - 2, Shield], ['HIS OWN DOG', wk(5, 10) - 2, Dog]]} />
      <Name at={at(6, 2) + 4} until={wk(6, 6)} name="BLONDI" sub="HITLER’S GERMAN SHEPHERD" top={1080} />
      {/* 7 — the wedding */}
      <Head at={wk(7, 5) - 4} until={wk(7, 10)} kick="AFTER MIDNIGHT" lines={['JUST', 'MARRIED']} left={500} />
      <BigText at={wk(7, 11) - 2} until={at(8, 0)} text="< 2 DAYS" label="A MARRIAGE" top={250} />
      {/* 8 — the door */}
      <Head at={at(8, 0) + 2} until={wk(8, 2) + 2} kick="AFTERNOON" lines={['30 APRIL 1945']} size={136} />
      {/* 9 — the gold bridge */}
      <Name at={wk(9, 16) - 4} until={at(9, 18)} name="GOLD BRIDGE" sub="= FALSE TEETH, JOINED TOGETHER" top={1080} />
      {/* 10 — whose teeth? the woman */}
      <Big I={CircleHelp} at={at(10, 0)} until={at(10, 5)} y={260} size={270} />
      <Name at={wk(10, 9) - 4} until={at(11, 0)} name="KÄTHE HEUSERMANN" sub="ASSISTANT OF HITLER’S DENTIST" top={1100} />
      {/* 11 — memory against the box */}
      <Chart r={[at(11, 0), at(11, 9)]} draw={[at(11, 0) + 6, wk(11, 6)]} gold={[wk(11, 6), wk(11, 8) + 8]} />
      <Chart r={[at(11, 14), at(12, 0)]} draw={[0, 1]} gold={[0, 1]} check={wk(11, 14) + 4} />
      {/* 12 — closed? no */}
      <Closed />
      <Name at={wk(12, 5) - 4} until={at(12, 10)} name="JOSEPH STALIN" sub="TO THE U.S. SECRETARY OF STATE" top={1080} />
      {/* 13 — why lie? */}
      <Big I={CircleHelp} at={wk(13, 0)} until={at(13, 8)} y={960} size={250} />
      <Head at={wk(13, 18) - 4} until={at(14, 0)} kick="ONE THEORY" lines={['MORE USEFUL', 'ON THE RUN']} size={140} />
      {/* 14 — six years, ten years */}
      <Years at={wk(14, 12)} until={at(14, 20)} />
      <BigText at={wk(14, 24) - 2} until={at(14, 26)} text="10 YEARS" label="THE SENTENCE" top={230} />
      <Card at={at(14, 26) + 2} until={at(15, 0)} head="PART OF THE CHARGE · IN SHORT" words={['She', 'had', 'treated', 'Hitler’s', 'teeth.'].map((w, k): [string, number] => [w, wk(14, 30 + k)])} top={240} />
      {/* 15 — the last look */}
      <Head at={wk(15, 4) - 2} until={at(15, 8)} kick="MOSCOW" lines={['LOCKED AWAY']} />
      <Head at={at(15, 8) + 2} until={wk(15, 14)} kick="FRENCH SCIENTISTS" lines={['2017']} size={230} />
      <Stamp at={wk(15, 19) - 3} until={at(16, 0)} text="DEAD SINCE 1945" top={1040} />
      <Ending />

      <Label3D />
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
        ? CUT.map((c, i) => (
            <Sequence key={`cut${i}`} from={Math.max(0, c - 6)} durationInFrames={40}>
              <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.12, c - 6 + fr)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('bunker/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {BookOpen, Bomb, CircleHelp, Clock, Flag, Flame, Gift, Globe, Hourglass, House, Mail, Heart, Moon, Radio, Rocket, Ship, Snowflake, Sparkles, TreePine, Turtle, Tv, User, Users, Camera as CameraIcon, Eye, Wrench} from 'lucide-react';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * SURVIVED #4 · APOLLO 8 (Dec 1968): three men fly behind the Moon on Christmas Eve; one engine has to fire in radio
 * silence to bring them home. Hybrid 3D Short with almost no written labels (owner request 21 Dec 2026): words on screen
 * are replaced by animated line icons (lucide-react, drawn on with a stroke animation), real NASA photos and AI stills
 * become "3D photos" (depth parallax, `scripts/parallax.py`), and code-made 3D shots from `scripts/apollo8_3d/shots.cpp`
 * (A Saturn V lift-off, B CSM engine burn, C Earthrise, D parachutes, E far side from above).
 * Only the frame-1 poster (playbook), the quiz card and the CTA keep a few words.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const SPACE = '#05070d';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pos?: string;
  clip?: {start?: number; scale?: number; origin?: string};
  blur?: boolean;
  label?: string;
};
const d3 = (n: string) => `apollo8/3d/${n}.mp4`;
const ai = (n: string) => `apollo8/ai/${n}.jpg`;
const ph = (n: string) => `apollo8/photos/${n}.jpg`;
const L3D = '3D ILLUSTRATION';
const LAI = 'AI ILLUSTRATION · 3D PHOTO';
const LNASA = 'REAL PHOTO · NASA';

const SHOTS: Shot[] = [
  {src: d3('p-earthrise'), from: 0, clip: {start: 0, scale: 1.35, origin: '50% 47%'}, label: 'REAL PHOTO · NASA · BILL ANDERS'},
  {src: d3('B'), from: wk(0, 9) - 4, clip: {start: 60}, label: L3D},
  {src: d3('E'), from: S(1), clip: {start: 0}, label: L3D},
  {src: d3('B'), from: wk(1, 14) - 4, clip: {start: 40}, label: L3D},
  {src: d3('p-crew'), from: S(2), clip: {start: 0}, label: LNASA},
  {src: d3('p-launch'), from: wk(2, 14) - 4, clip: {start: 0}, label: LNASA},
  {src: d3('p-pad'), from: S(3), clip: {start: 0}, label: LNASA},
  {src: d3('p-pad'), from: wk(3, 14) - 4, blur: true},
  {src: d3('p-tortoise'), from: S(4), clip: {start: 0}, label: LAI},
  {src: d3('p-tortoise'), from: wk(4, 18) - 4, blur: true},
  {src: d3('A'), from: S(5), clip: {start: 0}, label: L3D},
  {src: d3('E'), from: wk(5, 14) - 4, blur: true},
  {src: d3('B'), from: S(6), clip: {start: 27}, label: L3D},
  {src: d3('E'), from: wk(6, 11) - 4, clip: {start: 0}, label: L3D},
  {src: d3('C'), from: S(7), clip: {start: 0}, label: L3D},
  {src: d3('p-earthrise'), from: wk(8, 6) + 4, clip: {start: 0}, label: 'REAL PHOTO · "EARTHRISE" · NASA · BILL ANDERS'},
  {src: d3('p-tv'), from: S(9), clip: {start: 0}, label: LAI},
  {src: d3('C'), from: wk(9, 16) - 4, clip: {start: 185}, label: L3D},
  {src: d3('B'), from: S(10), clip: {start: 0}, label: L3D},
  {src: d3('p-mcc'), from: wk(10, 14) - 4, clip: {start: 0}, label: 'REAL PHOTO · NASA · MISSION CONTROL, DEC 1968'},
  {src: ai('control'), from: S(11), blur: true},
  {src: d3('p-control'), from: wk(12, 4) - 4, clip: {start: 0}, label: LAI},
  {src: d3('C'), from: wk(12, 11) - 4, clip: {start: 225}, label: L3D},
  {src: d3('B'), from: wk(12, 21) - 4, clip: {start: 90}, label: L3D},
  {src: ph('reentry'), from: S(13), zoom: [1.15, 1.3], pos: '50% 40%', label: 'REAL PHOTO · NASA · RE-ENTRY'},
  {src: d3('D'), from: wk(13, 3) - 4, clip: {start: 0}, label: L3D},
  {src: d3('p-tv'), from: wk(13, 14) - 4, blur: true},
  {src: d3('p-earthrise'), from: S(14), clip: {start: 40}, label: 'REAL PHOTO · "EARTHRISE" · NASA · BILL ANDERS'},
  {src: d3('A'), from: S(15), clip: {start: 30}, label: L3D},
  {src: d3('B'), from: wk(15, 9) - 4, blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = wk(15, 9);
const FLASH = [wk(8, 6) + 4, wk(15, 14)];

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
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={s.clip.start ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.clip.scale ?? 1})`, transformOrigin: s.clip.origin ?? '50% 50%'}} />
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

/** Earth → Moon diagram: the path draws, the craft slides round the far side, Earth's radio waves stop at the Moon. */
const MoonLoop: React.FC<{at: number; until: number; mode: 'out' | 'home'}> = ({at, until, mode}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const p = Math.min(1, Math.max(0, (frame - at - 6) / ((until - at) * 0.8)));
  const E = [150, 330];
  const M = [740, 330];
  const path = mode === 'out' ? `M${E[0] + 60},${E[1] - 30} C380,150 600,170 ${M[0]},${M[1] - 105} A105,105 0 1 1 ${M[0] - 1},${M[1] - 105}` : `M${M[0]},${M[1] + 105} C600,520 380,470 ${E[0] + 60},${E[1] + 40}`;
  const LEN = mode === 'out' ? 1250 : 760;
  // craft position along the path, sampled with an off-screen SVG would be heavy: approximate it with the same curve
  const bez = (t: number, a: number[], b: number[], c: number[], d: number[]) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
  let craft: number[];
  let hidden = false;
  if (mode === 'out') {
    if (p < 0.5) craft = bez(p / 0.5, [E[0] + 60, E[1] - 30], [380, 150], [600, 170], [M[0], M[1] - 105]);
    else {
      const a = -Math.PI / 2 + ((p - 0.5) / 0.5) * Math.PI * 1.6;
      craft = [M[0] + 105 * Math.cos(a), M[1] + 105 * Math.sin(a)];
      hidden = Math.cos(a) > 0.25; // far side, away from Earth
    }
  } else craft = bez(p, [M[0], M[1] + 105], [600, 520], [380, 470], [E[0] + 60, E[1] + 40]);
  const wave = (k: number) => ((frame - at) / 2 + k * 40) % 120;
  return (
    <div style={{position: 'absolute', left: 60, top: 520, width: 960, height: 660, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 50%'}}>
      <svg width={960} height={660} viewBox="0 0 960 660">
        {[...Array(40)].map((_, k) => <circle key={k} cx={(k * 197) % 960} cy={(k * 131) % 660} r={k % 3 === 0 ? 2.5 : 1.5} fill="#fff" opacity={0.5} />)}
        {mode === 'out' ? <path d={`M${M[0]},${M[1] - 105} L960,${M[1] - 180} L960,${M[1] + 180} L${M[0]},${M[1] + 105} Z`} fill="#000" opacity={0.45} /> : null}
        <circle cx={E[0]} cy={E[1]} r={70} fill="#2f6fd6" stroke={PAPER_T} strokeWidth={5} />
        <path d={`M${E[0] - 40},${E[1] - 30} q30,-20 50,10 q20,25 -10,45 q-30,10 -40,-20 z`} fill="#3fa356" />
        <circle cx={M[0]} cy={M[1]} r={80} fill="#b9b9b9" stroke={PAPER_T} strokeWidth={5} />
        <circle cx={M[0] - 25} cy={M[1] - 20} r={14} fill="#8d8d8d" />
        <circle cx={M[0] + 22} cy={M[1] + 28} r={10} fill="#8d8d8d" />
        {[0, 1, 2].map((k) => {
          const r = wave(k);
          const blocked = mode === 'out' && hidden;
          return <path key={k} d={`M${E[0] + 80 + r * 4},${E[1] - 40 - r * 0.6} q18,40 0,80`} fill="none" stroke={HI} strokeWidth={6} opacity={(blocked ? 0.25 : 1) * (1 - r / 120)} />;
        })}
        <path d={path} fill="none" stroke={HI} strokeWidth={7} strokeDasharray={`${LEN}`} strokeDashoffset={LEN * (1 - p)} strokeLinecap="round" />
        <g transform={`translate(${craft[0]}, ${craft[1]})`}>
          <circle r={18} fill={hidden ? '#666' : RED} stroke={PAPER_T} strokeWidth={4} />
        </g>
      </svg>
      {mode === 'out' && hidden ? (
        <div style={{position: 'absolute', left: 600, top: 470}}>
          <Badge I={Radio} at={at} until={until} size={140} cross anim="shake" />
        </div>
      ) : null}
    </div>
  );
};

/** Poster on the very first frame (no fade-in: readable at frame 0). The playbook's 2–3 big words of stakes. */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 980, bottom: 0, background: 'linear-gradient(rgba(5,7,13,0), rgba(5,7,13,0.85) 22%, rgba(5,7,13,0.92))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1030, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>APOLLO 8 · CHRISTMAS EVE 1968</div>
        <div style={{fontFamily: F.head, fontSize: 124, lineHeight: 0.98, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>ONE ENGINE.<br /><span style={{color: HI}}>NO BACKUP.</span></div>
      </div>
    </AbsoluteFill>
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

/** Which kind of picture is on screen: 3D, AI or a real NASA photo. */
const ShotLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (!s.label || s.blur || frame >= CTA_FROM) return null;
  return <div style={{position: 'absolute', right: 40, top: frame < wk(0, 9) - 4 ? 100 : 1310, maxWidth: 760, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.8, background: 'rgba(0,0,0,0.5)', padding: '4px 10px', whiteSpace: 'nowrap'}}>{s.label}</div>;
};

/** Small HUD: the series pill and a mission clock (a date only, no chapter words). */
const DATE = ['DEC 1968', 'DEC 1968', 'DEC 1968', '1968', '1968', '21 DEC 1968', '24 DEC 1968', '24 DEC 1968', '24 DEC 1968', '24 DEC 1968', '25 DEC 1968', '25 DEC 1968', '25 DEC 1968', '27 DEC 1968', '1968', 'APR 1970'];
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>SURVIVED · APOLLO 8</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {DATE[i]}
      </div>
    </>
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

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const fol = wk(15, 15);
  const w = wk(15, 22);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.45)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Big I={Bomb} at={CTA_FROM + 2} until={w - 2} y={560} size={360} color={RED} anim="shake" />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 300, top: 420, width: 480, transform: `rotate(-2deg) scale(${enter(frame, w + 2).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('apollo8/cta/apollo13.jpg')} style={{width: '100%', height: 600, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · APOLLO 13</div>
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
  {at: 0, file: 'impact', vol: 0.45, shake: 6},
  {at: 0, file: 'a8-swell', vol: 0.3},
  {at: wk(0, 9) + 8, file: 'a8-ignite', vol: 0.4, shake: 3},
  {at: wk(1, 0), file: 'hit', vol: 0.3},
  {at: wk(1, 3), file: 'hit', vol: 0.3},
  {at: wk(1, 10), file: 'lk-static', vol: 0.22, until: wk(1, 14)},
  {at: wk(1, 14), file: 'heartbeat', vol: 0.3, until: S(2)},
  {at: wk(1, 18) - 4, file: 'a8-ignite', vol: 0.3},
  {at: S(2), file: 'a8-shutter', vol: 0.4},
  {at: wk(2, 2), file: 'pop', vol: 0.4},
  {at: wk(2, 4), file: 'pop', vol: 0.4},
  {at: wk(2, 7), file: 'pop', vol: 0.4},
  {at: wk(2, 14), file: 'a8-swell', vol: 0.3},
  {at: wk(3, 9), file: 'pop', vol: 0.4},
  {at: wk(3, 12), file: 'hit', vol: 0.35},
  {at: wk(3, 14), file: 'heartbeat', vol: 0.3, until: S(4)},
  {at: S(4), file: 'a8-swell', vol: 0.3},
  {at: wk(4, 14), file: 'pop', vol: 0.4},
  {at: wk(4, 18), file: 'a8-clock', vol: 0.35, until: wk(4, 22)},
  {at: wk(4, 24), file: 'az-stamp', vol: 0.45, shake: 4},
  {at: S(5) - 20, file: 'a8-beep', vol: 0.35},
  {at: S(5) - 10, file: 'a8-beep', vol: 0.35},
  {at: S(5), file: 'a8-launch', vol: 0.55, until: wk(5, 14) + 10},
  {at: S(5) + 36, file: 'a8-rumble', vol: 0.3, shake: 5},
  {at: wk(5, 14), file: 'a8-swell', vol: 0.3},
  {at: wk(5, 25), file: 'lk-static', vol: 0.25, until: wk(5, 26)},
  {at: wk(6, 4), file: 'a8-ignite', vol: 0.45, shake: 4},
  {at: wk(6, 11), file: 'a8-swell', vol: 0.25},
  {at: S(7), file: 'riser', vol: 0.22, until: S(8)},
  {at: wk(8, 1), file: 'chime', vol: 0.45},
  {at: wk(8, 6) + 4, file: 'a8-shutter', vol: 0.55},
  {at: wk(8, 13), file: 'a8-sparkle', vol: 0.4},
  {at: S(9), file: 'a8-sparkle', vol: 0.35},
  {at: wk(9, 8), file: 'pop', vol: 0.35},
  {at: wk(9, 21), file: 'bm-page', vol: 0.4},
  {at: wk(10, 9), file: 'a8-ignite', vol: 0.4, shake: 3},
  {at: wk(10, 14), file: 'lk-static', vol: 0.22, until: wk(10, 16)},
  {at: wk(10, 16), file: 'a8-clock', vol: 0.35, until: S(11)},
  {at: wk(11, 15), file: 'pop', vol: 0.4},
  {at: wk(11, 19), file: 'pop', vol: 0.4},
  {at: wk(11, 25), file: 'pop', vol: 0.4},
  {at: wk(11, 29), file: 'bt-tick', vol: 0.3, until: wk(12, 3)},
  {at: wk(12, 3), file: 'chime', vol: 0.45},
  {at: wk(12, 19), file: 'a8-sparkle', vol: 0.4},
  {at: wk(12, 21), file: 'a8-ignite', vol: 0.35},
  {at: wk(12, 25), file: 'a8-cheer', vol: 0.22},
  {at: S(13), file: 'a8-rumble', vol: 0.3},
  {at: wk(13, 4), file: 'a8-splash', vol: 0.5},
  {at: wk(13, 10), file: 'a8-type', vol: 0.4},
  {at: wk(13, 15), file: 'a8-type', vol: 0.35},
  {at: wk(13, 19), file: 'chime', vol: 0.35},
  {at: S(14), file: 'a8-swell', vol: 0.3},
  {at: S(15), file: 'a8-launch', vol: 0.3, until: wk(15, 9)},
  {at: wk(15, 14), file: 'lk-blast', vol: 0.45, shake: 7},
  {at: wk(15, 15), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [wk(8, 0), wk(12, 3)];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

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

export const Apollo8: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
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

      {/* 0 — hook: Earthrise poster, then the engine */}
      <Poster until={wk(0, 9) - 2} />
      <Icons until={S(1)} items={[{I: Flame, at: wk(0, 10), anim: 'flicker', color: RED}, {I: House, at: wk(0, 15), cross: true}]} />
      {/* 1 — master loop: no ship, no backup, no radio → will the engine bring them home? */}
      <Icons until={wk(1, 14) - 2} items={[{I: Ship, at: wk(1, 1), cross: true}, {I: Wrench, at: wk(1, 4), cross: true}, {I: Radio, at: wk(1, 10), cross: true, anim: 'shake'}]} />
      <Big I={CircleHelp} at={wk(1, 14)} until={S(2)} y={300} size={300} />
      {/* 2 — the crew: three people, first to leave Earth */}
      <Icons until={wk(2, 14) - 2} items={[{I: User, at: wk(2, 2)}, {I: User, at: wk(2, 4)}, {I: User, at: wk(2, 7)}]} />
      <Icons until={S(3)} items={[{I: Globe, at: wk(2, 18), anim: 'spin'}, {I: Rocket, at: wk(2, 21), anim: 'shake', color: RED}, {I: Moon, at: wk(2, 24)}]} />
      {/* 3 — not ready: no landing craft → why early? */}
      <Icons until={wk(3, 14) - 2} items={[{I: Moon, at: wk(3, 9)}, {I: Clock, at: wk(3, 12), cross: true}]} />
      <Big I={CircleHelp} at={wk(3, 14)} until={S(4)} y={560} size={360} />
      {/* 4 — the Soviets and two tortoises → the race */}
      <Icons until={wk(4, 18) - 2} items={[{I: Moon, at: wk(4, 8), anim: 'spin'}, {I: Turtle, at: wk(4, 14), anim: 'tilt'}, {I: Turtle, at: wk(4, 15), anim: 'tilt'}]} />
      <Big I={Flag} at={wk(4, 18)} until={wk(4, 23)} y={560} size={360} color={HI} anim="tilt" />
      <Big I={Rocket} at={wk(4, 23)} until={S(5)} y={560} size={360} color={RED} anim="shake" />
      {/* 5 — Saturn V, three days, behind the Moon, radio silence */}
      <Icons until={wk(5, 14) - 2} items={[{I: Users, at: wk(5, 9)}, {I: Rocket, at: wk(5, 12), anim: 'shake', color: RED}]} />
      <MoonLoop at={wk(5, 14)} until={S(6)} mode="out" />
      {/* 6 — engine fires, orbit, the far side */}
      <Icons until={wk(6, 11) - 2} items={[{I: Flame, at: wk(6, 4), anim: 'flicker', color: RED, glow: true}, {I: Moon, at: wk(6, 9), anim: 'spin'}]} />
      <Icons until={S(7)} items={[{I: Eye, at: wk(6, 15), anim: 'pulse'}]} />
      {/* 7 — the fourth orbit: something no one planned */}
      <Icons until={wk(7, 8)} items={[{I: Moon, at: wk(7, 3), anim: 'spin'}]} />
      <Big I={CameraIcon} at={wk(7, 11)} until={S(8)} y={300} size={280} anim="pulse" />
      {/* 8 — Earthrise */}
      <Icons until={S(9)} items={[{I: CameraIcon, at: wk(8, 8), anim: 'shake'}, {I: Sparkles, at: wk(8, 18), color: '#c8901a', anim: 'pulse'}]} />
      {/* 9 — Christmas Eve on live TV, Genesis */}
      <Icons until={wk(9, 16) - 2} items={[{I: TreePine, at: wk(9, 2), color: '#1d7a3a', anim: 'tilt'}, {I: Tv, at: wk(9, 8)}, {I: Users, at: wk(9, 11), anim: 'pulse'}]} />
      <Icons until={S(10)} items={[{I: BookOpen, at: wk(9, 21)}, {I: Globe, at: wk(9, 34), anim: 'spin', glow: true}]} />
      {/* 10 — the engine must fire again, behind the Moon, in silence */}
      <Icons until={wk(10, 14) - 2} items={[{I: House, at: wk(10, 3)}, {I: Flame, at: wk(10, 9), anim: 'flicker', color: RED, glow: true}]} />
      <Icons until={S(11)} items={[{I: Radio, at: wk(10, 15), cross: true, anim: 'shake'}, {I: Hourglass, at: wk(10, 20), anim: 'spin'}]} />
      {/* 11 — the quiz (answer B: "there is a Santa Claus") */}
      <Quiz at={wk(11, 5) - 4} until={wk(12, 4) - 2} reveal={wk(12, 3)} title="WHAT DID LOVELL SAY FIRST?" opts={[["WE'RE COMING HOME", wk(11, 15), House], ['THERE IS A SANTA CLAUS', wk(11, 19), Gift], ['MERRY CHRISTMAS, HOUSTON', wk(11, 25), TreePine]]} />
      {/* 12 — the answer: Christmas morning, Santa Claus, the burn worked */}
      <Icons until={wk(12, 11) - 2} items={[{I: Snowflake, at: wk(12, 7), anim: 'spin'}, {I: Clock, at: wk(12, 8)}]} />
      <Icons until={wk(12, 21) - 2} items={[{I: Gift, at: wk(12, 19), color: RED, anim: 'tilt', glow: true}, {I: TreePine, at: wk(12, 20), color: '#1d7a3a', anim: 'tilt'}]} />
      <Icons until={S(13)} items={[{I: Flame, at: wk(12, 22), anim: 'flicker', color: RED}, {I: House, at: wk(12, 27), anim: 'pulse', glow: true}]} />
      {/* 13 — splashdown, the telegram */}
      <Icons until={wk(13, 14) - 2} items={[{I: Globe, at: wk(13, 4), anim: 'spin'}]} />
      <Big I={Mail} at={wk(13, 14)} until={wk(13, 19)} y={560} size={360} color={PAPER_T} anim="tilt" />
      <Big I={Heart} at={wk(13, 19)} until={S(14)} y={560} size={360} color={RED} anim="pulse" />
      {/* 14 — "we discovered the Earth" */}
      <Icons until={S(15)} items={[{I: Moon, at: wk(14, 11)}, {I: Globe, at: wk(14, 22), anim: 'spin', glow: true}]} />
      {/* 15 — Lovell flies again → Apollo 13 */}
      <Icons until={CTA_FROM} items={[{I: Rocket, at: wk(15, 4), color: RED, anim: 'shake'}, {I: Moon, at: wk(15, 7)}]} />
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
      {play('music') ? <Audio src={staticFile('apollo8/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

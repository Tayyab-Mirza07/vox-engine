// Halftone Dossier kit — a retro printed case file, after the lemo-opuscar "Halftone Dossier" style grammar
// (paper ground, one dark ink + spot inks, halftone dots instead of gradients, slamming stamps, per-character
// headline pops with a misregistered shadow, dot-wipe transitions). Rebuilt for Remotion so it plugs into our
// voice/fx/music stem pipeline. Reusable for any "case file" episode.
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/jetbrains-mono/800.css';
import '@fontsource/archivo-black/400.css';
import {FPS, Line, lerp, p, rnd} from '../lib';
import {chunkLines} from '../ui';

export const INK = '#1b2340'; // navy: outlines, text, caption bar
export const PAPER = '#f2e6cc'; // cream ground
export const OVER = '#3b6fb6'; // cobalt: overprint shadows
export const HI = '#f4c430'; // yellow: keywords, numerals
export const RED = '#d4352b'; // stamps and alarms
export const SNOW = '#dfe9f2'; // lighter dot layer on night pages

export const F = {
  // One display family (Anton) for headlines, numerals and stamps; Inter for captions/body; mono only for small labels.
  head: '"Anton", sans-serif',
  num: '"Anton", sans-serif',
  mono: '"JetBrains Mono", monospace',
  sans: '"Anton", sans-serif',
  body: '"Inter", sans-serif',
};
export const FONT_LOADS = ['400 80px "Anton"', '800 40px "Inter"', '700 40px "Inter"', '800 40px "JetBrains Mono"'];

/** Layout grid (1080×1920 Shorts): 80 px side margins; HUD above 200; title block 270–600; visual zone 620–1330;
 *  caption 1390–1500; nothing important below 1520 (YouTube/IG overlay) or in the right 110 px from 900 down (buttons). */
export const GRID = {m: 80, kicker: 270, head: 318, capTop: 1390};

const back = Easing.out(Easing.back(1.7));
/** Overshoot entrance (0.3–0.45 s): returns scale and y offset. Nothing fades in. */
export const enter = (frame: number, at: number, dur = 11) => {
  const t = p(frame, at, dur, back);
  return {s: t, y: (1 - Math.min(1, t)) * 120, on: frame >= at};
};

// ───────── paper, grain ─────────
/** Paper ground: flat colour, low-frequency mottling, fold, vignette. `night` flips to a dark ink page. */
export const Paper: React.FC<{night?: boolean; tint?: string}> = ({night = false, tint}) => (
  <AbsoluteFill style={{background: tint ?? (night ? '#121831' : PAPER)}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: night ? 0.5 : 0.55, mixBlendMode: 'multiply'}}>
      <filter id="mottle">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.006" numOctaves={3} seed={7} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.55 0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#mottle)" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 958, height: 4, background: night ? '#ffffff10' : '#7a5c3a22'}} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${night ? '#000000aa' : '#5b3f1f55'} 100%)`}} />
  </AbsoluteFill>
);

/** Dust on the print: paper and ink specks reseeded every 2 frames (not film grain). */
export const Specks: React.FC<{night?: boolean}> = ({night = false}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: 90}, (_, i) => (
        <circle key={i} cx={rnd(seed * 91 + i) * 1080} cy={rnd(seed * 37 + i * 3) * 1920} r={1 + rnd(i + seed) * 2.2} fill={i % 4 === 0 ? INK : night ? '#ffffff' : '#fffaf0'} opacity={i % 4 === 0 ? 0.35 : 0.55} />
      ))}
    </svg>
  );
};

// ───────── halftone ─────────
type Field = (x: number, y: number) => number; // density 0..1
export const radial = (cx: number, cy: number, r: number, k = 1): Field => (x, y) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r) * k;
export const edge = (w: number, k = 1): Field => (x, y) => Math.max(0, 1 - Math.min(x, 1080 - x, y, 1920 - y) / w) * k;
export const linear = (y0: number, y1: number, k = 1): Field => (_x, y) => Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * k;

/** Rotated grid of dots whose radius follows a density field, drawn as one path. */
export const Halftone: React.FC<{field: Field; color?: string; step?: number; angle?: number; k?: number; opacity?: number; w?: number; h?: number; blend?: boolean}> = ({field, color = OVER, step = 22, angle = 15, k = 0.68, opacity = 1, w = 1080, h = 1920, blend = true}) => {
  const d = useMemo(() => {
    const a = (angle * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const R = Math.hypot(w, h);
    let path = '';
    for (let u = -R; u < R; u += step)
      for (let v = -R; v < R; v += step) {
        const x = w / 2 + u * ca - v * sa;
        const y = h / 2 + u * sa + v * ca;
        if (x < -step || y < -step || x > w + step || y > h + step) continue;
        const r = field(x, y) * step * k;
        if (r < 0.8) continue;
        path += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
      }
    return path;
  }, [field, step, angle, k, w, h]);
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, opacity, mixBlendMode: blend ? 'multiply' : 'normal', pointerEvents: 'none'}}>
      <path d={d} fill={color} />
    </svg>
  );
};

// ───────── type ─────────
/** Headline: black slab, per-character drop-and-squash, cobalt misregistration shadow. */
export const Head: React.FC<{text: string; at?: number; x?: number; y?: number; size?: number; color?: string; shadow?: string; align?: 'left' | 'center'; width?: number; stagger?: number}> = ({text, at = 0, x = 60, y = 220, size = 130, color = INK, shadow = OVER, align = 'left', width = 960, stagger = 1.6}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  let n = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width, textAlign: align, fontFamily: F.head, fontSize: size, lineHeight: 1.0, letterSpacing: 1, color, textTransform: 'uppercase'}}>
      {words.map((wd, wi) => (
        <span key={wi} style={{display: 'inline-block', whiteSpace: 'nowrap', marginRight: size * 0.2}}>
          {wd.split('').map((ch, ci) => {
            const t0 = at + n++ * stagger;
            if (frame < t0) return <span key={ci} style={{display: 'inline-block', opacity: 0}}>{ch}</span>;
            const t = p(frame, t0, 7, back);
            const sq = 1 + 0.22 * Math.exp(-(frame - t0 - 6) / 3) * Math.cos((frame - t0 - 6) / 1.6) * (frame > t0 + 5 ? 1 : 0);
            return (
              <span key={ci} style={{display: 'inline-block', transform: `translateY(${(1 - t) * -70}px) scale(${1 / sq}, ${sq})`, transformOrigin: '50% 100%', textShadow: shadow === 'none' ? 'none' : `5px 5px 0 ${shadow}`}}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

/** Monospace data chip (case numbers, dates). */
export const Chip: React.FC<{children: React.ReactNode; x: number; y: number; bg?: string; fg?: string; size?: number; at?: number; rot?: number}> = ({children, x, y, bg = INK, fg = PAPER, size = 30, at = 0, rot = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at, 9);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: F.mono, fontWeight: 800, fontSize: size, color: fg, background: bg, padding: '6px 16px', borderRadius: 8, transform: `translateY(${e.y * 0.4}px) scale(${e.s}) rotate(${rot}deg)`, transformOrigin: 'left center', boxShadow: `5px 5px 0 ${OVER}`, whiteSpace: 'nowrap'}}>
      {children}
    </div>
  );
};

/** Kicker: small mono label with a short rule — the second level of the hierarchy, always above the headline. */
export const Kicker: React.FC<{text: string; at?: number; x?: number; y?: number; color?: string; align?: 'left' | 'center'}> = ({text, at = 0, x = GRID.m, y = GRID.kicker, color = RED, align = 'left'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = p(frame, at, 8);
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap: 16, opacity: t, transform: `translateX(${(1 - t) * -24}px)`}}>
      <div style={{width: 46 * t, height: 6, background: color}} />
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/** Title block = kicker + one headline, always at the same place on the grid (top-left, or centred for statement cards). */
export const Title: React.FC<{text: string; kicker?: string; at?: number; size?: number; color?: string; kc?: string; shadow?: string; align?: 'left' | 'center'; y?: number; width?: number}> = ({text, kicker, at = 2, size = 150, color = INK, kc = RED, shadow = OVER, align = 'left', y = GRID.kicker, width = 920}) => (
  <>
    {kicker ? <Kicker text={kicker} at={at} y={y} color={kc} align={align} /> : null}
    <Head text={text} at={at + (kicker ? 4 : 0)} x={align === 'center' ? 0 : GRID.m} width={align === 'center' ? 1080 : width} y={y + (kicker ? 52 : 0)} size={size} color={color} shadow={shadow} align={align} stagger={1.1} />
  </>
);

/** Giant halftone-filled numeral: flat fill overprinted with darker dots clipped to the glyph. */
export const BigNum: React.FC<{text: string; x?: number; y?: number; size?: number; fill?: string; dots?: string; at?: number; id: string; anchor?: 'start' | 'middle'}> = ({text, x = 540, y = 900, size = 420, fill = HI, dots = '#c4862a', at = 0, id, anchor = 'middle'}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at, 12);
  if (!e.on) return null;
  const step = 20;
  const circles: React.ReactNode[] = [];
  for (let gx = 0; gx < 1080; gx += step)
    for (let gy = y - size; gy < y + 40; gy += step) {
      const r = (0.25 + 0.55 * ((gy - (y - size)) / size)) * step * 0.55;
      circles.push(<circle key={`${gx}-${gy}`} cx={gx + ((gy / step) % 2) * step * 0.5} cy={gy} r={r} />);
    }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: `${x}px ${y - size / 2}px`}}>
      <defs>
        <clipPath id={`num-${id}`}>
          <text x={x} y={y} textAnchor={anchor} fontFamily={F.num} fontSize={size}>{text}</text>
        </clipPath>
      </defs>
      <text x={x + 8} y={y + 8} textAnchor={anchor} fontFamily={F.num} fontSize={size} fill={OVER} style={{mixBlendMode: 'multiply'}}>{text}</text>
      <text x={x} y={y} textAnchor={anchor} fontFamily={F.num} fontSize={size} fill={fill}>{text}</text>
      <g clipPath={`url(#num-${id})`} fill={dots} style={{mixBlendMode: 'multiply'}}>{circles}</g>
      <text x={x} y={y} textAnchor={anchor} fontFamily={F.num} fontSize={size} fill="none" stroke={INK} strokeWidth={6}>{text}</text>
    </svg>
  );
};

/** Rubber stamp: slams from 2.6× in ~3 frames, then a damped bounce; rough inky edge. */
export const Stamp: React.FC<{text: string; at: number; x?: number; y?: number; rot?: number; color?: string; size?: number; sub?: string}> = ({text, at, x = 540, y = 900, rot = -9, color = RED, size = 110, sub}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = frame - at;
  const s = t < 3 ? lerp(2.6, 1, Easing.in(Easing.quad)(t / 3)) : 1 + 0.06 * Math.exp(-(t - 3) / 3) * Math.cos((t - 3) / 1.3);
  const id = `st${at}${text.length}`;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: 0.93}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={at % 50} result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" result="ink" />
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={3} result="w" />
          <feDisplacementMap in="ink" in2="w" scale={5} />
        </filter>
      </svg>
      <div style={{filter: `url(#${id})`, border: `10px solid ${color}`, outline: `4px solid ${color}`, outlineOffset: 8, borderRadius: 18, padding: '6px 30px 10px', color, fontFamily: F.sans, fontSize: size, lineHeight: 1.05, textAlign: 'center', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: 5}}>
        {text}
        {sub ? <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: size * 0.26, letterSpacing: 2, marginTop: 6}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** A flat card / sticky note with ink outline and offset shadow. */
export const Card: React.FC<{x: number; y: number; w: number; h?: number; at?: number; rot?: number; bg?: string; children?: React.ReactNode; pad?: number}> = ({x, y, w, h, at = 0, rot = 0, bg = '#fffaf0', children, pad = 24}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `7px solid ${INK}`, borderRadius: 14, boxShadow: `12px 12px 0 ${OVER}`, padding: pad, boxSizing: 'border-box', transform: `translateY(${e.y}px) scale(${e.s}) rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
      {children}
    </div>
  );
};

/** Real photo printed as an exhibit: duotone (paper × ink), halftone overprint, tape, exhibit label, credit. */
export const Exhibit: React.FC<{src: string; label: string; credit: string; at?: number; x?: number; y?: number; w?: number; h?: number; rot?: number; pos?: string}> = ({src, label, credit, at = 0, x = 70, y = 420, w = 940, h = 640, rot = -2, pos = '50% 50%'}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at, 12);
  if (!e.on) return null;
  const z = 1 + 0.06 * p(frame, at, 200, (n) => n);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'relative', width: w, height: h, background: '#fffaf0', border: `7px solid ${INK}`, boxShadow: `14px 14px 0 ${OVER}`, padding: 16, boxSizing: 'border-box'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: PAPER}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter: 'grayscale(1) contrast(1.25) brightness(1.05)', mixBlendMode: 'multiply'}} />
          <div style={{position: 'absolute', inset: 0, background: PAPER, mixBlendMode: 'multiply', opacity: 0.9}} />
          <div style={{position: 'absolute', inset: 0, background: OVER, mixBlendMode: 'screen', opacity: 0.12}} />
          <Halftone field={() => 0.3} color={INK} step={9} k={0.5} w={w} h={h} opacity={0.07} />
        </div>
        <div style={{position: 'absolute', left: -14, top: -26, fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: PAPER, background: INK, padding: '4px 14px', boxShadow: `5px 5px 0 ${RED}`}}>{label}</div>
        <div style={{position: 'absolute', right: 40, top: -22, width: 150, height: 44, background: '#e8d9a8cc', transform: 'rotate(4deg)', border: '2px solid #c9b47a'}} />
      </div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: INK, opacity: 0.8, marginTop: 14, textAlign: 'right', paddingRight: 6}}>{credit}</div>
    </div>
  );
};

/** Black redaction bar that lifts at `lift`. */
export const Redact: React.FC<{x: number; y: number; w: number; h?: number; at?: number; lift?: number}> = ({x, y, w, h = 70, at = 0, lift}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const grow = p(frame, at, 6);
  const go = lift !== undefined ? p(frame, lift, 8) : 0;
  return <div style={{position: 'absolute', left: x + w * go, top: y, width: w * grow * (1 - go), height: h, background: INK, transform: `rotate(-0.6deg)`}} />;
};

// ───────── figures & props (flat fill + heavy ink outline, gentle line boil at ~10 fps) ─────────
export const useBoil = () => Math.floor(useCurrentFrame() / 3);
/** Faceless person: round head, rounded body, thick outline. `ghost` draws only a dotted outline. */
export const Person: React.FC<{x: number; y: number; s?: number; fill?: string; ghost?: boolean; at?: number; bob?: number; num?: string; line?: string}> = ({x, y, s = 1, fill = OVER, ghost = false, at = 0, bob = 0, num, line = INK}) => {
  const frame = useCurrentFrame();
  const b = useBoil();
  const e = enter(frame, at);
  if (!e.on) return null;
  const j = (k: number) => (rnd(b * 13 + k + x) - 0.5) * 3;
  const dy = Math.sin((frame + x) / 9) * bob;
  const st = ghost ? {fill: 'none', stroke: line, strokeWidth: 9, strokeDasharray: '4 14', strokeLinecap: 'round' as const} : {fill, stroke: INK, strokeWidth: 8};
  return (
    <svg width={200 * s} height={420 * s} viewBox="0 0 200 420" style={{position: 'absolute', left: x - 100 * s, top: y - 420 * s + dy, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
      <circle cx={100 + j(1)} cy={70 + j(2)} r={52} {...st} />
      <path d={`M${28 + j(3)} 410 L${34 + j(4)} 190 Q${100} ${128 + j(5)} ${166 + j(6)} 190 L${172 + j(7)} 410 Z`} {...st} strokeLinejoin="round" />
      {num && !ghost ? <text x={100} y={290} textAnchor="middle" fontFamily={F.num} fontSize={78} fill={PAPER} stroke={INK} strokeWidth={4}>{num}</text> : null}
    </svg>
  );
};

/** 1969-style sedan, side view. `lights` turns on headlight beams. */
export const Car: React.FC<{x: number; y: number; s?: number; at?: number; lights?: number; color?: string; flip?: boolean}> = ({x, y, s = 1, at = 0, lights = 0, color = '#8aa8c9', flip = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={760 * s} height={300 * s} viewBox="0 0 760 300" style={{position: 'absolute', left: x - 380 * s, top: y - 300 * s, overflow: 'visible', transform: `translateY(${e.y}px) scale(${e.s}) scaleX(${flip ? -1 : 1})`, transformOrigin: '50% 100%'}}>
      {lights > 0 ? <path d="M705 205 L1500 120 L1500 330 Z" fill={HI} opacity={0.55 * lights} /> : null}
      <path d="M30 235 L40 180 Q60 160 140 155 L230 95 Q260 80 330 80 L470 80 Q520 82 560 120 L600 155 Q690 160 720 185 L730 235 Z" fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M250 150 L285 102 L380 100 L380 150 Z M405 150 L405 100 L470 100 Q505 104 535 150 Z" fill="#cfe0ee" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={30} y={205} width={700} height={14} fill={INK} opacity={0.25} />
      <circle cx={180} cy={240} r={50} fill={INK} /><circle cx={180} cy={240} r={20} fill={PAPER} />
      <circle cx={580} cy={240} r={50} fill={INK} /><circle cx={580} cy={240} r={20} fill={PAPER} />
      <rect x={700} y={190} width={26} height={22} rx={5} fill={lights > 0 ? HI : PAPER} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

/** Forest Service trailer. */
export const Trailer: React.FC<{x: number; y: number; s?: number; at?: number; door?: number}> = ({x, y, s = 1, at = 0, door = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={760 * s} height={360 * s} viewBox="0 0 760 360" style={{position: 'absolute', left: x - 380 * s, top: y - 360 * s, overflow: 'visible', transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%'}}>
      <rect x={40} y={60} width={620} height={240} rx={40} fill="#e9e2cf" stroke={INK} strokeWidth={9} />
      <rect x={40} y={170} width={620} height={26} fill={OVER} />
      <rect x={120} y={100} width={150} height={80} rx={10} fill="#cfe0ee" stroke={INK} strokeWidth={7} />
      <rect x={480} y={110} width={110} height={190} fill={INK} />
      <rect x={480} y={110} width={110 * (1 - door)} height={190} fill="#d8cfb8" stroke={INK} strokeWidth={7} />
      <path d="M660 270 L740 270" stroke={INK} strokeWidth={9} />
      <circle cx={190} cy={310} r={40} fill={INK} /><circle cx={190} cy={310} r={15} fill={PAPER} />
      <rect x={300} y={120} width={140} height={34} fill={PAPER} stroke={INK} strokeWidth={4} />
      <text x={370} y={145} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={20} fill={INK}>U.S.F.S.</text>
    </svg>
  );
};

/** Pine tree silhouette with snow cap. */
export const Pine: React.FC<{x: number; y: number; s?: number; snow?: number; fill?: string}> = ({x, y, s = 1, snow = 1, fill = '#2b4a3f'}) => (
  <svg width={220 * s} height={420 * s} viewBox="0 0 220 420" style={{position: 'absolute', left: x - 110 * s, top: y - 420 * s, overflow: 'visible'}}>
    <path d="M110 10 L180 140 L150 140 L205 260 L165 260 L215 380 L5 380 L55 260 L15 260 L70 140 L40 140 Z" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {snow > 0 ? <path d="M110 10 L150 84 Q110 100 72 84 Z M62 160 Q110 180 160 160 L172 190 Q110 210 50 190 Z" fill="#fff" opacity={snow} /> : null}
    <rect x={98} y={380} width={24} height={36} fill={INK} />
  </svg>
);

/** Falling snow (flakes as ink-outlined dots). */
export const Snow: React.FC<{n?: number; speed?: number; color?: string}> = ({n = 70, speed = 1, color = '#fff'}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const x = (rnd(i) * 1180 + Math.sin(frame / 25 + i) * 20 - frame * 0.6 * speed) % 1180;
        const y = (rnd(i + 99) * 2000 + frame * (2 + rnd(i + 7) * 3) * speed) % 2000;
        return <circle key={i} cx={(x + 1180) % 1180} cy={y - 40} r={4 + rnd(i + 3) * 7} fill={color} stroke={INK} strokeWidth={2} opacity={0.9} />;
      })}
    </svg>
  );
};

/** Ink map pin with a label. */
export const Pin: React.FC<{x: number; y: number; label: string; at?: number; color?: string; below?: boolean}> = ({x, y, label, at = 0, color = RED, below = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) translateY(${e.y * 0.3}px) scale(${e.s})`, transformOrigin: '50% 100%', textAlign: 'center'}}>
      {!below ? <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: PAPER, background: INK, padding: '4px 12px', marginBottom: 6, whiteSpace: 'nowrap'}}>{label}</div> : null}
      <svg width={60} height={80} viewBox="0 0 60 80" style={{display: 'block', margin: '0 auto'}}>
        <path d="M30 78 C10 46 4 36 4 26 A26 26 0 1 1 56 26 C56 36 50 46 30 78 Z" fill={color} stroke={INK} strokeWidth={6} />
        <circle cx={30} cy={26} r={9} fill={PAPER} />
      </svg>
      {below ? <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: PAPER, background: INK, padding: '4px 12px', marginTop: 6, whiteSpace: 'nowrap'}}>{label}</div> : null}
    </div>
  );
};

/** Dashed route line that draws itself between points. */
export const Route: React.FC<{pts: [number, number][]; at?: number; dur?: number; color?: string; width?: number}> = ({pts, at = 0, dur = 30, color = INK, width = 10}) => {
  const frame = useCurrentFrame();
  const t = p(frame, at, dur, Easing.inOut(Easing.cubic));
  if (t <= 0) return null;
  const d = 'M' + pts.map((q) => q.join(' ')).join(' L');
  const len = pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><mask id={`rm${at}${pts.length}`}><path d={d} stroke="#fff" strokeWidth={width + 6} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - t)} strokeLinecap="round" strokeLinejoin="round" /></mask></defs>
      <path d={d} stroke={color} strokeWidth={width} fill="none" strokeDasharray="26 18" strokeLinecap="round" strokeLinejoin="round" mask={`url(#rm${at}${pts.length})`} />
    </svg>
  );
};

// ───────── HUD, captions, wipes ─────────
/** Case-file HUD: case number + chapter chip top-left, REC dot + date top-right. */
export const Hud: React.FC<{caseNo: string; chapter: string; date: string; night?: boolean}> = ({caseNo, chapter, date, night = false}) => {
  const frame = useCurrentFrame();
  const fg = night ? PAPER : INK;
  const bg = night ? INK : PAPER;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, display: 'flex', gap: 12, fontFamily: F.mono, fontWeight: 800, fontSize: 24}}>
        <div style={{background: fg, color: bg, padding: '5px 12px'}}>{caseNo}</div>
        <div style={{border: `4px solid ${fg}`, color: fg, padding: '1px 10px'}}>{chapter}</div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: fg}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        {date}
      </div>
    </>
  );
};

/** Cards are the subtitles: a navy pill with a cobalt offset shadow; the spoken word lights up in yellow. */
/** `keys`: start times (s) of words to keep highlighted as the caption's one keyword (red pill), e.g. from `wk`. */
export const CaptionBar: React.FC<{lines: Line[]; top?: number; keys?: number[]}> = ({lines, top = GRID.capTop, keys}) => {
  const frame = useCurrentFrame();
  const CH = useMemo(() => chunkLines(lines), [lines]);
  const t = frame / FPS;
  const idx = CH.findIndex((c, i) => t >= c.start - 0.04 && t < (CH[i + 1]?.start ?? c.end + 0.5) - 0.04);
  if (idx < 0) return null;
  const c = CH[idx];
  if (t > c.end + 0.45) return null;
  const s = interpolate(frame, [Math.round((c.start - 0.04) * FPS), Math.round((c.start - 0.04) * FPS) + 5], [0.8, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: back});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${s})`, background: INK, borderRadius: 22, padding: '14px 36px 16px', boxShadow: `6px 6px 0 ${OVER}`, maxWidth: 900, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', fontFamily: F.body, fontWeight: 800, fontSize: 58, lineHeight: 1.18, textTransform: 'uppercase', letterSpacing: 0.5}}>
        {c.words.map((w, i) => {
          const next = c.words[i + 1];
          const active = t >= w.start - 0.04 && t < w.end && !(next && t >= next.start - 0.04);
          const spoken = t >= w.end;
          return (
            keys && keys.some((k) => Math.abs(k - w.start) < 0.005) && (active || spoken) ? (
              <span key={i} style={{color: '#fff', background: RED, borderRadius: 10, padding: '0 10px', margin: '0 -6px', display: 'inline-block', transform: `scale(${active ? 1.1 : 1.04}) rotate(-1.5deg)`}}>{w.w}</span>
            ) : (
              <span key={i} style={{color: active ? HI : PAPER, opacity: active || spoken ? 1 : 0.5, display: 'inline-block', transform: `scale(${active ? 1.06 : 1})`}}>{w.w}</span>
            )
          );
        })}
      </div>
    </div>
  );
};

/** Dot wipe: a coarse grid of circles grows to full cover with a diagonal delay, then shrinks back. `t` in frames relative to the cut. */
export const DotWipe: React.FC<{t: number; color: string; half?: number}> = ({t, color, half = 7}) => {
  if (t < -half - 10 || t > half + 10) return null;
  const step = 120;
  const dots: React.ReactNode[] = [];
  for (let gx = 0; gx <= 1080 + step; gx += step)
    for (let gy = 0; gy <= 1920 + step; gy += step) {
      const delay = ((gx + gy) / (1080 + 1920)) * 8 - 4;
      // Full cover on every dot for the 3 frames around the cut (|t| ≤ 1), whatever its diagonal delay.
      const u = Math.abs(t - delay);
      const k = Math.min(1, Math.max(0, (half + 5 - u) / half));
      if (k <= 0) continue;
      dots.push(<circle key={`${gx}-${gy}`} cx={gx} cy={gy} r={Math.min(1, k * 1.15) * step * 0.75} />);
    }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <g fill={color}>{dots}</g>
    </svg>
  );
};

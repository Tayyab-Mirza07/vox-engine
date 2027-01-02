import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {CloudRain, Droplet, Fingerprint, Footprints, Search, Sprout, User, Waves} from 'lucide-react';
import {createTimeline, f, rnd} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import {Cam, LL, M, MAP_FONTS, Route, SERIF, Sprite, View, along, clampI, place, smooth} from '../mapkit/kit';
import {TerrainMap, Tile} from '../mapkit/terrain';
import geo from './geo.json';
import timings from './timings.json';

/**
 * ESCAPED · D.B. COOPER PART 2: "His money seems to have reached the river months later." Map style on REAL terrain (open elevation tiles + OSM water, baked by
 * scripts/dbcooper2/bake.py), true 180° motion blur on the camera moves (src/mapkit/terrain.tsx), and one Blender film on the Short's own timeline
 * (scripts/dbcooper2/film.py). The notes in the 3D shots are cut out of the FBI photo of the recovered money. No suspect is named; the boy is not named or shown.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
const word = (line: number, k: number) => (timings.lines[line].sentences.flatMap((s) => s.words))[k];
const wk = (line: number, k: number) => f(word(line, k).start);
const wt = (line: number, k: number) => word(line, k).start;
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const P = (n: string) => `dbcooper2/props/${n}`;
const FILM = 'dbcooper2/3d/film.mp4';

/* ------------------------------------------------------------------ geography */
const SEA: LL = [-122.31, 47.45];
const ZONE: LL = [-122.57, 45.957];
const BAR: LL = [-122.7597, 45.7183];
const MOUTH: LL = [-122.784, 45.852];
const PDX: LL = [-122.66, 45.6];
const LEWIS = geo.lewis as LL[];
const COL = geo.columbia as LL[];
const near = (p: LL) => COL.reduce((b, q, i) => (Math.hypot((q[0] - p[0]) * 0.7, q[1] - p[1]) < Math.hypot((COL[b][0] - p[0]) * 0.7, COL[b][1] - p[1]) ? i : b), 0);
const UP = [MOUTH, ...COL.slice(near(BAR), near(MOUTH)).reverse(), BAR] as LL[];
/** The jet flew south from Seattle; the jump was about here. */
const FLIGHT = smooth([SEA, [-122.42, 47.05], [-122.62, 46.6], [-122.66, 46.25], ZONE, [-122.6, 45.6], [-122.9, 44.9]]);
const TILES: Tile[] = [
  {src: 'dbcooper2/map/far.jpg', px: [3840, 2816], ...geo.far, min: 0, max: 26}, {src: 'dbcooper2/map/mid.webp', px: [2304, 2560], ...geo.mid, min: 9, max: 90},
  {src: 'dbcooper2/map/near.webp', px: [3328, 3072], ...geo.near, min: 26, max: 400}, {src: 'dbcooper2/map/core.webp', px: [4224, 4224], ...geo.core, min: 60, max: 9999},
];

/* ------------------------------------------------------------------ cues (must match CUTS in scripts/dbcooper2/film.py) */
const E_ = 4;
const W1 = [wk(0, 5) - E_, S(1) - E_ + 0];
const J1 = [wk(2, 11) - E_, wk(3, 0) - E_];
const S1 = [wk(4, 3) - E_, wk(4, 22) - E_];
const PHOTO = [S1[1], wk(5, 0) - E_];
const M1 = [wk(7, 7) - E_, wk(8, 0) - E_];
const QUIZ = [M1[1], wk(9, 0) - E_];
const D1 = [QUIZ[1], wk(9, 14) - E_];
const CAL = [D1[1], wk(10, 0) - E_];
const F1 = [wk(11, 0) - E_, wk(12, 0) - E_];
const P1 = [F1[1], wk(12, 9) - E_];
const C1 = [P1[1], wk(13, 0) - E_];
const COUNT = [C1[1], wk(14, 0) - E_];
const LIST = [COUNT[1], wk(15, 6) - E_];
const J2 = [LIST[1], END];
W1[1] = wk(1, 0) - E_;
const FILMS = [W1, J1, S1, M1, D1, F1, P1, C1, J2];
const REVEAL = wk(9, 1);
const UPS = wk(6, 31);

const whip = Easing.bezier(0.7, 0, 0.15, 1);
const lin = (t: number) => t;
const CAM: Cam[] = [
  {at: 0, c: [-122.77, 45.735], z: 250, tilt: 24},
  {at: S(1) - 4, c: [-122.76, 45.722], z: 420, tilt: 26, ease: lin},
  {at: wk(1, 5), c: [-122.7, 45.80], z: 120, tilt: 18},
  {at: wk(1, 11), c: [-122.69, 45.81], z: 112, ease: lin},
  {at: S(2) - 1, c: [-122.68, 45.82], z: 104, ease: lin},
  {at: S(2) + 15, c: [-122.35, 47.2], z: 44, rot: -5, tilt: 26, ease: whip},
  {at: wk(2, 5), c: [-122.4, 47.0], z: 40, rot: -4, tilt: 26, ease: lin},
  {at: J1[0], c: [-122.58, 46.06], z: 92, rot: 3, tilt: 32},
  {at: S(3) - 5, c: [-122.58, 46.02], z: 60, tilt: 20, ease: lin},
  {at: S(3) + 12, c: [-122.6, 46.0], z: 105, rot: -3, tilt: 20, ease: whip},
  {at: wk(3, 5), c: [-122.58, 45.98], z: 116, rot: -3, tilt: 22, ease: lin},
  {at: wk(3, 9), c: [-122.57, 45.955], z: 210, rot: 2, tilt: 28, ease: whip},
  {at: wk(3, 22) + 8, c: [-122.565, 45.955], z: 232, rot: 3, tilt: 30, ease: lin},
  {at: wk(4, 0) + 2, c: [-122.565, 45.955], z: 235, rot: 3, tilt: 30, ease: lin},
  {at: S1[0], c: [-122.7597, 45.7195], z: 480, rot: 0, tilt: 24, ease: whip},
  {at: S(5) - 4, c: [-122.7597, 45.7195], z: 300, tilt: 20, ease: lin},
  {at: wk(5, 2), c: [-122.7597, 45.7195], z: 330, tilt: 20, ease: lin},
  {at: wk(5, 7), c: [-122.665, 45.83], z: 126, tilt: 12, ease: whip},
  {at: S(6) - 2, c: [-122.665, 45.83], z: 134, tilt: 12, ease: lin},
  {at: wk(6, 6), c: [-122.665, 45.83], z: 138, tilt: 12, ease: lin},
  {at: wk(6, 12), c: [-122.62, 45.925], z: 225, rot: 4, tilt: 22, ease: whip},
  {at: wk(6, 17), c: [-122.765, 45.858], z: 250, rot: 0, tilt: 22},
  {at: wk(6, 19) - 4, c: [-122.77, 45.852], z: 262, tilt: 22, ease: lin},
  {at: wk(6, 23), c: [-122.765, 45.775], z: 205, tilt: 14, ease: whip},
  {at: UPS - 8, c: [-122.765, 45.768], z: 212, tilt: 14, ease: lin},
  {at: UPS + 2, c: [-122.768, 45.773], z: 268, tilt: 20, ease: Easing.in(Easing.cubic)},
  {at: S(7) - 1, c: [-122.768, 45.773], z: 270, tilt: 20, ease: lin},
  {at: M1[0], c: [-122.7597, 45.72], z: 360, tilt: 26},
  {at: S(10) - 6, c: [-122.755, 45.735], z: 230, rot: -3, tilt: 26, ease: lin},
  {at: wk(10, 9) + 8, c: [-122.755, 45.73], z: 262, rot: -2, tilt: 28, ease: lin},
  {at: wk(10, 11), c: [-122.7597, 45.722], z: 420, rot: 2, tilt: 32, ease: whip},
  {at: F1[0] + 4, c: [-122.7597, 45.721], z: 460, rot: 3, tilt: 32, ease: lin},
  {at: END, c: [-122.7, 45.8], z: 120, ease: lin},
];

/* ------------------------------------------------------------------ small pieces */
const Tag: React.FC<{x: number; y: number; t: string; at: number; color?: string; bg?: string; size?: number; op?: number}> = ({x, y, t, at, color = '#fff', bg = 'rgba(8,9,12,0.88)', size = 30, op = 1}) => {
  const frame = useCurrentFrame();
  if (frame < at || op <= 0) return null;
  const k = clampI(frame, at, at + 9, 0, 1, Easing.out(Easing.back(1.6)));
  const w = t.length * size * 0.66 + 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={op}>
      <rect x={0} y={-size * 0.85} width={w} height={size * 1.7} rx={5} fill={bg} stroke={color} strokeOpacity={0.45} strokeWidth={2} />
      <text x={w / 2} y={size * 0.36} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={size} letterSpacing={size * 0.06} fill={color}>{t}</text>
    </g>
  );
};
/** Rings that run outwards from a point, one set per signal. */
const Pulse: React.FC<{x: number; y: number; at: number; color?: string; r?: number; n?: number; life?: number}> = ({x, y, at, color = M.yel, r = 190, n = 3, life = 44}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const t = (frame - at - i * 9) / life;
        if (t < 0 || t > 1) return null;
        const e = 1 - (1 - t) ** 2.4;
        return <circle key={i} cx={x} cy={y} r={10 + r * e} fill={i ? 'none' : color} fillOpacity={0.10 * (1 - t)} stroke={color} strokeWidth={9 * (1 - t) + 1} opacity={(1 - t) ** 1.2} />;
      })}
    </g>
  );
};
const Cross: React.FC<{x: number; y: number; at: number; s?: number}> = ({x, y, at, s = 34}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = clampI(frame, at, at + 7, 0, 1, Easing.out(Easing.back(2)));
  return <g transform={`translate(${x} ${y}) scale(${k})`} stroke={M.red} strokeWidth={12} strokeLinecap="round"><line x1={-s} y1={-s} x2={s} y2={s} /><line x1={s} y1={-s} x2={-s} y2={s} /></g>;
};
/** Headline block on the grid (kicker + one line), slides in as if printed. */
const Head: React.FC<{at: number; until: number; kick?: string; text: React.ReactNode; top?: number; size?: number; color?: string; dark?: boolean}> = ({at, until, kick, text, top = 230, size = 120, color = PAPER_T, dark}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const k = clampI(frame, at, at + 10, 0, 1, Easing.bezier(0.16, 1, 0.3, 1));
  const o = clampI(frame, until - 5, until, 1, 0);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', opacity: o * k, transform: `translateY(${(1 - k) * 46}px)`, filter: k < 1 ? `blur(${(1 - k) * 9}px)` : undefined}}>
      {kick ? <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px', marginBottom: 14}}>{kick}</div> : null}
      <div style={{fontFamily: F.head, fontSize: size, lineHeight: 1.03, color: dark ? M.ink : color, textShadow: dark ? 'none' : '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
    </div>
  );
};


/* ------------------------------------------------------------------ quiz, HUD, ending */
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








/** Full-screen scene, cut in directly or as a sheet of paper. */
const Full: React.FC<{r: number[]; paper?: boolean; children: React.ReactNode; bg?: string}> = ({r, paper, children, bg = '#0a0d14'}) => {
  const frame = useCurrentFrame();
  if (frame < r[0] || frame >= r[1]) return null;
  const k = paper ? clampI(frame, r[0], r[0] + 11, 0, 1, Easing.bezier(0.5, 0, 0.1, 1)) : 1;
  return (
    <AbsoluteFill style={{background: paper ? M.paper : bg, overflow: 'hidden', transform: paper ? `translateY(${(1 - k) * 1950}px) rotate(${(1 - k) * 4}deg)` : undefined}}>
      {paper ? <Img src={staticFile(P('paper.jpg'))} style={{position: 'absolute', inset: -30, width: 1140, height: 1980}} /> : null}
      {children}
    </AbsoluteFill>
  );
};
/** Small pile of the real notes, lying on the map. */
const Money: React.FC<{v: View; p: LL; s?: number; at: number; op?: number; dy?: number}> = ({v, p, s = 1, at, op = 1, dy = 0}) => {
  const frame = useCurrentFrame();
  if (frame < at || op <= 0) return null;
  const k = clampI(frame, at, at + 9, 0, 1, Easing.out(Easing.back(1.8)));
  return <>{[2, 1, 0].map((i) => <Sprite key={i} v={v} p={p} src={P(`bill${[0, 1, 3][i]}.png`)} size={104 * s * k} aspect={1.95} dir={[78, 100, 60][i]} op={op} lift={i === 2 ? 16 : 5} dx={(i - 1) * 16 * s} dy={dy + (i - 1) * 9 * s} filter="brightness(1.12) saturate(1.25)" />)}</>;
};
const Pin: React.FC<{x: number; y: number; at: number; color?: string}> = ({x, y, at, color = M.red}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = clampI(frame, at, at + 8, 0, 1, Easing.out(Easing.back(2)));
  const drop = clampI(frame, at, at + 6, -120, 0, Easing.in(Easing.quad));
  return <g transform={`translate(${x} ${y + drop}) scale(${k})`}><path d="M0 0C-9 -26 -30 -38 -30 -64A30 30 0 1 1 30 -64C30 -38 9 -26 0 0Z" fill={color} stroke="#fff" strokeWidth={5} /><circle cy={-64} r={11} fill="#fff" /></g>;
};
/** White arrows that ride down the big river: always in the real direction of the water (north here). */
const Flow: React.FC<{v: View; f: number; op: number; a?: number; b?: number}> = ({v, f: fr, op, a = 0.18, b = 0.62}) => {
  if (op <= 0) return null;
  return (
    <g opacity={op}>
      {Array.from({length: 26}, (_, i) => {
        const u = (i / 26 + fr * 0.0011) % 1;
        const e = along(COL, a + (b - a) * u);
        const [x, y] = place(v, e.p);
        if (x < -40 || x > 1740 || y < 200 || y > 2300) return null;
        const o = Math.min(1, u * 8, (1 - u) * 8);
        return <path key={i} d="M-15 -15L6 0L-15 15" transform={`translate(${x} ${y}) rotate(${e.dir + v.rot})`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
      })}
    </g>
  );
};
const Name: React.FC<{v: View; p: LL; t: string; size?: number; rot?: number; op?: number; sea?: boolean; dx?: number; dy?: number}> = ({v, p, t, size = 30, rot = 0, op = 1, sea, dx = 0, dy = 0}) => {
  const [x, y] = place(v, p);
  return op <= 0 ? null : <text x={x + dx} y={y + dy} transform={`rotate(${rot + v.rot} ${x + dx} ${y + dy})`} textAnchor="middle" fontFamily={sea ? SERIF : F.mono} fontStyle={sea ? 'italic' : undefined} fontWeight={800} fontSize={size} letterSpacing={sea ? 1 : size * 0.16} fill={sea ? '#cfe0ff' : '#fff'} stroke="#0b0f18" strokeWidth={size * 0.16} paintOrder="stroke" opacity={op}>{t}</text>;
};

/* ------------------------------------------------------------------ everything that lives on the map */
const between = (x: number, a: number, b: number) => x >= a && x < b;
const TheMap: React.FC = () => {
  const frame = useCurrentFrame();
  if (FILMS.some((r) => between(frame, r[0], r[1])) || between(frame, PHOTO[0], PHOTO[1]) || between(frame, CAL[0], CAL[1]) || between(frame, COUNT[0], END) || frame < W1[0]) return null;
  const quiz = between(frame, QUIZ[0], QUIZ[1]);
  return (
    <TerrainMap keys={CAM} tiles={TILES} cloth={P('cloth.jpg')} night={between(frame, S(2), S(3)) ? 0.75 : between(frame, S(10), wk(10, 11)) ? 0.55 : 0} dim={quiz ? 0.72 : 0} least={between(frame, UPS - 14, UPS + 1) || between(frame, wk(10, 13) - 9, wk(10, 13)) ? 14 : 1}>
      {(v, fr) => {
        const at = (p: LL) => place(v, p);
        const g: React.ReactNode[] = [];
        const top: React.ReactNode[] = [];
        const [bx, by] = at(BAR);
        const [zx, zy] = at(ZONE);
        const [mx, my] = at(MOUTH);
        if (v.z > 95 && !between(frame, wk(6, 26), S(7))) g.push(<Name key="n1" v={v} p={[-122.795, 45.782]} t="Columbia River" sea size={34} rot={-83} dx={-46} />);
        if (between(frame, S(1) - 4, S(2) + 4)) {
          g.push(<Pulse key="p" x={bx} y={by} at={wk(1, 1)} r={230} />, <Pulse key="p2" x={bx} y={by} at={wk(1, 7)} r={230} />, <Tag key="t" x={bx + 100} y={by + 110} t="FOUND HERE" at={wk(1, 1)} color={M.yel} size={34} />);
          top.push(<Money key="m" v={v} p={BAR} at={0} />);
        }
        if (between(frame, S(2) + 2, S(3) - 4)) {
          const e = along(FLIGHT, clampI(fr, wk(2, 1), J1[0] + 10, 0.02, 0.545, Easing.inOut(Easing.quad)));
          const [sx, sy] = at(SEA);
          g.push(<Route key="r0" v={v} pts={FLIGHT} color="#fff" w={4} dash="4 16" op={0.5} />, <Route key="r" v={v} pts={e.upto} w={11} glow />, <circle key="s" cx={sx} cy={sy} r={15} fill="#fff" stroke={M.red} strokeWidth={7} />, <Tag key="st" x={sx + 34} y={sy - 10} t="SEATTLE" at={S(2) + 8} size={40} />);
          top.push(<Sprite key="j" v={v} p={e.p} src={P('jet.png')} size={330} dir={e.dir} lift={62} />);
        }
        if (between(frame, S(3) - 4, S1[0])) {
          const d = clampI(fr, wk(3, 3), wk(3, 8), 0, 1, Easing.inOut(Easing.quad));
          const [rx, ry] = [1.62 * v.z, 1.02 * v.z];
          g.push(<Name key="a" v={v} p={[-122.46, 45.99]} t="Lewis River" sea size={30} op={clampI(fr, wk(3, 9), wk(3, 10))} rot={-8} dy={-30} />);
          g.push(<g key="z" transform={`rotate(${-18 + v.rot} ${zx} ${zy})`}><ellipse cx={zx} cy={zy} rx={rx} ry={ry} fill={M.red} fillOpacity={0.2 * d} /><ellipse cx={zx} cy={zy} rx={rx} ry={ry} fill="none" stroke={M.red} strokeWidth={9} strokeDasharray="30 18" strokeDashoffset={-frame * 0.8} pathLength={undefined} opacity={d} /></g>);
          g.push(<Pin key="pin" x={zx} y={zy} at={wk(3, 9)} />, <Pulse key="pp" x={zx} y={zy} at={wk(3, 9) + 6} r={260} color={M.red} />);
          if (frame < wk(3, 16)) g.push(<Tag key="wa" x={zx - 250} y={zy + 250} t="WASHINGTON STATE" at={wk(3, 14)} size={40} />);
          // search lines sweep the zone
          const sw = clampI(fr, wk(3, 16), wk(3, 22) - 2);
          if (frame >= wk(3, 16)) {
            g.push(<g key="sw" transform={`rotate(${-18 + v.rot} ${zx} ${zy})`}>{Array.from({length: 9}, (_, i) => { const u = Math.min(1, Math.max(0, sw * 9 - i)); const y = zy - ry * 0.8 + (ry * 1.6 * i) / 8; const w = rx * Math.sqrt(Math.max(0, 1 - ((y - zy) / ry) ** 2)); return u > 0 ? <line key={i} x1={i % 2 ? zx + w : zx - w} x2={i % 2 ? zx + w - 2 * w * u : zx - w + 2 * w * u} y1={y} y2={y} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} /> : null; })}</g>);
            g.push(<Cross key="x" x={zx} y={zy} at={wk(3, 22)} s={110} />);
          }
        }
        if (between(frame, S(5) - 4, S(6))) {
          g.push(<Pin key="pin" x={zx} y={zy} at={wk(5, 6)} />, <Tag key="zt" x={zx - 60} y={zy + 56} t="JUMP ZONE" at={wk(5, 11)} color="#fff" bg={M.red} size={36} />);
          const k = clampI(fr, wk(5, 7), wk(5, 9), 0, 1, Easing.inOut(Easing.quad));
          if (k > 0) { const ex = bx + (zx - bx) * k; const ey = by + (zy - by) * k; g.push(<g key="ln" stroke="#fff" strokeWidth={9} strokeLinecap="round"><line x1={bx} y1={by} x2={ex} y2={ey} strokeDasharray="2 24" /></g>, <Tag key="mi" x={(bx + zx) / 2 + 40} y={(by + zy) / 2 + 60} t="ABOUT 20 MILES" at={wk(5, 8)} color={M.ink} bg={M.yel} size={46} />); }
          g.push(<Pulse key="p" x={bx} y={by} at={wk(5, 2)} r={210} />, <Tag key="mt" x={bx + 80} y={by + 105} t="MONEY" at={wk(5, 5)} color={M.yel} size={36} />);
          top.push(<Money key="m" v={v} p={BAR} at={0} />);
        }
        if (between(frame, S(6), M1[0])) {
          const late = frame >= S(7);
          const run = clampI(fr, wk(6, 10), wk(6, 18), 0, 1, Easing.inOut(Easing.quad));
          const quick = clampI(fr, wk(6, 1), wk(6, 5));   // the simple idea first: a line straight along the river
          if (frame < wk(6, 7)) g.push(<Route key="q" v={v} pts={along([...LEWIS, ...UP], quick).upto} color={M.yel} w={10} dash="2 22" />);
          g.push(<Flow key="f" v={v} f={fr} op={clampI(fr, wk(6, 16), wk(6, 18))} />);
          if (run > 0) { const e = along(LEWIS, run); g.push(<Route key="l" v={v} pts={e.upto} color="#58a6ff" w={13} glow />); if (run < 1) { const [x, y] = at(e.p); g.push(<circle key="h" cx={x} cy={y} r={17} fill="#fff" />); } }
          if (between(frame, wk(6, 9), wk(6, 17))) g.push(<Name key="ln" v={v} p={[-122.66, 45.94]} t="Lewis River" sea size={36} rot={18} dy={-46} op={clampI(fr, wk(6, 9), wk(6, 10))} />);
          g.push(<Pin key="pin" x={zx} y={zy} at={0} />);
          if (frame >= wk(6, 17)) g.push(<Pulse key="mp" x={mx} y={my} at={wk(6, 19)} r={230} color="#58a6ff" />, frame < wk(6, 22) ? <Tag key="j" x={mx + 60} y={my - 60} t="RIVERS MEET" at={wk(6, 19)} size={42} /> : <g key="j2" />);
          if (frame >= wk(6, 20)) {
            g.push(<Pulse key="b1" x={bx} y={by} at={wk(6, 23)} r={250} />, <Tag key="b2" x={bx + 90} y={by + 120} t="MONEY" at={wk(6, 21)} color={M.yel} size={44} />);
            top.push(<Money key="m" v={v} p={BAR} at={0} s={1.25} />);
            const u = clampI(fr, wk(6, 28), UPS, 0, 0.86, Easing.in(Easing.quad)) - (frame > UPS ? 0.12 * clampI(fr, UPS, UPS + 26, 0, 1, Easing.out(Easing.quad)) : 0);
            if (u > 0.02) { const e = along(UP, u); const [x, y] = at(e.p); g.push(<Route key="u" v={v} pts={e.upto} color={M.red} w={19} glow />, <path key="uh" d="M-34 -36L26 0L-34 36Z" transform={`translate(${x} ${y}) rotate(${e.dir + v.rot})`} fill={M.red} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />, <Cross key="ux" x={x + 6} y={y} at={UPS + 4} s={74} />); }
            if (!late) g.push(<Tag key="fl" x={at([-122.79, 45.80])[0] - 330} y={at([-122.79, 45.80])[1] + 90} t="WATER FLOWS NORTH" at={wk(6, 26)} color="#fff" bg="#1d5fc4" size={31} />);
          }
        }
        if (between(frame, S(10) - 6, F1[0])) {
          const ghost = clampI(fr, wk(10, 4), wk(10, 7), 1, 0.25);
          const falls = clampI(fr, S(10), wk(10, 2), -420, 0, Easing.in(Easing.quad));
          const falls2 = clampI(fr, wk(10, 11) - 2, wk(10, 13), -520, 0, Easing.in(Easing.quad));
          const RV: LL = COL[near(BAR)];
          const [x, y] = at(RV);
          if (frame < wk(10, 11) - 2) { top.push(<Money key="a" v={v} p={RV} at={S(10) - 6} dy={falls} op={ghost} s={1.1} />); g.push(<Pulse key="sp" x={x} y={y} at={wk(10, 2)} r={230} color="#fff" />, <Tag key="d" x={x - 190} y={y + 150} t="NOV 24, 1971" at={wk(10, 2)} size={52} />, <Cross key="x" x={x + 20} y={y + 40} at={wk(10, 4)} s={150} />); }
          else { top.push(<Money key="b" v={v} p={RV} at={wk(10, 11) - 2} dy={falls2} s={1.35} />); g.push(<Pulse key="sp2" x={x} y={y} at={wk(10, 13)} r={420} n={5} />); }
          g.push(<Flow key="f" v={v} f={fr} op={0.7} />);
        }
        if (quiz) g.push(<Flow key="f" v={v} f={fr} op={0.5} />);
        return {svg: <>{g}</>, top: <>{top}</>};
      }}
    </TerrainMap>
  );
};

/* ------------------------------------------------------------------ full-screen scenes */
/** Frame 1: the famous FBI sketch + the promise. */
const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= W1[0]) return null;
  const k = frame / W1[0];
  return (
    <AbsoluteFill style={{background: '#0a0d14', overflow: 'hidden'}}>
      <Img src={staticFile('dbcooper2/cover.jpg')} style={{position: 'absolute', left: 0, top: -20, width: 1080, transform: `scale(${1.02 + 0.07 * k})`, transformOrigin: '50% 38%', filter: 'contrast(1.12) brightness(0.92) sepia(0.12)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{Array.from({length: 70}, (_, i) => { const y = (rnd(i) * 2100 + frame * (46 + 22 * rnd(i + 9))) % 2100 - 120; const x = rnd(i + 300) * 1250 - y * 0.12; return <line key={i} x1={x} y1={y} x2={x - 11} y2={y + 92} stroke="#cfdcff" strokeWidth={2.5} opacity={0.16 + 0.22 * rnd(i + 50)} />; })}</svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,11,18,0.55) 0%, rgba(8,11,18,0) 14%, rgba(8,11,18,0) 42%, rgba(8,11,18,0.94) 57%, rgb(8,11,18) 100%)'}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: 975, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 22px'}}>D.B. COOPER · FBI SKETCH</div>
        <div style={{fontFamily: F.head, fontSize: 150, lineHeight: 1.0, color: PAPER_T, marginTop: 8, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>THE MONEY<br /><span style={{color: HI}}>CAME LATER.</span></div>
      </div>
    </AbsoluteFill>
  );
};
/** Calendar leaf; pages tear off to show time passing. */
const Leaf: React.FC<{at: number; until: number; from: number; to: number; x?: number; y?: number; s?: number}> = ({at, until, from, to, x = 540, y = 330, s = 1}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 9);
  const names = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', '?'];
  const u = clampI(frame, from, to, 0, names.length - 1);
  const i = Math.floor(u);
  const t = u - i;
  const page = (n: string, st: React.CSSProperties, key: string) => (
    <div key={key} style={{position: 'absolute', inset: 0, background: M.paper, border: `7px solid ${INK}`, borderRadius: 10, overflow: 'hidden', ...st}}>
      <div style={{height: 78, background: RED, color: '#fff', fontFamily: F.mono, fontWeight: 800, fontSize: 42, letterSpacing: 4, textAlign: 'center', lineHeight: '78px'}}>{n === 'NOV' ? '1971' : n === '?' ? 'MONTHS LATER' : n === 'DEC' ? '1971' : '1972'}</div>
      <div style={{fontFamily: F.head, fontSize: n === '?' ? 250 : 200, lineHeight: n === '?' ? '250px' : '260px', textAlign: 'center', color: INK}}>{n}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x - 230, top: y - 180, width: 460, height: 370, transform: `scale(${e.s * s})`, perspective: 1200, filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.6))'}}>
      {i + 1 < names.length ? page(names[i + 1], {}, 'b') : null}
      {page(names[i], {transformOrigin: '50% 0', transform: `rotateX(${t * 100}deg) translateY(${t * -40}px)`, opacity: t > 0.9 ? 0 : 1}, 'a')}
    </div>
  );
};
const Photo: React.FC = () => {
  const frame = useCurrentFrame();
  const k = clampI(frame, PHOTO[0], PHOTO[1]);
  const m = wk(4, 25);
  return (
    <Full r={PHOTO}>
      <Img src={staticFile('dbcooper/photos/money.jpg')} style={{position: 'absolute', left: -620, top: 330, width: 1900, transform: `scale(${1.0 + 0.10 * k})`, transformOrigin: '55% 45%'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 380, background: 'linear-gradient(#0a0d14 82%, rgba(10,13,20,0))'}} /><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(rgba(10,13,20,0), #0a0d14 30%)'}} />
      <Head at={PHOTO[0]} until={wk(4, 26)} kick="THE REAL NOTES · FBI" text="SERIAL NUMBERS" top={150} size={130} />
      <Head at={wk(4, 26)} until={PHOTO[1] + 9} kick="CONFIRMED BY THE FBI" text={<span style={{color: M.yel}}>COOPER’S MONEY</span>} top={150} size={140} />
      {frame >= m ? <div style={{position: 'absolute', left: 540, top: 960, transform: `translate(-50%, -50%) rotate(-7deg) scale(${1 + 0.9 * (1 - clampI(frame, m, m + 6, 0, 1, Easing.out(Easing.cubic)))})`, opacity: clampI(frame, m, m + 3), border: `14px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.82)', fontFamily: F.head, fontSize: 190, padding: '0 46px 10px', letterSpacing: 6}}>MATCH</div> : null}
    </Full>
  );
};
/** Twelve months in a ring: the algae's season lights up, November stays dark. */
const Months: React.FC = () => {
  const frame = useCurrentFrame();
  const N = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const warm = wk(9, 17);
  const nov = wk(9, 23);
  return (
    <Full r={CAL}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 44%, #1d3247 0%, #0a0f18 62%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 850) scale(${clampI(frame, CAL[0], CAL[0] + 12, 0.6, 1, Easing.out(Easing.back(1.3)))}) rotate(${clampI(frame, CAL[0], CAL[1], -3, 3)})`}>
          {N.map((n, i) => {
            const on = i >= 4 && i <= 8 ? clampI(frame, warm + (i - 4) * 4, warm + 9 + (i - 4) * 4) : 0;
            const isN = i === 10 && frame >= nov;
            const a0 = ((i * 30 - 104) * Math.PI) / 180; const a1 = ((i * 30 - 76.5) * Math.PI) / 180; const R = 440 + 16 * on; const r = 200;
            const p = (q: number, a: number) => `${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`;
            const m = (a0 + a1) / 2;
            return (
              <g key={n}>
                <path d={`M${p(r, a0)}L${p(R, a0)}A${R} ${R} 0 0 1 ${p(R, a1)}L${p(r, a1)}A${r} ${r} 0 0 0 ${p(r, a0)}Z`} fill={isN ? RED : on > 0 ? `rgba(244,196,48,${0.25 + 0.75 * on})` : '#26364a'} stroke="#0a0f18" strokeWidth={4} />
                <text x={325 * Math.cos(m)} y={325 * Math.sin(m) + 17} textAnchor="middle" fontFamily={F.head} fontSize={isN ? 66 : 50} fill={on > 0.5 ? INK : '#fff'}>{n}</text>
              </g>
            );
          })}
          <circle r={180} fill="#0d1622" stroke="#3b5472" strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i} transform={`rotate(${i * 45 + frame * 0.5})`}><rect x={12} y={-9} width={120} height={18} rx={9} fill={M.yel} opacity={0.9} /><circle cx={132} r={14} fill={M.yel} /></g>)}
        </g>
      </svg>
      <Head at={CAL[0] + 2} until={nov} kick="WHEN IT BLOOMS" text={<span style={{color: M.yel}}>WARMER MONTHS</span>} top={165} size={130} />
      <Head at={nov} until={CAL[1] + 8} kick="COOPER JUMPED" text="NOT IN NOVEMBER" top={165} size={128} />
    </Full>
  );
};
/** Ten thousand notes, 290 found. */
const CW = 9.4; const RH = 9.4;
const cell = (i: number) => `M${((i % 100) * CW + 1).toFixed(1)} ${(Math.floor(i / 100) * RH + 1).toFixed(1)}h7.4v5.4h-7.4z`;
const ALL = Array.from({length: 10000}, (_, i) => cell(i));
const FOUND = ALL.slice(0, 290).join('');
const ALL_D = ALL.join('');
const LOST = ALL.slice(290).join('');
const Count: React.FC = () => {
  const frame = useCurrentFrame();
  const a = wk(13, 6) - 5; const ten = wk(13, 12); const got = wk(13, 18); const lost = wk(13, 24);
  const rows = clampI(frame, ten - 12, ten + 22, 0, 100);
  const n1 = Math.round(clampI(frame, ten - 12, ten + 22, 0, 10000)); const n2 = Math.round(clampI(frame, got, got + 24, 0, 290)); const n3 = Math.round(clampI(frame, lost, lost + 40, 0, 9710));
  const red = clampI(frame, lost, lost + 12);
  const opts: [LucideIcon, string][] = [[CloudRain, 'LAY IN THE WILD'], [Search, 'A STRANGER'], [Footprints, 'COOPER HIMSELF']];
  return (
    <Full r={COUNT}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 44%, #182231 0%, #090c12 70%)'}} />
      {frame < a ? opts.map(([I, t], i) => {
        const e = enter(frame, COUNT[0] + 2 + i * 4, 10); const st = wk(13, 2) + i * 4;
        return <div key={t} style={{position: 'absolute', left: 80, right: 80, top: 330 + i * 300, height: 250, background: PAPER_T, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', transform: `translateX(${(1 - e.s) * -500}px)`}}><I size={130} color={INK} strokeWidth={2.2} /><div style={{fontFamily: F.head, fontSize: 70, color: INK, lineHeight: 1}}>{t}</div>{frame >= st ? <div style={{position: 'absolute', right: 14, top: 74, transform: `rotate(-9deg) scale(${1 + 0.8 * (1 - clampI(frame, st, st + 5))})`, border: `9px solid ${RED}`, color: RED, background: 'rgba(242,230,204,0.85)', fontFamily: F.head, fontSize: 54, padding: '0 14px 4px'}}>UNPROVED</div> : null}</div>;
      }) : (
        <>
          <svg width={940} height={945} style={{position: 'absolute', left: 70, top: 428, overflow: 'visible', transform: `scale(${clampI(frame, a, COUNT[1], 1, 1.03)})`}}>
            <defs><clipPath id="cr"><rect width={940} height={rows * RH} /></clipPath></defs>
            <path d={ALL_D} fill="#33415a" opacity={clampI(frame, a, a + 10)} />
            <g clipPath="url(#cr)">
              <path d={LOST} fill={red > 0 ? RED : '#a9bd74'} opacity={red > 0 ? 0.62 + 0.3 * (1 - red) + 0.12 * Math.sin(frame / 7) * red : 0.85} />
              <path d={FOUND} fill={frame >= got ? M.yel : '#a9bd74'} opacity={frame >= got ? 1 : 0.85} />
            </g>
            {frame >= got ? <rect x={-9} y={-9} width={958} height={3 * RH + 14} fill="none" stroke={M.yel} strokeWidth={7} opacity={clampI(frame, got, got + 6)} /> : null}
          </svg>
          <Head at={a} until={ten - 13} kick="COUNT WHAT IS" text="MISSING" top={150} size={150} />
          <Head at={ten - 12} until={got - 1} kick="HE TOOK" text={`${n1.toLocaleString('en-US')} BILLS`} top={150} size={150} />
          <Head at={got - 1} until={lost - 1} kick="THE BOY FOUND" text={<span style={{color: M.yel}}>{n2}</span>} top={140} size={190} />
          <Head at={lost - 1} until={COUNT[1] + 8} kick="NEVER FOUND" text={<span style={{color: '#ff5a4e'}}>{n3.toLocaleString('en-US')}</span>} top={140} size={190} />
        </>
      )}
    </Full>
  );
};
/** The FBI's list of serial numbers (digits masked: this is a drawing, not the list). */
const List: React.FC = () => {
  const frame = useCurrentFrame();
  const chk = wk(14, 6) - 4;
  const scroll = clampI(frame, LIST[0], chk, 0, -620, Easing.inOut(Easing.quad));
  const z = clampI(frame, chk, chk + 12, 0, 1, whip);
  const t = clampI(frame, chk + 6, LIST[1]);
  return (
    <Full r={LIST} paper>
      <div style={{position: 'absolute', left: 90, right: 90, top: 330 + scroll, opacity: 1 - z}}>
        {Array.from({length: 30}, (_, r) => <div key={r} style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 800, fontSize: 40, color: INK, height: 62, borderBottom: '2px solid rgba(22,24,29,0.2)', alignItems: 'center'}}>{[0, 1, 2].map((c) => <span key={c}>{'ABCDEFGHKL'[Math.floor(rnd(r * 3 + c) * 10)]}▇▇▇▇{Math.floor(rnd(r * 7 + c) * 90 + 10)}</span>)}</div>)}
      </div>
      {frame < chk + 8 ? <div style={{position: 'absolute', left: 40, right: 40, top: 520 + 480 * ((frame - LIST[0]) % 46) / 46, height: 74, background: 'rgba(244,196,48,0.45)', border: `5px solid ${INK}`}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 350, background: 'linear-gradient(#0a0d14 84%, rgba(10,13,20,0))'}} />
      {z > 0 ? <AbsoluteFill style={{background: `rgba(10,13,20,${0.94 * z})`}}>
        {[4, 0, 2].map((b, i) => { const s = enter(frame, chk + 6 + i * 5, 12); return <Img key={b} src={staticFile(P(`bill${b}.png`))} style={{position: 'absolute', left: [70, 400, 690][i], top: [470, 400, 500][i] + 14 * Math.sin(frame / 16 + i), width: [400, 330, 340][i], transform: `rotate(${[-9, 3, 11][i] + 3 * t}deg) scale(${s.s})`, filter: 'drop-shadow(0 24px 24px rgba(0,0,0,0.7))'}} />; })}
      </AbsoluteFill> : null}
      <Head at={LIST[0] + 6} until={chk} kick="THE FBI LIST" text="EVERY SERIAL NUMBER" top={150} size={106} />
      <Head at={chk} until={S(15) - 2} kick="STILL OUT THERE" text={<span style={{color: M.yel}}>CHECK YOUR OLD $20s</span>} top={150} size={110} />
      <Head at={S(15) - 2} until={LIST[1] + 8} kick="CHRONOS GALAXY" text="EVERY STORY IS TRUE" top={150} size={106} />
      {frame >= S(15) + 2 ? <div style={{position: 'absolute', left: 540, top: 1160, transform: `translate(-50%, 0) scale(${enter(frame, S(15) + 2).s * (1 + 0.05 * Math.sin(frame / 4))})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 84, letterSpacing: 3}}>FOLLOW +</div> : null}
    </Full>
  );
};
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const a = wk(15, 13);
  if (frame < a) return null;
  const e = enter(frame, a);
  return (
    <div style={{position: 'absolute', left: 290, top: 470, width: 500, transform: `rotate(-2deg) scale(${e.s * (1 + 0.01 * Math.sin(frame / 9))})`, transformOrigin: '50% 100%'}}>
      <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 12, boxShadow: `14px 14px 0 ${OVER}`}}><Img src={staticFile('dbcooper2/part1.jpg')} style={{width: '100%', display: 'block'}} /></div>
      <div style={{position: 'absolute', left: -60, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · D.B. COOPER PART 1</div>
    </div>
  );
};

/** Keeps text readable over the 3D film: dark behind the quiz answer, soft dark at the top of the bright shots. */
const Shade: React.FC = () => {
  const frame = useCurrentFrame();
  if (!FILMS.some((r) => between(frame, r[0], r[1]))) return null;
  const k = between(frame, D1[0], D1[1]) ? clampI(frame, wk(9, 2) - 2, wk(9, 2) + 8, 0.8, 0) : 0;
  return <><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,9,16,0.6) 0%, rgba(6,9,16,0.42) 17%, rgba(6,9,16,0) 27%)'}} />{k > 0 ? <AbsoluteFill style={{background: `rgba(6,9,16,${k})`}} /> : null}</>;
};

const LINE_TIME = ['NOV 1971', 'BY THE RIVER', '24 NOV 1971', 'NOV 1971', 'FEB 1980', 'THE PROBLEM', 'THE RIVERS', 'AUG 2020', 'YOUR GUESS', 'UNDER GLASS', 'THE ANSWER', 'THEORY 1', 'THEORY 2 · 3', 'STILL MISSING', 'TODAY', 'WATCH NEXT'];
const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>D.B. COOPER · PART 2</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T, background: 'rgba(8,9,12,0.7)', padding: '5px 12px'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />{LINE_TIME[i]}
      </div>
    </>
  );
};
/** Small note under the picture: what is real, what is estimated, what is a drawing. */
const ILL = '3D ILLUSTRATION';
const NOTES: [number, number, string][] = [
  [0, 0, 'FBI SKETCH · PUBLIC DOMAIN'], [W1[0], W1[1], ILL], [S(1), S(2) - 2, 'REAL TERRAIN · SRTM / OPENSTREETMAP'], [S(2) + 6, J1[0], 'ROUTE SIMPLIFIED'], [J1[0], J1[1], ILL], [wk(3, 3), S1[0] - 14, 'FBI ESTIMATE, 1971 · OTHER ZONES HAVE BEEN SUGGESTED'], [S1[0], S1[1], ILL],
  [PHOTO[0], PHOTO[1], 'PHOTO: FBI · PUBLIC DOMAIN'], [M1[0], M1[1], ILL], [D1[0] + 30, D1[1], ILL + ' · DIATOMS'], [CAL[0], CAL[1], 'KAYE & MELTZER, 2020 · ONE BILL TESTED'], [F1[0], C1[1], ILL + ' · THEORY'], [LIST[0], wk(14, 6), 'DRAWING · NUMBERS HIDDEN'], [J2[0], END, ILL],
];
const Note: React.FC = () => {
  const frame = useCurrentFrame();
  const n = NOTES.find((x) => frame >= x[0] && frame < x[1]);
  return n ? <div style={{position: 'absolute', right: 40, top: 1326, fontFamily: F.mono, fontWeight: 800, fontSize: 19, letterSpacing: 2, color: '#fff', opacity: 0.85, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>{n[2]}</div> : null;
};
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <Img src={staticFile(P('cloth.jpg'))} style={{position: 'absolute', left: -200 + ((frame * 71) % 180), top: -200 + ((frame * 113) % 180), width: 1500, height: 2400, mixBlendMode: 'overlay', opacity: 0.1}} />;
};

/* ------------------------------------------------------------------ sound */
type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const JF = wk(2, 12) + 4;
const SFX: Fx[] = [
  {at: 0, file: 'impact', vol: 0.4, shake: 6}, {at: 0, file: 'lk-rain', vol: 0.2, until: S(1)}, {at: 0, file: 'thunder', vol: 0.3, until: W1[0] + 20}, {at: W1[0], file: 'a8-splash', vol: 0.3}, {at: W1[0], file: 'lc-waves', vol: 0.22, until: S(1)},
  {at: wk(0, 14) - 10, file: 'np-page', vol: 0.4}, {at: wk(0, 14), file: 'an-paper', vol: 0.35},
  {at: wk(1, 1), file: 'm2-ping', vol: 0.45}, {at: wk(1, 8), file: 'pop', vol: 0.4}, {at: wk(1, 10), file: 'pop', vol: 0.4}, {at: S(2), file: 'jet', vol: 0.3, until: J1[0]}, {at: wk(2, 2), file: 'pop', vol: 0.3}, {at: wk(2, 8), file: 'hit', vol: 0.35},
  {at: J1[0], file: 'lk-wind', vol: 0.42, until: J1[1]}, {at: J1[0], file: 'lk-rain', vol: 0.2, until: J1[1]}, {at: JF - 14, file: 'thunder', vol: 0.5, until: J1[1] + 10, shake: 6}, {at: JF, file: 'whoosh', vol: 0.4}, {at: JF + 34, file: 'np-thunder', vol: 0.35, until: S(3) + 20},
  {at: wk(3, 3), file: 'bk-write', vol: 0.35, until: wk(3, 8)}, {at: wk(3, 9), file: 'hit', vol: 0.45, shake: 4}, {at: wk(3, 12), file: 'ct-owl', vol: 0.2}, {at: wk(3, 16), file: 'ct-twigs', vol: 0.3, until: wk(3, 22)}, {at: wk(3, 16), file: 'ticks-fast', vol: 0.16, until: wk(3, 22)}, {at: wk(3, 22), file: 'az-stamp', vol: 0.45, shake: 4},
  {at: S1[0], file: 'lc-waves', vol: 0.2, until: S1[1]}, {at: wk(4, 6), file: 'bk-dirt', vol: 0.4, until: wk(4, 9)}, {at: wk(4, 9), file: 'bk-dirt', vol: 0.4, until: wk(4, 13)}, {at: wk(4, 13), file: 'bk-pebbles', vol: 0.35}, {at: wk(4, 15), file: 'chime', vol: 0.3},
  {at: PHOTO[0], file: 'a8-shutter', vol: 0.4}, {at: wk(4, 25), file: 'az-stamp', vol: 0.6, shake: 6}, {at: wk(5, 0), file: 'az-stamp', vol: 0.4}, {at: wk(5, 7), file: 'ticks-fast', vol: 0.22, until: wk(5, 9)}, {at: wk(5, 9), file: 'hit', vol: 0.35},
  {at: wk(6, 6), file: 'glitch', vol: 0.3}, {at: wk(6, 9), file: 'an-river', vol: 0.26, until: UPS}, {at: wk(6, 19), file: 'm2-ping', vol: 0.45}, {at: wk(6, 23), file: 'm2-ping', vol: 0.4}, {at: wk(6, 25), file: 'riser', vol: 0.26, until: UPS}, {at: UPS, file: 'impact', vol: 0.6, shake: 9}, {at: UPS + 4, file: 'm2-low', vol: 0.5},
  {at: S(7), file: 'di-tick', vol: 0.28, until: M1[0]}, {at: M1[0], file: 'la-hum', vol: 0.14, until: M1[1]}, {at: wk(7, 13), file: 'ch-switch', vol: 0.35}, {at: wk(7, 16), file: 'a8-swell', vol: 0.2, until: M1[1]},
  {at: wk(8, 2), file: 'pop', vol: 0.4}, {at: wk(8, 5), file: 'pop', vol: 0.4}, {at: wk(8, 8), file: 'pop', vol: 0.4}, {at: f(word(8, 10).end) + 4, file: 'di-tick', vol: 0.32, until: S(9)}, {at: REVEAL, file: 'chime', vol: 0.5}, {at: D1[0], file: 'ch-under', vol: 0.24, until: D1[1]},
  {at: wk(9, 17), file: 'a8-sparkle', vol: 0.25}, {at: wk(9, 23), file: 'hit', vol: 0.5, shake: 5}, {at: wk(10, 2), file: 'a8-splash', vol: 0.3}, {at: wk(10, 4), file: 'glitch', vol: 0.3}, {at: wk(10, 13), file: 'ku-splash', vol: 0.4, shake: 4}, {at: wk(10, 13) + 3, file: 'm2-low', vol: 0.4},
  {at: F1[0], file: 'lk-rain', vol: 0.24, until: C1[0]}, {at: F1[0], file: 'an-river', vol: 0.14, until: F1[1]}, {at: wk(11, 13), file: 'a8-splash', vol: 0.22}, {at: P1[0], file: 'ct-twigs', vol: 0.3, until: P1[1]}, {at: wk(12, 3) - 4, file: 'ch-switch', vol: 0.45}, {at: C1[0], file: 'sc-step', vol: 0.35, until: C1[1]}, {at: wk(12, 12), file: 'm2-low', vol: 0.5}, {at: C1[0], file: 'lc-waves', vol: 0.16, until: C1[1]},
  {at: wk(13, 2), file: 'az-stamp', vol: 0.35}, {at: wk(13, 2) + 4, file: 'az-stamp', vol: 0.35}, {at: wk(13, 2) + 8, file: 'az-stamp', vol: 0.35}, {at: wk(13, 12) - 12, file: 'ticks-fast', vol: 0.3, until: wk(13, 12) + 22}, {at: wk(13, 18), file: 'chime', vol: 0.35}, {at: wk(13, 24), file: 'ticks-fast', vol: 0.3, until: wk(13, 24) + 40}, {at: wk(13, 31), file: 'hit', vol: 0.45, shake: 4},
  {at: LIST[0], file: 'bk-paper', vol: 0.35}, {at: wk(14, 6), file: 'whoosh', vol: 0.25}, {at: wk(14, 8), file: 'an-paper', vol: 0.35}, {at: S(15) + 2, file: 'pop', vol: 0.4}, {at: J2[0], file: 'lk-wind', vol: 0.4, until: END}, {at: J2[0] + 16, file: 'thunder', vol: 0.45, until: END}, {at: wk(15, 13), file: 'pop', vol: 0.4},
];
const SHAKES = SFX.filter((x) => x.shake);
const WHOOSH = [S(1), S(2) + 2, S(3) + 1, wk(3, 6), S1[0] - 10, wk(5, 3), wk(6, 9), wk(6, 20), QUIZ[0], CAL[0], wk(10, 10), F1[0], P1[0], C1[0], COUNT[0]];
const MIXER = createMix(T.lines, END, {dips: [UPS, wk(4, 25), REVEAL, wk(13, 24)], musicGain: 0.8, musicUnderVoice: 0.65, intensity: (x) => (x > wk(6, 28) && x < wk(7, 0) + 20 ? interpolate(x, [wk(6, 28), UPS - 2, wk(7, 0), wk(7, 0) + 20], [1, 0.1, 0.15, 1], {extrapolateRight: 'clamp'}) : 1)});
const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const fr = useCurrentFrame();
  let sx = 0; let sy = 0;
  for (const s of SHAKES) { const d = fr - s.at; if (d < 0 || d > 14) continue; const a = (s.shake as number) * (1 - d / 14) ** 2; sx += Math.sin(d * 2.7 + s.at) * a; sy += Math.cos(d * 3.1 + s.at) * a; }
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(1.012)`}}>{children}</AbsoluteFill>;
};
/** One highlighted keyword per caption line (word index per line). */
const KEYS = [[0, 14], [1, 11], [2, 8], [3, 22], [4, 27], [5, 8], [6, 31], [7, 10], [8, 6], [9, 23], [10, 14], [11, 4], [12, 2], [13, 24], [14, 9], [15, 2]].map(([l, k]) => wt(l, k));

export const DBCooper2: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const sound = stem !== 'all';
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONT_LOADS, ...MAP_FONTS].map((x) => document.fonts.load(x).catch(() => null))).then(() => document.fonts.ready).then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound ? null : (
        <>
          <IconCss />
          <Camera>
            <TheMap />
            {FILMS.map((r) => <Sequence key={r[0]} from={r[0]} durationInFrames={r[1] - r[0]}><OffthreadVideo src={staticFile(FILM)} muted startFrom={r[0]} style={{width: '100%', height: '100%', objectFit: 'cover', transform: r === J1 ? 'translateY(-330px) scale(1.35)' : undefined}} /></Sequence>)}
            <Shade />
            <Hero />
            <Photo />
            <Months />
            <Count />
            <List />
          </Camera>
          <Grain />
          <Leaf at={W1[0] + 6} until={W1[1]} from={wk(0, 9)} to={wk(0, 15)} />
          <Head at={S(1)} until={S(2) - 2} kick="FOR ALL THAT TIME" text="WHERE WAS IT?" top={170} size={140} />
          <div style={{position: 'absolute', left: 250, top: 420}}><Badge I={User} at={wk(1, 8)} until={S(2)} size={210} /></div><div style={{position: 'absolute', left: 620, top: 420}}><Badge I={Waves} at={wk(1, 10)} until={S(2)} size={210} color="#1d5fc4" /></div>
          <Head at={S(2) + 2} until={wk(2, 8) - 2} kick="NOVEMBER 24" text="1971" top={165} size={210} />
          <Head at={wk(2, 8) - 2} until={J1[0] + 12} kick="THE RANSOM" text={<span style={{color: M.yel}}>$200,000</span>} top={165} size={200} />
          <Head at={wk(2, 18) - 4} until={J1[1]} text="NEVER SEEN AGAIN" top={170} size={126} />
          <Head at={S(3) + 8} until={wk(3, 9) - 3} kick="FBI SEARCH AREA" text="HE LANDED HERE?" top={165} size={132} />
          <Head at={wk(3, 16) - 2} until={wk(3, 22) - 1} kick="1971" text="WEEKS OF SEARCHING" top={165} size={112} />
          <Head at={wk(3, 22) - 1} until={wk(4, 0) - 3} text="NOTHING." top={175} size={190} />
          <Head at={wk(4, 0) - 2} until={S1[0] + 26} kick="FEBRUARY 1980" text="NINE YEARS LATER" top={165} size={128} />
          <Head at={wk(4, 15) - 2} until={S1[1]} kick="IN THE SAND" text={<span style={{color: M.yel}}>3 BUNDLES OF $20s</span>} top={165} size={118} />
          <Head at={S(5) - 2} until={wk(5, 2) + 4} text="CASE SOLVED?" top={175} size={160} />
          <Head at={wk(6, 2) - 2} until={wk(6, 6) - 2} text="THE RIVER DID IT?" top={175} size={130} />
          <Head at={wk(6, 6) - 1} until={wk(6, 10)} text={<span style={{color: M.yel}}>LOOK AGAIN</span>} top={175} size={160} />
          <Head at={UPS - 2} until={S(7) - 1} text={<span style={{color: '#ff5a4e'}}>UPSTREAM?</span>} top={165} size={200} />
          <Head at={S(7)} until={M1[0]} text="SO WHEN?" top={170} size={190} />
          <Head at={wk(7, 8) - 2} until={wk(7, 16) - 3} kick="SCIENTISTS TEST ONE BILL" text="2020" top={150} size={200} />
          <Head at={wk(7, 16) - 2} until={M1[1]} text={<span style={{color: M.yel}}>IT GAVE A DATE</span>} top={160} size={136} />
          <Quiz at={QUIZ[0] + 2} until={wk(9, 2) + 6} reveal={REVEAL} answer={1} title="WHAT GAVE THEM THE DATE?" opts={[['THE INK', wk(8, 2), Droplet], ['TINY ALGAE', wk(8, 5), Sprout], ['A FINGERPRINT', wk(8, 8), Fingerprint]]} />
          <Head at={wk(9, 2) + 7} until={D1[1]} kick="TOO SMALL TO SEE" text={<span style={{color: M.yel}}>RIVER ALGAE</span>} top={160} size={150} />
          <Head at={wk(10, 3)} until={wk(10, 11) - 2} kick="THAT NIGHT?" text="PROBABLY NOT" top={165} size={140} />
          <Head at={wk(10, 13) - 2} until={F1[0]} kick="IN THE WATER" text={<span style={{color: M.yel}}>MONTHS LATER</span>} top={165} size={150} />
          <Head at={F1[0] + 2} until={wk(11, 4) - 4} text="3 POSSIBILITIES" top={170} size={140} />
          <Head at={wk(11, 4) - 3} until={F1[1]} kick="POSSIBILITY 1" text="COOPER DIED" top={160} size={150} />
          <Head at={P1[0] + 2} until={P1[1]} kick="POSSIBILITY 2" text="A STRANGER FOUND IT" top={160} size={112} />
          <Head at={C1[0] + 2} until={C1[1]} kick="POSSIBILITY 3" text={<span style={{color: M.yel}}>COOPER CAME BACK</span>} top={160} size={122} />
          <Head at={J2[0] + 4} until={wk(15, 13) - 2} text="HOW DID HE GET OFF?" top={170} size={116} />
          <Ending />
          <Note />
          <Hud />
          <CaptionBar lines={T.lines} keys={KEYS} />
          <ProgressBar total={END} color={RED} />
        </>
      )}
      {play('voice') ? T.lines.map((l) => <Sequence key={l.index} from={f(l.start)}><Audio src={staticFile(l.file)} /></Sequence>) : null}
      {play('fx') ? WHOOSH.map((a, i) => <Sequence key={`w${i}`} from={Math.max(0, a - 4)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.17, a - 4 + fr)} /></Sequence>) : null}
      {play('fx') ? SFX.map((x, k) => <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}><Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} /></Sequence>) : null}
      {play('music') ? <Audio src={staticFile('dbcooper2/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

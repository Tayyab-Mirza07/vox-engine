import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {Clock, Moon, Phone, PhoneMissed, Plug, Sunrise, Unplug} from 'lucide-react';
import {createTimeline, f, rnd} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import {Cam, LL, M, MAP_FONTS, MapSheet, Route, SERIF, Sprite, along, arcPts, clampI, place, smooth, viewAt} from '../mapkit/kit';
import timings from './timings.json';

/**
 * N VANISHED · MH370 PART 2: "An hour after MH370 vanished, it came back online." First Short in the MAP style (src/mapkit):
 * one continuous camera over a dark printed map, the plane is one red line, every satellite signal is a yellow ring. The 3D props are
 * our own Blender models (scripts/mh370b/props.py). Times are Malaysian time from the ATSB / Malaysian reports. The path after the last
 * radar contact is always dashed and labelled as an estimate. No crew or passenger is named, shown or blamed.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
const word = (line: number, k: number) => (timings.lines[line].sentences.flatMap((s) => s.words))[k];
const wk = (line: number, k: number) => f(word(line, k).start);
const wt = (line: number, k: number) => word(line, k).start;
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const P = (n: string) => `mh370b/props/${n}`;

/* ------------------------------------------------------------------ geography */
const KUL: LL = [101.71, 2.75];
const IGARI: LL = [103.59, 6.94];
const RADAR_END: LL = [96.34, 6.65];
const BEIJING: LL = [116.4, 39.9];
const SAT: LL = [64.5, 0.5];
const LEG1 = smooth([KUL, [102.3, 4.2], [103, 5.7], IGARI]);
/** Turn-back, across the peninsula, past Penang, up the strait (last radar contact 2:22 AM). */
const LEG2 = smooth([IGARI, [103.75, 7.25], [103.35, 7.2], [102.4, 6.3], [101.2, 5.6], [100.2, 5.15], [99.0, 5.9], [97.6, 6.4], RADAR_END]);
const TO_BEIJING = smooth([IGARI, [105.5, 12], [108.5, 20], [113, 31], BEIJING]);
/** Estimated: after 2:22 the only evidence is the seven distances. A straight run south at 93.7°E crosses every ring at the right time. */
const SOUTH = smooth([RADAR_END, [94.4, 7.2], [93.7, 5], [93.7, -6], [93.7, -20], [93.7, -34.6]]);
const R7 = 44.65;
const ARC7 = arcPts(SAT, R7, 98, 141);
const PLANE_DIR = 0;
/** Signals: time label, distance ring (degrees), fraction of SOUTH flown. */
const PINGS: [string, number][] = [['3:41', 29.3], ['4:41', 30.1], ['5:41', 32.7], ['6:41', 36.8], ['8:11', 44.2]];

/* ------------------------------------------------------------------ cues */
const VANISH = wk(0, 1) + 6;
const ONLINE = wk(0, 10);
const SEATS = [wk(2, 3) - 5, wk(2, 9) - 4];
const QUOTE = [S(3), wk(3, 12) - 4];
const DROP = wk(3, 17);
const LOST = wk(4, 23);
const BOX = [S(5), wk(5, 15) - 5];
const LOGON = wk(5, 15) + 6;
const POWER = [S(6), S(7)];
const QUIZ = [S(7), S(8)];
const REVEAL = wk(8, 0);
const SKY = [wk(8, 2) - 6, S(9)];
const CALL = [S(9), S(10)];
const STORM = [wk(11, 18) - 5, S(12)];
const SILENCE = wk(12, 5);
const FUEL = [wk(12, 7) - 6, S(13)];
const BEACH = [S(14), wk(14, 9) + 4];
const REST = [wk(14, 15) - 4, S(15)];
const SEAFLOOR = [wk(15, 3) - 6, S(16)];
const CTA = S(16);

const CAM: Cam[] = [
  {at: 0, c: [102.9, 5.3], z: 4.6, tilt: 20},
  {at: VANISH + 6, c: [103.3, 6.4], z: 5.2, tilt: 20, ease: (t) => t},
  {at: wk(0, 6) - 4, c: [102.8, 6.4], z: 5.0},
  {at: wk(0, 9), c: [97.6, 6.2], z: 4.6, tilt: 18},
  {at: S(1), c: [96.6, 6.0], z: 4.9, ease: (t) => t},
  {at: wk(1, 6), c: [88, -9], z: 1.18, rot: -2, tilt: 14},
  {at: wk(1, 10), c: [89, -14], z: 1.22, rot: -2, ease: (t) => t},
  {at: wk(1, 14), c: [92.4, -33], z: 2.7, tilt: 30},
  {at: S(2) - 1, c: [93, -34], z: 3.0, tilt: 32, ease: (t) => t},
  {at: S(2), c: [102.6, 5.4], z: 3.9},
  {at: SEATS[0], c: [102.6, 5.0], z: 4.5, ease: (t) => t},
  {at: SEATS[1], c: [103, 5], z: 3.4},
  {at: wk(2, 14) + 6, c: [110.5, 19], z: 1.3, rot: 4},
  {at: QUOTE[0], c: [110.5, 19], z: 1.34, ease: (t) => t},
  {at: QUOTE[1], c: [103.2, 6.2], z: 5.4, tilt: 24},
  {at: S(4), c: [103.6, 6.9], z: 6.0, tilt: 24, ease: (t) => t},
  {at: wk(4, 9), c: [103.4, 6.9], z: 5.6, rot: -4},
  {at: wk(4, 14), c: [101, 5.7], z: 4.9, rot: 3},
  {at: LOST, c: [97.3, 6.3], z: 4.9},
  {at: BOX[0], c: [96.8, 6.4], z: 5.3, ease: (t) => t},
  {at: BOX[1], c: [80.5, 3], z: 1.2, tilt: 10},
  {at: POWER[0], c: [80.5, 3], z: 1.27, tilt: 10, ease: (t) => t},
  {at: QUIZ[0], c: [94, 0], z: 1.6},
  {at: QUIZ[1], c: [93, -8], z: 1.8, ease: (t) => t},
  {at: S(10), c: [80, -14], z: 1.2, tilt: 8},
  {at: S(11), c: [80, -16], z: 1.22, tilt: 8, ease: (t) => t},
  {at: wk(11, 13), c: [80, -16], z: 1.16, tilt: 6},
  {at: STORM[0], c: [80, -16], z: 1.13, tilt: 6, ease: (t) => t},
  {at: S(12), c: [92.6, -31], z: 2.5, tilt: 22},
  {at: FUEL[0], c: [93.4, -34], z: 2.9, tilt: 26, ease: (t) => t},
  {at: S(13), c: [86, -15], z: 1.1, tilt: 8},
  {at: wk(13, 10), c: [88, -18], z: 1.2, tilt: 12, ease: (t) => t},
  {at: wk(13, 15), c: [98.5, -26], z: 1.95, rot: -6, tilt: 26},
  {at: BEACH[0], c: [98.2, -27], z: 2.05, rot: -6, tilt: 26, ease: (t) => t},
  {at: BEACH[1], c: [66, -24], z: 1.55},
  {at: REST[0], c: [60, -22], z: 1.9, ease: (t) => t},
  {at: S(15), c: [94, -31], z: 1.9, tilt: 20},
  {at: SEAFLOOR[0], c: [93.4, -34], z: 3.2, tilt: 28, ease: (t) => t},
  {at: CTA, c: [100, 5], z: 2.6},
  {at: END, c: [98, 3], z: 2.9, ease: (t) => t},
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
/** The plane breaks into dots that drift off: it does not explode, it is just no longer on the screen. */
const Dissolve: React.FC<{x: number; y: number; at: number; size: number; color?: string}> = ({x, y, at, size, color = '#fff'}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 46) return null;
  return (
    <g>
      {Array.from({length: 130}, (_, i) => {
        const a = rnd(i) * 6.283;
        const r0 = Math.sqrt(rnd(i + 200)) * size * 0.42;
        const t = Math.max(0, d - rnd(i + 90) * 8) / 38;
        if (t > 1) return null;
        const rr = r0 + (30 + 120 * rnd(i + 400)) * (1 - (1 - t) ** 2);
        return <circle key={i} cx={x + Math.cos(a) * rr} cy={y + Math.sin(a) * rr - 20 * t} r={(1.5 + 5 * rnd(i + 55)) * (1 - t * 0.7)} fill={i % 5 ? color : M.red} opacity={(1 - t) ** 1.3} />;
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
/** Full-screen scene over the map, revealed by a growing circle (iris) or a paper slide. */
const Scene: React.FC<{r: number[]; paper?: boolean; iris?: [number, number]; children: React.ReactNode; bg?: string; cut?: boolean}> = ({r, paper, iris = [540, 860], children, bg = '#0d0f14', cut}) => {
  const frame = useCurrentFrame();
  const out = 7;
  if (frame < r[0] || frame >= r[1] + out) return null;
  const k = cut ? 1 : clampI(frame, r[0], r[0] + 11, 0, 1, Easing.bezier(0.5, 0, 0.1, 1));
  const o = clampI(frame, r[1], r[1] + out, 1, 0);
  const st: React.CSSProperties = paper ? {transform: `translateY(${(1 - k) * 1950}px) rotate(${(1 - k) * 4}deg)`} : {clipPath: k < 1 ? `circle(${k * 1500}px at ${iris[0]}px ${iris[1]}px)` : undefined};
  return (
    <AbsoluteFill style={{...st, opacity: o, background: paper ? M.paper : bg, overflow: 'hidden', boxShadow: '0 -20px 80px rgba(0,0,0,0.7)'}}>
      {paper ? <Img src={staticFile(P('paper.jpg'))} style={{position: 'absolute', inset: -30, width: 1140, height: 1980, transform: `translate(${4 * Math.sin(frame / 40)}px, ${4 * Math.cos(frame / 50)}px)`}} /> : null}
      {children}
      {paper ? <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,40,20,0.35) 100%)'}} /> : <><Img src={staticFile(P('cloth.jpg'))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.45}} /><AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} /></>}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the map */
const TheMap: React.FC = () => {
  const frame = useCurrentFrame();
  const v = viewAt(CAM, frame);
  const at = (p: LL) => place(v, p);
  const line = T.lines.length - 1 - [...Array(T.lines.length).keys()].reverse().findIndex((i) => frame >= S(i));
  // hook: the plane flies its first leg, dissolves, then the signal further west
  const hook = frame < S(1);
  const hk = hook ? clampI(frame, 0, VANISH, 0.55, 0.93) : 0;
  const L = (pts: LL[], t: number) => along(pts, t);
  const els: React.ReactNode[] = [];
  const top: React.ReactNode[] = [];
  const hot = [{name: 'Malaysia', color: line === 2 || line === 3 ? M.red : M.yel, op: hook ? 1 : line === 2 || line === 3 ? 1 : line === 4 ? clampI(frame, S(4), S(4) + 12, 0.55, 0.85) : line === 16 ? 0.9 : clampI(frame, S(1), S(1) + 20, 1, 0.35)}, {name: 'China', color: M.blue, op: line === 2 ? clampI(frame, wk(2, 11), wk(2, 14), 0, 0.95) : 0}];
  const plane = (key: string, pts: LL[], t: number, size: number, op = 1) => {
    const a = L(pts, t);
    top.push(<Sprite key={key} v={v} p={a.p} src={P('jet-top.png')} size={size} dir={a.dir + PLANE_DIR} op={op} />);
    return a;
  };
  if (hook) {
    const a = L(LEG1, hk);
    els.push(<Route key="b" v={v} pts={TO_BEIJING} color="#fff" w={5} dash="4 16" op={0.6} off={-frame} />, <Route key="r" v={v} pts={a.upto} glow op={clampI(frame, wk(0, 6), wk(0, 8), 1, 0.35)} />);
    if (frame < VANISH + 3) plane('p', LEG1, hk, 430, clampI(frame, VANISH - 1, VANISH + 3, 1, 0));
    const [x, y] = at(L(LEG1, 0.93).p);
    els.push(<Dissolve key="d" x={x} y={y} at={VANISH - 1} size={430} />);
    const [sx, sy] = at(RADAR_END);
    if (frame >= ONLINE - 3) {
      els.push(<Pulse key="q" x={sx} y={sy} at={ONLINE} r={420} n={5} life={56} />, <circle key="c" cx={sx} cy={sy} r={17 * clampI(frame, ONLINE - 2, ONLINE + 5, 0, 1, Easing.out(Easing.back(3)))} fill={M.yel} />);
      els.push(<Tag key="t" x={sx - 128} y={sy - 210} t="2:25 AM" at={wk(0, 11)} color={M.yel} size={44} />);
    }
  }
  if (line === 1) {
    const [sx, sy] = at(RADAR_END);
    els.push(<Pulse key="q" x={sx} y={sy} at={wk(1, 5)} r={260} n={4} />, <Pulse key="q2" x={sx} y={sy} at={wk(1, 7) + 2} r={360} n={4} />, <circle key="c" cx={sx} cy={sy} r={12} fill={M.yel} />);
    const sh: LL = [92.6, -34.2];
    const [hx, hy] = at(sh);
    const o = clampI(frame, wk(1, 10), wk(1, 11) + 4);
    if (o > 0) {
      const sw = (frame * 5) % 360;
      els.push(<g key="sc" opacity={o * 0.9}><circle cx={hx} cy={hy} r={300} fill={M.blue} fillOpacity={0.07} stroke={M.blue} strokeWidth={3} strokeDasharray="5 12" /><path d={`M${hx} ${hy} L${hx + 300 * Math.cos((sw * Math.PI) / 180)} ${hy + 300 * Math.sin((sw * Math.PI) / 180)} A300 300 0 0 0 ${hx + 300 * Math.cos(((sw - 42) * Math.PI) / 180)} ${hy + 300 * Math.sin(((sw - 42) * Math.PI) / 180)}Z`} fill={M.blue} opacity={0.34} /></g>);
      top.push(<Sprite key="s" v={v} p={sh} src={P('ship.png')} size={540 * (0.8 + 0.2 * o)} aspect={0.72} op={o} lift={14} dy={-40 + 4 * Math.sin(frame / 12)} />);
    }
  }
  if (line === 2) {
    const [kx, ky] = at(KUL);
    const [bx, by] = at(BEIJING);
    const go = clampI(frame, wk(2, 9), wk(2, 14) + 14, 0, 1, Easing.inOut(Easing.quad));
    if (frame < SEATS[1]) els.push(<Pulse key="q" x={kx} y={ky} at={S(2) + 6} color="#fff" r={130} />);
    els.push(<circle key="k" cx={kx} cy={ky} r={13} fill="#fff" />, <Tag key="kt" x={kx + 30} y={ky + 26} t="KUALA LUMPUR" at={frame < SEATS[1] ? S(2) + 8 : 0} size={30} />);
    if (frame > SEATS[1]) {
      const full = [...LEG1, ...TO_BEIJING.slice(1)];
      els.push(<Route key="r" v={v} pts={full} color="#fff" w={6} dash="3 17" op={0.85} off={-frame * 1.4} />, <Pulse key="qb" x={bx} y={by} at={wk(2, 14)} color="#fff" r={140} />, <circle key="b" cx={bx} cy={by} r={13} fill="#fff" />, <Tag key="bt" x={bx - 70} y={by - 66} t="BEIJING" at={wk(2, 14)} size={38} />);
      plane('p', full, 0.02 + 0.32 * go, 250);
    }
  }
  if (line === 3) {
    const t = clampI(frame, QUOTE[1], DROP + 26, 0.62, 1);
    const a = L(LEG1, t);
    els.push(<Route key="n" v={v} pts={TO_BEIJING} color="#fff" w={5} dash="4 16" op={0.6} off={-frame} />, <Route key="r" v={v} pts={a.upto} glow />);
    const o = clampI(frame, DROP, DROP + 10, 1, 0.16);
    plane('p', LEG1, t, 330, o);
    const [x, y] = at(a.p);
    const gl = frame >= DROP && frame < DROP + 16;
    if (frame < DROP + 16) els.push(<g key="tg" transform={gl ? `translate(${(rnd(frame) - 0.5) * 46} 0)` : undefined} opacity={gl ? (rnd(frame + 9) > 0.45 ? 0.9 : 0.1) : 1}><line x1={x + 60} y1={y - 70} x2={x + 140} y2={y - 176} stroke="#7dff9a" strokeWidth={4} /><Tag x={x + 130} y={y - 200} t={gl ? 'MH3#0  --' : 'MH370'} at={QUOTE[1]} color="#7dff9a" size={44} /></g>);
    // controller's radar sweep, centred on the plane
    const sw = ((frame - QUOTE[1]) * 6) % 360;
    els.unshift(<g key="sw" opacity={0.8} stroke="#7dff9a">{[190, 340, 490].map((r) => <circle key={r} cx={x} cy={y} r={r} fill="none" strokeOpacity={0.25} strokeWidth={2} />)}<path d={`M${x} ${y} L${x + 490 * Math.cos((sw * Math.PI) / 180)} ${y + 490 * Math.sin((sw * Math.PI) / 180)} A490 490 0 0 0 ${x + 490 * Math.cos(((sw - 36) * Math.PI) / 180)} ${y + 490 * Math.sin(((sw - 36) * Math.PI) / 180)}Z`} fill="#7dff9a" fillOpacity={0.14} stroke="none" /></g>);
  }
  if (line === 4 || (line === 5 && frame < BOX[0] + 12)) {
    const t = interpolate(frame, [S(4), wk(4, 9), wk(4, 11), wk(4, 14) + 8, wk(4, 19) + 8, LOST], [0.02, 0.08, 0.2, 0.5, 0.86, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const a = L(LEG2, t);
    els.push(<Route key="n" v={v} pts={TO_BEIJING} color="#fff" w={5} dash="4 16" op={0.3} />, <Route key="1" v={v} pts={LEG1} op={0.75} w={7} />, <Route key="2" v={v} pts={a.upto} glow w={9} />);
    const [x, y] = at(a.p);
    plane('p', LEG2, t, 280, clampI(frame, LOST, LOST + 8, 1, 0));
    if (frame < LOST) els.push(<Pulse key={`q${Math.floor((frame - S(4)) / 40)}`} x={x} y={y} at={S(4) + 40 * Math.floor((frame - S(4)) / 40)} color={M.red} r={230} n={2} life={38} />);
    const [ix, iy] = at(IGARI);
    els.push(<Tag key="i" x={ix + 40} y={iy + 10} t="THE TURN" at={wk(4, 9)} size={34} op={clampI(frame, wk(4, 19), wk(4, 20), 1, 0)} />);
    const [ex, ey] = at(RADAR_END);
    els.push(<Dissolve key="d" x={ex} y={ey} at={LOST} size={260} />, <Cross key="x" x={ex} y={ey} at={LOST + 4} />, <Tag key="xt" x={ex - 40} y={ey - 100} t="LAST RADAR · 2:22 AM" at={LOST + 6} color="#ff8a80" size={34} />);
  }
  const satAt = (dy = 0): [number, number] => { const [x, y] = at(SAT); return [x, y + dy]; };
  if ((line === 5 && frame >= BOX[1] - 12) || line === 7) {
    const [ex, ey] = at(RADAR_END);
    const [sx, sy] = satAt(-20);
    const k = clampI(frame, LOGON, LOGON + 14, 0, 1, Easing.out(Easing.cubic));
    els.push(<Route key="1" v={v} pts={[...LEG1, ...LEG2]} op={0.55} w={5} />, <circle key="c" cx={ex} cy={ey} r={14} fill={M.yel} />, <Pulse key="q" x={ex} y={ey} at={LOGON} r={300} n={5} />, <Pulse key="qs" x={sx} y={sy} at={LOGON + 16} r={240} n={4} color="#fff" />,
      <line key="b" x1={ex} y1={ey} x2={ex + (sx - ex) * k} y2={ey + (sy - ey) * k} stroke={M.yel} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-frame * 6} />, <Tag key="t" x={ex - 330} y={ey - 90} t="ONLINE · 2:25 AM" at={LOGON + 3} color={M.yel} size={36} />);
    top.push(<Sprite key="s" v={v} p={SAT} src={P('sat.png')} size={350} aspect={0.72} filter="brightness(1.9)" dy={-20 + 8 * Math.sin(frame / 20)} lift={60} />);
  }
  if (line === 10 || (line === 11 && frame < STORM[0] + 12)) {
    const [sx, sy] = satAt(-20);
    const step = (i: number) => wk(10, 7) - 26 + i * 27;
    let flown = clampI(frame, S(10), step(0), 0.04, 0.24);
    const FR = [0.24, 0.36, 0.52, 0.7, 0.955];
    for (let i = 1; i < 5; i++) flown = Math.max(flown, clampI(frame, step(i - 1), step(i), FR[i - 1], FR[i]));
    if (line === 11) flown = 0.955;
    const a = L(SOUTH, flown);
    const [x, y] = at(a.p);
    els.push(<Route key="s" v={v} pts={a.upto} dash="14 15" w={7} op={line === 11 ? 0.35 : 0.95} />);
    PINGS.forEach(([t, deg], i) => {
      if (frame < step(i)) return;
      const [px, py] = at(L(SOUTH, FR[i]).p);
      const k = clampI(frame, step(i), step(i) + 10);
      if (line === 10) els.push(<g key={`l${i}`}><line x1={sx} y1={sy} x2={sx + (px - sx) * k} y2={sy + (py - sy) * k} stroke={M.yel} strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-frame * 5} opacity={clampI(frame, step(i) + 14, step(i) + 28, 1, 0.12)} /></g>);
      els.push(<circle key={`c${i}`} cx={px} cy={py} r={13 * k} fill={M.yel} opacity={line === 11 && i < 4 ? 0.3 : 1} />, <Pulse key={`p${i}`} x={px} y={py} at={step(i) + 8} r={150} n={2} life={26} />);
      if (line === 10) els.push(<Tag key={`t${i}`} x={px - 236} y={py} t={`${t} AM`} at={step(i) + 8} color={M.yel} size={32} />);
    });
    if (line === 10) top.push(<Sprite key="pl" v={v} p={a.p} src={P('jet-top.png')} size={170} dir={a.dir} op={0.9} />);
    top.push(<Sprite key="sat" v={v} p={SAT} src={P('sat.png')} size={350} aspect={0.72} filter="brightness(1.9)" dy={-20 + 8 * Math.sin(frame / 20)} lift={50} />);
    if (line === 11) {
      // 'never said where': question marks all over; then the reply time gives one distance = a circle
      const q = clampI(frame, S(11), S(11) + 8) * clampI(frame, wk(11, 6), wk(11, 8), 1, 0);
      ([[93, -6], [76, -24], [104, -16], [73, -26], [84, -32], [99, -30]] as LL[]).forEach((p, i) => { const [ax, ay] = at(p); const b = clampI(frame, S(11) + i * 4, S(11) + i * 4 + 9, 0, 1, Easing.out(Easing.back(2))); els.push(<text key={`q${i}`} x={ax} y={ay + 40 + 6 * Math.sin(frame / 9 + i)} textAnchor="middle" fontFamily={F.head} fontSize={150 * b} fill={M.yel} opacity={q * 0.9}>?</text>); });
      const beam = clampI(frame, wk(11, 5), wk(11, 13), 0, 1, (t) => t);
      if (frame >= wk(11, 5)) {
        const u = beam < 0.5 ? beam * 2 : 2 - beam * 2;
        els.push(<line key="rl" x1={sx} y1={sy} x2={x} y2={y} stroke="#fff" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="6 12" />);
        if (beam < 1) els.push(<circle key="dot" cx={sx + (x - sx) * u} cy={sy + (y - sy) * u} r={20} fill={M.yel} />, <circle key="dot2" cx={sx + (x - sx) * u} cy={sy + (y - sy) * u} r={46} fill={M.yel} opacity={0.25} />);
      }
      const g = clampI(frame, wk(11, 14), wk(11, 17) + 6, 0, 1, Easing.inOut(Easing.cubic));
      if (g > 0) els.push(<Route key="ring" v={v} pts={arcPts(SAT, 44.2, 128, 128 - 360 * g, 120)} color={M.yel} w={10} glow />, <line key="rad" x1={sx} y1={sy} x2={x} y2={y} stroke={M.yel} strokeWidth={8} />, <Tag key="dist" x={(sx + x) / 2 - 130} y={(sy + y) / 2} t="DISTANCE" at={wk(11, 17)} color={M.yel} size={42} />);
    }
  }
  if (line === 12 && frame < FUEL[0] + 12) {
    const e = L(SOUTH, 1).p;
    const [x, y] = at(e);
    const on = clampI(frame, SILENCE, SILENCE + 24, 1, 0);
    els.push(<Route key="s" v={v} pts={SOUTH} dash="14 15" w={7} op={0.35 + 0.6 * on} />, <Pulse key="q" x={x} y={y} at={wk(12, 2)} r={460} n={5} life={60} />, <circle key="c" cx={x} cy={y} r={20 * (0.4 + 0.6 * on) + 3 * Math.sin(frame / 3) * on} fill={on > 0.05 ? M.yel : '#59503a'} />);
    if (frame < SILENCE + 8) els.push(<Tag key="t" x={x + 50} y={y} t="8:19 AM" at={S(12) + 4} color={M.yel} size={56} />);
  }
  if (line === 13 || (line === 14 && frame < REST[0] + 12) || (line === 15 && frame < SEAFLOOR[0] + 14)) {
    const g = clampI(frame, wk(13, 2), wk(13, 10), 0, 1, Easing.inOut(Easing.quad));
    const n = Math.max(2, Math.round(ARC7.length * g));
    const [sx, sy] = satAt(-20);
    if (line === 13) {
      const tip = ARC7[n - 1];
      const [tx, ty] = at(tip);
      if (g > 0 && g < 1) els.push(<line key="rad" x1={sx} y1={sy} x2={tx} y2={ty} stroke={M.yel} strokeWidth={6} strokeDasharray="14 12" />);
      top.push(<Sprite key="sat" v={v} p={SAT} src={P('sat.png')} size={240} aspect={0.72} filter="brightness(1.9)" dy={-20} lift={50} />);
      els.push(<Route key="s" v={v} pts={SOUTH} dash="14 15" w={6} op={0.35} />);
    }
    if (g > 0) els.push(<Route key="arc" v={v} pts={ARC7.slice(0, n)} color={M.red} w={13} glow />);
    // 239 lights near the line
    const c = line === 13 ? clampI(frame, wk(13, 15), wk(13, 17), 0, 239) : line === 14 ? 239 : 0;
    for (let i = 0; i < c; i++) {
      const b = 118 + 17 * rnd(i + 7);
      const p = arcPts(SAT, R7 + (rnd(i + 31) + rnd(i + 77) - 1) * 2.4, b, b, 1)[0];
      const [x, y] = at(p);
      els.push(<circle key={`p${i}`} cx={x} cy={y} r={5.5} fill="#ffe9b0" opacity={(0.65 + 0.35 * Math.sin(frame / 8 + i)) * (line === 14 ? 0.6 : 1)} />);
    }
    if (line === 14) {
      const REU: LL = [55.53, -21.1];
      const drift = smooth([[92.9, -33.5], [84, -29], [72, -22.5], [62, -20], REU]);
      const t = clampI(frame, BEACH[1] - 6, wk(14, 14) + 6, 0, 1, Easing.inOut(Easing.quad));
      const a = L(drift, t);
      const [rx, ry] = at(REU);
      els.push(<Route key="dr" v={v} pts={a.upto} color={M.blue} w={8} dash="5 16" glow off={-frame} />, <circle key="rc" cx={rx} cy={ry} r={14} fill={M.yel} />, <Pulse key="rq" x={rx} y={ry} at={wk(14, 12)} r={240} n={4} />, <Tag key="rt" x={rx - 160} y={ry - 80} t="RÉUNION ISLAND" at={wk(14, 12)} color={M.yel} size={38} />);
    }
    if (line === 15) top.push(<Sprite key="sh" v={v} p={[93.3, -34]} src={P('ship.png')} size={440} aspect={0.72} lift={14} dy={-40} />);
  }
  if (line === 16) els.push(<Route key="1" v={v} pts={[...LEG1, ...LEG2]} glow w={8} />);
  const quiet = line === 12 ? clampI(frame, SILENCE, SILENCE + 14, 0, 0.6) : 0;
  return <MapSheet v={v} hot={hot} top={<>{top}</>} blur={line === 7 ? 9 : line === 16 ? 8 : 0} dim={line === 7 ? 0.5 : line === 16 ? 0.5 : quiet}>{els}</MapSheet>;
};

/* ------------------------------------------------------------------ scenes */
/** 239 lights fill the cabin seat by seat: 2 pilots, 10 cabin crew, 227 passengers. */
const SEATMAP: {x: number; y: number; k: number}[] = (() => {
  const o: {x: number; y: number; k: number}[] = [{x: -22, y: -560, k: 0}, {x: 22, y: -560, k: 0}];
  [-470, -470, -470, -470, -130, -130, 545, 545, 545, 545].forEach((y, i) => o.push({x: i === 4 ? -40 : i === 5 ? 40 : [-78, -26, 26, 78][(i > 5 ? i - 6 : i) % 4], y, k: 1}));
  let n = 0;
  for (let r = 0; n < 227; r++) {
    const y = -420 + r * 36 + (r > 6 ? 58 : 0);
    const xs = r < 7 ? [-104, -72, -16, 16, 72, 104] : [-118, -90, -62, -28, 0, 28, 62, 90, 118];
    for (const x of xs) if (n < 227) { o.push({x, y, k: 2}); n++; }
  }
  return o;
})();
const Seats: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(clampI(frame, SEATS[0] + 6, wk(2, 7) + 2, 0, 239, Easing.inOut(Easing.quad)));
  const z = 1.0 + 0.10 * clampI(frame, SEATS[0], SEATS[1]);
  const last = Math.max(...SEATMAP.map((s) => s.y)) + 60;
  return (
    <Scene r={SEATS}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(690 ${930 - 20 * z}) scale(${z})`}>
          <defs><linearGradient id="hull" x1="0" x2="1"><stop offset="0" stopColor="#1b1f28" /><stop offset="0.25" stopColor="#39404d" /><stop offset="0.75" stopColor="#39404d" /><stop offset="1" stopColor="#1b1f28" /></linearGradient></defs>
          <path d="M-150 -90 L-900 420 L-900 560 L-150 250Z M150 -90 L900 420 L900 560 L150 250Z" fill="#20242e" stroke="#4b5363" strokeWidth={3} />
          <rect x={-420} y={-30} width={104} height={190} rx={46} fill="#2a303c" stroke="#4b5363" strokeWidth={3} /><rect x={316} y={-30} width={104} height={190} rx={46} fill="#2a303c" stroke="#4b5363" strokeWidth={3} />
          <path d={`M0 -690 C80 -680 158 -560 158 -400 L158 ${last} C158 ${last + 190} 60 ${last + 300} 0 ${last + 330} C-60 ${last + 300} -158 ${last + 190} -158 ${last} L-158 -400 C-158 -560 -80 -680 0 -690Z`} fill="url(#hull)" stroke="#9aa3b5" strokeWidth={4} />
          {SEATMAP.map((s, i) => {
            const on = i < n;
            const fresh = on && i > n - 14;
            return <rect key={i} x={s.x - 11} y={s.y - 11} width={22} height={24} rx={7} fill={on ? (s.k === 2 ? M.yel : s.k === 1 ? '#fff' : M.red) : '#12151b'} opacity={on ? 0.86 + 0.14 * Math.sin(frame / 7 + i) : 1} transform={fresh ? `translate(${s.x} ${s.y}) scale(1.5) translate(${-s.x} ${-s.y})` : undefined} />;
          })}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 60, top: 190, fontFamily: F.head, fontSize: 230, lineHeight: 1, color: M.yel, textShadow: '0 8px 40px #000'}}>{n}</div>
      <div style={{position: 'absolute', left: 66, top: 450, fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: '#fff', background: RED, padding: '4px 16px'}}>PEOPLE ON BOARD</div>
    </Scene>
  );
};

const LastWords: React.FC = () => {
  const frame = useCurrentFrame();
  const words = 'Good night, Malaysian three seven zero.'.split(' ');
  const t = frame - wk(3, 6);
  const talk = frame >= wk(3, 6) && frame < wk(3, 12);
  return (
    <Scene r={QUOTE} paper>
      <div style={{position: 'absolute', left: 90, top: 300, fontFamily: F.head, fontSize: 210, color: M.ink, lineHeight: 1}}>1:19 <span style={{fontSize: 96}}>AM</span></div>
      <svg width={1080} height={520} style={{position: 'absolute', left: 0, top: 560}}>
        {Array.from({length: 60}, (_, i) => {
          const env = talk ? 0.35 + 0.65 * Math.abs(Math.sin(i * 0.33 - frame * 0.42)) : 0.05;
          const h = 8 + 210 * env * (0.25 + 0.75 * rnd(i + Math.floor(frame / 2) * 60)) * Math.sin((Math.PI * (i + 0.5)) / 60);
          return <rect key={i} x={90 + i * 15} y={150 - h / 2} width={8} height={h} rx={4} fill={talk ? M.red : '#8d8574'} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 90, right: 90, top: 880, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 104, lineHeight: 1.12, color: M.ink}}>
        {t >= 0 ? '“' : ''}{words.map((w, k) => (frame >= wk(3, 6 + k) - 2 ? <span key={k} style={{color: k > 1 ? M.red : M.ink}}>{w}{k === words.length - 1 ? '”' : ' '}</span> : null))}
      </div>
      <div style={{position: 'absolute', left: 92, top: 238, fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '5px 16px'}}>THE LAST WORDS</div>
    </Scene>
  );
};

/** The satellite unit: our own 3D model; the four lamps are lit by code. */
const LAMPS: [number, number][] = [[197, 372], [247, 383], [297, 393], [347, 403]];
const TheBox: React.FC<{r: number[]; on: (f: number, k: number) => string | null; dark?: (f: number) => number; children?: React.ReactNode}> = ({r, on, dark, children}) => {
  const frame = useCurrentFrame();
  const w = 1000 + 70 * clampI(frame, r[0], r[1]);
  const s = w / 1000;
  const L = 540 - w / 2 + 8 * Math.sin(frame / 31);
  const top = 620 + 7 * Math.cos(frame / 27);
  const dk = dark ? dark(frame) : 0;
  return (
    <Scene r={r} bg="radial-gradient(circle at 50% 48%, #39414f 0%, #171b23 48%, #0a0c10 100%)">
      <div style={{position: 'absolute', left: 150, top: top + 560 * s, width: 780, height: 90, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', filter: 'blur(26px)'}} />
      <Img src={staticFile(P('box.png'))} style={{position: 'absolute', left: L, top, width: w, filter: `brightness(${1.12 - 0.72 * dk})`}} />
      {LAMPS.map(([x, y], k) => {
        const c = on(frame, k);
        return c ? <div key={k} style={{position: 'absolute', left: L + x * s - 13, top: top + y * s - 13, width: 26, height: 26, borderRadius: 13, background: '#fff', boxShadow: `0 0 0 5px ${c}, 0 0 46px 18px ${c}, 0 0 120px 40px ${c}66`}} /> : null;
      })}
      {children}
    </Scene>
  );
};
const WifiMark: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 12);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', transform: `scale(${e.s})`}}>
      <svg width={300} height={210} viewBox="-150 -170 300 210">
        {[0, 1, 2].map((i) => <path key={i} d={`M${-45 - i * 40} ${-32 - i * 40} A${64 + i * 57} ${64 + i * 57} 0 0 1 ${45 + i * 40} ${-32 - i * 40}`} fill="none" stroke={M.yel} strokeWidth={17} strokeLinecap="round" opacity={(frame - at) / 5 % 4 > i ? 1 : 0.2} />)}
        <circle cy={10} r={15} fill={M.yel} />
      </svg>
    </div>
  );
};
const IconDrop: React.FC<{I: LucideIcon; at: number; until: number; x?: number; y?: number; size?: number; color?: string}> = ({I, at, until, x = 540, y = 430, size = 230, color = M.yel}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 11);
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${e.s}) rotate(${4 * Math.sin(frame / 6)}deg)`, filter: 'drop-shadow(0 8px 24px #000)'}}><I size={size} color={color} strokeWidth={1.8} /></div>;
};

/** Six hours in five seconds: night turns to morning behind the plane, the clock runs from 2:25 to 8:19. */
const Sky: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clampI(frame, SKY[0], SKY[1] - 8, 0, 1, Easing.inOut(Easing.quad));
  const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((q, i) => Math.round(q + (b[i] - q) * k)).join(',')})`;
  const day = clampI(t, 0.4, 1);
  const min = Math.round(145 + 354 * t);
  return (
    <Scene r={SKY} iris={[540, 700]}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${mix([5, 7, 18], [52, 96, 158], day)} 0%, ${mix([10, 16, 38], [148, 170, 196], day)} 45%, ${mix([18, 26, 54], [255, 186, 112], day)} 72%, ${mix([12, 16, 32], [255, 214, 160], day)} 100%)`}} />
      {Array.from({length: 90}, (_, i) => <div key={i} style={{position: 'absolute', left: ((rnd(i) * 1300 - (frame - SKY[0]) * (0.4 + rnd(i + 5))) % 1200 + 1200) % 1200, top: rnd(i + 300) * 1100, width: 2 + 4 * rnd(i + 900), height: 2 + 4 * rnd(i + 900), borderRadius: 4, background: '#fff', opacity: (1 - day) * (0.4 + 0.6 * rnd(i + frame % 3))}} />)}
      <div style={{position: 'absolute', left: 540 - 260, top: 1320 - 330 * day, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,246,214,1) 0%, rgba(255,205,120,0.75) 22%, rgba(255,160,80,0) 68%)', opacity: day}} />
      {[0, 1, 2].map((k) => Array.from({length: 7}, (_, i) => {
        const sp = 5 + k * 6;
        const x = (((rnd(i + k * 20) * 1900 + i * 290 - (frame - SKY[0]) * sp) % 2100) + 2100) % 2100 - 480;
        return <div key={`${k}-${i}`} style={{position: 'absolute', left: x, top: 1080 + k * 190 + rnd(i + k * 9) * 130, width: 620 + 260 * rnd(i + 3), height: 230 + 60 * k, borderRadius: '50%', background: `radial-gradient(ellipse, ${mix([44, 54, 84], [255, 236, 214], day)} 0%, transparent 70%)`, opacity: 0.55 + 0.15 * k, filter: 'blur(16px)'}} />;
      }))}
      <Img src={staticFile(P('jet-34.png'))} style={{position: 'absolute', left: -40 + 20 * Math.sin(frame / 25), top: 520 + 14 * Math.sin(frame / 17), width: 1160, transform: `scaleX(-1) rotate(${3 + 1.4 * Math.sin(frame / 22)}deg) scale(${1 + 0.07 * t})`, filter: `brightness(${0.42 + 0.72 * day}) saturate(${0.7 + 0.5 * day})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: F.head, fontSize: 230, lineHeight: 1, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.7)'}}>{Math.floor(min / 60)}:{String(min % 60).padStart(2, '0')}<span style={{fontSize: 100}}> AM</span></div>
      <Head at={wk(8, 4) - 4} until={SKY[1]} text={<span style={{color: M.yel}}>ALMOST 6 MORE HOURS</span>} top={450} size={92} />
      <IconDrop I={Moon} at={wk(8, 7) - 3} until={wk(8, 11) - 4} x={905} y={650} size={130} color="#dfe6ff" />
      <IconDrop I={Sunrise} at={wk(8, 11) - 3} until={SKY[1]} x={905} y={650} size={140} color="#fff3c4" />
    </Scene>
  );
};

const Calls: React.FC = () => {
  const frame = useCurrentFrame();
  const c1 = CALL[0] + 6;
  const c2 = wk(9, 4);
  const no = wk(9, 8);
  const ringing = frame < no;
  const rows: [string, number][] = [['2:39 AM', c1], ['7:13 AM', c2]];
  return (
    <Scene r={CALL} bg="radial-gradient(circle at 50% 36%, #2b3342 0%, #12151c 55%, #08090c 100%)">
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {ringing ? [0, 1, 2, 3].map((i) => { const u = ((frame - c1) / 26 + i / 4) % 1; return <circle key={i} cx={540} cy={560} r={150 + 330 * u} fill="none" stroke={M.yel} strokeWidth={7 * (1 - u)} opacity={1 - u} />; }) : null}
        <circle cx={540} cy={560} r={165} fill={ringing ? M.yel : '#262b36'} />
      </svg>
      <div style={{position: 'absolute', left: 440, top: 460, transform: ringing ? `rotate(${11 * Math.sin(frame * 1.5)}deg)` : undefined}}>{ringing ? <Phone size={200} color={M.ink} strokeWidth={2} /> : <PhoneMissed size={200} color="#7d8596" strokeWidth={2} />}</div>
      {rows.map(([t, at], i) => {
        if (frame < at) return null;
        const e = enter(frame, at, 11);
        const s = clampI(frame, no + i * 9, no + i * 9 + 7, 0, 1);
        return (
          <div key={t} style={{position: 'absolute', left: 90, right: 90, top: 900 + i * 210, height: 176, background: '#1b1f29', border: '3px solid #4b5363', borderRadius: 22, transform: `translateX(${(1 - e.s) * -500}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 34}}>
            <Phone size={70} color={M.yel} strokeWidth={2.2} />
            <div style={{fontFamily: F.head, fontSize: 98, color: '#fff'}}>{t}</div>
            {s > 0 ? <div style={{marginLeft: 'auto', fontFamily: F.head, fontSize: 58, color: M.red, border: `6px solid ${M.red}`, padding: '0 16px', transform: `rotate(-5deg) scale(${2 - s})`, opacity: s}}>NO ANSWER</div> : null}
          </div>
        );
      })}
    </Scene>
  );
};

const FLASH_AT = wk(11, 19) - 2;
const BOOM_AT = wk(11, 25);
/** Lightning, then you count, then thunder: time gives distance. */
const Storm: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - FLASH_AT;
  const fl = d >= 0 && d < 20 ? (d < 3 || (d > 5 && d < 9) ? 1 : 0.35 * (1 - d / 20)) : 0;
  const step = (BOOM_AT - FLASH_AT - 6) / 3;
  const n = d < 4 ? 0 : Math.min(3, 1 + Math.floor((d - 4) / step));
  const boom = frame - BOOM_AT;
  const bx = 800;
  return (
    <Scene r={STORM} cut bg={`linear-gradient(180deg, ${fl > 0.5 ? '#5a6a90' : '#121725'} 0%, ${fl > 0.5 ? '#8a9cc4' : '#1f2839'} 62%, #0a0c12 63%)`}>
      {Array.from({length: 11}, (_, i) => <div key={i} style={{position: 'absolute', left: -200 + i * 120 + 14 * Math.sin(frame / 40 + i), top: 120 + rnd(i) * 150, width: 480, height: 240, borderRadius: '50%', background: `radial-gradient(ellipse, ${fl > 0.5 ? '#b9c6e6' : '#2b3448'} 0%, transparent 70%)`, filter: 'blur(8px)'}} />)}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {d >= 0 && d < 34 ? <g opacity={d < 10 ? 1 : 1 - (d - 10) / 24}><path d={`M${bx} 300 L${bx - 74} 580 L${bx + 8} 588 L${bx - 96} 890 L${bx - 14} 892 L${bx - 86} 1190`} fill="none" stroke={M.yel} strokeWidth={42} opacity={0.35} strokeLinejoin="round" /><path d={`M${bx} 300 L${bx - 74} 580 L${bx + 8} 588 L${bx - 96} 890 L${bx - 14} 892 L${bx - 86} 1190`} fill="none" stroke="#fffbe0" strokeWidth={15} strokeLinejoin="round" /></g> : null}
        <path d="M0 1215 Q300 1180 620 1212 T1080 1196 L1080 1920 L0 1920Z" fill="#07090d" />
        <g transform="translate(200 1200)"><path d="M-90 0 L-90 -110 L0 -180 L90 -110 L90 0Z" fill="#050609" /><rect x={-34} y={-90} width={54} height={50} fill={M.yel} opacity={0.9} /></g>
        {boom >= 0 ? [0, 1, 2, 3].map((i) => { const u = (boom - i * 4) / 26; return u > 0 && u < 1 ? <circle key={i} cx={200} cy={1120} r={60 + 520 * u} fill="none" stroke="#fff" strokeWidth={14 * (1 - u)} opacity={1 - u} /> : null; }) : null}
        {n > 0 ? <g stroke="#fff" strokeWidth={6} strokeDasharray="14 12"><line x1={715 - (415 * Math.min(1, (d - 4) / (step * 3)))} x2={715} y1={1290} y2={1290} /></g> : null}
      </svg>
      {n > 0 ? <div style={{position: 'absolute', left: 110, top: 470, width: 420, textAlign: 'center', fontFamily: F.head, fontSize: 380, lineHeight: 1, color: '#fff', textShadow: '0 10px 50px #000', transform: `scale(${1 + 0.3 * Math.exp(-(((d - 4) % step) / 4))})`}}>{n}</div> : null}
      {n > 0 ? <div style={{position: 'absolute', left: 110, width: 420, textAlign: 'center', top: 860, fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: '#fff'}}>SECOND{n > 1 ? 'S' : ''}</div> : null}
      <Head at={BOOM_AT} until={STORM[1]} text={<span style={{color: M.yel}}>TIME = DISTANCE</span>} top={215} size={128} />
    </Scene>
  );
};

const Fuel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clampI(frame, FUEL[0], wk(12, 13) + 4, 0.34, 0, Easing.in(Easing.quad));
  const a = Math.PI * (1 - t) + 0.03 * Math.sin(frame / 2) * (t > 0 ? 1 : 0.2);
  const pt = (r: number, u: number) => `${540 + r * Math.cos(Math.PI * (1 - u) + Math.PI)} ${900 + r * Math.sin(Math.PI * u + Math.PI)}`;
  const low = t < 0.08 && Math.floor(frame / 7) % 2 === 0;
  return (
    <Scene r={FUEL} bg="radial-gradient(circle at 50% 44%, #1d222c 0%, #0b0d11 60%, #050608 100%)">
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M170 900 A370 370 0 0 1 910 900" fill="none" stroke="#39404d" strokeWidth={46} strokeLinecap="round" />
        <path d="M170 900 A370 370 0 0 1 252 665" fill="none" stroke={M.red} strokeWidth={46} strokeLinecap="round" />
        {Array.from({length: 9}, (_, i) => { const u = Math.PI + (Math.PI * i) / 8; return <line key={i} x1={540 + 305 * Math.cos(u)} y1={900 + 305 * Math.sin(u)} x2={540 + (i % 4 ? 280 : 255) * Math.cos(u)} y2={900 + (i % 4 ? 280 : 255) * Math.sin(u)} stroke="#cfd5e0" strokeWidth={i % 4 ? 5 : 10} />; })}
        <line x1={540} y1={900} x2={540 + 330 * Math.cos(a)} y2={900 - 330 * Math.sin(a)} stroke="#fff" strokeWidth={17} strokeLinecap="round" />
        <circle cx={540} cy={900} r={44} fill="#cfd5e0" /><circle cx={540} cy={900} r={18} fill="#14171d" />
        <text x={170} y={1085} textAnchor="middle" fontFamily={F.head} fontSize={130} fill={M.red}>E</text>
        <text x={910} y={1085} textAnchor="middle" fontFamily={F.head} fontSize={130} fill="#8f98a9">F</text>
        <circle cx={540} cy={1090} r={26} fill={low ? M.red : '#3a1513'} />{low ? <circle cx={540} cy={1090} r={64} fill={M.red} opacity={0.22} /> : null}
      </svg>
      <Head at={FUEL[0] + 4} until={FUEL[1]} kick="INVESTIGATORS’ BEST ESTIMATE" text="OUT OF FUEL" top={250} size={150} />
    </Scene>
  );
};

/** Dawn beach: the piece of wing comes in on a wave. */
const Beach: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clampI(frame, wk(14, 3) - 4, wk(14, 9) - 2, 0, 1, Easing.out(Easing.cubic));
  const wave = (y: number, a: number, sp: number, k: number) => `M-20 ${y} ${Array.from({length: 23}, (_, i) => `L${i * 50} ${(y + a * Math.sin(i * 0.55 + frame / sp + k) + a * 0.5 * Math.sin(i * 1.3 - frame / (sp * 1.4))).toFixed(1)}`).join(' ')} L1100 1920 L-20 1920Z`;
  const y = 860 + 260 * t + 10 * Math.sin(frame / 11);
  return (
    <Scene r={BEACH} iris={[600, 700]} bg="linear-gradient(180deg, #223552 0%, #8b7f8f 26%, #f0a873 38%, #274b63 38.5%, #17394e 100%)">
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={wave(800, 9, 13, 0)} fill="#2c5a74" /><path d={wave(920, 14, 11, 2)} fill="#24506a" />
        <path d={wave(1120 + 20 * Math.sin(frame / 20), 18, 10, 4)} fill="#d8efee" opacity={0.85} />
        <path d={wave(1142 + 20 * Math.sin(frame / 20), 18, 10, 4)} fill="#b08a62" /><path d={wave(1260, 10, 60, 1)} fill="#c39d72" />
        <g transform={`translate(${540 - 60 * (1 - t)} ${y}) rotate(${-9 + 7 * (1 - t) * Math.sin(frame / 7)}) scale(${0.72 + 0.4 * t})`}>
          <ellipse cx={10} cy={112} rx={330} ry={34} fill="#000" opacity={0.35 * t} />
          <path d="M-300 -70 L250 -96 L306 66 L-262 92Z" fill="#dfe3e6" stroke="#3a3f47" strokeWidth={6} />
          <path d="M-300 -70 L250 -96 L262 -60 L-292 -34Z" fill="#fff" /><path d="M-262 92 L306 66 L300 94 L-256 120Z" fill="#8d949c" />
          {[-180, -60, 60, 170].map((x) => <line key={x} x1={x} y1={-78} x2={x + 26} y2={84} stroke="#8d949c" strokeWidth={3} strokeDasharray="4 9" />)}
          {Array.from({length: 46}, (_, i) => <ellipse key={i} cx={-262 + rnd(i) * 550} cy={60 + rnd(i + 60) * 44} rx={6 + 8 * rnd(i + 9)} ry={5 + 6 * rnd(i + 19)} fill={i % 3 ? '#6d6350' : '#8f846c'} />)}
        </g>
      </svg>
      <Head at={wk(14, 0) + 2} until={BEACH[1]} kick="JULY 2015" text="16 MONTHS LATER" top={215} size={140} />
    </Scene>
  );
};

/** Everything that was found of the plane against everything that was not. */
const RestOf: React.FC = () => {
  const frame = useCurrentFrame();
  const z = 1.1 - 0.06 * clampI(frame, REST[0], REST[1]);
  const st = clampI(frame, wk(14, 20) - 2, wk(14, 20) + 5);
  return (
    <Scene r={REST} iris={[620, 900]} bg="radial-gradient(circle at 50% 46%, #1c212b 0%, #0c0e13 65%)">
      <div style={{position: 'absolute', left: 540 - 560, top: 860 - 560, width: 1120, height: 1120, transform: `rotate(-90deg) scale(${z})`}}>
        <Img src={staticFile(P('jet-top.png'))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'brightness(0.34) contrast(1.25)', opacity: 0.75}} />
        <svg viewBox="0 0 1100 1100" style={{position: 'absolute', inset: 0}}>
          <circle cx={474} cy={708} r={54 + 10 * Math.sin(frame / 5)} fill="none" stroke={M.yel} strokeWidth={6} />
          <path d="M452 690 L474 684 L492 726 L474 736Z" fill={M.yel} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 660, top: 1105, fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: M.yel}}>FOUND</div>
      {st > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 660, textAlign: 'center'}}><div style={{display: 'inline-block', fontFamily: F.head, fontSize: 160, color: M.red, border: `13px solid ${M.red}`, padding: '0 34px', background: 'rgba(239,231,214,0.95)', transform: `rotate(-7deg) scale(${2.2 - 1.2 * st})`, opacity: st}}>NEVER FOUND</div></div> : null}
    </Scene>
  );
};

/** The search: a ship on top, three robots scanning the sea floor in the dark. */
const SeaFloor: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame - SEAFLOOR[0];
  const floor = (x: number) => 1300 + 34 * Math.sin(x / 130) + 22 * Math.sin(x / 47 + 2) + 10 * Math.sin(x / 19);
  const drones = [[0.0, 900, 5.2], [0.45, 1010, 4.4], [0.8, 940, 6]];
  const money = wk(15, 16) - 3;
  const zero = wk(15, 21) - 2;
  const pan = g * 1.6;
  return (
    <Scene r={SEAFLOOR} iris={[560, 860]} bg="linear-gradient(180deg, #0c1a2b 0%, #0c1a2b 24%, #0d3a55 24.3%, #0a2236 48%, #04070c 100%)">
      <Img src={staticFile(P('ship.png'))} style={{position: 'absolute', left: 250 + 10 * Math.sin(frame / 30), top: 70 + 7 * Math.sin(frame / 14), width: 560, transform: `rotate(${1.3 * Math.sin(frame / 19)}deg)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M0 460 ${Array.from({length: 23}, (_, i) => `L${i * 50} ${460 + 9 * Math.sin(i * 0.7 + frame / 11)}`).join(' ')} L1080 640 L0 640Z`} fill="#0f4463" opacity={0.92} />
        {drones.map(([o, y0, sp], i) => {
          const x = (((o * 1300 + g * sp) % 1400) + 1400) % 1400 - 160;
          const y = y0 + 12 * Math.sin(frame / 15 + i * 2);
          return (
            <g key={i}>
              <path d={`M${x + 20} ${y + 10} L${x - 150} ${floor(x - 150 + pan) + 30} L${x + 190} ${floor(x + 190 + pan) + 30}Z`} fill={M.yel} opacity={0.2 + 0.05 * Math.sin(frame / 3 + i)} />
              <g transform={`translate(${x} ${y})`}><rect x={-78} y={-22} width={156} height={44} rx={22} fill={M.yel} /><path d="M-70 0 L-104 -32 L-90 0 L-104 32Z" fill="#c79a12" /><rect x={-20} y={-22} width={12} height={44} fill={M.ink} /><circle cx={56} cy={-4} r={8} fill="#fff" /></g>
            </g>
          );
        })}
        <path d={`M0 1920 ${Array.from({length: 73}, (_, i) => `L${i * 15} ${floor(i * 15 + pan).toFixed(1)}`).join(' ')} L1080 1920Z`} fill="#10151c" stroke="#3c5870" strokeWidth={4} />
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={(((rnd(i) * 1200 - g * (0.4 + rnd(i + 8))) % 1100) + 1100) % 1100} cy={600 + rnd(i + 70) * 700} r={1.5 + 2.5 * rnd(i + 5)} fill="#bfe3f5" opacity={0.35} />)}
      </svg>
      <Head at={money} until={zero} kick="IF IT FINDS THE PLANE" text={<span style={{color: M.yel}}>$70,000,000</span>} top={520} size={176} />
      <Head at={zero} until={SEAFLOOR[1] + 5} kick="IF NOT" text={<span style={{color: '#ff6a5e'}}>$0</span>} top={500} size={280} />
    </Scene>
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







const LINE_TIME = ['8 MAR 2014', 'STILL SEARCHING', '8 MAR 2014', '1:19 AM', '1:21 – 2:22 AM', '2:25 AM', 'THE POWER CUT', 'YOUR GUESS', '2:25 – 8:19 AM', 'TWO CALLS', '7 SIGNALS', 'HOW IT WORKS', '8:19 AM', 'THE LAST LINE', 'JULY 2015', 'DECEMBER 2026', 'WATCH NEXT'];
const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>MH370 · PART 2</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T, background: 'rgba(8,9,12,0.7)', padding: '5px 12px'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />{LINE_TIME[i]}
      </div>
    </>
  );
};
/** Small note under the picture: what is real, what is estimated, what is a drawing. */
const NOTES: [number, number, string][] = [
  [S(1), S(2) - 2, 'MAP · 3D ILLUSTRATION'], [SEATS[0] + 8, SEATS[1], 'ILLUSTRATION · NOT THE REAL SEAT PLAN'], [S(4), BOX[0], 'ROUTE: OFFICIAL RADAR DATA, SIMPLIFIED'], [BOX[0] + 8, BOX[1], '3D ILLUSTRATION'], [POWER[0], POWER[1], '3D ILLUSTRATION'],
  [SKY[0] + 8, SKY[1], '3D ILLUSTRATION'], [S(10), STORM[0], 'DASHED = ESTIMATED PATH'], [S(12), FUEL[0], 'DASHED = ESTIMATED PATH'], [S(13), S(14), 'EACH LIGHT = ONE PERSON'], [BEACH[0] + 8, BEACH[1], 'DRAWING · NOT A PHOTO'], [SEAFLOOR[0] + 8, SEAFLOOR[1], 'ILLUSTRATION'],
];
const Note: React.FC = () => {
  const frame = useCurrentFrame();
  const n = NOTES.find((x) => frame >= x[0] && frame < x[1]);
  return n ? <div style={{position: 'absolute', right: 40, top: 1318, fontFamily: F.mono, fontWeight: 800, fontSize: 19, letterSpacing: 2, color: '#fff', opacity: 0.85, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>{n[2]}</div> : null;
};
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CTA) return null;
  const a = CTA + 6;
  const fol = wk(16, 10) - 3;
  return (
    <AbsoluteFill>
      {frame >= a ? (
        <div style={{position: 'absolute', left: 250, top: 300, width: 580, transform: `rotate(-2deg) scale(${enter(frame, a).s * (1 + 0.012 * Math.sin(frame / 9))})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <div style={{position: 'relative', height: 700, overflow: 'hidden', background: '#0d0f14'}}>
              <Img src={staticFile('mh370/photos/plane.jpg')} style={{width: '100%', height: 440, objectFit: 'cover', objectPosition: '50% 50%', transform: `scale(${1.05 + 0.0008 * (frame - a)})`}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 380, background: 'linear-gradient(rgba(13,15,20,0), rgb(13,15,20) 32%)'}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: F.head, fontSize: 92, lineHeight: 1.02, color: PAPER_T}}>THE TURN<br /><span style={{color: HI}}>NOBODY EXPLAINS</span></div>
            </div>
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · MH370 PART 1</div>
          <div style={{position: 'absolute', right: 0, bottom: -36, fontFamily: F.mono, fontWeight: 800, fontSize: 15, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '2px 8px'}}>PHOTO: LAURENT ERRERA · CC BY-SA 2.0</div>
        </div>
      ) : null}
      {frame >= fol ? <div style={{position: 'absolute', left: 540, top: 1180, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * (1 + 0.05 * Math.sin(frame / 4))})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 76, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div> : null}
    </AbsoluteFill>
  );
};
/** First frame: the plane over Malaysia + the promise in five words (readable at frame 0). */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const o = clampI(frame, until - 6, until, 1, 0);
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', opacity: o}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: '#fff', background: RED, padding: '6px 22px'}}>FLIGHT MH370</div>
      <div style={{fontFamily: F.head, fontSize: 150, lineHeight: 1.0, color: PAPER_T, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>IT VANISHED.<br /><span style={{color: HI}}>THEN CAME BACK.</span></div>
    </div>
  );
};
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <Img src={staticFile(P('cloth.jpg'))} style={{position: 'absolute', left: -200 + ((frame * 71) % 180), top: -200 + ((frame * 113) % 180), width: 1500, height: 2400, mixBlendMode: 'overlay', opacity: 0.14}} />;
};

/* ------------------------------------------------------------------ sound */
type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const step10 = (i: number) => wk(10, 7) - 26 + i * 27;
const SFX: Fx[] = [
  {at: 0, file: 'lk-drone', vol: 0.3, until: VANISH}, {at: 0, file: 'impact', vol: 0.35, shake: 5},
  {at: VANISH - 2, file: 'glitch', vol: 0.4}, {at: VANISH, file: 'an-wind', vol: 0.14, until: ONLINE}, {at: wk(0, 9), file: 'riser', vol: 0.18, until: ONLINE},
  {at: ONLINE, file: 'm2-ping', vol: 0.75, shake: 3}, {at: ONLINE + 2, file: 'm2-low', vol: 0.5},
  {at: wk(1, 1), file: 'lk-static', vol: 0.12, until: wk(1, 5)}, {at: wk(1, 6), file: 'm2-ping', vol: 0.5}, {at: wk(1, 11), file: 'lc-waves', vol: 0.2, until: S(2)}, {at: wk(1, 12), file: 'az-horn', vol: 0.12, until: S(2)},
  {at: S(2) + 6, file: 'pop', vol: 0.35}, {at: SEATS[0] + 6, file: 'ticks-fast', vol: 0.28, until: wk(2, 7) + 2}, {at: wk(2, 7) + 2, file: 'hit', vol: 0.3}, {at: SEATS[1], file: 'whoosh', vol: 0.3}, {at: wk(2, 14), file: 'pop', vol: 0.35},
  {at: QUOTE[0], file: 'an-paper', vol: 0.35}, {at: wk(3, 5), file: 'lk-static', vol: 0.16, until: wk(3, 12)}, {at: wk(3, 12) - 4, file: 'whoosh', vol: 0.25}, {at: wk(3, 14), file: 'a8-beep', vol: 0.25}, {at: DROP, file: 'glitch', vol: 0.42}, {at: DROP + 4, file: 'm2-low', vol: 0.4},
  {at: S(4), file: 'lk-drone', vol: 0.22, until: LOST}, {at: wk(4, 9), file: 'whoosh2', vol: 0.35}, {at: wk(4, 20), file: 'riser', vol: 0.2, until: LOST}, {at: LOST + 4, file: 'hit', vol: 0.45, shake: 4},
  {at: wk(5, 4), file: 'pop', vol: 0.3}, {at: wk(5, 10), file: 'pop', vol: 0.3}, {at: LOGON, file: 'm2-ping', vol: 0.7, shake: 3}, {at: LOGON + 14, file: 'chime', vol: 0.25},
  {at: wk(6, 6), file: 'ch-switch', vol: 0.6}, {at: wk(6, 6) + 2, file: 'm2-low', vol: 0.35}, {at: wk(6, 10), file: 'ch-switch', vol: 0.55}, {at: wk(6, 10) + 5, file: 'a8-beep', vol: 0.3}, {at: wk(6, 11), file: 'hit', vol: 0.3},
  {at: wk(7, 12), file: 'pop', vol: 0.4}, {at: wk(7, 15), file: 'pop', vol: 0.4}, {at: wk(7, 18), file: 'pop', vol: 0.4}, {at: f(word(7, 20).end) + 4, file: 'di-tick', vol: 0.32, until: S(8)}, {at: REVEAL, file: 'chime', vol: 0.45},
  {at: SKY[0], file: 'lk-drone', vol: 0.24, until: S(9)}, {at: wk(8, 9), file: 'a8-swell', vol: 0.22, until: S(9)},
  {at: CALL[0] + 6, file: 'el-phone', vol: 0.42, until: wk(9, 4) - 4}, {at: wk(9, 4), file: 'el-phone', vol: 0.42, until: wk(9, 8) - 2}, {at: wk(9, 8), file: 'az-stamp', vol: 0.4}, {at: wk(9, 8) + 9, file: 'az-stamp', vol: 0.4, shake: 3},
  ...[0, 1, 2, 3, 4].map((i) => ({at: step10(i) + 8, file: 'm2-ping', vol: 0.4 + 0.04 * i})),
  {at: S(11) + 4, file: 'pop', vol: 0.25}, {at: wk(11, 5), file: 'a8-beep', vol: 0.2}, {at: wk(11, 9), file: 'a8-beep', vol: 0.2}, {at: wk(11, 14), file: 'whoosh', vol: 0.28}, {at: wk(11, 17), file: 'm2-ping', vol: 0.5},
  {at: STORM[0], file: 'lk-rain', vol: 0.16, until: S(12)}, {at: FLASH_AT, file: 'sc-flash', vol: 0.4}, {at: BOOM_AT, file: 'thunder', vol: 0.6, shake: 7, until: S(12) + 18},
  {at: wk(12, 2), file: 'm2-ping', vol: 0.8, shake: 3}, {at: wk(12, 2) + 3, file: 'm2-low', vol: 0.6}, {at: wk(12, 7), file: 'di-heart', vol: 0.2, until: wk(12, 11)}, {at: wk(12, 13), file: 'm2-low', vol: 0.45},
  {at: wk(13, 2), file: 'a8-swell', vol: 0.24, until: wk(13, 11)}, {at: wk(13, 15), file: 'a8-sparkle', vol: 0.2},
  {at: S(14), file: 'lc-waves', vol: 0.32, until: BEACH[1]}, {at: wk(14, 8), file: 'a8-splash', vol: 0.18}, {at: BEACH[1], file: 'whoosh', vol: 0.28}, {at: wk(14, 14), file: 'm2-ping', vol: 0.35}, {at: wk(14, 20) + 3, file: 'az-stamp', vol: 0.55, shake: 5},
  {at: wk(15, 4), file: 'lc-waves', vol: 0.16, until: wk(15, 8)}, {at: SEAFLOOR[0], file: 'ch-under', vol: 0.3, until: S(16)}, {at: wk(15, 10), file: 'm2-ping', vol: 0.32}, {at: wk(15, 16), file: 'hit', vol: 0.35}, {at: wk(15, 21), file: 'm2-low', vol: 0.5},
  {at: S(16) + 6, file: 'whoosh', vol: 0.25}, {at: wk(16, 10), file: 'pop', vol: 0.4}, {at: wk(16, 15), file: 'm2-ping', vol: 0.4},
];
const SHAKES = SFX.filter((x) => x.shake);
const WHOOSH = [SEATS[0], BOX[0], BOX[1], POWER[0], QUIZ[0], SKY[0], CALL[0], S(10), S(12), S(13), BEACH[0], REST[0], SEAFLOOR[0]];
const MIXER = createMix(T.lines, END, {dips: [ONLINE, LOGON, REVEAL, wk(12, 2)], musicGain: 0.8, musicUnderVoice: 0.65, intensity: (x) => (x > SILENCE && x < S(13) ? interpolate(x, [SILENCE, SILENCE + 14, S(13) - 20, S(13)], [1, 0.12, 0.2, 1]) : 1)});
const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const fr = useCurrentFrame();
  let sx = 0;
  let sy = 0;
  for (const s of SHAKES) {
    const d = fr - s.at;
    if (d < 0 || d > 14) continue;
    const a = (s.shake as number) * (1 - d / 14) ** 2;
    sx += Math.sin(d * 2.7 + s.at) * a;
    sy += Math.cos(d * 3.1 + s.at) * a;
  }
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(1.012)`}}>{children}</AbsoluteFill>;
};
/** One red keyword per caption line (word index per line). */
const KEYS = [[0, 12], [1, 16], [2, 6], [3, 11], [4, 4], [5, 15], [6, 6], [7, 11], [8, 2], [9, 8], [10, 16], [11, 17], [12, 6], [13, 19], [14, 20], [15, 16], [16, 3]].map(([l, k]) => wt(l, k));

export const MH370b: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const sound = stem !== 'all';
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONT_LOADS, ...MAP_FONTS].map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const amber = (fr: number, k: number) => (Math.floor(fr / 5) % 4 === k ? '#ffb020' : null);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound ? null : (
        <>
          <Camera>
            <TheMap />
            <Seats />
            <LastWords />
            <TheBox r={BOX} on={(fr, k) => (fr > BOX[0] + 16 ? amber(fr, k) : null)}>
              <WifiMark at={wk(5, 11) - 2} until={BOX[1] + 7} />
              <Head at={wk(5, 4) - 2} until={wk(5, 11) - 3} kick="ON BOARD MH370" text="A SMALL BOX" top={260} size={150} />
              <Head at={wk(5, 11) - 2} until={BOX[1] + 7} text="LIKE HOME WI-FI" top={225} size={110} />
            </TheBox>
            <TheBox r={POWER} dark={(fr) => clampI(fr, wk(6, 6), wk(6, 6) + 2) * clampI(fr, wk(6, 10), wk(6, 10) + 5, 1, 0)} on={(fr, k) => (fr < wk(6, 6) ? '#35e07a' : fr < wk(6, 10) + k * 4 ? null : rnd(fr + k) > 0.25 || fr > wk(6, 10) + 20 ? '#35e07a' : null)}>
              <IconDrop I={Unplug} at={wk(6, 6)} until={wk(6, 10)} color={M.red} />
              <IconDrop I={Plug} at={wk(6, 10)} until={wk(6, 11) - 1} color="#35e07a" />
              <Head at={wk(6, 11) - 1} until={POWER[1] + 7} text={<span style={{color: M.yel}}>HOW?</span>} top={215} size={frame > wk(6, 12) - 2 ? 210 : 300} />
              <Head at={wk(6, 12) - 2} until={POWER[1] + 7} text="NOBODY KNOWS." top={445} size={110} />
            </TheBox>
            <Quiz at={wk(7, 2) - 4} until={SKY[0] + 8} reveal={REVEAL} answer={2} title="HOW LONG DID IT KEEP FLYING?" opts={[['20 MINUTES', wk(7, 12), Clock], ['2 HOURS', wk(7, 15), Clock], ['6 HOURS', wk(7, 18), Clock]]} />
            <Sky />
            <Calls />
            <Storm />
            <Fuel />
            <Beach />
            <RestOf />
            <SeaFloor />
          </Camera>
          <Grain />
          <Poster until={VANISH - 4} />
          <Head at={ONLINE} until={S(1) + 2} text={<span style={{color: M.yel}}>BACK ONLINE</span>} top={210} size={190} />
          <Head at={wk(1, 0) - 2} until={wk(1, 2) - 2} text="NO VOICE." top={230} size={150} />
          <Head at={wk(1, 2) - 2} until={wk(1, 4)} text="NO MESSAGE." top={230} size={150} />
          <Head at={S(2) + 4} until={SEATS[0]} kick="KUALA LUMPUR → BEIJING" text="MARCH 8, 2014" top={230} size={140} />
          <Head at={wk(4, 3) - 2} until={wk(4, 9) - 4} text="STILL FLYING" top={220} size={150} />
          <Head at={wk(10, 7)} until={wk(10, 13)} kick="THE SATELLITE" text="STILL THERE?" top={215} size={140} />
          <Head at={wk(10, 16) - 2} until={S(11)} kick="THE BOX" text={<span style={{color: M.yel}}>YES.</span>} top={205} size={210} />
          <Head at={SILENCE} until={FUEL[0]} text={<span style={{color: '#8b93a4'}}>SILENCE.</span>} top={230} size={150} />
          <Head at={wk(13, 15) - 2} until={S(14)} kick="STILL MISSING" text={<span style={{color: M.yel}}>239 PEOPLE</span>} top={205} size={170} />
          <Head at={S(15) + 6} until={SEAFLOOR[0] + 4} kick="DECEMBER 2026" text="THE SEARCH IS BACK ON" top={215} size={108} />
          <Ending />
          <Note />
          <Hud />
          <CaptionBar lines={T.lines} keys={KEYS} />
          <ProgressBar total={END} color={RED} />
        </>
      )}
      {play('voice') ? T.lines.map((l) => <Sequence key={l.index} from={f(l.start)}><Audio src={staticFile(l.file)} /></Sequence>) : null}
      {play('fx') ? WHOOSH.map((a, i) => <Sequence key={`w${i}`} from={Math.max(0, a - 4)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.16, a - 4 + fr)} /></Sequence>) : null}
      {play('fx') ? SFX.map((x, k) => <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}><Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} /></Sequence>) : null}
      {play('music') ? <Audio src={staticFile('mh370b/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Portrait cover: the plane over Malaysia, half of it already gone, and the signal that came back. */
export const MH370bThumb: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([...FONT_LOADS, ...MAP_FONTS].map((x) => document.fonts.load(x).catch(() => null))).then(() => document.fonts.ready).then(() => continueRender(handle)); }, [handle]);
  const v = {c: [201, -46] as [number, number], z: 4.7, rot: 0, tilt: 16, speed: 0};
  const p: LL = [102.9, 5.9];
  const [x, y] = place(v, p);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <MapSheet v={v} hot={[{name: 'Malaysia', color: M.yel, op: 1}]} top={<Sprite v={v} p={p} src={P('jet-top.png')} size={880} dir={-62} lift={44} />}>
        {[330, 450, 580].map((r, i) => <circle key={r} cx={x} cy={y} r={r} fill="none" stroke={M.red} strokeWidth={13 - i * 3} opacity={0.95 - i * 0.25} />)}
      </MapSheet>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,8,12,0.55) 0%, rgba(6,8,12,0) 22%, rgba(6,8,12,0) 50%, rgba(6,8,12,0.96) 74%)'}} />
      <div style={{position: 'absolute', left: 60, top: 90, fontFamily: F.head, fontSize: 150, lineHeight: 1, color: '#fff', background: RED, padding: '6px 30px 12px'}}>MH370</div>
      <div style={{position: 'absolute', right: 60, top: 120, fontFamily: F.mono, fontWeight: 800, fontSize: 44, letterSpacing: 4, background: PAPER_T, color: INK, padding: '10px 22px'}}>PART 2</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 1240, textAlign: 'center', fontFamily: F.head, fontSize: 172, lineHeight: 1.04, color: PAPER_T, textShadow: '0 8px 40px #000'}}>IT VANISHED.<br /><span style={{color: HI}}>THEN CAME BACK.</span></div>
    </AbsoluteFill>
  );
};

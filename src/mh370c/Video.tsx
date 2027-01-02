import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {LucideIcon} from 'lucide-react';
import {DoorOpen, Footprints, Plane} from 'lucide-react';
import {createTimeline, f, rnd} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, INK, OVER, RED, enter} from '../dossier/kit';
import {Cam, Hot, LABELS, LL, Label, M, MAP_FONTS, MapSheet, Route, Sprite, View, along, arcPts, clampI, place, smooth, viewAt} from '../mapkit/kit';
import {samplesAt} from '../mapkit/terrain';
import timings from './timings.json';

/**
 * N VANISHED · MH370 PART 3: "Ships couldn't find MH370. Then one man found a piece of it, on a beach."
 * Map (src/mapkit, now with real 180-degree motion blur) + one Blender film on this timeline (scripts/mh370c/film.py).
 * The hook never shows the two words on the panel (quiz), and "No plane." stays hidden until line 16. Nobody on board is named or blamed.
 * Blaine Gibson is alive: name only, a faceless figure, no photo. Drift lines and piece positions are simplified and say so.
 */
export const T = createTimeline(timings);
const S = (scene: number) => T.sceneStart(scene);
const word = (line: number, k: number) => (timings.lines[line].sentences.flatMap((s) => s.words))[k];
const wk = (line: number, k: number) => f(word(line, k).start);
const wt = (line: number, k: number) => word(line, k).start;
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const P = (n: string) => `mh370b/props/${n}`;
const FILM = 'mh370c/3d/film.mp4';
/** Cuts, the same list as CUTS in scripts/mh370c/film.py (start = 4 frames before the word). */
const c = (l: number, k: number) => wk(l, k) - 4;
const X = {map1: c(1, 0), U1: c(1, 12), map2: c(2, 0), W1: c(3, 3), map3: c(3, 14), G1: c(4, 0), map4: c(4, 8), O1: c(5, 12), N1: c(6, 0), P1: c(6, 9), P2: c(7, 0), planes: c(7, 9), T1: c(9, 0), map5: c(9, 13), L1: c(11, 0), map6: c(11, 14), F1: c(12, 0), D1: c(12, 18), drift: c(13, 2), map7: c(14, 0), S1: c(15, 0), U2: c(15, 7), U3: c(15, 14), U4: wk(16, 0) - 10, map8: c(17, 0), S2: c(18, 0), R1: c(18, 9), end: c(19, 0)};
const FILMS: [number, number][] = [[0, X.map1], [X.U1, X.map2], [X.W1, X.map3], [X.G1, X.map4], [X.O1, X.planes], [X.T1, X.map5], [X.L1, X.map6], [X.F1, X.drift], [X.S1, X.map8], [X.S2, X.end]];
const REVEAL = wk(7, 1);
const NOPLANE = wk(16, 0);

/* ------------------------------------------------------------------ geography */
const KUL: LL = [101.71, 2.75];
const IGARI: LL = [103.59, 6.94];
const BEIJING: LL = [116.4, 39.9];
const LEG1 = smooth([KUL, [102.3, 4.2], [103, 5.7], IGARI]);
const TO_BEIJING = smooth([IGARI, [105.5, 12], [108.5, 20], [113, 31], BEIJING]);
const SPOT: LL = [92.8, -35.6]; // CSIRO's most likely point
const PALUMA: LL = [35.5, -21.9];
const REU: LL = [55.53, -21.1];
const PEMBA: LL = [39.7, -5.3];
const MAURITIUS: LL = [57.6, -20.3];
/** The strip the ships had searched by 2017, simplified, just east of the spot. */
const STRIP: LL[] = [[93.6, -38.9], [91.3, -39.6], [90.1, -40], [88.6, -39.2], [91.5, -37.4], [93.35, -35.7], [94.9, -33.6], [95.9, -32.4], [97.2, -33.1], [96.2, -35.2], [94.9, -37.4]].map(([x, y]) => [x + 0.75, y] as LL);
const TRACK = smooth([[89.6, -39.4], [91.9, -38.3], [93.9, -36.6], [95.2, -34.7], [96.4, -32.9]].map(([x, y]) => [x + 0.75, y] as LL));
const WAYS: LL[][] = [
  smooth([SPOT, [84, -30.5], [73, -24], [63, -21], REU]),
  smooth([SPOT, [86, -33], [75, -28.5], [62, -26.5], [48, -27.5], [40, -25.5], PALUMA]),
  smooth([SPOT, [86, -27], [75, -18], [62, -12.5], [50, -10], [43.5, -6.5], PEMBA]),
  smooth([SPOT, [85, -28.5], [74, -21.5], [62, -17], [50.5, -16.5]]),
  smooth([SPOT, [84, -34.5], [70, -31], [52, -31], [38, -32], [31.5, -29.5]]),
];
/** 27 items, placed along the coasts where such pieces were found; positions are simplified, the three confirmed ones are not. */
const SURE: LL[] = [REU, PEMBA, MAURITIUS];
const PIECES: LL[] = [REU, PALUMA, [33.6, -25.2], [35.2, -23.9], [35.5, -22.6], [34.9, -20.6], [36.6, -18.6], [39.2, -16.5], [40.7, -14.8], [32.9, -26.4], [22.1, -34.2], [28.6, -32.9], [25.9, -33.7], [31.6, -29.4], MAURITIUS, [57.4, -20.6], [63.4, -19.7], [49.9, -16.6], [50.1, -15.9], [49.7, -17.3], [49.4, -18.2], [50.4, -15.3], [48.9, -19.6], [48.3, -21.6], [47.6, -23.6], [57.8, -20.0], PEMBA];
const MY_LABELS: Label[] = [...LABELS.filter((l) => l.t !== 'Indian Ocean'), {t: 'Indian Ocean', p: [76, -9], size: 40, sea: true}, {t: 'MOZAMBIQUE', p: [36.4, -15.6], size: 11}, {t: 'TANZANIA', p: [34.6, -6.6], size: 13}, {t: 'SOUTH AFRICA', p: [24, -30.5], size: 15}];

const lin = (t: number) => t;
const CAM: Cam[] = [
  {at: X.map1, c: [64, -23], z: 0.98, tilt: 12},
  {at: wk(1, 4), c: [66, -24], z: 1.0, tilt: 12, ease: lin},
  {at: wk(1, 8) + 3, c: [91.6, -34.5], z: 3.3, tilt: 24},
  {at: X.U1, c: [92.4, -35], z: 3.7, tilt: 24, ease: lin},
  {at: X.map2, c: [103, 8], z: 2.2},
  {at: wk(2, 9) - 6, c: [103.6, 9], z: 2.6, ease: lin},
  {at: wk(2, 11), c: [103.6, 8.4], z: 3.9},
  {at: wk(2, 15) - 5, c: [103.9, 9], z: 3.7, ease: lin},
  {at: wk(2, 18), c: [103, -30], z: 1.5, tilt: 20},
  {at: wk(2, 20), c: [102.4, -31], z: 1.55, tilt: 20, ease: lin},
  {at: wk(2, 21) + 8, c: [93.8, -34.8], z: 2.7, tilt: 24},
  {at: X.W1, c: [93.3, -35.4], z: 3.0, tilt: 24, ease: lin},
  {at: X.map3, c: [90, -33], z: 2.1, tilt: 16},
  {at: wk(3, 17) + 2, c: [74, -26], z: 1.2, tilt: 10},
  {at: X.G1, c: [73.6, -26], z: 1.23, tilt: 10, ease: lin},
  {at: X.map4, c: [57, -21], z: 2.1},
  {at: wk(4, 14) - 4, c: [55, -21], z: 1.9, ease: lin},
  {at: wk(4, 17), c: [50, -20], z: 1.55},
  {at: wk(5, 3), c: [52, -21], z: 1.6, ease: lin},
  {at: wk(5, 7), c: [58, -23], z: 1.35, ease: lin},
  {at: wk(5, 11) + 8, c: [37.5, -21], z: 3.6, tilt: 22},
  {at: X.O1, c: [36.2, -21.6], z: 4.5, tilt: 22, ease: lin},
  {at: X.map5, c: [42, -18], z: 1.9},
  {at: wk(9, 21), c: [43, -19], z: 1.75, ease: lin},
  {at: wk(9, 23) + 4, c: [47.5, -16], z: 2.1},
  {at: S(10), c: [48, -16], z: 2.2, ease: lin},
  {at: wk(10, 5) + 4, c: [67, -22], z: 1.08, tilt: 10},
  {at: X.L1, c: [69, -23], z: 1.12, tilt: 10, ease: lin},
  {at: X.map6, c: [56, -23], z: 1.7},
  {at: wk(11, 21), c: [89, -33.5], z: 2.6, tilt: 22},
  {at: X.F1, c: [90, -34], z: 2.8, tilt: 22, ease: lin},
  {at: X.map7, c: [63, -23], z: 1.02, tilt: 10},
  {at: wk(14, 5), c: [66, -24], z: 1.05, tilt: 10, ease: lin},
  {at: wk(14, 7) - 6, c: [92.6, -35.6], z: 3.7, tilt: 20},
  {at: X.S1, c: [93.2, -35.9], z: 4.2, tilt: 20, ease: lin},
  {at: X.map8, c: [88, -32], z: 1.9, tilt: 16},
  {at: wk(17, 6), c: [88, -32], z: 2.05, tilt: 16, ease: lin},
  {at: wk(17, 14), c: [92.6, -34.4], z: 2.5, tilt: 20, ease: lin},
  {at: wk(17, 19) + 8, c: [96, -30.6], z: 2.9, tilt: 24},
  {at: X.S2, c: [96.2, -30.2], z: 3.1, tilt: 24, ease: lin},
  {at: X.end, c: [98.5, 2], z: 2.6},
  {at: END, c: [97, 1], z: 2.9, ease: lin},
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
/** A small torn piece of wing seen from above: every find on the map is one of these. */
const Shard: React.FC<{x: number; y: number; s: number; r?: number; fill?: string; seed?: number}> = ({x, y, s, r = 0, fill = '#e9edf0', seed = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={5} cy={9} rx={25} ry={12} fill="#000" opacity={0.4} />
    <path d={seed % 2 ? 'M-26 -6 L-8 -15 L22 -11 L27 3 L9 6 L2 14 L-9 8 L-22 10Z' : 'M-24 -10 L6 -14 L26 -4 L19 9 L4 7 L-6 13 L-27 5Z'} fill={fill} stroke="#14171d" strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);
const pop = (fr: number, at: number, d = 10) => clampI(fr, at, at + d, 0, 1, Easing.out(Easing.back(2.2)));
type Layer = {els: React.ReactNode[]; top: React.ReactNode[]; hot: Hot[]; dim?: number};
const layer = (v: View, frame: number): Layer => {
  const at = (p: LL) => place(v, p);
  const els: React.ReactNode[] = [];
  const top: React.ReactNode[] = [];
  const hot: Hot[] = [];
  const shard = (key: string, p: LL, s: number, o: {r?: number; fill?: string; seed?: number; op?: number} = {}) => { const [x, y] = at(p); if (s > 0.01) els.push(<g key={key} opacity={o.op ?? 1}><Shard x={x} y={y} s={s} r={o.r} fill={o.fill} seed={o.seed} /></g>); };
  const strip = (op: number, grow = 1) => {
    if (op <= 0) return;
    const d = STRIP.map((p, i) => `${i ? 'L' : 'M'}${at(p).join(' ')}`).join('') + 'Z';
    els.push(<g key="strip" opacity={op}><path d={d} fill={M.blue} fillOpacity={0.2} stroke={M.blue} strokeWidth={5} strokeLinejoin="round" strokeDasharray="14 9" /></g>);
    if (grow > 0) els.push(<Route key="tr" v={v} pts={along(TRACK, grow).upto} color={M.blue} w={Math.max(10, 13 * v.z)} op={op * 0.4} />);
  };
  const spot = (a: number, r: number) => {
    const [x, y] = at(SPOT);
    els.push(<Pulse key="sq" x={x} y={y} at={a} r={r * 1.7} n={4} life={50} />, <circle key="sr" cx={x} cy={y} r={r * pop(frame, a) + 5 * Math.sin(frame / 6)} fill={M.yel} fillOpacity={0.14} stroke={M.yel} strokeWidth={8} />, <circle key="sc" cx={x} cy={y} r={13 * pop(frame, a)} fill={M.yel} />);
    return [x, y];
  };
  const ways = (t: (i: number) => number, op = 1, back = true) => WAYS.forEach((w, i) => {
    const k = t(i);
    if (k <= 0) return;
    const pts = back ? [...w].reverse() : w;
    els.push(<Route key={`w${i}`} v={v} pts={along(pts, k).upto} color={M.yel} w={6} dash="4 15" op={op} glow off={back ? -frame * 1.6 : -frame} />);
  });

  if (frame < X.U1) {
    ways((i) => clampI(frame, wk(1, 3) + i * 3, wk(1, 8) + 2, 0, 1, Easing.inOut(Easing.quad)));
    WAYS.forEach((w, i) => shard(`s${i}`, w[w.length - 1], 1.5 * pop(frame, X.map1 + 2 + i * 4), {r: i * 47, seed: i}));
    if (frame > wk(1, 8) - 6) {
      const [x, y] = spot(wk(1, 8), 130);
      els.push(<text key="q" x={x} y={y + 76} textAnchor="middle" fontFamily={F.head} fontSize={220 * pop(frame, wk(1, 8) + 3)} fill={M.yel} stroke="#0b0d12" strokeWidth={12} paintOrder="stroke">?</text>);
    }
  } else if (frame < X.W1) {
    const gone = wk(2, 9) + 6;
    const south = frame > wk(2, 15) - 2;
    hot.push({name: 'Malaysia', color: M.yel, op: clampI(frame, wk(2, 15), wk(2, 18), 0.85, 0)}, {name: 'China', color: M.blue, op: clampI(frame, X.map2 + 10, X.map2 + 24, 0, 0.5) * clampI(frame, wk(2, 15), wk(2, 18), 1, 0)}, {name: 'Australia', color: '#8b93a4', op: clampI(frame, wk(2, 18), wk(2, 20), 0, 0.6)});
    if (frame < wk(2, 18)) {
      const t = clampI(frame, wk(2, 2) - 6, gone, 0, 0.94, Easing.inOut(Easing.quad));
      const a = along(LEG1, t);
      const [kx, ky] = at(KUL);
      els.push(<Route key="b" v={v} pts={TO_BEIJING} color="#fff" w={5} dash="4 16" op={0.6} off={-frame} />, <Route key="r" v={v} pts={a.upto} glow w={9} />, <circle key="k" cx={kx} cy={ky} r={12} fill="#fff" />, <Tag key="kt" x={kx + 26} y={ky + 26} t="KUALA LUMPUR" at={X.map2 + 4} size={28} />);
      if (frame < gone + 4) top.push(<Sprite key="p" v={v} p={a.p} src={P('jet-top.png')} size={330} dir={a.dir} op={clampI(frame, gone - 1, gone + 4, 1, 0)} />);
      const [x, y] = at(along(LEG1, 0.94).p);
      els.push(<Dissolve key="d" x={x} y={y} at={gone - 1} size={330} />);
      const [bx, by] = at([105.4, 11.4]);
      els.push(<Tag key="bt" x={bx + 10} y={by - 10} t="TO BEIJING ↑" at={wk(2, 11)} size={34} />);
    }
    if (south) {
      const g = clampI(frame, wk(2, 18), wk(2, 21) + 20, 0, 1, Easing.inOut(Easing.quad));
      strip(clampI(frame, wk(2, 17), wk(2, 18)), g);
      const sh = along(TRACK, g);
      if (g > 0) top.push(<Sprite key="s" v={v} p={sh.p} src={P('ship.png')} size={330} aspect={0.72} lift={14} dy={-40 + 4 * Math.sin(frame / 12)} />);
      const [cx, cy] = at([93.2, -35.9]);
      els.push(<Cross key="x" x={cx - 20} y={cy + 190} at={wk(2, 22)} s={60} />);
    }
  } else if (frame < X.G1) {
    strip(0.8);
    const k = clampI(frame, X.map3 + 4, wk(3, 17) + 6, 0, 1, Easing.inOut(Easing.quad));
    els.push(<Route key="w" v={v} pts={along(WAYS[0], k).upto} color={M.yel} w={8} dash="4 16" glow off={-frame} />);
    const [x, y] = at(REU);
    els.push(<Pulse key="q" x={x} y={y} at={wk(3, 17) + 4} r={200} />, <Tag key="t" x={x - 190} y={y - 78} t="RÉUNION ISLAND" at={wk(3, 17) + 2} color={M.yel} size={34} />, <Tag key="t2" x={at([92, -36])[0] - 130} y={at([92, -36])[1] + 130} t="THE SEARCH" at={0} color="#8fb8ff" size={30} />);
    shard('p', REU, 1.9 * pop(frame, wk(3, 17) + 2), {r: -12});
  } else if (frame < X.O1) {
    shard('p', REU, 1.9, {r: -12});
    const [rx, ry] = at(REU);
    if (frame < S(5)) els.push(<Tag key="t" x={rx + 50} y={ry + 50} t="PIECE NO. 1" at={wk(4, 9)} color={M.yel} size={34} />);
    const go = clampI(frame, wk(5, 1), wk(5, 6) + 6, 0, 1, Easing.inOut(Easing.quad));
    if (frame >= wk(4, 14) - 4 && frame < wk(5, 11)) {
      const o = clampI(frame, wk(5, 8), wk(5, 10), 1, 0);
      ([[33.5, -27], [40, -17], [47, -23.5], [50.5, -15], [30, -33], [41.5, -9], [63.4, -19.7]] as LL[]).forEach((p, i) => { const [x, y] = at(p); els.push(<text key={`q${i}`} x={x} y={y + 40 + 6 * Math.sin(frame / 9 + i)} textAnchor="middle" fontFamily={F.head} fontSize={120 * pop(frame, wk(4, 14) - 2 + i * 5)} fill={M.yel} stroke="#0b0d12" strokeWidth={9} paintOrder="stroke" opacity={o * (go > 0 ? 0.55 : 0.95)}>?</text>); });
    }
    // the scientists' currents: many soft yellow streams run west
    if (go > 0) WAYS.forEach((w, i) => { const a = along(w, Math.min(1, go * 1.1)); els.push(<Route key={`c${i}`} v={v} pts={a.upto} color={M.yel} w={7} dash="26 20" off={-frame * 3} op={0.7} glow />); });
    hot.push({name: 'Mozambique', color: M.yel, op: clampI(frame, wk(5, 9), wk(5, 11), 0, 0.5)});
    const [x, y] = at(PALUMA);
    els.push(<Pulse key="q" x={x} y={y} at={wk(5, 11) + 8} color="#fff" r={220} n={4} />, <circle key="c" cx={x} cy={y} r={15 * pop(frame, wk(5, 11) + 4)} fill={M.red} stroke="#fff" strokeWidth={5} />);
  } else if (frame < X.L1) {
    const t0 = X.map5 + 4;
    const t1 = wk(9, 20) + 8;
    const sure = wk(9, 21);
    const pull = frame >= S(10);
    PIECES.forEach((p, i) => {
      const a = t0 + ((t1 - t0) * i) / 27;
      const j = SURE.indexOf(p);
      const red = j >= 0 && frame >= sure + j * 8;
      const b = red ? 1 + 0.9 * Math.exp(-(frame - sure - j * 8) / 7) : 1;
      shard(`p${i}`, p, (red ? 1.85 : 1.15) * pop(frame, a) * b, {r: rnd(i + 3) * 360, seed: i, fill: red ? M.red : undefined, op: frame >= sure && j < 0 ? 0.5 : 1});
      if (red) { const [x, y] = at(p); els.push(<Pulse key={`r${i}`} x={x} y={y} at={sure + j * 8} color={M.red} r={130} n={2} />); }
    });
    if (pull) ways((i) => clampI(frame, wk(10, 4) + i * 3, wk(10, 9) + 10, 0, 0.55, Easing.inOut(Easing.quad)), 0.9);
  } else if (frame < X.F1) {
    const k = clampI(frame, X.map6, wk(11, 21), 0, 1, Easing.inOut(Easing.quad));
    const pts = [...WAYS[1]].reverse();
    const a = along(pts, k);
    const [x, y] = at(a.p);
    els.push(<Route key="r0" v={v} pts={WAYS[1]} color={M.yel} w={5} dash="3 18" op={0.35} />, <Route key="r" v={v} pts={a.upto} color={M.yel} w={11} dash="24 16" off={-frame * 5} glow />);
    els.push(<g key="b" transform={`translate(${x} ${y}) rotate(${a.dir + 90 + 8 * Math.sin(frame / 5)})`}><path d="M-22 60 L-22 -22 Q-22 -44 -9 -52 L-9 -84 L9 -84 L9 -52 Q22 -44 22 -22 L22 60 Q0 70 -22 60Z" fill="#7fb59a" fillOpacity={0.85} stroke="#e9fff4" strokeWidth={5} /><rect x={-10} y={-96} width={20} height={16} fill="#8a5a30" /><rect x={-11} y={-30} width={22} height={76} rx={4} fill="#efe0b8" /></g>);
    const [sx, sy] = at(SPOT);
    els.push(<Cross key="x" x={sx} y={sy} at={wk(11, 21)} s={48} />, <Pulse key="xp" x={sx} y={sy} at={wk(11, 21)} color={M.red} r={240} />);
  } else if (frame < X.S1) {
    WAYS.forEach((w, i) => shard(`s${i}`, w[w.length - 1], 1.4 * pop(frame, X.map7 + i * 2), {r: i * 47, seed: i}));
    ways((i) => clampI(frame, X.map7 + 4 + i * 2, wk(14, 6), 0, 1, Easing.inOut(Easing.quad)));
    strip(clampI(frame, wk(14, 7) + 4, wk(14, 9), 0, 0.95));
    if (frame > wk(14, 6) - 6) spot(wk(14, 6) - 2, 74);
    const [x, y] = at(SPOT);
    els.push(<Tag key="t" x={x - 395} y={y - 130} t="THE SPOT" at={wk(14, 6) + 4} color={M.yel} size={50} />);
    const [bx, by] = at([94.6, -36.4]);
    els.push(<Tag key="b" x={bx - 90} y={by + 150} t="ALREADY SEARCHED" at={wk(14, 12) - 4} color="#8fb8ff" size={34} />);
  } else if (frame < X.S2) {
    strip(0.55);
    const [x, y] = at(SPOT);
    const dir = wk(17, 10);
    const grow = clampI(frame, dir - 6, dir + 22, 0, 1, Easing.out(Easing.cubic));
    const north = clampI(frame, wk(17, 18) - 4, wk(17, 19) + 10, 0, 1, Easing.inOut(Easing.cubic));
    ways(() => 1, 0.55 * clampI(frame, wk(17, 14), wk(17, 17), 1, 0.3));
    if (frame < dir - 4) els.push(<g key="q" opacity={clampI(frame, wk(17, 5), wk(17, 5) + 6, 1, 0.25)}><circle cx={x} cy={y} r={62} fill="none" stroke="#8b93a4" strokeWidth={8} strokeDasharray="12 10" /><Cross x={x} y={y} at={0} s={26} /></g>);
    // the exact point becomes a wide zone: a direction, not an address
    if (grow > 0) { const [ax, ay] = at([95.4, -32.6]); els.push(<ellipse key="z" cx={x + (ax - x) * grow} cy={y + (ay - y) * grow} rx={60 + 165 * grow} ry={60 + 330 * grow} transform={`rotate(${28 * grow} ${x + (ax - x) * grow} ${y + (ay - y) * grow})`} fill={M.yel} fillOpacity={0.15} stroke={M.yel} strokeWidth={7} strokeDasharray="18 12" opacity={1 - 0.5 * north} />); }
    if (north > 0) {
      const [nx, ny] = at([96.5, -30.4]);
      const a = along(smooth([SPOT, [94.2, -34], [95.6, -32], [96.5, -30.4]]), north);
      const [px, py] = at(a.p);
      els.push(<Route key="n" v={v} pts={a.upto} color={M.red} w={18} glow />, <path key="nh" d="M-34 -26 L26 0 L-34 26Z" fill={M.red} transform={`translate(${px} ${py}) rotate(${a.dir + v.rot}) scale(1.3)`} />, <Tag key="nt" x={nx + 70} y={ny - 20} t="FARTHER NORTH" at={wk(17, 19)} color={M.yel} size={38} />);
    }
  } else {
    hot.push({name: 'Malaysia', color: M.yel, op: 0.85});
    els.push(<Route key="1" v={v} pts={LEG1} glow w={8} />);
  }
  return {els, top, hot};
};
/** Map frames with a real 180-degree shutter: while the camera whips, the whole sheet is drawn several times inside the open shutter and averaged. */
const TheMap: React.FC = () => {
  const frame = useCurrentFrame();
  if (FILMS.some(([a, b]) => frame >= a && frame < b) || (frame >= X.planes && frame < X.T1) || (frame >= X.drift && frame < X.map7)) return null;
  const n = CAM.some((k) => k.at === frame) ? 1 : samplesAt(CAM, frame);
  const end = frame >= X.end;
  return (
    <AbsoluteFill>
      {Array.from({length: n}, (_, i) => {
        const fr = frame + (n === 1 ? 0 : ((i + 0.5) / n - 0.5) * 0.5);
        const v = {...viewAt(CAM, fr), speed: 0};
        const l = layer(v, fr);
        return <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}><MapSheet v={v} hot={l.hot} labels={MY_LABELS} top={<>{l.top}</>} blur={end ? 8 : 0} dim={end ? 0.5 : 0}>{l.els}</MapSheet></AbsoluteFill>;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scenes */
/** Small plane? No: a piece from the tail of a big jet. */
const Planes: React.FC = () => {
  const frame = useCurrentFrame();
  const wrong = wk(8, 2) - 1;
  const big = wk(8, 3) - 4;
  const sure = wk(8, 5) - 2;
  const s1 = pop(frame, X.planes, 14);
  const fly = clampI(frame, X.planes, wk(7, 13) + 6, 1, 0, Easing.out(Easing.cubic));
  const mv = clampI(frame, big, big + 13, 0, 1, Easing.bezier(0.5, 0, 0.1, 1));
  const z = 1.0 + 0.9 * clampI(frame, big + 6, sure + 10, 0, 1, Easing.inOut(Easing.cubic)) + 0.0006 * Math.max(0, frame - sure);
  const st = clampI(frame, sure, sure + 7);
  const no = clampI(frame, wrong, wrong + 8, 0, 1, Easing.out(Easing.back(2)));
  return (
    <Scene r={[X.planes, X.T1 - 7]} cut bg="radial-gradient(circle at 50% 46%, #2a3342 0%, #151a23 52%, #0a0c10 100%)">
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 14}, (_, i) => <line key={i} x1={i * 90 - 40} x2={i * 90 - 40} y1={0} y2={1920} stroke="#fff" strokeOpacity={0.04} />)}
        {Array.from({length: 22}, (_, i) => <line key={i} y1={i * 90} y2={i * 90} x1={0} x2={1080} stroke="#fff" strokeOpacity={0.04} />)}
        {mv < 1 ? (
          <g transform={`translate(${540 - 1100 * mv - 260 * fly} ${820 + 620 * fly + 8 * Math.sin(frame / 12)}) rotate(${-8 + 26 * fly + 3 * Math.sin(frame / 19)}) scale(${1.15 * s1})`}>
            <g opacity={0.45} transform="translate(26 40)" fill="#000"><path d="M-22 -210 Q0 -240 22 -210 L30 -60 L12 240 L-12 240 L-30 -60Z" /><rect x={-330} y={-120} width={660} height={84} rx={26} /><rect x={-118} y={196} width={236} height={50} rx={18} /></g>
            <path d="M-22 -210 Q0 -240 22 -210 L30 -60 L12 240 L-12 240 L-30 -60Z" fill="#e7ebef" stroke="#2b313c" strokeWidth={4} />
            <rect x={-330} y={-120} width={660} height={84} rx={26} fill="#f4f6f8" stroke="#2b313c" strokeWidth={4} /><rect x={-118} y={196} width={236} height={50} rx={18} fill="#f4f6f8" stroke="#2b313c" strokeWidth={4} />
            <path d="M-20 -150 L20 -150 L24 -122 L-24 -122Z" fill="#1a2029" /><rect x={-330} y={-60} width={660} height={10} fill={M.blue} opacity={0.7} /><rect x={-5} y={170} width={10} height={84} fill={M.blue} />
            <ellipse cx={0} cy={-226} rx={92} ry={8} fill="#fff" opacity={0.28} /><line x1={-88 * Math.cos(frame * 1.9)} x2={88 * Math.cos(frame * 1.9)} y1={-226} y2={-226} stroke="#14181f" strokeWidth={9} />
          </g>
        ) : null}
        {no > 0 && mv < 1 ? <g transform={`translate(${540 - 1100 * mv} 820) scale(${no})`} stroke={M.red} strokeWidth={38} strokeLinecap="round"><line x1={-250} y1={-250} x2={250} y2={250} /><line x1={250} y1={-250} x2={-250} y2={250} /></g> : null}
      </svg>
      {mv > 0 ? (
        <div style={{position: 'absolute', left: 130 + 1100 * (1 - mv), top: 310, width: 1100, height: 1100, transform: `rotate(-90deg) scale(${z})`, transformOrigin: `${(1 - 0.0) * 190}px 600px`}}>
          <Img src={staticFile(P('jet-top.png'))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: `brightness(${1 - 0.45 * st})`}} />
          <svg viewBox="0 0 1100 1100" style={{position: 'absolute', inset: 0}}>
            <circle cx={104} cy={642} r={(78 - 18 * st) + 4 * Math.sin(frame / 5)} fill="none" stroke={M.yel} strokeWidth={9} opacity={clampI(frame, big + 12, big + 20)} />
            {st > 0 ? <path d="M76 640 L102 606 L124 626 L116 660 L88 672Z" fill={M.yel} opacity={st} stroke="#16181d" strokeWidth={4} /> : null}
          </svg>
        </div>
      ) : null}
      <Head at={wk(7, 13) - 2} until={wrong} kick="HIS FIRST THOUGHT" text="A SMALL PLANE?" top={225} size={130} />
      <Head at={wrong} until={big + 4} text={<span style={{color: '#ff6a5e'}}>WRONG.</span>} top={235} size={190} />
      {st > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center'}}><div style={{display: 'inline-block', fontFamily: F.head, fontSize: 116, lineHeight: 1.02, color: M.red, border: `12px solid ${M.red}`, padding: '8px 34px 14px', background: 'rgba(239,231,214,0.97)', transform: `rotate(-4deg) scale(${2.1 - 1.1 * st})`, opacity: st}}>ALMOST CERTAINLY<br />{frame >= wk(8, 7) - 3 ? <span style={{color: M.ink}}>MH370</span> : <span style={{color: 'transparent'}}>MH370</span>}</div></div> : null}
    </Scene>
  );
};

/** The drift test from above: the old copy goes straight down the wind, the real part runs ahead and bends to the left. */
const Drift: React.FC = () => {
  const frame = useCurrentFrame();
  const a = X.drift;
  const t = clampI(frame, a + 2, X.map7, 0, 1, Easing.out(Easing.quad));
  const faster = clampI(frame, a, wk(13, 6), 0, 1, Easing.inOut(Easing.quad));
  const left = clampI(frame, wk(13, 8) - 4, wk(13, 13) + 8, 0, 1, Easing.inOut(Easing.cubic));
  const y0 = 1240;
  const gy = y0 - 300 * faster - 60 * t;
  const fy = y0 - 560 * faster - 130 * left;
  const fx = (u: number) => 640 - 330 * left * u * u;
  const trail = Array.from({length: 30}, (_, i) => `${i ? 'L' : 'M'}${fx(i / 29).toFixed(1)} ${(y0 + (fy - y0) * (i / 29)).toFixed(1)}`).join('');
  return (
    <Scene r={[a, X.map7 - 7]} cut bg="linear-gradient(180deg, #0d3446 0%, #0f4054 45%, #0b2c3c 100%)">
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 64}, (_, i) => { const y = (((rnd(i) * 2100 - (frame - a) * (4 + 3 * rnd(i + 7))) % 2100) + 2100) % 2100 - 90; const x = rnd(i + 90) * 1180 - 50; const w = 50 + 90 * rnd(i + 30); return <path key={i} d={`M${x} ${y} q${w / 4} -16 ${w / 2} 0 t${w / 2} 0`} fill="none" stroke="#d5f2f4" strokeWidth={3 + 3 * rnd(i + 2)} strokeLinecap="round" opacity={0.10 + 0.16 * rnd(i + 5)} />; })}
        <path d={`M830 ${y0} L830 ${gy}`} stroke="#aebbc4" strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <path d={trail} fill="none" stroke={M.yel} strokeWidth={26} opacity={0.18} strokeLinecap="round" /><path d={trail} fill="none" stroke={M.yel} strokeWidth={10} strokeDasharray="4 18" strokeLinecap="round" />
        {left > 0.05 ? <g opacity={left}><path d={`M640 ${y0} L640 ${fy - 40}`} stroke="#fff" strokeOpacity={0.45} strokeWidth={5} strokeDasharray="12 14" /></g> : null}
        <g transform={`translate(830 ${gy}) rotate(${5 * Math.sin(frame / 11)}) scale(0.92)`}><path d="M-86 -44 L86 -44 L92 40 L-92 40Z" fill="#5b4630" stroke="#1c130b" strokeWidth={5} />{[-22, 0, 20].map((q) => <line key={q} x1={-86} x2={86} y1={q} y2={q} stroke="#3c2c1c" strokeWidth={4} />)}</g>
        <g transform={`translate(${fx(1)} ${fy}) rotate(${-24 * left + 4 * Math.sin(frame / 9)}) scale(1.15)`}><path d="M-110 -52 L110 -52 L114 34 L92 46 L70 34 L44 50 L18 36 L-8 48 L-36 34 L-62 50 L-90 36 L-114 42Z" fill="#000" opacity={0.3} transform="translate(12 18)" /><path d="M-110 -52 L110 -52 L114 34 L92 46 L70 34 L44 50 L18 36 L-8 48 L-36 34 L-62 50 L-90 36 L-114 42Z" fill="#eef1f3" stroke="#16181d" strokeWidth={6} strokeLinejoin="round" />{[-56, 0, 56].map((q) => <line key={q} x1={q} x2={q} y1={-50} y2={34} stroke="#8d949c" strokeWidth={4} />)}</g>
      </svg>
      <Tagged x={700} y={gy + 92} t="EARLIER COPY" at={a + 6} color="#cfd8de" />
      <Tagged x={Math.max(70, fx(1) - 130)} y={fy + 96} t="REAL WING PART" at={a + 12} color={M.yel} />
      <Head at={wk(13, 2) - 2} until={wk(13, 8) - 3} kick="THE TEST" text="FASTER" top={205} size={170} />
      <Head at={wk(13, 8) - 2} until={X.map7} kick="EVERY TIME" text={<span style={{color: M.yel}}>← A LITTLE LEFT</span>} top={205} size={130} />
    </Scene>
  );
};
const Tagged: React.FC<{x: number; y: number; t: string; at: number; color: string}> = ({x, y, t, at, color}) => <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><Tag x={x} y={y} t={t} at={at} color={color} size={28} /></svg>;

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

const LINE_TIME = ['THE PIECE', 'ONE SPOT', 'MARCH 2014', 'JULY 2015', 'THE SEARCHER', 'EAST AFRICA', 'FEBRUARY 2016', 'THE ANSWER', 'THE VERDICT', '27 PIECES', 'HOW?', 'HOW IT WORKS', 'THE TEST', 'THE TEST', 'ONE SPOT', '2018', '2018', 'THE CLUE', 'DECEMBER 2026', 'WATCH NEXT'];
const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, background: PAPER_T, color: INK, padding: '5px 12px'}}>MH370 · PART 3</div>
      <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: PAPER_T, background: 'rgba(8,9,12,0.7)', padding: '5px 12px'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />{LINE_TIME[i]}
      </div>
    </>
  );
};
/** What is a drawing, what is simplified. */
const noteAt = (fr: number): string | null => {
  if (fr >= X.end) return null;
  if (fr >= X.planes && fr < X.T1) return 'ILLUSTRATION';
  if (fr >= X.drift && fr < X.map7) return 'DRAWING · NOT TO SCALE';
  if (FILMS.some(([a, b]) => fr >= a + 6 && fr < b)) return '3D ILLUSTRATION · NOT REAL FOOTAGE';
  if (fr >= X.map5 && fr < X.L1) return 'POSITIONS SIMPLIFIED';
  return 'MAP SIMPLIFIED';
};
const Note: React.FC = () => {
  const n = noteAt(useCurrentFrame());
  return n ? <div style={{position: 'absolute', right: 40, top: 1318, fontFamily: F.mono, fontWeight: 800, fontSize: 19, letterSpacing: 2, color: '#fff', opacity: 0.85, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>{n}</div> : null;
};
const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < X.map5 + 2 || frame >= S(10)) return null;
  const sure = wk(9, 21) - 2;
  const n = frame < sure ? Math.round(clampI(frame, X.map5 + 4, wk(9, 20) + 8, 1, 27)) : Math.min(3, 1 + Math.floor((frame - sure) / 8));
  return <Head at={frame < sure ? X.map5 + 2 : sure} until={frame < sure ? sure + 5 : S(10)} kick={frame < sure ? 'POSSIBLE PIECES' : 'CONFIRMED FOR CERTAIN'} text={<span style={{color: frame < sure ? PAPER_T : '#ff6a5e'}}>{n}</span>} top={190} size={260} />;
};
/** "No plane.": everything stops, two words in the dark. */
const NoPlane: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < NOPLANE - 2 || frame >= X.map8) return null;
  const k = clampI(frame, NOPLANE - 2, NOPLANE + 16);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: F.head, fontSize: 210 + 10 * clampI(frame, NOPLANE, X.map8), color: PAPER_T, opacity: k * clampI(frame, X.map8 - 6, X.map8, 1, 0), letterSpacing: 4, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, textShadow: '0 0 90px rgba(0,0,0,0.9)'}}>NO PLANE.</div>;
};
const Wait: React.FC = () => {
  const frame = useCurrentFrame();
  const a = f(word(6, 26).end) + 2;
  if (frame < a || frame >= REVEAL) return null;
  return <div style={{position: 'absolute', left: 70, right: 70, top: 985, height: 16, background: 'rgba(0,0,0,0.5)', border: `3px solid ${PAPER_T}`}}><div style={{height: '100%', width: `${100 * clampI(frame, a, REVEAL, 1, 0)}%`, background: HI}} /></div>;
};
/** The Part 2 cover, rebuilt: the jet and its rings over Malaysia. */
const Part2Art: React.FC = () => {
  const v = {c: [201, -46] as [number, number], z: 4.7, rot: 0, tilt: 16, speed: 0};
  const p: LL = [102.9, 5.9];
  const [x, y] = place(v, p);
  return <MapSheet v={v} hot={[{name: 'Malaysia', color: M.yel, op: 1}]} top={<Sprite v={v} p={p} src={P('jet-top.png')} size={880} dir={-62} lift={44} />}>{[330, 450, 580].map((r, i) => <circle key={r} cx={x} cy={y} r={r} fill="none" stroke={M.red} strokeWidth={13 - i * 3} opacity={0.95 - i * 0.25} />)}</MapSheet>;
};
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < X.end) return null;
  const a = wk(19, 6) - 4;
  return (
    <AbsoluteFill>
      <Head at={wk(19, 1) - 2} until={a} text={<>EVERY STORY HERE<br /><span style={{color: HI}}>IS TRUE.</span></>} top={480} size={128} />
      {frame >= a ? (
        <div style={{position: 'absolute', left: 250, top: 270, width: 580, transform: `rotate(-2deg) scale(${enter(frame, a).s * (1 + 0.012 * Math.sin(frame / 9))})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <div style={{position: 'relative', height: 760, overflow: 'hidden', background: '#0d0f14'}}>
              <div style={{position: 'absolute', left: 0, top: -60, width: 1080, height: 1920, transform: `scale(${0.497 + 0.0004 * (frame - a)})`, transformOrigin: '0 0'}}><Part2Art /></div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(rgba(13,15,20,0), rgb(13,15,20) 45%)'}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: F.head, fontSize: 94, lineHeight: 1.04, color: PAPER_T}}>IT VANISHED.<br /><span style={{color: HI}}>THEN CAME BACK.</span></div>
            </div>
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: PAPER_T, background: RED, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · MH370 PART 2</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 540, top: 1190, transform: `translate(-50%, 0) scale(${enter(frame, X.end + 4).s * (1 + 0.05 * Math.sin(frame / 4))})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 76, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
    </AbsoluteFill>
  );
};
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const o = clampI(frame, until - 6, until, 1, 0);
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 130, textAlign: 'center', opacity: o}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 50, letterSpacing: 6, color: '#fff', background: RED, padding: '6px 24px'}}>FLIGHT MH370</div>
      <div style={{fontFamily: F.head, fontSize: 168, lineHeight: 1.0, color: '#fff', marginTop: 14, textShadow: '0 4px 0 rgba(20,24,40,0.9), 0 10px 44px rgba(20,16,20,0.9)'}}>ONE MAN<br /><span style={{color: HI}}>FOUND A PIECE.</span></div>
    </div>
  );
};
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <Img src={staticFile(P('cloth.jpg'))} style={{position: 'absolute', left: -200 + ((frame * 71) % 180), top: -200 + ((frame * 113) % 180), width: 1500, height: 2400, mixBlendMode: 'overlay', opacity: 0.14}} />;
};


/* ------------------------------------------------------------------ sound */
type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'impact', vol: 0.4, shake: 5}, {at: 0, file: 'lc-waves', vol: 0.34, until: X.map1}, {at: wk(0, 7), file: 'm2-low', vol: 0.45}, {at: wk(0, 12), file: 'sc-step', vol: 0.3},
  ...[0, 1, 2, 3, 4].map((i) => ({at: X.map1 + 2 + i * 4, file: 'pop', vol: 0.22})), {at: wk(1, 4), file: 'riser', vol: 0.2, until: wk(1, 8)}, {at: wk(1, 8), file: 'm2-ping', vol: 0.7, shake: 4}, {at: X.U1, file: 'ch-under', vol: 0.34, until: X.map2}, {at: X.U1 + 24, file: 'm2-ping', vol: 0.3},
  {at: X.map2, file: 'lk-drone', vol: 0.24, until: wk(2, 9) + 6}, {at: wk(2, 9) + 5, file: 'glitch', vol: 0.4}, {at: wk(2, 9) + 8, file: 'm2-low', vol: 0.45}, {at: wk(2, 17), file: 'lc-waves', vol: 0.2, until: X.W1}, {at: wk(2, 20), file: 'az-horn', vol: 0.12, until: X.W1}, {at: wk(2, 22), file: 'hit', vol: 0.45, shake: 4},
  {at: X.W1, file: 'lc-waves', vol: 0.36, until: X.map3}, {at: X.W1 + 20, file: 'an-metal', vol: 0.14}, {at: wk(3, 17) + 2, file: 'm2-ping', vol: 0.4},
  {at: X.G1, file: 'lc-waves', vol: 0.26, until: X.map4}, {at: X.G1, file: 'an-wind', vol: 0.12, until: X.map4}, {at: wk(4, 9), file: 'pop', vol: 0.3}, ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({at: wk(4, 14) - 2 + i * 5, file: 'pop', vol: 0.16})),
  {at: wk(5, 1), file: 'a8-swell', vol: 0.2, until: wk(5, 7)}, {at: wk(5, 11) + 4, file: 'hit', vol: 0.3}, {at: X.O1, file: 'di-moto', vol: 0.16, until: X.N1}, {at: X.O1, file: 'an-river', vol: 0.2, until: X.N1},
  {at: X.N1, file: 'lc-waves', vol: 0.3, until: X.P1}, {at: X.P1, file: 'lc-waves', vol: 0.24, until: X.planes}, {at: wk(6, 17), file: 'hit', vol: 0.3}, {at: wk(6, 18), file: 'pop', vol: 0.4}, {at: wk(6, 21), file: 'pop', vol: 0.4}, {at: wk(6, 24), file: 'pop', vol: 0.4}, {at: f(word(6, 26).end) + 2, file: 'di-tick', vol: 0.34, until: REVEAL - 2},
  {at: X.P2 - 14, file: 'a8-splash', vol: 0.34}, {at: REVEAL, file: 'chime', vol: 0.42}, {at: wk(7, 2), file: 'm2-low', vol: 0.35},
  {at: X.planes, file: 'ct-flyby', vol: 0.14, until: wk(8, 2) - 2}, {at: wk(8, 2), file: 'hit', vol: 0.5, shake: 6}, {at: wk(8, 3) - 4, file: 'whoosh', vol: 0.3}, {at: wk(8, 5) + 3, file: 'az-stamp', vol: 0.55, shake: 5}, {at: wk(8, 7), file: 'm2-low', vol: 0.5},
  {at: X.T1, file: 'lc-waves', vol: 0.26, until: X.map5}, {at: X.map5 + 4, file: 'ticks-fast', vol: 0.3, until: wk(9, 20) + 8}, ...[0, 1, 2].map((j) => ({at: wk(9, 21) + j * 8, file: 'az-stamp', vol: 0.4, shake: 3})), {at: wk(10, 4), file: 'riser', vol: 0.18, until: X.L1},
  {at: X.L1, file: 'an-river', vol: 0.24, until: X.map6}, {at: X.L1 + 6, file: 'jg-clink', vol: 0.2}, {at: wk(11, 21), file: 'a8-splash', vol: 0.32}, {at: wk(11, 21) + 1, file: 'hit', vol: 0.25},
  {at: wk(12, 11) - 12, file: 'sc-saw', vol: 0.22, until: X.D1}, {at: X.F1, file: 'la-hum', vol: 0.14, until: X.D1}, {at: X.D1 + 10, file: 'sc-splash', vol: 0.42, shake: 3}, {at: X.D1, file: 'lc-waves', vol: 0.22, until: X.map7}, {at: wk(13, 13), file: 'pop', vol: 0.35},
  {at: X.map7 + 4, file: 'riser', vol: 0.2, until: wk(14, 6)}, {at: wk(14, 6), file: 'm2-ping', vol: 0.75, shake: 4}, {at: wk(14, 12), file: 'pop', vol: 0.3},
  {at: X.S1, file: 'lk-rain', vol: 0.2, until: X.U2}, {at: X.S1, file: 'lc-waves', vol: 0.24, until: X.U2}, {at: X.S1 + 8, file: 'sc-metal', vol: 0.18}, {at: X.U2, file: 'ch-under', vol: 0.36, until: NOPLANE - 22}, {at: X.U2 + 6, file: 'sc-bubbles', vol: 0.2, until: X.U3}, {at: wk(15, 15), file: 'm2-ping', vol: 0.35}, {at: wk(15, 18), file: 'm2-ping', vol: 0.3},
  {at: NOPLANE - 2, file: 'm2-low', vol: 0.7},
  {at: wk(17, 5), file: 'hit', vol: 0.35}, {at: wk(17, 10) - 4, file: 'a8-swell', vol: 0.2, until: wk(17, 14)}, {at: wk(17, 19), file: 'whoosh', vol: 0.3}, {at: wk(17, 19) + 6, file: 'm2-ping', vol: 0.45},
  {at: X.S2, file: 'lc-waves', vol: 0.3, until: X.R1}, {at: X.S2 + 8, file: 'az-horn', vol: 0.16, until: X.R1}, {at: X.R1, file: 'ch-under', vol: 0.34, until: X.end}, {at: wk(18, 17), file: 'm2-low', vol: 0.45},
  {at: X.end + 4, file: 'pop', vol: 0.4}, {at: wk(19, 6) - 4, file: 'whoosh', vol: 0.25}, {at: wk(19, 13), file: 'm2-ping', vol: 0.4},
];
const SHAKES = SFX.filter((x) => x.shake);
const WHOOSH = [X.map1, wk(2, 16), X.W1, X.map3 + 6, X.map4, wk(5, 9), X.N1, X.map5, wk(10, 4), X.map6 + 6, X.F1, X.drift, X.map7, X.S1, X.map8, X.S2];
const MIXER = createMix(T.lines, END, {dips: [wk(1, 8), REVEAL, wk(8, 2), wk(14, 6)], musicGain: 0.8, musicUnderVoice: 0.65, intensity: (x) => (x > NOPLANE - 40 && x < X.map8 + 20 ? interpolate(x, [NOPLANE - 40, NOPLANE - 18, X.map8 - 4, X.map8 + 20], [1, 0.02, 0.02, 1]) : 1)});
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
const KEYS = [[0, 9], [1, 8], [2, 9], [3, 17], [4, 17], [5, 11], [6, 14], [7, 3], [8, 2], [9, 20], [10, 9], [11, 6], [12, 11], [13, 13], [14, 6], [15, 18], [16, 1], [17, 10], [18, 22], [19, 15]].map(([l, k]) => wt(l, k));

export const MH370c: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const sound = stem !== 'all';
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONT_LOADS, ...MAP_FONTS].map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const Y = (t: string) => <span style={{color: M.yel}}>{t}</span>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound ? null : (
        <>
          <Camera>
            <TheMap />
            {FILMS.map(([a, b]) => <Sequence key={a} from={a} durationInFrames={b - a}><OffthreadVideo src={staticFile(FILM)} muted startFrom={a} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>)}
            {FILMS.some(([a, b]) => frame >= a && frame < b) ? <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} /> : null}
            <Planes />
            <Drift />
          </Camera>
          <Grain />
          <IconCss />
          <Poster until={wk(0, 6)} />
          <Head at={wk(1, 12)} until={X.map2} text="WHAT WAS DOWN THERE?" top={215} size={118} />
          <Head at={X.map2 + 4} until={wk(2, 5) - 3} kick="KUALA LUMPUR → BEIJING" text="MARCH 2014" top={215} size={150} />
          <Head at={wk(2, 5) - 2} until={wk(2, 9) + 2} kick="ON BOARD" text="239 PEOPLE" top={215} size={160} />
          <Head at={wk(2, 9) + 3} until={wk(2, 15) - 2} text="GONE." top={225} size={200} />
          <Head at={wk(2, 19) - 2} until={wk(2, 22) - 2} kick="THE SEARCH" text="FAR OFF AUSTRALIA" top={215} size={120} />
          <Head at={wk(2, 22) - 1} until={X.W1} text={<span style={{color: '#ff6a5e'}}>NOTHING.</span>} top={215} size={200} />
          <Head at={X.W1 + 3} until={X.map3} kick="JULY 2015" text="PART OF A WING" top={215} size={140} />
          <Head at={wk(3, 14)} until={X.G1} text={Y('THOUSANDS OF MILES')} top={225} size={118} />
          <Head at={wk(4, 3) - 2} until={X.map4} kick="AN AMERICAN LAWYER" text="BLAINE GIBSON" top={215} size={140} />
          <Head at={wk(4, 14) - 2} until={wk(5, 0) - 2} text={Y('WHERE ARE THE REST?')} top={225} size={108} />
          <Head at={wk(5, 2) - 2} until={wk(5, 7) - 2} kick="OCEAN SCIENTISTS" text="FOLLOW THE CURRENTS" top={215} size={112} />
          <Head at={wk(5, 11) - 2} until={X.O1} kick="EAST AFRICA" text="MOZAMBIQUE" top={215} size={150} />
          <Head at={wk(6, 3) - 2} until={wk(6, 9) - 4} kick="FEBRUARY 2016" text="AN EMPTY SANDBANK" top={215} size={120} />
          <Head at={wk(6, 13) - 2} until={wk(6, 17) - 3} text={Y('TWO WORDS')} top={225} size={170} />
          {frame >= wk(6, 17) - 3 && frame < wk(7, 2) ? <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,8,12,0.78) 0%, rgba(6,8,12,0.62) 52%, rgba(6,8,12,0) 66%)', opacity: clampI(frame, wk(7, 2) - 8, wk(7, 2), 1, 0)}} /> : null}
          <Quiz at={wk(6, 17) - 3} until={wk(7, 2)} reveal={REVEAL} answer={1} title="WHICH TWO WORDS?" opts={[['FLIGHT 370', wk(6, 18), Plane], ['NO STEP', wk(6, 21), Footprints], ['EMERGENCY EXIT', wk(6, 24), DoorOpen]]} />
          <Wait />
          <Head at={wk(7, 5) - 2} until={X.planes} kick="IT MEANS" text="DON’T STAND HERE" top={215} size={124} />
          <Head at={wk(9, 7) - 2} until={X.map5} kick="DECEMBER 2015" text="ANOTHER PIECE" top={215} size={140} />
          <Counter />
          <Head at={wk(10, 1) - 2} until={X.L1} text={Y('PIECES → PLANE?')} top={225} size={140} />
          <Head at={wk(11, 2) - 2} until={X.map6} kick="THINK OF" text="A MESSAGE IN A BOTTLE" top={215} size={104} />
          <Head at={wk(11, 18) - 2} until={X.F1} text={Y('WHERE IT STARTED')} top={225} size={130} />
          <Head at={wk(12, 4) - 2} until={X.D1} kick="FROM ANOTHER JET" text="THE SAME WING PART" top={215} size={116} />
          <Head at={wk(14, 5) - 2} until={X.S1} text={Y('ONE SPOT')} top={215} size={190} />
          <Head at={X.S1 + 3} until={X.U2} kick="A NEW SHIP" text="2018" top={205} size={210} />
          <Head at={wk(15, 15) - 2} until={NOPLANE - 24} kick="SCANNING" text="THE EXACT PLACE" top={215} size={124} />
          <NoPlane />
          <Head at={wk(17, 0)} until={wk(17, 5) - 2} text="WAS THE OCEAN LYING?" top={225} size={100} />
          <Head at={wk(17, 5) - 1} until={wk(17, 10) - 4} text={<span style={{color: '#ff6a5e'}}>NO.</span>} top={205} size={220} />
          <Head at={wk(17, 10) - 3} until={wk(17, 14) - 2} text={<>{Y('A DIRECTION')}<br />{frame >= wk(17, 11) ? 'NOT AN ADDRESS' : ''}</>} top={205} size={130} />
          <Head at={wk(17, 17) - 2} until={X.S2} kick="ANOTHER SCIENTIST" text="LOOK NORTH" top={215} size={150} />
          <Head at={wk(18, 1) - 2} until={X.R1} kick="DECEMBER 2026" text="SEARCHING AGAIN" top={215} size={132} />
          <Head at={wk(18, 17)} until={X.end} text="THE SEA KEEPS THE REST" top={225} size={108} />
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
      {play('music') ? <Audio src={staticFile('mh370c/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Cover: the piece on the beach (own render, without the two words). */
export const MH370cThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('mh370c/props/cover.png')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) saturate(1.1)'}} />
    {/* the whole jet, only a memory in the sky above the one piece */}
    <Img src={staticFile(P('jet-34.png'))} style={{position: 'absolute', left: 150, top: 118, width: 820, transform: 'rotate(-8deg)', opacity: 0.66, filter: 'sepia(0.35) brightness(1.15) blur(1.5px)', WebkitMaskImage: 'linear-gradient(100deg, rgba(0,0,0,0.05) 12%, #000 62%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,8,12,0.55) 0%, rgba(6,8,12,0) 22%, rgba(6,8,12,0) 52%, rgba(6,8,12,0.95) 76%)'}} />
    <div style={{position: 'absolute', left: 60, top: 90, fontFamily: F.head, fontSize: 150, lineHeight: 1, color: '#fff', background: RED, padding: '6px 30px 12px'}}>MH370</div>
    <div style={{position: 'absolute', right: 60, top: 120, fontFamily: F.mono, fontWeight: 800, fontSize: 44, letterSpacing: 4, background: PAPER_T, color: INK, padding: '10px 22px'}}>PART 3</div>
    <div style={{position: 'absolute', left: 30, right: 30, top: 1230, textAlign: 'center', fontFamily: F.head, fontSize: 180, lineHeight: 1.04, color: PAPER_T, textShadow: '0 8px 40px #000'}}>ONE MAN<br /><span style={{color: HI}}>FOUND A PIECE.</span></div>
    <div style={{position: 'absolute', right: 40, bottom: 40, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '4px 12px'}}>3D ILLUSTRATION</div>
  </AbsoluteFill>
);

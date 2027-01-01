// Map kit: a dark printed world map with one continuous camera (pan / zoom / tilt), highlighted countries, routes that draw
// themselves, distance rings and sprites that live on the map. Reusable for any story that travels.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile} from 'remotion';
import {geoCircle, geoPath, geoTransform} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import '@fontsource/playfair-display/700-italic.css';
import {F} from '../dossier/kit';

export type LL = [number, number];
export const M = {sea: '#121824', land: '#4a5160', edge: '#7d8698', red: '#e0352b', yel: '#f4c430', blue: '#2f7df0', paper: '#efe7d6', ink: '#16181d'};
export const SERIF = '"Playfair Display", Georgia, serif';
export const MAP_FONTS = ['italic 700 40px "Playfair Display"'];

/** World units: 1000 per radian, centred on 90°E (Mercator). */
const D = Math.PI / 180;
export const world = ([lon, lat]: LL): [number, number] => [(lon - 90) * D * 1000, -Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(80, lat)) * D) / 2)) * 1000];
const proj = geoTransform({point(x: number, y: number) { const p = world([x, y]); this.stream.point(p[0], p[1]); }});
const pathOf = geoPath(proj as any);
const FEATS = (feature(countries50 as any, (countries50 as any).objects.countries) as any).features as any[];
/** One path string per country, worked out once. Far-away countries are skipped. */
const LAND: {name: string; d: string}[] = FEATS.map((x) => ({name: x.properties.name as string, d: pathOf(x) ?? '', b: pathOf.bounds(x)}))
  .filter((x) => x.b[1][0] > -1400 && x.b[0][0] < 1300 && x.b[1][1] > -1500 && x.name !== 'Antarctica' && x.b[1][0] - x.b[0][0] < 4000)
  .map(({name, d}) => ({name, d}));
const RUSSIA = FEATS.find((x) => x.properties.name === 'Russia');
if (RUSSIA && !LAND.some((l) => l.name === 'Russia')) LAND.unshift({name: 'Russia', d: pathOf(RUSSIA) ?? ''});

export type Cam = {at: number; c: LL; z: number; rot?: number; tilt?: number; ease?: (t: number) => number};
const io = Easing.bezier(0.6, 0, 0.2, 1);
export type View = {c: [number, number]; z: number; rot: number; tilt: number; speed: number};
const rawView = (keys: Cam[], f: number) => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const t = b.at === a.at ? 0 : (b.ease ?? io)(Math.min(1, Math.max(0, (f - a.at) / (b.at - a.at))));
  const pa = world(a.c);
  const pb = world(b.c);
  const L = (x = 0, y = 0) => x + (y - x) * t;
  return {c: [L(pa[0], pb[0]), L(pa[1], pb[1])] as [number, number], z: Math.exp(L(Math.log(a.z), Math.log(b.z))), rot: L(a.rot, b.rot), tilt: L(a.tilt ?? 16, b.tilt ?? 16)};
};
/** Camera at frame f, with a slow hand-held drift so that it is never locked. */
export const viewAt = (keys: Cam[], f: number): View => {
  const v = rawView(keys, f);
  const w = rawView(keys, f + 1);
  const speed = Math.hypot(w.c[0] - v.c[0], w.c[1] - v.c[1]) * v.z + Math.abs(Math.log(w.z / v.z)) * 600;
  return {...v, c: [v.c[0] + (6 * Math.sin(f / 47)) / v.z, v.c[1] + (5 * Math.cos(f / 59)) / v.z], rot: v.rot + 0.35 * Math.sin(f / 71), speed};
};
// The map sheet is larger than the frame so that the tilt never shows its edge.
export const SHEET = {w: 1700, h: 2900, cx: 850, cy: 1360};
/** Place on the map sheet (px) of a lon/lat. */
export const place = (v: View, p: LL): [number, number] => {
  const [x, y] = world(p);
  const a = v.rot * D;
  const dx = (x - v.c[0]) * v.z;
  const dy = (y - v.c[1]) * v.z;
  return [SHEET.cx + dx * Math.cos(a) - dy * Math.sin(a), SHEET.cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
export const ring = (c: LL, deg: number): string => pathOf(geoCircle().center(c).radius(deg).precision(1)() as any) ?? '';
/** Points of a small circle between two bearings (0 = north, clockwise). */
export const arcPts = (c: LL, deg: number, from: number, to: number, n = 60): LL[] => Array.from({length: n + 1}, (_, i) => {
  const b = (from + ((to - from) * i) / n) * D; const r = deg * D; const la = c[1] * D; const lo = c[0] * D;
  const y = Math.asin(Math.sin(la) * Math.cos(r) + Math.cos(la) * Math.sin(r) * Math.cos(b));
  return [(lo + Math.atan2(Math.sin(b) * Math.sin(r) * Math.cos(la), Math.cos(r) - Math.sin(la) * Math.sin(y))) / D, y / D];
});
/** Smooth route through waypoints (Catmull-Rom), n points per leg. */
export const smooth = (w: LL[], n = 14): LL[] => {
  const o: LL[] = [];
  for (let i = 0; i < w.length - 1; i++) {
    const [p0, p1, p2, p3] = [w[Math.max(0, i - 1)], w[i], w[i + 1], w[Math.min(w.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const g = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
      o.push([g(0), g(1)]);
    }
  }
  return [...o, w[w.length - 1]];
};
/** Point and heading at fraction t of a route (by world length). */
export const along = (pts: LL[], t: number): {p: LL; dir: number; upto: LL[]} => {
  const w = pts.map(world);
  const seg = w.slice(1).map((q, i) => Math.hypot(q[0] - w[i][0], q[1] - w[i][1]));
  let left = Math.max(0, Math.min(1, t)) * seg.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < seg.length - 1 && left > seg[i]) left -= seg[i++];
  const k = seg[i] ? Math.min(1, left / seg[i]) : 0;
  const p: LL = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  const j0 = Math.max(0, i - 2);
  const j1 = Math.min(w.length - 1, i + 3);
  return {p, dir: Math.atan2(w[j1][1] - w[j0][1], w[j1][0] - w[j0][0]) / D, upto: [...pts.slice(0, i + 1), p]};
};
const poly = (v: View, pts: LL[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${place(v, q).map((n) => n.toFixed(1)).join(' ')}`).join('');

export const Route: React.FC<{v: View; pts: LL[]; color?: string; w?: number; dash?: string; op?: number; glow?: boolean; off?: number}> = ({v, pts, color = M.red, w = 8, dash, op = 1, glow, off = 0}) => {
  if (pts.length < 2 || op <= 0) return null;
  const d = poly(v, pts);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={op}>
      {glow ? [5, 3, 1.9].map((k) => <path key={k} d={d} stroke={color} strokeWidth={w * k} opacity={0.13} />) : null}
      <path d={d} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeDashoffset={off} />
    </g>
  );
};
export type Hot = {name: string; color: string; op: number};
export type Label = {t: string; p: LL; size?: number; sea?: boolean; op?: number; rot?: number; color?: string};
export const LABELS: Label[] = [
  {t: 'THAILAND', p: [101, 15.5], size: 17}, {t: 'INDONESIA', p: [113.8, -1.2], size: 20}, {t: 'VIETNAM', p: [108.3, 13.8], size: 13}, {t: 'CHINA', p: [106, 33], size: 34},
  {t: 'INDIA', p: [78.5, 22], size: 26}, {t: 'AUSTRALIA', p: [134, -25], size: 36}, {t: 'MYANMAR', p: [96, 21], size: 15}, {t: 'CAMBODIA', p: [105, 12.6], size: 11}, {t: 'MADAGASCAR', p: [46.8, -19], size: 14}, {t: 'AFRICA', p: [28, -6], size: 40},
  {t: 'South China Sea', p: [112.6, 9.5], size: 23, sea: true, rot: -18}, {t: 'Indian Ocean', p: [78, -14], size: 40, sea: true}, {t: 'Andaman Sea', p: [95.6, 10.8], size: 16, sea: true, rot: -20}, {t: 'Bay of Bengal', p: [88, 14], size: 20, sea: true},
];

/** The whole map sheet: land, highlights, labels, then the children (drawn in sheet pixels), then printed texture. */
export const MapSheet: React.FC<{v: View; hot?: Hot[]; labels?: Label[]; children?: React.ReactNode; top?: React.ReactNode; blur?: number; dim?: number}> = ({v, hot = [], labels = LABELS, children, top, blur = 0, dim = 0}) => {
  const tf = `translate(${SHEET.cx} ${SHEET.cy}) rotate(${v.rot}) scale(${v.z}) translate(${-v.c[0]} ${-v.c[1]})`;
  const b = blur + Math.min(5, Math.max(0, v.speed - 14) * 0.12);
  return (
    <AbsoluteFill style={{background: M.sea, overflow: 'hidden', perspective: 1900}}>
      <div style={{position: 'absolute', left: 540 - SHEET.cx, top: 860 - SHEET.cy, width: SHEET.w, height: SHEET.h, transformOrigin: `${SHEET.cx}px ${SHEET.cy}px`, transform: `rotateX(${v.tilt}deg)`, filter: b > 0.4 ? `blur(${b.toFixed(1)}px)` : undefined}}>
        <svg width={SHEET.w} height={SHEET.h} style={{position: 'absolute', inset: 0}}>
          <defs>
            <pattern id="mk-dots" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform={`rotate(35) scale(${1 / v.z})`}><circle cx={4.5} cy={4.5} r={2.1} fill="#000" /></pattern>
          </defs>
          <g transform={tf}>
            {/* 10° grid */}
            {Array.from({length: 16}, (_, i) => <line key={`a${i}`} x1={world([20 + i * 10, 0])[0]} x2={world([20 + i * 10, 0])[0]} y1={-1600} y2={1400} stroke="#fff" strokeOpacity={0.05} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />)}
            {Array.from({length: 14}, (_, i) => <line key={`b${i}`} y1={world([0, -60 + i * 10])[1]} y2={world([0, -60 + i * 10])[1]} x1={-1500} x2={1500} stroke="#fff" strokeOpacity={0.05} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />)}
            {LAND.map((l) => <path key={l.name} d={l.d} fill={M.land} stroke={M.edge} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />)}
            {hot.map((h) => {
              const l = LAND.find((x) => x.name === h.name);
              return l && h.op > 0 ? (
                <g key={h.name} opacity={h.op}>
                  <path d={l.d} fill="none" stroke={h.color} strokeOpacity={0.28} strokeWidth={20} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                  <path d={l.d} fill={h.color} stroke="#fff" strokeWidth={3.5} strokeDasharray="9 7" vectorEffect="non-scaling-stroke" />
                  <path d={l.d} fill="url(#mk-dots)" opacity={0.2} />
                </g>
              ) : null;
            })}
          </g>
          {labels.map((l) => {
            const [x, y] = place(v, l.p);
            const s = (l.size ?? 18) * Math.pow(v.z, 0.75);
            if (s < 13 || x < -300 || x > SHEET.w + 300 || y < -200 || y > SHEET.h + 200) return null;
            return <text key={l.t} x={x} y={y} transform={`rotate(${(l.rot ?? 0) + v.rot} ${x} ${y})`} textAnchor="middle" fontFamily={l.sea ? SERIF : F.mono} fontStyle={l.sea ? 'italic' : undefined} fontWeight={l.sea ? 700 : 800} fontSize={s} letterSpacing={l.sea ? s * 0.04 : s * 0.22} fill={l.color ?? (l.sea ? '#93a0b8' : '#c3c9d6')} opacity={(l.op ?? 1) * (l.sea ? 0.55 : 0.6)}>{l.t}</text>;
          })}
          {children}
        </svg>
        {top}
      </div>
      <Img src={staticFile('mh370b/props/cloth.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.55}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 62% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
      {dim > 0 ? <AbsoluteFill style={{background: `rgba(6,7,10,${dim})`}} /> : null}
    </AbsoluteFill>
  );
};
/** A picture that lies on the map (heading in degrees, picture faces right), with a soft shadow that lags below it. */
export const Sprite: React.FC<{v: View; p: LL; src: string; size: number; dir?: number; op?: number; lift?: number; filter?: string; dx?: number; dy?: number; aspect?: number}> = ({v, p, src, size, dir = 0, op = 1, lift = 26, filter, dx = 0, dy = 0, aspect = 1}) => {
  const [x, y] = place(v, p);
  if (op <= 0) return null;
  const st: React.CSSProperties = {position: 'absolute', width: size, height: size * aspect, transform: `rotate(${dir + (aspect === 1 ? v.rot : 0)}deg)`};
  return (
    <>
      <Img src={staticFile(src)} style={{...st, left: x - size / 2 + dx + lift * 0.6, top: y - (size * aspect) / 2 + dy + lift, opacity: op * 0.55, filter: 'brightness(0) blur(7px)'}} />
      <Img src={staticFile(src)} style={{...st, left: x - size / 2 + dx, top: y - (size * aspect) / 2 + dy, opacity: op, filter}} />
    </>
  );
};
export const clampI = (f: number, a: number, b: number, from = 0, to = 1, e?: (t: number) => number) => interpolate(f, [a, Math.max(a + 0.001, b)], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {geoGraticule10, geoMercator, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import countries50 from 'world-atlas/countries-50m.json';
import '@fontsource/playfair-display/900.css';
import '@fontsource/special-elite/400.css';

export const W = 1920;
export const H = 1080;
export const C = {
  night: '#06110d',
  deep: '#0b2018',
  jungle: '#123a2a',
  leaf: '#1f5a3c',
  moss: '#3f8a5a',
  gold: '#f2c14e',
  amber: '#ff9f43',
  cream: '#f4ecd8',
  laser: '#38f9d7',
  red: '#ff5a4e',
  ink: '#0a0f0c',
};
export const SERIF = 'Playfair Display, Georgia, serif';
export const TYPE = 'Special Elite, Courier New, monospace';
export const SANS = 'Inter, Arial, sans-serif';

export type LonLat = [number, number];
const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
const COUNTRIES = (feature(countries50 as any, (countries50 as any).objects.countries) as any).features as any[];

export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ease = Easing.bezier(0.33, 0, 0.2, 1);
export const prog = (frame: number, start: number, dur: number, e = ease) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: e});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── Places ─────────────
export const AMAZON: LonLat[] = [[-73.25, -3.75], [-72, -4.2], [-70, -4.3], [-67.5, -3], [-65, -3.3], [-62.5, -3.4], [-60, -3.15], [-58, -3.1], [-56, -2.3], [-54.7, -2.4], [-52.5, -1.8], [-51, -1], [-49.8, -0.3], [-49, 0.2]];
export const NAPO: LonLat[] = [[-78.5, -0.2], [-77.8, -0.5], [-76.5, -0.8], [-75, -1.5], [-73.4, -3.3], [-73.25, -3.75]];
export const PLACES = {
  quito: [-78.5, -0.2] as LonLat,
  manaus: [-60, -3.15] as LonLat,
  cuiaba: [-56.1, -15.6] as LonLat,
  deadHorse: [-53.4, -12.1] as LonLat,
  mojos: [-64.5, -14.9] as LonLat,
  upano: [-78.1, -2.3] as LonLat,
  acre: [-67.8, -9.9] as LonLat,
};

// ───────────── Atmosphere ─────────────
export const Sky: React.FC<{top?: string; bottom?: string}> = ({top = '#0d2a22', bottom = '#04100b'}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`}} />
);
export const Vignette: React.FC<{amount?: number}> = ({amount = 0.65}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,${amount}) 100%)`, pointerEvents: 'none'}} />
);
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: 0.07, backgroundImage: 'radial-gradient(#fff 1px, transparent 1.3px)', backgroundSize: '5px 5px', backgroundPosition: `${(frame * 7) % 5}px ${(frame * 3) % 5}px`, pointerEvents: 'none', mixBlendMode: 'overlay'}} />;
};
export const Mist: React.FC<{y?: number; opacity?: number}> = ({y = 600, opacity = 0.35}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: ((frame * (0.6 + k * 0.3) + k * 700) % 3200) - 1200, top: y + k * 90, width: 1800, height: 260, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(220,240,230,0.9), transparent 70%)', opacity: opacity * (0.6 + 0.4 * k / 2), filter: 'blur(30px)'}} />
      ))}
    </AbsoluteFill>
  );
};
export const Birds: React.FC<{n?: number; y?: number}> = ({n = 6, y = 260}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const x = ((frame * (2.2 + rnd(i) * 1.5) + rnd(i + 9) * 2400) % 2400) - 200;
        const yy = y + rnd(i + 3) * 160 + Math.sin(frame / 20 + i) * 12;
        const flap = Math.sin(frame / 3 + i * 2) * 10;
        return (
          <svg key={i} width={40} height={20} viewBox="0 0 40 20" style={{position: 'absolute', left: x, top: yy}}>
            <path d={`M0 10 Q10 ${10 - flap} 20 10 Q30 ${10 - flap} 40 10`} stroke="#061008" strokeWidth={3} fill="none" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────── Jungle (parallax layers of procedural trees) ─────────────
const Tree: React.FC<{x: number; base: number; h: number; color: string; seed: number; sway: number}> = ({x, base, h, color, seed, sway}) => {
  const w = h * (0.35 + rnd(seed) * 0.25);
  const blobs = 5 + Math.floor(rnd(seed + 1) * 4);
  return (
    <g transform={`translate(${x}, ${base}) rotate(${sway} 0 0)`}>
      <rect x={-w * 0.05} y={-h * 0.7} width={w * 0.1} height={h * 0.7} fill={color} />
      {Array.from({length: blobs}, (_, k) => {
        const a = (k / blobs) * Math.PI * 2;
        return <ellipse key={k} cx={Math.cos(a) * w * 0.35} cy={-h * 0.72 + Math.sin(a) * h * 0.14} rx={w * (0.35 + rnd(seed + k) * 0.2)} ry={h * (0.16 + rnd(seed + k + 7) * 0.08)} fill={color} />;
      })}
      <ellipse cx={0} cy={-h * 0.85} rx={w * 0.45} ry={h * 0.18} fill={color} />
    </g>
  );
};
export const Jungle: React.FC<{pan?: number; layers?: string[]; groundY?: number; trees?: number; opacity?: number; grow?: number}> = ({pan = 0, layers = ['#0f2f22', '#0c261c', '#081c14', '#04100b'], groundY = 1080, trees = 16, opacity = 1, grow = 1}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {layers.map((color, L) => {
          const depth = (L + 1) / layers.length;
          const n = Math.round(trees * (1.6 - depth * 0.6));
          const shift = (pan * (0.3 + depth * 1.2)) % 2600;
          return (
            <g key={L} transform={`translate(${-shift}, 0)`}>
              {Array.from({length: n * 2}, (_, i) => {
                const seed = L * 1000 + (i % n);
                const x = (i % n) * (2600 / n) + rnd(seed) * 140 + Math.floor(i / n) * 2600 - 200;
                const h = (260 + depth * 520 + rnd(seed + 5) * 220) * grow;
                const base = groundY - (1 - depth) * 260;
                return <Tree key={i} x={x} base={base} h={h} color={color} seed={seed} sway={Math.sin(frame / (40 + L * 9) + i) * (1.2 - depth * 0.6)} />;
              })}
              <rect x={-400} y={groundY - (1 - depth) * 260 - 4} width={6000} height={600} fill={color} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ───────────── Globe ─────────────
export const Globe: React.FC<{rotate: LonLat; scale: number; cx?: number; cy?: number; glow?: string; hot?: LonLat; hotR?: number}> = ({rotate, scale, cx = W / 2, cy = H / 2, glow = '#4fd1a5', hot, hotR = 0}) => {
  const projection = geoOrthographic().translate([cx, cy]).scale(scale).rotate([-rotate[0], -rotate[1]]).clipAngle(90);
  const path = geoPath(projection);
  const hp = hot ? projection(hot) : null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <radialGradient id="ocean" cx="38%" cy="32%">
          <stop offset="0%" stopColor="#1d4f7a" />
          <stop offset="70%" stopColor="#0b2340" />
          <stop offset="100%" stopColor="#050e1c" />
        </radialGradient>
        <radialGradient id="shade" cx="30%" cy="28%">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.75)" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={scale * 1.08} fill={glow} opacity={0.12} />
      <circle cx={cx} cy={cy} r={scale * 1.03} fill={glow} opacity={0.12} />
      <circle cx={cx} cy={cy} r={scale} fill="url(#ocean)" />
      <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="#ffffff" strokeOpacity={0.06} strokeWidth={1} />
      <path d={path(LAND) ?? ''} fill="#2f7d4f" stroke="#7fd6a0" strokeOpacity={0.35} strokeWidth={1} />
      {hp && hotR > 0 ? (
        <>
          <circle cx={hp[0]} cy={hp[1]} r={hotR} fill={C.gold} opacity={0.25} />
          <circle cx={hp[0]} cy={hp[1]} r={hotR * 0.35} fill={C.gold} />
        </>
      ) : null}
      <circle cx={cx} cy={cy} r={scale} fill="url(#shade)" />
    </svg>
  );
};
export const Stars: React.FC = () => (
  <AbsoluteFill style={{background: '#02050b'}}>
    {Array.from({length: 160}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: rnd(i) * W, top: rnd(i + 500) * H, width: 1 + rnd(i + 900) * 2.5, height: 1 + rnd(i + 900) * 2.5, borderRadius: '50%', background: '#fff', opacity: 0.25 + rnd(i + 77) * 0.6}} />
    ))}
  </AbsoluteFill>
);

// ───────────── Flat map (Mercator) with overlays ─────────────
export type Proj = (p: LonLat) => [number, number];
export const SAMap: React.FC<{center: LonLat; scale: number; children?: (proj: Proj, path: (g: any) => string) => React.ReactNode; dim?: number; style?: 'parchment' | 'night'}> = ({center, scale, children, dim = 0, style = 'night'}) => {
  const projection = geoMercator().center(center).scale(scale).translate([W / 2, H / 2]);
  const path = geoPath(projection);
  const proj: Proj = (p) => projection(p) as [number, number];
  const parchment = style === 'parchment';
  return (
    <AbsoluteFill style={{background: parchment ? '#e9dcbb' : '#061a24'}}>
      <svg width={W} height={H}>
        {parchment ? null : <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="#ffffff" strokeOpacity={0.05} />}
        {COUNTRIES.map((c, i) => (
          <path key={i} d={path(c) ?? ''} fill={parchment ? '#d8c69c' : '#163d2c'} stroke={parchment ? '#8a6f45' : '#3f8a5a'} strokeOpacity={parchment ? 0.6 : 0.55} strokeWidth={1.2} />
        ))}
        {children ? children(proj, (g) => path(g) ?? '') : null}
      </svg>
      {dim > 0 ? <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} /> : null}
    </AbsoluteFill>
  );
};
/** Polyline drawn progressively (0..1). */
export const DrawLine: React.FC<{pts: [number, number][]; t: number; color?: string; width?: number; dash?: string; glow?: boolean}> = ({pts, t, color = C.laser, width = 6, dash, glow}) => {
  const frame = useCurrentFrame();
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  const d = `M${pts.map((p) => `${p[0]},${p[1]}`).join(' L')}`;
  return (
    <g>
      {glow ? <path d={d} fill="none" stroke={color} strokeWidth={width * 3} strokeOpacity={0.25} strokeLinecap="round" strokeDasharray={`${total * t} ${total}`} /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ?? `${total * t} ${total}`} strokeDashoffset={dash ? -frame * 2 : 0} opacity={dash && t < 1 ? t : 1} />
    </g>
  );
};
export const Pin: React.FC<{x: number; y: number; label: string; show: number; color?: string; side?: 'left' | 'right'; size?: number}> = ({x, y, label, show, color = C.gold, side = 'right', size = 34}) => {
  const frame = useCurrentFrame();
  if (show <= 0) return null;
  const pulse = (frame % 40) / 40;
  const w = label.length * size * 0.62 + 30;
  return (
    <g transform={`translate(${x}, ${y})`} opacity={show}>
      <circle r={14 + pulse * 46} fill="none" stroke={color} strokeWidth={3} opacity={1 - pulse} />
      <circle r={12 * show} fill={color} stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${side === 'right' ? 26 : -26 - w}, ${-size * 0.85})`}>
        <rect width={w} height={size * 1.5} rx={8} fill="rgba(5,15,12,0.85)" stroke={color} strokeWidth={2} />
        <text x={w / 2} y={size * 1.05} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={size} fill="#fff" letterSpacing={2}>{label}</text>
      </g>
    </g>
  );
};

// ───────────── Type & cards ─────────────
export const Chapter: React.FC<{n: string; title: string; at?: number}> = ({n, title, at = 0}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, 18);
  return (
    <div style={{position: 'absolute', left: 80, top: 70, opacity: t, transform: `translateX(${(1 - t) * -40}px)`, display: 'flex', alignItems: 'center', gap: 18, zIndex: 20}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: C.ink, background: C.gold, padding: '6px 14px', letterSpacing: 3}}>{n}</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#fff', letterSpacing: 6, textShadow: '0 2px 8px #000'}}>{title}</div>
    </div>
  );
};
export const BigTitle: React.FC<{at: number; until?: number; children: React.ReactNode; size?: number; y?: number; color?: string}> = ({at, until = 1e9, children, size = 120, y = 380, color = C.cream}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const t = prog(frame, at, 22);
  const out = until < 1e8 ? 1 - prog(frame, until - 10, 10) : 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, opacity: t * out, transform: `translateY(${(1 - t) * 30}px) scale(${lerp(1.06, 1, t)})`, textShadow: '0 6px 30px rgba(0,0,0,0.8)', letterSpacing: 1, zIndex: 15}}>
      {children}
    </div>
  );
};
export const Label: React.FC<{at: number; until?: number; x: number; y: number; children: React.ReactNode; size?: number; color?: string; bg?: string}> = ({at, until = 1e9, x, y, children, size = 44, color = '#fff', bg = 'rgba(5,15,12,0.82)'}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const t = prog(frame, at, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${lerp(0.85, 1, t)})`, opacity: t, fontFamily: SANS, fontWeight: 800, fontSize: size, color, background: bg, padding: '10px 26px', borderLeft: `6px solid ${C.gold}`, letterSpacing: 2, whiteSpace: 'nowrap', zIndex: 16}}>
      {children}
    </div>
  );
};
export const Counter: React.FC<{at: number; dur: number; to: number; x: number; y: number; size?: number; suffix?: string; prefix?: string; color?: string; label?: string; until?: number}> = ({at, dur, to, x, y, size = 160, suffix = '', prefix = '', color = C.gold, label, until = 1e9}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const v = Math.round(to * prog(frame, at, dur, Easing.out(Easing.cubic)));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', textAlign: 'center', zIndex: 16}}>
      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: size, color, lineHeight: 1, textShadow: '0 6px 30px rgba(0,0,0,0.8)'}}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
      {label ? <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size * 0.2, color: '#fff', letterSpacing: 5, marginTop: 8}}>{label}</div> : null}
    </div>
  );
};
export const Typed: React.FC<{text: string; at: number; cps?: number; style?: React.CSSProperties}> = ({text, at, cps = 22, style}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor(((frame - at) / 30) * cps));
  if (frame < at) return null;
  return <span style={style}>{text.slice(0, n)}<span style={{opacity: frame % 20 < 10 && n < text.length ? 1 : 0}}>|</span></span>;
};
export const Photo: React.FC<{src: string; at?: number; x: number; y: number; w: number; h: number; r?: number; credit?: string; pos?: string; kb?: number; filter?: string}> = ({src, at = 0, x, y, w, h, r = 0, credit, pos = '50% 30%', kb = 0.08, filter = 'sepia(0.35) contrast(1.1)'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = prog(frame, at, 16);
  const z = 1 + kb * Math.min(1, (frame - at) / 240);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h + (credit ? 44 : 0), transform: `rotate(${r}deg) translateY(${(1 - t) * 40}px)`, opacity: t, zIndex: 12}}>
      <div style={{width: w, height: h, overflow: 'hidden', border: `10px solid ${C.cream}`, boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter}} />
      </div>
      {credit ? <div style={{fontFamily: SANS, fontSize: 18, color: '#ffffffaa', marginTop: 8}}>{credit}</div> : null}
    </div>
  );
};
export const Stamp: React.FC<{at: number; text: string; x: number; y: number; r?: number; color?: string; size?: number; until?: number}> = ({at, text, x, y, r = -10, color = C.red, size = 90, until = 1e9}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const t = prog(frame, at, 8, Easing.out(Easing.back(2)));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${r}deg) scale(${lerp(2.2, 1, t)})`, opacity: Math.min(1, t * 1.5), fontFamily: SANS, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, padding: '4px 26px', letterSpacing: 6, zIndex: 18, mixBlendMode: 'screen'}}>
      {text}
    </div>
  );
};

// ───────────── Earthworks (geometric ditch enclosures) ─────────────
export type EW = {kind: 'square' | 'circle' | 'double' | 'd' | 'oct'; x: number; y: number; s: number; at: number};
export const Earthwork: React.FC<EW & {color?: string; dur?: number}> = ({kind, x, y, s, at, color = C.laser, dur = 30}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, dur);
  if (t <= 0) return null;
  const sw = Math.max(3, s * 0.06);
  const glow = {filter: `drop-shadow(0 0 ${s * 0.08}px ${color})`};
  const draw = (len: number) => ({strokeDasharray: `${len * t} ${len}`});
  return (
    <g transform={`translate(${x}, ${y})`} style={glow}>
      {kind === 'square' ? <rect x={-s / 2} y={-s / 2} width={s} height={s} fill="none" stroke={color} strokeWidth={sw} style={draw(s * 4)} /> : null}
      {kind === 'circle' ? <circle r={s / 2} fill="none" stroke={color} strokeWidth={sw} style={draw(Math.PI * s)} /> : null}
      {kind === 'double' ? (
        <>
          <circle r={s / 2} fill="none" stroke={color} strokeWidth={sw} style={draw(Math.PI * s)} />
          <rect x={-s * 0.28} y={-s * 0.28} width={s * 0.56} height={s * 0.56} fill="none" stroke={color} strokeWidth={sw} style={draw(s * 2.24)} />
        </>
      ) : null}
      {kind === 'd' ? <path d={`M${-s / 2} ${-s / 2} L0 ${-s / 2} A${s / 2} ${s / 2} 0 0 1 0 ${s / 2} L${-s / 2} ${s / 2} Z`} fill="none" stroke={color} strokeWidth={sw} style={draw(s * 3.6)} /> : null}
      {kind === 'oct' ? <polygon points={Array.from({length: 8}, (_, k) => `${Math.cos((k / 8) * Math.PI * 2 + Math.PI / 8) * s * 0.5},${Math.sin((k / 8) * Math.PI * 2 + Math.PI / 8) * s * 0.5}`).join(' ')} fill="none" stroke={color} strokeWidth={sw} style={draw(s * 3.1)} /> : null}
    </g>
  );
};
/** Hillshade-like terrain (grey LiDAR bare-earth look). */
export const Terrain: React.FC<{opacity?: number}> = ({opacity = 1}) => (
  <AbsoluteFill style={{opacity, background: 'radial-gradient(ellipse at 30% 40%, #5c6670, #2c3238 70%)'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 26}, (_, i) => {
        const y = 40 * i + 20;
        const d = Array.from({length: 25}, (_, k) => `${k * 82},${y + Math.sin(k * 0.6 + i * 0.9) * 18 + Math.sin(k * 0.17 + i) * 30}`).join(' L');
        return <path key={i} d={`M${d}`} fill="none" stroke="#ffffff" strokeOpacity={0.07 + (i % 3) * 0.02} strokeWidth={2} />;
      })}
      <path d="M-50 820 C 400 760, 700 900, 1100 830 S 1700 760, 1980 820" stroke="#8fb3c8" strokeOpacity={0.35} strokeWidth={26} fill="none" />
    </svg>
  </AbsoluteFill>
);

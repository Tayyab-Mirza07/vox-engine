import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, OVER, Paper, Pin, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'pearlharbor/photos/';
const CR = {
  arizona: 'USS Arizona, 7 Dec 1941 · US Navy / NARA · public domain',
  aerial: 'Battleship Row under attack, photographed from a Japanese plane · public domain',
  memorial: 'USS Arizona Memorial · US Navy · public domain',
  fdr: 'Roosevelt signs the declaration of war, 8 Dec 1941 · US government / NARA · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const METAL = '#9aa3ad';
const SEA = '#bcd3e6';
const GM = 80;
export const HAS_FDR = true;

/* ---------- drawn props ---------- */

/** Small unmarked plane, top view, nose up; rotate with `rot`. */
const Plane: React.FC<{x: number; y: number; s?: number; rot?: number; fill?: string}> = ({x, y, s = 1, rot = 0, fill = METAL}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -40 L8 -10 L44 4 L44 14 L8 8 L6 30 L18 40 L-18 40 L-6 30 L-8 8 L-44 14 L-44 4 L-8 -10 Z" fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** A swarm of planes flying from the top-left toward a point. */
const Swarm: React.FC<{n: number; at: number; tx?: number; ty?: number; spread?: number; s?: number}> = ({n, at, tx = 760, ty = 1200, spread = 1, s = 0.55}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = frame - at;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const row = Math.floor(i / 6);
        const col = i % 6;
        const k = Math.min(1.4, (t - (i % 9) * 1.5) / 70);
        if (k < 0) return null;
        const x0 = -120 + col * 70 * spread - row * 30;
        const y0 = 560 + row * 70 * spread + col * 12;
        const x = x0 + (tx - 300) * k;
        const y = y0 + (ty - 760) * k * 0.6;
        return <Plane key={i} x={x} y={y} s={s} rot={115} />;
      })}
    </svg>
  );
};

/** Aircraft carrier, side view (bow right). */
const Carrier: React.FC<{x: number; y: number; s?: number; at?: number; sunk?: number}> = ({x, y, s = 1, at = 0, sunk = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={420 * s} height={160 * s} viewBox="0 0 420 160" style={{position: 'absolute', left: x - 210 * s, top: y - 80 * s + sunk * 60 * s, transform: `scale(${e.s}) rotate(${sunk * 14}deg)`, transformOrigin: '50% 50%', opacity: 1 - sunk * 0.5, overflow: 'visible'}}>
      <path d="M20 70 L400 70 L370 130 L50 130 Z" fill={METAL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={10} y={56} width={400} height={16} fill="#6b7280" stroke={INK} strokeWidth={6} />
      <rect x={250} y={22} width={44} height={36} fill={METAL} stroke={INK} strokeWidth={6} />
      <line x1={272} y1={22} x2={272} y2={4} stroke={INK} strokeWidth={5} />
      {sunk > 0 ? <path d="M-10 120 Q60 110 130 124 T270 120 T430 122" stroke="#5a86b0" strokeWidth={10} fill="none" /> : null}
    </svg>
  );
};

/** Battleship, side view (bow right). `roll` 0..1 capsizes it. */
const Battleship: React.FC<{x: number; y: number; s?: number; at?: number; roll?: number; fire?: boolean}> = ({x, y, s = 1, at = 0, roll = 0, fire = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={760 * s} height={300 * s} viewBox="0 0 760 300" style={{position: 'absolute', left: x - 380 * s, top: y - 150 * s, transform: `scale(${e.s}) rotate(${roll * 150}deg)`, transformOrigin: '50% 60%', overflow: 'visible'}}>
      <path d="M20 170 L740 170 L690 240 L70 240 Z" fill={METAL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={230} y={120} width={240} height={52} fill={METAL} stroke={INK} strokeWidth={7} />
      <rect x={300} y={60} width={70} height={62} fill={METAL} stroke={INK} strokeWidth={7} />
      <path d="M330 60 L320 10 L350 10 L345 60" fill={METAL} stroke={INK} strokeWidth={6} />
      {[130, 560].map((tx) => (
        <g key={tx}>
          <rect x={tx - 50} y={140} width={100} height={32} rx={8} fill="#7b848f" stroke={INK} strokeWidth={6} />
          <line x1={tx + 30} y1={152} x2={tx + 120} y2={146} stroke={INK} strokeWidth={9} />
        </g>
      ))}
      {fire
        ? [0, 1, 2, 3].map((k) => {
            const t = ((frame / 26 + k / 4) % 1);
            return <circle key={k} cx={300 + k * 40 + t * 30} cy={70 - t * 160} r={30 + t * 60} fill="#3b3b3b" opacity={0.55 * (1 - t)} />;
          })
        : null}
    </svg>
  );
};

/** Pacific map, lon/lat in a card (lon east, 125°E..210°E). */
const MAP = {x: GM, y: 620, w: 920, h: 600, lon0: 125, lon1: 210, lat0: 12, lat1: 50};
const geo = (lon: number, lat: number): [number, number] => [MAP.x + ((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.w, MAP.y + ((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)) * MAP.h];
const poly = (pts: number[][]) => pts.map(([lo, la]) => geo(lo, la).join(',')).join(' ');
const JAPAN = [
  [[130.9, 34.0], [132.2, 35.0], [134.3, 35.6], [136.1, 36.3], [136.8, 37.3], [138.3, 37.3], [139.9, 39.4], [140.6, 41.2], [141.4, 41.4], [142.0, 39.6], [141.0, 37.2], [140.9, 35.7], [139.1, 35.1], [137.2, 34.6], [135.4, 33.7], [133.0, 34.4]],
  [[130.9, 33.9], [131.9, 32.9], [131.4, 31.4], [130.2, 31.3], [129.7, 33.2]],
  [[132.6, 33.9], [134.6, 34.2], [134.2, 33.3], [132.9, 32.8]],
  [[140.0, 41.6], [141.2, 41.8], [143.2, 42.0], [145.6, 43.3], [144.3, 44.1], [141.7, 45.4], [141.2, 43.2]],
];
const KURILS = [[146.8, 44.5], [147.6, 44.9], [148.6, 45.3], [149.6, 45.8], [150.6, 46.3]];
export const PLACE = {oahu: geo(202.0, 21.4), hitokappu: geo(147.6, 44.9), launch: geo(202.0, 25.0), midway: geo(182.6, 28.2), tokyo: geo(139.7, 35.7)};

const PacificMap: React.FC<{at?: number; children?: React.ReactNode}> = ({at = 0, children}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const [ox, oy] = PLACE.oahu;
  return (
    <AbsoluteFill style={{transform: `translateY(${e.y}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} fill={SEA} stroke={INK} strokeWidth={7} />
        <clipPath id="pacclip"><rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} /></clipPath>
        <g clipPath="url(#pacclip)">
          {JAPAN.map((pts, k) => <polygon key={k} points={poly(pts)} fill="#e6d7b2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
          {KURILS.map(([lo, la], k) => <circle key={k} cx={geo(lo, la)[0]} cy={geo(lo, la)[1]} r={5} fill="#e6d7b2" stroke={INK} strokeWidth={3} />)}
          {[[-28, -10, 7], [-14, -4, 9], [0, 0, 11], [16, 10, 15]].map(([dx, dy, r], k) => <circle key={k} cx={ox + dx} cy={oy + dy} r={r} fill="#e6d7b2" stroke={INK} strokeWidth={4} />)}
        </g>
        <text x={MAP.x + 24} y={MAP.y + MAP.h - 24} fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.6}>PACIFIC OCEAN</text>
        <text x={geo(131, 46)[0]} y={geo(131, 46)[1]} fontFamily={F.mono} fontWeight={800} fontSize={24} letterSpacing={3} fill={INK} opacity={0.6}>JAPAN</text>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Typed message card. */
const MsgCard: React.FC<{head: string; text: string; at: number; y?: number; size?: number; cps?: number}> = ({head, text, at, y = 640, size = 64, cps = 1.1}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at - 3) * cps));
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>{head}</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: INK, padding: '24px 30px 30px', minHeight: size * 2.4}}>{text.slice(0, Math.max(0, n))}{n < text.length && Math.floor(frame / 8) % 2 ? '▌' : ''}</div>
    </Card>
  );
};

/** Analog clock face. */
const Clock: React.FC<{x: number; y: number; r?: number; h: number; m: number; at?: number}> = ({x, y, r = 170, h, m, at = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const ma = (m / 60) * Math.PI * 2 - Math.PI / 2;
  const ha = ((h % 12) / 12 + m / 720) * Math.PI * 2 - Math.PI / 2;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{position: 'absolute', left: x - r - 10, top: y - r - 10, transform: `scale(${e.s})`}}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="#fffaf0" stroke={INK} strokeWidth={12} />
      {Array.from({length: 12}, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return <line key={k} x1={r + 10 + Math.cos(a) * (r - 14)} y1={r + 10 + Math.sin(a) * (r - 14)} x2={r + 10 + Math.cos(a) * (r - 34)} y2={r + 10 + Math.sin(a) * (r - 34)} stroke={INK} strokeWidth={8} />;
      })}
      <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.cos(ha) * r * 0.5} y2={r + 10 + Math.sin(ha) * r * 0.5} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.cos(ma) * r * 0.78} y2={r + 10 + Math.sin(ma) * r * 0.78} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <circle cx={r + 10} cy={r + 10} r={12} fill={INK} />
    </svg>
  );
};

/** A quick white flash (no slow motion). */
const Flash: React.FC<{at: number; dur?: number}> = ({at, dur = 14}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  return <AbsoluteFill style={{background: '#fffdf2', opacity: 1 - (frame - at) / dur}} />;
};

/** Sea surface band. */
const Sea: React.FC<{y: number}> = ({y}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={y} width={1080} height={1920 - y} fill={SEA} opacity={0.85} />
      {[0, 1, 2].map((k) => <path key={k} d={`M0 ${y + 10 + k * 40} ${Array.from({length: 12}, (_, i) => `Q${i * 90 + 45 + ((frame * (k + 1)) % 90)} ${y + k * 40 - 6} ${i * 90 + 90 + ((frame * (k + 1)) % 90)} ${y + 10 + k * 40}`).join(' ')}`} stroke="#5a86b0" strokeWidth={6} fill="none" opacity={0.7} />)}
    </svg>
  );
};

/* ---------- scenes ---------- */

// 0 — HOOK: Sunday 7 Dec 1941 · under two hours · 2,400+ killed · battleships burning
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const k = cue.w('2,400');
  const b = cue.w('burning');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text="7 DEC 1941" at={0} x={GM} y={290} size={180} color={PAPER_T} shadow="none" />
      <Exhibit src={`${PH}arizona.jpg`} label="PEARL HARBOR · SUNDAY MORNING" credit={CR.arizona} at={0} x={GM} y={560} w={920} h={680} rot={0} pos="50% 40%" />
      {frame >= cue.w('hours') ? <Chip x={GM + 20} y={1290} at={cue.w('hours')} size={40} bg={INK}>UNDER 2 HOURS</Chip> : null}
      {frame >= k ? <Chip x={470} y={1290} at={k} size={40} bg={RED}>2,400+ KILLED</Chip> : null}
      {frame >= b ? <Stamp text="burning" at={b} x={540} y={1100} rot={-7} size={120} /> : null}
      <Flash at={k} dur={8} />
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE + big question + master loop
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const h = cue.w('How');
  const m = cue.w('mistake');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="PEARL HARBOR · 7 DECEMBER 1941" text="Final hours" at={2} size={170} color={RED} shadow="none" />
      {frame < h ? (
        <Exhibit src={`${PH}aerial.jpg`} label="BATTLESHIP ROW, SEEN FROM A JAPANESE PLANE" credit={CR.aerial} at={4} x={GM} y={600} w={920} h={600} rot={0} />
      ) : (
        <Card x={GM} y={640} w={920} h={560} at={h} bg="#fffaf0" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>THE QUESTIONS</div>
          <div style={{fontFamily: F.head, fontSize: 104, color: INK, lineHeight: 1.04, marginTop: 14}}>HOW DID THEY COME UNSEEN?</div>
          {frame >= m - 30 ? <div style={{fontFamily: F.head, fontSize: 104, color: RED, lineHeight: 1.04, marginTop: 14}}>WHY WAS IT A MISTAKE?</div> : null}
        </Card>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — Navy base in Hawaii · 26 Nov six carriers leave northern Japan · radios silent
export const Crossing: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nov = cue.w('November');
  const sil = cue.w('silent');
  const [ox, oy] = PLACE.oahu;
  const [hx, hy] = PLACE.hitokappu;
  const [lx, ly] = PLACE.launch;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < nov ? 'HAWAII · MIDDLE OF THE PACIFIC' : '26 NOVEMBER 1941'} text={frame < nov ? 'Pearl Harbor' : '6 carriers'} at={frame < nov ? 2 : nov} size={160} color={frame < nov ? INK : RED} />
      <PacificMap at={4}>
        <Pin x={ox} y={oy - 10} label="PEARL HARBOR" at={6} below />
        {frame >= nov ? (
          <>
            <Pin x={hx} y={hy - 10} label="NORTHERN JAPAN" at={nov} color={OVER} />
            <Route pts={[[hx, hy], [geo(168, 43)[0], geo(168, 43)[1]], [geo(190, 36)[0], geo(190, 36)[1]], [lx, ly]]} at={nov + 6} dur={60} color={RED} />
          </>
        ) : null}
      </PacificMap>
      {frame >= sil ? <Chip x={GM} y={1260} at={sil} size={36} bg={INK}>RADIOS SILENT · 3,000+ MILES</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — 11 days unseen · that Sunday, two warnings
export const Unseen: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('warnings');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="26 NOV → 7 DEC" text={frame < w ? 'Nobody saw them' : 'Two warnings'} at={frame < w ? 2 : w} size={frame < w ? 130 : 160} color={frame < w ? INK : RED} />
      {frame < w ? (
        <>
          <BigNum text="11" id="days" at={cue.w('eleven')} x={540} y={1040} size={420} />
          <Head text="days" at={cue.w('eleven') + 6} x={0} width={1080} y={1100} size={90} align="center" shadow="none" />
        </>
      ) : (
        <>
          {[0, 1].map((k) => (
            <Card key={k} x={GM + k * 470} y={660} w={450} h={460} at={w + k * 8} bg="#fffaf0" pad={30}>
              <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>WARNING {k + 1}</div>
              <div style={{fontFamily: F.head, fontSize: 260, color: INK, lineHeight: 1, marginTop: 20, textAlign: 'center'}}>?</div>
            </Card>
          ))}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — 6:45 USS Ward sinks a small submarine · first American shots · report moves slowly
export const Ward: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sk = cue.w('sinks');
  const sl = cue.w('slowly');
  const subY = 1110 + (frame >= sk ? p(frame, sk, 40) * 160 : 0);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="WARNING 1 · HARBOR ENTRANCE" text={frame < sl ? '6:45 AM' : 'No alarm'} at={frame < sl ? 2 : sl} size={170} color={frame < sl ? INK : RED} />
      {frame < sl ? (
        <>
          <Battleship x={380} y={890} s={0.7} at={cue.w('Ward')} />
          <Sea y={960} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(${820 - (frame >= sk ? 0 : 0)} ${subY}) rotate(${frame >= sk ? 20 * p(frame, sk, 30) : 0})`} opacity={frame >= sk ? 1 - p(frame, sk + 20, 30) : 1}>
              <ellipse cx={0} cy={0} rx={120} ry={26} fill="#4b5563" stroke={INK} strokeWidth={6} />
              <rect x={-14} y={-50} width={28} height={30} fill="#4b5563" stroke={INK} strokeWidth={5} />
            </g>
          </svg>
          {frame >= cue.w('Ward') ? <Chip x={GM} y={1170} at={cue.w('Ward')} size={34} bg={INK}>DESTROYER USS WARD</Chip> : null}
          {frame >= cue.w('first') ? <Chip x={GM} y={1250} at={cue.w('first')} size={34} bg={RED}>THE FIRST AMERICAN SHOTS</Chip> : null}
        </>
      ) : (
        <MsgCard head="USS WARD → NAVY HQ · 6:53 AM" text="WE HAVE ATTACKED, FIRED ON, DEPTH-BOMBED… A SUBMARINE" at={sl} y={640} size={54} cps={1.4} />
      )}
      <Flash at={sk} dur={8} />
      <Specks />
    </AbsoluteFill>
  );
};

/** Radar scope with a sweep and a growing blip cluster to the north. */
const Radar: React.FC<{at: number; blip: number; close?: number}> = ({at, blip, close = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const cx = 540;
  const cy = 940;
  const R = 300;
  const a = (frame / 40) * Math.PI * 2;
  const by = cy - R * (0.78 - 0.35 * close);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `scale(${e.s})`, transformOrigin: `${cx}px ${cy}px`}}>
      <circle cx={cx} cy={cy} r={R + 16} fill={INK} />
      <circle cx={cx} cy={cy} r={R} fill="#0f2a1e" stroke={HI} strokeWidth={4} />
      {[0.33, 0.66].map((k) => <circle key={k} cx={cx} cy={cy} r={R * k} fill="none" stroke={HI} strokeWidth={2} opacity={0.4} />)}
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={HI} strokeWidth={2} opacity={0.4} />
      <line x1={cx} y1={cy - R} x2={cx} y2={cy + R} stroke={HI} strokeWidth={2} opacity={0.4} />
      <line x1={cx} y1={cy} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R} stroke={HI} strokeWidth={6} opacity={0.9} />
      {frame >= blip ? Array.from({length: 14}, (_, i) => <circle key={i} cx={cx - 50 + (i % 5) * 24} cy={by + Math.floor(i / 5) * 18} r={7} fill={HI} opacity={0.6 + 0.4 * Math.sin(frame / 5 + i)} />) : null}
      <text x={cx} y={cy - R - 30} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={28} letterSpacing={3} fill={INK}>N</text>
    </svg>
  );
};

// 5 — 7:02 radar sees 50+ planes 132 miles north, coming closer
export const RadarScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fi = cue.w('fifty');
  const cl = cue.w('closer');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="WARNING 2 · RADAR, NORTH OAHU" text="7:02 AM" at={2} size={170} />
      <Radar at={4} blip={fi} close={frame >= cl ? p(frame, cl, 40) : 0} />
      {frame >= fi ? <Chip x={GM} y={1300} at={fi} size={36} bg={RED}>50+ PLANES</Chip> : null}
      {frame >= cue.w('132') ? <Chip x={420} y={1300} at={cue.w('132')} size={36} bg={INK}>132 MILES NORTH</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — "don't worry about it" · he thinks they're US bombers from California · he's wrong
export const Officer: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wr = cue.w('wrong');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE DUTY OFFICER" text="The answer" at={2} size={170} />
      <MsgCard head="RADAR REPORT · 7:20 AM" text="DON'T WORRY ABOUT IT." at={cue.w('worry') - 6} y={640} size={74} cps={1.2} />
      {frame >= cue.w('bombers') ? <Chip x={GM} y={1040} at={cue.w('bombers')} size={34} bg={INK}>HE EXPECTS US B-17 BOMBERS</Chip> : null}
      {frame >= cue.w('California') ? <Chip x={GM} y={1110} at={cue.w('California')} size={34} bg={OVER}>DUE FROM CALIFORNIA THAT MORNING</Chip> : null}
      {frame >= wr ? <Stamp text="wrong" at={wr} x={540} y={1250} rot={-7} size={130} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — 7:55 · 183 planes · Tora, Tora, Tora · surprise achieved
export const Attack: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const to = cue.w('Tora');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE FIRST WAVE" text={frame < to ? '7:55 AM' : 'Tora Tora Tora'} at={frame < to ? 2 : to} size={frame < to ? 170 : 130} color={frame < to ? INK : RED} />
      {frame < to ? (
        <>
          <Swarm n={24} at={4} />
          <BigNum text="183" id="w1" at={cue.w('183')} x={760} y={1260} size={240} />
          <Head text="planes" at={cue.w('183') + 6} x={560} y={1300} size={70} shadow="none" />
        </>
      ) : (
        <MsgCard head="ATTACK LEADER → FLEET" text="TORA · TORA · TORA" at={to} y={640} size={96} cps={1.4} />
      )}
      {frame >= cue.w('Surprise') ? <Chip x={GM} y={1050} at={cue.w('Surprise')} size={38} bg={RED}>= SURPRISE ACHIEVED</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — Battleship Row · breakfast · church
export const Row: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="FORD ISLAND · 7:55 AM" text="Battleship Row" at={2} size={140} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={GM} y={620} width={920} height={600} rx={10} fill={SEA} stroke={INK} strokeWidth={7} />
        <ellipse cx={420} cy={920} rx={300} ry={190} fill="#e6d7b2" stroke={INK} strokeWidth={6} />
        <text x={420} y={930} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.6}>FORD ISLAND</text>
        {Array.from({length: 7}, (_, i) => {
          const pair = Math.floor(i / 2);
          const out = i % 2;
          const e = enter(frame, 4 + i * 3);
          if (!e.on) return null;
          const x = 760 + out * 70;
          const y = 700 + pair * 130;
          return <rect key={i} x={x} y={y} width={56} height={118} rx={26} fill={METAL} stroke={INK} strokeWidth={5} transform={`rotate(-20 ${x + 28} ${y + 59})`} />;
        })}
      </svg>
      <Chip x={GM} y={1260} at={cue.w('breakfast')} size={34} bg={INK}>SAILORS AT BREAKFAST</Chip>
      {frame >= cue.w('church') ? <Chip x={GM} y={1330} at={cue.w('church')} size={34} bg={OVER}>GETTING READY FOR CHURCH</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — ~8:10 the Arizona · ammunition · 1,177 die aboard · nearly half of all the dead
export const Arizona: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n = cue.w('1,177');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AROUND 8:10 AM" text="USS Arizona" at={2} size={160} color={RED} />
      {frame < n ? (
        <>
          <Exhibit src={`${PH}arizona.jpg`} label="USS ARIZONA, BURNING" credit={CR.arizona} at={4} x={GM} y={600} w={920} h={600} rot={0} pos="50% 45%" />
          {frame >= cue.w('ammunition') ? <Chip x={GM + 20} y={1250} at={cue.w('ammunition')} size={34} bg={RED}>HER AMMUNITION EXPLODES</Chip> : null}
        </>
      ) : (
        <>
          <BigNum text="1,177" id="az" at={n} x={540} y={1000} size={260} fill={RED} />
          <Head text="men aboard her" at={n + 6} x={0} width={1080} y={1060} size={80} align="center" shadow="none" />
          {frame >= cue.w('half') ? <Chip x={GM} y={1250} at={cue.w('half')} size={36} bg={INK}>NEARLY HALF OF ALL THE DEAD</Chip> : null}
        </>
      )}
      <Flash at={cue.w('ammunition')} dur={10} />
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — the Oklahoma rolls over · rescuers cut through the hull · 32 pulled out alive
export const Oklahoma: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const r = cue.w('Rescuers');
  const n = cue.w('32');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < r ? 'USS OKLAHOMA' : 'FOR DAYS'} text={frame < r ? 'She rolls over' : 'Rescue'} at={frame < r ? 2 : r} size={150} />
      <Battleship x={540} y={980} s={1.1} at={4} roll={p(frame, 10, 60)} />
      <Sea y={1030} />
      {frame >= r ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[0, 1, 2].map((k) => <circle key={k} cx={420 + k * 120} cy={930} r={14 + 6 * Math.sin(frame / 3 + k)} fill={HI} opacity={0.9} />)}
        </svg>
      ) : null}
      {frame >= n ? (
        <Card x={GM} y={1160} w={920} h={200} at={n} bg="#fffaf0" pad={26}>
          <div style={{fontFamily: F.head, fontSize: 110, color: RED, lineHeight: 1.0}}>32 PULLED OUT ALIVE</div>
        </Card>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — 8:54 second wave, 171 planes · before 10 AM it's over
export const Second: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ov = cue.w('over');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE SECOND WAVE" text={frame < ov ? '8:54 AM' : 'Before 10 AM'} at={frame < ov ? 2 : ov} size={170} />
      {frame < ov ? (
        <>
          <Swarm n={22} at={4} />
          <BigNum text="171" id="w2" at={cue.w('171')} x={760} y={1260} size={240} />
          <Head text="more" at={cue.w('171') + 6} x={560} y={1300} size={70} shadow="none" />
        </>
      ) : (
        <>
          <Clock x={540} y={880} r={190} h={9} m={55} at={ov} />
          <Stamp text="over" at={ov + 4} x={540} y={1220} rot={-7} size={130} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — toll as counts · and in Washington, a message had come too late
export const Toll: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wa = cue.w('Washington');
  const rows: [string, string, string][] = [
    ['2,403', 'AMERICANS KILLED', '2,403'],
    ['19', 'SHIPS SUNK OR DAMAGED', '19'],
    ['188', 'PLANES DESTROYED', '188'],
    ['29', 'JAPANESE PLANES LOST', '29'],
  ];
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="7 DECEMBER 1941" text={frame < wa ? 'The cost' : 'Meanwhile…'} at={frame < wa ? 2 : wa} size={170} color={frame < wa ? INK : RED} />
      {frame < wa ? (
        rows.map(([num, label, cueWord], i) => {
          const at = cue.w(cueWord);
          if (frame < at) return null;
          return (
            <Card key={i} x={GM} y={620 + i * 170} w={920} h={150} at={at} bg={i === 3 ? '#e9eef5' : '#fffaf0'} pad={0}>
              <div style={{display: 'flex', alignItems: 'center', height: 150, padding: '0 30px'}}>
                <div style={{fontFamily: F.head, fontSize: 110, color: i === 3 ? INK : RED, width: 330}}>{num}</div>
                <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 2, color: INK}}>{label}</div>
              </div>
            </Card>
          );
        })
      ) : (
        <MsgCard head="WASHINGTON, D.C." text="A MESSAGE… TOO LATE" at={wa} y={640} size={84} cps={1.0} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — Japan's final message arrived ~1 hour after the bombs · codebreakers had read it hours earlier
export const Message: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ar = cue.w('arrived');
  const cb = cue.w('codebreakers');
  const tl = (lbl: string, sub: string, x: number, col: string, at: number) =>
    frame >= at ? (
      <div key={lbl} style={{position: 'absolute', left: x - 140, top: 980, width: 280, textAlign: 'center', transform: `scale(${enter(frame, at).s})`}}>
        <div style={{width: 34, height: 34, borderRadius: 99, background: col, border: `6px solid ${INK}`, margin: '0 auto'}} />
        <div style={{fontFamily: F.head, fontSize: 58, color: col, marginTop: 14}}>{lbl}</div>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: INK}}>{sub}</div>
      </div>
    ) : null;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JAPAN'S FINAL MESSAGE" text="Too late" at={2} size={170} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={GM + 40} y1={997} x2={1000 - 40} y2={997} stroke={INK} strokeWidth={8} />
      </svg>
      {tl('DUE', '7:30 AM HAWAII', 230, OVER, 6)}
      {tl('BOMBS', '7:55 AM', 540, RED, cue.w('attack'))}
      {tl('ARRIVED', '~8:50 AM', 850, INK, ar)}
      {frame >= cue.w('hour') ? <Chip x={GM} y={1250} at={cue.w('hour')} size={34} bg={RED}>ALMOST AN HOUR AFTER THE BOMBS</Chip> : null}
      {frame >= cb ? <Stamp text="decoded" at={cb} x={540} y={760} rot={-6} size={120} sub="BY US CODEBREAKERS" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — Roosevelt: a date which will live in infamy · but Japan had made its biggest mistake
export const Infamy: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const mi = cue.w('mistake');
  const hasPhoto = HAS_FDR;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="8 DECEMBER 1941 · CONGRESS" text="Roosevelt" at={2} size={160} />
      {hasPhoto ? <Exhibit src={`${PH}fdr.jpg`} label="ROOSEVELT SIGNS THE DECLARATION OF WAR" credit={CR.fdr} at={4} x={GM} y={600} w={920} h={420} rot={0} pos="50% 30%" /> : null}
      <Card x={GM} y={hasPhoto ? 1050 : 660} w={920} at={cue.w('infamy') - 10} bg="#fffaf0" pad={30}>
        <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 54, color: INK, lineHeight: 1.15}}>“…a date which will live in <span style={{color: RED}}>infamy</span>.”</div>
      </Card>
      {frame >= mi ? <Chip x={GM} y={hasPhoto ? 1260 : 1000} at={mi} size={36} bg={RED}>BUT JAPAN'S BIGGEST MISTAKE…</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — PAYOFF of the master loop: carriers away · fuel tanks + repair yards untouched · 6 of 8 battleships fight again
export const Mistake: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const six = cue.w('Six');
  const rows: [string, string, number][] = [
    ['3 CARRIERS', 'NOT IN THE HARBOR', cue.w('carriers')],
    ['FUEL TANKS', 'NEVER HIT', cue.w('fuel')],
    ['REPAIR YARDS', 'NEVER HIT', cue.w('repair')],
  ];
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JAPAN'S BIGGEST MISTAKE" text={frame < six ? 'What they missed' : '6 of 8 return'} at={frame < six ? 2 : six} size={140} color={RED} />
      {frame < six ? (
        rows.map(([a, b, at], i) =>
          frame >= at ? (
            <Card key={i} x={GM} y={620 + i * 200} w={920} h={170} at={at} bg="#fffaf0" pad={0}>
              <div style={{display: 'flex', alignItems: 'center', height: 170, padding: '0 30px', gap: 26}}>
                <div style={{fontFamily: F.head, fontSize: 90, color: RED, width: 70}}>✕</div>
                <div>
                  <div style={{fontFamily: F.head, fontSize: 74, color: INK, lineHeight: 1}}>{a}</div>
                  <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: RED, marginTop: 6}}>{b}</div>
                </div>
              </div>
            </Card>
          ) : null,
        )
      ) : (
        <>
          {Array.from({length: 8}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: GM + (i % 4) * 232, top: 680 + Math.floor(i / 4) * 260, width: 210, height: 200, background: i < 6 ? HI : '#c9ccd2', border: `7px solid ${INK}`, transform: `scale(${enter(frame, six + i * 3).s})`, fontFamily: F.head, fontSize: 80, color: INK, textAlign: 'center', lineHeight: '200px'}}>{i < 6 ? '✓' : '✕'}</div>
          ))}
          <Chip x={GM} y={1250} at={six + 10} size={34} bg={INK}>SIX OF EIGHT BATTLESHIPS FOUGHT AGAIN</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — six months later, Midway: four Japanese carriers sunk · all four had attacked Pearl Harbor
export const Midway: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fo = cue.w('four');
  const all = cue.w('All');
  const [mx, my] = PLACE.midway;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JUNE 1942 · SIX MONTHS LATER" text="Midway" at={2} size={180} />
      {frame < fo ? (
        <PacificMap at={4}>
          <Pin x={mx} y={my - 10} label="MIDWAY" at={cue.w('Midway')} />
        </PacificMap>
      ) : (
        <>
          {[0, 1, 2, 3].map((i) => (
            <Carrier key={i} x={290 + (i % 2) * 500} y={760 + Math.floor(i / 2) * 260} s={0.95} at={fo + i * 5} sunk={p(frame, fo + 20 + i * 6, 40)} />
          ))}
          <Chip x={GM} y={1250} at={fo} size={36} bg={RED}>4 JAPANESE CARRIERS SUNK</Chip>
          {frame >= all ? <Chip x={GM} y={1320} at={all} size={34} bg={INK}>ALL FOUR HAD ATTACKED PEARL HARBOR</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — closes the Arizona loop: still on the harbor floor · oil rises every day · "black tears"
export const Tears: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const oil = cue.w('oil');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="TODAY" text={frame < cue.w('black') ? 'Still there' : 'Black tears'} at={frame < cue.w('black') ? 2 : cue.w('black')} size={170} color={frame < cue.w('black') ? INK : RED} />
      <Exhibit src={`${PH}memorial.jpg`} label="USS ARIZONA MEMORIAL · THE WRECK BELOW" credit={CR.memorial} at={4} x={GM} y={600} w={920} h={600} rot={0} />
      {frame >= oil ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 6}, (_, i) => {
            const t = ((frame - oil) / 40 + i / 6) % 1;
            return <ellipse key={i} cx={480 + (i % 3) * 60} cy={1100 - t * 300} rx={10 + t * 30} ry={5 + t * 8} fill="#1d1d1d" opacity={0.7 * (1 - t)} />;
          })}
        </svg>
      ) : null}
      {frame >= oil ? <Chip x={GM + 20} y={1250} at={oil} size={34} bg={INK}>OIL STILL RISES · EVERY DAY</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — CTA: could it have been stopped? · the war ended over Hiroshima → watch its final hours · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('Hiroshima');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="COULD IT HAVE BEEN STOPPED?" text="Tell me below" align="center" size={140} />
      <Chip x={360} y={540} at={cue.w('below')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('pearlharbor/cta/hiroshima.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -60, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>HOW IT ENDED · FINAL HOURS</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

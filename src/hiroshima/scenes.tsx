import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, OVER, Paper, Person, Pin, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'hiroshima/photos/';
const CR = {
  cloud: 'Hiroshima, 6 Aug 1945 · US Army Air Forces / NARA · public domain',
  ruins: 'Hiroshima after the bombing · US Navy · public domain',
  dome: 'Atomic Bomb Dome · photo: Oilstreet / Wikimedia Commons · CC BY 2.5',
  enola: 'Enola Gay · US Air Force · public domain',
  littleboy: 'Little Boy (replica) · US Department of Energy · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const METAL = '#c9d0da';
const GM = 80;

/* ---------- drawn props ---------- */

/** B-29 bomber, side view (nose right). `doors` 0..1 opens the bomb bay. */
const B29: React.FC<{x: number; y: number; s?: number; at?: number; doors?: number; night?: boolean; tilt?: number}> = ({x, y, s = 1, at = 0, doors = 0, night = false, tilt = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 18) * 3;
  return (
    <svg width={1000 * s} height={300 * s} viewBox="0 0 1000 300" style={{position: 'absolute', left: x - 500 * s, top: y - 150 * s + bob, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${-tilt}deg)`, transformOrigin: '50% 50%', overflow: 'visible'}}>
      {/* tail */}
      <path d="M90 120 L40 10 L120 10 L190 118 Z" fill={METAL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M70 128 L10 150 L150 150 Z" fill="#aeb7c3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* fuselage */}
      <path d="M60 118 Q80 104 160 104 L820 104 Q930 108 960 150 Q930 194 820 196 L160 196 Q80 196 60 160 Z" fill={METAL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* glazed nose */}
      <path d="M880 112 Q940 120 960 150 Q940 182 880 190 Z" fill={night ? HI : '#9fc3dd'} stroke={INK} strokeWidth={6} opacity={0.95} />
      {[900, 925].map((gx) => <line key={gx} x1={gx} y1={116} x2={gx} y2={186} stroke={INK} strokeWidth={4} />)}
      {/* wing + engines */}
      <path d="M430 160 L640 160 L600 178 L420 178 Z" fill="#aeb7c3" stroke={INK} strokeWidth={6} />
      {[470, 560].map((ex) => (
        <g key={ex}>
          <rect x={ex - 10} y={150} width={90} height={34} rx={15} fill="#8f99a6" stroke={INK} strokeWidth={6} />
          <ellipse cx={ex + 86} cy={167} rx={6} ry={30} fill={INK} opacity={0.35 + 0.3 * Math.abs(Math.sin(frame * 1.3 + ex))} />
        </g>
      ))}
      {/* windows */}
      {Array.from({length: 6}, (_, i) => <circle key={i} cx={720 + i * 22} cy={132} r={5} fill={night ? HI : INK} opacity={0.6} />)}
      {/* bomb bay */}
      <rect x={480} y={190} width={140} height={10} fill={INK} />
      {doors > 0 ? (
        <g>
          <path d={`M480 196 L${470 - 10 * doors} ${196 + 50 * doors}`} stroke={INK} strokeWidth={8} />
          <path d={`M620 196 L${630 + 10 * doors} ${196 + 50 * doors}`} stroke={INK} strokeWidth={8} />
        </g>
      ) : null}
    </svg>
  );
};

/** Little Boy, drawn (nose right). Drawn at x,y center. */
const Bomb: React.FC<{x: number; y: number; s?: number; rot?: number; at?: number}> = ({x, y, s = 1, rot = 0, at = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={420 * s} height={160 * s} viewBox="0 0 420 160" style={{position: 'absolute', left: x - 210 * s, top: y - 80 * s, transform: `scale(${e.s}) rotate(${rot}deg)`, transformOrigin: '50% 50%', overflow: 'visible'}}>
      <path d="M70 40 L330 40 Q400 42 410 80 Q400 118 330 120 L70 120 Z" fill="#59606b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={6} y={26} width={70} height={108} fill="#6b7280" stroke={INK} strokeWidth={8} />
      <line x1={6} y1={80} x2={76} y2={80} stroke={INK} strokeWidth={5} />
      {[150, 250].map((bx) => <line key={bx} x1={bx} y1={40} x2={bx} y2={120} stroke={INK} strokeWidth={4} opacity={0.6} />)}
    </svg>
  );
};

/** Simple stylised map of Japan in a card. Positions use lon/lat. */
const MAP = {x: GM, y: 620, w: 920, h: 600, lon0: 129.0, lon1: 142.6, lat0: 30.8, lat1: 41.6};
export const geo = (lon: number, lat: number): [number, number] => [MAP.x + ((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.w, MAP.y + ((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)) * MAP.h];
const poly = (pts: number[][]) => pts.map(([lo, la]) => geo(lo, la).join(',')).join(' ');
const HONSHU = [[130.9, 34.0], [131.4, 34.45], [132.2, 35.0], [133.2, 35.55], [134.3, 35.6], [135.3, 35.7], [136.1, 36.3], [136.8, 37.3], [137.3, 36.8], [138.3, 37.3], [139.4, 38.2], [139.9, 39.4], [140.0, 40.4], [140.6, 41.2], [141.4, 41.4], [141.6, 40.6], [142.0, 39.6], [141.6, 38.8], [141.0, 38.3], [141.0, 37.2], [140.7, 36.2], [140.9, 35.7], [140.2, 35.1], [139.8, 34.9], [139.1, 35.1], [138.8, 34.6], [138.2, 34.6], [137.2, 34.6], [136.9, 34.2], [136.0, 33.5], [135.4, 33.7], [135.1, 34.3], [134.2, 34.7], [133.0, 34.4], [132.4, 34.2], [131.6, 33.9]];
const KYUSHU = [[130.9, 33.9], [131.6, 33.6], [131.9, 32.9], [131.4, 31.4], [130.7, 31.0], [130.2, 31.3], [130.3, 32.1], [129.8, 32.6], [129.7, 33.2], [130.3, 33.6]];
const SHIKOKU = [[132.6, 33.9], [133.6, 34.3], [134.6, 34.2], [134.7, 33.8], [134.2, 33.3], [133.3, 33.4], [132.9, 32.8], [132.5, 33.2]];
const HOKKAIDO = [[140.0, 41.6], [140.4, 41.4], [141.2, 41.8], [141.0, 41.6]];
export const CITY = {hiroshima: geo(132.46, 34.39), kokura: geo(130.88, 33.88), nagasaki: geo(129.87, 32.75), tokyo: geo(139.69, 35.69)};

const JapanMap: React.FC<{at?: number; children?: React.ReactNode}> = ({at = 0, children}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <AbsoluteFill style={{transform: `translateY(${e.y}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} fill="#bcd3e6" stroke={INK} strokeWidth={7} />
        <clipPath id="mapclip"><rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} /></clipPath>
        <g clipPath="url(#mapclip)">
          {[HONSHU, KYUSHU, SHIKOKU, HOKKAIDO].map((pts, k) => <polygon key={k} points={poly(pts)} fill="#e6d7b2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
        </g>
        <text x={MAP.x + 24} y={MAP.y + MAP.h - 24} fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.6}>JAPAN</text>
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

/** Small cloud icon. */
const Cloud: React.FC<{x: number; y: number; s?: number; at?: number; fill?: string}> = ({x, y, s = 1, at = 0, fill = '#fffaf0'}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={260 * s} height={150 * s} viewBox="0 0 260 150" style={{position: 'absolute', left: x - 130 * s, top: y - 75 * s, transform: `scale(${e.s}) translateX(${Math.sin(frame / 30) * 6}px)`}}>
      <path d="M50 130 Q10 130 14 98 Q18 70 52 72 Q58 30 104 34 Q136 8 170 40 Q214 30 224 74 Q254 80 248 108 Q244 132 214 130 Z" fill={fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};

/** Vintage table radio. */
const OldRadio: React.FC<{x: number; y: number; s?: number; at?: number; waves?: boolean}> = ({x, y, s = 1, at = 0, waves = true}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={600 * s} height={460 * s} viewBox="0 0 600 460" style={{position: 'absolute', left: x - 300 * s, top: y - 460 * s, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
      <path d="M90 440 L90 170 Q90 60 300 60 Q510 60 510 170 L510 440 Z" fill="#8a5a34" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M140 320 L140 180 Q140 110 300 110 Q460 110 460 180 L460 320 Z" fill="#d9c7a6" stroke={INK} strokeWidth={7} />
      {Array.from({length: 7}, (_, k) => <line key={k} x1={170 + k * 44} y1={140} x2={170 + k * 44} y2={310} stroke="#8a5a34" strokeWidth={8} />)}
      <circle cx={210} cy={385} r={28} fill="#3a2f26" stroke={INK} strokeWidth={6} />
      <circle cx={390} cy={385} r={28} fill="#3a2f26" stroke={INK} strokeWidth={6} />
      <rect x={260} y={365} width={80} height={40} rx={6} fill={HI} stroke={INK} strokeWidth={5} />
      {waves ? [0, 1, 2].map((k) => {
        const t = ((frame / 20 + k / 3) % 1);
        return <path key={k} d={`M${530 + t * 60} ${140 - t * 40} Q${560 + t * 80} ${230} ${530 + t * 60} ${320 + t * 40}`} fill="none" stroke={INK} strokeWidth={7} opacity={1 - t} strokeLinecap="round" />;
      }) : null}
    </svg>
  );
};

/** A white flash that fades quickly (no slow motion). */
const Flash: React.FC<{at: number; dur?: number}> = ({at, dur = 16}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  return <AbsoluteFill style={{background: '#fffdf2', opacity: 1 - (frame - at) / dur}} />;
};

/* ---------- scenes ---------- */

// 0 — HOOK: 6 Aug 1945 · 8:15 AM · one plane, one bomb · the heart of a city of 350,000 gone
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const less = cue.w('less');
  const gone = cue.w('gone');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text={frame < less ? '8:15 AM' : '350,000'} at={frame < less ? 0 : less} x={GM} y={290} size={200} color={frame < less ? PAPER_T : HI} shadow="none" />
      {frame < less ? (
        <>
          <Exhibit src={`${PH}cloud.jpg`} label="HIROSHIMA · 6 AUGUST 1945" credit={CR.cloud} at={0} x={GM} y={560} w={920} h={680} rot={0} pos="50% 35%" />
          {frame >= cue.w('plane') ? <Chip x={GM + 20} y={1290} at={cue.w('plane')} size={40} bg={INK}>ONE PLANE</Chip> : null}
          {frame >= cue.w('bomb') ? <Chip x={420} y={1290} at={cue.w('bomb')} size={40} bg={RED}>ONE BOMB</Chip> : null}
        </>
      ) : (
        <>
          <Head text="people · one city" at={less + 4} x={GM} y={540} size={80} color={PAPER_T} shadow="none" />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 22}, (_, i) => {
              const hgt = 60 + ((i * 37) % 7) * 26;
              const fall = frame >= gone ? p(frame, gone + (i % 5) * 2, 14) : 0;
              return <rect key={i} x={GM + 10 + i * 41} y={1180 - hgt * (1 - fall)} width={34} height={hgt * (1 - fall) + 4} fill={PAPER_T} stroke={INK} strokeWidth={4} opacity={1 - fall * 0.7} />;
            })}
            <rect x={GM} y={1180} width={920} height={10} fill={PAPER_T} />
          </svg>
          {frame >= gone ? <Stamp text="gone" at={gone} x={540} y={900} rot={-8} size={150} sub="IN LESS THAN A SECOND" /> : null}
        </>
      )}
      <Flash at={gone} dur={10} />
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE + big question: why this city, and why that morning?
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const q = cue.w('question');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="HIROSHIMA · 6 AUGUST 1945" text="Final hours" at={2} size={170} color={RED} shadow="none" />
      {frame < q ? (
        <Exhibit src={`${PH}dome.jpg`} label="HIROSHIMA, TODAY" credit={CR.dome} at={4} x={GM} y={600} w={920} h={600} rot={0} />
      ) : (
        <Card x={GM} y={640} w={920} h={520} at={q} bg="#fffaf0" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>THE QUESTION</div>
          <div style={{fontFamily: F.head, fontSize: 132, color: INK, lineHeight: 1.02, marginTop: 14}}>WHY THIS CITY?</div>
          {frame >= cue.w('morning') - 12 ? <div style={{fontFamily: F.head, fontSize: 132, color: RED, lineHeight: 1.02, marginTop: 10}}>WHY THAT MORNING?</div> : null}
        </Card>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — barely bombed · no accident · kept untouched to measure one new weapon
export const Spared: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const un = cue.w('untouched');
  const [hx, hy] = CITY.hiroshima;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SOUTHERN JAPAN · 1945" text={frame < cue.w('accident') ? 'Barely bombed' : 'No accident'} at={frame < cue.w('accident') ? 2 : cue.w('accident')} size={150} color={frame < cue.w('accident') ? INK : RED} />
      <JapanMap at={4}>
        <Pin x={hx} y={hy - 10} label="HIROSHIMA" at={8} />
        {frame >= un ? (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={hx} cy={hy} r={40 + 10 * Math.sin(frame / 6)} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
          </svg>
        ) : null}
      </JapanMap>
      {frame >= un ? <Chip x={GM} y={1260} at={un} size={36} bg={RED}>KEPT UNTOUCHED · TO TEST ONE NEW WEAPON</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — 2:45 AM · Tinian · a B-29 takes off with one bomb · Enola Gay
export const Tinian: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const en = cue.w('Enola');
  const to = cue.w('takes');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="TINIAN ISLAND · THE PACIFIC" text={frame < en ? '2:45 AM' : 'Enola Gay'} at={frame < en ? 2 : en} size={180} color={frame < en ? PAPER_T : HI} kc={HI} shadow="none" />
      {frame < en ? (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <rect x={0} y={1120} width={1080} height={20} fill="#3a4660" />
            {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 100 + ((frame * 8) % 100)} y={1126} width={50} height={8} fill={HI} opacity={0.8} />)}
          </svg>
          <B29 x={540 + (frame >= to ? p(frame, to, 90) * 160 : 0)} y={1040 - (frame >= to ? p(frame, to, 90, (n) => n * n) * 260 : 0)} s={0.95} at={4} night tilt={frame >= to ? 8 * p(frame, to, 30) : 0} />
          {frame >= cue.w('B-29') ? <Chip x={GM} y={1200} at={cue.w('B-29')} size={34} bg={INK}>A B-29 BOMBER</Chip> : null}
          {frame >= cue.w('one') ? <Chip x={460} y={1200} at={cue.w('one')} size={34} bg={RED}>ONE BOMB ON BOARD</Chip> : null}
        </>
      ) : (
        <>
          <Exhibit src={`${PH}enola.jpg`} label="THE ENOLA GAY" credit={CR.enola} at={en} x={GM} y={600} w={920} h={560} rot={0} pos="25% 50%" />
          <Chip x={GM + 20} y={1250} at={cue.w('mother')} size={34} bg={RED}>NAMED AFTER THE PILOT'S MOTHER</Chip>
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 4 — not the only target · two other cities on the list · the weather decides
export const Targets: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const two = cue.w('Two');
  const we = cue.w('weather');
  const [hx, hy] = CITY.hiroshima;
  const [kx, ky] = CITY.kokura;
  const [nx, ny] = CITY.nagasaki;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE TARGET LIST" text={frame < we ? '3 cities' : 'The weather'} at={frame < we ? 2 : we} size={170} color={frame < we ? INK : RED} />
      <JapanMap at={4}>
        <Pin x={hx} y={hy - 10} label="HIROSHIMA" at={6} />
        <Pin x={kx} y={ky - 10} label="KOKURA" at={two} color={OVER} />
        <Pin x={nx} y={ny - 10} label="NAGASAKI" at={two + 8} color={OVER} below />
        {frame >= we ? (
          <>
            <Cloud x={hx + 40} y={hy - 140} s={0.7} at={we} />
            <Cloud x={kx - 10} y={ky - 150} s={0.6} at={we + 6} />
            <Cloud x={nx + 120} y={ny + 30} s={0.6} at={we + 12} />
          </>
        ) : null}
      </JapanMap>
      {frame >= we ? <Chip x={GM} y={1260} at={we} size={34} bg={INK}>CLEAR SKY NEEDED: THE BOMB WAS AIMED BY EYE</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — 7:09 a lone plane circles, flies away · a weather scout · message: clear skies
export const Scout: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const msg = cue.w('message');
  const t = frame / 50;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="6 AUGUST · HIROSHIMA" text={frame < msg ? '7:09 AM' : 'Clear skies'} at={frame < msg ? 2 : msg} size={170} color={frame < msg ? INK : RED} />
      {frame < msg ? (
        <>
          <Clock x={300} y={820} r={160} h={7} m={9} at={4} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <ellipse cx={720} cy={820} rx={200} ry={90} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="12 14" opacity={0.5} />
            <g transform={`translate(${720 + Math.cos(t) * 200} ${820 + Math.sin(t) * 90}) rotate(${(t * 180) / Math.PI + 90})`}>
              <path d="M0 -40 L8 -10 L44 4 L44 14 L8 8 L6 30 L18 40 L-18 40 L-6 30 L-8 8 L-44 14 L-44 4 L-8 -10 Z" fill={METAL} stroke={INK} strokeWidth={5} />
            </g>
          </svg>
          {frame >= cue.w('scout') ? <Chip x={GM} y={1110} at={cue.w('scout')} size={36} bg={INK}>A WEATHER SCOUT</Chip> : null}
          <Chip x={GM} y={1040} at={cue.w('circles')} size={32} bg={RED}>AIR-RAID SIRENS</Chip>
        </>
      ) : (
        <MsgCard head="WEATHER SCOUT → BOMBER" text="CLOUD COVER LESS THAN 3/10 · ADVICE: BOMB PRIMARY" at={msg} y={640} size={58} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — 7:31 all-clear · people leave shelters · children to school · a normal Monday
export const AllClear: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ch = cue.w('Children');
  const mo = cue.w('Monday');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE ALL-CLEAR SOUNDS" text={frame < mo ? '7:31 AM' : 'A normal Monday'} at={frame < mo ? 2 : mo} size={frame < mo ? 170 : 130} />
      <Clock x={540} y={760} r={140} h={7} m={31} at={4} />
      {Array.from({length: 7}, (_, i) => (
        <Person key={i} x={130 + i * 135 + ((frame * 0.7) % 135) - 60} y={1190 - (i % 2) * 10} s={i % 3 === 1 && frame >= ch ? 0.34 : 0.44} at={cue.w('People') + i * 2} fill={i % 2 ? OVER : '#c9a227'} bob={3} />
      ))}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={1196} width={1080} height={10} fill={INK} />
      </svg>
      {frame >= ch ? <Chip x={GM} y={1260} at={ch} size={34} bg={INK}>CHILDREN TO SCHOOL · WORKERS TO WORK</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** T-shaped bridge target, drawn. */
const TBridge: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <Card x={560} y={640} w={440} h={420} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: '8px 16px'}}>AIMING POINT</div>
      <svg width={440} height={360}>
        <path d="M0 120 Q220 150 440 110" stroke="#7fa7c9" strokeWidth={56} fill="none" />
        <path d="M200 140 Q230 250 200 360" stroke="#7fa7c9" strokeWidth={50} fill="none" />
        <rect x={60} y={112} width={320} height={22} fill={INK} />
        <rect x={208} y={122} width={22} height={150} fill={INK} />
        <circle cx={219} cy={123} r={34 + 6 * Math.sin(frame / 5)} fill="none" stroke={RED} strokeWidth={7} />
        <line x1={219} y1={60} x2={219} y2={186} stroke={RED} strokeWidth={4} />
        <line x1={156} y1={123} x2={282} y2={123} stroke={RED} strokeWidth={4} />
      </svg>
    </Card>
  );
};

// 7 — 8:15 bomb doors open, 31,000 ft · target: a T-shaped bridge · Little Boy falls 43 s
export const Drop: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const open = cue.w('doors');
  const tg = cue.w('target');
  const lb = cue.w('Little');
  const fall = cue.w('falls');
  const secs = frame >= fall ? Math.min(43, Math.floor(((frame - fall) / Math.max(1, cue.dur - fall)) * 43 * 1.15)) : 0;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="31,000 FEET ABOVE HIROSHIMA" text="8:15 AM" at={2} size={180} color={RED} shadow="none" />
      {frame < tg ? (
        <>
          <B29 x={540} y={820} s={0.95} at={4} doors={frame >= open ? p(frame, open, 12) : 0} />
          <Chip x={GM} y={1100} at={open} size={36} bg={INK}>BOMB DOORS OPEN</Chip>
        </>
      ) : frame < lb ? (
        <>
          <B29 x={300} y={760} s={0.5} at={0} doors={1} />
          <TBridge at={tg} />
          <Chip x={GM} y={1150} at={cue.w('T-shaped')} size={34} bg={RED}>A T-SHAPED BRIDGE · CITY CENTER</Chip>
        </>
      ) : (
        <>
          <Bomb x={540} y={760 + (frame >= fall ? p(frame, fall, 120) * 180 : 0)} s={1.3} rot={90 * Math.min(1, frame >= fall ? p(frame, fall, 30) : 0)} at={lb} />
          <Card x={GM} y={1000} w={520} h={230} at={lb} bg="#fffaf0" pad={26}>
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED}}>“LITTLE BOY”</div>
            <div style={{fontFamily: F.head, fontSize: 66, color: INK, lineHeight: 1.08, marginTop: 8}}>10 FT · ~5 TONS · URANIUM</div>
          </Card>
          {frame >= fall ? (
            <div style={{position: 'absolute', left: 640, top: 1000, width: 360, height: 230, background: INK, border: `7px solid ${INK}`, color: HI, fontFamily: F.head, fontSize: 150, lineHeight: '230px', textAlign: 'center', boxShadow: `10px 10px 0 ${OVER}`}}>{String(secs).padStart(2, '0')}s</div>
          ) : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — explodes ~1,900 ft above the ground · a flash brighter than the sun
export const Air: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fl = cue.w('flash');
  const ex = cue.w('explodes');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AN AIRBURST" text="1,900 ft" at={2} size={190} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={GM} y={1160} width={920} height={24} fill={INK} />
        {Array.from({length: 18}, (_, i) => <rect key={i} x={GM + 20 + i * 50} y={1160 - 30 - ((i * 53) % 5) * 14} width={36} height={30 + ((i * 53) % 5) * 14} fill="#d8c8a6" stroke={INK} strokeWidth={4} />)}
        <line x1={900} y1={700} x2={900} y2={1160} stroke={RED} strokeWidth={6} strokeDasharray="16 10" />
        <path d="M880 720 L900 700 L920 720" fill="none" stroke={RED} strokeWidth={6} />
        <path d="M880 1140 L900 1160 L920 1140" fill="none" stroke={RED} strokeWidth={6} />
        {frame >= ex ? <circle cx={540} cy={700} r={20 + 30 * p(frame, ex, 10)} fill={HI} stroke={RED} strokeWidth={8} /> : null}
      </svg>
      <div style={{position: 'absolute', left: 700, top: 900, fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: 2}}>~600 M</div>
      {frame >= fl ? <Chip x={GM} y={1240} at={fl} size={36} bg={RED}>A FLASH BRIGHTER THAN THE SUN</Chip> : null}
      <Flash at={fl} dur={14} />
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — flattened within a mile · firestorm · black radioactive rain
export const Firestorm: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fi = cue.w('Fires');
  const rain = cue.w('rain');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < fi ? 'WITHIN ONE MILE' : frame < rain ? 'FIRES MERGE' : 'HALF AN HOUR LATER'} text={frame < fi ? 'Flattened' : frame < rain ? 'Firestorm' : 'Black rain'} at={frame < fi ? 2 : frame < rain ? fi : rain} size={170} color={frame < fi ? INK : RED} />
      {frame < fi ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={GM} y={620} width={920} height={600} rx={10} fill="#efe2c4" stroke={INK} strokeWidth={7} />
          {Array.from({length: 40}, (_, i) => {
            const cx = GM + 50 + (i % 8) * 115;
            const cy = 660 + Math.floor(i / 8) * 115;
            const d = Math.hypot(cx - 540, cy - 920);
            const r = p(frame, 4, 30) * 330;
            return <rect key={i} x={cx} y={cy} width={70} height={60} fill={d < r ? '#6b5a48' : '#d8c8a6'} stroke={INK} strokeWidth={4} opacity={d < r ? 0.5 : 1} />;
          })}
          <circle cx={540} cy={920} r={p(frame, 4, 30) * 330} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
          <circle cx={540} cy={920} r={12} fill={RED} />
        </svg>
      ) : (
        <Exhibit src={`${PH}ruins.jpg`} label="HIROSHIMA, AFTER" credit={CR.ruins} at={fi} x={GM} y={600} w={920} h={600} rot={0} />
      )}
      {frame < fi ? <Chip x={GM} y={1250} at={cue.w('mile')} size={34} bg={RED}>1 MILE ≈ 1.6 KM</Chip> : null}
      {frame >= rain ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 46}, (_, i) => {
            const x0 = (i * 97) % 1000 + 40;
            const y0 = ((frame - rain) * 22 + i * 131) % 700 + 580;
            return <line key={i} x1={x0} y1={y0} x2={x0 - 8} y2={y0 + 40} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
          })}
        </svg>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — ~70,000 die that day · ~140,000 by the end of the year (counts only)
export const Toll: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yr = cue.w('end');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < yr ? '6 AUGUST 1945' : 'BY THE END OF 1945'} text={frame < yr ? 'That day' : 'That year'} at={frame < yr ? 2 : yr} size={160} />
      <BigNum text={frame < yr ? '~70,000' : '~140,000'} id={frame < yr ? 'd1' : 'd2'} at={frame < yr ? cue.w('70,000') : yr} x={540} y={1020} size={frame < yr ? 250 : 220} fill={frame < yr ? HI : RED} />
      <Head text="lives" at={(frame < yr ? cue.w('70,000') : yr) + 6} x={0} width={1080} y={1080} size={90} align="center" shadow="none" />
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — Tokyo only knows Hiroshima has gone silent · 16 hours later, the truth from a US president
export const Silent: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const si = cue.w('Sixteen');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="TOKYO" text={frame < si ? 'Silence' : '16 hours later'} at={frame < si ? 2 : si} size={frame < si ? 180 : 140} color={frame < si ? INK : RED} />
      <MsgCard head="TOKYO → HIROSHIMA" text="NO RESPONSE… NO RESPONSE…" at={4} y={640} size={66} cps={0.7} />
      {frame >= si ? <Chip x={GM} y={1150} at={si} size={36} bg={RED}>THE NEWS COMES FROM WASHINGTON</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — Truman announces an atomic bomb · Japan does not surrender
export const Truman: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const su = cue.w('surrender');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="PRESIDENT TRUMAN · 6 AUGUST" text="The news" at={2} size={170} />
      <Card x={GM} y={640} w={920} h={400} at={4} bg="#fffaf0" pad={34}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: RED}}>EXTRA · THE NEWS</div>
        <div style={{fontFamily: F.head, fontSize: 110, color: INK, lineHeight: 1.02, marginTop: 10}}>ATOMIC BOMB</div>
        <div style={{fontFamily: F.head, fontSize: 80, color: INK, lineHeight: 1.05, marginTop: 6}}>DROPPED ON JAPAN</div>
        <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 34, color: INK, marginTop: 14}}>“More than 20,000 tons of TNT”</div>
      </Card>
      {frame >= su ? <Stamp text="no surrender" at={su} x={540} y={1180} rot={-6} size={100} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — 9 Aug: second bomb meant for Kokura · clouds and smoke · turns to Nagasaki
export const Kokura: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cl = cue.w('Clouds');
  const na = cue.w('Nagasaki');
  const [kx, ky] = CITY.kokura;
  const [nx, ny] = CITY.nagasaki;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="9 AUGUST 1945" text={frame < na ? 'Kokura' : 'Nagasaki'} at={frame < na ? 2 : na} size={180} color={frame < na ? INK : RED} />
      <JapanMap at={4}>
        <Pin x={kx} y={ky - 10} label="KOKURA" at={6} color={OVER} />
        {frame >= cl ? <Cloud x={kx + 10} y={ky - 40} s={0.9} at={cl} fill="#9aa0ad" /> : null}
        {frame >= na ? (
          <>
            <Route pts={[[kx, ky], [kx - 60, ky + 60], [nx, ny]]} at={na} dur={20} color={RED} />
            <Pin x={nx} y={ny - 10} label="NAGASAKI" at={na + 10} below />
          </>
        ) : null}
      </JapanMap>
      {frame >= cl ? <Chip x={GM} y={1260} at={cl} size={34} bg={INK}>CLOUDS AND SMOKE HIDE THE CITY</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — twist: Tsutomu Yamaguchi was in both cities · survived both · lived to 93
export const BothCities: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ts = cue.w('Tsutomu');
  const home = cue.w('home');
  const sv = cue.w('survived');
  const [hx, hy] = CITY.hiroshima;
  const [nx, ny] = CITY.nagasaki;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < ts ? 'ONE MAN' : 'TSUTOMU YAMAGUCHI'} text="Both cities" at={2} size={170} color={RED} />
      {frame < sv ? (
        <JapanMap at={4}>
          <Pin x={hx} y={hy - 10} label="HIROSHIMA · 6 AUG" at={ts} />
          {frame >= home ? (
            <>
              <Route pts={[[hx, hy], [hx - 120, hy + 80], [nx, ny]]} at={home} dur={24} color={RED} />
              <Pin x={nx} y={ny - 10} label="NAGASAKI · 9 AUG" at={home + 16} below />
            </>
          ) : null}
          <Person x={hx + 150} y={hy + 160} s={0.55} at={ts} fill="#6b7280" />
        </JapanMap>
      ) : (
        <Card x={GM} y={640} w={920} h={480} at={sv} bg="#fffaf0" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>HIROSHIMA + NAGASAKI</div>
          <div style={{fontFamily: F.head, fontSize: 140, color: INK, lineHeight: 1.0, marginTop: 14}}>SURVIVED BOTH</div>
          {frame >= cue.w('93') ? <div style={{fontFamily: F.head, fontSize: 96, color: RED, lineHeight: 1.05, marginTop: 14}}>LIVED TO 93</div> : null}
        </Card>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — 15 Aug: the emperor speaks on the radio · the war is over
export const Emperor: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ov = cue.w('over');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="15 AUGUST 1945 · ON THE RADIO" text="The emperor" at={2} size={160} />
      <OldRadio x={540} y={1180} s={1.1} at={4} />
      {frame >= ov ? <Stamp text="war over" at={ov} x={540} y={900} rot={-7} size={130} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — the ruined building that still stands: the Atomic Bomb Dome
export const Dome: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fg = cue.w('forgets');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="STILL STANDING · TODAY" text="The Dome" at={2} size={180} />
      <Exhibit src={`${PH}dome.jpg`} label="ATOMIC BOMB DOME · ~500 FT FROM THE BLAST" credit={CR.dome} at={4} x={GM} y={600} w={920} h={600} rot={0} />
      {frame >= fg - 20 ? <Chip x={GM + 20} y={1250} at={fg - 20} size={34} bg={RED}>KEPT AS IT WAS · UNESCO WORLD HERITAGE</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — 2024: the survivors' group wins the Nobel Peace Prize
export const Nobel: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nb = cue.w('Nobel');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="OCTOBER 2024" text="Survivors" at={2} size={170} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {frame >= nb ? (
          <g transform={`translate(540 860) scale(${enter(frame, nb).s})`}>
            <circle r={200} fill={HI} stroke={INK} strokeWidth={12} />
            <circle r={160} fill="none" stroke="#c4862a" strokeWidth={8} />
            <text y={-20} textAnchor="middle" fontFamily={F.head} fontSize={78} fill={INK}>NOBEL</text>
            <text y={60} textAnchor="middle" fontFamily={F.head} fontSize={60} fill={INK}>PEACE</text>
          </g>
        ) : null}
      </svg>
      {frame < nb ? (
        <>
          {Array.from({length: 6}, (_, i) => <Person key={i} x={180 + i * 145} y={1100} s={0.6} at={4 + i * 3} fill={i % 2 ? OVER : '#c9a227'} />)}
        </>
      ) : null}
      {frame >= nb ? <Chip x={GM} y={1150} at={nb} size={34} bg={RED}>NIHON HIDANKYO · SURVIVORS' GROUP</Chip> : null}
      {frame >= cue.w('stories') ? <Chip x={GM} y={1230} at={cue.w('stories')} size={32} bg={INK}>“SO IT NEVER HAPPENS AGAIN”</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — CTA: another way to end the war? · Pompeii FINAL HOURS · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ANOTHER WAY TO END THE WAR?" text="Tell me below" align="center" size={140} />
      <Chip x={360} y={540} at={cue.w('below')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('hiroshima/cta/pompeii.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · FINAL HOURS</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

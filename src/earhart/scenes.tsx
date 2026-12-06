import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Pin, radial, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'earhart/photos/';
const CR = {
  face: 'Amelia Earhart under the nose of her Electra · Underwood & Underwood · public domain',
  plane: 'Earhart and the Lockheed Electra 10E · Smithsonian (GPN-2002-000211) · public domain',
  cockpit: 'Earhart in the Electra cockpit, 1937 · NY World-Telegram · public domain',
  itasca: 'USCGC Itasca · U.S. Coast Guard · public domain',
  howland: 'Howland Island · U.S. Fish & Wildlife Service · public domain',
  niku: 'Nikumaroro from space, 2014 · NASA Earth Observatory · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const SEA = '#bcd3df';
const LAND = '#cfd8b6';
const GM = 80;

/** Lockheed Electra 10E, side view: silver fuselage, low wing, two radial engines, twin tail fins.
 * `sink` drops it into the sea, `ghost` draws a dashed outline, `tilt` banks it. */
export const Electra: React.FC<{x: number; y: number; s?: number; at?: number; sink?: number; ghost?: boolean; tilt?: number; line?: string; flip?: boolean}> = ({x, y, s = 1, at = 0, sink = 0, ghost = false, tilt = 0, line = INK, flip = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 9) * 4 * (1 - sink);
  const st = ghost ? {fill: 'none', stroke: line, strokeWidth: 6, strokeDasharray: '6 12', strokeLinecap: 'round' as const} : {fill: '#c9d0da', stroke: INK, strokeWidth: 7};
  const prop = frame % 4 < 2 ? 0.55 : 0.35;
  return (
    <svg width={620 * s} height={240 * s} viewBox="0 0 620 240" style={{position: 'absolute', left: x - 310 * s, top: y - 120 * s + bob + sink * 120 * s, transform: `translateY(${e.y}px) scale(${e.s * (flip ? -1 : 1)}, ${e.s}) rotate(${tilt + sink * 14}deg)`, transformOrigin: '50% 50%', overflow: 'visible'}}>
      {/* twin tail fins */}
      <path d="M535 115 L560 40 L598 40 L590 118 Z" {...st} strokeLinejoin="round" />
      {/* tailplane */}
      <path d="M470 118 L600 108 L604 126 L470 130 Z" {...st} strokeLinejoin="round" />
      {/* fuselage */}
      <path d="M40 128 Q40 92 110 84 L470 98 Q560 104 600 116 Q560 128 470 140 L110 156 Q40 156 40 128 Z" {...st} strokeLinejoin="round" />
      {!ghost ? (
        <>
          <path d="M70 108 Q96 92 130 90 L132 112 L72 114 Z" fill="#6f8fb7" stroke={INK} strokeWidth={5} />
          {[175, 225, 275, 325].map((wx) => <rect key={wx} x={wx} y={100} width={28} height={20} rx={5} fill="#6f8fb7" stroke={INK} strokeWidth={4} />)}
          <text x={360} y={146} fontFamily={F.mono} fontWeight={800} fontSize={22} fill={INK}>NR16020</text>
        </>
      ) : null}
      {/* wing + engine nacelle */}
      <path d="M150 140 L330 136 L340 156 L140 162 Z" {...st} strokeLinejoin="round" />
      <path d="M120 128 Q120 112 150 112 L215 116 L215 146 L150 148 Q120 146 120 128 Z" {...st} strokeLinejoin="round" />
      {!ghost ? <ellipse cx={116} cy={130} rx={8} ry={62} fill={INK} opacity={prop * 0.35} /> : null}
      <circle cx={116} cy={130} r={7} fill={ghost ? 'none' : INK} stroke={line} strokeWidth={ghost ? 5 : 0} />
      {/* landing gear */}
      {!ghost && sink === 0 && tilt === 0 ? <path d="M180 160 L172 196" stroke={INK} strokeWidth={7} /> : null}
      {!ghost && sink === 0 && tilt === 0 ? <circle cx={172} cy={200} r={14} fill={INK} /> : null}
    </svg>
  );
};

/** Small top-view plane icon for maps. */
const PlaneIcon: React.FC<{x: number; y: number; r?: number; color?: string}> = ({x, y, r = 0, color = RED}) => (
  <g transform={`translate(${x}, ${y}) rotate(${r})`}>
    <path d="M0 -26 L5 -8 L26 0 L26 6 L5 4 L3 18 L10 24 L-10 24 L-3 18 L-5 4 L-26 6 L-26 0 L-5 -8 Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** Sea band with rolling wave lines. */
const Sea: React.FC<{y: number; night?: boolean; front?: boolean}> = ({y, night = false, front = false}) => {
  const frame = useCurrentFrame();
  const o = (frame * 2) % 120;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, bottom: 0, background: night ? '#1f2846' : SEA, borderTop: `8px solid ${INK}`, overflow: 'hidden', opacity: front ? 0.92 : 1}}>
      <svg width={1320} height={80} style={{position: 'absolute', left: -o, top: 24}}>
        <path d={Array.from({length: 12}, (_, i) => `M${i * 120} 40 q30 -26 60 0 t60 0`).join(' ')} stroke={night ? '#3a4875' : '#8fb2c6'} strokeWidth={7} fill="none" />
      </svg>
    </div>
  );
};

/** Drifting clouds (night or day). */
const Clouds: React.FC<{y: number; night?: boolean; n?: number}> = ({y, night = false, n = 5}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const w = 260 + (i % 3) * 90;
        const x = ((i * 290 - frame * (1.4 + (i % 2))) % 1500 + 1500) % 1500 - 300;
        return <div key={i} style={{position: 'absolute', left: x, top: y + (i % 3) * 120, width: w, height: w * 0.32, borderRadius: 999, background: night ? '#2a3458' : '#fffaf0', border: `6px solid ${night ? '#3a4875' : INK}`, opacity: night ? 0.9 : 1}} />;
      })}
    </>
  );
};

/** Radio log card: header strip with the time, then the message typed out letter by letter. */
const RadioCard: React.FC<{time: string; text: string; at: number; y?: number; size?: number; cps?: number; head?: string}> = ({time, text, at, y = 640, size = 66, cps = 1.1, head = 'ITASCA RADIO LOG'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at - 4) * cps));
  const caret = n < text.length && Math.floor(frame / 6) % 2 === 0;
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{display: 'flex', justifyContent: 'space-between', background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>
        <span>{head}</span>
        <span style={{color: HI}}>{time}</span>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: INK, padding: '26px 30px 34px', minHeight: size * 2.3}}>
        “{text.slice(0, Math.max(0, n))}{caret ? '▌' : ''}{n >= text.length ? '”' : ''}
      </div>
    </Card>
  );
};

/** Fuel gauge: half dial, needle at value 0..1, red zone at the bottom. */
const FuelGauge: React.FC<{x: number; y: number; v: number; s?: number; at?: number; night?: boolean}> = ({x, y, v, s = 1, at = 0, night = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const a = Math.PI * (1 - v);
  const fg = night ? PAPER_T : INK;
  return (
    <svg width={340 * s} height={220 * s} viewBox="0 0 340 220" style={{position: 'absolute', left: x - 170 * s, top: y, transform: `translateY(${e.y}px) scale(${e.s})`, overflow: 'visible'}}>
      <path d="M30 180 A140 140 0 0 1 310 180 Z" fill={night ? '#1f2846' : '#fffaf0'} stroke={fg} strokeWidth={8} />
      <path d="M30 180 A140 140 0 0 1 58 96" fill="none" stroke={RED} strokeWidth={22} />
      {Array.from({length: 9}, (_, i) => {
        const t = Math.PI * (1 - i / 8);
        return <line key={i} x1={170 + Math.cos(t) * 118} y1={180 - Math.sin(t) * 118} x2={170 + Math.cos(t) * 136} y2={180 - Math.sin(t) * 136} stroke={fg} strokeWidth={5} />;
      })}
      <line x1={170} y1={180} x2={170 + Math.cos(a) * 112} y2={180 - Math.sin(a) * 112} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <circle cx={170} cy={180} r={14} fill={fg} />
      <text x={36} y={212} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={fg}>E</text>
      <text x={292} y={212} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={fg}>F</text>
      <text x={170} y={140} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={24} fill={fg}>FUEL</text>
    </svg>
  );
};

/** Radio arcs spreading from a point. `blocked` draws them dashed and crossed out. */
const Waves: React.FC<{x: number; y: number; dir: 1 | -1; at: number; color?: string; blocked?: boolean}> = ({x, y, dir, at, color = INK, blocked = false}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <svg width={400} height={300} style={{position: 'absolute', left: dir > 0 ? x : x - 400, top: y - 150, overflow: 'visible'}}>
      {[0, 1, 2, 3].map((k) => {
        const t = ((frame - at) / 22 + k / 4) % 1;
        const r = 40 + t * (blocked ? 160 : 340);
        const cx = dir > 0 ? 0 : 400;
        return <path key={k} d={`M${cx + dir * r * Math.cos(0.6)} ${150 - r * Math.sin(0.6)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${cx + dir * r * Math.cos(0.6)} ${150 + r * Math.sin(0.6)}`} fill="none" stroke={color} strokeWidth={9} strokeDasharray={blocked ? '10 14' : undefined} opacity={1 - t} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Schematic Pacific map card: New Guinea, Lae, Howland, the Phoenix Islands, the Marshalls. */
const MAP = {lae: [110, 470], howland: [700, 200], niku: [800, 300], marshall: [520, 80]} as const;
const PacificMap: React.FC<{at?: number; route?: number; niku?: number; japan?: number; grid?: number; y?: number; plane?: number}> = ({at = 0, route, niku, japan, grid, y = 620, plane}) => {
  const frame = useCurrentFrame();
  const g = grid !== undefined ? p(frame, grid, 40) : 0;
  const rp = route !== undefined ? p(frame, route, 60) : 0;
  const pl = plane ?? rp;
  const [lx, ly] = MAP.lae;
  const [hx, hy] = MAP.howland;
  return (
    <Card x={GM} y={y} w={920} h={640} at={at} bg={SEA} pad={0}>
      <svg width={906} height={626} viewBox="0 0 906 626">
        {/* search grid around Howland */}
        {g > 0 ? (
          <g opacity={g}>
            <circle cx={hx} cy={hy} r={70 + 130 * g} fill={RED} fillOpacity={0.14} stroke={RED} strokeWidth={5} strokeDasharray="10 10" />
            {Array.from({length: 9}, (_, i) => <line key={`a${i}`} x1={hx - 200 + i * 50} y1={hy - 200} x2={hx - 200 + i * 50} y2={hy + 200} stroke={INK} strokeWidth={2} opacity={0.35} />)}
            {Array.from({length: 9}, (_, i) => <line key={`b${i}`} x1={hx - 200} y1={hy - 200 + i * 50} x2={hx + 200} y2={hy - 200 + i * 50} stroke={INK} strokeWidth={2} opacity={0.35} />)}
          </g>
        ) : null}
        {/* New Guinea + north Australia */}
        <path d="M0 400 Q60 380 120 420 Q170 450 210 500 Q180 520 120 505 Q60 480 0 470 Z" fill={LAND} stroke={INK} strokeWidth={6} />
        <path d="M0 590 Q80 560 160 580 Q200 600 200 626 H0 Z" fill={LAND} stroke={INK} strokeWidth={6} />
        <path d="M250 470 Q270 460 290 480 M300 500 Q320 495 330 510" stroke={INK} strokeWidth={6} fill="none" />
        {/* Marshall Islands (Japanese-held in 1937) */}
        {[[500, 70], [530, 95], [555, 60], [575, 105]].map(([mx, my], i) => <circle key={i} cx={mx} cy={my} r={7} fill={LAND} stroke={INK} strokeWidth={4} />)}
        <text x={470} y={40} fontFamily={F.mono} fontWeight={800} fontSize={20} fill={INK}>MARSHALL IS.</text>
        {/* Phoenix Islands */}
        {[[770, 290], [800, 300], [830, 280]].map(([mx, my], i) => <circle key={i} cx={mx} cy={my} r={6} fill={LAND} stroke={INK} strokeWidth={4} />)}
        <circle cx={hx} cy={hy} r={9} fill={LAND} stroke={INK} strokeWidth={4} />
        {/* the route */}
        {rp > 0 ? <path d={`M${lx} ${ly} Q${(lx + hx) / 2} ${ly - 220} ${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={8} pathLength={1} strokeDasharray={`${rp} 1`} strokeLinecap="round" /> : null}
        {pl > 0 ? (() => {
          const t = Math.min(pl, 0.97);
          const qx = (1 - t) ** 2 * lx + 2 * (1 - t) * t * ((lx + hx) / 2) + t * t * hx;
          const qy = (1 - t) ** 2 * ly + 2 * (1 - t) * t * (ly - 220) + t * t * hy;
          return <PlaneIcon x={qx} y={qy} r={70 - t * 40} />;
        })() : null}
        {japan !== undefined && frame >= japan ? <path d={`M${hx} ${hy} L${MAP.marshall[0] + 30} ${MAP.marshall[1] + 20}`} stroke={RED} strokeWidth={8} strokeDasharray="14 12" fill="none" /> : null}
        {niku !== undefined && frame >= niku ? <path d={`M${hx} ${hy} L${MAP.niku[0]} ${MAP.niku[1]}`} stroke={RED} strokeWidth={8} strokeDasharray="14 12" fill="none" /> : null}
      </svg>
      <Pin x={lx} y={ly} label="LAE" at={at + 4} color={INK} below />
      <Pin x={hx} y={hy} label="HOWLAND" at={at + 8} />
      {niku !== undefined ? <Pin x={MAP.niku[0]} y={MAP.niku[1]} label="NIKUMARORO" at={niku} below /> : null}
    </Card>
  );
};

// 0 — HOOK: 7:42 AM · "We must be on you, but cannot see you" · gas low · one hour later: gone
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const v = cue.w('voice');
  const gas = cue.w('Gas');
  const gone = cue.w('gone');
  const fuel = 0.35 - 0.3 * p(frame, gas, 40);
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      {frame < cue.w('later') ? (
        <>
          <Kicker text="JULY 2, 1937 · OVER THE PACIFIC" at={0} color={HI} />
          <Head text="7:42 AM" at={0} x={GM} y={318} size={190} color={PAPER_T} shadow="none" />
          {frame < v ? <Electra x={540} y={900} s={1.4} at={0} tilt={-3} /> : null}
          <RadioCard time="7:42 AM" text="We must be on you, but cannot see you." at={v} y={620} size={70} cps={1.3} head="RADIO · KHAQQ" />
          <FuelGauge x={540} y={1060} v={fuel} s={0.95} at={gas} night />
        </>
      ) : (
        <>
          <Title kicker="ONE HOUR LATER" text="Amelia Earhart" at={cue.w('later')} size={140} color={PAPER_T} kc={HI} shadow="none" />
          <Sea y={1080} night />
          <Electra x={540} y={850} s={1.4} at={-20} ghost line={PAPER_T} />
          <Stamp text="gone" at={gone} x={540} y={850} rot={-8} size={160} color="#ff5a48" />
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE: AMELIA EARHART · FINAL HOURS
export const TitleCard: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="AMELIA EARHART · 2 JULY 1937" text="Final hours" at={2} size={160} color={RED} shadow="none" />
    <Exhibit src={`${PH}electra.jpg`} label="AMELIA EARHART" credit={CR.face} at={4} x={GM} y={600} w={920} h={640} rot={0} pos="50% 30%" />
    <Specks />
  </AbsoluteFill>
);

// 2 — JULY 2, 1937 · LAE, NEW GUINEA · 22,000 OF 29,000 MILES · 7,000 TO GO
export const Lae: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const tw = cue.w('twenty');
  const sv = cue.w('Seven');
  const prog = 0.76 * p(frame, tw, 30);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JULY 2, 1937" text="Lae, New Guinea" at={cue.w('Lae')} size={136} />
      <Chip x={GM} y={520} at={cue.w('famous')} size={30} bg={INK}>THE WORLD’S MOST FAMOUS WOMAN PILOT</Chip>
      {frame >= tw ? (
        <>
          <BigNum text="22,000" id="lae22" at={tw} x={GM} y={860} size={230} anchor="start" />
          <Head text="miles flown" at={tw + 6} x={GM} y={880} size={80} shadow="none" />
          <div style={{position: 'absolute', left: GM, top: 1030, width: 920, height: 64, border: `7px solid ${INK}`, background: '#fffaf0', boxShadow: `10px 10px 0 ${OVER}`}}>
            <div style={{width: `${prog * 100}%`, height: '100%', background: HI, borderRight: `6px solid ${INK}`}} />
          </div>
          <div style={{position: 'absolute', left: GM, top: 1110, fontFamily: F.mono, fontWeight: 800, fontSize: 26, color: INK, letterSpacing: 2}}>AROUND THE WORLD · ~29,000 MILES</div>
        </>
      ) : null}
      <Chip x={620} y={1165} at={sv} size={40} bg={RED}>7,000 TO GO</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — 10 AM · TAKE OFF · LOCKHEED ELECTRA · ALL THE FUEL IT CAN CARRY
export const Takeoff: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fu = cue.w('fuel');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LAE · 10:00 AM" text="Take-off" at={2} size={160} />
      <Exhibit src={`${PH}portrait.jpg`} label="LOCKHEED ELECTRA 10E" credit={CR.plane} at={cue.w('silver')} x={GM} y={600} w={920} h={560} rot={0} pos="50% 55%" />
      {frame >= fu ? <Chip x={GM + 20} y={1250} at={fu} size={34} bg={RED}>TANKS FULL · HEAVIEST LOAD OF THE TRIP</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — TARGET: HOWLAND ISLAND · 1.5 MILES LONG · 2,500+ MILES AWAY
export const Howland: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ml = cue.w('mile');
  const far = cue.w('thousand');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE TARGET" text="Howland Island" at={cue.w('Howland')} size={136} />
      {frame < far ? (
        <>
          <Exhibit src={`${PH}howland.jpg`} label="HOWLAND ISLAND" credit={CR.howland} at={cue.w('flat')} x={GM} y={620} w={920} h={600} rot={0} />
          <Chip x={GM + 20} y={1250} at={ml} size={36} bg={RED}>1.5 MILES LONG</Chip>
        </>
      ) : (
        <>
          <PacificMap at={far} route={far + 4} />
          <Chip x={GM + 20} y={1250} at={far + 10} size={36} bg={RED}>2,500+ MILES OF OPEN OCEAN</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — THE COAST GUARD SHIP ITASCA, READY TO GUIDE HER BY RADIO
export const Itasca: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="WAITING AT HOWLAND" text="The Itasca" at={2} size={160} />
    <Exhibit src={`${PH}itasca.jpg`} label="USCGC ITASCA" credit={CR.itasca} at={cue.w('Coast')} x={GM} y={600} w={920} h={600} rot={0} pos="50% 60%" />
    <Waves x={GM + 600} y={760} dir={1} at={cue.w('radio')} color={RED} />
    <Chip x={GM + 20} y={1250} at={cue.w('radio')} size={34} bg={INK}>JOB: GUIDE HER IN BY RADIO</Chip>
    <Specks />
  </AbsoluteFill>
);

// 6 — ALL NIGHT: FAINT VOICE · CLOUDS · JUST AFTER 6 AM: ~200 MILES OUT
export const Night: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const six = cue.w('6');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="ALL NIGHT" text={frame < six ? 'A faint voice' : '200 miles out'} at={frame < six ? 2 : six} size={150} color={PAPER_T} kc={HI} shadow="none" />
      <Clouds y={700} night n={6} />
      <Electra x={540} y={930} s={1.2} at={4} tilt={-2} />
      <Clouds y={1060} night n={4} />
      {frame < six ? <Chip x={GM} y={1250} at={cue.w('Cloudy')} size={32} bg={OVER}>OVERCAST · SCATTERED SHOWERS</Chip> : <Chip x={GM} y={1250} at={six} size={32} bg={RED}>6:14 AM · “ABOUT 200 MILES OUT”</Chip>}
      <Specks night />
    </AbsoluteFill>
  );
};

// 7 — THE PROBLEM: THE SHIP HEARS HER · SHE CAN'T HEAR THE SHIP
export const Problem: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const hear = cue.w('ship', 1);
  const cant = cue.w("can't");
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="BUT THERE’S A PROBLEM" text="One-way radio" at={2} size={150} />
      <Electra x={250} y={820} s={0.7} at={4} />
      {/* simple ship */}
      <svg width={330} height={180} viewBox="0 0 330 180" style={{position: 'absolute', left: 660, top: 1000}}>
        <path d="M10 110 H320 L290 170 H40 Z" fill="#fffaf0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={120} y={60} width={110} height={50} fill="#fffaf0" stroke={INK} strokeWidth={7} />
        <path d="M175 60 V10 M150 25 H200" stroke={INK} strokeWidth={7} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1160, height: 120, background: SEA, borderTop: `7px solid ${INK}`}} />
      {frame >= hear ? (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d="M380 860 Q600 880 760 1010" fill="none" stroke={INK} strokeWidth={10} strokeDasharray="20 16" strokeDashoffset={-frame * 3} />
            <path d="M745 985 L770 1020 L728 1018" fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          </svg>
          <Chip x={560} y={700} at={hear} size={34} bg={INK}>SHIP HEARS HER ✓</Chip>
        </>
      ) : null}
      {frame >= cant ? (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d="M700 1060 Q480 1060 330 900" fill="none" stroke={RED} strokeWidth={10} strokeDasharray="20 16" opacity={0.7} />
            <path d="M470 960 l60 60 M530 960 l-60 60" stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </svg>
          <Chip x={GM} y={1100} at={cant} size={34} bg={RED}>SHE HEARS NOTHING ✕</Chip>
        </>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — 7:42 AM: "WE MUST BE ON YOU, BUT CANNOT SEE YOU · GAS IS RUNNING LOW · ONLY ONE HALF HOUR LEFT"
export const Msg742: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const gas = cue.w('Gas');
  const half = cue.w('half');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="ITASCA HEARS HER · LOUD AND CLEAR" at={0} color={HI} />
      <Head text="7:42 AM" at={0} x={GM} y={318} size={160} color={PAPER_T} shadow="none" />
      <RadioCard time="7:42 AM" text={frame < gas ? 'We must be on you, but cannot see you.' : 'Gas is running low.'} at={frame < gas ? cue.w('We') : gas} y={600} size={68} cps={1.3} />
      <FuelGauge x={540} y={1000} v={0.3 - 0.18 * p(frame, gas, 50)} s={0.95} at={gas} night />
      {frame >= half ? <Chip x={600} y={1250} at={half} size={36} bg={RED}>½ HOUR LEFT</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 9 — 7:58: "WE ARE CIRCLING, BUT CANNOT HEAR YOU"
export const Circling: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const c = cue.w('circling');
  const ang = Math.max(0, frame - c) / 14;
  return (
    <AbsoluteFill>
      <Paper night />
      <Kicker text="SIXTEEN MINUTES LATER" at={0} color={HI} />
      <Head text="7:58 AM" at={0} x={GM} y={318} size={160} color={PAPER_T} shadow="none" />
      <RadioCard time="7:58 AM" text="We are circling, but cannot hear you." at={cue.w('We')} y={560} size={62} cps={1.4} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={1110} rx={300} ry={110} fill="none" stroke={PAPER_T} strokeWidth={6} strokeDasharray="14 16" opacity={0.6} />
        <circle cx={540} cy={1110} r={10} fill={HI} />
        {frame >= c ? <PlaneIcon x={540 + Math.cos(ang) * 300} y={1110 + Math.sin(ang) * 110} r={(ang * 180) / Math.PI + 180} color={HI} /> : null}
      </svg>
      <Specks night />
    </AbsoluteFill>
  );
};

// 10 — 8:43: LAST MESSAGE · "ON THE LINE 157 337 · RUNNING NORTH AND SOUTH"
export const LastMsg: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ln = cue.w('line');
  const ns = cue.w('north');
  const d = p(frame, ln, 24);
  const run = frame >= ns ? Math.sin((frame - ns) / 12) * 150 : 0;
  // line of position through Howland, bearing 157° / 337°
  const a = (157 * Math.PI) / 180;
  const dx = Math.sin(a) * 340;
  const dy = -Math.cos(a) * 340;
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="HER LAST MESSAGE" at={0} color={HI} />
      <Head text="8:43 AM" at={0} x={GM} y={318} size={160} color={PAPER_T} shadow="none" />
      <Card x={GM} y={600} w={920} h={680} at={ln} bg="#1f2846" pad={0}>
        <svg width={906} height={666} viewBox="0 0 906 666">
          <text x={40} y={60} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={HI}>LINE 157 / 337</text>
          <text x={760} y={60} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={PAPER_T}>N ↑</text>
          <line x1={453 - dx * d} y1={333 - dy * d} x2={453 + dx * d} y2={333 + dy * d} stroke={HI} strokeWidth={8} strokeDasharray="18 12" />
          <circle cx={453} cy={333} r={14} fill={LAND} stroke={PAPER_T} strokeWidth={4} />
          <text x={480} y={340} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={PAPER_T}>HOWLAND?</text>
          {frame >= ns ? <PlaneIcon x={453 + (dx / 340) * run + 120} y={333 + (dy / 340) * run} r={157 + (Math.cos((frame - ns) / 12) < 0 ? 180 : 0)} color={RED} /> : null}
        </svg>
      </Card>
      <Specks night />
    </AbsoluteFill>
  );
};

/** TV-style static: a turbulence field reseeded every 2 frames. */
const Static: React.FC<{opacity?: number}> = ({opacity = 1}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
      <filter id={`st${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={seed} />
        <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.85  0 0 0 0 0.9  0 0 0 1.4 -0.3" />
      </filter>
      <rect width={1080} height={1920} filter={`url(#st${seed})`} />
    </svg>
  );
};

// 11 — THEN NOTHING. ONLY STATIC.
export const Silence: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const st = cue.w('static');
  return (
    <AbsoluteFill>
      <Paper night />
      <Static opacity={0.25 + 0.35 * p(frame, st, 20)} />
      <Title kicker="8:44 AM AND AFTER" text="Nothing" at={2} size={190} color={PAPER_T} kc={HI} shadow="none" />
      <div style={{position: 'absolute', left: GM, top: 820, width: 920, height: 220, border: `7px solid ${PAPER_T}`, background: '#121831cc', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={860} height={160}>
          <path d={Array.from({length: 86}, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${80 + (frame >= st ? Math.sin(i * 1.7 + frame) * 6 * ((i * 7 + frame) % 3) : 0)}`).join(' ')} stroke={HI} strokeWidth={5} fill="none" />
        </svg>
      </div>
      <Chip x={GM} y={1100} at={st} size={34} bg={RED}>NO REPLY · EVER AGAIN</Chip>
      <Specks night />
    </AbsoluteFill>
  );
};

// 12 — THE BIGGEST SEA SEARCH · 16 DAYS · 250,000 SQ MILES · NOT A TRACE
export const Search: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sx = cue.w('Sixteen');
  const sq = cue.w('square');
  const nt = cue.w('trace');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE NAVY’S BIGGEST SEA SEARCH" text={frame < sq ? '16 days' : '250,000 sq mi'} at={frame < sq ? sx : sq} size={frame < sq ? 170 : 128} />
      <PacificMap at={0} grid={cue.w('search')} />
      {frame >= nt ? <Stamp text="not a trace" at={nt} x={540} y={930} rot={-6} size={96} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** Numbered theory card. */
const TheoryCard: React.FC<{n: string; t: string; at: number; y: number; hot?: boolean}> = ({n, t, at, y, hot}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <Card x={GM} y={y} w={920} at={at} bg={hot ? HI : '#fffaf0'} pad={18}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <span style={{fontFamily: F.head, fontSize: 120, color: RED, width: 90, textAlign: 'center'}}>{n}</span>
        <span style={{fontFamily: F.head, fontSize: 86, color: INK}}>{t}</span>
      </div>
    </Card>
  );
};

// 13 — SO WHERE DID SHE GO? THREE BIG THEORIES
export const Three: React.FC<SceneProps> = ({cue}) => {
  const th = cue.w('three');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SO WHERE DID SHE GO?" text="3 theories" at={2} size={170} />
      <TheoryCard n="1" t="OUT OF FUEL" at={th} y={620} />
      <TheoryCard n="2" t="CASTAWAY ISLAND" at={th + 6} y={830} />
      <TheoryCard n="3" t="CAPTURED" at={th + 12} y={1040} />
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — ONE: OUT OF FUEL, SANK NEAR HOWLAND · THE NAVY'S CONCLUSION
export const Fuel: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sank = cue.w('sank');
  const sink = p(frame, sank, 50);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THEORY 1" text="Out of fuel" at={2} size={160} />
      <FuelGauge x={830} y={600} v={0.08} s={0.6} at={cue.w('fuel')} />
      <Sea y={1070} />
      <Electra x={480} y={900 + sink * 80} s={1.1} at={4} sink={sink} />
      <Sea y={1120} front />
      <Chip x={GM} y={1250} at={cue.w('Navy')} size={34} bg={INK}>OFFICIAL NAVY FINDING</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — TWO: NIKUMARORO · 400 MI SE · 1940 BONES · LOST · 2018 STUDY
export const Niku: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const bones = cue.w('1940');
  const study = cue.w('2018');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THEORY 2" text="Nikumaroro" at={2} size={150} />
      {frame < bones ? (
        <>
          <PacificMap at={4} niku={cue.w('four')} plane={1} />
          <Chip x={GM + 20} y={1250} at={cue.w('four')} size={34} bg={RED}>~400 MILES SOUTHEAST OF HOWLAND</Chip>
        </>
      ) : (
        <>
          <Exhibit src={`${PH}niku.jpg`} label="NIKUMARORO" credit={CR.niku} at={bones} x={GM} y={600} w={920} h={520} rot={0} />
          <Chip x={GM} y={1200} at={bones} size={34} bg={INK}>1940 · BONES FOUND</Chip>
          {frame >= cue.w('lost') && frame < study ? <Chip x={530} y={1200} at={cue.w('lost')} size={34} bg={RED}>LATER LOST</Chip> : null}
          {frame >= study ? <Chip x={530} y={1200} at={study} size={34} bg={RED}>2018: “A MATCH”</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — THREE: CAPTURED BY JAPAN · 2017 PHOTO · FOUND IN A 1935 BOOK
export const Japan: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ph = cue.w('2017');
  const bk = cue.w('book');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THEORY 3" text="Captured" at={2} size={160} />
      {frame < ph ? (
        <PacificMap at={4} japan={cue.w('Japan')} plane={1} />
      ) : (
        <>
          {/* a drawn stand-in for the old dock photo: faded print, dock, distant figures */}
          <Card x={GM + 60} y={600} w={800} h={480} at={ph} bg="#fffaf0" pad={18}>
            <div style={{position: 'relative', width: '100%', height: '100%', background: '#d8ccb0', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 300, bottom: 0, background: '#9fb0b8'}} />
              <div style={{position: 'absolute', left: 40, top: 250, width: 420, height: 60, background: '#6d6a60'}} />
              {[90, 150, 210, 300, 360].map((px, i) => <div key={i} style={{position: 'absolute', left: px, top: 190 + (i % 2) * 6, width: 26, height: 64, borderRadius: '13px 13px 4px 4px', background: '#4a4a48'}} />)}
              <div style={{position: 'absolute', left: 520, top: 270, width: 200, height: 30, background: '#4a4a48', borderRadius: 6}} />
              <div style={{position: 'absolute', left: 16, top: 12, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: INK}}>“PROOF?” · 2017</div>
            </div>
          </Card>
          <div style={{position: 'absolute', left: GM + 60, top: 1100, fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: INK, opacity: 0.8}}>Drawn illustration · not the actual photo</div>
          {frame >= bk ? <Stamp text="printed 1935" at={bk} x={540} y={1230} rot={-5} size={80} sub="2 YEARS BEFORE SHE VANISHED" /> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — 2024: SONAR "PLANE" NEAR HOWLAND · EXPLORERS GO BACK · IT WAS A ROCK
export const Sonar: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sn = cue.w('sonar');
  const rock = cue.w('rock');
  const morph = p(frame, rock, 16);
  const sweep = ((frame - sn) * 4) % 920;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JANUARY 2024 · HEADLINES" text={frame < rock ? 'A plane on sonar?' : 'A rock'} at={frame < rock ? 2 : rock} size={frame < rock ? 120 : 170} />
      <Card x={GM} y={620} w={920} h={600} at={sn} bg="#2a2214" pad={0}>
        <div style={{position: 'relative', width: 906, height: 586, overflow: 'hidden', background: 'linear-gradient(180deg, #3a2e18, #1e1709)'}}>
          {Array.from({length: 30}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 20, height: 2, background: '#e0b85a', opacity: 0.06 + ((i * 37) % 7) / 60}} />)}
          {/* the blob: plane-shaped at first, a lump once the truth lands */}
          <svg width={906} height={586} style={{position: 'absolute', inset: 0, filter: 'blur(3px)'}}>
            <g transform="translate(453 300)" opacity={1 - morph}>
              <path d="M0 -150 L18 -60 L190 -30 L190 0 L18 10 L12 110 L60 140 L-60 140 L-12 110 L-18 10 L-190 0 L-190 -30 L-18 -60 Z" fill="#f0d48a" opacity={0.85} />
            </g>
            <g transform="translate(453 300)" opacity={morph}>
              <path d="M-140 40 Q-160 -40 -80 -90 Q10 -130 90 -80 Q170 -30 140 50 Q90 110 -20 100 Q-110 100 -140 40 Z" fill="#c9a866" />
            </g>
          </svg>
          {frame >= sn ? <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 6, background: '#ffe9a8', opacity: 0.5}} /> : null}
          <div style={{position: 'absolute', left: 20, top: 16, fontFamily: F.mono, fontWeight: 800, fontSize: 22, color: '#f0d48a'}}>SONAR · ~5,000 M DEEP · NEAR HOWLAND</div>
        </div>
      </Card>
      <div style={{position: 'absolute', left: GM, top: 1236, fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: INK, opacity: 0.8}}>Drawn reconstruction of the sonar image</div>
      {frame >= rock ? <Stamp text="it was a rock" at={rock} x={540} y={1000} rot={-6} size={90} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — CTA
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="FUEL? ISLAND? CAPTURE?" text="Your theory?" align="center" size={150} />
      <Chip x={360} y={540} at={cue.w('comments')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('earhart/cta/cyclops.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -50, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · 306 VANISHED</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** Portrait Shorts cover. */
export const EarhartThumb: React.FC = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={radial(540, 1050, 460, 0.55)} color={HI} blend={false} step={20} />
    <div style={{position: 'absolute', left: 80, top: 170, fontFamily: F.head, fontSize: 132, lineHeight: 1.06, color: PAPER_T, whiteSpace: 'nowrap'}}>HER LAST<br />MESSAGE<br /><span style={{color: HI}}>8:43 AM</span></div>
    <div style={{position: 'absolute', left: 620, top: 220, width: 360, transform: 'rotate(3deg)'}}>
      <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 12, boxShadow: `12px 12px 0 ${OVER}`}}>
        <Img src={staticFile(`${PH}electra.jpg`)} style={{width: '100%', height: 360, objectFit: 'cover', objectPosition: '50% 25%', display: 'block', filter: 'grayscale(1) contrast(1.2)'}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: '#1f2846', borderTop: `8px solid ${INK}`}} />
    <Electra x={540} y={1060} s={1.4} at={-30} tilt={-4} />
    <Stamp text="never found" at={-10} x={540} y={820} rot={-6} size={90} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, background: PAPER_T, padding: '8px 24px'}}>AMELIA EARHART · 1937</span>
    </div>
    <Specks night />
  </AbsoluteFill>
);

export {Route};

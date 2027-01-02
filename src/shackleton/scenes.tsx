import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, OVER, Paper, Person, Pin, RED, Route, Snow, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'shackleton/photos/';
const CR = {
  night: 'Endurance at night, 1915 · Frank Hurley · State Library of NSW · public domain',
  ice: 'Endurance trapped in the ice, 1915 · Frank Hurley · public domain',
  portrait: 'Ernest Shackleton · public domain',
  party: 'The men on Elephant Island, 1916 · Frank Hurley · public domain',
  caird: 'The James Caird leaves Elephant Island, 24 April 1916 · Frank Hurley · SLNSW · public domain',
  yelcho: 'The Yelcho reaches Elephant Island, August 1916 · Frank Hurley · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const ICE = '#eef4f8';
const ICE2 = '#cfe0ec';
const SEA = '#7fa6c4';
const GM = 80;

/* ---------- drawn props ---------- */

/** Three-masted ship, side view, bow to the right. `tilt` rolls it, `sink` lowers it. */
const Ship: React.FC<{x: number; y: number; s?: number; tilt?: number; sink?: number; at?: number}> = ({x, y, s = 1, tilt = 0, sink = 0, at = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={620 * s} height={520 * s} viewBox="0 0 620 520" style={{position: 'absolute', left: x - 310 * s, top: y - 520 * s + sink * s, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${tilt}deg)`, transformOrigin: '50% 90%', overflow: 'visible'}}>
      {[150, 300, 440].map((mx, i) => (
        <g key={mx}>
          <rect x={mx - 7} y={60 + i * 10} width={14} height={360 - i * 10} fill="#6b4f33" stroke={INK} strokeWidth={5} />
          {[110, 190, 270].map((yy) => (
            <rect key={yy} x={mx - 70} y={yy + i * 10} width={140} height={10} fill="#6b4f33" stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ))}
      <path d="M440 70 L600 380" stroke={INK} strokeWidth={4} />
      <path d="M20 400 L600 380 Q590 470 520 500 L90 500 Q40 470 20 400 Z" fill="#2b2e36" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={40} y={410} width={550} height={12} fill="#c9a85a" />
    </svg>
  );
};

/** Sea ice field: white floes over grey-blue water. `close` (0–1) squeezes the floes together. */
const IceField: React.FC<{y?: number; close?: number; night?: boolean; crack?: number}> = ({y = 1180, close = 0, night = false, crack = 0}) => {
  const floes = [
    [0, 0, 240], [250, 20, 220], [480, -10, 260], [750, 15, 240], [-60, 90, 300], [260, 110, 280], [560, 100, 300], [860, 95, 260],
  ];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={y - 40} width={1080} height={340} fill={night ? '#3c5470' : SEA} />
      {floes.map(([fx, fy, w], i) => {
        const dx = (540 - (fx + w / 2)) * 0.08 * close + (i % 2 ? 1 : -1) * crack * 40;
        return (
          <path key={i} d={`M${fx + dx} ${y + fy} l${w * 0.15} -26 l${w * 0.7} 6 l${w * 0.15} 30 l-${w * 0.2} 44 l-${w * 0.65} -4 Z`} fill={i % 3 ? ICE : ICE2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        );
      })}
    </svg>
  );
};

/** Small lifeboat with a stubby mast. */
const Boat: React.FC<{x: number; y: number; s?: number; at?: number; sail?: boolean}> = ({x, y, s = 1, at = 0, sail = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin((frame + x) / 10) * 6;
  return (
    <svg width={300 * s} height={260 * s} viewBox="0 0 300 260" style={{position: 'absolute', left: x - 150 * s, top: y - 260 * s + bob, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${Math.sin((frame + x) / 14) * 4}deg)`, transformOrigin: '50% 90%', overflow: 'visible'}}>
      <rect x={145} y={40} width={10} height={160} fill="#6b4f33" stroke={INK} strokeWidth={4} />
      {sail ? <path d="M158 50 L250 190 L158 190 Z" fill={PAPER_T} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
      <path d="M10 190 L290 190 Q260 250 200 252 L100 252 Q40 250 10 190 Z" fill="#a8743f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
};

/** Waves band. */
const Waves: React.FC<{y: number; big?: boolean}> = ({y, big = false}) => {
  const frame = useCurrentFrame();
  const a = big ? 46 : 22;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[0, 1].map((k) => {
        const off = ((frame * (k ? 2 : 3)) % 240) - 240;
        let d = `M${off} ${y + k * 60}`;
        for (let xx = off; xx < 1320; xx += 120) d += ` q60 -${a} 120 0`;
        d += ` L1320 1400 L${off} 1400 Z`;
        return <path key={k} d={d} fill={k ? '#4f7fa6' : SEA} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </svg>
  );
};

/** Tent on the ice. */
const Tent: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={260 * s} height={170 * s} viewBox="0 0 260 170" style={{position: 'absolute', left: x - 130 * s, top: y - 170 * s}}>
    <path d="M10 165 L130 15 L250 165 Z" fill="#d8c49a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M130 15 L100 165 L160 165 Z" fill="#8c7448" stroke={INK} strokeWidth={5} />
  </svg>
);

/** South Atlantic / Weddell Sea map. */
const MAP = {x: GM, y: 640, w: 920, h: 640, lon0: -72, lon1: -22, lat0: -79, lat1: -50};
const geo = (lon: number, lat: number): [number, number] => [MAP.x + ((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.w, MAP.y + ((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)) * MAP.h];
const poly = (pts: number[][]) => pts.map(([lo, la]) => geo(lo, la).join(',')).join(' ');
const ANT = [[-57, -63.3], [-60, -63.8], [-62, -64.6], [-64, -65.6], [-66, -67], [-68, -68.5], [-72, -70], [-72, -79], [-22, -79], [-22, -75.5], [-27, -76], [-32, -77.4], [-40, -77.9], [-48, -77.9], [-56, -76.2], [-61, -74], [-62.3, -71.5], [-62.6, -69], [-61.4, -67], [-59.3, -65], [-57.6, -64]];
const SG = [[-38.2, -54.0], [-37.0, -53.95], [-35.8, -54.5], [-36.2, -54.85], [-37.5, -54.4]];
const FALK = [[-61.3, -51.2], [-58.3, -51.3], [-57.8, -51.9], [-59.5, -52.3], [-61.0, -52.0]];
const ELE = geo(-55.2, -61.1);
const SGEO = geo(-36.8, -54.3);
const BESET = geo(-31.5, -76.5);
const SANK = geo(-51.0, -69.0);
const DRIFT: [number, number][] = [BESET, geo(-38, -75), geo(-44, -73), geo(-48, -71), SANK];
const FLOE: [number, number][] = [SANK, geo(-52, -66.5), geo(-53.5, -63.5), geo(-54.3, -62.2), ELE];
const CAIRD: [number, number][] = [ELE, geo(-50, -59), geo(-44, -56.6), geo(-37.4, -54.3)];
const SAmap: React.FC<{at?: number; children?: React.ReactNode}> = ({at = 0, children}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <AbsoluteFill style={{transform: `translateY(${e.y}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} fill="#bcd3e6" stroke={INK} strokeWidth={7} />
        <polygon points={poly(ANT)} fill={ICE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={poly(SG)} fill="#e6d7b2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={poly(FALK)} fill="#e6d7b2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={ELE[0]} cy={ELE[1]} rx={14} ry={8} fill="#e6d7b2" stroke={INK} strokeWidth={4} />
        <text x={geo(-46, -72)[0]} y={geo(-46, -72)[1]} fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.55}>WEDDELL SEA</text>
        <text x={geo(-60, -77.6)[0]} y={geo(-60, -77.6)[1]} fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.55}>ANTARCTICA</text>
        <text x={MAP.x + MAP.w - 290} y={MAP.y + 44} fontFamily={F.mono} fontWeight={800} fontSize={24} letterSpacing={3} fill={INK} opacity={0.55}>SOUTH ATLANTIC</text>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Sextant drawing. */
const Sextant: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const sw = Math.sin((frame - at) / 12) * 6;
  return (
    <svg width={420} height={420} viewBox="0 0 420 420" style={{position: 'absolute', left: x - 210, top: y - 210, transform: `scale(${e.s})`, overflow: 'visible'}}>
      <path d="M210 30 L60 330 A170 170 0 0 0 360 330 Z" fill="#c9a85a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M90 330 A150 150 0 0 0 330 330" fill="none" stroke={INK} strokeWidth={5} strokeDasharray="4 12" />
      <g transform={`rotate(${sw} 210 30)`}>
        <rect x={203} y={30} width={14} height={330} fill="#55595f" stroke={INK} strokeWidth={5} />
      </g>
      <rect x={250} y={120} width={110} height={34} rx={8} fill="#55595f" stroke={INK} strokeWidth={5} />
      <circle cx={210} cy={30} r={18} fill={HI} stroke={INK} strokeWidth={6} />
    </svg>
  );
};

/** Sun icon, can be hidden behind a cloud. */
const Sun: React.FC<{x: number; y: number; on: boolean}> = ({x, y, on}) => (
  <svg width={150} height={150} viewBox="0 0 150 150" style={{position: 'absolute', left: x - 75, top: y - 75}}>
    {on ? (
      <>
        {Array.from({length: 8}, (_, k) => (
          <rect key={k} x={70} y={2} width={10} height={26} fill={INK} transform={`rotate(${k * 45} 75 75)`} />
        ))}
        <circle cx={75} cy={75} r={40} fill={HI} stroke={INK} strokeWidth={7} />
      </>
    ) : (
      <path d="M20 110 Q10 80 40 76 Q44 46 76 52 Q100 30 120 60 Q146 64 136 100 Q140 116 120 116 L34 116 Q18 116 20 110 Z" fill="#c4ccd6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    )}
  </svg>
);

/** Snow mountains with an optional dashed crossing. */
const Mountains: React.FC<{y?: number; at?: number}> = ({y = 1300, at = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <path d={`M0 ${y} L0 ${y - 260} L140 ${y - 470} L260 ${y - 330} L390 ${y - 560} L540 ${y - 360} L680 ${y - 600} L820 ${y - 380} L950 ${y - 520} L1080 ${y - 340} L1080 ${y} Z`} fill="#8a97a8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[[140, 470], [390, 560], [680, 600], [950, 520]].map(([mx, h]) => (
      <path key={mx} d={`M${mx - 60} ${y - h + 100} L${mx} ${y - h} L${mx + 60} ${y - h + 100} L${mx + 25} ${y - h + 80} L${mx} ${y - h + 105} L${mx - 25} ${y - h + 80} Z`} fill={ICE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    ))}
    <rect x={0} y={y - 20} width={1080} height={20} fill={ICE} />
  </svg>
);

/** Boot sole with screws. */
const Boot: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={240} height={420} viewBox="0 0 240 420" style={{position: 'absolute', left: x, top: y, transform: `scale(${e.s}) rotate(-8deg)`}}>
      <path d="M120 10 Q220 10 220 140 Q220 230 190 290 Q200 410 120 410 Q40 410 50 290 Q20 230 20 140 Q20 10 120 10 Z" fill="#5a4330" stroke={INK} strokeWidth={8} />
      {[[80, 70], [160, 70], [70, 150], [170, 150], [90, 230], [150, 230], [100, 330], [140, 370]].map(([sx, sy], k) => (
        <circle key={k} cx={sx} cy={sy} r={13} fill="#c4ccd6" stroke={INK} strokeWidth={5} opacity={frame >= at + 6 + k * 2 ? 1 : 0} />
      ))}
    </svg>
  );
};

/** Wreck on the seabed with the name on the stern. */
const Wreck: React.FC<{at: number; y?: number}> = ({at, y = 1240}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const light = 0.5 + 0.2 * Math.sin(frame / 12);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateY(${e.y}px)`}}>
      <path d={`M540 640 L250 ${y} L830 ${y} Z`} fill={HI} opacity={0.18 * light} />
      <path d={`M120 ${y - 140} L960 ${y - 170} Q950 ${y - 40} 860 ${y} L220 ${y} Q130 ${y - 40} 120 ${y - 140} Z`} fill="#3a3f48" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M130 ${y - 130} Q170 ${y - 200} 260 ${y - 190}`} fill="none" stroke={INK} strokeWidth={6} />
      <text x={330} y={y - 80} fontFamily={F.head} fontSize={92} letterSpacing={6} fill="#d9b55a">ENDURANCE</text>
      <text x={530} y={y - 160} fontFamily={F.head} fontSize={46} fill="#d9b55a">★</text>
      <rect x={0} y={y - 10} width={1080} height={120} fill="#5d5a4f" stroke={INK} strokeWidth={6} />
    </svg>
  );
};

/** Typed card with dark header. */
const MsgCard: React.FC<{head: string; text: string; at: number; y?: number; size?: number; cps?: number}> = ({head, text, at, y = 640, size = 64, cps = 1.1}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at - 3) * cps));
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>{head}</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: INK, padding: '24px 30px 30px', minHeight: size * 2.4, whiteSpace: 'pre-wrap'}}>{text.slice(0, Math.max(0, n))}{n < text.length && Math.floor(frame / 8) % 2 ? '▌' : ''}</div>
    </Card>
  );
};

/* ---------- scenes ---------- */

// 0 — HOOK (cold open): the ship crushed by the ice · 28 men on a frozen sea · nobody knows where they are
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nb = cue.w('nobody');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text="CRUSHED BY ICE" at={0} x={GM} y={290} size={150} color={PAPER_T} shadow="none" />
      <Exhibit src={`${PH}night.jpg`} label="ENDURANCE · WEDDELL SEA · 1915" credit={CR.night} at={0} x={GM} y={560} w={920} h={580} rot={0} pos="50% 45%" />
      {frame >= cue.w('28') ? <Chip x={GM + 20} y={1200} at={cue.w('28')} size={40} bg={RED}>28 MEN STRANDED</Chip> : null}
      {frame >= cue.w('frozen') ? <Chip x={GM + 20} y={1280} at={cue.w('frozen')} size={38} bg={INK}>ON A FROZEN SEA</Chip> : null}
      {frame >= nb ? <Stamp text="no one knows" at={nb} x={800} y={1265} rot={-6} size={60} /> : null}
      <Snow n={50} speed={0.8} />
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — master loop: how do you rescue 28 men? · why did the ship turn up a century later, almost perfect?
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const why = cue.w('why');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ANTARCTICA · 1914–1916" text="Survived" at={2} size={170} color={RED} shadow="none" />
      <Card x={GM} y={640} w={920} at={4} bg="#fffaf0" pad={40}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>THE QUESTIONS</div>
        <div style={{fontFamily: F.head, fontSize: 84, color: INK, lineHeight: 1.04, marginTop: 14}}>HOW DO YOU SAVE 28 MEN WHEN NO ONE IS COMING?</div>
        {frame >= why ? <div style={{fontFamily: F.head, fontSize: 84, color: RED, lineHeight: 1.04, marginTop: 18, opacity: p(frame, why, 8)}}>WHY DID THE SHIP TURN UP 100 YEARS LATER?</div> : null}
      </Card>
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — Ernest Shackleton, British explorer · 1914 Endurance sails south · plan: walk across Antarctica
export const Who: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pl = cue.w('plan');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < pl ? 'BRITISH POLAR EXPLORER' : 'THE PLAN · 1914'} text={frame < pl ? 'Ernest Shackleton' : 'Cross Antarctica'} at={frame < pl ? 2 : pl} size={140} color={frame < pl ? INK : RED} />
      {frame < pl ? (
        <>
          <Exhibit src={`${PH}portrait.jpg`} label="SIR ERNEST SHACKLETON" credit={CR.portrait} at={4} x={250} y={600} w={580} h={600} rot={0} pos="50% 25%" />
          {frame >= cue.w('Endurance') ? <Chip x={GM} y={1290} at={cue.w('Endurance')} size={36} bg={RED}>1914 · HIS SHIP: ENDURANCE</Chip> : null}
        </>
      ) : (
        <SAmap at={pl}>
          <Route pts={[geo(-36.8, -54.3), geo(-31.5, -70), BESET, geo(-45, -79)]} at={pl + 4} dur={40} color={RED} />
          <Pin x={BESET[0]} y={BESET[1] - 6} label="LAND HERE" at={pl + 30} />
          <Chip x={GM + 30} y={1190} at={pl + 20} size={34} bg={INK}>THEN WALK ~1,800 MILES ACROSS</Chip>
        </SAmap>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — a day's sail from land, the sea froze · trapped, drifted ten months · waited for spring
export const Trapped: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const tm = cue.w('ten');
  const close = p(frame, cue.w('froze'), 40);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JANUARY 1915" text={frame < tm ? 'Frozen in' : '10 months adrift'} at={frame < tm ? 2 : tm} size={150} color={frame < tm ? INK : RED} />
      {frame < tm ? (
        <>
          <Exhibit src={`${PH}ice.jpg`} label="ENDURANCE · LOCKED IN THE PACK" credit={CR.ice} at={4} x={GM} y={600} w={920} h={560} rot={0} />
          {frame >= cue.w('froze') ? <Chip x={GM + 20} y={1240} at={cue.w('froze')} size={36} bg={INK}>ONE DAY'S SAIL FROM LAND</Chip> : null}
        </>
      ) : (
        <>
          <IceField y={1180} close={close} />
          <Ship x={540 + Math.sin(frame / 40) * 30} y={1170} s={0.95} at={tm} tilt={Math.sin(frame / 30) * 1.5} />
          <Chip x={GM} y={660} at={tm + 4} size={36} bg={INK}>DRIFTING WITH THE ICE</Chip>
          {frame >= cue.w('spring') ? <Chip x={GM} y={740} at={cue.w('spring')} size={36} bg={RED}>WAIT FOR SPRING…</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — spring made it worse · the ice crushed her hull, she sank · where do 28 men live now?
export const Crushed: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sk = cue.w('sank');
  const wh = cue.w('where');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="OCTOBER–NOVEMBER 1915" text={frame < wh ? 'Crushed' : 'Now what?'} at={frame < wh ? 2 : wh} size={160} color={frame < wh ? INK : RED} />
      <Ship x={540} y={1190} s={0.95} at={2} tilt={-4 + p(frame, cue.w('crushed'), 30) * -12 + Math.sin(frame / 3) * (frame >= cue.w('crushed') && frame < sk ? 1.5 : 0)} sink={p(frame, sk, 40) * 300} />
      <IceField y={1200} close={1 + p(frame, cue.w('crushed'), 30)} />
      {frame >= cue.w('crushed') ? <Chip x={GM} y={660} at={cue.w('crushed')} size={36} bg={INK}>THE PACK ICE SQUEEZES THE HULL</Chip> : null}
      {frame >= sk ? <Stamp text="sunk" at={sk} x={700} y={960} rot={-8} size={130} sub="21 NOV 1915" /> : null}
      {frame >= wh ? <Chip x={GM} y={740} at={wh} size={36} bg={RED}>28 MEN · NO SHIP · NO LAND</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — on the ice itself · camped on drifting floes · seals and penguins · April 1916 floes break up
export const Floes: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ap = cue.w('April');
  const crack = p(frame, cue.w('break'), 20);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="NOV 1915 → APRIL 1916" text={frame < ap ? 'Living on the ice' : 'The ice breaks'} at={frame < ap ? 2 : ap} size={140} color={frame < ap ? INK : RED} />
      <IceField y={1200} crack={crack} />
      <Tent x={300 - crack * 40} y={1190} s={1.1} />
      <Tent x={640 + crack * 40} y={1195} s={0.9} />
      <Person x={460 - crack * 40} y={1195} s={0.55} fill={OVER} />
      <Person x={820 + crack * 40} y={1200} s={0.5} fill={HI} />
      {frame >= cue.w('seals') ? <Chip x={GM} y={680} at={cue.w('seals')} size={38} bg={INK}>FOOD: SEALS</Chip> : null}
      {frame >= cue.w('penguins') ? <Chip x={GM + 330} y={680} at={cue.w('penguins')} size={38} bg={INK}>+ PENGUINS</Chip> : null}
      {frame >= cue.w('months') ? <Chip x={GM} y={770} at={cue.w('months')} size={34} bg={OVER}>FLOE CAMPS · ~5 MONTHS</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — three lifeboats · seven days · Elephant Island · first solid ground in 497 days
export const Boats: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const el = cue.w('Elephant');
  const n = cue.w('497');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="APRIL 1916 · 7 DAYS AT SEA" text={frame < n ? 'Three small boats' : 'Solid ground'} at={frame < n ? 2 : n} size={150} color={frame < n ? INK : RED} />
      {frame < n ? (
        <SAmap at={4}>
          <Route pts={FLOE} at={8} dur={Math.max(20, el - 8)} color={RED} />
          <Pin x={SANK[0]} y={SANK[1] - 6} label="SHIP SANK" at={6} color={INK} />
          {frame >= el ? <Pin x={ELE[0]} y={ELE[1] - 10} label="ELEPHANT ISLAND" at={el} /> : null}
        </SAmap>
      ) : (
        <>
          <BigNum text="497" id="n497" x={540} y={1060} size={420} at={n} />
          <Chip x={210} y={1220} at={n + 6} size={38} bg={INK}>DAYS WITHOUT SOLID GROUND</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — no ship ever passed that island · who would save them?
export const NoShip: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const who = cue.w('who');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ELEPHANT ISLAND · APRIL 1916" text={frame < who ? 'No ships. Ever.' : 'Who comes?'} at={frame < who ? 2 : who} size={150} color={frame < who ? INK : RED} />
      <Exhibit src={`${PH}party.jpg`} label="THE CASTAWAYS · ELEPHANT ISLAND" credit={CR.party} at={4} x={GM} y={600} w={920} h={580} rot={0} />
      {frame >= cue.w('passed') ? <Chip x={GM + 20} y={1270} at={cue.w('passed')} size={36} bg={RED}>OFF EVERY SHIPPING ROUTE</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — Shackleton himself · five men · 22-foot lifeboat · 800 miles, most dangerous ocean
export const Caird: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const mi = cue.w('800');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="24 APRIL 1916 · 6 MEN" text={frame < mi ? 'The James Caird' : '800 miles'} at={frame < mi ? 2 : mi} size={150} color={frame < mi ? INK : RED} />
      {frame < mi ? (
        <>
          <Exhibit src={`${PH}caird.jpg`} label="LEAVING ELEPHANT ISLAND" credit={CR.caird} at={4} x={GM} y={600} w={920} h={560} rot={0} />
          {frame >= cue.w('22') ? <Chip x={GM + 20} y={1250} at={cue.w('22')} size={38} bg={RED}>22-FOOT LIFEBOAT</Chip> : null}
        </>
      ) : (
        <SAmap at={mi}>
          <Route pts={CAIRD} at={mi + 4} dur={50} color={RED} />
          <Pin x={ELE[0]} y={ELE[1] - 10} label="ELEPHANT IS." at={mi} color={INK} />
          <Pin x={SGEO[0]} y={SGEO[1] - 10} label="SOUTH GEORGIA" at={mi + 40} />
          {frame >= cue.w('dangerous') ? <Chip x={GM + 30} y={1190} at={cue.w('dangerous')} size={34} bg={INK}>SCOTIA SEA · WINTER STORMS</Chip> : null}
        </SAmap>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — how do you steer? · Frank Worsley · sextant · saw the sun just four times
export const Worsley: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fw = cue.w('Worsley');
  const four = cue.w('four');
  const SUNS = [0, 1, 2, 3, 4, 5, 6, 7];
  const lit = new Set([1, 3, 4, 6]);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < fw ? 'NO GPS · NO ENGINE' : 'THE NAVIGATOR'} text={frame < fw ? 'How to steer?' : 'Frank Worsley'} at={frame < fw ? 2 : fw} size={150} color={frame < fw ? INK : RED} />
      {frame < four ? (
        <>
          <Sextant x={540} y={900} at={cue.w('sextant') - 6} />
          {frame >= cue.w('sextant') ? <Chip x={GM} y={1180} at={cue.w('sextant')} size={36} bg={INK}>NEEDS THE SUN TO FIX A POSITION</Chip> : null}
        </>
      ) : (
        <>
          {SUNS.map((k) => <Sun key={k} x={190 + (k % 4) * 233} y={760 + Math.floor(k / 4) * 220} on={lit.has(k) && frame >= four + 4 + k * 3} />)}
          <Chip x={GM} y={1180} at={four} size={38} bg={RED}>16 DAYS · THE SUN SEEN 4 TIMES</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — and yet he found it: South Georgia · but the wrong side
export const Landed: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wr = cue.w('wrong');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="10 MAY 1916" text="South Georgia" at={2} size={150} color={RED} />
      <SAmap at={4}>
        <Route pts={CAIRD} at={4} dur={24} color={RED} />
        <Pin x={SGEO[0] - 20} y={SGEO[1] + 8} label="LANDED" at={cue.w('found')} below />
        {frame >= cue.w('remote') ? <Chip x={GM + 30} y={1190} at={cue.w('remote')} size={34} bg={INK}>A SPECK IN THE SOUTH ATLANTIC</Chip> : null}
      </SAmap>
      {frame >= wr ? <Stamp text="wrong side" at={wr} x={540} y={920} rot={-7} size={110} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — whaling station on the far side · uncrossed mountains · 36 hours · screws in their boots
export const Crossing: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const h = cue.w('36');
  const sc = cue.w('screws');
  const walk = p(frame, h, Math.max(30, cue.dur - h - 10), (n) => n);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="NEVER CROSSED BEFORE" text={frame < sc ? (frame < h ? 'Over the mountains' : '36 hours') : 'Screws in boots'} at={frame < h ? 2 : frame < sc ? h : sc} size={140} color={frame < h ? INK : RED} />
      {frame < sc ? (
        <>
          <Mountains y={1310} />
          <Route pts={[[90, 1180], [260, 980], [420, 1060], [560, 900], [720, 1010], [880, 880], [1000, 1150]]} at={cue.w('crossed')} dur={60} color={RED} />
          {frame >= h ? [0, 1, 2].map((k) => <Person key={k} x={120 + walk * 760 - k * 55} y={1290} s={0.42} fill={[RED, OVER, HI][k]} at={h} />) : null}
          <Chip x={GM} y={660} at={cue.w('whaling')} size={34} bg={INK}>HELP = STROMNESS WHALING STATION</Chip>
        </>
      ) : (
        <>
          <Boot x={410} y={680} at={sc} />
          <Chip x={GM} y={1180} at={sc + 6} size={36} bg={INK}>SCREWS FROM THE BOAT = ICE GRIP</Chip>
        </>
      )}
      <Snow n={40} speed={0.6} color="#ffffff" />
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — staggered in · manager didn't recognize him · but 22 men still waiting
export const Stromness: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const bt = cue.w('But');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < bt ? 'STROMNESS · 20 MAY 1916' : 'ELEPHANT ISLAND'} text={frame < bt ? '“Who are you?”' : 'Still waiting'} at={frame < bt ? 2 : bt} size={150} color={frame < bt ? INK : RED} />
      {frame < bt ? (
        <>
          {[0, 1, 2].map((k) => <Person key={k} x={300 + k * 200} y={1240} s={0.85} fill={['#6b5a48', '#5a4a3a', '#7a6a58'][k]} at={4 + k * 4} bob={2} />)}
          {frame >= cue.w('recognize') ? <Chip x={GM} y={680} at={cue.w('recognize')} size={36} bg={RED}>HE KNEW HIM — AND DIDN'T RECOGNIZE HIM</Chip> : null}
          {frame >= cue.w('filthy') ? <Chip x={GM} y={760} at={cue.w('filthy')} size={34} bg={INK}>36 HOURS · FILTHY · BEARDED</Chip> : null}
        </>
      ) : (
        <>
          <BigNum text="22" id="n22" x={540} y={1060} size={460} at={bt} />
          <Chip x={240} y={1220} at={bt + 6} size={38} bg={INK}>MEN UNDER TWO UPTURNED BOATS</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — three rescue ships turn back · the fourth, Chilean tug Yelcho, gets through Aug 1916 · still alive?
export const Rescue: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const y4 = cue.w('fourth');
  const al = cue.w('alive');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="MAY → AUGUST 1916" text={frame < y4 ? 'Blocked by ice' : frame < al ? 'The Yelcho' : 'Alive?'} at={frame < y4 ? 2 : frame < al ? y4 : al} size={150} color={frame < y4 ? INK : RED} />
      {frame < y4 ? (
        <div style={{position: 'absolute', left: GM, top: 660, width: 920}}>
          {['ATTEMPT 1', 'ATTEMPT 2', 'ATTEMPT 3'].map((t, k) => {
            const on = frame >= 4 + k * 10;
            const x = frame >= cue.w('back') + k * 6;
            return (
              <div key={t} style={{display: 'flex', alignItems: 'center', gap: 30, height: 170, opacity: on ? 1 : 0}}>
                <div style={{fontFamily: F.head, fontSize: 90, color: INK}}>{t}</div>
                <div style={{fontFamily: F.head, fontSize: 110, color: RED, transform: `scale(${x ? enter(frame, cue.w('back') + k * 6).s : 0})`}}>✕ ICE</div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <Exhibit src={`${PH}yelcho.jpg`} label="YELCHO · CHILEAN NAVY TUG" credit={CR.yelcho} at={y4} x={GM} y={600} w={920} h={560} rot={0} />
          {frame >= cue.w('August') ? <Chip x={GM + 20} y={1250} at={cue.w('August')} size={38} bg={RED}>30 AUGUST 1916</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — "Are you all well?" · "All safe, all well!" · every one of the 28 survived (first loop closed)
export const AllSafe: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ans = cue.w('answer');
  const ev = cue.w('Every');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ELEPHANT ISLAND · 30 AUG 1916" text={frame < ev ? (frame < ans ? '“Are you all well?”' : '“All safe, all well!”') : 'All 28 survived'} at={frame < ans ? 2 : frame < ev ? ans : ev} size={130} color={frame < ev ? INK : RED} />
      {frame < ev ? (
        <Exhibit src={`${PH}yelcho.jpg`} label="THE RESCUE" credit={CR.yelcho} at={4} x={GM} y={600} w={920} h={560} rot={0} />
      ) : (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 28}, (_, k) => {
              const on = frame >= ev + 2 + k;
              const cx = 160 + (k % 7) * 127;
              const cy = 680 + Math.floor(k / 7) * 118;
              return <circle key={k} cx={cx} cy={cy} r={46} fill={on ? HI : 'none'} stroke={INK} strokeWidth={7} />;
            })}
          </svg>
          <Stamp text="28 of 28" at={ev + 34} x={540} y={1240} rot={-4} size={80} color="#2f7d4f" />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — legend vs truth: the famous "men wanted" ad · no copy has ever been found
export const Advert: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nf = cue.w('copy');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LEGEND VS TRUTH" text="The famous ad" at={2} size={150} />
      {frame >= cue.w('wanted') - 10 ? (
        <Card x={GM + 30} y={640} w={860} at={cue.w('wanted') - 10} bg="#f7f0dc" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: INK, opacity: 0.6, textAlign: 'center'}}>— AS QUOTED TODAY —</div>
          <div style={{fontFamily: F.head, fontSize: 96, color: INK, lineHeight: 1.04, textAlign: 'center', marginTop: 16}}>MEN WANTED FOR HAZARDOUS JOURNEY</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: INK, lineHeight: 1.2, textAlign: 'center', marginTop: 18}}>Small wages, bitter cold… safe return doubtful.</div>
        </Card>
      ) : null}
      {frame >= nf ? <Stamp text="never found" at={nf} x={540} y={1000} rot={-8} size={110} sub="PROBABLY A MYTH" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — master loop payoff: 2022 Endurance found 3,000 m down, name on the stern · 4 miles from Worsley's fix
export const Found: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const rm = cue.w('Remember');
  const nm = cue.w('name');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text={frame < rm ? 'FOUND · 2022' : '4 MILES'} at={frame < rm ? 0 : rm} x={GM} y={290} size={150} color={frame < rm ? PAPER_T : HI} shadow="none" />
      {frame < rm ? (
        <>
          <Wreck at={cue.w('Endurance')} y={1260} />
          {frame >= cue.w('3,000') ? <Chip x={GM} y={660} at={cue.w('3,000')} size={38} bg={RED}>3,008 METERS DOWN · WEDDELL SEA</Chip> : null}
          {frame >= nm ? <Chip x={GM} y={740} at={nm} size={34} bg={INK}>NAME STILL ON THE STERN</Chip> : null}
          <div style={{position: 'absolute', left: GM, right: GM, top: 1290, fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: PAPER_T, opacity: 0.7, textAlign: 'right'}}>DRAWING · wreck as reported by the Endurance22 expedition</div>
        </>
      ) : (
        <SAmap at={rm}>
          <Pin x={SANK[0]} y={SANK[1] - 10} label="WORSLEY'S POSITION, 1915" at={rm + 4} color={INK} />
          <Pin x={SANK[0] + 22} y={SANK[1] + 12} label="WRECK, 2022" at={cue.w('four')} below />
        </SAmap>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 17 — CTA: two years earlier another ship met the ice · Titanic final hours · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('Titanic');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="APRIL 1912 · ANOTHER SHIP, THE ICE" text="Two years earlier" align="center" size={120} />
      {frame >= cue.w('1,500') ? <Chip x={330} y={560} at={cue.w('1,500')} size={36} bg={RED}>1,500 NEVER CAME HOME</Chip> : null}
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 670, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('shackleton/cta/titanic.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · FINAL HOURS</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1225, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

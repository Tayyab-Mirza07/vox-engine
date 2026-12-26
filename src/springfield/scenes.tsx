import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Car, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Person, Pin, radial, RED, Route, SNOW, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'springfield/photos/';
const CR = {
  skyline: 'Springfield, Missouri · BreathDriver · CC BY-SA 4.0',
  tape: 'Answering-machine message tape · Wasted Time R · public domain',
  gpr: 'Ground-penetrating radar (illustrative, not the Springfield scan) · U.S. Navy · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const GM = 80;
const between = (f: number, a: number, b = 1e9) => f >= a && f < b;

/** One-storey house, front view. `lit` lights the windows, `door` opens the door 0..1, `porch` 0 = globe ok, 1 = shattered. */
const House: React.FC<{x?: number; y?: number; s?: number; lit?: number; door?: number; porch?: number; night?: boolean; at?: number}> = ({x = 540, y = 1320, s = 1, lit = 0, door = 0, porch = 0, night = false, at = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const wall = night ? '#2c3657' : '#e9dcc0';
  const win = lit > 0 ? HI : night ? '#151b30' : '#cfe0ee';
  return (
    <svg width={860 * s} height={600 * s} viewBox="0 0 860 600" style={{position: 'absolute', left: x - 430 * s, top: y - 600 * s, overflow: 'visible', transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%'}}>
      <path d="M40 250 L430 40 L820 250 Z" fill={night ? '#151b30' : '#8b3a2f'} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <rect x={90} y={250} width={680} height={340} fill={wall} stroke={INK} strokeWidth={10} />
      {[150, 590].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={320} width={120} height={110} fill={win} stroke={INK} strokeWidth={8} opacity={lit > 0 ? 0.4 + 0.6 * lit : 1} />
          <path d={`M${wx + 60} 320 V430 M${wx} 375 H${wx + 120}`} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <rect x={375} y={380} width={110} height={210} fill={INK} />
      <rect x={375} y={380} width={110 * (1 - 0.75 * door)} height={210} fill="#6b4a33" stroke={INK} strokeWidth={8} />
      <circle cx={375 + 110 * (1 - 0.75 * door) - 18} cy={490} r={7} fill={HI} />
      {/* porch light */}
      <rect x={508} y={372} width={10} height={20} fill={INK} />
      {porch < 1 ? <circle cx={513} cy={404} r={18} fill={night ? HI : PAPER_T} stroke={INK} strokeWidth={6} /> : (
        <path d="M497 396 L506 388 L511 400 L520 389 L529 401 L522 412 L500 410 Z" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      )}
    </svg>
  );
};

const Purse: React.FC<{x: number; y: number; at: number; color: string}> = ({x, y, at, color}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={260} height={240} viewBox="0 0 260 240" style={{position: 'absolute', left: x - 130, top: y - 240, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%'}}>
      <path d="M80 90 Q80 20 130 20 Q180 20 180 90" fill="none" stroke={INK} strokeWidth={12} />
      <path d="M30 90 H230 L215 230 H45 Z" fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M30 90 Q130 140 230 90" fill="none" stroke={INK} strokeWidth={7} />
      <rect x={118} y={104} width={24} height={20} rx={4} fill={HI} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

const Ground: React.FC<{y?: number; night?: boolean}> = ({y = 1300, night = false}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, bottom: 0, background: night ? '#1f2846' : '#cfd8b6', borderTop: `8px solid ${INK}`}} />
);

// 0 — HOOK: three went to sleep → gone → purses, cars
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const gone = cue.w('gone');
  const purses = cue.w('purses');
  const cars = cue.w('cars');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Ground y={1300} night />
      {frame < purses ? (
        <>
          <Title kicker={frame < gone ? 'ONE HOUSE · ONE NIGHT' : 'BY MORNING'} text={frame < gone ? 'Three went to sleep' : 'All three: gone'} at={frame < gone ? 0 : gone} size={160} color={PAPER_T} kc={HI} shadow={frame < gone ? RED : 'none'} />
          <House x={540} y={1310} s={1.05} lit={frame < gone ? 1 : 0} night at={0} />
          {frame < gone
            ? [0, 1, 2].map((i) => <Person key={i} x={360 + i * 180} y={1290} s={0.5} at={6 + i * 3} fill={OVER} num={`${i + 1}`} />)
            : [0, 1, 2].map((i) => <Person key={i} x={360 + i * 180} y={1290} s={0.5} at={gone} ghost line={PAPER_T} />)}
        </>
      ) : (
        <>
          <Kicker text="LEFT BEHIND" at={purses} color={HI} />
          <Head text="Purses inside" at={purses} x={GM} y={322} size={160} color={PAPER_T} shadow="none" />
          {[0, 1, 2].map((i) => <Purse key={i} x={260 + i * 280} y={900} at={purses + i * 3} color={['#c9553f', '#3b6fb6', '#e3c587'][i]} />)}
          {frame >= cars ? <Car x={540} y={1300} s={1.05} at={cars} /> : null}
          {frame >= cars ? <Head text="Cars in the driveway" at={cars} x={0} width={1080} y={960} size={90} color={HI} shadow="none" align="center" /> : null}
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const slide = p(frame, 0, 12);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{position: 'absolute', left: 70, top: 300 + (1 - slide) * 900, width: 940, height: 1000, transform: 'rotate(-2deg)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 360, height: 90, background: '#d9b874', border: `8px solid ${INK}`, borderBottom: 'none', borderRadius: '20px 20px 0 0'}} />
        <div style={{position: 'absolute', left: 0, top: 80, width: 940, height: 920, background: '#e3c587', border: `8px solid ${INK}`, borderRadius: '0 20px 20px 20px', boxShadow: `16px 16px 0 ${OVER}`}} />
        <div style={{position: 'absolute', left: 60, top: 140, fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: INK}}>CASE FILE · MISSING PERSONS</div>
        <div style={{position: 'absolute', left: 60, top: 186, width: 820, height: 5, background: INK}} />
      </div>
      <Head text="The" at={6} x={140} y={530} size={170} shadow="none" />
      <Head text="Springfield" at={10} x={140} y={700} size={170} shadow="none" />
      <Head text="Three" at={18} x={140} y={870} size={170} color={RED} shadow="none" />
      <div style={{position: 'absolute', left: 146, top: 1070, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: INK, opacity: p(frame, 22, 8)}}>June 7, 1992 · Springfield, Missouri</div>
      <Stamp text="unsolved" at={Math.max(24, cue.w('Three') + 6)} x={720} y={1180} rot={-8} size={96} />
      <Specks />
    </AbsoluteFill>
  );
};

/** Graduation cap drawn on top of a Person head. */
const Cap: React.FC<{x: number; y: number; s: number; at: number}> = ({x, y, s, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={200 * s} height={80 * s} viewBox="0 0 200 80" style={{position: 'absolute', left: x - 100 * s, top: y - 420 * s - 30 * s, transform: `scale(${e.s})`, overflow: 'visible'}}>
      <path d="M10 30 L100 0 L190 30 L100 60 Z" fill={INK} />
      <rect x={60} y={40} width={80} height={30} fill={INK} />
      <path d="M170 34 V70" stroke={HI} strokeWidth={6} />
    </svg>
  );
};

// 2 — GRADUATION, JUNE 6 1992
export const Grad: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const gr = cue.w('graduate');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JUNE 6, 1992 · SPRINGFIELD, MO" text="Graduation" size={170} />
      <Exhibit src={`${PH}skyline.jpg`} label="SPRINGFIELD, MISSOURI" credit={CR.skyline} at={cue.w('Springfield')} x={GM} y={580} w={920} h={380} rot={0} pos="50% 60%" />
      {frame >= gr ? (
        <>
          {[0, 1].map((i) => <Person key={i} x={400 + i * 280} y={1310} s={0.62} at={gr + i * 3} num={`${i + 1}`} bob={3} />)}
          {[0, 1].map((i) => <Cap key={i} x={400 + i * 280} y={1310} s={0.62} at={gr + 6 + i * 3} />)}
        </>
      ) : null}
      <Chip x={410} y={1080} at={cue.w('eighteen')} size={34} bg={RED}>BOTH AGE 18</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — PARTY TO PARTY; PLAN: WATER PARK
export const Parties: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wp = cue.w('water');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="GRADUATION NIGHT" text="Party to party" size={150} />
      <Card x={GM} y={620} w={920} h={560} at={2} bg="#eef3f4" pad={0} />
      {[[220, 1060], [520, 880], [820, 1000]].map(([x, y], i) => (frame >= 8 + i * 10 ? <Pin key={i} x={x} y={y} label={`PARTY ${i + 1}`} at={8 + i * 10} color={i === 2 ? HI : RED} /> : null))}
      <Route pts={[[220, 1040], [370, 930], [520, 860], [680, 900], [820, 980]]} at={10} dur={26} color={INK} />
      {frame >= wp ? (
        <Card x={300} y={1180} w={480} at={wp} bg="#fff7d6" pad={22}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: RED}}>TOMORROW'S PLAN</div>
          <div style={{fontFamily: F.head, fontSize: 64, color: INK, lineHeight: 1.1}}>WATER PARK</div>
        </Card>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — 2 AM: DRIVE TO ONE GIRL'S HOUSE; MOTHER HOME; ALL GO TO BED
export const TwoAM: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const drive = cue.w('drive');
  const mom = cue.w('mother');
  const bed = cue.w('bed');
  const carX = interpolate(frame, [drive, drive + 40], [-400, 830], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lit = frame < bed + 6 ? 1 : Math.max(0, 1 - (frame - bed - 6) / 10);
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="AROUND 2:00 A.M." at={0} color={HI} />
      <BigNum text="2:00 AM" id="two" at={0} x={GM} y={560} size={230} anchor="start" />
      <Ground y={1300} night />
      <House x={420} y={1310} s={0.85} lit={lit} night at={0} />
      {frame >= drive ? <Car x={carX} y={1300} s={0.5} at={drive} lights={1} /> : null}
      {frame >= mom ? <Chip x={240} y={720} at={mom} size={32} bg={PAPER_T} fg={INK}>ONE GIRL'S MOTHER: HOME</Chip> : null}
      {frame >= bed ? <Chip x={240} y={800} at={bed} size={32} bg={HI} fg={INK}>ALL THREE GO TO BED</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 5 — NEXT MORNING: DOOR UNLOCKED, NOBODY ANSWERS
export const Morning: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const un = cue.w('unlocked');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JUNE 7 · NEXT MORNING" text="Nobody answers" size={150} />
      <Ground y={1300} />
      <House x={540} y={1310} s={1} door={frame >= un ? p(frame, un, 14) : 0} at={0} />
      {[0, 1].map((i) => <Person key={i} x={130 + i * 110} y={1300} s={0.45} at={cue.w('friends') + i * 3} fill="#8a8f99" />)}
      <Stamp text="unlocked" at={un + 4} x={760} y={1040} rot={-6} size={72} />
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — INSIDE: THREE PURSES, MONEY / KEYS / CIGARETTES, THE DOG
export const Purses: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dog = cue.w('dog');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EXHIBIT 1 · INSIDE THE HOUSE" text="Three purses" size={150} />
      <div style={{position: 'absolute', left: GM, right: GM, top: 920, height: 14, background: '#8a6a45', border: `6px solid ${INK}`}} />
      {[0, 1, 2].map((i) => <Purse key={i} x={250 + i * 290} y={926} at={cue.w('purses') + i * 3} color={['#c9553f', '#3b6fb6', '#e3c587'][i]} />)}
      {['MONEY', 'KEYS', 'CIGARETTES'].map((t, i) => <Chip key={t} x={[120, 400, 640][i]} y={1010} at={cue.w(t.toLowerCase())} size={32}>{t} ✓</Chip>)}
      {frame >= dog ? (
        <svg width={260} height={180} viewBox="0 0 260 180" style={{position: 'absolute', left: 410, top: 1110, transform: `scale(${enter(frame, dog).s})`, transformOrigin: '50% 100%'}}>
          <ellipse cx={120} cy={110} rx={80} ry={42} fill="#b88a5a" stroke={INK} strokeWidth={8} />
          <circle cx={200} cy={70} r={34} fill="#b88a5a" stroke={INK} strokeWidth={8} />
          <path d="M185 42 L176 14 L200 36 M212 38 L226 12 L224 46" fill="#b88a5a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <circle cx={210} cy={66} r={5} fill={INK} />
          <path d="M70 140 V170 M160 140 V170 M42 100 Q14 84 22 62" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
        </svg>
      ) : null}
      {frame >= dog ? <div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: INK, opacity: p(frame, dog + 4, 8)}}>THE DOG: STILL INSIDE</div> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — THE PORCH LIGHT GLOBE: SHATTERED; A FRIEND SWEEPS IT UP
export const Porch: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sh = cue.w('shattered');
  const sw = cue.w('sweeps');
  const broken = frame >= sh;
  const shards = Array.from({length: 9}, (_, i) => ({x: 540 + Math.cos(i * 2.1) * (120 + (i % 3) * 50), y: 1190 + (i % 4) * 22, r: i * 40}));
  const swept = frame >= sw ? p(frame, sw, 18) : 0;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EXHIBIT 2 · THE ONLY THING WRONG" text="The porch light" size={150} />
      <svg width={672} height={560} viewBox="330 0 420 350" style={{position: 'absolute', left: 204, top: 600}}>
        <rect x={500} y={0} width={80} height={60} fill={INK} />
        <rect x={470} y={60} width={140} height={40} rx={8} fill="#5b5f6b" stroke={INK} strokeWidth={8} />
        {!broken ? <path d="M450 100 Q440 300 540 330 Q640 300 630 100 Z" fill="#fff6d0" stroke={INK} strokeWidth={10} /> : (
          <path d="M450 100 L470 170 L500 140 L520 200 L550 150 L580 210 L610 150 L630 100 Z" fill="#fff6d0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        )}
        <circle cx={540} cy={170} r={22} fill={broken ? '#8a8f99' : HI} stroke={INK} strokeWidth={6} />
      </svg>
      {broken
        ? shards.map((s, i) => (
            <svg key={i} width={60} height={60} viewBox="0 0 60 60" style={{position: 'absolute', left: s.x - 30 + swept * (900 - s.x), top: s.y - 30, transform: `rotate(${s.r}deg) scale(${(1 - swept) * enter(frame, sh + (i % 3)).s})`}}>
              <path d="M5 50 L25 5 L55 40 Z" fill="#fff6d0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </svg>
          ))
        : null}
      <Stamp text="shattered" at={sh + 2} x={540} y={930} rot={-6} size={96} />
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — "AND THAT'S WHEN THE MISTAKES BEGIN"
export const Mistakes: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
    <Kicker text="AND THEN" at={0} color={HI} align="center" y={600} />
    <Head text="The mistakes begin" at={2} x={0} width={1080} y={652} size={170} color={PAPER_T} shadow="none" align="center" stagger={1.1} />
    <Specks night />
  </AbsoluteFill>
);

// 9 — PEOPLE WALK THROUGH THE HOUSE: 10… MAYBE 20 → EVIDENCE LOST
export const Walk: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ten = cue.w('Ten');
  const tw = cue.w('twenty');
  const n = frame < ten ? 0 : frame < tw ? Math.min(10, Math.floor((frame - ten) / 2) + 1) : Math.min(20, 10 + Math.floor((frame - tw) / 2) + 1);
  const prints = Array.from({length: n * 2}, (_, i) => ({x: 140 + ((i * 97) % 800), y: 700 + ((i * 53) % 480), r: (i * 47) % 360}));
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="BEFORE POLICE TAKE IT SERIOUSLY" text="People walk through" size={130} />
      <Card x={GM} y={620} w={920} h={640} at={0} bg="#f7f1e2" pad={0}>
        <svg width={906} height={626} viewBox="0 0 906 626">
          <path d="M20 20 H886 V606 H20 Z M420 20 V300 M20 300 H600 M600 300 V606" stroke={INK} strokeWidth={8} fill="none" />
          <text x={40} y={70} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={INK}>BEDROOM</text>
          <text x={440} y={70} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={INK}>BEDROOM</text>
          <text x={40} y={350} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={INK}>LIVING ROOM</text>
          <text x={620} y={350} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={INK}>KITCHEN</text>
        </svg>
      </Card>
      {prints.map((q, i) => (
        <svg key={i} width={40} height={64} viewBox="0 0 40 64" style={{position: 'absolute', left: q.x, top: q.y, transform: `rotate(${q.r}deg)`, opacity: 0.8}}>
          <ellipse cx={20} cy={22} rx={14} ry={20} fill={INK} /><ellipse cx={20} cy={54} rx={10} ry={9} fill={INK} />
        </svg>
      ))}
      {n > 0 ? <div style={{position: 'absolute', right: GM + 20, top: 640, fontFamily: F.head, fontSize: 120, color: RED, lineHeight: 1}}>{n}</div> : null}
      <Stamp text="evidence lost" at={cue.w('lost')} x={540} y={1060} rot={-7} size={84} />
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — THE ANSWERING MACHINE MESSAGE: ERASED
export const Tape: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="EXHIBIT 3 · THE ANSWERING MACHINE" text="The message" size={160} />
    <Exhibit src={`${PH}tape.jpg`} label="MESSAGE TAPE (ILLUSTRATIVE)" credit={CR.tape} at={2} x={220} y={640} w={640} h={560} rot={0} />
    <Stamp text="erased" at={cue.w('Erased')} x={540} y={920} rot={-8} size={130} />
    <Specks />
  </AbsoluteFill>
);

// 11 — NO FORCED ENTRY, NO STRUGGLE, NO BLOOD
export const NoSigns: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const row = (t: string, at: number, y: number) =>
    frame >= at ? (
      <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={20}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: F.head, fontSize: 80, color: INK}}>{t}</span>
          <span style={{fontFamily: F.head, fontSize: 90, color: RED}}>✕</span>
        </div>
      </Card>
    ) : null;
  const adults = cue.w('adults');
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="POLICE FINDINGS" at={0} />
      {row('FORCED ENTRY', cue.w('forced'), 340)}
      {row('STRUGGLE', cue.w('struggle'), 520)}
      {row('BLOOD', cue.w('blood'), 700)}
      {frame >= adults ? [0, 1, 2].map((i) => <Person key={i} x={330 + i * 210} y={1300} s={0.6} at={adults + i * 2} ghost />) : null}
      {frame >= adults ? <Head text="3 adults. Gone." at={adults} x={0} width={1080} y={900} size={110} color={RED} shadow="none" align="center" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — HUNDREDS OF TIPS; A CONVICTED KIDNAPPER CLAIMS THEY'RE DEAD — NEVER CHARGED
export const Tips: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const k = cue.w('kidnapper');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < k ? (
        <>
          <Kicker text="THE INVESTIGATION" at={0} />
          <BigNum text="100s" id="tips" at={2} x={GM} y={600} size={300} anchor="start" />
          <Head text="of tips" at={6} x={560} y={430} size={120} shadow="none" />
          {Array.from({length: 12}, (_, i) => (
            <Card key={i} x={110 + (i % 4) * 220} y={720 + Math.floor(i / 4) * 170} w={190} h={130} at={8 + i * 2} rot={((i * 7) % 9) - 4} bg={i % 3 ? '#fff7d6' : '#eef3f4'} pad={12}>
              <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK}}>TIP #{100 + i * 37}</div>
            </Card>
          ))}
        </>
      ) : (
        <>
          <Title kicker="A CONVICTED KIDNAPPER" text="Claims they're dead" at={k} size={140} />
          <Person x={540} y={1300} s={1.3} at={k + 4} fill="#59627d" />
          <Stamp text="never charged" at={cue.w('charged')} x={540} y={1000} rot={-7} size={96} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — 2007: RADAR SCAN OF A HOSPITAL PARKING GARAGE → THREE SHAPES UNDER THE CONCRETE
export const Garage: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sc = cue.w('scan');
  const three = cue.w('shapes');
  const sweep = frame >= sc ? interpolate(frame, [sc, three], [120, 960], {extrapolateRight: 'clamp'}) : 120;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="2007 · A HOSPITAL PARKING GARAGE" text="Radar scan" size={150} />
      <Exhibit src={`${PH}gpr.jpg`} label="RADAR · EXAMPLE" credit={CR.gpr} at={2} x={600} y={560} w={380} h={330} rot={0} pos="50% 40%" />
      <Chip x={GM} y={600} at={cue.w('built')} size={30} bg={RED}>BUILT 1993 — AFTER</Chip>
      <svg width={920} height={420} viewBox="0 0 920 420" style={{position: 'absolute', left: GM, top: 940}}>
        <rect x={0} y={0} width={920} height={70} fill="#b9b6ad" stroke={INK} strokeWidth={8} />
        <rect x={0} y={70} width={920} height={300} fill="#7a5a3a" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((i) => (frame >= three + i * 4 ? <ellipse key={i} cx={230 + i * 230} cy={240} rx={80 * enter(frame, three + i * 4).s} ry={34 * enter(frame, three + i * 4).s} fill="none" stroke={HI} strokeWidth={10} strokeDasharray="14 10" /> : null))}
        {frame >= sc ? <rect x={sweep - 120} y={70} width={12} height={300} fill={HI} opacity={0.8} /> : null}
        <text x={20} y={48} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={INK}>CONCRETE</text>
      </svg>
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — NO BODIES WERE EVER FOUND
export const NoBodies: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
    <Kicker text="AFTER THE DIG" at={0} color={HI} align="center" y={600} />
    <Head text="No bodies. Ever." at={2} x={0} width={1080} y={652} size={170} color={PAPER_T} shadow="none" align="center" stagger={1.2} />
    <Specks night />
  </AbsoluteFill>
);

// 15 — 34 YEARS LATER: FBI STILL ASKING; THE HOUSE IS STILL THERE
export const Today: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yrs = Math.round(interpolate(frame, [0, 26], [0, 34], {extrapolateRight: 'clamp'}));
  const not = cue.w('not');
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="JUNE 1992 → TODAY" at={0} />
      <BigNum text={`${yrs} YEARS`} id="yrs" at={0} x={GM} y={560} size={230} anchor="start" />
      <Chip x={GM} y={610} at={cue.w('FBI')} size={30} bg={RED}>FBI · TIPS STILL WANTED · NOV 2026</Chip>
      <Ground y={1300} />
      <House x={540} y={1310} s={0.95} at={cue.w('house') - 4} porch={1} />
      {frame >= not ? [0, 1, 2].map((i) => <Person key={i} x={360 + i * 180} y={1290} s={0.5} at={not + i * 3} ghost />) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — CTA
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="YOUR THEORY?" text="What happened?" align="center" size={150} />
      <Chip x={360} y={540} at={cue.w('comments')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('springfield/cta/yuba.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -30, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · 5 VANISHED</div>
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
export const SpringfieldThumb: React.FC = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={radial(540, 1100, 380, 0.75)} color={HI} blend={false} step={20} />
    <div style={{position: 'absolute', left: 80, top: 170, fontFamily: F.head, fontSize: 128, lineHeight: 1.06, color: PAPER_T, whiteSpace: 'nowrap'}}>3 WENT TO BED.<br /><span style={{color: HI}}>NONE WERE FOUND.</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1310, height: 610, background: '#1f2846', borderTop: `8px solid ${INK}`}} />
    </div>
    <House x={540} y={1320} s={1.05} night porch={1} at={-30} />
    {[0, 1, 2].map((i) => <Person key={i} x={360 + i * 180} y={1300} s={0.5} at={-30} ghost line={PAPER_T} />)}
    <Stamp text="purses left behind" at={-10} x={540} y={640} rot={-6} size={84} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, background: PAPER_T, padding: '8px 24px'}}>THE SPRINGFIELD THREE · 1992</span>
    </div>
    <Specks night />
  </AbsoluteFill>
);

export {RED, SNOW, Pin};

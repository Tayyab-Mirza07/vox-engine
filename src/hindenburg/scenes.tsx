import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Pin, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'hindenburg/photos/';
const CR = {
  lakehurst: 'The Hindenburg at Lakehurst · U.S. Navy · public domain',
  newyork: 'The Hindenburg over New York · public domain',
  interior: 'Passenger deck of LZ 129 · Nationaal Archief · no known restrictions',
  landing: 'Arriving at Lakehurst, 6 May 1937 · International News Photos · public domain',
  disaster: 'Lakehurst, 6 May 1937 · Sam Shere · public domain',
  burning: 'Lakehurst, 6 May 1937 · Gus Pasquerella · public domain',
  marker: 'Crash-site marker, Lakehurst · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const SKIN = '#c9ced6';
const GROUND = '#9aa77a';
const GM = 80;

/** The airship, side view, plain (no markings): long silver hull, cruciform tail fins, control car.
 * `fire` 0..1 burns it from the tail forward (skin gone → girder skeleton), `flame` shows a small flame on top near the tail,
 * `cells` draws the gas cells inside, `leak` puffs hydrogen out near the tail. */
export const Airship: React.FC<{x: number; y: number; s?: number; at?: number; fire?: number; flame?: number; cells?: boolean; leak?: number; ghost?: boolean; line?: string; tilt?: number}> = ({x, y, s = 1, at = 0, fire = 0, flame = 0, cells = false, leak = 0, ghost = false, line = INK, tilt = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 14) * 4 * (1 - fire);
  const hull = 'M40 150 Q40 82 200 70 L760 70 Q900 80 960 150 Q900 220 760 230 L200 230 Q40 218 40 150 Z';
  const burnX = 960 - fire * 920; // skin is gone to the right of this x
  const flick = (k: number) => 0.7 + 0.3 * Math.sin(frame * 1.3 + k);
  return (
    <svg width={1000 * s} height={300 * s} viewBox="0 0 1000 300" style={{position: 'absolute', left: x - 500 * s, top: y - 150 * s + bob, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${tilt}deg)`, transformOrigin: '50% 50%', overflow: 'visible'}}>
      <defs>
        <clipPath id={`skin${at}`}><rect x={0} y={0} width={Math.max(0, burnX)} height={300} /></clipPath>
      </defs>
      {/* girder skeleton (always there, visible once the skin burns away) */}
      <g fill="none" stroke={ghost ? line : '#5a5f6a'} strokeWidth={ghost ? 5 : 4} strokeDasharray={ghost ? '6 10' : undefined}>
        <path d={hull} />
        {Array.from({length: 15}, (_, i) => {
          const gx = 110 + i * 56;
          const hh = gx < 200 ? 50 + (gx - 40) * 0.35 : gx > 760 ? 80 - (gx - 760) * 0.35 : 80;
          return <line key={i} x1={gx} y1={150 - hh} x2={gx} y2={150 + hh} />;
        })}
        <line x1={60} y1={150} x2={950} y2={150} />
        <line x1={120} y1={110} x2={900} y2={110} />
        <line x1={120} y1={190} x2={900} y2={190} />
      </g>
      {!ghost ? (
        <g clipPath={`url(#skin${at})`}>
          <path d={hull} fill={SKIN} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M80 120 Q300 96 860 108" fill="none" stroke="#e6e9ee" strokeWidth={10} strokeLinecap="round" />
          {cells ? Array.from({length: 8}, (_, i) => <rect key={i} x={170 + i * 92} y={98} width={84} height={104} rx={30} fill="#dfe7d0" stroke={INK} strokeWidth={4} opacity={0.9} />) : null}
          {/* tail fins */}
          <path d="M800 80 L870 20 L930 20 L905 110 Z" fill={SKIN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M800 220 L870 280 L930 280 L905 190 Z" fill={SKIN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M830 150 L960 140 L960 160 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
          {/* control car + engine cars */}
          <path d="M210 228 Q215 252 250 254 L300 254 Q318 250 318 230 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
          {[420, 620].map((ex) => <ellipse key={ex} cx={ex} cy={238} rx={28} ry={12} fill={SKIN} stroke={INK} strokeWidth={5} />)}
        </g>
      ) : null}
      {/* fire front */}
      {fire > 0 && fire < 1 ? (
        <g>
          {Array.from({length: 7}, (_, k) => (
            <path key={k} d={`M${burnX - 10} ${70 + k * 26} q${40 * flick(k)} ${-30 * flick(k + 2)} ${10} ${-70 * flick(k + 4)} q${30} ${40} ${20} ${70}`} fill={k % 2 ? '#ff8a3a' : '#ffd24a'} stroke={RED} strokeWidth={4} opacity={0.95} />
          ))}
        </g>
      ) : null}
      {flame > 0 ? (
        <path d={`M840 ${78 - 6 * flame} q${10} ${-40 * flame * flick(1)} ${18} ${-60 * flame} q${10} ${30 * flame} ${16} ${60 * flame} Z`} fill="#ffb02e" stroke={RED} strokeWidth={4} />
      ) : null}
      {leak > 0 ? [0, 1, 2, 3].map((k) => {
        const t = ((frame / 30 + k / 4) % 1) * leak;
        return <circle key={k} cx={800 - k * 18} cy={80 - t * 120} r={14 + t * 22} fill="#e8f0d8" stroke={INK} strokeWidth={3} opacity={(1 - t) * 0.9} />;
      }) : null}
    </svg>
  );
};

/** Storm clouds with occasional lightning. */
const Storm: React.FC<{y: number; at?: number}> = ({y, at = 0}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const flash = (frame - at) % 70 < 3;
  return (
    <>
      {flash ? <AbsoluteFill style={{background: '#ffffff', opacity: 0.18}} /> : null}
      {Array.from({length: 6}, (_, i) => {
        const w = 300 + (i % 3) * 80;
        const x = ((i * 260 - frame * 0.8) % 1500 + 1500) % 1500 - 300;
        return <div key={i} style={{position: 'absolute', left: x, top: y + (i % 2) * 90, width: w, height: w * 0.34, borderRadius: 999, background: '#2a3458', border: '6px solid #3a4875'}} />;
      })}
      {flash ? (
        <svg width={1080} height={900} style={{position: 'absolute', left: 0, top: y + 60}}>
          <path d="M760 0 L720 120 L760 120 L700 260" fill="none" stroke={HI} strokeWidth={9} strokeLinejoin="round" />
        </svg>
      ) : null}
    </>
  );
};

/** Flat ground strip with the mooring mast. */
const Field: React.FC<{y: number; night?: boolean; mast?: boolean}> = ({y, night = false, mast = true}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: y, bottom: 0, background: night ? '#1d2a2a' : GROUND, borderTop: `8px solid ${INK}`}} />
    {mast ? (
      <svg width={140} height={260} style={{position: 'absolute', left: 110, top: y - 252}}>
        <path d="M70 10 L30 250 M70 10 L110 250 M45 160 H95 M55 90 H85" stroke={night ? '#8a95b8' : INK} strokeWidth={8} fill="none" />
      </svg>
    ) : null}
  </>
);

/** Quote card, typed letter by letter. */
const Quote: React.FC<{head: string; text: string; at: number; y?: number; size?: number; cps?: number; right?: string}> = ({head, text, at, y = 640, size = 70, cps = 1.2, right}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at - 3) * cps));
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{display: 'flex', justifyContent: 'space-between', background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>
        <span>{head}</span>
        {right ? <span style={{color: HI}}>{right}</span> : null}
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: INK, padding: '26px 30px 34px', minHeight: size * 2.3}}>
        “{text.slice(0, Math.max(0, n))}{n >= text.length ? '”' : ''}
      </div>
    </Card>
  );
};

/** Horizontal length bar with label. */
const Bar: React.FC<{label: string; ft: number; at: number; y: number; color: string; max?: number}> = ({label, ft, at, y, color, max = 900}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const w = 900 * (ft / max) * p(frame, at, 18);
  return (
    <div style={{position: 'absolute', left: GM, top: y}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: INK, letterSpacing: 2, marginBottom: 8}}>{label}</div>
      <div style={{width: w, height: 64, background: color, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`}} />
    </div>
  );
};

// 0 — HOOK: 7:25 PM · giant airship about to land · ~30 seconds later: a skeleton, on camera
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const th = cue.w('thirty');
  const fire = p(frame, th, 45, (n) => n);
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="MAY 6, 1937 · LAKEHURST, NEW JERSEY" at={0} color={HI} />
      <Head text="7:25 PM" at={0} x={GM} y={318} size={190} color={PAPER_T} shadow="none" />
      <Airship x={540} y={850} s={1} at={cue.w('giant')} fire={fire} />
      <Field y={1120} night />
      {frame >= cue.w('jumbo') && frame < th ? <Chip x={GM} y={1180} at={cue.w('jumbo')} size={32} bg={OVER}>LONGER THAN 3 JUMBO JETS</Chip> : null}
      {frame >= th ? <Chip x={GM} y={1180} at={th} size={36} bg={RED}>≈ 30 SECONDS</Chip> : null}
      {frame >= cue.w('cameras') ? <Chip x={600} y={1180} at={cue.w('cameras')} size={32} bg={INK}>● FILMED</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE: THE HINDENBURG · FINAL HOURS
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="THE HINDENBURG · MAY 1937" text="Final hours" at={2} size={160} color={RED} shadow="none" />
    <Exhibit src={`${PH}lakehurst.jpg`} label="LZ 129 HINDENBURG" credit={CR.lakehurst} at={4} x={GM} y={600} w={920} h={620} rot={0} />
    <Specks />
  </AbsoluteFill>
);

// 2 — LARGEST AIRCRAFT EVER · 800 FT · ALMOST THE TITANIC · LUXURY HOTEL IN THE SKY
export const Size: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const lux = cue.w('luxury');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="MAY 1937" text={frame < lux ? 'Biggest ever' : 'Hotel in the sky'} at={frame < lux ? 2 : lux} size={frame < lux ? 160 : 136} />
      <Bar label="HINDENBURG · 804 FT" ft={804} at={cue.w('Eight')} y={640} color={SKIN} />
      <Bar label="TITANIC · 882 FT" ft={882} at={cue.w('Titanic')} y={820} color="#8fb2c6" />
      <Bar label="BOEING 747 · 231 FT" ft={231} at={cue.w('Titanic') + 10} y={1000} color={HI} />
      <Airship x={540} y={1230} s={0.62} at={4} />
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — CABINS · DINING ROOM · LOUNGE · SMOKING ROOM · 7 MILLION CU FT OF HYDROGEN
export const Luxury: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const h = cue.w('held');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < h ? (
        <>
          <Title kicker="ON BOARD" text="First class" at={2} size={160} />
          <Exhibit src={`${PH}interior.jpg`} label="PASSENGER DECK" credit={CR.interior} at={4} x={GM} y={600} w={920} h={560} rot={0} />
          {frame >= cue.w('smoking') ? <Chip x={GM + 20} y={1250} at={cue.w('smoking')} size={36} bg={RED}>EVEN A SMOKING ROOM</Chip> : null}
        </>
      ) : (
        <>
          <Title kicker="HELD UP BY" text="Hydrogen" at={h} size={170} color={RED} />
          <BigNum text="7,000,000" id="h2" at={h + 4} x={540} y={900} size={200} />
          <Head text="cubic feet" at={h + 8} x={0} width={1080} y={940} size={90} align="center" shadow="none" />
          <Airship x={540} y={1180} s={0.62} at={h} cells />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

/** Gas card. */
const Gas: React.FC<{sym: string; name: string; note: string; at: number; x: number; bad?: boolean}> = ({sym, name, note, at, x, bad}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <Card x={x} y={640} w={430} h={460} at={at} bg={bad ? '#ffe2d6' : '#e3f0f6'} pad={24}>
      <div style={{fontFamily: F.head, fontSize: 200, lineHeight: 1, color: bad ? RED : OVER}}>{sym}</div>
      <div style={{fontFamily: F.head, fontSize: 64, color: INK, marginTop: 10}}>{name}</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, color: INK, marginTop: 14, letterSpacing: 1}}>{note}</div>
    </Card>
  );
};

// 4 — HYDROGEN BURNS · HELIUM IS SAFE, BUT THE US WON'T SELL IT TO GERMANY
export const Gases: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ns = cue.w('sell');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE CHOICE" text="Hydrogen burns" at={2} size={124} />
      <Gas sym="H₂" name="HYDROGEN" note="LIGHT · CHEAP · FLAMMABLE" at={2} x={GM} bad />
      <Gas sym="He" name="HELIUM" note="SAFE · DOES NOT BURN" at={cue.w('helium')} x={570} />
      {frame >= ns ? <Stamp text="not for sale" at={ns} x={785} y={1190} rot={-6} size={66} sub="US EXPORT BAN" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — MAY 3: FRANKFURT → LAKEHURST, NJ (US EAST COAST) · 97 ABOARD
export const Departure: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n = cue.w('Ninety');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="MAY 3, 1937 · ACROSS THE ATLANTIC" text="To America" at={2} size={160} />
      <Card x={GM} y={600} w={920} h={560} at={2} bg="#bcd3df" pad={0}>
        <svg width={906} height={546} viewBox="0 0 906 546">
          <path d="M0 60 Q90 90 140 180 Q170 260 120 340 Q80 420 120 546 H0 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <path d="M906 40 Q800 80 780 160 Q760 220 800 260 Q770 320 820 380 L906 400 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <path d="M700 60 Q730 40 760 70 Q740 110 700 100 Z" fill="#cfd8b6" stroke={INK} strokeWidth={5} />
        </svg>
        <Route pts={[[810, 230], [600, 150], [380, 140], [150, 230]]} at={cue.w('leaves')} dur={50} color={RED} width={9} />
        <Pin x={810} y={230} label="FRANKFURT" at={cue.w('Frankfurt')} color={INK} below />
        <Pin x={150} y={230} label="LAKEHURST, NJ" at={cue.w('Lakehurst')} below />
      </Card>
      {frame >= n ? <Chip x={GM + 20} y={1220} at={n} size={40} bg={RED}>97 PEOPLE ABOARD</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — HEADWINDS · DUE MORNING OF MAY 6 · AFTERNOON: OVER MANHATTAN
export const Late: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const man = cue.w('Manhattan');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < cue.w('afternoon') ? (
        <>
          <Title kicker="HEADWINDS" text="Running late" at={2} size={150} />
          <Card x={290} y={640} w={500} h={460} at={cue.w('due')} bg="#fffaf0" pad={0}>
            <div style={{background: RED, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: PAPER_T}}>DUE · MAY 6</div>
            <div style={{fontFamily: F.head, fontSize: 200, textAlign: 'center', color: INK, lineHeight: 1.5}}>6 AM</div>
          </Card>
        </>
      ) : (
        <>
          <Title kicker="THAT AFTERNOON" text="Over Manhattan" at={cue.w('afternoon')} size={122} />
          <Exhibit src={`${PH}newyork.jpg`} label="OVER NEW YORK" credit={CR.newyork} at={man} x={GM} y={600} w={920} h={600} rot={0} pos="50% 8%" />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — THUNDERSTORMS OVER LAKEHURST · CIRCLING FOR HOURS · "REMEMBER THOSE STORMS"
export const Storms: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const c = cue.w('circles');
  const ang = Math.max(0, frame - c) / 40;
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="OVER LAKEHURST" text="Thunderstorms" at={2} size={150} color={PAPER_T} kc={HI} shadow="none" />
      <Storm y={560} at={cue.w('thunderstorms')} />
      <Airship x={540 + Math.sin(ang) * 120} y={900} s={0.7} at={4} />
      <Field y={1120} night />
      <Chip x={GM} y={1180} at={cue.w('Remember')} size={36} bg={RED}>REMEMBER THE STORMS</Chip>
      <Specks night />
    </AbsoluteFill>
  );
};

// 8 — JUST AFTER 7 PM · FAST, SHARP TURN · 7:21 ROPES DROP
export const Approach: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ropes = cue.w('ropes');
  const turn = cue.w('sharp');
  const drop = p(frame, ropes, 20);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < ropes ? 'JUST AFTER 7 PM' : '7:21 PM'} text={frame < ropes ? 'Coming in' : 'Ropes down'} at={frame < ropes ? 2 : ropes} size={160} />
      <Airship x={600} y={820} s={0.85} at={4} tilt={frame >= turn && frame < ropes ? -4 * Math.sin(p(frame, turn, 30) * Math.PI) : 0} />
      {frame >= ropes ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M330 890 Q320 ${890 + 120 * drop} 300 ${890 + 230 * drop}`} stroke="#7a5c3a" strokeWidth={7} fill="none" />
          <path d={`M370 890 Q380 ${890 + 120 * drop} 400 ${890 + 230 * drop}`} stroke="#7a5c3a" strokeWidth={7} fill="none" />
        </svg>
      ) : null}
      <Field y={1120} />
      {frame >= turn && frame < ropes ? <Chip x={GM} y={1180} at={turn} size={34} bg={INK}>FAST · SHARP TURN</Chip> : null}
      {frame >= ropes ? <Chip x={GM} y={1180} at={ropes} size={34} bg={RED}>LANDING ROPES DROP · 7:21</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — 4 MINUTES LATER (7:25): A SMALL FLAME NEAR THE TAIL
export const Flame: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fl = cue.w('flame');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Title kicker="FOUR MINUTES LATER" text="7:25 PM" at={2} size={180} color={PAPER_T} kc={HI} shadow="none" />
      <Airship x={540} y={860} s={0.95} at={-20} flame={p(frame, fl, 16)} />
      <Field y={1120} night />
      {frame >= fl ? (
        <div style={{position: 'absolute', left: 760, top: 640, width: 120, height: 120, borderRadius: 60, border: `7px solid ${HI}`, transform: `scale(${1 + 0.06 * Math.sin(frame / 4)})`}} />
      ) : null}
      <Chip x={GM} y={1180} at={fl} size={34} bg={RED}>A SMALL FLAME NEAR THE TAIL</Chip>
      <Specks night />
    </AbsoluteFill>
  );
};

// 10 — HYDROGEN ERUPTS · TAIL DROPS · DOWN IN ABOUT HALF A MINUTE (real photo, no slow motion)
export const Fire: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const half = cue.w('half');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="7:25 PM" text="In seconds" at={2} size={170} color={PAPER_T} kc={HI} shadow="none" />
      <Exhibit src={`${PH}disaster.jpg`} label="LAKEHURST · MAY 6, 1937" credit={CR.disaster} at={4} x={GM} y={600} w={920} h={600} rot={0} />
      {frame >= half ? <Chip x={GM + 20} y={1260} at={half} size={38} bg={RED}>≈ 30 SECONDS · TAIL TO NOSE</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 11 — A RADIO REPORTER IS RECORDING: "IT'S BURST INTO FLAMES! … OH, THE HUMANITY!"
export const Humanity: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const b = cue.w('burst');
  const hu = cue.w('humanity');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Title kicker="ON THE GROUND · RECORDING" text="The reporter" at={2} size={150} color={PAPER_T} kc={HI} shadow="none" />
      {frame < b ? (
        <svg width={300} height={420} viewBox="0 0 300 420" style={{position: 'absolute', left: 390, top: 640}}>
          <rect x={90} y={20} width={120} height={200} rx={60} fill="#8a95b8" stroke={PAPER_T} strokeWidth={8} />
          {[70, 110, 150, 190].map((yy) => <line key={yy} x1={100} y1={yy} x2={200} y2={yy} stroke={PAPER_T} strokeWidth={5} />)}
          <path d="M150 220 V340 M80 400 H220 M150 340 L90 400 M150 340 L210 400" stroke={PAPER_T} strokeWidth={9} fill="none" />
        </svg>
      ) : (
        <Quote head="RADIO RECORDING · LAKEHURST" right="MAY 6, 1937" text={frame < hu ? "It's burst into flames!" : 'Oh, the humanity!'} at={frame < hu ? b : hu} y={640} size={84} cps={1.6} />
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

/** 97 dots: the first `alive` drawn as survivors, the rest as hollow rings. */
const Dots: React.FC<{at: number; alive: number; show: number}> = ({at, alive, show}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: GM + 10, top: 640, width: 900, display: 'flex', flexWrap: 'wrap', gap: 12}}>
      {Array.from({length: 97}, (_, i) => {
        const on = frame - at > i * 0.4;
        const lit = i < alive && frame >= show;
        return <div key={i} style={{width: 50, height: 50, borderRadius: 25, background: lit ? HI : 'transparent', border: `6px solid ${lit ? INK : '#9aa0ad'}`, opacity: on ? 1 : 0}} />;
      })}
    </div>
  );
};

// 12 — 62 OF 97 SURVIVE · 36 DIE, ONE ON THE GROUND (counts only)
export const Survivors: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const s = cue.w('sixty');
  const d = cue.w('Thirty');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="OF 97 PEOPLE ABOARD" text={frame < d ? '62 survive' : '36 died'} at={frame < d ? s : d} size={170} color={frame < d ? INK : RED} />
      <Dots at={2} alive={62} show={s} />
      {frame >= d ? <Chip x={GM} y={1260} at={d} size={32} bg={INK}>13 PASSENGERS · 22 CREW · 1 ON THE GROUND</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** Theory card with a verdict stamp. */
const TheoryCard: React.FC<{n: string; t: string; sub: string; at: number}> = ({n, t, sub, at}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <Card x={GM} y={640} w={920} h={420} at={at} bg="#fffaf0" pad={34}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: RED}}>{n}</div>
      <div style={{fontFamily: F.head, fontSize: 150, color: INK, lineHeight: 1.05, marginTop: 6}}>{t}</div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: INK, marginTop: 16}}>{sub}</div>
    </Card>
  );
};

// 13 — SO WHAT LIT THE FIRE? THEORY: SABOTAGE · BOTH INVESTIGATIONS: NO PROOF
export const Sabotage: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const np = cue.w('proof');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SO WHAT LIT THE FIRE?" text="Theory 1" at={2} size={160} />
      <TheoryCard n="FOR YEARS, MANY BELIEVED" t="A BOMB?" sub="Sabotage, hidden on board" at={cue.w('sabotage')} />
      {frame >= np ? <Stamp text="no proof" at={np} x={540} y={1190} rot={-6} size={90} sub="US + GERMAN INQUIRIES" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — 1997: THE PAINT ON ITS SKIN ("ROCKET FUEL") · MOST EXPERTS DISAGREE
export const Paint: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dis = cue.w('disagree');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="1997 · A NEW IDEA" text="Theory 2" at={2} size={160} />
      <TheoryCard n="A FORMER NASA ENGINEER" t="THE PAINT?" sub="“It burned like rocket fuel”" at={cue.w('paint')} />
      {frame >= dis ? <Stamp text="most experts disagree" at={dis} x={540} y={1190} rot={-5} size={64} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — MOST ACCEPTED: SHARP TURN → SNAPPED WIRE → TORN GAS CELL → HYDROGEN LEAKS NEAR THE TAIL
export const Leak: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const lk = cue.w('leaked');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE MOST ACCEPTED ANSWER" text="A leak" at={2} size={170} />
      <Airship x={540} y={880} s={1} at={4} cells leak={frame >= lk ? p(frame, lk, 30) : 0} />
      {frame >= cue.w('wire') ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M860 770 L890 820 M905 790 L880 840" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      ) : null}
      <Chip x={GM} y={1120} at={cue.w('wire')} size={32} bg={INK}>SNAPPED WIRE → TORN GAS CELL</Chip>
      {frame >= lk ? <Chip x={GM} y={1210} at={lk} size={34} bg={RED}>HYDROGEN LEAKS NEAR THE TAIL</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — STORM-CHARGED AIR · WET ROPES TOUCH GROUND · A SPARK · THE STORMS LIT THE MATCH
export const Spark: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sp = cue.w('spark');
  const lit = cue.w('match');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="THE SPARK" text={frame < lit ? 'Static' : 'The storms lit it'} at={frame < lit ? 2 : lit} size={frame < lit ? 170 : 130} color={PAPER_T} kc={HI} shadow="none" />
      <Storm y={560} at={0} />
      <Airship x={600} y={880} s={0.9} at={-20} leak={0.8} flame={frame >= sp ? p(frame, sp, 12) : 0} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M360 950 Q350 1040 330 1120 M400 950 Q410 1040 430 1120" stroke="#9aa0ad" strokeWidth={7} fill="none" />
        {frame >= sp && frame < sp + 30 && Math.floor(frame / 2) % 2 === 0 ? <path d="M880 720 L850 770 L885 770 L845 830" stroke={HI} strokeWidth={9} fill="none" strokeLinejoin="round" /> : null}
      </svg>
      <Field y={1120} night />
      <Chip x={GM} y={1180} at={cue.w('ropes')} size={32} bg={OVER}>WET ROPES = A PATH TO THE GROUND</Chip>
      <Specks night />
    </AbsoluteFill>
  );
};

// 17 — END OF THE GIANT AIRSHIPS · LAST SURVIVOR: 8 THAT NIGHT, DIED 2019
export const Legacy: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ls = cue.w('survivor');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="HALF A MINUTE" text="End of an era" at={2} size={150} />
      <Exhibit src={`${PH}marker.jpg`} label="CRASH SITE · LAKEHURST" credit={CR.marker} at={4} x={GM} y={600} w={920} h={560} rot={0} />
      {frame >= ls ? <Chip x={GM + 20} y={1250} at={ls} size={34} bg={RED}>LAST SURVIVOR: AGE 8 IN 1937 · DIED 2019</Chip> : null}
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
      <Title kicker="WOULD YOU HAVE BOARDED?" text="Tell me below" align="center" size={140} />
      <Chip x={360} y={540} at={cue.w('comments')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('hindenburg/cta/earhart.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -50, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · ALSO 1937</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Person, Pin, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'lockerbie/photos/';
const OGL = 'Contains public sector information licensed under the Open Government Licence · AAIB';
const CR = {
  maid: 'N739PA in 1987 · Ted Quackenbush · GFDL 1.2',
  crash: 'Lockerbie, 21 Dec 1988 · AAIB · OGL v2.0',
  container: 'Baggage container AVE 4041, rebuilt · AAIB · OGL v2.0',
  recon: 'The rebuilt fuselage · AAIB · OGL v2.0',
  town: 'Lockerbie from above · StaraBlazkova · public domain',
  megrahi: 'FBI photo · public domain',
  cairn: 'Lockerbie cairn, Arlington · Arlington National Cemetery · public domain',
};
void OGL;
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const SKIN = '#e4e8ee';
const PANAM = '#3b6fb6';
const GM = 80;

/** Jumbo jet, side view (nose left), plain livery stripe. `split` 0..1 breaks the nose section away,
 * `hold` highlights the forward cargo hold, `flash` draws a blast flash at the hold. */
export const Jet: React.FC<{x: number; y: number; s?: number; at?: number; split?: number; hold?: number; flash?: number; climb?: number; night?: boolean}> = ({x, y, s = 1, at = 0, split = 0, hold = 0, flash = 0, climb = 0, night = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 16) * 3 * (1 - split);
  const line = INK;
  const body = 'M300 100 L880 100 Q930 100 950 120 L975 160 Q960 196 900 198 L300 202 Z';
  const nose = 'M300 100 L300 202 L120 200 Q70 196 52 168 Q40 140 80 122 Q130 96 190 94 Q230 66 300 64 Z';
  const nx = -70 * split;
  const ny = 120 * split * split;
  const nr = -28 * split;
  return (
    <svg width={1000 * s} height={320 * s} viewBox="0 0 1000 320" style={{position: 'absolute', left: x - 500 * s, top: y - 160 * s + bob, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${-climb}deg)`, transformOrigin: '50% 50%', overflow: 'visible'}}>
      {/* rear section */}
      <g transform={`rotate(${6 * split} 600 150)`}>
        <path d="M840 100 L905 18 L960 18 L945 104 Z" fill={SKIN} stroke={line} strokeWidth={7} strokeLinejoin="round" />
        <path d="M430 175 L640 260 L715 260 L560 170 Z" fill="#b9c2cf" stroke={line} strokeWidth={7} strokeLinejoin="round" />
        <path d={body} fill={SKIN} stroke={line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M300 150 L930 150" stroke={PANAM} strokeWidth={10} />
        {Array.from({length: 22}, (_, i) => <circle key={i} cx={330 + i * 25} cy={128} r={5} fill={night ? HI : INK} opacity={night ? 0.9 : 0.6} />)}
        {[520, 610].map((ex, k) => <rect key={ex} x={ex - 40} y={208 + k * 22} width={80} height={30} rx={14} fill="#b9c2cf" stroke={line} strokeWidth={6} />)}
        {split > 0 ? <path d="M300 100 L312 120 L298 140 L314 162 L300 182 L310 202" fill="none" stroke={line} strokeWidth={6} /> : null}
      </g>
      {/* nose section */}
      <g transform={`translate(${nx} ${ny}) rotate(${nr} 300 150)`}>
        <path d={nose} fill={SKIN} stroke={line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M60 150 L300 150" stroke={PANAM} strokeWidth={10} />
        <path d="M96 128 L132 116 L140 128 Z" fill={night ? HI : INK} />
        {Array.from({length: 5}, (_, i) => <circle key={i} cx={180 + i * 25} cy={128} r={5} fill={night ? HI : INK} opacity={night ? 0.9 : 0.6} />)}
        {Array.from({length: 3}, (_, i) => <circle key={i} cx={215 + i * 25} cy={84} r={4} fill={night ? HI : INK} opacity={night ? 0.9 : 0.6} />)}
        {hold > 0 ? <rect x={200} y={162} width={92} height={32} rx={4} fill={HI} stroke={RED} strokeWidth={6} opacity={hold} /> : null}
        {split > 0 ? <path d="M300 100 L288 120 L302 140 L286 162 L300 182 L290 202" fill="none" stroke={line} strokeWidth={6} /> : null}
      </g>
      {flash > 0 ? (
        <g opacity={flash}>
          <circle cx={250} cy={180} r={30 + 50 * flash} fill={HI} stroke={RED} strokeWidth={8} />
          {Array.from({length: 8}, (_, k) => {
            const a = (k / 8) * Math.PI * 2;
            return <line key={k} x1={250 + Math.cos(a) * 60} y1={180 + Math.sin(a) * 60} x2={250 + Math.cos(a) * (90 + 40 * flash)} y2={180 + Math.sin(a) * (90 + 40 * flash)} stroke={RED} strokeWidth={8} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      {split > 0.15 ? Array.from({length: 9}, (_, k) => (
        <rect key={k} x={290 + (k % 3) * 14 - 30 * split} y={150 + k * 6 + 160 * split * (0.5 + (k % 4) / 4)} width={10 + (k % 3) * 4} height={8} fill={INK} transform={`rotate(${k * 37 + frame * 3} ${300} ${160})`} opacity={1 - split * 0.4} />
      )) : null}
    </svg>
  );
};

/** Brown suitcase; `open` 0..1 lifts the lid to show a radio-cassette player inside. */
const Suitcase: React.FC<{x: number; y: number; s?: number; at?: number; open?: number}> = ({x, y, s = 1, at = 0, open = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={600 * s} height={460 * s} viewBox="0 0 600 460" style={{position: 'absolute', left: x - 300 * s, top: y - 460 * s, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
      <rect x={60} y={200} width={480} height={250} rx={26} fill="#8a5a34" stroke={INK} strokeWidth={9} />
      {open > 0 ? (
        <g>
          <rect x={86} y={222} width={428} height={204} rx={14} fill="#d9c7a6" stroke={INK} strokeWidth={5} />
          <g transform={`translate(0 ${(1 - open) * 30})`} opacity={open}>
            <Radio x={300} y={330} s={0.5} />
          </g>
        </g>
      ) : (
        <>
          <rect x={240} y={160} width={120} height={50} rx={18} fill="none" stroke={INK} strokeWidth={12} />
          <line x1={60} y1={290} x2={540} y2={290} stroke={INK} strokeWidth={5} opacity={0.5} />
          <rect x={150} y={270} width={34} height={40} rx={4} fill={HI} stroke={INK} strokeWidth={5} />
          <rect x={416} y={270} width={34} height={40} rx={4} fill={HI} stroke={INK} strokeWidth={5} />
        </>
      )}
      {open > 0 ? <path d={`M60 ${210} L540 ${210} L${540 - 30 * open} ${210 - 220 * open} L${60 + 30 * open} ${210 - 220 * open} Z`} fill="#7a4e2c" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null}
    </svg>
  );
};

/** Radio-cassette player (drawn in its own coordinates, centered at x,y). */
const Radio: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 -170 Q-170 -230 -110 -230 L110 -230 Q170 -230 170 -170" fill="none" stroke={INK} strokeWidth={14} />
    <rect x={-300} y={-170} width={600} height={320} rx={24} fill="#3a3f4c" stroke={INK} strokeWidth={10} />
    <circle cx={-180} cy={10} r={92} fill="#20242e" stroke="#9aa0ad" strokeWidth={8} />
    <circle cx={180} cy={10} r={92} fill="#20242e" stroke="#9aa0ad" strokeWidth={8} />
    <circle cx={-180} cy={10} r={30} fill="#9aa0ad" />
    <circle cx={180} cy={10} r={30} fill="#9aa0ad" />
    <rect x={-70} y={-50} width={140} height={90} rx={8} fill="#cfd6e0" stroke={INK} strokeWidth={6} />
    <circle cx={-30} cy={-5} r={16} fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={30} cy={-5} r={16} fill="none" stroke={INK} strokeWidth={6} />
    {[-60, -25, 10, 45].map((bx) => <rect key={bx} x={bx} y={70} width={26} height={20} fill="#9aa0ad" stroke={INK} strokeWidth={3} />)}
    {open > 0 ? (
      <g opacity={open}>
        <rect x={-290} y={-160} width={580} height={300} rx={18} fill="#fffaf0" stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
        <rect x={-250} y={-110} width={300} height={170} rx={10} fill="#f0e2b6" stroke={INK} strokeWidth={6} />
        <rect x={90} y={-90} width={150} height={110} rx={8} fill="#5d9a5a" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((k) => <line key={k} x1={100} y1={-60 + k * 30} x2={230} y2={-60 + k * 30} stroke="#d7e8c8" strokeWidth={5} />)}
        <text x={-100} y={-10} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} fill={INK}>EXPLOSIVE</text>
        <text x={165} y={60} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} fill={INK}>TIMER</text>
      </g>
    ) : null}
  </g>
);

/** Typed radio card. */
const RadioCard: React.FC<{head: string; text: string; at: number; y?: number; size?: number; cps?: number}> = ({head, text, at, y = 640, size = 64, cps = 1.1}) => {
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

/** Rolling hills strip. */
const Hills: React.FC<{y: number; night?: boolean; color?: string}> = ({y, night = false, color}) => (
  <svg width={1080} height={1920 - y + 200} style={{position: 'absolute', left: 0, top: y - 200}}>
    <path d="M0 160 Q180 40 380 130 Q560 210 760 100 Q920 20 1080 110 L1080 2000 L0 2000 Z" fill={night ? '#1f2c3a' : '#a9b98a'} stroke={INK} strokeWidth={8} opacity={0.7} />
    <path d="M0 240 Q240 150 480 230 Q700 300 1080 200 L1080 2000 L0 2000 Z" fill={color ?? (night ? '#26364a' : '#8fa36f')} stroke={INK} strokeWidth={8} />
  </svg>
);

// 0 — HOOK: 21 Dec 1988 · six miles above Scotland · 38 min after take-off · a bomb in a radio-cassette player
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const b = cue.w('bomb');
  const tear = cue.w('tears');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="DECEMBER 21, 1988 · OVER SCOTLAND" at={0} color={HI} />
      <Head text={frame < b ? '31,000 FT' : 'A BOMB'} at={frame < b ? 0 : b} x={GM} y={318} size={190} color={frame < b ? PAPER_T : RED} shadow="none" />
      <Jet x={540} y={880} s={0.98} at={0} night split={frame >= tear ? p(frame, tear, 40, (n) => n) : 0} flash={frame >= tear ? Math.max(0, 1 - (frame - tear) / 14) : 0} />
      {frame >= cue.w('Thirty') && frame < b ? <Chip x={GM} y={1180} at={cue.w('Thirty')} size={36} bg={OVER}>38 MINUTES AFTER TAKEOFF</Chip> : null}
      {frame >= b ? <Chip x={GM} y={1180} at={b} size={36} bg={RED}>HIDDEN IN A RADIO-CASSETTE PLAYER</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE: the final hours of Pan Am Flight 103
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="PAN AM FLIGHT 103 · 1988" text="Final hours" at={2} size={160} color={RED} shadow="none" />
    <Exhibit src={`${PH}maid.jpg`} label="CLIPPER MAID OF THE SEAS" credit={CR.maid} at={4} x={GM} y={600} w={920} h={600} rot={0} />
    <Specks />
  </AbsoluteFill>
);

// 2 — HEATHROW: 243 passengers board a 747 to New York · students, families, holiday travelers
export const Boarding: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const st = cue.w('Students');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LONDON HEATHROW · BOUND FOR NEW YORK" text="Boarding" at={2} size={160} />
      <BigNum text="243" id="pax" at={cue.w('243')} x={540} y={980} size={380} />
      <Head text="passengers" at={cue.w('243') + 6} x={0} width={1080} y={1010} size={84} align="center" shadow="none" />
      {frame >= st ? <Chip x={GM} y={1180} at={st} size={32} bg={INK}>STUDENTS</Chip> : null}
      {frame >= cue.w('Families') ? <Chip x={330} y={1180} at={cue.w('Families')} size={32} bg={OVER}>FAMILIES</Chip> : null}
      {frame >= cue.w('Holiday') ? <Chip x={580} y={1180} at={cue.w('Holiday')} size={32} bg={RED}>HOLIDAY TRAVELERS</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — 6:25 PM take-off · in the forward cargo hold, a brown suitcase
export const Takeoff: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fw = cue.w('forward');
  const sc = cue.w('suitcase');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="LONDON · 21 DEC 1988" text="6:25 PM" at={2} size={180} color={PAPER_T} kc={HI} shadow="none" />
      {frame < sc ? (
        <>
          <Jet x={540 - 40 + p(frame, 0, 120) * 80} y={940 - p(frame, 0, 120) * 80} s={0.95} at={4} night climb={8} hold={frame >= fw ? p(frame, fw, 10) : 0} />
          {frame >= fw ? <Chip x={GM} y={1180} at={fw} size={34} bg={HI} fg={INK}>FORWARD CARGO HOLD</Chip> : null}
        </>
      ) : (
        <>
          <Exhibit src={`${PH}container.jpg`} label="ITS BAGGAGE CONTAINER, REBUILT" credit={CR.container} at={sc} x={GM} y={600} w={920} h={560} rot={0} />
          <Chip x={GM + 20} y={1250} at={sc + 6} size={34} bg={RED}>INSIDE: A BROWN SUITCASE</Chip>
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 4 — inside: a radio-cassette player · inside that: plastic explosive and a timer
export const Bomb: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const r = cue.w('radio');
  const ins = cue.w('that');
  const t = cue.w('timer');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AMONG THE CLOTHES" text={frame < ins ? 'A radio' : 'The bomb'} at={frame < ins ? 2 : ins} size={170} color={frame < ins ? INK : RED} />
      {frame < r ? <Suitcase x={540} y={1180} s={1.2} at={4} open={0} /> : (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(0 ${(1 - p(frame, r, 10)) * 60})`}>
            <Radio x={540} y={930} s={1.35} open={frame >= ins ? p(frame, ins, 10) : 0} />
          </g>
        </svg>
      )}
      {frame >= cue.w('plastic') ? <Chip x={GM} y={1200} at={cue.w('plastic')} size={34} bg={HI} fg={INK}>PLASTIC EXPLOSIVE</Chip> : null}
      {frame >= t ? <Chip x={600} y={1200} at={t} size={34} bg={INK}>+ A TIMER</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — just after 7 PM · 31,000 ft · ATC radios the ocean clearance · the pilots never answer
export const Clearance: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const air = cue.w('Air');
  const nv = cue.w('never');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="JUST AFTER 7 PM · OVER SCOTLAND" text="31,000 ft" at={2} size={170} color={PAPER_T} kc={HI} shadow="none" />
      {frame < air ? <Jet x={540} y={900} s={0.98} at={4} night /> : <RadioCard head="AIR TRAFFIC CONTROL → CLIPPER 103" text="CLEARED TO CROSS THE ATLANTIC…" at={air} y={640} size={66} />}
      {frame >= nv ? <Stamp text="no reply" at={nv} x={540} y={1120} rot={-6} size={110} /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 6 — 7:02:50 · the bomb goes off · a hole in the cargo hold · the nose breaks away
export const Blast: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const go = cue.w('goes');
  const nose = cue.w('nose');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="21 DEC 1988" text="7:02:50 PM" at={2} size={170} color={PAPER_T} kc={HI} shadow="none" />
      <Jet x={540} y={900} s={0.98} at={4} night flash={frame >= go ? Math.max(0, 1 - (frame - go) / 20) : 0} hold={frame >= go ? 1 : 0} split={frame >= nose ? p(frame, nose, 40, (n) => n) : 0} />
      {frame >= cue.w('hole') && frame < nose ? <Chip x={GM} y={1180} at={cue.w('hole')} size={34} bg={RED}>A HOLE IN THE CARGO HOLD</Chip> : null}
      {frame >= nose ? <Chip x={GM} y={1250} at={nose} size={34} bg={INK}>SECONDS LATER: THE NOSE BREAKS AWAY</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 7 — wreckage on the town of Lockerbie · a wing full of fuel hits Sherwood Crescent
export const Town: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wing = cue.w('wing');
  const sh = cue.w('Sherwood');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="A SMALL TOWN IN SOUTHERN SCOTLAND" text="Lockerbie" at={2} size={170} />
      {frame < wing ? (
        <Exhibit src={`${PH}crash.jpg`} label="THE NOSE · NEAR LOCKERBIE" credit={CR.crash} at={4} x={GM} y={600} w={920} h={560} rot={0} />
      ) : (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {/* street plan */}
            <rect x={GM} y={620} width={920} height={600} rx={10} fill="#efe2c4" stroke={INK} strokeWidth={7} />
            <path d="M80 900 Q400 860 1000 920" stroke="#b7a57e" strokeWidth={40} fill="none" />
            <path d="M420 620 Q450 900 380 1220" stroke="#b7a57e" strokeWidth={30} fill="none" />
            <path d="M560 1080 Q700 980 860 1060" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
            {Array.from({length: 18}, (_, i) => <rect key={i} x={120 + (i % 6) * 140} y={660 + Math.floor(i / 6) * 90 + (i % 2) * 14} width={80} height={50} fill="#d8c8a6" stroke={INK} strokeWidth={4} opacity={i > 14 ? 0 : 1} />)}
            {/* falling wing */}
            {frame < sh + 10 ? (
              <path transform={`translate(${200 + p(frame, wing, 40) * 480} ${520 + p(frame, wing, 40, (n) => n * n) * 520}) rotate(${20 + p(frame, wing, 40) * 30})`} d="M0 0 L180 40 L210 70 L20 40 Z" fill="#b9c2cf" stroke={INK} strokeWidth={6} />
            ) : (
              <g>
                <circle cx={710} cy={1050} r={30 + p(frame, sh + 10, 14) * 80} fill={HI} stroke={RED} strokeWidth={8} opacity={0.9} />
              </g>
            )}
          </svg>
          {frame >= sh ? <Pin x={710} y={1010} label="SHERWOOD CRESCENT" at={sh} /> : null}
          <Chip x={GM} y={1250} at={wing} size={34} bg={RED}>A WING FULL OF JET FUEL</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

/** Seismograph trace that draws itself; spikes after `hit`. */
const Seismo: React.FC<{at: number; hit: number; y: number}> = ({at, hit, y}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(180, Math.floor((frame - at) * 8));
  const pts = Array.from({length: n}, (_, i) => {
    const t = i / 180;
    const spike = frame >= hit && t > 0.45 ? Math.exp(-(t - 0.45) * 9) * 110 : 0;
    return `${GM + 20 + t * 880},${y + Math.sin(i * 1.9) * (10 + spike) * (i % 2 ? 1 : -1)}`;
  });
  return (
    <Card x={GM} y={y - 170} w={920} h={340} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, padding: '10px 20px'}}>SEISMOGRAPH · 7:03 PM</div>
      <svg width={920} height={280} style={{position: 'absolute', left: -7, top: 50}}>
        <polyline points={pts.map((q) => q.split(',').map((v, k) => (k === 0 ? Number(v) - GM : Number(v) - (y - 170) - 50)).join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={5} />
      </svg>
    </Card>
  );
};

// 8 — crater 150+ ft long · earthquake sensors record it
export const Crater: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const eq = cue.w('Earthquake');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SHERWOOD CRESCENT" text={frame < eq ? 'The crater' : 'Felt as a quake'} at={frame < eq ? 2 : eq} size={frame < eq ? 170 : 140} />
      {frame < eq ? (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <ellipse cx={540} cy={900} rx={420 * p(frame, 6, 18)} ry={130 * p(frame, 6, 18)} fill="#5a4a3a" stroke={INK} strokeWidth={9} />
            <ellipse cx={540} cy={920} rx={300 * p(frame, 6, 18)} ry={80 * p(frame, 6, 18)} fill="#3a2f26" />
          </svg>
          <div style={{position: 'absolute', left: 120, top: 1060, width: 840 * p(frame, cue.w('150'), 16), height: 10, background: RED}} />
          {frame >= cue.w('150') ? <Chip x={GM} y={1110} at={cue.w('150')} size={40} bg={RED}>MORE THAN 150 FEET LONG</Chip> : null}
        </>
      ) : (
        <Seismo at={eq} hit={cue.w('impact')} y={900} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

/** 270 dots: 259 aboard (ink), 11 on the ground (red). */
const Toll: React.FC<{at: number; ground: number}> = ({at, ground}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: GM + 4, top: 640, width: 920, display: 'flex', flexWrap: 'wrap', gap: 8}}>
      {Array.from({length: 270}, (_, i) => {
        const g = i >= 259;
        const on = g ? frame >= ground + (i - 259) * 2 : frame - at > i * 0.25;
        return <div key={i} style={{width: 36, height: 36, borderRadius: 18, background: g ? RED : INK, border: `4px solid ${INK}`, opacity: on ? 1 : 0, boxSizing: 'border-box'}} />;
      })}
    </div>
  );
};

// 9 — 259 aboard + 11 on the ground = 270 · four days before Christmas (counts only)
export const Lives: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const g = cue.w('Eleven');
  const t = cue.w('270');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < g ? 'EVERYONE ON BOARD' : frame < t ? '+ ON THE GROUND' : 'FOUR DAYS BEFORE CHRISTMAS'} text={frame < g ? '259 killed' : frame < t ? '+ 11' : '270 lives'} at={frame < g ? 2 : frame < t ? g : t} size={160} color={frame < t ? INK : RED} />
      <Toll at={cue.w('259')} ground={g} />
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — the crime scene: 800+ square miles · the clue smaller than a fingernail
export const Scene800: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cl = cue.w('clue');
  const fn = cue.w('fingernail');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < cl ? 'THE CRIME SCENE' : 'THE KEY CLUE'} text={frame < cl ? '800+ sq miles' : 'Tiny'} at={frame < cl ? 2 : cl} size={frame < cl ? 150 : 170} color={frame < cl ? INK : RED} />
      {frame < cl ? (
        <Exhibit src={`${PH}recon.jpg`} label="THE JET, REBUILT FROM DEBRIS" credit={CR.recon} at={4} x={GM} y={600} w={920} h={560} rot={0} />
      ) : (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`scale(${enter(frame, cl).s})`} style={{transformOrigin: '540px 900px'}}>
            <circle cx={540} cy={900} r={260} fill="#fffaf0" stroke={INK} strokeWidth={14} />
            <line x1={720} y1={1085} x2={860} y2={1230} stroke={INK} strokeWidth={36} strokeLinecap="round" />
            <path d="M500 880 L560 868 L590 900 L572 936 L520 940 L494 912 Z" fill="#5d9a5a" stroke={INK} strokeWidth={6} />
            <line x1={512} y1={900} x2={572} y2={892} stroke="#d7e8c8" strokeWidth={4} />
            <line x1={516} y1={918} x2={566} y2={914} stroke="#d7e8c8" strokeWidth={4} />
          </g>
        </svg>
      )}
      {frame >= fn ? <Chip x={GM} y={1250} at={fn} size={34} bg={RED}>SMALLER THAN A FINGERNAIL</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — police and volunteers search in long lines · a scrap of a burned shirt
export const Search: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sh = cue.w('shirt');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="POLICE + VOLUNTEERS" text={frame < sh ? 'The search' : 'A burned shirt'} at={frame < sh ? 2 : sh} size={frame < sh ? 170 : 140} />
      <Hills y={1000} />
      {Array.from({length: 7}, (_, i) => (
        <Person key={i} x={130 + i * 135 + ((frame * 0.6) % 135) - 60} y={1180 - (i % 2) * 10} s={0.42} at={4 + i * 2} fill={i % 2 ? OVER : '#c9a227'} bob={3} />
      ))}
      {frame >= sh ? (
        <Card x={300} y={620} w={480} h={300} at={sh} bg="#fffaf0" pad={20}>
          <svg width={430} height={250}>
            <path d="M60 60 L170 30 L260 40 L370 70 L340 200 L230 220 L120 210 L70 160 Z" fill="#cfd6e0" stroke={INK} strokeWidth={7} />
            <path d="M250 150 Q290 120 330 160 Q300 200 260 190 Z" fill="#3a2f26" opacity={0.8} />
            <circle cx={290} cy={165} r={22} fill="none" stroke={RED} strokeWidth={6} />
          </svg>
        </Card>
      ) : null}
      <Chip x={GM} y={1250} at={cue.w('lines')} size={32} bg={INK}>LONG LINES ACROSS THE HILLS</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — a tiny piece of circuit board · a timer from a Swiss company · sold timers to Libya
export const Timer: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sw = cue.w('Swiss');
  const ly = cue.w('Libya');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE FRAGMENT" text="A timer" at={2} size={170} />
      <Card x={GM} y={620} w={420} h={380} at={4} bg="#fffaf0" pad={20}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: RED}}>CIRCUIT BOARD PIECE</div>
        <svg width={360} height={290}>
          <path d="M60 80 L250 50 L320 120 L290 230 L120 250 L40 180 Z" fill="#5d9a5a" stroke={INK} strokeWidth={8} />
          {[0, 1, 2, 3].map((k) => <path key={k} d={`M${80 + k * 10} ${110 + k * 32} L${200 + k * 12} ${100 + k * 32} L${240} ${130 + k * 28}`} stroke="#d7e8c8" strokeWidth={6} fill="none" />)}
          <circle cx={240} cy={130} r={8} fill={HI} />
        </svg>
      </Card>
      {frame >= sw ? (
        <Card x={560} y={620} w={440} h={380} at={sw} bg={PAPER_T} pad={26}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: RED}}>MADE BY</div>
          <div style={{fontFamily: F.head, fontSize: 92, color: INK, lineHeight: 1.0, marginTop: 10}}>A SWISS FIRM</div>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 34, color: INK, marginTop: 18}}>Timers like this one</div>
        </Card>
      ) : null}
      {frame >= ly ? <Stamp text="sold to libya" at={ly} x={540} y={1140} rot={-5} size={96} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — the shirt → a clothes shop on Malta · the shopkeeper: the buyer was Libyan
export const Malta: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const m = cue.w('Malta');
  const sk = cue.w('shopkeeper');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE SHIRT'S LABEL" text={frame < sk ? 'Malta' : 'The buyer'} at={frame < sk ? 2 : sk} size={170} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={GM} y={620} width={920} height={560} rx={10} fill="#bcd3e6" stroke={INK} strokeWidth={7} />
        {/* Italy boot + Sicily, North Africa coast (stylised) */}
        <path d="M600 620 L640 680 Q700 760 760 800 Q800 840 780 870 Q740 850 700 820 Q640 770 600 720 Q560 680 540 620 Z" fill="#e6d7b2" stroke={INK} strokeWidth={6} />
        <path d="M600 890 Q660 870 720 892 Q690 930 620 925 Z" fill="#e6d7b2" stroke={INK} strokeWidth={6} />
        <path d="M80 1080 Q300 1040 520 1090 Q700 1130 1000 1100 L1000 1180 L80 1180 Z" fill="#e6d7b2" stroke={INK} strokeWidth={6} />
        <circle cx={650} cy={990} r={14} fill={RED} stroke={INK} strokeWidth={5} />
      </svg>
      <Pin x={650} y={980} label="MALTA" at={m} />
      <div style={{position: 'absolute', left: 260, top: 1120, fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: INK, letterSpacing: 3}}>LIBYA</div>
      {frame >= sk ? <Chip x={GM} y={1250} at={sk} size={32} bg={RED}>SHOPKEEPER: “THE CUSTOMER WAS LIBYAN”</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — 1991: two Libyans charged · Libya refuses until 1999
export const Charged: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const r = cue.w('refuses');
  const y99 = cue.w('1999');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < y99 ? 'NOVEMBER 1991' : 'APRIL 1999'} text={frame < y99 ? 'Two charged' : 'Handed over'} at={frame < y99 ? 2 : y99} size={160} />
      <Person x={400} y={1180} s={1} at={4} fill="#6b7280" />
      <Person x={680} y={1180} s={1} at={7} fill="#6b7280" />
      {frame < r ? <Stamp text="charged" at={cue.w('charged')} x={540} y={900} rot={-8} size={110} sub="2 LIBYAN SUSPECTS" /> : null}
      {frame >= r && frame < y99 ? <Chip x={GM} y={1250} at={r} size={34} bg={RED}>LIBYA REFUSES · 8 YEARS</Chip> : null}
      {frame >= y99 ? <Chip x={GM} y={1250} at={y99} size={34} bg={INK}>1999: SENT FOR TRIAL</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — trial in the Netherlands under Scottish law · 2001 Megrahi guilty · the other man acquitted
export const Trial: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const g = cue.w('guilty');
  const meg = cue.w('Megrahi');
  const other = cue.w('other');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE NETHERLANDS · SCOTTISH LAW" text={frame < meg ? 'Neutral ground' : '2001 verdict'} at={frame < meg ? 2 : meg} size={frame < meg ? 140 : 160} />
      {frame < cue.w('2001') ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M240 1180 L240 820 L540 680 L840 820 L840 1180 Z" fill="#fffaf0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {[310, 440, 570, 700].map((cx) => <rect key={cx} x={cx} y={860} width={50} height={300} fill="#d8c8a6" stroke={INK} strokeWidth={6} />)}
          <rect x={200} y={1170} width={680} height={30} fill={INK} />
        </svg>
      ) : (
        <Exhibit src={`${PH}megrahi.jpg`} label="ABDELBASET AL-MEGRAHI" credit={CR.megrahi} at={cue.w('2001')} x={300} y={600} w={480} h={480} rot={0} pos="50% 25%" />
      )}
      {frame >= g ? <Stamp text="guilty" at={g} x={540} y={1225} rot={-5} size={86} sub="MURDER OF 270 PEOPLE" /> : null}
      {frame >= other ? <Chip x={GM} y={1305} at={other} size={30} bg={INK}>THE SECOND MAN: NOT GUILTY</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — 2009: released on compassionate grounds · '3 months to live' · lived almost 3 more years
export const Release: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fl = cue.w('flew');
  const ly = cue.w('lived');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AUGUST 2009" text="Released" at={2} size={170} color={RED} />
      {frame < fl ? (
        <Card x={GM} y={640} w={920} h={460} at={4} bg="#fffaf0" pad={34}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>SCOTLAND'S REASON</div>
          <div style={{fontFamily: F.head, fontSize: 120, color: INK, lineHeight: 1.05, marginTop: 10}}>CANCER</div>
          {frame >= cue.w('three') ? <div style={{fontFamily: F.head, fontSize: 84, color: RED, lineHeight: 1.05, marginTop: 10}}>“3 MONTHS TO LIVE”</div> : null}
        </Card>
      ) : (
        <>
          <Jet x={540} y={760} s={0.8} at={fl} climb={8} />
          <Card x={GM} y={960} w={920} h={230} at={fl + 6} bg="#fffaf0" pad={30}>
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: RED}}>20 AUGUST 2009 · HOME TO LIBYA</div>
            <div style={{fontFamily: F.head, fontSize: 100, color: INK, lineHeight: 1.05, marginTop: 8}}>A HERO'S WELCOME</div>
          </Card>
        </>
      )}
      {frame >= ly ? <Chip x={GM} y={1260} at={ly} size={34} bg={RED}>HE LIVED ALMOST 3 MORE YEARS · DIED 2012</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — some families still doubt · 2021: Scotland's highest court upholds it again
export const Doubt: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const u = cue.w('upheld');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="DECADES LATER" text={frame < cue.w('2021') ? 'Doubts' : 'Appeal: 2021'} at={frame < cue.w('2021') ? 2 : cue.w('2021')} size={170} />
      <Card x={GM} y={640} w={920} h={400} at={4} bg="#fffaf0" pad={34}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>SOME FAMILIES ASK</div>
        <div style={{fontFamily: F.head, fontSize: 116, color: INK, lineHeight: 1.05, marginTop: 10}}>THE RIGHT MAN?</div>
        <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 38, color: INK, marginTop: 16}}>An appeal by his family, after his death</div>
      </Card>
      {frame >= u ? <Stamp text="upheld" at={u} x={540} y={1170} rot={-6} size={110} sub="SCOTLAND'S HIGHEST COURT" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — 2003 Libya accepts responsibility, pays · 2022 a third suspect in US custody
export const Aftermath: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const y22 = cue.w('2022');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < y22 ? '2003' : 'DECEMBER 2022'} text={frame < y22 ? 'Libya pays' : 'A third suspect'} at={frame < y22 ? 2 : y22} size={frame < y22 ? 170 : 140} />
      <Exhibit src={`${PH}cairn.jpg`} label="270 STONES · ARLINGTON, VIRGINIA" credit={CR.cairn} at={4} x={GM} y={600} w={920} h={560} rot={0} />
      {frame < y22 ? <Chip x={GM + 20} y={1250} at={cue.w('responsibility')} size={32} bg={RED}>LIBYA ACCEPTS RESPONSIBILITY · PAYS FAMILIES</Chip> : <Chip x={GM + 20} y={1250} at={y22} size={32} bg={INK}>FLOWN TO THE US TO FACE CHARGES</Chip>}
      <Specks />
    </AbsoluteFill>
  );
};

// 19 — CTA: where were you? · Hindenburg FINAL HOURS · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="DO YOU REMEMBER THE NEWS?" text="Tell me below" align="center" size={140} />
      <Chip x={360} y={540} at={cue.w('below')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('lockerbie/cta/hindenburg.png')} style={{width: '100%', display: 'block'}} />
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

void Route;

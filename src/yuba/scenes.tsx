import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Cues, lerp, p} from '../lib';
import {BigNum, Card, Car, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Person, Pin, Pine, radial, RED, Redact, Route, Snow, SNOW, Specks, Stamp, Title, Trailer} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
export {RED};
const PH = 'yuba/photos/';
const CR = {
  chico: 'Chico State campus · Daderot · CC0',
  plumas: 'Plumas National Forest in snow · USDA Forest Service, Region 5 · public domain',
  prw: 'Northern California mountains · USDA Forest Service, Region 5 · public domain',
  tracks: 'Tracks in the snow (illustrative) · USDA Forest Service, Region 5 · public domain',
};
const NIGHT_DOTS = '#24305a';
const between = (f: number, a: number, b = 1e9) => f >= a && f < b;

/** Snowy ground strip. */
const Ground: React.FC<{y?: number; night?: boolean}> = ({y = 1200, night = false}) => (
  <svg width={1080} height={1920 - y} style={{position: 'absolute', left: 0, top: y}}>
    <path d={`M0 30 Q270 0 540 24 T1080 18 L1080 ${1920 - y} L0 ${1920 - y} Z`} fill={night ? '#3a4670' : '#fbfbf7'} stroke={INK} strokeWidth={8} />
  </svg>
);
const Forest: React.FC<{y?: number; night?: boolean; n?: number}> = ({y = 1210, night = false, n = 6}) => (
  <>
    {Array.from({length: n}, (_, i) => (
      <Pine key={i} x={60 + i * (960 / (n - 1))} y={y + (i % 2) * 18} s={0.75 + (i % 3) * 0.12} fill={night ? '#10162b' : '#2b4a3f'} snow={night ? 0.4 : 1} />
    ))}
  </>
);
const Flash: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 6) return null;
  return <AbsoluteFill style={{background: '#fff', opacity: 0.5 * (1 - (frame - at) / 6)}} />;
};

// 0 — HOOK: five friends → car 70 miles away, wrong way → four found dead → the fifth never found
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const car = cue.w('car');
  const four = cue.w('Four');
  const fifth = cue.w('fifth');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      {between(frame, 0, car) ? (
        <>
          <Title kicker="ONE NIGHT · ONE BASKETBALL GAME" text="Five friends" at={0} size={190} color={PAPER_T} kc={HI} shadow={RED} />
          {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={160 + i * 190} y={1310} s={0.9} at={4 + i * 3} fill={OVER} num={`${i + 1}`} bob={4} />)}
        </>
      ) : null}
      {between(frame, car, four) ? (
        <>
          <Ground y={1180} night />
          <Forest y={1210} night />
          <Snow n={60} />
          <Car x={540} y={1230} s={1.05} at={car} lights={1} />
          <Kicker text="THEIR CAR WAS FOUND" at={car} color={HI} />
          <BigNum text="70 MILES" id="h70" at={cue.w('seventy')} y={640} size={260} />
          {frame >= cue.w('wrong') ? <Stamp text="wrong way" at={cue.w('wrong')} x={540} y={830} rot={-6} size={96} /> : null}
        </>
      ) : null}
      {frame >= four ? (
        <>
          {[0, 1, 2, 3].map((i) => <Person key={i} x={150 + i * 175} y={1310} s={0.85} at={four + i * 2} fill="#59627d" num={`${i + 1}`} />)}
          <Kicker text="FOUR FOUND DEAD" at={four + 4} color={HI} />
          {frame >= fifth ? <Person x={880} y={1310} s={0.95} at={fifth} ghost line={PAPER_T} /> : null}
          {frame >= fifth ? <div style={{position: 'absolute', left: 852, top: 1000, fontFamily: F.head, fontSize: 140, color: HI, opacity: p(frame, fifth + 6, 8)}}>?</div> : null}
          <Head text="The fifth..." at={fifth} x={80} y={322} size={190} color={PAPER_T} shadow={RED} />
          <Stamp text="never found" at={cue.w('never') + 4} x={540} y={700} rot={-6} size={110} />
        </>
      ) : null}
      <Specks night />
    </AbsoluteFill>
  );
};
const PAPER_T = '#f2e6cc';
const GRID_M = 80;

// 1 — TITLE: case file folder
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
      <Head text="The Yuba" at={6} x={140} y={530} size={170} width={860} shadow="none" />
      <Head text="County" at={12} x={140} y={700} size={170} width={860} shadow="none" />
      <Head text="Five" at={18} x={140} y={870} size={170} width={860} color={RED} shadow="none" />
      <div style={{position: 'absolute', left: 146, top: 1070, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: INK, opacity: p(frame, 24, 8)}}>February 24, 1978 · California</div>
      <Stamp text="unsolved" at={Math.max(26, cue.w('Five') + 6)} x={720} y={1180} rot={-8} size={96} />
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — DATE + MAP + CHICO STATE
export const DateCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yuba = cue.w('Yuba');
  const chico = cue.w('Chico');
  const col = cue.w('college');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < col ? (
        <>
          <Kicker text="FRIDAY NIGHT · 1978" at={2} />
          <BigNum text="FEB 24" id="d24" at={2} y={560} size={250} x={GRID_M} anchor="start" />
          <Card x={80} y={640} w={920} h={680} at={yuba} rot={0} bg="#eef3f4">
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: INK}}>NORTHERN CALIFORNIA</div>
          </Card>
          {frame >= yuba ? <Pin x={400} y={1200} label="YUBA CITY · HOME" at={yuba + 4} below /> : null}
          {frame >= chico ? <Route pts={[[400, 1160], [380, 1060], [360, 960]]} at={chico} dur={18} /> : null}
          {frame >= chico ? <Pin x={360} y={960} label="CHICO · THE GAME" at={chico + 10} color={HI} /> : null}
        </>
      ) : (
        <Exhibit src={`${PH}chico.jpg`} label="EXHIBIT A · CHICO STATE" credit={CR.chico} at={col} y={380} h={760} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — THEIR OWN TEAM, GAME DAY TOMORROW
export const Team: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ball = Math.abs(Math.sin(frame / 7)) * 220;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THEIR BIG GAME WAS NEXT DAY" text="Their own team" />
      {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={160 + i * 190} y={1310} s={0.95} at={6 + i * 3} num={`${i + 1}`} bob={10} />)}
      <svg width={120} height={120} viewBox="0 0 120 120" style={{position: 'absolute', left: 480, top: 700 + ball * 0.8}}>
        <circle cx={60} cy={60} r={52} fill="#e87b2c" stroke={INK} strokeWidth={8} />
        <path d="M8 60 H112 M60 8 V112 M22 24 Q60 60 22 96 M98 24 Q60 60 98 96" stroke={INK} strokeWidth={6} fill="none" />
      </svg>
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — THE MARKET RECEIPT → DRIVE INTO THE DARK
export const Market: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const drive = cue.w('drive');
  const dark = p(frame, cue.w('dark') - 6, 18);
  const row = (t: string, at: number) => (frame >= at ? <div style={{display: 'flex', justifyContent: 'space-between', transform: `translateX(${(1 - p(frame, at, 6)) * 40}px)`}}><span>{t}</span><span>✓</span></div> : null);
  const carX = interpolate(frame, [drive, drive + 50], [420, 1500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Paper />
      {frame < drive + 8 ? (
        <Card x={240} y={300} w={600} at={2} rot={1.5}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, color: INK, lineHeight: 1.6}}>
            <div style={{textAlign: 'center', fontSize: 34}}>SMALL MARKET · CHICO</div>
            <div style={{borderTop: `5px dashed ${INK}`, margin: '10px 0'}} />
            {frame >= cue.w('ten') ? <div style={{textAlign: 'center', color: RED, fontSize: 56}}>≈ 10:00 PM</div> : null}
            {row('SNACKS', cue.w('Snacks'))}
            {row('SODAS', cue.w('sodas'))}
            {row('MILK', cue.w('milk'))}
          </div>
        </Card>
      ) : null}
      <Ground y={1250} />
      <Car x={carX} y={1290} s={0.9} at={4} lights={dark} />
      <AbsoluteFill style={{background: INK, opacity: dark * 0.85}} />
      {dark > 0.5 ? <Head text="Into the dark" at={cue.w('dark') + 6} x={0} width={1080} y={640} size={170} color={PAPER_T} shadow="none" align="center" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — THEY NEVER CAME HOME
export const Never: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M540 820 L120 1480 M540 820 L960 1480" stroke={SNOW} strokeWidth={8} opacity={0.5} />
        <path d="M540 820 L540 1480" stroke={HI} strokeWidth={8} strokeDasharray="40 40" strokeDashoffset={-frame * 4} opacity={0.6} />
      </svg>
      <Kicker text="THAT NIGHT" at={0} color={HI} align="center" />
      <Head text="They never came home" at={2} x={0} width={1080} y={322} size={170} color={PAPER_T} shadow="none" align="center" stagger={1.1} />
      <Specks night />
    </AbsoluteFill>
  );
};

// 6 — 4 DAYS LATER: THE CAR IS FOUND
export const Found: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="FEB 28 · A FOREST RANGER FINDS IT" text="Four days later" />
    <Ground y={1190} />
    <Forest y={1220} n={5} />
    <Car x={540} y={1260} s={1.05} at={cue.w('car')} />
    <svg width={1080} height={200} style={{position: 'absolute', left: 0, top: 1170}}>
      <path d="M180 120 Q360 40 540 100 T900 110 L900 200 L180 200 Z" fill="#fff" stroke={INK} strokeWidth={6} />
    </svg>
    <Stamp text="makes no sense" at={cue.w('nothing') + 4} x={540} y={780} rot={-5} size={92} />
    <Specks />
  </AbsoluteFill>
);

// 7 — THE MAP: 70 MILES FROM THE WAY HOME
export const MapScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pl = cue.w('Plumas');
  const sev = cue.w('seventy');
  return (
    <AbsoluteFill>
      <Paper />
      <Exhibit src={`${PH}plumas.jpg`} label="EXHIBIT B · PLUMAS NAT'L FOREST" credit={CR.plumas} at={Math.max(2, pl - 8)} y={260} h={420} w={920} />
      <Card x={80} y={760} w={920} h={560} at={2} bg="#eef3f4" pad={0}>
        <svg width={906} height={546} viewBox="0 40 906 546">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${560 + i * 70} ${300 - (i % 2) * 40} l60 -110 l60 110 Z`} fill="#c9d6c4" stroke={INK} strokeWidth={5} />
          ))}
          <text x={600} y={340} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={INK}>MOUNTAINS · SNOW</text>
        </svg>
      </Card>
      <Pin x={230} y={1230} label="HOME" at={4} below />
      <Pin x={250} y={900} label="CHICO" at={8} color={HI} />
      <Route pts={[[250, 900], [240, 1060], [230, 1200]]} at={12} dur={20} color={INK} />
      {frame >= sev - 10 ? <Route pts={[[265, 900], [520, 850], [690, 990], [840, 930]]} at={sev - 10} dur={24} color={RED} width={12} /> : null}
      {frame >= sev + 10 ? <Pin x={840} y={930} label="THE CAR" at={sev + 10} color={RED} /> : null}
      <Chip x={440} y={1120} at={sev + 4} bg={RED} size={38}>≈70 MI OFF ROUTE</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — KEYS GONE, BARELY STUCK, IT STARTS
export const Keys: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const st = cue.w('starts');
  const smoke = frame >= st ? (frame - st) : -1;
  return (
    <AbsoluteFill>
      <Paper />
      <Card x={80} y={270} w={920} h={400} at={2} rot={0}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: RED}}>EXHIBIT 2 · THE CAR</div>
        <svg width={260} height={260} viewBox="0 0 260 260" style={{position: 'absolute', left: 40, top: 90}}>
          <circle cx={80} cy={80} r={46} fill="none" stroke={INK} strokeWidth={12} />
          <path d="M115 115 L220 220 M180 180 L205 155 M200 200 L225 175" stroke={INK} strokeWidth={16} strokeLinecap="round" />
          {frame >= cue.w('keys') + 8 ? <path d="M20 20 L240 240 M240 20 L20 240" stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={p(frame, cue.w('keys') + 8, 4)} /> : null}
        </svg>
        {frame >= cue.w('keys') ? <div style={{position: 'absolute', left: 340, top: 100, fontFamily: F.head, fontSize: 120, lineHeight: 1.05, color: INK}}>KEYS<br /><span style={{color: RED}}>MISSING</span></div> : null}
      </Card>
      <Ground y={1180} />
      <Car x={540} y={1250} s={1} at={cue.w('barely') - 6} />
      {frame >= cue.w('barely') ? (
        <>
          <svg width={1080} height={160} style={{position: 'absolute', left: 0, top: 1190}}>
            <path d="M160 70 Q360 30 560 60 T940 60 L940 160 L160 160 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          </svg>
          <Chip x={600} y={1110} at={cue.w('barely')} size={32} bg={HI} fg={INK}>BARELY STUCK</Chip>
        </>
      ) : null}
      {smoke >= 0 ? [0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 120 - smoke * 2 - k * 40, top: 1150 - k * 30 - smoke, width: 60 + k * 20, height: 60 + k * 20, borderRadius: 999, background: '#fff', border: `5px solid ${INK}`, opacity: Math.max(0, 1 - smoke / 60)}} />) : null}
      <Stamp text="it starts" at={st + 2} x={540} y={860} rot={-6} color={INK} size={110} />
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — FAMILIES: WHY WERE THEY UP THERE?
export const Families: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Card x={80} y={270} w={920} at={2} rot={0} bg="#fff7d6" pad={36}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: RED}}>THE FAMILIES SAID</div>
      <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 62, color: INK, lineHeight: 1.15, marginTop: 14}}>“They would never just wander off.”</div>
    </Card>
    {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={160 + i * 190} y={1310} s={0.85} at={10 + i * 3} num={`${i + 1}`} />)}
    <Head text="So why up there?" at={cue.w('why')} x={0} width={1080} y={700} size={140} align="center" color={RED} shadow="none" />
    <Specks />
  </AbsoluteFill>
);

// 10 — THE WITNESS: STUCK, PUSHING, HEART ATTACK
export const Witness: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ha = cue.w('heart');
  const beat = frame >= ha ? 1 + 0.12 * Math.max(0, Math.sin((frame - ha) / 3)) : 1;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SAME NIGHT · SAME MOUNTAIN ROAD" text="The witness" />
      <Ground y={1200} />
      <Car x={620} y={1270} s={0.95} at={cue.w('stuck') - 4} color="#c98b5a" />
      <div style={{position: 'absolute', left: 60, top: 0, transform: 'rotate(18deg)', transformOrigin: '160px 1260px'}}>
        <Person x={160} y={1260} s={0.8} at={cue.w('pushing') - 4} fill="#8a8f99" />
      </div>
      {frame >= ha ? (
        <div style={{position: 'absolute', left: 540, top: 800, transform: `translate(-50%, -50%) scale(${beat * enter(frame, ha).s})`}}>
          <svg width={280} height={260} viewBox="0 0 280 260">
            <path d="M140 240 C40 170 10 120 10 75 A65 65 0 0 1 140 55 A65 65 0 0 1 270 75 C270 120 240 170 140 240 Z" fill={RED} stroke={INK} strokeWidth={10} />
            <path d="M30 120 H100 L120 70 L150 170 L170 110 H250" stroke={PAPER_T} strokeWidth={10} fill="none" strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — NIGHT: HEADLIGHTS, VOICES, HELP… LIGHTS OFF
export const Lights: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const hl = cue.w('headlights');
  const off = cue.w('off');
  const on = frame >= hl && frame < off ? p(frame, hl, 10) : 0;
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Forest y={1250} night n={7} />
      <Kicker text="HIS ACCOUNT · NEVER CONFIRMED" at={2} color={HI} />
      {on > 0 ? (
        <>
          <Halftone field={(x, y) => Math.max(radial(430, 980, 260, on)(x, y), radial(650, 980, 260, on)(x, y))} color={HI} blend={false} step={20} />
          <div style={{position: 'absolute', left: 390, top: 940, width: 80, height: 80, borderRadius: 40, background: '#fff8d0', border: `6px solid ${INK}`}} />
          <div style={{position: 'absolute', left: 610, top: 940, width: 80, height: 80, borderRadius: 40, background: '#fff8d0', border: `6px solid ${INK}`}} />
        </>
      ) : null}
      {frame >= cue.w('voices') && frame < off ? (
        <svg width={600} height={300} viewBox="0 0 600 300" style={{position: 'absolute', left: 240, top: 600}}>
          {[0, 1, 2].map((k) => <path key={k} d={`M${300 - 60 - k * 50} ${150 + 60 + k * 30} Q300 ${60 - k * 30} ${300 + 60 + k * 50} ${150 + 60 + k * 30}`} stroke={SNOW} strokeWidth={8} fill="none" opacity={0.4 + 0.6 * Math.abs(Math.sin((frame - k * 4) / 6))} />)}
        </svg>
      ) : null}
      {frame >= cue.w('help') ? (
        <div style={{position: 'absolute', left: 80, top: 1150, background: PAPER_T, border: `8px solid ${INK}`, borderRadius: 40, padding: '10px 44px', fontFamily: F.head, fontSize: 110, color: RED, transform: `scale(${enter(frame, cue.w('help')).s}) rotate(-4deg)`, boxShadow: `10px 10px 0 ${OVER}`}}>HELP!</div>
      ) : null}
      {frame >= off ? <AbsoluteFill style={{background: '#05070f', opacity: 0.75}} /> : null}
      {frame >= off + 4 ? <Head text="Then the lights went off" at={off + 4} x={0} width={1080} y={600} size={150} color={PAPER_T} shadow="none" align="center" /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 12 — SNOW HIDES EVERYTHING; MELTS → WORSE
export const SnowScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const melt = cue.w('melted');
  const level = frame < melt ? p(frame, 0, 60) : 1 - p(frame, melt, 24);
  const months = ['MAR', 'APR', 'MAY', 'JUNE'];
  const mi = Math.min(3, Math.floor(interpolate(frame, [10, melt + 20], [0, 3.99], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  return (
    <AbsoluteFill>
      <Paper />
      <Ground y={1200} />
      <Forest y={1230} />
      <Car x={540} y={1270} s={0.8} at={0} />
      <div style={{position: 'absolute', left: 0, right: 0, top: lerp(1400, 900, level), bottom: 0, background: '#fff', borderTop: `8px solid ${INK}`}} />
      <Snow n={90} speed={frame < melt ? 1.4 : 0.3} />
      <Card x={720} y={640} w={280} h={240} at={6} rot={2} pad={0}>
        <div style={{background: RED, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, textAlign: 'center', padding: 6}}>1978</div>
        <div style={{fontFamily: F.head, fontSize: 120, color: INK, textAlign: 'center', lineHeight: 1.45}}>{months[mi]}</div>
      </Card>
      <Title kicker="FOR MONTHS" text="The snow hid everything" size={140} width={900} />
      {frame >= cue.w('worse') - 8 ? <Stamp text="worse" at={cue.w('worse') - 4} x={400} y={960} rot={-7} size={140} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — JUNE 4: THE TRAILER, ~20 MILES AWAY
export const June: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const tw = cue.w('twenty');
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="1978 · THE SNOW MELTS" at={2} />
      <BigNum text="JUNE 4" id="j4" at={2} y={560} size={250} x={GRID_M} anchor="start" />
      {frame >= tw ? (
        <>
          <Pin x={160} y={860} label="CAR" at={tw} color={RED} />
          <Route pts={[[180, 850], [420, 780], [640, 880], [880, 820]]} at={tw + 4} dur={26} color={INK} />
          <Pin x={880} y={820} label="TRAILER" at={tw + 26} color={HI} />
          <Chip x={400} y={910} at={tw + 14} size={36} bg={RED}>≈20 MILES</Chip>
        </>
      ) : null}
      <Ground y={1230} />
      <Pine x={120} y={1260} s={0.9} />
      <Pine x={960} y={1260} s={1} />
      <Trailer x={540} y={1290} s={1.05} at={cue.w('trailer') - 6} door={p(frame, cue.w('trailer') + 6, 14)} />
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — INSIDE: EIGHT SHEETS, HALF HIS WEIGHT, WEEKS (nothing graphic: bed, counters, bars)
export const Inside: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const eight = cue.w('eight');
  const sheets = Math.min(8, Math.max(0, Math.floor((frame - eight + 2) / 3) + 1));
  const half = cue.w('half');
  const weeks = cue.w('weeks');
  const bar = frame >= half ? 1 - 0.48 * p(frame, half, 22) : 1;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EXHIBIT 4 · THE TRAILER" text="Inside" size={170} />
      <svg width={1080} height={520} viewBox="0 0 1080 520" style={{position: 'absolute', left: 0, top: 440}}>
        <rect x={140} y={300} width={800} height={60} fill="#b08a5a" stroke={INK} strokeWidth={8} />
        <rect x={160} y={360} width={30} height={120} fill={INK} /><rect x={890} y={360} width={30} height={120} fill={INK} />
        {Array.from({length: frame >= eight ? sheets : 0}, (_, i) => (
          <rect key={i} x={150 + (i % 2) * 6} y={282 - i * 20} width={780} height={22} rx={8} fill={i % 2 ? '#fffaf0' : '#e6ecf2'} stroke={INK} strokeWidth={5} />
        ))}
      </svg>
      {frame >= eight ? <BigNum text={`${sheets}`} id="sheets" at={eight} x={800} y={520} size={230} /> : null}
      {frame >= eight ? <div style={{position: 'absolute', left: 560, top: 452, fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: INK}}>SHEETS</div> : null}
      {frame >= half ? (
        <Card x={80} y={1000} w={600} h={300} at={half - 4} rot={0}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: INK}}>BODY WEIGHT</div>
          <div style={{marginTop: 20, height: 80, width: 520, border: `6px solid ${INK}`, position: 'relative'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, background: HI}} />
          </div>
          <div style={{fontFamily: F.head, fontSize: 70, color: RED, marginTop: 10}}>≈ HALF</div>
        </Card>
      ) : null}
      {frame >= cue.w('beard') ? (
        <Card x={710} y={1000} w={290} h={300} at={cue.w('beard')} rot={0}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: INK}}>SURVIVED</div>
          <svg width={240} height={110} viewBox="0 0 240 110">
            {Array.from({length: Math.min(10, Math.max(0, Math.floor((frame - cue.w('beard')) / 3)))}, (_, i) => (
              <path key={i} d={i % 5 === 4 ? `M${(i - 4) * 22 + 6 + Math.floor(i / 5) * 120} 90 L${i * 22 + Math.floor(i / 5) * 120} 20` : `M${(i % 5) * 22 + 10 + Math.floor(i / 5) * 120} 20 V95`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            ))}
          </svg>
          {frame >= weeks ? <div style={{fontFamily: F.head, fontSize: 58, color: RED}}>WEEKS</div> : null}
        </Card>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — "THE PART NO ONE CAN EXPLAIN": redacted report
export const Explain: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const z = 1 + 0.12 * p(frame, 0, cue.dur, (n) => n);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
        <Halftone field={radial(540, 900, 420, 0.7)} color={INK} step={26} />
      </div>
      <Card x={80} y={270} w={920} h={760} at={0} rot={0}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, color: RED}}>FINDINGS · TRAILER SITE</div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{height: 22, width: `${70 + (i * 37) % 28}%`, background: '#c9c2b0', marginTop: 52, borderRadius: 4}} />
        ))}
      </Card>
      {[0, 1, 2, 3, 4, 5].map((i) => <Redact key={i} x={130} y={400 + i * 74} w={620 + (i * 53) % 160} h={50} at={4 + i * 4} />)}
      <Head text="No one can explain it" at={cue.w('explain') - 6} x={0} width={1080} y={1080} size={120} align="center" color={RED} shadow="none" />
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — THE SHED: FOOD FOR A YEAR — NEVER OPENED; FUEL & PROPANE — NEVER USED
export const Shed: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fuel = cue.w('Fuel');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EXHIBIT 5 · OUTSIDE THE TRAILER" text="The shed" size={170} />
      <Card x={80} y={560} w={540} h={600} at={cue.w('food') - 6} rot={0} pad={18}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: INK}}>LOCKER · FOOD</div>
        <svg width={500} height={540} viewBox="0 0 500 540">
          {Array.from({length: 15}, (_, i) => (
            <g key={i} transform={`translate(${30 + (i % 5) * 92} ${40 + Math.floor(i / 5) * 160})`} opacity={frame >= cue.w('food') + i ? 1 : 0}>
              <rect width={76} height={120} rx={10} fill="#c8ccd2" stroke={INK} strokeWidth={6} />
              <rect y={36} width={76} height={44} fill={i % 3 ? HI : RED} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </svg>
      </Card>
      <BigNum text="1 YEAR" id="yr" at={cue.w('year')} x={820} y={740} size={150} />
      <Stamp text="never opened" at={cue.w('opened')} x={350} y={1265} rot={-4} size={78} />
      {frame >= fuel ? (
        <Card x={650} y={800} w={350} h={420} at={fuel} rot={0} pad={10}>
          <svg width={330} height={390} viewBox="0 0 330 390">
            <rect x={40} y={90} width={130} height={260} rx={60} fill="#e9e2cf" stroke={INK} strokeWidth={8} />
            <rect x={80} y={50} width={50} height={50} fill={INK} />
            <text x={105} y={240} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={26} fill={INK} transform="rotate(-90 105 240)">PROPANE</text>
            <rect x={200} y={180} width={100} height={170} rx={10} fill={RED} stroke={INK} strokeWidth={8} />
            <text x={250} y={280} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={28} fill={PAPER_T}>FUEL</text>
          </svg>
        </Card>
      ) : null}
      <Stamp text="never used" at={cue.w('used')} x={825} y={1265} rot={-4} size={66} />
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — THREE MORE FOUND NEARBY (markers only, no bodies)
export const Three: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const t = cue.w('Three');
  return (
    <AbsoluteFill>
      <Paper />
      <Ground y={1080} />
      <Forest y={1110} n={6} />
      {[[260, 1300], [560, 1250], [820, 1320]].map(([x, y], i) => (frame >= t + i * 5 ? <Pin key={i} x={x} y={y} label={`#${i + 2}`} at={t + i * 5} color={INK} /> : null))}
      <BigNum text="3" id="three" at={t} x={GRID_M} y={700} size={430} anchor="start" />
      <Head text="more" at={t + 6} x={360} y={330} size={150} width={640} shadow="none" />
      <Head text="found" at={t + 8} x={360} y={480} size={150} width={640} shadow="none" />
      <Kicker text="CAUSE: THE COLD" at={cue.w('cold')} x={366} y={670} />
      <Snow n={40} speed={0.6} />
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — THE SHOES OF THE FIFTH MAN
export const Shoes: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sh = cue.w('shoes');
  const fifth = cue.w('fifth');
  const shoe = (x: number, flip: boolean) => (
    <svg width={380} height={220} viewBox="0 0 380 220" style={{position: 'absolute', left: x, top: 880, transform: `scaleX(${flip ? -1 : 1}) scale(${enter(frame, sh).s})`}}>
      <path d="M20 170 L30 90 Q60 60 110 80 L170 110 Q260 120 330 140 Q365 150 360 180 L360 196 L20 196 Z" fill="#f3f3ef" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M20 182 H360" stroke={INK} strokeWidth={9} />
      <path d="M90 100 L120 130 M115 92 L145 122 M140 100 L168 128" stroke={INK} strokeWidth={6} />
      <path d="M180 150 Q240 140 300 160" stroke={OVER} strokeWidth={14} fill="none" />
    </svg>
  );
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EXHIBIT 6 · FOUND IN THE TRAILER" text="A pair of shoes" size={150} />
      {frame >= sh ? shoe(130, false) : null}
      {frame >= sh ? shoe(560, true) : null}
      {frame >= cue.w('belonged') ? (
        <div style={{position: 'absolute', left: 280, top: 1150, transform: `rotate(-6deg) scale(${enter(frame, cue.w('belonged')).s})`, background: '#e3c587', border: `7px solid ${INK}`, borderRadius: 12, padding: '14px 30px', fontFamily: F.mono, fontWeight: 800, fontSize: 44, color: INK, boxShadow: `10px 10px 0 ${OVER}`}}>
          BELONGED TO: <span style={{color: RED}}>#5</span>
        </div>
      ) : null}
      <Flash at={fifth} />
      <Specks />
    </AbsoluteFill>
  );
};

// 19 — NEVER FOUND: missing poster, ghost figure
export const NeverFound: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yrs = Math.round(interpolate(frame, [cue.w('fifty'), cue.w('fifty') + 30], [0, 48], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Card x={170} y={260} w={740} h={1040} at={0} rot={0} bg={PAPER_T} pad={30}>
        <div style={{fontFamily: F.head, fontSize: 170, color: RED, textAlign: 'center', lineHeight: 1, letterSpacing: 4}}>MISSING</div>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: INK, textAlign: 'center', marginTop: 12}}>SINCE FEB 24, 1978</div>
      </Card>
      <Person x={540} y={1060} s={1.3} at={4} ghost />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: F.head, fontSize: 170, color: INK, opacity: 0.85}}>?</div>
      <Stamp text="never found" at={cue.w('found') + 2} x={540} y={900} rot={-8} size={100} />
      {frame >= cue.w('fifty') ? <div style={{position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', fontFamily: F.head, fontSize: 110, color: RED, transform: `scale(${enter(frame, cue.w('fifty')).s})`}}>{yrs} YEARS</div> : (
        <>
          <Chip x={250} y={1150} at={cue.w('body')} size={36} bg={INK}>NO BODY</Chip>
          <Chip x={590} y={1150} at={cue.w('trace')} size={36} bg={INK}>NO TRACE</Chip>
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 20 — THE QUESTIONS → CASE OPEN
export const Questions: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const q = (n: string, t: string, at: number, y: number) => (frame >= at ? <Card x={80} y={y} w={920} at={at} rot={0} bg="#fff7d6" pad={20}><div style={{display: 'flex', alignItems: 'center', gap: 22}}><span style={{fontFamily: F.head, fontSize: 64, color: RED}}>{n}</span><span style={{fontFamily: F.body, fontWeight: 800, fontSize: 46, color: INK, whiteSpace: 'nowrap'}}>{t}</span></div></Card> : null);
  return (
    <AbsoluteFill>
      <Paper />
      <Exhibit src={`${PH}tracks.jpg`} label="WHERE DID #5 GO?" credit={CR.tracks} at={0} x={250} y={270} w={580} h={380} rot={0} pos="50% 70%" />
      {q('01', 'The car ran. Why walk away?', cue.w('Why'), 740)}
      {q('02', 'Who took the keys?', cue.w('Who'), 890)}
      {q('03', 'Where did #5 go with no shoes?', cue.w('where'), 1040)}
      <Stamp text="case open" at={cue.w('open') - 4} x={540} y={960} rot={-8} size={130} />
      <Specks />
    </AbsoluteFill>
  );
};

// 21 — CTA: comment, Flight 19, follow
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
            <Img src={staticFile('yuba/cta/flight19.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -30, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · 14 VANISHED</div>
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
export const YubaThumb: React.FC = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={radial(540, 1120, 360, 0.8)} color={HI} blend={false} step={20} />
    <div style={{position: 'absolute', left: 80, top: 170, fontFamily: F.head, fontSize: 166, lineHeight: 1.04, color: PAPER_T, whiteSpace: 'nowrap'}}>5 WENT OUT.<br /><span style={{color: HI}}>4 FOUND DEAD.</span></div>
    {[0, 1, 2, 3].map((i) => <Person key={i} x={150 + i * 175} y={1400} s={0.95} fill={OVER} num={`${i + 1}`} at={-30} />)}
    <Person x={900} y={1400} s={1.05} ghost at={-30} line={PAPER_T} />
    <div style={{position: 'absolute', left: 860, top: 1010, fontFamily: F.head, fontSize: 160, color: HI}}>?</div>
    <Stamp text="1 never found" at={-10} x={540} y={800} rot={-6} size={110} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, background: PAPER_T, padding: '8px 24px'}}>THE YUBA COUNTY FIVE · 1978</span>
    </div>
    <Specks night />
  </AbsoluteFill>
);

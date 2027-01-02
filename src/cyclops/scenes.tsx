import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Person, Pin, radial, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'cyclops/photos/';
const CR = {
  cyclops: 'USS Cyclops, c. 1911 · U.S. Navy (NARA 19-N-13451) · public domain',
  ore: 'Manganese ore (example) · Kavikumar P · CC BY-SA 4.0',
  wilson: 'Woodrow Wilson, 1919 · Harris & Ewing · public domain',
  proteus: 'USS Proteus (lost Nov 1941) · U.S. Navy · public domain',
  nereus: 'USS Nereus (lost Dec 1941) · U.S. Navy · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const SEA = '#bcd3df';
const GM = 80;

/** The collier, side view: long low hull, row of A-frame coaling derricks, bridge forward, funnel aft.
 * `sink` lowers it into the water 0..1, `split` breaks it in two 0..1, `ghost` draws a dashed outline. */
const Collier: React.FC<{x: number; y: number; s?: number; at?: number; sink?: number; split?: number; ghost?: boolean; line?: string; tint?: string}> = ({x, y, s = 1, at = 0, sink = 0, split = 0, ghost = false, line = INK, tint = '#59627d'}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 10) * 3;
  const st = ghost ? {fill: 'none', stroke: line, strokeWidth: 7, strokeDasharray: '6 12', strokeLinecap: 'round' as const} : {fill: tint, stroke: INK, strokeWidth: 8};
  const half = (side: 0 | 1) => {
    const rot = split * (side ? 18 : -18);
    const dx = split * (side ? 40 : -40);
    const dy = split * 70;
    const ox = side ? 450 : 450;
    return (
      <g transform={`translate(${dx}, ${dy}) rotate(${rot}, ${ox}, 250)`} clipPath={`url(#half${side}${at})`}>
        <path d="M20 200 H880 L850 290 H70 Z" {...st} strokeLinejoin="round" />
        {[150, 250, 350, 450, 550, 650].map((fx) => (
          <path key={fx} d={`M${fx} 200 L${fx + 30} 70 L${fx + 60} 200 M${fx + 12} 140 H${fx + 48}`} fill="none" stroke={ghost ? line : INK} strokeWidth={ghost ? 5 : 8} strokeDasharray={ghost ? '6 12' : undefined} />
        ))}
        <rect x={60} y={130} width={70} height={70} {...st} />
        <rect x={760} y={100} width={44} height={100} {...st} />
        {!ghost ? <rect x={760} y={100} width={44} height={20} fill={RED} stroke={INK} strokeWidth={6} /> : null}
      </g>
    );
  };
  return (
    <svg width={900 * s} height={300 * s} viewBox="0 0 900 300" style={{position: 'absolute', left: x - 450 * s, top: y - 270 * s + bob + sink * 160 * s, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
      <defs>
        <clipPath id={`half0${at}`}><rect x={-200} y={-200} width={650} height={700} /></clipPath>
        <clipPath id={`half1${at}`}><rect x={450} y={-200} width={700} height={700} /></clipPath>
      </defs>
      {half(0)}
      {half(1)}
    </svg>
  );
};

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

/** Row card: label + red ✕. */
const Row: React.FC<{t: string; at: number; y: number; size?: number}> = ({t, at, y, size = 80}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={20}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontFamily: F.head, fontSize: size, color: INK}}>{t}</span>
        <span style={{fontFamily: F.head, fontSize: size + 10, color: RED}}>✕</span>
      </div>
    </Card>
  );
};

// 0 — HOOK: 306 people · no distress call · no wreckage · not one body · vanished
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dc = cue.w('distress');
  const wr = cue.w('wreckage');
  const bd = cue.w('body');
  const van = cue.w('vanished');
  const fade = frame >= van ? p(frame, van, 14) : 0;
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      {frame < dc ? (
        <>
          <Kicker text="MARCH 1918 · AT SEA" at={0} color={HI} />
          <BigNum text="306" id="h306" at={0} x={GM} y={560} size={260} anchor="start" />
          <Head text="people" at={4} x={520} y={400} size={140} color={PAPER_T} shadow="none" />
          <Sea y={1150} night />
          <Collier x={540} y={1170} s={1} at={cue.w('Navy')} line={PAPER_T} />
        </>
      ) : (
        <>
          <Title kicker={frame < van ? 'WHAT THEY FOUND' : 'IT SIMPLY'} text={frame < van ? 'Nothing' : 'Vanished'} at={frame < van ? dc : van} size={170} color={frame < van ? PAPER_T : HI} kc={HI} shadow="none" />
          {frame < van ? (
            <>
              <Row t="DISTRESS CALL" at={dc} y={640} />
              <Row t="WRECKAGE" at={wr} y={820} />
              <Row t="ONE BODY" at={bd} y={1000} />
            </>
          ) : (
            <>
              <Sea y={1150} night />
              <div style={{opacity: 1 - fade}}><Collier x={540} y={1170} s={1} at={-20} sink={fade} /></div>
              <Collier x={540} y={1170} s={1} at={-20} ghost line={PAPER_T} />
            </>
          )}
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE: USS CYCLOPS
export const TitleCard: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Kicker text="CASE FILE · LOST AT SEA · 1918" at={0} />
    <Head text="USS" at={2} x={GM} y={318} size={150} shadow="none" />
    <Head text="Cyclops" at={5} x={GM + 230} y={318} size={150} color={RED} shadow="none" />
    <Exhibit src={`${PH}cyclops.jpg`} label="USS CYCLOPS · c. 1911" credit={CR.cyclops} at={6} x={GM} y={600} w={920} h={520} rot={0} />
    <Chip x={GM} y={1225} at={cue.w('biggest')} size={30} bg={RED}>BIGGEST NON-COMBAT LOSS IN US NAVY HISTORY</Chip>
    <Specks />
  </AbsoluteFill>
);

// 2 — FEBRUARY 1918 · LEAVES BRAZIL · ~11,000 TONS OF MANGANESE ORE
export const Cargo: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const tons = cue.w('thousand');
  const n = Math.round(interpolate(frame, [tons - 6, tons + 18], [0, 10800], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="FEB 1918 · WORLD WAR I · BRAZIL" at={0} />
      {frame < tons - 6 ? <Head text="The cargo" at={2} x={GM} y={322} size={160} /> : (
        <>
          <BigNum text={n.toLocaleString('en-US')} id="tons" at={tons - 6} x={GM} y={540} size={210} anchor="start" />
          <div style={{position: 'absolute', left: GM, top: 560, fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: INK}}>TONS OF MANGANESE ORE</div>
        </>
      )}
      <Exhibit src={`${PH}ore.jpg`} label="MANGANESE ORE" credit={CR.ore} at={cue.w('manganese')} x={GM} y={660} w={920} h={460} rot={0} />
      <Chip x={GM} y={1225} at={cue.w('steel')} size={30} bg={INK}>HEAVY METAL · USED TO MAKE STEEL</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — OVERLOADED: sitting below her safe line
export const Overload: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const more = cue.w('more');
  const sink = 0.35 * p(frame, more, 30);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE LOAD" text="Too heavy" size={170} />
      <Sea y={1040} />
      <Collier x={540} y={1060} s={1} at={0} sink={sink} />
      <div style={{position: 'absolute', left: GM, right: GM, top: 1000, borderTop: `6px dashed ${RED}`}} />
      <div style={{position: 'absolute', left: GM, top: 1180, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: RED, background: '#fffaf0', padding: '4px 12px'}}>- - - SAFE LOAD LINE</div>
      <Stamp text="overloaded" at={cue.w('safely')} x={540} y={760} rot={-6} size={96} />
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — ONE ENGINE CRACKED: CROSSING ON JUST ONE
export const Engine: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cr = cue.w('cracked');
  const eng = (x: number, broken: boolean, label: string) => {
    const t = frame / 3;
    const piston = broken && frame >= cr ? 0 : Math.sin(t) * 26;
    return (
      <div style={{position: 'absolute', left: x, top: 660, width: 400}}>
        <svg width={400} height={480} viewBox="0 0 400 480">
          <rect x={40} y={120} width={320} height={320} rx={18} fill={broken && frame >= cr ? '#d9c7a1' : '#9fb3c8'} stroke={INK} strokeWidth={10} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={80 + i * 90} y={40 + (i % 2 ? piston : -piston) * 0.6} width={60} height={120} fill={PAPER_T} stroke={INK} strokeWidth={8} />
            </g>
          ))}
          {broken && frame >= cr ? <path d="M120 140 L170 230 L140 260 L210 340 L190 380 L250 440" fill="none" stroke={RED} strokeWidth={12} strokeLinejoin="round" strokeDasharray={600} strokeDashoffset={600 * (1 - p(frame, cr, 10))} /> : null}
        </svg>
        <div style={{textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: broken && frame >= cr ? RED : INK}}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE ENGINES" text={frame < cue.w('just') ? 'One is cracked' : 'Running on one'} at={frame < cue.w('just') ? 2 : cue.w('just')} size={150} />
      {eng(GM + 20, false, 'PORT · OK')}
      {eng(580, true, frame >= cr ? 'STARBOARD · CRACKED' : 'STARBOARD')}
      <Specks />
    </AbsoluteFill>
  );
};

/** Faceless captain: a figure with a peaked officer's cap. */
const Captain: React.FC<{x: number; y: number; s: number; at: number}> = ({x, y, s, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  return (
    <>
      <Person x={x} y={y} s={s} at={at} fill="#59627d" />
      {e.on ? (
        <svg width={200 * s} height={90 * s} viewBox="0 0 200 90" style={{position: 'absolute', left: x - 100 * s, top: y - 420 * s - 14 * s, transform: `scale(${e.s})`, overflow: 'visible'}}>
          <path d="M40 40 Q100 -6 160 40 Z" fill={INK} />
          <rect x={44} y={36} width={112} height={18} fill={PAPER_T} stroke={INK} strokeWidth={6} />
          <path d="M30 58 Q100 78 150 56" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
        </svg>
      ) : null}
    </>
  );
};

// 5 — THE CAPTAIN: GERMAN-BORN, WAR WITH GERMANY, HARSH & UNPREDICTABLE
export const CaptainScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE COMMANDING OFFICER" text="The captain" size={160} />
      <Captain x={290} y={1300} s={1.35} at={2} />
      {frame >= cue.w('German') ? <Chip x={540} y={700} at={cue.w('German')} size={32} bg={INK}>BORN IN GERMANY</Chip> : null}
      {frame >= cue.w('war') ? <Chip x={540} y={800} at={cue.w('war')} size={32} bg={RED}>U.S. AT WAR WITH GERMANY</Chip> : null}
      {frame >= cue.w('harsh') ? <Chip x={540} y={900} at={cue.w('harsh')} size={32} bg={HI} fg={INK}>CREW: "HARSH"</Chip> : null}
      {frame >= cue.w('unpredictable') ? <Chip x={540} y={1000} at={cue.w('unpredictable')} size={32} bg={HI} fg={INK}>"UNPREDICTABLE"</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** Map: Rio (bottom) → Barbados → Baltimore (top), as a simple schematic. */
const RouteMap: React.FC<{at: number; leg2: number}> = ({at, leg2}) => (
  <>
    <Card x={GM} y={620} w={920} h={660} at={at} bg={SEA} pad={0}>
      <svg width={906} height={646} viewBox="0 0 906 646">
        <path d="M0 0 H260 Q230 90 280 160 Q240 220 200 240 Q150 300 0 300 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
        <path d="M300 646 Q330 520 420 470 Q560 440 640 520 Q700 590 720 646 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
        <circle cx={560} cy={330} r={12} fill="#cfd8b6" stroke={INK} strokeWidth={5} />
        <text x={560} y={110} fontFamily={F.mono} fontWeight={800} fontSize={24} fill={INK} opacity={0.55}>ATLANTIC OCEAN</text>
      </svg>
    </Card>
    <Pin x={690} y={1250} label="RIO" at={at + 4} color={INK} />
    <Pin x={640} y={950} label="BARBADOS" at={at + 8} color={OVER} />
    <Pin x={330} y={760} label="BALTIMORE" at={leg2} color={RED} />
    <Route pts={[[690, 1240], [700, 1100], [640, 960]]} at={at + 4} dur={20} color={INK} />
    <Route pts={[[640, 940], [520, 870], [330, 770]]} at={leg2} dur={30} color={RED} />
  </>
);

// 6 — UNPLANNED STOP IN BARBADOS · MARCH 4 SAILS FOR BALTIMORE · NINE DAYS
export const Barbados: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const m4 = cue.w('March');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < m4 ? 'AN UNPLANNED STOP' : 'MARCH 4, 1918'} text={frame < m4 ? 'Barbados' : 'To Baltimore'} at={frame < m4 ? 2 : m4} size={160} />
      <RouteMap at={2} leg2={cue.w('Baltimore')} />
      <Chip x={GM + 30} y={1150} at={cue.w('Nine')} size={32} bg={RED}>DUE IN 9 DAYS · MARCH 13</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — MARCH 13: SHE NEVER ARRIVES
export const NeverArrives: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
    <Card x={340} y={420} w={400} h={440} at={0} bg="#fffaf0" pad={0}>
      <div style={{background: RED, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 38, letterSpacing: 4, color: PAPER_T}}>MAR 1918</div>
      <div style={{fontFamily: F.head, fontSize: 250, textAlign: 'center', color: INK, lineHeight: 1.3}}>13</div>
    </Card>
    <Stamp text="never arrived" at={cue.w('never')} x={540} y={1060} rot={-7} size={100} color="#ff5a48" />
    <Specks night />
  </AbsoluteFill>
);

// 8 — NO SOS · NO LIFEBOATS · NO WRECKAGE · NO BODIES → 306 GONE
export const NoTrace: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const g = cue.w('hundred');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < g ? (
        <>
          <Kicker text="THE SEARCH FINDS" at={0} />
          <Row t="SOS" at={cue.w('SOS')} y={330} />
          <Row t="LIFEBOATS" at={cue.w('lifeboats')} y={510} />
          <Row t="WRECKAGE" at={cue.w('wreckage')} y={690} />
          <Row t="BODIES" at={cue.w('bodies')} y={870} />
        </>
      ) : (
        <>
          <Kicker text="ALL ABOARD" at={g} align="center" y={540} />
          <BigNum text="306" id="gone" at={g} x={540} y={980} size={380} />
          <Head text="Gone" at={cue.w('gone')} x={0} width={1080} y={1040} size={150} color={RED} shadow="none" align="center" />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — THE NAVY SEARCHES FOR WEEKS · WILSON: "ONLY GOD AND THE SEA KNOW…"
export const Wilson: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pr = cue.w('President');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < pr ? (
        <>
          <Title kicker="THE NAVY SEARCHES FOR WEEKS" text="Nothing" size={170} />
          <Sea y={1000} />
          {[0, 1, 2].map((i) => {
            const sx = interpolate(frame, [0, pr], [180 + i * 300, 260 + i * 300]);
            return <div key={i} style={{position: 'absolute', left: sx - 60, top: 640, width: 120, height: 380, background: `linear-gradient(${HI}aa, transparent)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', transform: `rotate(${Math.sin(frame / 12 + i) * 14}deg)`, transformOrigin: '50% 0'}} />;
          })}
          <Collier x={540} y={1020} s={0.5} at={-30} tint="#8a8f99" />
        </>
      ) : (
        <>
          <Kicker text="PRESIDENT WOODROW WILSON" at={pr} />
          <Exhibit src={`${PH}wilson.jpg`} label="WILSON · 1919" credit={CR.wilson} at={pr} x={GM} y={340} w={380} h={480} rot={0} pos="50% 25%" />
          <Card x={GM} y={930} w={920} at={pr + 6} bg="#fffaf0" pad={34}>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: INK}}>
              “Only God and the sea know what happened to <span style={{color: RED}}>the great ship.</span>”
            </div>
          </Card>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — RE-HOOK: SO WHAT DID HAPPEN? THEORY 1: THE CAPTAIN
export const Rehook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const t1 = cue.w('theories');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text={frame < t1 ? 'SO' : 'THEORY 1'} at={frame < t1 ? 0 : t1} color={HI} align="center" y={560} />
      <Head text={frame < t1 ? 'What happened?' : 'The captain?'} at={frame < t1 ? 2 : t1} x={0} width={1080} y={612} size={170} color={frame < t1 ? PAPER_T : HI} shadow="none" align="center" stagger={1.2} />
      {frame >= t1 ? <Captain x={540} y={1340} s={1} at={t1 + 2} /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 11 — TRAITOR? GERMAN RECORDS: NO SUBMARINE CLAIMED HER · NO CAPTURE
export const Records: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const rec = cue.w('records');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SABOTAGE? HANDED TO THE ENEMY?" text="After the war" size={150} />
      {frame >= rec ? (
        <Card x={GM + 60} y={640} w={800} h={620} at={rec} bg="#fffaf0" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: RED}}>GERMAN NAVAL RECORDS · 1914–1918</div>
          <div style={{height: 5, background: INK, margin: '14px 0 24px'}} />
          {Array.from({length: 7}, (_, i) => <div key={i} style={{height: 18, width: `${60 + ((i * 37) % 35)}%`, background: '#c9c2b0', marginBottom: 22}} />)}
        </Card>
      ) : null}
      <Stamp text="no submarine" at={cue.w('submarine')} x={540} y={900} rot={-7} size={84} />
      <Stamp text="no capture" at={cue.w('capture')} x={560} y={1100} rot={5} size={84} />
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — 1941: SISTER SHIPS PROTEUS & NEREUS VANISH IN THE SAME WATERS
export const Sisters: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="1941 · HER SISTER SHIPS" text="Two more vanish" size={128} />
      <Exhibit src={`${PH}proteus.jpg`} label="PROTEUS" credit={CR.proteus} at={cue.w('sister')} x={GM} y={640} w={440} h={330} rot={0} />
      <Exhibit src={`${PH}nereus.jpg`} label="NEREUS" credit={CR.nereus} at={cue.w('weeks')} x={560} y={640} w={440} h={330} rot={0} />
      {frame >= cue.w('ore') ? <Chip x={GM} y={1090} at={cue.w('ore')} size={32} bg={INK}>BOTH FULL OF HEAVY ORE</Chip> : null}
      {frame >= cue.w('help') ? <Chip x={GM} y={1180} at={cue.w('help')} size={32} bg={RED}>NO DISTRESS CALL · NO WRECK</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — THREE SHIPS, SAME DESIGN, SAME CARGO, ALL GONE
export const Three: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const gone = cue.w('gone');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="SAME DESIGN · SAME CARGO" at={0} color={HI} />
      <Head text={frame < gone ? 'Three ships' : 'All gone'} at={frame < gone ? 2 : gone} x={GM} y={322} size={170} color={frame < gone ? PAPER_T : HI} shadow="none" />
      {['CYCLOPS · 1918', 'PROTEUS · 1941', 'NEREUS · 1941'].map((t, i) => {
        const at = [0, cue.w('design'), cue.w('cargo')][i];
        if (frame < at) return null;
        return (
          <React.Fragment key={t}>
            <Collier x={540} y={720 + i * 230} s={0.62} at={at} ghost={frame >= gone + i * 4} line={PAPER_T} />
            <div style={{position: 'absolute', left: GM, top: 740 + i * 230, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: PAPER_T}}>{t}</div>
          </React.Fragment>
        );
      })}
      <Specks night />
    </AbsoluteFill>
  );
};

// 14 — THE SHIP ITSELF: TOO MUCH WEIGHT, ONE ENGINE, MAYBE A STORM → BROKE APART IN MINUTES
export const Theory: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const br = cue.w('broken');
  const split = p(frame, br, 24);
  const sink = p(frame, br + 12, 40);
  const storm = cue.w('storm');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="WHAT MANY EXPERTS THINK" text="The ship itself" size={150} />
      {[['TOO MUCH WEIGHT', cue.w('weight')], ['ONE ENGINE', cue.w('engine')], ['A STORM?', storm]].map(([t, at], i) =>
        frame >= (at as number) && frame < br ? <Chip key={t as string} x={GM + [0, 380, 680][i]} y={620} at={at as number} size={30} bg={i === 2 ? RED : INK}>{t}</Chip> : null,
      )}
      <Sea y={1080} />
      {frame >= storm ? Array.from({length: 14}, (_, i) => <div key={i} style={{position: 'absolute', left: ((i * 83 + frame * 9) % 1100) - 20, top: 700 + ((i * 131 + frame * 22) % 360), width: 4, height: 50, background: OVER, opacity: 0.5, transform: 'rotate(18deg)'}} />) : null}
      <Collier x={540} y={1100} s={1} at={0} split={split} sink={sink * 1.4} />
      <Sea y={1150} front />
      {frame >= br ? <Stamp text="in minutes" at={cue.w('minutes')} x={540} y={780} rot={-6} size={78} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — LEGEND: THE BERMUDA TRIANGLE · TRUTH: WRECK NEVER FOUND
export const Legend: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const tri = cue.w('Bermuda');
  const nf = cue.w('never');
  const draw = p(frame, tri, 20);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AND SO A LEGEND WAS BORN" text="Bermuda Triangle" size={112} />
      <Card x={GM} y={620} w={920} h={640} at={0} bg={SEA} pad={0}>
        <svg width={906} height={626} viewBox="0 0 906 626">
          <path d="M0 0 H250 Q230 140 290 260 Q330 340 280 420 Q250 470 200 460 Q150 380 120 300 Q60 280 0 300 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <path d="M420 560 Q520 540 600 570 Q520 590 430 585 Z" fill="#cfd8b6" stroke={INK} strokeWidth={5} />
          <circle cx={700} cy={140} r={10} fill="#cfd8b6" stroke={INK} strokeWidth={5} />
          <path d="M235 440 L700 140 L560 570 Z" fill={RED} fillOpacity={0.12 * draw} stroke={RED} strokeWidth={8} strokeDasharray="1400" strokeDashoffset={1400 * (1 - draw)} strokeLinejoin="round" />
          <text x={235} y={490} fontFamily={F.mono} fontWeight={800} fontSize={22} fill={INK}>MIAMI</text>
          <text x={640} y={120} fontFamily={F.mono} fontWeight={800} fontSize={22} fill={INK}>BERMUDA</text>
          <text x={470} y={610} fontFamily={F.mono} fontWeight={800} fontSize={22} fill={INK}>PUERTO RICO</text>
        </svg>
      </Card>
      <Stamp text="wreck never found" at={nf} x={540} y={1180} rot={-5} size={70} />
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
      <Title kicker="STORM? SABOTAGE?" text="Your theory?" align="center" size={150} />
      <Chip x={360} y={540} at={cue.w('comments')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('cyclops/cta/roanoke.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -50, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · 115 VANISHED</div>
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
export const CyclopsThumb: React.FC = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={radial(540, 1150, 460, 0.6)} color={HI} blend={false} step={20} />
    <div style={{position: 'absolute', left: 80, top: 170, fontFamily: F.head, fontSize: 140, lineHeight: 1.06, color: PAPER_T, whiteSpace: 'nowrap'}}>306 VANISHED.<br /><span style={{color: HI}}>NO SOS.</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: '#1f2846', borderTop: `8px solid ${INK}`}} />
    <Collier x={540} y={1200} s={1.05} at={-30} sink={0.1} split={0.3} tint="#8a96b8" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1265, bottom: 0, background: '#1f2846', opacity: 0.8}} />
    <Stamp text="never found" at={-10} x={540} y={680} rot={-6} size={84} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, background: PAPER_T, padding: '8px 24px'}}>USS CYCLOPS · 1918</span>
    </div>
    <Specks night />
  </AbsoluteFill>
);

export {Pin, Route};

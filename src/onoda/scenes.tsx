import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, OVER, Paper, Person, Pin, RED, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'onoda/photos/';
const CR = {
  young: 'Hiroo Onoda, c. 1944 · unknown author · public domain',
  surrender: 'Onoda hands over his sword, Manila, March 1974 · Malacañang Palace · public domain',
  marcos: 'Onoda and President Marcos, March 1974 · Malacañang Palace · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const LEAF = '#2f5a3e';
const LEAF2 = '#3f7550';
const GM = 80;

/* ---------- drawn props ---------- */

/** Palm tree, base at (x, y). */
const Palm: React.FC<{x: number; y: number; s?: number; fill?: string; sway?: number}> = ({x, y, s = 1, fill = LEAF, sway = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 0 Q-18 -150 8 -300 L22 -300 Q6 -150 12 0 Z" fill="#6b4f33" stroke={INK} strokeWidth={6} />
    <g transform={`translate(14 -300) rotate(${sway})`}>
      {[-150, -110, -70, -30, 10, 50].map((a) => (
        <path key={a} d="M0 0 Q70 -40 150 10 Q80 0 0 12 Z" fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${a})`} />
      ))}
    </g>
  </g>
);

/** Jungle band across the bottom of the visual zone. */
const Jungle: React.FC<{y?: number; night?: boolean}> = ({y = 1330, night = false}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 18) * 3;
  const f1 = night ? '#1f3b2b' : LEAF;
  const f2 = night ? '#2a4a37' : LEAF2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={`M0 ${y - 150} Q200 ${y - 260} 420 ${y - 170} T820 ${y - 190} T1080 ${y - 150} L1080 ${y} L0 ${y} Z`} fill={f2} stroke={INK} strokeWidth={6} opacity={0.9} />
      <Palm x={120} y={y} s={1.1} fill={f1} sway={sway} />
      <Palm x={930} y={y} s={1.25} fill={f1} sway={-sway} />
      <Palm x={700} y={y} s={0.8} fill={f2} sway={sway} />
      {Array.from({length: 9}, (_, i) => (
        <ellipse key={i} cx={60 + i * 125} cy={y - 10} rx={90} ry={50} fill={i % 2 ? f1 : f2} stroke={INK} strokeWidth={5} />
      ))}
    </svg>
  );
};

/** Rifle, side view. */
const Rifle: React.FC<{x: number; y: number; s?: number; rot?: number; at?: number}> = ({x, y, s = 1, rot = 0, at = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={700 * s} height={140 * s} viewBox="0 0 700 140" style={{position: 'absolute', left: x - 350 * s, top: y - 70 * s, transform: `rotate(${rot}deg) scale(${e.s})`, overflow: 'visible'}}>
      <path d="M20 70 L240 58 L250 96 L170 120 L30 104 Z" fill="#8a5a35" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={240} y={52} width={300} height={26} fill="#5f4430" stroke={INK} strokeWidth={6} />
      <rect x={300} y={44} width={400} height={14} fill="#55595f" stroke={INK} strokeWidth={5} />
      <path d="M300 78 Q310 100 290 104" stroke={INK} strokeWidth={6} fill="none" />
    </svg>
  );
};

/** Paper leaflet / document with typed lines. */
const Leaflet: React.FC<{x: number; y: number; w?: number; lines: string[]; at: number; rot?: number; size?: number; head?: string}> = ({x, y, w = 600, lines, at, rot = -4, size = 64, head}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const flut = Math.sin((frame - at) / 9) * 1.5;
  return (
    <div style={{position: 'absolute', left: x, top: y + e.y, width: w, transform: `rotate(${rot + flut}deg) scale(${e.s})`, background: '#fbf6e8', border: `7px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '26px 32px'}}>
      {head ? <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED, marginBottom: 12}}>{head}</div> : null}
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: F.head, fontSize: size, lineHeight: 1.05, color: INK}}>{l}</div>
      ))}
    </div>
  );
};

/** Typed order / message card. */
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

/** Simple unmarked plane, side view, flying right. */
const PlaneSide: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={340 * s} height={120 * s} viewBox="0 0 340 120" style={{position: 'absolute', left: x - 170 * s, top: y - 60 * s, overflow: 'visible'}}>
    <path d="M10 60 Q60 40 280 46 Q330 52 330 62 Q320 74 280 76 L40 76 Z" fill="#9aa3ad" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M140 60 L210 60 L180 112 L150 112 Z" fill="#7b848f" stroke={INK} strokeWidth={5} />
    <path d="M20 60 L0 18 L40 18 L60 56 Z" fill="#7b848f" stroke={INK} strokeWidth={5} />
  </svg>
);

/** Loudspeaker horn with sound waves. */
const Speaker: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <svg width={600} height={400} style={{position: 'absolute', left: x - 150, top: y - 200, transform: `scale(${e.s})`, overflow: 'visible'}}>
      <path d="M20 160 L90 160 L240 70 L240 330 L90 240 L20 240 Z" fill={HI} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[0, 1, 2].map((k) => {
        const t = ((frame - at) / 20 + k / 3) % 1;
        return <path key={k} d={`M${280 + t * 220} ${200 - 60 - t * 80} Q${320 + t * 250} 200 ${280 + t * 220} ${200 + 60 + t * 80}`} stroke={INK} strokeWidth={9} fill="none" opacity={1 - t} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Little drawn tent. */
const Tent: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={360 * s} height={220 * s} viewBox="0 0 360 220" style={{position: 'absolute', left: x - 180 * s, top: y - 220 * s}}>
    <path d="M20 210 L180 20 L340 210 Z" fill="#d8a441" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M180 20 L140 210 L220 210 Z" fill="#7a5a26" stroke={INK} strokeWidth={6} />
  </svg>
);

/** Philippines map (stylised Luzon + Mindoro + Lubang). */
const MAP = {x: GM, y: 640, w: 920, h: 620, lon0: 117.5, lon1: 125.5, lat0: 11.5, lat1: 18.9};
const geo = (lon: number, lat: number): [number, number] => [MAP.x + ((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.w, MAP.y + ((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)) * MAP.h];
const poly = (pts: number[][]) => pts.map(([lo, la]) => geo(lo, la).join(',')).join(' ');
const LUZON = [[120.6, 18.5], [122.2, 18.5], [122.5, 17.0], [122.0, 16.2], [121.6, 15.8], [121.7, 14.2], [122.4, 14.0], [124.0, 13.0], [124.0, 12.5], [123.2, 12.9], [122.5, 13.5], [121.5, 13.8], [120.9, 13.7], [120.6, 14.4], [120.9, 14.6], [120.6, 14.9], [120.0, 14.8], [119.8, 16.3], [120.3, 16.6], [120.4, 18.0]];
const MINDORO = [[120.3, 13.5], [121.2, 13.6], [121.5, 13.0], [121.2, 12.2], [120.4, 12.3], [120.8, 12.9]];
const LUBANG = geo(120.12, 13.82);
const MANILA = geo(120.98, 14.6);
const PhilMap: React.FC<{at?: number; children?: React.ReactNode}> = ({at = 0, children}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <AbsoluteFill style={{transform: `translateY(${e.y}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} rx={10} fill="#bcd3e6" stroke={INK} strokeWidth={7} />
        <polygon points={poly(LUZON)} fill="#e6d7b2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={poly(MINDORO)} fill="#e6d7b2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={LUBANG[0]} cy={LUBANG[1]} rx={22} ry={11} fill={HI} stroke={INK} strokeWidth={5} />
        <text x={MAP.x + 24} y={MAP.y + MAP.h - 24} fontFamily={F.mono} fontWeight={800} fontSize={26} letterSpacing={3} fill={INK} opacity={0.6}>SOUTH CHINA SEA</text>
        <text x={geo(121.6, 17.2)[0]} y={geo(121.6, 17.2)[1]} fontFamily={F.mono} fontWeight={800} fontSize={24} letterSpacing={3} fill={INK} opacity={0.6}>LUZON</text>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Checklist card (Suzuki's plan). */
const Checklist: React.FC<{items: {t: string; at: number; mark?: '✓' | '✕'; markAt?: number}[]; at: number; y?: number}> = ({items, at, y = 640}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>THE PLAN · IN THAT ORDER</div>
      <div style={{padding: '18px 30px 26px'}}>
        {items.map((it, i) => {
          const on = frame >= it.at;
          const m = it.mark && frame >= (it.markAt ?? 1e9);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, height: 120, opacity: on ? 1 : 0, transform: `translateX(${on ? 0 : -30}px)`}}>
              <div style={{width: 84, height: 84, border: `7px solid ${INK}`, background: '#fff', fontFamily: F.head, fontSize: 80, lineHeight: '78px', textAlign: 'center', color: it.mark === '✕' ? RED : '#2f7d4f', transform: `scale(${m ? enter(frame, it.markAt ?? 0).s : 1})`}}>{m ? it.mark : ''}</div>
              <div style={{fontFamily: F.head, fontSize: 76, color: INK, lineHeight: 1}}>{i + 1}. {it.t}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

/* ---------- scenes ---------- */

// 0 — HOOK: March 1974 · a soldier walks out of the jungle, rifle in hand · WWII never ended for him
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nev = cue.w('never');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text="MARCH 1974" at={0} x={GM} y={290} size={170} color={PAPER_T} shadow="none" />
      <Exhibit src={`${PH}surrender.jpg`} label="LUBANG → MANILA · MARCH 1974" credit={CR.surrender} at={0} x={GM} y={560} w={920} h={560} rot={0} pos="70% 30%" />
      {frame >= cue.w('rifle') ? <Chip x={GM + 20} y={1180} at={cue.w('rifle')} size={38} bg={INK}>RIFLE STILL WORKING</Chip> : null}
      {frame >= cue.w('World') ? <Chip x={GM + 20} y={1265} at={cue.w('World')} size={38} bg={RED}>WWII ENDED IN 1945</Chip> : null}
      {frame >= nev ? <Stamp text="still at war" at={nev} x={540} y={980} rot={-7} size={110} /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — 29 years · why still fighting? · why was the man who found him hunting a yeti? (master loop)
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const why = cue.w('why');
  const yeti = cue.w('yeti');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="AUGUST 1945 → MARCH 1974" text="The last soldier" at={2} size={150} color={RED} shadow="none" />
      {frame < why ? (
        <>
          <BigNum text="29" id="n29" x={540} y={1060} size={520} at={4} />
          <Chip x={330} y={1240} at={8} size={40} bg={INK}>YEARS AFTER THE WAR</Chip>
        </>
      ) : (
        <Card x={GM} y={640} w={920} h={580} at={why} bg="#fffaf0" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>THE QUESTIONS</div>
          <div style={{fontFamily: F.head, fontSize: 100, color: INK, lineHeight: 1.04, marginTop: 14}}>WHY WAS HE STILL FIGHTING?</div>
          {frame >= yeti - 24 ? <div style={{fontFamily: F.head, fontSize: 100, color: RED, lineHeight: 1.04, marginTop: 18}}>WHY WAS HIS FINDER HUNTING A YETI?</div> : null}
        </Card>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — Hiroo Onoda, guerrilla-trained lieutenant · 1944 sent to Lubang, near Manila
export const Who: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sent = cue.w('sent');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < sent ? 'IMPERIAL JAPANESE ARMY · INTELLIGENCE' : 'DECEMBER 1944'} text={frame < sent ? 'Hiroo Onoda' : 'Lubang island'} at={frame < sent ? 2 : sent} size={150} color={frame < sent ? INK : RED} />
      {frame < sent ? (
        <>
          <Exhibit src={`${PH}young.jpg`} label="LT. HIROO ONODA · AGE 22" credit={CR.young} at={4} x={250} y={600} w={580} h={640} rot={0} pos="50% 30%" />
          {frame >= cue.w('guerrilla') ? <Chip x={GM} y={1300} at={cue.w('guerrilla')} size={36} bg={RED}>TRAINED IN GUERRILLA WAR</Chip> : null}
        </>
      ) : (
        <PhilMap at={sent}>
          <Pin x={MANILA[0]} y={MANILA[1] - 10} label="MANILA" at={cue.w('Manila')} color={INK} />
          <Pin x={LUBANG[0]} y={LUBANG[1] - 14} label="LUBANG" at={cue.w('Lubang')} below />
        </PhilMap>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — orders: never surrender, never take your own life · "whatever happens, we'll come back for you"
export const Orders: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pr = cue.w('promised');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="HIS ORDERS · 1944" text={frame < pr ? 'Never surrender' : 'A promise'} at={frame < pr ? 2 : pr} size={150} color={frame < pr ? INK : RED} />
      <MsgCard head="ORDERS · LT. ONODA" text={'1. NEVER SURRENDER\n2. NEVER TAKE YOUR\n   OWN LIFE'} at={4} y={620} size={62} cps={1.3} />
      {frame >= pr ? <Leaflet x={GM + 40} y={1000} w={840} at={pr} rot={2} size={58} head="HIS COMMANDER" lines={['“WHATEVER HAPPENS,', 'WE’LL COME BACK FOR YOU.”']} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — 1945 Americans land · Onoda + 3 flee to the hills · leaflet: the war is over
export const Hills: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fled = cue.w('fled');
  const lf = cue.w('leaflet');
  const run = p(frame, fled, 60);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="FEBRUARY 1945" text={frame < lf ? 'Into the hills' : 'A leaflet'} at={frame < lf ? 2 : lf} size={150} color={frame < lf ? INK : RED} />
      <Jungle y={1300} />
      {frame >= fled && frame < lf
        ? [0, 1, 2, 3].map((i) => <Person key={i} x={260 + i * 150 + run * 200} y={1180 - run * 120} s={0.8} at={fled + i * 3} fill={i === 0 ? RED : OVER} bob={1} num={i === 0 ? 'ONODA' : undefined} />)
        : null}
      {frame >= cue.w('American') && frame < fled ? <Chip x={GM} y={640} at={cue.w('American')} size={38} bg={INK}>US TROOPS LAND ON LUBANG</Chip> : null}
      {frame >= lf ? <Leaflet x={200} y={640} w={680} at={lf} size={84} head="LEAFLET · OCTOBER 1945" lines={['THE WAR', 'IS OVER.']} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — they call it a trick · planes drop the surrender order · he finds mistakes · fake
export const Trick: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pl = cue.w('planes');
  const mis = cue.w('mistakes');
  const fk = cue.w('fake');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LATE 1945" text={frame < pl ? 'A trick?' : 'The surrender order'} at={frame < pl ? 2 : pl} size={frame < pl ? 160 : 120} color={frame < pl ? RED : INK} />
      {frame < pl ? (
        <>
          <Leaflet x={200} y={660} w={680} at={0} size={84} head="LEAFLET · OCTOBER 1945" lines={['THE WAR', 'IS OVER.']} />
          <Stamp text="trick" at={cue.w('trick')} x={540} y={940} rot={-8} size={130} />
        </>
      ) : (
        <>
          <PlaneSide x={-200 + p(frame, pl, 80) * 1400} y={700} s={1} />
          {Array.from({length: 10}, (_, i) => {
            const t = frame - pl - 10 - i * 4;
            if (t < 0) return null;
            return <div key={i} style={{position: 'absolute', left: 120 + i * 85 + Math.sin(t / 7 + i) * 30, top: 720 + Math.min(t * 7, 380 + (i % 3) * 40), width: 60, height: 42, background: '#fbf6e8', border: `4px solid ${INK}`, transform: `rotate(${Math.sin(t / 5 + i) * 30}deg)`}} />;
          })}
          {frame >= mis ? <Leaflet x={GM + 40} y={760} w={840} at={mis} rot={1} size={54} head="SURRENDER ORDER · 14TH AREA ARMY" lines={['ALL UNITS: CEASE', 'FIGHTING AND SURRENDER']} /> : null}
          {frame >= mis + 10 ? <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><ellipse cx={720} cy={960} rx={190} ry={60} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={1300} strokeDashoffset={1300 * (1 - p(frame, mis + 10, 16))} /></svg> : null}
          {frame >= fk ? <Stamp text="fake" at={fk} x={540} y={1180} rot={-8} size={120} /> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — the war goes on, year after year · bananas, coconuts, stolen rice
export const Years: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yr = Math.min(1972, 1946 + Math.floor(Math.max(0, frame - 6) / 3));
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LUBANG · YEAR AFTER YEAR" text="The war goes on" at={2} size={140} />
      <Card x={GM + 160} y={620} w={600} h={300} at={4} bg="#fffaf0" pad={0}>
        <div style={{background: RED, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '10px 22px'}}>CALENDAR</div>
        <div style={{fontFamily: F.head, fontSize: 190, color: INK, textAlign: 'center', lineHeight: '240px', fontVariantNumeric: 'tabular-nums'}}>{yr}</div>
      </Card>
      {[['BANANAS', 'banana'], ['COCONUTS', 'coconuts'], ['STOLEN RICE', 'rice']].map(([t, w], i) => (frame >= cue.w(w) ? <Chip key={t} x={GM + i * 300} y={940} at={cue.w(w)} size={36} bg={i === 2 ? RED : INK}>{t}</Chip> : null))}
      <Jungle y={1330} />
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — one man walks away and surrenders (1949/50) · another shot dead (1954) · proof the enemy is out there
export const Men: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wa = cue.w('walked');
  const sh = cue.w('shot');
  const en = cue.w('enemy');
  const go = p(frame, wa, 50);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="FOUR MEN" text={frame < en ? 'Then three, then two' : '“Proof”'} at={frame < en ? 2 : en} size={140} color={frame < en ? INK : RED} />
      <Jungle y={1340} />
      <Person x={260} y={1050} s={1} at={4} fill={RED} num="ONODA" />
      <Person x={450} y={1050} s={1} at={6} fill={OVER} />
      <Person x={640 + go * 400} y={1050} s={1} at={8} fill={OVER} ghost={frame >= wa} bob={frame >= wa ? 1 : 0} />
      <div style={{position: 'absolute', inset: 0, opacity: frame >= sh ? 0.25 : 1}}><Person x={830} y={1050} s={1} at={10} fill={OVER} /></div>
      {frame >= wa ? <Chip x={560} y={1130} at={wa} size={32} bg={INK}>1949 · ONE WALKS AWAY</Chip> : null}
      {frame >= sh ? <Chip x={560} y={1200} at={sh} size={32} bg={RED}>1954 · ONE SHOT DEAD</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — Japan sends search teams and family letters · a loudspeaker calls his name · his own brother
export const Brother: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ls = cue.w('loudspeaker');
  const br = cue.w('brother');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="JAPAN SEARCHES" text={frame < ls ? 'Letters from home' : frame < br ? '“Hiroo!”' : 'His own brother'} at={frame < ls ? 2 : frame < br ? ls : br} size={140} color={frame < br ? INK : RED} />
      {frame < ls ? (
        <>
          <Leaflet x={GM} y={650} w={460} at={cue.w('search')} rot={-6} size={52} head="SEARCH TEAM" lines={['COME OUT.', 'THE WAR', 'IS OVER.']} />
          <Leaflet x={520} y={720} w={460} at={cue.w('family')} rot={5} size={52} head="FROM YOUR FAMILY" lines={['WE ARE', 'WAITING', 'FOR YOU.']} />
        </>
      ) : (
        <>
          <Speaker x={300} y={900} at={ls} />
          {frame >= br ? <Chip x={GM} y={1180} at={br} size={40} bg={RED}>THE VOICE OF HIS BROTHER</Chip> : null}
        </>
      )}
      <Jungle y={1340} />
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — he hears him and stays hidden · thinks it is a trick · 1959 Japan declares him dead
export const Dead: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const de = cue.w('dead');
  const y59 = cue.w('1959');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < y59 ? 'BEHIND THE LEAVES' : 'TOKYO · 1959'} text={frame < y59 ? 'He stays hidden' : 'Declared dead'} at={frame < y59 ? 2 : y59} size={150} color={frame < y59 ? INK : RED} />
      {frame < y59 ? (
        <>
          <Person x={540} y={1080} s={1.1} at={4} fill={RED} />
          <Jungle y={1340} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={360 + i * 60} cy={1000 + (i % 2) * 70} rx={90} ry={44} fill={i % 2 ? LEAF : LEAF2} stroke={INK} strokeWidth={5} />)}
          </svg>
          {frame >= cue.w('trick') ? <Chip x={GM} y={660} at={cue.w('trick')} size={36} bg={INK}>“AN ENEMY TRICK”</Chip> : null}
        </>
      ) : (
        <>
          <Card x={GM + 60} y={640} w={800} h={560} at={y59} bg="#fffaf0" pad={40}>
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>GOVERNMENT OF JAPAN · RECORD</div>
            <div style={{fontFamily: F.head, fontSize: 90, color: INK, lineHeight: 1.05, marginTop: 20}}>ONODA, HIROO</div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: INK, marginTop: 20}}>Second lieutenant</div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: INK, marginTop: 10}}>Status: missing</div>
          </Card>
          {frame >= de ? <Stamp text="dead" at={de} x={540} y={1060} rot={-9} size={150} /> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — but he wasn't · what the legend leaves out · to the people of Lubang he was no hero
export const Truth: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const lo = cue.w('legend');
  const nh = cue.w('hero');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="BUT HE WASN’T DEAD" text={frame < lo ? 'Still out there' : 'Legend vs truth'} at={frame < lo ? 2 : lo} size={140} color={frame < lo ? INK : RED} />
      {frame >= lo ? (
        <>
          <Card x={GM} y={640} w={440} h={520} at={lo} bg="#fffaf0" pad={30}>
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: OVER}}>THE LEGEND</div>
            <div style={{fontFamily: F.head, fontSize: 84, color: INK, lineHeight: 1.05, marginTop: 20}}>A LOYAL SOLDIER LOST IN TIME</div>
          </Card>
          <Card x={560} y={640} w={440} h={520} at={cue.w('people')} bg={INK} pad={30}>
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: HI}}>ON LUBANG</div>
            <div style={{fontFamily: F.head, fontSize: 84, color: PAPER_T, lineHeight: 1.05, marginTop: 20}}>A GUNMAN IN THE HILLS</div>
          </Card>
          {frame >= nh ? <Stamp text="no hero" at={nh} x={540} y={1240} rot={-6} size={100} /> : null}
        </>
      ) : (
        <Rifle x={540} y={900} s={1.3} rot={-8} at={4} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — believed to have killed about 30 local people (counts only, no names)
export const Toll: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n = cue.w('30');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LUBANG · 1945–1972" text="The cost" at={2} size={150} />
      {frame >= n ? <BigNum text="~30" id="n30" x={540} y={1020} size={440} at={n} fill={RED} dots="#8f231d" /> : null}
      {frame >= n ? <Chip x={GM + 40} y={1220} at={n + 8} size={34} bg={INK}>LOCAL PEOPLE KILLED, BY MOST ACCOUNTS</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — 1972 police shoot his last companion · alone and still at war · who could reach him?
export const Alone: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sh = cue.w('shot');
  const re = cue.w('reach');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(220, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Head text={frame < re ? 'OCTOBER 1972' : 'WHO COULD REACH HIM?'} at={frame < re ? 0 : re} x={GM} y={290} size={frame < re ? 150 : 110} color={frame < re ? PAPER_T : HI} shadow="none" />
      <Jungle y={1340} night />
      <Person x={460} y={1060} s={1.1} at={2} fill={RED} num="ONODA" />
      <div style={{opacity: frame >= sh ? 0.15 : 1}}><Person x={660} y={1060} s={1.1} at={4} fill={OVER} /></div>
      {frame >= sh ? <Chip x={GM} y={1150} at={sh} size={34} bg={RED}>LAST COMPANION KILLED</Chip> : null}
      {frame >= cue.w('alone') ? <Chip x={GM} y={1225} at={cue.w('alone')} size={34} bg={INK}>ALONE · AGE 50 · STILL AT WAR</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

const PLAN = (cue: Cues) => [
  {t: 'LT. ONODA', at: cue.w('Lieutenant')},
  {t: 'A PANDA', at: cue.w('panda')},
  {t: 'THE YETI', at: cue.w('Abominable')},
];

// 13 — not an army: 24-year-old dropout Norio Suzuki · find Onoda, a panda, the Abominable Snowman
export const Suzuki: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const se = cue.w('set');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="TOKYO · 1974" text={frame < cue.w('dropout') - 6 ? 'Not an army' : 'Norio Suzuki, 24'} at={frame < cue.w('dropout') - 6 ? 0 : cue.w('dropout') - 6} size={130} color={frame < cue.w('dropout') - 6 ? RED : INK} />
      {frame < se ? (
        <>
          <Person x={540} y={1080} s={1.3} at={cue.w('dropout')} fill={HI} />
          <Chip x={330} y={1250} at={cue.w('dropout')} size={36} bg={INK}>UNIVERSITY DROPOUT</Chip>
        </>
      ) : (
        <Checklist at={se} y={640} items={PLAN(cue)} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — he camps alone · day 4 · a thin man with a rifle walks up · it was Onoda
export const Found: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fo = cue.w('four');
  const ri = cue.w('rifle');
  const on = cue.w('Onoda');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(220, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Head text={frame < on ? (frame < fo ? 'CAMPING ALONE' : 'DAY 4') : 'IT WAS ONODA'} at={frame < fo ? 0 : frame < on ? fo : on} x={GM} y={290} size={150} color={frame < on ? PAPER_T : HI} shadow="none" />
      <Tent x={380} y={1200} s={1.1} />
      <Person x={600} y={1100} s={1} at={4} fill={HI} />
      {frame >= ri ? <Person x={1000 - p(frame, ri, 40) * 180} y={1100} s={1} at={ri} fill={RED} bob={frame < ri + 40 ? 1 : 0} num={frame >= on ? 'ONODA' : undefined} /> : null}
      {frame >= ri ? <Rifle x={880 - p(frame, ri, 40) * 180} y={1000} s={0.4} rot={-60} at={ri} /> : null}
      {frame >= on ? <Chip x={GM} y={680} at={on} size={34} bg={RED}>20 FEBRUARY 1974</Chip> : null}
      <Jungle y={1340} night />
      <Specks night />
    </AbsoluteFill>
  );
};

// 15 — refuses to come home · only if his commander orders it · was that man even alive?
export const Condition: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const al = cue.w('alive');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ONE CONDITION" text={frame < al ? 'Only on orders' : 'Is he alive?'} at={frame < al ? 2 : al} size={150} color={frame < al ? INK : RED} />
      <MsgCard head="ONODA’S CONDITION" text={'I SURRENDER ONLY\nIF MY COMMANDER\nORDERS IT.'} at={cue.w('only')} y={640} size={66} cps={1.4} />
      {frame >= al ? <div style={{position: 'absolute', left: 540, top: 1000, transform: `translateX(-50%) scale(${enter(frame, al).s})`, fontFamily: F.head, fontSize: 260, color: RED, lineHeight: 1}}>?</div> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — he was: Major Taniguchi, now a bookseller, keeps his promise · 9 March 1974 reads the final order
export const Order: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const mar = cue.w('March');
  const st = cue.w('stop');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < mar ? 'HE WAS ALIVE' : 'LUBANG · 9 MARCH 1974'} text={frame < mar ? 'Major Taniguchi' : 'The final order'} at={frame < mar ? 2 : mar} size={140} color={frame < mar ? INK : RED} />
      {frame < mar ? (
        <>
          <Person x={400} y={1080} s={1.2} at={4} fill={OVER} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={600 + (k % 2) * 14} y={1150 - k * 52} width={260} height={46} fill={[RED, HI, OVER, '#7a5a26', RED][k]} stroke={INK} strokeWidth={6} opacity={enter(frame, cue.w('bookseller') + k * 2).on ? 1 : 0} />)}
          </svg>
          {frame >= cue.w('bookseller') ? <Chip x={600} y={1210} at={cue.w('bookseller')} size={32} bg={INK}>NOW A BOOKSELLER</Chip> : null}
          {frame >= cue.w('promise') ? <Chip x={GM} y={660} at={cue.w('promise')} size={34} bg={RED}>“WE’LL COME BACK FOR YOU” ✓</Chip> : null}
        </>
      ) : (
        <MsgCard head="ORDER · CHIEF OF STAFF, 14TH AREA ARMY" text={'ALL COMBAT ACTIVITY\nMUST CEASE.'} at={cue.w('read')} y={660} size={70} cps={1.4} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — salutes, hands over his sword · Marcos pardons him · Japan welcomes him home a hero
export const Sword: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="MANILA · MARCH 1974" text="The sword" at={2} size={160} />
      <Exhibit src={`${PH}marcos.jpg`} label="ONODA HANDS HIS SWORD TO PRESIDENT MARCOS" credit={CR.marcos} at={4} x={GM} y={600} w={920} h={620} rot={0} pos="50% 40%" />
      {frame >= cue.w('pardoned') ? <Chip x={GM + 20} y={1270} at={cue.w('pardoned')} size={36} bg={RED}>PARDONED</Chip> : null}
      {frame >= cue.w('hero') ? <Chip x={400} y={1270} at={cue.w('hero')} size={36} bg={INK}>A HERO’S WELCOME IN JAPAN</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — died 2014, aged 91 · the yeti hunter: found his panda · 1986 Himalayan avalanche, still looking for the yeti
export const Yeti: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const yh = cue.w('yeti');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < yh ? 'ONODA · 1922–2014' : 'REMEMBER THE YETI HUNTER?'} text={frame < yh ? 'Aged 91' : 'Norio Suzuki'} at={frame < yh ? 2 : yh} size={150} color={frame < yh ? INK : RED} />
      {frame < yh ? (
        <Exhibit src={`${PH}young.jpg`} label="HIROO ONODA · 1922–2014" credit={CR.young} at={4} x={250} y={600} w={580} h={640} rot={0} pos="50% 30%" />
      ) : (
        <>
          <Checklist
            at={yh}
            y={620}
            items={[
              {t: 'LT. ONODA', at: yh, mark: '✓', markAt: yh + 6},
              {t: 'A PANDA', at: yh, mark: '✓', markAt: cue.w('panda')},
              {t: 'THE YETI', at: yh, mark: '✕', markAt: cue.w('1986')},
            ]}
          />
          {frame >= cue.w('1986') ? <Chip x={GM} y={1180} at={cue.w('1986')} size={34} bg={INK}>1986 · LOST IN AN AVALANCHE, HIMALAYAS</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 19 — CTA: loyal or did he refuse the truth? · his war began at Pearl Harbor → watch its final hours · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('Pearl');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LOYAL, OR BLIND TO THE TRUTH?" text="Tell me below" align="center" size={140} />
      <Chip x={360} y={540} at={cue.w('below')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('onoda/cta/pearlharbor.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -60, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WHERE IT BEGAN · FINAL HOURS</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

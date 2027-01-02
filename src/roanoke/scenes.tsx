import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, Person, Pin, radial, RED, Route, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'roanoke/photos/';
const CR = {
  arrival: 'The Englishmen\'s arrival in Virginia · Theodor de Bry after John White, 1590 · public domain (LOC)',
  secotan: 'The town of Secotan · watercolour by John White, c. 1585 · public domain',
  dare: 'Baptism of Virginia Dare · W. L. Sheppard, 1880 · public domain',
  armada: 'Defeat of the Spanish Armada · P. J. de Loutherbourg, 1796 · public domain',
  croatoan: '"CROATOAN" · W. L. Sheppard & W. J. Linton, 1876 · public domain',
  map: 'La Virginea Pars · map by John White, c. 1585 · British Museum · public domain',
  fort: 'Fort Raleigh earthworks, Roanoke Island · Sarah Stierch · CC BY 4.0',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const WOOD = '#8a6a45';
const SEA = '#bcd3df';
const GM = 80;

/** Wooden post (or tree trunk) with letters carved into it, revealed one by one. */
const Carved: React.FC<{x: number; y: number; text: string; at: number; per?: number; h?: number; w?: number; tree?: boolean; size?: number}> = ({x, y, text, at, per = 3, h = 820, w = 210, tree = false, size = 96}) => {
  const frame = useCurrentFrame();
  const shown = Math.max(0, Math.min(text.length, Math.floor((frame - at) / per) + 1));
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h}}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
        <rect x={6} y={tree ? 0 : 30} width={w - 12} height={h - (tree ? 0 : 30)} fill={tree ? '#6e5236' : WOOD} stroke={INK} strokeWidth={9} />
        {!tree ? <path d={`M6 30 L${w / 2} 0 L${w - 6} 30`} fill={WOOD} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
        {[0.22, 0.5, 0.78].map((k, i) => <path key={i} d={`M${w * k} ${tree ? 20 : 50} Q${w * k + (i - 1) * 14} ${h / 2} ${w * k} ${h - 20}`} stroke={INK} strokeWidth={3} opacity={0.35} fill="none" />)}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: tree ? 120 : 80, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {text.split('').map((ch, i) => (
          <span key={i} style={{fontFamily: F.head, fontSize: size, lineHeight: 0.92, color: '#2b1c10', textShadow: '-3px -3px 0 #c9a679', opacity: frame >= at && i < shown ? 1 : 0}}>{ch}</span>
        ))}
      </div>
    </div>
  );
};

/** Side-view sailing ship. */
const Ship: React.FC<{x: number; y: number; s?: number; at?: number; flip?: boolean; tilt?: number}> = ({x, y, s = 1, at = 0, flip = false, tilt = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const bob = Math.sin(frame / 9) * 4;
  return (
    <svg width={360 * s} height={340 * s} viewBox="0 0 360 340" style={{position: 'absolute', left: x - 180 * s, top: y - 340 * s + bob, transform: `scale(${e.s * (flip ? -1 : 1)}, ${e.s}) rotate(${tilt + Math.sin(frame / 11) * 2}deg)`, transformOrigin: '50% 100%', overflow: 'visible'}}>
      <path d="M20 250 H340 L300 320 H60 Z" fill="#6b4a33" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M180 250 V30 M100 250 V80 M260 250 V90" stroke={INK} strokeWidth={9} />
      <path d="M120 50 Q190 110 120 200 H240 Q170 110 240 50 Z" fill="#f3ead6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M60 100 Q105 150 60 220 H140 Q100 150 140 100 Z" fill="#f3ead6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M225 110 Q265 160 225 225 H295 Q260 160 295 110 Z" fill="#f3ead6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M180 30 L215 40 L180 50" fill={RED} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

const Waves: React.FC<{y: number; night?: boolean}> = ({y, night = false}) => {
  const frame = useCurrentFrame();
  const o = (frame * 2) % 120;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, bottom: 0, background: night ? '#1f2846' : SEA, borderTop: `8px solid ${INK}`, overflow: 'hidden'}}>
      <svg width={1320} height={80} style={{position: 'absolute', left: -o, top: 24}}>
        <path d={Array.from({length: 12}, (_, i) => `M${i * 120} 40 q30 -26 60 0 t60 0`).join(' ')} stroke={night ? '#3a4875' : '#8fb2c6'} strokeWidth={7} fill="none" />
      </svg>
    </div>
  );
};

/** Log palisade of the fort; `gone` pulls the houses inside away. */
const Fort: React.FC<{x?: number; y?: number; at?: number; houses?: number; night?: boolean}> = ({x = 540, y = 1300, at = 0, houses = 1, night = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const log = night ? '#4a3a2a' : WOOD;
  return (
    <svg width={920} height={460} viewBox="0 0 920 460" style={{position: 'absolute', left: x - 460, top: y - 460, transform: `translateY(${e.y}px) scale(${e.s})`, transformOrigin: '50% 100%'}}>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={houses} transform={`translate(${190 + i * 200}, ${100 + (1 - houses) * 60})`}>
          <rect x={0} y={90} width={150} height={120} fill={night ? '#2c3657' : '#d9c7a1'} stroke={INK} strokeWidth={8} />
          <path d="M-14 94 L75 20 L164 94 Z" fill={night ? '#151b30' : '#a58a5c'} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
      ))}
      {Array.from({length: 23}, (_, i) => (
        <g key={i}>
          <rect x={i * 40} y={210 + (i % 3) * 8} width={36} height={250} fill={log} stroke={INK} strokeWidth={6} />
          <path d={`M${i * 40} ${212 + (i % 3) * 8} L${i * 40 + 18} ${186 + (i % 3) * 8} L${i * 40 + 36} ${212 + (i % 3) * 8}`} fill={log} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};

/** Grid of tiny figures — `ghost` from frame `fade` on. */
const Crowd: React.FC<{n: number; x: number; y: number; cols: number; at: number; fade?: number; gap?: number; color?: string; line?: string}> = ({n, x, y, cols, at, fade = 1e9, gap = 64, color = OVER, line = INK}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const t0 = at + Math.floor(i / 6);
        if (frame < t0) return null;
        const g = frame >= fade + (i % 7);
        return <Person key={i} x={x + c * gap} y={y + r * (gap * 1.35)} s={0.13} at={t0} fill={color} ghost={g} line={line} />;
      })}
    </>
  );
};

/** Simple Atlantic map: England (top right) ↔ Roanoke (left). */
const Atlantic: React.FC<{at: number; back?: number}> = ({at, back = 1e9}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Card x={GM} y={620} w={920} h={620} at={at} bg={SEA} pad={0}>
        <svg width={906} height={606} viewBox="0 0 906 606">
          <path d="M0 0 H150 Q190 120 140 230 Q200 330 120 430 Q160 520 110 606 H0 Z" fill="#cfd8b6" stroke={INK} strokeWidth={7} />
          <path d="M760 40 Q830 20 870 80 Q840 160 880 220 Q820 260 760 230 Q790 150 760 40 Z" fill="#cfd8b6" stroke={INK} strokeWidth={7} />
          <text x={180} y={590} fontFamily={F.mono} fontWeight={800} fontSize={26} fill={INK} opacity={0.6}>ATLANTIC OCEAN</text>
        </svg>
      </Card>
      <Pin x={235} y={1000} label="ROANOKE" at={at + 4} color={RED} />
      <Pin x={900} y={780} label="ENGLAND" at={at + 8} color={INK} below />
      {frame >= back ? <Route pts={[[235, 990], [500, 880], [880, 790]]} at={back} dur={28} color={INK} /> : null}
    </>
  );
};

// 0 — HOOK: a father sails back → 115 waiting → all gone → one word carved into a post
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n115 = cue.w('hundred');
  const gone = cue.w('gone');
  const word = cue.w('word');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      {frame < n115 ? (
        <>
          <Title kicker="1590 · ACROSS THE ATLANTIC" text="A father sails back" at={0} size={150} color={PAPER_T} kc={HI} shadow={RED} />
          <Waves y={1180} night />
          <Ship x={interpolate(frame, [0, n115], [300, 640], {extrapolateRight: 'clamp'})} y={1210} s={1.3} at={0} />
        </>
      ) : frame < word ? (
        <>
          <Title kicker={frame < gone ? 'WAITING FOR HIM' : 'WHEN HE ARRIVED'} text={frame < gone ? '115 people' : 'Every one: gone'} at={frame < gone ? n115 : gone} size={160} color={PAPER_T} kc={HI} shadow={frame < gone ? RED : 'none'} />
          <Crowd n={115} x={130} y={700} cols={14} gap={60} at={n115} fade={gone} color={OVER} line={PAPER_T} />
        </>
      ) : (
        <>
          <Title kicker="ALL THEY LEFT" text="One word" at={word} size={170} color={PAPER_T} kc={HI} shadow="none" />
          <Carved x={540} y={1340} text="CROATOAN" at={word + 4} per={3} h={860} w={190} size={88} />
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE
export const TitleCard: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const slide = p(frame, 0, 12);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{position: 'absolute', left: 70, top: 300 + (1 - slide) * 900, width: 940, height: 1000}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 360, height: 90, background: '#d9b874', border: `8px solid ${INK}`, borderBottom: 'none', borderRadius: '20px 20px 0 0'}} />
        <div style={{position: 'absolute', left: 0, top: 80, width: 940, height: 920, background: '#e3c587', border: `8px solid ${INK}`, borderRadius: '0 20px 20px 20px', boxShadow: `16px 16px 0 ${OVER}`}} />
        <div style={{position: 'absolute', left: 60, top: 140, fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: INK}}>CASE FILE · MISSING · 115 PERSONS</div>
        <div style={{position: 'absolute', left: 60, top: 186, width: 820, height: 5, background: INK}} />
      </div>
      <Head text="The Lost" at={6} x={140} y={530} size={170} shadow="none" />
      <Head text="Colony of" at={10} x={140} y={700} size={170} shadow="none" />
      <Head text="Roanoke" at={14} x={140} y={870} size={170} color={RED} shadow="none" />
      <div style={{position: 'absolute', left: 146, top: 1070, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: INK, opacity: p(frame, 20, 8)}}>1587–1590 · Roanoke Island, North Carolina</div>
      <Stamp text="never found" at={26} x={700} y={1190} rot={-8} size={90} />
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — 1587: 115 SETTLERS LAND · MEN, WOMEN, CHILDREN
export const Landing: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const men = cue.w('Men');
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="JULY 1587 · ROANOKE ISLAND" at={0} />
      <BigNum text="115" id="set" at={cue.w('hundred')} x={GM} y={560} size={230} anchor="start" />
      <Head text="settlers" at={cue.w('settlers')} x={480} y={404} size={130} shadow="none" />
      <Exhibit src={`${PH}arrival.jpg`} label="ROANOKE · 1590 ENGRAVING" credit={CR.arrival} at={cue.w('land')} x={GM} y={640} w={920} h={480} rot={0} pos="50% 40%" />
      {['MEN', 'WOMEN', 'CHILDREN'].map((t, i) => (frame >= men ? <Chip key={t} x={[120, 370, 670][i]} y={1220} at={cue.w(t.toLowerCase())} size={34} bg={i === 2 ? RED : INK}>{t}</Chip> : null))}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — GOVERNOR JOHN WHITE, AN ARTIST · VIRGINIA DARE
export const White: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const vd = cue.w('Virginia');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < vd ? (
        <>
          <Title kicker="THE GOVERNOR · AN ARTIST" text="John White" size={160} />
          <Exhibit src={`${PH}secotan.jpg`} label="PAINTED BY WHITE" credit={CR.secotan} at={cue.w('artist')} x={230} y={630} w={620} h={620} rot={0} pos="50% 35%" />
        </>
      ) : (
        <>
          <Title kicker="HIS GRANDDAUGHTER" text="Virginia Dare" at={vd} size={160} />
          <Exhibit src={`${PH}dare.jpg`} label="BAPTISM · 1880 ENGRAVING" credit={CR.dare} at={vd} x={GM} y={640} w={920} h={520} rot={0} />
          <Chip x={GM} y={1250} at={cue.w('first')} size={30} bg={RED}>FIRST ENGLISH CHILD BORN IN THE AMERICAS</Chip>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — RUNNING OUT OF SUPPLIES → WHITE SAILS HOME
export const Supplies: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sail = cue.w('sails');
  const level = 1 - 0.85 * p(frame, cue.w('running'), 30);
  return (
    <AbsoluteFill>
      <Paper />
      {frame < sail ? (
        <>
          <Title kicker="THE COLONY" text="Running out" size={160} />
          <svg width={420} height={560} viewBox="0 0 420 560" style={{position: 'absolute', left: 330, top: 680}}>
            <path d="M40 20 Q10 280 40 540 H380 Q410 280 380 20 Z" fill="#fff7e6" stroke={INK} strokeWidth={10} />
            <clipPath id="barrel"><path d="M40 20 Q10 280 40 540 H380 Q410 280 380 20 Z" /></clipPath>
            <rect x={0} y={20 + 520 * (1 - level)} width={420} height={560} fill="#c9a14a" clipPath="url(#barrel)" />
            {[110, 280, 450].map((y) => <path key={y} d={`M22 ${y} H398`} stroke={INK} strokeWidth={10} />)}
            <text x={210} y={300} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={40} fill={INK}>FOOD</text>
          </svg>
        </>
      ) : (
        <>
          <Title kicker="WHITE SAILS HOME" text="For help" at={sail} size={160} />
          <Atlantic at={sail} back={sail + 6} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — HE DOESN'T COME BACK FOR THREE YEARS
export const ThreeYears: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n = frame < cue.w('three') ? 0 : Math.min(3, Math.floor((frame - cue.w('three')) / 6) + 1);
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="HE DOESN'T COME BACK" at={0} color={HI} align="center" y={560} />
      <BigNum text={`${n} YEARS`} id="yrs" at={cue.w('three')} x={540} y={960} size={260} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: PAPER_T, opacity: p(frame, cue.w('three') + 20, 8)}}>1587 → 1590</div>
      <Specks night />
    </AbsoluteFill>
  );
};

// 6 — WAR WITH SPAIN: EVERY SHIP HELD BACK FOR THE ARMADA
export const Armada: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="1588 · THE SPANISH ARMADA" text="War with Spain" size={150} />
    <Exhibit src={`${PH}armada.jpg`} label="THE ARMADA · 1796 PAINTING" credit={CR.armada} at={cue.w('Spain')} x={GM} y={640} w={920} h={440} rot={0} />
    <Stamp text="every ship held back" at={cue.w('held')} x={540} y={1225} rot={-4} size={64} />
    <Specks />
  </AbsoluteFill>
);

// 7 — AUGUST 18, 1590: WHITE LANDS · HER THIRD BIRTHDAY
export const Return: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const lands = cue.w('lands');
  return (
    <AbsoluteFill>
      <Paper />
      <Kicker text="AUGUST 18, 1590" at={0} />
      <Head text="He's back" at={2} x={GM} y={322} size={160} shadow={OVER} />
      <Card x={GM} y={630} w={300} h={330} at={0} bg="#fffaf0" pad={0}>
        <div style={{background: RED, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: PAPER_T}}>AUG 1590</div>
        <div style={{fontFamily: F.head, fontSize: 190, textAlign: 'center', color: INK, lineHeight: 1.2}}>18</div>
      </Card>
      <Waves y={1180} />
      <Ship x={interpolate(frame, [lands - 10, lands + 30], [1200, 700], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} y={1210} s={0.9} at={0} flip />
      <Chip x={440} y={720} at={cue.w('birthday')} size={34} bg={HI} fg={INK}>VIRGINIA TURNS 3 TODAY</Chip>
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — HOUSES TAKEN APART · FORT EMPTY · NO BODIES / GRAVES / FIGHT
export const Empty: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const houses = 1 - p(frame, cue.w('taken'), 14);
  const row = (t: string, at: number, x: number) => (frame >= at ? <Chip key={t} x={x} y={1330 - 70} at={at} size={34} bg={RED}>NO {t} ✕</Chip> : null);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ROANOKE · AUGUST 1590" text={frame < cue.w('fort') ? 'Houses: gone' : 'The fort: empty'} at={frame < cue.w('fort') ? 2 : cue.w('fort')} size={150} />
      <Fort y={1180} houses={houses} at={0} />
      {row('BODIES', cue.w('bodies'), GM)}
      {row('GRAVES', cue.w('graves'), 400)}
      {row('FIGHT', cue.w('fight'), 720)}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — THE DEAL: MOVED → CARVE THE PLACE · DANGER → CARVE A CROSS
export const Deal: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const card = (at: number, y: number, ifText: string, thenText: React.ReactNode, color: string) =>
    frame >= at ? (
      <Card x={GM} y={y} w={920} h={300} at={at} bg="#fffaf0" pad={30}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color}}>{ifText}</div>
        <div style={{fontFamily: F.head, fontSize: 96, color: INK, lineHeight: 1.15, marginTop: 14}}>{thenText}</div>
      </Card>
    ) : null;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="BEFORE HE LEFT" text="The deal" at={0} size={170} />
      {card(cue.w('moved'), 650, 'IF THEY MOVED →', 'CARVE THE PLACE', OVER)}
      {card(cue.w('danger'), 1000, 'IF IN DANGER →', <>CARVE A <span style={{color: RED}}>✝ CROSS</span></>, RED)}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — THE CLUES: "CRO" ON A TREE · "CROATOAN" ON A POST · NO CROSS
export const Clues: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const post = cue.w('post');
  const word = cue.w('Croatoan');
  const no = cue.w('cross');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < post ? (
        <>
          <Title kicker="CLUE 1 · ON A TREE" text="Three letters" size={150} />
          <Carved x={540} y={1330} text="CRO" at={cue.w('C,')} per={Math.max(4, Math.round((cue.w('O.') - cue.w('C,')) / 2))} tree h={700} w={300} size={150} />
        </>
      ) : (
        <>
          <Title kicker="CLUE 2 · ON THE FORT" text="One word" at={post} size={150} />
          <Exhibit src={`${PH}croatoan.jpg`} label="1876 ENGRAVING" credit={CR.croatoan} at={post + 2} x={420} y={640} w={580} h={440} rot={0} pos="30% 50%" />
          <Carved x={220} y={1340} text="CROATOAN" at={word} per={2} h={720} w={170} size={76} />
          <Stamp text="no cross" at={no} x={710} y={1210} rot={-7} size={96} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — CROATOAN ISLAND, ~50 MILES SOUTH, A FRIENDLY TRIBE · A STORM DRIVES HIM BACK
export const Island: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const storm = cue.w('storm');
  const sail = cue.w('sail');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="CROATOAN ISLAND" text={frame < storm ? '50 miles south' : 'Then a storm'} at={frame < storm ? 2 : storm} size={124} color={frame < storm ? INK : RED} />
      <Exhibit src={`${PH}map.jpg`} label="WHITE'S OWN MAP" credit={CR.map} at={2} x={GM} y={630} w={420} h={640} rot={0} pos="50% 70%" />
      <Card x={540} y={630} w={460} h={640} at={4} bg={SEA} pad={0}>
        <svg width={446} height={626} viewBox="0 0 446 626">
          <path d="M0 0 H120 Q150 140 110 260 Q140 400 90 626 H0 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <path d="M190 120 Q205 100 220 120 L215 175 Q200 190 188 170 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <path d="M260 300 Q330 330 340 420 Q300 470 240 520 L230 505 Q290 450 310 410 Q300 350 250 315 Z" fill="#cfd8b6" stroke={INK} strokeWidth={6} />
          <text x={250} y={600} fontFamily={F.mono} fontWeight={800} fontSize={22} fill={INK} opacity={0.6}>ATLANTIC</text>
        </svg>
      </Card>
      <Pin x={745} y={760} label="ROANOKE" at={8} color={INK} />
      <Pin x={850} y={1060} label="CROATOAN" at={cue.w('south')} color={RED} below />
      <Route pts={[[745, 770], [800, 900], [850, 1040]]} at={cue.w('south')} dur={20} color={RED} />
      {frame >= sail ? <Ship x={interpolate(frame, [sail, storm], [760, 820], {extrapolateRight: 'clamp'}) + (frame > storm ? Math.sin(frame * 1.3) * 10 : 0)} y={interpolate(frame, [storm, storm + 30], [940, 760], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} s={0.38} at={sail} tilt={frame > storm ? 14 : 0} /> : null}
      {frame >= cue.w('tribe') && frame < storm ? <Chip x={560} y={1180} at={cue.w('tribe')} size={28} bg={OVER}>A FRIENDLY TRIBE</Chip> : null}
      {frame >= storm ? <Chip x={560} y={1180} at={cue.w('driven')} size={28} bg={RED}>DRIVEN BACK TO ENGLAND</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — HE NEVER SEES ROANOKE AGAIN
export const Never: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
    <Kicker text="JOHN WHITE" at={0} color={HI} align="center" y={600} />
    <Head text="Never came back" at={2} x={0} width={1080} y={652} size={170} color={PAPER_T} shadow="none" align="center" stagger={1.2} />
    <Specks night />
  </AbsoluteFill>
);

// 13 — 400 YEARS · DIGS ON HATTERAS (OLD CROATOAN) · ENGLISH METAL, WEAPON PARTS, BLACKSMITHING
export const Dig: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dig = cue.w('archaeologists');
  const found = cue.w('found');
  const yrs = Math.round(interpolate(frame, [0, 24], [0, 400], {extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Paper />
      {frame < dig ? (
        <>
          <Kicker text="NOBODY KNEW FOR" at={0} />
          <BigNum text={`${yrs} YEARS`} id="400" at={0} x={GM} y={560} size={220} anchor="start" />
          <Exhibit src={`${PH}fort.jpg`} label="FORT RALEIGH TODAY" credit={CR.fort} at={4} x={GM} y={680} w={920} h={540} rot={0} pos="50% 60%" />
        </>
      ) : (
        <>
          <Title kicker="HATTERAS ISLAND · THE OLD CROATOAN" text={frame < found ? 'The dig' : 'What they found'} at={frame < found ? dig : found} size={150} />
          {frame < found ? (
            <svg width={920} height={600} viewBox="0 0 920 600" style={{position: 'absolute', left: GM, top: 660}}>
              <rect x={0} y={0} width={920} height={600} fill="#c9a46c" stroke={INK} strokeWidth={8} />
              {[1, 2, 3].map((i) => <path key={i} d={`M0 ${i * 150} H920`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
              {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 153} 0 V600`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
              <rect x={300} y={200} width={320} height={240} fill="#8a6a45" stroke={INK} strokeWidth={6} opacity={p(frame, dig + 4, 20)} />
            </svg>
          ) : (
            [
              ['ENGLISH METAL', cue.w('metal')],
              ['WEAPON PARTS', cue.w('weapon')],
              ['BLACKSMITHING', cue.w('blacksmithing')],
            ].map(([t, at], i) =>
              frame >= (at as number) ? (
                <Card key={t as string} x={GM} y={640 + i * 190} w={920} h={160} at={at as number} bg="#fffaf0" pad={26}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <span style={{fontFamily: F.head, fontSize: 84, color: INK}}>{t}</span>
                    <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED}}>EXHIBIT {String.fromCharCode(65 + i)}</span>
                  </div>
                </Card>
              ) : null,
            )
          )}
          {frame >= cue.w('right') ? <Chip x={GM} y={1230} at={cue.w('right')} size={30} bg={RED}>FROM THE RIGHT TIME · 1500s</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — THEORY: JOINED THE TRIBE · OTHERS: THE PROOF ISN'T THERE
export const Theories: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const oth = cue.w('Others');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="TWO ANSWERS" text="Who's right?" size={160} />
      <Card x={GM} y={640} w={920} h={290} at={2} bg="#eef3f4" pad={30}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: OVER}}>THEORY A</div>
        <div style={{fontFamily: F.head, fontSize: 92, color: INK, lineHeight: 1.15, marginTop: 10}}>THEY JOINED THE TRIBE</div>
      </Card>
      {frame >= oth ? (
        <Card x={GM} y={990} w={920} h={290} at={oth} bg="#fff1ec" pad={30}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: RED}}>THE SKEPTICS</div>
          <div style={{fontFamily: F.head, fontSize: 92, color: INK, lineHeight: 1.15, marginTop: 10}}>PROOF STILL ISN'T THERE</div>
        </Card>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — VANISHED? OR A NEW LIFE?
export const Question: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nl = cue.w('walk');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="115 PEOPLE" at={0} color={HI} />
      <Head text={frame < nl ? 'Vanished?' : 'Or a new life?'} at={frame < nl ? 2 : nl} x={GM} y={322} size={170} color={frame < nl ? PAPER_T : HI} shadow="none" />
      {frame < nl
        ? [0, 1, 2, 3, 4].map((i) => <Person key={i} x={220 + i * 160} y={1250} s={0.55} at={4 + i * 2} ghost line={PAPER_T} />)
        : [0, 1, 2, 3, 4].map((i) => <Person key={i} x={interpolate(frame, [nl, nl + 80], [220 + i * 160, 300 + i * 160])} y={1250} s={0.55} at={nl + i * 2} fill={OVER} bob={4} />)}
      {frame >= cue.w('behind') ? <Carved x={950} y={1300} text="CROATOAN" at={cue.w('behind')} per={1} h={620} w={110} size={56} /> : null}
      <Specks night />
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
      <Title kicker="YOUR THEORY?" text="What did it mean?" align="center" size={118} />
      <Chip x={360} y={540} at={cue.w('comments')} size={36} bg={RED}>COMMENT BELOW ↓</Chip>
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 650, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('roanoke/cta/springfield.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · 3 VANISHED</div>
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
export const RoanokeThumb: React.FC = () => (
  <AbsoluteFill>
    <Paper night />
    <Halftone field={radial(300, 1100, 420, 0.7)} color={HI} blend={false} step={20} />
    <div style={{position: 'absolute', left: 80, top: 170, fontFamily: F.head, fontSize: 140, lineHeight: 1.06, color: PAPER_T, whiteSpace: 'nowrap'}}>115 VANISHED.<br /><span style={{color: HI}}>1 WORD LEFT.</span></div>
    <Carved x={300} y={1540} text="CROATOAN" at={-40} per={1} h={980} w={230} size={100} />
    <Stamp text="never found" at={-10} x={740} y={1000} rot={-8} size={72} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, background: PAPER_T, padding: '8px 24px'}}>THE LOST COLONY · 1590</span>
    </div>
    <Specks night />
  </AbsoluteFill>
);

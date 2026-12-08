import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, Kicker, OVER, Paper, RED, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'titanicdead/photos/';
const CR = {
  ship: 'RMS Titanic leaves Southampton, 1912 · public domain',
  lifeboat: 'Titanic lifeboat · Louis Ogden, 1912 · public domain',
  mackay: 'CS Mackay-Bennett, Halifax · Notman Studio · public domain',
  deck: 'Deck of the Mackay-Bennett, 1912 · American Press Assn. · public domain',
  graves: 'Titanic graves, Fairview Lawn · Dennis G. Jarvis · CC BY-SA 2.0',
  child: 'Unknown Child memorial, Fairview · Christopher Sibley · CC BY 2.0',
  shoes: 'Maritime Museum of the Atlantic · Piratesswoop · CC BY 4.0',
  bow: 'Titanic wreck, bow · NOAA / IFE / URI · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const SEA = '#1f3552';
const DEEP = '#0f1b30';
const STONE = '#8d939b';
const GM = 80;

/** Small "DRAWING" label for illustrated (not photographed) things. */
const Drawn: React.FC<{x: number; y: number; night?: boolean; text?: string}> = ({x, y, night, text = 'ILLUSTRATION'}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: night ? '#8a95b8' : '#7a7466'}}>{text}</div>
);

/** A pair of old leather shoes, side view, lying side by side. */
const ShoePair: React.FC<{x: number; y: number; s?: number; at?: number; rot?: number; color?: string}> = ({x, y, s = 1, at = 0, rot = 0, color = '#6b4a2e'}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const shoe = (dx: number, dy: number) => (
    <g transform={`translate(${dx} ${dy})`}>
      <path d="M10 70 Q8 40 40 34 L70 30 Q86 6 110 10 Q128 14 126 34 L176 46 Q206 54 204 76 L204 84 L12 84 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M12 84 H204" stroke="#2b1d12" strokeWidth={10} />
      {[0, 1, 2].map((k) => <line key={k} x1={84 + k * 12} y1={20 + k * 4} x2={100 + k * 12} y2={34 + k * 4} stroke="#d8c7a4" strokeWidth={4} />)}
    </g>
  );
  return (
    <svg width={260 * s} height={150 * s} viewBox="0 0 260 150" style={{position: 'absolute', left: x - 130 * s, top: y - 75 * s, transform: `translateY(${e.y}px) scale(${e.s}) rotate(${rot}deg)`, overflow: 'visible'}}>
      {shoe(30, 0)}
      {shoe(0, 40)}
    </svg>
  );
};

/** Sea surface band with soft waves. */
const Sea: React.FC<{y: number; color?: string}> = ({y, color = SEA}) => {
  const frame = useCurrentFrame();
  const d = Array.from({length: 13}, (_, i) => {
    const x = i * 90;
    const yy = 18 * Math.sin(frame / 18 + i * 0.9);
    return `Q${x + 45} ${yy - 22} ${x + 90} ${yy}`;
  }).join(' ');
  return (
    <svg width={1180} height={1920 - y} style={{position: 'absolute', left: -50, top: y}}>
      <path d={`M0 0 ${d} V${1920 - y} H0 Z`} fill={color} stroke={INK} strokeWidth={6} />
    </svg>
  );
};

/** Plain wooden coffin, top view. */
const Coffin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={200 * s} height={380 * s} viewBox="0 0 200 380" style={{position: 'absolute', left: x - 100 * s, top: y}}>
    <path d="M60 10 H140 L190 110 L150 370 H50 L10 110 Z" fill="#a8774a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M100 60 V300 M70 140 H130" stroke="#6e4a2a" strokeWidth={10} strokeLinecap="round" />
  </svg>
);

/** Canvas sack, stitched along the top. */
const Canvas: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={200 * s} height={380 * s} viewBox="0 0 200 380" style={{position: 'absolute', left: x - 100 * s, top: y}}>
    <path d="M40 20 Q100 0 160 20 Q186 190 160 360 Q100 378 40 360 Q14 190 40 20 Z" fill="#d9ccae" stroke={INK} strokeWidth={8} />
    <path d="M100 18 V362" stroke="#8a7d62" strokeWidth={5} strokeDasharray="14 12" />
  </svg>
);

/** Granite headstone with lines of text. */
const Headstone: React.FC<{x: number; y: number; w?: number; h?: number; lines: string[]; at?: number; size?: number}> = ({x, y, w = 260, h = 320, lines, at = 0, size = 40}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: STONE, border: `7px solid ${INK}`, borderRadius: '24px 24px 6px 6px', boxShadow: `8px 8px 0 ${OVER}`, transform: `translateY(${e.y}px) scale(${e.s})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
      {lines.map((t, i) => (
        <div key={i} style={{fontFamily: i === 0 ? F.head : F.mono, fontWeight: 800, fontSize: i === 0 ? size : size * 0.5, color: '#1d2027', letterSpacing: i === 0 ? 1 : 2, textAlign: 'center', lineHeight: 1.1}}>{t}</div>
      ))}
    </div>
  );
};

// 0 — HOOK: 1,500+ died · most never found · at the wreck: no skeletons, only shoes
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sk = cue.w('skeletons');
  const sh = cue.w('shoes');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Kicker text="APRIL 15, 1912 · NORTH ATLANTIC" at={0} color={HI} />
      {frame < sk ? (
        <>
          <BigNum text="1,500+" id="dead" at={0} x={540} y={700} size={260} />
          <Head text="people died" at={4} x={0} width={1080} y={760} size={110} align="center" color={PAPER_T} shadow="none" />
          {frame >= cue.w('never') ? <Chip x={210} y={1000} at={cue.w('never')} size={40} bg={RED}>MOST WERE NEVER FOUND</Chip> : null}
        </>
      ) : (
        <>
          <Head text={frame < sh ? 'No skeletons.' : 'Only shoes.'} at={frame < sh ? sk : sh} x={GM} y={322} size={150} color={frame < sh ? PAPER_T : HI} shadow="none" />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 300, background: '#24263a', borderTop: `8px solid ${INK}`}} />
          {frame >= sh ? (
            <>
              <ShoePair x={340} y={1030} s={1.45} at={sh} rot={-4} />
              <ShoePair x={760} y={1080} s={1.2} at={sh + 6} rot={5} color="#5a3d26" />
            </>
          ) : null}
          <Chip x={GM} y={1250} at={sk} size={32} bg={INK}>THE WRECK · 12,500 FT DOWN</Chip>
          <Drawn x={GM} y={1320} night />
        </>
      )}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — TITLE
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Paper />
    <Title kicker="AFTERMATH #1 · TITANIC" text="Where did the dead go?" at={2} size={120} />
    <Exhibit src={`${PH}ship.jpg`} label="RMS TITANIC · APRIL 1912" credit={CR.ship} at={4} x={GM} y={620} w={920} h={600} rot={0} />
    <Specks />
  </AbsoluteFill>
);

// 2 — CARPATHIA RESCUES THE LIFEBOATS · HUNDREDS LEFT IN THE SEA, IN LIFE JACKETS (shown as empty white jackets)
export const LeftBehind: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const h = cue.w('hundreds');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < h ? (
        <>
          <Title kicker="APRIL 15, 1912 · THE RESCUE" text="Lifeboats only" at={2} size={140} />
          <Exhibit src={`${PH}lifeboat.jpg`} label="SEEN FROM THE CARPATHIA" credit={CR.lifeboat} at={4} x={GM} y={620} w={920} h={600} rot={0} />
        </>
      ) : (
        <>
          <Title kicker="NORTH ATLANTIC" text="Left behind" at={h} size={150} />
          <Card x={GM} y={620} w={920} h={600} at={h} bg="#bcd3df" pad={0}>
            <svg width={906} height={586} viewBox="0 0 906 586">
              {Array.from({length: 46}, (_, i) => {
                const cx = 40 + ((i * 137) % 830);
                const cy = 60 + ((i * 89) % 480);
                const b = 4 * Math.sin(frame / 12 + i);
                return frame - h > i * 0.6 ? <rect key={i} x={cx} y={cy + b} width={34} height={22} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={4} /> : null;
              })}
            </svg>
          </Card>
          {frame >= cue.w('jackets') ? <Chip x={GM + 20} y={1260} at={cue.w('jackets')} size={36} bg={RED}>HUNDREDS, STILL IN LIFE JACKETS</Chip> : null}
          <Drawn x={GM} y={1340} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

const CARGO: [string, string][] = [['coffins', '≈ 100 COFFINS'], ['ice', '100 TONS OF ICE'], ['embalming', 'EMBALMING FLUID'], ['undertakers', 'UNDERTAKERS']];

// 3 — HALIFAX · WHITE STAR HIRES THE CABLE SHIP MACKAY-BENNETT · CARGO
export const Ship: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cg = cue.w('cargo');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < cg ? (
        <>
          <Title kicker="HALIFAX, CANADA · APRIL 17, 1912" text="Mackay-Bennett" at={2} size={136} />
          <Exhibit src={`${PH}mackay.jpg`} label="CABLE SHIP · HALIFAX" credit={CR.mackay} at={cue.w('cable')} x={GM} y={620} w={920} h={620} rot={0} />
        </>
      ) : (
        <>
          <Title kicker="MACKAY-BENNETT · CARGO" text="The manifest" at={cg} size={150} />
          <Card x={GM} y={620} w={920} h={620} at={cg} bg="#fffaf0" pad={0}>
            <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, padding: '16px 28px'}}>CARGO MANIFEST · APRIL 1912</div>
            {CARGO.map(([w, t], i) => (frame >= cue.w(w) ? (
              <div key={w} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 34px', borderBottom: i < 3 ? '3px dashed #c9bfa8' : 'none'}}>
                <div style={{width: 54, height: 54, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: RED}}>✓</div>
                <div style={{fontFamily: F.head, fontSize: 78, color: INK}}>{t}</div>
              </div>
            ) : null))}
          </Card>
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — EVEN IN DEATH, CLASS MATTERED · FIRST CLASS: COFFINS · OTHERS: CANVAS
export const ClassScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fc = cue.w('passengers');
  const mo = cue.w('Many');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EVEN IN DEATH" text="Class mattered" at={2} size={140} />
      {frame >= fc ? (
        <Card x={GM} y={620} w={440} h={640} at={fc} bg="#f6ead2" pad={0}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: PAPER_T, background: INK, padding: '12px 20px'}}>FIRST CLASS</div>
          <Coffin x={210} y={110} s={1.05} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', fontFamily: F.head, fontSize: 56, color: INK}}>EMBALMED · COFFIN</div>
        </Card>
      ) : null}
      {frame >= mo ? (
        <Card x={560} y={620} w={440} h={640} at={mo} bg="#ece6da" pad={0}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: PAPER_T, background: RED, padding: '12px 20px'}}>MANY OTHERS</div>
          <Canvas x={210} y={110} s={1.05} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', fontFamily: F.head, fontSize: 56, color: INK}}>SEWN IN CANVAS</div>
        </Card>
      ) : null}
      <Drawn x={GM} y={1300} />
      <Specks />
    </AbsoluteFill>
  );
};

// 5 — ONLY EMBALMED BODIES COULD GO ASHORE · SUPPLIES RAN LOW · 116 BURIED AT SEA
export const AtSea: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sp = cue.w('supplies');
  const bu = cue.w('buried');
  return (
    <AbsoluteFill>
      <Paper />
      {frame < sp ? (
        <>
          <Title kicker="THE RULE IN PORT" text="Embalmed only" at={2} size={140} />
          <Exhibit src={`${PH}deck.jpg`} label="ON DECK · 1912" credit={CR.deck} at={4} x={GM} y={620} w={920} h={620} rot={0} />
        </>
      ) : (
        <>
          <Title kicker="SUPPLIES RAN LOW" text="Buried at sea" at={sp} size={150} color={RED} />
          <BigNum text="116" id="sea" at={cue.w('116')} x={540} y={1000} size={380} />
          {frame >= bu ? <Chip x={GM} y={1240} at={bu + 6} size={34} bg={INK}>BY THE MACKAY-BENNETT ALONE</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — BODY No. 124 · INITIALS IN THE COLLAR: J.J.A. · JOHN JACOB ASTOR, RICHEST MAN ABOARD
export const Astor: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ini = cue.w('initials');
  const jo = cue.w('John');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE RECOVERY LOG" text="Body No. 124" at={2} size={150} />
      <Card x={200} y={640} w={680} h={420} at={4} rot={-3} bg="#e9d29a" pad={0}>
        <div style={{position: 'absolute', left: 40, top: 170, width: 56, height: 56, borderRadius: 28, background: '#fffaf0', border: `6px solid ${INK}`}} />
        <div style={{position: 'absolute', left: 140, top: 60, fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: INK}}>MACKAY-BENNETT · No.</div>
        <div style={{position: 'absolute', left: 140, top: 100, fontFamily: F.head, fontSize: 220, lineHeight: 1, color: INK}}>124</div>
        {frame >= ini ? (
          <div style={{position: 'absolute', left: 140, top: 330, fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: RED}}>COLLAR: “J.J.A.”</div>
        ) : null}
      </Card>
      {frame >= jo ? <Chip x={GM} y={1150} at={jo} size={40} bg={RED}>JOHN JACOB ASTOR IV</Chip> : null}
      {frame >= cue.w('richest') ? <Chip x={GM} y={1240} at={cue.w('richest')} size={34} bg={INK}>THE RICHEST MAN ON THE TITANIC</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** 150 dots, each = 10 people: `found` filled, the rest hollow. */
const Toll: React.FC<{at: number; found: number; show: number}> = ({at, found, show}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: GM + 10, top: 640, width: 900, display: 'flex', flexWrap: 'wrap', gap: 10}}>
      {Array.from({length: 150}, (_, i) => {
        const on = frame - at > i * 0.25;
        const lit = i < found;
        const miss = !lit && frame >= show;
        return <div key={i} style={{width: 50, height: 50, borderRadius: 25, background: lit ? HI : 'transparent', border: `6px solid ${lit ? INK : miss ? RED : '#9aa0ad'}`, opacity: on ? 1 : 0}} />;
      })}
    </div>
  );
};

// 7 — ABOUT 330 BODIES FOUND · MORE THAN 1,100 NEVER FOUND (counts only)
export const Found: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const el = cue.w('eleven');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="EACH DOT = 10 PEOPLE" text={frame < el ? '≈ 330 found' : '1,100+ never found'} at={frame < el ? 2 : el} size={frame < el ? 150 : 116} color={frame < el ? INK : RED} />
      <Toll at={2} found={33} show={el} />
      <Specks />
    </AbsoluteFill>
  );
};

// 8 — HALIFAX: 150 BURIED · 121 AT FAIRVIEW LAWN
export const Halifax: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fv = cue.w('Fairview');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="HALIFAX, NOVA SCOTIA" text="Fairview Lawn" at={2} size={150} />
      <Exhibit src={`${PH}graves.jpg`} label="TITANIC GRAVES · FAIRVIEW" credit={CR.graves} at={4} x={GM} y={620} w={920} h={600} rot={0} />
      {frame >= cue.w('victims') && frame < fv ? <Chip x={GM + 20} y={1270} at={cue.w('victims')} size={34} bg={INK}>150 BURIED IN HALIFAX</Chip> : null}
      {frame >= fv ? <Chip x={GM + 20} y={1270} at={fv} size={34} bg={RED}>121 AT FAIRVIEW LAWN</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — NO NAME · JUST A NUMBER AND A DATE: APRIL 15, 1912
export const Numbers: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const n = cue.w('number');
  const d = cue.w('date');
  const show = frame >= n;
  const date = frame >= d ? 'APR 15 · 1912' : '';
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="MANY HEADSTONES" text="No names" at={2} size={160} />
      {[0, 1, 2].map((k) => (
        <Headstone key={k} x={GM + k * 310} y={700 + (k % 2) * 40} w={280} h={360} at={4 + k * 5} lines={show ? [`No. ${[175, 204, 281][k]}`, date] : ['', '']} size={80} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 200, background: '#9aa77a', borderTop: `8px solid ${INK}`}} />
      <Drawn x={GM} y={1320} />
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — A GRAVE PAID FOR BY THE SAILORS · A LITTLE BOY, ABOUT TWO · NOBODY KNEW HIS NAME
export const Child: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const li = cue.w('little');
  const nb = cue.w('Nobody');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="PAID FOR BY THE MACKAY-BENNETT CREW" text="One grave" at={2} size={160} />
      <Exhibit src={`${PH}child.jpg`} label="FAIRVIEW LAWN · HALIFAX" credit={CR.child} at={cue.w('sailors')} x={270} y={620} w={540} h={600} rot={0} pos="50% 30%" />
      {frame >= li ? <Chip x={GM} y={1270} at={li} size={32} bg={INK}>A BOY · ABOUT 2 YEARS OLD</Chip> : null}
      {frame >= nb ? <Stamp text="no name" at={nb} x={800} y={760} rot={8} size={70} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

/** DNA double helix. */
const Helix: React.FC<{x: number; y: number; at: number; h?: number}> = ({x, y, at, h = 520}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const rows = 14;
  const t = frame / 10;
  return (
    <svg width={260} height={h} style={{position: 'absolute', left: x, top: y}}>
      {Array.from({length: rows}, (_, i) => {
        const yy = 20 + i * ((h - 40) / (rows - 1));
        const a = Math.sin(t + i * 0.6);
        const x1 = 130 + a * 100;
        const x2 = 130 - a * 100;
        const vis = (frame - at) > i * 1.5;
        return vis ? (
          <g key={i}>
            <line x1={x1} y1={yy} x2={x2} y2={yy} stroke={INK} strokeWidth={5} />
            <circle cx={x1} cy={yy} r={13} fill={RED} stroke={INK} strokeWidth={4} />
            <circle cx={x2} cy={yy} r={13} fill={OVER} stroke={INK} strokeWidth={4} />
          </g>
        ) : null;
      })}
    </svg>
  );
};

// 11 — 90 YEARS: "THE UNKNOWN CHILD" · 2002: DNA → A BABY FROM FINLAND?
export const Dna: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dna = cue.w('DNA');
  const fi = cue.w('Finland');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < dna ? 'FOR 90 YEARS' : '2002 · FIRST DNA TEST'} text="The Unknown Child" at={frame < dna ? 2 : dna} size={124} />
      <Helix x={GM} y={640} at={dna} />
      {frame >= fi ? (
        <Card x={400} y={700} w={600} h={420} at={fi} bg="#fffaf0" pad={30}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>2002 RESULT</div>
          <div style={{fontFamily: F.head, fontSize: 96, color: INK, lineHeight: 1.05, marginTop: 14}}>A BABY FROM FINLAND</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: INK, marginTop: 16}}>13 months old</div>
        </Card>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — A HALIFAX POLICEMAN KEPT THE BOY'S SHOES · TOO BIG FOR THAT BABY
export const Shoes: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const big = cue.w('big');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="KEPT BY A HALIFAX POLICEMAN" text="The shoes" at={2} size={160} />
      <Exhibit src={`${PH}shoes.jpg`} label="THE CHILD'S SHOES" credit={CR.shoes} at={cue.w('shoes')} x={GM} y={620} w={920} h={620} rot={0} pos="50% 55%" />
      {frame >= big ? <Stamp text="too big" at={big} x={540} y={1160} rot={-7} size={84} sub="FOR A 13-MONTH-OLD" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 13 — 2007: NEW TESTS · AN ENGLISH BOY, 19 MONTHS · 95 YEARS LATER, HIS NAME BACK
export const Truth: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const en = cue.w('English');
  const nm = cue.w('name');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="2007 · NEW DNA TESTS" text="The truth" at={2} size={160} />
      <Helix x={GM} y={640} at={2} />
      {frame >= en ? (
        <Card x={400} y={700} w={600} h={420} at={en} bg="#fffaf0" pad={30}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: OVER}}>2007 RESULT</div>
          <div style={{fontFamily: F.head, fontSize: 96, color: INK, lineHeight: 1.05, marginTop: 14}}>AN ENGLISH BOY</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: INK, marginTop: 16}}>19 months old</div>
        </Card>
      ) : null}
      {frame >= nm ? <Stamp text="identified" at={nm} x={620} y={1220} rot={-6} size={90} sub="AFTER 95 YEARS" color={OVER} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — A GRAVE READS "J. DAWSON" · FANS LEAVE FLOWERS FOR JACK · REAL CREWMAN WHO SHOVELED COAL
export const Dawson: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const jk = cue.w('Jack');
  const re = cue.w('real');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="FAIRVIEW LAWN · GRAVE 227" text="J. Dawson" at={2} size={160} />
      <Headstone x={290} y={640} w={500} h={460} at={cue.w('Dawson')} lines={['J. DAWSON', 'DIED APRIL 15, 1912']} size={90} />
      {frame >= cue.w('flowers') ? (
        <svg width={500} height={140} style={{position: 'absolute', left: 290, top: 1040}}>
          {[60, 140, 220, 300, 380, 440].map((fx, k) => (
            <g key={k} opacity={p(frame, cue.w('flowers') + k * 3, 8)}>
              <line x1={fx} y1={130} x2={fx + 6} y2={60} stroke="#3d6b3a" strokeWidth={6} />
              <circle cx={fx + 6} cy={52} r={22} fill={k % 2 ? RED : HI} stroke={INK} strokeWidth={5} />
            </g>
          ))}
        </svg>
      ) : null}
      {frame >= jk && frame < re ? <Chip x={GM} y={1220} at={jk} size={36} bg={INK}>FANS THINK: “JACK” FROM THE 1997 MOVIE</Chip> : null}
      {frame >= re ? <Stamp text="real crewman" at={re} x={540} y={1230} rot={-5} size={58} sub="HE SHOVELED COAL" /> : null}
      <Drawn x={GM} y={1340} />
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — THE 1,100 NEVER FOUND? · 1985: WRECK FOUND, ~2.5 MILES DOWN · NEVER A SINGLE SKELETON
export const Wreck: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wr = cue.w('wreck');
  const sk = cue.w('skeleton');
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker={frame < wr ? 'AND THE 1,100+?' : '1985 · FOUND'} text="The wreck" at={frame < wr ? 2 : wr} size={170} color={PAPER_T} kc={HI} shadow="none" />
      <Exhibit src={`${PH}bow.jpg`} label="TITANIC'S BOW · 12,500 FT" credit={CR.bow} at={wr} x={GM} y={620} w={920} h={620} rot={0} />
      {frame >= cue.w('miles') && frame < sk ? <Chip x={GM + 20} y={1290} at={cue.w('miles')} size={36} bg={OVER}>≈ 2.5 MILES DOWN</Chip> : null}
      {frame >= sk ? <Stamp text="no skeletons" at={sk} x={600} y={1200} rot={-6} size={90} /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 16 — SEA CREATURES TOOK THE REMAINS · AT THAT DEPTH, THE WATER DISSOLVES BONE
export const Depth: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dp = cue.w('depth');
  const dis = cue.w('dissolves');
  const grow = p(frame, dp, 30);
  return (
    <AbsoluteFill>
      <Paper night />
      <Title kicker="WHY NO BONES?" text="The deep" at={2} size={170} color={PAPER_T} kc={HI} shadow="none" />
      <div style={{position: 'absolute', left: GM, top: 620, width: 920, height: 600, border: `7px solid ${INK}`, background: `linear-gradient(${SEA}, ${DEEP} 70%, #070d1a)`, boxShadow: `10px 10px 0 ${OVER}`, overflow: 'hidden'}}>
        {[['SURFACE', 0], ['3,000 FT', 0.24], ['6,000 FT', 0.48], ['9,000 FT', 0.72]].map(([t, k]) => (
          <div key={t as string} style={{position: 'absolute', left: 20, top: 16 + (k as number) * 480, fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: '#8a95b8', letterSpacing: 2, borderTop: '2px dashed #3a4875', width: 860, paddingTop: 6}}>{t as string}</div>
        ))}
        <div style={{position: 'absolute', left: 20, bottom: 18, fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: HI, letterSpacing: 2}}>12,500 FT · TITANIC</div>
        <div style={{position: 'absolute', left: 560, top: 30, width: 18, height: 500 * grow, background: HI, border: `4px solid ${INK}`}} />
      </div>
      {frame >= cue.w('creatures') && frame < dis ? <Chip x={GM} y={1260} at={cue.w('creatures')} size={34} bg={INK}>1 · SEA CREATURES</Chip> : null}
      {frame >= dis ? <Chip x={GM} y={1260} at={dis} size={32} bg={RED}>2 · DEEP WATER DISSOLVES BONE</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 17 — LEATHER LASTS · PAIRS OF SHOES SIDE BY SIDE ON THE SEA FLOOR, WHERE PEOPLE CAME TO REST
export const Seabed: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const pr = cue.w('pairs');
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={edge(200, 0.4)} color={NIGHT_DOTS} blend={false} />
      <Title kicker="LEATHER LASTS" text="Only shoes" at={2} size={170} color={PAPER_T} kc={HI} shadow="none" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 980, height: 360, background: '#2a2a36', borderTop: `8px solid ${INK}`}} />
      {frame >= pr ? (
        <>
          <ShoePair x={250} y={1000} s={1.25} at={pr} rot={-6} />
          <ShoePair x={640} y={1070} s={1.5} at={pr + 8} rot={4} color="#5a3d26" />
          <ShoePair x={900} y={990} s={0.95} at={pr + 16} rot={-2} color="#4e3522" />
        </>
      ) : null}
      {frame >= cue.w('rest') ? <Chip x={GM} y={1220} at={cue.w('rest')} size={32} bg={INK}>WHERE A PERSON CAME TO REST</Chip> : null}
      <Drawn x={GM} y={1300} night text="ILLUSTRATION · BASED ON EXPEDITION PHOTOS" />
      <Specks night />
    </AbsoluteFill>
  );
};

// 18 — 2012, 100 YEARS ON: UNESCO PROTECTION · NOT A TREASURE SITE · A GRAVE
export const Unesco: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const un = cue.w('UNESCO');
  const gr = cue.w('grave');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="APRIL 2012 · 100 YEARS ON" text="Protected" at={2} size={170} />
      <Card x={GM} y={640} w={920} h={460} at={un} bg="#e3e6ea" pad={40}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: OVER}}>UNESCO · UNDERWATER HERITAGE</div>
        <div style={{fontFamily: F.head, fontSize: 130, color: INK, lineHeight: 1.05, marginTop: 14}}>RMS TITANIC</div>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: INK, marginTop: 14}}>Protected wreck site · since April 15, 2012</div>
      </Card>
      {frame >= cue.w('treasure') && frame < gr ? <Chip x={GM} y={1180} at={cue.w('treasure')} size={36} bg={INK}>NOT A TREASURE SITE</Chip> : null}
      {frame >= gr ? <Stamp text="a grave" at={gr} x={540} y={1210} rot={-6} size={120} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 19 — CTA → Titanic FINAL HOURS #2 + follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('Watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE NIGHT IT HAPPENED" text="Minute by minute" align="center" size={130} />
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 620, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('titanicdead/cta/titanic.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · FINAL HOURS #2</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

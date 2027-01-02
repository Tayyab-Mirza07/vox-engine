import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, pop, Tag, Title} from '../mcnair/scenes';
import {Stamp, Stars} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const NIGHT = '#07090d';
const DUSK = '#141a26';
const AI = 'watcher/ai/';
const TYPE = '"Special Elite", "Courier New", monospace';

// ───────────── props drawn in code ─────────────
export const SeriesBadge: React.FC<{y?: number}> = ({y = 1150}) => (
  <div style={{position: 'absolute', left: 540, top: y, transform: 'translate(-50%, -50%) rotate(-4deg)', fontFamily: DISPLAY, fontSize: 52, color: GOLD, background: INK, padding: '4px 24px', border: `5px solid ${GOLD}`, letterSpacing: 4, zIndex: 6, whiteSpace: 'nowrap'}}>LEGEND vs TRUTH #2</div>
);
/** A labelled AI still in a frame with a slow push-in. */
const AiStill: React.FC<{src: string; at?: number; y?: number; h?: number; pos?: string; dim?: number}> = ({src, at = 0, y = 420, h = 700, pos = '50% 50%', dim = 0}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const z = 1 + 0.06 * p(frame, at, 150, (n) => n);
  return (
    <div style={{position: 'absolute', left: 40, top: y, width: 1000, height: h, overflow: 'hidden', border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, opacity: pop(frame, at).opacity}}>
      <Img src={staticFile(`${AI}${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter: `brightness(${1 - dim})`}} />
      <div style={{position: 'absolute', right: 12, bottom: 10, fontFamily: 'Inter', fontWeight: 800, fontSize: 22, color: '#ffffffcc', background: '#00000088', padding: '2px 10px'}}>AI ILLUSTRATION</div>
    </div>
  );
};
/** Typed letter on paper; text types out from `at`. Paraphrased, not the real letter. */
const Letter: React.FC<{at: number; lines: string[]; x?: number; y?: number; w?: number; r?: number; size?: number; sign?: boolean; red?: number}> = ({at, lines, x = 120, y = 440, w = 840, r = -2, size = 50, sign, red = -1}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  let budget = Math.floor((frame - at) * 2.6);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, background: '#f1ead8', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, padding: '40px 46px', boxSizing: 'border-box', transform: `rotate(${r}deg) ${pop(frame, at).transform}`, opacity: pop(frame, at).opacity, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 58px, #00000010 58px 60px)'}}>
      {lines.map((l, i) => {
        const shown = l.slice(0, Math.max(0, budget));
        budget -= l.length;
        return <div key={i} style={{fontFamily: TYPE, fontSize: size, lineHeight: 1.25, color: i === red ? RED : '#1b1b1b', minHeight: size * 1.25}}>{shown}</div>;
      })}
      {sign ? <div style={{fontFamily: TYPE, fontSize: size * 1.1, color: '#1b1b1b', textAlign: 'right', marginTop: 16, opacity: budget > 0 ? 1 : 0}}>— The Watcher</div> : null}
    </div>
  );
};
/** Simple colonial house silhouette with windows. */
const House: React.FC<{x?: number; y?: number; w?: number; lit?: number[]; eyes?: boolean; color?: string}> = ({x = 190, y = 560, w = 700, lit = [], eyes, color = '#1d2433'}) => {
  const frame = useCurrentFrame();
  const win = [[150, 250], [300, 250], [450, 250], [150, 400], [450, 400], [370, 110]];
  return (
    <svg width={w} height={w * 0.8} viewBox="0 0 700 560" style={{position: 'absolute', left: x, top: y}}>
      <rect x={480} y={30} width={50} height={140} fill={color} stroke={INK} strokeWidth={6} />
      <path d="M40 200 L350 40 L660 200 Z" fill={color} stroke={INK} strokeWidth={8} />
      <rect x={70} y={200} width={560} height={350} fill={color} stroke={INK} strokeWidth={8} />
      {win.map(([wx, wy], k) => (
        <g key={k}>
          <rect x={wx} y={wy} width={90} height={100} fill={lit.includes(k) ? GOLD : '#0b0e14'} stroke={INK} strokeWidth={6} />
          {eyes && k === 5 ? <><circle cx={wx + 30} cy={wy + 50} r={7} fill={RED} opacity={0.6 + 0.4 * Math.sin(frame / 5)} /><circle cx={wx + 60} cy={wy + 50} r={7} fill={RED} opacity={0.6 + 0.4 * Math.sin(frame / 5)} /></> : null}
        </g>
      ))}
      <rect x={300} y={420} width={100} height={130} fill="#0b0e14" stroke={INK} strokeWidth={6} />
    </svg>
  );
};
const Envelope: React.FC<{x: number; y: number; w?: number; r?: number; at: number; n?: string}> = ({x, y, w = 420, r = 0, at, n}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.62, background: '#efe6cf', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(${r}deg) ${pop(frame, at).transform}`, opacity: pop(frame, at).opacity, overflow: 'hidden'}}>
      <svg width="100%" height="100%" viewBox="0 0 100 62" preserveAspectRatio="none" style={{position: 'absolute'}}><path d="M0 0 L50 34 L100 0" stroke={INK} strokeWidth={1.6} fill="none" /></svg>
      {n ? <div style={{position: 'absolute', right: 16, bottom: 6, fontFamily: DISPLAY, fontSize: w * 0.2, color: RED}}>{n}</div> : null}
    </div>
  );
};
const Hooded: React.FC<{h: number}> = ({h}) => (
  <div style={{position: 'relative', width: h * 0.5, height: h}}>
    <Man h={h} hat="none" color={INK} />
    <svg width={h * 0.5} height={h} viewBox="0 0 200 400" style={{position: 'absolute', left: 0, top: 0}}>
      <path d="M60 70 Q100 0 140 70 L150 130 L50 130 Z" fill={INK} />
    </svg>
  </div>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const said = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <AiStill src="letter.png" at={0} y={420} h={680} pos="60% 60%" dim={0.15} />
      <Title at={0} top={150} size={120} color={CREAM} shadow={RED}>A LETTER <span style={{color: GOLD}}>ARRIVED</span></Title>
      <Letter at={Math.max(6, said - 4)} x={90} y={560} w={900} r={-3} size={52} lines={['My family has watched', 'this house for decades.', 'Now it is MY time.']} red={2} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Signed ─────────────
export const Signed: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={RED} dots="#00000022" />
    <Rays color="#00000022" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: TYPE, fontSize: 70, color: CREAM}}>signed,</div>
    <Title at={0} top={660} size={190} color={CREAM} shadow={INK}>THE<br /><span style={{color: GOLD}}>WATCHER</span></Title>
    <Stamp at={14} text="REAL LETTERS" y={1110} size={84} color={INK} r={-5} />
  </AbsoluteFill>
);

// ───────────── 2 · Legend vs Truth ─────────────
export const Versus: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const truth = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, background: '#5a0e0e'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 960, background: frame >= truth ? '#3a2e0a' : '#1a1a1a'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: DISPLAY, fontSize: 200, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>LEGEND</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: DISPLAY, fontSize: 90, color: GOLD}}>VS</div>
      {frame >= truth ? <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: DISPLAY, fontSize: 120, color: GOLD, textShadow: `8px 8px 0 ${INK}`, ...pop(frame, truth)}}>TRUTH IS STRANGER</div> : null}
      <SeriesBadge y={240} />
    </AbsoluteFill>
  );
};

// ───────────── 3 · June 2014, Westfield ─────────────
export const Westfield: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const place = beat(cue.s(1));
  const bought = beat(cue.s(2));
  if (frame < place) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Calendar x={290} y={430} month="JUNE" day="'14" year="2014" at={2} w={500} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={DUSK} dots="#ffffff06" />
      <AiStill src="house.png" at={place} y={420} h={680} pos="45% 50%" />
      <Title at={place} color={CREAM} shadow={RED} size={96}>WESTFIELD,<br /><span style={{color: GOLD}}>NEW JERSEY</span></Title>
      <Tag at={bought} x={540} y={1090} size={56} bg={GOLD} color={INK}>HOUSE BUILT IN 1905</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 4 · First letter ─────────────
export const FirstLetter: React.FC<SceneProps> = ({cue, beat}) => {
  const welcome = beat(cue.s(1));
  const strange = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Envelope x={330} y={480} w={420} r={-4} at={4} n="#1" />
      <Letter at={welcome} x={110} y={560} w={860} r={2} size={54} lines={['Dear new neighbor,', 'welcome to', 'the neighborhood…']} />
      <Title at={2} color={CREAM} shadow={RED} size={100}>LETTER <span style={{color: GOLD}}>#1</span></Title>
      <Stamp at={strange} text="THEN IT TURNED STRANGE" y={1080} size={70} r={-4} />
    </AbsoluteFill>
  );
};

// ───────────── 5 · Generations ─────────────
export const Generations: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ts = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const labels = ['1920s', '1960s', 'NOW'];
  return (
    <AbsoluteFill>
      <Poster bg={DUSK} dots="#ffffff06" />
      <Stars />
      {ts.map((t, k) => frame >= t ? (
        <div key={k} style={{position: 'absolute', left: 90 + k * 320, top: 520, ...pop(frame, t)}}>
          <Man h={k === 2 ? 520 : 460} hat={k === 0 ? 'fedora' : 'none'} color={k === 2 ? INK : '#3a4152'} />
          <div style={{fontFamily: DISPLAY, fontSize: 64, color: k === 2 ? RED : GOLD, textAlign: 'center', width: 230, marginTop: -10}}>{labels[k]}</div>
        </div>
      ) : null)}
      <Title at={2} color={CREAM} shadow={RED} size={92}>WATCHED FOR<br /><span style={{color: GOLD}}>GENERATIONS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · The children ─────────────
export const Children: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const rooms = beat(cue.s(1));
  const blood = beat(cue.s(2));
  if (frame >= blood) {
    return (
      <AbsoluteFill>
        <Poster bg="#160808" dots="#ffffff06" />
        <Letter at={blood} x={100} y={520} w={880} r={-2} size={60} lines={['The house is', 'waiting for', 'YOUNG BLOOD.']} red={2} />
        <Title at={blood} color={CREAM} shadow={RED} size={96}>WHAT IT <span style={{color: RED}}>SAID</span></Title>
      </AbsoluteFill>
    );
  }
  const lit = frame >= rooms ? [0, 1, 2].filter((k) => frame >= rooms + k * 8) : [];
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <House x={190} y={520} w={700} lit={lit} />
      <Title at={2} color={CREAM} shadow={RED} size={92}>IT ASKED ABOUT<br /><span style={{color: GOLD}}>THE CHILDREN</span></Title>
      <Tag at={rooms + 6} x={540} y={1110} size={56} bg={CREAM} color={INK}>WHICH BEDROOMS?</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 7 · More letters ─────────────
export const MoreLetters: React.FC<SceneProps> = ({cue, beat}) => {
  const third = beat(cue.s(1));
  const names = beat(cue.s(2));
  const work = beat(cue.s(3));
  return (
    <AbsoluteFill>
      <Poster bg="#1a1a1a" dots="#ffffff06" />
      <Envelope x={110} y={470} w={380} r={-6} at={2} n="#2" />
      <Envelope x={590} y={500} w={380} r={5} at={third} n="#3" />
      <Title at={2} until={names} color={CREAM} shadow={RED} size={100}>MORE<br /><span style={{color: GOLD}}>LETTERS</span></Title>
      <Title at={names} color={CREAM} shadow={RED} size={96}>HE KNEW<br /><span style={{color: GOLD}}>THEIR NAMES</span></Title>
      <Tag at={work} x={540} y={1000} size={56} bg={GOLD} color={INK} r={-3}>AND THE WORK INSIDE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Never moved in ─────────────
export const NeverMoved: React.FC<SceneProps> = ({cue, beat}) => {
  const night = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <House x={190} y={500} w={700} />
      <Stamp at={8} text="NEVER MOVED IN" y={800} size={110} />
      <Title at={2} color={CREAM} shadow={RED} size={96}>THE FAMILY<br /><span style={{color: GOLD}}>STAYED AWAY</span></Title>
      <Tag at={night} x={540} y={1110} size={56} bg={CREAM} color={INK}>NOT ONE NIGHT</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 9 · Police + DNA ─────────────
export const Police: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const dna = beat(cue.s(1));
  const none = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Envelope x={300} y={480} w={480} r={-3} at={2} />
      {frame >= dna ? (
        <svg width={360} height={460} viewBox="0 0 120 160" style={{position: 'absolute', left: 360, top: 560, opacity: p(frame, dna, 10)}}>
          {Array.from({length: 14}, (_, i) => {
            const yy = 10 + i * 10;
            const a = Math.sin(i / 2 + frame / 8) * 40;
            return <g key={i}><line x1={60 - a} y1={yy} x2={60 + a} y2={yy} stroke={GOLD} strokeWidth={3} /><circle cx={60 - a} cy={yy} r={4} fill={RED} /><circle cx={60 + a} cy={yy} r={4} fill={CREAM} /></g>;
          })}
        </svg>
      ) : null}
      <Title at={2} until={dna} color={CREAM} shadow={RED} size={96}>POLICE<br /><span style={{color: GOLD}}>INVESTIGATED</span></Title>
      <Title at={dna} color={CREAM} shadow={RED} size={100}>DNA <span style={{color: GOLD}}>TEST</span></Title>
      <Stamp at={none} text="LED NOWHERE" y={1060} size={100} />
    </AbsoluteFill>
  );
};

// ───────────── 10 · Neighbors ─────────────
export const Neighbors: React.FC<SceneProps> = ({cue, beat}) => {
  const nothing = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={DUSK} dots="#ffffff06" />
      <House x={20} y={600} w={340} lit={[0, 4]} eyes />
      <House x={370} y={560} w={340} lit={[2]} eyes />
      <House x={720} y={600} w={340} lit={[1, 3]} eyes />
      <Title at={2} color={CREAM} shadow={RED} size={96}>NEIGHBORS<br /><span style={{color: GOLD}}>QUESTIONED</span></Title>
      <Stamp at={nothing} text="NOTHING PROVEN" y={1060} size={96} color={GOLD} r={4} />
    </AbsoluteFill>
  );
};

// ───────────── 11 · Viral ─────────────
export const Viral: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const accuse = beat(cue.s(1));
  const views = Math.round(lerp(0, 9_800_000, p(frame, 4, 70, (n) => n * n)));
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 300, top: 420, width: 480, height: 720, background: '#1d1d1d', border: `12px solid ${INK}`, borderRadius: 50, boxShadow: `14px 14px 0 ${INK}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 24, right: 24, top: 60, height: 260, background: '#2a3040', borderRadius: 16, overflow: 'hidden'}}>
          <Img src={staticFile(`${AI}house.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{position: 'absolute', left: 24, top: 340, fontFamily: DISPLAY, fontSize: 46, color: CREAM}}>"THE WATCHER" HOUSE</div>
        <div style={{position: 'absolute', left: 24, top: 410, fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: GOLD}}>{views.toLocaleString('en-US')} views</div>
        <div style={{position: 'absolute', left: 24, top: 480, fontFamily: 'Inter', fontWeight: 800, fontSize: 32, color: '#ffffff99'}}>❤ 🔁 💬</div>
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>IT WENT <span style={{color: GOLD}}>VIRAL</span></Title>
      <Tag at={accuse} x={260} y={700} size={62} r={-8}>A HOAX?</Tag>
      <Tag at={accuse + 10} x={800} y={960} size={58} r={6} bg={GOLD} color={INK}>THEY MADE IT UP?</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · No suspect ─────────────
export const NoSuspect: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const paying = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      {frame < paying ? (
        <>
          <div style={{position: 'absolute', left: 390, top: 480}}><Hooded h={600} /></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: DISPLAY, fontSize: 200, color: GOLD, ...pop(frame, 10)}}>?</div>
          <Title at={2} color={CREAM} shadow={RED} size={100}>NO <span style={{color: GOLD}}>SUSPECT</span></Title>
        </>
      ) : (
        <>
          <House x={190} y={520} w={700} />
          {Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: 140 + i * 140, top: 520 + ((frame * 6 + i * 70) % 560), fontFamily: DISPLAY, fontSize: 90, color: GOLD, textShadow: `5px 5px 0 ${INK}`}}>$</div>)}
          <Title at={paying} color={CREAM} shadow={RED} size={92}>STILL PAYING<br /><span style={{color: GOLD}}>FOR THE HOUSE</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 13 · Sold 2019 ─────────────
export const Sold: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const v = Math.round(lerp(0, 400, p(frame, 20, 40)));
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 340, top: 440, width: 400, height: 300, background: CREAM, border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-3deg)'}}>
        <div style={{fontFamily: DISPLAY, fontSize: 140, color: RED, textAlign: 'center', lineHeight: 1.6}}>SOLD</div>
        <div style={{position: 'absolute', left: 180, top: -80, width: 20, height: 80, background: INK}} />
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={110}><span style={{color: GOLD}}>2019</span> SOLD</Title>
      {frame >= 20 ? <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: DISPLAY, fontSize: 190, color: RED, textShadow: `10px 10px 0 ${INK}`}}>−${v}K</div> : null}
      <Tag at={40} x={540} y={1110} size={54} bg={CREAM} color={INK}>LESS THAN THEY PAID</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 14 · TV series ─────────────
export const Series: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 90, top: 440, width: 900, height: 560, background: '#111', border: `14px solid ${INK}`, borderRadius: 24, boxShadow: `16px 16px 0 ${INK}`, overflow: 'hidden'}}>
        <Img src={staticFile(`${AI}house.png`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.55) saturate(0.6)'}} />
        <div style={{position: 'absolute', left: 24, top: 20, fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: RED}}>▶ 2022 TV SERIES</div>
        <AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(0deg, #ffffff${frame % 2 ? '12' : '08'} 0 2px, transparent 2px 5px)`}} />
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>THEN <span style={{color: GOLD}}>HOLLYWOOD</span></Title>
      <Tag at={30} x={290} y={620} size={60} r={-8}>SECRET TUNNELS</Tag>
      <Tag at={50} x={780} y={880} size={60} r={6} bg={GOLD} color={INK}>STRANGE CULTS</Tag>
      <Stamp at={70} text="LEGEND" y={1080} size={100} r={-5} />
    </AbsoluteFill>
  );
};

// ───────────── 15 · The real story ─────────────
const Cross: React.FC<{at: number; y: number; text: string}> = ({at, y, text}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = p(frame, at + 6, 8);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...pop(frame, at)}}>
      <div style={{position: 'relative', fontFamily: DISPLAY, fontSize: 110, color: CREAM, textShadow: `8px 8px 0 ${INK}`}}>
        {text}
        <div style={{position: 'absolute', left: -20, top: '48%', height: 18, width: `${s * 110}%`, background: RED, transform: 'rotate(-4deg)'}} />
      </div>
    </div>
  );
};
export const RealStory: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ghost = beat(cue.s(1));
  const tunnels = beat(cue.s(2));
  const person = beat(cue.s(3));
  if (frame >= person) {
    return (
      <AbsoluteFill>
        <Poster bg={NIGHT} dots="#ffffff06" />
        <AiStill src="watcher.png" at={person} y={420} h={680} pos="78% 50%" />
        <Title at={person} color={CREAM} shadow={RED} size={92}>JUST A <span style={{color: GOLD}}>PERSON</span></Title>
        <Stamp at={person + 12} text="TRUTH" y={1000} size={120} color={GOLD} r={-5} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#3a2e0a" dots="#00000018" />
      <Title at={2} color={CREAM} shadow={INK} size={100}>THE REAL<br /><span style={{color: GOLD}}>STORY</span></Title>
      <Cross at={ghost} y={560} text="NO GHOST" />
      <Cross at={tunnels} y={780} text="NO TUNNELS" />
    </AbsoluteFill>
  );
};

// ───────────── 16 · Nobody knows ─────────────
export const Nobody: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 390, top: 480}}><Hooded h={600} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: DISPLAY, fontSize: 260, color: GOLD, opacity: 0.9, transform: `scale(${1 + 0.03 * Math.sin(frame / 6)})`}}>?</div>
      <Title at={2} color={CREAM} shadow={RED} size={96}>WHO IS<br /><span style={{color: GOLD}}>THE WATCHER?</span></Title>
      <Stamp at={16} text="UNSOLVED" y={1080} size={110} />
    </AbsoluteFill>
  );
};

// ───────────── 17 · Still watching ─────────────
export const Watching: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff06" />
    <AiStill src="watcher.png" at={0} y={420} h={700} pos="80% 50%" dim={0.1} />
    <Title at={2} color={CREAM} shadow={RED} size={92}>STILL<br /><span style={{color: GOLD}}>WATCHING?</span></Title>
  </AbsoluteFill>
);

// ───────────── 18 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, background: '#5a0e0e'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 960, background: '#3a2e0a'}} />
        <Title at={2} color={CREAM} shadow={INK} size={110}>LEGEND<br /><span style={{color: GOLD}}>OR TRUTH?</span></Title>
        {frame >= comment ? (
          <div style={{position: 'absolute', top: 1020, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`}}>
            <div style={{fontFamily: DISPLAY, fontSize: 80, color: INK, background: CREAM, padding: '8px 40px', borderRadius: 40, border: `6px solid ${INK}`}}>👇 COMMENT</div>
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster />
      <Rays />
      <Title at={cta} top={150} size={100}>WATCH<br /><span style={{color: RED}}>LEGEND vs TRUTH #1</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('watcher/cta/cropsey.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 44, color: INK, textAlign: 'center'}}>CROPSEY WAS REAL</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <div style={{width: 140, height: 140, borderRadius: '50%', background: '#000000aa', border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: CREAM, paddingLeft: 10}}>▶</div>
      </div>
      {frame >= follow ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `scale(${pulse})`}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 64, color: '#fff', background: '#e62117', padding: '14px 50px', borderRadius: 60, border: `5px solid ${INK}`}}>FOLLOW</div>
          <div style={{fontFamily: DISPLAY, fontSize: 48, color: INK}}>FOR MORE LEGENDS vs TRUTH</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── Portrait thumbnail ─────────────
export const WatcherThumb: React.FC = () => (
  <AbsoluteFill style={{background: NIGHT}}>
    <Img src={staticFile(`${AI}watcher.png`)} style={{position: 'absolute', height: 1920, left: -1500, top: 0, filter: 'brightness(0.9)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #07090df0 0%, #07090d99 22%, transparent 38%, transparent 55%, #07090df0 78%)'}} />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>
      THE <span style={{color: GOLD}}>WATCHER</span>
    </div>
    <div style={{position: 'absolute', left: 90, top: 1130, width: 900, background: '#f1ead8', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, padding: '30px 40px', boxSizing: 'border-box', transform: 'rotate(-3deg)'}}>
      <div style={{fontFamily: TYPE, fontSize: 64, lineHeight: 1.2, color: '#1b1b1b'}}>"Now it is</div>
      <div style={{fontFamily: TYPE, fontSize: 84, lineHeight: 1.2, color: RED}}>MY time."</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 110, color: CREAM, background: RED, padding: '0 30px', border: `6px solid ${INK}`, display: 'inline-block', transform: 'rotate(2deg)'}}>NEVER CAUGHT</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 64, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>LEGEND vs TRUTH #2</span>
    </div>
  </AbsoluteFill>
);

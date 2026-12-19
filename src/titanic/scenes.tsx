import React, {useId} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'titanic/photos/';
const SEA = '#0d1b2e';
const NIGHT = '#070b16';
const ICE = '#cfe8f2';
const TYPE = '"Special Elite", "Courier New", monospace';
const CR = {
  ship: 'Titanic leaving Southampton, 1912 · public domain',
  radio: 'Marconi room, Titanic · Francis Browne, 1912 · public domain',
  iceberg: 'Iceberg seen near the site, April 1912 · public domain',
  lifeboat: 'Titanic lifeboat · Louis Ogden, 1912 · public domain',
  stower: 'Painting by Willy Stöwer, 1912 · public domain',
};

// ───────────── props drawn in code ─────────────
export const SeriesBadge: React.FC<{y?: number; n?: number}> = ({y = 1150, n = 2}) => (
  <div style={{position: 'absolute', left: 540, top: y, transform: 'translate(-50%, -50%) rotate(-4deg)', fontFamily: DISPLAY, fontSize: 54, color: GOLD, background: INK, padding: '4px 24px', border: `5px solid ${GOLD}`, letterSpacing: 4, zIndex: 6}}>FINAL HOURS #{n}</div>
);
/** Four-funnel liner, side view, bow to the right. `lit` windows, `tilt` in degrees (bow down). */
const Liner: React.FC<{w: number; lit?: number; color?: string; tilt?: number; split?: number}> = ({w, lit = 1, color = INK, tilt = 0, split = 0}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, '');
  const flick = lit > 0 && lit < 1 ? (Math.floor(frame / 3) % 3 === 0 ? 0.15 : lit) : lit;
  const half = (side: 'stern' | 'bow') => (
    <g transform={split ? (side === 'bow' ? `translate(${split * 40} ${split * 60}) rotate(${split * 18} 500 150)` : `translate(${-split * 30} ${split * 30}) rotate(${-split * 22} 500 150)`) : undefined}>
      <g clipPath={`url(#${side}${id})`}>
        <path d="M20 120 L980 120 L940 200 L60 200 Z" fill={color} />
        <rect x={120} y={100} width={700} height={24} fill={color} />
        {[230, 380, 530, 680].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 100 L${x + 10} 20 L${x + 66} 20 L${x + 70} 100 Z`} fill={i === 3 ? '#2a2a2a' : '#c98b2c'} stroke={color} strokeWidth={6} />
            <rect x={x + 8} y={20} width={60} height={16} fill={color} />
          </g>
        ))}
        {Array.from({length: 34}, (_, i) => <rect key={i} x={90 + i * 25} y={146} width={10} height={8} fill="#ffe08a" opacity={flick} />)}
        {Array.from({length: 26}, (_, i) => <rect key={`u${i}`} x={140 + i * 26} y={108} width={10} height={8} fill="#ffe08a" opacity={flick * 0.9} />)}
      </g>
    </g>
  );
  return (
    <svg width={w} height={w * 0.24} viewBox="0 0 1000 240" style={{overflow: 'visible', transform: `rotate(${tilt}deg)`}}>
      <defs>
        <clipPath id={`stern${id}`}><rect x={0} y={0} width={split ? 520 : 1000} height={240} /></clipPath>
        <clipPath id={`bow${id}`}><rect x={split ? 520 : 1000} y={0} width={1000} height={240} /></clipPath>
      </defs>
      {half('stern')}
      {split ? half('bow') : null}
    </svg>
  );
};
export const Waves: React.FC<{top: number; color?: string; h?: number}> = ({top, color = SEA, h = 900}) => {
  const frame = useCurrentFrame();
  const o = (frame * 2) % 120;
  return (
    <div style={{position: 'absolute', left: -120, right: -120, top, height: h, background: color}}>
      <svg width={1320} height={40} viewBox="0 0 1320 40" style={{position: 'absolute', top: -20, left: -o}}>
        <path d={`M0 20 ${Array.from({length: 23}, (_, i) => `Q${i * 60 + 30} ${i % 2 ? 0 : 40} ${(i + 1) * 60} 20`).join(' ')} L1320 40 L0 40 Z`} fill={color} />
      </svg>
    </div>
  );
};
const Berg: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 300 240">
    <path d="M10 230 L60 120 L90 140 L130 40 L170 90 L200 60 L250 150 L290 230 Z" fill={ICE} stroke={INK} strokeWidth={8} />
    <path d="M130 40 L150 130 L120 230 M200 60 L210 150" stroke="#8fb6c6" strokeWidth={6} fill="none" />
  </svg>
);
export const Stars: React.FC = () => (
  <AbsoluteFill>
    {Array.from({length: 60}, (_, i) => <div key={i} style={{position: 'absolute', left: (i * 137) % 1080, top: (i * 89) % 900, width: 4, height: 4, borderRadius: 2, background: '#fff', opacity: 0.3 + (i % 5) * 0.12}} />)}
  </AbsoluteFill>
);
/** Row of lifeboats; `full` boats drawn filled. */
export const BoatIcon: React.FC<{w: number; fill?: number; color?: string}> = ({w, fill = 0, color = CREAM}) => (
  <svg width={w} height={w * 0.4} viewBox="0 0 100 40">
    <path d="M4 10 L96 10 Q88 38 50 38 Q12 38 4 10 Z" fill={color} stroke={INK} strokeWidth={4} />
    {fill > 0 ? Array.from({length: Math.round(fill * 8)}, (_, i) => <circle key={i} cx={14 + i * 10} cy={6} r={4} fill={INK} />) : null}
  </svg>
);
export const Counter: React.FC<{at: number; to: number; dur?: number; prefix?: string; suffix?: string; size?: number; color?: string}> = ({at, to, dur = 30, prefix = '', suffix = '', size = 200, color = GOLD}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const v = Math.round(lerp(0, to, p(frame, at, dur)));
  return <div style={{fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, textShadow: `10px 10px 0 ${INK}`, ...pop(frame, at)}}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>;
};
export const Stamp: React.FC<{at: number; text: string; y: number; size?: number; color?: string; r?: number}> = ({at, text, y, size = 130, color = RED, r = -8}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', zIndex: 5}}>
      <div style={{fontFamily: DISPLAY, fontSize: size, color, border: `12px solid ${color}`, padding: '0 30px', background: '#00000066', whiteSpace: 'nowrap', transform: `rotate(${r}deg) ${pop(frame, at).transform}`}}>{text}</div>
    </div>
  );
};
export const Burst: React.FC<{x: number; y: number; at: number; color?: string}> = ({x, y, at, color = '#fff6d0'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = p(frame, at, 20);
  return (
    <svg width={440} height={440} viewBox="-220 -220 440 440" style={{position: 'absolute', left: x - 220, top: y - 220, opacity: 1 - Math.max(0, (frame - at - 24) / 24)}}>
      {Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 20 * t} y1={Math.sin(a) * 20 * t} x2={Math.cos(a) * 170 * t} y2={Math.sin(a) * 170 * t + 30 * t * t} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </svg>
  );
};
/** Simple ocean chart with labelled dots. */
export const Chart: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 60, top: 380, width: 960, height: 760, background: '#0f2740', border: `10px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(#ffffff12 2px, transparent 2px), linear-gradient(90deg, #ffffff12 2px, transparent 2px)', backgroundSize: '80px 80px'}} />
    {children}
  </div>
);
export const Dot: React.FC<{x: number; y: number; label: string; color?: string; at?: number; side?: 'left' | 'right'}> = ({x, y, label, color = RED, at = 0, side = 'right'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, ...pop(frame, at)}}>
      <div style={{position: 'absolute', left: -18, top: -18, width: 36, height: 36, borderRadius: 18, background: color, border: `5px solid ${CREAM}`, boxShadow: `0 0 0 ${8 + (frame % 30)}px ${color}33`}} />
      <div style={{position: 'absolute', top: -26, [side === 'right' ? 'left' : 'right']: 34, whiteSpace: 'nowrap', fontFamily: DISPLAY, fontSize: 46, color: CREAM, background: INK, padding: '0 14px'}}>{label}</div>
    </div>
  );
};

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const half = beat(cue.s(1));
  const time = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Stars />
      <div style={{position: 'absolute', left: 40, top: 640}}><Liner w={1000} /></div>
      <Waves top={860} />
      {frame < half ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center'}}><Counter at={2} to={2200} prefix="" suffix="+" size={220} /><div style={{fontFamily: DISPLAY, fontSize: 70, color: CREAM}}>PEOPLE ON BOARD</div></div>
      ) : frame < time ? (
        <>
          <Title at={half} top={160} size={104} color={CREAM} shadow={RED}>LIFEBOATS FOR<br /><span style={{color: GOLD}}>BARELY HALF</span></Title>
          <div style={{position: 'absolute', left: 60, right: 60, top: 1000, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center'}}>
            {Array.from({length: 20}, (_, k) => <div key={k} style={{opacity: p(frame, half + k, 6)}}><BoatIcon w={170} /></div>)}
          </div>
        </>
      ) : (
        <Title at={time} top={170} size={130} color={CREAM} shadow={RED}><span style={{color: GOLD}}>2 HOURS</span><br />40 MINUTES</Title>
      )}
      <SeriesBadge y={1200} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · The Titanic's final night ─────────────
export const Intro: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Photo src={`${PH}ship.jpg`} w={940} h={640} x={70} y={430} r={-2} at={2} pos="50% 40%" />
      <Title at={2} color={CREAM} shadow={RED} size={110}>THE TITANIC'S<br /><span style={{color: GOLD}}>FINAL NIGHT</span></Title>
      {frame >= 2 ? <Credit t={CR.ship} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · April 14, 1912 ─────────────
export const DateScene: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const atl = beat(cue.s(1));
  const race = beat(cue.s(2));
  const x = lerp(-200, 260, p(frame, race, 90, (n) => n));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      {frame < atl ? (
        <Calendar x={310} y={420} month="APRIL" day="14" year="1912" at={2} />
      ) : (
        <>
          <Stars />
          <div style={{position: 'absolute', left: x, top: 620}}><Liner w={900} /></div>
          <Waves top={820} />
          <Tag at={atl} x={540} y={420} size={70}>THE NORTH ATLANTIC</Tag>
          <Tag at={race} x={540} y={1120} size={66} bg={GOLD} color={INK} r={4}>≈22 KNOTS · BOUND FOR NEW YORK</Tag>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 3 · Ice warnings ─────────────
export const Warnings: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ice = beat(cue.s(1));
  const not = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: 120 + k * 120, top: 450 + k * 120, width: 640, height: 300, background: '#f6f0dc', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: 26, boxSizing: 'border-box', opacity: pop(frame, 4 + k * 8).opacity, transform: `rotate(${[-6, 3, -2][k]}deg) ${pop(frame, 4 + k * 8).transform}`, filter: k === 2 && frame >= not ? 'grayscale(1) brightness(0.8)' : undefined}}>
          <div style={{fontFamily: DISPLAY, fontSize: 40, color: RED}}>MARCONI TELEGRAM</div>
          <div style={{fontFamily: TYPE, fontSize: 52, color: INK, marginTop: 10}}>{frame >= ice ? 'ICE AHEAD. ICEBERGS AND FIELD ICE.' : '· · · — — — · · ·'}</div>
        </div>
      ))}
      <Title at={2} until={not} size={104}>ALL DAY,<br /><span style={{color: RED}}>WARNINGS</span></Title>
      <Title at={not} size={92}>NOT ALL REACHED<br /><span style={{color: RED}}>THE BRIDGE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · Iceberg, right ahead ─────────────
export const Lookout: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const bell = beat(cue.s(1));
  const shout = beat(cue.s(2));
  const ring = frame >= bell && frame < bell + 40 ? Math.sin(frame * 1.6) * 18 : 0;
  if (frame >= shout) {
    return (
      <AbsoluteFill>
        <Poster bg={NIGHT} dots="#ffffff08" />
        <Photo src={`${PH}iceberg.jpg`} w={900} h={700} x={90} y={420} r={2} at={shout} pos="50% 35%" />
        <Title at={shout} color={CREAM} shadow={RED} size={110}>ICEBERG,<br /><span style={{color: GOLD}}>RIGHT AHEAD!</span></Title>
        <Credit t={CR.iceberg} light />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Stars />
      <div style={{position: 'absolute', left: 180, top: 260, width: 24, height: 900, background: '#1c2233'}} />
      <div style={{position: 'absolute', left: 90, top: 520, width: 220, height: 120, background: '#1c2233', borderRadius: '0 0 30px 30px'}} />
      <div style={{position: 'absolute', left: 140, top: 330}}><Man h={260} hat="cap" color="#3d4558" /></div>
      <svg width={120} height={120} viewBox="0 0 60 60" style={{position: 'absolute', left: 330, top: 420, transform: `rotate(${ring}deg)`, transformOrigin: '50% 0%'}}>
        <path d="M30 4 L30 10 M14 44 Q14 12 30 12 Q46 12 46 44 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
      </svg>
      {frame >= bell ? [0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 470 + k * 120, top: 440, fontFamily: DISPLAY, fontSize: 90, color: GOLD, ...pop(frame, bell + k * 10)}}>🔔</div>) : null}
      <div style={{position: 'absolute', left: 640, top: 760, opacity: 0.25 + p(frame, 0, 60) * 0.4}}><Berg w={380} /></div>
      <Waves top={1050} />
      <Tag at={4} x={540} y={250} size={64}>11:40 PM</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 5 · Too late ─────────────
export const Turn: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const late = beat(cue.s(1));
  const scrape = beat(cue.s(2));
  const shake = frame >= scrape ? Math.sin(frame * 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Stars />
      <div style={{position: 'absolute', left: 560, top: 470}}><Berg w={480} /></div>
      <div style={{position: 'absolute', left: lerp(-300, -40, p(frame, 0, scrape || 60, (n) => n)), top: 700 + shake, transform: `rotate(${-lerp(0, 6, p(frame, 0, 60))}deg)`}}><Liner w={900} /></div>
      {frame >= scrape ? Array.from({length: 10}, (_, i) => <div key={i} style={{position: 'absolute', left: 620 + ((i * 37 + frame * 5) % 220), top: 820 + (i % 3) * 14, width: 18, height: 6, background: GOLD, boxShadow: `0 0 16px ${GOLD}`}} />) : null}
      <Waves top={880} />
      <Title at={2} until={late} color={CREAM} shadow={RED} size={110}>HARD <span style={{color: GOLD}}>TURN</span></Title>
      <Title at={late} color={CREAM} shadow={RED} size={110}>TOO <span style={{color: GOLD}}>LATE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Just a shudder ─────────────
export const Deck: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ice = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#141a28" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 900, height: 400, background: '#6b4a22', borderTop: `10px solid ${INK}`, backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 80px, #00000033 80px 86px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, height: 30, background: '#e9e1c8'}} />
      {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: 30 + i * 90, top: 620, width: 10, height: 280, background: '#e9e1c8'}} />)}
      <div style={{position: 'absolute', left: 140, top: 620}}><Man h={300} hat="fedora" color={INK} /></div>
      <div style={{position: 'absolute', left: 700, top: 620}}><Man h={300} hat="none" color={INK} flip /></div>
      {frame >= ice ? [0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 380 + k * 80, top: 840 - Math.abs(Math.sin((frame + k * 9) / 8)) * 60, width: 50, height: 40, background: ICE, border: `4px solid ${INK}`, transform: `rotate(${k * 30}deg)`}} />) : null}
      <Title at={2} until={ice} color={CREAM} shadow={RED} size={100}>JUST A<br /><span style={{color: GOLD}}>SHUDDER?</span></Title>
      <Title at={ice} color={CREAM} shadow={RED} size={96}>THEY PLAYED<br /><span style={{color: GOLD}}>WITH THE ICE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Water pouring in (cross-section) ─────────────
export const Flood: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const t = p(frame, 6, cue.dur, (n) => n);
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 60, top: 520, width: 960, height: 420, background: '#d8d0b8', border: `10px solid ${INK}`, borderRadius: '0 0 80px 20px', overflow: 'hidden'}}>
        {Array.from({length: 15}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 64, top: 0, width: 64, height: 420, borderRight: `5px solid ${INK}`}}>
            {i >= 10 ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.min(100, (t * 1.4 - (14 - i) * 0.12) * 100)}%`, background: '#2f6fae'}} /> : null}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 60, top: 600, width: 960, height: 6, background: '#2f6fae', opacity: 0.8}} />
      <div style={{position: 'absolute', right: 70, top: 470, fontFamily: DISPLAY, fontSize: 44, color: CREAM}}>BOW →</div>
      <Title at={2} color={CREAM} shadow={RED} size={96}>BELOW THE<br /><span style={{color: GOLD}}>WATERLINE</span></Title>
      <Tag at={20} x={540} y={1080} size={58}>THE SEA POURED IN</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Andrews: an hour or two ─────────────
export const Andrews: React.FC<SceneProps> = ({cue, beat}) => {
  const truth = beat(cue.s(1));
  const sink = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <div style={{position: 'absolute', left: 120, top: 480}}><Man h={600} hat="none" color={INK} /></div>
      <div style={{position: 'absolute', left: 560, top: 480}}><Man h={600} hat="cap" color="#20324d" flip /></div>
      <div style={{position: 'absolute', left: 120, top: 1100, fontFamily: DISPLAY, fontSize: 40, color: INK}}>THE DESIGNER</div>
      <div style={{position: 'absolute', left: 600, top: 1100, fontFamily: DISPLAY, fontSize: 40, color: INK}}>THE CAPTAIN</div>
      <Title at={2} until={truth} size={96}>THOMAS<br /><span style={{color: RED}}>ANDREWS</span></Title>
      <Title at={truth} until={sink} size={100}>THE <span style={{color: RED}}>TRUTH</span></Title>
      <Stamp at={sink} text="1–2 HOURS" y={180} size={140} />
    </AbsoluteFill>
  );
};

// ───────────── 9 · CQD · SOS ─────────────
export const Radio: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const cqd = beat(cue.s(1));
  const sos = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Photo src={`${PH}radio.jpg`} w={900} h={640} x={90} y={420} r={-2} at={2} pos="50% 50%" />
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 540 - (k + 1) * 120 - ((frame * 3) % 120), top: 1000 - (k + 1) * 120 - ((frame * 3) % 120), width: ((k + 1) * 120 + ((frame * 3) % 120)) * 2, height: ((k + 1) * 120 + ((frame * 3) % 120)) * 2, borderRadius: '50%', border: `6px solid ${GOLD}`, opacity: 0.35}} />)}
      <Title at={2} until={cqd} color={CREAM} shadow={RED} size={100}>CALLING<br /><span style={{color: GOLD}}>FOR HELP</span></Title>
      {frame >= cqd ? <Stamp at={cqd} text={frame >= sos ? 'SOS' : 'CQD'} y={160} size={200} color={frame >= sos ? RED : GOLD} r={-4} /> : null}
      {frame >= 2 ? <Credit t={CR.radio} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 10 · The Californian ─────────────
export const Californian: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const bed = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Chart>
        <Dot x={300} y={480} label="TITANIC" at={2} />
        <Dot x={560} y={260} label="CALIFORNIAN" color={GOLD} at={8} />
        <svg width={960} height={760} style={{position: 'absolute', left: 0, top: 0}}><line x1={300} y1={480} x2={560} y2={260} stroke={CREAM} strokeWidth={6} strokeDasharray="20 14" /></svg>
        <div style={{position: 'absolute', left: 300, top: 360, fontFamily: DISPLAY, fontSize: 56, color: CREAM, transform: 'rotate(-40deg)'}}>&lt; 20 MILES</div>
        {frame >= bed ? <div style={{position: 'absolute', left: 440, top: 70, fontFamily: DISPLAY, fontSize: 84, color: CREAM, whiteSpace: 'nowrap', ...pop(frame, bed)}}>📻 RADIO OFF · Zzz</div> : null}
      </Chart>
      <Title at={2} color={CREAM} shadow={RED} size={100}>SO <span style={{color: GOLD}}>CLOSE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 11 · The Carpathia ─────────────
export const Carpathia: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const far = beat(cue.s(1));
  const hours = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Chart>
        <Dot x={170} y={180} label="TITANIC" at={0} />
        <Dot x={790} y={600} label="CARPATHIA" color="#7fd1ff" at={2} side="left" />
        {frame >= far ? <svg width={960} height={760} style={{position: 'absolute', left: 0, top: 0}}><line x1={790} y1={600} x2={lerp(790, 190, p(frame, far, 60))} y2={lerp(600, 195, p(frame, far, 60))} stroke="#7fd1ff" strokeWidth={8} strokeDasharray="22 14" /></svg> : null}
        {frame >= far ? <div style={{position: 'absolute', left: 380, top: 300, fontFamily: DISPLAY, fontSize: 80, color: CREAM, ...pop(frame, far)}}>58 MILES</div> : null}
      </Chart>
      <Title at={2} color={CREAM} shadow={RED} size={96}>THE <span style={{color: GOLD}}>CARPATHIA</span></Title>
      <Tag at={hours} x={540} y={1120} size={64} bg={GOLD} color={INK}>NEARLY 4 HOURS AWAY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Lowering the lifeboats ─────────────
export const Lowering: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const wc = beat(cue.s(1));
  const down = p(frame, 10, 90);
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 340, height: 700, background: INK}} />
      {Array.from({length: 7}, (_, r) => Array.from({length: 9}, (_, c) => <div key={`${r}${c}`} style={{position: 'absolute', left: 70 + c * 110, top: 380 + r * 60, width: 26, height: 22, borderRadius: 11, background: '#ffe08a', opacity: 0.85}} />))}
      {[220, 640].map((x, k) => (
        <div key={x} style={{position: 'absolute', left: x, top: 400 + down * (380 + k * 60)}}>
          <div style={{position: 'absolute', left: 30, top: -400, width: 4, height: 400, background: CREAM}} />
          <div style={{position: 'absolute', left: 210, top: -400, width: 4, height: 400, background: CREAM}} />
          <BoatIcon w={240} fill={0.5} />
        </div>
      ))}
      <Waves top={1120} />
      <Title at={2} until={wc} color={CREAM} shadow={RED} size={100}>LOWER THE<br /><span style={{color: GOLD}}>LIFEBOATS</span></Title>
      <Title at={wc} color={CREAM} shadow={RED} size={92}>WOMEN & CHILDREN<br /><span style={{color: GOLD}}>FIRST</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Half empty ─────────────
export const HalfEmpty: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const disbelief = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Photo src={`${PH}lifeboat.jpg`} w={940} h={600} x={70} y={420} r={2} at={2} pos="50% 50%" />
      <div style={{position: 'absolute', left: 140, top: 1060, width: 800, height: 60, background: '#ffffff22', border: `6px solid ${INK}`}}>
        <div style={{width: `${p(frame, 10, 30) * 45}%`, height: '100%', background: GOLD}} />
      </div>
      <Title at={2} until={disbelief} color={CREAM} shadow={RED} size={100}>HALF <span style={{color: GOLD}}>EMPTY</span></Title>
      <Title at={disbelief} color={CREAM} shadow={RED} size={88}>"SHE CAN'T<br /><span style={{color: GOLD}}>SINK"</span></Title>
      {frame >= 2 ? <Credit t={CR.lifeboat} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 14 · Rockets & the band ─────────────
export const Rockets: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const band = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Stars />
      {[0, 1, 2].map((k) => <Burst key={k} x={[300, 760, 520][k]} y={[380, 330, 520][k]} at={4 + k * 22} />)}
      <div style={{position: 'absolute', left: 40, top: 820, transform: 'rotate(-3deg)'}}><Liner w={1000} /></div>
      <Waves top={1020} />
      {frame >= band ? <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontSize: 120, ...pop(frame, band)}}>🎻 🎵 🎶</div> : null}
      <Title at={2} until={band} color={CREAM} shadow={RED} size={100}>DISTRESS<br /><span style={{color: GOLD}}>ROCKETS</span></Title>
      <Title at={band} color={CREAM} shadow={RED} size={92}>THE BAND<br /><span style={{color: GOLD}}>KEPT PLAYING</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 15 · They stayed together ─────────────
export const Together: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const refused = beat(cue.s(1));
  const together = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 340, top: 440, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, #f2b63233 0%, transparent 70%)'}} />
      <div style={{position: 'absolute', left: 300, top: 520}}><Man h={560} hat="fedora" color={CREAM} /></div>
      <div style={{position: 'absolute', left: 520, top: 560}}><Man h={520} hat="none" color={CREAM} dress="#efe2c4" flip /></div>
      {frame >= refused ? <div style={{position: 'absolute', left: 500, top: 760, fontSize: 70, ...pop(frame, refused)}}>❤</div> : null}
      <Title at={2} until={together} color={CREAM} shadow={RED} size={96}>A SEAT IN<br /><span style={{color: GOLD}}>A LIFEBOAT</span></Title>
      <Title at={together} color={CREAM} shadow={RED} size={96}>THEY STAYED<br /><span style={{color: GOLD}}>TOGETHER</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 16 · Bow underwater ─────────────
export const BowDown: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const gone = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Stars />
      <div style={{position: 'absolute', left: 40, top: 700}}><Liner w={1000} tilt={lerp(8, 14, p(frame, 0, 90))} /></div>
      <Waves top={900} />
      <Tag at={4} x={540} y={420} size={64}>2:00 AM</Tag>
      <Title at={2} color={CREAM} shadow={RED} size={100}>THE BOW<br /><span style={{color: GOLD}}>WENT UNDER</span></Title>
      <Tag at={gone} x={540} y={1130} size={60} bg={GOLD} color={INK} r={4}>THE LAST LIFEBOATS: GONE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 17 · 1,500 still aboard ─────────────
export const StillAboard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={RED} dots="#00000022" />
    <Rays color="#00000022" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center'}}><Counter at={2} to={1500} dur={36} suffix="+" size={300} color={CREAM} /></div>
    <Title at={2} color={CREAM} shadow={INK} size={96}>STILL <span style={{color: GOLD}}>ON BOARD</span></Title>
  </AbsoluteFill>
);

// ───────────── 18 · Lights out, broke apart ─────────────
export const BreakUp: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const broke = beat(cue.s(1));
  const lit = frame < broke - 20 ? 1 - p(frame, 10, 30) * 0.5 : frame < broke ? 0.5 : 0;
  return (
    <AbsoluteFill>
      <Poster bg="#05070d" dots="#ffffff06" />
      <Stars />
      <div style={{position: 'absolute', left: 40, top: 640}}><Liner w={1000} tilt={9} lit={lit} split={frame >= broke ? p(frame, broke, 40) : 0} /></div>
      <Waves top={900} color="#081322" />
      <Title at={2} until={broke} color={CREAM} shadow={RED} size={100}>THE LIGHTS<br /><span style={{color: GOLD}}>WENT OUT</span></Title>
      <Title at={broke} color={CREAM} shadow={RED} size={100}>SHE BROKE<br /><span style={{color: GOLD}}>APART</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 19 · 2:20 AM ─────────────
export const Gone: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Photo src={`${PH}stower.jpg`} w={960} h={660} x={60} y={420} r={-1} at={2} pos="70% 40%" />
      <Title at={2} color={CREAM} shadow={RED} size={150}><span style={{color: GOLD}}>2:20</span> AM</Title>
      {frame >= 2 ? <Credit t={CR.stower} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 20 · Below freezing ─────────────
export const Freezing: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const mins = beat(cue.s(1));
  const lvl = lerp(0.8, 0.18, p(frame, 4, 40));
  return (
    <AbsoluteFill>
      <Poster bg="#0b1626" dots="#ffffff08" />
      <svg width={260} height={760} viewBox="0 0 100 300" style={{position: 'absolute', left: 410, top: 400}}>
        <rect x={35} y={10} width={30} height={230} rx={15} fill={CREAM} stroke={INK} strokeWidth={6} />
        <rect x={43} y={20 + 210 * (1 - lvl)} width={14} height={210 * lvl + 10} fill="#2f8fd6" />
        <circle cx={50} cy={260} r={32} fill="#2f8fd6" stroke={INK} strokeWidth={6} />
        {Array.from({length: 8}, (_, i) => <line key={i} x1={65} x2={78} y1={30 + i * 26} y2={30 + i * 26} stroke={CREAM} strokeWidth={4} />)}
      </svg>
      <Title at={2} until={mins} color={CREAM} shadow={RED} size={100}>BELOW<br /><span style={{color: '#7fd1ff'}}>FREEZING</span></Title>
      <Title at={mins} color={CREAM} shadow={RED} size={100}>ONLY<br /><span style={{color: '#7fd1ff'}}>MINUTES</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 21 · Only one went back ─────────────
export const WentBack: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#05070d" dots="#ffffff06" />
      <Stars />
      <Waves top={860} color="#081322" />
      {Array.from({length: 6}, (_, k) => <div key={k} style={{position: 'absolute', left: 60 + k * 170, top: 820 + (k % 2) * 30, opacity: 0.35}}><BoatIcon w={130} color="#5a6478" /></div>)}
      <div style={{position: 'absolute', left: lerp(760, 380, p(frame, 6, 80, (n) => n)), top: 900}}>
        <div style={{position: 'absolute', left: 110, top: -60, width: 30, height: 40, borderRadius: 8, background: GOLD, boxShadow: `0 0 50px ${GOLD}`}} />
        <BoatIcon w={260} fill={0.4} />
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>ONLY ONE<br /><span style={{color: GOLD}}>WENT BACK</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 22 · Dawn: the Carpathia ─────────────
export const Dawn: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const saved = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2c3a5c 0%, #c07a4a 60%, #f2c38a 100%)'}} />
      <div style={{position: 'absolute', left: 620, top: 520, width: 300, height: 300, borderRadius: '50%', background: '#ffe2a8', opacity: 0.8}} />
      <div style={{position: 'absolute', left: lerp(1100, 380, p(frame, 2, 80)), top: 720}}><Liner w={620} color="#2a2a2a" lit={0} /></div>
      <Waves top={860} color="#2c4a6a" />
      {Array.from({length: 5}, (_, k) => <div key={k} style={{position: 'absolute', left: 80 + k * 190, top: 960 + (k % 2) * 30}}><BoatIcon w={150} fill={0.7} /></div>)}
      <Title at={2} until={saved} color={CREAM} shadow={INK} size={100}>AT DAWN:<br /><span style={{color: GOLD}}>CARPATHIA</span></Title>
      {frame >= saved ? <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center'}}><Counter at={saved} to={700} prefix="≈" size={220} color={CREAM} /><div style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, textShadow: `6px 6px 0 ${INK}`}}>SURVIVORS</div></div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 23 · Lifeboats for everyone ─────────────
export const Rule: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const law = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      {frame < law ? (
        <Title at={2} color={CREAM} shadow={INK} size={110}>THE "UNSINKABLE"<br /><span style={{color: GOLD}}>SHIP</span><br />2 H 40 MIN</Title>
      ) : (
        <>
          <Title at={law} color={CREAM} shadow={INK} size={96}>LIFEBOATS FOR<br /><span style={{color: GOLD}}>EVERYONE</span></Title>
          <div style={{position: 'absolute', left: 60, right: 60, top: 520, display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center'}}>
            {Array.from({length: 40}, (_, k) => <div key={k} style={{opacity: p(frame, law + k, 5)}}><BoatIcon w={180} fill={1} /></div>)}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 24 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg={NAVY} dots="#ffffff10" />
        <Rays color="#ffffff10" />
        <div style={{position: 'absolute', left: 40, top: 640}}><Liner w={1000} /></div>
        <Waves top={860} />
        <Title at={2} color={CREAM} shadow={RED} size={110}>WHO WAS<br /><span style={{color: GOLD}}>TO BLAME?</span></Title>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #1</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('titanic/cta/bundyfinal.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>TED BUNDY'S FINAL NIGHT</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <div style={{width: 140, height: 140, borderRadius: '50%', background: '#000000aa', border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: CREAM, paddingLeft: 10}}>▶</div>
      </div>
      {frame >= follow ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `scale(${pulse})`}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 64, color: '#fff', background: '#e62117', padding: '14px 50px', borderRadius: 60, border: `5px solid ${INK}`}}>FOLLOW</div>
          <div style={{fontFamily: DISPLAY, fontSize: 48, color: INK}}>FOR MORE FINAL HOURS</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── Portrait thumbnail ─────────────
export const TitanicThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff08" />
    <Rays color="#d6282822" />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 128, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${RED}`}}>
      TITANIC'S
      <br />
      <span style={{color: GOLD}}>LAST 160 MIN</span>
    </div>
    <div style={{position: 'absolute', left: 60, top: 400, width: 960, height: 640, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-2deg)'}}>
      <Img src={staticFile(`${PH}stower.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '72% 40%', filter: 'contrast(1.2) sepia(0.25)'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', gap: 30}}>
      <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 120, color: '#ff3b30', background: '#120606', border: `10px solid ${INK}`, padding: '0 30px', borderRadius: 20, textShadow: '0 0 30px #ff3b30'}}>11:40</div>
      <div style={{fontFamily: DISPLAY, fontSize: 120, color: CREAM}}>→</div>
      <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 120, color: '#ff3b30', background: '#120606', border: `10px solid ${INK}`, padding: '0 30px', borderRadius: 20, textShadow: '0 0 30px #ff3b30'}}>2:20</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #2</span>
    </div>
  </AbsoluteFill>
);

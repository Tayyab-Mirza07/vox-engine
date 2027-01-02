import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {has} from '../motion';
import {Bars, CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'bundyfinal/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);
const MUG_CREDIT = 'Florida Department of Corrections photo · public domain';
const NIGHT = '#0b0d14';
const TYPE = '"Special Elite", "Courier New", monospace';

// ───────────── props drawn in code ─────────────
/** Series badge. */
export const SeriesBadge: React.FC<{y?: number}> = ({y = 1150}) => (
  <div style={{position: 'absolute', left: 540, top: y, transform: 'translate(-50%, -50%) rotate(-4deg)', fontFamily: DISPLAY, fontSize: 54, color: GOLD, background: INK, padding: '4px 24px', border: `5px solid ${GOLD}`, letterSpacing: 4, zIndex: 6}}>FINAL HOURS #1</div>
);
/** Prison silhouette: long wall, guard tower, lit windows. */
const Prison: React.FC<{top?: number; color?: string; lit?: boolean}> = ({top = 560, color = INK, lit = true}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, height: 420}}>
    <div style={{position: 'absolute', left: 120, top: -170, width: 110, height: 330, background: color}} />
    <div style={{position: 'absolute', left: 90, top: -210, width: 170, height: 60, background: color}} />
    {lit ? <div style={{position: 'absolute', left: 140, top: -195, width: 70, height: 30, background: GOLD, boxShadow: `0 0 30px ${GOLD}`}} /> : null}
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, height: 360, background: color}} />
    <div style={{position: 'absolute', left: 300, top: -40, width: 600, height: 110, background: color}} />
    {lit ? Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 330 + i * 80, top: -10, width: 40, height: 50, background: '#f6d77a', opacity: 0.85}} />) : null}
    {Array.from({length: 30}, (_, i) => <div key={i} style={{position: 'absolute', left: i * 37, top: 46, width: 6, height: 22, background: color}} />)}
  </div>
);
/** A crowd of small silhouettes along the bottom; some hold signs. */
const Crowd: React.FC<{top: number; signs?: string[]; bounce?: number; color?: string}> = ({top, signs = [], bounce = 0, color = INK}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: -40, right: -40, top, height: 400}}>
      {Array.from({length: 16}, (_, i) => {
        const jump = bounce ? Math.max(0, Math.sin(frame / 3 + i * 1.7)) * bounce : 0;
        const sign = signs[i % 6 === 1 ? Math.floor(i / 6) : 99];
        return (
          <div key={i} style={{position: 'absolute', left: i * 72, top: (i % 3) * 26 - jump, transform: `scale(${0.8 + (i % 3) * 0.12})`, transformOrigin: 'bottom'}}>
            {sign ? <div style={{position: 'absolute', left: -90, top: -150, width: 280, fontFamily: DISPLAY, fontSize: 48, lineHeight: 1, color: INK, background: CREAM, border: `5px solid ${INK}`, padding: '6px 4px', textAlign: 'center', transform: `rotate(${(i % 2 ? 1 : -1) * 5}deg)`}}>{sign}</div> : null}
            <Man h={300} hat="none" color={color} pose={sign || bounce ? 'up' : 'stand'} />
          </div>
        );
      })}
    </div>
  );
};
/** Analog clock; `speed` spins the hands. */
const Clock: React.FC<{size: number; h?: number; m?: number; speed?: number; start?: number}> = ({size, h = 7, m = 0, speed = 0, start = 0}) => {
  const frame = useCurrentFrame();
  const spin = speed ? Math.pow(Math.max(0, frame - start), 1.6) * speed : 0;
  const mm = m * 6 + spin;
  const hh = h * 30 + m * 0.5 + spin / 12;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx={100} cy={100} r={92} fill={CREAM} stroke={INK} strokeWidth={10} />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={97} y={14} width={6} height={18} fill={INK} transform={`rotate(${i * 30} 100 100)`} />)}
      <rect x={95} y={48} width={10} height={56} rx={4} fill={INK} transform={`rotate(${hh} 100 100)`} />
      <rect x={97} y={24} width={6} height={80} rx={3} fill={RED} transform={`rotate(${mm} 100 100)`} />
      <circle cx={100} cy={100} r={9} fill={INK} />
    </svg>
  );
};
/** Red LED digital clock. */
const Digital: React.FC<{text: string; size?: number}> = ({text, size = 220}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 15) % 2 === 0;
  return (
    <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: size, color: '#ff3b30', background: '#120606', border: `10px solid ${INK}`, padding: '10px 50px', borderRadius: 26, textShadow: '0 0 30px #ff3b30', letterSpacing: 6}}>
      {text.replace(':', blink ? ':' : ' ')}
    </div>
  );
};
/** Paper document with a stamp that slams on at `at`. */
const Doc: React.FC<{x: number; y: number; r: number; stamp: string; at: number; title?: string}> = ({x, y, r, stamp, at, title = 'APPEAL'}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 380, height: 480, background: CREAM, border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: `rotate(${r}deg)`, padding: 30, boxSizing: 'border-box'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 54, color: INK}}>{title}</div>
      {Array.from({length: 8}, (_, i) => <div key={i} style={{height: 10, width: `${90 - (i % 3) * 18}%`, background: '#00000030', marginTop: 24}} />)}
      {frame >= at ? (
        <div style={{position: 'absolute', left: 40, top: 180, fontFamily: DISPLAY, fontSize: 92, color: RED, border: `10px solid ${RED}`, padding: '0 20px', transform: `rotate(-14deg) ${pop(frame, at).transform}`, mixBlendMode: 'multiply'}}>{stamp}</div>
      ) : null}
    </div>
  );
};
/** Big rubber stamp across the screen. */
const Stamp: React.FC<{at: number; text: string; y: number; size?: number; color?: string; r?: number}> = ({at, text, y, size = 150, color = RED, r = -8}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', zIndex: 5}}>
      <div style={{fontFamily: DISPLAY, fontSize: size, color, border: `14px solid ${color}`, padding: '0 34px', background: '#00000055', transform: `rotate(${r}deg) ${pop(frame, at).transform}`}}>{text}</div>
    </div>
  );
};
/** Typed quote card. */
const Quote: React.FC<{at: number; text: string; y?: number; size?: number; cps?: number}> = ({at, text, y = 420, size = 70, cps = 1.4}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at) * cps));
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: y, background: CREAM, border: `8px solid ${INK}`, boxShadow: `16px 16px 0 ${INK}`, padding: '50px 46px', transform: 'rotate(-1.5deg)'}}>
      <div style={{fontFamily: TYPE, fontSize: size, lineHeight: 1.2, color: INK}}>
        {text.slice(0, n)}
        <span style={{opacity: Math.floor(frame / 8) % 2 ? 1 : 0}}>▌</span>
      </div>
    </div>
  );
};
/** Old phone handset with coiled cord. */
const Phone: React.FC<{ring?: boolean}> = ({ring}) => {
  const frame = useCurrentFrame();
  const shake = ring ? Math.sin(frame * 2.2) * 4 : 0;
  return (
    <svg width={520} height={520} viewBox="0 0 260 260" style={{transform: `rotate(${shake}deg)`}}>
      <path d="M40 70 Q40 30 80 30 L180 30 Q220 30 220 70 L220 90 L180 90 L180 70 L80 70 L80 90 L40 90 Z" fill={INK} />
      <rect x={50} y={110} width={160} height={120} rx={24} fill={RED} stroke={INK} strokeWidth={8} />
      <circle cx={130} cy={170} r={38} fill={CREAM} stroke={INK} strokeWidth={6} />
      {Array.from({length: 10}, (_, i) => <circle key={i} cx={130 + Math.cos((i / 10) * 6.28) * 26} cy={170 + Math.sin((i / 10) * 6.28) * 26} r={5} fill={INK} />)}
    </svg>
  );
};
/** Prison meal tray; items appear at the given frames. */
const Tray: React.FC<{show: number[]}> = ({show}) => {
  const frame = useCurrentFrame();
  const vis = (i: number) => (frame >= show[i] ? pop(frame, show[i]) : {opacity: 0, transform: 'scale(0.7)'});
  return (
    <div style={{position: 'absolute', left: 90, top: 500, width: 900, height: 560, background: '#8b8f96', border: `10px solid ${INK}`, borderRadius: 30, boxShadow: `16px 16px 0 ${INK}`}}>
      <div style={{position: 'absolute', left: 40, top: 40, width: 470, height: 300, background: '#a7abb2', border: `6px solid ${INK}`, borderRadius: 20}} />
      <div style={{position: 'absolute', left: 560, top: 40, width: 300, height: 300, background: '#a7abb2', border: `6px solid ${INK}`, borderRadius: 20}} />
      <div style={{position: 'absolute', left: 40, top: 380, width: 820, height: 140, background: '#a7abb2', border: `6px solid ${INK}`, borderRadius: 20}} />
      {/* steak */}
      <div style={{position: 'absolute', left: 90, top: 80, ...vis(0)}}>
        <div style={{width: 360, height: 220, background: '#7a3a1c', borderRadius: '48% 52% 46% 54%', border: `8px solid ${INK}`, backgroundImage: 'repeating-linear-gradient(35deg, transparent 0 40px, #3d1a0a 40px 52px)'}} />
      </div>
      {/* eggs */}
      <div style={{position: 'absolute', left: 590, top: 70, ...vis(1)}}>
        {[0, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: k * 90, top: k * 110, width: 160, height: 130, background: '#fffaf0', borderRadius: '50% 46% 52% 48%', border: `6px solid ${INK}`}}>
            <div style={{position: 'absolute', left: 48, top: 36, width: 56, height: 56, borderRadius: '50%', background: GOLD, border: `5px solid ${INK}`}} />
          </div>
        ))}
      </div>
      {/* hash browns */}
      <div style={{position: 'absolute', left: 80, top: 400, display: 'flex', gap: 20, ...vis(2)}}>
        {[0, 1, 2].map((k) => <div key={k} style={{width: 150, height: 100, background: '#d9a441', borderRadius: 18, border: `6px solid ${INK}`, backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 14px, #a8701e 14px 18px)'}} />)}
      </div>
      {/* toast */}
      <div style={{position: 'absolute', left: 620, top: 395, display: 'flex', gap: 16, ...vis(3)}}>
        {[0, 1].map((k) => <div key={k} style={{width: 100, height: 110, background: '#e2b46a', borderRadius: '30px 30px 8px 8px', border: `8px solid #8a5a22`}} />)}
      </div>
    </div>
  );
};
/** Firework burst. */
const Burst: React.FC<{x: number; y: number; at: number; color: string}> = ({x, y, at, color}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = p(frame, at, 24);
  return (
    <svg width={500} height={500} viewBox="-250 -250 500 500" style={{position: 'absolute', left: x - 250, top: y - 250, opacity: 1 - Math.max(0, (frame - at - 30) / 20)}}>
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 30 * t} y1={Math.sin(a) * 30 * t} x2={Math.cos(a) * 200 * t} y2={Math.sin(a) * 200 * t} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
    </svg>
  );
};
const Candle: React.FC<{h: number}> = ({h}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: h * 0.3, height: h}}>
      <div style={{position: 'absolute', left: h * 0.08, top: -h * 0.28 + Math.sin(frame / 3) * 2, width: h * 0.14, height: h * 0.26, borderRadius: '50% 50% 45% 45%', background: GOLD, boxShadow: `0 0 ${h * 0.4}px ${GOLD}`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: CREAM, border: `5px solid ${INK}`}} />
    </div>
  );
};
const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 110}) => (
  <div style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: CREAM, boxShadow: `0 0 120px ${CREAM}88`}} />
);

// ───────────── 0 · Hook: the crowd outside ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const cheer = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      <Prison top={640} />
      <Crowd top={860} bounce={frame >= cheer ? 40 : 0} />
      <Title at={0} until={cheer} top={150} size={108} color={CREAM} shadow={INK}>HUNDREDS<br /><span style={{color: GOLD}}>WAITED OUTSIDE</span></Title>
      <Title at={cheer} top={150} size={120} color={CREAM} shadow={INK}>…AND THEY<br /><span style={{color: GOLD}}>CHEERED</span></Title>
      <SeriesBadge y={1180} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Ted Bundy, final night ─────────────
export const Who: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const night = beat(cue.s(1));
  const mug = real('mug.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      {mug ? <Photo src={mug} w={560} h={720} x={260} y={360} r={-2} at={2} pos="50% 25%" /> : null}
      <Title at={2} color={CREAM} shadow={RED} size={120}>TED <span style={{color: GOLD}}>BUNDY</span></Title>
      <Tag at={8} until={night} x={540} y={1110} size={60}>LESS THAN 24 HOURS LEFT</Tag>
      <Tag at={night} x={540} y={1110} size={76} bg={GOLD} color={INK}>HIS FINAL NIGHT</Tag>
      {mug && frame >= 2 ? <Credit t={MUG_CREDIT} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · Jan 23, 1989 · Florida State Prison ─────────────
export const Place: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const fsp = beat(cue.s(1));
  const row = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      {frame < fsp ? (
        <Calendar x={310} y={420} month="JAN" day="23" year="1989" at={2} />
      ) : (
        <>
          <Moon x={760} y={300} r={90} />
          <Prison top={760} color="#1c2233" />
          <Tag at={fsp} x={540} y={420} size={72}>FLORIDA STATE PRISON</Tag>
          <Tag at={row} x={540} y={600} size={64} bg={GOLD} color={INK} r={4}>≈10 YEARS ON DEATH ROW</Tag>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 3 · Appeals ran out ─────────────
export const Appeals: React.FC<SceneProps> = ({cue, beat}) => {
  const none = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <Doc x={90} y={420} r={-8} stamp="DENIED" at={8} />
      <Doc x={350} y={460} r={3} stamp="DENIED" at={20} />
      <Doc x={610} y={430} r={-3} stamp="DENIED" at={32} />
      <Title at={2} until={none} size={104}>APPEAL AFTER<br /><span style={{color: RED}}>APPEAL</span></Title>
      <Title at={none} size={120}>NONE <span style={{color: RED}}>LEFT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · He started to confess ─────────────
export const Confess: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const conf = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 180, top: 520}}><Man h={600} hat="none" color={CREAM} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, height: 40, background: '#6b4a22', borderTop: `8px solid ${INK}`}} />
      {frame >= conf ? (
        <div style={{position: 'absolute', left: 470, top: 440, width: 480, padding: '30px 34px', background: CREAM, border: `8px solid ${INK}`, borderRadius: 40, fontFamily: TYPE, fontSize: 60, color: INK, ...pop(frame, conf)}}>“I did it…”</div>
      ) : null}
      <Title at={2} until={conf} color={CREAM} shadow={RED} size={100}>HIS FINAL<br /><span style={{color: GOLD}}>GAMBLE</span></Title>
      <Title at={conf} color={CREAM} shadow={RED} size={110}>HE STARTED<br /><span style={{color: GOLD}}>TO CONFESS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 5 · Unsolved files ─────────────
export const Files: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const more = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{position: 'absolute', left: 140 + k * 60, top: 460 + k * 70, width: 640, height: 400, background: '#d9b26a', border: `6px solid ${INK}`, borderRadius: '0 20px 20px 20px', boxShadow: `10px 10px 0 ${INK}`, opacity: pop(frame, 4 + k * 6).opacity, transform: `rotate(${(k % 2 ? 2 : -3)}deg) ${pop(frame, 4 + k * 6).transform}`}}>
          <div style={{position: 'absolute', left: 30, top: 30, fontFamily: DISPLAY, fontSize: 64, color: RED, border: `6px solid ${RED}`, padding: '0 16px'}}>UNSOLVED</div>
        </div>
      ))}
      {frame >= more ? <div style={{position: 'absolute', left: 700, top: 360, fontFamily: DISPLAY, fontSize: 420, color: RED, textShadow: `12px 12px 0 ${INK}`, ...pop(frame, more)}}>?</div> : null}
      <Title at={2} until={more} size={100}>CASES THEY<br /><span style={{color: RED}}>NEVER SOLVED</span></Title>
      <Title at={more} size={110}>AND <span style={{color: RED}}>MORE?</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · The catch: truth for time ─────────────
export const Catch: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const deal = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Title at={2} until={deal} color={CREAM} shadow={INK} size={120}>BUT THERE<br />WAS A <span style={{color: GOLD}}>CATCH</span></Title>
      {frame >= deal ? (
        <>
          <Title at={deal} color={CREAM} shadow={INK} size={100}>THE TRUTH…<br /><span style={{color: GOLD}}>FOR MORE TIME</span></Title>
          <div style={{position: 'absolute', left: 80, top: 560, width: 380, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', background: CREAM, border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, fontFamily: DISPLAY, fontSize: 80, color: INK, ...pop(frame, deal + 2)}}>TRUTH</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: DISPLAY, fontSize: 130, color: CREAM, ...pop(frame, deal + 8)}}>⇄</div>
          <div style={{position: 'absolute', left: 620, top: 560, width: 380, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', background: INK, border: `8px solid ${CREAM}`, ...pop(frame, deal + 14)}}>
            <Clock size={300} h={10} m={10} />
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── 7 · No deal · Supreme Court ─────────────
export const NoDeal: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const nodeal = beat(cue.s(1));
  const court = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      {frame < court ? (
        <>
          <Title at={2} size={100}>FLORIDA'S<br /><span style={{color: RED}}>GOVERNOR</span></Title>
          <Doc x={350} y={430} r={-2} stamp="REFUSED" at={6} title="REQUEST" />
          <Stamp at={nodeal} text="NO DEAL" y={980} size={130} />
        </>
      ) : (
        <>
          <Title at={court} size={96}>THE SUPREME<br /><span style={{color: RED}}>COURT</span></Title>
          <div style={{position: 'absolute', left: 190, top: 480, width: 700, ...pop(frame, court)}}>
            <div style={{height: 70, background: INK, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
            <div style={{height: 30, background: INK, marginTop: 6}} />
            <div style={{display: 'flex', justifyContent: 'space-between', padding: '0 40px'}}>{Array.from({length: 6}, (_, i) => <div key={i} style={{width: 50, height: 300, background: INK}} />)}</div>
            <div style={{height: 40, background: INK}} />
          </div>
          <Stamp at={court + 14} text="STAY DENIED" y={930} size={110} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 8 · Last interview ─────────────
export const Interview: React.FC<SceneProps> = ({cue}) => {
  const blame = cue.w('pornography');
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 120, top: 420, width: 840, height: 620, background: '#2b2b2b', border: `14px solid ${INK}`, borderRadius: 40, boxShadow: `16px 16px 0 ${INK}`}}>
        <div style={{position: 'absolute', left: 40, top: 40, width: 620, height: 520, background: '#1a2a2a', borderRadius: 30, overflow: 'hidden'}}>
          <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, #ffffff10 0 2px, transparent 2px 6px)'}} />
          <div style={{position: 'absolute', left: 170, top: 90}}><Man h={520} hat="none" color="#9fb3b3" /></div>
          <div style={{position: 'absolute', left: 20, top: 20, fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: RED}}>● REC</div>
        </div>
        {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 700, top: 80 + k * 120, width: 90, height: 90, borderRadius: '50%', background: '#555', border: `8px solid ${INK}`}} />)}
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>ONE LAST<br /><span style={{color: GOLD}}>INTERVIEW</span></Title>
      <Tag at={blame} x={540} y={1110} size={58}>HE BLAMED PORNOGRAPHY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 9 · Night falls, clock speeds up ─────────────
export const NightFalls: React.FC<SceneProps> = ({cue, beat}) => {
  const fast = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <Moon x={700} y={360} r={100} />
      <Prison top={1000} color="#151a28" />
      <div style={{position: 'absolute', left: 240, top: 420}}><Clock size={600} h={9} m={0} speed={0.9} start={fast} /></div>
      <Title at={2} until={fast} color={CREAM} shadow={RED} size={120}>NIGHT <span style={{color: GOLD}}>FELL</span></Title>
      <Title at={fast} color={CREAM} shadow={RED} size={100}>THE CLOCK<br /><span style={{color: GOLD}}>SPED UP</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 10 · Minister outside the cell ─────────────
export const Cell: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const wept = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 520, top: 560, opacity: 0.85}}><Man h={560} hat="none" color="#3d4558" /></div>
      <Bars color="#8e8a7c" />
      <div style={{position: 'absolute', left: 60, top: 520}}><Man h={620} hat="none" color={INK} /></div>
      <Tag at={6} until={wept} x={300} y={1100} size={54}>THE MINISTER</Tag>
      {frame >= wept ? <div style={{position: 'absolute', left: 780, top: 760}}><Candle h={220} /></div> : null}
      <Title at={2} until={wept} color={CREAM} shadow={RED} size={96}>ALL NIGHT<br /><span style={{color: GOLD}}>OUTSIDE HIS CELL</span></Title>
      <Title at={wept} color={CREAM} shadow={RED} size={110}>HE WEPT<br /><span style={{color: GOLD}}>AND PRAYED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 11 · Called his mother, twice ─────────────
export const Call: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const twice = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <div style={{position: 'absolute', left: 280, top: 460}}><Phone ring={frame < twice} /></div>
      <Title at={2} size={100}>HE CALLED<br /><span style={{color: RED}}>HIS MOTHER</span></Title>
      {frame >= twice ? <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: DISPLAY, fontSize: 170, color: RED, textShadow: `10px 10px 0 ${INK}`, ...pop(frame, twice)}}>×2</div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 12 · "You'll always be my precious son" ─────────────
export const Son: React.FC<SceneProps> = ({cue}) => {
  const said = cue.w("you'll");
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Title at={2} color={CREAM} shadow={RED} size={90}>THE SECOND<br /><span style={{color: GOLD}}>CALL</span></Title>
      <Quote at={said} text="“You'll always be my precious son.”" y={500} size={84} cps={1.3} />
    </AbsoluteFill>
  );
};

// ───────────── 13 · The last meal ─────────────
export const Meal: React.FC<SceneProps> = ({cue}) => {
  const items = [cue.w('steak'), cue.w('eggs'), cue.w('hash'), cue.w('toast')];
  const std = cue.s(1);
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <Tray show={items} />
      <Title at={2} until={items[0]} size={110}>THE LAST <span style={{color: RED}}>MEAL</span></Title>
      <Tag at={std} until={items[0]} x={540} y={1130} size={56}>HE ASKED FOR NOTHING</Tag>
      <Title at={items[0]} size={96}>THE <span style={{color: RED}}>STANDARD</span><br />MEAL</Title>
    </AbsoluteFill>
  );
};

// ───────────── 14 · Untouched ─────────────
export const Untouched: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={CREAM} />
    <Tray show={[0, 0, 0, 0]} />
    <Title at={0} size={110}>THE LAST <span style={{color: RED}}>MEAL</span></Title>
    <Stamp at={3} text="UNTOUCHED" y={680} size={150} />
  </AbsoluteFill>
);

// ───────────── 15 · The crowd outside ─────────────
export const Outside: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const camp = beat(cue.s(1));
  const shirts = beat(cue.s(2));
  const pans = beat(cue.s(3));
  return (
    <AbsoluteFill>
      <Poster bg="#26314a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: 'linear-gradient(180deg, #0b0d14 0%, #3a2f4a 70%, #b0553a 100%)'}} />
      <Prison top={700} color="#151a28" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, height: 400, background: '#2d3a22'}} />
      <Crowd top={850} signs={frame >= shirts ? ['BURN BUNDY BURN', 'BURN BUNDY BURN', 'BURN BUNDY BURN'] : []} bounce={frame >= pans ? 22 : 0} />
      {frame >= camp && frame < shirts ? <Tag at={camp} x={540} y={420} size={60}>CAMPED IN A FIELD</Tag> : null}
      {frame >= pans ? <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontSize: 150, ...pop(frame, pans)}}>🍳 🍳 🍳</div> : null}
      <Title at={2} color={CREAM} shadow={RED} size={104}>THE CROWD<br /><span style={{color: GOLD}}>KEPT GROWING</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 16 · The guards came ─────────────
export const Guards: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const open = p(frame, 18, 30);
  return (
    <AbsoluteFill>
      <Poster bg="#20242e" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 240, top: 420, width: 600, height: 760, background: '#f4ecc8', boxShadow: '0 0 160px #f4ecc8aa'}} />
      <div style={{position: 'absolute', left: 300, top: 560, opacity: open}}><Man h={600} hat="cap" color={INK} /></div>
      <div style={{position: 'absolute', left: 240, top: 420, width: 600 * (1 - open * 0.85), height: 760, background: '#5a5f68', border: `12px solid ${INK}`, boxSizing: 'border-box'}}>
        {open < 0.3 ? <div style={{position: 'absolute', left: 200, top: 120, width: 180, height: 110, background: INK}} /> : null}
      </div>
      <div style={{position: 'absolute', right: 60, top: 380, transform: 'scale(0.9)'}}><Clock size={260} h={6} m={55} /></div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>THE GUARDS<br /><span style={{color: GOLD}}>CAME FOR HIM</span></Title>
      <Tag at={10} x={540} y={1110} size={58}>A FEW MINUTES BEFORE 7 AM</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 17 · 42 witnesses (chamber not shown) ─────────────
export const Witnesses: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const glass = beat(cue.s(1));
  const n = Math.round(lerp(0, 42, p(frame, glass, 40)));
  return (
    <AbsoluteFill>
      <Poster bg="#15181f" dots="#ffffff08" />
      {frame < glass ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, height: 20, background: '#3b4150'}} />
          <div style={{position: 'absolute', left: 420, top: 520}}><Man h={600} hat="none" color="#4a5266" pose="walk" step={frame / 4} /></div>
          <Title at={2} color={CREAM} shadow={RED} size={100}>THE <span style={{color: GOLD}}>CHAMBER</span></Title>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 80, top: 400, width: 920, height: 640, background: '#9fc3d633', border: `14px solid ${INK}`, boxShadow: 'inset 0 0 80px #9fc3d655'}}>
            {Array.from({length: 42}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: 30 + (i % 14) * 62, top: 70 + Math.floor(i / 14) * 170, opacity: i < n ? 1 : 0}}>
                <div style={{width: 46, height: 46, borderRadius: '50%', background: INK}} />
                <div style={{width: 60, height: 70, marginLeft: -7, marginTop: 4, borderRadius: '30px 30px 0 0', background: INK}} />
              </div>
            ))}
          </div>
          <Title at={glass} color={CREAM} shadow={RED} size={130}><span style={{color: GOLD}}>{n}</span> WITNESSES</Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 18 · Any last words? ─────────────
export const LastWords: React.FC<SceneProps> = () => {
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff08" />
      <div style={{position: 'absolute', left: 340, top: 440, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, #f4ecc833 0%, transparent 70%)'}} />
      <svg width={300} height={520} viewBox="0 0 120 210" style={{position: 'absolute', left: 390, top: 470}}>
        <rect x={35} y={0} width={50} height={90} rx={25} fill="#888" stroke={CREAM} strokeWidth={4} />
        {Array.from({length: 6}, (_, i) => <line key={i} x1={40} x2={80} y1={18 + i * 12} y2={18 + i * 12} stroke="#555" strokeWidth={3} />)}
        <rect x={57} y={90} width={6} height={100} fill={CREAM} />
        <rect x={25} y={190} width={70} height={10} fill={CREAM} />
      </svg>
      <Title at={2} color={CREAM} shadow={RED} size={120}>ANY LAST<br /><span style={{color: GOLD}}>WORDS?</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 19 · His last words ─────────────
export const Words: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const turned = beat(cue.s(1));
  const said = cue.s(2);
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      {frame < said ? (
        <>
          <Title at={2} color={CREAM} shadow={RED} size={110}>HE <span style={{color: GOLD}}>HESITATED</span></Title>
          {frame >= turned ? (
            <>
              <div style={{position: 'absolute', left: 140, top: 520}}><Man h={520} hat="none" color={CREAM} /></div>
              <div style={{position: 'absolute', left: 640, top: 520}}><Man h={520} hat="none" color={CREAM} /></div>
              <Tag at={turned} x={280} y={1090} size={54}>HIS LAWYER</Tag>
              <Tag at={turned + 8} x={780} y={1090} size={54} bg={GOLD} color={INK} r={5}>HIS MINISTER</Tag>
            </>
          ) : null}
        </>
      ) : (
        <>
          <Title at={said} color={CREAM} shadow={RED} size={90}>HIS LAST <span style={{color: GOLD}}>WORDS</span></Title>
          <Quote at={said} text="“Jim and Fred, I'd like you to give my love to my family and friends.”" y={400} size={66} cps={1.35} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 20 · 7:16 ─────────────
export const Time716: React.FC<SceneProps> = ({cue}) => {
  const dead = cue.w('pronounced');
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center'}}><Digital text="7:16" size={260} /></div>
      <Tag at={4} x={540} y={420} size={56} bg={CREAM} color={INK}>JANUARY 24, 1989</Tag>
      <Tag at={dead} x={540} y={1040} size={70}>PRONOUNCED DEAD</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 21 · Scarf, cheers, fireworks ─────────────
export const Fireworks: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const erupt = beat(cue.s(1));
  const fw = beat(cue.s(2));
  const wave = Math.sin(frame / 4) * 20;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2c3a5c 0%, #c07a4a 75%, #e8b26a 100%)'}} />
      <Prison top={720} color="#141826" />
      <div style={{position: 'absolute', left: 470, top: 700, width: 140, height: 200, background: '#f4ecc8'}} />
      <div style={{position: 'absolute', left: 530, top: 600, width: 8, height: 140, background: INK, transform: `rotate(${wave}deg)`, transformOrigin: 'bottom'}}>
        <div style={{position: 'absolute', left: 8, top: 0, width: 110, height: 60, background: '#fff', border: `4px solid ${INK}`, transform: `skewY(${wave / 2}deg)`}} />
      </div>
      {frame >= erupt ? <Crowd top={980} bounce={50} /> : <Crowd top={980} />}
      {[0, 1, 2, 3, 4].map((k) => <Burst key={k} x={[220, 820, 520, 330, 760][k]} y={[420, 360, 300, 560, 600][k]} at={fw + k * 7} color={[GOLD, RED, CREAM, GOLD, RED][k]} />)}
      <Title at={2} until={erupt} color={CREAM} shadow={INK} size={96}>THE <span style={{color: GOLD}}>SIGNAL</span></Title>
      <Title at={erupt} color={CREAM} shadow={INK} size={110}>THE CROWD<br /><span style={{color: GOLD}}>ERUPTED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 22 · For the families ─────────────
export const Families: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff08" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 50}}>
        {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{opacity: p(frame, 6 + k * 6, 10)}}><Candle h={220} /></div>)}
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={92}>FOR THE<br /><span style={{color: GOLD}}>FAMILIES</span></Title>
      <Tag at={40} x={540} y={1110} size={56} bg={CREAM} color={INK}>15 YEARS · FINALLY OVER</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 23 · Time: the one thing he couldn't escape ─────────────
export const Hourglass: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const end = beat(cue.s(1));
  const t = p(frame, 0, cue.dur, (n) => n);
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      <svg width={480} height={700} viewBox="0 0 200 300" style={{position: 'absolute', left: 300, top: 520}}>
        <rect x={10} y={0} width={180} height={18} fill={INK} />
        <rect x={10} y={282} width={180} height={18} fill={INK} />
        <path d="M30 18 L170 18 Q170 110 104 150 Q170 190 170 282 L30 282 Q30 190 96 150 Q30 110 30 18 Z" fill={CREAM} stroke={INK} strokeWidth={8} />
        <path d={`M${40 + 56 * t} ${30 + 110 * t} L${160 - 56 * t} ${30 + 110 * t} L100 146 Z`} fill={GOLD} />
        <rect x={98} y={146} width={4} height={130 - 120 * t} fill={GOLD} />
        <path d={`M40 276 L160 276 L${160 - 40 * t} ${276 - 100 * t} L${40 + 40 * t} ${276 - 100 * t} Z`} fill={GOLD} />
      </svg>
      <Title at={2} until={end} color={CREAM} shadow={INK} size={100}>HE TRIED TO<br /><span style={{color: GOLD}}>BUY TIME</span></Title>
      <Title at={end} color={CREAM} shadow={INK} size={92}>TIME WAS THE ONE<br />THING HE COULDN'T<br /><span style={{color: GOLD}}>ESCAPE</span></Title>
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
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center'}}><Digital text="7:16" size={180} /></div>
        <Title at={2} color={CREAM} shadow={RED} size={120}>WAS THAT<br /><span style={{color: GOLD}}>JUSTICE?</span></Title>
        {frame >= comment ? (
          <div style={{position: 'absolute', top: 1000, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`}}>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>ESCAPED #5</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('bundyfinal/cta/bundy.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>HOW HE ESCAPED TWICE</div>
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
export const BundyFinalThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff08" />
    <Rays color="#d6282822" />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 132, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${RED}`}}>
      TED BUNDY'S
      <br />
      <span style={{color: GOLD}}>FINAL NIGHT</span>
    </div>
    <div style={{position: 'absolute', left: 90, top: 420, width: 520, height: 680, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-3deg)'}}>
      <Img src={staticFile('bundyfinal/photos/mug.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: 'grayscale(1) contrast(1.3) sepia(0.3)'}} />
    </div>
    <div style={{position: 'absolute', left: 560, top: 560, transform: 'rotate(6deg)'}}><Digital text="7:16" size={150} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: DISPLAY, fontSize: 110, color: CREAM, background: RED, padding: '0 34px', transform: 'rotate(-3deg)', border: `6px solid ${INK}`, whiteSpace: 'nowrap', boxShadow: `10px 10px 0 ${INK}`}}>HIS LAST WORDS</div></div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #1</span>
    </div>
  </AbsoluteFill>
);

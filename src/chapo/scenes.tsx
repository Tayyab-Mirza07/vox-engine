import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {has} from '../motion';
import {Bars, CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Badge, Calendar, Credit, Cruiser, DashCam, Photo, pop, Tag, Tally, Title} from '../mcnair/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'chapo/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);
const lin = (n: number) => n;
const DEA = 'DEA / U.S. government photo · public domain';
const DIRT = '#5a3d24';

/** Cell with a tiled shower stall on the right; the shower corner is the camera's blind spot. */
const Cell: React.FC<{blind?: boolean}> = ({blind}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 900, background: '#b9b2a1'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, height: 200, background: '#8d8676', borderTop: `10px solid ${INK}`}} />
    <div style={{position: 'absolute', left: 60, top: 860, width: 340, height: 140, background: '#6f6a5e', border: `8px solid ${INK}`}} />
    <div style={{position: 'absolute', left: 600, top: 520, width: 420, height: 760, backgroundImage: 'repeating-linear-gradient(0deg, #ffffff 0 56px, #9aa 56px 60px), repeating-linear-gradient(90deg, transparent 0 56px, #9aa 56px 60px)', backgroundBlendMode: 'multiply', border: `10px solid ${INK}`}} />
    <div style={{position: 'absolute', left: 580, top: 520, width: 40, height: 760, background: '#d8d2c2', border: `8px solid ${INK}`}} />
    <div style={{position: 'absolute', left: 860, top: 560, width: 90, height: 30, background: '#888', border: `6px solid ${INK}`}} />
    {blind ? <div style={{position: 'absolute', left: 620, top: 520, width: 400, height: 760, background: '#000000aa', border: `8px dashed ${RED}`}} /> : null}
  </>
);
/** Underground cross-section strip. */
const Earth: React.FC<{top?: number}> = ({top = 700}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, bottom: 0, background: DIRT, backgroundImage: 'radial-gradient(#00000030 3px, transparent 4px)', backgroundSize: '60px 60px'}} />
);
const Tunnel: React.FC<{lights?: number; rails?: boolean; air?: boolean; speed?: number}> = ({lights = 0, rails, air, speed = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: '#1a120b'}} />
      {Array.from({length: 9}, (_, i) => {
        const t = ((i / 9 + (frame * speed) / 900) % 1 + 1) % 1;
        const s = lerp(0.12, 1.6, t * t);
        return <div key={i} style={{position: 'absolute', left: 540 - 300 * s, top: 960 - 420 * s, width: 600 * s, height: 840 * s, border: `${Math.max(2, 18 * s)}px solid ${DIRT}`, borderRadius: `${50 * s}% ${50 * s}% 0 0`, opacity: t < 0.05 ? 0 : 1}} />;
      })}
      {lights > 0 ? Array.from({length: 7}, (_, i) => {
        const t = ((i / 7 + (frame * speed) / 900) % 1 + 1) % 1;
        const s = lerp(0.12, 1.6, t * t);
        return <div key={i} style={{position: 'absolute', left: 540 - 10 * s, top: 960 - 400 * s, width: 20 * s + 6, height: 20 * s + 6, borderRadius: '50%', background: '#ffe9a0', boxShadow: `0 0 ${60 * s}px #ffd25a`, opacity: lights}} />;
      }) : null}
      {air ? <div style={{position: 'absolute', left: 120, top: 560, width: 40, height: 820, background: '#9fb3c0', transform: 'skewX(14deg)', border: `5px solid ${INK}`}} /> : null}
      {rails ? (
        <svg width={1080} height={700} style={{position: 'absolute', top: 1000}}>
          <path d="M520 0 L526 0 L340 700 L300 700 Z M554 0 L560 0 L780 700 L740 700 Z" fill="#b0b0b0" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
const Moto: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.45} viewBox="0 0 400 180">
    <rect x={250} y={70} width={140} height={60} fill="#6b4a22" stroke={INK} strokeWidth={6} />
    <line x1={200} y1={110} x2={250} y2={110} stroke={INK} strokeWidth={6} />
    <circle cx={60} cy={140} r={32} fill={INK} />
    <circle cx={170} cy={140} r={32} fill={INK} />
    <circle cx={280} cy={150} r={20} fill={INK} />
    <circle cx={360} cy={150} r={20} fill={INK} />
    <path d="M50 140 L100 80 L170 80 L200 120 L170 140 Z" fill={RED} stroke={INK} strokeWidth={6} />
    <path d="M100 80 L80 50 L60 50" stroke={INK} strokeWidth={8} fill="none" />
  </svg>
);
const Clapper: React.FC<{w: number; open?: number}> = ({w, open = 0}) => (
  <svg width={w} height={w * 0.85} viewBox="0 0 300 255">
    <rect x={10} y={80} width={280} height={165} fill={INK} />
    <g transform={`rotate(${-open * 22} 10 80)`}>
      <rect x={10} y={40} width={280} height={40} fill={CREAM} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${30 + i * 56} 40 L${60 + i * 56} 40 L${40 + i * 56} 80 L${10 + i * 56} 80 Z`} fill={INK} />)}
    </g>
    <text x={150} y={175} textAnchor="middle" fontFamily={DISPLAY} fontSize={46} fill={CREAM}>EL CHAPO</text>
    <text x={150} y={225} textAnchor="middle" fontFamily={DISPLAY} fontSize={30} fill={GOLD}>THE MOVIE?</text>
  </svg>
);
const House: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 400 280">
    <path d="M40 120 L200 30 L360 120 Z" fill="none" stroke={INK} strokeWidth={10} strokeDasharray="20 10" />
    <rect x={60} y={120} width={280} height={150} fill="#c9b08a" stroke={INK} strokeWidth={8} />
    <rect x={90} y={150} width={70} height={60} fill="#3a2e22" />
    <rect x={240} y={150} width={70} height={60} fill="#3a2e22" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 90} y={110} width={10} height={160} fill="#7a5a3a" />)}
  </svg>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const hole = beat(cue.s(1));
  const down = p(frame, hole + 6, 26, lin);
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Cell />
      <div style={{position: 'absolute', left: 740, top: 1210, width: 160, height: 50, borderRadius: '50%', background: '#050505', border: `6px solid ${GOLD}`, opacity: frame >= hole ? 1 : 0}} />
      <div style={{position: 'absolute', left: 720, top: lerp(800, 1250, down), height: 460, overflow: 'hidden', clipPath: frame >= hole ? 'inset(0 0 calc(100% - 420px) 0)' : undefined}}><Man h={440} hat="none" pose={frame >= hole ? 'up' : 'stand'} /></div>
      <Title at={0} until={hole} top={150} size={96} color={CREAM} shadow={INK}>MEXICO'S MOST<br /><span style={{color: GOLD}}>SECURE PRISON</span></Title>
      <Title at={hole} top={150} size={100} color={CREAM} shadow={INK}>A HOLE IN<br /><span style={{color: GOLD}}>HIS SHOWER</span></Title>
      <Badge n={6} x={300} y={1080} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Altiplano / El Chapo ─────────────
export const Who: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [alti, him, chapo, wanted] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3)), beat(cue.s(4))];
  const mug = real('mug.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={frame < him ? GOLD : NAVY} dots="#00000018" />
      {frame < alti ? <Calendar x={290} y={430} month="JULY" day="11" year="2015" at={2} w={500} /> : null}
      {frame >= alti && frame < him ? (
        <>
          <div style={{position: 'absolute', left: 80, top: 620, width: 920, height: 480, background: '#9a9384', border: `12px solid ${INK}`}} />
          {[100, 900].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 460, width: 90, height: 260, background: '#7d776b', border: `10px solid ${INK}`}} />)}
          <div style={{position: 'absolute', left: 80, top: 600, width: 920, height: 30, backgroundImage: `repeating-linear-gradient(90deg, ${INK} 0 6px, transparent 6px 30px)`}} />
        </>
      ) : null}
      {frame >= him && mug ? <Photo src={mug} w={560} h={720} x={260} y={400} r={-2} at={him} pos="50% 25%" /> : null}
      <Title at={2} until={alti} size={110}>JULY 11, <span style={{color: RED}}>2015</span></Title>
      <Title at={alti} until={him} size={110}><span style={{color: RED}}>ALTIPLANO</span><br />PRISON</Title>
      <Title at={him} color={CREAM} shadow={RED} size={104}>JOAQUÍN<br /><span style={{color: GOLD}}>GUZMÁN</span></Title>
      <Tag at={chapo} until={wanted} x={540} y={1110} size={90} r={-6}>"EL CHAPO"</Tag>
      <Tag at={wanted} x={540} y={1110} size={64} bg={INK} color={GOLD}>WORLD'S MOST WANTED DRUG LORD</Tag>
      {frame >= him && mug ? <Credit t={DEA} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · His fear ─────────────
export const Fear: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [fear, usa] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={frame < fear ? CREAM : NAVY} dots="#00000018" />
      {frame < fear ? (
        <>
          <Rays />
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}><Tally n={1} at={[6]} size={360} /></div>
          <Title at={2} size={100}>ESCAPED<br /><span style={{color: RED}}>ONCE BEFORE</span></Title>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 190, top: 560, width: 700, height: 440, border: `10px solid ${INK}`, background: `repeating-linear-gradient(180deg, ${RED} 0 34px, ${CREAM} 34px 68px)`, opacity: frame >= usa ? 1 : 0.15}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 300, height: 238, background: '#1f3a8a'}} />
          </div>
          <Title at={fear} until={usa} color={CREAM} shadow={RED} size={110}>HIS BIGGEST<br /><span style={{color: GOLD}}>FEAR</span></Title>
          <Title at={usa} color={CREAM} shadow={RED} size={100}>BEING SENT<br /><span style={{color: GOLD}}>TO AMERICA</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 3 · Digging ─────────────
export const Dig: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const aim = beat(cue.s(1));
  const len = lerp(0, 700, p(frame, 4, cue.dur - 10, lin));
  return (
    <AbsoluteFill>
      <Poster bg="#8fc4e8" dots="#ffffff20" />
      <Earth top={760} />
      <div style={{position: 'absolute', left: 760, top: 520, width: 240, height: 240, background: '#9a9384', border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center', lineHeight: '220px'}}>CELL</div>
      <div style={{position: 'absolute', left: 120, top: 1040, width: len, height: 110, background: '#1a120b', borderRadius: '0 50px 50px 0'}} />
      <div style={{position: 'absolute', left: 80 + len, top: 940, transform: `rotate(${Math.sin(frame / 2) * 10}deg)`}}><Man h={200} hat="cap" pose="up" color="#d8c3a0" /></div>
      {frame >= aim ? <svg width={1080} height={600} style={{position: 'absolute', top: 700}}><path d={`M${130 + len} 390 Q700 300 880 60`} stroke={GOLD} strokeWidth={10} strokeDasharray="24 16" fill="none" /></svg> : null}
      <Title at={2} until={aim} size={110}>THEY STARTED<br /><span style={{color: RED}}>DIGGING</span></Title>
      <Title at={aim} size={100}>AIMED AT<br /><span style={{color: RED}}>HIS CELL</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · Hammering ─────────────
export const Hammer: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ignore = beat(cue.s(1));
  const bang = Math.floor(frame / 9) % 2 === 0;
  return (
    <AbsoluteFill style={{filter: 'grayscale(0.6)'}}>
      <Poster bg="#2b2f2a" dots="#ffffff10" />
      <Cell />
      {frame < ignore ? (
        <div style={{position: 'absolute', left: 600, top: 1040, fontFamily: DISPLAY, fontSize: bang ? 130 : 100, color: GOLD, transform: `rotate(${bang ? -8 : 6}deg)`, textShadow: `6px 6px 0 ${INK}`}}>BANG!</div>
      ) : (
        <div style={{position: 'absolute', left: 90, top: 760, transform: 'rotate(12deg)'}}><Man h={360} hat="cap" /><div style={{position: 'absolute', left: 140, top: -40, fontFamily: DISPLAY, fontSize: 70, color: CREAM}}>Z z</div></div>
      )}
      <DashCam stamp="CCTV · ALTIPLANO" />
      <Title at={2} until={ignore} color={CREAM} shadow={RED} size={100}>LOUD<br /><span style={{color: GOLD}}>HAMMERING</span></Title>
      <Title at={ignore} color={CREAM} shadow={RED} size={100}>THE GUARDS<br /><span style={{color: GOLD}}>DID NOTHING</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 5 · The shower blind spot ─────────────
export const Shower: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [blind, crouch, gone] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const walk = p(frame, 4, Math.max(20, blind - 4), lin);
  return (
    <AbsoluteFill style={{filter: 'grayscale(0.6)'}}>
      <Poster bg="#2b2f2a" dots="#ffffff10" />
      <Cell blind={frame >= blind} />
      {frame < gone ? (
        <div style={{position: 'absolute', left: lerp(200, 740, walk), top: frame >= crouch ? 980 : 820, transform: frame >= crouch ? 'scaleY(0.6)' : undefined, transformOrigin: '50% 100%'}}><Man h={440} hat="none" pose="walk" step={frame < blind ? frame / 3 : 0} color={frame >= blind ? '#444' : INK} /></div>
      ) : null}
      <DashCam stamp="11/07/2015  20:52" />
      <Title at={2} until={blind} color={CREAM} shadow={RED} size={110}>TO THE<br /><span style={{color: GOLD}}>SHOWER</span></Title>
      <Title at={blind} until={crouch} color={CREAM} shadow={RED} size={110}>THE<br /><span style={{color: GOLD}}>BLIND SPOT</span></Title>
      <Title at={crouch} until={gone} color={CREAM} shadow={RED} size={110}>HE <span style={{color: GOLD}}>CROUCHED</span></Title>
      <Title at={gone} color={CREAM} shadow={RED} size={130}><span style={{color: GOLD}}>GONE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Hole + shaft ─────────────
export const Shaft: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const deep = beat(cue.s(1));
  const climb = p(frame, deep, 60, lin);
  return (
    <AbsoluteFill>
      <Poster bg={frame < deep ? CREAM : DIRT} dots="#00000018" />
      {frame < deep ? (
        <>
          <div style={{position: 'absolute', left: 140, top: 480, width: 800, height: 800, backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 76px, #9aa 76px 80px), repeating-linear-gradient(90deg, transparent 0 76px, #9aa 76px 80px)', backgroundBlendMode: 'multiply', border: `12px solid ${INK}`}} />
          <div style={{position: 'absolute', left: 390, top: 730, width: 300, height: 300, background: '#050505', border: `10px solid ${GOLD}`, transform: pop(frame, 6).transform}} />
          <div style={{position: 'absolute', left: 390, top: 1060, width: 300, height: 12, background: RED}} />
          <Tag at={10} x={540} y={1120} size={70} bg={RED}>~20 INCHES</Tag>
          <Title at={2} size={100}>UNDER<br /><span style={{color: RED}}>THE SHOWER</span></Title>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 390, top: 380, width: 300, height: 1200, background: '#140d07', border: `10px solid ${INK}`}} />
          <div style={{position: 'absolute', left: 430, top: 380, width: 220, height: 1200, backgroundImage: `repeating-linear-gradient(180deg, transparent 0 70px, #8a6a40 70px 84px)`, borderLeft: '14px solid #8a6a40', borderRight: '14px solid #8a6a40'}} />
          <div style={{position: 'absolute', left: 470, top: lerp(420, 1000, climb)}}><Man h={300} hat="none" pose="up" color={CREAM} /></div>
          <Title at={deep} color={CREAM} shadow={INK} size={100}>A LADDER<br /><span style={{color: GOLD}}>30+ FEET DOWN</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 7 · The tunnel ─────────────
export const TunnelScene: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [mile, lights, air, rails] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3)), beat(cue.s(4))];
  return (
    <AbsoluteFill>
      <Tunnel lights={frame >= lights ? 1 : 0} air={frame >= air} rails={frame >= rails} speed={3} />
      <Title at={2} until={mile} color={CREAM} shadow={RED} size={120}>A <span style={{color: GOLD}}>TUNNEL</span></Title>
      <Title at={mile} until={lights} color={CREAM} shadow={RED} size={110}>ALMOST<br /><span style={{color: GOLD}}>1 MILE</span></Title>
      <Title at={lights} until={air} color={CREAM} shadow={RED} size={120}><span style={{color: GOLD}}>LIGHTS</span></Title>
      <Title at={air} until={rails} color={CREAM} shadow={RED} size={120}><span style={{color: GOLD}}>FRESH AIR</span></Title>
      <Title at={rails} color={CREAM} shadow={RED} size={120}><span style={{color: GOLD}}>RAILS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 8 · The motorcycle ─────────────
export const Ride: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const out = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Tunnel lights={1} rails air speed={frame >= out ? 14 : 6} />
      <div style={{position: 'absolute', left: 260, top: 1060 + Math.sin(frame) * 4}}><Moto w={560} /></div>
      <div style={{position: 'absolute', left: 520, top: 950, transform: 'scale(0.55)', transformOrigin: '0 0'}}><Man h={300} hat="none" /></div>
      <Title at={2} until={out} color={CREAM} shadow={RED} size={110}>A <span style={{color: GOLD}}>MOTORCYCLE</span></Title>
      <Title at={out} color={CREAM} shadow={RED} size={100}>HE RODE OUT<br /><span style={{color: GOLD}}>OF PRISON</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 9 · The house ─────────────
export const Exit: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const gone = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#26324d" dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 600, background: '#5d6b3a'}} />
      <div style={{position: 'absolute', left: 240, top: 700}}><House w={600} /></div>
      {frame < gone ? <div style={{position: 'absolute', left: lerp(460, 1000, p(frame, 20, 60, lin)), top: 860}}><Man h={300} hat="none" pose="walk" step={frame / 3} /></div> : null}
      <Title at={2} until={gone} color={CREAM} shadow={RED} size={100}>A HALF-BUILT<br /><span style={{color: GOLD}}>HOUSE</span></Title>
      <Title at={gone} color={CREAM} shadow={RED} size={110}><span style={{color: GOLD}}>DISAPPEARED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 10 · Humiliated ─────────────
export const Humiliated: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [charged, hunt] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" spin={0.5} />
      {frame < charged ? (
        <div style={{position: 'absolute', left: 110, top: 460, width: 860, height: 620, background: '#f3ecd8', border: `8px solid ${INK}`, boxShadow: `16px 16px 0 ${INK}`, transform: `rotate(-4deg) ${pop(frame, 2).transform}`, padding: 40, boxSizing: 'border-box'}}>
          <div style={{fontFamily: 'Playfair Display, serif', fontWeight: 900, fontSize: 56, textAlign: 'center', borderBottom: `6px double ${INK}`}}>EL DIARIO</div>
          <div style={{fontFamily: DISPLAY, fontSize: 150, textAlign: 'center', color: RED, lineHeight: 1.1, marginTop: 30}}>¡SE FUGÓ!</div>
          <div style={{fontFamily: DISPLAY, fontSize: 60, textAlign: 'center', color: INK}}>"EL CHAPO" ESCAPES AGAIN</div>
        </div>
      ) : frame < hunt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 30}}>
          {[0, 1, 2].map((k) => <Man key={k} h={480} hat="cap" pose="up" />)}
        </div>
      ) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', gap: 10}}>
          {Array.from({length: 6}, (_, k) => <div key={k} style={{opacity: p(frame, hunt + k * 3, 6)}}><Man h={420} hat="cap" pose="walk" step={frame / 3 + k} /></div>)}
        </div>
      )}
      <Title at={2} until={charged} color={CREAM} shadow={INK} size={110}>MEXICO<br /><span style={{color: GOLD}}>HUMILIATED</span></Title>
      <Title at={charged} until={hunt} color={CREAM} shadow={INK} size={100}>OFFICIALS<br /><span style={{color: GOLD}}>CHARGED</span></Title>
      <Title at={hunt} color={CREAM} shadow={INK} size={110}>THE <span style={{color: GOLD}}>HUNT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 11 · Ego ─────────────
export const Ego: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const ego = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff40" spin={0.6} />
      {frame >= ego ? <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: DISPLAY, fontSize: 420, color: RED, textShadow: `14px 14px 0 ${INK}`, transform: pop(frame, ego).transform}}>EGO</div> : <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center'}}><Man h={560} hat="none" /></div>}
      <Title at={2} until={ego} size={100}>HIS BIGGEST<br /><span style={{color: RED}}>WEAKNESS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 12 · The movie ─────────────
export const Movie: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [actress, penn] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 240, top: 500}}><Clapper w={600} open={Math.abs(Math.sin(frame / 8))} /></div>
      {frame >= actress ? <div style={{position: 'absolute', left: 80, top: 860}}><Man h={420} hat="none" dress={RED} color={RED} /></div> : null}
      {frame >= penn ? <div style={{position: 'absolute', left: 780, top: 860}}><Man h={420} hat="none" color={CREAM} flip /></div> : null}
      <Title at={2} until={actress} color={CREAM} shadow={RED} size={100}>A MOVIE ABOUT<br /><span style={{color: GOLD}}>HIS LIFE</span></Title>
      <Title at={actress} until={penn} color={CREAM} shadow={RED} size={110}>AN <span style={{color: GOLD}}>ACTRESS</span></Title>
      <Title at={penn} color={CREAM} shadow={RED} size={110}><span style={{color: GOLD}}>SEAN PENN</span></Title>
      <Tag at={beat(penn + 10)} x={540} y={1110} size={54} bg={CREAM} color={INK}>SECRET INTERVIEW · 2015</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Tracked ─────────────
export const Tracked: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#06160c" dots="#4dff8810" />
      {[1, 2, 3, 4].map((r) => <div key={r} style={{position: 'absolute', left: 540 - r * 120, top: 860 - r * 120, width: r * 240, height: r * 240, borderRadius: '50%', border: '4px solid #4dff8866'}} />)}
      <div style={{position: 'absolute', left: 540, top: 860, width: 480, height: 6, background: '#4dff88', transformOrigin: '0 50%', transform: `rotate(${frame * 6}deg)`}} />
      <div style={{position: 'absolute', left: 700, top: 700, width: 40, height: 40, borderRadius: 20, background: RED, boxShadow: `0 0 40px ${RED}`, opacity: frame % 16 < 10 ? 1 : 0.3}} />
      <Title at={2} color={CREAM} shadow={INK} size={100}>IT HELPED<br /><span style={{color: '#4dff88'}}>FIND HIM</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 14 · Los Mochis + sewers ─────────────
export const Raid: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [city, marines, sewer] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  return (
    <AbsoluteFill>
      <Poster bg={frame < marines ? CREAM : '#120f0c'} dots="#00000018" />
      {frame < marines ? (
        <>
          <Calendar x={290} y={430} month="JAN" day="8" year="2016" at={2} w={500} />
          <Tag at={city} x={540} y={1110} size={70} bg={INK} color={GOLD}>LOS MOCHIS</Tag>
        </>
      ) : frame < sewer ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', gap: 6}}>
          {[0, 1, 2, 3, 4].map((k) => <Man key={k} h={480} hat="cap" pose="gun" color="#2e3a24" />)}
        </div>
      ) : (
        <>
          <div style={{position: 'absolute', left: -40, right: -40, top: 640, height: 520, borderRadius: 260, background: '#2b2b2b', border: `16px solid #555`}} />
          <div style={{position: 'absolute', left: -40, right: -40, top: 1000, height: 120, background: '#3d4a2e', opacity: 0.8}} />
          <div style={{position: 'absolute', left: lerp(-200, 1100, p(frame, sewer, 60, lin)), top: 780, transform: 'rotate(80deg)'}}><Man h={300} hat="none" pose="up" color={CREAM} /></div>
        </>
      )}
      <Title at={2} until={marines} size={110}>JAN 8, <span style={{color: RED}}>2016</span></Title>
      <Title at={marines} until={sewer} color={CREAM} shadow={RED} size={110}>MARINES<br /><span style={{color: GOLD}}>STORMED IN</span></Title>
      <Title at={sewer} color={CREAM} shadow={RED} size={100}>ESCAPE #2:<br /><span style={{color: GOLD}}>THE SEWERS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 15 · Caught on the highway ─────────────
export const Highway: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 600, background: '#1d1d1d'}}>
        {Array.from({length: 8}, (_, i) => <div key={i} style={{position: 'absolute', left: ((i * 180 - frame * 20) % 1440 + 1440) % 1440 - 180, top: 160, width: 100, height: 16, background: GOLD}} />)}
      </div>
      <div style={{position: 'absolute', left: 460, top: 880}}><Cruiser w={480} color="#5a5a5a" /></div>
      <div style={{position: 'absolute', left: lerp(-500, 0, p(frame, 4, 30)), top: 900}}><Cruiser w={480} lights /></div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>CAUGHT ON<br /><span style={{color: GOLD}}>THE HIGHWAY</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 16 · Sent to the U.S. ─────────────
export const Extradited: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const sent = beat(cue.s(1));
  const [plane, cust] = [real('plane.jpg'), real('extradition.jpg')];
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff30" />
      {frame < sent ? (plane ? <Photo src={plane} w={940} h={580} x={70} y={460} r={-2} at={2} pos="50% 40%" color /> : null) : cust ? <Photo src={cust} w={940} h={640} x={70} y={440} r={2} at={sent} pos="30% 40%" color /> : null}
      <Title at={2} until={sent} size={100}>EXACTLY WHAT<br /><span style={{color: RED}}>HE FEARED</span></Title>
      <Title at={sent} size={100}>SENT TO<br /><span style={{color: RED}}>THE U.S.</span></Title>
      <Tag at={beat(sent + 10)} x={540} y={1130} size={60} bg={INK} color={GOLD}>JANUARY 2017</Tag>
      {plane || cust ? <Credit t={DEA} /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 17 · Supermax ─────────────
export const Supermax: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const noway = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}><Man h={600} hat="none" color="#2a2a2a" /></div>
      <Bars color="#c9b98f" open={1 - p(frame, 4, 14)} />
      <Tag at={8} x={540} y={600} size={90} r={-6}>LIFE</Tag>
      <Tag at={20} x={540} y={1110} size={56} bg={CREAM} color={INK}>SUPERMAX · COLORADO</Tag>
      <Title at={noway} color={CREAM} shadow={RED} size={110}>NO <span style={{color: GOLD}}>WAY OUT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 18 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg={RED} dots="#00000022" />
        <Rays color="#00000022" />
        <Tag at={4} x={320} y={640} size={90} bg={GOLD} color={INK} r={-6}>GENIUS?</Tag>
        <Tag at={beat(14)} x={740} y={820} size={80} bg={INK} color={GOLD} r={5}>INSIDE JOB?</Tag>
        <Title at={2} color={CREAM} shadow={INK} size={110}>WHAT DO<br /><span style={{color: GOLD}}>YOU</span> THINK?</Title>
        {frame >= comment ? (
          <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`}}>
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
        <Img src={staticFile('chapo/cta/bundy.png')} style={{width: '100%', height: '88%', objectFit: 'cover'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>THE CEILING ESCAPE</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <div style={{width: 140, height: 140, borderRadius: '50%', background: '#000000aa', border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: CREAM, paddingLeft: 10}}>▶</div>
      </div>
      {frame >= follow ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `scale(${pulse})`}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 64, color: '#fff', background: '#e62117', padding: '14px 50px', borderRadius: 60, border: `5px solid ${INK}`}}>FOLLOW</div>
          <div style={{fontFamily: DISPLAY, fontSize: 48, color: INK}}>FOR MORE ESCAPES</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── Portrait thumbnail ─────────────
export const ChapoThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={RED} dots="#00000022" />
    <Rays color="#00000026" />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 124, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>
      HE ESCAPED
      <br />
      <span style={{color: GOLD}}>THROUGH HIS SHOWER</span>
    </div>
    <div style={{position: 'absolute', left: 80, top: 400, width: 460, height: 600, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-3deg)'}}>
      <Img src={staticFile('chapo/photos/mug.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: 'grayscale(1) contrast(1.3) sepia(0.3)'}} />
    </div>
    <div style={{position: 'absolute', left: 600, top: 440, width: 400, height: 520, backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 56px, #9aa 56px 60px), repeating-linear-gradient(90deg, transparent 0 56px, #9aa 56px 60px)', backgroundBlendMode: 'multiply', border: `10px solid ${INK}`}}>
      <div style={{position: 'absolute', left: 110, top: 300, width: 160, height: 160, background: '#050505', border: `10px solid ${GOLD}`}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1040, height: 520, background: '#1a120b', borderTop: `12px solid ${DIRT}`}}>
      <svg width={1080} height={200} style={{position: 'absolute', top: 300}}><path d="M0 40 L1080 40 M0 90 L1080 90" stroke="#b0b0b0" strokeWidth={10} /></svg>
      <div style={{position: 'absolute', left: 260, top: 160}}><Moto w={560} /></div>
      <div style={{position: 'absolute', left: 20, top: 40, fontFamily: DISPLAY, fontSize: 90, color: GOLD}}>1 MILE TUNNEL →</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>ESCAPED #6 · EL CHAPO</span>
    </div>
  </AbsoluteFill>
);

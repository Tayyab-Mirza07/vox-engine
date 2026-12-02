import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {has} from '../motion';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';
import {Burst, Chart, Counter, Dot, SeriesBadge, Stamp, Stars} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'chernobyl/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);
const NIGHT = '#06080f';
const RAD = '#c6ff3d'; // radiation green
const CR = {
  iaea: 'Reactor 4 after the accident, 1986 · IAEA Imagebank · CC BY-SA 2.0',
  pripyat: 'Pripyat today · Hnapel · CC0',
  control: 'Control room of Unit 4 today · Bibric02 · CC0',
  wheel: 'Pripyat Ferris wheel · Tiia Monto · CC BY-SA 3.0',
};

// ───────────── props drawn in code ─────────────
/** Power plant silhouette: reactor block + striped ventilation stack. `blown` opens the roof. */
const Plant: React.FC<{w: number; color?: string; blown?: number; glow?: number}> = ({w, color = '#1a2030', blown = 0, glow = 0}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 1000 620" style={{overflow: 'visible'}}>
    {glow > 0 ? <ellipse cx={430} cy={250} rx={260} ry={120} fill={RED} opacity={0.35 * glow} /> : null}
    <rect x={640} y={40} width={50} height={480} fill={color} />
    {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={640} y={60 + k * 80} width={50} height={30} fill={k % 2 ? color : '#8a2a2a'} />)}
    <path d={`M120 520 L120 ${260} L${300 - blown * 40} ${260 - blown * 30} L${560 + blown * 40} ${260 + blown * 20} L740 260 L740 520 Z`} fill={color} />
    <rect x={0} y={380} width={1000} height={140} fill={color} />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={30 + i * 70} y={420} width={30} height={24} fill="#f6d77a" opacity={0.6} />)}
    {blown > 0 ? <path d="M300 262 L360 180 L420 230 L470 160 L520 240 L560 262 Z" fill="#ff7a1a" opacity={0.9 * blown} /> : null}
  </svg>
);
/** Round gauge; v 0..1.3 (red zone above 1). */
const Gauge: React.FC<{v: number; size?: number}> = ({v, size = 520}) => {
  const a = -120 + Math.min(1.35, v) * (240 / 1.35);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx={100} cy={100} r={92} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M 40.5 134.4 A 70 70 0 0 1 100 30" stroke="#3a7d44" strokeWidth={14} fill="none" />
      <path d="M 100 30 A 70 70 0 0 1 152 52" stroke={GOLD} strokeWidth={14} fill="none" />
      <path d="M 152 52 A 70 70 0 0 1 159.5 134.4" stroke={RED} strokeWidth={14} fill="none" />
      <rect x={97} y={36} width={6} height={70} rx={3} fill={INK} transform={`rotate(${a} 100 100)`} />
      <circle cx={100} cy={100} r={10} fill={INK} />
      <text x={100} y={160} textAnchor="middle" fontFamily={DISPLAY} fontSize={20} fill={INK}>POWER</text>
    </svg>
  );
};
/** Reactor core seen from the side, with control rods; `rods` 0 = fully out, 1 = fully in. `tips` shows graphite tips. */
const Core: React.FC<{rods: number; heat: number; tips?: boolean}> = ({rods, heat, tips}) => (
  <div style={{position: 'absolute', left: 140, top: 480, width: 800, height: 600}}>
    <div style={{position: 'absolute', left: 0, top: 200, width: 800, height: 400, background: `rgb(${60 + heat * 190}, ${60 + heat * 30}, ${40})`, border: `10px solid ${INK}`, boxShadow: heat > 0.5 ? `0 0 ${heat * 120}px #ff5a1a` : undefined}} />
    {Array.from({length: 9}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: 40 + i * 85, top: 200 - 360 + rods * 360 + (i % 2) * 20, width: 34, height: 380, background: '#9aa3ad', border: `5px solid ${INK}`}}>
        {tips ? <div style={{position: 'absolute', left: -5, bottom: -5, width: 34, height: 90, background: '#2b2b2b', border: `5px solid ${INK}`}} /> : null}
      </div>
    ))}
  </div>
);
const Bus: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.45} viewBox="0 0 300 135">
    <rect x={5} y={10} width={290} height={95} rx={14} fill="#e8b23a" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={20 + k * 52} y={24} width={40} height={34} fill="#cfe3ee" stroke={INK} strokeWidth={4} />)}
    <circle cx={65} cy={108} r={20} fill={INK} /><circle cx={235} cy={108} r={20} fill={INK} />
  </svg>
);
const Blocks: React.FC<{top: number; lit?: number; color?: string}> = ({top, lit = 1, color = '#1c2233'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, height: 600}}>
    {[0, 1, 2, 3, 4].map((b) => (
      <div key={b} style={{position: 'absolute', left: -20 + b * 230, top: (b % 2) * 80, width: 200, height: 600, background: color}}>
        {Array.from({length: 40}, (_, i) => <div key={i} style={{position: 'absolute', left: 16 + (i % 5) * 36, top: 20 + Math.floor(i / 5) * 46, width: 22, height: 26, background: '#f6d77a', opacity: ((i * 7 + b * 3) % 5 === 0 ? 0.9 : 0.15) * lit}} />)}
      </div>
    ))}
  </div>
);
const Candle: React.FC<{h: number}> = ({h}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: h * 0.3, height: h}}>
      <div style={{position: 'absolute', left: h * 0.08, top: -h * 0.28 + Math.sin(frame / 3) * 2, width: h * 0.14, height: h * 0.26, borderRadius: '50% 50% 45% 45%', background: GOLD, boxShadow: `0 0 ${h * 0.4}px ${GOLD}`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: CREAM, border: `5px solid ${INK}`}} />
    </div>
  );
};
const Trefoil: React.FC<{size: number; spin?: number}> = ({size, spin = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${spin}deg)`}}>
    <circle r={48} fill={GOLD} stroke={INK} strokeWidth={4} />
    {[0, 120, 240].map((a) => <path key={a} d="M0 0 L-17 -30 A35 35 0 0 1 17 -30 Z" transform={`rotate(${a})`} fill={INK} />)}
    <circle r={8} fill={GOLD} stroke={INK} strokeWidth={4} />
  </svg>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const told = beat(cue.s(1));
  const boom = 18;
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      {frame < told ? (
        <>
          <div style={{position: 'absolute', left: 40, top: 620}}><Plant w={1000} blown={p(frame, boom, 10)} glow={p(frame, boom, 10)} /></div>
          {frame >= boom && frame < boom + 6 ? <AbsoluteFill style={{background: '#fff4d0', opacity: 0.7}} /> : null}
          <Title at={0} top={160} size={150} color={CREAM} shadow={RED}><span style={{color: GOLD}}>1:23</span> AM</Title>
        </>
      ) : (
        <>
          <Blocks top={620} />
          <Stamp at={told} text="NOT TOLD" y={420} size={150} />
          <Title at={told} top={160} size={96} color={CREAM} shadow={RED}>THE TOWN<br /><span style={{color: GOLD}}>NEXT DOOR</span></Title>
        </>
      )}
      <SeriesBadge y={1190} n={3} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Chernobyl's final night ─────────────
export const Intro: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Photo src={`${PH}iaea1.jpg`} w={620} h={820} x={230} y={410} r={-2} at={2} pos="50% 60%" />
      <Title at={2} color={CREAM} shadow={RED} size={104}>CHERNOBYL'S<br /><span style={{color: GOLD}}>FINAL NIGHT</span></Title>
      {frame >= 2 ? <Credit t={CR.iaea} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · April 25, 1986 ─────────────
export const DateScene: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const plant = beat(cue.s(1));
  const r4 = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      {frame < plant ? (
        <Calendar x={310} y={420} month="APRIL" day="25" year="1986" at={2} />
      ) : (
        <>
          <Stars />
          <div style={{position: 'absolute', left: 40, top: 560}}><Plant w={1000} /></div>
          <Tag at={plant} x={540} y={400} size={56}>CHERNOBYL · SOVIET UKRAINE</Tag>
          {frame >= r4 ? <div style={{position: 'absolute', left: 300, top: 470, fontFamily: DISPLAY, fontSize: 70, color: GOLD, ...pop(frame, r4)}}>▼ REACTOR 4</div> : null}
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 3 · The test ─────────────
export const TestIdea: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const q = beat(cue.s(1));
  const spin = frame * (frame >= q ? Math.max(1, 12 - (frame - q) / 6) : 12);
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <svg width={360} height={360} viewBox="-50 -50 100 100" style={{position: 'absolute', left: 90, top: 520, transform: `rotate(${spin}deg)`}}>
        {Array.from({length: 8}, (_, i) => <path key={i} d="M0 0 L40 -8 L40 8 Z" fill="#6b7480" stroke={INK} strokeWidth={2} transform={`rotate(${i * 45})`} />)}
        <circle r={10} fill={INK} />
      </svg>
      <div style={{position: 'absolute', left: 120, top: 900, fontFamily: DISPLAY, fontSize: 44, color: INK}}>TURBINE</div>
      <div style={{position: 'absolute', left: 470, top: 680, fontFamily: DISPLAY, fontSize: 110, color: RED}}>→</div>
      <div style={{position: 'absolute', left: 640, top: 560, width: 300, height: 280, background: '#3a7db0', border: `8px solid ${INK}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 60, color: CREAM}}>PUMPS</div>
      <Title at={2} until={q} size={110}>A SIMPLE <span style={{color: RED}}>TEST</span></Title>
      <Title at={q} size={92}>IF THE POWER<br /><span style={{color: RED}}>FAILED…</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · Delayed ─────────────
export const Delayed: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const late = beat(cue.s(1));
  const sky = p(frame, late, 40);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${sky > 0.5 ? '#0b1020' : '#7fb6e0'} 0%, ${sky > 0.5 ? '#1c2233' : '#cfe6f5'} 100%)`}} />
      <div style={{position: 'absolute', left: 700, top: lerp(380, 1100, sky), width: 180, height: 180, borderRadius: '50%', background: '#ffd84a', boxShadow: '0 0 80px #ffd84a'}} />
      {sky > 0.5 ? <div style={{position: 'absolute', left: 180, top: 380, width: 150, height: 150, borderRadius: '50%', background: CREAM, opacity: sky}} /> : null}
      <div style={{position: 'absolute', left: 40, top: 700}}><Plant w={1000} /></div>
      <Title at={2} until={late} size={100} color={CREAM} shadow={INK}>PLANNED FOR<br /><span style={{color: GOLD}}>THE DAY SHIFT</span></Title>
      <Stamp at={late} text="DELAYED" y={300} size={160} />
    </AbsoluteFill>
  );
};

// ───────────── 5 · Night shift ─────────────
export const NightShift: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const brief = beat(cue.s(1));
  const control = real('control.jpg');
  return (
    <AbsoluteFill>
      <Poster bg="#1b2a2a" dots="#ffffff08" />
      {control ? <Photo src={control} w={900} h={620} x={90} y={420} r={-2} at={2} pos="50% 45%" color /> : (
        <div style={{position: 'absolute', left: 60, top: 460, width: 960, height: 420, background: '#7d8f7a', border: `10px solid ${INK}`}}>
          {Array.from({length: 60}, (_, i) => <div key={i} style={{position: 'absolute', left: 30 + (i % 15) * 60, top: 30 + Math.floor(i / 15) * 90, width: 34, height: 34, borderRadius: '50%', background: (i * 13) % 7 === 0 ? RED : '#e9e1c8', border: `4px solid ${INK}`}} />)}
        </div>
      )}
      {control ? null : [180, 460, 740].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 760}}><Man h={380} hat="none" color={INK} /></div>)}
      <Title at={2} color={CREAM} shadow={RED} size={100}>THE NIGHT<br /><span style={{color: GOLD}}>SHIFT</span></Title>
      <Tag at={brief} x={540} y={1080} size={56}>NEVER PROPERLY BRIEFED</Tag>
      {control && frame >= 2 ? <Credit t={CR.control} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 6 · Power almost died ─────────────
export const PowerDrop: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const v = lerp(0.55, 0.02, p(frame, 6, 50));
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 280, top: 440}}><Gauge v={v} /></div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>POWER ALMOST<br /><span style={{color: GOLD}}>DIED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Control rods pulled out ─────────────
export const RodsOut: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const what = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Core rods={lerp(0.9, 0.08, p(frame, 6, 50))} heat={0.25} />
      <Title at={2} until={what} color={CREAM} shadow={RED} size={96}>CONTROL RODS:<br /><span style={{color: GOLD}}>PULLED OUT</span></Title>
      <Title at={what} color={CREAM} shadow={RED} size={88}>THE BRAKES OF<br /><span style={{color: GOLD}}>THE REACTOR</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Dangerous, nobody knew ─────────────
export const Danger: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const nobody = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <Core rods={0.08} heat={0.35 + 0.08 * Math.sin(frame / 6)} />
      <div style={{position: 'absolute', left: 390, top: 300}}><Trefoil size={300} spin={frame / 2} /></div>
      <Title at={2} until={nobody} color={CREAM} shadow={RED} size={100}>A DANGEROUS<br /><span style={{color: GOLD}}>STATE</span></Title>
      <Title at={nobody} color={CREAM} shadow={RED} size={96}>ALMOST NOBODY<br /><span style={{color: GOLD}}>KNEW</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 9 · 1:23:04 ─────────────
export const TestStart: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 15) % 2 === 0;
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 200, color: '#ff3b30', background: '#120606', border: `10px solid ${INK}`, padding: '10px 40px', borderRadius: 26, textShadow: '0 0 30px #ff3b30'}}>01{blink ? ':' : ' '}23{blink ? ':' : ' '}04</div>
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={110}>THE TEST <span style={{color: GOLD}}>BEGINS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 10 · AZ-5 ─────────────
export const AZ5: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const press = beat(cue.s(1));
  const shut = beat(cue.s(3));
  const pressed = frame >= press ? Math.min(1, (frame - press) / 4) : 0;
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      {frame < press ? (
        <>
          <div style={{position: 'absolute', left: 280, top: 460}}><Gauge v={lerp(0.05, 0.6, p(frame, 4, 40))} /></div>
          <Title at={2} color={CREAM} shadow={RED} size={100}>POWER <span style={{color: GOLD}}>CLIMBING</span></Title>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 290, top: 520, width: 500, height: 500, borderRadius: '50%', background: '#5a5f68', border: `14px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 340, height: 340, borderRadius: '50%', background: RED, border: `10px solid ${INK}`, transform: `translateY(${pressed * 14}px) scale(${1 - pressed * 0.05})`, boxShadow: `0 ${20 - pressed * 14}px 0 #6b1010`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 110, color: CREAM}}>AZ-5</div>
          </div>
          <Title at={press} color={CREAM} shadow={RED} size={96}>EMERGENCY<br /><span style={{color: GOLD}}>SHUTDOWN</span></Title>
          <Tag at={shut} x={540} y={1090} size={64}>SHUT IT ALL DOWN</Tag>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 11 · Hidden flaw: graphite tips ─────────────
export const Flaw: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const tips = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Core rods={lerp(0.08, 0.45, p(frame, 4, 60))} heat={frame >= tips ? lerp(0.35, 0.9, p(frame, tips, 30)) : 0.35} tips />
      {frame >= tips ? <div style={{position: 'absolute', left: 620, top: 1000, fontFamily: DISPLAY, fontSize: 52, color: CREAM, background: INK, padding: '0 16px', ...pop(frame, tips)}}>← GRAPHITE TIPS</div> : null}
      <Title at={2} until={tips} color={CREAM} shadow={RED} size={100}>A HIDDEN <span style={{color: GOLD}}>FLAW</span></Title>
      <Title at={tips} color={CREAM} shadow={RED} size={92}>THE SURGE GOT<br /><span style={{color: GOLD}}>WORSE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Off the chart ─────────────
export const Surge: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const shake = Math.sin(frame * 2.7) * 8 * p(frame, 10, 30);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake / 2}px)`}}>
      <Poster bg="#2a0808" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 280, top: 460}}><Gauge v={lerp(0.6, 1.35, p(frame, 2, 40))} /></div>
      <Title at={2} color={CREAM} shadow={INK} size={100}>FAR BEYOND<br /><span style={{color: GOLD}}>ITS LIMIT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Two explosions, the lid ─────────────
export const Explosion: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const lid = beat(cue.s(1));
  const b1 = 4;
  const b2 = 22;
  const up = p(frame, lid, 30);
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <div style={{position: 'absolute', left: 40, top: 700}}><Plant w={1000} blown={p(frame, b1, 8)} glow={p(frame, b1, 8)} /></div>
      {[b1, b2].map((b) => (frame >= b && frame < b + 5 ? <AbsoluteFill key={b} style={{background: '#fff4d0', opacity: 0.75}} /> : null))}
      <Burst x={430} y={820} at={b1} color="#ff9a3a" />
      <Burst x={470} y={780} at={b2} color={GOLD} />
      {frame >= lid ? <div style={{position: 'absolute', left: 300, top: lerp(800, 380, up), width: 300, height: 60, background: '#5a5f68', border: `8px solid ${INK}`, transform: `rotate(${lerp(0, 60, up)}deg)`}} /> : null}
      <Title at={2} until={lid} color={CREAM} shadow={RED} size={110}>TWO <span style={{color: GOLD}}>EXPLOSIONS</span></Title>
      {frame >= lid ? <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center'}}><Counter at={lid} to={1000} suffix=" TONS" size={150} color={CREAM} /><div style={{fontFamily: DISPLAY, fontSize: 60, color: GOLD, textShadow: `6px 6px 0 ${INK}`}}>LID BLASTED INTO THE AIR</div></div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 14 · Core open to the sky ─────────────
export const OpenCore: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const sky = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 210, top: 330, width: 660, height: 900, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(2deg)'}}>
        <Img src={staticFile(`${PH}iaea1.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 65%', filter: 'grayscale(1) contrast(1.2)'}} />
        <div style={{position: 'absolute', left: '28%', top: '52%', width: 220, height: 160, borderRadius: '50%', background: '#ff6a1a', mixBlendMode: 'screen', opacity: 0.5 + 0.2 * Math.sin(frame / 4), filter: 'blur(30px)'}} />
      </div>
      <Title at={2} until={sky} color={CREAM} shadow={RED} size={96}>BURNING<br /><span style={{color: GOLD}}>GRAPHITE</span></Title>
      <Title at={sky} color={CREAM} shadow={RED} size={92}>OPEN TO<br /><span style={{color: GOLD}}>THE SKY</span></Title>
      <Credit t={CR.iaea} light />
    </AbsoluteFill>
  );
};

// ───────────── 15 · Firefighters on the roof ─────────────
export const Firefighters: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const roof = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#140806" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, height: 500, background: '#20242e'}} />
      {Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 140, top: 640 - Math.abs(Math.sin((frame + i * 7) / 5)) * 60, width: 110, height: 200, borderRadius: '50% 50% 20% 20%', background: i % 2 ? '#ff7a1a' : GOLD, opacity: 0.85, filter: 'blur(2px)'}} />)}
      {[200, 520, 800].map((x, k) => <div key={x} style={{position: 'absolute', left: x, top: frame >= roof ? 520 : 600, transition: 'none'}}><Man h={320} hat="cap" color={CREAM} flip={k === 2} /></div>)}
      <Title at={2} until={roof} color={CREAM} shadow={RED} size={100}>FIREFIGHTERS<br /><span style={{color: GOLD}}>RUSHED IN</span></Title>
      <Title at={roof} color={CREAM} shadow={RED} size={96}>ON THE<br /><span style={{color: GOLD}}>ROOF</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 16 · The dead ─────────────
export const Dead: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const months = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 50}}>
        {[0, 1].map((k) => <div key={k} style={{opacity: p(frame, 6 + k * 6, 10)}}><Candle h={240} /></div>)}
        {frame >= months ? [0, 1, 2].map((k) => <div key={`m${k}`} style={{opacity: p(frame, months + k * 5, 10)}}><Candle h={200} /></div>) : null}
      </div>
      <Title at={2} until={months} color={CREAM} shadow={RED} size={100}>2 DIED<br /><span style={{color: GOLD}}>THAT NIGHT</span></Title>
      <Title at={months} color={CREAM} shadow={RED} size={92}>~30 DEAD<br /><span style={{color: GOLD}}>IN 3 MONTHS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 17 · Pripyat slept ─────────────
export const Pripyat: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const people = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <div style={{position: 'absolute', left: 760, top: 560, width: 220, height: 160, borderRadius: '50%', background: '#ff5a1a', filter: 'blur(40px)', opacity: 0.6}} />
      <Blocks top={700} lit={0.6} />
      <Tag at={6} x={760} y={520} size={48} r={3}>PLANT · 3 KM →</Tag>
      <Title at={2} until={people} color={CREAM} shadow={RED} size={100}>PRIPYAT<br /><span style={{color: GOLD}}>SLEPT</span></Title>
      {frame >= people ? <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center'}}><Counter at={people} to={50000} prefix="≈" size={180} color={CREAM} /><div style={{fontFamily: DISPLAY, fontSize: 60, color: GOLD, textShadow: `6px 6px 0 ${INK}`}}>PEOPLE</div></div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 18 · A normal Saturday ─────────────
export const Saturday: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const kids = beat(cue.s(1));
  const told = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #7fb6e0 0%, #cfe6f5 100%)'}} />
      <Blocks top={440} color="#b9b2a2" lit={0} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 400, background: '#6a8f4a'}} />
      {frame >= kids ? [240, 520, 780].map((x, k) => <div key={x} style={{position: 'absolute', left: x, top: 830 - Math.abs(Math.sin((frame + k * 9) / 6)) * 30}}><Man h={200} hat="none" color={INK} pose="run" step={frame / 3 + k} /></div>) : null}
      {frame >= kids ? <div style={{position: 'absolute', left: 430 + Math.sin(frame / 8) * 160, top: 880 - Math.abs(Math.sin(frame / 5)) * 120, width: 50, height: 50, borderRadius: '50%', background: RED, border: `5px solid ${INK}`}} /> : null}
      <Title at={2} color={INK} shadow={CREAM} size={100}>A NORMAL<br /><span style={{color: RED}}>SATURDAY</span></Title>
      <Tag at={told} x={540} y={1100} size={64}>NOBODY TOLD THEM</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 19 · The buses ─────────────
export const Buses: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const pack = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#5a6070" dots="#ffffff08" />
      <Blocks top={360} color="#3a4050" lit={0} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 900, height: 420, background: '#2a2e38'}} />
      {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: lerp(1100 + k * 340, 40 + k * 330, p(frame, 2 + k * 8, 50)), top: 790 + (k % 2) * 40}}><Bus w={300} /></div>)}
      <Title at={2} until={pack} color={CREAM} shadow={RED} size={96}>36 HOURS<br /><span style={{color: GOLD}}>LATER</span></Title>
      <Title at={pack} color={CREAM} shadow={RED} size={96}>"PACK FOR<br /><span style={{color: GOLD}}>3 DAYS"</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 20 · They never came back ─────────────
export const NeverBack: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <Photo src={`${PH}pripyat.jpg`} w={940} h={640} x={70} y={420} r={-2} at={2} pos="50% 50%" color />
      <Title at={2} color={CREAM} shadow={RED} size={100}>THEY NEVER<br /><span style={{color: GOLD}}>CAME BACK</span></Title>
      {frame >= 2 ? <Credit t={CR.pripyat} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 21 · Sweden ─────────────
export const Sweden: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const world = beat(cue.s(1));
  const t = p(frame, 4, 50);
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Chart>
        <Dot x={660} y={600} label="CHERNOBYL" side="left" />
        <Dot x={300} y={150} label="SWEDEN" color="#7fd1ff" at={30} />
        <svg width={960} height={760} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M660 600 Q560 330 ${lerp(660, 300, t)} ${lerp(600, 150, t)}`} stroke={RAD} strokeWidth={10} fill="none" strokeDasharray="24 16" />
        </svg>
        <div style={{position: 'absolute', left: 450, top: 330, fontFamily: DISPLAY, fontSize: 64, color: CREAM, transform: 'rotate(-50deg)'}}>1,000+ KM</div>
        {frame >= 36 ? <div style={{position: 'absolute', left: 120, top: 40, fontSize: 90, ...pop(frame, 36)}}>🚨</div> : null}
      </Chart>
      <Title at={2} until={world} color={CREAM} shadow={RED} size={96}>ALARMS IN<br /><span style={{color: GOLD}}>SWEDEN</span></Title>
      <Title at={world} color={CREAM} shadow={RED} size={92}>THE WORLD<br /><span style={{color: GOLD}}>FOUND OUT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 22 · The zone · the Ferris wheel ─────────────
export const Zone: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const wheel = beat(cue.s(1));
  const img = real('wheel.jpg');
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      {frame < wheel ? (
        <>
          <div style={{position: 'absolute', left: 190, top: 430, width: 700, height: 700, borderRadius: '50%', border: `14px dashed ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Trefoil size={260} spin={frame / 3} />
          </div>
          <Title at={2} color={CREAM} shadow={RED} size={96}>30 KM ZONE<br /><span style={{color: GOLD}}>STILL CLOSED</span></Title>
        </>
      ) : img ? (
        <>
          <Photo src={img} w={800} h={820} x={140} y={380} r={2} at={wheel} pos="50% 40%" color />
          <Title at={wheel} color={CREAM} shadow={RED} size={92}>NEVER<br /><span style={{color: GOLD}}>OPENED</span></Title>
          <Credit t={CR.wheel} light />
        </>
      ) : (
        <>
          <svg width={700} height={760} viewBox="-120 -120 240 260" style={{position: 'absolute', left: 190, top: 400, transform: 'none'}}>
            <circle r={100} fill="none" stroke="#e8b23a" strokeWidth={8} />
            {Array.from({length: 12}, (_, i) => {
              const a = (i / 12) * Math.PI * 2 + frame / 400;
              return <g key={i}><line x1={0} y1={0} x2={Math.cos(a) * 100} y2={Math.sin(a) * 100} stroke="#e8b23a" strokeWidth={3} /><rect x={Math.cos(a) * 100 - 9} y={Math.sin(a) * 100} width={18} height={16} fill="#d8c23a" stroke={INK} strokeWidth={2} /></g>;
            })}
            <path d="M0 0 L-60 130 M0 0 L60 130" stroke="#e8b23a" strokeWidth={8} />
          </svg>
          <Title at={wheel} color={CREAM} shadow={RED} size={92}>NEVER<br /><span style={{color: GOLD}}>OPENED</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 23 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg={NAVY} dots="#ffffff10" />
        <Rays color="#ffffff10" />
        <div style={{position: 'absolute', left: 40, top: 640}}><Plant w={1000} /></div>
        <Title at={2} color={CREAM} shadow={RED} size={100}>OPERATORS<br /><span style={{color: GOLD}}>OR REACTOR?</span></Title>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #2</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('chernobyl/cta/titanic.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>THE TITANIC'S LAST 160 MIN</div>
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
export const ChernobylThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff08" />
    <Rays color="#c6ff3d18" />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 132, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${RED}`}}>
      CHERNOBYL'S
      <br />
      <span style={{color: GOLD}}>FINAL NIGHT</span>
    </div>
    <div style={{position: 'absolute', left: 150, top: 400, width: 600, height: 820, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-3deg)'}}>
      <Img src={staticFile(`${PH}iaea1.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 65%', filter: 'grayscale(1) contrast(1.3)'}} />
    </div>
    <div style={{position: 'absolute', left: 640, top: 640, transform: 'rotate(8deg)'}}><Trefoil size={280} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 150, color: '#ff3b30', background: '#120606', border: `10px solid ${INK}`, padding: '0 36px', borderRadius: 20, textShadow: '0 0 30px #ff3b30', transform: 'rotate(-2deg)'}}>1:23 AM</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #3</span>
    </div>
  </AbsoluteFill>
);

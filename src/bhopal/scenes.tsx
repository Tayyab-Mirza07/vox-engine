import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, pop, Tag, Title} from '../mcnair/scenes';
import {Counter, SeriesBadge, Stamp, Stars} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const NIGHT = '#0d1220';
const GAS = '#dfe8b8';
const TOX = '#c8e04a';
const STEEL = '#8a9099';
const PH = 'bhopal/photos/';
const CR = {
  factory85: 'Union Carbide pesticide factory, Bhopal, 1985 · Bhopal Medical Appeal · CC BY-SA 2.0',
  plant13: 'Abandoned Union Carbide plant, Bhopal · Julian Nyča · CC BY-SA 3.0',
  plant7: 'Abandoned Union Carbide plant, Bhopal · Julian Nyča · CC BY-SA 3.0',
  plant3: 'Abandoned Union Carbide plant, Bhopal · Julian Nyča · CC BY-SA 3.0',
  memorial: 'Bhopal disaster memorial (Ruth Waterman) · Bhopal Medical Appeal · CC BY-SA 2.0',
  uc2: 'Rusting tanks at the Union Carbide site, Bhopal · Simone · CC BY-SA 2.0',
};
/** A real photo, full width, with a slow push-in. */
const Shot: React.FC<{src: keyof typeof CR; at?: number; y?: number; h?: number; pos?: string; dim?: number; label?: string; credit?: boolean}> = ({src, at = 0, y = 420, h = 700, pos = '50% 50%', dim = 0, label, credit = true}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const z = 1 + 0.07 * p(frame, at, 160, (n) => n);
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: y, width: 1000, height: h, overflow: 'hidden', border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, opacity: pop(frame, at).opacity}}>
        <Img src={staticFile(`${PH}${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08)`}} />
        {label ? <div style={{position: 'absolute', left: 12, top: 10, fontFamily: 'Inter', fontWeight: 800, fontSize: 26, color: CREAM, background: '#000000aa', padding: '2px 12px'}}>{label}</div> : null}
      </div>
      {credit ? <Credit t={CR[src]} light /> : null}
    </>
  );
};

// ───────────── drawn props ─────────────
/** Low, rolling gas fog. `amount` 0→1 = how far it has crept across from the left; `height` in px. */
const Fog: React.FC<{amount?: number; top?: number; height?: number; color?: string; opacity?: number}> = ({amount = 1, top = 820, height = 420, color = GAS, opacity = 0.75}) => {
  const frame = useCurrentFrame();
  const edge = -300 + 1500 * amount;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 4}}>
      {Array.from({length: 18}, (_, i) => {
        const x = ((i * 173 + frame * (1.2 + (i % 4) * 0.4)) % 1500) - 300;
        if (x > edge) return null;
        const y = top + (i % 5) * (height / 6) + Math.sin(frame / 20 + i) * 14;
        const r = 160 + (i % 4) * 50;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 0.45, width: r * 2, height: r * 0.9, borderRadius: '50%', background: color, opacity: opacity * (0.45 + (i % 3) * 0.15), filter: 'blur(28px)'}} />;
      })}
    </AbsoluteFill>
  );
};
/** A row of small houses (night: lit windows). */
const Slum: React.FC<{y?: number; lit?: boolean; color?: string}> = ({y = 900, lit = true, color = '#1c2233'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 300}}>
    {Array.from({length: 9}, (_, k) => {
      const w = 110 + (k % 3) * 20;
      const h = 110 + ((k * 37) % 50);
      return (
        <div key={k} style={{position: 'absolute', left: k * 122 - 10, bottom: 0, width: w, height: h, background: color, border: `5px solid ${INK}`}}>
          <div style={{position: 'absolute', left: -8, top: -34, width: w + 6, height: 34, background: '#2b3247', border: `5px solid ${INK}`, transform: `skewX(${k % 2 ? 12 : -12}deg)`}} />
          <div style={{position: 'absolute', left: w / 2 - 16, top: 30, width: 30, height: 30, background: lit ? GOLD : '#000', boxShadow: lit ? `0 0 18px ${GOLD}` : 'none'}} />
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -60, height: 60, background: '#0a0d16'}} />
  </div>
);
/** The pesticide plant in silhouette, with the vent stack on the right. `leak` 0→1 grows the white plume. */
const Factory: React.FC<{y?: number; leak?: number}> = ({y = 520, leak = 0}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={700} viewBox="0 0 1080 700" style={{position: 'absolute', left: 0, top: y}}>
      {leak > 0
        ? Array.from({length: 8}, (_, i) => (
            <circle key={i} cx={830 - i * 70 * leak + Math.sin(frame / 8 + i) * 12} cy={70 - i * 18 * leak + Math.cos(frame / 9 + i) * 8} r={40 + i * 16 * leak} fill={GAS} opacity={0.85 - i * 0.07} />
          ))
        : null}
      <rect x={800} y={60} width={40} height={460} fill={INK} />
      <rect x={120} y={260} width={240} height={260} fill="#1e2330" stroke={INK} strokeWidth={8} />
      <rect x={380} y={320} width={300} height={200} fill="#262c3b" stroke={INK} strokeWidth={8} />
      <ellipse cx={530} cy={300} rx={130} ry={50} fill={STEEL} stroke={INK} strokeWidth={8} />
      <rect x={180} y={160} width={30} height={100} fill={INK} />
      <rect x={260} y={190} width={26} height={70} fill={INK} />
      <path d="M680 420 L800 420" stroke={INK} strokeWidth={14} />
      <path d="M700 520 L700 380 L760 380" stroke={STEEL} strokeWidth={10} fill="none" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={150 + k * 52} y={300} width={26} height={26} fill={GOLD} opacity={0.8} />)}
      <rect x={0} y={520} width={1080} height={180} fill="#0a0d16" />
    </svg>
  );
};
/** Steel storage tank with a label, a pressure gauge and a shake. `pressure` 0→1, `water` shows drops entering. */
const Tank: React.FC<{y?: number; pressure?: number; water?: boolean; shake?: number; boil?: boolean}> = ({y = 460, pressure = 0.2, water, shake = 0, boil}) => {
  const frame = useCurrentFrame();
  const dx = shake * Math.sin(frame * 2.3) * 8;
  const ang = -120 + 240 * pressure + (pressure > 0.85 ? Math.sin(frame) * 6 : 0);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 560, transform: `translateX(${dx}px)`}}>
      <div style={{position: 'absolute', left: 90, top: 140, width: 900, height: 300, borderRadius: 150, background: `linear-gradient(180deg, #b7bec8 0%, ${STEEL} 45%, #5c626b 100%)`, border: `8px solid ${INK}`, boxShadow: boil ? `0 0 60px ${TOX}` : 'none'}}>
        <div style={{position: 'absolute', left: 300, top: 100, fontFamily: DISPLAY, fontSize: 90, color: INK}}>TANK 610</div>
        <div style={{position: 'absolute', left: 340, top: 200, fontFamily: 'Inter', fontWeight: 800, fontSize: 34, color: '#2a2a2a', background: GOLD, padding: '0 14px'}}>☠ M I C ☠</div>
      </div>
      <div style={{position: 'absolute', left: 180, top: 440, width: 40, height: 80, background: INK}} />
      <div style={{position: 'absolute', left: 860, top: 440, width: 40, height: 80, background: INK}} />
      <div style={{position: 'absolute', left: 800, top: -30, width: 170, height: 170, borderRadius: '50%', background: CREAM, border: `8px solid ${INK}`}}>
        <div style={{position: 'absolute', inset: 14, borderRadius: '50%', background: `conic-gradient(from 240deg, #3a3 0deg 120deg, ${GOLD} 120deg 180deg, ${RED} 180deg 240deg, transparent 240deg)`, opacity: 0.55}} />
        <div style={{position: 'absolute', left: 81, top: 20, width: 8, height: 66, background: INK, transformOrigin: '4px 66px', transform: `rotate(${ang}deg)`}} />
        <div style={{position: 'absolute', left: 70, top: 70, width: 30, height: 30, borderRadius: '50%', background: INK}} />
      </div>
      {water
        ? Array.from({length: 6}, (_, i) => {
            const t = ((frame + i * 9) % 50) / 50;
            return <div key={i} style={{position: 'absolute', left: 180 + i * 18, top: -120 + 260 * t, width: 22, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#5ab4ff', border: `3px solid ${INK}`, opacity: 1 - t * 0.6}} />;
          })
        : null}
      {boil
        ? Array.from({length: 10}, (_, i) => {
            const t = ((frame * 1.5 + i * 13) % 40) / 40;
            return <div key={i} style={{position: 'absolute', left: 140 + i * 80, top: 160 - 120 * t, width: 30, height: 30, borderRadius: '50%', background: GAS, opacity: 1 - t}} />;
          })
        : null}
    </div>
  );
};
/** A checklist row that drops in at `at`. */
const Row: React.FC<{at: number; y: number; icon: string; text: string; x?: boolean; color?: string}> = ({at, y, icon, text, x, color = CREAM}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, display: 'flex', alignItems: 'center', gap: 26, background: '#000000aa', border: `6px solid ${INK}`, padding: '10px 26px', ...pop(frame, at)}}>
      <div style={{fontSize: 80}}>{icon}</div>
      <div style={{flex: 1, fontFamily: DISPLAY, fontSize: 70, color, lineHeight: 1}}>{text}</div>
      {x ? <div style={{fontFamily: DISPLAY, fontSize: 110, color: RED, lineHeight: 1}}>✕</div> : null}
    </div>
  );
};
const Siren: React.FC<{on: boolean}> = ({on}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 340, top: 440, width: 400, height: 560}}>
      {on
        ? [0, 1, 2].map((k) => {
            const t = ((frame + k * 10) % 30) / 30;
            return <div key={k} style={{position: 'absolute', left: 200 - 120 - 240 * t, top: 120 - 120 - 240 * t, width: 240 + 480 * t, height: 240 + 480 * t, borderRadius: '50%', border: `10px solid ${RED}`, opacity: 1 - t}} />;
          })
        : null}
      <div style={{position: 'absolute', left: 80, top: 20, width: 240, height: 200, borderRadius: '120px 120px 20px 20px', background: on ? (frame % 10 < 5 ? '#ff3b2f' : '#b3160e') : '#4a2a2a', border: `8px solid ${INK}`, boxShadow: on ? '0 0 80px #ff3b2f' : 'none'}} />
      <div style={{position: 'absolute', left: 40, top: 220, width: 320, height: 50, background: STEEL, border: `8px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 185, top: 270, width: 30, height: 290, background: INK}} />
    </div>
  );
};
const Hospital: React.FC<{y?: number}> = ({y = 520}) => (
  <div style={{position: 'absolute', left: 190, top: y, width: 700, height: 520, background: CREAM, border: `8px solid ${INK}`}}>
    <div style={{position: 'absolute', left: 300, top: 30, width: 100, height: 100, background: RED, clipPath: 'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)'}} />
    {Array.from({length: 8}, (_, i) => <div key={i} style={{position: 'absolute', left: 50 + (i % 4) * 160, top: 170 + Math.floor(i / 4) * 140, width: 100, height: 90, background: GOLD, border: `5px solid ${INK}`}} />)}
    <div style={{position: 'absolute', left: 290, bottom: 0, width: 120, height: 110, background: INK}} />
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
const Big: React.FC<{at: number; top: number; size?: number; color?: string; children: React.ReactNode}> = ({at, top, size = 150, color = GOLD, children}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, textShadow: `10px 10px 0 ${INK}`, ...pop(frame, at)}}>{children}</div>;
};

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const poison = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <Factory y={330} leak={0.4 + 0.6 * p(frame, 0, 90)} />
      <Slum y={880} lit={frame < poison + 20} />
      <Fog amount={p(frame, 0, 120)} top={820} height={380} />
      <Title at={0} until={poison} top={140} size={112} color={CREAM} shadow={RED}>500,000 PEOPLE<br /><span style={{color: GOLD}}>ASLEEP</span></Title>
      <Title at={poison} top={140} size={112} color={CREAM} shadow={RED}>THE AIR BECAME<br /><span style={{color: TOX}}>POISON</span></Title>
      <Stamp at={poison + 8} text="BEFORE SUNRISE" y={1000} size={84} r={-5} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Title ─────────────
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#10140c" dots="#ffffff06" />
    <Shot src="factory85" at={0} y={420} h={660} pos="50% 50%" dim={0.15} />
    <Fog amount={1} top={900} height={200} opacity={0.5} />
    <Title at={0} top={150} size={150} color={CREAM} shadow={RED}><span style={{color: TOX}}>BHOPAL</span></Title>
    <SeriesBadge y={1140} n={5} />
  </AbsoluteFill>
);

// ───────────── 2 · Dec 2 1984 ─────────────
export const DateCard: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const city = beat(cue.s(1));
  const plant = beat(cue.s(2));
  if (frame < plant) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Calendar x={290} y={430} month="DECEMBER" day="2" year="1984" at={2} w={500} />
        <Tag at={city} x={540} y={1050} size={64} bg={GOLD} color={INK} r={-3}>📍 BHOPAL, INDIA</Tag>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Shot src="factory85" at={plant} y={420} h={640} pos="50% 50%" label="THE REAL PLANT · 1985" />
      <Title at={plant} color={CREAM} shadow={RED} size={96}>UNION <span style={{color: GOLD}}>CARBIDE</span></Title>
      <Tag at={plant + 30} x={540} y={1090} size={54} bg={RED} color={CREAM} r={-3}>🇺🇸 AMERICAN-OWNED PESTICIDE PLANT</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 3 · The tank ─────────────
export const TankScene: React.FC<SceneProps> = ({cue, beat}) => {
  const mic = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <Tank y={520} pressure={0.2} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center'}}>
        <Counter at={10} to={40} dur={30} suffix=" TONNES" size={140} color={GOLD} />
      </div>
      <Tag at={30} x={540} y={360} size={46} bg={CREAM} color={INK} r={-2}>METHYL ISOCYANATE</Tag>
      <Stamp at={mic} text="EVEN A SMALL LEAK KILLS" y={1080} size={70} r={-4} />
    </AbsoluteFill>
  );
};

// ───────────── 4 · Cost cuts ─────────────
export const Cuts: React.FC<SceneProps> = ({cue, beat}) => {
  const [staff, cool] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <Shot src="uc2" at={0} y={140} h={1060} pos="50% 50%" dim={0.55} />
      <Row at={4} y={300} icon="📉" text="LOSING MONEY" />
      <Row at={staff} y={520} icon="✂️" text="STAFF CUT" />
      <Row at={cool} y={740} icon="❄️" text="TANK COOLING" x color={GOLD} />
      <Stamp at={cool + 24} text="SWITCHED OFF" y={960} size={96} r={-6} />
    </AbsoluteFill>
  );
};

// ───────────── 5 · 11 PM ─────────────
export const Water: React.FC<SceneProps> = ({cue, beat}) => {
  const how = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Title at={0} size={130} color={GOLD} shadow={INK}>11:00 PM</Title>
      <Tank y={470} pressure={0.35} water />
      <Tag at={20} x={300} y={420} size={50} bg="#5ab4ff" color={INK} r={-4}>💧 WATER GETS IN</Tag>
      <Tag at={how} x={540} y={1060} size={52} bg={INK} color={GOLD} r={-2}>HOW? STILL DISPUTED</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Pressure / tea break ─────────────
export const Pressure: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [rise, tea] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <Tank y={470} pressure={0.35 + 0.5 * p(frame, rise, 60)} shake={frame > rise ? 0.4 : 0} />
      <Title at={2} until={rise} size={110} color={CREAM} shadow={RED}>EYES <span style={{color: TOX}}>BURNING</span></Title>
      <Title at={rise} size={110} color={CREAM} shadow={RED}>PRESSURE <span style={{color: RED}}>RISING</span></Title>
      <Stamp at={tea} text="☕ AFTER TEA BREAK" y={960} size={76} color={GOLD} r={-4} />
    </AbsoluteFill>
  );
};

// ───────────── 7 · The leak ─────────────
export const Boil: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const cloud = beat(cue.s(1));
  if (frame < cloud) {
    return (
      <AbsoluteFill>
        <Poster bg="#2a0d05" dots="#ffffff06" />
        <Tank y={470} pressure={1} shake={1} boil />
        <Title at={0} size={110} color={CREAM} shadow={RED}>AFTER <span style={{color: GOLD}}>MIDNIGHT</span></Title>
        <Stamp at={20} text="BOILING" y={880} size={110} r={-6} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <Factory y={380} leak={p(frame, cloud, 60)} />
      <Title at={cloud} size={120} color={CREAM} shadow={RED}>THE <span style={{color: TOX}}>LEAK</span></Title>
      <Tag at={cloud + 20} x={760} y={360} size={44} bg={CREAM} color={INK} r={4}>VENT STACK</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Every safety system failed ─────────────
export const Failed: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#141414" dots="#ffffff06" />
    <Shot src="plant7" at={0} y={420} h={640} pos="50% 50%" label="THE PLANT TODAY" />
    <Title at={2} size={100} color={CREAM} shadow={RED}>EVERY <span style={{color: GOLD}}>SAFETY SYSTEM</span></Title>
    <Stamp at={26} text="FAILED" y={660} size={170} r={-8} />
  </AbsoluteFill>
);

// ───────────── 9 · Three failures ─────────────
export const Systems: React.FC<SceneProps> = ({cue, beat}) => {
  const [flare, spray] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <Title at={0} size={96} color={CREAM} shadow={RED}>3 SAFETY <span style={{color: GOLD}}>SYSTEMS</span></Title>
      <Row at={4} y={380} icon="🧪" text="GAS SCRUBBER" x />
      <Row at={flare} y={600} icon="🔥" text="FLARE TOWER · REPAIRS" x />
      <Row at={spray} y={820} icon="💦" text="WATER SPRAY · TOO LOW" x />
    </AbsoluteFill>
  );
};

// ───────────── 10 · Heavier than air ─────────────
export const Heavy: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const slums = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <Stars />
      <Factory y={300} leak={1} />
      <Slum y={860} />
      <Fog amount={p(frame, 0, 140)} top={860} height={300} />
      <Title at={0} size={110} color={CREAM} shadow={RED}>HEAVIER <span style={{color: TOX}}>THAN AIR</span></Title>
      <Tag at={slums} x={540} y={760} size={52} bg={GOLD} color={INK} r={-3}>SLUMS NEXT TO THE FACTORY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 11 · They ran ─────────────
export const Ran: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const run = beat(cue.s(1));
  const moving = frame >= run;
  return (
    <AbsoluteFill>
      <Poster bg="#141a14" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', gap: 70, transform: `translateX(${moving ? (frame - run) * 3 - 60 : 0}px)`}}>
        {[0, 1, 2].map((k) => (
          <Man key={k} h={k === 1 ? 420 : 340} pose={moving ? 'run' : 'stand'} hat="none" color="#0a0a0a" step={frame / 3 + k} />
        ))}
      </div>
      <Fog amount={1} top={860} height={300} opacity={0.6} />
      <Title at={0} until={run} size={110} color={CREAM} shadow={RED}>WOKE UP <span style={{color: TOX}}>CHOKING</span></Title>
      <Title at={run} size={110} color={CREAM} shadow={RED}>THEY <span style={{color: GOLD}}>RAN</span></Title>
      <Tag at={run + 40} x={540} y={1040} size={52} bg={RED} color={CREAM} r={-3}>RUNNING = BREATHING MORE GAS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · The siren ─────────────
export const SirenScene: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const off = cue.w('switched');
  const on = frame < off;
  return (
    <AbsoluteFill>
      <Poster bg={on ? '#2a0d05' : '#111'} dots="#ffffff06" />
      <Siren on={on} />
      <Title at={0} size={110} color={CREAM} shadow={RED}>PUBLIC <span style={{color: GOLD}}>SIREN</span></Title>
      <Stamp at={off} text="SWITCHED OFF" y={1040} size={100} r={-6} />
    </AbsoluteFill>
  );
};

// ───────────── 13 · Hospitals ─────────────
export const Hospitals: React.FC<SceneProps> = ({cue, beat}) => {
  const doctors = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Hospital y={420} />
      <Title at={0} size={110} color={CREAM} shadow={RED}>HOSPITALS <span style={{color: GOLD}}>FULL</span></Title>
      <Tag at={doctors} x={540} y={1050} size={54} bg={INK} color={TOX} r={-3}>WHAT GAS? HOW TO TREAT IT?</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 14 · 2 AM ─────────────
export const TwoAM: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const r = 120 + 380 * p(frame, 30, 120);
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 140, top: 340, width: 800, height: 800, borderRadius: '50%', border: `8px dashed ${CREAM}55`}} />
      <div style={{position: 'absolute', left: 540 - r, top: 740 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${TOX}aa 0%, ${GAS}55 60%, transparent 75%)`}} />
      <div style={{position: 'absolute', left: 500, top: 700, width: 80, height: 80, background: INK, border: `5px solid ${GOLD}`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: DISPLAY, fontSize: 46, color: CREAM}}>BHOPAL</div>
      <Title at={0} size={110} color={CREAM} shadow={RED}>~2 AM · <span style={{color: GOLD}}>LEAK STOPS</span></Title>
      <Tag at={60} x={540} y={1060} size={52} bg={TOX} color={INK} r={-3}>THE CLOUD COVERED THE CITY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 15 · Sunrise ─────────────
export const Sunrise: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const up = p(frame, 0, 90);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, #2b3a55 0%, #c98a5a ${60 + 20 * (1 - up)}%, #e8c38a 100%)`}} />
      <div style={{position: 'absolute', left: 390, top: 900 - 200 * up, width: 300, height: 300, borderRadius: '50%', background: '#ffd27a', boxShadow: '0 0 120px #ffd27a'}} />
      <Slum y={880} lit={false} color="#2b2f3f" />
      <Fog amount={1} top={880} height={260} opacity={0.4} />
      <Title at={4} size={130} color={CREAM} shadow={INK}>SUNRISE</Title>
      <Big at={40} top={560} size={120} color={CREAM}>SILENCE</Big>
    </AbsoluteFill>
  );
};

// ───────────── 16 · The toll ─────────────
export const Toll: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [est, worst] = [beat(cue.s(1)), beat(cue.s(2))];
  if (frame < worst) {
    return (
      <AbsoluteFill>
        <Poster bg="#111" dots="#ffffff06" />
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', gap: 50}}>
          {[0, 1, 2, 3, 4].map((k) => <Candle key={k} h={150 + (k % 2) * 40} />)}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: DISPLAY, fontSize: 60, color: CREAM}}>OFFICIAL DEATH TOLL</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center'}}>
          <Counter at={8} to={3800} dur={40} prefix="~" size={180} color={CREAM} />
        </div>
        {frame >= est ? (
          <>
            <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: DISPLAY, fontSize: 60, color: GOLD}}>OTHER ESTIMATES · FIRST WEEKS</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 580, display: 'flex', justifyContent: 'center'}}>
              <Counter at={est + 4} to={8000} dur={40} suffix="+" size={200} color={RED} />
            </div>
          </>
        ) : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#111" dots="#ffffff06" />
      <Shot src="memorial" at={worst} y={380} h={720} pos="50% 35%" />
      <Stamp at={worst + 6} text="WORST INDUSTRIAL DISASTER" y={170} size={62} r={-3} />
      <Tag at={worst + 30} x={540} y={1090} size={44} bg={INK} color={CREAM} r={-2}>MEMORIAL IN BHOPAL</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 17 · Warren Anderson ─────────────
export const Anderson: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [name, bail, never] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  if (frame >= never) {
    const t = p(frame, never, 100);
    return (
      <AbsoluteFill>
        <Poster bg="#1b1f2a" dots="#ffffff08" />
        <Rays color="#ffffff08" />
        <div style={{position: 'absolute', left: -250 + 1000 * t, top: 700 - 260 * t, fontSize: 220, transform: 'rotate(-20deg)'}}>✈️</div>
        <Title at={never} size={110} color={CREAM} shadow={RED}>NEVER <span style={{color: GOLD}}>CAME BACK</span></Title>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center'}}>
        <Man h={600} hat="none" color="#0a0a0a" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: DISPLAY, fontSize: 200, color: CREAM, opacity: frame < name ? 0.9 : 0}}>?</div>
      <Title at={0} until={name} size={110} color={CREAM} shadow={RED}>THE MAN <span style={{color: GOLD}}>IN CHARGE</span></Title>
      <Title at={name} size={100} color={CREAM} shadow={RED}>WARREN <span style={{color: GOLD}}>ANDERSON</span></Title>
      <Tag at={name + 20} x={540} y={350} size={44} bg={CREAM} color={INK} r={-2}>UNION CARBIDE CHAIRMAN</Tag>
      {frame >= bail ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', gap: 16}}>
          {['ARRESTED', 'BAIL', 'FLOWN OUT'].map((w, k) => (
            <div key={w} style={{fontFamily: DISPLAY, fontSize: 56, color: k === 2 ? CREAM : INK, background: k === 2 ? RED : GOLD, padding: '4px 22px', border: `5px solid ${INK}`, ...pop(frame, bail + k * 14)}}>{w}</div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── 18 · Settlement ─────────────
export const Settlement: React.FC<SceneProps> = ({cue, beat}) => {
  const each = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#0f1a12" dots="#ffffff06" />
      <Title at={0} size={110} color={CREAM} shadow={RED}>1989 <span style={{color: GOLD}}>SETTLEMENT</span></Title>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center'}}>
        <Counter at={10} to={470} dur={40} prefix="$" suffix="M" size={240} color="#7ddc6a" />
      </div>
      <Tag at={each} x={540} y={800} size={58} bg={CREAM} color={INK} r={-3}>MOST SURVIVORS:</Tag>
      <Big at={each + 16} top={900} size={110} color={RED}>A FEW HUNDRED $</Big>
    </AbsoluteFill>
  );
};

// ───────────── 19 · 2010 verdict ─────────────
export const Verdict: React.FC<SceneProps> = ({cue, beat}) => {
  const two = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <Shot src="plant3" at={0} y={420} h={640} pos="50% 45%" dim={0.3} />
      <Title at={0} size={110} color={CREAM} shadow={RED}>2010 · <span style={{color: GOLD}}>⚖️ VERDICT</span></Title>
      <Tag at={20} x={540} y={470} size={50} bg={GOLD} color={INK} r={-3}>7 FORMER INDIAN MANAGERS CONVICTED</Tag>
      <Stamp at={two} text="2 YEARS" y={700} size={170} r={-8} />
    </AbsoluteFill>
  );
};

// ───────────── 20 · 2025 ─────────────
export const Today: React.FC<SceneProps> = ({cue, beat}) => {
  const water = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <Shot src="plant13" at={0} y={420} h={640} pos="50% 50%" label="THE ABANDONED PLANT" />
      <Title at={0} size={110} color={CREAM} shadow={RED}>2025 · <span style={{color: GOLD}}>🚛 300+ TONNES</span></Title>
      <Tag at={20} x={540} y={1000} size={48} bg={CREAM} color={INK} r={-2}>TOXIC WASTE FINALLY TRUCKED AWAY</Tag>
      <Stamp at={water} text="WATER STILL POISONED?" y={680} size={76} color={TOX} r={-5} />
    </AbsoluteFill>
  );
};

// ───────────── 21 · CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg="#10140c" dots="#ffffff06" />
        <Title at={2} color={CREAM} shadow={RED} size={110}>COULD IT BE <span style={{color: GOLD}}>STOPPED?</span></Title>
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', gap: 50}}>
          <div style={{fontFamily: DISPLAY, fontSize: 120, color: INK, background: GOLD, padding: '0 50px', border: `6px solid ${INK}`, transform: 'rotate(-4deg)', opacity: pop(frame, 6).opacity}}>YES</div>
          <div style={{fontFamily: DISPLAY, fontSize: 120, color: CREAM, background: RED, padding: '0 50px', border: `6px solid ${INK}`, transform: 'rotate(3deg)', opacity: pop(frame, 14).opacity}}>NO</div>
        </div>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #4</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('bhopal/cta/pompeii.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>POMPEII'S FINAL HOURS</div>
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
export const BhopalThumb: React.FC = () => (
  <AbsoluteFill style={{background: NIGHT}}>
    <Img src={staticFile(`${PH}factory85.jpg`)} style={{position: 'absolute', height: 1920, left: -700, top: 0, filter: 'saturate(0.6) brightness(0.55) contrast(1.2) hue-rotate(20deg)'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${NIGHT}dd 0%, transparent 30%, ${TOX}33 55%, ${NIGHT}f0 80%)`}} />
    <Fog amount={1} top={1000} height={400} opacity={0.6} />
    <div style={{position: 'absolute', top: 60, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 210, lineHeight: 0.95, color: TOX, textShadow: `12px 12px 0 ${INK}`, zIndex: 6}}>BHOPAL</div>
    <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, fontSize: 96, color: CREAM, textShadow: `8px 8px 0 ${INK}`, zIndex: 6}}>THE FINAL HOURS</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1120, textAlign: 'center', fontFamily: DISPLAY, fontSize: 140, lineHeight: 0.95, color: GOLD, textShadow: `8px 8px 0 ${INK}`, zIndex: 6}}>11 PM → 2 AM</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', zIndex: 6}}>
      <span style={{fontFamily: DISPLAY, fontSize: 92, color: CREAM, background: RED, padding: '0 30px', border: `6px solid ${INK}`, display: 'inline-block', transform: 'rotate(-2deg)'}}>THE AIR TURNED TO POISON</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center', zIndex: 6}}>
      <span style={{fontFamily: DISPLAY, fontSize: 64, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #5</span>
    </div>
  </AbsoluteFill>
);

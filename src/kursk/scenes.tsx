import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, pop, Tag, Title} from '../mcnair/scenes';
import {Burst, Counter, SeriesBadge, Stamp} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const DEEP = '#06121f';
const SEA = '#0c2a44';
const ICE = '#bfe3ff';
const HULL = '#1b1f26';
const PH = 'kursk/photos/';
const CR = {
  oscar: 'Soviet Oscar-class submarine (same class as Kursk) · US Department of Defense, 1983 · public domain',
  model: 'Model of K-141 Kursk, Estonian Maritime Museum · Pjotr Mahhonin · CC BY 4.0',
  seismic: 'Seismic readings of the Kursk explosions, 12 Aug 2000 · NORSAR · public domain',
  memorial: 'Memorial to the crew of the Kursk, Moscow · Don-vip · CC BY-SA 4.0',
  ceremony: 'Kursk memorial ceremony, 2023 · Ministry of Defence of the Russian Federation · CC BY 4.0',
};
const EXT: Partial<Record<keyof typeof CR, string>> = {seismic: 'png'};
/** A real photo, full width, with a slow push-in. */
const Shot: React.FC<{src: keyof typeof CR; at?: number; y?: number; h?: number; pos?: string; dim?: number; label?: string; credit?: boolean; fit?: 'cover' | 'contain'; bg?: string}> = ({src, at = 0, y = 420, h = 700, pos = '50% 50%', dim = 0, label, credit = true, fit = 'cover', bg = '#000'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const z = 1 + 0.07 * p(frame, at, 160, (n) => n);
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: y, width: 1000, height: h, overflow: 'hidden', border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, opacity: pop(frame, at).opacity, background: bg}}>
        <Img src={staticFile(`${PH}${src}.${EXT[src] ?? 'jpg'}`)} style={{width: '100%', height: '100%', objectFit: fit, objectPosition: pos, transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08)`}} />
        {label ? <div style={{position: 'absolute', left: 12, top: 10, fontFamily: 'Inter', fontWeight: 800, fontSize: 26, color: CREAM, background: '#000000aa', padding: '2px 12px'}}>{label}</div> : null}
      </div>
      {credit ? <Credit t={CR[src]} light /> : null}
    </>
  );
};

// ───────────── drawn props ─────────────
/** Underwater backdrop: gradient, light rays, drifting particles; `bed` draws the seabed at that y. */
const Under: React.FC<{bed?: number; dark?: number}> = ({bed, dark = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${SEA} 0%, ${DEEP} 70%, #02070d 100%)`}} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{position: 'absolute', left: 120 + k * 230, top: -100, width: 90, height: 1300, background: 'linear-gradient(180deg, #ffffff18, transparent)', transform: `rotate(${12 + Math.sin(frame / 40 + k) * 3}deg)`, transformOrigin: 'top'}} />
      ))}
      {Array.from({length: 40}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: (i * 137 + frame * 0.3) % 1080, top: (i * 211 - frame * (0.4 + (i % 3) * 0.2) + 4000) % 1920, width: 5, height: 5, borderRadius: 3, background: '#ffffff55'}} />
      ))}
      {bed !== undefined ? (
        <svg width={1080} height={400} viewBox="0 0 1080 400" style={{position: 'absolute', left: 0, top: bed}}>
          <path d="M0 60 Q180 20 360 50 T720 40 T1080 60 L1080 400 L0 400 Z" fill="#1d1a14" />
          <path d="M0 60 Q180 20 360 50 T720 40 T1080 60" stroke="#3a3326" strokeWidth={8} fill="none" />
        </svg>
      ) : null}
      {dark > 0 ? <AbsoluteFill style={{background: '#000', opacity: dark}} /> : null}
    </AbsoluteFill>
  );
};
/**
 * Side view of the submarine (bow on the left). `cut` shows the 9 compartments;
 * `dead` (0–1) fills the front compartments red-black; `glow` lights compartment 9; `torpedo` lights compartment 1.
 */
const Sub: React.FC<{w?: number; cut?: boolean; dead?: number; glow?: boolean; torpedo?: boolean; tilt?: number; bubbles?: boolean}> = ({w = 980, cut, dead = 0, glow, torpedo, tilt = 0, bubbles}) => {
  const frame = useCurrentFrame();
  const h = w * 0.2;
  const comp = (i: number) => {
    const x0 = w * 0.08 + i * (w * 0.84 / 9);
    return {x: x0, w: w * 0.84 / 9};
  };
  return (
    <div style={{position: 'relative', width: w, height: h + 90, transform: `rotate(${tilt}deg)`}}>
      <svg width={w} height={h + 90} viewBox={`0 0 ${w} ${h + 90}`}>
        <rect x={w * 0.42} y={6} width={w * 0.14} height={96} rx={18} fill={HULL} stroke={INK} strokeWidth={6} />
        <path d={`M${w * 0.92} ${90 + h / 2} L${w} ${90 + h * 0.1} L${w} ${90 + h * 0.9} Z`} fill={HULL} stroke={INK} strokeWidth={6} />
        <rect x={w * 0.02} y={90} width={w * 0.92} height={h} rx={h / 2} fill={HULL} stroke={INK} strokeWidth={8} />
        {cut
          ? Array.from({length: 9}, (_, i) => {
              const c = comp(i);
              const isDead = i < 8 && dead > 0 && i < Math.ceil(8 * dead);
              const fill = i === 8 && glow ? GOLD : i === 0 && torpedo ? (frame % 10 < 5 ? '#ff6b3d' : '#ffb03d') : isDead ? '#3a0d0d' : '#2c3440';
              return (
                <g key={i}>
                  <rect x={c.x + 4} y={90 + 14} width={c.w - 8} height={h - 28} fill={fill} opacity={i === 8 && glow ? 0.85 + 0.15 * Math.sin(frame / 6) : 1} />
                  <text x={c.x + c.w / 2} y={90 + h / 2 + 14} textAnchor="middle" fontFamily="Anton, Impact" fontSize={h * 0.28} fill={i === 8 && glow ? INK : '#ffffff88'}>{i + 1}</text>
                </g>
              );
            })
          : Array.from({length: 7}, (_, i) => <circle key={i} cx={w * 0.2 + i * w * 0.09} cy={90 + h * 0.5} r={h * 0.06} fill="#ffffff22" />)}
        {cut && dead > 0 ? <path d={`M${w * 0.06} ${90 + 10} L${w * 0.06 + w * 0.84 * dead * 8 / 9} ${90 + h - 10}`} stroke={RED} strokeWidth={0} /> : null}
      </svg>
      {bubbles
        ? Array.from({length: 10}, (_, i) => {
            const t = ((frame * 1.4 + i * 17) % 60) / 60;
            return <div key={i} style={{position: 'absolute', left: w * 0.1 + (i % 5) * 18, top: 60 - 300 * t, width: 16 + (i % 3) * 8, height: 16 + (i % 3) * 8, borderRadius: '50%', border: `3px solid ${ICE}`, opacity: 1 - t}} />;
          })
        : null}
    </div>
  );
};
/** A handwritten note card with the text revealed character by character. */
const Note: React.FC<{text: string; at: number; speed?: number; y?: number; dark?: boolean; size?: number; textAt?: number}> = ({text, at, speed = 1.6, y = 420, dark, size = 50, textAt}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.max(0, Math.floor((frame - (textAt ?? at)) * speed));
  return (
    <div style={{position: 'absolute', left: 110, top: y, width: 860, minHeight: 520, background: dark ? '#2a2722' : '#efe6cf', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, at).transform}`, padding: '40px 50px', boxSizing: 'border-box', backgroundImage: dark ? 'none' : 'repeating-linear-gradient(180deg, transparent 0 62px, #9bb4d044 62px 64px)'}}>
      <div style={{fontFamily: '"Special Elite"', fontSize: size, lineHeight: 1.25, color: dark ? '#d9cfb8' : '#1a2a5a', whiteSpace: 'pre-wrap'}}>{text.slice(0, n)}<span style={{opacity: frame % 20 < 10 ? 1 : 0}}>▌</span></div>
    </div>
  );
};
const Big: React.FC<{at: number; top: number; size?: number; color?: string; children: React.ReactNode}> = ({at, top, size = 150, color = GOLD, children}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, textShadow: `10px 10px 0 ${INK}`, ...pop(frame, at)}}>{children}</div>;
};
const Center: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>{children}</div>
);
const Waves: React.FC<{top: number}> = ({top}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={120} viewBox="0 0 1080 120" style={{position: 'absolute', left: 0, top}}>
      <path d={`M0 60 ${Array.from({length: 13}, (_, i) => `Q${i * 90 + 45} ${60 + (i % 2 ? 24 : -24) * Math.sin(frame / 12)} ${(i + 1) * 90} 60`).join(' ')} L1080 120 L0 120 Z`} fill={SEA} stroke={ICE} strokeWidth={6} />
    </svg>
  );
};
const Ship: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left bottom'}}>
    <div style={{position: 'absolute', left: 60, top: -70, width: 70, height: 70, background: '#56606e', border: `5px solid ${INK}`}} />
    <div style={{position: 'absolute', left: 90, top: -120, width: 12, height: 50, background: INK}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 240, height: 50, background: '#3b4554', border: `5px solid ${INK}`, clipPath: 'polygon(0 0,100% 0,88% 100%,8% 100%)'}} />
  </div>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const t23 = beat(cue.s(1));
  const sink = p(frame, 0, 200);
  return (
    <AbsoluteFill>
      <Under bed={1060} dark={frame >= t23 ? 0.35 : 0} />
      <Center top={520 + 360 * sink}>
        <Sub w={820} tilt={-8 + 4 * sink} bubbles cut={frame >= t23} dead={frame >= t23 ? 1 : 0} glow={frame >= t23} />
      </Center>
      {frame < t23 ? (
        <>
          <Center top={150}><Counter at={0} to={118} dur={24} size={220} color={CREAM} /></Center>
          <Big at={6} top={380} size={80} color={ICE}>MEN ON BOARD</Big>
        </>
      ) : (
        <>
          <Center top={150}><Counter at={t23} to={23} dur={16} size={220} color={GOLD} /></Center>
          <Big at={t23 + 4} top={380} size={80} color={CREAM}>SURVIVED THE BLAST</Big>
          <Stamp at={t23 + 50} text="NO RESCUE CAME" y={1010} size={84} r={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 1 · Title ─────────────
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={DEEP} dots="#ffffff06" />
    <Shot src="oscar" at={0} y={420} h={640} pos="50% 50%" dim={0.1} />
    <Title at={0} top={150} size={170} color={CREAM} shadow={RED}><span style={{color: ICE}}>KURSK</span></Title>
    <SeriesBadge y={1140} n={6} />
  </AbsoluteFill>
);

// ───────────── 2 · Aug 12 2000 ─────────────
export const DateCard: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [sea, giant] = [beat(cue.s(1)), beat(cue.s(2))];
  if (frame < sea) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Calendar x={290} y={430} month="AUGUST" day="12" year="2000" at={2} w={500} />
      </AbsoluteFill>
    );
  }
  if (frame < giant) {
    return (
      <AbsoluteFill>
        <Poster bg={NAVY} dots="#ffffff10" />
        <svg width={1080} height={800} viewBox="0 0 1080 800" style={{position: 'absolute', left: 0, top: 380}}>
          <path d="M0 520 Q140 470 260 520 T520 500 L560 420 Q640 380 720 430 L860 400 Q960 380 1080 420 L1080 800 L0 800 Z" fill="#d9d2bf" stroke={INK} strokeWidth={6} />
          <path d="M120 0 L1080 0 L1080 360" stroke={ICE} strokeWidth={6} strokeDasharray="20 14" fill="none" />
          <circle cx={560} cy={300} r={22} fill={RED} stroke={INK} strokeWidth={6} />
        </svg>
        <Title at={sea} color={CREAM} shadow={RED} size={110}>BARENTS <span style={{color: ICE}}>SEA</span></Title>
        <Tag at={sea + 10} x={760} y={430} size={40} bg={ICE} color={INK} r={3}>ARCTIC CIRCLE</Tag>
        <Tag at={sea + 20} x={560} y={620} size={40} bg={RED} color={CREAM} r={-2}>KURSK</Tag>
        <Tag at={sea + 26} x={540} y={1040} size={44} bg={CREAM} color={INK} r={-2}>RUSSIA · NORWAY</Tag>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={DEEP} dots="#ffffff08" />
      <Shot src="oscar" at={giant} y={420} h={600} pos="50% 50%" label="OSCAR-II CLASS · SAME TYPE AS KURSK" />
      <Title at={giant} color={CREAM} shadow={RED} size={100}>NUCLEAR <span style={{color: GOLD}}>GIANT</span></Title>
      <Tag at={giant + 24} x={540} y={1070} size={54} bg={GOLD} color={INK} r={-3}>154 M · 1.5 FOOTBALL FIELDS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 3 · Unsinkable ─────────────
export const Unsinkable: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={DEEP} dots="#ffffff08" />
    <Shot src="model" at={0} y={460} h={480} pos="50% 50%" label="MODEL OF THE KURSK" />
    <Title at={0} size={110} color={CREAM} shadow={RED}>“UNSINKABLE”</Title>
    <Stamp at={30} text="?" y={980} size={120} r={-6} />
  </AbsoluteFill>
);

// ───────────── 4 · 11:28 torpedo ─────────────
export const Torpedo: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const leak = beat(cue.s(1));
  const boom = cue.w('explodes');
  return (
    <AbsoluteFill>
      <Under />
      {frame >= boom ? <AbsoluteFill style={{background: '#ff8a3d', opacity: Math.max(0, 0.7 - (frame - boom) / 20)}} /> : null}
      <Title at={0} size={130} color={GOLD} shadow={INK}>11:28 AM</Title>
      <Center top={520}><Sub w={980} cut torpedo={frame >= leak} /></Center>
      <Tag at={leak} x={250} y={470} size={44} bg={GOLD} color={INK} r={-4}>TORPEDO ROOM</Tag>
      <Tag at={leak + 40} x={540} y={900} size={46} bg={CREAM} color={INK} r={-2}>PRACTICE TORPEDO LEAKING PEROXIDE</Tag>
      <Burst x={170} y={640} at={boom} color="#ffb03d" />
      <Stamp at={boom} text="EXPLOSION #1" y={1000} size={90} r={-6} />
    </AbsoluteFill>
  );
};

// ───────────── 5 · 2:15 later / seismograph ─────────────
export const Seismic: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const quake = beat(cue.s(1));
  if (frame < quake) {
    return (
      <AbsoluteFill>
        <Poster bg="#2a0d05" dots="#ffffff06" />
        <Rays color="#ff5a1f18" />
        <Big at={2} top={300} size={220} color={GOLD}>+2:15</Big>
        <Big at={10} top={560} size={70} color={CREAM}>MINUTES LATER</Big>
        <Stamp at={50} text="WARHEADS DETONATE" y={900} size={84} r={-5} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <Shot src="seismic" at={quake} y={400} h={660} fit="contain" bg="#fff" label="REAL NORWAY SEISMOGRAPH · 12 AUG 2000" />
      <Title at={quake} size={100} color={CREAM} shadow={RED}>EXPLOSION <span style={{color: RED}}>#2</span></Title>
      <Tag at={quake + 30} x={540} y={1080} size={52} bg={RED} color={CREAM} r={-3}>RECORDED LIKE AN EARTHQUAKE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Seabed ─────────────
export const Seabed: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const d = p(frame, 0, 70, (n) => n * n);
  return (
    <AbsoluteFill>
      <Under bed={1000} />
      <Center top={300 + 560 * d}><Sub w={760} tilt={-14 + 12 * d} /></Center>
      {d >= 1 ? <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 0.4 - (frame - 70) / 15)}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: 'monospace', fontWeight: 800, fontSize: 70, color: ICE, textShadow: `4px 4px 0 ${INK}`}}>DEPTH {Math.round(108 * d)} M</div>
      <Title at={0} top={170} size={90} color={CREAM} shadow={RED}>DOWN TO<br /><span style={{color: ICE}}>THE SEABED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Compartment nine ─────────────
export const Compartments: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const back = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Under bed={1000} dark={0.2} />
      <Center top={600}><Sub w={1000} cut dead={p(frame, 6, 40)} glow={frame >= back} /></Center>
      <Title at={0} until={back} size={100} color={CREAM} shadow={RED}>THE FRONT: <span style={{color: RED}}>NO ONE</span></Title>
      <Title at={back} size={100} color={CREAM} shadow={RED}>COMPARTMENT <span style={{color: GOLD}}>9</span></Title>
      <Tag at={back + 30} x={860} y={520} size={60} bg={GOLD} color={INK} r={4}>23 ALIVE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 8 · The note ─────────────
export const NoteScene: React.FC<SceneProps> = ({cue}) => {
  const start = cue.s(1);
  return (
    <AbsoluteFill>
      <Poster bg="#16140f" dots="#ffffff06" />
      <Title at={0} size={100} color={CREAM} shadow={RED}>THE <span style={{color: GOLD}}>NOTE</span></Title>
      <Note at={8} textAt={Math.max(8, start - 10)} text={'13:15.\nEveryone from sections 6, 7 and 8 has moved to 9.\n\nThere are 23 of us here.'} speed={1.1} />
      <Tag at={start + 220} x={540} y={1060} size={44} bg={INK} color={CREAM} r={-2}>WRITTEN IN COMPARTMENT 9</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 9 · The surface ─────────────
export const Surface: React.FC<SceneProps> = ({cue, beat}) => {
  const nobody = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #9fb7c9 0%, #d8e4ec 55%)'}} />
      <Ship x={120} y={760} s={1.1} />
      <Ship x={640} y={720} s={0.7} />
      <Waves top={740} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 850, bottom: 0, background: SEA}} />
      <Title at={0} size={100} color={INK} shadow={CREAM}>ON THE <span style={{color: '#1c4a73'}}>SURFACE</span></Title>
      <Stamp at={nobody} text="NOBODY NOTICED" y={460} size={90} r={-5} />
    </AbsoluteFill>
  );
};

// ───────────── 10 · Radio check / found next morning ─────────────
export const Radio: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const found = beat(cue.s(1)) + 40;
  if (frame < found) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Big at={2} top={420} size={260} color={CREAM}>📻</Big>
        <Title at={0} size={100} color={CREAM} shadow={RED}>RADIO <span style={{color: GOLD}}>CHECK</span></Title>
        <Stamp at={24} text="NO SIGNAL" y={760} size={110} r={-6} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Calendar x={290} y={420} month="AUGUST" day="13" year="2000" at={found} w={500} />
      <Title at={found} size={100} color={CREAM} shadow={RED}>WRECK <span style={{color: GOLD}}>FOUND</span></Title>
      <Tag at={found + 20} x={540} y={1040} size={50} bg={GOLD} color={INK} r={-3}>THE NEXT MORNING</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 11 · Rescue submarine fails ─────────────
export const Rescue: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const fail = beat(cue.s(1));
  const tries = frame < fail ? 0 : Math.min(3, 1 + Math.floor((frame - fail) / 36));
  const cyc = frame < fail ? 0 : ((frame - fail) % 36) / 36;
  const dy = frame < fail ? 0 : Math.sin(cyc * Math.PI) * 120;
  return (
    <AbsoluteFill>
      <Under bed={1060} />
      <div style={{position: 'absolute', left: 60, top: 860}}><Sub w={960} /></div>
      <div style={{position: 'absolute', left: 755, top: 920, width: 70, height: 24, background: GOLD, border: `5px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 620, top: 560 + (frame < fail ? p(frame, 0, 60) * 150 : 150 - dy), width: 340, height: 120, borderRadius: 60, background: '#c9a227', border: `6px solid ${INK}`}}>
        <div style={{position: 'absolute', left: 140, top: 110, width: 60, height: 40, background: '#8a6d14', border: `5px solid ${INK}`}} />
      </div>
      <Title at={0} size={96} color={CREAM} shadow={RED}>OLD RESCUE <span style={{color: GOLD}}>SUBS</span></Title>
      <div style={{position: 'absolute', left: 60, top: 420, display: 'flex', gap: 20}}>
        {Array.from({length: tries}, (_, k) => <div key={k} style={{fontFamily: DISPLAY, fontSize: 90, color: RED, textShadow: `5px 5px 0 ${INK}`, ...pop(frame, fail + k * 36)}}>✕</div>)}
      </div>
      <Tag at={fail + 20} x={300} y={760} size={46} bg={RED} color={CREAM} r={-3}>CAN'T LOCK ON</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Help refused ─────────────
export const Refused: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const no = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <Title at={0} size={100} color={CREAM} shadow={RED}>HELP <span style={{color: GOLD}}>OFFERED</span></Title>
      <Center top={440}>
        <div style={{display: 'flex', gap: 60}}>
          {['🇬🇧', '🇳🇴'].map((f, k) => <div key={f} style={{fontSize: 230, ...pop(frame, 6 + k * 10)}}>{f}</div>)}
        </div>
      </Center>
      <Stamp at={no} text="RUSSIA: NO" y={760} size={130} r={-7} />
      <Tag at={no + 24} x={540} y={1040} size={50} bg={INK} color={GOLD} r={-2}>FOR DAYS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Vacation / TV ─────────────
export const Vacation: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const tv = beat(cue.s(1));
  if (frame < tv) {
    return (
      <AbsoluteFill>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #ffcf6b 0%, #ff9a5a 60%, #3aa0c8 60%)'}} />
        <Big at={2} top={420} size={260} color={CREAM}>🏖️</Big>
        <Title at={0} size={96} color={INK} shadow={CREAM}>THE PRESIDENT:</Title>
        <Stamp at={20} text="ON VACATION" y={800} size={110} r={-5} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 140, top: 420, width: 800, height: 560, background: '#222', border: `14px solid ${INK}`, borderRadius: 30}}>
        <div style={{position: 'absolute', inset: 20, background: '#0c2a44', borderRadius: 12, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, background: RED, fontFamily: DISPLAY, fontSize: 50, color: CREAM, padding: '6px 20px'}}>BREAKING · SUBMARINE KURSK</div>
          <div style={{position: 'absolute', left: 300, top: 80}}><Sub w={300} /></div>
        </div>
      </div>
      <Title at={tv} size={100} color={CREAM} shadow={RED}>FAMILIES <span style={{color: GOLD}}>FIND OUT</span></Title>
      <Tag at={tv + 20} x={540} y={1060} size={50} bg={GOLD} color={INK} r={-2}>FROM THE TV NEWS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 14 · Air running out ─────────────
export const Air: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const o2 = lerp(100, 6, p(frame, 0, 100));
  return (
    <AbsoluteFill>
      <Poster bg="#0a0a0a" dots="#ffffff05" />
      <Title at={0} size={100} color={CREAM} shadow={RED}>COMPARTMENT <span style={{color: GOLD}}>9</span></Title>
      <div style={{position: 'absolute', left: 340, top: 400, width: 400, height: 600, border: `10px solid ${CREAM}`, borderRadius: 30}}>
        <div style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: `${(o2 / 100) * 560}px`, background: o2 > 40 ? ICE : RED, borderRadius: 16}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: DISPLAY, fontSize: 120, color: CREAM, textShadow: `6px 6px 0 ${INK}`}}>O₂</div>
      </div>
      <Tag at={60} x={540} y={1060} size={52} bg={RED} color={CREAM} r={-3}>AIR RUNNING OUT</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 15 · Last lines ─────────────
export const LastLines: React.FC<SceneProps> = ({cue}) => (
  <AbsoluteFill>
    <Poster bg="#050505" dots="#ffffff04" />
    <Title at={0} size={90} color={CREAM} shadow={INK}>WRITTEN <span style={{color: GOLD}}>IN THE DARK</span></Title>
    <Note at={8} textAt={Math.max(8, cue.s(1) - 6)} text={'Hello to everyone.\n\nDon\'t despair.'} speed={0.9} dark size={70} />
  </AbsoluteFill>
);

// ───────────── 16 · August 21 ─────────────
export const Divers: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [flood, none] = [beat(cue.s(1)), beat(cue.s(2))];
  if (frame < flood) {
    return (
      <AbsoluteFill>
        <Poster bg={NAVY} dots="#ffffff10" />
        <Calendar x={290} y={420} month="AUGUST" day="21" year="2000" at={2} w={500} />
        <Tag at={20} x={540} y={1000} size={56} bg={GOLD} color={INK} r={-3}>DAY 9 · NORWEGIAN DIVERS</Tag>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Under bed={1060} dark={0.3} />
      <div style={{position: 'absolute', left: 60, top: 800}}><Sub w={960} cut dead={1} /></div>
      <div style={{position: 'absolute', left: 60 + 960 * 0.08 + 8 * (960 * 0.84 / 9), top: 908, width: 960 * 0.84 / 9 - 8, height: 960 * 0.2 - 28, background: '#1c4a73', opacity: p(frame, flood, 30)}} />
      <Title at={flood} size={100} color={CREAM} shadow={RED}>THE HATCH <span style={{color: ICE}}>OPENS</span></Title>
      <Tag at={flood + 10} x={540} y={470} size={50} bg={ICE} color={INK} r={-2}>COMPARTMENT 9: FLOODED</Tag>
      <Stamp at={none} text="NO SURVIVORS" y={600} size={110} r={-6} />
    </AbsoluteFill>
  );
};

// ───────────── 17 · "It sank" ─────────────
export const ItSank: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const answer = Math.max(0, cue.w('sank') - 6);
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 140, top: 400, width: 800, height: 520, background: '#222', border: `14px solid ${INK}`, borderRadius: 30, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 20, background: 'linear-gradient(180deg,#1e3a5f,#0d1b2e)', borderRadius: 12}} />
        <div style={{position: 'absolute', left: 280, top: 70}}><Man h={380} hat="none" color="#0a0a0a" /></div>
        <div style={{position: 'absolute', left: 30, top: 34, fontFamily: 'Inter', fontWeight: 800, fontSize: 28, color: CREAM, background: RED, padding: '2px 12px'}}>LIVE · US TV · SEPT 2000</div>
      </div>
      <Title at={0} size={90} color={CREAM} shadow={RED}>“WHAT HAPPENED?”</Title>
      {frame >= answer ? <Big at={answer} top={960} size={150} color={GOLD}>“IT SANK.”</Big> : null}
    </AbsoluteFill>
  );
};

// ───────────── 18 · Official vs theory ─────────────
export const Theory: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const alt = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 60, right: 60, top: 300, height: 340, background: CREAM, border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, ...pop(frame, 4)}}>
        <div style={{fontFamily: DISPLAY, fontSize: 60, color: INK, background: GOLD, padding: '4px 24px', display: 'inline-block'}}>OFFICIAL</div>
        <div style={{fontFamily: DISPLAY, fontSize: 100, color: INK, padding: '30px 30px 0'}}>🧨 FAULTY TORPEDO</div>
      </div>
      {frame >= alt ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 700, height: 340, background: '#2c3440', border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, ...pop(frame, alt)}}>
          <div style={{fontFamily: DISPLAY, fontSize: 60, color: CREAM, background: RED, padding: '4px 24px', display: 'inline-block'}}>SOME ADMIRALS</div>
          <div style={{fontFamily: DISPLAY, fontSize: 90, color: CREAM, padding: '30px 30px 0'}}>💥 FOREIGN SUB COLLISION?</div>
        </div>
      ) : null}
      <Title at={0} top={150} size={90} color={CREAM} shadow={RED}>WHAT <span style={{color: GOLD}}>REALLY</span> HAPPENED?</Title>
    </AbsoluteFill>
  );
};

// ───────────── 19 · Raised 2001 ─────────────
export const Raised: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const note = beat(cue.s(1));
  const up = p(frame, 0, 120);
  if (frame >= note) {
    return (
      <AbsoluteFill>
        <Poster bg="#16140f" dots="#ffffff06" />
        <Title at={note} size={100} color={CREAM} shadow={RED}>THE <span style={{color: GOLD}}>NOTE</span> IS FOUND</Title>
        <Note at={note + 4} text={'13:15 ... There are 23 of us here.\n\n...Hello to everyone. Don\'t despair.'} speed={2.2} size={46} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Under bed={1160} />
      <Waves top={300} />
      <div style={{position: 'absolute', left: 140, top: 170, width: 800, height: 150, background: '#3b4554', border: `6px solid ${INK}`}} />
      {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{position: 'absolute', left: 240 + k * 150, top: 320, width: 6, height: 640 - 400 * up, background: GOLD}} />)}
      <div style={{position: 'absolute', left: 60, top: 940 - 400 * up}}><Sub w={960} /></div>
      <Title at={0} top={430} size={110} color={CREAM} shadow={RED}>2001 · <span style={{color: GOLD}}>RAISED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 20 · 118 / 23 ─────────────
export const Memorial: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [t23, late] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg="#111" dots="#ffffff06" />
      {frame < late ? <Shot src="memorial" at={0} y={420} h={660} pos="50% 40%" dim={0.2} /> : <Shot src="ceremony" at={late} y={420} h={660} pos="50% 40%" />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
        <Counter at={4} to={118} dur={24} suffix=" MEN" size={110} color={CREAM} />
        {frame >= t23 ? <Counter at={t23} to={23} dur={14} suffix=" SURVIVED THE BLAST" size={70} color={GOLD} /> : null}
      </div>
      <Tag at={late + 10} x={540} y={1090} size={52} bg={RED} color={CREAM} r={-3}>HELP CAME TOO LATE</Tag>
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
        <Poster bg={DEEP} dots="#ffffff06" />
        <Title at={2} color={CREAM} shadow={RED} size={110}>COULD THEY BE <span style={{color: GOLD}}>SAVED?</span></Title>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #5</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('kursk/cta/bhopal.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>BHOPAL'S FINAL HOURS</div>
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
export const KurskThumb: React.FC = () => (
  <AbsoluteFill style={{background: DEEP}}>
    <Img src={staticFile(`${PH}oscar.jpg`)} style={{position: 'absolute', height: 1920, left: -1100, top: 0, filter: 'brightness(0.6) contrast(1.25) sepia(0.4) hue-rotate(170deg) saturate(1.6)'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${DEEP}ee 0%, transparent 28%, transparent 50%, ${DEEP}f5 78%)`}} />
    <div style={{position: 'absolute', top: 60, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 220, lineHeight: 0.95, color: ICE, textShadow: `12px 12px 0 ${INK}`}}>KURSK</div>
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, fontSize: 96, color: CREAM, textShadow: `8px 8px 0 ${INK}`}}>THE FINAL HOURS</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: GOLD, textShadow: `8px 8px 0 ${INK}`}}>23 TRAPPED<br /><span style={{color: CREAM, fontSize: 100}}>108 M DOWN</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 92, color: CREAM, background: RED, padding: '0 30px', border: `6px solid ${INK}`, display: 'inline-block', transform: 'rotate(-2deg)'}}>NO RESCUE CAME</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 64, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #6</span>
    </div>
  </AbsoluteFill>
);

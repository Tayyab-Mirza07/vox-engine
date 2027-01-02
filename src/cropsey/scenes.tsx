import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';
import {Stamp, Stars} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const NIGHT = '#06080b';
const FOREST = '#13291b';
const AI = 'cropsey/ai/';
const WB_CREDIT = 'Willowbrook State School · NYPL collection · public domain';

// ───────────── props drawn in code ─────────────
export const SeriesBadge: React.FC<{y?: number}> = ({y = 1150}) => (
  <div style={{position: 'absolute', left: 540, top: y, transform: 'translate(-50%, -50%) rotate(-4deg)', fontFamily: DISPLAY, fontSize: 52, color: GOLD, background: INK, padding: '4px 24px', border: `5px solid ${GOLD}`, letterSpacing: 4, zIndex: 6, whiteSpace: 'nowrap'}}>LEGEND vs TRUTH #1</div>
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
const Trees: React.FC<{top?: number; color?: string}> = ({top = 600, color = '#050c07'}) => (
  <>
  <div style={{position: 'absolute', left: 720, top: 300, width: 160, height: 160, borderRadius: '50%', background: CREAM, boxShadow: `0 0 90px ${CREAM}88`}} />
  <div style={{position: 'absolute', left: -40, right: -40, top, height: 900}}>
    {Array.from({length: 14}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: i * 85 - 20, top: (i % 3) * 50, width: 0, height: 0, borderLeft: '70px solid transparent', borderRight: '70px solid transparent', borderBottom: `${360 + (i % 4) * 60}px solid ${color}`}} />
    ))}
    <div style={{position: 'absolute', left: 0, right: 0, top: 320, height: 700, background: color}} />
  </div>
  </>
);
const Missing: React.FC<{x: number; y: number; r?: number; at: number; w?: number; age?: string}> = ({x, y, r = 0, at, w = 300, age}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, background: '#f3ead6', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: w * 0.06, boxSizing: 'border-box', opacity: pop(frame, at).opacity, transform: `rotate(${r}deg) ${pop(frame, at).transform}`}}>
      <div style={{fontFamily: DISPLAY, fontSize: w * 0.2, color: RED, textAlign: 'center', lineHeight: 1}}>MISSING</div>
      <div style={{height: w * 0.9, background: '#cfc6ad', margin: `${w * 0.04}px 0`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
        <div style={{width: w * 0.42, height: w * 0.42, borderRadius: '50%', background: '#8a8170', marginBottom: -w * 0.05, boxShadow: `0 ${w * 0.38}px 0 ${w * 0.12}px #8a8170`}} />
      </div>
      <div style={{fontFamily: DISPLAY, fontSize: w * 0.11, color: INK, textAlign: 'center'}}>{age ?? 'HAVE YOU SEEN ME?'}</div>
    </div>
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
const Gavel: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const hit = frame >= at ? Math.max(0, 1 - (frame - at) / 6) : 1;
  return (
    <svg width={460} height={360} viewBox="0 0 230 180" style={{position: 'absolute', left: 310, top: 560}}>
      <rect x={40} y={150} width={150} height={24} rx={6} fill="#6b4a22" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${-35 * hit} 150 120)`}>
        <rect x={60} y={40} width={90} height={44} rx={10} fill="#8a5a22" stroke={INK} strokeWidth={5} />
        <rect x={100} y={84} width={14} height={80} fill="#6b4a22" stroke={INK} strokeWidth={4} transform="rotate(-50 107 84)" />
      </g>
    </svg>
  );
};
/** Hooded figure; `reveal` 0→1 turns the hood into a plain silhouette with a name tag. */
const Figure: React.FC<{h: number; reveal?: number; light?: boolean}> = ({h, reveal = 0, light}) => (
  <div style={{position: 'relative', width: h * 0.5, height: h}}>
    <Man h={h} hat="none" color={reveal > 0.5 ? (light ? '#cfc6ad' : '#2a2a2a') : INK} />
    {reveal < 0.5 ? (
      <svg width={h * 0.5} height={h} viewBox="0 0 200 400" style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M60 70 Q100 0 140 70 L150 130 L50 130 Z" fill={INK} />
        <circle cx={86} cy={84} r={5} fill={RED} /><circle cx={114} cy={84} r={5} fill={RED} />
        <path d="M150 210 Q190 220 186 250 Q180 272 160 262" stroke="#b9bfc6" strokeWidth={10} fill="none" />
      </svg>
    ) : null}
  </div>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff06" />
    <AiStill src="woods.png" at={0} y={420} h={680} pos="40% 50%" />
    <Title at={0} top={150} size={150} color={CREAM} shadow={RED}><span style={{color: GOLD}}>CROPSEY</span></Title>
    <Stamp at={30} text="LEGEND" y={980} size={110} color={RED} r={-6} />
    <SeriesBadge y={1190} />
  </AbsoluteFill>
);

// ───────────── 1 · Kids vanished ─────────────
export const Vanished: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#141414" dots="#ffffff06" />
    <Missing x={70} y={460} r={-6} at={4} w={300} />
    <Missing x={390} y={420} r={3} at={12} w={300} />
    <Missing x={710} y={470} r={-2} at={20} w={300} />
    <Title at={2} color={CREAM} shadow={RED} size={100}>THEN KIDS<br /><span style={{color: GOLD}}>VANISHED</span></Title>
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
      {frame >= truth ? <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: DISPLAY, fontSize: 130, color: GOLD, textShadow: `8px 8px 0 ${INK}`, ...pop(frame, truth)}}>TRUTH IS WORSE</div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 3 · Willowbrook ─────────────
export const Willowbrook: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Photo src="cropsey/photos/willowbrook.jpg" w={960} h={620} x={60} y={430} r={-2} at={2} pos="50% 50%" />
      <Title at={2} color={CREAM} shadow={RED} size={96}>WILLOWBROOK<br /><span style={{color: GOLD}}>STATE SCHOOL</span></Title>
      <Tag at={30} x={540} y={1100} size={52}>STATEN ISLAND, NEW YORK</Tag>
      {frame >= 2 ? <Credit t={WB_CREDIT} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 4 · 1972 exposé ─────────────
export const Expose: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const shock = beat(cue.s(1));
  const wards = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg="#10141c" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 120, top: 440, width: 840, height: 620, background: '#2b2b2b', border: `14px solid ${INK}`, borderRadius: 40, boxShadow: `16px 16px 0 ${INK}`}}>
        <div style={{position: 'absolute', left: 40, top: 40, width: 620, height: 520, background: '#202020', borderRadius: 30, overflow: 'hidden'}}>
          <AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(0deg, #ffffff${frame % 2 ? '18' : '10'} 0 2px, transparent 2px 5px)`}} />
          <div style={{position: 'absolute', left: 20, top: 20, fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: RED}}>● 1972 · TV EXPOSÉ</div>
          {frame >= wards ? Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: 40 + (i % 4) * 140, top: 120 + Math.floor(i / 4) * 130, width: 110, height: 60, background: '#6a6a6a', border: `4px solid ${INK}`}} />) : null}
        </div>
        {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 700, top: 80 + k * 120, width: 90, height: 90, borderRadius: '50%', background: '#555', border: `8px solid ${INK}`}} />)}
      </div>
      <Title at={2} until={shock} color={CREAM} shadow={RED} size={100}>A HIDDEN<br /><span style={{color: GOLD}}>CAMERA</span></Title>
      <Title at={shock} color={CREAM} shadow={RED} size={96}>AMERICA WAS<br /><span style={{color: GOLD}}>SHOCKED</span></Title>
      <Tag at={wards} x={540} y={1120} size={50}>FILTHY, OVERCROWDED WARDS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 5 · Stay out of the woods ─────────────
export const Woods: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const warn = beat(cue.s(1));
  const get = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={FOREST} dots="#ffffff06" />
      <Stars />
      <Trees top={560} />
      {frame >= get ? <div style={{position: 'absolute', left: 620, top: 700, opacity: p(frame, get, 20)}}><svg width={120} height={40}><circle cx={30} cy={20} r={8} fill={RED} /><circle cx={90} cy={20} r={8} fill={RED} /></svg></div> : null}
      <Title at={2} until={warn} color={CREAM} shadow={RED} size={100}>A LEGEND<br /><span style={{color: GOLD}}>GREW</span></Title>
      <Title at={warn} until={get} color={CREAM} shadow={RED} size={96}>STAY OUT OF<br /><span style={{color: GOLD}}>THE WOODS</span></Title>
      <Title at={get} color={CREAM} shadow={INK} size={96}>OR <span style={{color: RED}}>CROPSEY</span><br />WILL GET YOU</Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Hook, axe, tunnels ─────────────
export const Rumors: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const axe = beat(cue.s(1));
  const tunnels = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      {frame < tunnels ? (
        <>
          <div style={{position: 'absolute', left: 380, top: 480}}><Figure h={620} /></div>
          <Tag at={4} x={300} y={600} size={64} r={-8}>A HOOK?</Tag>
          <Tag at={axe} x={780} y={760} size={64} r={6} bg={GOLD} color={INK}>AN AXE?</Tag>
        </>
      ) : (
        <>
          <AiStill src="tunnel.png" at={tunnels} y={420} h={700} />
          <Stamp at={tunnels + 10} text="LEGEND" y={980} size={100} r={-6} />
        </>
      )}
      <Title at={2} color={CREAM} shadow={RED} size={100}>WHAT KIDS<br /><span style={{color: GOLD}}>SAID</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Until 1987 ─────────────
export const Campfire: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const until = beat(cue.s(1));
  if (frame >= until) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Calendar x={310} y={420} month="SUMMER" day="'87" year="1987" at={until} />
        <Stamp at={until + 8} text="UNTIL 1987" y={1000} size={120} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={FOREST} dots="#ffffff06" />
      <Stars />
      <Trees top={780} />
      {Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: 470 + Math.sin(frame / 4 + i) * 30, top: 780 - i * 30 - Math.abs(Math.sin((frame + i * 9) / 5)) * 40, width: 140 - i * 16, height: 120 - i * 12, borderRadius: '50% 50% 30% 30%', background: i % 2 ? '#ff7a1a' : GOLD, opacity: 0.85}} />)}
      {[200, 760].map((x, k) => <div key={x} style={{position: 'absolute', left: x, top: 640}}><Man h={300} hat="none" color={INK} flip={k === 1} /></div>)}
      <Title at={2} color={CREAM} shadow={RED} size={100}>A CAMPFIRE<br /><span style={{color: GOLD}}>STORY</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 8 · She disappeared ─────────────
export const Disappeared: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#1a1a1a" dots="#ffffff06" />
    <Missing x={240} y={420} r={-3} at={4} w={600} age="12 YEARS OLD" />
    <Title at={2} color={CREAM} shadow={RED} size={100}>SHE NEVER<br /><span style={{color: GOLD}}>CAME HOME</span></Title>
  </AbsoluteFill>
);

// ───────────── 9 · The search ─────────────
export const Search: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
  <AbsoluteFill>
    <Poster bg={FOREST} dots="#ffffff06" />
    <AiStill src="search.png" at={0} y={420} h={680} pos="40% 50%" />
    <Title at={2} color={CREAM} shadow={RED} size={96}>HUNDREDS<br /><span style={{color: GOLD}}>SEARCHED</span></Title>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 64, color: INK, background: GOLD, padding: '2px 26px', border: `6px solid ${INK}`, transform: 'rotate(-3deg)', whiteSpace: 'nowrap'}}>DAY {Math.max(1, Math.round(lerp(1, 34, p(frame, 6, 90, (n) => n))))}</div>
    </div>
  </AbsoluteFill>
  );
};

// ───────────── 10 · Day 35 ─────────────
export const Found: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NIGHT} dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center', gap: 60}}>
        {[0, 1, 2].map((k) => <div key={k} style={{opacity: p(frame, 10 + k * 6, 10)}}><Candle h={240} /></div>)}
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={120}>DAY <span style={{color: GOLD}}>35</span></Title>
      <Tag at={20} x={540} y={1110} size={54} bg={CREAM} color={INK}>ON THE OLD WILLOWBROOK GROUNDS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 11 · The camp ─────────────
export const Camp: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const worked = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={FOREST} dots="#ffffff06" />
      <Trees top={520} color="#0a140c" />
      <svg width={520} height={300} viewBox="0 0 260 150" style={{position: 'absolute', left: 280, top: 760}}>
        <path d="M10 140 L130 20 L250 140 Z" fill="#4a5a3a" stroke={INK} strokeWidth={6} />
        <path d="M130 20 L130 140" stroke={INK} strokeWidth={4} />
        <path d="M110 140 L130 80 L150 140 Z" fill={INK} />
      </svg>
      <Title at={2} until={worked} color={CREAM} shadow={RED} size={96}>A HIDDEN<br /><span style={{color: GOLD}}>CAMP</span></Title>
      <Title at={worked} color={CREAM} shadow={RED} size={88}>HE ONCE WORKED<br /><span style={{color: GOLD}}>AT WILLOWBROOK</span></Title>
      {frame < 0 ? null : null}
    </AbsoluteFill>
  );
};

// ───────────── 12 · Andre Rand ─────────────
export const Rand: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const seen = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 380, top: 460}}><Figure h={640} reveal={1} light /></div>
      <Tag at={6} x={540} y={420} size={80}>ANDRE RAND</Tag>
      {frame >= seen ? [180, 900].map((x, k) => <div key={x} style={{position: 'absolute', left: x - 70, top: 700, fontSize: 110, ...pop(frame, seen + k * 6)}}>👁️</div>) : null}
      <Tag at={seen} x={540} y={1110} size={50} bg={GOLD} color={INK}>SEEN WITH HER THAT DAY</Tag>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 22, color: '#ffffff88'}}>silhouette · no licensed photo</div>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Prior conviction ─────────────
export const Prior: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={CREAM} />
    <div style={{position: 'absolute', left: 140, top: 460, width: 800, height: 560, background: '#d9b26a', border: `8px solid ${INK}`, borderRadius: '0 26px 26px 26px', boxShadow: `14px 14px 0 ${INK}`}}>
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: DISPLAY, fontSize: 60, color: INK}}>CASE FILE · 1969</div>
      {Array.from({length: 5}, (_, i) => <div key={i} style={{position: 'absolute', left: 40, top: 150 + i * 60, height: 14, width: `${80 - (i % 3) * 15}%`, background: '#00000030'}} />)}
    </div>
    <Stamp at={8} text="PRIOR CONVICTION" y={720} size={96} />
    <Title at={2} size={96}>HE HAD DONE<br /><span style={{color: RED}}>IT BEFORE</span></Title>
  </AbsoluteFill>
);

// ───────────── 14 · The legend had a face ─────────────
export const Face: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const r = p(frame, 14, 10);
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      <div style={{position: 'absolute', left: 380, top: 480}}><Figure h={640} reveal={r} /></div>
      <Title at={2} color={CREAM} shadow={INK} size={100}>THE LEGEND<br /><span style={{color: GOLD}}>HAD A FACE</span></Title>
      {frame >= 14 ? <Tag at={14} x={540} y={1120} size={64} bg={INK} color={GOLD}>TRUTH</Tag> : null}
    </AbsoluteFill>
  );
};

// ───────────── 15 · 1988 verdict ─────────────
export const Verdict: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const murder = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#2a1d10" dots="#ffffff06" />
      <Gavel at={20} />
      <Title at={2} color={CREAM} shadow={RED} size={110}><span style={{color: GOLD}}>1988</span> VERDICT</Title>
      <Stamp at={22} text="GUILTY · KIDNAPPING" y={400} size={80} />
      {frame >= murder ? <Stamp at={murder} text="MURDER: NO VERDICT" y={1000} size={76} color={GOLD} r={4} /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 16 · 1981 ─────────────
export const Back1981: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const girl = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1a1a1a" dots="#ffffff06" />
      {frame < girl ? <Calendar x={310} y={420} month="REWIND" day="'81" year="1981" at={2} /> : <Missing x={240} y={420} r={2} at={girl} w={600} age="7 YEARS OLD · 1981" />}
      <Title at={2} color={CREAM} shadow={RED} size={96}>DETECTIVES<br /><span style={{color: GOLD}}>LOOKED BACK</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 17 · 2004 ─────────────
export const Verdict2004: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const never = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#2a1d10" dots="#ffffff06" />
      <Gavel at={14} />
      <Title at={2} color={CREAM} shadow={RED} size={110}><span style={{color: GOLD}}>2004</span> VERDICT</Title>
      <Stamp at={16} text="GUILTY AGAIN" y={400} size={110} />
      {frame >= never ? <Tag at={never} x={540} y={1090} size={64} bg={CREAM} color={INK}>SHE WAS NEVER FOUND</Tag> : null}
    </AbsoluteFill>
  );
};

// ───────────── 18 · Never convicted of murder ─────────────
export const Denies: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const denied = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      <div style={{position: 'absolute', left: 380, top: 480}}><Figure h={600} reveal={1} light /></div>
      <Title at={2} until={denied} color={CREAM} shadow={RED} size={88}>NEVER CONVICTED<br /><span style={{color: GOLD}}>OF MURDER</span></Title>
      <Title at={denied} color={CREAM} shadow={RED} size={96}>HE DENIES<br /><span style={{color: GOLD}}>EVERYTHING</span></Title>
      {frame < 0 ? null : null}
    </AbsoluteFill>
  );
};

// ───────────── 19 · Today ─────────────
export const Today: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const still = beat(cue.s(1));
  return (
    <AbsoluteFill>
      {frame < still ? (
        <>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #7fb6e0 0%, #cfe6f5 100%)'}} />
          <div style={{position: 'absolute', left: 140, top: 640, width: 800, height: 420, background: '#b9a88a', border: `8px solid ${INK}`}}>
            {Array.from({length: 18}, (_, i) => <div key={i} style={{position: 'absolute', left: 40 + (i % 6) * 125, top: 40 + Math.floor(i / 6) * 120, width: 70, height: 80, background: '#cfe3ee', border: `4px solid ${INK}`}} />)}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 300, background: '#6a8f4a'}} />
          <div style={{position: 'absolute', left: 470, top: 500, fontSize: 130}}>🎓</div>
          <Title at={2} color={INK} shadow={CREAM} size={96}>TODAY: A<br /><span style={{color: RED}}>COLLEGE</span></Title>
        </>
      ) : (
        <>
          <Poster bg={FOREST} dots="#ffffff06" />
          <Stars />
          <Trees top={640} />
          <Title at={still} color={CREAM} shadow={RED} size={92}>THE STORY<br /><span style={{color: GOLD}}>IS STILL TOLD</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 20 · The monster was real ─────────────
export const Real: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg={NIGHT} dots="#ffffff06" />
    <AiStill src="woods.png" at={0} y={420} h={680} pos="40% 50%" dim={0.35} />
    <Title at={2} color={CREAM} shadow={RED} size={96}>THE MONSTER<br /><span style={{color: GOLD}}>WAS REAL</span></Title>
    <Stamp at={20} text="TRUTH" y={980} size={120} color={GOLD} r={-5} />
  </AbsoluteFill>
);

// ───────────── 21 · Ending + CTA ─────────────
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #1</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('cropsey/cta/bundyfinal.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>TED BUNDY'S FINAL NIGHT</div>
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
export const CropseyThumb: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, background: '#5a0e0e'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 960, background: '#1a1408'}} />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>
      CROPSEY
      <br />
      <span style={{color: GOLD, fontSize: 110}}>WAS REAL</span>
    </div>
    <div style={{position: 'absolute', left: 40, top: 420, width: 1000, height: 600, overflow: 'hidden', border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`}}>
      <Img src={staticFile(`${AI}woods.png`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '40% 50%'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1080, display: 'flex', justifyContent: 'center', gap: 30}}>
      <div style={{fontFamily: DISPLAY, fontSize: 110, color: CREAM, background: RED, padding: '0 30px', border: `6px solid ${INK}`, transform: 'rotate(-4deg)'}}>LEGEND</div>
      <div style={{fontFamily: DISPLAY, fontSize: 110, color: INK, background: GOLD, padding: '0 30px', border: `6px solid ${INK}`, transform: 'rotate(3deg)'}}>TRUTH</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: DISPLAY, fontSize: 96, color: CREAM, textShadow: `8px 8px 0 ${INK}`}}>STATEN ISLAND · <span style={{color: RED}}>1987</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 64, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>LEGEND vs TRUTH #1</span>
    </div>
  </AbsoluteFill>
);

import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';
import {BoatIcon, Counter, SeriesBadge, Stamp, Stars, Waves} from '../titanic/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const ASH = '#2a2420';
const LAVA = '#ff5a1f';
const SMOKE = '#3b3633';
const PH = 'pompeii/photos/';
const CR = {
  forum: 'Pompeii Forum & Vesuvius · Gary Todd · public domain (Wikimedia Commons)',
  street: "Via dell'Abbondanza, Pompeii · Lord Pheasant · public domain",
  cast: 'Plaster cast of a victim · Edmund F. Arras · public domain',
  cast2: 'Plaster cast, Pompeii · Kleuske · CC BY 3.0',
  brullov: 'The Last Day of Pompeii · Karl Bryullov, 1833 · public domain',
  pliny: 'Statue of Pliny the Younger, Como Cathedral · Howwi · CC BY-SA 3.0',
  kauffman: 'The Younger Pliny Reproved (Misenum, AD 79) · after Angelica Kauffman · Rijksmuseum CC0',
  v1944: 'Vesuvius erupting, March 1944 · 12th USAAF · public domain',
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
/** Cartoon Vesuvius; `erupt` 0→1 grows the ash column, `collapse` 0→1 sends the surge down the flank. */
const Volcano: React.FC<{erupt?: number; collapse?: number; green?: boolean; top?: number}> = ({erupt = 0, collapse = 0, green, top = 560}) => {
  const frame = useCurrentFrame();
  const colH = 520 * erupt;
  return (
    <svg width={1080} height={900} viewBox="0 0 1080 900" style={{position: 'absolute', left: 0, top}}>
      {erupt > 0 && collapse < 1 ? (
        <g opacity={1 - collapse}>
          <rect x={500} y={300 - colH} width={80} height={colH} fill={SMOKE} />
          {Array.from({length: 7}, (_, i) => (
            <circle key={i} cx={540 + Math.sin(frame / 9 + i) * 30 + (i - 3) * 55 * erupt} cy={300 - colH - 30 + Math.cos(frame / 7 + i) * 12} r={70 * erupt + 10} fill={i % 2 ? SMOKE : '#4a433e'} />
          ))}
        </g>
      ) : null}
      <path d="M60 760 L420 320 Q540 290 660 320 L1020 760 Z" fill={green ? '#4c6b35' : '#3a2f28'} stroke={INK} strokeWidth={8} />
      {green ? Array.from({length: 16}, (_, i) => <line key={i} x1={180 + i * 48} y1={760} x2={300 + i * 32} y2={560 - (i % 4) * 30} stroke="#3a5428" strokeWidth={6} />) : null}
      {erupt > 0 && !green ? <path d="M470 330 Q540 300 610 330 L590 360 Q540 340 490 360 Z" fill={LAVA} opacity={0.8 + 0.2 * Math.sin(frame / 3)} /> : null}
      {collapse > 0 ? (
        <g>
          {Array.from({length: 9}, (_, i) => {
            const t = Math.min(1, collapse * 1.3 - i * 0.04);
            return t > 0 ? <circle key={i} cx={540 - 420 * t + i * 18} cy={330 + 400 * t - (i % 3) * 20} r={60 + i * 6} fill={i % 2 ? '#6b5b4e' : '#8a776a'} /> : null;
          })}
        </g>
      ) : null}
      <rect x={0} y={760} width={1080} height={140} fill="#1c1714" />
    </svg>
  );
};
/** Falling pumice stones. */
const Pumice: React.FC<{n?: number; from?: number}> = ({n = 40, from = 0}) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const x = (i * 137) % 1080;
        const y = ((frame - from) * (9 + (i % 5)) + i * 97) % 1400 + 300;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 10 + (i % 4) * 5, height: 10 + (i % 3) * 5, borderRadius: '40%', background: i % 3 ? '#cfc6b0' : '#9a9080'}} />;
      })}
    </AbsoluteFill>
  );
};
/** Row of Roman houses; `crush` 0→1 sinks the roofs. */
const Town: React.FC<{y?: number; crush?: number; ash?: number}> = ({y = 820, crush = 0, ash = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 400}}>
    {[0, 1, 2, 3, 4].map((k) => (
      <div key={k} style={{position: 'absolute', left: 20 + k * 210, top: 80 + (k % 2) * 30, width: 190, height: 240}}>
        <div style={{position: 'absolute', left: -10, top: -50 + 40 * crush, width: 0, height: 0, borderLeft: '105px solid transparent', borderRight: '105px solid transparent', borderBottom: `60px solid ${crush > 0.5 ? '#5a3020' : '#b5562f'}`, transform: `rotate(${crush * (k % 2 ? 9 : -7)}deg)`}} />
        <div style={{position: 'absolute', left: 0, top: 10, width: 190, height: 230, background: '#d9b98c', border: `6px solid ${INK}`}}>
          <div style={{position: 'absolute', left: 70, bottom: 0, width: 50, height: 90, background: INK}} />
        </div>
      </div>
    ))}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 80, height: 320 * ash, background: '#8a8174'}} />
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
const Dark: React.FC<{amount: number}> = ({amount}) => <AbsoluteFill style={{background: '#000', opacity: amount, pointerEvents: 'none'}} />;

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const knew = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={ASH} dots="#ffffff06" />
      <Shot src="cast" at={0} y={400} h={700} pos="50% 50%" />
      <Title at={0} top={140} size={124} color={CREAM} shadow={RED}>BURIED <span style={{color: LAVA}}>ALIVE</span></Title>
      <Stamp at={14} text="IN LESS THAN A DAY" y={1000} size={84} r={-5} />
      <Tag at={knew} x={540} y={470} size={50} bg={GOLD} color={INK} r={-3}>THEY DIDN'T KNOW IT WAS A VOLCANO</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 1 · Title ─────────────
export const TitleCard: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#1a0c06" dots="#ffffff06" />
    <Shot src="brullov" at={0} y={420} h={660} pos="50% 40%" dim={0.1} />
    <Title at={0} top={150} size={150} color={CREAM} shadow={RED}><span style={{color: LAVA}}>POMPEII</span></Title>
    <SeriesBadge y={1140} n={4} />
  </AbsoluteFill>
);

// ───────────── 2 · AD 79 ─────────────
export const Town79: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const town = beat(cue.s(1));
  if (frame < town) {
    return (
      <AbsoluteFill>
        <Poster bg="#141414" dots="#ffffff06" />
        <Calendar x={290} y={430} month="ROMAN EMPIRE" day="79" year="AD" at={2} w={500} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Shot src="forum" at={town} y={420} h={680} pos="50% 50%" />
      <Title at={town} color={CREAM} shadow={RED} size={100}>POMPEII, <span style={{color: GOLD}}>ITALY</span></Title>
      <Tag at={town + 30} x={540} y={1080} size={56} bg={GOLD} color={INK}>~11,000 PEOPLE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 3 · Green mountain ─────────────
export const Mountain: React.FC<SceneProps> = ({cue, beat}) => {
  const name = beat(cue.s(1));
  const nobody = beat(cue.s(2));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #7fb6e0 0%, #cfe6f5 100%)'}} />
      <Volcano green top={420} />
      <Title at={2} until={name} color={INK} shadow={CREAM} size={100}>A GREEN<br /><span style={{color: '#3a5428'}}>MOUNTAIN</span></Title>
      <Title at={name} color={INK} shadow={CREAM} size={130}><span style={{color: RED}}>VESUVIUS</span></Title>
      <Tag at={nobody} x={540} y={1090} size={52} bg={INK} color={GOLD}>NO ONE REMEMBERED AN ERUPTION</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 4 · 1 PM ─────────────
export const Explodes: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const boom = 50;
  return (
    <AbsoluteFill>
      <Poster bg={frame >= boom ? '#2a0d05' : '#1a1a1a'} dots="#ffffff06" />
      {frame >= boom ? <Rays color="#ff5a1f22" /> : null}
      {frame < boom ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: DISPLAY, fontSize: 260, color: GOLD, textShadow: `12px 12px 0 ${INK}`}}>1:00 PM</div>
      ) : (
        <>
          <Shot src="v1944" at={boom} y={420} h={700} pos="50% 40%" label="REAL VESUVIUS ERUPTION · 1944" />
          <Stamp at={boom + 4} text="ERUPTION" y={1040} size={120} />
        </>
      )}
      <Title at={2} color={CREAM} shadow={RED} size={96}>DAY 1</Title>
    </AbsoluteFill>
  );
};

// ───────────── 5 · Pliny watches ─────────────
export const Pliny: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const letters = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#1b1f2a" dots="#ffffff08" />
      {frame < letters ? (
        <>
          <Photo src={`${PH}pliny.jpg`} w={560} h={700} x={260} y={420} r={-3} at={2} pos="50% 30%" color />
          <Tag at={20} x={760} y={540} size={70} r={6}>AGE 17</Tag>
          <Credit t={CR.pliny} light />
        </>
      ) : (
        <>
          <Shot src="kauffman" at={letters} y={420} h={680} pos="50% 50%" />
          <Tag at={letters + 10} x={540} y={1080} size={56} bg={GOLD} color={INK}>THE ONLY EYEWITNESS ACCOUNT</Tag>
        </>
      )}
      <Title at={2} color={CREAM} shadow={RED} size={100}>PLINY <span style={{color: GOLD}}>WATCHED</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Column ─────────────
export const Column: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const stone = beat(cue.s(1));
  const e = p(frame, 4, 90, (n) => n);
  const miles = Math.round(lerp(0, 20, e));
  return (
    <AbsoluteFill>
      <Poster bg="#3b2a20" dots="#ffffff06" />
      <Volcano erupt={e} top={500} />
      <Pumice from={stone} n={36} />
      <div style={{position: 'absolute', right: 40, top: 430, width: 150, height: 620, borderRight: `8px solid ${CREAM}`}}>
        <div style={{position: 'absolute', right: 10, bottom: 0, height: 620 * e, width: 40, background: LAVA, border: `4px solid ${INK}`}} />
        <div style={{position: 'absolute', right: 60, top: 620 * (1 - e) - 40, fontFamily: DISPLAY, fontSize: 70, color: CREAM, textShadow: `5px 5px 0 ${INK}`}}>{miles}</div>
        <div style={{position: 'absolute', right: 60, top: 620 * (1 - e) + 30, fontFamily: DISPLAY, fontSize: 34, color: GOLD}}>MILES</div>
      </div>
      <Title at={2} until={stone} color={CREAM} shadow={RED} size={100}>20 MILES <span style={{color: GOLD}}>HIGH</span></Title>
      <Title at={stone} color={CREAM} shadow={RED} size={100}>RAINING <span style={{color: GOLD}}>STONE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Pumice on the town ─────────────
export const Roofs: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const sun = beat(cue.s(1));
  const roofs = beat(cue.s(2));
  const dark = frame >= sun ? 0.45 * p(frame, sun, 40) : 0;
  const crush = frame >= roofs ? p(frame, roofs + 6, 14) : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: '#6b5d50'}} />
      <Town y={600} crush={crush} ash={0.2 + 0.35 * p(frame, 0, 200, (n) => n)} />
      <Pumice n={60} />
      <Dark amount={dark} />
      <Title at={2} until={roofs} color={CREAM} shadow={RED} size={96}>HOUR AFTER<br /><span style={{color: GOLD}}>HOUR</span></Title>
      <Title at={roofs} color={CREAM} shadow={RED} size={96}>ROOFS <span style={{color: LAVA}}>COLLAPSE</span></Title>
      <Tag at={sun} until={roofs} x={540} y={1090} size={56} bg={INK} color={GOLD}>THE SUN DISAPPEARED</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Thousands ran ─────────────
export const Fled: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const grab = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={ASH} dots="#ffffff06" />
      <Shot src="street" at={0} y={420} h={680} pos="50% 60%" dim={0.25} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{position: 'absolute', left: 1080 - ((frame * (7 + k) + k * 260) % 1400), top: 720 + (k % 2) * 40}}>
          <Man h={330} pose="run" hat="none" color={INK} step={frame / 2 + k} flip />
        </div>
      ))}
      <Title at={2} color={CREAM} shadow={RED} size={100}>THOUSANDS <span style={{color: GOLD}}>RAN</span></Title>
      <Tag at={grab} x={250} y={500} size={52} r={-6} bg={GOLD} color={INK}>COINS</Tag>
      <Tag at={grab + 12} x={800} y={520} size={52} r={5} bg={GOLD} color={INK}>JEWELRY</Tag>
      <Tag at={grab + 24} x={540} y={1060} size={52} r={-3}>PILLOWS ON THEIR HEADS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 9 · Many stayed ─────────────
export const Stayed: React.FC<SceneProps> = ({cue, beat}) => {
  const choice = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#160d08" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 190, top: 480, width: 700, height: 560, background: '#d9b98c', border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`}}>
        <div style={{position: 'absolute', left: 250, top: 200, width: 200, height: 360, background: '#5a3020', border: `6px solid ${INK}`}} />
        <div style={{position: 'absolute', left: 60, top: 80, width: 130, height: 120, background: '#0b0806', border: `6px solid ${INK}`}} />
        <div style={{position: 'absolute', left: 510, top: 80, width: 130, height: 120, background: '#0b0806', border: `6px solid ${INK}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8, boxSizing: 'border-box'}}><Candle h={70} /></div>
      </div>
      <Pumice n={30} />
      <Title at={2} color={CREAM} shadow={RED} size={100}>MANY <span style={{color: GOLD}}>STAYED</span></Title>
      <Stamp at={choice} text="LIVE OR DIE?" y={1010} size={110} />
    </AbsoluteFill>
  );
};

// ───────────── 10 · The admiral ─────────────
export const Admiral: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const never = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#2a1a12" dots="#ffffff06" />
      <Volcano erupt={1} top={300} />
      <Waves top={900} />
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: 820 - p(frame, 0, 200, (n) => n) * 300 + k * 90, top: 880 + k * 40}}><BoatIcon w={180} /></div>
      ))}
      <Title at={2} color={CREAM} shadow={RED} size={92}>PLINY <span style={{color: GOLD}}>THE ELDER</span></Title>
      <Tag at={20} until={never} x={540} y={430} size={50} bg={GOLD} color={INK}>ADMIRAL OF THE ROMAN FLEET</Tag>
      <Stamp at={never} text="NEVER CAME HOME" y={1010} size={90} />
    </AbsoluteFill>
  );
};

// ───────────── 11 · Collapse ─────────────
export const Collapse: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const surge = beat(cue.s(1));
  const c = frame >= surge ? p(frame, surge, 70, (n) => n) : 0;
  return (
    <AbsoluteFill>
      <Poster bg="#120806" dots="#ffffff06" />
      <Stars />
      <Volcano erupt={1} collapse={c} top={420} />
      <Title at={2} until={surge} color={CREAM} shadow={RED} size={100}>AFTER <span style={{color: GOLD}}>MIDNIGHT</span></Title>
      <Title at={surge} color={CREAM} shadow={RED} size={96}>A BURNING<br /><span style={{color: LAVA}}>AVALANCHE</span></Title>
      <Tag at={surge + 40} x={540} y={1110} size={54} bg={GOLD} color={INK}>FASTER THAN A CAR</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Herculaneum ─────────────
export const Herculaneum: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const boats = beat(cue.s(1));
  if (frame >= boats) {
    return (
      <AbsoluteFill>
        <Poster bg="#100c0a" dots="#ffffff06" />
        <div style={{position: 'absolute', left: 60, top: 520, width: 960, height: 420, display: 'flex', gap: 30}}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{flex: 1, background: '#d9b98c', border: `6px solid ${INK}`, borderRadius: '110px 110px 0 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
              <div style={{width: '74%', height: '78%', background: '#0b0806', borderRadius: '90px 90px 0 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 20, boxSizing: 'border-box', opacity: p(frame, boats + k * 6, 12)}}><Candle h={90} /></div>
            </div>
          ))}
        </div>
        <Title at={boats} color={CREAM} shadow={RED} size={92}>THE <span style={{color: GOLD}}>BOATHOUSES</span></Title>
        <Tag at={boats + 20} x={540} y={1060} size={52} bg={CREAM} color={INK}>WAITING FOR A RESCUE</Tag>
      </AbsoluteFill>
    );
  }
  const hit = p(frame, 10, 30);
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <svg width={1000} height={700} viewBox="0 0 1000 700" style={{position: 'absolute', left: 40, top: 420}}>
        <rect width={1000} height={700} fill="#2a5a7a" stroke={INK} strokeWidth={8} />
        <path d="M0 0 L1000 0 L1000 360 Q760 420 640 520 Q520 640 380 600 Q220 560 0 640 Z" fill="#c9b48a" stroke={INK} strokeWidth={6} />
        <path d="M520 160 L600 60 L680 160 Z" fill="#3a2f28" stroke={INK} strokeWidth={5} />
        <circle cx={420} cy={560} r={18} fill={hit > 0.5 ? LAVA : CREAM} stroke={INK} strokeWidth={5} />
        <text x={300} y={520} fontFamily="Anton" fontSize={40} fill={INK}>HERCULANEUM</text>
        <circle cx={780} cy={400} r={18} fill={CREAM} stroke={INK} strokeWidth={5} />
        <text x={720} y={360} fontFamily="Anton" fontSize={40} fill={INK}>POMPEII</text>
        <path d={`M600 160 Q${600 - 120 * hit} ${160 + 200 * hit} ${600 - 180 * hit} ${160 + 400 * hit}`} stroke={LAVA} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.85} />
        <text x={560} y={45} fontFamily="Anton" fontSize={36} fill={CREAM}>VESUVIUS</text>
      </svg>
      <Title at={2} color={CREAM} shadow={RED} size={96}>HERCULANEUM <span style={{color: LAVA}}>FIRST</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 13 · 7 AM ─────────────
export const Seven: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const surge = beat(cue.s(1));
  const c = frame >= surge ? p(frame, surge, 60, (n) => n) : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: '#3d3229'}} />
      <Town y={640} crush={1} ash={0.55} />
      <div style={{position: 'absolute', left: -400 + 0 * c, top: 300, width: 1900 * c, height: 900, borderRadius: '0 50% 50% 0', background: 'radial-gradient(circle at 20% 50%, #8a776a, #5b4d42)', opacity: 0.95}} />
      <Title at={2} color={CREAM} shadow={RED} size={110}>DAY 2 · <span style={{color: GOLD}}>7:00 AM</span></Title>
      <Tag at={8} until={surge} x={540} y={540} size={54} bg={INK} color={GOLD}>STILL STANDING</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 14 · Over in minutes ─────────────
export const Minutes: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg="#0b0908" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', gap: 60}}>
        {[0, 1, 2].map((k) => <div key={k} style={{opacity: p(frame, 10 + k * 8, 12)}}><Candle h={240} /></div>)}
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={110}>OVER IN <span style={{color: GOLD}}>MINUTES</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 15 · Pliny survived ─────────────
export const Survived: React.FC<SceneProps> = ({cue, beat}) => {
  const ran = beat(cue.s(1));
  const lived = beat(cue.s(2));
  const uncle = beat(cue.s(3));
  return (
    <AbsoluteFill>
      <Poster bg="#141414" dots="#ffffff06" />
      <Shot src="kauffman" at={0} y={420} h={660} pos="50% 50%" dim={0.15} />
      <Title at={2} until={ran} color={CREAM} shadow={RED} size={96}>DARKNESS<br /><span style={{color: GOLD}}>EVERYWHERE</span></Title>
      <Title at={ran} color={CREAM} shadow={RED} size={96}>THEY <span style={{color: GOLD}}>RAN</span></Title>
      <Tag at={lived} x={300} y={1060} size={60} bg={GOLD} color={INK} r={-5}>SURVIVED</Tag>
      <Tag at={uncle} x={780} y={1060} size={52} r={5}>UNCLE: DIED</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 16 · Forgotten ─────────────
export const Forgotten: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const years = beat(cue.s(1));
  const fill = p(frame, 6, 50);
  return (
    <AbsoluteFill>
      <Poster bg="#1f1a16" dots="#ffffff06" />
      <div style={{position: 'absolute', left: 90, top: 420, width: 900, height: 640, background: '#b9cfe0', border: `8px solid ${INK}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 140, background: '#6b5b4e'}} />
        {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 60 + k * 210, bottom: 140, width: 160, height: 160, background: '#d9b98c', border: `5px solid ${INK}`}} />)}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 140, height: 420 * fill, background: 'repeating-linear-gradient(0deg, #8a8174 0 30px, #7a7164 30px 60px)', borderTop: `6px solid ${INK}`}} />
        <div style={{position: 'absolute', left: 30, bottom: 160 + 420 * fill - 70, fontFamily: DISPLAY, fontSize: 60, color: CREAM, textShadow: `5px 5px 0 ${INK}`, opacity: fill}}>UP TO 20 FT</div>
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={96}>POMPEII <span style={{color: GOLD}}>VANISHED</span></Title>
      {frame >= years ? <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: DISPLAY, fontSize: 64, color: INK, background: GOLD, padding: '2px 26px', border: `6px solid ${INK}`, transform: 'rotate(-3deg)'}}>FORGOTTEN FOR 1,600+ YEARS</div></div> : null}
    </AbsoluteFill>
  );
};

// ───────────── 17 · Fiorelli ─────────────
export const Fiorelli: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const shapes = beat(cue.s(1));
  const plaster = beat(cue.s(2));
  if (frame >= plaster) {
    return (
      <AbsoluteFill>
        <Poster bg={CREAM} />
        <Shot src="cast" at={plaster} y={420} h={680} pos="50% 50%" />
        <Title at={plaster} size={96}>FILLED WITH <span style={{color: RED}}>PLASTER</span></Title>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#1a1a1a" dots="#ffffff06" />
      {frame < shapes ? (
        <Calendar x={290} y={430} month="EXCAVATION" day="'63" year="1863" at={2} w={500} />
      ) : (
        <div style={{position: 'absolute', left: 90, top: 460, width: 900, height: 560, background: 'repeating-linear-gradient(0deg, #8a8174 0 30px, #7a7164 30px 60px)', border: `8px solid ${INK}`}}>
          <svg width={900} height={560} viewBox="0 0 900 560" style={{opacity: p(frame, shapes, 20)}}>
            <path d="M200 380 Q260 300 360 320 Q420 260 500 300 Q600 280 680 360 Q640 420 520 410 Q420 440 300 420 Q230 420 200 380 Z" fill="#0b0806" />
          </svg>
          <div style={{position: 'absolute', right: 30, top: 30, fontFamily: DISPLAY, fontSize: 56, color: CREAM, textShadow: `5px 5px 0 ${INK}`}}>A HOLLOW IN THE ASH</div>
        </div>
      )}
      <Title at={2} color={CREAM} shadow={RED} size={92}>GIUSEPPE <span style={{color: GOLD}}>FIORELLI</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 18 · Frozen ─────────────
export const Frozen: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#141414" dots="#ffffff06" />
    <Shot src="cast2" at={0} y={420} h={700} pos="50% 50%" />
    <Title at={2} color={CREAM} shadow={RED} size={110}>FROZEN <span style={{color: GOLD}}>IN TIME</span></Title>
  </AbsoluteFill>
);

// ───────────── 19 · Date twist ─────────────
export const DateTwist: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const said = beat(cue.s(1));
  const oct = beat(cue.s(2));
  const strike = frame >= oct ? p(frame, oct, 10) : 0;
  return (
    <AbsoluteFill>
      <Poster bg={frame >= oct ? '#3a2e0a' : '#141414'} dots="#ffffff06" />
      <Title at={2} color={CREAM} shadow={RED} size={100}>ONE MORE <span style={{color: GOLD}}>TWIST</span></Title>
      {frame >= said ? (
        <div style={{position: 'absolute', left: 120, top: 460}}>
          <Calendar x={0} y={0} month="AUGUST" day="24" year="AD 79" at={said} w={400} />
          <div style={{position: 'absolute', left: -20, top: 220, width: 440 * strike, height: 22, background: RED, transform: 'rotate(-20deg)'}} />
        </div>
      ) : null}
      {frame >= oct ? <Calendar x={580} y={500} month="OCTOBER" day="?" year="AD 79" at={oct + 6} w={400} /> : null}
      {frame >= oct ? <Tag at={oct + 20} x={540} y={1080} size={50} bg={CREAM} color={INK}>CHARCOAL NOTE FOUND IN 2018</Tag> : null}
    </AbsoluteFill>
  );
};

// ───────────── 20 · Still active ─────────────
export const Active: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const last = beat(cue.s(1));
  const today = beat(cue.s(2));
  if (frame >= today) {
    return (
      <AbsoluteFill>
        <Poster bg="#2a0d05" dots="#ffffff06" />
        <Rays color="#ff5a1f18" />
        <Volcano erupt={0.25} top={560} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center'}}><Counter at={today} to={500000} dur={40} suffix="+" size={150} /></div>
        <Tag at={today + 30} x={540} y={1100} size={56} bg={RED} color={CREAM}>LIVE IN THE DANGER ZONE</Tag>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster bg="#1a1a1a" dots="#ffffff06" />
      <Shot src="v1944" at={0} y={420} h={680} pos="50% 40%" />
      <Title at={2} color={CREAM} shadow={RED} size={100}>STILL <span style={{color: LAVA}}>ACTIVE</span></Title>
      <Tag at={last} x={540} y={1080} size={56} bg={GOLD} color={INK}>LAST ERUPTION: 1944</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 21 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg="#1a0c06" dots="#ffffff06" />
        <Title at={2} color={CREAM} shadow={RED} size={110}>RUN <span style={{color: GOLD}}>OR STAY?</span></Title>
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', gap: 50}}>
          <div style={{fontFamily: DISPLAY, fontSize: 110, color: INK, background: GOLD, padding: '0 40px', border: `6px solid ${INK}`, transform: 'rotate(-4deg)', opacity: pop(frame, 6).opacity}}>🏃 RUN</div>
          <div style={{fontFamily: DISPLAY, fontSize: 110, color: CREAM, background: RED, padding: '0 40px', border: `6px solid ${INK}`, transform: 'rotate(3deg)', opacity: pop(frame, 14).opacity}}>🏠 STAY</div>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>FINAL HOURS #3</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('pompeii/cta/chernobyl.png')} style={{width: '100%', height: '88%', objectFit: 'cover', objectPosition: '50% 20%'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>CHERNOBYL'S FINAL NIGHT</div>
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
export const PompeiiThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#1a0c06'}}>
    <Img src={staticFile(`${PH}forum.jpg`)} style={{position: 'absolute', height: 1920, left: -900, top: 0, filter: 'sepia(0.6) saturate(1.6) hue-rotate(-15deg) brightness(0.75) contrast(1.15)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #ff5a1f55 0%, #2a0d0588 30%, transparent 50%, #1a0c06f0 78%)'}} />
    <div style={{position: 'absolute', top: 60, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 200, lineHeight: 0.95, color: CREAM, textShadow: `12px 12px 0 ${INK}`}}>
      <span style={{color: LAVA}}>POMPEII</span>
    </div>
    <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, fontSize: 96, color: CREAM, textShadow: `8px 8px 0 ${INK}`}}>THE FINAL HOURS</div>
    <div style={{position: 'absolute', left: 540, top: 1050, width: 470, height: 380, background: CREAM, padding: 12, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(4deg)'}}>
      <Img src={staticFile(`${PH}cast.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.3) sepia(0.3)'}} />
    </div>
    <div style={{position: 'absolute', left: 50, top: 1110, fontFamily: DISPLAY, fontSize: 130, lineHeight: 0.95, color: GOLD, textShadow: `8px 8px 0 ${INK}`}}>1:00 PM<br /><span style={{color: CREAM, fontSize: 90}}>→ 7:00 AM</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 96, color: CREAM, background: RED, padding: '0 30px', border: `6px solid ${INK}`, display: 'inline-block', transform: 'rotate(-2deg)'}}>BURIED ALIVE</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 64, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>FINAL HOURS #4</span>
    </div>
  </AbsoluteFill>
);

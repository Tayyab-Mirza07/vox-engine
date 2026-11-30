import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {has} from '../motion';
import {Bars, CREAM, GOLD, INK, Man, NAVY, Poster, Rays, RED} from '../dillinger/parts';
import {Badge, Calendar, Credit, Cruiser, Photo, pop, Tag, Title} from '../mcnair/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'bundy/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);
const lin = (n: number) => n;
const MUG_CREDIT = 'Florida Department of Corrections photo · public domain';

/** Cell ceiling seen from below, with the square light-fixture hole. */
const Ceiling: React.FC<{open?: number; glow?: boolean}> = ({open = 0, glow}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 420, background: '#5a5f68', borderBottom: `14px solid ${INK}`}}>
    {Array.from({length: 5}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 70 * i + 30, height: 4, background: '#00000030'}} />)}
    <div style={{position: 'absolute', left: 390, top: 120, width: 300, height: 300, background: open > 0 ? '#050505' : '#f4ecc8', border: `12px solid ${INK}`, boxShadow: glow ? `0 0 0 10px ${GOLD}` : open > 0 ? undefined : '0 0 80px #fff3b0'}}>
      {open > 0 && open < 1 ? <div style={{position: 'absolute', left: 0, top: 0, width: `${(1 - open) * 100}%`, height: '100%', background: '#f4ecc8'}} /> : null}
    </div>
  </div>
);
const SizeDim: React.FC<{at: number; label: string}> = ({at, label}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = p(frame, at, 10);
  return (
    <>
      <div style={{position: 'absolute', left: 390, top: 870, width: 300 * t, height: 12, background: RED}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: DISPLAY, fontSize: 110, color: RED, textShadow: `6px 6px 0 ${INK}`, opacity: t}}>{label}</div>
    </>
  );
};
const Scale: React.FC<{lbs: number}> = ({lbs}) => (
  <div style={{position: 'relative', width: 560, height: 220, background: CREAM, border: `10px solid ${INK}`, borderRadius: 40, boxShadow: `12px 12px 0 ${INK}`}}>
    <div style={{position: 'absolute', left: 150, top: 40, width: 260, height: 110, background: '#1e2b1e', border: `6px solid ${INK}`, borderRadius: 14, fontFamily: 'monospace', fontWeight: 800, fontSize: 80, color: '#7dff9a', textAlign: 'center', lineHeight: '100px'}}>{Math.round(lbs)}</div>
  </div>
);
const Snow: React.FC<{n?: number}> = ({n = 70}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const r = (k: number) => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
        const y = ((frame * (3 + r(1) * 4) + r(2) * 2000) % 2000) - 40;
        const x = r(3) * 1080 + Math.sin(frame / 20 + i) * 20;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 10 + r(4) * 10, height: 10 + r(4) * 10, borderRadius: '50%', background: '#ffffffcc'}} />;
      })}
    </AbsoluteFill>
  );
};
const Beetle: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 400 200">
    <path d="M30 150 Q30 110 70 100 Q110 30 200 30 Q290 30 330 100 Q370 110 370 150 Z" fill="#e8832a" stroke={INK} strokeWidth={8} />
    <path d="M120 100 Q150 50 200 50 Q250 50 280 100 Z" fill="#cfe8ff" stroke={INK} strokeWidth={6} />
    <line x1={200} y1={50} x2={200} y2={100} stroke={INK} strokeWidth={6} />
    <circle cx={100} cy={155} r={34} fill={INK} />
    <circle cx={300} cy={155} r={34} fill={INK} />
    <circle cx={100} cy={155} r={12} fill="#999" />
    <circle cx={300} cy={155} r={12} fill="#999" />
  </svg>
);
const Hacksaw: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.4} viewBox="0 0 400 160">
    <path d="M40 40 L360 40 L360 60 L40 60 Z" fill="#c9c9c9" stroke={INK} strokeWidth={5} />
    <path d="M40 60 L360 60" stroke={INK} strokeWidth={4} strokeDasharray="6 6" />
    <path d="M30 20 L370 20 L370 70 L350 70 L350 40 L50 40 L50 70 L30 70 Z" fill={INK} />
    <path d="M330 20 L390 20 L390 140 L330 140 Q320 80 330 20 Z" fill={RED} stroke={INK} strokeWidth={6} />
  </svg>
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

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const fit = beat(cue.s(1));
  const thin = lerp(1, 0.62, p(frame, 4, Math.max(20, fit - 4), lin));
  const up = p(frame, fit, 40, lin);
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Ceiling open={frame >= fit ? 1 : 0} glow={frame >= fit} />
      <div style={{position: 'absolute', left: 0, right: 0, top: lerp(860, 520, up), display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scaleX(${thin})`}}><Man h={640} hat="none" pose={frame >= fit ? 'up' : 'stand'} /></div>
      </div>
      <Title at={0} until={fit} top={150} size={110} color={CREAM} shadow={INK}>HE STARVED<br /><span style={{color: GOLD}}>HIMSELF</span></Title>
      <Title at={fit} top={150} size={100} color={CREAM} shadow={INK}>TO FIT THROUGH<br /><span style={{color: GOLD}}>THE CEILING</span></Title>
      <Badge n={5} y={1180} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · Ted Bundy ─────────────
export const Who: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const notorious = beat(cue.s(1));
  const mug = real('mug.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      {mug ? <Photo src={mug} w={560} h={720} x={260} y={380} r={-2} at={2} pos="50% 25%" /> : null}
      <Title at={2} color={CREAM} shadow={RED} size={120}>TED <span style={{color: GOLD}}>BUNDY</span></Title>
      <Tag at={notorious} x={540} y={1110} size={60}>NOTORIOUS SERIAL KILLER</Tag>
      {mug && frame >= 2 ? <Credit t={MUG_CREDIT} light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · Aspen law library ─────────────
export const Library: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [aspen, lawyer] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={frame < lawyer ? GOLD : CREAM} dots="#00000018" />
      <Rays color="#ffffff30" />
      {frame < aspen ? <Calendar x={290} y={430} month="JUNE" day="7" year="1977" at={2} w={500} /> : null}
      {frame >= aspen && frame < lawyer ? (
        <svg width={1080} height={700} viewBox="0 0 1080 700" style={{position: 'absolute', top: 520}}>
          <path d="M0 700 L260 220 L420 420 L620 120 L860 460 L1080 260 L1080 700 Z" fill={NAVY} />
          <path d="M560 210 L620 120 L680 210 L650 190 L620 220 L590 190 Z" fill={CREAM} />
        </svg>
      ) : null}
      {frame >= lawyer ? (
        <>
          {[0, 1, 2].map((r) => (
            <div key={r} style={{position: 'absolute', left: 80, right: 80, top: 520 + r * 180, height: 150, borderBottom: `16px solid ${INK}`, display: 'flex', alignItems: 'flex-end', gap: 6, paddingLeft: 20}}>
              {Array.from({length: 22}, (_, i) => <div key={i} style={{width: 32, height: 100 + ((i * 37 + r * 11) % 40), background: [RED, NAVY, GOLD, '#3a5a3a'][(i + r) % 4], border: `3px solid ${INK}`}} />)}
            </div>
          ))}
          <div style={{position: 'absolute', left: 430, top: 820}}><Man h={500} hat="none" /></div>
        </>
      ) : null}
      <Title at={2} until={aspen} size={110}>JUNE <span style={{color: RED}}>1977</span></Title>
      <Title at={aspen} until={lawyer} size={110}>ASPEN,<br /><span style={{color: RED}}>COLORADO</span></Title>
      <Title at={lawyer} size={100}>HIS OWN<br /><span style={{color: RED}}>LAWYER</span></Title>
      <Tag at={beat(lawyer + 16)} x={540} y={1110} size={56} bg={INK} color={GOLD}>ACCESS: LAW LIBRARY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 3 · The window ─────────────
export const Window: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const jump = p(frame, 10, 24);
  const run = p(frame, 40, 60, lin);
  return (
    <AbsoluteFill>
      <Poster bg="#8fc4e8" dots="#ffffff20" />
      <svg width={1080} height={700} viewBox="0 0 1080 700" style={{position: 'absolute', top: 700}}>
        <path d="M0 700 L200 300 L400 500 L640 200 L900 520 L1080 340 L1080 700 Z" fill="#5a6b7a" />
      </svg>
      <div style={{position: 'absolute', left: 60, top: 420, width: 420, height: 1100, background: '#b89a72', border: `12px solid ${INK}`}}>
        {[0, 1].map((r) => [0, 1].map((c) => <div key={`${r}${c}`} style={{position: 'absolute', left: 60 + c * 180, top: 80 + r * 300, width: 120, height: 200, background: r === 0 && c === 1 && frame >= 10 ? '#111' : '#cfe8ff', border: `8px solid ${INK}`}} />))}
      </div>
      <div style={{position: 'absolute', left: frame < 40 ? lerp(300, 520, jump) : lerp(520, 1100, run), top: frame < 40 ? lerp(500, 1220, jump * jump) : 1220 - 20 * Math.abs(Math.sin(frame / 3))}}>
        <Man h={300} hat="none" pose={frame < 40 ? 'up' : 'run'} step={frame / 2} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1520, height: 400, background: '#d9e3c8'}} />
      <Title at={2} size={110}>2ND FLOOR<br /><span style={{color: RED}}>WINDOW</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · Six days ─────────────
export const SixDays: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const caught = beat(cue.s(1));
  const weave = Math.sin(frame / 6) * 60;
  return (
    <AbsoluteFill>
      <Poster bg={frame < caught ? GOLD : NAVY} dots="#00000018" />
      {frame < caught ? (
        <>
          <Rays color="#ffffff30" />
          <div style={{position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', fontFamily: DISPLAY, fontSize: 560, lineHeight: 1, color: INK, textShadow: `14px 14px 0 ${RED}`}}>{Math.min(6, 1 + Math.floor((frame / Math.max(1, caught - 10)) * 6))}</div>
          <Title at={2} size={110}>DAYS <span style={{color: RED}}>FREE</span></Title>
          <Tag at={beat(cue.w('weaving'))} x={540} y={1110} size={60} bg={INK} color={GOLD}>A CAR WEAVING ON THE ROAD</Tag>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 500, background: '#1d1d1d'}} />
          <div style={{position: 'absolute', left: 380 + weave, top: 900, transform: `rotate(${weave / 20}deg)`}}><Cruiser w={420} color="#3a3a3a" /></div>
          <div style={{position: 'absolute', left: -60, top: 960}}><Cruiser w={420} lights /></div>
          <Title at={caught} color={CREAM} shadow={RED} size={120}>IT WAS <span style={{color: GOLD}}>BUNDY</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 5 · Garfield County jail ─────────────
export const Jail: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const plan = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Snow n={30} />
      <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 560, background: '#8a7a64', border: `12px solid ${INK}`}}>
        {Array.from({length: 8}, (_, i) => <div key={i} style={{position: 'absolute', left: 50 + (i % 4) * 185, top: 60 + Math.floor(i / 4) * 230, width: 110, height: 150, background: '#1b2240', border: `8px solid ${INK}`, backgroundImage: `repeating-linear-gradient(90deg, ${INK} 0 8px, transparent 8px 28px)`}} />)}
      </div>
      {frame >= plan ? <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 560, backgroundImage: 'repeating-linear-gradient(0deg, #4da3ff22 0 2px, transparent 2px 40px), repeating-linear-gradient(90deg, #4da3ff22 0 2px, transparent 2px 40px)', border: `6px dashed #4da3ff`, opacity: p(frame, plan, 10)}} /> : null}
      <Title at={2} until={plan} color={CREAM} shadow={RED} size={100}>GARFIELD<br /><span style={{color: GOLD}}>COUNTY JAIL</span></Title>
      <Title at={plan} color={CREAM} shadow={RED} size={110}>PLANNING<br /><span style={{color: GOLD}}>AGAIN</span></Title>
      <Tag at={6} x={540} y={1210} size={54} bg={CREAM} color={INK}>GLENWOOD SPRINGS</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 6 · One foot square ─────────────
export const Hole: React.FC<SceneProps> = ({cue, beat}) => {
  const foot = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <Ceiling />
      <SizeDim at={foot} label="1 FOOT SQUARE" />
      <Title at={2} size={110}>THE <span style={{color: RED}}>LIGHT FIXTURE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · Made himself smaller ─────────────
export const Thinner: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [smaller, lbs] = [beat(cue.s(1)), beat(cue.s(2))];
  const k = p(frame, smaller, Math.max(30, cue.dur - smaller - 10), lin);
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff30" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scaleX(${lerp(1.15, 0.7, k)})`}}><Man h={600} hat="none" /></div>
      </div>
      <div style={{position: 'absolute', left: 260, top: 1000}}><Scale lbs={lerp(175, 145, k)} /></div>
      <Title at={2} until={smaller} size={110}>TOO <span style={{color: RED}}>SMALL</span></Title>
      <Title at={smaller} until={lbs} size={100}>HE MADE HIMSELF<br /><span style={{color: RED}}>SMALLER</span></Title>
      <Title at={lbs} size={120}><span style={{color: RED}}>−30 LBS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 8 · Hacksaw ─────────────
export const Saw: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const nights = Math.min(7, 1 + Math.floor(frame / 18));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Ceiling open={Math.min(0.9, frame / 140)} />
      <div style={{position: 'absolute', left: 300 + Math.sin(frame / 2) * 50, top: 640, transform: 'rotate(-8deg)'}}><Hacksaw w={480} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', gap: 16}}>
        {Array.from({length: nights}, (_, i) => <div key={i} style={{fontSize: 70}}>🌙</div>)}
      </div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>NIGHT AFTER<br /><span style={{color: GOLD}}>NIGHT</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 9 · Through the hole ─────────────
export const Through: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const go = beat(cue.s(1));
  const up = p(frame, go, 50, lin);
  return (
    <AbsoluteFill>
      <Poster bg={frame < go ? CREAM : '#0b0d14'} dots="#00000018" />
      {frame < go ? (
        <Calendar x={290} y={430} month="DEC" day="30" year="1977" at={2} w={500} />
      ) : (
        <>
          <Ceiling open={1} glow />
          <div style={{position: 'absolute', left: 0, right: 0, top: lerp(860, 380, up), display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: 'scaleX(0.62)'}}><Man h={640} hat="none" pose="up" color={CREAM} /></div>
          </div>
        </>
      )}
      <Title at={2} until={go} size={110}>DEC 30, <span style={{color: RED}}>1977</span></Title>
      <Title at={go} color={CREAM} shadow={RED} size={110}>INTO THE<br /><span style={{color: GOLD}}>DARKNESS</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 10 · Into the snow ─────────────
export const SnowWalk: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const t = p(frame, 0, 100, lin);
  return (
    <AbsoluteFill>
      <Poster bg="#26324d" dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, height: 600, background: '#e9eef5'}} />
      {Array.from({length: Math.floor(t * 10)}, (_, i) => <div key={i} style={{position: 'absolute', left: 140 + i * 80, top: 1180 + (i % 2) * 30, width: 30, height: 14, borderRadius: '50%', background: '#9aa7b8'}} />)}
      <div style={{position: 'absolute', left: lerp(80, 900, t), top: 870, transform: `scale(${lerp(1, 0.7, t)})`, transformOrigin: '50% 100%'}}><Man h={340} hat="none" pose="walk" step={frame / 3} /></div>
      <Snow />
      <Title at={2} color={CREAM} shadow={RED} size={110}>INTO THE<br /><span style={{color: GOLD}}>SNOW</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 11 · Nobody noticed ─────────────
export const Unnoticed: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const ang = frame * 14;
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <Rays />
      <div style={{position: 'absolute', left: 290, top: 480, width: 500, height: 500, borderRadius: '50%', background: '#fff', border: `14px solid ${INK}`}}>
        <div style={{position: 'absolute', left: 243, top: 60, width: 14, height: 190, background: INK, transformOrigin: '50% 100%', transform: `rotate(${ang}deg)`}} />
        <div style={{position: 'absolute', left: 240, top: 120, width: 20, height: 130, background: RED, transformOrigin: '50% 100%', transform: `rotate(${ang / 12}deg)`}} />
      </div>
      <Title at={2} size={110}>NOBODY <span style={{color: RED}}>NOTICED</span></Title>
      <Tag at={12} x={540} y={1100} size={64} bg={INK} color={GOLD}>UNTIL THE NEXT DAY</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Across the country ─────────────
export const Route: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [chi, mich, fla] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pts: [number, number, string, number][] = [[260, 560, 'COLORADO', 0], [620, 470, 'CHICAGO', chi], [760, 430, 'MICHIGAN', mich], [780, 880, 'FLORIDA', fla]];
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <svg width={1080} height={1000} style={{position: 'absolute', top: 280}}>
        <path d="M60 300 L300 240 L700 220 L900 260 L1010 380 L940 520 L820 600 L790 760 L700 640 L420 640 L260 560 L120 500 Z" fill={CREAM} stroke={INK} strokeWidth={8} />
        {pts.slice(1).map(([x, y, , at], i) => (frame >= at ? <line key={i} x1={pts[i][0]} y1={pts[i][1] - 280} x2={x} y2={y - 280} stroke={RED} strokeWidth={8} strokeDasharray="20 12" /> : null))}
      </svg>
      {pts.map(([x, y, label, at]) =>
        frame >= at ? (
          <div key={label} style={{position: 'absolute', left: x - 22, top: y - 22, transform: pop(frame, at).transform}}>
            <div style={{width: 44, height: 44, borderRadius: 22, background: RED, border: `6px solid ${INK}`}} />
            <div style={{position: 'absolute', left: -60, top: 50, fontFamily: DISPLAY, fontSize: 48, color: INK, whiteSpace: 'nowrap'}}>{label}</div>
          </div>
        ) : null,
      )}
      <Title at={2} size={100}>HALFWAY ACROSS<br /><span style={{color: RED}}>THE COUNTRY</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 13 · He killed again ─────────────
export const Again: React.FC<SceneProps> = () => (
  <AbsoluteFill>
    <Poster bg="#060606" dots="#ffffff08" vignette={0.6} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center'}}><Candle h={260} /></div>
    <Title at={4} color={CREAM} shadow={INK} size={100}>IN FLORIDA,<br /><span style={{color: RED}}>HE KILLED AGAIN</span></Title>
  </AbsoluteFill>
);

// ───────────── 14 · Pensacola ─────────────
export const Pensacola: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [city, vw, wheel] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const mug = real('mug.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={frame < vw ? CREAM : NAVY} dots="#00000018" />
      {frame < vw ? (
        <>
          <Calendar x={290} y={430} month="FEB" day="15" year="1978" at={2} w={500} />
          <Tag at={city} x={540} y={1110} size={64} bg={INK} color={GOLD}>PENSACOLA, FLORIDA</Tag>
        </>
      ) : frame < wheel ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 600, background: '#1d1d1d'}} />
          <div style={{position: 'absolute', left: 400, top: 840}}><Beetle w={520} /></div>
          <div style={{position: 'absolute', left: -80, top: 880}}><Cruiser w={480} lights /></div>
          <Title at={vw} color={CREAM} shadow={RED} size={100}>A STOLEN<br /><span style={{color: '#e8832a'}}>ORANGE VW</span></Title>
        </>
      ) : (
        <>
          {mug ? <Photo src={mug} w={560} h={720} x={260} y={400} r={3} at={wheel} pos="50% 25%" /> : null}
          <Title at={wheel} color={CREAM} shadow={RED} size={110}>TED <span style={{color: GOLD}}>BUNDY</span></Title>
          {mug ? <Credit t={MUG_CREDIT} light /> : null}
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 15 · No escape ─────────────
export const End: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const exec = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}><Man h={600} hat="none" color="#2a2a2a" /></div>
      <Bars color="#c9b98f" open={1 - p(frame, 4, 14)} />
      <Title at={2} color={CREAM} shadow={RED} size={110}>NO <span style={{color: GOLD}}>ESCAPE</span></Title>
      <Tag at={exec} x={540} y={1100} size={80}>EXECUTED · 1989</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 16 · The cost ─────────────
export const Cost: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const lives = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg="#0b0d14" dots="#ffffff08" />
      {frame < lives ? (
        <Ceiling open={1} glow />
      ) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', gap: 50}}>
          {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{opacity: p(frame, lives + k * 4, 8)}}><Candle h={200} /></div>)}
        </div>
      )}
      <Title at={2} until={lives} color={CREAM} shadow={RED} size={110}>ONE SMALL<br /><span style={{color: GOLD}}>HOLE</span></Title>
      <Title at={lives} color={CREAM} shadow={INK} size={100}>AND ALL THE<br /><span style={{color: GOLD}}>LIVES IT COST</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 17 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg={RED} dots="#00000022" />
        <Rays color="#00000022" />
        <Ceiling open={1} />
        <Title at={2} color={CREAM} shadow={INK} size={100}>SHOULD THE JAIL<br /><span style={{color: GOLD}}>HAVE STOPPED HIM?</span></Title>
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
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>ESCAPED #4</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('bundy/cta/vaujour.png')} style={{width: '100%', height: '88%', objectFit: 'cover'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>THE HELICOPTER WIFE</div>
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
export const BundyThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={RED} dots="#00000022" />
    <Rays color="#00000026" />
    <div style={{position: 'absolute', top: 70, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 128, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>
      HE LOST <span style={{color: GOLD}}>30 LBS</span>
      <br />
      TO ESCAPE
    </div>
    <div style={{position: 'absolute', left: 120, top: 380, width: 480, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: 'rotate(-3deg)'}}>
      <Img src={staticFile('bundy/photos/mug.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: 'grayscale(1) contrast(1.3) sepia(0.3)'}} />
    </div>
    <div style={{position: 'absolute', left: 640, top: 460, width: 320, height: 320, background: '#050505', border: `14px solid ${INK}`, boxShadow: `0 0 0 10px ${GOLD}`}} />
    <div style={{position: 'absolute', left: 700, top: 520, transform: 'scaleX(0.6)'}}><Man h={420} hat="none" pose="up" color={CREAM} /></div>
    <div style={{position: 'absolute', left: 560, top: 1060, fontFamily: DISPLAY, fontSize: 110, color: CREAM, background: INK, padding: '0 26px', transform: 'rotate(4deg)', border: `6px solid ${GOLD}`}}>1 FOOT HOLE</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>ESCAPED #5 · TED BUNDY</span>
    </div>
  </AbsoluteFill>
);

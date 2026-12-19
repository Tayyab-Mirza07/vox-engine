import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, p} from '../lib';
import {BigNum, Card, Chip, edge, enter, Exhibit, F, Halftone, Head, HI, INK, OVER, Paper, RED, Specks, Stamp, Title} from '../dossier/kit';

export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'apollo13/photos/';
const CR = {
  launch: 'Apollo 13 lifts off, 11 April 1970 · NASA · public domain',
  crew: 'Lovell, Swigert and Haise · NASA · public domain',
  original: 'The original crew: Lovell, Mattingly, Haise · NASA · public domain',
  mailbox: 'Mission Control with the "mailbox" adapter, April 1970 · NASA · public domain',
  control: 'Mission Control after splashdown, 17 April 1970 · NASA · public domain',
};
const PAPER_T = '#f2e6cc';
const NIGHT_DOTS = '#24305a';
const METAL = '#c4ccd6';
const METAL2 = '#d9dde3';
const GOLD = '#c9a85a';
const GM = 80;

/* ---------- drawn props ---------- */

/** Night sky stars. */
const Stars: React.FC<{n?: number}> = ({n = 60}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, k) => {
        const x = (k * 377) % 1080;
        const y = 120 + ((k * 613) % 1300);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin((frame + k * 13) / 20));
        return <circle key={k} cx={x} cy={y} r={k % 5 ? 2.5 : 4} fill={PAPER_T} opacity={tw} />;
      })}
    </svg>
  );
};

/**
 * Apollo stack, side view: lunar module (left) docked to the command module cone, service module, engine bell.
 * `blast` flashes bay 4, `vent` sprays oxygen into space, `lm` lights the lander, `dark` greys the command module.
 */
const Craft: React.FC<{x: number; y: number; s?: number; at?: number; blast?: number; vent?: number; lm?: number; dark?: number; panel?: number}> = ({x, y, s = 1, at = 0, blast = 0, vent = 0, lm = 0, dark = 0, panel = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const drift = Math.sin(frame / 40) * 6;
  const cm = dark > 0 ? '#6c7380' : METAL2;
  return (
    <svg width={900 * s} height={420 * s} viewBox="0 0 900 420" style={{position: 'absolute', left: x - 450 * s, top: y - 210 * s + drift, transform: `scale(${e.s}) rotate(${Math.sin(frame / 60) * 1.2}deg)`, overflow: 'visible'}}>
      {/* vented oxygen */}
      {vent > 0
        ? Array.from({length: 26}, (_, k) => {
            const t = ((frame * 1.3 + k * 9) % 60) / 60;
            const a = -1.9 + (k % 7) * 0.22;
            const r = 30 + t * 320 * vent;
            return <circle key={k} cx={560 + Math.cos(a) * r} cy={110 + Math.sin(a) * r} r={6 + t * 18} fill="#e8f0f8" opacity={(1 - t) * 0.85} stroke={INK} strokeWidth={2} />;
          })
        : null}
      {/* lunar module */}
      <g>
        {lm > 0 ? <rect x={30} y={60} width={240} height={300} rx={30} fill={HI} opacity={0.35 * lm} /> : null}
        <path d="M70 140 L20 70 M70 280 L20 350 M120 140 L110 60 M120 280 L110 360" stroke={INK} strokeWidth={7} />
        <rect x={60} y={130} width={140} height={160} fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M200 140 L262 150 L272 210 L262 270 L200 280 Z" fill="#b9bec6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={214} y={190} width={26} height={26} fill={lm > 0 ? HI : '#55595f'} stroke={INK} strokeWidth={4} />
      </g>
      {/* command module */}
      <path d="M272 195 L282 195 L400 110 L400 310 L282 225 L272 225 Z" fill={cm} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={330} y={190} width={22} height={22} fill={dark > 0 ? '#3a3f48' : '#8fb3d6'} stroke={INK} strokeWidth={4} />
      {/* service module */}
      <rect x={400} y={110} width={300} height={200} fill={METAL} stroke={INK} strokeWidth={7} />
      {[460, 640].map((xx) => <line key={xx} x1={xx} y1={110} x2={xx} y2={310} stroke={INK} strokeWidth={4} opacity={0.6} />)}
      <g transform={`translate(${panel * 120} ${-panel * 260}) rotate(${panel * -60} 550 110)`}>
        <rect x={480} y={110} width={140} height={200} fill={panel > 0 ? '#aeb6c2' : METAL} stroke={INK} strokeWidth={panel > 0 ? 6 : 0} />
      </g>
      {panel > 0 ? (
        <g>
          <rect x={480} y={110} width={140} height={200} fill="#2b2e36" stroke={INK} strokeWidth={6} />
          <circle cx={520} cy={170} r={22} fill="#55595f" stroke={INK} strokeWidth={4} />
          <circle cx={580} cy={250} r={22} fill="#55595f" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <path d="M700 150 L790 120 L790 300 L700 270 Z" fill="#55595f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* blast */}
      {blast > 0 ? (
        <g opacity={blast}>
          {Array.from({length: 12}, (_, k) => (
            <path key={k} d={`M550 210 L${550 + Math.cos((k * Math.PI) / 6) * 210 * blast} ${210 + Math.sin((k * Math.PI) / 6) * 210 * blast}`} stroke={k % 2 ? HI : RED} strokeWidth={22} strokeLinecap="round" />
          ))}
          <circle cx={550} cy={210} r={90 * blast} fill={HI} stroke={INK} strokeWidth={6} />
        </g>
      ) : null}
    </svg>
  );
};

/** Round tank gauge with a needle (0–1). */
const Gauge: React.FC<{x: number; y: number; v: number; label: string; at: number; alarm?: boolean}> = ({x, y, v, label, at, alarm = false}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const a = (-210 + v * 240) * (Math.PI / 180);
  return (
    <div style={{position: 'absolute', left: x - 190, top: y - 190, width: 380, transform: `scale(${e.s})`}}>
      <svg width={380} height={330} viewBox="0 0 380 330">
        <circle cx={190} cy={190} r={150} fill="#fffaf0" stroke={INK} strokeWidth={10} />
        <path d={`M${190 + Math.cos((-210 * Math.PI) / 180) * 120} ${190 + Math.sin((-210 * Math.PI) / 180) * 120} A120 120 0 0 1 ${190 + Math.cos((-150 * Math.PI) / 180) * 120} ${190 + Math.sin((-150 * Math.PI) / 180) * 120}`} stroke={RED} strokeWidth={18} fill="none" />
        {Array.from({length: 9}, (_, k) => {
          const t = ((-210 + k * 30) * Math.PI) / 180;
          return <line key={k} x1={190 + Math.cos(t) * 130} y1={190 + Math.sin(t) * 130} x2={190 + Math.cos(t) * 108} y2={190 + Math.sin(t) * 108} stroke={INK} strokeWidth={6} />;
        })}
        <text x={190} y={120} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} fill={INK}>O₂</text>
        <line x1={190} y1={190} x2={190 + Math.cos(a) * 110} y2={190 + Math.sin(a) * 110} stroke={alarm ? RED : INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={190} cy={190} r={16} fill={INK} />
      </svg>
      <div style={{textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: alarm ? RED : INK, marginTop: -10}}>{label}</div>
    </div>
  );
};

/** Thermometer, `t` 0–1 = mercury level. */
const Thermo: React.FC<{x: number; y: number; t: number; at: number}> = ({x, y, t, at}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const h = 40 + t * 380;
  return (
    <svg width={200} height={600} viewBox="0 0 200 600" style={{position: 'absolute', left: x - 100, top: y, transform: `scale(${e.s})`}}>
      <rect x={70} y={20} width={60} height={470} rx={30} fill="#fffaf0" stroke={INK} strokeWidth={8} />
      <rect x={86} y={480 - h} width={28} height={h + 20} fill={OVER} />
      <circle cx={100} cy={520} r={62} fill={OVER} stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={130} y1={80 + k * 70} x2={160} y2={80 + k * 70} stroke={INK} strokeWidth={6} />)}
    </svg>
  );
};

/** Square filter cartridge vs round socket. */
const SquareRound: React.FC<{at: number; round: number; fit?: number}> = ({at, round, fit = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const r = enter(frame, round);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${300 + fit * 180} 960) scale(${e.s})`}>
        <rect x={-150} y={-150} width={300} height={300} fill={METAL} stroke={INK} strokeWidth={10} />
        {Array.from({length: 5}, (_, k) => <line key={k} x1={-110 + k * 55} y1={-120} x2={-110 + k * 55} y2={120} stroke={INK} strokeWidth={5} opacity={0.5} />)}
        <text x={0} y={215} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={34} letterSpacing={3} fill={INK}>COMMAND MODULE</text>
      </g>
      {r.on ? (
        <g transform={`translate(790 960) scale(${r.s})`}>
          <circle cx={0} cy={0} r={150} fill="#fffaf0" stroke={INK} strokeWidth={10} />
          <circle cx={0} cy={0} r={110} fill="#2b2e36" stroke={INK} strokeWidth={6} />
          <text x={0} y={215} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={34} letterSpacing={3} fill={INK}>LUNAR MODULE</text>
        </g>
      ) : null}
      {r.on && fit === 0 ? <text x={545} y={995} textAnchor="middle" fontFamily={F.head} fontSize={130} fill={RED}>≠</text> : null}
    </svg>
  );
};

/** Earth–Moon free-return loop. `go` 0–1 moves the ship along the path. */
const LOOP: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const E: [number, number] = [210, 990];
  const M: [number, number] = [830, 960];
  for (let k = 0; k <= 30; k++) {
    const t = k / 30;
    pts.push([E[0] + 60 + (M[0] - E[0] - 60) * t, E[1] - 30 - Math.sin(t * Math.PI) * 150 + (M[1] - 110 - E[1] + 30) * t * t]);
  }
  for (let k = 1; k <= 24; k++) {
    const a = -Math.PI / 2 + (k / 24) * Math.PI;
    pts.push([M[0] + Math.cos(a) * 130, M[1] + Math.sin(a) * 130]);
  }
  for (let k = 1; k <= 30; k++) {
    const t = k / 30;
    pts.push([M[0] - (M[0] - E[0] - 60) * t, M[1] + 130 + Math.sin(t * Math.PI) * 150 - (M[1] + 130 - E[1] - 30) * t * t]);
  }
  return pts;
})();
const Loop: React.FC<{at: number; go: number; far?: number}> = ({at, go, far = 0}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  const n = Math.max(1, Math.round(go * (LOOP.length - 1)));
  const done = LOOP.slice(0, n + 1);
  const [sx, sy] = LOOP[n];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateY(${e.y}px)`}}>
      <polyline points={LOOP.map((q) => q.join(',')).join(' ')} fill="none" stroke={PAPER_T} strokeWidth={5} strokeDasharray="10 14" opacity={0.5} />
      <polyline points={done.map((q) => q.join(',')).join(' ')} fill="none" stroke={HI} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={210} cy={990} r={95} fill="#3b6fb6" stroke={INK} strokeWidth={8} />
      <path d="M150 950 Q190 920 230 960 Q250 1000 210 1030 Q170 1040 160 1000 Z" fill="#5f9a5a" stroke={INK} strokeWidth={4} />
      <text x={210} y={1130} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} letterSpacing={3} fill={PAPER_T}>EARTH</text>
      <circle cx={830} cy={960} r={62} fill="#b9bec6" stroke={INK} strokeWidth={8} />
      <circle cx={812} cy={945} r={12} fill="#8d939c" />
      <circle cx={850} cy={980} r={9} fill="#8d939c" />
      <text x={830} y={1155} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={30} letterSpacing={3} fill={PAPER_T}>MOON</text>
      {far > 0 ? <circle cx={960} cy={960} r={30 + 16 * Math.sin(frame / 5)} fill="none" stroke={RED} strokeWidth={6} opacity={far} /> : null}
      <circle cx={sx} cy={sy} r={16} fill={HI} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

/** Big digital timer. */
const Timer: React.FC<{text: string; at: number; y?: number; color?: string}> = ({text, at, y = 700, color = HI}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: GM, width: 920, top: y, transform: `scale(${e.s})`, background: '#11162a', border: `8px solid ${INK}`, borderRadius: 24, boxShadow: `12px 12px 0 ${OVER}`, padding: '20px 0 30px', textAlign: 'center'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: PAPER_T, opacity: 0.75}}>RADIO BLACKOUT</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 210, lineHeight: 1, color}}>{text}</div>
    </div>
  );
};

/** Typed card with dark header. */
const MsgCard: React.FC<{head: string; text: string; at: number; y?: number; size?: number; cps?: number}> = ({head, text, at, y = 640, size = 64, cps = 1.1}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.min(text.length, Math.floor((frame - at - 3) * cps));
  return (
    <Card x={GM} y={y} w={920} at={at} bg="#fffaf0" pad={0}>
      <div style={{background: INK, color: PAPER_T, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '12px 22px'}}>{head}</div>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: INK, padding: '24px 30px 30px', minHeight: size * 2.4, whiteSpace: 'pre-wrap'}}>{text.slice(0, Math.max(0, n))}{n < text.length && Math.floor(frame / 8) % 2 ? '▌' : ''}</div>
    </Card>
  );
};

/** Icon tile used for the "what was in the box" list. */
const Item: React.FC<{x: number; y: number; at: number; label: string; children: React.ReactNode}> = ({x, y, at, label, children}) => {
  const frame = useCurrentFrame();
  const e = enter(frame, at);
  if (!e.on) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 420, height: 300, transform: `translateY(${e.y}px) scale(${e.s})`, background: '#fffaf0', border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${OVER}`}}>
      <svg width={420} height={210} viewBox="0 0 420 210">{children}</svg>
      <div style={{textAlign: 'center', fontFamily: F.head, fontSize: 56, color: INK, lineHeight: 1}}>{label}</div>
    </div>
  );
};

/* ---------- scenes ---------- */

// 0 — HOOK (cold open): explosion 200,000 miles out · three men · oxygen pouring into space
export const Hook: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ex = cue.w('explosion');
  const po = cue.w('pouring');
  return (
    <AbsoluteFill>
      <Paper night />
      <Stars />
      <Halftone field={edge(200, 0.45)} color={NIGHT_DOTS} blend={false} />
      <Head text="EXPLOSION" at={0} x={GM} y={290} size={170} color={PAPER_T} shadow="none" />
      <Craft x={540} y={880} s={1.05} at={0} blast={Math.max(0, 1 - Math.abs(frame - ex - 8) / 18)} vent={p(frame, ex + 10, 30)} panel={p(frame, ex + 4, 16)} />
      {frame >= cue.w('200,000') ? <Chip x={GM} y={1140} at={cue.w('200,000')} size={40} bg={RED}>200,000 MILES FROM EARTH</Chip> : null}
      {frame >= cue.w('Three') ? <Chip x={GM} y={1220} at={cue.w('Three')} size={38} bg={INK}>3 MEN · BOUND FOR THE MOON</Chip> : null}
      {frame >= po ? <Stamp text="oxygen leaking" at={po} x={760} y={1300} rot={-6} size={56} /> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 1 — master loop: how do you bring them home? · how did a disaster set a 56-year record?
export const TitleCard: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const rec = cue.w('record');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="APOLLO 13 · APRIL 1970" text="Survived" at={2} size={170} color={RED} shadow="none" />
      <Card x={GM} y={640} w={920} at={4} bg="#fffaf0" pad={40}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: RED}}>THE QUESTIONS</div>
        <div style={{fontFamily: F.head, fontSize: 84, color: INK, lineHeight: 1.04, marginTop: 14}}>HOW DO YOU BRING 3 MEN HOME IN A BROKEN SHIP?</div>
        {frame >= rec ? <div style={{fontFamily: F.head, fontSize: 84, color: RED, lineHeight: 1.04, marginTop: 18, opacity: p(frame, rec, 8)}}>HOW DID IT SET A RECORD FOR 56 YEARS?</div> : null}
      </Card>
      <Specks />
    </AbsoluteFill>
  );
};

// 2 — April 1970, NASA's third Moon landing · the crew · Swigert wasn't supposed to be there
export const Crew: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cr = cue.w('crew');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < cr ? '11 APRIL 1970 · FLORIDA' : 'LOVELL · SWIGERT · HAISE'} text={frame < cr ? 'Apollo 13' : 'The crew'} at={frame < cr ? 2 : cr} size={150} color={frame < cr ? INK : RED} />
      {frame < cr ? (
        <>
          <Exhibit src={`${PH}launch.jpg`} label="LAUNCH · KENNEDY SPACE CENTER" credit={CR.launch} at={4} x={GM} y={600} w={920} h={560} rot={0} pos="50% 40%" />
          {frame >= cue.w('third') ? <Chip x={GM + 20} y={1250} at={cue.w('third')} size={38} bg={RED}>NASA'S 3RD MOON LANDING</Chip> : null}
        </>
      ) : (
        <>
          <Exhibit src={`${PH}crew.jpg`} label="APOLLO 13 CREW" credit={CR.crew} at={cr} x={GM} y={600} w={920} h={560} rot={0} pos="50% 62%" />
          {frame >= cue.w('supposed') ? <Chip x={GM + 20} y={1250} at={cue.w('supposed')} size={36} bg={RED}>SWIGERT · A LAST-MINUTE SWAP</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 3 — Ken Mattingly exposed to German measles · Swigert took his seat · never got sick · remember him
export const Mattingly: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nv = cue.w('never');
  const rm = cue.w('Remember');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="DAYS BEFORE LAUNCH" text={frame < rm ? 'Ken Mattingly' : 'Remember him'} at={frame < rm ? 2 : rm} size={150} color={frame < rm ? INK : RED} />
      <Exhibit src={`${PH}original.jpg`} label="THE ORIGINAL CREW · MATTINGLY CENTER" credit={CR.original} at={4} x={GM} y={600} w={920} h={520} rot={0} pos="50% 30%" />
      {frame >= cue.w('measles') && frame < nv ? <Chip x={GM} y={1200} at={cue.w('measles')} size={36} bg={INK}>EXPOSED TO GERMAN MEASLES</Chip> : null}
      {frame >= nv ? <Stamp text="never got sick" at={nv} x={540} y={1250} rot={-5} size={70} /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 4 — 56 hours in: stir the oxygen tanks · switch · the ship shook
export const Stir: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sw = cue.w('switch');
  const sh = cue.w('shook');
  return (
    <AbsoluteFill>
      <Paper night />
      <Stars n={40} />
      <Head text={frame < sh ? 'A ROUTINE JOB' : 'BANG'} at={frame < sh ? 0 : sh} x={GM} y={290} size={frame < sh ? 140 : 190} color={frame < sh ? PAPER_T : HI} shadow="none" />
      {frame >= cue.w('Fifty') ? <Chip x={GM} y={500} at={cue.w('Fifty')} size={36} bg={RED}>13 APRIL · 55 H 54 MIN INTO THE FLIGHT</Chip> : null}
      <Craft x={540} y={900} s={1.0} at={2} blast={Math.max(0, 1 - Math.abs(frame - sh - 6) / 16)} panel={p(frame, sh + 2, 14)} vent={p(frame, sh + 8, 30)} />
      {frame >= cue.w('stir') && frame < sh ? <Chip x={GM} y={1160} at={cue.w('stir')} size={36} bg={INK}>"STIR THE OXYGEN TANKS"</Chip> : null}
      {frame >= sw && frame < sh ? <Chip x={GM} y={1240} at={sw} size={36} bg={OVER}>SWITCH: ON</Chip> : null}
      {frame >= sh ? <Chip x={GM} y={1200} at={sh + 4} size={36} bg={RED}>OXYGEN TANK 2 EXPLODES</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 5 — "Houston, we've had a problem" · one tank gone, the other draining · why does it matter?
export const Problem: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const gn = cue.w('gone');
  const why = cue.w('Why');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="APOLLO 13 → MISSION CONTROL" text={frame < why ? 'The call' : 'Why it mattered'} at={frame < why ? 2 : why} size={150} color={frame < why ? INK : RED} />
      {frame < gn ? (
        <MsgCard head="RADIO · 13 APRIL 1970" text={'"HOUSTON,\nWE\'VE HAD A\nPROBLEM."'} at={cue.w('Houston')} y={640} size={84} cps={1.3} />
      ) : (
        <>
          <Gauge x={300} y={850} v={0} label="TANK 2 · GONE" at={gn} alarm />
          <Gauge x={780} y={850} v={Math.max(0.05, 0.7 - p(frame, cue.w('draining'), 80) * 0.6)} label="TANK 1 · LEAKING" at={cue.w('other')} alarm={frame >= cue.w('draining')} />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 6 — oxygen also made power and water · the ride home was dying · where could they survive?
export const Dying: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const dy = cue.w('dying');
  const wh = cue.w('where');
  const row = (label: string, at: number, y: number, bg: string) =>
    frame >= at ? (
      <div style={{position: 'absolute', left: GM, top: y, width: 920, display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${enter(frame, at).s})`, transformOrigin: '0 50%'}}>
        <div style={{fontFamily: F.head, fontSize: 96, color: INK}}>O₂</div>
        <div style={{fontFamily: F.head, fontSize: 96, color: RED}}>→</div>
        <div style={{fontFamily: F.head, fontSize: 96, color: '#fffaf0', background: bg, border: `7px solid ${INK}`, padding: '0 28px', boxShadow: `8px 8px 0 ${OVER}`}}>{label}</div>
      </div>
    ) : null;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="COMMAND MODULE ODYSSEY" text={frame < wh ? 'Running out' : 'Where now?'} at={frame < wh ? 2 : wh} size={150} color={frame < wh ? INK : RED} />
      {row('BREATHING AIR', 4, 650, OVER)}
      {row('POWER', cue.w('power'), 820, INK)}
      {row('WATER', cue.w('water'), 990, INK)}
      {frame >= dy ? <Stamp text="dying" at={dy} x={760} y={1230} rot={-7} size={96} sub="THEIR ONLY RIDE HOME" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 7 — the lunar lander Aquarius becomes a lifeboat · built for two men, two days
export const Lifeboat: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const bu = cue.w('built');
  return (
    <AbsoluteFill>
      <Paper night />
      <Stars n={40} />
      <Head text={frame < bu ? 'AQUARIUS' : '2 MEN · 2 DAYS'} at={frame < bu ? 0 : bu} x={GM} y={290} size={150} color={frame < bu ? HI : PAPER_T} shadow="none" />
      <Craft x={540} y={880} s={1.0} at={2} lm={p(frame, cue.w('Aquarius'), 12)} dark={1} panel={1} />
      {frame >= cue.w('lifeboat') ? <Chip x={GM} y={1140} at={cue.w('lifeboat')} size={38} bg={RED}>THE LUNAR LANDER = A LIFEBOAT</Chip> : null}
      {frame >= bu ? <Chip x={GM} y={1220} at={bu} size={36} bg={INK}>BUILT FOR 2 MEN FOR ~2 DAYS</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 8 — they needed four days · shut everything down · near freezing · a new killer
export const Cold: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const ki = cue.w('killer');
  const fr = cue.w('freezing');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="3 MEN · ~4 DAYS TO EARTH" text={frame < ki ? 'Power down' : 'A new killer'} at={frame < ki ? 2 : ki} size={150} color={frame < ki ? INK : RED} />
      {frame < cue.w('shut') ? (
        <BigNum text="4 DAYS" id="n4" x={540} y={1050} size={300} at={4} />
      ) : (
        <>
          <Thermo x={300} y={640} t={1 - p(frame, cue.w('cabin'), 60) * 0.8} at={cue.w('shut')} />
          {frame >= cue.w('shut') ? <Chip x={480} y={760} at={cue.w('shut')} size={32} bg={INK}>HEATERS · LIGHTS: OFF</Chip> : null}
          {frame >= fr ? <Chip x={480} y={860} at={fr} size={40} bg={OVER}>CABIN ≈ 3 °C / 38 °F</Chip> : null}
          {frame >= fr ? <Chip x={480} y={950} at={fr + 6} size={34} bg={RED}>WATER RATIONED</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 9 — carbon dioxide · filters running out · spares were square, the lander's holes round
export const SquarePeg: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sq = cue.w('square');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="THE AIR FILTERS" text="Carbon dioxide" at={2} size={140} color={RED} />
      {frame < sq ? (
        <>
          <BigNum text="CO₂" id="nco2" x={540} y={1060} size={360} at={4} />
          {frame >= cue.w('filters') ? <Chip x={GM} y={1180} at={cue.w('filters')} size={36} bg={INK}>LANDER FILTERS SATURATING</Chip> : null}
        </>
      ) : (
        <SquareRound at={sq} round={cue.w('round')} />
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 10 — engineers emptied a box: bags, cardboard, hose, duct tape · square peg, round hole?
export const TheBox: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const cd = cue.w('Could');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="HOUSTON · ONLY WHAT'S ON BOARD" text={frame < cd ? 'The box' : 'Will it fit?'} at={frame < cd ? 2 : cd} size={150} color={frame < cd ? INK : RED} />
      <Item x={GM} y={640} at={cue.w('plastic')} label="PLASTIC BAGS">
        <path d="M150 40 L270 40 L290 190 L130 190 Z" fill="#e8f0f8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </Item>
      <Item x={580} y={640} at={cue.w('cardboard')} label="CARDBOARD">
        <rect x={120} y={50} width={180} height={140} fill="#c99a5a" stroke={INK} strokeWidth={7} />
      </Item>
      <Item x={GM} y={980} at={cue.w('hose')} label="A HOSE">
        <path d="M80 160 Q140 20 210 110 Q280 200 340 60" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M80 160 Q140 20 210 110 Q280 200 340 60" fill="none" stroke={METAL} strokeWidth={18} strokeLinecap="round" />
      </Item>
      <Item x={580} y={980} at={cue.w('duct')} label="DUCT TAPE">
        <circle cx={210} cy={110} r={80} fill="#9aa1ab" stroke={INK} strokeWidth={7} />
        <circle cx={210} cy={110} r={36} fill="#fffaf0" stroke={INK} strokeWidth={6} />
      </Item>
      <Specks />
    </AbsoluteFill>
  );
};

// 11 — it could: the "mailbox" read over the radio · CO₂ falls · how do you get home from the Moon?
export const Mailbox: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const fl = cue.w('fell');
  const bt = cue.w('But');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < bt ? 'BUILT FROM RADIO INSTRUCTIONS' : 'NEXT PROBLEM'} text={frame < bt ? 'The "mailbox"' : 'The way home'} at={frame < bt ? 2 : bt} size={140} color={frame < bt ? INK : RED} />
      <Exhibit src={`${PH}mailbox.jpg`} label="MISSION CONTROL · THE ADAPTER" credit={CR.mailbox} at={4} x={GM} y={600} w={920} h={560} rot={0} pos="70% 50%" />
      {frame >= cue.w('radio') && frame < fl ? <Chip x={GM + 20} y={1250} at={cue.w('radio')} size={36} bg={INK}>READ OVER THE RADIO, STEP BY STEP</Chip> : null}
      {frame >= fl ? <Stamp text="co₂ falling" at={fl} x={540} y={1260} rot={-5} size={70} color="#2f7d4f" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 12 — no turning around · slingshot round the Moon · farther from Earth than any humans
export const Slingshot: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const sl = cue.w('swung');
  const fa = cue.w('farther');
  return (
    <AbsoluteFill>
      <Paper night />
      <Stars n={50} />
      <Head text={frame < fa ? 'AROUND THE MOON' : 'FARTHEST EVER'} at={frame < fa ? 0 : fa} x={GM} y={290} size={140} color={frame < fa ? PAPER_T : HI} shadow="none" />
      <Loop at={2} go={0.1 + p(frame, sl, Math.max(30, fa - sl)) * 0.45} far={p(frame, fa, 10)} />
      {frame < sl ? <Chip x={GM} y={560} at={2} size={36} bg={RED}>NO U-TURN IN SPACE</Chip> : <Chip x={GM} y={560} at={sl} size={36} bg={INK}>FREE RETURN · THE MOON'S GRAVITY</Chip>}
      {frame >= fa ? <Chip x={GM} y={1240} at={fa} size={36} bg={RED}>NO HUMANS HAD EVER BEEN THIS FAR</Chip> : null}
      <Specks night />
    </AbsoluteFill>
  );
};

// 13 — command module dead for days · never restarted in space · who would work it out?
export const DeadCM: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const wh = cue.w('Who');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="ODYSSEY · POWERED DOWN" text={frame < wh ? 'Cold and dead' : 'Who knows how?'} at={frame < wh ? 2 : wh} size={150} color={frame < wh ? INK : RED} />
      <Craft x={540} y={900} s={1.0} at={2} dark={1} panel={1} />
      {frame >= cue.w('dead') ? <Chip x={GM} y={1110} at={cue.w('dead')} size={36} bg={INK}>NEEDED FOR RE-ENTRY · HEAT SHIELD</Chip> : null}
      {frame >= cue.w('restarted') ? <Stamp text="never done" at={cue.w('restarted')} x={780} y={1280} rot={-6} size={64} sub="RESTART IN SPACE" /> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 14 — engineers wrote the steps · remember Mattingly? he tested them in the simulator (loop closed)
export const Simulator: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const rm = cue.w('remember');
  const si = cue.w('simulator');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker={frame < rm ? 'THE RESTART CHECKLIST' : 'REMEMBER HIM?'} text={frame < rm ? 'Engineers write' : 'Ken Mattingly'} at={frame < rm ? 2 : rm} size={150} color={frame < rm ? INK : RED} />
      {frame < rm ? (
        <MsgCard head="POWER-UP PROCEDURE · DRAFT" text={'1. MAIN BUS A … ON\n2. GUIDANCE … ON\n3. HEATERS … ON'} at={4} y={640} size={60} cps={1.4} />
      ) : (
        <>
          <Exhibit src={`${PH}original.jpg`} label="THE MAN WHO GOT BUMPED" credit={CR.original} at={rm} x={GM} y={600} w={920} h={520} rot={0} pos="50% 30%" />
          {frame >= si ? <Chip x={GM} y={1200} at={si} size={36} bg={RED}>IN THE SIMULATOR · AGAIN AND AGAIN</Chip> : null}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 15 — 17 April re-entry · blackout usually 4 min · 4, 5, 6 … "Okay, Joe" · all three alive
export const Blackout: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const f4 = cue.w('Four', 1);
  const f5 = cue.w('five');
  const f6 = cue.w('six');
  const ok = cue.w('Okay');
  const al = cue.w('alive');
  const secs = frame < f4 ? Math.min(239, Math.floor(((frame - cue.w('blackout')) / Math.max(1, f4 - cue.w('blackout'))) * 240)) : frame < f5 ? 240 + Math.floor(((frame - f4) / (f5 - f4)) * 60) : frame < f6 ? 300 + Math.floor(((frame - f5) / (f6 - f5)) * 60) : 360;
  const mm = Math.floor(Math.max(0, secs) / 60);
  const ss = String(Math.max(0, secs) % 60).padStart(2, '0');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="17 APRIL 1970 · RE-ENTRY" text={frame < ok ? 'Silence' : frame < al ? '"Okay, Joe."' : 'All three alive'} at={frame < ok ? 2 : frame < al ? ok : al} size={150} color={frame < ok ? INK : RED} />
      {frame < al ? (
        <>
          {frame >= cue.w('blackout') ? <Timer text={`${mm}:${ss}`} at={cue.w('blackout')} y={640} color={frame >= f4 && frame < ok ? RED : HI} /> : null}
          {frame >= cue.w('usually') && frame < f4 ? <Chip x={GM} y={1040} at={cue.w('usually')} size={36} bg={INK}>NORMAL BLACKOUT: ~4 MINUTES</Chip> : null}
          {frame >= f4 && frame < ok ? <Chip x={GM} y={1040} at={f4} size={36} bg={RED}>STILL NO SIGNAL…</Chip> : null}
          {frame >= ok ? <Chip x={GM} y={1040} at={ok} size={40} bg="#2f7d4f">SIGNAL: SWIGERT ANSWERS</Chip> : null}
        </>
      ) : (
        <>
          <Exhibit src={`${PH}control.jpg`} label="MISSION CONTROL · SPLASHDOWN" credit={CR.control} at={al} x={GM} y={600} w={920} h={560} rot={0} />
          <Stamp text="3 of 3" at={al + 8} x={800} y={1265} rot={-5} size={64} color="#2f7d4f" />
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 16 — legend vs truth: "Failure is not an option" was never said · written for the 1995 movie
export const Legend: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const nv = cue.w('never');
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="LEGEND VS TRUTH" text="The famous line" at={2} size={150} />
      {frame >= cue.w('Failure') - 10 ? (
        <Card x={GM + 30} y={640} w={860} at={cue.w('Failure') - 10} bg="#f7f0dc" pad={40}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: INK, opacity: 0.6, textAlign: 'center'}}>— AS QUOTED TODAY —</div>
          <div style={{fontFamily: F.head, fontSize: 110, color: INK, lineHeight: 1.04, textAlign: 'center', marginTop: 16}}>"FAILURE IS NOT AN OPTION."</div>
        </Card>
      ) : null}
      {frame >= nv ? <Stamp text="never said" at={nv} x={540} y={1150} rot={-8} size={110} sub="IN 1970" /> : null}
      {frame >= cue.w('1995') ? <Chip x={GM + 120} y={1290} at={cue.w('1995')} size={36} bg={INK}>WRITTEN FOR THE 1995 FILM</Chip> : null}
      <Specks />
    </AbsoluteFill>
  );
};

// 17 — master loop payoff: 248,655 miles, set by accident · stood 56 years · Artemis II, April 2026
export const Record: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const it = cue.w('stood');
  const ar = cue.w('Artemis');
  const bar = (label: string, sub: string, val: number, at: number, y: number, color: string) =>
    frame >= at ? (
      <div style={{position: 'absolute', left: GM, top: y, width: 920}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: INK}}>{label}</div>
        <div style={{height: 90, width: 920 * (val / 253000) * p(frame, at, 24), background: color, border: `7px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`, marginTop: 10}} />
        <div style={{fontFamily: F.head, fontSize: 64, color: INK, marginTop: 8}}>{sub}</div>
      </div>
    ) : null;
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SET BY ACCIDENT · 14 APRIL 1970" text={frame < it ? 'The record' : frame < ar ? 'Unbeaten' : 'Broken · 2026'} at={frame < it ? 2 : frame < ar ? it : ar} size={150} color={frame < it ? INK : RED} />
      {frame < it ? (
        <>
          <BigNum text="248,655" id="nrec" x={540} y={1020} size={230} at={cue.w('248')} />
          <Chip x={300} y={1160} at={cue.w('miles')} size={40} bg={INK}>MILES FROM EARTH</Chip>
        </>
      ) : (
        <>
          {bar('APOLLO 13 · 1970', '248,655 MI', 248655, it, 660, HI)}
          {frame < ar ? <Chip x={GM} y={1010} at={cue.w('56')} size={40} bg={RED}>STOOD FOR 56 YEARS</Chip> : null}
          {bar('ARTEMIS II · APRIL 2026', '≈252,760 MI', 252760, ar, 960, RED)}
        </>
      )}
      <Specks />
    </AbsoluteFill>
  );
};

// 18 — CTA: a broken ship, a crew that refused to quit · 28 men survive the Antarctic ice · follow
export const Ending: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const w = cue.w('Watch');
  const fol = cue.w('follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Paper />
      <Title kicker="SURVIVED #1 · ANTARCTICA 1915" text="Refused to quit" align="center" size={120} />
      {frame >= cue.w('28') ? <Chip x={340} y={560} at={cue.w('28')} size={36} bg={RED}>28 MEN · NO SHIP</Chip> : null}
      {frame >= w ? (
        <div style={{position: 'absolute', left: 390, top: 670, width: 300, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('apollo13/cta/shackleton.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · SURVIVED #1</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1225, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.sans, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
      <Specks />
    </AbsoluteFill>
  );
};

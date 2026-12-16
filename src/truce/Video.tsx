import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * WWI · THE TRUCE — the Christmas Truce of 1914. First full episode in the illustrated + POV style
 * (owner request 16 Dec 2026): full-frame AI illustrations with a slow camera, numbers pinned inside
 * the picture, real public-domain photos as framed prints, and "AI ILLUSTRATION" on every AI frame.
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pan?: [number, number];
  pos?: string;
  /** real photo shown as a framed print over a blurred illustration */
  photo?: {bg: string; credit: string; pos?: string; h?: number};
  /** newspaper-style headline card over a blurred illustration */
  paper?: {kicker: string; head: string};
};
const ai = (n: string) => `truce/ai/${n}.jpg`;
const ph = (n: string) => `truce/photos/${n}.jpg`;
const IWM = 'Imperial War Museums · public domain';

const SHOTS: Shot[] = [
  {src: ai('walk'), from: 0, zoom: [1.22, 1.04], pan: [0, 40]},
  {src: ai('rifles'), from: g(0, 'nobody') - 4, zoom: [1.04, 1.14]},
  {src: ai('aerial'), from: S(1), zoom: [1.12, 1.0], pan: [0, -30]},
  {src: ai('artillery'), from: g(1, 'why') - 4, zoom: [1.0, 1.12]},
  {src: ai('private'), from: S(2), zoom: [1.14, 1.02], pan: [0, 30]},
  {src: ai('aerial'), from: g(2, 'Five') - 4, zoom: [1.04, 1.16], pan: [0, 20]},
  {src: ai('aerial'), from: S(3), paper: {kicker: 'BRITAIN · AUGUST 1914', head: '“OVER BY CHRISTMAS”'}},
  {src: ph('pope'), from: g(3, 'Rome') - 4, photo: {bg: ai('generals'), credit: 'Pope Benedict XV · public domain', pos: '50% 20%'}},
  {src: ai('generals'), from: g(3, 'leaders') - 4, zoom: [1.05, 1.16]},
  {src: ai('private'), from: S(4), zoom: [1.3, 1.18], pan: [0, 80], pos: '50% 30%'},
  {src: ai('candles'), from: g(4, 'lights') - 4, zoom: [1.12, 1.0]},
  {src: ai('tree'), from: g(4, 'Little') - 4, zoom: [1.02, 1.14]},
  {src: ai('germans'), from: S(5), zoom: [1.12, 1.02]},
  {src: ai('british'), from: g(5, 'your') - 4, zoom: [1.02, 1.12]},
  {src: ai('ladder'), from: S(6), zoom: [1.0, 1.16], pan: [0, 60]},
  {src: ai('dawn'), from: S(7), zoom: [1.14, 1.02]},
  {src: ai('walk'), from: g(7, 'Remember') - 4, zoom: [1.04, 1.12]},
  {src: ai('crowd'), from: g(7, 'By') - 4, zoom: [1.12, 1.0], pan: [0, -20]},
  {src: ph('truce1'), from: S(8), photo: {bg: ai('crowd'), credit: 'British & German troops, Christmas 1914 · ' + IWM}},
  {src: ai('handshake'), from: g(8, 'shake') + 6, zoom: [1.0, 1.12]},
  {src: ai('swap'), from: g(8, 'swap') - 4, zoom: [1.1, 1.0]},
  {src: ai('barber'), from: g(8, 'barber') - 4, zoom: [1.02, 1.12]},
  {src: ai('burial'), from: S(9), zoom: [1.12, 1.02]},
  {src: ph('truce2'), from: g(9, 'then') - 4, photo: {bg: ai('burial'), credit: 'The Christmas Truce, 1914 · ' + IWM}},
  {src: ai('kickabout'), from: S(10), zoom: [1.0, 1.12]},
  {src: ph('iln'), from: g(10, 'letters') - 4, photo: {bg: ai('kickabout'), credit: 'Illustrated London News, Jan 1915 · public domain', h: 640}},
  {src: ai('kickabout'), from: S(11), zoom: [1.16, 1.05], pan: [0, -40]},
  {src: ai('crowd'), from: S(12), zoom: [1.0, 1.1]},
  {src: ai('rifles'), from: g(12, 'some') - 4, zoom: [1.12, 1.02], pos: '50% 60%'},
  {src: ai('generals'), from: S(13), zoom: [1.16, 1.04]},
  {src: ai('artillery'), from: S(14), zoom: [1.04, 1.16]},
  {src: ai('ruin'), from: S(15), zoom: [1.14, 1.0]},
  {src: ai('cemetery'), from: S(16), zoom: [1.0, 1.14], pan: [0, -30]},
  {src: ai('memory'), from: S(17), zoom: [1.14, 1.02]},
  {src: ai('candles'), from: g(17, 'Remember') - 4, zoom: [1.0, 1.1]},
  {src: ai('tree'), from: S(18), zoom: [1.0, 1.08]},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(18);

const Blurred: React.FC<{src: string}> = ({src}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.42)', transform: 'scale(1.1)'}} />
);

const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const len = shotEnd(i) - s.from + XF;
  const t = Math.min(1, frame / len);
  const ease = t * t * (3 - 2 * t);
  const zoom = s.zoom ?? [1.0, 1.06];
  const z = zoom[0] + (zoom[1] - zoom[0]) * ease;
  const pan = s.pan ?? [0, 0];
  const op = interpolate(frame, [0, XF], [i === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  if (s.photo) {
    const h = s.photo.h ?? 760;
    const e = enter(frame, 0, 14);
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.photo.bg} />
        <div style={{position: 'absolute', left: 90, top: 340 + (760 - h) / 2, width: 900, transform: `scale(${(0.96 + 0.04 * e.s) * (1 + 0.04 * ease)}) rotate(-1.5deg)`, background: '#fffaf0', padding: 18, paddingBottom: 64, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile(s.src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: s.photo.pos ?? '50% 50%', display: 'block', filter: 'sepia(0.25) contrast(1.05)'}} />
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 16, fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: INK, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden'}}>REAL PHOTO · {s.photo.credit}</div>
        </div>
      </AbsoluteFill>
    );
  }
  if (s.paper) {
    const e = enter(frame, 4, 14);
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.src} />
        <div style={{position: 'absolute', left: 80, right: 80, top: 560, transform: `rotate(-2deg) scale(${e.s})`, background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${OVER}`, padding: '30px 40px 44px', textAlign: 'center'}}>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: RED, borderBottom: `4px solid ${INK}`, paddingBottom: 14, marginBottom: 20}}>{s.paper.kicker}</div>
          <div style={{fontFamily: F.head, fontSize: 118, lineHeight: 1.02, color: INK}}>{s.paper.head}</div>
          <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: INK, opacity: 0.6, marginTop: 20}}>WHAT PEOPLE SAID IN 1914</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `translate(${pan[0] * ease}px, ${pan[1] * ease}px) scale(${z})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** A label pinned to something in the picture: a dot, a leader line and a tag. */
const Tag: React.FC<{at: number; until: number; x: number; y: number; dx?: number; dy?: number; text: string; bg?: string; fg?: string; size?: number}> = ({at, until, x, y, dx = 0, dy = -120, text, bg = PAPER_T, fg = INK, size = 44}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at);
  const line = Math.min(1, (frame - at) / 8);
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  const tx = x + dx;
  const ty = y + dy;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={12 + 4 * Math.sin(frame / 5)} fill="none" stroke={bg} strokeWidth={5} />
        <circle cx={x} cy={y} r={7} fill={bg} />
        <line x1={x} y1={y} x2={x + (tx - x) * line} y2={y + (ty - y) * line} stroke={bg} strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: `translate(-50%, ${dy > 0 ? '0' : '-100%'}) scale(${e.s})`, transformOrigin: dy > 0 ? '50% 0' : '50% 100%', whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 22px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>
    </div>
  );
};

/** A plain label with no pointer (for things that are the whole picture). */
const Label: React.FC<{at: number; until: number; y: number; text: string; bg?: string; fg?: string; size?: number; x?: number}> = ({at, until, y, text, bg = PAPER_T, fg = INK, size = 44, x = 540}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at);
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, opacity: out, transform: `translate(-50%, 0) scale(${e.s})`, whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 24px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>;
};

/** Big centred line over a picture (for the spoken questions). */
const Question: React.FC<{at: number; until: number; text: string; color?: string; y?: number; size?: number}> = ({at, until, text, color = PAPER_T, y = 330, size = 100}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const o = interpolate(frame, [at, at + 6, until - 6, until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: o, fontFamily: F.head, fontSize: size, lineHeight: 1.02, color, textShadow: '0 6px 24px rgba(0,0,0,0.9)', transform: `translateY(${(1 - o) * 20}px)`}}>{text}</div>;
};

/** Timed wrapper so kit stamps and numbers disappear again. */
const During: React.FC<{at: number; until: number; children: React.ReactNode}> = ({at, until, children}) => {
  const frame = useCurrentFrame();
  return frame >= at && frame < until ? <>{children}</> : null;
};

/** A small drawn map of the Western Front, pinned over the picture. */
const FrontMap: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const draw = Math.min(1, (frame - at) / 30);
  const pts: [number, number][] = [[250, 40], [232, 90], [210, 150], [190, 210], [200, 270], [168, 330], [120, 380], [60, 400]];
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return (
    <div style={{position: 'absolute', left: 600, top: 760, width: 420, transform: `rotate(2deg) scale(${e.s})`, transformOrigin: '50% 0', background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${OVER}`, padding: 14}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: RED, marginBottom: 6}}>WESTERN FRONT · DEC 1914</div>
      <svg width={388} height={430} viewBox="0 0 388 430">
        <path d="M0,20 C80,10 150,30 230,0 L388,0 L388,430 L0,430 Z" fill="#dfd2b2" />
        <text x={300} y={120} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK}>GERMANY</text>
        <text x={40} y={270} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK} opacity={0.7}>FRANCE</text>
        <text x={110} y={110} fontFamily="Inter" fontWeight={800} fontSize={18} fill={INK} opacity={0.7}>BELGIUM</text>
        <path d={d} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - draw)} />
        <circle cx={232} cy={90} r={12} fill={HI} stroke={INK} strokeWidth={4} opacity={draw} />
        <text x={250} y={84} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK} opacity={draw}>YPRES</text>
      </svg>
    </div>
  );
};

/** The typed order of December 1914. */
const OrderCard: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 320, transform: `rotate(-1.5deg) scale(${e.s})`, background: '#f6efdc', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '24px 34px'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: RED}}>ORDER · HIGH COMMAND</div>
      <div style={{fontFamily: F.head, fontSize: 70, lineHeight: 1.05, color: INK, marginTop: 10}}>NO FRIENDSHIP WITH THE ENEMY</div>
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || frame >= CTA_FROM) return null;
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>AI ILLUSTRATION</div>;
};

const Snowfall: React.FC = () => {
  const frame = useCurrentFrame();
  const flakes = Array.from({length: 46}, (_, k) => {
    const x = (k * 137.5) % 1080;
    const sp = 1.2 + ((k * 7) % 5) * 0.35;
    const y = ((k * 211 + frame * sp * 2) % 2000) - 40;
    const r = 2 + (k % 3);
    return <circle key={k} cx={x + 18 * Math.sin((frame + k * 20) / 30)} cy={y} r={r} fill="#fff" opacity={0.5} />;
  });
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{flakes}</svg>;
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = g(18, 'Watch');
  const fol = g(18, 'follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.55)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 4} until={w} text="ONE NIGHT OF PEACE" y={420} size={110} />
      {frame >= g(18, '1941') ? <Label at={g(18, '1941')} until={END} y={540} text="1941 · THE SURPRISE ATTACK" bg={RED} fg="#fff" size={40} /> : null}
      {frame >= w ? (
        <div style={{position: 'absolute', left: 320, top: 700, width: 440, transform: `rotate(-2deg) scale(${enter(frame, w).s})`, transformOrigin: '50% 100%'}}>
          <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
            <Img src={staticFile('truce/cta/pearlharbor.png')} style={{width: '100%', display: 'block'}} />
          </div>
          <div style={{position: 'absolute', left: -30, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · FINAL HOURS #11</div>
        </div>
      ) : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1250, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['THE TRUCE', 'THE TRUCE', 'THE FRONT', 'THE REFUSAL', 'CHRISTMAS EVE', 'THE SONG', 'THE CALL', 'CHRISTMAS DAY', 'THE SWAP', 'THE GRAVES', 'LEGEND VS TRUTH', 'LEGEND VS TRUTH', 'HOW BIG', 'THE ORDERS', 'CHRISTMAS 1915', 'NEVER AGAIN', '1914 → 1918', 'THE LAST MAN', 'NEXT FILE'];
const DATE = ['25 DEC 1914', '1914', 'DEC 1914', '7 DEC 1914', '24 DEC 1914', '24 DEC 1914', '24 DEC 1914', '25 DEC 1914', '25 DEC 1914', '25 DEC 1914', 'THE LEGEND', 'THE TRUTH', '25 DEC 1914', 'DEC 1914', '25 DEC 1915', '1916', '1915–1918', '2005', 'NEXT FILE'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="WWI · THE TRUCE" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'lk-wind', vol: 0.22, until: S(1)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'rifle'), file: 'hit', vol: 0.35},
  {at: g(0, 'nobody'), file: 'heartbeat', vol: 0.3, until: S(1)},
  {at: S(1), file: 'whoosh2', vol: 0.35},
  {at: g(1, 'why') - 4, file: 'lk-blast', vol: 0.35, shake: 6},
  {at: g(1, 'why'), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'lk-wind', vol: 0.18, until: S(3)},
  {at: g(2, '19', 1), file: 'pop', vol: 0.35},
  {at: g(2, 'hundred'), file: 'pop', vol: 0.35},
  {at: g(2, 'Five') - 4, file: 'whoosh', vol: 0.3},
  {at: g(2, 'dead'), file: 'hit', vol: 0.4, shake: 4},
  {at: S(3), file: 'type', vol: 0.25, until: S(3) + 30},
  {at: g(3, 'Rome') - 4, file: 'swipe', vol: 0.35},
  {at: g(3, 'leaders') - 4, file: 'whoosh2', vol: 0.3},
  {at: g(3, 'refuse'), file: 'lk-gavel', vol: 0.45, shake: 4},
  {at: S(4), file: 'lk-wind', vol: 0.22, until: g(4, 'trap')},
  {at: g(4, 'lights'), file: 'chime', vol: 0.3},
  {at: g(4, 'trap'), file: 'heartbeat', vol: 0.3, until: S(5)},
  {at: g(5, 'Stille'), file: 'chime', vol: 0.25},
  {at: g(5, 'your') - 4, file: 'swipe', vol: 0.3},
  {at: g(6, 'shoot'), file: 'hit', vol: 0.4, shake: 5},
  {at: g(6, 'Would'), file: 'heartbeat', vol: 0.3, until: S(7)},
  {at: S(7), file: 'lk-steps', vol: 0.3, until: g(7, 'Remember')},
  {at: g(7, 'Remember') - 4, file: 'swipe', vol: 0.35},
  {at: g(7, 'thousands'), file: 'impact', vol: 0.5, shake: 6},
  {at: S(8), file: 'swipe', vol: 0.3},
  {at: g(8, 'cigarettes'), file: 'pop', vol: 0.3},
  {at: g(8, 'chocolate'), file: 'pop', vol: 0.3},
  {at: g(8, 'buttons'), file: 'pop', vol: 0.3},
  {at: g(8, 'sausages'), file: 'pop', vol: 0.3},
  {at: g(8, 'harder'), file: 'hit', vol: 0.4, shake: 4},
  {at: S(9), file: 'lk-wind', vol: 0.18, until: g(9, 'then')},
  {at: g(9, 'then') - 4, file: 'whoosh2', vol: 0.3},
  {at: g(10, 'Legend'), file: 'hit', vol: 0.45, shake: 5},
  {at: g(10, 'truth'), file: 'impact', vol: 0.45, shake: 5},
  {at: g(10, 'letters') - 4, file: 'swipe', vol: 0.3},
  {at: g(11, 'never'), file: 'lk-gavel', vol: 0.5, shake: 6},
  {at: g(11, 'how'), file: 'riser', vol: 0.2, until: S(12)},
  {at: g(12, '100,000'), file: 'impact', vol: 0.5, shake: 6},
  {at: g(12, 'shot'), file: 'lk-blast', vol: 0.3, shake: 4},
  {at: S(13), file: 'lk-gavel', vol: 0.4, shake: 4},
  {at: g(13, 'Orders'), file: 'type', vol: 0.25, until: g(13, 'Orders') + 40},
  {at: g(13, 'court'), file: 'hit', vol: 0.45, shake: 5},
  {at: S(14), file: 'lk-blast', vol: 0.45, shake: 10},
  {at: g(14, 'firing'), file: 'lk-blast', vol: 0.35, shake: 6},
  {at: g(14, 'stopped'), file: 'lk-blast', vol: 0.3, shake: 4},
  {at: S(15), file: 'lk-wind', vol: 0.22, until: S(16)},
  {at: g(15, 'never'), file: 'impact', vol: 0.5, shake: 6},
  {at: S(16), file: 'lk-wind', vol: 0.15, until: S(17)},
  {at: g(17, '109'), file: 'pop', vol: 0.35},
  {at: g(17, 'Remember') - 4, file: 'chime', vol: 0.3},
  {at: g(18, 'Watch'), file: 'swipe', vol: 0.4},
  {at: g(18, 'follow'), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [g(7, 'thousands'), g(11, 'never'), g(15, 'never')];
const MIXER = createMix(T.lines, END, {dips: DIPS, musicGain: 0.8, musicUnderVoice: 0.65});

const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const fr = useCurrentFrame();
  let sx = 0;
  let sy = 0;
  for (const s of SHAKES) {
    const d = fr - s.at;
    if (d < 0 || d > 16) continue;
    const a = (s.shake as number) * (1 - d / 16) ** 2;
    sx += Math.sin(d * 2.7 + s.at) * a;
    sy += Math.cos(d * 3.1 + s.at) * a;
  }
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{at: number; color?: string}> = ({at, color = '#fff3c4'}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 2, at + 10], [0, 0.8, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: color, opacity: o}} />;
};

export const Truce: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const snowy = (frame >= S(4) && frame < S(7)) || (frame >= S(14) && frame < S(17)) || frame >= S(18);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>
      {snowy ? <Snowfall /> : null}
      <Flash at={0} />
      <Flash at={S(14)} color="#ffb060" />

      {/* 0 — hook */}
      <Tag at={g(0, 'rifle') - 2} until={g(0, 'nobody') - 4} x={600} y={820} dx={-200} dy={-260} text="NO RIFLE" bg={HI} />
      <Label at={g(0, 'nobody')} until={S(1)} y={330} text="NOT ONE SHOT" bg={RED} fg="#fff" size={52} />
      {/* 1 — master loop */}
      <Question at={g(1, 'How')} until={g(1, 'why') - 4} text="HOW DO YOU STOP A WORLD WAR?" y={360} />
      <Question at={g(1, 'why')} until={S(2)} text="AND WHY NEVER AGAIN?" color={HI} y={360} />
      {/* 2 — POV */}
      <Tag at={g(2, '19', 1)} until={g(2, 'Five') - 4} x={560} y={700} dx={-250} dy={-280} text="YOU · AGE 19" bg={HI} />
      <FrontMap at={g(2, 'Belgium')} until={g(2, 'Five') - 4} />
      <Tag at={g(2, 'hundred')} until={g(2, 'Five') - 4} x={540} y={420} dx={0} dy={520} text="ENEMY: < 100 YARDS" bg={RED} fg="#fff" />
      <Label at={g(2, 'Five')} until={S(3)} y={330} text="5 MONTHS · HUNDREDS OF THOUSANDS DEAD" size={36} />
      {/* 3 — refusal */}
      <Label at={g(3, 'Pope') + 4} until={g(3, 'leaders') - 4} y={250} text="7 DEC 1914 · “LET THE GUNS FALL SILENT”" size={34} />
      <During at={g(3, 'refuse')} until={S(4)}><Stamp text="REFUSED" at={g(3, 'refuse')} x={540} y={760} size={120} /></During>
      <Question at={g(3, 'who')} until={S(4)} text="SO WHO STOPS THE WAR?" y={1050} />
      {/* 4 — candles */}
      <Tag at={g(4, 'lights')} until={g(4, 'Little') - 4} x={540} y={770} dx={0} dy={-330} text="THE GERMAN TRENCH" />
      <Tag at={g(4, 'Little')} until={g(4, 'trap') - 2} x={560} y={900} dx={-180} dy={-380} text="CHRISTMAS TREES" bg={HI} />
      <Question at={g(4, 'trap')} until={S(5)} text="IS IT A TRAP?" color={RED} y={340} size={120} />
      {/* 5 — the song */}
      <Label at={g(5, 'Stille')} until={g(5, 'your') - 4} y={300} text="♪ STILLE NACHT · SILENT NIGHT" bg={HI} />
      <Label at={g(5, 'your')} until={S(6)} y={300} text="♪ YOUR SIDE SINGS BACK" />
      {/* 6 — the call */}
      <Question at={g(6, 'shoot')} until={g(6, 'Would') - 2} text="“YOU NO SHOOT, WE NO SHOOT!”" y={380} />
      <Question at={g(6, 'Would')} until={S(7)} text="WOULD YOU CLIMB OUT?" color={HI} y={380} size={110} />
      {/* 7 — No Man's Land */}
      <Label at={g(7, 'Remember')} until={g(7, 'By') - 4} y={300} text="REMEMBER HIM?" bg={HI} size={52} />
      <Label at={g(7, 'thousands')} until={S(8)} y={300} text="THOUSANDS IN NO MAN'S LAND" bg={HI} />
      {/* 8 — the swap */}
      <Label at={g(8, 'cigarettes')} until={g(8, 'barber') - 4} y={300} text="CIGARETTES · CHOCOLATE · BUTTONS" size={38} />
      <Label at={g(8, 'barber')} until={g(8, 'harder') - 2} y={300} text="A GERMAN BARBER" bg={HI} />
      <Question at={g(8, 'harder')} until={S(9)} text="A HARDER JOB FIRST" color={HI} y={340} />
      {/* 9 — graves */}
      <Label at={g(9, 'side') } until={g(9, 'then') - 4} y={300} text="SIDE BY SIDE" />
      {/* 10–11 — legend vs truth */}
      <During at={g(10, 'Legend')} until={g(10, 'truth') - 2}><Stamp text="LEGEND" at={g(10, 'Legend')} x={540} y={420} size={110} rot={-6} /></During>
      <Tag at={g(10, '3-2')} until={g(10, 'truth') - 2} x={420} y={1120} dx={180} dy={-300} text="GERMANY 3 – 2 ?" bg={HI} size={50} />
      <During at={g(10, 'truth')} until={S(11)}><Stamp text="TRUTH" at={g(10, 'truth')} x={540} y={250} size={90} rot={-4} color={OVER} /></During>
      <During at={g(11, 'never')} until={S(12)}><Stamp text="NEVER PROVEN" at={g(11, 'never')} x={540} y={760} size={100} /></During>
      <Question at={g(11, 'how')} until={S(12)} text="HOW BIG WAS IT?" color={HI} y={330} />
      {/* 12 — scale */}
      <During at={g(12, '100,000')} until={g(12, 'some') - 4}><BigNum text="100,000" id="tr100k" at={g(12, '100,000')} y={760} size={250} /><Label at={g(12, '100,000') + 8} until={g(12, 'some') - 4} y={930} text="MEN TOOK PART" size={44} /></During>
      <Label at={g(12, 'some')} until={g(12, 'when') - 4} y={300} text="SOME STILL DIED ON CHRISTMAS DAY" bg={RED} fg="#fff" size={38} />
      <Question at={g(12, 'when')} until={S(13)} text="AND THE GENERALS?" color={HI} y={340} />
      {/* 13 — orders */}
      <OrderCard at={g(13, 'Orders')} until={S(14)} />
      <Tag at={g(13, 'court')} until={S(14)} x={540} y={980} dx={0} dy={200} text="COURT-MARTIAL" bg={RED} fg="#fff" />
      {/* 14 — 1915 */}
      <Label at={S(14) + 6} until={S(15)} y={300} text="CHRISTMAS 1915 · FIRE ALL DAY" bg={HI} />
      {/* 15 — never again */}
      <Label at={g(15, 'Verdun')} until={g(15, 'never') - 2} y={300} text="1916 · VERDUN · THE SOMME" />
      <During at={g(15, 'never')} until={S(16)}><Stamp text="NEVER AGAIN" at={g(15, 'never')} x={540} y={760} size={110} /></During>
      {/* 16 — the cost */}
      <Label at={g(16, 'three')} until={g(16, 'Millions') - 2} y={300} text="3 MORE WAR CHRISTMASES" />
      <Label at={g(16, 'Millions')} until={S(17)} y={300} text="MILLIONS NEVER CAME HOME" bg={RED} fg="#fff" />
      {/* 17 — the last man */}
      <Label at={g(17, 'Alfred')} until={g(17, 'Remember') - 4} y={280} text="ALFRED ANDERSON · 1896–2005" size={40} />
      <Label at={g(17, '109')} until={g(17, 'Remember') - 4} y={370} text="AGED 109" bg={HI} size={52} />
      <Question at={g(17, 'Remember')} until={S(18)} text="REMEMBER THAT SILENT NIGHT?" y={340} />
      <Ending />

      <AiLabel />
      <HudLayer />
      <CaptionBar lines={T.lines} />
      <ProgressBar total={END} color={RED} />
      {play('voice')
        ? T.lines.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SHOTS.map((s, i) => (i === 0 ? null : (
            <Sequence key={`cut${i}`} from={Math.max(0, s.from - 6)} durationInFrames={40}>
              <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.16, s.from - 6 + fr)} />
            </Sequence>
          )))
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('truce/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

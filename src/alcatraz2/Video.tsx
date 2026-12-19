import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ESCAPED · ALCATRAZ PART 2 — did Morris and the Anglin brothers survive? Illustrated style test #2
 * (after Truce): full-frame AI illustrations with a slow camera, the real FBI photos as framed prints,
 * a drawn tide map for the 2014 TU Delft model, and "AI ILLUSTRATION" on every AI frame.
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';
const GREEN = '#2f9e5b';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pan?: [number, number];
  pos?: string;
  /** real photo shown as a framed print over a blurred illustration */
  photo?: {bg: string; credit: string; pos?: string; h?: number};
  /** the three FBI mugshots side by side */
  trio?: {bg: string};
  /** blurred background only (a card sits on top) */
  blur?: boolean;
};
const ai = (n: string) => `alcatraz2/ai/${n}.jpg`;
const ph = (n: string) => `alcatraz2/photos/${n}.jpg`;

const SHOTS: Shot[] = [
  {src: ai('raft'), from: 0, zoom: [1.18, 1.04], pan: [0, 30]},
  {src: ai('search'), from: g(0, 'FBI') - 4, zoom: [1.02, 1.14]},
  {src: ai('agents'), from: S(1), zoom: [1.12, 1.02]},
  {src: ph('morris'), from: S(2), trio: {bg: ai('paddle')}},
  {src: ph('dummy'), from: g(2, 'Fake') - 4, photo: {bg: ai('paddle'), credit: 'FBI · dummy head, June 1962 · public domain', h: 640}},
  {src: ai('paddle'), from: g(2, 'raft') - 4, zoom: [1.14, 1.02], pan: [0, 20]},
  {src: ai('water'), from: S(3), zoom: [1.02, 1.16]},
  {src: ph('island'), from: g(3, 'guards') - 4, photo: {bg: ai('water'), credit: 'Alcatraz Island · NPS · public domain', h: 620}},
  {src: ai('water'), from: g(3, 'tide') - 4, zoom: [1.16, 1.04], pan: [0, -30]},
  {src: ai('lab'), from: S(4), zoom: [1.12, 1.0]},
  {src: ai('water'), from: g(4, 'Leave') - 4, blur: true},
  {src: ai('search'), from: S(5), zoom: [1.14, 1.04], pan: [0, 20]},
  {src: ai('debris'), from: g(5, 'bay') - 4, zoom: [1.02, 1.14]},
  {src: ai('packet'), from: g(5, 'sealed') - 4, zoom: [1.12, 1.0]},
  {src: ai('freighter'), from: S(6), zoom: [1.02, 1.14], pan: [0, -20]},
  {src: ai('agents'), from: S(7), zoom: [1.2, 1.08], pos: '50% 60%'},
  {src: ph('john'), from: g(7, 'Anglin') - 4, photo: {bg: ai('cards'), credit: 'John Anglin · FBI · public domain', h: 580, pos: '50% 30%'}},
  {src: ai('cards'), from: S(8), zoom: [1.12, 1.0]},
  {src: ai('funeral'), from: g(8, 'When') - 4, zoom: [1.0, 1.12]},
  {src: ai('brazil'), from: S(9), zoom: [1.04, 1.16], pan: [-20, 0]},
  {src: ai('letter'), from: S(10), zoom: [1.12, 1.0]},
  {src: ai('raft'), from: S(11), zoom: [1.04, 1.16]},
  {src: ai('closed'), from: S(12), zoom: [1.14, 1.02]},
  {src: ai('marshal'), from: S(13), zoom: [1.02, 1.14]},
  {src: ph('morris'), from: g(13, 'Frank') - 4, photo: {bg: ai('marshal'), credit: 'Frank Morris · FBI · public domain', h: 580, pos: '50% 30%'}},
  {src: ai('water'), from: S(14), zoom: [1.1, 1.0]},
  {src: ai('shore'), from: g(14, 'lived') - 4, zoom: [1.0, 1.12], pan: [0, -30]},
  {src: ph('cells'), from: S(15), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(15);

const Blurred: React.FC<{src: string}> = ({src}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.42)', transform: 'scale(1.1)'}} />
);

const Print: React.FC<{src: string; w: number; h: number; pos?: string; caption?: string}> = ({src, w, h, pos, caption}) => (
  <div style={{width: w, background: '#fffaf0', padding: 12, paddingBottom: caption ? 54 : 12, boxShadow: '0 24px 50px rgba(0,0,0,0.6)', position: 'relative'}}>
    <Img src={staticFile(src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: pos ?? '50% 30%', display: 'block', filter: 'sepia(0.2) contrast(1.05)'}} />
    {caption ? <div style={{position: 'absolute', left: 12, right: 12, bottom: 12, textAlign: 'center', fontFamily: F.head, fontSize: 30, color: INK}}>{caption}</div> : null}
  </div>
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
  if (s.blur) {
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.src} />
      </AbsoluteFill>
    );
  }
  if (s.trio) {
    const people: [string, string][] = [['morris', 'FRANK MORRIS'], ['john', 'JOHN ANGLIN'], ['clarence', 'CLARENCE ANGLIN']];
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.trio.bg} />
        {people.map(([n, name], k) => {
          const e = enter(frame, k * 5, 12);
          return (
            <div key={n} style={{position: 'absolute', left: 36 + k * 340, top: 640 + (k === 1 ? -30 : 0), transform: `scale(${e.s * (1 + 0.03 * ease)}) rotate(${[-3, 1.5, -1][k]}deg)`}}>
              <Print src={ph(n)} w={320} h={400} caption={name} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: '#fff', opacity: 0.75}}>REAL PHOTOS · FBI MUGSHOTS · PUBLIC DOMAIN</div>
      </AbsoluteFill>
    );
  }
  if (s.photo) {
    const h = s.photo.h ?? 760;
    const e = enter(frame, 0, 14);
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.photo.bg} />
        <div style={{position: 'absolute', left: 110, top: 600 + (640 - h) / 2, width: 860, transform: `scale(${(0.96 + 0.04 * e.s) * (1 + 0.04 * ease)}) rotate(-1.5deg)`, background: '#fffaf0', padding: 18, paddingBottom: 64, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile(s.src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: s.photo.pos ?? '50% 50%', display: 'block', filter: 'sepia(0.2) contrast(1.05)'}} />
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 16, fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: INK, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden'}}>REAL PHOTO · {s.photo.credit}</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `translate(${pan[0] * ease}px, ${pan[1] * ease}px) scale(${z})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)'}} />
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

/** A plain label with no pointer. */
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
  const fd = Math.max(1, Math.min(6, Math.floor((until - at) / 2) - 1));
  const o = interpolate(frame, [at, at + fd, until - fd, until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: o, fontFamily: F.head, fontSize: size, lineHeight: 1.02, color, textShadow: '0 6px 24px rgba(0,0,0,0.9)', transform: `translateY(${(1 - o) * 20}px)`}}>{text}</div>;
};

/** Timed wrapper so kit stamps and numbers disappear again. */
const During: React.FC<{at: number; until: number; children: React.ReactNode}> = ({at, until, children}) => {
  const frame = useCurrentFrame();
  return frame >= at && frame < until ? <>{children}</> : null;
};

/** Poster title on the very first frame (no fade-in: it must be readable at frame 0). */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>ESCAPED ALCATRAZ · JUNE 1962</div>
      <div style={{fontFamily: F.head, fontSize: 190, lineHeight: 0.95, color: PAPER_T, marginTop: 18, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>NEVER<br />FOUND.</div>
    </div>
  );
};

/** San Francisco Bay, drawn: where the 2014 tide model says a raft would end up. */
const BayMap: React.FC<{at: number; until: number; green: number}> = ({at, until, green}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const red = Math.min(1, Math.max(0, (frame - at - 10) / 40));
  const gr = Math.min(1, Math.max(0, (frame - green) / 36));
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0', background: '#efe3c8', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: 16}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: RED, marginBottom: 8}}>2014 TIDE MODEL · NIGHT OF 11 JUNE 1962</div>
      <svg width={908} height={640} viewBox="0 0 900 640">
        <rect x={0} y={0} width={900} height={640} fill="#bcd3da" />
        <path d="M0,0 L900,0 L900,110 L640,170 L470,230 L300,240 L205,280 L0,262 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <path d="M0,640 L0,400 L205,390 L330,440 L560,480 L900,520 L900,640 Z" fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <ellipse cx={660} cy={250} rx={62} ry={38} fill="#d9cba6" stroke={INK} strokeWidth={3} />
        <line x1={205} y1={280} x2={205} y2={390} stroke="#c0392b" strokeWidth={8} />
        <circle cx={570} cy={370} r={16} fill={INK} />
        <text x={595} y={378} fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>ALCATRAZ</text>
        <text x={600} y={204} fontFamily="Inter" fontWeight={800} fontSize={20} fill={INK} opacity={0.75}>ANGEL ISLAND</text>
        <text x={60} y={120} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>MARIN</text>
        <text x={470} y={590} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>SAN FRANCISCO</text>
        <text x={20} y={345} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK} opacity={0.75}>PACIFIC</text>
        <text x={215} y={430} fontFamily="Inter" fontWeight={800} fontSize={18} fill={INK} opacity={0.8}>GOLDEN GATE</text>
        <path d="M570,370 C450,360 320,345 205,335 S80,330 0,328" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - red)} />
        <text x={235} y={470} fontFamily="Inter" fontWeight={800} fontSize={24} fill={RED} opacity={red}>BEFORE 11:30 PM → OUT TO SEA</text>
        <path d="M570,370 C470,330 330,300 238,262" fill="none" stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - gr)} />
        <circle cx={238} cy={258} r={14} fill={GREEN} stroke={INK} strokeWidth={3} opacity={gr} />
        <text x={250} y={210} fontFamily="Inter" fontWeight={800} fontSize={24} fill={GREEN} opacity={gr}>11:30 – MIDNIGHT: LAND</text>
      </svg>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.65, marginTop: 6}}>SIMPLIFIED · TU DELFT / DELTARES · RESEARCHERS: “PROVES NOTHING”</div>
    </div>
  );
};

/** The 2013 letter, typed (wording as reported by CBS). */
const LetterCard: React.FC<{at: number; until: number}> = ({at, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 640, opacity: out, transform: `rotate(-1.5deg) scale(${e.s})`, background: '#f6efdc', border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${OVER}`, padding: '26px 36px'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: RED}}>LETTER · SFPD · 2013</div>
      <div style={{fontFamily: '"Special Elite", "JetBrains Mono", monospace', fontSize: 46, lineHeight: 1.25, color: INK, marginTop: 14}}>“My name is John Anglin… Yes we all made it that night but barely!”</div>
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || s.trio || s.blur || frame >= CTA_FROM) return null;
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>AI ILLUSTRATION</div>;
};

const Rain: React.FC = () => {
  const frame = useCurrentFrame();
  const drops = Array.from({length: 70}, (_, k) => {
    const x = (k * 151.3) % 1140 - 30;
    const sp = 26 + ((k * 7) % 5) * 6;
    const y = ((k * 233 + frame * sp) % 2100) - 120;
    return <line key={k} x1={x} y1={y} x2={x - 10} y2={y + 60} stroke="#cfe3ea" strokeWidth={2} opacity={0.28} />;
  });
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{drops}</svg>;
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = g(15, 'Watch');
  const fol = g(15, 'follow');
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.5)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 2} until={END} text="HOW THEY GOT OUT" y={300} size={104} />
      <div style={{position: 'absolute', left: 300, top: 470, width: 480, transform: `rotate(-2deg) scale(${enter(frame, CTA_FROM + 4).s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
          <Img src={staticFile('alcatraz2/cta/alcatraz.jpg')} style={{width: '100%', display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: -30, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · ALCATRAZ PART 1</div>
      </div>
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['NEVER FOUND', 'THE QUESTION', 'THE ESCAPE', 'THE WATER', 'THE TIDES', 'THE EVIDENCE', 'THE BODY?', 'CASE CLOSED', 'THE FAMILY', 'THE PHOTO', 'THE LETTER', 'THE VERDICT', 'THE TWIST', 'STILL WANTED', 'THE ANSWER', 'NEXT FILE'];
const DATE = ['12 JUN 1962', 'TODAY', '11 JUN 1962', '11 JUN 1962', '2014 STUDY', '12 JUN 1962', 'SUMMER 1962', '31 DEC 1979', 'THE FAMILY SAYS', 'BRAZIL · 1975', '2013', '?', '21 MAR 1963', '2026', '?', 'NEXT FILE'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="ESCAPED · ALCATRAZ II" chapter={CHAPTER[i]} date={DATE[i]} night />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'az-rainbay', vol: 0.22, until: S(1)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'FBI') - 4, file: 'az-heli', vol: 0.18, until: S(1)},
  {at: g(0, 'never'), file: 'hit', vol: 0.4, shake: 4},
  {at: S(1), file: 'whoosh2', vol: 0.3},
  {at: g(1, 'drowned'), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: g(1, 'why'), file: 'riser', vol: 0.22, until: S(2)},
  {at: S(2), file: 'az-shutter', vol: 0.4},
  {at: S(2) + 5, file: 'az-shutter', vol: 0.4},
  {at: S(2) + 10, file: 'az-shutter', vol: 0.4},
  {at: g(2, 'raft') - 4, file: 'az-rainbay', vol: 0.18, until: S(3)},
  {at: g(2, 'dark'), file: 'az-splash', vol: 0.3},
  {at: g(2, 'could'), file: 'heartbeat', vol: 0.3, until: S(3)},
  {at: S(3), file: 'az-current', vol: 0.22, until: g(3, 'guards') - 4},
  {at: g(3, 'fifty'), file: 'impact', vol: 0.45, shake: 5},
  {at: g(3, 'guards') - 4, file: 'swipe', vol: 0.3},
  {at: g(3, 'tide') - 4, file: 'az-current', vol: 0.18, until: S(4)},
  {at: S(4), file: 'whoosh2', vol: 0.3},
  {at: g(4, 'Leave') - 4, file: 'az-page', vol: 0.45},
  {at: g(4, 'Pacific'), file: 'hit', vol: 0.4, shake: 4},
  {at: g(4, 'between'), file: 'riser', vol: 0.2, until: g(4, 'Golden')},
  {at: g(4, 'Golden'), file: 'chime', vol: 0.35},
  {at: S(5), file: 'az-heli', vol: 0.15, until: g(5, 'bay') - 4},
  {at: g(5, 'Too'), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: g(5, 'bay') - 4, file: 'az-current', vol: 0.15, until: g(5, 'Why')},
  {at: g(5, 'paddle'), file: 'pop', vol: 0.35},
  {at: g(5, 'vests'), file: 'pop', vol: 0.35},
  {at: g(5, 'sealed'), file: 'pop', vol: 0.35},
  {at: g(5, 'Why'), file: 'heartbeat', vol: 0.3, until: S(6)},
  {at: S(6), file: 'az-horn', vol: 0.3},
  {at: g(6, 'never'), file: 'hit', vol: 0.4, shake: 4},
  {at: g(6, 'Was', 1), file: 'heartbeat', vol: 0.3, until: S(7)},
  {at: g(7, 'closed'), file: 'lk-gavel', vol: 0.5, shake: 6},
  {at: g(7, 'Anglin') - 4, file: 'swipe', vol: 0.3},
  {at: S(8), file: 'az-page', vol: 0.4},
  {at: g(8, 'When') - 4, file: 'lk-wind', vol: 0.18, until: S(9)},
  {at: g(8, 'photo'), file: 'az-shutter', vol: 0.5},
  {at: S(9), file: 'whoosh2', vol: 0.3},
  {at: g(9, 'highly'), file: 'pop', vol: 0.35},
  {at: g(9, 'Others'), file: 'hit', vol: 0.4, shake: 4},
  {at: S(10), file: 'az-envelope', vol: 0.45},
  {at: g(10, 'My'), file: 'type', vol: 0.22, until: g(10, 'FBI')},
  {at: g(10, 'Inconclusive'), file: 'az-stamp', vol: 0.55, shake: 5},
  {at: S(11), file: 'az-rainbay', vol: 0.15, until: S(12)},
  {at: g(11, 'not'), file: 'heartbeat', vol: 0.3, until: S(12)},
  {at: S(12), file: 'whoosh2', vol: 0.3},
  {at: g(12, 'Alcatraz'), file: 'lk-gavel', vol: 0.45, shake: 4},
  {at: g(12, 'cost'), file: 'az-stamp', vol: 0.5, shake: 4},
  {at: S(13), file: 'riser', vol: 0.2, until: g(13, 'Marshals')},
  {at: g(13, 'body'), file: 'impact', vol: 0.5, shake: 6},
  {at: g(13, 'Frank') - 4, file: 'az-shutter', vol: 0.45},
  {at: g(13, '100'), file: 'hit', vol: 0.45, shake: 5},
  {at: S(14), file: 'az-current', vol: 0.15, until: g(14, 'lived') - 4},
  {at: g(14, 'lived') - 4, file: 'chime', vol: 0.3},
  {at: S(15), file: 'swipe', vol: 0.4},
  {at: g(15, 'follow'), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [g(4, 'between'), g(10, 'Inconclusive'), g(13, 'body')];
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

export const Alcatraz2: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONT_LOADS, '400 46px "Special Elite"'].map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const rainy = frame < S(1) || (frame >= g(2, 'raft') - 4 && frame < S(4)) || (frame >= S(11) && frame < S(12));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>
      {rainy ? <Rain /> : null}

      {/* 0 — hook: poster frame */}
      <Poster until={g(0, 'FBI') + 2} />
      <Label at={g(0, 'seventeen')} until={S(1)} y={330} text="17 YEARS OF SEARCHING" size={52} />
      <Label at={g(0, 'never')} until={S(1)} y={440} text="0 BODIES FOUND" bg={RED} fg="#fff" size={52} />
      {/* 1 — master loop */}
      <During at={g(1, 'drowned')} until={g(1, 'why') - 2}><Stamp text="DROWNED?" at={g(1, 'drowned')} x={540} y={760} size={120} /></During>
      <Question at={g(1, 'why')} until={S(2)} text="SO WHY ARE THEY STILL HUNTING THEM?" color={HI} y={330} />
      {/* 2 — the escape, recap */}
      <Label at={S(2) + 4} until={g(2, 'Fake') - 4} y={330} text="11 JUNE 1962 · THE ESCAPE" size={46} />
      <Label at={g(2, 'Fake')} until={g(2, 'raft') - 4} y={330} text="FAKE HEADS IN THEIR BEDS" bg={HI} size={46} />
      <Label at={g(2, 'raft')} until={g(2, 'could') - 2} y={330} text="A RAFT OF 50+ RAINCOATS" size={46} />
      <Question at={g(2, 'could')} until={S(3)} text="COULD ANYONE SURVIVE THAT WATER?" color={HI} y={330} />
      {/* 3 — the water */}
      <During at={g(3, 'fifty')} until={g(3, 'guards') - 4}>
        <BigNum text="50°F" id="az50" at={g(3, 'fifty')} y={820} size={260} />
        <Label at={g(3, 'fifty') + 6} until={g(3, 'guards') - 4} y={980} text="ABOUT 10°C · DEADLY CURRENTS" size={40} />
      </During>
      <Label at={g(3, 'guards')} until={g(3, 'tide') - 4} y={330} text="“NOBODY COULD MAKE IT”" bg={RED} fg="#fff" size={50} />
      <Question at={g(3, 'tide')} until={S(4)} text="BUT THE TIDE TURNS…" y={340} />
      {/* 4 — the 2014 model */}
      <Label at={S(4) + 4} until={g(4, 'Leave') - 4} y={330} text="2014 · TU DELFT, NETHERLANDS" size={44} />
      <Tag at={g(4, 'virtual')} until={g(4, 'Leave') - 4} x={520} y={820} dx={0} dy={-300} text="A RAFT EVERY 30 MINUTES" bg={HI} size={40} />
      <BayMap at={g(4, 'Leave')} until={S(5)} green={g(4, 'between')} />
      {/* 5 — the evidence */}
      <Label at={g(5, 'ten')} until={g(5, 'bay') - 4} y={330} text="FBI'S GUESS: ≈10 PM" size={50} />
      <During at={g(5, 'Too')} until={g(5, 'bay') - 4}><Stamp text="TOO EARLY" at={g(5, 'Too')} x={540} y={800} size={120} /></During>
      <Tag at={g(5, 'paddle')} until={g(5, 'sealed') - 4} x={330} y={1180} dx={120} dy={-420} text="A PADDLE" bg={HI} />
      <Tag at={g(5, 'vests')} until={g(5, 'sealed') - 4} x={780} y={980} dx={-60} dy={-380} text="LIFE VESTS" />
      <Tag at={g(5, 'sealed')} until={g(5, 'Why') - 4} x={700} y={1030} dx={-160} dy={-420} text="FAMILY PHOTOS & ADDRESSES" size={38} />
      <Question at={g(5, 'Why')} until={S(6)} text="WHY LOSE THIS?" color={HI} y={330} size={120} />
      {/* 6 — the body */}
      <Label at={S(6) + 6} until={g(6, 'never') - 4} y={330} text="WEEKS LATER · OUTSIDE THE GOLDEN GATE" size={36} />
      <Label at={g(6, 'never')} until={g(6, 'Was', 1) - 2} y={330} text="A BODY · NEVER RECOVERED" bg={RED} fg="#fff" size={46} />
      <Question at={g(6, 'Was', 1)} until={S(7)} text="ONE OF THEM?" color={HI} y={330} size={120} />
      {/* 7 — case closed */}
      <During at={g(7, 'closed')} until={g(7, 'Anglin') - 4}><Stamp text="CASE CLOSED" at={g(7, 'closed')} x={540} y={1060} size={110} sub="FBI · 31 DEC 1979" /></During>
      <Label at={g(7, 'Most')} until={g(7, 'Anglin') - 4} y={330} text="“MOST LIKELY DROWNED”" size={48} />
      <Label at={g(7, 'Anglin')} until={S(8)} y={330} text="THE FAMILY NEVER BELIEVED IT" bg={HI} size={44} />
      {/* 8 — the family */}
      <Label at={S(8) + 6} until={g(8, 'When') - 4} y={330} text="THE FAMILY SAYS: CARDS FROM THE BROTHERS" size={34} />
      <Label at={g(8, 'When')} until={g(8, 'photo') - 4} y={330} text="FBI AT THE FUNERAL · FAMILY SAYS" size={40} />
      <Question at={g(8, 'photo') - 4} until={S(9) + 6} text="THEN · A PHOTO" color={HI} y={330} size={110} />
      {/* 9 — Brazil photo */}
      <Label at={S(9) + 8} until={g(9, 'highly') - 4} y={330} text="BRAZIL · 1975 (ILLUSTRATION OF THE CLAIM)" size={34} />
      <Tag at={g(9, 'John')} until={g(9, 'highly') - 4} x={860} y={980} dx={-300} dy={-380} text="JOHN & CLARENCE?" bg={HI} />
      <Label at={g(9, 'highly')} until={S(10)} y={330} text="1 EXPERT: “HIGHLY LIKELY”" bg={GREEN} fg="#fff" size={46} />
      <Label at={g(9, 'Others')} until={S(10)} y={440} text="OTHERS: FACES DON'T MATCH" bg={RED} fg="#fff" size={46} />
      {/* 10 — the letter */}
      <Label at={S(10) + 6} until={g(10, 'My') - 4} y={330} text="2013 · SAN FRANCISCO POLICE" size={44} />
      <LetterCard at={g(10, 'My')} until={g(10, 'Inconclusive') - 2} />
      <Label at={g(10, 'tested')} until={g(10, 'Inconclusive') - 2} y={330} text="FBI LAB: PRINTS · DNA · HANDWRITING" size={36} />
      <During at={g(10, 'Inconclusive')} until={S(11)}><Stamp text="INCONCLUSIVE" at={g(10, 'Inconclusive')} x={540} y={780} size={110} /></During>
      {/* 11 — which is it */}
      <Question at={S(11)} until={g(11, 'tides') - 2} text="SO WHICH IS IT?" color={HI} y={330} size={120} />
      <Label at={g(11, 'tides')} until={S(12)} y={330} text="TIDES: POSSIBLE" bg={GREEN} fg="#fff" size={48} />
      <Label at={g(11, 'not')} until={S(12)} y={440} text="SEEN AGAIN: NEVER, FOR CERTAIN" bg={RED} fg="#fff" size={44} />
      {/* 12 — the twist */}
      <Label at={g(12, 'Alcatraz')} until={S(13)} y={330} text="21 MARCH 1963 · ALCATRAZ CLOSES" size={42} />
      <During at={g(12, 'cost')} until={S(13)}><Stamp text="TOO EXPENSIVE" at={g(12, 'cost')} x={540} y={800} size={104} /></During>
      {/* 13 — master payoff */}
      <Question at={S(13)} until={g(13, 'Marshals') - 2} text="WHY STILL HUNTING THEM?" color={HI} y={330} />
      <Label at={g(13, 'Marshals')} until={g(13, 'Frank') - 4} y={330} text="US MARSHALS · CASE STILL OPEN" size={44} />
      <During at={g(13, 'body')} until={g(13, 'Frank') - 4}><Stamp text="NO BODY = NO CLOSE" at={g(13, 'body')} x={540} y={800} size={96} /></During>
      <Label at={g(13, 'Frank')} until={S(14)} y={330} text="FRANK MORRIS · BORN 1 SEP 1926" size={42} />
      <Label at={g(13, '100')} until={S(14)} y={440} text="100 YEARS OLD IN 2026" bg={HI} size={52} />
      {/* 14 — the answer */}
      <Question at={g(14, 'drowned')} until={g(14, 'lived') - 4} text="DROWNED: THE BAY KEPT ALL 3" y={330} size={92} />
      <Question at={g(14, 'lived')} until={S(15)} text="LIVED: THEY NEVER SAID A WORD" color={HI} y={330} size={92} />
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
      {play('music') ? <Audio src={staticFile('alcatraz2/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

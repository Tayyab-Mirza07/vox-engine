import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {BigNum, CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, Stamp, enter} from '../dossier/kit';
import timings from './timings.json';

/**
 * ALCATRAZ · THE BATTLE — May 1946: six prisoners got guns, and one small key (107) wrecked the escape.
 * Hybrid episode (Birdman/Joughin template): AI stills with a slow camera, real NPS photos as framed prints,
 * an A/B/C quiz card, and three code-made 3D shots rendered in C++ (`scripts/battle3d/shots.cpp` → `public/battle/3d/{A,B,C}.mp4`):
 * A the island at night with smoke and searchlights, B the cellhouse towards the gun gallery, C the Marines on the roof.
 */
export const T = createTimeline(timings);
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const S = (scene: number) => T.sceneStart(scene);
/** absolute frame of the k-th word of a line (for one-letter words like "A," "B," "C,") */
const wk = (line: number, k: number) => f((timings.lines[line].sentences.flatMap((s) => s.words))[k].start);
const END = T.totalFrames;
const PAPER_T = '#f2e6cc';

type Shot = {
  src: string;
  from: number;
  zoom?: [number, number];
  pan?: [number, number];
  pos?: string;
  /** a 3D clip (code-made); start offset in frames */
  clip?: {start?: number};
  /** real photo shown as a framed print over a blurred illustration */
  photo?: {bg: string; credit: string; pos?: string; h?: number; w?: number};
  /** blurred background only (a card sits on top) */
  blur?: boolean;
};
const ai = (n: string) => `battle/ai/${n}.jpg`;
const ph = (n: string) => `battle/photos/${n}.jpg`;
const d3 = (n: string) => `battle/3d/${n}.mp4`;
const ISLAND = 'Alcatraz Island · National Park Service · public domain';
const CELLS = 'The cellhouse, "Broadway" · National Park Service · public domain';

const SHOTS: Shot[] = [
  {src: d3('A'), from: 0, clip: {}},
  {src: ai('door'), from: S(1), zoom: [1.16, 1.02], pos: '50% 55%'},
  {src: ph('island'), from: g(1, 'Alcatraz') - 4, photo: {bg: ai('hill'), credit: ISLAND, h: 560, w: 900}},
  {src: ai('coy'), from: S(2), zoom: [1.02, 1.12], pan: [0, 20]},
  {src: d3('B'), from: g(2, 'gallery') - 4, clip: {}},
  {src: ai('coy'), from: g(2, 'So') - 4, zoom: [1.3, 1.45], pos: '50% 30%'},
  {src: ph('cells'), from: S(3), photo: {bg: ai('coy'), credit: CELLS, h: 560, w: 900}},
  {src: ai('spreader'), from: g(3, 'From') - 4, zoom: [1.14, 1.02]},
  {src: ai('spreader'), from: g(3, 'Then') - 4, zoom: [1.3, 1.4], pos: '40% 55%'},
  {src: ai('coy'), from: S(4), zoom: [1.12, 1.3], pos: '50% 35%'},
  {src: d3('B'), from: g(4, 'squeezed') - 4, clip: {start: 90}},
  {src: ai('door'), from: S(5), zoom: [1.02, 1.14]},
  {src: ph('island'), from: g(5, 'Past') - 4, photo: {bg: ai('door'), credit: ISLAND, h: 560, w: 900, pos: '50% 70%'}},
  {src: ph('cells'), from: S(6), photo: {bg: ai('door'), credit: CELLS, h: 560, w: 900}},
  {src: ai('door'), from: g(6, 'Key', 1) - 4, zoom: [1.25, 1.4], pos: '50% 55%'},
  {src: ai('door'), from: S(7), zoom: [1.4, 1.2], pos: '50% 55%'},
  {src: ai('coy'), from: g(7, 'Six') - 4, zoom: [1.1, 1.0]},
  {src: ai('coy'), from: S(8), blur: true},
  {src: ph('cells'), from: g(8, 'Officers') - 4, photo: {bg: ai('coy'), credit: CELLS, h: 560, w: 900}},
  {src: ai('coy'), from: S(9), blur: true},
  {src: d3('C'), from: g(9, 'Marines') - 4, clip: {}},
  {src: ai('hill'), from: S(10), zoom: [1.02, 1.14], pan: [0, -20]},
  {src: d3('A'), from: g(10, 'smoke') - 4, clip: {start: 110}},
  {src: ai('door'), from: S(11), blur: true},
  {src: ai('toilet'), from: wk(12, 4) - 4, zoom: [1.16, 1.02]},
  {src: ai('door'), from: g(12, 'Remember') - 4, zoom: [1.3, 1.15], pos: '50% 55%'},
  {src: ph('cells'), from: S(13), photo: {bg: ai('court'), credit: CELLS, h: 560, w: 900}},
  {src: ai('court'), from: g(13, 'Shockley') - 4, zoom: [1.02, 1.14]},
  {src: ai('court'), from: S(14), zoom: [1.25, 1.1], pos: '50% 40%'},
  {src: ph('island'), from: S(15), blur: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const shotAt = (frame: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && frame >= SHOTS[i + 1].from) i++;
  return SHOTS[i];
};
const XF = 8;
const CTA_FROM = S(15);

const Blurred: React.FC<{src: string}> = ({src}) =>
  src.endsWith('.mp4') ? (
    <OffthreadVideo src={staticFile(src)} muted startFrom={100} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.5)', transform: 'scale(1.1)'}} />
  ) : (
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
  if (s.blur) {
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.src} />
      </AbsoluteFill>
    );
  }
  if (s.clip) {
    return (
      <AbsoluteFill style={{opacity: op, background: '#000'}}>
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={s.clip.start ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.5) 100%)'}} />
      </AbsoluteFill>
    );
  }
  if (s.photo) {
    const h = s.photo.h ?? 760;
    const w = s.photo.w ?? 860;
    const e = enter(frame, 0, 14);
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Blurred src={s.photo.bg} />
        <div style={{position: 'absolute', left: (1080 - w) / 2, top: 600 + (640 - h) / 2, width: w, transform: `scale(${(0.96 + 0.04 * e.s) * (1 + 0.04 * ease)}) rotate(-1.5deg)`, background: '#fffaf0', padding: 18, paddingBottom: 64, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile(s.src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: s.photo.pos ?? '50% 50%', display: 'block', filter: 'sepia(0.2) contrast(1.05)'}} />
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 16, fontFamily: F.mono, fontWeight: 800, fontSize: 18, color: INK, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden'}}>REAL PHOTO · {s.photo.credit}</div>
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

const Label: React.FC<{at: number; until: number; y: number; text: string; bg?: string; fg?: string; size?: number; x?: number}> = ({at, until, y, text, bg = PAPER_T, fg = INK, size = 44, x = 540}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at);
  const out = interpolate(frame, [until - 5, until], [1, 0], {extrapolateLeft: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, opacity: out, transform: `translate(-50%, 0) scale(${e.s})`, whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 24px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>;
};

const Question: React.FC<{at: number; until: number; text: string; color?: string; y?: number; size?: number}> = ({at, until, text, color = PAPER_T, y = 330, size = 100}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const fd = Math.max(1, Math.min(6, Math.floor((until - at) / 2) - 1));
  const o = interpolate(frame, [at, at + fd, until - fd, until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: o, fontFamily: F.head, fontSize: size, lineHeight: 1.02, color, textShadow: '0 6px 24px rgba(0,0,0,0.9)', transform: `translateY(${(1 - o) * 20}px)`}}>{text}</div>;
};

const During: React.FC<{at: number; until: number; children: React.ReactNode}> = ({at, until, children}) => {
  const frame = useCurrentFrame();
  return frame >= at && frame < until ? <>{children}</> : null;
};

/** Poster title on the very first frame (no fade-in: readable at frame 0). */
const Poster: React.FC<{until: number}> = ({until}) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 240, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: '#fff', background: RED, padding: '6px 18px'}}>ALCATRAZ · MAY 1946</div>
      <div style={{fontFamily: F.head, fontSize: 176, lineHeight: 0.95, color: PAPER_T, marginTop: 18, textShadow: '0 8px 30px rgba(0,0,0,0.95)'}}>THEY GOT<br /><span style={{color: HI}}>GUNS.</span></div>
    </div>
  );
};

/** The A/B/C quiz: options appear on the spoken letter; the answer lights up on the reveal. */
const Quiz: React.FC<{at: number; until: number; opts: [string, number][]; reveal: number}> = ({at, until, opts, reveal}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const e = enter(frame, at, 14);
  const out = interpolate(frame, [until - 6, until], [1, 0], {extrapolateLeft: 'clamp'});
  const shown = frame >= reveal;
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 560, opacity: out, transform: `scale(${e.s})`, transformOrigin: '50% 0'}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: RED, display: 'inline-block', padding: '6px 16px'}}>YOUR GUESS · COMMENT IT</div>
      <div style={{fontFamily: F.head, fontSize: 84, lineHeight: 1.02, color: PAPER_T, marginTop: 14, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>WHERE DID HE HIDE KEY 107?</div>
      {opts.map(([text, t], k) => {
        if (frame < t) return null;
        const eo = enter(frame, t, 10);
        const right = shown && k === 1;
        const wrong = shown && k !== 1;
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 22, background: right ? HI : PAPER_T, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${OVER}`, padding: '10px 22px', transform: `scale(${eo.s * (right ? 1.04 : 1)})`, transformOrigin: '0 50%', opacity: wrong ? 0.35 : 1}}>
            <div style={{fontFamily: F.head, fontSize: 80, lineHeight: 1, color: '#fff', background: right ? RED : INK, width: 96, textAlign: 'center', padding: '4px 0'}}>{'ABC'[k]}</div>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 58, color: INK}}>{text}</div>
            {right ? <div style={{marginLeft: 'auto', fontFamily: F.head, fontSize: 70, color: RED}}>✓</div> : null}
          </div>
        );
      })}
    </div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  if (s.photo || s.blur || frame >= CTA_FROM) return null;
  const text = s.clip ? '3D ILLUSTRATION' : 'AI ILLUSTRATION';
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>{text}</div>;
};

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wk(15, 15);
  const fol = wk(15, 21);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  if (frame < CTA_FROM) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,14,30,0.5)', opacity: interpolate(frame, [CTA_FROM, CTA_FROM + 10], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Question at={CTA_FROM + 2} until={w - 2} text="3 MEN. NEVER FOUND." y={280} size={100} />
      <Question at={w} until={END} text="THE ESCAPE" color={HI} y={300} size={110} />
      <div style={{position: 'absolute', left: 310, top: 470, width: 460, transform: `rotate(-2deg) scale(${enter(frame, CTA_FROM + 4).s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fffaf0', border: `8px solid ${INK}`, padding: 14, boxShadow: `14px 14px 0 ${OVER}`}}>
          <Img src={staticFile('battle/cta/alcatraz.jpg')} style={{width: '100%', height: 540, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: -40, top: -34, fontFamily: F.mono, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAPER_T, background: INK, padding: '4px 14px', whiteSpace: 'nowrap'}}>WATCH NEXT · ESCAPE FROM ALCATRAZ</div>
      </div>
      {frame >= w ? <Label at={w} until={END} y={1125} text="ON THIS CHANNEL" bg={HI} size={40} /> : null}
      {frame >= fol ? (
        <div style={{position: 'absolute', left: 540, top: 1245, transform: `translate(-50%, 0) scale(${enter(frame, fol).s * pulse})`, whiteSpace: 'nowrap', background: RED, color: PAPER_T, border: `7px solid ${INK}`, borderRadius: 999, padding: '4px 52px 8px', fontFamily: F.head, fontSize: 72, letterSpacing: 3, boxShadow: `8px 8px 0 ${INK}`}}>FOLLOW +</div>
      ) : null}
    </AbsoluteFill>
  );
};

const CHAPTER = ['THEY GOT GUNS', 'ONE SMALL KEY', 'THE SWEEPER', 'THE BAR SPREADER', 'THE GUN GALLERY', 'KEY 107', 'THE HOSTAGES', 'JAMMED', 'THE SHOOTING', 'THE MARINES', 'THE SIEGE', 'YOUR GUESS', 'THE ANSWER', 'THE END', 'THE SIXTH MAN', 'NEXT FILE'];
const DATE = ['MAY 1946', 'MAY 1946', 'ALCATRAZ', 'ALCATRAZ', '2 MAY 1946', '2 MAY 1946', '2 MAY 1946', '2 MAY 1946', '2 MAY 1946', '2 – 4 MAY 1946', '2 – 4 MAY 1946', 'KEY 107', 'KEY 107', '4 MAY 1946', 'THE VERDICT', '1962'];
const sceneAt = (frame: number) => {
  let i = 0;
  while (i + 1 < T.lines.length && frame >= S(i + 1)) i++;
  return i;
};
const HudLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  return <Hud caseNo="ALCATRAZ · THE BATTLE" chapter={CHAPTER[i]} date={DATE[i]} night />;
};


type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'az-current', vol: 0.2, until: S(1)},
  {at: 0, file: 'impact', vol: 0.45, shake: 8},
  {at: g(0, 'guns'), file: 'bt-rifle', vol: 0.35, shake: 4},
  {at: g(0, 'Marines'), file: 'bt-siren', vol: 0.18, until: S(1)},
  {at: g(1, 'key'), file: 'bt-jingle', vol: 0.4},
  {at: g(1, 'Alcatraz') - 4, file: 'az-horn', vol: 0.25},
  {at: g(1, 'toughest'), file: 'bt-slam', vol: 0.45, shake: 5},
  {at: g(2, 'swept'), file: 'lk-steps', vol: 0.25, until: g(2, 'gallery') - 4},
  {at: g(2, 'gallery') - 4, file: 'bt-whoosh', vol: 0.3},
  {at: g(2, 'armed'), file: 'bt-lock', vol: 0.35},
  {at: g(2, 'So'), file: 'heartbeat', vol: 0.3, until: S(3)},
  {at: g(3, 'bars'), file: 'bt-bar', vol: 0.4},
  {at: g(3, 'spreader'), file: 'bt-clink', vol: 0.45},
  {at: g(3, 'stopped'), file: 'bt-tick', vol: 0.25, until: S(4)},
  {at: g(4, 'forced'), file: 'bt-bar', vol: 0.5, shake: 5},
  {at: g(4, 'beat'), file: 'impact', vol: 0.45, shake: 6},
  {at: g(4, 'pistol'), file: 'bt-rifle', vol: 0.4},
  {at: g(4, 'Six'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: g(4, 'why'), file: 'heartbeat', vol: 0.3, until: S(5)},
  {at: g(5, 'key'), file: 'bt-jingle', vol: 0.4},
  {at: g(5, '107'), file: 'hit', vol: 0.45, shake: 4},
  {at: g(5, 'dock'), file: 'az-current', vol: 0.2, until: S(6)},
  {at: g(6, 'locked'), file: 'bt-slam', vol: 0.45, shake: 5},
  {at: g(6, 'searched'), file: 'bt-keys', vol: 0.4},
  {at: g(6, 'wasn'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: g(7, 'tried'), file: 'bt-keys', vol: 0.4},
  {at: g(7, 'key', 1), file: 'bt-lock', vol: 0.4},
  {at: g(7, 'jammed'), file: 'bt-lock', vol: 0.55, shake: 6},
  {at: g(7, 'What'), file: 'heartbeat', vol: 0.3, until: S(8)},
  {at: g(8, 'fire'), file: 'bt-rifle', vol: 0.45, shake: 7},
  {at: g(8, 'fire') + 9, file: 'bt-rifle', vol: 0.35, shake: 4},
  {at: g(8, 'Officers'), file: 'bt-siren', vol: 0.2, until: g(8, 'One', 1)},
  {at: g(8, 'One', 1), file: 'bt-tick', vol: 0.2, until: S(9)},
  {at: g(9, 'killed'), file: 'bt-rifle', vol: 0.4, shake: 5},
  {at: g(9, 'Marines') - 4, file: 'bt-whoosh', vol: 0.35},
  {at: g(9, 'drilled'), file: 'bt-drill', vol: 0.4, until: g(9, 'grenades') - 2},
  {at: g(9, 'grenades'), file: 'bt-grenade', vol: 0.55, shake: 10},
  {at: g(9, 'grenades') + 28, file: 'bt-boom', vol: 0.45, shake: 7},
  {at: S(10), file: 'bt-fire', vol: 0.22, until: S(11)},
  {at: g(10, 'two'), file: 'hit', vol: 0.4, shake: 3},
  {at: g(10, 'smoke') - 4, file: 'bt-blast', vol: 0.3, shake: 3},
  {at: S(11), file: 'bt-whoosh', vol: 0.3},
  {at: g(11, 'hid'), file: 'bt-jingle', vol: 0.35},
  {at: wk(11, 19), file: 'pop', vol: 0.4},
  {at: wk(11, 23), file: 'pop', vol: 0.4},
  {at: wk(11, 26), file: 'pop', vol: 0.4},
  {at: wk(11, 30), file: 'bt-tick', vol: 0.3, until: wk(12, 3)},
  {at: wk(12, 3), file: 'chime', vol: 0.45},
  {at: wk(12, 4) - 4, file: 'bt-plunge', vol: 0.45},
  {at: g(12, 'Remember'), file: 'riser', vol: 0.2, until: g(12, 'Because')},
  {at: g(12, 'never'), file: 'bt-slam', vol: 0.5, shake: 6},
  {at: g(13, '4th'), file: 'bt-whoosh', vol: 0.3},
  {at: g(13, 'dead'), file: 'impact', vol: 0.45, shake: 5},
  {at: g(13, 'gas'), file: 'lk-gavel', vol: 0.45},
  {at: g(13, 'But'), file: 'heartbeat', vol: 0.3, until: S(14)},
  {at: g(14, 'jury'), file: 'bm-gavel', vol: 0.45},
  {at: g(14, 'spared'), file: 'az-stamp', vol: 0.5, shake: 5},
  {at: S(15), file: 'swipe', vol: 0.4},
  {at: wk(15, 21), file: 'chime', vol: 0.35},
];
const SHAKES = SFX.filter((x) => x.shake);
const DIPS = [g(4, 'Six'), g(9, 'Marines'), wk(12, 3), g(14, 'spared')];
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

export const Battle: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>

      {/* 0 — hook: poster frame on the 3D island */}
      <Poster until={g(0, 'Marines') - 2} />
      <Label at={g(0, 'Marines')} until={S(1)} y={330} text="THE US MARINES WERE CALLED IN" bg={RED} fg="#fff" size={48} />
      {/* 1 — master loop: one small key */}
      <Question at={S(1)} until={g(1, 'Alcatraz') - 4} text="ONE SMALL KEY WRECKED IT ALL" color={HI} y={300} size={100} />
      <Label at={g(1, 'Alcatraz')} until={g(1, 'toughest') - 2} y={330} text="ALCATRAZ · MAY 1946" bg={HI} size={56} />
      <Label at={g(1, 'toughest')} until={S(2)} y={330} text="AMERICA'S TOUGHEST PRISON" size={52} />
      {/* 2 — Coy, the gun gallery */}
      <Label at={S(2) + 6} until={g(2, 'swept') - 2} y={330} text="BERNARD COY · BANK ROBBER" size={52} />
      <Label at={g(2, 'swept')} until={g(2, 'gallery') - 4} y={330} text="HE SWEPT THE CELLHOUSE" bg={HI} size={52} />
      <Label at={g(2, 'gallery') - 2} until={g(2, 'armed') - 2} y={330} text="THE GUN GALLERY" bg={HI} size={66} />
      <Label at={g(2, 'armed')} until={g(2, 'So') - 4} y={330} text="AN ARMED GUARD ABOVE EVERY CELL" size={42} />
      <Question at={g(2, 'So')} until={S(3)} text="HOW DO YOU BREAK INTO A CAGE?" color={HI} y={300} size={100} />
      {/* 3 — the bar spreader */}
      <Label at={g(3, 'answer')} until={g(3, 'From') - 4} y={330} text="THE ANSWER: THE BARS" bg={HI} size={56} />
      <Label at={g(3, 'homemade')} until={g(3, 'Then') - 4} y={330} text="A HOMEMADE BAR SPREADER" bg={HI} size={52} />
      <Label at={g(3, 'stopped')} until={S(4)} y={330} text="HE STOPPED EATING · LOST WEIGHT" size={44} />
      {/* 4 — through the bars */}
      <Label at={S(4) + 4} until={g(4, 'forced') - 2} y={330} text="2 MAY 1946" bg={HI} size={66} />
      <During at={g(4, 'forced')} until={g(4, 'squeezed') - 4}><Stamp text="BARS APART" at={g(4, 'forced')} x={540} y={900} size={130} /></During>
      <Label at={g(4, 'pistol')} until={g(4, 'Six') - 2} y={330} text="A PISTOL + A RIFLE" bg={RED} fg="#fff" size={56} />
      <During at={g(4, 'Six')} until={g(4, 'So') - 2}>
        <BigNum text="6" id="bt6" at={g(4, 'Six')} y={700} size={300} />
        <Label at={g(4, 'Six') + 6} until={g(4, 'So') - 2} y={1010} text="ARMED MEN" bg={HI} size={52} />
      </During>
      <Question at={g(4, 'So')} until={S(5)} text="SO WHY WEREN'T THEY FREE?" color={HI} y={300} size={104} />
      {/* 5 — key 107 */}
      <Label at={g(5, 'door')} until={g(5, '107') - 2} y={330} text="THE DOOR TO THE YARD" size={52} />
      <During at={g(5, '107')} until={g(5, 'Past') - 4}>
        <BigNum text="KEY 107" id="bt107" at={g(5, '107')} y={720} size={190} />
      </During>
      <Label at={g(5, 'dock')} until={S(6)} y={330} text="PAST IT: THE DOCK · A BOAT" bg={HI} size={48} />
      {/* 6 — hostages, no key */}
      <Label at={g(6, 'nine')} until={g(6, 'searched') - 2} y={330} text="9 OFFICERS · 2 CELLS" bg={RED} fg="#fff" size={56} />
      <Label at={g(6, 'searched')} until={g(6, 'Key', 1) - 4} y={330} text="EVERY KEY RING SEARCHED" size={50} />
      <During at={g(6, 'wasn')} until={S(7)}><Stamp text="NOT THERE" at={g(6, 'wasn')} x={540} y={900} size={130} /></During>
      {/* 7 — jammed */}
      <Label at={g(7, 'tried')} until={g(7, 'jammed') - 2} y={330} text="KEY AFTER KEY…" size={60} />
      <During at={g(7, 'jammed')} until={g(7, 'Six') - 4}><Stamp text="JAMMED" at={g(7, 'jammed')} x={540} y={900} size={170} /></During>
      <Label at={g(7, 'trapped')} until={g(7, 'What') - 2} y={330} text="TRAPPED IN THEIR OWN ESCAPE" bg={RED} fg="#fff" size={46} />
      <Question at={g(7, 'What')} until={S(8)} text="WHAT WOULD THEY DO?" color={HI} y={300} size={110} />
      {/* 8 — Cretzer opens fire */}
      <Label at={g(8, 'Joseph')} until={g(8, 'Officers') - 4} y={330} text="JOSEPH CRETZER OPENED FIRE" bg={RED} fg="#fff" size={48} />
      <Label at={g(8, 'Officers')} until={g(8, 'One', 1) - 2} y={330} text="OFFICERS BADLY WOUNDED" size={52} />
      <Label at={g(8, 'One', 1)} until={S(9)} y={330} text="ONE WOULD NOT SURVIVE" bg={RED} fg="#fff" size={52} />
      {/* 9 — Marines (3D) */}
      <Label at={g(9, 'killed')} until={g(9, 'Marines') - 4} y={330} text="ANOTHER OFFICER KILLED" bg={RED} fg="#fff" size={52} />
      <Label at={g(9, 'Marines')} until={g(9, 'drilled') - 2} y={330} text="THE US MARINES" bg={HI} size={72} />
      <Label at={g(9, 'drilled')} until={g(9, 'grenades') - 2} y={330} text="HOLES DRILLED IN THE ROOF" size={50} />
      <Label at={g(9, 'grenades')} until={S(10)} y={330} text="GRENADES DROPPED INSIDE" bg={RED} fg="#fff" size={50} />
      {/* 10 — the siege seen from the city */}
      <During at={g(10, 'two')} until={g(10, 'smoke') - 4}>
        <BigNum text="2 DAYS" id="bt2" at={g(10, 'two')} y={700} size={220} />
        <Label at={g(10, 'San')} until={g(10, 'smoke') - 4} y={960} text="SAN FRANCISCO WATCHED" bg={HI} size={48} />
      </During>
      <Label at={g(10, 'smoke')} until={S(11)} y={330} text="SMOKE OVER “THE ROCK”" size={56} />
      {/* 11 — the quiz */}
      <Question at={S(11)} until={g(11, 'The') - 2} text="SO WHERE WAS KEY 107?" color={HI} y={300} size={104} />
      <Label at={g(11, 'The')} until={wk(11, 17) - 2} y={330} text="THE OFFICER HID IT FIRST" size={52} />
      <Quiz at={wk(11, 17)} until={wk(12, 4) - 2} reveal={wk(12, 3)} opts={[['HE SWALLOWED IT', wk(11, 19)], ['IN A TOILET', wk(11, 23)], ['OUT A WINDOW', wk(11, 26)]]} />
      {/* 12 — the answer, master loop closes */}
      <Label at={g(12, 'toilet')} until={g(12, 'Remember') - 4} y={330} text="HIS CELL TOILET" bg={HI} size={66} />
      <Question at={g(12, 'Remember')} until={g(12, 'Because') - 2} text="THE KEY THAT WRECKED THE PLAN" color={HI} y={300} size={100} />
      <During at={g(12, 'never')} until={S(13)}><Stamp text="NEVER GOT OUT" at={g(12, 'never')} x={540} y={900} size={120} /></During>
      {/* 13 — the end of the six */}
      <Label at={g(13, '4th')} until={g(13, 'leaders') - 2} y={330} text="4 MAY 1946" bg={HI} size={66} />
      <Label at={g(13, 'leaders')} until={g(13, 'Shockley') - 4} y={330} text="COY · CRETZER · HUBBARD: DEAD" bg={RED} fg="#fff" size={44} />
      <Label at={g(13, 'Shockley')} until={g(13, 'But') - 2} y={330} text="SHOCKLEY + THOMPSON: EXECUTED 1948" size={40} />
      <Question at={g(13, 'But')} until={S(14)} text="AND THE SIXTH MAN?" color={HI} y={300} size={110} />
      {/* 14 — Carnes */}
      <Label at={S(14) + 4} until={g(14, 'spared') - 2} y={330} text="CLARENCE CARNES · AGE 19" bg={HI} size={52} />
      <During at={g(14, 'spared')} until={g(14, 'only', 1) - 2}><Stamp text="SPARED" at={g(14, 'spared')} x={540} y={900} size={170} /></During>
      <Label at={g(14, 'only', 1)} until={S(15)} y={330} text="THE ONLY ONE OF THE SIX TO SURVIVE" size={40} />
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
              <Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.14, s.from - 6 + fr)} />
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
      {play('music') ? <Audio src={staticFile('battle/music.mp3')} volume={(fr) => MIXER.music(fr)} /> : null}
    </AbsoluteFill>
  );
};

import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {f} from '../lib';
import {createMix} from '../mix';
import {ProgressBar} from '../ui';
import {CaptionBar, F, FONT_LOADS, HI, Hud, INK, OVER, RED, enter} from '../dossier/kit';
import {T} from './Video';

/**
 * Test cut (owner request 16 Dec 2026): the first ~30 s of Apollo 13 in an illustrated-story style
 * (full-frame AI illustrations, slow camera, numbers pinned inside the picture) instead of dossier cards.
 */
const g = (scene: number, word: string, nth = 0) => T.sceneStart(scene) + T.cues(scene).w(word, nth);
const END = T.sceneStart(3);
const LINES = T.lines.slice(0, 3);
const PAPER_T = '#f2e6cc';

type Shot = {src: string; from: number; zoom: [number, number]; pan: [number, number]; pos?: string; photo?: boolean};
const SHOTS: Shot[] = [
  {src: 'apollo13/ai/cabin.jpg', from: 0, zoom: [1.18, 1.06], pan: [0, 0]},
  {src: 'apollo13/ai/exterior.jpg', from: g(0, '200,000') - 4, zoom: [1.04, 1.16], pan: [-20, 20]},
  {src: 'apollo13/ai/gauge.jpg', from: g(0, 'oxygen') - 4, zoom: [1.05, 1.2], pan: [0, -20]},
  {src: 'apollo13/ai/control.jpg', from: T.sceneStart(1), zoom: [1.16, 1.04], pan: [10, 0]},
  {src: 'apollo13/ai/moon.jpg', from: g(1, 'And') - 4, zoom: [1.04, 1.14], pan: [0, 30]},
  {src: 'apollo13/ai/launch.jpg', from: T.sceneStart(2), zoom: [1.0, 1.12], pan: [0, -30]},
  {src: 'apollo13/photos/crew.jpg', from: g(2, 'crew') - 4, zoom: [1, 1.05], pan: [0, 0], photo: true},
];
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].from : END);
const XF = 8; // cross-fade frames

const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const len = shotEnd(i) - s.from + XF;
  const t = Math.min(1, frame / len);
  const ease = t * t * (3 - 2 * t);
  const z = s.zoom[0] + (s.zoom[1] - s.zoom[0]) * ease;
  const op = interpolate(frame, [0, XF], [i === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  if (s.photo) {
    // Real photo: blurred launch art behind, the photo as a framed print.
    return (
      <AbsoluteFill style={{opacity: op, background: INK}}>
        <Img src={staticFile('apollo13/ai/launch.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.45)', transform: 'scale(1.1)'}} />
        <div style={{position: 'absolute', left: 90, top: 470, width: 900, transform: `scale(${z}) rotate(-1.5deg)`, background: '#fffaf0', padding: 18, paddingBottom: 60, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile(s.src)} style={{width: '100%', height: 760, objectFit: 'cover', objectPosition: '50% 60%', display: 'block'}} />
          <div style={{position: 'absolute', left: 22, bottom: 14, fontFamily: F.mono, fontWeight: 800, fontSize: 22, color: INK, opacity: 0.7}}>REAL PHOTO · NASA · public domain</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `translate(${s.pan[0] * ease}px, ${s.pan[1] * ease}px) scale(${z})`}} />
      {/* soft vignette + darker bottom so captions stay readable */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** A label pinned to something in the picture: a dot, a leader line and a tag. */
const Tag: React.FC<{at: number; x: number; y: number; dx?: number; dy?: number; text: string; bg?: string; fg?: string; size?: number; until?: number}> = ({at, x, y, dx = 0, dy = -120, text, bg = PAPER_T, fg = INK, size = 46, until}) => {
  const frame = useCurrentFrame();
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const e = enter(frame, at);
  const line = Math.min(1, (frame - at) / 8);
  const tx = x + dx;
  const ty = y + dy;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={12 + 4 * Math.sin(frame / 5)} fill="none" stroke={bg} strokeWidth={5} />
        <circle cx={x} cy={y} r={7} fill={bg} />
        <line x1={x} y1={y} x2={x + (tx - x) * line} y2={y + (ty - y) * line} stroke={bg} strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: tx, top: ty, transform: `translate(-50%, ${dy > 0 ? '0' : '-100%'}) scale(${e.s})`, transformOrigin: dy > 0 ? '50% 0' : '50% 100%', whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: '8px 22px', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${OVER}`}}>{text}</div>
    </>
  );
};

/** Big centred line over a picture (for the spoken questions). */
const Question: React.FC<{at: number; until: number; text: string; color?: string; y?: number}> = ({at, until, text, color = PAPER_T, y = 330}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const o = interpolate(frame, [at, at + 6, until - 6, until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', opacity: o, fontFamily: F.head, fontSize: 104, lineHeight: 1.02, color, textShadow: '0 6px 24px rgba(0,0,0,0.85)', transform: `translateY(${(1 - o) * 20}px)`}}>{text}</div>
  );
};

const AiLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const photo = frame >= SHOTS[SHOTS.length - 1].from;
  if (photo) return null;
  return <div style={{position: 'absolute', right: 40, top: 1300, fontFamily: F.mono, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: '#fff', opacity: 0.75, background: 'rgba(0,0,0,0.45)', padding: '4px 10px'}}>AI ILLUSTRATION</div>;
};

const Flash: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 2, at + 10], [0, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff3c4', opacity: o}} />;
};

type Fx = {at: number; file: string; vol: number; until?: number; shake?: number};
const SFX: Fx[] = [
  {at: 0, file: 'lk-blast', vol: 0.5, shake: 16},
  {at: 0, file: 'lk-drone', vol: 0.22, until: g(1, 'How')},
  {at: g(0, '200,000'), file: 'whoosh2', vol: 0.35},
  {at: g(0, 'oxygen') - 4, file: 'lk-static', vol: 0.2, until: T.sceneStart(1)},
  {at: g(0, 'pouring'), file: 'heartbeat', vol: 0.25, until: T.sceneStart(1) + 10},
  {at: T.sceneStart(1), file: 'hit', vol: 0.45, shake: 6},
  {at: g(1, 'And') - 4, file: 'whoosh', vol: 0.35},
  {at: g(1, 'record'), file: 'riser', vol: 0.22, until: T.sceneStart(2)},
  {at: T.sceneStart(2), file: 'impact', vol: 0.4, shake: 6},
  {at: g(2, 'crew') - 4, file: 'swipe', vol: 0.35},
  {at: g(2, 'supposed'), file: 'hit', vol: 0.4, shake: 4},
];
const SHAKES = SFX.filter((x) => x.shake);
const MIXER = createMix(LINES, END, {dips: [0], musicGain: 0.85, musicUnderVoice: 0.65});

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

export const ILLUS_FRAMES = END;

export const Apollo13Illus: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((x) => document.fonts.load(x)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={shotEnd(i) - s.from + XF}>
            <ShotView s={s} i={i} />
          </Sequence>
        ))}
      </Camera>
      <Flash at={0} />
      {/* numbers live inside the pictures */}
      <Tag at={g(0, '200,000')} x={560} y={880} dx={-180} dy={240} text="200,000 MILES FROM EARTH" bg={HI} until={g(0, 'oxygen') - 4} size={42} />
      <Tag at={g(0, 'Three')} x={640} y={600} dx={150} dy={-220} text="3 MEN ON BOARD" until={g(0, 'oxygen') - 4} size={42} />
      <Tag at={g(0, 'oxygen')} x={360} y={700} dx={200} dy={-250} text="O₂ PRESSURE → 0" bg={RED} fg="#fff" until={T.sceneStart(1)} />
      <Question at={T.sceneStart(1) + 4} until={g(1, 'And') - 4} text="HOW DO YOU BRING THEM HOME?" y={960} />
      <Question at={g(1, 'record')} until={T.sceneStart(2)} text="A RECORD NO HUMAN BEAT FOR 56 YEARS" color={HI} y={430} />
      <Tag at={T.sceneStart(2) + 6} x={630} y={400} dx={-170} dy={230} text="APRIL 1970 · APOLLO 13" bg={HI} until={g(2, 'crew') - 4} />
      <Tag at={g(2, 'landing')} x={650} y={900} dx={-200} dy={180} text="NASA'S 3RD MOON LANDING" until={g(2, 'crew') - 4} size={40} />
      {frame >= g(2, 'Lovell') ? <Tag at={g(2, 'Lovell')} x={330} y={850} dx={0} dy={300} text="LOVELL" size={38} /> : null}
      {frame >= g(2, 'Haise') ? <Tag at={g(2, 'Haise')} x={740} y={870} dx={0} dy={280} text="HAISE" size={38} /> : null}
      {frame >= g(2, 'Swigert') ? <Tag at={g(2, 'Swigert')} x={520} y={660} dx={0} dy={-120} text="SWIGERT" bg={RED} fg="#fff" size={44} /> : null}
      <AiLabel />
      <Hud caseNo="SURVIVED #2 · APOLLO 13" chapter="TEST · ILLUSTRATED" date="13 APR 1970" night />
      <CaptionBar lines={LINES} />
      <ProgressBar total={END} color={RED} />
      {play('voice')
        ? LINES.map((line) => (
            <Sequence key={line.index} from={f(line.start)}>
              <Audio src={staticFile(line.file)} />
            </Sequence>
          ))
        : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} volume={(fr) => MIXER.fx(x.vol, x.at + fr)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('apollo13/music.mp3')} volume={(fr) => MIXER.music(fr) * interpolate(fr, [END - 30, END], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /> : null}
    </AbsoluteFill>
  );
};

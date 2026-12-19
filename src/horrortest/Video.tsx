// Test: 2D "cut-out" Hindi horror cartoon (16:9) — AI stills (ElevenLabs) animated in Remotion:
// eye blinks + voice-driven mouth on the grandmother, candle/lantern flicker, slow camera moves, Hindi word captions.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/hind/devanagari-700.css';
import data from './words.json';

const FPS = 30;
const S = 1.5; // 1280×720 stills → 1920×1080
const W = data.words as number[][];
const TOKENS = (data.lines as {text: string}[]).flatMap((l, li) => l.text.split(' ').map((t) => ({t, li})));
export const HORROR_FRAMES = Math.round(24.6 * FPS);
const CUTS = [0, 6.6, 13.6, 19.6].map((t) => Math.round(t * FPS));

const ease = (x: number) => x * x * (3 - 2 * x);
const prog = (f: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (f - a) / (b - a))));

/** Lip flap: open while a word of line 0 is being said, with a syllable wobble. */
const mouthOpen = (t: number) => {
  for (let i = 0; i < 14; i++) {
    const [a, b] = W[i];
    if (t >= a && t <= b) return 0.45 + 0.55 * Math.abs(Math.sin((t - a) * 22));
  }
  return 0;
};
const blink = (f: number) => {
  const k = f % 96;
  return k < 2 ? 1 : k < 4 ? 0.6 : 0;
};

const Still: React.FC<{src: string; from: number; to: number; zoom: [number, number]; ox?: [number, number]; oy?: [number, number]; children?: React.ReactNode}> = ({src, from, to, zoom, ox = [0, 0], oy = [0, 0], children}) => {
  const f = useCurrentFrame();
  const t = prog(f, from, to);
  const z = zoom[0] + (zoom[1] - zoom[0]) * t;
  const x = ox[0] + (ox[1] - ox[0]) * t;
  const y = oy[0] + (oy[1] - oy[0]) * t;
  return (
    <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: '50% 50%'}}>
      <Img src={staticFile(src)} style={{width: 1920, height: 1080}} />
      {children}
    </AbsoluteFill>
  );
};

const Glow: React.FC<{x: number; y: number; r: number; color: string; base?: number}> = ({x, y, r, color, base = 0.35}) => {
  const f = useCurrentFrame();
  const a = base + 0.12 * Math.sin(f * 0.9) + 0.08 * Math.sin(f * 2.3 + 1);
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: a, mixBlendMode: 'screen'}} />;
};

const DadiFace: React.FC = () => {
  const f = useCurrentFrame();
  const b = blink(f);
  const m = mouthOpen(f / FPS);
  const lid = (cx: number) => (
    <div style={{position: 'absolute', left: (cx - 11) * S, top: (323 - 7) * S, width: 22 * S, height: 14 * S * b, background: 'rgb(150,84,48)', borderBottom: b > 0 ? '3px solid rgb(60,30,18)' : 'none', borderRadius: '45% 45% 40% 40%'}} />
  );
  return (
    <>
      {lid(621)}
      {lid(669)}
      {m > 0 ? <div style={{position: 'absolute', left: (645 - 12) * S, top: (367 - 1) * S, width: 24 * S, height: (2 + 8 * m) * S, background: 'rgb(58,22,16)', borderRadius: '50%', border: '2px solid rgb(40,16,10)'}} /> : null}
    </>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let cur = -1;
  for (let i = 0; i < W.length; i++) if (t >= W[i][0] - 0.05) cur = i;
  if (cur < 0) return null;
  const end = W[cur][1];
  if (t > end + 0.9 && (cur === W.length - 1 || t < W[cur + 1][0] - 0.05)) return null;
  const g0 = Math.floor(cur / 4) * 4;
  const group = TOKENS.slice(g0, g0 + 4).map((x, k) => ({...x, i: g0 + k})).filter((x) => x.li === TOKENS[cur].li);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: '"Hind", sans-serif', fontWeight: 700, fontSize: 64, lineHeight: 1.3}}>
      <span style={{background: 'rgba(0,0,0,0.55)', padding: '6px 26px 2px', borderRadius: 14}}>
        {group.map((x) => (
          <span key={x.i} style={{color: x.i === cur ? '#ffd23f' : x.i < cur ? '#ffffff' : 'rgba(255,255,255,0.55)', marginRight: 18}}>{x.t}</span>
        ))}
      </span>
    </div>
  );
};

export const HorrorTest: React.FC = () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    document.fonts.load('700 64px "Hind"').then(() => continueRender(handle));
  }, [handle]);
  const smile = Math.round(19.9 * FPS);
  const shake = f >= Math.round(21.15 * FPS) && f < Math.round(21.15 * FPS) + 14 ? Math.sin(f * 3) * 8 * (1 - (f - Math.round(21.15 * FPS)) / 14) : 0;
  const black = interpolate(f, [HORROR_FRAMES - 30, HORROR_FRAMES - 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Sequence from={CUTS[0]} durationInFrames={CUTS[1]}>
        <Still src="horrortest/dadi.png" from={0} to={CUTS[1]} zoom={[1.05, 1.32]} oy={[0, 110]}>
          <Glow x={172 * S} y={420 * S} r={230} color="#ffb347" />
          <DadiFace />
        </Still>
      </Sequence>
      <Sequence from={CUTS[1]} durationInFrames={CUTS[2] - CUTS[1]}>
        <Still src="horrortest/corridor.png" from={0} to={CUTS[2] - CUTS[1]} zoom={[1.08, 1.3]} ox={[120, -260]}>
          <Glow x={546 * S} y={262 * S} r={200} color="#ffb347" base={0.45} />
        </Still>
      </Sequence>
      <Sequence from={CUTS[2]} durationInFrames={CUTS[3] - CUTS[2]}>
        <Still src="horrortest/mirror.png" from={0} to={CUTS[3] - CUTS[2]} zoom={[1.0, 1.18]} ox={[0, -20]} oy={[0, 24]}>
          <Glow x={852} y={510} r={170} color="#ffb347" base={0.45} />
          <Glow x={993} y={540} r={120} color="#ffb347" base={0.35} />
        </Still>
      </Sequence>
      <Sequence from={CUTS[3]}>
        <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
          <Still src="horrortest/mirror.png" from={0} to={HORROR_FRAMES - CUTS[3]} zoom={[1.6, 2.3]} ox={[-179, -257]} oy={[216, 310]} />
        </AbsoluteFill>
      </Sequence>
      {/* vignette, red pulse on the last beat */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.75) 100%)'}} />
      {f >= smile ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(120,0,0,0.45) 100%)', opacity: 0.6 + 0.4 * Math.sin(f / 6)}} /> : null}
      <Captions />
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      <Audio src={staticFile('horrortest/vo.mp3')} />
      <Audio src={staticFile('sfx/lk-drone.wav')} volume={0.18} />
      <Sequence from={CUTS[1]} durationInFrames={CUTS[2] - CUTS[1]}>
        <Audio src={staticFile('sfx/lk-rain.wav')} volume={0.12} />
      </Sequence>
      <Sequence from={CUTS[2]}>
        <Audio src={staticFile('sfx/heartbeat.wav')} volume={0.25} />
      </Sequence>
      <Sequence from={CUTS[2]}>
        <Audio src={staticFile('sfx/whoosh2.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={Math.round(21.15 * FPS)}>
        <Audio src={staticFile('sfx/impact.wav')} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

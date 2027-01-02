import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/inter/800.css';
import {Line} from '../lib';
import {Captions} from '../ui';
import timings from './timings.json';

const FPS = 30;
export const TEASER_CLIP = 67.53; // seconds of public/aquiry/teaser-cut.mp4
const END = 3.2;
export const TEASER_FRAMES = Math.ceil((TEASER_CLIP + END) * FPS);
const D = 'Anton, Impact, sans-serif';
const YEL = '#f2c14e';
const LASER = '#38f9d7';
const CLIP = staticFile('aquiry/teaser-cut.mp4');
// Segment labels (seconds into the clip): hook → laser → 2026 discovery.
// Re-timed caption lines for the cut: [first line, last line, source start (s), offset in clip (s)].
const SEGS: [number, number, number, number][] = [[0, 2, 0.25, 0], [27, 29, 254.35, 27.2], [33, 33, 308.4, 50.35], [35, 35, 324.15, 56.4]];
const LINES: Line[] = SEGS.flatMap(([a, b, src, off]) =>
  (timings.lines as Line[]).slice(a, b + 1).map((l) => {
    const sh = (x: number) => x - src + off;
    return {...l, start: sh(l.start), sentences: l.sentences.map((s) => ({...s, start: sh(s.start), end: sh(s.end), words: s.words.map((w) => ({...w, start: sh(w.start), end: sh(w.end)}))}))};
  }),
);
const LABELS: [number, string][] = [[0, 'THE LEGEND'], [27.2, 'THE LASER'], [50.35, 'THE 2026 DISCOVERY']];

const Pill: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1 + 0.04 * Math.sin(frame / 5);
  return (
    <div style={{position: 'absolute', top: 1450, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <div style={{transform: `scale(${s})`, fontFamily: 'Inter', fontWeight: 800, fontSize: 52, color: '#fff', background: '#e62117', padding: '14px 44px', borderRadius: 60, border: '5px solid #000', boxShadow: '0 10px 30px #000a'}}>▶ FULL 7-MIN DOCUMENTARY</div>
      <div style={{fontFamily: D, fontSize: 46, color: '#fff', textShadow: '0 4px 12px #000'}}>TAP THE VIDEO LINK BELOW ↓</div>
    </div>
  );
};

export const AquiryTeaser: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('400 80px Anton'), document.fonts.load('800 40px Inter')]).then(() => continueRender(handle));
  }, [handle]);
  const label = [...LABELS].reverse().find(([s]) => t >= s)?.[1] ?? '';
  const ended = t >= TEASER_CLIP;
  return (
    <AbsoluteFill style={{background: '#05080c'}}>
      <Sequence durationInFrames={Math.ceil(TEASER_CLIP * FPS)}>
        <AbsoluteFill>
          <OffthreadVideo src={CLIP} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(0.35)', transform: 'scale(1.15)'}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: -80, top: 560, width: 1240, height: 596, overflow: 'hidden', boxShadow: `0 0 0 6px ${LASER}55, 0 30px 80px #000`}}>
          <OffthreadVideo src={CLIP} style={{width: 1240, height: 698, display: 'block'}} />
        </div>
      </Sequence>
      {!ended ? (
        <>
          <div style={{position: 'absolute', top: 120, left: 40, right: 40, textAlign: 'center', fontFamily: D, lineHeight: 0.95, textShadow: '0 8px 24px #000'}}>
            <div style={{fontSize: 120, color: '#fff'}}>3 MILLION PEOPLE</div>
            <div style={{fontSize: 96, color: YEL}}>HIDDEN UNDER THE AMAZON</div>
          </div>
          <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{fontFamily: D, fontSize: 46, letterSpacing: 4, color: '#05080c', background: LASER, padding: '2px 26px'}}>{label}</div>
          </div>
          <Captions lines={LINES} accent={YEL} top={1190} size={78} side={60} />
          <Pill />
        </>
      ) : (
        <AbsoluteFill style={{alignItems: 'center'}}>
          <div style={{position: 'absolute', top: 260, left: 40, right: 40, textAlign: 'center', fontFamily: D, fontSize: 120, lineHeight: 0.95, color: '#fff', textShadow: '0 8px 24px #000'}}>
            WATCH THE<br /><span style={{color: YEL}}>FULL STORY</span>
          </div>
          <div style={{position: 'absolute', top: 620, left: 60, width: 960, height: 540, border: '8px solid #fff', boxShadow: '0 30px 80px #000'}}>
            <Img src={staticFile('aquiry/thumb.png')} style={{width: '100%', height: '100%'}} />
          </div>
          <Pill />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

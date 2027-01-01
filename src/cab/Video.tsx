import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/latin-400.css';
import '@fontsource/mukta/latin-800.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import shots from './shots.json';
import timings from './timings.json';

/**
 * Hindi horror short #5 for the channel "Khaufzada": "Cab mein akeli ho. UTROGI?". FICTION, dialogue only, Hinglish captions.
 * Cartoon figures with ink lines lit by small lamps, built and acted in Blender (`scripts/cab3d/film.py`, which also writes shots.json); voices: `scripts/cab3d/voices.py`.
 * Two countdowns (GHAR 9 > 6 > 14 minutes, red signal 10 > 1), one scare, last line = first line.
 */
export const T = createTimeline(timings);
const words = (l: number) => T.lines[l].sentences.flatMap((s) => s.words);
const wk = (l: number, k: number) => f(words(l)[k].start);
const we = (l: number, k: number) => f(words(l).at(k)!.end);
const END = T.totalFrames;
const SH = shots.shots as [number, number, string][];
/** The whip lands on her face. */
const J = shots.J;
const at = (name: string) => SH.find(([, , n]) => n === name)![0];
const CARD = at('card');
/** The signal turns green; the number on screen counts the seconds down to this frame. */
const GREEN = at('unlock') + 9;
const C = {bone: '#e9e2d3', red: '#e0262c', dim: '#a9a294'};
const DISP = '"Anton", sans-serif';
const TEXT = '"Mukta", sans-serif';
const SH_ = '0 0 26px #000, 0 0 9px #000, 0 4px 0 #000';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Film: React.FC = () => {
  const frame = useCurrentFrame();
  // while the lock is down, crop the strip under the door panel
  const k = frame >= at('lock') ? interpolate(frame, [at('lock') + 12, at('lock') + 18, at('handle') - 0.5, at('handle')], [1, 1.06, 1.06, 1], clamp) : 1;
  return <OffthreadVideo src={staticFile('cab/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: '50% 0%'}} />;
};
const QUIET = ['off', 'still', 'scare', 'lock', 'whip'];
const CUTS = SH.slice(1).filter(([, , n]) => !QUIET.includes(n) && n !== 'card').map((s) => s[0]);

const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%), linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,.45))'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
        <svg width="1080" height="1920">
          <filter id="cabgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#cabgrain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** White flash and a shake that dies out on the hit; a hard cut to black before the card. */
const Hit: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - J;
  if (d >= 0 && d < 4) return <AbsoluteFill style={{background: '#fff', opacity: 0.7 - d * 0.18}} />;
  return null;
};

/** Head line at the top: title, minutes to home, CLICK!, the red signal. One thing at a time. */
const Top: React.FC = () => {
  const frame = useCurrentFrame();
  const big = (text: React.ReactNode, a: number, size = 84, b = 1e9) => {
    const p = interpolate(frame - a, [0, 3, 6], [1.35, 0.97, 1], clamp);
    const o = interpolate(frame, [b - 6, b], [1, 0], clamp);
    return <div style={{position: 'absolute', top: 232 - size * 0.85, left: 0, right: 0, textAlign: 'center', fontFamily: DISP, fontSize: size, lineHeight: 1.2, letterSpacing: 1, color: C.bone, textShadow: SH_, transform: `scale(${a === 0 ? 1 : p})`, opacity: o}}>{text}</div>;
  };
  const red = (x: React.ReactNode) => <span style={{color: C.red}}>{x}</span>;
  const snap = at('map14') + 12;
  if (frame < at('whip')) return big(<>CAB MEIN AKELI HO. {red('UTROGI?')}</>, 0, 86, at('whip'));
  if (frame >= wk(2, 4) - 2 && frame < at('window')) return big('GHAR · 9 MINUTE', wk(2, 4) - 2, 72, at('window'));
  if (frame >= at('map6') + 6 && frame < snap) return big('GHAR · 6 MINUTE', at('map6') + 6, 72);
  if (frame >= snap && frame < at('floor')) return big(<>GHAR · {red('14 MINUTE')}</>, snap, 84, at('floor'));
  if (frame >= at('lock') + 16 && frame < at('handle')) return big(red('CLICK!'), at('lock') + 16, 128);
  const left = Math.ceil((GREEN - frame) / 30);
  if (left <= 10 && left >= 1) {
    const q = 1 - ((GREEN - frame) % 30 || 30) / 30;
    return <div style={{position: 'absolute', top: 104, left: 0, right: 0, textAlign: 'center', fontFamily: DISP, fontSize: 196, lineHeight: 1.1, color: '#ff2018', textShadow: '0 0 60px #ff1a10, 0 0 12px #000', transform: `scale(${1 + 0.22 * Math.max(0, 1 - q * 5)})`}}>{left}</div>;
  }
  if (frame >= at('agli') + 6 && frame < CARD - 30) return big('AGLI RAAT', at('agli') + 6, 76, at('dono2') + 10);
  return null;
};

/** The choice the viewer carries through the story; the lock strikes one answer out, Neha picks the other. */
const Choice: React.FC = () => {
  const frame = useCurrentFrame();
  const struck = at('lock') + 18;
  const night2 = frame >= at('agli');
  const go = frame >= wk(14, 0) && !night2;
  const o = night2 ? interpolate(frame, [at('agli') + 10, at('agli') + 20, CARD - 34, CARD - 28], [0, 1, 1, 0], clamp) : interpolate(frame, [at('run') - 2, at('run') + 8], [1, 0], clamp);
  if (o <= 0) return null;
  const line = night2 ? 0 : interpolate(frame, [struck, struck + 7], [0, 1], clamp);
  const box: React.CSSProperties = {position: 'relative', flex: 1, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISP, fontSize: 50, letterSpacing: 3, color: C.bone, border: '3px solid rgba(233,226,211,.42)', background: 'rgba(0,0,0,.5)'};
  const pulse = go ? 0.5 + 0.5 * Math.sin((frame - wk(14, 0)) * 0.7) : 0;
  return (
    <div style={{position: 'absolute', top: 335, left: 70, right: 70, display: 'flex', gap: 28, opacity: o}}>
      <div style={{...box, opacity: 1 - 0.4 * line}}>
        BAITHI RAHOGI
        {line > 0 ? (
          <svg viewBox="0 0 450 112" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}} fill="none" stroke="#c4141b" strokeWidth={9} strokeLinecap="round">
            <path d="M14 78C120 50 300 44 438 26M24 92C160 62 300 66 430 44" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
          </svg>
        ) : null}
      </div>
      <div style={{...box, ...(go ? {background: `rgba(176,18,24,${0.75 + 0.25 * pulse})`, border: '3px solid #ff5a50', color: '#fff', transform: `scale(${1.03 + 0.03 * pulse})`} : {})}}>UTAR JAOGI</div>
    </div>
  );
};

/** One short phrase at a time; every word lights up when it is spoken, the key word is red. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  for (const l of timings.lines) {
    type W = {w: string; start: number; end: number; red?: number};
    const all = l.sentences.map((s) => s.words as W[]);
    const parts: W[][] = [];
    for (const s of all) {
      if (parts.length && (parts.at(-1)!.length <= 2 || s.length <= 1) && parts.at(-1)!.length + s.length <= 7) parts[parts.length - 1] = [...parts.at(-1)!, ...s];
      else parts.push(s);
    }
    for (const [i, p] of parts.entries()) {
      const next = parts[i + 1]?.[0].start ?? 1e9;
      if (t < p[0].start - 0.08 || t > Math.min(p.at(-1)!.end + 0.3, next - 0.08)) continue;
      return (
        <div style={{position: 'absolute', top: l.index === 10 ? 1470 : 1392, left: 80, right: 80, textAlign: 'center', fontFamily: TEXT, fontWeight: 800}}>
          <div style={{color: C.dim, fontSize: 35, letterSpacing: 7, textShadow: SH_}}>{l.who}</div>
          <div style={{fontSize: 76, lineHeight: 1.1, marginTop: 4, textShadow: SH_}}>
            {p.map((w, k) => (
              <React.Fragment key={k}>
                <span style={{color: w.red ? C.red : '#f6f1e6', opacity: t >= w.start - 0.04 ? 1 : 0.38}}>{w.w}</span>{' '}
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    }
  }
  return null;
};

const Tag: React.FC = () => <div style={{position: 'absolute', left: 60, top: 58, fontFamily: TEXT, fontWeight: 800, fontSize: 27, letterSpacing: 2, color: C.dim, textShadow: SH_}}>KAALPANIK KAHANI · FICTION</div>;

const OPTS: [string, string][] = [['A', '“Aap dono” sunte hi'], ['B', 'Phone milne par'], ['C', 'Signal par']];
const Card: React.FC = () => {
  const frame = useCurrentFrame() - CARD;
  if (frame < 0) return null;
  const k = (a: number) => interpolate(frame - a, [0, 7], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: interpolate(frame, [6, 20], [1, 0.52], clamp)}} />
      <div style={{position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center', fontFamily: DISP, fontSize: 132, lineHeight: 1.12, color: C.bone, textShadow: SH_, opacity: k(12), transform: `scale(${1.15 - 0.15 * k(12)})`}}>TUM KAB <span style={{color: C.red}}>UTARTE?</span></div>
      {OPTS.map(([a, x], i) => (
        <div key={a} style={{position: 'absolute', top: 620 + i * 158, left: 90, right: 90, height: 130, display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,.66)', border: '3px solid rgba(233,226,211,.42)', opacity: k(24 + i * 9), transform: `translateX(${(1 - k(24 + i * 9)) * -70}px)`}}>
          <div style={{width: 130, textAlign: 'center', fontFamily: DISP, fontSize: 78, color: C.red}}>{a}</div>
          <div style={{fontFamily: TEXT, fontWeight: 800, fontSize: 62, color: '#f6f1e6'}}>{x}</div>
        </div>
      ))}
      <div style={{position: 'absolute', top: 1130, left: 0, right: 0, textAlign: 'center', fontFamily: TEXT, fontWeight: 800, fontSize: 54, color: C.dim, opacity: k(54)}}>Comment mein A, B ya C likho</div>
      <div style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: k(64)}}>
        <Img src={staticFile('khaufzada/profile-picture.jpg')} style={{width: 150, height: 150, borderRadius: '50%', border: `4px solid ${C.red}`}} />
        <div style={{fontFamily: DISP, fontSize: 80, color: '#fff', lineHeight: 1.1}}>FOLLOW<br />KHAUFZADA</div>
      </div>
    </AbsoluteFill>
  );
};

type Fx = {at: number; file: string; vol: number; until?: number; loop?: boolean};
const RAW = ['ku-sting', 'impact', 'lc-boom'];
const ticks: Fx[] = Array.from({length: 10}, (_, i) => ({at: GREEN - 30 * (10 - i), file: 'cb-tick', vol: 0.34 + i * 0.03}));
const SFX: Fx[] = [
  {at: 0, file: 'ku-boom', vol: 0.55},
  {at: 0, file: 'cb-road', vol: 0.34, until: at('above'), loop: true},
  {at: 0, file: 'ht-rain', vol: 0.2, until: CARD - 28, loop: true},
  {at: wk(0, 2) - 2, file: 'ku-boom', vol: 0.5},
  {at: at('whip') + 5, file: 'whoosh', vol: 0.5},
  {at: at('whip') + 14, file: 'ku-boom', vol: 0.55},
  {at: at('ammi') - 6, file: 'm2-ping', vol: 0.2},
  {at: wk(3, 5) + 4, file: 'rc-sob', vol: 0.3, until: at('off') + 8, loop: true},
  {at: at('off') + 9, file: 'ch-switch', vol: 0.5},
  {at: at('off') + 24, file: 'ku-heart', vol: 0.34, until: at('window'), loop: true},
  {at: at('window') + 78, file: 'cb-write', vol: 0.5},
  {at: at('window') + 80, file: 'ku-rev', vol: 0.25},
  {at: at('writes') + 4, file: 'cb-write', vol: 0.75},
  {at: at('eyes'), file: 'ku-boom', vol: 0.5},
  // the cab leaves the road
  {at: at('map6') + 4, file: 'm2-ping', vol: 0.18},
  {at: at('above'), file: 'di-carpass', vol: 0.45},
  {at: at('above'), file: 'rain', vol: 0.3, until: at('map14'), loop: true},
  {at: at('map14'), file: 'cb-road', vol: 0.34, until: at('signal') + 20, loop: true},
  {at: at('map14') + 9, file: 'whoosh', vol: 0.45},
  {at: at('map14') + 12, file: 'impact', vol: 0.4},
  // her phone
  {at: at('floor') + 11, file: 'cb-buzz', vol: 0.75, until: at('papa'), loop: true},
  {at: at('papa'), file: 'cb-buzz', vol: 0.5, until: at('sunna') + 4, loop: true},
  {at: wk(9, 0) - 4, file: 'ku-boom', vol: 0.5},
  {at: at('sunna') + 6, file: 'ch-switch', vol: 0.4},
  {at: at('baal') + 22, file: 'rc-sob', vol: 0.42, until: at('lock') - 4, loop: true},
  {at: wk(10, 2) - 2, file: 'ku-boom', vol: 0.4},
  // locked in
  {at: at('lock') + 13, file: 'whoosh', vol: 0.4},
  {at: at('lock') + 16, file: 'bm-lock', vol: 0.85},
  {at: at('lock') + 16, file: 'impact', vol: 0.45},
  {at: at('handle') + 6, file: 'bt-jingle', vol: 0.3, until: at('mirror')},
  {at: at('handle'), file: 'ku-heart', vol: 0.4, until: at('signal'), loop: true},
  {at: wk(12, 6) - 3, file: 'ku-boom', vol: 0.5},
  {at: at('signal') + 4, file: 'di-screech', vol: 0.14},
  ...ticks,
  {at: at('hand') + 8, file: 'ku-rev', vol: 0.35},
  {at: at('hand') + 42, file: 'ku-boom', vol: 0.6},
  {at: at('hand') + 44, file: 'ku-gasp', vol: 0.3},
  {at: wk(14, 0) - 3, file: 'ku-boom', vol: 0.55},
  {at: at('unlock') + 8, file: 'bk-latch', vol: 0.8},
  {at: at('unlock') + 24, file: 'ct-cardoor', vol: 0.6},
  {at: at('run'), file: 'rain', vol: 0.34, until: at('khaali'), loop: true},
  {at: at('run') + 2, file: 'ku-pant', vol: 0.35, until: at('run') + 110},
  {at: at('run') + 4, file: 'lk-steps', vol: 0.4, until: at('run') + 84},
  // the empty seat
  {at: at('khaali'), file: 'st-creak', vol: 0.16},
  {at: at('khaali') + 26, file: 'ku-boom', vol: 0.45},
  {at: J - 1, file: 'ku-sting', vol: 1},
  {at: J, file: 'impact', vol: 0.6},
  {at: J, file: 'lc-boom', vol: 0.5},
  // the next night
  {at: at('agli'), file: 'cb-road', vol: 0.3, until: CARD - 28, loop: true},
  {at: wk(16, 2) - 2, file: 'ku-boom', vol: 0.65},
  {at: at('fade') + 10, file: 'ku-heart', vol: 0.4, until: CARD - 28, loop: true},
  {at: at('fade') + 30, file: 'ku-rev', vol: 0.4},
  {at: CARD, file: 'impact', vol: 0.55},
  ...OPTS.map((_, i) => ({at: CARD + 24 + i * 9, file: 'hit', vol: 0.3})),
];
/** Everything stops for the shot that stands still; the scare breaks the silence. */
const HUSH: [number, number] = [at('still') - 6, J - 1];
const hush = (fr: number) => (fr > HUSH[0] && fr < HUSH[1] ? Math.max(0, 1 - (fr - HUSH[0]) / 10) : 1);
const MIXER = createMix(T.lines, END, {dips: [at('lock') + 16, J], musicGain: 0.85, musicUnderVoice: 0.6});

export const Cab: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Mukta"', '400 60px "Anton"'].map((x) => document.fonts.load(x, 'Cab UTROGI').catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Film />
      {frame >= CARD - 28 && frame < CARD ? <AbsoluteFill style={{background: '#000'}} /> : null}
      <Grade />
      <Hit />
      <Top />
      <Choice />
      <Captions />
      <Card />
      <Tag />
      {play('voice') ? T.lines.map((line) => <Sequence key={line.index} from={f(line.start)}><Audio src={staticFile(line.file)} /></Sequence>) : null}
      {play('fx') ? CUTS.map((c, i) => <Sequence key={`cut${i}`} from={Math.max(0, c - 6)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.06, c - 6 + fr)} /></Sequence>) : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} loop={x.loop} volume={(fr) => (RAW.includes(x.file) && x.at >= J - 1 && x.at <= J ? x.vol : MIXER.fx(x.vol, x.at + fr) * hush(x.at + fr)) * (x.until ? Math.min(1, fr / 5, Math.max(0, (x.until - x.at - fr) / 5)) : 1)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('cab/music.mp3')} volume={(fr) => MIXER.music(fr) * hush(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Shorts cover: her face beside Sana in the red light. */
export const CabThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('cab/3d/cover.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,0) 16%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.88) 68%, #000 88%)'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 1120, textAlign: 'center', fontFamily: DISP, textShadow: '0 8px 30px #000'}}>
      <div style={{fontSize: 128, lineHeight: 1.15, color: C.bone}}>CAB MEIN AKELI HO.</div>
      <div style={{fontSize: 250, lineHeight: 1.1, color: '#f0262c'}}>UTROGI?</div>
    </div>
    <Tag />
  </AbsoluteFill>
);

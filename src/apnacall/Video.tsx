import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/latin-400.css';
import '@fontsource/mukta/devanagari-800.css';
import '@fontsource/mukta/latin-800.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource/rozha-one/latin-400.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import shots from './shots.json';
import timings from './timings.json';

/**
 * Hindi horror short #4 for the channel "Khaufzada", series "Akele ki Night Duty": "Raat ki Call". FICTION. Captions in Roman Hindi (test).
 * Office, faces and chair are built and acted in Blender (`scripts/raatcall3d/film.py`, which also writes shots.json); voices: `scripts/raatcall3d/voices.py`.
 * One jump scare after line 10, then the same girl, crying; the last question sends the viewer back to the first shot.
 */
export const T = createTimeline(timings);
const words = (l: number) => T.lines[l].sentences.flatMap((s) => s.words);
const wk = (l: number, k: number) => f(words(l)[k].start);
const we = (l: number, k: number) => f(words(l).at(k)!.end);
const END = T.totalFrames;
const SH = shots.shots as [number, number, string][];
const J = shots.J;
const J_FACE = shots.JF;
/** The picture comes back (dawn). */
const BACK = shots.BACK;
const at = (name: string) => SH.find(([, , n]) => n === name)![0];

const Film: React.FC = () => <OffthreadVideo src={staticFile('apnacall/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
/** Shot changes (soft whoosh on each), without the scare and the return from black. */
const CUTS = SH.slice(1).map((s) => s[0]).filter((c) => c < J || c > BACK);

/** Vignette, cold grade, film grain, and a slow handheld breath on everything. */
const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'rgba(20,60,80,0.10)', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
        <svg width="1080" height="1920">
          <filter id="rgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#rgrain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** Hard cut to the face on the glass: zoom punch, a white flash, a shake that dies out, then black until dawn. */
const Scare: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - J;
  if (d < 0 || frame >= BACK + 14) return null;
  if (d >= J_FACE) return <AbsoluteFill style={{background: '#000', opacity: interpolate(frame, [BACK, BACK + 14], [1, 0], {extrapolateLeft: 'clamp'})}} />;
  const k = Math.exp(-d / 9);
  const sc = interpolate(d, [0, 5, J_FACE], [1.4, 1.1, 1.2], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('apnacall/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '50% 50%', transform: `translate(${26 * k * Math.sin(d * 2.7)}px, ${20 * k * Math.cos(d * 3.3)}px) scale(${sc})`, filter: `contrast(1.2) brightness(${1 + 0.4 * k})`}} />
      {d < 4 ? <AbsoluteFill style={{background: '#fff', opacity: 0.85 - d * 0.2}} /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const HIND = '"Mukta", sans-serif';
const TITLE = '"Rozha One", serif';

/** Hindi captions: the current sentence in chunks of ≤ 4 words, spoken word in yellow. */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (frame >= J && frame < BACK) return null;
  for (const l of T.lines)
    for (const s of l.sentences) {
      if (t < s.start - 0.05 || t > s.end + 0.25) continue;
      const ws = s.words;
      const chunks: (typeof ws)[] = [];
      for (let i = 0; i < ws.length; i += 4) chunks.push(ws.slice(i, i + 4));
      if (chunks.length > 1 && chunks.at(-1)!.length === 1) chunks.at(-2)!.push(chunks.pop()![0]);
      const line = timings.lines[l.index].who === 'caller' ? '#7dffb0' : '#fff';
      const c = chunks.find((ch) => t <= ch.at(-1)!.end + 0.05) ?? chunks.at(-1)!;
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px'}}>
          {c.map((w, i) => {
            const on = t >= w.start - 0.03 && t < w.end;
            const said = t >= w.end;
            return (
              <span key={i} style={{fontFamily: HIND, fontWeight: 800, fontSize: 88, lineHeight: 1.2, color: on ? '#ffd23f' : line, opacity: on || said ? 1 : 0.55, transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
                {w.w}
              </span>
            );
          })}
        </div>
      );
    }
  return null;
};

const Tag: React.FC = () => <div style={{position: 'absolute', right: 36, top: 40, fontFamily: HIND, fontWeight: 800, fontSize: 30, color: '#fff', background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '2px 14px'}}>KAALPANIK KAHANI · FICTION</div>;

/** Frame-1 title (readable at frame 0), above her screen. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [SH[0][1] - 8, SH[0][1]], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? (
    <div style={{position: 'absolute', left: 40, right: 40, top: 112, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: TITLE, fontSize: 158, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 8px 34px #000'}}>Raat ki Call</div>
    </div>
  ) : null;
};

/** The viewer decides (owner's reference, 31 Dec 2026): two answers slam in on the last question, comment prompt under them. */
const Choice: React.FC = () => {
  const frame = useCurrentFrame();
  const rows: [number, string, string, string, string][] = [
    [wk(15, 1), 'A', 'CALL', 'UTHAO', '#ffb020'],
    [wk(15, 3), 'B', 'MAT', 'UTHAO', '#3fe0c0'],
  ];
  const out = interpolate(frame, [wk(15, 8) - 4, wk(15, 8) + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (frame < rows[0][0] || out <= 0) return null;
  const c = interpolate(frame, [wk(15, 5), wk(15, 5) + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 880, opacity: out}}>
      {rows.map(([a, k, w1, w2, col]) => {
        const p = interpolate(frame - a, [0, 5, 9], [0, 1.06, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={k} style={{display: 'flex', height: 124, marginBottom: 22, transform: `translateX(${(1 - Math.min(1, p)) * -900}px) scale(${p || 0.01})`, transformOrigin: '0 50%', boxShadow: '0 12px 30px rgba(0,0,0,0.6)', fontFamily: '"Anton", sans-serif', fontSize: 78, lineHeight: '124px'}}>
            <div style={{width: 130, textAlign: 'center', background: col, color: '#0a0a0a'}}>{k}</div>
            <div style={{flex: 1, paddingLeft: 36, background: 'rgba(8,8,10,0.92)', color: '#fff'}}>{w1} <span style={{color: col}}>{w2}</span></div>
          </div>
        );
      })}
      <div style={{opacity: c, textAlign: 'center', fontFamily: HIND, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 4px 16px #000'}}>A ya B? Comment karo</div>
    </div>
  );
};

type Fx = {at: number; file: string; vol: number; until?: number; loop?: boolean};
const bed = (names: string[], file: string, vol: number): Fx[] => SH.filter(([, , n]) => names.includes(n)).map(([a, b]) => ({at: a, until: b, file, vol, loop: true}));
const RAW = ['ku-sting', 'impact', 'lc-boom'];
const SFX: Fx[] = [
  // hook: her own number is ringing
  {at: 0, file: 'rc-ring', vol: 0.42, until: at('h_no') + 30, loop: true},
  {at: 0, file: 'ku-boom', vol: 0.6},
  {at: wk(0, 11) - 2, file: 'ku-boom', vol: 0.45},
  // the office at night
  {at: at('wide'), file: 'la-hum', vol: 0.3, until: shots.OUT, loop: true},
  {at: at('wide') + 4, file: 'jg-creak', vol: 0.14},
  {at: at('chair3'), file: 'ku-puff', vol: 0.14},
  {at: at('led') + 26, file: 'm2-ping', vol: 0.25},
  {at: at('clock'), file: 'st-clock', vol: 0.45, until: shots.RING, loop: true},
  {at: shots.RING, file: 'rc-ring', vol: 0.5, until: shots.PICK, loop: true},
  {at: wk(2, 6) - 3, file: 'ku-boom', vol: 0.5},
  {at: at('t_see'), file: 'ku-heart', vol: 0.3, until: at('t_pick'), loop: true},
  // she picks up
  {at: shots.PICK, file: 'ch-switch', vol: 0.55},
  {at: shots.PICK + 4, file: 'lk-static', vol: 0.12, until: J - 30, loop: true},
  {at: wk(4, 4) - 4, file: 'rc-sob', vol: 0.34, until: at('live') + 12, loop: true},
  {at: wk(4, 9) - 26, file: 'ku-rev', vol: 0.3},
  {at: wk(4, 9) - 2, file: 'ku-boom', vol: 0.5},
  // the lamp dies
  {at: we(5, -1) - 4, file: 'la-buzz', vol: 0.5, until: shots.OUT},
  {at: shots.OUT, file: 'bk-latch', vol: 0.55},
  {at: shots.OUT, file: 'ku-boom', vol: 0.65},
  {at: at('t_dark'), file: 'ku-heart', vol: 0.42, until: shots.TURN + 100, loop: true},
  // the chair turns by itself
  {at: shots.TURN - 26, file: 'sc-squeak', vol: 0.22},
  {at: shots.TURN - 2, file: 'rc-turn', vol: 0.75},
  {at: at('turn2') + 6, file: 'ku-boom', vol: 0.5},
  {at: at('t_who') - 2, file: 'ku-gasp', vol: 0.26},
  {at: at('t_who'), file: 'ku-heart', vol: 0.48, until: J - 34, loop: true},
  {at: at('final'), file: 'ku-rev', vol: 0.3},
  {at: J - 1, file: 'ku-sting', vol: 1},
  {at: J, file: 'impact', vol: 0.6},
  {at: J, file: 'lc-boom', vol: 0.5},
  // she only wanted to help
  {at: BACK, file: 'lk-static', vol: 0.07, until: at('dawn'), loop: true},
  {at: at('dawn'), file: 'bm-birds', vol: 0.11, until: at('r_back'), loop: true},
  {at: at('two_h') + 10, file: 'm2-ping', vol: 0.2},
  {at: at('two_led') + 12, file: 'm2-ping', vol: 0.28},
  // the next night
  {at: at('r_back'), file: 'la-hum', vol: 0.28, until: END, loop: true},
  {at: shots.RING2, file: 'rc-ring', vol: 0.42, until: at('h_call2'), loop: true},
  {at: wk(13, 7) - 3, file: 'ku-boom', vol: 0.5},
  {at: at('h_call2'), file: 'lk-static', vol: 0.1, until: at('r_look'), loop: true},
  {at: at('r_look'), file: 'rc-ring', vol: 0.3, until: at('lantern') + 24, loop: true},
  {at: wk(15, 1), file: 'hit', vol: 0.3},
  {at: wk(15, 3), file: 'hit', vol: 0.3},
  {at: at('lantern') + 4, file: 'di-candle', vol: 0.3},
];
/** The music drops out before the phone, the blackout and before the scare (dead quiet), then comes back at dawn. */
const MIXER = createMix(T.lines, END, {dips: [shots.RING, shots.OUT, J], musicGain: 0.85, musicUnderVoice: 0.6});
const musicVol = (fr: number) => MIXER.music(fr) * (fr > J - 28 && fr < BACK ? 0 : 1);

export const ApnaCall: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Mukta"', '400 60px "Rozha One"', '400 60px "Anton"'].map((x) => document.fonts.load(x, 'Raat ki Call').catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Film />
      <Grade />
      <Scare />
      <Title />
      <Tag />
      <Choice />
      <Captions />
      {play('voice') ? T.lines.map((line) => <Sequence key={line.index} from={f(line.start)}><Audio src={staticFile(line.file)} /></Sequence>) : null}
      {play('fx') ? CUTS.map((c, i) => <Sequence key={`cut${i}`} from={Math.max(0, c - 6)} durationInFrames={40}><Audio src={staticFile('sfx/whoosh2.wav')} volume={(fr) => MIXER.fx(0.07, c - 6 + fr)} /></Sequence>) : null}
      {play('fx')
        ? SFX.map((x, k) => (
            <Sequence key={k} from={x.at} durationInFrames={x.until ? Math.max(1, x.until - x.at) : undefined}>
              <Audio src={staticFile(`sfx/${x.file}.wav`)} loop={x.loop} volume={(fr) => (RAW.includes(x.file) && x.vol > 0.45 ? x.vol : MIXER.fx(x.vol, x.at + fr)) * (x.loop && x.until ? Math.min(1, fr / 5, (x.until - x.at - fr) / 5) : 1)} />
            </Sequence>
          ))
        : null}
      {play('music') ? <Audio src={staticFile('apnacall/music.mp3')} volume={(fr) => musicVol(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Shorts cover: the girl on the line, green light on her headset. */
export const ApnaCallThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('apnacall/3d/cover.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 52%, rgba(0,0,0,0.9) 70%, #000 88%)'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 1190, textAlign: 'center'}}>
      <div style={{fontFamily: HIND, fontWeight: 800, fontSize: 76, lineHeight: 1.1, color: '#fff', textShadow: '0 6px 24px #000'}}>Apne hi number se</div>
      <div style={{fontFamily: TITLE, fontSize: 196, lineHeight: 1, color: '#ff3b30', textShadow: '0 10px 40px #000'}}>Raat ki Call</div>
      <div style={{fontFamily: HIND, fontWeight: 800, fontSize: 84, color: '#7dffb0', marginTop: 14}}>Mat uthana!</div>
    </div>
    <Tag />
  </AbsoluteFill>
);

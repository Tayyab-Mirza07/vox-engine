import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/mukta/devanagari-800.css';
import '@fontsource/mukta/latin-800.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource/rozha-one/latin-400.css';
import {createTimeline, f} from '../lib';
import {createMix} from '../mix';
import shots from './shots.json';
import timings from './timings.json';

/**
 * Hindi horror short #3 for the channel "Khaufzada", series "Akele ki Night Duty": "आठवीं लाश" (The Eighth Body). FICTION.
 * Speaking faces, room and sheets are built and acted in Blender (`scripts/laash3d/film.py`, which also writes shots.json); own voice for each character
 * (`scripts/laash3d/voices.py`). One jump scare after line 10; the last question sends the viewer back to the first shot.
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

const Film: React.FC = () => <OffthreadVideo src={staticFile('laash/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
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
          <filter id="agrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#agrain)" />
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
      <OffthreadVideo src={staticFile('laash/3d/film.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '50% 50%', transform: `translate(${26 * k * Math.sin(d * 2.7)}px, ${20 * k * Math.cos(d * 3.3)}px) scale(${sc})`, filter: `contrast(1.2) brightness(${1 + 0.4 * k})`}} />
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
      const c = chunks.find((ch) => t <= ch.at(-1)!.end + 0.05) ?? chunks.at(-1)!;
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px'}}>
          {c.map((w, i) => {
            const on = t >= w.start - 0.03 && t < w.end;
            const said = t >= w.end;
            return (
              <span key={i} style={{fontFamily: HIND, fontWeight: 800, fontSize: 84, lineHeight: 1.2, color: on ? '#ffd23f' : '#fff', opacity: on || said ? 1 : 0.55, transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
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

/** Frame-1 title (readable at frame 0), over the aisle. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [SH[0][1] - 8, SH[0][1]], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? (
    <div style={{position: 'absolute', left: 40, right: 40, top: 112, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: TITLE, fontSize: 158, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 8px 34px #000'}}>Aathvi Laash</div>
    </div>
  ) : null;
};

type Fx = {at: number; file: string; vol: number; until?: number; loop?: boolean};
const bed = (names: string[], file: string, vol: number): Fx[] => SH.filter(([, , n]) => names.includes(n)).map(([a, b]) => ({at: a, until: b, file, vol, loop: true}));
const RAW = ['ku-sting', 'impact', 'lc-boom', 'st-knock'];
const COUNTS = [0, 1, 2, 3, 4, 5, 6].map((k) => wk(3, k));
const AGAIN = [0, 1, 2].map((k) => wk(5, k));
const SFX: Fx[] = [
  // the cold room
  {at: 0, file: 'la-hum', vol: 0.4, until: J - 30, loop: true},
  {at: 0, file: 'ku-boom', vol: 0.6},
  {at: wk(0, 6) - 3, file: 'ku-boom', vol: 0.32},
  {at: at('tag8') + 10, file: 'lk-zip', vol: 0.12},
  {at: at('n_first'), file: 'bm-gate', vol: 0.22},
  {at: at('n_first') + 6, file: 'st-floor', vol: 0.18},
  {at: at('k_in') - 2, file: 'ku-puff', vol: 0.18},
  // the count: a footstep on every number
  ...COUNTS.map((c) => ({at: c - 6, file: 'lk-steps', vol: 0.3, until: c + 10})),
  // an hour later the light fails
  {at: at('flick'), file: 'st-clock', vol: 0.35, until: shots.flick[0], loop: true},
  ...shots.flick.map((c, i) => ({at: c, file: 'la-buzz', vol: 0.5, until: c + (i === 2 ? 26 : 8)})),
  {at: shots.flick[2] + 13, file: 'ch-switch', vol: 0.5},
  ...AGAIN.map((c) => ({at: c - 6, file: 'lk-steps', vol: 0.35, until: c + 10})),
  {at: wk(5, 3) - 26, file: 'ku-rev', vol: 0.35},
  {at: wk(5, 3) - 3, file: 'ku-boom', vol: 0.6},
  {at: at('n_cry') - 2, file: 'ku-gasp', vol: 0.28},
  {at: at('n_cry'), file: 'ku-heart', vol: 0.4, until: at('k_wrong') + 40, loop: true},
  {at: we(6, -1) - 14, file: 'ku-swell', vol: 0.16, until: at('recount')},
  {at: at('recount'), file: 'lk-steps', vol: 0.4, until: at('empty'), loop: true},
  {at: at('empty') - 2, file: 'ku-boom', vol: 0.55},
  {at: at('empty') + 4, file: 'ct-rustle', vol: 0.3},
  // the phone
  {at: shots.RING, file: 'la-ring', vol: 0.55, until: at('n_phone') - 4, loop: true},
  {at: at('n_phone') - 4, file: 'ch-switch', vol: 0.5},
  {at: at('n_phone'), file: 'lk-static', vol: 0.12, until: we(8, -1) + 6, loop: true},
  {at: at('k_far') - 2, file: 'ku-boom', vol: 0.6},
  {at: at('k_far'), file: 'ku-heart', vol: 0.45, until: J - 28, loop: true},
  {at: at('final') + 4, file: 'ku-rev', vol: 0.32},
  {at: wk(10, 3) + 4, file: 'ku-swell', vol: 0.4, until: J - 22},
  {at: J - 1, file: 'ku-sting', vol: 1},
  {at: J, file: 'impact', vol: 0.6},
  {at: J, file: 'lc-boom', vol: 0.5},
  // morning
  {at: BACK, file: 'bm-birds', vol: 0.12, until: at('lantern'), loop: true},
  {at: BACK, file: 'la-hum', vol: 0.22, until: END, loop: true},
  {at: wk(11, 7) - 24, file: 'ku-rev', vol: 0.28},
  {at: at('tag8b'), file: 'ku-boom', vol: 0.45},
  {at: wk(12, 6), file: 'ku-boom', vol: 0.4},
  {at: wk(12, 7), file: 'ku-boom', vol: 0.45},
  {at: at('lantern') + 4, file: 'di-candle', vol: 0.3},
];
/** The music drops out before the phone and before the scare (dead quiet), then comes back at dawn. */
const MIXER = createMix(T.lines, END, {dips: [shots.RING, J], musicGain: 0.85, musicUnderVoice: 0.6});
const musicVol = (fr: number) => MIXER.music(fr) * (fr > J - 28 && fr < BACK ? 0 : 1);

export const Laash: React.FC<{stem?: 'all' | 'voice' | 'fx' | 'music'}> = ({stem = 'all'}) => {
  const play = (part: 'voice' | 'fx' | 'music') => stem === 'all' || stem === part;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Mukta"', '400 60px "Rozha One"'].map((x) => document.fonts.load(x, 'Aathvi Laash').catch(() => null)))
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
      {play('music') ? <Audio src={staticFile('laash/music.mp3')} volume={(fr) => musicVol(fr)} /> : null}
    </AbsoluteFill>
  );
};

/** Shorts cover: Kamla's real face + the title. */
export const LaashThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('laash/3d/cover.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'translateY(-150px)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 58%, rgba(0,0,0,0.94) 76%, #000 90%)'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 1310, textAlign: 'center'}}>
      <div style={{fontFamily: TITLE, fontSize: 182, lineHeight: 1.05, color: '#ff3b30', textShadow: '0 10px 40px #000'}}>Aathvi Laash</div>
      <div style={{fontFamily: HIND, fontWeight: 800, fontSize: 64, color: '#fff', marginTop: 20}}>Dobara mat ginna</div>
    </div>
    <Tag />
  </AbsoluteFill>
);

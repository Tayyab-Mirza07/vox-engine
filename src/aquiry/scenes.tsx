import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {has} from '../motion';
import {AMAZON, BigTitle, Birds, C, Chapter, Counter, DrawLine, Earthwork, EW, Globe, Grain, H, Jungle, Label, LonLat, Mist, NAPO, Photo, Pin, PLACES, prog, lerp, rnd, SAMap, SANS, SERIF, Sky, Stamp, Stars, Terrain, TYPE, Typed, Vignette, W} from './gfx';

/** at(line, sentence) → frame offset inside the segment; w(line, word) → frame offset of a word. */
export type SegProps = {at: (line: number, s?: number) => number; w: (line: number, word: string) => number; dur: number};
const PH = 'aquiry/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);

const Fade: React.FC<{at: number; dur?: number; out?: number; children: React.ReactNode}> = ({at, dur = 20, out, children}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, dur) * (out !== undefined ? 1 - prog(frame, out, dur) : 1);
  if (t <= 0) return null;
  return <AbsoluteFill style={{opacity: t}}>{children}</AbsoluteFill>;
};
const Parchment: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #efe2c0 0%, #d9c393 70%, #a88a55 100%)'}}>
    <AbsoluteFill style={{opacity: 0.18, backgroundImage: 'repeating-linear-gradient(17deg, #6b4a22 0 1px, transparent 1px 7px)'}} />
  </AbsoluteFill>
);
const EARTHWORKS: EW[] = [
  {kind: 'double', x: 520, y: 430, s: 300, at: 0},
  {kind: 'square', x: 980, y: 560, s: 250, at: 0},
  {kind: 'circle', x: 1380, y: 380, s: 280, at: 0},
  {kind: 'd', x: 1500, y: 760, s: 220, at: 0},
  {kind: 'oct', x: 760, y: 800, s: 200, at: 0},
];
const ew = (base: number, gap = 10) => EARTHWORKS.map((e, i) => ({...e, at: base + i * gap}));

// ═════════════ A · Hook: space → Amazon → earthworks ═════════════
export const SegHook: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const jungleAt = 150;
  const z = prog(frame, 0, jungleAt, (t) => t * t);
  const rot: LonLat = [lerp(-15, -66, prog(frame, 0, jungleAt)), lerp(5, -8, prog(frame, 0, jungleAt))];
  const [l1, l2] = [at(1), at(2)];
  return (
    <AbsoluteFill>
      {frame < jungleAt + 30 ? (
        <AbsoluteFill style={{opacity: 1 - prog(frame, jungleAt, 30)}}>
          <Stars />
          <Globe rotate={rot} scale={lerp(330, 2600, z)} hot={PLACES.acre} hotR={lerp(0, 40, prog(frame, 60, 60))} />
        </AbsoluteFill>
      ) : null}
      <Fade at={jungleAt} out={l1}>
        <Sky top="#2d5a4a" bottom="#0a1f17" />
        <Jungle pan={frame * 1.2} />
        <Mist y={560} />
        <Birds />
      </Fade>
      <Fade at={l1 - 10}>
        <Terrain />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {ew(at(1, 1)).map((e, i) => <Earthwork key={i} {...e} />)}
          <DrawLine pts={[[0, 640], [520, 430], [980, 560], [1920, 300]]} t={prog(frame, at(1, 3), 40)} color={C.gold} width={8} glow />
        </svg>
        <Fade at={l2 + at(2, 1) - l2} dur={30}>
          <Jungle pan={frame} grow={prog(frame, at(2, 1), 80)} />
        </Fade>
      </Fade>
      <Label at={at(1)} until={at(1, 1)} x={W / 2} y={150}>TENS OF THOUSANDS OF EARTHWORKS</Label>
      <Counter at={l2} dur={50} to={3000000} x={W / 2} y={300} size={150} label="PEOPLE (ESTIMATE)" />
      <Stamp at={at(2, 1) + 20} text="VANISHED · ~850 AD" x={W / 2} y={560} size={70} />
      <BigTitle at={6} until={jungleAt - 10} y={820} size={64}>UNDER THE AMAZON…</BigTitle>
    </AbsoluteFill>
  );
};

// ═════════════ B · Liars & title ═════════════
export const SegLiars: React.FC<SegProps> = ({at, w}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky top="#3b2a1e" bottom="#0a0f0c" />
      <Jungle pan={frame * 0.8} layers={['#1c2a20', '#141f18', '#0c140f', '#050906']} />
      <Mist y={620} opacity={0.25} />
      <Stamp at={w(3, 'liar')} until={at(4)} text="LIAR" x={520} y={360} r={-12} />
      <Stamp at={at(3, 1)} until={at(4)} text="FOOL" x={1400} y={420} r={8} />
      <Stamp at={at(3, 2)} until={at(4)} text="VANISHED" x={W / 2} y={640} r={-4} color={C.gold} />
      <Fade at={at(4) - 10}>
        <AbsoluteFill style={{background: 'rgba(0,0,0,0.6)'}} />
      </Fade>
      <BigTitle at={at(4)} y={330} size={130}>THE LOST CITIES<br /><span style={{color: C.gold}}>OF THE AMAZON</span></BigTitle>
      <BigTitle at={at(4, 1)} y={640} size={46} color="#cfe">HOW A LASER PROVED THE LEGENDS RIGHT</BigTitle>
    </AbsoluteFill>
  );
};

// ═════════════ C · 1542 Orellana route ═════════════
export const SegOrellana: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, 20, at(6, 1) + 60 - 20);
  return (
    <AbsoluteFill>
      <SAMap center={[-64, -4]} scale={lerp(1300, 1500, prog(frame, 0, 600))}>
        {(proj) => {
          const route = [...NAPO, ...AMAZON.slice(1)].map(proj);
          const river = AMAZON.map(proj);
          const n = Math.max(1, Math.floor(t * (route.length - 1)));
          const head = route[Math.min(route.length - 1, n)];
          const [q, mouth] = [proj(PLACES.quito), proj(AMAZON[AMAZON.length - 1])];
          return (
            <>
              <DrawLine pts={river} t={1} color="#2e7fb8" width={10} />
              <DrawLine pts={route} t={t} color={C.gold} width={7} glow />
              <g transform={`translate(${head[0]}, ${head[1]})`}>
                <path d="M-26 0 L26 0 L18 12 L-18 12 Z M-2 0 L-2 -36 L20 -10 Z" fill={C.cream} stroke={C.ink} strokeWidth={3} />
              </g>
              <Pin x={q[0]} y={q[1]} label="QUITO" show={prog(frame, 10, 15)} side="left" />
              <Pin x={mouth[0]} y={mouth[1]} label="ATLANTIC" show={prog(frame, at(6, 1), 15)} />
            </>
          );
        }}
      </SAMap>
      <Chapter n="PART 1" title="THE DIARY" />
      <Label at={at(5)} x={W / 2} y={860} size={52}>1542 · FRANCISCO DE ORELLANA</Label>
      <Label at={at(6, 1)} x={W / 2} y={140} size={40}>FIRST EUROPEANS DOWN THE WHOLE AMAZON</Label>
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ D · Carvajal's diary ═════════════
export const SegDiary: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SAMap center={[-62, -3]} scale={2300} style="parchment">
        {(proj) => (
          <>
            <DrawLine pts={AMAZON.map(proj)} t={1} color="#5a7f9a" width={12} />
            {frame >= at(8)
              ? Array.from({length: 60}, (_, i) => {
                  const k = Math.min(AMAZON.length - 2, Math.floor(rnd(i) * (AMAZON.length - 1)));
                  const a = proj(AMAZON[k]);
                  const b = proj(AMAZON[k + 1]);
                  const u = rnd(i + 30);
                  const off = (rnd(i + 60) - 0.5) * 70;
                  return <circle key={i} cx={lerp(a[0], b[0], u)} cy={lerp(a[1], b[1], u) + off} r={7} fill="#7a3b1e" opacity={prog(frame, at(8) + i * 2, 10)} />;
                })
              : null}
          </>
        )}
      </SAMap>
      <div style={{position: 'absolute', left: 90, top: 150, width: 760, padding: '40px 48px', background: 'rgba(244,236,216,0.93)', boxShadow: '0 20px 60px rgba(0,0,0,0.45)', transform: 'rotate(-2deg)', zIndex: 10}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 44, color: '#3b2a14', marginBottom: 18}}>Friar Gaspar de Carvajal</div>
        <div style={{fontFamily: TYPE, fontSize: 34, color: '#2a1d0d', lineHeight: 1.5}}>
          <Typed at={at(8)} text="• villages less than a crossbow shot apart" />
          <br />
          <Typed at={at(8, 1)} text="• roads leading inland" />
          <br />
          <Typed at={at(8, 2)} text="• huge populations on the banks" />
          <br />
          <Typed at={at(9)} text="• warrior women who fought us…" />
        </div>
      </div>
      {frame >= at(9) ? (
        <div style={{position: 'absolute', right: 120, top: 560, display: 'flex', gap: 30, zIndex: 11}}>
          {[0, 1, 2].map((k) => (
            <svg key={k} width={150} height={320} viewBox="0 0 150 320" style={{opacity: prog(frame, at(9) + k * 8, 12)}}>
              <circle cx={75} cy={40} r={26} fill={C.ink} />
              <path d="M45 70 L105 70 L120 220 L30 220 Z" fill={C.ink} />
              <rect x={50} y={220} width={16} height={90} fill={C.ink} />
              <rect x={84} y={220} width={16} height={90} fill={C.ink} />
              <path d="M110 80 L140 10" stroke={C.ink} strokeWidth={6} />
              <path d="M128 18 L146 0 L144 26 Z" fill={C.ink} />
            </svg>
          ))}
        </div>
      ) : null}
      <BigTitle at={at(9, 2)} y={180} size={140} color="#3b2a14">THE <span style={{color: '#8a2b17'}}>AMAZON</span></BigTitle>
      <Vignette amount={0.45} />
    </AbsoluteFill>
  );
};

// ═════════════ E · The cities vanish (disease) ═════════════
export const SegVanish: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const sick = at(11, 1);
  return (
    <AbsoluteFill>
      <SAMap center={[-62, -3]} scale={2300} style="parchment" dim={prog(frame, at(12), 40) * 0.2}>
        {(proj) => (
          <>
            <DrawLine pts={AMAZON.map(proj)} t={1} color="#5a7f9a" width={12} />
            {Array.from({length: 60}, (_, i) => {
              const k = Math.min(AMAZON.length - 2, Math.floor(rnd(i) * (AMAZON.length - 1)));
              const a = proj(AMAZON[k]);
              const b = proj(AMAZON[k + 1]);
              const u = rnd(i + 30);
              const off = (rnd(i + 60) - 0.5) * 70;
              const die = sick + (1 - k / AMAZON.length) * 120;
              return <circle key={i} cx={lerp(a[0], b[0], u)} cy={lerp(a[1], b[1], u) + off} r={7} fill="#7a3b1e" opacity={frame < at(11) ? 0.25 + 0.75 * (1 - prog(frame, 0, 40)) : 1 - prog(frame, die, 25)} />;
            })}
            {frame >= sick
              ? Array.from({length: 40}, (_, i) => {
                  const pos = AMAZON.map(proj);
                  const tt = Math.min(1, ((frame - sick) / 160) * (0.6 + rnd(i) * 0.6));
                  const idx = Math.floor((1 - tt) * (pos.length - 1));
                  const p0 = pos[Math.max(0, idx)];
                  return <circle key={i} cx={p0[0] + (rnd(i + 3) - 0.5) * 90} cy={p0[1] + (rnd(i + 5) - 0.5) * 90} r={5 + rnd(i) * 6} fill={C.red} opacity={0.7} />;
                })
              : null}
          </>
        )}
      </SAMap>
      <Fade at={at(12)} dur={60}>
        <Jungle pan={frame * 0.5} grow={prog(frame, at(12), 120)} opacity={0.9} />
      </Fade>
      <BigTitle at={at(10, 1)} until={at(11)} y={420} size={110} color="#3b2a14">ONLY <span style={{color: '#2f6b3d'}}>FOREST</span></BigTitle>
      <Stamp at={at(10, 2)} text="FANTASY?" x={1450} y={250} r={8} color="#8a2b17" size={80} />
      <Label at={sick} until={at(12)} x={W / 2} y={140} size={46}>SMALLPOX · MEASLES · FLU</Label>
      <BigTitle at={at(12, 1)} y={420} size={96}>AND THE FOREST <span style={{color: C.moss}}>MOVED IN</span></BigTitle>
      <Vignette amount={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════ F · Percy Fawcett & Z ═════════════
export const SegFawcett: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const photo = real('fawcett.jpg');
  const jack = real('jack.jpg');
  const route = prog(frame, at(16) + 20, 120);
  return (
    <AbsoluteFill>
      <SAMap center={[-56, -10]} scale={1500} dim={0.15}>
        {(proj) => {
          const cu = proj(PLACES.cuiaba);
          const dh = proj(PLACES.deadHorse);
          const z = proj([-54.5, -10.5]);
          return (
            <>
              {frame >= at(14, 1) ? (
                <g opacity={prog(frame, at(14, 1), 20)}>
                  <circle cx={z[0]} cy={z[1]} r={90 + 10 * Math.sin(frame / 8)} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="14 10" />
                  <text x={z[0]} y={z[1] + 34} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={110} fill={C.gold}>Z</text>
                </g>
              ) : null}
              {frame >= at(16) ? (
                <>
                  <Pin x={cu[0]} y={cu[1]} label="CUIABÁ" show={prog(frame, at(16), 15)} side="left" />
                  <DrawLine pts={[cu, [lerp(cu[0], dh[0], 0.4), lerp(cu[1], dh[1], 0.55)], dh]} t={route} color={C.amber} width={6} glow />
                  <Pin x={dh[0]} y={dh[1]} label="DEAD HORSE CAMP (approx.)" show={prog(frame, at(16) + 140, 15)} size={26} />
                </>
              ) : null}
            </>
          );
        }}
      </SAMap>
      <Chapter n="PART 2" title="THE LOST CITY OF Z" />
      {photo ? <Photo src={photo} at={at(13, 1) - 10} x={120} y={170} w={430} h={620} r={-3} credit="Percy Fawcett · public domain" /> : null}
      {frame >= at(15) && frame < at(16) ? (
        <div style={{position: 'absolute', right: 110, top: 200, width: 760, padding: '40px 48px', background: 'rgba(233,220,187,0.96)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', transform: `rotate(2deg) translateY(${(1 - prog(frame, at(15), 16)) * 60}px)`, opacity: prog(frame, at(15), 16), zIndex: 13}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: '#3b2a14'}}>Portuguese document · 1753</div>
          <div style={{fontFamily: TYPE, fontSize: 34, color: '#2a1d0d', lineHeight: 1.6, marginTop: 16}}>
            <Typed at={at(15) + 10} text="…a ruined stone city in the interior…" />
            <br />
            <Typed at={at(15, 1)} text="ARCHES · STATUES · STRANGE WRITING" style={{color: '#8a2b17'}} />
          </div>
        </div>
      ) : null}
      {jack && frame >= at(16, 0) + 60 ? <Photo src={jack} at={at(16) + 60} x={1290} y={620} w={520} h={300} r={3} credit="Jack Fawcett & Raleigh Rimell, 1925 · public domain" /> : null}
      <Label at={at(16)} x={W / 2} y={860} size={50}>APRIL 1925 · MATO GROSSO, BRAZIL</Label>
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ G · The last letter ═════════════
export const SegLetter: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const photo = real('fawcett.jpg');
  return (
    <AbsoluteFill>
      <Sky top="#0b1a2a" bottom="#02060a" />
      <Jungle pan={frame * 0.4} layers={['#0b1a1a', '#081414', '#050d0d', '#020606']} />
      <Mist y={640} opacity={0.2} />
      {frame < at(18) ? (
        <div style={{position: 'absolute', left: 560, top: 180, width: 800, padding: '50px 60px', background: '#efe4c8', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', transform: `rotate(-1.5deg) translateY(${(1 - prog(frame, 6, 20)) * 80}px)`, opacity: prog(frame, 6, 20), zIndex: 10}}>
          <div style={{fontFamily: TYPE, fontSize: 30, color: '#6b5333'}}>Dead Horse Camp · late May 1925</div>
          <div style={{fontFamily: TYPE, fontSize: 38, color: '#2a1d0d', lineHeight: 1.6, marginTop: 24}}>
            <Typed at={30} text="My dear Nina," />
            <br />
            <Typed at={at(17, 1)} text="…do not worry if you hear nothing from us for a while…" />
          </div>
          <div style={{fontFamily: SANS, fontSize: 20, color: '#6b5333', marginTop: 20}}>(paraphrase of his final message)</div>
        </div>
      ) : null}
      {frame >= at(19) && photo ? (
        <div style={{position: 'absolute', left: 760, top: 200, opacity: 0.6 - prog(frame, at(19) + 40, 60) * 0.4, zIndex: 9}}>
          <Img src={staticFile(photo)} style={{width: 400, height: 560, objectFit: 'cover', filter: 'grayscale(1) blur(1px)'}} />
        </div>
      ) : null}
      <BigTitle at={at(18)} until={at(19)} y={400} size={110}>NEVER HEARD<br /><span style={{color: C.gold}}>FROM AGAIN</span></BigTitle>
      <BigTitle at={at(19)} y={300} size={360} color={C.gold}>?</BigTitle>
      <Vignette amount={0.8} />
    </AbsoluteFill>
  );
};

// ═════════════ H · The skeptics ═════════════
const Hut: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={120 * s} height={100 * s} viewBox="0 0 120 100" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    <path d="M10 50 L60 10 L110 50 Z" fill="#8a6a3a" />
    <rect x={25} y={50} width={70} height={45} fill="#6b4f2a" />
    <rect x={52} y={65} width={16} height={30} fill="#2a1d0d" />
  </svg>
);
export const SegSkeptics: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky top="#1a2e26" bottom="#07100c" />
      <Chapter n="PART 3" title="THE SKEPTICS" />
      {frame < at(21) ? (
        <div style={{position: 'absolute', left: W / 2 - 230, top: 220, width: 460, height: 620, background: 'linear-gradient(135deg, #4a3520, #2a1d10)', border: `6px solid ${C.gold}`, boxShadow: '0 30px 80px #000', transform: `perspective(1400px) rotateY(${lerp(-40, -12, prog(frame, 0, 40))}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, zIndex: 10}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: C.gold, textAlign: 'center', lineHeight: 1.1}}>COUNTERFEIT<br />PARADISE</div>
          <div style={{fontFamily: SANS, fontSize: 26, color: C.cream, letterSpacing: 4}}>AMAZONIA · 1971</div>
        </div>
      ) : null}
      {frame >= at(21) && frame < at(22) ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, height: 440, background: 'linear-gradient(180deg, #6b4f2a 0 12%, #c9a36a 12% 100%)'}} />
          <Hut x={600} y={560} />
          <Hut x={1140} y={560} />
          <Label at={at(21)} x={W / 2} y={360} size={52}>POOR SOIL = SMALL VILLAGES ONLY</Label>
          <Stamp at={at(21, 1)} text="NEVER CITIES" x={W / 2} y={540} r={-6} />
        </>
      ) : null}
      {frame >= at(22) ? (
        <Fade at={at(22)}>
          <Jungle pan={frame * 0.7} />
          <Mist y={600} />
          <Label at={at(22, 1)} x={480} y={300} size={60}>WILD</Label>
          <Label at={at(22, 2)} x={W / 2} y={420} size={60}>EMPTY</Label>
          <Label at={at(22, 3)} x={1440} y={300} size={60}>UNTOUCHED</Label>
        </Fade>
      ) : null}
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ I · Can't see the ground → terra preta ═════════════
export const SegSoil: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const black = prog(frame, at(25), 150);
  return (
    <AbsoluteFill>
      {frame < at(24) ? (
        <AbsoluteFill style={{background: '#0d2a1c'}}>
          <svg width={W} height={H}>
            {Array.from({length: 260}, (_, i) => (
              <circle key={i} cx={rnd(i) * W} cy={rnd(i + 400) * H} r={40 + rnd(i + 800) * 70} fill={['#1f5a3c', '#174a31', '#2a6e48', '#123d29'][i % 4]} transform={`translate(${Math.sin(frame / 30 + i) * 3}, 0)`} />
            ))}
          </svg>
          <BigTitle at={8} y={420} size={110}>NOBODY COULD SEE<br /><span style={{color: C.gold}}>THE GROUND</span></BigTitle>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{background: '#16251c'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300}}>
            <Jungle groundY={300} trees={10} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, bottom: 0, background: '#b8894e'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, height: lerp(40, 360, black), background: 'linear-gradient(180deg, #1c140e, #0a0705)'}}>
            {Array.from({length: Math.floor(black * 60)}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: rnd(i) * W, top: rnd(i + 40) * lerp(40, 340, black), width: 18 + rnd(i + 3) * 20, height: 10 + rnd(i + 7) * 12, background: ['#3a3a3a', '#a0522d', '#e8e0d0'][i % 3], borderRadius: i % 3 === 2 ? 6 : 2, transform: `rotate(${rnd(i) * 90}deg)`}} />
            ))}
          </div>
          <Label at={at(24, 2)} x={W / 2} y={760} size={64} color={C.gold}>TERRA PRETA · "BLACK EARTH"</Label>
          <Label at={at(25, 1)} x={W / 2} y={860} size={38}>CHARCOAL · POTTERY · BONES · WASTE</Label>
          {frame >= at(26, 1) ? (
            <div style={{position: 'absolute', left: 160, right: 160, top: 120, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', zIndex: 14}}>
              {Array.from({length: Math.min(120, Math.floor((frame - at(26, 1)) * 1.6))}, (_, i) => (
                <svg key={i} width={30} height={46} viewBox="0 0 30 46"><circle cx={15} cy={9} r={8} fill={C.cream} /><path d="M3 46 L6 20 L24 20 L27 46 Z" fill={C.cream} /></svg>
              ))}
            </div>
          ) : null}
        </AbsoluteFill>
      )}
      <Vignette amount={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════ J · LiDAR ═════════════
export const SegLidar: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const strip = prog(frame, at(29), 70);
  const px = lerp(-300, W + 300, prog(frame, at(28) - 20, 330, (t) => t));
  return (
    <AbsoluteFill>
      <Chapter n="PART 4" title="THE LASER" />
      <Sky top="#09141f" bottom="#02060a" />
      <Terrain opacity={strip} />
      <svg width={W} height={H} style={{position: 'absolute'}}>{strip > 0.3 ? ew(at(29, 1), 12).map((e, i) => <Earthwork key={i} {...e} />) : null}</svg>
      <Jungle pan={frame * 0.6} opacity={1 - strip} layers={['#0e3a2a', '#0b3022', '#08251a', '#041710']} />
      {frame >= at(28) - 20 && strip < 1 ? (
        <>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            {Array.from({length: 36}, (_, i) => {
              const a = ((i / 36) - 0.5) * 0.9 + Math.sin(frame / 4 + i) * 0.05;
              const len = 700 + rnd(i + Math.floor(frame / 3)) * 260;
              return <line key={i} x1={px} y1={150} x2={px + Math.sin(a) * len} y2={150 + Math.cos(a) * len} stroke={C.laser} strokeWidth={2} opacity={0.55} />;
            })}
            {Array.from({length: Math.min(700, Math.max(0, (frame - at(28)) * 5))}, (_, i) => (
              <circle key={i} cx={(rnd(i) * 2400 - 240) % W} cy={600 + rnd(i + 7) * 440} r={2.4} fill={C.laser} opacity={0.75} />
            ))}
          </svg>
          <svg width={240} height={90} viewBox="0 0 240 90" style={{position: 'absolute', left: px - 120, top: 105}}>
            <path d="M10 45 L180 38 Q230 40 236 45 Q230 50 180 52 L10 50 Z M90 40 L60 4 L100 4 L130 40 Z M90 50 L60 86 L100 86 L130 50 Z M18 44 L6 24 L24 24 L36 44 Z" fill="#dfe8ee" />
          </svg>
        </>
      ) : null}
      <BigTitle at={at(27, 1)} until={at(28)} y={380} size={170} color={C.laser}>LiDAR</BigTitle>
      <Label at={at(28)} until={at(29)} x={W / 2} y={860} size={42}>HUNDREDS OF THOUSANDS OF PULSES PER SECOND</Label>
      <Label at={at(29)} x={W / 2} y={860} size={50}>REMOVE THE TREES → BARE EARTH</Label>
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ K · Bolivia 2022, Ecuador 2024 ═════════════
const Inset: React.FC<{at: number; x: number; y: number; kind: 'mojos' | 'upano'}> = ({at, x, y, kind}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = prog(frame, at, 18);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 620, height: 420, overflow: 'hidden', border: `6px solid ${C.cream}`, boxShadow: '0 20px 60px #000', opacity: t, transform: `scale(${lerp(0.8, 1, t)})`, zIndex: 12, background: '#3a4148'}}>
      <svg width={620} height={420}>
        {Array.from({length: 12}, (_, i) => <path key={i} d={`M0 ${i * 38} Q 310 ${i * 38 + 20} 620 ${i * 38}`} stroke="#fff" strokeOpacity={0.06} fill="none" />)}
        {kind === 'mojos' ? (
          <>
            <DrawLine pts={[[0, 340], [620, 90]]} t={prog(frame, at + 10, 40)} color={C.gold} width={8} glow />
            <DrawLine pts={[[90, 0], [300, 420]]} t={prog(frame, at + 25, 40)} color={C.gold} width={8} glow />
            {[[310, 210, 120], [470, 150, 70], [180, 290, 60]].map(([cx, cy, s], i) => (
              <g key={i} opacity={prog(frame, at + 40 + i * 10, 15)}>
                <rect x={cx - s / 2} y={cy - s / 3} width={s} height={(s * 2) / 3} fill="#c9a36a" stroke={C.laser} strokeWidth={3} />
                <path d={`M${cx - s / 4} ${cy - s / 3} L${cx} ${cy - s * 0.65} L${cx + s / 4} ${cy - s / 3} Z`} fill="#b08850" stroke={C.laser} strokeWidth={3} />
              </g>
            ))}
          </>
        ) : (
          <>
            {Array.from({length: 24}, (_, i) => (
              <rect key={i} x={40 + (i % 6) * 95} y={50 + Math.floor(i / 6) * 85} width={60} height={34} fill="#c9a36a" stroke={C.laser} strokeWidth={3} opacity={prog(frame, at + 10 + i * 2, 10)} />
            ))}
            <DrawLine pts={[[0, 210], [620, 210]]} t={prog(frame, at + 20, 40)} color={C.gold} width={6} />
          </>
        )}
      </svg>
      <div style={{position: 'absolute', left: 16, bottom: 10, fontFamily: SANS, fontSize: 18, color: '#ffffffaa'}}>Illustration of LiDAR results</div>
    </div>
  );
};
export const SegConfirm: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SAMap center={[-70, -8]} scale={1250} dim={0.1}>
        {(proj) => {
          const [m, u] = [proj(PLACES.mojos), proj(PLACES.upano)];
          return (
            <>
              <Pin x={m[0]} y={m[1]} label="BOLIVIA · 2022" show={prog(frame, at(30), 15)} side="left" />
              <Pin x={u[0]} y={u[1]} label="ECUADOR · 2024" show={prog(frame, at(31), 15)} side="right" />
            </>
          );
        }}
      </SAMap>
      <Inset at={at(30, 1)} x={80} y={420} kind="mojos" />
      <Inset at={at(31, 1)} x={1220} y={420} kind="upano" />
      <Label at={at(30, 1)} until={at(31)} x={W / 2} y={150} size={40}>PLATFORMS · PYRAMIDS · STRAIGHT CAUSEWAYS</Label>
      <Label at={at(31, 1)} until={at(32)} x={W / 2} y={150} size={40}>PLATFORMS · PLAZAS · ROADS · 2,000+ YEARS</Label>
      {frame >= at(32) ? <Stamp at={at(32)} text="NOT A FANTASY" x={W / 2} y={260} r={-6} color={C.gold} size={80} /> : null}
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ L · Aquiry 2026 ═════════════
export const SegAquiry: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const fig = real('nature_fig2.png');
  const geo = real('geoglyph.jpg');
  const zoom = prog(frame, at(34), 60);
  return (
    <AbsoluteFill>
      {frame < at(37) ? (
        <SAMap center={[lerp(-62, -68, zoom), lerp(-6, -9.6, zoom)]} scale={lerp(1200, 5200, zoom)} dim={0.05}>
          {(proj) => {
            const a = proj(PLACES.acre);
            const box = 120;
            return (
              <>
                {frame >= at(34) ? <rect x={a[0] - box} y={a[1] - box * 0.7} width={box * 2} height={box * 1.4} fill="rgba(56,249,215,0.12)" stroke={C.laser} strokeWidth={4} strokeDasharray="12 8" opacity={prog(frame, at(34) + 40, 15)} /> : null}
                {frame >= at(35)
                  ? Array.from({length: 432}, (_, i) => (
                      <circle key={i} cx={a[0] - box + rnd(i) * box * 2} cy={a[1] - box * 0.7 + rnd(i + 999) * box * 1.4} r={3} fill={i < 36 ? C.gold : C.laser} opacity={prog(frame, at(35) + (i / 432) * 60, 4)} />
                    ))
                  : null}
                {frame >= at(36)
                  ? Array.from({length: 900}, (_, i) => {
                      const ang = rnd(i) * Math.PI * 2;
                      const rr = Math.sqrt(rnd(i + 3)) * 760;
                      return <circle key={i} cx={a[0] + Math.cos(ang) * rr * 1.3} cy={a[1] + Math.sin(ang) * rr * 0.8} r={2.6} fill={C.laser} opacity={0.8 * prog(frame, at(36) + (rr / 760) * 90, 8)} />;
                    })
                  : null}
              </>
            );
          }}
        </SAMap>
      ) : (
        <AbsoluteFill>
          <Terrain />
          <svg width={W} height={H} style={{position: 'absolute'}}>{ew(at(37), 14).map((e, i) => <Earthwork key={i} {...e} />)}</svg>
          {fig ? <Photo src={fig} at={at(37, 2)} x={360} y={160} w={1200} h={540} r={0} kb={0.03} filter="none" credit="Pärssinen et al. 2026, Nature · Fig. 2 · CC BY 4.0" /> : null}
          {!fig && geo ? <Photo src={geo} at={at(37, 2)} x={700} y={160} w={520} h={680} credit="Geoglyph, Acre · Sanna Saunaluoma · CC BY-SA 3.0" /> : null}
        </AbsoluteFill>
      )}
      <Chapter n="PART 5" title="THE AQUIRY" />
      <BigTitle at={at(33)} until={at(34)} y={360} size={150}>JULY <span style={{color: C.gold}}>2026</span></BigTitle>
      <Label at={at(33) + 30} until={at(34)} x={W / 2} y={620} size={40}>PUBLISHED IN NATURE</Label>
      <Label at={at(34)} until={at(35)} x={W / 2} y={860} size={44}>~4,500 KM² SCANNED · WESTERN BRAZIL</Label>
      <Counter at={at(35)} until={at(36)} dur={60} to={432} x={420} y={250} size={130} label="EARTHWORKS FOUND" />
      <Counter at={at(35, 1)} until={at(36)} dur={30} to={36} x={W - 420} y={250} size={130} color={C.gold} label="ALREADY KNOWN" />
      <Label at={at(35, 2)} until={at(36)} x={W / 2} y={860} size={46}>SATELLITES MISSED ~80%</Label>
      <Counter at={at(36)} until={at(37)} dur={90} to={30000} x={W / 2} y={200} size={150} prefix="UP TO " label="ESTIMATED IN THE REGION" />
      <Label at={at(37)} until={at(37, 2)} x={W / 2} y={150} size={40}>DITCHED ENCLOSURES · CEREMONIAL? GATHERING PLACES?</Label>
      <Vignette amount={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════ M · Timeline + population ═════════════
const TimelineBar: React.FC<{t: number; stopAt?: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 160, right: 160, top: 640, height: 10, background: '#ffffff33'}}>
    <div style={{width: `${t * 100}%`, height: '100%', background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
    <div style={{position: 'absolute', left: 0, top: 30, fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: '#fff'}}>600 BC</div>
    <div style={{position: 'absolute', right: 0, top: 30, fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: '#fff'}}>850 AD</div>
    <div style={{position: 'absolute', left: `${t * 100}%`, top: -14, width: 38, height: 38, marginLeft: -19, borderRadius: 19, background: C.gold, border: '5px solid #fff'}} />
  </div>
);
export const SegPeople: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at(38, 1), 150);
  return (
    <AbsoluteFill>
      <Sky top="#1b2b22" bottom="#06100b" />
      <BigTitle at={at(38)} until={at(39)} y={160} size={140}>THE <span style={{color: C.gold}}>AQUIRY</span></BigTitle>
      {frame < at(39) ? <TimelineBar t={t} /> : null}
      {frame >= at(39) ? (
        <>
          <div style={{position: 'absolute', left: 140, right: 140, top: 520, display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center'}}>
            {Array.from({length: Math.min(300, Math.floor((frame - at(39)) * 1.2))}, (_, i) => (
              <svg key={i} width={22} height={34} viewBox="0 0 30 46"><circle cx={15} cy={9} r={8} fill={i % 7 === 0 ? C.gold : C.cream} /><path d="M3 46 L6 20 L24 20 L27 46 Z" fill={i % 7 === 0 ? C.gold : C.cream} /></svg>
            ))}
          </div>
          <Counter at={at(39) + 20} dur={150} to={3000000} x={W / 2} y={300} size={120} prefix="1,250,000 – " label="PEOPLE · RESEARCHERS' ESTIMATE" />
        </>
      ) : null}
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ N · It stopped → mystery → jungle grows back ═════════════
export const SegCollapse: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {frame < at(42) ? (
        <AbsoluteFill>
          <Sky top="#1b2b22" bottom="#06100b" />
          <TimelineBar t={1} />
          <Stamp at={at(40) + 30} until={at(41)} text="THE BUILDING STOPPED" x={W / 2} y={420} size={70} />
          {frame >= at(41) ? (
            <div style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center', gap: 120, zIndex: 14}}>
              {[['☀️', 'DROUGHT?', at(41, 2)], ['⚔️', 'WAR?', at(41, 3)], ['🦠', 'DISEASE?', at(41, 3) + 25]].map(([e, t, a], k) => (
                <div key={k} style={{textAlign: 'center', opacity: prog(frame, a as number, 12), transform: `scale(${lerp(0.6, 1, prog(frame, a as number, 12))})`}}>
                  <div style={{fontSize: 150}}>{e}</div>
                  <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 48, color: '#fff', letterSpacing: 4}}>{t}</div>
                </div>
              ))}
            </div>
          ) : null}
          <BigTitle at={at(41, 4)} y={760} size={90} color={C.gold}>STILL A MYSTERY</BigTitle>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Terrain />
          <svg width={W} height={H} style={{position: 'absolute'}}>{ew(-200).map((e, i) => <Earthwork key={i} {...e} />)}</svg>
          <Jungle pan={frame * 0.3} grow={prog(frame, at(42, 1), 260)} />
          <Mist y={580} opacity={prog(frame, at(42, 2), 60) * 0.35} />
          <BigTitle at={at(42, 5)} y={360} size={96}>THE WORLD <span style={{color: C.gold}}>FORGOT</span></BigTitle>
        </AbsoluteFill>
      )}
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ O · Payoff ═════════════
export const SegPayoff: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const out = prog(frame, at(45), 200, (t) => t * t);
  return (
    <AbsoluteFill>
      {frame < at(44) ? (
        <SAMap center={[-64, -7]} scale={1250} dim={0.15}>
          {(proj) => (
            <>
              <DrawLine pts={AMAZON.map(proj)} t={1} color="#2e7fb8" width={8} />
              {[PLACES.manaus, PLACES.deadHorse, PLACES.mojos, PLACES.upano, PLACES.acre].map((p, i) => {
                const q = proj(p);
                return <circle key={i} cx={q[0]} cy={q[1]} r={18 + 6 * Math.sin(frame / 8 + i)} fill={C.gold} opacity={prog(frame, i * 12, 15) * 0.9} />;
              })}
            </>
          )}
        </SAMap>
      ) : frame < at(45) ? (
        <AbsoluteFill>
          <Sky top="#163024" bottom="#050d09" />
          <Jungle pan={frame * 0.6} opacity={0.5} />
          <div style={{position: 'absolute', left: 260, right: 260, top: 300, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 72, lineHeight: 1.25, color: C.cream, opacity: prog(frame, at(44), 20), textShadow: '0 6px 30px #000'}}>
            “We can no longer speak of the Amazon rainforest as a <span style={{color: C.gold}}>pristine wilderness</span>.”
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#cfe', marginTop: 30, letterSpacing: 4}}>— MARTTI PÄRSSINEN</div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Stars />
          <Globe rotate={[-62, -6]} scale={lerp(2600, 380, out)} hot={PLACES.acre} hotR={lerp(80, 30, out)} />
          <BigTitle at={at(45) + 60} y={820} size={72}>WHAT ELSE IS STILL <span style={{color: C.gold}}>HIDING?</span></BigTitle>
        </AbsoluteFill>
      )}
      <BigTitle at={at(43, 3)} until={at(44)} y={140} size={84}>AN OVERGROWN <span style={{color: C.gold}}>GARDEN</span></BigTitle>
      <Vignette />
    </AbsoluteFill>
  );
};

// ═════════════ P · End card ═════════════
export const SegEnd: React.FC<SegProps> = ({at}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  return (
    <AbsoluteFill>
      <Sky top="#163024" bottom="#050d09" />
      <Jungle pan={frame * 0.6} opacity={0.6} />
      <BigTitle at={0} y={200} size={84}>WHAT ENDED <span style={{color: C.gold}}>THE AQUIRY?</span></BigTitle>
      <Label at={10} x={W / 2} y={470} size={46}>👇 TELL US IN THE COMMENTS</Label>
      {frame >= at(46, 1) ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`, zIndex: 16}}>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, color: '#fff', background: '#e62117', padding: '18px 60px', borderRadius: 14}}>SUBSCRIBE</div>
        </div>
      ) : null}
      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};

// ═════════════ Thumbnail (16:9) ═════════════
export const AquiryThumb: React.FC = () => (
  <AbsoluteFill>
    <Terrain />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {([{kind: 'square', x: 1010, y: 800, s: 230}, {kind: 'circle', x: 1380, y: 790, s: 250}, {kind: 'd', x: 1720, y: 810, s: 190}] as const).map((e, i) => <Earthwork key={i} {...e} at={-200} />)}
    </svg>
    <AbsoluteFill style={{clipPath: 'polygon(0 0, 46% 0, 34% 100%, 0 100%)'}}>
      <Sky top="#2d5a4a" bottom="#0a1f17" />
      <Jungle />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: '34%', top: 0, bottom: 0, width: 10, background: C.laser, transform: 'skewX(-6.3deg)', transformOrigin: 'top', boxShadow: `0 0 40px ${C.laser}`}} />
    <div style={{position: 'absolute', right: 60, top: 60, width: 980, textAlign: 'right', fontFamily: SERIF, fontWeight: 900, fontSize: 112, lineHeight: 1, color: '#fff', textShadow: '0 8px 30px #000'}}>
      <span style={{fontSize: 70}}>UP TO</span><br />3 MILLION PEOPLE<br /><span style={{color: C.gold}}>HIDDEN UNDER</span><br />THE AMAZON
    </div>
    <div style={{position: 'absolute', left: 60, bottom: 60, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.ink, background: C.laser, padding: '10px 28px'}}>LiDAR · 2026</div>
  </AbsoluteFill>
);

import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cues, DISPLAY, lerp, p} from '../lib';
import {has} from '../motion';
import {Bank, Bars, CREAM, Flash, GOLD, INK, Man, NAVY, Pistol, Poster, Rays, RED} from '../dillinger/parts';
import {Badge, Calendar, Credit, Photo, pop, Tag, Title} from '../mcnair/scenes';

export {RED};
export type SceneProps = {cue: Cues; beat: (f: number) => number};
const PH = 'vaujour/photos/';
const real = (n: string) => (has(`${PH}${n}`) ? `${PH}${n}` : null);
const lin = (n: number) => n;
const GREEN = '#5d9b3a';

/** Side-view helicopter with spinning rotor, optional pilot and rope. */
const Heli: React.FC<{w: number; rope?: number; pilot?: boolean; color?: string}> = ({w, rope = 0, pilot, color = INK}) => {
  const frame = useCurrentFrame();
  const r = Math.abs(Math.cos(frame / 1.3));
  return (
    <svg width={w} height={w * 0.55 + rope} viewBox={`0 0 400 ${220 + (rope * 400) / w}`} style={{overflow: 'visible'}}>
      {rope > 0 ? <line x1={170} y1={150} x2={170} y2={150 + (rope * 400) / w} stroke={GOLD} strokeWidth={6} strokeDasharray="10 5" /> : null}
      <g fill={color}>
        <path d="M90 110 Q90 60 160 58 L240 58 Q290 60 300 110 Q300 150 240 152 L140 152 Q90 150 90 110 Z" />
        <rect x={290} y={92} width={100} height={18} />
        <rect x={380} y={62} width={14} height={50} />
        <rect x={188} y={36} width={12} height={24} />
        <rect x={110} y={168} width={160} height={9} />
        <rect x={130} y={150} width={8} height={20} />
        <rect x={240} y={150} width={8} height={20} />
      </g>
      <rect x={194 - 190 * r} y={30} width={380 * r} height={9} fill={color} />
      <path d="M100 108 Q102 72 150 70 L170 70 L170 112 Z" fill="#9fd8ff" opacity={0.85} />
      {pilot ? (
        <g fill={INK}>
          <circle cx={140} cy={88} r={12} />
          <path d="M126 86 Q140 68 156 86 L158 104 L124 104 Z" fill="#3a2a1a" />
        </g>
      ) : null}
    </svg>
  );
};
/** Flat prison rooftop strip. */
const Roof: React.FC<{top: number}> = ({top}) => (
  <div style={{position: 'absolute', left: -40, right: -40, top, height: 1920 - top, background: '#4a4f58', borderTop: `14px solid ${INK}`}}>
    {Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 40 + i * 170, top: 40, width: 120, height: 60, background: '#3a3e46', border: `5px solid ${INK}`}} />)}
    <div style={{position: 'absolute', left: 0, right: 0, top: 160, height: 26, background: 'repeating-linear-gradient(90deg, #c9c9c9 0 6px, transparent 6px 40px)'}} />
  </div>
);
const Woman: React.FC<{h: number; flip?: boolean; color?: string}> = ({h, flip, color = INK}) => <Man h={h} hat="none" dress={color} color={color} flip={flip} />;
const Grenade: React.FC<{size: number; fruit?: number}> = ({size, fruit = 0}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <ellipse cx={50} cy={70} rx={38} ry={44} fill={fruit > 0.5 ? '#e8833a' : GREEN} stroke={INK} strokeWidth={6} />
    {fruit > 0.5 ? (
      <>
        <path d="M50 26 Q58 6 76 10 Q64 22 50 26 Z" fill={GREEN} stroke={INK} strokeWidth={4} />
        <path d="M30 60 Q38 40 56 36" stroke="#ffffff88" strokeWidth={6} fill="none" />
        <path d={`M20 ${70} Q50 ${70 + 10} 80 ${70} L80 ${70 + 30 * (1 - fruit)} Q50 ${80 + 40} 20 ${70 + 30 * (1 - fruit)} Z`} fill={GREEN} opacity={0.9 * (1 - (fruit - 0.5) * 2)} />
      </>
    ) : (
      <>
        <rect x={38} y={12} width={24} height={18} fill={INK} />
        <path d="M62 18 Q84 10 86 30" stroke={INK} strokeWidth={6} fill="none" />
        {[50, 70, 90].map((y) => <line key={y} x1={14} y1={y} x2={86} y2={y} stroke={INK} strokeWidth={4} opacity={0.5} />)}
      </>
    )}
  </svg>
);
const Soap: React.FC<{w: number}> = ({w}) => (
  <div style={{width: w, height: w * 0.55, background: '#f4f1ea', border: `8px solid ${INK}`, borderRadius: w * 0.12, boxShadow: `10px 10px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: w * 0.16, color: '#9fb8d6'}}>SOAP</div>
);
const Monitor: React.FC<{flat?: boolean}> = ({flat}) => {
  const frame = useCurrentFrame();
  const pts = Array.from({length: 60}, (_, i) => {
    const x = i * 14;
    const ph = (i + frame) % 20;
    const y = flat ? 120 : ph === 10 ? 20 : ph === 11 ? 200 : ph === 12 ? 90 : 120;
    return `${x},${y}`;
  }).join(' ');
  return (
    <div style={{position: 'absolute', left: 130, top: 600, width: 820, height: 300, background: '#08130c', border: `12px solid ${INK}`, borderRadius: 20, overflow: 'hidden'}}>
      <svg width={820} height={300}><polyline points={pts} stroke="#4dff88" strokeWidth={6} fill="none" /></svg>
    </div>
  );
};
const Skyline: React.FC<{top: number; color?: string}> = ({top, color = '#1c2540'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, height: 1920 - top}}>
    <svg width={1080} height={700} viewBox="0 0 1080 700" style={{position: 'absolute', top: -300}}>
      <path d="M760 300 L800 0 L840 300 Z M770 220 L830 220 L835 240 L765 240 Z" fill={color} />
      {[0, 120, 230, 380, 520, 640, 900, 990].map((x, i) => <rect key={i} x={x} y={300 - (i % 3) * 40 - 60} width={110} height={400} fill={color} />)}
      <path d="M300 160 Q340 100 380 160 L380 300 L300 300 Z" fill={color} />
    </svg>
  </div>
);

// ───────────── 0 · Hook ─────────────
export const Hook: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const pluck = beat(cue.s(1));
  const climb = p(frame, pluck, 70, lin);
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      <Roof top={1260} />
      <div style={{position: 'absolute', left: 200, top: lerp(360, 330, Math.sin(frame / 10) * 0.5 + 0.5)}}><Heli w={680} pilot rope={frame >= pluck ? 640 : 0} /></div>
      {frame >= pluck ? <div style={{position: 'absolute', left: 414, top: lerp(1000, 740, climb)}}><Man h={300} hat="none" pose="up" /></div> : null}
      <Title at={0} until={pluck} top={150} size={110} color={CREAM} shadow={INK}>HIS WIFE LEARNED<br /><span style={{color: GOLD}}>TO FLY</span></Title>
      <Title at={pluck} top={150} size={104} color={CREAM} shadow={INK}>TO PLUCK HIM OFF<br /><span style={{color: GOLD}}>A PRISON ROOF</span></Title>
      <Badge n={4} y={1150} />
    </AbsoluteFill>
  );
};

// ───────────── 1 · La Santé ─────────────
export const Sante: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [prison, tough] = [beat(cue.s(1)), beat(cue.s(2))];
  const wall = real('wall.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={frame < prison ? GOLD : CREAM} dots="#00000018" />
      <Rays color="#ffffff30" />
      {frame < prison ? <Calendar x={290} y={430} month="MAY" day="26" year="1986" at={2} w={500} /> : null}
      {frame >= prison && wall ? <Photo src={wall} w={960} h={640} x={60} y={440} r={-2} at={prison} color /> : null}
      <Title at={2} until={prison} size={110}>MAY 26, <span style={{color: RED}}>1986</span></Title>
      <Title at={prison} size={110}>LA SANTÉ,<br /><span style={{color: RED}}>PARIS</span></Title>
      <Tag at={tough} x={540} y={1120} size={60} bg={INK} color={GOLD}>ONE OF FRANCE'S TOUGHEST</Tag>
      {frame >= prison && wall ? <Credit t="La Santé prison wall · photo Lionel Allorge · CC BY-SA 3.0" /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 2 · Michel Vaujour ─────────────
export const Michel: React.FC<SceneProps> = ({cue, beat}) => {
  const famous = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center'}}><Man h={700} hat="none" color="#05070c" /></div>
      <Bars color="#c9b98f" />
      <Title at={2} color={CREAM} shadow={RED} size={110}>MICHEL<br /><span style={{color: GOLD}}>VAUJOUR</span></Title>
      <Tag at={famous} x={330} y={1060} size={60} r={-6}>ARMED ROBBER</Tag>
      <Tag at={beat(famous + 12)} x={720} y={1150} size={60} r={5} bg={GOLD} color={INK}>ESCAPE ARTIST</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 3 · The soap gun ─────────────
export const SoapGun: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const soap = beat(cue.w('soap'));
  return (
    <AbsoluteFill>
      <Poster />
      <Rays />
      {frame < soap ? (
        <div style={{position: 'absolute', left: 80, top: 640, transform: `rotate(-8deg) ${pop(frame, 4).transform}`}}><Pistol w={900} color="#f4f1ea" /></div>
      ) : (
        <>
          <div style={{position: 'absolute', left: 300, top: 560, transform: pop(frame, soap).transform}}><Soap w={480} /></div>
          <div style={{position: 'absolute', left: 260, top: 900, fontFamily: DISPLAY, fontSize: 150, color: RED}}>= 🔫</div>
        </>
      )}
      <Title at={2} until={soap} size={110}>1979: <span style={{color: RED}}>A FAKE GUN</span></Title>
      <Title at={soap} size={110}>CARVED FROM<br /><span style={{color: RED}}>SOAP</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 4 · Nadine's lessons ─────────────
export const Lessons: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [lessons, why] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff30" />
      {frame < lessons ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center'}}><Woman h={700} /></div>
      ) : (
        <>
          <div style={{position: 'absolute', left: 140, top: 520, transform: `rotate(${Math.sin(frame / 12) * 4}deg)`}}><Heli w={800} pilot /></div>
          <div style={{position: 'absolute', left: 140, top: 1000, display: 'flex', gap: 14}}>
            {Array.from({length: Math.min(8, Math.floor((frame - lessons) / 5) + 1)}, (_, i) => <div key={i} style={{width: 90, height: 90, background: CREAM, border: `5px solid ${INK}`, fontFamily: DISPLAY, fontSize: 56, textAlign: 'center', lineHeight: '84px', color: RED}}>✓</div>)}
          </div>
        </>
      )}
      <Title at={2} until={lessons} size={110}>HIS WIFE<br /><span style={{color: RED}}>NADINE</span></Title>
      <Title at={lessons} until={why} size={104}>SECRET<br /><span style={{color: RED}}>FLYING LESSONS</span></Title>
      <Title at={why} size={110}>NOBODY KNEW <span style={{color: RED}}>WHY</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 5 · Monday morning flight ─────────────
export const Flight: React.FC<SceneProps> = ({cue}) => {
  const frame = useCurrentFrame();
  const x = lerp(-700, 1100, p(frame, 0, cue.dur, lin));
  return (
    <AbsoluteFill>
      <Poster bg="#8fc4e8" dots="#ffffff20" />
      <Skyline top={1200} />
      <div style={{position: 'absolute', left: x, top: 640 + Math.sin(frame / 8) * 20}}><Heli w={620} pilot /></div>
      <Title at={2} size={104}>MONDAY <span style={{color: RED}}>MORNING</span></Title>
      <Tag at={8} x={540} y={470} size={60} bg={INK} color={GOLD}>A RENTED HELICOPTER</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 6 · Pistol and grenades ─────────────
export const Move: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [gun, gren] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" spin={0.4} />
      {frame < gun ? <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center'}}><Man h={700} hat="none" /></div> : null}
      {frame >= gun ? <div style={{position: 'absolute', left: 120, top: 560, transform: `rotate(-10deg) ${pop(frame, gun).transform}`}}><Pistol w={700} /></div> : null}
      {frame >= gren ? (
        <div style={{position: 'absolute', left: 200, top: 920, display: 'flex', gap: 30}}>
          {[0, 1, 2].map((k) => <div key={k} style={{transform: pop(frame, gren + k * 5).transform, opacity: frame >= gren + k * 5 ? 1 : 0}}><Grenade size={200} /></div>)}
        </div>
      ) : null}
      <Title at={2} until={gun} color={CREAM} shadow={INK} size={104}>MICHEL MADE<br /><span style={{color: GOLD}}>HIS MOVE</span></Title>
      <Title at={gun} until={gren} color={CREAM} shadow={INK} size={120}>A <span style={{color: GOLD}}>PISTOL</span></Title>
      <Title at={gren} color={CREAM} shadow={INK} size={120}>+ <span style={{color: GOLD}}>GRENADES</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 7 · To the roof ─────────────
export const Stairs: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const roof = beat(cue.s(1));
  const t = p(frame, roof, 40, lin);
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      {frame < roof ? (
        <>
          <div style={{position: 'absolute', left: 100, top: 700}}><Man h={560} hat="cap" pose="up" /></div>
          <div style={{position: 'absolute', left: 340, top: 720}}><Man h={540} hat="cap" pose="up" /></div>
          <div style={{position: 'absolute', left: 680, top: 660}}><Man h={600} hat="none" pose="gun" flip /></div>
          <Title at={2} color={CREAM} shadow={RED} size={104}>THE GUARDS<br /><span style={{color: GOLD}}>BACKED AWAY</span></Title>
        </>
      ) : (
        <>
          {Array.from({length: 8}, (_, i) => <div key={i} style={{position: 'absolute', left: 100 + i * 110, top: 1300 - i * 90, width: 200, height: 40, background: '#c9b98f', border: `5px solid ${INK}`}} />)}
          <div style={{position: 'absolute', left: lerp(120, 820, t), top: lerp(980, 380, t)}}><Man h={340} hat="none" pose="walk" step={frame / 2} /></div>
          <Title at={roof} color={CREAM} shadow={RED} size={110}>UP TO<br /><span style={{color: GOLD}}>THE ROOF</span></Title>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────── 8 · Nectarines! ─────────────
export const Nectarines: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [green, fake] = [beat(cue.s(1)), beat(cue.s(2))];
  const fruit = 0.5 + 0.5 * p(frame, 4, 24);
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff30" spin={0.5} />
      <div style={{position: 'absolute', left: 160, top: 560, display: 'flex', gap: 40}}>
        {[0, 1, 2].map((k) => <div key={k} style={{transform: `rotate(${k * 10 - 10}deg)`}}><Grenade size={220} fruit={frame >= green ? 0.55 : fruit} /></div>)}
      </div>
      {frame >= green ? <div style={{position: 'absolute', left: 820, top: 900, width: 60, height: 200, background: GREEN, border: `6px solid ${INK}`, transform: 'rotate(30deg)', borderRadius: 10}} /> : null}
      <Title at={2} until={green} size={110}><span style={{color: RED}}>NECTARINES</span></Title>
      <Title at={green} until={fake} size={110}>PAINTED<br /><span style={{color: GREEN}}>GREEN</span></Title>
      <Title at={fake} size={110}>THE GUN?<br /><span style={{color: RED}}>FAKE</span></Title>
      <Tag at={fake} x={540} y={1110} size={110} r={-8}>BLUFF</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 9 · The rope ─────────────
export const Rope: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [drop, climb, gone] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const ropeLen = frame < drop ? 0 : lerp(0, 600, p(frame, drop, 12));
  const up = p(frame, climb, Math.max(20, gone - climb), lin);
  const away = p(frame, gone, 40);
  return (
    <AbsoluteFill>
      <Poster bg="#8fc4e8" dots="#ffffff20" />
      <Roof top={1250} />
      <div style={{position: 'absolute', left: lerp(200, 1300, away), top: lerp(330, 100, away) + Math.sin(frame / 9) * 10}}>
        <Heli w={680} pilot rope={ropeLen} />
        {frame >= climb ? <div style={{position: 'absolute', left: 214, top: lerp(940, 380, up)}}><Man h={300} hat="none" pose="up" /></div> : null}
      </div>
      {frame < climb ? <div style={{position: 'absolute', left: 414, top: 990}}><Man h={300} hat="none" pose="up" /></div> : null}
      <Title at={2} until={drop} size={100}>HOLDING <span style={{color: RED}}>STEADY</span></Title>
      <Title at={drop} until={climb} size={110}>A ROPE <span style={{color: RED}}>DROPS</span></Title>
      <Title at={climb} until={gone} size={120}><span style={{color: RED}}>CLIMB</span></Title>
      <Title at={gone} size={130}><span style={{color: RED}}>GONE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 10 · France stunned ─────────────
export const Stunned: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const pilot = beat(cue.s(1));
  const roofs = real('sante.jpg');
  return (
    <AbsoluteFill>
      <Poster bg={RED} dots="#00000022" />
      <Rays color="#00000022" />
      {roofs ? <Photo src={roofs} w={960} h={700} x={60} y={430} r={-2} at={2} color /> : null}
      {frame >= 2 ? <div style={{position: 'absolute', left: 620, top: 460, transform: 'scale(0.45)', transformOrigin: '0 0'}}><Heli w={600} color={INK} /></div> : null}
      <Title at={2} until={pilot} color={CREAM} shadow={INK} size={110}>FRANCE WAS<br /><span style={{color: GOLD}}>STUNNED</span></Title>
      <Title at={pilot} color={CREAM} shadow={INK} size={104}>A BRAND NEW<br /><span style={{color: GOLD}}>PILOT</span></Title>
      <Tag at={beat(pilot + 10)} x={540} y={1110} size={60} bg={INK} color={GOLD}>1 · LA SANTÉ · 0</Tag>
      {roofs ? <Credit t="La Santé, Paris, from above · photo Michael C. Berch · CC BY-SA 3.0" light /> : null}
    </AbsoluteFill>
  );
};

// ───────────── 11 · Not the end ─────────────
export const NotEnd: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <div style={{position: 'absolute', left: lerp(200, 600, p(frame, 0, 60, lin)), top: 600, transform: `scale(${lerp(1, 0.4, p(frame, 0, 60))})`}}><Heli w={600} color="#05070c" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: DISPLAY, fontSize: 220, color: RED, transform: `scale(${1 + 0.05 * Math.sin(frame / 4)})`}}>♥</div>
      <Title at={2} color={CREAM} shadow={RED} size={100}>THE STORY DOESN'T<br /><span style={{color: GOLD}}>END IN THE SKY</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 12 · Shot ─────────────
export const Shot: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [fire, head] = [beat(cue.s(1)), beat(cue.s(2))];
  return (
    <AbsoluteFill>
      <Poster bg={frame < head ? CREAM : INK} dots="#00000018" />
      {frame < head ? (
        <>
          <div style={{position: 'absolute', left: 140, top: 560}}><Bank w={800} /></div>
          {frame >= fire ? (
            <div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center', gap: 20}}>
              <Man h={340} hat="cap" pose="gun" />
              <Man h={340} hat="cap" pose="gun" />
            </div>
          ) : null}
          <Flash at={fire} color="#fff3c4" />
        </>
      ) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', transform: `rotate(${lerp(0, 80, p(frame, head, 20))}deg)`, transformOrigin: '50% 90%'}}><Man h={600} hat="none" color="#2a2a2a" /></div>
      )}
      <Flash at={head} color={RED} dur={12} />
      <Title at={2} until={fire} size={100}>ANOTHER<br /><span style={{color: RED}}>BANK ROBBERY</span></Title>
      <Title at={fire} until={head} size={104}>POLICE <span style={{color: RED}}>OPENED FIRE</span></Title>
      <Title at={head} color={CREAM} shadow={RED} size={104}>SHOT IN<br /><span style={{color: RED}}>THE HEAD</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 13 · Coma ─────────────
export const Coma: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const lived = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={NAVY} dots="#ffffff10" />
      <Monitor flat={frame < lived} />
      <Title at={2} until={lived} color={CREAM} shadow={RED} size={130}><span style={{color: GOLD}}>COMA</span></Title>
      <Title at={lived} color={CREAM} shadow={RED} size={110}>HE <span style={{color: GOLD}}>SURVIVED</span></Title>
      <Tag at={beat(lived + 12)} x={540} y={1080} size={60} bg={CREAM} color={INK}>PARTLY PARALYZED</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 14 · Nadine caught ─────────────
export const NadineCaught: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Poster bg={CREAM} />
      <Rays />
      <svg width={640} height={640} viewBox="0 0 300 300" style={{position: 'absolute', left: 220, top: 440}}>
        <path d="M140 10 L200 30 L260 50 L280 110 L250 160 L270 220 L220 280 L150 270 L100 290 L40 260 L60 200 L20 140 L40 80 L90 60 Z" fill={INK} />
        <circle cx={90} cy={240} r={14} fill={RED} stroke={CREAM} strokeWidth={5} style={{opacity: frame % 20 < 12 ? 1 : 0.4}} />
      </svg>
      <div style={{position: 'absolute', left: 120, top: 1000, display: 'flex', gap: 10}}>
        <Man h={260} hat="cap" />
        <Woman h={260} color={RED} />
        <Man h={260} hat="cap" flip />
      </div>
      <Title at={2} size={110}>NADINE <span style={{color: RED}}>CAUGHT</span></Title>
      <Tag at={10} x={700} y={1080} size={52} bg={INK} color={GOLD}>SEPT 1986 · SAFE HOUSE</Tag>
    </AbsoluteFill>
  );
};

// ───────────── 15 · No helicopter ─────────────
export const NoHeli: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const none = beat(cue.s(1));
  return (
    <AbsoluteFill>
      <Poster bg={INK} dots="#ffffff10" />
      {frame < none ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}><Man h={640} hat="none" color="#2a2a2a" /></div>
      ) : (
        <>
          <div style={{position: 'absolute', left: 200, top: 640}}><Heli w={680} color="#555" /></div>
          <div style={{position: 'absolute', left: 140, top: 760, width: 800, height: 60, background: RED, transform: 'rotate(-20deg)'}} />
        </>
      )}
      <Bars color="#c9b98f" />
      <Title at={2} until={none} color={CREAM} shadow={RED} size={104}>BACK BEHIND<br /><span style={{color: GOLD}}>BARS</span></Title>
      <Title at={none} color={CREAM} shadow={RED} size={110}>NO <span style={{color: GOLD}}>HELICOPTER</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 16 · Front door, 2003 ─────────────
export const Parole: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const parole = beat(cue.s(1));
  const open = p(frame, 10, 24);
  const walk = p(frame, 30, 90, lin);
  return (
    <AbsoluteFill>
      <Poster bg={GOLD} dots="#00000018" />
      <Rays color="#ffffff40" />
      <div style={{position: 'absolute', left: 290, top: 480, width: 500, height: 800, background: '#fff8dc', border: `14px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 290, top: 480, width: 500, height: 800, background: '#5a3a22', border: `14px solid ${INK}`, transform: `perspective(1600px) rotateY(${-open * 75}deg)`, transformOrigin: '0% 50%'}} />
      <div style={{position: 'absolute', left: 420, top: lerp(700, 760, walk), transform: `scale(${lerp(0.6, 1.2, walk)})`, transformOrigin: '50% 100%'}}><Man h={480} hat="none" pose="walk" step={frame / 3} /></div>
      <Title at={2} until={parole} size={104}>2003:<br /><span style={{color: RED}}>THE FRONT DOOR</span></Title>
      <Title at={parole} size={120}>ON <span style={{color: RED}}>PAROLE</span></Title>
    </AbsoluteFill>
  );
};

// ───────────── 17 · Ending + CTA ─────────────
export const Ending: React.FC<SceneProps> = ({cue, beat}) => {
  const frame = useCurrentFrame();
  const [comment, cta, follow] = [beat(cue.s(1)), beat(cue.s(2)), beat(cue.s(3))];
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  if (frame < cta) {
    return (
      <AbsoluteFill>
        <Poster bg={RED} dots="#00000022" />
        <Rays color="#00000022" />
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 30}}>
          <Woman h={460} />
          <div style={{fontFamily: DISPLAY, fontSize: 200, color: CREAM, marginTop: 80}}>♥</div>
          <Man h={460} hat="none" flip />
        </div>
        <Tag at={4} x={300} y={560} size={80} bg={GOLD} color={INK} r={-6}>LOVE?</Tag>
        <Tag at={beat(14)} x={760} y={560} size={80} bg={INK} color={GOLD} r={5}>MADNESS?</Tag>
        <Title at={2} color={CREAM} shadow={INK} size={110}>WHAT DO<br /><span style={{color: GOLD}}>YOU</span> THINK?</Title>
        {frame >= comment ? (
          <div style={{position: 'absolute', top: 1140, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`}}>
            <div style={{fontFamily: DISPLAY, fontSize: 80, color: INK, background: CREAM, padding: '8px 40px', borderRadius: 40, border: `6px solid ${INK}`}}>👇 COMMENT</div>
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Poster />
      <Rays />
      <Title at={cta} top={150} size={104}>WATCH<br /><span style={{color: RED}}>ESCAPED #3</span></Title>
      <div style={{position: 'absolute', left: 330, top: 400, width: 420, height: 620, background: CREAM, padding: 14, boxSizing: 'border-box', border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(-2deg) ${pop(frame, cta + 2).transform}`}}>
        <Img src={staticFile('vaujour/cta/choi.png')} style={{width: '100%', height: '88%', objectFit: 'cover'}} />
        <div style={{fontFamily: DISPLAY, fontSize: 40, color: INK, textAlign: 'center'}}>THE 6-INCH FOOD SLOT</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <div style={{width: 140, height: 140, borderRadius: '50%', background: '#000000aa', border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: CREAM, paddingLeft: 10}}>▶</div>
      </div>
      {frame >= follow ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `scale(${pulse})`}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 64, color: '#fff', background: '#e62117', padding: '14px 50px', borderRadius: 60, border: `5px solid ${INK}`}}>FOLLOW</div>
          <div style={{fontFamily: DISPLAY, fontSize: 48, color: INK}}>FOR MORE ESCAPES</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────── Portrait thumbnail ─────────────
export const VaujourThumb: React.FC = () => (
  <AbsoluteFill>
    <Poster bg={RED} dots="#00000022" />
    <Rays color="#00000026" />
    <div style={{position: 'absolute', top: 80, left: 30, right: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 124, lineHeight: 0.95, color: CREAM, textShadow: `10px 10px 0 ${INK}`}}>
      HIS WIFE FLEW
      <br />
      <span style={{color: GOLD}}>A HELICOPTER</span>
      <br />
      TO FREE HIM
    </div>
    <Roof top={1380} />
    <div style={{position: 'absolute', left: 120, top: 560}}><Heli w={840} pilot rope={720} /></div>
    <div style={{position: 'absolute', left: 392, top: 1000}}><Man h={340} hat="none" pose="up" /></div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
      <span style={{fontFamily: DISPLAY, fontSize: 70, color: GOLD, background: INK, padding: '6px 30px', border: `6px solid ${GOLD}`}}>ESCAPED #4 · PARIS 1986</span>
    </div>
  </AbsoluteFill>
);

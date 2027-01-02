// Terrain version of the map kit: real hillshade tiles (baked by scripts/dbcooper2/bake.py) under the same tilted, printed sheet, and TRUE motion
// blur: on fast camera frames the whole sheet is drawn N times with the camera inside the open shutter (180° = half a frame) and averaged. Slow frames
// are drawn once, so text stays sharp. Children get the camera of their own sub-frame: ({v, f}) => {svg, top}.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cam, M, SHEET, View, viewAt, world} from './kit';

export type Tile = {src: string; px: [number, number]; w: number; n: number; e: number; s: number; min: number; max: number};
const Sheet: React.FC<{v: View; tiles: Tile[]; svg: React.ReactNode; top?: React.ReactNode; night: number}> = ({v, tiles, svg, top, night}) => (
  <div style={{position: 'absolute', left: 540 - SHEET.cx, top: 860 - SHEET.cy, width: SHEET.w, height: SHEET.h, transformOrigin: `${SHEET.cx}px ${SHEET.cy}px`, transform: `rotateX(${v.tilt}deg)`, overflow: 'hidden', background: M.sea}}>
    {tiles.filter((t) => v.z >= t.min && v.z <= t.max).map((t) => {
      const [x0, y0] = world([t.w, t.n]);
      const [x1] = world([t.e, t.s]);
      const k = (v.z * (x1 - x0)) / t.px[0];
      return <Img key={t.src} src={staticFile(t.src)} style={{position: 'absolute', left: 0, top: 0, width: t.px[0], height: t.px[1], maxWidth: 'none', transformOrigin: '0 0', transform: `translate(${SHEET.cx}px, ${SHEET.cy}px) rotate(${v.rot}deg) translate(${(x0 - v.c[0]) * v.z}px, ${(y0 - v.c[1]) * v.z}px) scale(${k})`}} />;
    })}
    {night > 0 ? <AbsoluteFill style={{background: 'rgb(38,52,92)', mixBlendMode: 'multiply', opacity: night}} /> : null}
    <svg width={SHEET.w} height={SHEET.h} style={{position: 'absolute', inset: 0}}>{svg}</svg>
    {top}
  </div>
);
/** How many shutter samples a frame needs: about one per 4 px of movement, 1 when the camera is slow. */
export const samplesAt = (keys: Cam[], f: number, max = 14) => { const v = viewAt(keys, f); return v.speed < 16 ? 1 : Math.min(max, Math.max(3, Math.ceil(v.speed / 2 / 4))); };
export const TerrainMap: React.FC<{keys: Cam[]; tiles: Tile[]; cloth: string; children: (v: View, f: number) => {svg: React.ReactNode; top?: React.ReactNode}; dim?: number; night?: number; least?: number}> = ({keys, tiles, cloth, children, dim = 0, night = 0, least = 1}) => {
  const frame = useCurrentFrame();
  const n = Math.max(least, samplesAt(keys, frame)); // least: more samples while something ON the map moves fast
  return (
    <AbsoluteFill style={{background: M.sea, overflow: 'hidden'}}>
      {Array.from({length: n}, (_, i) => {
        const f = frame + (n === 1 ? 0 : ((i + 0.5) / n - 0.5) * 0.5);
        const v = viewAt(keys, f);
        const c = children(v, f);
        return <AbsoluteFill key={i} style={{perspective: 1900, opacity: 1 / (i + 1)}}><Sheet v={v} tiles={tiles} svg={c.svg} top={c.top} night={night} /></AbsoluteFill>;
      })}
      <Img src={staticFile(cloth)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.4}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 64% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)'}} />
      {dim > 0 ? <AbsoluteFill style={{background: `rgba(6,7,10,${dim})`}} /> : null}
    </AbsoluteFill>
  );
};

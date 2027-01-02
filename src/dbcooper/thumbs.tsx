import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/inter/800.css';

const DISPLAY = 'Anton, Impact, sans-serif';
const YEL = '#ffd21f';
const RED = '#e0241b';
const BG = 'dbcooper/thumb-bg.png';
const SKETCH = 'dbcooper/photos/sketch-b.jpg';

/** FBI composite sketch on a taped paper card with a red glow. */
const SketchCard: React.FC<{w: number; x: number; y: number; r?: number}> = ({w, x, y, r = 4}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${r}deg)`, filter: `drop-shadow(0 0 60px ${RED}aa)`}}>
    <div style={{background: '#f3ead6', padding: w * 0.035, paddingBottom: w * 0.03, border: '6px solid #111', boxShadow: '18px 18px 0 #000000cc'}}>
      <div style={{fontFamily: DISPLAY, fontSize: w * 0.105, lineHeight: 1, color: RED, textAlign: 'center', letterSpacing: 3, marginBottom: w * 0.02}}>FBI · WANTED</div>
      <Img src={staticFile(SKETCH)} style={{width: '100%', display: 'block', filter: 'contrast(1.25) saturate(0.9)'}} />
    </div>
    <div style={{position: 'absolute', left: '35%', top: -w * 0.05, width: '30%', height: w * 0.09, background: '#e9dfb8cc', transform: 'rotate(-3deg)'}} />
  </div>
);
const Unsolved: React.FC<{size: number}> = ({size}) => (
  <div style={{display: 'inline-block', fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, color: '#fff', background: RED, padding: `0 ${size * 0.25}px`, transform: 'rotate(-3deg)', border: '6px solid #111', boxShadow: '10px 10px 0 #000'}}>UNSOLVED</div>
);
const stroke = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const, textShadow: '0 10px 30px #000'});

/** Long video, 16:9. */
export const DBCooperThumbWide: React.FC = () => (
  <AbsoluteFill style={{background: '#05070d'}}>
    <Img src={staticFile(BG)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 50%'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, transparent 45%, #05070dcc 80%), linear-gradient(0deg, #05070dee 0%, transparent 42%)'}} />
    <SketchCard w={560} x={1290} y={70} r={4} />
    <div style={{position: 'absolute', left: 60, bottom: 50}}>
      <div style={{fontFamily: DISPLAY, fontSize: 250, lineHeight: 0.95, color: YEL, ...stroke(14)}}>$200,000</div>
      <div style={{marginTop: 18}}><Unsolved size={110} /></div>
    </div>
  </AbsoluteFill>
);

/** Short cover, 9:16. */
export const DBCooperThumbTall: React.FC = () => (
  <AbsoluteFill style={{background: '#05070d'}}>
    <Img src={staticFile(BG)} style={{position: 'absolute', height: 1150, left: -40, top: 230}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070d 0%, #05070d 12%, transparent 22%, transparent 55%, #05070dee 75%)'}} />
    <div style={{position: 'absolute', top: 80, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.95, color: '#fff', ...stroke(12)}}>
      HE <span style={{color: YEL}}>JUMPED</span>
    </div>
    <SketchCard w={430} x={580} y={1020} r={5} />
    <div style={{position: 'absolute', left: 50, top: 1080}}>
      <div style={{fontFamily: DISPLAY, fontSize: 130, lineHeight: 0.95, color: YEL, ...stroke(10)}}>$200,000</div>
      <div style={{fontFamily: DISPLAY, fontSize: 92, lineHeight: 1, color: '#fff', marginTop: 10, whiteSpace: 'nowrap', ...stroke(8)}}>HE VANISHED</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center'}}><Unsolved size={90} /></div>
  </AbsoluteFill>
);

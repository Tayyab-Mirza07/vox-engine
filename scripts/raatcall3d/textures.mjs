// screens of the helpline office (Roman text): node scripts/raatcall3d/textures.mjs  -> scripts/raatcall3d/tex/*.png. The number is masked, never a real one.
import {createRequire} from 'module'; import {readFileSync} from 'fs';
const {chromium} = createRequire(import.meta.url)('playwright');
const font = (f, w) => `@font-face{font-family:F;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(f).toString('base64')})}`;
const css = font('node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2', 800) + font('node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2', 500) + `*{box-sizing:border-box;margin:0}body{font-family:F;color:#e8f4ff;background:#04101c;width:1600px;height:1000px;overflow:hidden}`;
const call = (n, live) => `<body style="background:radial-gradient(circle at 50% 40%,#0c3350,#030b14)"><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px">
<div style="font-weight:500;font-size:62px;letter-spacing:8px;color:${live ? '#53ff9b' : '#9cc8e6'}">${live ? 'CONNECTED' : 'INCOMING CALL'}</div><div style="font-weight:800;font-size:250px;line-height:1">${n}</div>
<div style="font-weight:800;font-size:84px;color:#ffd23f">YOUR OWN NUMBER</div>${live ? `<svg width="1200" height="210">${Array.from({length: 60}, (_, i) => { const h = 14 + 170 * Math.abs(Math.sin(i * .55) * Math.sin(i * .17 + .4)); return `<rect x="${i * 20 + 4}" y="${105 - h / 2}" width="11" height="${h}" rx="5" fill="#53ff9b"/>`; }).join('')}</svg>` :
`<div style="display:flex;gap:300px;margin-top:30px"><div style="width:170px;height:170px;border-radius:50%;background:#e23b36"></div><div style="width:170px;height:170px;border-radius:50%;background:#26c465"></div></div>`}</div></body>`;
const P = {tara: call('TARA'), riya: call('RIYA'), live: call('TARA', 1),
  idle: `<body><div style="padding:70px"><div style="font-weight:800;font-size:90px;color:#7fb4d6">HELPLINE</div><div style="font-weight:500;font-size:52px;color:#4e7690;margin-top:14px">Night shift · No calls waiting</div>${[0, 1, 2, 3, 4].map((i) => `<div style="height:74px;margin-top:34px;border-radius:14px;background:#0b2234;width:${[100, 82, 93, 70, 88][i]}%"></div>`).join('')}</div></body>`,
  clock: `<body style="background:#050203;display:flex;align-items:center;justify-content:center"><div style="font-weight:800;font-size:600px;color:#ff2a1c;letter-spacing:-10px">3:00</div></body>`};
const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1600, height: 1000}});
for (const [k, h] of Object.entries(P)) { await p.setContent(`<style>${css}</style>` + h); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({path: `scripts/raatcall3d/tex/${k}.png`}); }
await b.close();

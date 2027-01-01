// adds the channel title to the banner: node title.mjs BANNER.png OUTDIR [guide]  → youtube-banner.png (2560x1440), facebook-cover.png (1640x624)
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path';
const require = createRequire('/'); let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [, , bg, out, guide] = process.argv;
const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (fam, f, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.resolve('node_modules/@fontsource', f))})}`;
const css = font('RozhaD', 'rozha-one/files/rozha-one-devanagari-400-normal.woff2', 400) + font('MuktaD', 'mukta/files/mukta-devanagari-700-normal.woff2', 700) + font('RozhaL', 'rozha-one/files/rozha-one-latin-400-normal.woff2', 400) + font('MuktaL', 'mukta/files/mukta-latin-700-normal.woff2', 700);
// a 2560x1440 stage; the YouTube safe area is x 507-2053, y 508-932
const html = `<style>${css}*{margin:0}body{width:2560px;height:1440px;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;width:2560px;height:1440px}.t{position:absolute;left:880px;top:520px;width:1160px}
h1{font:400 212px/1.0 RozhaL;padding:30px 20px 0 0;display:inline-block;color:#ffb04a;background:linear-gradient(#ffe0a0,#ff9a2e 55%,#c2410c);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 34px rgba(255,110,20,.45)) drop-shadow(0 6px 4px #000);white-space:nowrap}
p{font:700 50px/1.3 MuktaL,MuktaD;color:#f3e6d2;text-shadow:0 2px 10px #000,0 0 30px #000;white-space:nowrap;padding-left:8px}
.a{letter-spacing:7px;font-size:42px;color:#e8a35c;margin-top:2px}.g{position:absolute;left:507px;top:508px;width:1546px;height:423px;outline:3px solid lime}</style>
<img class=bg src="data:image/png;base64,${b64(bg)}"><div class=t><h1>Khaufzada</h1><p class=a>RAAT MEIN AKELE MAT DEKHNA</p><p>Hindi horror kahaniyan, hafte mein 3 baar</p></div>${guide ? '<div class=g></div>' : ''}`;
const br = await pw.chromium.launch(); const pg = await br.newPage({viewport: {width: 2560, height: 1440}});
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
await pg.screenshot({path: path.join(out, 'youtube-banner.png')});
// Facebook cover (1640x624): the same stage, cropped to x 420-2320, y 365-1088 (scale it to 1640x624)
await pg.screenshot({path: path.join(out, 'fb-raw.png'), clip: {x: 420, y: 365, width: 1900, height: 723}}); await br.close();

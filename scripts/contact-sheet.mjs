// node scripts/contact-sheet.mjs <Composition> <outDir> <t1,t2,…seconds> [scale]  (PUBLIC_DIR=<small copy of public/> makes bundling fast)  → one JPEG per time (bundle is built once)
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const [id, out, times, scale = '0.33'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = process.env.BUNDLE ?? (await bundle({entryPoint: path.resolve('src/index.tsx'), outDir: path.join(out, 'bundle'), publicDir: process.env.PUBLIC_DIR}));
const exe = '/opt/pw-browsers/chromium';
const browser = await openBrowser('chrome', {browserExecutable: exe});
const comp = await selectComposition({serveUrl, id, puppeteerInstance: browser, browserExecutable: exe});
const list = times.split(',').map(Number);
let i = 0;
const work = async () => {
  while (i < list.length) {
    const k = i++;
    const frame = Math.min(comp.durationInFrames - 1, Math.round(list[k] * comp.fps));
    await renderStill({composition: comp, serveUrl, frame, scale: Number(scale), imageFormat: 'jpeg', jpegQuality: 88, output: path.join(out, `s${String(k).padStart(3, '0')}.jpg`), puppeteerInstance: browser, browserExecutable: exe});
  }
};
await Promise.all(Array.from({length: Number(process.env.TABS ?? 3)}, () => work()));
await browser.close({silent: true});

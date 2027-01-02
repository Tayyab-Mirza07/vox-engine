import {createRequire} from 'module'; const {chromium} = createRequire(process.cwd() + '/')('playwright');
// Blockbuster sample thumbnails (new business channel test): node scripts/biz-thumbs.mjs public/biz/blockbuster (NODE_PATH=$(npm root -g)).
import fs from 'fs';
const dir = process.argv[2];
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(`${dir}/${f}`).toString('base64');
const base = `<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@800;900&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;position:relative;background:#0a1230;font-family:Anton}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.t{position:absolute;font-family:Anton;line-height:.9;letter-spacing:1px;-webkit-text-stroke:3px #0a0f22;paint-order:stroke fill;text-shadow:0 8px 0 #0a0f22,0 14px 30px rgba(0,0,0,.8)}
.stamp{position:absolute;font-family:Anton;color:#ff3b30;border:6px solid #ff3b30;padding:2px 16px;font-size:34px;letter-spacing:4px;transform:rotate(-8deg);background:rgba(10,15,34,.55)}
</style>`;
const T = {
 A: `<img class="bg" src="${img('exec.png')}"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,10,30,.85) 0%,rgba(5,10,30,.5) 32%,rgba(0,0,0,0) 55%)"></div>
  <div class="t" style="left:50px;top:70px;font-size:190px;color:#ffd21f">$50M?</div>
  <div class="t" style="left:58px;top:270px;font-size:250px;color:#ff3b30">NO.</div>
  <svg style="position:absolute;left:0;top:0" width="1280" height="720"><ellipse cx="555" cy="600" rx="200" ry="70" fill="none" stroke="#ffd21f" stroke-width="10" transform="rotate(-6 555 600)"/></svg>
  <div class="stamp" style="right:40px;top:36px">CASE FILE</div>`,
 B: `<img class="bg" src="${img('split.png')}"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,10,30,.8) 0%,rgba(5,10,30,0) 45%)"></div>
  <div style="position:absolute;inset:0;backdrop-filter:blur(6px);clip-path:polygon(0 150px,722px 150px,500px 720px,0 720px)"></div>
  <div class="t" style="left:50px;top:40px;font-size:200px;color:#ffd21f">9,000</div>
  <svg style="position:absolute;left:0;top:0" width="1280" height="720"><path d="M560 150 L760 150" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M730 105 L790 150 L730 195" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <div class="t" style="left:880px;top:20px;font-size:250px;color:#ff3b30">1</div>
  <div class="stamp" style="right:40px;bottom:40px">CASE FILE</div>`,
 C: `<img class="bg" src="${img('last.png')}" style="transform:scale(1.45);transform-origin:92% 42%"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,10,30,.75) 0%,rgba(5,10,30,.3) 40%,rgba(0,0,0,0) 55%)"></div>
  <div class="t" style="left:60px;top:70px;font-size:150px;color:#fff">THE</div>
  <div class="t" style="left:60px;top:200px;font-size:220px;color:#ffd21f">LAST</div>
  <div class="t" style="left:60px;top:390px;font-size:150px;color:#fff">ONE.</div>
  <div style="position:absolute;left:66px;top:560px;font-family:Inter;font-weight:900;font-size:34px;color:#fff;background:#ff3b30;padding:6px 16px">1 OF 9,000 STORES</div>
  <div class="stamp" style="right:40px;bottom:40px">CASE FILE</div>`,
};
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1280, height: 720}});
for (const [k, body] of Object.entries(T)) {
  await p.setContent(`<html><head>${base}</head><body>${body}</body></html>`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path: `${dir}/thumb-${k}.png`});
}
await b.close();

// storyboard overlay: node scripts/cab3d/ui.cjs DIR   (DIR/1.png.. -> DIR/scene-1.jpg..)
const {chromium}=require('playwright'),fs=require('fs'),D=process.argv[2],F=__dirname+'/../../node_modules/@fontsource/';const f=(d,n)=>'data:font/woff2;base64,'+fs.readFileSync(F+d+'/files/'+n).toString('base64');
const SP={DRIVER:'#ffb02e',SANA:'#ff7d9c',PAPA:'#8fb6ff',NEHA:'#7fe3ee','NAYI DRIVER':'#8fe08a'};
const S={1:{title:1,who:'DRIVER',say:'Madam, aap <u>DONO</u> ko<br>kahan utarna hai?'},
2:{chip:'GHAR · 6 MINUTE',who:'SANA',say:'Bhaiya, AC <u>band</u><br>kar dijiye.'},
3:{chip:'GHAR · <b>14 MINUTE</b>',who:'PAPA',say:'Neha? Beta, <u>teen din</u><br>se kahan ho?',y:1420},
4:{big:'CLICK!',strike:1,who:'SANA',say:'<u>Lock</u> kyun kiya?'},
5:{red:1,count:3,strike:1,who:'NEHA',say:'<u>Utar ja.</u> Abhi!',y:1560},
6:{none:1,who:'',say:''},
7:{none:1,who:'NEHA',say:'Bhaiya, mujhe<br>kahan <u>utaroge?</u>',y:1400},
8:{chip:'AGLI RAAT',fresh:1,who:'NAYI DRIVER',say:'Madam, aap <u>DONO</u> ko<br>kahan utarna hai?'}};
(async()=>{const b=await chromium.launch();await Promise.all(Object.entries(S).filter(([n])=>fs.existsSync(`${D}/${n}.png`)).map(async([n,s])=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.setContent(`<style>@font-face{font-family:A;src:url(${f('anton','anton-latin-400-normal.woff2')})}@font-face{font-family:M;font-weight:800;src:url(${f('mukta','mukta-latin-800-normal.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:url(data:image/png;base64,${fs.readFileSync(`${D}/${n}.png`).toString('base64')}) center/cover;font-family:A;position:relative;overflow:hidden}
.v,.r{position:absolute;inset:0}.v{background:radial-gradient(ellipse at 50% 52%,transparent 45%,rgba(6,4,18,.62) 100%),linear-gradient(rgba(6,4,18,.55),transparent 34%)}.r{background:linear-gradient(100deg,rgba(255,40,30,.75),rgba(255,40,30,.28));mix-blend-mode:soft-light}.r2{background:radial-gradient(ellipse at 50% 20%,rgba(255,40,30,.34),transparent 62%);mix-blend-mode:screen}
.t{position:absolute;top:150px;width:100%;text-align:center;color:#fff;font-size:92px;line-height:1.12;-webkit-text-stroke:14px #0b0714;paint-order:stroke fill}.t b{color:#ffd23d;font-weight:400}.big{color:#ffd23d;font-size:120px;top:125px;transform:rotate(-3deg)}
.chip{position:absolute;top:165px;left:50%;transform:translateX(-50%);background:#0b0714e0;color:#fff;font-size:58px;padding:10px 34px;border-radius:20px;border:5px solid #ffd23d;white-space:nowrap}.chip b{color:#ff5a4d;font-weight:400}
.n{position:absolute;top:120px;left:50%;transform:translateX(-50%);width:184px;height:184px;border-radius:50%;background:#e5281f;border:9px solid #0b0714;color:#fff;font-size:118px;line-height:160px;text-align:center;box-shadow:0 0 70px #ff3a2e}
.c{position:absolute;top:330px;left:70px;right:70px;display:flex;gap:28px}.c div{position:relative;flex:1;height:128px;border-radius:26px;border:7px solid #0b0714;display:flex;align-items:center;justify-content:center;font-size:52px;letter-spacing:1px;color:#fff;box-shadow:0 9px 0 #0b0714}.x{filter:grayscale(.75) brightness(.72)}.x:after{content:'';position:absolute;left:4%;right:4%;top:50%;height:13px;margin-top:-6px;background:#fff;border:3px solid #0b0714;border-radius:8px;transform:rotate(-5deg)}
.s{position:absolute;top:${s.y||1390}px;width:100%;text-align:center;font-family:M;font-weight:800}.s i{font-style:normal;display:inline-block;background:${SP[s.who]};color:#150a02;font-size:36px;padding:0 24px;border-radius:12px;border:5px solid #0b0714}.s p{color:#fff;font-size:72px;line-height:1.1;margin-top:10px;-webkit-text-stroke:15px #0b0714;paint-order:stroke fill}.s u{text-decoration:none;color:#ffd23d}
.f{position:absolute;top:60px;left:60px;font:800 26px M;color:#fff;background:rgba(0,0,0,.6);padding:6px 16px;border-radius:8px}</style>${s.red?'<div class=r></div><div class="r r2"></div>':''}<div class=v></div><div class=f>KAALPANIK KAHANI · FICTION</div>
${s.title?'<div class=t>CAB MEIN AKELI HO. <b>UTROGI?</b></div>':''}${s.big?`<div class="t big">${s.big}</div>`:''}${s.chip?`<div class=chip>${s.chip}</div>`:''}${s.count?`<div class=n>${s.count}</div>`:''}
${s.none?'':`<div class=c><div class="${s.strike?'x':''}" style="background:#d92f3f">BAITHI RAHOGI</div><div style="background:#1f9d6b">UTAR JAOGI</div></div>`}${s.who?`<div class=s><i>${s.who}</i><p>${s.say}</p></div>`:''}`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${D}/scene-${n}.jpg`,type:'jpeg',quality:93});await p.close()}));await b.close()})()

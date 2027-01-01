// storyboard overlay: node scripts/cab3d/ui.cjs DIR   (DIR/1.png.. -> DIR/scene-1.jpg..)
const {chromium}=require('playwright'),fs=require('fs'),D=process.argv[2],F=__dirname+'/../../node_modules/@fontsource/';const f=(d,n)=>'data:font/woff2;base64,'+fs.readFileSync(F+d+'/files/'+n).toString('base64');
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
.v,.r,.g{position:absolute;inset:0}.v{background:radial-gradient(ellipse at 50% 54%,transparent 38%,rgba(0,0,0,.78) 100%),linear-gradient(rgba(0,0,0,.6),transparent 30%)}.g{opacity:.20;mix-blend-mode:overlay}.r{background:radial-gradient(ellipse at 50% 30%,rgba(190,10,5,.30),transparent 70%);mix-blend-mode:screen}
.t{position:absolute;top:150px;width:100%;text-align:center;color:#e9e2d3;font-size:88px;line-height:1.12;letter-spacing:1px;text-shadow:0 0 26px #000,0 5px 0 #000}.t b{color:#c4141b;font-weight:400}.big{color:#c4141b;font-size:130px;top:120px}
.chip{position:absolute;top:172px;left:50%;transform:translateX(-50%);color:#e9e2d3;font-size:62px;letter-spacing:3px;white-space:nowrap;text-shadow:0 0 22px #000,0 4px 0 #000}.chip b{color:#d5171f;font-weight:400}
.n{position:absolute;top:105px;width:100%;text-align:center;color:#ff2018;font-size:190px;line-height:1.1;text-shadow:0 0 60px #ff1a10}
.c{position:absolute;top:335px;left:70px;right:70px;display:flex;gap:28px}.c div{position:relative;flex:1;height:112px;border:3px solid rgba(233,226,211,.42);background:rgba(0,0,0,.50);display:flex;align-items:center;justify-content:center;font-size:48px;letter-spacing:3px;color:#e9e2d3}.x{opacity:.62}.x svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.s{position:absolute;top:${s.y||1400}px;width:100%;text-align:center;font-family:M;font-weight:800}.s i{font-style:normal;display:block;color:#a9a294;font-size:34px;letter-spacing:7px;text-shadow:0 0 12px #000,0 2px 0 #000}.s p{color:#f3eee2;font-size:70px;line-height:1.1;margin-top:4px;text-shadow:0 0 22px #000,0 0 9px #000,0 4px 0 #000}.s u{text-decoration:none;color:#e0262c}
.f{position:absolute;top:60px;left:60px;font:800 24px M;letter-spacing:2px;color:#a9a294}</style>${s.red?'<div class=r></div>':''}<div class=v></div><svg class=g width=1080 height=1920><filter id=q><feTurbulence type=fractalNoise baseFrequency=.8 numOctaves=2 /><feColorMatrix type=saturate values=0 /></filter><rect width=1080 height=1920 filter=url(#q) /></svg><div class=f>KAALPANIK KAHANI · FICTION</div>
${s.title?'<div class=t>CAB MEIN AKELI HO. <b>UTROGI?</b></div>':''}${s.big?`<div class="t big">${s.big}</div>`:''}${s.chip?`<div class=chip>${s.chip}</div>`:''}${s.count?`<div class=n>${s.count}</div>`:''}
${s.none?'':`<div class=c><div class="${s.strike?'x':''}">BAITHI RAHOGI${s.strike?'<svg viewBox="0 0 450 112" preserveAspectRatio=none fill=none stroke="#c4141b" stroke-width=9 stroke-linecap=round><path d="M14 78C120 50 300 44 438 26M24 92C160 62 300 66 430 44"/></svg>':''}</div><div>UTAR JAOGI</div></div>`}${s.who?`<div class=s><i>${s.who}</i><p>${s.say}</p></div>`:''}`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${D}/scene-${n}.jpg`,type:'jpeg',quality:93});await p.close()}));await b.close()})()

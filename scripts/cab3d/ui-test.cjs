// usage: copy next to t3.png (output of test.py), then node ui-test.cjs
const {chromium}=require('playwright'),fs=require('fs');const S=__dirname,F='/home/user/vox-engine/node_modules/@fontsource/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const img='data:image/png;base64,'+fs.readFileSync(S+'/t3.png').toString('base64');
const find=(d,re)=>{try{const f=fs.readdirSync(F+d+'/files').find(x=>re.test(x));return 'data:font/woff2;base64,'+fs.readFileSync(F+d+'/files/'+f).toString('base64')}catch(e){console.log('no font',d);return ''}};
await p.setContent(`<style>@font-face{font-family:A;src:url(${find('anton',/latin-400-normal.woff2$/)})}@font-face{font-family:M;font-weight:800;src:url(${find('mukta',/^mukta-latin-800-normal.woff2$/)})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:url(${img}) center/cover;font-family:A,Anton,Impact;position:relative;overflow:hidden}
.v{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,transparent 45%,rgba(6,4,18,.62) 100%),linear-gradient(rgba(6,4,18,.55),transparent 34%)}
.t{position:absolute;top:150px;width:100%;text-align:center;color:#fff;font-size:92px;line-height:1.12;-webkit-text-stroke:14px #0b0714;paint-order:stroke fill}.t b{color:#ffd23d;font-weight:400}
.c{position:absolute;top:330px;left:70px;right:70px;display:flex;gap:28px}.c div{flex:1;height:128px;border-radius:26px;border:7px solid #0b0714;display:flex;align-items:center;justify-content:center;font-size:52px;letter-spacing:1px;color:#fff;box-shadow:0 9px 0 #0b0714}
.s{position:absolute;top:1390px;width:100%;text-align:center;font-family:M,Mukta;font-weight:800}.s i{font-style:normal;display:inline-block;background:#ffb02e;color:#150a02;font-size:36px;padding:0 24px;border-radius:12px;border:5px solid #0b0714}.s p{color:#fff;font-size:72px;line-height:1.1;margin-top:10px;-webkit-text-stroke:15px #0b0714;paint-order:stroke fill}.s u{text-decoration:none;color:#ffd23d}
.f{position:absolute;top:60px;left:60px;font:800 26px M,Mukta;color:#fff;background:rgba(0,0,0,.6);padding:6px 16px;border-radius:8px}</style>
<div class=v></div><div class=f>KAALPANIK KAHANI · FICTION</div><div class=t>CAB MEIN AKELI HO. <b>UTROGI?</b></div><div class=c><div style="background:#d92f3f">BAITHI RAHOGI</div><div style="background:#1f9d6b">UTAR JAOGI</div></div>
<div class=s><i>DRIVER</i><p>Madam, aap <u>DONO</u> ko<br>kahan utarna hai?</p></div>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:S+'/cab-test.jpg',type:'jpeg',quality:93});await b.close()})()

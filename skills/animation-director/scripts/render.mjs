// Render a page that defines window.__ready and window.__seek(t) to MP4.
// Setup: npm i puppeteer   (ffmpeg must be installed)
// Use:   node render.mjs page.html out.mp4 10 30      (seconds, fps)
import {spawn} from 'node:child_process';import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';import {once} from 'node:events';
const [,,page='index.html',out='out.mp4',secs='10',fps='30']=process.argv;
const pp=(await import('puppeteer').catch(()=>import('puppeteer-core'))).default;
const b=await pp.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
await p.setViewport({width:1080,height:1920});await p.goto(pathToFileURL(resolve(page)).href);await p.waitForFunction('window.__ready===true');
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const n=Math.round(secs*fps);
for(let i=0;i<n;i++){await p.evaluate(t=>window.__seek(t),i/fps);const j=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(j))await once(ff.stdin,'drain')}
ff.stdin.end();await once(ff,'close');await b.close();console.log('done',out,n,'frames');

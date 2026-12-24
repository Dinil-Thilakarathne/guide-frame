// node render.mjs stills 1.5,3,8 [--scale 2]   key frames -> stills/ and sheet.jpg
// node render.mjs score                        events.json + score.wav
// node render.mjs same                         proves frames do not depend on render order
// node render.mjs preview [--from 3 --to 8]    1x, 60fps, motion blur (a range renders a silent clip)
// node render.mjs master                       2x (4K)
// add --detach to keep rendering if the terminal closes, then: node render.mjs status
// --keep-audio uses score.wav as it is (your own track). Interrupted renders resume: rerun the same command.
import {chromium} from 'playwright-core';import {homedir} from 'os';import {spawn,execFileSync as X} from 'child_process';import fs from 'fs';import {once} from 'events';import {createHash} from 'crypto';
const dir=import.meta.dirname;process.chdir(dir);
const argv=process.argv.slice(2),mode=argv[0],flag=k=>argv.includes('--'+k),opt=(k,d)=>{const i=argv.indexOf('--'+k);return i<0?d:argv[i+1]};
const FPS=60,SUB=3,C=75,ff=(...a)=>X('ffmpeg',['-nostdin','-v','error','-y',...a],{stdio:['ignore','pipe','inherit']});
function browser(){const l=[process.env.CHROME_PATH];try{l.push(chromium.executablePath())}catch{}
 for(const r of[homedir()+'/Library/Caches/ms-playwright',homedir()+'/.cache/ms-playwright'])if(fs.existsSync(r))for(const d of fs.readdirSync(r).filter(d=>/^chromium-\d+$/.test(d)).sort((a,b)=>b.slice(9)-a.slice(9)))for(const s of['chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing','chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing','chrome-linux64/chrome','chrome-linux/chrome'])l.push(`${r}/${d}/${s}`);
 l.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome');const e=l.find(p=>p&&fs.existsSync(p));if(!e)throw Error('No Chrome found. Run: npx playwright install chromium (or set CHROME_PATH)');return e}
async function page(scale){const br=await chromium.launch({executablePath:browser(),args:['--allow-file-access-from-files',...(process.platform=='darwin'?['--use-angle=metal']:[])]});const p=await(await br.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:scale})).newPage(),errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()+' '+(m.location().url||'')));p.on('requestfailed',r=>errs.push('failed to load '+r.url()));
 const ok=()=>{if(errs.length)throw Error('film page error: '+errs.join('; '))};
 await p.goto('file://'+dir+'/film.html');ok();await p.evaluate(()=>window.ready);const F=await p.evaluate(()=>({w:FILM.w,h:FILM.h,dur:FILM.dur,score:FILM.score,events:EV}));await p.setViewportSize({width:F.w,height:F.h});const cdp=await p.context().newCDPSession(p);
 return{F,close:()=>br.close(),shot:async(t,f)=>{await p.evaluate(([t,f])=>window.seek(t,f),[t,f]);ok();
  // the explicit clip matters: without it deviceScaleFactor is ignored and "4K" comes out at 1080p
  return Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,clip:{x:0,y:0,width:F.w,height:F.h,scale}})).data,'base64')}}}
async function score(g){const{dur,score,events}=g.F;fs.writeFileSync('events.json',JSON.stringify({dur,score,events}));if(!flag('keep-audio'))X('python3',['score.py'],{stdio:'inherit'})}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
async function film(scale,out){const from=+opt('from',0),clip=argv.includes('--from')||argv.includes('--to');const g0=await page(1);const F=g0.F;if(!clip)await score(g0);await g0.close();
 const s0=Math.round(from*FPS),n=Math.round(Math.min(F.dur,+opt('to',F.dur))*FPS)-s0,N=Math.ceil(n/C);
 // chunks are keyed by the film's content, so an edit can never mix old and new frames
 const h=createHash('sha1').update([scale,SUB,s0,n].join());for(const f of['film.html','film.js','stage.js'])h.update(fs.readFileSync(f));for(const f of walk('media').sort()){const s=fs.statSync(f);h.update(f+s.size+s.mtimeMs)}
 const base='seg-'+out.replace(/\W+/g,'-')+'-',tmp=base+h.digest('hex').slice(0,10);for(const d of fs.readdirSync('.'))if(d.startsWith(base)&&d!=tmp)fs.rmSync(d,{recursive:true});fs.mkdirSync(tmp,{recursive:true});
 const file=c=>`${tmp}/${String(c).padStart(3,'0')}.mp4`,todo=[...Array(N).keys()].filter(c=>!fs.existsSync(file(c))),t0=Date.now();let done=N-todo.length;console.log(`${out}: ${n} frames, ${done}/${N} chunks already done`);
 // two browsers at 4K: four ran a 16 GB Mac out of memory. A fresh one per chunk keeps memory flat.
 const vf=`tmix=frames=${SUB},select='not(mod(n-${SUB-1}\\,${SUB}))',setpts=N/${FPS}/TB,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`;
 await Promise.all([...Array(+opt('workers',scale>1?2:4))].map(async()=>{for(let c;(c=todo.shift())!=null;){const g=await page(scale),part=file(c)+'.part';
  const e=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',String(FPS*SUB),'-i','-','-vf',vf,'-r',String(FPS),'-c:v','libx264','-preset',scale>1?'medium':'fast','-crf',scale>1?'19':'20','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-f','mp4',part],{stdio:['pipe','inherit','inherit']}),closed=once(e,'close');
  for(let f=s0+c*C;f<s0+Math.min(n,(c+1)*C);f++)for(let k=0;k<SUB;k++){const j=await g.shot((f+k/SUB*.5)/FPS,f);if(!e.stdin.write(j))await once(e.stdin,'drain')}
  e.stdin.end();const[code]=await closed;await g.close();if(code)throw Error('ffmpeg failed on chunk '+c);fs.renameSync(part,file(c));console.log(`${++done}/${N} chunks, ${(Date.now()-t0)/1000|0}s`)}}));
 fs.writeFileSync(tmp+'/l.txt',[...Array(N).keys()].map(c=>`file '${file(c).split('/')[1]}'`).join('\n'));
 ff('-f','concat','-safe','0','-i',tmp+'/l.txt',...(!clip&&fs.existsSync('score.wav')?['-i','score.wav','-map','0:v','-map','1:a','-c:a','aac','-b:a','320k','-t',String(F.dur)]:[]),'-c:v','copy','-movflags','+faststart',out);
 fs.rmSync(tmp,{recursive:true});console.log('DONE',out,((Date.now()-t0)/1000|0)+'s')}
const alive=p=>{try{process.kill(p,0);return true}catch{return false}};
if(mode=='status'){const run=fs.existsSync('render.pid')&&alive(+fs.readFileSync('render.pid','utf8')),log=fs.existsSync('render.log')?fs.readFileSync('render.log','utf8').trim().split('\n').slice(-3).join('\n'):'no detached render yet';console.log(run?'RUNNING':'NOT RUNNING','\n'+log)}
else if(flag('detach')){if(fs.existsSync('render.pid')&&alive(+fs.readFileSync('render.pid','utf8')))throw Error('A render is already running: node render.mjs status');const l=fs.openSync('render.log','w'),a=[process.argv[1],...argv.filter(x=>x!='--detach')],c=process.platform=='darwin'?spawn('caffeinate',['-i',process.execPath,...a],{detached:true,stdio:['ignore',l,l]}):spawn(process.execPath,a,{detached:true,stdio:['ignore',l,l]});fs.writeFileSync('render.pid',String(c.pid));c.unref();console.log('rendering in the background, pid',c.pid)}
else if(mode=='stills'){fs.rmSync('stills',{recursive:true,force:true});fs.mkdirSync('stills');const g=await page(+opt('scale',1)),ts=argv[1].split(',').map(Number);for(const[i,t]of ts.entries())fs.writeFileSync(`stills/${String(i).padStart(2,'0')}.jpg`,await g.shot(t,Math.round(t*FPS)));await g.close();const c=Math.min(3,ts.length);ff('-framerate','1','-i','stills/%02d.jpg','-vf',`scale=640:-2,tile=${c}x${Math.ceil(ts.length/c)}`,'-frames:v','1','-update','1','sheet.jpg');console.log(ts.length,'stills, sheet.jpg')}
else if(mode=='score'){const g=await page(1);await score(g);await g.close()}
else if(mode=='same'){const a=await page(1),b=await page(1),ts=[...Array(24)].map((_,i)=>+((i+.5)*a.F.dur/24).toFixed(3)),H=new Map;for(const t of ts)H.set(t,await a.shot(t,Math.round(t*FPS)));const bad=[];for(const t of ts.reverse()){const px=j=>X('ffmpeg',['-v','error','-f','mjpeg','-i','-','-vf','format=gray','-f','rawvideo','-'],{input:j,maxBuffer:1e8}),A=px(H.get(t)),B=px(await b.shot(t,Math.round(t*FPS)));let n=0;for(let i=0;i<A.length;i++)if(Math.abs(A[i]-B[i])>16)n++;if(n>20)bad.push(t)}await a.close();await b.close();if(bad.length){console.error('frames depend on render order at',bad.join(', '),'s');process.exit(1)}console.log('24 frames look the same in any order')}
else if(mode=='preview')await film(1,opt('out',argv.includes('--from')||argv.includes('--to')?'clip.mp4':'film-preview.mp4'));
else if(mode=='master')await film(2,opt('out','film-4k.mp4'));
else{console.log(fs.readFileSync('render.mjs','utf8').split('\nimport')[0]);process.exit(1)}

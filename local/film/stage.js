// Film engine. Everything is a pure function of t (seconds): no CSS transitions, timers or Math.random().
const $=i=>typeof i=='string'?document.getElementById(i):i,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p;
// progress 0..1 of t between a and b, and eases to wrap it in
const seg=(t,a,b)=>cl((t-a)/(b-a)),out=p=>p>=1?1:1-Math.pow(2,-10*p),io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,inn=p=>p*p*p;
// spring step response: t = seconds since it started, r = response, z = damping (1 = no bounce)
const spr=(t,r=.4,z=1)=>{if(t<=0)return 0;const w=2*Math.PI/r;if(z>=1)return 1-Math.exp(-w*t)*(1+w*t);const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
// keyframes [[time,value],...] on a monotone cubic: velocity stays continuous through every key
const kf=(t,k)=>{const n=k.length;if(t<=k[0][0])return k[0][1];if(t>=k[n-1][0])return k[n-1][1];const d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0]);m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);let i=0;while(t>k[i+1][0])i++;const h=k[i+1][0]-k[i][0],u=(t-k[i][0])/h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*k[i][1]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*k[i+1][1]+(u3-u2)*h*m[i+1]};
const css=(e,o)=>Object.assign($(e).style,o),show=(e,on)=>{$(e).style.display=on?'':'none';return on};
const el=(p,h)=>{const d=document.createElement('div');d.innerHTML=h.trim();const e=d.firstElementChild;$(p).append(e);return e};
// seeded random for layout variation
const rnd=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff})(7);
// Camera: puts point (fx,fy) of element e at screen centre + (x,y). data-zm=N with CSS zoom:N keeps text sharp when close.
const cam=(e,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,fx=0,fy=0})=>{e=$(e);const Z=+(e.dataset.zm||1);e.style.transform=`translate3d(${(FILM.w/2+x)/Z}px,${(FILM.h/2+y)/Z}px,${z/Z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale3d(${s/Z},${s/Z},${1/Z}) translate(${-fx}px,${-fy}px)`};
// reveal: rise + blur + settle from time a. q = exit progress 0..1
const rv=(e,t,a,{y=26,x=0,z=0,b=8,s=1,d=.95,q=0,ex=''}={})=>{e=$(e);const p=out(seg(t,a,a+d)),f=b*(1-p)+q*8;css(e,{opacity:cl(p*1.4)*(1-q),transform:`translate3d(${x*(1-p)}px,${y*(1-p)-q*20}px,${z*(1-p)}px) scale(${mix(s,1,p)}) ${ex}`,filter:f>.08?`blur(${f}px)`:'none'})};
// split text into word spans once, then reveal word by word between a and b
const split=e=>{e=$(e);e.innerHTML=e.innerHTML.split('<br>').map(l=>l.split(' ').map(w=>`<span style="display:inline-block">${w}</span>`).join(' ')).join('<br>')};
const words=(e,t,a,b=1e9,{st=.07,...o}={})=>{const q=seg(t,b-.35,b);[...$(e).querySelectorAll('span')].forEach((w,i)=>rv(w,t,a+i*st,{y:56,b:14,q,...o}))};
// typing: K = typeTimes(text,start) logs key sounds; typed(text,K,t) = the text visible at t
const typeTimes=(s,a,st=.05)=>[...s].map((c,i)=>{const t=a+i*st+(c==' '?.02:0)+Math.sin(i*7.3)*.01;ev('key',t,Math.sin(i)*.25,c==' '?1.3:1);return t});
const typed=(s,K,t)=>s.slice(0,K.filter(k=>k<=t).length);
// footage: extract to frames first (media/<dir>/0001.jpg ...), then show the frame for time t
const setSrc=async(m,s)=>{if(m._s!==s){m._s=s;m.src=s;await m.decode()}};
const footage=(img,dir,t,n,fps=30)=>setSrc($(img),`media/${dir}/${String(cl(Math.floor(t*fps),0,n-1)+1).padStart(4,'0')}.jpg`);
// ---- sound log: every visible event also makes a sound. Kinds are listed in score.py
const EV=[],ev=(k,t,pan=0,g=1)=>EV.push([k,+t.toFixed(3),+pan.toFixed(3),g]);
// ---- cursor. path = [[time,target,travelSeconds]]; target = [x,y], an id, or ()=>element. Call last in seek().
const clicks=[],click=(t,pan=0)=>{clicks.push(t);ev('click',t,pan)};
const press=(t,at)=>t<at-.08||t>at+.35?0:t<at?seg(t,at-.08,at):1-spr(t-at,.3); // 0..1 for squashing the pressed thing
const aim=g=>{if(Array.isArray(g))return g;const r=$(typeof g=='function'?g():g).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]};
const cursor=(t,path)=>{let p=aim(path[0][1]);for(const[a,g,d=.5]of path.slice(1)){if(t<=a)break;const q=aim(g),u=io(seg(t,a,a+d)),bow=Math.sin(u*Math.PI)*Math.hypot(q[0]-p[0],q[1]-p[1])*.06;p=[mix(p[0],q[0],u)+bow,mix(p[1],q[1],u)-bow]}
 const k=Math.max(0,...clicks.map(c=>press(t,c))),last=clicks.filter(c=>c<=t).pop()??-9,r=seg(t,last,last+.5);show('cur',true);css('cur',{transform:`translate(${p[0]-8}px,${p[1]-5}px) scale(${1-.16*k})`});show('rip',r<1);css('rip',{transform:`translate(${p[0]}px,${p[1]}px) scale(${out(r)})`,opacity:(1-r)*.8})};
// ---- grain, loading, live playback (open film.html#play)
const grain=frame=>css('grain',{backgroundPosition:`${(frame*137)%384}px ${(frame*211)%384}px`});
{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),d=x.createImageData(512,512);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*1103515245+12345)&0x7fffffff;d.data[i]=d.data[i+1]=d.data[i+2]=(s>>8)&255;d.data[i+3]=255}x.putImageData(d,0,0);css('grain',{backgroundImage:`url(${c.toDataURL()})`,backgroundSize:'384px'})}
const loaded=async()=>{document.body.style.setProperty('--w',FILM.w+'px');document.body.style.setProperty('--h',FILM.h+'px');await Promise.all([...document.fonts].map(f=>f.load()));await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode()))};
addEventListener('load',()=>{if(location.hash=='#play')ready.then(()=>{const s=performance.now();(async function f(){const t=((performance.now()-s)/1000)%FILM.dur;await seek(t,Math.floor(t*60));requestAnimationFrame(f)})()})});

// GuideFrame launch film, 60s. World coordinates are the 1280x800 sample page; the overlay copies the published 0.3.0 UI.
const FILM=window.FILM={w:1920,h:1080,dur:61.5,
 score:{bpm:112,pulse:[5.3,52],quiet:[[30.9,35.3]],pads:[[[38,50,57],0,5,.09],[[43,50,55,59],4.8,6.4,.17],[[40,52,55,59],10.4,6.4,.17],[[45,52,57,61],16.2,6,.16],[[43,50,55,62],21.6,7.4,.17],[[38,50,57],29,6.4,.08],[[40,52,55,59],35.4,6.2,.17],[[43,50,55,62],41,7.4,.17],[[45,52,57,61],47.8,6,.17],[[38,50,57,62,66,69],53.6,7.9,.26]]}};
const X=[80,461.33,834.67],W=357.33,GAP=X[1]+W; // the third card sits 8px left of its column (842.67)
const art=['<rect width=357 height=236 fill=#dfe7e4 /><circle cx=262 cy=72 r=27 fill=#f4f1e6 /><path d="M0 150 90 84 156 142 230 96 357 168V236H0Z" fill=#a9bdb5 /><path d="M0 194Q90 150 190 186T357 178V236H0Z" fill=#5f7d72 />',
 '<rect width=357 height=236 fill=#e9e3d6 /><path d="M0 132Q100 112 200 128T357 118V236H0Z" fill=#b9c7c9 /><path d="M0 172Q120 150 357 184V236H0Z" fill=#d2b98e /><path d="M56 236 150 152 164 152 118 236Z" fill=#f3ead8 />',
 '<rect width=357 height=236 fill=#dbe0ea /><path d="M0 176 118 70 178 126 236 64 357 172V236H0Z" fill=#8f9dba /><path d="M0 206 96 150 204 204 290 160 357 196V236H0Z" fill=#4b5a7c /><path d="M118 70 142 92 124 100 104 84ZM236 64 262 88 240 96 220 82Z" fill=#f5f6f9 />'];
const HOOK="That’s 24px. Right?",NOTE='Make this gap 24px',K=typeTimes(HOOK,.6,.07),KN=typeTimes(NOTE,43.3,.055);
const T={key:5,edge:10.9,fling:14.9,grab:16.6,snap:18.2,dup:22.6,dsnap:23.75,mq:24.4,mqe:25.25,n:[25.95,26.3,26.65],u1:27.5,u2:28.2,insK:29.3,pin:30.2,hov:31.1,num:31.5,row:35.4,opt:35.9,land:39.1,ann:41.7,pick:42.8,add:44.7,copy:45.6,md:45.7,go:47.9,fix:49.9,fall:53.4};
// ---- responsive layout: width over time, and springs that start at each breakpoint crossing
const wid=t=>t<T.fling?kf(t,[[T.edge,1280],[12.1,884],[12.5,872],[13.9,470],[14.85,452]]):mix(452,1280,spr(t-T.fling,.6,.62));
const mode=w=>w>=1024?12:w>=768?8:4,MC=[];for(let i=0,m=12;i<2000;i++){const t=10.5+i/250,n=mode(wid(t));if(n!=m){MC.push([t,m,n]);m=n}}
const mar=(m,w)=>m==12?Math.max(24,(w-1120)/2):m==8?40:36;
const colAt=(m,w,i)=>{const g=m==4?16:24,M=mar(m,w),c=(w-2*M-(m-1)*g)/m;return i<m?[M+i*(c+g),c]:[w-M,0]};
const cardAt=(m,w,i)=>{const M=mar(m,w),cw=w-2*M;if(m==12){const c=(cw-48)/3;return[M+i*(c+24)-(i==2?8:0),250,c]}if(m==8){const c=(cw-24)/2;return[M+(i%2)*(c+24),250+(i>>1)*384,c]}return[M,250+i*384,cw]};
const blend=(t,f,z)=>{let p=f(12);for(const[c,a,b]of MC){const s=spr(t-c,.42,z);if(s){const A=f(a),B=f(b);p=p.map((v,k)=>v+(B[k]-A[k])*s)}}return p};
// ---- sample page
const cardHTML=(i,x)=>{const[h,p]=[['Pine loop','Soft ground, two streams and one good bench.'],['Low tide path','Go early. The sand is firm until about nine.'],['The ridge','A steep start, then level all the way across.']][i];return`<div class=card style="left:${x}px;top:250px;width:${W}px"><svg viewBox="0 0 357 236" preserveAspectRatio="xMidYMid slice">${art[i]}</svg><b>${h}</b><i>${p}</i></div>`};
const cards=X.map((x,i)=>el('clip',cardHTML(i,x))),foot=el('clip','<div class=foot>Field Notes is a sample page.</div>');
const [logo,nav,h1,lede]=['.logo','.nav','.h1','.lede'].map(q=>document.querySelector('#clip '+q));
// ---- overlay
const cols=[...Array(12)].map(()=>el('clip','<div class=col></div>'));
const mq=el('clip','<div class=mq></div>'),gd=el('clip','<div class=gd></div>'),g2=el('clip','<div class=gd></div>'),hd1=el('clip','<div class=hd></div>'),hd2=el('clip','<div class=hd></div>');
let h='';for(let x=0;x<1400;x+=10)h+=`<i style="left:${x}px;height:${x%100?x%50?4:7:10}px"></i>`+(x%100||!x?'':`<span style="left:${x+3}px">${x}</span>`);
const rx=el('clip',`<div id=rx>${h}</div>`),tk=[...Array(24)].map(()=>el(rx,'<i class=c style="height:20px"></i>'));h='';for(let y=0;y<800;y+=10)h+=`<i style="top:${y}px;width:${y%100?y%50?4:7:10}px"></i>`+(y%100||!y?'':`<span style="top:${y}px">${y}</span>`);
const ry=el('clip',`<div id=ry>${h}</div>`),rc=el('clip','<div id=rc></div>');
const pin=el('clip',`<div class="bx pin" style="left:${X[1]}px"></div>`),hov=el('clip','<div class=bx></div>');
const ms=el('clip','<div id=ms></div>'),ml=el('clip','<div id=ml class=dk></div>');
const hl=el('clip','<div class=dk style="left:834.67px;top:220px">article#ridge<em>357.3 × 360</em></div>');
const st=el('clip','<div id=st class=dk></div>'),ps=el('clip','<div class="dk ps" style="bottom:16px;transform:translateX(-50%)">2 guides selected</div>'),ro=el('clip','<div class=dk style="padding:4px 7px"></div>');
const I={grid:'<rect x=4 y=4 width=16 height=16 rx=2 /><path d="M10 4v16M16 4v16M4 10h16M4 16h16"/>',rul:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2m-5-1 2-2m-5-1 2-2m7 11 2-2"/>',gui:'<path d="M12 3v18M3 12h18"/><rect x=9 y=9 width=6 height=6 rx=1 />',ins:'<rect x=4 y=4 width=16 height=16 rx=2 /><path d="M9 4v4m6-4v2M4 9h4m-4 6h2m9 5v-4m5-2h-4"/>',ann:'<path d="m15 5 4 4M4 20l4.5-1 10.2-10.2a2.1 2.1 0 0 0-3-3L5.5 16 4 20Zm0 0h5m6-15 4 4"/>',rev:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',cop:'<rect x=8 y=8 width=12 height=12 rx=2 /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',mor:'<g fill=currentColor stroke=none><circle cx=5 cy=12 r=1.3 /><circle cx=12 cy=12 r=1.3 /><circle cx=19 cy=12 r=1.3 /></g>'};
const ic=k=>`<svg viewBox="0 0 24 24">${I[k]}</svg>`;
const tb=el('clip',`<div id=tb class=dk><div>${ic('grid')}</div><div>${ic('rul')}</div><div class=on>${ic('gui')}</div><div>${ic('ins')}</div><hr><div style="color:#fff;padding:0 10px">${ic('ann')}Annotate</div><div>${ic('rev')}Issues<u>0</u></div><div>${ic('cop')}Copy</div><hr><div>${ic('mor')}</div></div>`);
const [bGrid,bRul,,bIns,bAnn,,bCopy]=[...tb.querySelectorAll('div')],cnt=tb.querySelector('u');
const cp=el('clip','<div id=cp class=dk><b style="font-weight:600">Add note</b><p>Target: article#ridge\nSelector: #ridge</p><div class=in></div><small>357.3 × 360 CSS px · 1280 × 800 viewport</small><div class=ac><div>Cancel</div><div>Add</div></div></div>'),inp=cp.querySelector('.in');
const pt=(x,y)=>el('clip',`<div class=pt style="left:${x}px;top:${y}px"></div>`);
const pE=pt(0,470),pR=pt(11,470),pPin=pt(640,520),pHov=pt(960,520),pRow=pt(700,622),pNote=pt(1010,520),pRest=pt(1090,560),grab=pt(0,470),grab2=pt(0,470),pM=pt(0,0),pM0=pt(410,690);
// the pinned row, as separate layers: margin, padding, cards, gaps. Flat, this is what the inspector draws.
const ly=[`<div class=mg></div><div class=tg style="left:56px;top:668px;color:#b57900">margin</div>`,
 `<div class=rw></div><div class=pd style="left:56px;top:226px;width:1168px;height:24px"></div><div class=pd style="left:56px;top:610px;width:1168px;height:24px"></div><div class=pd style="left:56px;top:250px;width:24px;height:360px"></div><div class=pd style="left:1200px;top:250px;width:24px;height:360px"></div><div class=tg style="left:300px;top:648px;color:#0b8f61">padding</div>`,
 X.map((x,i)=>cardHTML(i,x)).join(''),
 X.map(x=>`<div class=ch style="left:${x}px"></div>`).join('')+`<div class=gp style="left:437.33px;width:24px"><span>24</span></div><div class=gp style="left:${GAP}px;width:16px"><span>16</span></div><div class=tg style="left:548px;top:222px;color:#0e7f98">gap</div>`].map(x=>el('ui',`<div class=ly>${x}</div>`));
const gn=[...ly[3].querySelectorAll('.gp span')],tags=ly.flatMap(l=>[...l.querySelectorAll('.tg')]);
$('md').innerHTML='<s># GuideFrame review: /</s>\n\n<b>## GF-001</b>\nRequest: <b>Make this gap 24px</b>\nTarget: article#ridge\nSelector: #ridge\nObserved: 357.3 × 360 CSS px\nViewport: 1280 × 800 CSS px at 2×\n\n<s>Verify each change in the running UI</s>\n<s>at the recorded viewport.</s>';
// ---- keycaps, bottom left: [from, to, keys, press times, hold until]
const KX=[[22.2,24.0,['⌥','drag'],[T.dup],T.dsnap],[24.15,25.6,['⇧','drag'],[T.mq],T.mqe],[25.65,27.05,['⇧','→'],T.n],[27.15,28.7,['⇧','Z'],[T.u1,T.u2]],[29,30,['⇧','M'],[T.insK]],[35.6,40.7,['⌥'],[T.opt],40.2]].map(k=>[...k.slice(0,2),el('stage',`<div class=kx>${k[2].map(x=>`<div>${x}</div>`).join('')}</div>`),k[3],k[4]]);
$('stage').insertBefore($('grain'),null);$('stage').insertBefore($('blk'),null);
// ---- sound
ev('whoosh',4.2,0,.12);ev('key',T.key,0,1.6);ev('slide',T.key+.1,-.3);cols.forEach((_,i)=>ev('tick',T.key+.3+i*.05,-.7+i*.127,.7));
click(T.edge,-.6);ev('slide',11.4,-.4);ev('slide',13.2,-.1);MC.slice(0,2).forEach(([c],i)=>{ev('toggle',c,.1,1.2);ev('pop',c+.08,.2)});ev('whoosh',T.fling+.2,-.4,.14);ev('hit',T.fling+.35,-.3,2);
click(T.grab,-.5);ev('slide',T.grab+.2,-.2);ev('toggle',T.snap,.2,1.2);
click(T.dup,.1);ev('slide',T.dup+.3,0);ev('toggle',T.dsnap,-.3,1.2);ev('key',T.mq,-.4);ev('slide',T.mq+.2,-.1);ev('pop',T.mqe,0);T.n.forEach((x,i)=>{ev('key',x,.1,1.3);ev('tick',x+.03,i*.2)});ev('key',T.u1,0,1.4);ev('slide',T.u1+.1,-.1);ev('key',T.u2,0,1.4);ev('bub',T.u2+.08,-.3);
ev('key',T.insK,0,1.5);click(T.pin,-.1);ev('tick',T.hov,.2);ev('hit',T.num,0,7);ev('boom',T.num,0,.4);
click(T.row,0);ev('key',T.opt,-.4,1.5);ev('open',T.opt+.15,0);ev('whoosh',T.opt+.9,0,.13);[0,1,2,3].forEach(i=>ev('card',T.opt+.3+i*.13,-.3+i*.2));[0,1,2,3].forEach(i=>ev('tick',T.land+.35+i*.08,.3-i*.2,1.2));ev('hit',T.land+.75,0,3);
click(T.ann,.4);click(T.pick,.2);ev('pop',T.pick+.05,-.1);ev('key',T.add,0,1.5);ev('tick',T.add+.1,.4);click(T.copy,.5);ev('open',T.md,.2);ev('whoosh',T.go+.25,.5,.12);
ev('slide',T.fix,.1);[0,1,2,3,4,5,6,7].forEach(i=>ev('tick',T.fix+.12+i*.075,.1,.7));ev('ding',T.fix+.8);ev('whoosh',T.fall+.4,0,.14);ev('boom',54.2,0,.6);
['cb','c2','c3','cd','c4','cl','c5','c6'].forEach(split);
// ---- install command: the package manager rolls, the package name stays
const PM=[['npm install',55],['pnpm add',56.9],['yarn add',57.6],['bun add',58.3],['npm install',59]];
$('in').innerHTML='<div class=ln><div class=sl>'+PM.map(p=>`<span>${p[0]}</span>`).join('')+'</div> @guideframe/react</div>';
const pmS=[...$('in').querySelectorAll('.sl span')],pmL=$('in').querySelector('.ln');PM.slice(1).forEach(([,a],i)=>{ev('tick',a+.03,-.2+i*.13,1.3);ev('toggle',a+.12,0,.6)});
// ---- cursor
const PATH=[[9.9,[260,1160]],[10,()=>pE,.8],[15.7,()=>pR,.5],[T.grab+.1,()=>grab,.01],[21.6,()=>grab,.01],[T.dup+.1,()=>grab2,.01],[23.9,()=>pM0,.42],[T.mq,()=>pM,.01],[29.4,()=>pPin,.7],[30.45,()=>pHov,.6],[34.7,()=>pRow,.65],[40.7,()=>bAnn,.85],[41.95,()=>pNote,.7],[44.85,()=>bCopy,.65],[46.1,()=>pRest,.8]];
const dx=t=>8*spr(t-T.fix,.6,.72),mo=(t,a,b,c,d)=>seg(t,a,b)*(1-seg(t,c,d));
const CAM=[[0,821,418,2.75],[3.5,829,424,3],[4.8,640,400,1.06],[7.1,640,402,1.08],[8.3,905,410,1.9],[9.1,898,410,1.95],[10.3,640,400,1.03],[15.6,640,402,1.05],[16.5,330,430,1.6],[17.1,390,440,1.6],[18.3,760,440,2.2],[21.2,812,430,2.4],[22.4,690,440,1.55],[24.3,640,455,1.45],[27,655,450,1.52],[28.8,690,440,1.55],[30.2,700,430,1.5],[31,735,428,1.6],[32.4,826.7,424,3],[34.5,828,424,3.08],[35.6,650,440,1.2],[37,640,420,1.02],[39.1,640,420,1.08],[40,640,430,1.26],[40.7,640,430,1.28],[41.6,985,610,1.7],[42.8,850,430,1.75],[44.6,846,420,1.85],[45.5,1010,620,1.75],[47.7,1000,615,1.68],[49.4,826.7,424,2.9],[51.6,828,424,3],[53.2,640,400,1.09]];
const cv=(t,i)=>kf(t,CAM.map(c=>[c[0],c[i]]));

window.seek=async(t,frame)=>{
 const pg=show('s1',t<55),gone=54.2;show('band',t<gone);let edge=0;
 if(pg){
  const d=dx(t),w=t<10.5||t>17.5?1280:wid(t),off=1280-w,f=inn(seg(t,T.fall,T.fall+1.1)),grid=t>T.key,vx=cv(t+.04,1)-cv(t-.04,1);
  css('ui',{width:w+'px'});
  cam('ui',{fx:cv(t,1)-off,fy:cv(t,2),s:cv(t,3),y:-105+f*1500,z:-f*500,ry:cl(vx*.09,-7,7),
   rx:kf(t,[[3.6,0],[4.3,7],[5.5,0],[T.opt+.05,0],[37.1,50],[39,46],[39.85,0],[T.fall,0]])+f*48,rz:kf(t,[[T.opt+.05,0],[37.1,-24],[39,-33],[39.85,0]])});
  // page content follows the browser width
  const M=blend(t,m=>[mar(m,w)],1)[0],small=blend(t,m=>[m==4?36:52],1)[0];
  [logo,h1,lede].forEach(e=>e.style.left=M+'px');nav.style.right=M+'px';h1.style.fontSize=small+'px';css(foot,{left:M+'px',width:w-2*M+'px',display:off<1?'':'none'});
  const lift=t>T.opt&&t<40.6;
  cards.forEach((c,i)=>{const p=blend(t,m=>cardAt(m,w,i),.68),j=i==1?press(t,T.pin):i==2?press(t,T.pick):0;css(c,{left:p[0]+(i==2?d:0)+'px',top:p[1]+'px',width:p[2]+'px',transform:j?`scale(${1-.018*j})`:'none',visibility:lift?'hidden':'visible'})});
  const dim=kf(t,[[17,1],[18.3,.75],[22.4,.55],[29,.5],[31.5,.3],[35.2,.25],[35.9,0],[40.6,0],[41.6,.4],[47.7,.35],[49.4,.7],[50.2,1]]);
  cols.forEach((c,i)=>{const p=out(seg(t,T.key+.25+i*.05,T.key+1.05+i*.05)),q=blend(t,m=>colAt(m,w,i),.8),k=t-T.fix-.62-Math.abs(i-8)*.045,pu=k>0?Math.exp(-k*4.5)*Math.min(1,k*20):0;
   css(c,{display:grid?'':'none',left:q[0]+'px',width:Math.max(0,q[1])+'px',clipPath:`inset(0 0 ${100-p*100}% 0)`,opacity:dim,background:`rgb(255 0 84/${.1+.24*pu})`});
   [0,1].forEach(e=>css(tk[i*2+e],{left:q[0]+e*q[1]+'px',opacity:q[1]>2?1:0}))});
  const r=spr(t-T.key-.08,.45,.8);css(rx,{transform:`translateY(${Math.min(0,(r-1)*21)}px)`});css(ry,{transform:`translateX(${Math.min(0,(r-1)*21)}px)`});css(rc,{opacity:cl(r)});
  bGrid.className=bRul.className=grid?'on':'';const low=y=>1-seg(435+(y-cv(t,2))*cv(t,3),850,900),tx=1-.94*mo(t,T.opt,T.opt+.5,T.land+.1,39.9);css(tb,{visibility:lift?'hidden':'visible',opacity:t>T.fall?1:low(764)*(t>40?seg(t,40.6,41):1)});css(ps,{opacity:low(764)});[logo,nav,h1,lede,foot].forEach(e=>e.style.opacity=tx);
  // guides: one off the ruler, its duplicate, then both nudged and undone
  const nud=T.n.reduce((a,x)=>a+10*spr(t-x,.16,.8),0)*(1-spr(t-T.u1-.04,.3,.75)),sel=t>T.mqe-.25&&t<T.u2,two=t>T.dup+.08&&t<T.u2+.2;
  const g=mix(11,X[2],io(seg(t,T.grab+.12,T.snap)))+nud,gb=mix(X[2],X[1],io(seg(t,T.dup+.12,T.dsnap)))+nud,go=1-out(seg(t,T.u2+.02,T.u2+.2)),pk=sel?'var(--pk)':'var(--bl)',sh=sel?'0 0 0 2px rgb(255 0 84/.25)':'none';
  css(gd,{display:t>T.grab+.1&&!lift?'':'none',left:g+'px',opacity:t>40&&t<42?seg(t,40.6,40.9):1,background:pk,boxShadow:sh});css(g2,{display:two?'':'none',left:gb+'px',background:pk,boxShadow:sh,transform:`scaleY(${go})`});
  [[hd1,g],[hd2,gb]].forEach(([e,x])=>css(e,{display:sel?'':'none',left:x+'px'}));css(grab,{left:g+'px'});css(grab2,{left:gb+'px'});css(ps,{display:sel?'':'none'});
  const mx=mix(410,890,io(seg(t,T.mq+.05,T.mqe))),my=mix(690,545,io(seg(t,T.mq+.05,T.mqe)));css(pM,{left:mx+'px',top:my+'px'});css(mq,{display:t>T.mq+.05&&t<T.mqe+.06?'':'none',left:'410px',top:my+'px',width:mx-410+'px',height:690-my+'px'});
  const a1=t>T.grab+.2&&t<20.9,a2=t>T.dup+.2&&t<24,rg=a1?g:gb,sn=a1?t>=T.snap-.02:t>=T.dsnap-.02;css(ro,{display:a1||a2?'':'none',left:rg+10+'px',top:'480px',opacity:a1?1-seg(t,20.6,20.9):1-seg(t,23.85,24)});ro.innerHTML=sn?(a1?'835px<em>article#ridge left</em>':'461px<em>article#tide left</em>'):Math.round(rg)+'px';
  // inspector
  const ins=t>T.insK&&t<T.ann,ann=t>=T.ann&&t<T.fall,cmp=ins&&t<T.row,again=t>48.9&&t<T.fall,av=again?mo(t,48.9,49.2,52.5,52.9):1;bIns.className=ins?'on':'';bAnn.className=ann&&t<47.9?'on':'';
  css(st,{display:(ins&&!lift)||(ann&&t<47.9)?'':'none',transform:`translate(-50%,${(1-spr(t-T.insK,.4,.8))*-60}px)`});st.textContent=ann?'Annotation · Click an element to add a note · Esc to exit':'Geometry Inspector · Page interactions paused · Esc to exit';
  css(pin,{display:(t>T.pin&&cmp)||again?'':'none',opacity:av});
  css(hov,{display:(cmp&&t>29.85&&(t<T.pin||t>T.hov))||(ann&&t>42.35&&t<T.add+.1)||again?'':'none',left:(cmp&&t<T.hov?X[1]:X[2]+d)+'px',opacity:av});
  css(hl,{display:(cmp&&t>T.hov)||(ann&&t>42.35&&t<T.pick)?'':'none'});
  const m=again?seg(t,49,49.4):out(seg(t,T.num-.3,T.num+.15)),gap=16+d,on=(cmp&&t>T.num-.3)||again;css(ms,{display:on?'':'none',left:GAP+'px',width:gap*m+'px',opacity:av});css(ml,{display:on?'':'none',left:GAP+gap/2+'px',opacity:m*av,transform:`scale(${again?1+.25*spr(t-T.fix-.55,.2)*(1-spr(t-T.fix-.7,.35)):mix(.5,1,spr(t-T.num+.1,.4,.5))})`});ml.textContent=Math.round(gap);
  // the pinned row, lifted apart and then dropped back flat
  ly.forEach((l,i)=>{if(!lift){l.style.display='none';return}const up=spr(t-T.opt-.2-(3-i)*.1,.75,.68),dn=io(seg(t,T.land+i*.07,T.land+.55+i*.07)),z=[50,105,160,235][i]*Math.max(0,up)*(1-dn)+(i+1)*.4,q=mo(t,T.opt,T.opt+.15,40.4,40.6);css(l,{display:'',opacity:i==2?1:q,transform:z>.05?`translateZ(${z}px)`:'none'})});
  gn.forEach(e=>e.style.transform=`translate(-50%,-50%) scale(${1+1.5*mo(t,36.3,37,39,39.7)})`);tags.forEach(e=>e.style.opacity=mo(t,36.7,37.1,38.8,39.1));ly[2].querySelectorAll('.card').forEach(c=>c.style.boxShadow=`0 0 0 1px #00000014 inset, 0 ${18*mo(t,36.2,37,39.1,39.6)}px 40px rgb(0 0 0/${.16*mo(t,36.2,37,39.1,39.6)})`);
  // note
  const c=spr(t-T.pick-.05,.4,.62),q=out(seg(t,T.add,T.add+.3));css(cp,{display:t>T.pick&&t<T.add+.3?'':'none',opacity:cl(c*2)*(1-q),transform:`scale(${mix(.8,1,c)*(1-.12*q)}) rotate(${(1-c)*3}deg)`});inp.textContent=typed(NOTE,KN,t)+(t%1<.55?'|':'');
  cnt.textContent=t>T.add+.1?1:0;css(cnt,{transform:`scale(${1+.5*spr(t-T.add-.1,.2)*(1-spr(t-T.add-.25,.35,.6))})`,background:t>T.add+.1&&t<T.add+.7?'var(--bl)':'#ffffff1a'});
  edge=960+(off-cv(t,1))*cv(t,3);
 }
 // column count in the space the browser gives up
 if(show('big',t>11.2&&t<15.3)){const n=mode(wid(t)),lc=[...MC].filter(c=>c[0]<=t).pop()?.[0]??0,k=spr(t-lc,.4,.55);$('big').innerHTML=n+'<small>columns</small>';css('big',{left:edge/2-300+'px',opacity:cl((edge-400)/90),transform:`scale(${mix(.8,1,k)*cl(edge/700,.62,1)})`})}
 // handoff unfolds from the Copy button, then is thrown off screen
 if(show('s5',t>T.md&&t<T.go+.9)){const r=bCopy.getBoundingClientRect(),p=spr(t-T.md,.75,.72),q=inn(seg(t,T.go,T.go+.7));
  cam('md',{fx:380,fy:215,x:mix(r.x+r.width/2-960,0,p)-60*Math.sin(Math.PI*seg(t,T.go-.3,T.go+.1))*(1-q)+q*2100,y:mix(r.y+r.height/2-540,-105,p)-q*260,s:mix(.06,1.6,p)+.03*seg(t,46.2,47.6),ry:(1-p)*-30-q*30,rz:(1-p)*6+q*12});css('md',{opacity:cl(p*5)})}
 // captions
 if(show('hook',t<4.2)){const q=seg(t,3.5,3.9);$('hook').textContent=typed(HOOK,K,t);css('hook',{opacity:1-q,transform:`translateY(${-20*q}px)`})}
 const kp=(k,p)=>css(k,{transform:`translateY(${8*p}px)`,boxShadow:`0 ${8-8*p}px 0 #cfd1d3,0 16px 30px #0002`});
 if(show('k1',t>4.1&&t<5.9))rv('k1',t,4.2,{q:seg(t,5.55,5.85)}),[...$('k1').children].forEach((k,i)=>kp(k,press(t,T.key-(i?0:.1))));
 KX.forEach(([a,b,e,P,hold])=>{if(show(e,t>a&&t<b)){rv(e,t,a,{y:40,d:.5,q:seg(t,b-.2,b)});[...e.children].forEach((k,i)=>{const h=hold?seg(t,P[0]-.08,P[0])*(1-seg(t,hold,hold+.12)):0;kp(k,hold?h:Math.max(...P.map(x=>press(t,x-(i?0:.06)))))})}});
 for(const[i,a,b]of[['c2',5.9,9.6],['cb',11.2,15.9],['c3',17.2,21.4],['cl',36.5,40.6],['c5',43.1,47.9],['c6',48.4,53]])if(show(i,t>a&&t<b))words(i,t,a,b,{y:44,b:10});
 const beats=(id,ts,b)=>{if(show(id,t>ts[0]-.1&&t<b)){const w=$(id).querySelectorAll('span');ts.forEach((a,i)=>rv(w[i],t,a,{y:44,b:10,q:seg(t,b-.35,b)}))}};
 beats('cd',[22.7,25.9,T.u1],28.9);beats('c4',[31.8,31.8,32.6],34.7);$('c4').querySelectorAll('span')[2].style.color='var(--pk)';
 // the guide outlives the page: it slides over to frame the name
 const e=t>T.fall;['g1','g2','g3'].forEach(i=>show(i,e));
 if(e){gd.style.display='none';const p=spr(t-T.fall-.35,1.1,.8),a=io(seg(t,54.2,55.2)),b=io(seg(t,54.4,55.4));css('g1',{width:'3px',height:'1080px',transform:`translate(${mix(X0,NB[0]-34,p)}px,0)`});css('g2',{width:'1920px',height:'3px',transform:`translate(0,${NB[3]}px) scaleX(${a})`});css('g3',{width:'3px',height:'1080px',transform:`translate(${NB[1]+34}px,0) scaleY(${b})`})}
 if(show('s7',t>54)){rv('nm',t,54.5,{y:60,b:16,d:1.1});rv('in',t,55.5);{const p=PM.map(([,a],i)=>i?spr(t-a,.42,.78):1);pmS.forEach((e,i)=>{const n=i+1<PM.length?p[i+1]:0,y=(1-p[i])-n;css(e,{transform:`translateY(${y*110}%)`,opacity:cl(1-Math.abs(y)*1.3)})});let L=11;PM.forEach(([w],i)=>{if(i)L+=(w.length-PM[i-1][0].length)*p[i]});css(pmL,{transform:`translateX(${-(11-L)/2}ch)`})}rv('ur',t,55.9);css('s7',{transform:`scale(${1+.002*(t-54)})`,transformOrigin:'50% 48%'})}
 if(t>9.9&&t<47){cursor(t,PATH);css('cur',{opacity:seg(t,9.9,10.1)*(1-seg(t,46.6,47))*(1-mo(t,35.9,36.1,40.2,40.5))})}else{show('cur',false);show('rip',false)}
 grain(frame);css('blk',{opacity:Math.max(1-seg(t,0,.4),seg(t,60.8,61.45))});
};
let NB,X0;
window.ready=(async()=>{await loaded();show('s7',true);const r=document.createRange();r.selectNodeContents($('nm'));const b=r.getBoundingClientRect();NB=[b.left,b.right,b.top,b.bottom+6];X0=0;await seek(T.fall-.001,0);X0=gd.getBoundingClientRect().x})();

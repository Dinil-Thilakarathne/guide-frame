// GuideFrame launch film. Page coordinates are the 1280x800 sample page; the overlay copies the published 0.3.0 UI.
const FILM=window.FILM={w:1920,h:1080,dur:45,
 score:{bpm:104,pulse:[6.2,38],quiet:[[21.6,26.4]],pads:[[[38,50,57],0,6,.09],[[43,50,55,59],5.6,7,.17],[[40,52,55,59],12,8,.16],[[38,50,57],20,6.4,.09],[[43,50,55,62],26,8.4,.17],[[45,52,57,61],34,5.6,.17],[[38,50,57,62,66,69],39.6,5.4,.26]]}};
const X=[80,461.33,834.67],W=357.33,GAP=X[1]+W; // the third card sits 8px left of its column (842.67)
// ---- sample page
const art=['<rect width=357 height=236 fill=#dfe7e4 /><circle cx=262 cy=72 r=27 fill=#f4f1e6 /><path d="M0 150 90 84 156 142 230 96 357 168V236H0Z" fill=#a9bdb5 /><path d="M0 194Q90 150 190 186T357 178V236H0Z" fill=#5f7d72 />',
 '<rect width=357 height=236 fill=#e9e3d6 /><path d="M0 132Q100 112 200 128T357 118V236H0Z" fill=#b9c7c9 /><path d="M0 172Q120 150 357 184V236H0Z" fill=#d2b98e /><path d="M56 236 150 152 164 152 118 236Z" fill=#f3ead8 />',
 '<rect width=357 height=236 fill=#dbe0ea /><path d="M0 176 118 70 178 126 236 64 357 172V236H0Z" fill=#8f9dba /><path d="M0 206 96 150 204 204 290 160 357 196V236H0Z" fill=#4b5a7c /><path d="M118 70 142 92 124 100 104 84ZM236 64 262 88 240 96 220 82Z" fill=#f5f6f9 />'];
const cards=[['Pine loop','Soft ground, two streams and one good bench.'],['Low tide path','Go early. The sand is firm until about nine.'],['The ridge','A steep start, then level all the way across.']].map(([h,p],i)=>el('clip',`<div class=card style="left:${X[i]}px"><svg viewBox="0 0 357 236" preserveAspectRatio="none">${art[i]}</svg><b>${h}</b><i>${p}</i></div>`));
el('clip','<div class=foot>Field Notes is a sample page.</div>');
// ---- overlay
const cols=[...Array(12)].map((_,i)=>el('clip',`<div class=col style="left:${80+i*95.33}px"></div>`));
const gd=el('clip','<div id=gd></div>');
let h='';for(let x=0;x<1280;x+=10)h+=`<i style="left:${x}px;height:${x%100?x%50?4:7:10}px"></i>`+(x%100||!x?'':`<span style="left:${x+3}px">${x}</span>`);for(let i=0;i<12;i++)for(const e of[0,71.33])h+=`<i class=c style="left:${80+i*95.33+e}px;height:20px"></i>`;
const rx=el('clip',`<div id=rx>${h}</div>`);h='';for(let y=0;y<800;y+=10)h+=`<i style="top:${y}px;width:${y%100?y%50?4:7:10}px"></i>`+(y%100||!y?'':`<span style="top:${y}px">${y}</span>`);
const ry=el('clip',`<div id=ry>${h}</div>`),rc=el('clip','<div id=rc></div>');
const pin=el('clip',`<div class="bx pin" style="left:${X[1]}px"></div>`),hov=el('clip','<div class=bx></div>');
const ms=el('clip','<div id=ms></div>'),ml=el('clip','<div id=ml class=dk></div>');
const hl=el('clip','<div class=dk style="left:834.67px;top:220px">article#ridge<em>357.3 × 360</em></div>');
const st=el('clip','<div id=st class=dk></div>'),ro=el('clip','<div class=dk style="padding:4px 7px"></div>');
const I={grid:'<rect x=4 y=4 width=16 height=16 rx=2 /><path d="M10 4v16M16 4v16M4 10h16M4 16h16"/>',rul:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2m-5-1 2-2m-5-1 2-2m7 11 2-2"/>',gui:'<path d="M12 3v18M3 12h18"/><rect x=9 y=9 width=6 height=6 rx=1 />',ins:'<rect x=4 y=4 width=16 height=16 rx=2 /><path d="M9 4v4m6-4v2M4 9h4m-4 6h2m9 5v-4m5-2h-4"/>',ann:'<path d="m15 5 4 4M4 20l4.5-1 10.2-10.2a2.1 2.1 0 0 0-3-3L5.5 16 4 20Zm0 0h5m6-15 4 4"/>',rev:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',cop:'<rect x=8 y=8 width=12 height=12 rx=2 /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',mor:'<g fill=currentColor stroke=none><circle cx=5 cy=12 r=1.3 /><circle cx=12 cy=12 r=1.3 /><circle cx=19 cy=12 r=1.3 /></g>'};
const ic=k=>`<svg viewBox="0 0 24 24">${I[k]}</svg>`;
const tb=el('clip',`<div id=tb class=dk><div>${ic('grid')}</div><div>${ic('rul')}</div><div class=on>${ic('gui')}</div><div>${ic('ins')}</div><hr><div style="color:#fff;padding:0 10px">${ic('ann')}Annotate</div><div>${ic('rev')}Issues<u>0</u></div><div>${ic('cop')}Copy</div><hr><div>${ic('mor')}</div></div>`);
const [bGrid,bRul,,bIns,bAnn,bIss,bCopy]=[...tb.querySelectorAll('div')],cnt=tb.querySelector('u');
const cp=el('clip','<div id=cp class=dk><b style="font-weight:600">Add note</b><p>Target: article#ridge\nSelector: #ridge</p><div class=in></div><small>357.3 × 360 CSS px · 1280 × 800 viewport</small><div class=ac><div>Cancel</div><div>Add</div></div></div>'),inp=cp.querySelector('.in');
const pt=(x,y)=>el('clip',`<div class=pt style="left:${x}px;top:${y}px"></div>`);
const pR=pt(11,470),pOff=pt(620,520),pPin=pt(640,520),pHov=pt(960,520),pNote=pt(1010,520),pRest=pt(1090,560),grab=pt(0,470);
$('md').innerHTML='<s># GuideFrame review: /</s>\n\n<b>## GF-001</b>\nRequest: <b>Make this gap 24px</b>\nTarget: article#ridge\nSelector: #ridge\nObserved: 357.3 × 360 CSS px\nViewport: 1280 × 800 CSS px at 2×\n\n<s>Verify each change in the running UI</s>\n<s>at the recorded viewport.</s>';
// ---- timing
const HOOK="That’s 24px. Right?",K=typeTimes(HOOK,.9,.075),NOTE='Make this gap 24px',KN=typeTimes(NOTE,28.75,.06);
const T={key:5.9,grab:13.5,snap:15.6,insK:19.35,pin:20.75,hov:21.95,num:22.35,ann:26.9,pick:28.1,add:30.35,copy:31.35,md:31.5,go:34.25,fix:36.1,fall:39.3};
ev('key',T.key,0,1.6);ev('whoosh',4.9,0,.12);ev('slide',T.key+.1,-.3);cols.forEach((_,i)=>ev('tick',T.key+.3+i*.055,-.7+i*.127,.8));
click(T.grab,-.5);ev('slide',T.grab+.2,-.2);ev('toggle',T.snap,.2,1.2);ev('key',T.insK,0,1.5);click(T.pin,-.1);ev('tick',T.hov,.2);ev('hit',T.num,0,7);ev('boom',T.num,0,.4);
click(T.ann,.4);click(T.pick,.2);ev('pop',T.pick+.05,-.1);ev('key',T.add,0,1.5);ev('tick',T.add+.1,.4);click(T.copy,.5);ev('open',T.md,.2);ev('whoosh',T.go+.25,.5,.12);
ev('slide',T.fix,.1);[0,1,2,3,4,5,6,7].forEach(i=>ev('tick',T.fix+.12+i*.075,.1,.7));ev('ding',T.fix+.85);ev('whoosh',T.fall+.4,0,.14);ev('boom',40.1,0,.6);
['c2','c3','c4','c5','c6'].forEach(split);
const PATH=[[12.2,[200,1160]],[12.5,()=>pR,.8],[T.grab+.1,()=>grab,.01],[19.8,()=>pPin,.8],[21.15,()=>pHov,.75],[25.95,()=>bAnn,.8],[27.2,()=>pNote,.75],[30.5,()=>bCopy,.75],[32,()=>pRest,.8]];
const gx=t=>mix(11,X[2],io(seg(t,T.grab+.15,T.snap)));
const dx=t=>8*spr(t-T.fix,.75,1);

window.seek=async(t,frame)=>{
 const pg=show('s1',t<41);show('band',t<40.2);
 if(pg){
  const d=dx(t),grid=t>T.key,f=inn(seg(t,T.fall,T.fall+1.15));
  cam('ui',{fx:kf(t,[[0,821],[4.3,829],[5.7,640],[8.8,640],[11.2,905],[12.1,880],[13.3,350],[14.1,380],[15.7,760],[18.8,815],[20.4,730],[21.6,735],[23.6,826.7],[25.8,828],[26.8,985],[28.2,850],[30.2,846],[31.3,1010],[33.8,1000],[35.6,826.7],[37.6,828],[39.1,640]]),
   fy:kf(t,[[0,418],[4.3,424],[5.7,400],[8.8,402],[11.2,410],[13.3,420],[15.7,440],[18.8,430],[20.4,430],[21.6,428],[23.6,424],[25.8,424],[26.8,610],[28.2,430],[30.2,420],[31.3,620],[33.8,615],[35.6,424],[37.6,424],[39.1,400]]),
   s:kf(t,[[0,2.75],[4.3,3],[5.7,1.06],[8.8,1.09],[11.2,2.2],[12.1,2.1],[13.3,1.55],[14.1,1.55],[15.7,2.3],[18.8,2.6],[20.4,1.5],[21.6,1.55],[23.6,3],[25.8,3.08],[26.8,1.75],[28.2,1.75],[30.2,1.85],[31.3,1.75],[33.8,1.68],[35.6,2.9],[37.6,3],[39.1,1.09]]),
   rx:kf(t,[[4.3,0],[5.1,7],[6.4,0],[T.fall,0]])+f*48,y:-105+f*1500,z:-f*500});
  css(cards[2],{left:X[2]+d+'px'});
  cols.forEach((c,i)=>{const p=out(seg(t,T.key+.25+i*.055,T.key+1.15+i*.055));css(c,{display:grid?'':'none',clipPath:`inset(0 0 ${100-p*100}% 0)`})});
  const r=spr(t-T.key-.08,.45,1);css(rx,{transform:`translateY(${(r-1)*21}px)`});css(ry,{transform:`translateX(${(r-1)*21}px)`});css(rc,{opacity:r});
  bGrid.className=bRul.className=grid?'on':'';
  // guide off the ruler
  const g=gx(t);css(gd,{display:t>T.grab+.1?'':'none',left:g+'px',width:t<T.snap+.3?'1.6px':'1px'});css(grab,{left:g+'px'});
  const sn=t>=T.snap-.02;css(ro,{display:t>T.grab+.2&&t<18.9?'':'none',left:g+10+'px',top:'480px',opacity:1-seg(t,18.6,18.9)});ro.innerHTML=sn?'835px<em>article#ridge left</em>':Math.round(g)+'px';
  // inspector
  const ins=t>T.insK&&t<T.ann,ann=t>=T.ann&&t<T.fall,again=t>35.2&&t<T.fall;bIns.className=ins?'on':'';bAnn.className=ann&&t<34.2?'on':'';
  css(st,{display:ins||(ann&&t<34.2)?'':'none',transform:`translate(-50%,${(1-spr(t-T.insK,.4))*-60}px)`});st.textContent=ann?'Annotation · Click an element to add a note · Esc to exit':'Geometry Inspector · Page interactions paused · Esc to exit';
  css(pin,{display:(t>T.pin&&t<T.ann)||again?'':'none',opacity:again?seg(t,35.2,35.5)*(1-seg(t,38.5,38.9)):1});
  const hi=ins&&t>20.3,hx=t<T.hov?X[1]:X[2]+d;css(hov,{display:(hi&&(t<T.pin||t>T.hov))||(ann&&t>27.55&&t<T.add+.1)||again?'':'none',left:(ann&&!again?X[2]:again?X[2]+d:hx)+'px',opacity:again?seg(t,35.2,35.5)*(1-seg(t,38.5,38.9)):1});
  css(hl,{display:(ins&&t>T.hov)||(ann&&t>27.55&&t<T.pick)?'':'none'});
  const m=again?seg(t,35.3,35.7):out(seg(t,T.num-.3,T.num+.15)),mo=again?1-seg(t,38.5,38.9):1,gap=16+d;
  const on=(ins&&t>T.num-.3)||again;css(ms,{display:on?'':'none',left:GAP+'px',width:gap*m+'px',opacity:mo});css(ml,{display:on?'':'none',left:GAP+gap/2+'px',opacity:m*mo,transform:`scale(${again?1:mix(.6,1,spr(t-T.num+.1,.4,.65))})`});ml.textContent=Math.round(gap);
  // note
  const c=spr(t-T.pick-.05,.38,.85),q=out(seg(t,T.add,T.add+.3));if(css(cp,{display:t>T.pick&&t<T.add+.3?'':'none',opacity:cl(c*2)*(1-q),transform:`scale(${mix(.86,1,c)*(1-.12*q)})`}))inp.textContent=typed(NOTE,KN,t)+(t%1<.55?'|':'');
  cnt.textContent=t>T.add+.1?1:0;css(cnt,{transform:`scale(${1+.35*spr(t-T.add-.1,.2)*(1-spr(t-T.add-.25,.3))})`,background:t>T.add+.1&&t<T.add+.7?'var(--bl)':'#ffffff1a'});
 }
 // handoff unfolds from the Copy button, then leaves
 if(show('s5',t>T.md&&t<T.go+.9)){const r=bCopy.getBoundingClientRect(),p=spr(t-T.md,.75,.86),q=inn(seg(t,T.go,T.go+.8));
  cam('md',{fx:380,fy:215,x:mix(r.x+r.width/2-960,0,p)+q*1900,y:mix(r.y+r.height/2-540,-105,p)-q*120,s:mix(.06,1.62,p)+.03*seg(t,32,34.2),ry:(1-p)*-24-q*26,rz:q*5});css('md',{opacity:cl(p*5)})}
 // captions
 if(show('hook',t<5)){const q=seg(t,4.3,4.7);$('hook').textContent=typed(HOOK,K,t);css('hook',{opacity:1-q,transform:`translateY(${-20*q}px)`})}
 if(show('k1',t>4.9&&t<7.3)){const q=seg(t,6.8,7.1);rv('k1',t,5,{q});[...$('k1').children].forEach((k,i)=>css(k,{transform:`translateY(${8*press(t,T.key-(i?0:.12))}px)`,boxShadow:`0 ${8-8*press(t,T.key-(i?0:.12))}px 0 #cfd1d3,0 16px 30px #0002`}))}
 for(const[i,a,b]of[['c2',7.15,11.7],['c3',14.3,18.9],['c5',28.7,34.1],['c6',34.7,39.1]])if(show(i,t>a&&t<b))words(i,t,a,b,{y:36,b:10});
 if(show('c4',t>22.6&&t<25.9)){const w=$('c4').querySelectorAll('span');[22.7,22.7,23.5].forEach((a,i)=>rv(w[i],t,a,{y:36,b:10,q:seg(t,25.5,25.85)}));w[2].style.color='var(--pk)'}
 // the guide outlives the page: it slides over to frame the name
 const e=t>T.fall;['g1','g2','g3'].forEach(i=>show(i,e));
 if(e){const r=gd.getBoundingClientRect(),p=io(seg(t,T.fall+.35,T.fall+1.5)),L=NB[0]-34,k=t>T.fall+.02;if(e)gd.style.display='none';
  const x0=X0;css('g1',{width:'3px',height:'1080px',transform:`translate(${mix(x0,L,p)}px,0)`});
  const a=io(seg(t,40.1,41.2)),b=io(seg(t,40.3,41.4));css('g2',{width:'1920px',height:'3px',transform:`translate(0,${NB[3]}px) scaleX(${a})`});css('g3',{width:'3px',height:'1080px',transform:`translate(${NB[1]+34}px,0) scaleY(${b})`})}
 if(show('s7',t>39.9)){rv('nm',t,40.5,{y:60,b:16,d:1.1});rv('in',t,41.5);rv('ur',t,41.9);css('s7',{transform:`scale(${1+.012*seg(t,40,45)})`,transformOrigin:'50% 48%'})}
 if(t>12.2&&t<33.4){cursor(t,PATH);css('cur',{opacity:seg(t,12.2,12.4)*(1-seg(t,33,33.4))})}else{show('cur',false);show('rip',false)}
 grain(frame);css('blk',{opacity:Math.max(1-seg(t,0,.4),seg(t,44.3,44.95))});
};
let NB,X0; // measured once: name bounds, and where the guide is on screen when the page lets go
window.ready=(async()=>{await loaded();show('s7',true);const r=document.createRange();r.selectNodeContents($('nm'));const b=r.getBoundingClientRect();NB=[b.left,b.right,b.top,b.bottom+6];X0=0;await seek(T.fall-.001,0);X0=gd.getBoundingClientRect().x})();

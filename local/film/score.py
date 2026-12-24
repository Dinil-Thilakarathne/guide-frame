#!/usr/bin/env python3
"""events.json -> score.wav. Every sound is synthesised, so there is nothing to license.
Event kinds: key click tick grain pop bub slide card photo open toggle ding morph hold burst liquid hit glass amb fill suck boom whoosh"""
import numpy as np,json,wave,sys
J=json.load(open('events.json'));S=J.get('score') or {}
R=48000;D=J['dur'];n=int(R*D);rng=np.random.default_rng(4);dry=np.zeros((n,2));wet=np.zeros((n,2))
T=lambda d:np.arange(int(d*R))/R
mid=lambda m:440*2**((m-69)/12)
nz=lambda m:rng.normal(size=m)
def put(x,t,g=1,pan=0,w=.3):
    i=int(t*R);k=max(0,-i);x=x[k:][:max(0,n-i-k)];i+=k
    if not len(x):return
    p=(np.asarray(pan)+1)*np.pi/4
    if p.ndim:p=p[k:][:len(x)]
    s=np.stack([x*np.cos(p),x*np.sin(p)],1)*g*1.3;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*w
def band(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F*np.exp(-(np.maximum(lo-f,0)/(lo*.4))**2-(np.maximum(f-hi,0)/(hi*.4))**2),len(x))
def pad(notes,t,d,g):
    x=T(d);env=np.clip(x/1.1,0,1)**1.5*np.clip((d-x)/1.4,0,1)**1.5
    for k,m in enumerate(notes):
        for det,p in((-.06,-.6),(.05,.6),(0,0)):
            f=mid(m+det);y=sum(np.sin(2*np.pi*f*h*x+rng.random()*6.3)/h**2.1 for h in range(1,7));put(y*env*(1+.15*np.sin(2*np.pi*(.13+.03*k)*x+k)),t,g*.62/len(notes),p,.7)
def boom(t,g):x=T(2.6);put(np.sin(2*np.pi*(38*x+26*(1-np.exp(-x*9))/3))*np.exp(-x*2.1)*np.clip(x/.004,0,1),t,g,0,.25)
def whoosh(t,g,a=-.5,b=.5,d=1.1,peak=.6):
    x=T(d);u=x/d;e=np.where(u<peak,(u/peak)**2.5,((1-u)/(1-peak))**2);z=nz(len(x));put((band(z,150,900)+band(z,900,5000)*e*.8)*e,t-d*peak,g*.8,a+(b-a)*u,.5)
def pluck(m,t,g,pan=0,d=1.6):x=T(d);f=mid(m);put((np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)*np.exp(-x*6))*np.exp(-x*3.6)*np.clip(x/.003,0,1),t,g,pan,.6)
def bloop(t,f0,f1,g,p=0):x=T(.3);put(np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*18))/R)*np.exp(-x*12)*np.clip(x/.004,0,1),t,g,p,.4)
def nb(t,g,lo,hi,dec,pan=0,w=.2,d=.12):x=T(d);y=band(nz(len(x)),lo,hi);y/=np.abs(y).max();put(y*np.exp(-x*dec)*np.clip(x/.0008,0,1),t,g,pan,w)
def ton(t,g,f,dec,pan=0,w=.3,d=.5,h=((1,1),)):x=T(d);put(sum(a*np.sin(2*np.pi*f*k*x)*np.exp(-x*dec*k**.6) for k,a in h)*np.clip(x/.002,0,1),t,g,pan,w)
def swp(t,g,f0,f1,d,pan=0,w=.4,pw=1.5):x=T(d);u=x/d;put(np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*u**pw)/R)*np.sin(np.pi*u)**1.5,t,g,pan,w)
r=lambda a,b:a+(b-a)*rng.random();cnt={}
for k,t,p,g in J['events']:
    i=cnt[k]=cnt.get(k,0)+1
    if k=='key':nb(t,.13*g,2200,6500,190,p,.12);ton(t+.004,.16*g,r(150,190),55,p,.1,.12);nb(t+.006,.09*g,500,1500,120,p,.12);nb(t+r(.045,.06),.035*g,3000,7000,260,p,.1)
    elif k=='click':nb(t,.2,1500,5200,230,p,.12);ton(t,.12,240,70,p,.1,.1);nb(t+.075,.11,2400,7000,280,p,.12)
    elif k=='tick':ton(t,.055,r(2100,2600),110,p,.3,.06);nb(t,.03,3000,8000,350,p)
    elif k=='grain':ton(t,.018,r(2800,5200),90,p,.5,.07)
    elif k=='pop':bloop(t,r(260,300),r(620,700),.13*g,p);nb(t,.04,1500,5000,200,p)
    elif k=='bub':bloop(t,300+500*g,520+640*g,.06,p)
    elif k=='slide':nb(t,.05,700,3200,16,p,.3,.25);ton(t+.12,.05,1250,70,p,.3,.08)
    elif k=='card':nb(t-.1,.07*g,300,2400,11,p,.35,.4);ton(t+.02,.13*g,95,26,p,.15,.25);nb(t+.02,.05*g,900,3500,90,p)
    elif k=='photo':nb(t,.11*g,900,4800,34,p,.3,.2);nb(t+.045,.06*g,2500,8000,120,p,.2)
    elif k=='open':swp(t-.03,.05,320,760,.22,p);nb(t+.1,.045,1800,5000,140,p)
    elif k=='toggle':a,b=(880,1320) if i%2 else (1320,880);ton(t,.1,a,16,p,.5,.5,((1,1),(2,.25)));ton(t+.07,.1,b,14,p,.5,.6,((1,1),(2,.25)))
    elif k=='ding':[ton(t+j*.075,.075*g,mid(m),6,p,.8,1.2,((1,1),(2.01,.3),(3.02,.12))) for j,m in enumerate((81,86,90))]
    elif k=='morph':swp(t,.09,520,180,.4,p);nb(t,.05,300,1500,9,p,.4,.4)
    elif k=='hold':x=T(g);u=x/g;put((np.sin(2*np.pi*np.cumsum(150+330*u**2)/R)+.4*np.sin(2*np.pi*np.cumsum(302+660*u**2)/R))*u**1.4*np.clip((g-x)/.02,0,1),t,.075,p,.3)  # g = seconds
    elif k=='burst':boom(t,.5*g);bloop(t+.03,1000,240,.2,p);nb(t,.16,800,6500,22,p,.6,.4)
    elif k=='liquid':bloop(t,220,560,.13,p);bloop(t+.09,300,720,.07,-p);nb(t,.04,200,900,12,p,.4,.35)
    elif k=='hit':bloop(t,430+g*9,170+r(0,90),min(.15,.011*g),p);nb(t,min(.09,.007*g),900,3800,100,p,.2)  # g = impact speed
    elif k=='glass':[ton(t+j*.03,.045*g,f,7,p,.8,1.1,((1,1),(2.76,.4),(5.4,.15))) for j,f in enumerate((2093,2637,3136))]
    elif k=='amb':x=T(g);y=band(nz(len(x)),180,1500)*(.6+.4*np.sin(x*1.2))*np.clip(x,0,1)*np.clip((g-x)/.9,0,1);y/=np.abs(y).max();put(y,t,.1,-.5);put(np.roll(y,4000),t,.09,.5)  # g = seconds
    elif k=='fill':swp(t,.13,130,460,.5);whoosh(t+.25,.16)
    elif k=='suck':swp(t-.75,.09,140,900,.78,0,.5,2.5)
    elif k=='boom':boom(t,g)
    elif k=='whoosh':whoosh(t,g,-.5 if p<=0 else .5,.5 if p<=0 else -.5)
    else:sys.exit(f'unknown sound "{k}" at {t}s')
for c in S.get('pads',[]):pad(*c)
if S.get('pulse'):
    t,end=S['pulse'];B=60/S.get('bpm',112);k=0;sq=S.get('notes',[74,69,78,74,81,78,76,69])
    while t<end:
        if not any(a<t<b for a,b in S.get('quiet',[])):
            if k%2==0:x=T(.32);put(np.sin(2*np.pi*(46*x+5*(1-np.exp(-x*32))/1.6))*np.exp(-x*11),t,.27,0,.05)
            pluck(sq[k%len(sq)]-(12 if k%4==3 else 0),t,.04,(-1)**k*.45,1.1);nb(t+B/4,.014,6000,11000,160,.4)
        t+=B/2;k+=1
L=int(3.2*R);x=np.arange(L)/R
for c in(0,1):
    ir=band(nz(L)*np.exp(-x*2.1),200,5200);ir/=np.sqrt((ir**2).sum());N=1<<int(np.ceil(np.log2(n+L)));dry[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c],N)*np.fft.rfft(ir,N),N)[:n]*.75
x=np.arange(n)/R;dry*=(np.clip((D-.1-x)/min(2.2,D/4),0,1)*np.clip(x/.05,0,1))[:,None]
y=dry/max(np.percentile(np.abs(dry),99.97),1e-9);y=np.tanh(y*.8);y=y/max(np.abs(y).max(),1e-9)*.84
w=wave.open('score.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
print(f"score.wav {D}s, {len(J['events'])} sounds")

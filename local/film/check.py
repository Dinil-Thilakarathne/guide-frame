#!/usr/bin/env python3
"""python3 check.py film-4k.mp4 [film-preview.mp4]
Checks size, length, decoding, sound and sudden jumps. With a second file, also compares every frame with it."""
import subprocess,sys,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
run=lambda *a:subprocess.run(a,capture_output=True,text=True)
def probe(f):
    j=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',f).stdout or '{}').get('streams',[]);return next((s for s in j if s['codec_type']=='video'),None),next((s for s in j if s['codec_type']=='audio'),None)
def frames(f):
    p=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-vf','scale=96:96:flags=area,format=gray','-f','rawvideo','-'],capture_output=True);return np.frombuffer(p.stdout,np.uint8).reshape(-1,96,96).astype(np.float32),p.stderr.decode().strip()
def jumps(a):
    d=np.abs(np.diff(a,axis=0)).mean((1,2));return [round((i+1)/60,2) for i in range(len(d)) if d[i]>2.5*np.median(d[max(0,i-6):i+7])+1.2]
fs=sys.argv[1:3];bad=[]
if not fs:sys.exit(__doc__)
def ok(c,m):
    print('ok  ' if c else 'FAIL',m)
    if not c:bad.append(m)
want=json.load(open('events.json'))['dur']
v,a=probe(fs[0]);ok(bool(v),'video stream')
if not v:sys.exit(1)
if '4k' in fs[0]:ok(min(v['width'],v['height'])>=2160,f"4K: {v['width']}x{v['height']}")
else:print('    ',f"{v['width']}x{v['height']}")
ok(abs(float(v['duration'])-want)<.05 and int(v['nb_frames'])==round(want*60),f"length {v['duration']}s, {v['nb_frames']} frames, expected {want}s")
ok(bool(a),'has sound')
if a:
    e=run('ffmpeg','-nostdin','-i',fs[0],'-vn','-af','volumedetect','-f','null','-').stderr;g=lambda k:float(e.split(k+': ')[1].split(' dB')[0]);ok(g('max_volume')<-.1 and g('mean_volume')>-40,f"sound peak {g('max_volume')} dB, average {g('mean_volume')} dB")
with ThreadPoolExecutor(2) as x:R=list(x.map(frames,fs))
ok(not R[0][1],'decodes cleanly '+R[0][1][:200]);J=jumps(R[0][0]);print('     sudden changes at (each should be an intended cut, flash or typed letter):',J)
if len(R)>1:
    A,B=R[0][0],R[1][0];ok(len(A)==len(B),f'same frame count as {fs[1]}');m=min(len(A),len(B));d=np.abs(A[:m]-B[:m]).mean((1,2));ok(d.max()<4,f'matches {fs[1]}: worst frame differs {d.max():.2f}/255 at {d.argmax()/60:.2f}s')
print('ALL CHECKS PASS' if not bad else f'{len(bad)} FAILED');sys.exit(bool(bad))

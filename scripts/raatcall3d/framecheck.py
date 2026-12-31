import subprocess,numpy as np
w,h=135,240
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-threads','2','-i',p,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(np.int16)
from concurrent.futures import ThreadPoolExecutor as T
with T(2) as t: a,b=t.map(rd,['videos/raat-ki-call-final.mp4','public/apnacall/3d/film.mp4'])
n=min(len(a),len(b)); print(len(a),len(b))
# lower part (no text) + middle face band; frame-to-frame offset vs film
d=np.abs(a[:n,205:]-b[:n,205:]).mean((1,2)); m=np.abs(a[:n,90:150]-b[:n,90:150]).mean((1,2))
print('low',np.percentile(d,[50,99,100]).round(1),np.argsort(d)[-6:]); print('mid',np.percentile(m,[50,99,100]).round(1),np.argsort(m)[-6:])
# each 27x30 px block: correlation-free check, error vs the previous/next frame's error
A,B=a[:n].astype(np.float32),b[:n].astype(np.float32)
e=(A-B).reshape(n,8,30,5,27).mean((2,4))
j=np.minimum(np.abs(e[1:-1]-e[:-2]),np.abs(e[1:-1]-e[2:])).max((1,2)); o=np.argsort(j)[::-1][:16]+1
print('block jumps',[(int(i),round(float(j[i-1]),1)) for i in o])

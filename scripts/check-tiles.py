# finds frames where the browser repeated one tile: the HUD label (top left) shows up again lower down
import subprocess,numpy as np,sys
src=sys.argv[1]; off=int(sys.argv[2]) if len(sys.argv)>2 else 0
w,h=270,480
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(np.int16)
bad=[]
for i,f in enumerate(a):
    lab=f[10:20,10:66]
    d=min(np.abs(f[10+s:20+s,10:66]-lab).mean() for s in (93,94,95,96,97))
    if lab.std()>25 and d<18: bad.append(i+off)
r=[]
for i in bad:
    if r and i==r[-1][1]+1:r[-1][1]=i
    else:r.append([i,i])
print(src,'frames',len(a),'bad',len(bad),r[:80])

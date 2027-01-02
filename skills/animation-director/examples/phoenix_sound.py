# Needs: pip install numpy scipy soundfile. Writes a.wav (10 s) for phoenix.html
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=10;N=SR*D;R=np.random.default_rng(4);T=np.arange(N)/SR
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
o=np.zeros(N)
def put(x,t,g):
    i=int(t*SR);m=min(len(x),N-i);o[i:i+m]+=x[:m]*g
def whoosh(d,lo,hi):
    n=int(d*SR);u=np.arange(n)/n;x=R.standard_normal(n);e=np.where(u<.45,(u/.45)**2,((1-u)/.55)**1.6)
    y=bp(x,lo,hi)*e+.6*bp(x,60,lo)*e;return y/abs(y).max()
def boom(d,f):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(f+f*1.3*np.exp(-t*14))/SR)*np.exp(-t*3.2)*np.minimum(1,t/.004)
for t in(1.15,1.6):put(boom(.4,48),t-.05,.55 if t>1.2 else .38)          # heartbeat glow
put(boom(1.2,42),2.0,.45)
put(whoosh(.8,250,1400),3.95,.45);put(boom(2.2,38),4.7,.9);put(whoosh(.9,300,2600),4.45,.5)  # reveal
for t0,d,g in[(4.85,.6,.6),(6.4,.58,.5),(8.6,.55,.85)]:put(whoosh(d+.25,180,1100),t0-.02,g)   # down-strokes
for t0 in(5.5,7.0):put(whoosh(.95,400,1600),t0,.14)                      # soft up-strokes
put(boom(1.5,36),8.85,.95)
# swell: warm low chord that opens with the light, ducks to silence at 8.0-8.6
sw=sum(np.sin(2*np.pi*f*T+p)*a for f,a,p in[(55,.5,0),(82.4,.35,1),(110,.3,2),(164.8,.16,.5),(220.6,.1,1.4),(277.2,.07,.3),(329.6,.05,2)])
env=np.interp(T,[0,1.8,3.8,4.75,5.5,7.8,8.15,8.62,8.95,10],[.05,.12,.5,1,.7,.6,.02,.02,.95,.0]);o+=sw*env*.3
# fire bed + crackle
fire=bp(R.standard_normal(N),120,900)*(1+.5*np.sin(T*7)*np.sin(T*2.3));fire/=abs(fire).max()
fe=np.interp(T,[0,2,3.2,7.8,8.15,8.6,9,10],[0,0,.5,.5,.03,.03,.6,0]);o+=fire*fe*.22
for t in R.uniform(2.4,9.6,120):
    if not 8<t<8.62:
        n=int(.012*SR);put(R.standard_normal(n)*np.exp(-np.arange(n)/(SR*.0018)),t,R.uniform(.02,.09))
for i,f in enumerate([880,1318.5,1760,2217.5]):                          # shimmer
    n=int(2.2*SR);t=np.arange(n)/SR
    for t0,g in((4.78,.035),(8.95,.04)):put(np.sin(2*np.pi*f*t)*np.exp(-t*2.2)*np.minimum(1,t/.02),t0+i*.05,g)
ch=[]
for s in(1,2):
    n=int(1.8*SR);t=np.arange(n)/SR;ir=bp(np.random.default_rng(s).standard_normal(n),150,5000)*np.exp(-t*3.6);ir/=np.sqrt((ir**2).sum());ch.append(o+.28*fftconvolve(o,ir)[:N])
m=np.tanh(np.stack(ch,1)*1.1);m*=np.minimum(1,(D-T)/.35)[:,None];m*=.89/abs(m).max();sf.write('a.wav',m.astype(np.float32),SR)
for a,b in((1,2),(4.6,5.6),(8.2,8.55),(8.8,9.4)):print(a,round(20*np.log10(np.sqrt((m[int(a*SR):int(b*SR)]**2).mean())),1))

import sys,os,math,urllib.request,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
z,lo0,la0,lo1,la1,out=int(sys.argv[1]),*map(float,sys.argv[2:6]),sys.argv[6]
X=lambda lon:(lon+180)/360*2**z; Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**z
xs=range(int(X(lo0)),int(X(lo1))+1); ys=range(int(Y(la1)),int(Y(la0))+1)
def g(t):
    x,y=t
    for _ in range(4):
        try: return t,cv2.imdecode(np.frombuffer(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png',timeout=30).read(),np.uint8),1).astype(np.float32)
        except Exception as e: err=e
    raise err
A=np.zeros((256*len(ys),256*len(xs)),np.float32)
for (x,y),im in ThreadPoolExecutor(24).map(g,[(x,y) for x in xs for y in ys]):
    A[(y-ys[0])*256:(y-ys[0]+1)*256,(x-xs[0])*256:(x-xs[0]+1)*256]=im[...,2]*256+im[...,1]+im[...,0]/256-32768
np.savez_compressed(out,h=A,z=z,x0=xs[0],y0=ys[0]); print(out,A.shape,A.min(),A.max())

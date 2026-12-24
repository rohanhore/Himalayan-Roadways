import numpy as np,json
from scipy.ndimage import gaussian_filter1d as blur,minimum_filter1d,maximum_filter1d
from scipy.spatial import cKDTree
sin,cos,pi=np.sin,np.cos,np.pi
def sat(a):return np.clip(a,0,1)
def smooth(t):t=sat(t);return t*t*(3-2*t)
def ease(a,b,t):return smooth((t-a)/(b-a))
def win(t,a,b,w=25):return ease(a-w,a,t)*ease(b+w,b,t)
S=np.arange(-120,21150.01,.5)
pairs=[(1880,2210,1),(6910,7290,-1),(8160,8480,-1),(19460,19830,1)]
bridges=[(10530,76,-1),(16470,132,1)]
caves=[(13760,13904),(15452,15569)]
# Roadside forecourts. Stop, half-length, developed side (zero = both).
plazas=[(75,119,0),(368,89,1),(876,56,0),(1480,26,-1),(2575,35,1),(3010,83,0),(3972,36,1),(4890,28,-1),(5420,24,1),(6010,89,0),(6530,47,1),(7690,41,-1),(8880,39,1),(9480,64,1),(9978,122,0),(10286,73,-1),(10960,62,-1),(11811,32,1),(12360,33,-1),(12986,96,0),(13460,23,-1),(14320,43,-1),(14830,32,1),(15940,35,-1),(16210,44,-1),(16745,51,1),(17623,49,-1),(18290,32,1),(18930,102,0),(19232,31,1),(20170,35,1),(20641,47,-1),(20960,111,0)]
temples=[[3972,1],[14320,-1],[20641,-1]]
def plaza(s,d=0):
 out=0
 for c,r,sign in plazas:out=np.maximum(out,ease(r+19,r+2,abs(s-c))*((sign*np.sign(d))>=0))
 return out
import os
overnight = os.environ.get('HR_OVERNIGHT')=='1'
def drawing():
 s=S
 a=.46*sin(s/97)+.273*sin(s/45+.3)+.124*sin(s/22+2)+.266*sin(s/202+3.88)
 a+=.285*sin(s/39+1.15)*win(s,3000,5820,220)+.19*sin(s/25+.56)*win(s,11800,16100,230)
 g=np.interp(s,[-120,510,1600,2400,3050,3780,4700,5260,5900,6100,6770,8680,9660,9900,10500,11900,13000,13900,14650,15200,16400,17000,17850,18600,18880,19100,19500,20400,20900],[.015,.035,.067,.074,.025,.079,-.029,.067,.03,-.032,-.096,-.084,-.052,-.007,.018,.03,-.016,.066,-.052,.081,-.023,.031,.071,.038,.02,.075,.093,.067,.015])
 g+=.019*sin(s/48)+.015*cos(s/29)+.012*sin(.009*s)
 if overnight:
  # Keep the same settlements, approach the hairpins on fresh curves.
  # Long swings high on the Kinnaur hillside, then two new riverbank
  # sweeps and a higher ridge crossing above the orchards.
  a=.42*sin(s/86+2.8)+.296*sin(s/51+1.7)+.155*sin(s/24-.7)+.257*cos(s/207+.75)
  a+=.18*sin(s/32)*win(s,3100,5750,150)+.16*sin(s/29+1)*win(s,11000,15900,190)
  g+=.022*sin(s/157)+.015*cos(s/93)-.014*cos(s/29)
  g+=.014*win(s,3100,5050,160)-.015*win(s,6000,6800,60)
  g=np.clip(g,-.107,.109)
 for c,r,side in plazas:
  a*=1-.83*win(s,c-r,c+r,52)
  g*=1-.865*win(s,c-r,c+r,45)
 for l,r,sg in pairs:
  ramp=blur(np.clip((s-l)/113+.5,0,1)-np.clip((s-r)/113+.5,0,1),19)
  mid=win(s,l+100,r-100,64)
  cur=sg*(ramp*pi-.11*mid+.105*sin(s/35)*mid+.14*sin((s-l)/37)*(1-ramp))
  if overnight:cur+=sg*(.135*sin((s-l)/51)-.08)*mid
  f=win(s,l-282,r+215,121);a=a*(1-f)+cur*f
  g=g*(1-f)+sg*(.081+.013*cos(s/44)-.026*(np.exp(-((s-l)/55)**2)+np.exp(-((s-r)/54)**2)))*f
 for c,w,sign in bridges:
  f=win(s,c-w/2-38,c+w/2+38,151)
  a=a*(1-f)+sign*1.03*f
  g=g*(1-f)+.005*f
 for l,r in caves:
  f=win(s,l-23,r+23,90);a=a*(1-f)+f*.091;g=g*(1-f)+.014*f
 a=blur(a,13);g=blur(g,23)
 def sumdist(t):
  p=np.cumsum(t)*.5-.25*t;return p-p[240]
 return np.c_[sumdist(sin(a)),-sumdist(cos(a))],sumdist(g),a,g
A,H,dir,grade=drawing()
N=np.c_[cos(dir),sin(dir)]
table=np.c_[A,H,dir,grade]
def at(s,d):
 i=np.rint((s+120)*2).astype(int);return A[i]+N[i]*np.broadcast_to(np.asarray(d),np.shape(s))[:,None]
def valley(s):
 return -np.where((s>10530)&(s<16470),-1,1)*np.where(cos(np.interp(s,S,dir))<0,-1,1)
tree=cKDTree(A)
# The entire valley is defined in world space, including crossings.
U=np.arange(-1740,int(-A[-1,1])+1770)
def interp(t):return lambda u:np.interp(u,U,t)
ix=np.argsort(-A[:,1])
station=interp(np.interp(U,-A[ix,1],S[ix]))
P=station(U)
R=np.interp(U,-A[ix,1],A[ix,0])
# Envelopes include returning legs at the passes
low=R.copy();high=R.copy()
np.minimum.at(low,np.rint(-A[:,1]-U[0]).astype(int),A[:,0]);np.maximum.at(high,np.rint(-A[:,1]-U[0]).astype(int),A[:,0])
valleyx=np.where((P>10530)&(P<16470),blur(maximum_filter1d(high,177),68),blur(minimum_filter1d(low,177),68))
side=np.where((P>10530)&(P<16470),1,-1)
dist=np.interp(P,[0,5300,6100,7900,9400,10000,10800,11500,13300,13900,15100,16100,16600,17200,19100,21000],[680,620,520,214,121,116,139,165,118,108,106,183,199,143,286,570])
x0=valleyx+side*(dist+18*sin(U/59)+23*sin(U/131)+5*sin(U/25))
for c,w,sign in bridges:
 i=2*(c+120);u=-A[i,1];q=U-u;t=win(q,-35,35,171)
 x0=(1-t)*x0+(A[i,0]-sign*q*.46+2.1*sin(q/22))*t
level0=H[int((10530+120)*2)]-23
streamH=level0+(U+A[(10530+120)*2,1])*.0125+1.02*sin(U/275)
damU=-A[(16296+120)*2,1]
streamH+=ease(damU-12,damU+3,U)*13
lake=win(U,damU+56,damU+306,133)
streamW=16.2+3.9*sin(U/41)+4.1*cos(U/112)+2.9*sin(U/15)+1.45*sin(U/5)+lake*23
river=interp(x0);width=interp(streamW);level=interp(streamH)
if __name__=='__main__':
 print('radius',1/max(abs(np.gradient(dir,.5))),'height range',H.min(),H.max(),'u',U[0],U[-1])
 print('s  x  u  height  azimuth   river offset   above water')
 for i in sorted(set(list(range(0,21001,500))+[j for c,w,_ in bridges for j in range(c-100,c+101,25)])):
  x,z,h,a,g=table[2*(i+120)]
  print(i,*np.round([x,-z,h,a*57,x-river(-z),h-level(-z)],1))
 for i in range(0,len(A),20):
  ids=tree.query_ball_point(A[i],49);assert max(abs(S[ids]-S[i]))<81,(S[i],S[ids][0])
 print('no intersections')
 np.asarray(table,dtype='<f4').tofile('track.bin')
 json.dump(dict(plazas=plazas,bridges=bridges,pairs=pairs,caves=caves,temples=temples,damU=damU),open('route.json','w'))

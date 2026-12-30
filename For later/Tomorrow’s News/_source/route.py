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
if overnight:
 # Sutlej morning service. Independent settlements, gallery, bores and bridge decks.
 pairs=[(1280,1640,1),(2930,3290,-1),(19600,20060,1)]
 bridges=[(7150,108,-1),(16540,144,1)]
 caves=[(8390,8580),(13580,13700)]
 plazas=[(75,119,0),(368,89,1),(876,56,0),(1110,24,-1),(2060,43,1),(2575,47,1),(3530,31,-1),
         (3910,97,0),(4360,52,-1),(5020,38,1),(5420,31,-1),(6350,55,-1),(6790,29,1),
         (7676,94,0),(8055,29,1),(8950,53,1),(9480,64,1),(9978,122,0),(10300,62,-1),
         (11110,59,1),(11930,39,1),(12280,120,0),(12670,25,-1),(13166,97,0),(13904,32,-1),(14320,43,-1),
         (14740,209,0),(15320,71,1),(15660,67,1),(15804,36,-1),(16085,86,0),(16820,32,1),(17285,29,-1),(17623,49,1),
         (18765,27,-1),(18350,233,1),(19120,92,0),(19400,29,1),(20420,47,1),(20542,47,1),(20641,47,-1),(20744,39,1),(20936,143,0)]
 temples=[[3530,-1],[14320,-1],[20641,-1]]
cross1,cross2=[v[0] for v in bridges]
def drawing():
 s=S
 a=.46*sin(s/97)+.273*sin(s/45+.3)+.124*sin(s/22+2)+.266*sin(s/202+3.88)
 a+=.285*sin(s/39+1.15)*win(s,3000,5820,220)+.19*sin(s/25+.56)*win(s,11800,16100,230)
 g=np.interp(s,[-120,510,1600,2400,3050,3780,4700,5260,5900,6100,6770,8680,9660,9900,10500,11900,13000,13900,14650,15200,16400,17000,17850,18600,18880,19100,19500,20400,20900],[.015,.035,.067,.074,.025,.079,-.029,.067,.03,-.032,-.096,-.084,-.052,-.007,.018,.03,-.016,.066,-.052,.081,-.023,.031,.071,.038,.02,.075,.093,.067,.015])
 g+=.019*sin(s/48)+.015*cos(s/29)+.012*sin(.009*s)
 if overnight:
  a=.32*sin(s/118+1.1)+.27*sin(s/67+.89)+.16*sin(s/29-.7)+.252*cos(s/235+.75)
  a+=.145*sin(s/32)*win(s,13100,15510,190)+.155*sin(s/23+.41)*win(s,0,3620,200)
  a+=.16*cos(s/33)*win(s,16900,19400,220)+.24*sin(s/201)*win(s,4450,10300,220)
  # From Shimla descend sharply through forest. A gentler, winding river terrace follows.
  g=np.interp(s,[0,450,1100,1960,2410,3100,3600,3910,4600,5300,6000,6400,7040,7600,8180,8920,9500,10200,11000,11600,12200,13100,13600,14300,14800,15600,16150,16500,17300,18000,18800,19100,19600,20350,20900],
    [-.025,-.067,-.079,-.064,-.04,-.092,-.071,-.005,.038,-.014,.041,-.042,.014,.02,.066,-.027,.016,.01,.031,-.029,.048,.004,.031,.044,-.034,.033,-.026,.005,.077,.079,.066,.005,.092,.085,.043])
  g+=.015*sin(s/37)+.019*cos(s/86)+.012*cos(s/143)
  g=np.clip(g,-.108,.108)
  # Open sweep above the tea gardens in place of the second switchback.
  a+=win(s,17620,18760,165)*(.41*sin(s/112+.8)+.235*cos(s/49))
  a+=win(s,12220,15700,199)*(.187*sin(s/138)+.127*cos(s/64))
  g-=.004*win(s,13970,15700,305)
 for c,r,side in plazas:
  a*=1-.83*win(s,c-r,c+r,52)
  if overnight and c in [14740,12280,18350]:continue
  g*=1-.865*win(s,c-r,c+r,45)
 for l,r,sg in pairs:
  ramp=blur(np.clip((s-l)/113+.5,0,1)-np.clip((s-r)/113+.5,0,1),19)
  mid=win(s,l+100,r-100,64)
  cur=sg*(ramp*pi-.11*mid+.105*sin(s/35)*mid+.14*sin((s-l)/37)*(1-ramp))
  if overnight:cur+=sg*(.135*sin((s-l)/51)-.08)*mid
  f=win(s,l-224,r+192,78) if overnight else win(s,l-282,r+215,121);a=a*(1-f)+cur*f
  g=g*(1-f)+((-1 if l<4000 else 1) if overnight else sg)*(.081+.013*cos(s/44)-.026*(np.exp(-((s-l)/55)**2)+np.exp(-((s-r)/54)**2)))*f
 for c,w,sign in bridges:
  f=win(s,c-w/2-38,c+w/2+38,151)
  a=a*(1-f)+sign*(1.12 if overnight else 1.03)*f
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
 return -np.where((s>cross1)&(s<cross2),-1,1)*np.where(cos(np.interp(s,S,dir))<0,-1,1)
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
valleyx=np.where((P>cross1)&(P<cross2),blur(maximum_filter1d(high,177),68),blur(minimum_filter1d(low,177),68))
side=np.where((P>cross1)&(P<cross2),1,-1)
dist=np.interp(P,[0,5300,6100,7900,9400,10000,10800,11500,13300,13900,15100,16100,16600,17200,19100,21000],[680,620,520,214,121,116,139,165,118,108,106,183,199,143,286,570])
if overnight:
 dist=np.interp(P,[0,2070,3550,3900,4550,5320,6100,6950,7330,8050,8890,10200,11200,12200,13100,15100,16100,16600,17200,19000,21000],[560,375,193,133,113,95,102,166,162,111,93,97,102,82,134,113,173,215,174,370,516])
x0=valleyx+side*(dist+18*sin(U/59)+23*sin(U/131)+5*sin(U/25))
if overnight:
 # Keep a continuous view of the stream, with broad pools for the boats.
 shore=win(P,10000,17580,250)*ease(316,440,abs(P-cross2))
 bank=side*(73+10*sin(U/99)+4*cos(U/53))
 x0=x0*(1-shore)+(blur(R,25)+bank)*shore
for c,w,sign in bridges:
 i=2*(c+120);u=-A[i,1];q=U-u;t=win(q,-35,35,171)
 x0=(1-t)*x0+(A[i,0]-sign*q*.46+2.1*sin(q/22))*t
if overnight:
 # A single gentle sweep under Karcham instead of a kink at the reservoir.
 u2=-A[2*(cross2+120),1]
 f=win(U,u2-135,u2+143,157)
 x0+=f*(blur(x0,29)-x0)
 x0+=win(U,u2-33,u2+33,64)*(A[2*(cross2+120),0]-np.interp(u2,U,x0))
level0=H[int((cross1+120)*2)]-23
streamH=level0+(U+A[(cross1+120)*2,1])*.0125+1.02*sin(U/275)
if overnight:
 # Water flows towards Sunni and widens into two sheltered reaches.
 u1=-A[(cross1+120)*2,1];u2=-A[(cross2+120)*2,1]
 gradeRiver=(H[2*(cross2+120)]-H[2*(cross1+120)]-15)/(u2-u1)
 streamH=level0+(U-u1)*gradeRiver+1.1*sin(U/275)
damU=-A[(16296+120)*2,1]
streamH+=ease(damU-12,damU+3,U)*13
lake=win(U,damU+56,damU+306,133)
streamW=16.2+3.9*sin(U/41)+4.1*cos(U/112)+2.9*sin(U/15)+1.45*sin(U/5)+lake*23
if overnight:
 pool=win(P,4190,5310,520)
 streamW+=pool*24+win(P,10900,11500,250)*8
 streamW+=(win(P,14890,15870,220)*12+win(P,16850,17540,90)*14+win(P,12000,13500,265)*6)
 streamW=np.minimum(streamW,abs(x0-R)-32,where=shore>.99,out=streamW)
 # Small rises in the bank, lower the carriageway by the sheltered reaches.
 riverDrop=win(S,10840,15690,780)*.85
 H-=riverDrop*np.maximum(0,H-level0-(np.interp(-A[:,1],U,streamH)-level0)-15)
 H=blur(H,28)
 grade=np.gradient(H,.5)
 assert max(abs(grade))<.135,max(abs(grade))
 table=np.c_[A,H,dir,grade]
 lake=np.maximum(lake,.89*pool+.75*win(P,15010,15770,130))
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
 json.dump(dict(plazas=plazas,bridges=bridges,pairs=pairs,caves=caves,temples=temples,damU=damU,damX=float(river(damU)),damY=float(level(damU))),open('route.json','w'))

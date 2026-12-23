import numpy as np
a=np.fromfile('track.bin','f').reshape(-1,5)
def p(s,d):
 x,z,y,q,_=a[round((s+120)*2)]
 return x+np.cos(q)*d,z+np.sin(q)*d,y
def src(k,m):
 return np.fromfile(k+'.bin','f').reshape(-1,m)
def proj(v,s,d):
 x,z,y=p(s,d)
 q=a[(s+120)*2,3]
 X=v[:,0]-x;Z=v[:,2]-z
 return X*np.cos(q)+Z*np.sin(q),X*np.sin(q)-Z*np.cos(q),y
def clear(v):
 x,z,_=proj(v,2575,-27)
 r=np.hypot(x/20,z/33)
 u,w,y=proj(v,15111,-10)
 return (r<1.36)|((x>8)&(x<22)&(z>-56)&(z<32))|((u>-14)&(u<5.25)&(w>-11)&(w<13))
v=src('land',3)
x,z,y=proj(v,2575,-27)
r=np.hypot(x/20,z/33)
smooth=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
m=smooth((1.55-r)/.49)*smooth((21.72-x)/1.53)
v[:,1]+=m*(y-3.12-v[:,1])
# A narrow stone channel for the stream, cutting into the uphill bank.
u,w,y=proj(v,15111,-10)
m=smooth((w+10)/5)*smooth((11-w)/4)*smooth((u+15)/8)*smooth((4.8-u)/.42)
v[:,1]+=m*np.minimum(0,y-.48+np.maximum(0,1-u)*1.04-v[:,1])
v.tofile('land.bin')
for k,n in [('trees',4),('houses',5),('edge',5)]:
 v=src(k,n);mask=~clear(v)
 print(k,len(v)-mask.sum())
 v[mask].tofile(k+'.bin')

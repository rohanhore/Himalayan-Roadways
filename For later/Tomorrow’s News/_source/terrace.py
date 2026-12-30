import numpy as np,os
morning=os.getenv("HR_OVERNIGHT")=="1"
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
# Cross-road coordinates in the same local frame as the rendered stream.
center=14110 if morning else 15111
def channel(v):
 d,w,_=proj(v,center,0)
 bend=np.sin(d*.105)*1.46*np.clip((d-7)/22,0,1)
 return d,w-bend
def clear(v):
 x,z,_=proj(v,2575,-27)
 r=np.hypot(x/20,z/33)
 u,w,y=proj(v,15111,-10)
 if morning:
  u,w,y=proj(v,14110,-10)
  D,W=channel(v)
  return ((u>-13)&(u<4.9)&(np.abs(w)<18))|((D>-14)&(D<92)&(np.abs(W)<11))
 D,W=channel(v)
 return ((D>-14)&(D<92)&(np.abs(W)<11))|(r<1.36)|((x>8)&(x<22)&(z>-56)&(z<32))|((u>-14)&(u<5.25)&(w>-11)&(w<13))
v=src('land',3)
x,z,y=proj(v,2575,-27)
r=np.hypot(x/20,z/33)
smooth=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
m=smooth((1.55-r)/.49)*smooth((21.72-x)/1.53)
if not morning:v[:,1]+=m*(y-3.12-v[:,1])
# A narrow stone channel for the stream, cutting into the uphill bank.
u,w,y=proj(v,15111,-10)
m=smooth((w+10)/5)*smooth((11-w)/4)*smooth((u+15)/8)*smooth((4.8-u)/.42)
if not morning:v[:,1]+=m*np.minimum(0,y-.48+np.maximum(0,1-u)*1.04-v[:,1])
if morning:
 # Leave room for the twin falls and their plunge pools right up to the verge.
 # The road and all the road's shoulder samples remain at their graded height.
 u,w,y=proj(v,14110,-10)
 m=smooth((19-np.abs(w))/6)*smooth((u+16)/10)*smooth((4.82-u)/.91)
 v[:,1]+=m*np.minimum(0,y-.42+np.maximum(0,-u-1)*1.86-v[:,1])
# The tapered ravine carries a continuous stream underneath the bridge.
d,w=channel(v)
level=a[(center+120)*2,2]
depth=21.36 if morning else 20.40
spread=smooth((d+9)/5)
drop=np.clip((d-4)/71,0,1)
floor=level-3.12-(depth-3.12)*drop
width=4.12+.65*np.cos(.094*d)+1.34*smooth((d-49)/17)
wet=smooth((11.2-np.abs(w))/4.8)*smooth((d+14)/4)*smooth((86-d)/9)
bed=floor-1.16+np.maximum(0,np.abs(w)-width+.9)*1.02
bed+=np.maximum(0,-d-10)*2.1
edge=smooth((np.abs(w)-width)/2.6)
v[:,1]+=wet*(bed-v[:,1])
# Limit the banks to just below the sloping deck at both abutments.
# Transition the lower bank back onto the floodplain towards the river.
bank=level-3.12-(depth-3.12)*np.clip((d-4)/71,0,1)
rim=4.12+.65*np.cos(.094*d)+1.34*smooth((d-49)/17)
shelf=bank+.55+.12*np.sin(w*1.27+d*.51)
m=smooth((d-5)/4)*smooth((76-d)/16)*smooth((26-np.abs(w))/18)
v[:,1]+=m*np.maximum(0,shelf-v[:,1])
# Submerge the channel bed to prevent the rapids clipping through it.
v[:,1]=np.where((d>5)&(d<79)&(np.abs(w)<rim+.75),bank-1.21,v[:,1])
m=smooth((d-5)/4)*smooth((88-d)/10)*smooth((np.abs(w)-rim-.1)/2.5)*smooth((13-np.abs(w))/5)
v[:,1]+=m*(shelf-v[:,1])
cap=level+w*a[(center+120)*2,4]-.98
v[:,1]=np.where((np.abs(d)<6.65)&(np.abs(w)<13.05),np.minimum(v[:,1],cap),v[:,1])
v.tofile('land.bin')
for k,n in [('trees',4),('houses',5),('edge',5)]:
 v=src(k,n);mask=~clear(v)
 print(k,len(v)-mask.sum())
 v[mask].tofile(k+'.bin')

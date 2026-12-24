# Geometric relaxation around the cuttings. Keep structural boundaries pinned.
from route import *
from scipy.sparse import csr_matrix
from pathlib import Path
def restore(name,cls,n):
 return np.fromfile(name+'.bin',cls).reshape(-1,n)
a=restore('land','f',3);f=np.fromfile('tri.bin','I').reshape(-1,3)
p=a[:,[0,2]];h=a[:,1].astype(float)
r,i=tree.query(p,distance_upper_bound=146)
d=abs(p[:,0]-river(-p[:,1]))-width(-p[:,1])
strength=ease(6,18,r)*ease(118,44,r)*ease(3,23,d)*.84
strength*=1-plaza(S[np.minimum(i,len(S)-1)])*ease(23,13,r)
if overnight:
 for c,w in [(18350,260),(17476,103),(5710,144),(14740,276)]:
  strength*=1-.964*win(S[np.minimum(i,len(S)-1)],c-w,c+w,61)
a0=f.ravel();b0=f[:,[1,2,0]].ravel()
W=csr_matrix((np.ones(len(a0)),(a0,b0)),shape=(len(h),len(h)));W=(W+W.T).tocsr()
norm=W.sum(axis=1).A1
for j in range(21):
 h+=strength*((W@h)/norm-h)
delta=h-a[:,1]
a[:,1]=h
assert np.isfinite(a).all()
a.tofile('land.bin')
print('Max, median changes',np.max(abs(delta)),np.median(abs(delta)))
# Transfer height deltas at each object using its triangle
for cls,n in [('trees',4),('edge',5),('houses',5)]:
 b=restore(cls,'f',n);q=b[:,[0,2]]
 near=cKDTree(f0:=p[f].mean(axis=1)).query(q,k=9)[1]
 active=np.arange(len(b));change=np.zeros(len(b))
 for j in range(9):
  F=f[near[active,j]]
  pt=p[F];B,C=(pt[:,1:]-pt[:,0:1]).transpose(1,0,2);X=q[active]-pt[:,0]
  cross=lambda m,n:m[:,0]*n[:,1]-m[:,1]*n[:,0]
  denom=cross(B,C);u=cross(X,C)/denom;v=cross(B,X)/denom
  mask=(u>=-.0001)&(v>=-.0001)&(u+v<1.0001)
  change[active[mask]]=np.sum(np.c_[1-u-v,u,v][mask]*delta[F[mask]],axis=1)
  active=active[~mask]
 if len(active):
  change[active]=delta[cKDTree(p).query(q[active])[1]]
 print(cls,len(active),'approximate locations')
 b[:,1]+=change
 b.tofile(cls+'.bin')

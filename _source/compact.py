import numpy as np,gzip
from pathlib import Path
def pack(k,a):
 print(k,a.shape,end=' ')
 data=gzip.compress(a.tobytes(),compresslevel=6,mtime=0)
 Path(k+'.gz').write_bytes(data)
 print(len(data))
def varint(a):
 out=[]
 for j in a:
  v=int(j)
  while v>=128:
   out.append((v&127)|128);v>>=7
  out.append(v)
 return np.array(out,np.uint8)
v=np.fromfile('land.bin',np.float32).reshape(-1,3)
d=np.diff(np.round(v.T*100).astype(np.int32),prepend=0,axis=1)
pack('land',varint((2*abs(d)-(d<0)).ravel()))
f=np.fromfile('tri.bin',np.uint32).reshape(-1,3).astype(np.int32)
f[:,1:]-=f[:,0:1];f[:,0]=np.diff(f[:,0],prepend=0)
pack('tri',varint((2*abs(f)-(f<0)).T.ravel()))
for name in ['trees','edge','houses','shade','wet','water','bars']:
 a=np.fromfile(name+'.bin',np.uint8)
 if name in ['trees','edge','bars']:
  p=a.view(np.float32).reshape(-1,5 if name=='edge' else 4)
  p=p[np.argsort(p[:,2])]
  q=np.round(p*100).astype(np.int32);q[:,2]=np.diff(q[:,2],prepend=0)
  if name=='edge':q[:,3]=np.diff(q[:,3],prepend=0)
  a=varint((2*abs(q)-(q<0)).T.ravel())
 pack(name,a)

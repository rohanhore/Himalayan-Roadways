from route import *
from scipy.spatial import Delaunay
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import CubicSpline
np.random.seed(261 if overnight else 44)
def field(x,z,seed):
 i,j=np.floor(x),np.floor(z);a,b=smooth(x-i),smooth(z-j)
 def hash(i,j):return (sin(i*41.93+j*94.717+seed*3.41)*41243.82%1)*2-1
 return ((1-a)*hash(i,j)+a*hash(i+1,j))*(1-b)+((1-a)*hash(i,j+1)+a*hash(i+1,j+1))*b
def fbm(x,z,l,s,d=6):
 return sum(.535**i*field(x/l*1.987**i,z/l*1.987**i,s+i*53) for i in range(d))
def write(name,pts):np.asarray(pts,dtype='<f4').tofile(name+'.bin')
# Filter a spine through the carriageway and fit local inclines for the three-deck turns
ridgeH=interp(blur(np.interp(P,S,H),105))
ridgeX=interp(blur(R,103))
def span(s):
 return np.maximum.reduce([ease(w/2-2,w/2-11,abs(s-c)) for c,w,_ in bridges])
def terrain(p):
 x,z=p.T;u=-z;rx=river(u);w=width(u);t=x-rx;water=level(u)
 r,i=tree.query(p);s=S[i];d=np.sum((p-A[i])*N[i],axis=1);h=H[i]
 rz=np.abs(t)
 k=fbm(x,z,189,6); small=fbm(x,z,31,4,5); crag=fbm(x,z,6.7,51,4)
 gorge=win(u,10400,13200,770)
 slope=.37+.13*cos(.0069*z+.6)+.115*sin(.004*x+.003*z)+.22*gorge
 relief=64*k+38*(.5-abs(fbm(x,z,89,28,4)))
 far=water+slope*np.minimum(1300,rz)+(relief*smooth((rz-30)/155)+6*small)
 # Use a consistent valley side across each hairpin
 sig=-np.where((u>-A[(cross1+120)*2,1])&(u<-A[(cross2+120)*2,1]),1,-1)
 dx=(x-ridgeX(u))*sig
 steep=.39+.114*cos(u*.005)+gorge*.54
 side=ridgeH(u)+dx*steep-(steep-.24)*np.maximum(dx-169,0)-.125*np.maximum(dx-524,0)
 side=side+relief*smooth(r/152)+6*small+2.6*crag
 bankline=water+np.maximum(0,rz-w)*.255+2.1*small
 # Blend the riverside slope towards the road shelf
 side=np.maximum(side,bankline-.28*rz)
 flank=ease(0,1,t*sig)*ease(w+2,w+np.clip(abs(ridgeX(u)-rx)*.7,71,228),rz)
 flank*=1-ease(510,894,dx)
 h0=far+(side-far)*flank
 wt=ease(1,34,rz-w)
 bankH=.33*(rz-w)+small*1.15+.57*crag
 h0=water+(h0-water)*wt+bankH*(1-wt)
 h0=np.where(rz<w-5,water-2.3,h0)
 # Erode the exposed noses of the passes
 for l,e,sign in pairs:
  for c in (l,e):
   tx,tz=A[(120+c)*2];h0-=np.exp(-((z-tz)/82)**2-((x-tx)/121)**2)*32*ease(16,88,r)
 # Dwellings sit on widened flat rock or retained fill.
 outer=np.sign(d)*np.where((s>cross1)&(s<cross2),-1,1)*np.tanh(cos(dir[i])*5)
 verge=5.2+plaza(s,d)*9.2
 rise=np.maximum(0,r-verge)
 bank=outer*(.76+.48*(.5+.5*sin(s/34))+.17*small+gorge*.52)*rise
 bank+= (.83*crag+.37*small)*smooth(rise/3)
 adj=smooth((r-verge-3.7)/19.6)
 y=(h+bank-.125+smooth(rise/1.58)*.18*crag)*(1-adj)+adj*h0
 if overnight:
  # Keep the river-side berm below the sightline in the open valley.
  onwater=(outer<0)*win(s,10400,17590,320)*ease(29,51,rz)
  slopeLine=h-(r-verge)*np.clip((h-water-1)/np.maximum(18,abs(A[i,0]-rx)-w-9),.12,.95)
  y-=onwater*ease(5,9,rise)*ease(60,31,r)*np.maximum(0,y-slopeLine)
 y=np.where(r<=5.12,h-.116-.19*win(s,15095,15126,18)*(not overnight),y)
 # Grade continuous river banks through the span, with no parallel trench
 # at road edges, and pin the river bed below the entire wet ribbon.
 if overnight:
  # A flower meadow on an open bench. The mountain wall starts well
  # above the wildflowers. Keep a shoulder for the cycling path.
  meadow=win(s,14475,14999,94)
  dist=np.maximum(0,r-5.15)
  contour=1.82*sin(s*.038+r*.071)+.85*cos(s*.103-r*.092)
  rise=dist*(.26+.035*sin(.027*s))+contour*ease(0,24,dist)
  fall=-dist*.29+contour*.44*ease(3,21,dist)
  target=h-.13+np.where(d<0,rise,fall)
  mask=meadow*ease(5.12,6,r)*np.where(d<0,ease(137,76,r),ease(40,24,r))*ease(3,21,rz-w)
  y+=mask*(target-y)
  # The benches curve with the hillside. Keep vertical risers under
  # the hedges and alternate heights on the earth between them.
  for c,extent,radius in [(18350,254,82),(17476,100,55),(5710,139,79)]:
   mask=win(s,c-extent,c+extent,66)*ease(5.12,6.2,d)*ease(radius+25,radius,d)
   ridge=dist*(.385+.046*cos(s*.022))+.93*sin(s*.047+dist*.079)+1.43*sin(s*.024-dist*.03)
   ridge=np.maximum(.05,ridge*ease(0,6,dist))
   levelstep=ridge/2.45
   stair=(np.floor(levelstep)+smooth((levelstep%1-.52)/.46))*2.45
   target=h-.13+.62*stair+.38*ridge
   y+=mask*(target-y)
 crossing=span(s)
 y+=crossing*ease(48,8,r)*(np.minimum(h-3.4,water+np.maximum(-2.6,(rz-w)*.50)+small*.42)-y)
 channel=ease(12,1,rz-w)*np.maximum(ease(8,19,r),crossing)
 bed=water-2.55+ease(-3,4,rz-w)*4.32
 y+=channel*(bed-y)
 # Blend up to the bank even where a steep bend meets the water.
 floor=water+np.minimum(1.68,np.maximum(0.,(rz-w)*.46))
 y+=ease(1,4,rz-w)*ease(22,9,rz-w)*np.maximum(0,floor-y)

 near=(r<60)&(span(s)<.02)
 assert np.all(y[near& (r<4.63)]-h[near& (r<4.63)]<-.08)
 return y,r,s,d,np.uint8(np.clip(255*(1-ease(0,5,y-water))*ease(w+31,w+3,rz),0,255))
cloud=[]
def addgrid(x0,x1,z0,z1,step,l,h):
 x,z=np.mgrid[x0:x1:step,z0:z1:step];p=np.c_[x.ravel(),z.ravel()].astype(float)
 p+=np.random.uniform(-.42*step,.42*step,p.shape)
 d=tree.query(p,distance_upper_bound=h+1)[0]
 cloud.append(p[(d>l)&(d<h)])
addgrid(-2160,1790,-18300,1510,41,669,5000)
addgrid(-1600,1220,-17700,777,16,242,704)
addgrid(-913,616,-17330,428,6.9,34,255)
# Uneven rocky shoulders with denser sampling near the bus
for sign in [-1,1]:
 for j in np.arange(13,40,2.9):
  s=S[::6][1:-1]+np.random.uniform(-1,1,len(S[::6])-2)
  cloud.append(at(s,sign*(j+np.random.uniform(-1.18,1.18,len(s)))))
 for j in [-4,-1.7,.27,2.6,6.5,12]:
  u=np.arange(1450 if overnight else 4630,16523,3.54 if j<6 else 5.3);x=river(u)+(width(u)+j+np.random.uniform(-.99,.99,len(u)))*sign
  cloud.append(np.c_[x,-u])
C=np.vstack(cloud);C=C[tree.query(C,distance_upper_bound=13)[0]>12]
cloud=[C]
for k in [-11.47,-8.83,-6.74,-5.15,-4.5,-2.25,0,2.25,4.5,5.15,6.74,8.83,11.47]:
 s=S[::4] if abs(k)<6 else S[::5]
 cloud.append(at(s,k))
# Extra vertices trace the tributary under each small open deck.
c=14110 if overnight else 15111
i=(120+c)*2
cross=np.array([cos(dir[i]),sin(dir[i])]);fwd=np.array([sin(dir[i]),-cos(dir[i])])
for j in np.arange(-13,93,1.41):
 for k in np.arange(-13,13.1,1.34):
  cloud.append((A[i]+cross*j+fwd*k+np.random.uniform(-.22,.22,2)).reshape(1,2))
# Sample the river channel around both major bridges and over the shoals.
for anchor,w,_ in bridges:
 center=-A[(120+anchor)*2,1]
 for k in [-1,1]:
  for off in [-7,-3,-1,1,3,5,9,15]:
   z=np.arange(center-325,center+325,1.76)+np.random.uniform(-.27,.27)
   cloud.append(np.c_[river(z)+k*(width(z)+off),-z])
C=np.vstack(cloud)
print(len(C),'vertices',flush=True)
tri=Delaunay(C); y,r,s,d,wet=terrain(C)
F=tri.simplices[:,::-1].copy()
v=np.c_[C[:,0],y,C[:,1]]
assert np.isfinite(v).all()
# Sort triangles by approximate location to compress indices.
key=np.floor(C[:,1]/40)*200+np.floor(C[:,0]/40)
idx=np.lexsort((C[:,1],C[:,0],key));rev=np.argsort(idx);F=rev[F];F=F[np.argsort(F[:,0])]
write('land',v[idx]);np.array(F,dtype='<u4').tofile('tri.bin')
wet[idx].tofile('wet.bin')
print('triangles',len(F),flush=True)
def ground(points):
 ii=tri.find_simplex(points)
 assert min(ii)>=0
 u=tri.transform[ii,:2,:]
 t=np.einsum('nij,nj->ni',u,points-tri.transform[ii,2,:])
 return (np.c_[t,1-t.sum(axis=1)]*y[tri.simplices[ii]]).sum(axis=1)
# Make sure the road bed is always clear, even between sampled vertices
ss=np.arange(-70,21077,.5)
for off in [-4.54,-2,0,2,4.54]:
 gap=H[((ss+120)*2).astype(int)]-ground(at(ss,off));print('minimum clearance',off,min(gap),'at',ss[np.argmin(gap)],flush=True)
 assert min(gap)>.017
houses=[];occupied=set()
for s0,l0,side0 in plazas:
 for n,opp in [(int(1.45*l0),0),(int(1.3*l0),1)]:
  if opp and s0<6800:continue
  k=2*(s0+120);cx,cz=A[k]
  if opp:cx=river(-cz)+(105 if cross1<s0<cross2 else -105)
  for _ in range(n):
   x,z=np.random.normal([cx,cz],[83,68+l0*.55])
   if abs(x-river(-z))<width(-z)+20 or tree.query([x,z])[0]<24:continue
   a,b=int(x//12),int(z//12)
   if any((a+i,b+j) in occupied for i in range(-1,2) for j in range(-1,2)):continue
   occupied.add((a,b));houses.append([x,0,z,np.random.uniform(.74,1.21),np.random.choice([0,pi/2])+np.random.uniform(-.31,.31)])
houses=np.array(houses);houses[:,1]=ground(houses[:,[0,2]])
if overnight:
 # Measure all eight edges of a foundation. Reject slopes that bury a floor.
 offsets=np.array([(x,z) for x in (-4,0,4) for z in (-4,0,4) if x or z])
 corners=np.array([ground(houses[:,[0,2]]+o*houses[:,3:4]) for o in offsets])
 keep=(np.ptp(corners,axis=0)<4.8*houses[:,3])&(np.abs(np.median(corners,axis=0)-houses[:,1])<.84)
 for c in [14740,18350,12280,6350,17476,5710]:
  keep&=abs(-houses[:,2]+A[(c+120)*2,1])>134
 rs,idx0=tree.query(houses[:,[0,2]])
 keep&=~((abs(S[idx0]-14740)<321)&(rs<178))
 keep&=~((abs(S[idx0]-18350)<297)&(rs<106))
 houses=houses[keep]
 print('retained plots',len(houses))
write('houses',houses)
homes=cKDTree(houses[:,[0,2]])
def populate(P,mode):
 x,z=P.T;r,i=tree.query(P,distance_upper_bound=987)
 i=np.minimum(i,len(S)-1);s=S[i];d=np.sum((P-A[i])*N[i],axis=1)
 density=field(x/42,z/42,4)+field(x/12,z/12,32)*.42
 dense=win(s,480,3650,260) if overnight else win(s,3100,5590,300);dry=win(s,12800,17100,550)
 keep=(abs(x-river(-z))>width(-z)+7)&(density>-.44-.37*dense+.47*dry)
 if mode==0:
  keep&=(r>9.5)&(r<40)&(plaza(s)==0)
  clear=(sin(s/57)+.68*cos(s/22)>-.48)|(abs(np.cos(dir[i]))<.6)
  for l,e,_ in pairs:clear|=win(s,l-312,e+294,40)>0
  keep&=~((d*valley(s)>0)&clear&(dense<.4))
  keep&=~((abs(s-cross1)<78)|(abs(s-cross2)<130))
  for l,e in caves:keep&=(s<l-18)|(s>e+22)
  keep&=(abs(s-15111)>31)
  if overnight:keep&=~((s>4000)&(s<17600)&(d*valley(s)>0)&(r<27))
 elif mode==1:keep&=(r>38)&(r<340)
 else:keep&=(r>339)&(r<918)
 if overnight:
  keep&=~((s>9920)&(s<17590)&(r<84)&(valley(s)*d>0)&(r<abs(x-river(-z))+63))
  for q in [14740,18350,12280,6350,2575,17476,5710]:
   keep&=~((abs(s-q)<(259 if q>14000 else 140))&(r<76))
  keep&=~((abs(s-14740)<307)&(r<132))
  keep&=~((abs(s-18350)<275)&(r<92))
 keep&=homes.query(P,distance_upper_bound=7)[0]>6
 P=P[keep];r=r[keep]
 h=ground(P);sz=np.random.uniform(6.3,19.6,len(P))*(1+.17*(mode==2)+.15*dense[keep]-.18*dry[keep])
 sz=np.minimum(sz,(r-5.8)*1.76)
 return np.c_[P[:,0],h,P[:,1],sz]
s=np.random.uniform(-95,21100,44680);d=np.random.choice([-1.,1.],len(s))*np.random.uniform(9,41,len(s))
trees=np.vstack([populate(at(s,d),0),populate(np.random.uniform([-1040,-17200],[680,473],(264000,2)),1),populate(np.random.uniform([-1510,-17720],[1120,1000],(243000,2)),2)])
write('trees',trees)
print(len(trees),'trees',len(houses),'houses',flush=True)
D,I=cKDTree(trees[:,[0,2]]).query(C,distance_upper_bound=28);I=np.minimum(I,len(trees)-1)
shade=np.exp(-(D/(trees[I,3]*.28))**2)
E,_=homes.query(C,distance_upper_bound=24)
shade=np.uint8((1-.51*shade)*(1-.37*np.exp(-(E/6)**2))*255)
shade[idx].tofile('shade.bin')
s=np.random.uniform(-35,21055,96360);d=np.random.choice([-1.,1.],len(s))*(np.random.rand(len(s))**2*8+4.6)
keep=(plaza(s,d)<.32)&(span(s)==0)
s=s[keep];d=d[keep];P=at(s,d)
write('edge',np.c_[P[:,0],ground(P),P[:,1],s,d])
u=np.arange(1350 if overnight else 4500,17000,1.5)
write('water',np.c_[river(u),level(u),-u,width(u),np.interp(u,U,lake)])
u=np.random.uniform(1800 if overnight else 5450,16600,17354)
x=river(u)+np.random.choice([1.,-1.],len(u))*(width(u)+np.random.uniform(-5,9,len(u)))
b=ground(np.c_[x,-u]);keep=(abs(level(u)-b)<4)&(tree.query(np.c_[x,-u])[0]>22)
write('bars',np.c_[x,b,-u,np.random.uniform(.35,2.11,len(u))][keep])

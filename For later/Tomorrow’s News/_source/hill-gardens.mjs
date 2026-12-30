import * as T from 'three'
import {data,rng,at,ease} from './drive.mjs'
const {sin,cos,floor,abs,PI}=Math
export const teaPlots=[[18350,248,74],[17476,87,46],[5710,121,72]]
// Query the final, smoothed triangles, including the steep banks between rows.
// Only triangles in growing regions enter the lookup, once per return world.
export function heights(){
 const v=data('land'),tri=data('tri'),bins=new Map()
 const key=(x,z)=>x+4096*z
 for(let i=0;i<tri.length;i+=3){
  const a=3*tri[i],z=-v[a+2]
  if(!(z>12160&&z<13166||z>14900&&z<16395||z>3950&&z<4435))continue
  const b=tri[i+1]*3,c=tri[i+2]*3
  const l=floor(Math.min(v[a],v[b],v[c])/9),r=floor(Math.max(v[a],v[b],v[c])/9)
  const lo=floor(Math.min(v[a+2],v[b+2],v[c+2])/9),hi=floor(Math.max(v[a+2],v[b+2],v[c+2])/9)
  for(let j=l;j<=r;j++)for(let h=lo;h<=hi;h++){
   const k=key(j,h)
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(i)
  }
 }
 return (s,d,lift=0)=>{
  const [x,,z]=at(s,d)
  for(let i of bins.get(key(floor(x/9),floor(z/9)))||[]){
   const a=3*tri[i],b=3*tri[i+1],c=3*tri[i+2]
   const X=x-v[a],Z=z-v[a+2],dx=v[b]-v[a],dz=v[b+2]-v[a+2],ex=v[c]-v[a],ez=v[c+2]-v[a+2]
   const det=dx*ez-dz*ex
   if(abs(det)<1e-9)continue
   const p=(X*ez-Z*ex)/det,q=(Z*dx-X*dz)/det
   if(p>=-.0001&&q>=-.0001&&p+q<=1.0001)return [x,v[a+1]+p*(v[b+1]-v[a+1])+q*(v[c+1]-v[a+1])+lift,z]
  }
  throw new Error('Missing hillside at '+s+' / '+d)
 }
}
export function hillGardens({lo,hi,plants,green,blocks,bloom,floweringTree,ground,board}){
 const rnd=rng(lo+5642)
 const spray=(s,d,k,w,h)=>{
  const [x,y,z]=ground(s,d,-.11)
  const angle=rnd()*PI,shade=new T.Color(.27,.34,.17),light=new T.Color().setScalar(1.09+rnd()*.39)
  for(let j=0;j<2;j++){
   const a=angle+PI*.5*j,xx=cos(a)*w,zz=sin(a)*w
   const tx=.23*zz,tz=-.23*xx
   plants.quad([x-xx,y,z-zz],[x+xx,y,z+zz],[x+xx+tx,y+h,z+zz+tz],[x-xx+tx,y+h,z-zz+tz],[shade,shade,light,light],(k+.004)/6,0,(k+.996)/6,.499)
  }
  // Lean the heads in the direction of the slope so the top of the
  // meadow remains visible from the high camera as well as the road.
  const radius=w*(k<2?.85:1.03),H=h*(k<2?.67:.72)
  const a=cos(angle)*radius,b=sin(angle)*radius
  const head=(i,j)=>[x+a*i-b*j,y+H+h*(.133*i-.091*j+.062*i*j),z+b*i+a*j]
  const lightTop=light.clone().multiplyScalar(k<2?.75:1.31)
  plants.quad(head(-1,-1),head(-1,1),head(1,1),head(1,-1),lightTop,(k+.004)/6,.501,(k+.996)/6,.999)
  if(k>1&&w>.82){
   const n=angle*4
   const head2=(i,j)=>[x+.47*(a*i-b*j)+.6*w*cos(n),y+H*.86+h*(.17*j+.11*i),z+.47*(b*i+a*j)+.6*w*sin(n)]
   plants.quad(head2(-1,-1),head2(-1,1),head2(1,1),head2(1,-1),light,(k+.004)/6,.501,(k+.996)/6,.999)
  }
 }
 for(const [c,r,maxD] of teaPlots){
  if(hi<c-r-5||lo>c+r+5)continue
  if(c+r>=lo&&c+r<hi&&c===18350)board(c+r,5.85,'चाय बागान','TEA GARDENS','#285848')
  for(let j=0;j<20;j++){
   const D=8.2+j*3.43
   if(D>maxD)break
   const tint=new T.Color([0x739633,0x689131,0x789c37,0x7a9d31,0x85a54a][j%5])
   const row=s=>D+.23*sin(.41*s+j)+1.16*sin(s*.044+.17*j)+.68*cos(.083*s-j*.19)-.94*sin((s-c)*.021)
   const sample=s=>{
    const d=row(s),crest=.85+.18*sin(.47*s+j)+.115*cos(s*2.11)
    const pts=[[-1.31,-.44],[-1.07,crest*.73],[-.62,crest+.11],[.08,crest+.24],[.66,crest+.115],[1.12,crest*.65],[1.23,-.27]]
    return pts.map(([a,b])=>ground(s,d+a,b))
   }
   const length=r-4.35*sin(j*.6)-j*.72
   let prev
   for(let s=lo;s<=hi;s+=2){
    if(abs(s-c)>length||abs(s-c+15*sin(.12*j)+.19*j)%93<4){prev=null;continue}
    const pts=sample(s)
    if(prev)for(let b=0;b<6;b++){
     const k=[.41,.79,1,.91,.77,.41][b]
     const col=tint.clone().multiplyScalar((.89+rnd()*.20)*k)
     green.quad(prev[b],pts[b],pts[b+1],prev[b+1],col)
    }
    if(j<8||rnd()<.63)spray(s,row(s)-.31,j%2,1.74,1.58+rnd()*.45)
    prev=pts
   }
  }
 }
 if(hi<14440||lo>15040)return
 if(lo<=15014&&hi>15014)board(15014,6.8,'फूलों की घाटी','VALLEY OF FLOWERS','#7e3f62')
 // Cluster by slope and altitude, with grass clearings and scattered trees.
 for(let s=Math.max(14447,lo);s<Math.min(hi,15028);s++){
  const f=ease(14447,14514,s)*ease(15028,14965,s)
  for(const side of [-1,1]){
   for(let j=0;j<(side<0?25:10);j++){
    const d=(5.86+Math.pow(rnd(),1.48)*(side<0?70:15))*side,m=s+rnd()
    const patch=sin(m*.081+.21*d)+.59*cos(m*.133-d*.227)+.34*sin(.55*d)
    if(f<rnd()||patch<-.72&&rnd()<.91)continue
    const k=2+Math.min(3,Math.max(0,floor(1.93+1.17*cos(m*.061-d*.095)+.76*sin(d*.167+m*.029)+rnd()*.46)))
    const width=abs(d)<13?.63:1.13
    spray(m,d,k,width*(.8+.61*rnd()),(.64+.51*rnd())*(abs(d)>20?1.56:1.07))
   }
   if(f>.46&&rnd()<(side<0?.051:.018)){
    const d=(side>0?13+6*rnd():14+47*rnd())*side
    floweringTree(blocks,bloom,...ground(s,d,-.12),{scale:1.12+.73*rnd(),seed:s*33+side,color:[0xf49db5,0xffd9ca,0xfff0e2][s%3]})
   }
  }
 }
}

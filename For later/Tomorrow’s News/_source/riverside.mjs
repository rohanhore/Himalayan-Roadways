import {deliveries} from './morning-road.mjs'
import {hillGardens} from './hill-gardens.mjs'
import * as T from 'three'
import {at,route,rng,data,ease} from './drive.mjs'
import {Batch,surface} from './mesh.mjs'
const {sin,cos,PI,abs}=Math
const wood=0x68422f,oak=0xab7441,cream=0xffedbf,iron=0x30393c,water=0x367776
// Small clusters drawn at leaf scale and instanced on crossed, wind-swept cards.
export function gardenMaterial(clock){
 const tex=surface(1536,512,g=>{
  const rnd=rng(222)
  const paint=(x,y,a,b,angle,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle,0,PI*2);g.fill()}
  for(let k=0;k<6;k++){
   g.save();g.translate(k*256,256)
   const hedge=k<2
   for(let i=0;i<(hedge?105:53);i++){
    const x=24+208*rnd(),y=hedge?47+((x-128)/95)**2*33+92*rnd():27+105*rnd()+29*abs(x-128)/118
    g.strokeStyle=['#516424','#3e5221','#81963b'][i%3];g.lineWidth=2.8
    g.beginPath();g.moveTo(x*.82+24,256);g.quadraticCurveTo(x*.82+26+32*(rnd()-.5),171,x,y);g.stroke()
    for(let j=0;j<10;j++){
     const t=j/10,s=j%2?1:-1,X=x*(1-.16*t)+21*t+s*(5+6*rnd()),Y=y+(251-y)*t
     const hue=(k===0?89:k===1?71:91)+19*rnd()
     paint(X,Y,7+9*rnd(),3+5*rnd(),s*(rnd()-.99),'hsl('+hue+', '+(35+36*rnd())+'%, '+(19+24*rnd()+12*(1-t))+'%)')
    }
    if(hedge)continue
    const hue=[0,0,342,40,267,6][k]+(rnd()-.5)*23
    const rad=6+rnd()*7.5
    for(let a=0;a<6;a++){
     const r=a*PI/3,l=k===5?93:48+rnd()*25
     paint(x+.54*rad*cos(r),y+.54*rad*sin(r),rad*.64,rad*.44,r,'hsl('+hue+',89%,'+l+'%)')
    }
    paint(x,y,rad*.35,rad*.33,0,'#ffcc41')
   }
   g.restore()
  }
  // Patches viewed from overhead have a canopy of blossoms, with gaps between stems.
  for(let k=0;k<6;k++){
   g.save();g.translate(k*256+128,128)
   for(let i=0;i<(k<2?310:135);i++){
    const theta=6.283*rnd(),d=102*Math.sqrt(rnd()),x=d*cos(theta),y=d*sin(theta)
    const light=27+17*rnd()
    paint(x,y,8+9*rnd(),4+5*rnd(),theta+rnd(),'hsl('+(71+27*rnd())+',48%,'+light+'%)')
   }
   if(k>1)for(let i=0;i<67;i++){
    const theta=6.283*rnd(),d=111*Math.sqrt(rnd()),x=d*cos(theta),y=d*sin(theta)
    const hue=[0,0,337,40,268,6][k]+(rnd()-.5)*21,rad=8+9*rnd()
    for(let j=0;j<5;j++){
     const a=j*2*PI/5+theta
     paint(x+.49*rad*cos(a),y+.49*rad*sin(a),rad*.66,rad*.4,a,'hsl('+hue+',91%,'+(k===5?94:51+rnd()*17)+'%)')
    }
    paint(x,y,rad*.26,rad*.26,0,'#ffbc28')
   }
   g.restore()
  }
 })
 const m=new T.MeshLambertMaterial({map:tex,vertexColors:true,alphaTest:.32,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.wind=clock
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=min(1.,4.*uv.y*uv.y)*(.039*sin(wind*2.+position.z*.62)+.021*cos(wind*3.4+position.x*.65));`)
 }
 return m
}
export function riverside({ground,lo,hi,blocks,green,plants,bloom,unit,sign,flags,granite,flow,root,people,floweringTree}){
 const rnd=rng(642+lo),within=s=>s>=lo&&s<hi
 const board=(s,d,hi,en,color)=>{
  for(let e of [-1,1])unit(s,d+e*1.36,1.38,.116,2.86,.12,wood)
  sign(s+.081,d,2.45,3.49,hi,en,color)
 }
 const plant=(s,d,h,k,size=1,z=1)=>{
  const [x,y,b]=at(s,d,h),height=(.79+rnd()*.5)*size*z,rx=.74*size,offset=rnd()*PI
  const shade=new T.Color(0x7d8d55),c=new T.Color(0xffffff).multiplyScalar(.84+.33*rnd())
  for(let j=0;j<2;j++){
   const a=offset+PI/2*j,dx=rx*cos(a),dz=rx*sin(a)
   plants.quad([x-dx,y-.083,b-dz],[x+dx,y-.083,b+dz],[x+dx,y+height,b+dz],[x-dx,y+height,b-dz],[shade,shade,c,c],(k+.003)/6,0,(k+.997)/6,.499)
  }
 }
 const fence=(s,d)=>{unit(s,d,.58,.117,1.23,.137,wood);for(let y of [.54,1])blocks.beam(at(s,d,y),at(s+3,d,y),.113,.101,oak)}
 hillGardens({lo,hi,plants,green,blocks,bloom,floweringTree,ground,board})
 // Split plots into roadside tiles. Stagger beds, footpaths and short stone
 // retaining walls to avoid one uninterrupted band of repeated objects.
 for(const [c,r,side,kind] of [[12280,116,0,'field'],[6350,52,-1,'field']]){
  const tea=kind==='tea',flowers=kind==='flowers'
  if(hi<c-r||lo>c+r)continue
  for(let m=Math.max(lo,c-r);m<Math.min(hi,c+r);m++){
   for(const e of side?[side]:[-1,1]){
    const t=m-c+r,p=t%43,i=Math.floor(t/43)+(e<0?4:0),col=i%3?0x72462b:0x5b472d
    if(m%3===0&&p>5)fence(m,13.76*e)
    if(p<4){
     if(p===1&&i%2===0)people(m,e*9.72,at(m,e*9.72,.06),i%3?0xde7039:0xffc36c)
     continue
    }
    const d0=5.52+.58*sin(t*.071)+.13*cos(t*.15)
    const baseY=flowers?0:.1
    for(let j=0;j<5;j++){
     const shift=.45*sin(t/7+.35*j)+.38*sin(t/23)
     const d=(Math.max(5.95,d0)+1.35*j+shift*.48+.27)*e
     const h=baseY+j*(tea?.236:flowers?.055:.129)+.037*sin(t*.31+j)
     if(j===4&&p<11&&i%2)continue
     unit(m,d,h*.5-.131,1.51,h+.31,1.17,col,0,Math.atan(route(m).grade))
     if(j===0&&!flowers)for(let b of [-.26,.26])granite.rock(...at(m+b,d-.72*e,h-.046),.14,.17,.343,0xb89e7f,-route(m).a)
     const k=tea?(j+i)%2:flowers?2+(i+Math.floor((j+.72*sin(m/13))/2)+4)%4:i%3===2?(j%2?3:0):i%2
     const size=flowers?1.04:tea?1.21:.91
     for(let b=0;b<2;b++)plant(m+b*.48-.275,d+(rnd()-.5)*.39,h,k,size,flowers?.95:tea?.84:i%3===2?1.17:.85)
     if(flowers&&j===0&&rnd()<.5)plant(m,d-e*.75,-.08,2+i%4,.65)
    }
    if(flowers&&p===22)floweringTree(blocks,bloom,...at(m,e*12.72,.01),{scale:1.26+rnd()*.48,seed:m+e,color:[0xffcbd1,0xfff0dc,0xe694b1][i%3]})
    if(!flowers&&p===11&&i%3===1){
     const d=e*8.5
     unit(m,d,1.6,.09,3.66,.11,wood)
     unit(m,d,2.37,2.32,.092,.096,wood)
     flags.quad(at(m,d-.48,1.65),at(m,d+.64,1.57),at(m,d+.89,2.45),at(m,d-.92,2.48),0xc46138)
     blocks.rock(...at(m,d,2.85),.27,.33,.29,0xc39157)
     blocks.cylinder(...at(m,d,3.07),.59,.106,.59,0xda9a47)
     blocks.cylinder(...at(m,d,3.24),.32,.281,.32,0xcf9c4f)
    }
   }
  }
  if(within(c+r))board(c+r,6.61*(side||1),tea?'चाय बागान':flowers?'फूलों की घाटी':'सीढ़ीदार खेत',tea?'TEA GARDENS':flowers?'FLOWER VALLEY':'TERRACE FARMS',flowers?'#8d3f58':'#285848')
 }
 for(const {u,name,hi,r} of deliveries)if(within(u)){
  board(u+r*10+8,6.12,hi,name.toUpperCase(),'#91482c')
  for(let j=-r;j<=r;j++){
   people(u+j*10,10.12)
   if(u===8055)for(let i=-4;i<=4;i++)plant(u+j*10+.86*i,8.33,1.43,2+(i+4)%2,.84,1.08)
  }
 }
 if(within(15660)){
  board(15720,7.16,'नदी तट','KAYAK CLUB','#175669')
  for(let m=15606;m<15718;m+=3)fence(m,13.42)
  for(let j=-1;j<=1;j++){
   const s=15663+19*j
   for(let z of [-3.57,3.57])for(let x of [7.52,10.78])unit(s+z,x,1.38,.145,3.05,.15,wood)
   for(let i=0;i<3;i++){
    unit(s,9.15,.34+.89*i,3.42,.153,1.57,wood)
    for(let k=-1;k<=1;k++)blocks.rock(...at(s,9.14+k*1.08,.69+.89*i),.513,.32,3.57,[0xf56f1b,0xe5392c,0xffc536,0x1a8bb4][(j+i+k+4)%4],-route(s).a)
   }
   for(let x of [1,2,3])people(s+4.55+x*.6,6.87+x*.82,undefined,x%2?0xec641c:0xe8b324)
  }
 }
 for(const [market,n] of [[2575,3],[6790,2]])if(within(market)){
  board(market+n*10.54+9,6.65,'फूल मंडी','FLOWER MARKET','#944360')
  const colors=[0x96314c,0x2d7971,0x94384d,0xc47027,0x397f73]
  for(let j=-n;j<=n;j++){
   const s=market+j*10.54,col=colors[j+3]||colors[j-2]
   for(let a of [-1,1])for(let d of [7.77,12.73])unit(s+4.29*a,d,1.65,.149,3.5,.145,wood)
   for(let a=-8;a<=8;a++){
    const y=3.51+.31*cos(a*.21)+.22*sin(j*3.77),x=s+.55*a
    unit(x,10.01,y,6.53,.135,.574,a%4?col:cream,0,0,.13)
    flags.quad(at(x-.27,6.81,y-.74),at(x+.27,6.81,y-.74),at(x+.27,6.81,y-.38),at(x-.27,6.81,y-.38),a%4?col:cream)
    if(a%2===0)for(let k=0;k<6;k++)blocks.rock(...at(x,7.21,y-.55-k*.19),.118,.124,.116,k%3?0xffa912:0xe03b16)
   }
   unit(s,9.21,.58,1.64,1.23,8.17,oak)
   unit(s,9.21,1.24,1.91,.11,8.49,cream)
   for(let a=-5;a<=5;a++){
    const x=s+a*.715
    for(let i=0;i<2;i++){
     const h=i?1.28:0,d=i?8.74:6.18+.30*sin(a)
     blocks.cylinder(...at(x,d,h+.25),.265,.534,.27,i?0x557772:0xbd582f)
     plant(x,d,h+.31,2+(i+j+Math.floor(a/3)+8)%4,.99,1.11)
    }
   }
   people(s-1,10.5);people(s+2.46,7.3)
   if(j%2===0)floweringTree(blocks,bloom,...at(s+5,12.77,.03),{scale:1.4,seed:s|0,color:0xffcede})
  }
 }
 if(within(14110))twinFalls(root,granite,flow)
}
function twinFalls(root,stones,{sheets,spray}){
 const stream=new Batch(),mist=new Batch(),rnd=rng(6512)
 // A split vertical cataract over a basalt outcrop on the right of the bus.
 const point=(x,h,d)=>at(14110+x,-d,h)
 for(let j=-14;j<=14;j++){
  const x=j*1.11,y=27+3*sin(j*.41)+rnd()*3-13*(j/15)**4
  for(let b=0;b<9;b++){
   const f=b/8
   stones.rock(...point(x,f*y-.65,11.53+f*5.81+1.2*sin(j*.58)+rnd()),2.02,4.72,2.03+rnd(),0x958478,rnd()*6,rnd()*.25)
  }
 }
 for(let a of [-1,1]){
  const H=a===1?28:23
  for(let i=0;i<17;i++){
   const offset=(rnd()-.5)*3.61,w=.41+rnd()*1.1
   function fall(f,k){
    const d=13.65-5.61*f-.84*sin(PI*f)
    const x=3.18*a+offset+.79*sin(3*f+a)+k*w*(1+1.02*f)+.205*sin(f*27+i)+.61*f*f*sin(i*7.1)
    return point(x,-3.09+(H+3.09)*(1-f*f),d+.31*sin(i)+.18*sin(17*f+i))
   }
   for(let n=0;n<26;n++){
    const f=n/26,t=(n+1)/26
    stream.quad(fall(f,-.5),fall(f,.5),fall(t,.5),fall(t,-.5),0xd1e8f3,0,3*f+i*.33,1,3*t+i*.33)
   }
  }
  for(let k=0;k<329;k++){
   const x=3.18*a+5*(rnd()-.5),d=6.1+2.42*rnd(),h=-2.9+rnd()*2.16,r=.31+1.12*rnd()
   mist.quad(point(x-r,h-r,d-.5*r),point(x+r,h-r,d+.5*r),point(x+r,h+r,d+.5*r),point(x-r,h+r,d-.5*r),new T.Color(rnd(),rnd(),rnd()))
  }
 }
 stream.add(root,sheets).renderOrder=2;mist.add(root,spray).renderOrder=3
}

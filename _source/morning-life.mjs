import {deliveries} from './morning-road.mjs'
import * as T from 'three'
import {at,route,rng,data,ease} from './drive.mjs'
import {Batch} from './mesh.mjs'
const {PI,sin,cos,abs}=Math
const iron=0x243239,skin=0xb97953,wood=0x714725,white=0xffefd2
function node(parent){
 const n=new T.Group();parent.add(n);return n
}
function piece(parent,b){
 const o=b.add(parent);if(o){o.castShadow=true;o.receiveShadow=true}
}
function movingBeam(parent,width,depth,color){
 const b=new Batch()
 b.box(0,0,0,width,depth,1,color)
 const mesh=b.add(parent)
 return (a,b)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b)
  mesh.position.lerpVectors(p,q,.5);mesh.scale.z=p.distanceTo(q)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.sub(p).normalize())
 }
}
function watercraft(scene){
 const water=data('water'),step=water[7]-water[2]
 const lookup=z=>{
  const q=(z-water[2])/step,k=Math.floor(q)*5,t=q%1
  return [0,1,3].map(i=>water[k+i]+t*(water[k+5+i]-water[k+i]))
 }
 // Slender asymmetric hulls, a two-bladed paddle, a rolling wake on each side.
 const boats=[]
 for(let j=0;j<8;j++){
  const boat=node(scene),rower=node(boat),oar=node(rower),b=new Batch(),torso=new Batch(),stick=new Batch()
  const paint=[0xf88310,0x119ebe,0xdf2b15,0xebc834][j%4]
  const hull=(t,a)=>{
   const w=.496*(1-t*t),z=2.47*t
   return [w*cos(a),.105+.192*sin(a)+.17*t*t,z]
  }
  for(let n=-10;n<10;n++)for(let k=0;k<10;k++){
   const p=k*PI*.2,q=p+PI*.2
   b.quad(hull(n/10,p),hull(n/10,q),hull((n+1)/10,q),hull((n+1)/10,p),k>=5?white:paint)
  }
  b.rock(0,.254,-.13,.417,.112,.674,iron)
  for(const k of [-1,1])for(let i=0;i<17;i++){
   const s=i*.16
   b.rock(k*(.47+s*.35),.041,-.6-s,.032+.023*sin(i),.028,.093,0xdce7d9)
  }
  torso.rock(0,.663,-.24,.314,.513,.282,0xfc6121)
  torso.rock(0,1.187,-.143,.2,.228,.213,skin)
  torso.rock(0,1.326,-.159,.242,.159,.277,paint)
  for(let k of [0,1])torso.box(0,.53+k*.24,-.225,.596,.088,.485,iron)
  stick.box(0,0,0,2.43,.054,.054,iron)
  for(let e of [-1,1]){
   stick.rock(e*1.38,0,0,.391,.115,.074,0xffd928)
   stick.beam([e*.42,0,0],[e*.274,-.038,-.44],.127,.145,0x20354c)
  }
  piece(boat,b);piece(rower,torso);piece(oar,stick)
  oar.position.set(0,.876,.243)
  boats.push({boat,rower,oar,j})
 }
 return (u,t)=>{
  for(const {boat,rower,oar,j} of boats){
   const high=j<3
   boat.visible=high?u>16530&&u<17800:u>14880&&u<16260
   if(!boat.visible)continue
   const start=high?-14966:-13665
   const phase=t*2*PI/112+j*.17,stroke=t*3.36+j*1.34
   const z=start+(high?114:161)+sin(phase)*(high?86:132)+12*(j%3)
   const [x,y,width]=lookup(z),dir=lookup(z+2)[0]-x
   const lateral=(.42*cos(phase)+.11*(j%3-1))*width
   boat.visible=width>8
   boat.position.set(x+lateral,y+.037+.031*sin(stroke*2),z)
   boat.rotation.set(.03*sin(stroke),Math.atan2(dir*cos(phase)-.18*sin(phase),2*cos(phase)),.074*cos(stroke),'YXZ')
   rower.rotation.y=.35*cos(stroke);oar.rotation.z=.72*sin(stroke)
  }
 }
}
export function bicycle(scene,i,bag,coat,helmet,parkedOnly=false){
 const cycle=node(scene),b=new Batch(),wheels=[]
 const color=coat??[0xff8118,0x1ea2b9,0xc4407f,0xd1da26][i%4]
 for(const e of [-1,1]){
  const spin=node(cycle),w=new Batch()
  spin.position.set(0,.36,.55*e)
  for(let j=0;j<20;j++){
   const point=a=>[0,.34*cos(a*PI/10),.34*sin(a*PI/10)]
   w.beam(point(j),point(j+1),.054,.052,iron)
   if(!(j%2))w.beam([0,0,0],point(j),.014,.014,0x9ca5a1)
  }
  piece(spin,w);wheels.push(spin)
 }
 for(let [a,v] of [[[.36,-.55],[.32,0]],[[.32,0],[.91,.4]],[[.36,-.55],[.9,-.17]],[[.9,-.17],[.91,.4]],[[.32,0],[.94,-.17]],[[.36,.55],[1.07,.38]]])b.beam([0,...a],[0,...v],.062,.065,color)
 b.box(0,.955,-.163,.18,.103,.26,iron);b.box(0,1.09,.39,.53,.049,.046,iron)
 const legs=[]
 if(!parkedOnly){
 b.beam([0,1,-.163],[0,1.42,.168],.353,.299,color)
 b.rock(0,1.039,-.15,.165,.14,.17,iron)
 b.rock(0,1.552,.224,.124,.166,.137,skin)
 b.rock(0,1.659,.232,.16,.096,.204,helmet??white)
 for(let k of [-1,1]){
  b.beam([k*.14,1.37,.17],[k*.23,1.21,.22],.11,.103,color)
  b.beam([k*.23,1.21,.22],[k*.21,1.076,.409],.091,.087,skin)
  legs.push([k,movingBeam(cycle,.142,.143,iron),movingBeam(cycle,.088,.091,skin),movingBeam(cycle,.098,.092,white)])
 }
 if(bag){
  b.box(0,1.34,-.22,.50,.53,.28,bag)
  b.box(0,1.46,-.38,.5,.035,.047,0x442d28)
  b.box(0,1.46,-.41,.1,.12,.05,0xf8c262)
 }
 }
 piece(cycle,b)
 return (u,t,park)=>{
  const c=i<3?14740:i<6?12280:6350,span=c===6350?46:c===14740?178:92
  cycle.visible=!!park||abs(c-u)<span+217
  if(!cycle.visible)return
  const length=2*span,dist=(t*4.14+i*5.86+span*.53)%length,m=c+span-dist
  const side=c===6350?-1:c===14740?1:-1
  const d=4.96*side
  if(park){
   cycle.position.set(...at(park.s,park.d,0))
   cycle.rotation.set(0,-route(park.s).a+.31,-.08,'YXZ')
   cycle.scale.setScalar(1.08)
  }else{
  cycle.position.set(...at(m,d,-.035))
  cycle.rotation.set(-Math.atan(route(m).grade),-route(m).a,.033*sin(dist),'YXZ')
  cycle.scale.setScalar(.98*ease(0,4,Math.min(dist,length-dist)))
  }
  wheels.forEach(w=>w.rotation.x=dist/.34)
  for(let [e,thigh,leg,shoe] of legs){
   const f=dist/1.04,foot=[e*.129,.33+.156*e*cos(f),.146*e*sin(f)]
   const knee=[e*.14,.69+.109*e*cos(f),.22+.083*e*sin(f)]
   thigh([e*.113,1.02,-.139],knee);leg(knee,foot);shoe(foot,[foot[0],foot[1],foot[2]+.169])
  }
 }
}
function crate(box,x,y,z,k,index){
 const color=[[0xd73217,0x86a82b,0xffa62e],[0xaa1819,0xdee053,0xda3622],[0xe36812,0xffb710,0xe4510f],[0xef8d48,0xe06339,0xffb257]][index][k%3]
 box.box(x,y,z,.79,.34,.57,0xaa713a)
 for(let i of [-1,1]){
  box.box(x+i*.371,y+.04,z,.056,.41,.624,0xe1ae67)
  for(let h of [0,1])box.box(x,y+.173*h,z+i*.287,.783,.088,.05,0xe5a764)
 }
 for(let i=-1;i<=1;i++)for(let n of [-.121,.121])box.rock(x+i*.231,y+.182,z+n,.128,.128,.128,color)
}
function unloading(scene,site,index){
 const {u:bay}=site
 const load=(b,x,y,z,k)=>crate(b,x,y,z,k,index)
 const group=node(scene),truck=new Batch(),stand=new Batch(),cargo=new Batch(),man=new Batch(),walker=node(group),basket=node(walker)
 group.position.set(...at(bay));group.rotation.set(Math.atan(route(bay).grade),-route(bay).a,0,'YXZ')
 // The road in local space is +z. The lorry occupies the left-hand lane.
 truck.box(2.86,.65,0,2.42,.6,7.16,iron)
 truck.box(2.86,1.57,2.53,2.44,2.11,2.31,site.color)
 truck.box(2.86,2.54,2.52,2.47,.98,2.19,0x23424b)
 truck.box(2.86,3.054,2.46,2.6,.176,2.34,0xffb643)
 truck.box(2.86,1.16,-1.14,2.54,.21,5.19,wood)
 for(let e of [-1,1]){
  for(let z of [-2.49,2.55])truck.cylinder(2.86+1.14*e,.509,z,.519,.29,.519,iron,0,0,PI/2)
  for(let j=0;j<3;j++)truck.box(2.86+1.241*e,1.38+j*.24,-1.19,.106,.191,5.08,j===1?0xf99117:0xc93f1c)
  truck.box(2.86+e*.942,.919,-3.74,.283,.263,.08,0xff3218)
 }
 for(let k=0;k<6;k++)for(let j=-1;j<=1;j++)for(let h=0;h<(k+j+5)%3+1;h++)load(truck,2.86+j*.81,1.47+h*.417,.76-k*.75,k+h)
 for(let j=0;j<6;j++){
  const z=-9+j*3.12,x=j===0?2.34:j===1?1.34:.56
  truck.box(x,.076,z,.54,.126,.54,iron)
  for(let k=0;k<5;k++)truck.cylinder(x,.156+k*.146,z,.226-.036*k,.15,.226-.036*k,k%2?white:0xf95010)
 }
 for(let j=-site.r;j<=site.r;j++){
  const z=j*10
  for(let e of [-1,1])for(let d of [7.57,11.83])stand.box(d,1.76,z+e*4,.133,3.73,.131,wood)
  const cloth=j%3===0?site.awning:j%2?site.color:[0x337165,0xc48135,0x913448,0xb65236][index]
  const top=3.66+.17*sin(j*5+index)
  for(let k=-7;k<=7;k++){
   const dye=(k+index)%3?cloth:white
   stand.box(9.61,top,z+k*.565,6.37,.121,.574,dye,0,0,.12)
   stand.box(6.47,top-.51,z+k*.565,.091,.31+.071*cos(k*3.1),.572,dye)
  }
  if(index===2)for(let n=-9;n<=9;n++)for(let k=0;k<4+3*cos(n*.72);k++)
   stand.rock(6.59,3.13-.21*k,z+n*.43,.14,.14,.143,k%3===0?0xff9e0a:0xec5714)
  stand.box(8.57,.54,z,1.66,1.13,7.78,wood)
  for(let k=-5;k<=5;k++)for(let n=0;n<2;n++)load(stand,8.31+n*.83,1.315,z+k*.64,k+j+n+13)
 }
 for(let j=-3;j<=3;j++)for(let n=0;n<3;n++)load(stand,6.4,.17+.41*n,j*.63,j+n+4)
 for(let j=0;j<3;j++)load(stand,4.72,.195+.41*j,-3.69,j)
 man.box(0,1.172,0,.43,.664,.321,site.awning)
 man.rock(0,1.662,0,.169,.218,.179,skin);man.rock(0,1.83,0,.186,.102,.209,0x266153)
 for(let e of [-1,1])man.beam([.208*e,1.418,0],[.42*e,1.029,.338],.13,.13,skin)
 load(cargo,0,1.125,.414,1)
 const delivery=node(group);piece(delivery,truck);piece(group,stand);piece(walker,man);piece(basket,cargo)
 const legs=[-1,1].map(k=>[k,movingBeam(walker,.159,.174,0x243445),movingBeam(walker,.143,.142,0x323344)])
 return (u,t,race)=>{
  walker.visible=delivery.visible=!race
  group.visible=abs(u-bay)<417
  if(!group.visible)return
  const f=(t*.149+index*.217)%1,r=ease(.04,.405,f)-ease(.535,.908,f),step=sin(t*8.4)
  walker.position.set(2.84+3.68*r,.027*abs(step),-4.83+.96*r)
  walker.rotation.y=(ease(.012,.092,f)-ease(.42,.53,f))*1.52-(ease(.49,.596,f)-ease(.89,.991,f))*1.65
  basket.visible=f<.462
  for(let [e,upper,lower] of legs){
   const knee=[e*.103,.49+.05*step*e,.089+.147*step*e]
   upper([e*.108,.934,0],knee);lower(knee,[e*.13,.095+.057*cos(t*8.4)*e,.314*step*e])
  }
 }
}
export function morningLife(scene){
 const update=[watercraft(scene),...deliveries.map((site,i)=>unloading(scene,site,i)),...Array.from({length:8},(_,i)=>bicycle(scene,i))]
 return (u,t,race)=>{for(let i=0;i<update.length;i++)update[i](u,t,i>0&&i<=deliveries.length?race:undefined)}
}

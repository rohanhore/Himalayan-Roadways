import * as T from 'three'
import {at,route} from './drive.mjs'
import {Batch} from './mesh.mjs'
const wood=0x683c23,oak=0xb77740,stone=0x837268,steel=0x2d4143,ivory=0xfce2b6,teal=0x186c70
const {sin,cos,PI}=Math
// A pair of towers with anchored backstays and two suspended main spans.
export function luhri(c,w,unit,beam){
 const dx=w/2-9
 for(let e of [-1,1]){
  const d=e*4.87
  for(let a of [-1,1]){
   let x=c+a*dx
   unit(x,d,7.48,.86,16.28,.99,teal)
   for(let y of [1.9,10,13.6,15.48])unit(x,d,y,1.02,.44,1.25,ivory)
   unit(x,d,.4,1.1,1.96,1.93,stone)
   beam(x,d,15.19,c+a*(dx+14),e*5.78,.3,.198,steel)
   if(e===1){
    for(let h of [10.7,14.63])beam(x,-d,h,x,d,h,.62,teal)
    for(let j=0;j<4;j++)beam(x,-d+j*2.435,j%2?14.6:10.7,x,-d+(j+1)*2.435,j%2?10.7:14.6,.23,ivory)
   }
  }
  const h=t=>3.52+11.67*t*t
  for(let j=-10;j<10;j++){
   const s=c+j*dx/10,t=s+dx/10
   beam(s,d,h(j/10),t,d,h((j+1)/10),.22,ivory)
   if(j>-10)beam(s,d,.67,s,d,h(j/10),.081,steel)
  }
  for(let h of [.29,.86,1.35])beam(c-w/2,d,h,c+w/2,d,h,h===.86?.07:.19,teal)
  for(let j=-24;j<=24;j++)unit(c+j*w/48,d,.68,.13,1.4,.16,ivory)
 }
}
export function morningStops({contains,unit,blocks,flags,falls,beam,sign,people,post}){
 const boulder=(s,d,h,a,b,l,col)=>blocks.rock(...at(s,d,h),a,b,l,col,-route(s).a)
 const flagColors=[0xf8b835,0x1f8487,0xb63041,ivory,0x3876bd]
 function fence(s,d,n){
  for(let j=-n;j<=n;j++){
   const p=s+2.6*j
   unit(p,d,.57,.18,1.25,.16,wood)
   if(j<n)for(let y of [.46,1])beam(p,d,y,p+2.6,d,y,.123,oak)
  }
 }
 if(contains(17285)){
  fence(17285,-13.5,9)
  for(let j=-2;j<=2;j++){
   const s=17285+j*8
   unit(s,-10,.47,1,.18,3.2,oak)
   unit(s,-9.57,.86,.11,.46,3.2,wood)
   for(let e of [-1,1])unit(s+e,-10,.22,.77,.58,.15,wood)
   unit(s,-13.49,2.68,.099,5.47,.105,steel)
   for(let k=0;k<4;k++){
    const h=5.33-k*.78
    flags.quad(at(s,-13.49,h-.66),at(s,-14.86,h-.77),at(s,-15,h-.15),at(s,-13.49,h),flagColors[(k+2+j)%5])
   }
  }
  people(17290,-11.48);people(17291,-11.36)
  post(17305,-6.63,'सवेरा','FIRST LIGHT','#653e59')
 }
 if(contains(11110)){
  const s=11110
  fence(s,13.85,17)
  unit(s,10.55,2.69,5.86,5.73,11.8,0xcaa372)
  for(let i=0;i<12;i++)for(let j=0;j<5;j++)unit(s+i-5.5,7.58,.185+j*.38,.22,.36,.98,[stone,0x776862,0x958680][(i+j*4)%3])
  for(let e of [-1,1]){
   unit(s,10.55+1.83*e,5.97,4.02,.26,13.23,0x41454b,0,0,-e*.36)
   for(let i=0;i<10;i++)unit(s+e*5.89,10.55,5.44+i*.12,6-i*.58,.148,.18,i%2?wood:oak)
   for(let h of [2.2,5.14])unit(s,10.55,h,6.22,.27,12.15,wood)
   for(let j=0;j<5;j++)unit(s+e*5.73,8.07+j*1.2,3.6,.14,3.35,.66,wood)
   unit(s+e*3.92,7.53,3.7,.21,2.1,1.62,0x162933)
   unit(s+e*3.92,7.35,3.66,.13,.12,1.63,ivory)
   unit(s+e*3.92,7.35,3.66,.13,2.1,.15,ivory)
  }
  sign(s+6.33,10.53,3.95,4.12,'घराट','WATER MILL','#7f3326')
  // Raised millrace, stream and outlet. Wheel axis runs across the road.
  for(let j=0;j<6;j++){
   const m=s-4.6-j*4.5
   unit(m,6.69,2.59,.25,5.37,.25,wood)
   if(j<5)beam(m,6.69,4.57,m-4.5,6.69,2.41,.14,wood)
  }
  for(let d of [6.08,7.34])beam(s-2,d,5.27,s-27.6,d,6.1,.27,oak)
  unit(s-14.75,6.71,5.07,1.41,.18,25.55,wood,0,-.032)
  falls.quad(at(s-1.78,6.18,.23),at(s-1.78,7.24,.23),at(s-1.98,7.24,5.41),at(s-1.98,6.18,5.41))
  falls.quad(at(s-27.4,6.18,6.13),at(s-27.4,7.23,6.13),at(s-2,7.23,5.39),at(s-2,6.18,5.39))
  unit(s,6.64,.12,1.73,.23,10.28,0x488889)
  for(let d of [5.73,7.49])unit(s,d,.11,.19,.65,10.45,stone)
  for(let j=0;j<13;j++)boulder(s+7+.48*(j%6),8+Math.floor(j/6),.42,.4,.57,.43,0xe3c698)
  people(s+6.76,7.31);people(s+9.72,6.87)
  post(s+27,5.63,'घराट','WATER MILL','#854127')
 }
 if(contains(8950)){
  fence(8950,13.82,17)
  for(let i=-4;i<=4;i++){
   const s=8950+8.7*i
   unit(s,7.34,.89,2.43,.23,4.47,i%2?teal:0xbd5324)
   for(let j of [-1,1])for(let e of [-1,1]){
    blocks.cylinder(...at(s+j*1.34,7.34+e*1.14,.47),.49,.24,.49,steel,-route(s).a,0,PI/2)
    unit(s+j*1.96,7.34+e,1.82,.103,2.56,.103,wood)
   }
   for(let j=-5;j<=5;j++)unit(s+j*.434,7.34,3.18,2.73,.21,.44,j%2?ivory:(i%2?teal:0xd33e30),0,0,.07)
   for(let j=-2;j<=2;j++){
    const u=s+j*.81
    unit(u,7,1.19,1.22,.34,.769,oak)
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)boulder(u+.218*a,7+.33*b,1.398,.123,.134,.14,(j+i)%4?0xc52020:0xe5af28)
   }
   if(i%2)people(s+2.92,6.53)
  }
  post(8992,6.85,'बाग़','ORCHARD LANE','#852d41')
 }
 if(contains(5020)){
  fence(5020,13.77,13)
  for(let j=-3;j<=3;j++){
   const s=5020+9.51*j,d=9.74+.52*sin(j*3.5),col=[0xe3a338,teal,0xc75330,0x804c65,0x668942,0x247899,0xca8736][j+3]
   unit(s,d,.08,5.91,.24,7.21,oak)
   for(let e of [-1,1]){
    unit(s+e*1.41,d,1.78,5.27,.12,4.26,col,0,-e*.839)
    unit(s,d+e*2.32,1.83,.112,3.36,.11,wood)
    for(let k=0;k<11;k++){
     const w=2.68-k*.225
     for(let a of [-1,1])unit(s+a*w*.57,d+e*2.32,.31+k*.288,.091,.33,w*.87,e===1?col:ivory)
    }
    for(let a of [-1,1])beam(s,d+e*2.36,3.36,s+a*3.63,d+e*3.35,.14,.035,ivory)
   }
   unit(s,d,3.34,5.65,.14,.15,wood)
   if(!(j%2))people(s+3.69,6.12)
  }
  post(5054,6.53,'शिविर','CANVAS CAMP','#83412c')
 }

}

export function mill(scene){
 const hub=new T.Group(),wheel=new T.Group(),b=new Batch()
 hub.position.set(...at(11110,6.74,2.82))
 hub.rotation.y=-route(11110).a
 const point=(i,x,r)=>[x,r*cos(i*PI/12),r*sin(i*PI/12)]
 for(let i=0;i<24;i++){
  b.box(...point(i,0,2.29),1.29,.53,.106,oak,0,i*PI/12)
  for(let e of [-.51,.51]){
   b.beam(point(i,e,2.13),point(i+1,e,2.13),.17,.196,wood)
   b.beam(point(i,e,2.39),point(i+1,e,2.39),.11,.116,steel)
   if(!(i%3))b.beam([e,0,0],point(i,e,2.29),.167,.16,wood)
  }
 }
 b.cylinder(.53,0,0,.41,2.84,.41,wood,0,0,PI/2)
 b.cylinder(-.925,0,0,.24,.13,.24,steel,0,0,PI/2)
 b.add(wheel).castShadow=true;hub.add(wheel);scene.add(hub)
 return (u,time)=>{hub.visible=Math.abs(u-11110)<430;wheel.rotation.x=time*.58}
}

// Keep the aircraft above the middle of the wide water, independent of the camera.
export function paragliders(scene,water){
 const river=z=>{
  const origin=water[2],step=water[7]-origin,i=(z-origin)/step,k=5*Math.floor(i),f=i%1
  return [water[k]*(1-f)+water[k+5]*f,water[k+1]*(1-f)+water[k+6]*f]
 }
 const wings=[0xf84723,0x116493].map((paint,index)=>{
  const b=new Batch(),group=new T.Group()
  const canopy=(i,r)=>[i*.82,10.9-4.45*(i/10)**2+.42*sin(r*PI),(.84+5*r)*(1-.6*(i/10)**2)+.024*i*i]
  for(let i=-10;i<10;i++){
   for(const [u,v] of [[0,.14],[.14,.44],[.44,.83],[.83,1]]){
    const tone=Math.abs(i+.5)<1||u===.44&&Math.abs(i+.5)>3?ivory:u===0?0xffbb31:paint
    b.quad(canopy(i,u),canopy(i+1,u),canopy(i+1,v),canopy(i,v),tone)
   }
   b.beam(canopy(i,0),canopy(i+1,0),.24,.33,paint)
   if(i%2===0)for(let j of [.18,.84])b.beam(canopy(i,j),[Math.sign(i)*.35,.63,2.52],.034,.034,steel)
  }
  b.rock(0,0,2.52,.52,.89,.68,0x202433)
  b.rock(0,.92,2.49,.31,.324,.32,0xf4db80)
  for(let e of [-1,1]){
   b.beam([.25*e,.26,2.5],[.52*e,.98,2.4],.19,.17,paint)
   b.beam([.19*e,-.47,2.44],[.21*e,-1.16,1.54],.22,.21,steel)
  }
  b.add(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  scene.add(group);return group
 })
 return (u,time)=>{
  for(let i=0;i<wings.length;i++){
   const node=wings[i]
   node.visible=u>4100&&u<6190
   if(!node.visible)continue
   const a=.049*time+PI*i,z=-3750+177*i+87*sin(a),[x,h]=river(z)
   node.position.set(x+24*cos(a),h+66+i*16+5*cos(2*a),z)
   node.rotation.set(.02*sin(a),.41*sin(a)+.1,.19*cos(a))
  }
 }
}

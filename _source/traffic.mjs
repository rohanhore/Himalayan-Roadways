import {vehicle} from './vehicle.mjs'
import {route,clamp,ease,lerp} from './drive.mjs'
export function traffic(scene){
 const fleet=['taxi','bus','car','lorry','car','taxi','lorry','bus'].map((kind,i)=>{
  const car=vehicle(kind,i)
  scene.add(car.group)
  return car
 })
 const stationary=[[51,8.32,'bus'],[10028,8.18,'taxi'],[20925,-8.12,'bus']].map(([s,d,kind])=>{
  let m=vehicle(kind,3);scene.add(m.group);m.move(s,d,d>0?Math.PI:0)
  return {m,s}
 })
 function positions(s,t){
  let n=0,first=Infinity
  for(let j=-1;j<=1;j++){
   const base=2560*(Math.floor((s+t*11)/2560)+j)-t*11
   for(let [i,x] of [103,348,791,1263,1449,1876,2274,2367].entries()){
    let at=x+base
    if(at<-55||at>21085||Math.abs(at-s)>1170)continue
    if(at>=s-8&&at<s+80)first=Math.min(at-s,first)
   }
  }
  return first
 }
 function move(s,t){
  const p=route(s)
  let base=Math.floor((s+t*11)/2560)*2560-t*11
  for(let [i,x] of [103,348,791,1263,1449,1876,2274,2367].entries()){
   let u=base+x
   if(u<s-1280)u+=2560
   if(u>s+1280)u-=2560
   let q=route(u),o=fleet[i]
   o.group.visible=u>=-55&&u<21085&&Math.hypot(p.x-q.x,p.z-q.z)<420
   if(o.group.visible)o.move(u,2.07+.18*Math.sin(u*.032),Math.PI)
  }
  for(let o of stationary)o.m.group.visible=Math.abs(s-o.s)<460
 }
 return {move,positions}
}

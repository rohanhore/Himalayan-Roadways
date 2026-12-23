import {vehicle} from './vehicle.mjs'
import {route,kinds} from './drive.mjs'
export function traffic(scene){
 const fleet=kinds.map((kind,i)=>{
  const car=vehicle(kind,i)
  scene.add(car.group)
  return car
 })
 const stationary=[[51,8.32,'bus'],[10028,8.18,'taxi'],[20925,-8.12,'bus']].map(([s,d,kind])=>{
  let m=vehicle(kind,3);scene.add(m.group);m.move(s,d,d>0?Math.PI:0)
  return {m,s}
 })
 function move(r,home){
  const s=home?9167:r.s,p=route(s)
  for(const c of r.fleet){
   const o=fleet[c.id],u=c.s
   if(home||u< -55||u>21085||Math.abs(u-s)>1030){o.group.visible=false;continue}
   let q=route(u)
   o.group.visible=Math.hypot(p.x-q.x,p.z-q.z)<445
   if(o.group.visible)o.move(u,c.d,c.dir>0?0:Math.PI,c.brake,c.yieldFor>0&&Math.floor(3.2*r.elapsed)%2===0)
  }
  for(let o of stationary)o.m.group.visible=Math.abs(s-o.s)<460
 }
 return {move}
}

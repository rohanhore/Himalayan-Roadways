import {stands,marker} from './stands.mjs'
import {at,clamp} from './drive.mjs'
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
 const showStop=stands(scene)
 let coach,tag
 function move(r,home){
  showStop(home?null:r)
  if(coach)coach.group.visible=tag.visible=false
  const x=r.rival
  if(!home&&x&&!x.standby&&!r.result){
   if(!coach){coach=vehicle('bus',1,false,true);scene.add(coach.group);tag=marker(scene)}
   const u=x.s,d=x.d
   const dist=Math.abs(u-r.s)
   coach.group.visible=dist<465
   if(coach.group.visible)coach.move(u,d,x.turn,x.brake,Math.floor(x.time*4)%2===0?x.signal:0)
   if(!x.arrived&&dist<155){
    const w=clamp((u-r.s+15)*.123,3.38,16)
    tag.visible=true;tag.position.set(...at(u,d,4.27+w*.19));tag.scale.set(w,w*.30,1)
   }
  }
  const {dir,physical}=r.path,s=home?9167:r.u,p=route(s)
  for(let i=r.fleet.length;i<fleet.length;i++)fleet[i].group.visible=false
  for(const c of r.fleet){
   if(!fleet[c.id]){const m=vehicle(c.kind,c.id);scene.add(m.group);fleet[c.id]=m}
   const o=fleet[c.id],u=physical(c.s)
   if(home||u< -55||u>21085||Math.abs(u-s)>1030){o.group.visible=false;continue}
   let q=route(u)
   o.group.visible=Math.hypot(p.x-q.x,p.z-q.z)<445
   if(o.group.visible)o.move(u,c.d*dir,c.dir*dir>0?0:Math.PI,c.brake,c.yieldFor>0&&Math.floor(3.2*r.elapsed)%2===0,0,0,dir<0)
  }
  for(let o of stationary)o.m.group.visible=Math.abs(s-o.s)<460
 }
 return {move}
}

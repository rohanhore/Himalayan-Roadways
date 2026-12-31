import * as T from 'three'
import {Batch,surface,decal} from './mesh.mjs'
import {vehicle} from './vehicle.mjs'
import {teams,gridOffset,startLine,sprintFinish} from './grand-prix.mjs'
import {at,route} from './drive.mjs'
import {reaction} from './driving.mjs'

function gantry(parent,start){
 const root=new T.Group();parent.add(root)
 const steel=new Batch()
 for(const side of [-1,1]){
  const x=side*4.94
  steel.box(x,2.88,0,.31,5.8,.45,0x292e43)
  steel.box(x,.35,0,.64,.7,.69,0xff673c)
  for(let n=1;n<8;n++)steel.box(x,n*.52+.51,.0,.32,.17,.47,n%2?0xeeeeee:0xe54334)
 }
 steel.box(0,5.73,0,10.27,1.38,.5,0x101e35)
 steel.add(root)
 const board=surface(1536,216,(ctx,w,h)=>{
  ctx.fillStyle='#11182b';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#ff6246';ctx.fillRect(0,h-11,w,11)
  ctx.fillStyle='white'
  for(let a=0;a<6;a++)for(let b=0;b<4;b++)if((a+b)%2){
   for(const x of [0,w-324])ctx.fillRect(x+54*a,54*b,54,54)
  }
  ctx.textAlign='center'
  ctx.font='italic 700 115px Title';ctx.fillText(start?'PAHAADI GP':'FINISH',w/2,165,824)
  ctx.fillStyle='#ffb68c';ctx.font='700 36px Title';ctx.fillText(start?'K A L P A    /    G R I D':'H I M A L A Y A N    R O A D W A Y S',w/2,52,792)
 })
 decal(root,board,10.26,1.377,0,5.73,-.26,Math.PI)
 const lamps=[]
 if(start)for(const x of [-1.4,-.7,0,.7,1.4]){
  const lens=new T.Mesh(new T.BoxGeometry(.46,.3,.22),new T.MeshBasicMaterial({color:0xffffff}))
  lens.position.set(x,4.82,-.1);root.add(lens);lamps.push(lens)
 }
 return (s,r)=>{
  root.visible=Math.abs(r.s-s)<450
  if(!root.visible)return
  const u=21000-s,p=route(u)
  root.position.set(...at(u));root.rotation.y=-p.a
  lamps.forEach((m,i)=>m.material.color.set(!r.gp.count?0x51ffdf:i<5-r.gp.count*1.35?0xff3821:0x402633))
 }
}
function tape(parent,start){
 const geometry=new T.BufferGeometry(),p=[],col=[]
 for(let k=0;k<2;k++)for(let i=0;i<16;i++){
  const x=i*.514-4.112,z=k*.51,c=new T.Color((i+k)%2?0xf0e8de:0x1c2531)
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   p.push(...at(21000-start-z-b*.51,x+a*.514,.065))
   col.push(c.r,c.g,c.b)
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 parent.add(mesh)
 return mesh
}
export function createGrid(scene){
 const root=new T.Group(),fleet=[],unused=[]
 scene.add(root)
 const start=gantry(root,true),finish=gantry(root,false),short=tape(root,sprintFinish),long=tape(root,21000)
 tape(root,startLine)
 const pad=new Batch()
 for(let slot=0;slot<6;slot++){
  const u=21000-gridOffset(slot),d=slot%2?-1.93:1.93
  for(const z of [-5.1,5.1]){
   pad.box(...at(u+z,d,.057),2.97,.024,.136,0xece7df,-route(u+z).a)
   for(const x of [-1.43,1.43])pad.box(...at(u+z*.88,d+x,.058),.11,.024,1.25,0xf5b652,-route(u).a)
  }
 }
 pad.add(root,new T.MeshBasicMaterial({vertexColors:true}))
 for(const team of teams.slice(1)){
  const model=vehicle('bus',fleet.length,false,true,false,team)
  root.add(model.group);fleet.push(model)
 }
 // Reuse a small pool of civilian models around the camera. Traffic simulation
 // covers the whole route and so does not depend on the player's location.
 return (r,home)=>{
  const g=r.gp
  root.visible=!!g&&!home
  if(!root.visible)return
  start(startLine,r);finish(g.finish,r)
  long.visible=g.finish===21000;short.visible=!long.visible
  for(const b of g.bots){
   const m=fleet[b.id-1],s=b.s+(b.runout||0)
   m.group.visible=Math.abs(s-r.s)<395&&(!b.dnf||b.age<1.64)&&(!b.finishTime||b.runout<94)
   if(!m.group.visible)continue
   let d=b.d,dist=s
   if(b.dnf){dist+=b.age*b.v*.61;d+=b.side*b.age*7.5}
   const signal=b.lane*d<1.5&&Math.floor(r.elapsed*4)%2===0?b.lane:0
   m.move(21000-dist,-d,Math.PI+b.turn,b.brake,signal,b.roll,b.pitch,true,false,b.steerAngle)
   if(b.dnf){m.group.position.y-=6*b.age*b.age;m.group.rotation.z-=b.side*b.age*1.8}
  }
  for(const p of unused)p.group.visible=false
  for(const c of r.fleet){
   if(Math.abs(c.s-r.s)>385||c.s>21018||c.s< -50)continue
   const key=c.kind+(c.school?'school':'')
   let v=unused.find(o=>!o.group.visible&&o.key===key)
   if(!v){v=vehicle(c.kind,unused.length,false,false,c.school);v.key=key;root.add(v.group);unused.push(v)}
   v.group.visible=true
   const age=c.hornAge-(c.delay??reaction)
   v.move(21000-c.s,-c.d,c.dir>0?Math.PI:0,c.brake,c.yieldFor>0&&Math.floor(r.elapsed*3.2)%2===0,0,0,true,age>=0&&age<.62&&(age<.19||age>.37))
  }
 }
}

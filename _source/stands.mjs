// Race furniture is built on demand and shared between retries.
import * as T from 'three'
import {rng,at,route,clamp} from './drive.mjs'
import {Batch,surface,decal} from './mesh.mjs'
import {passengers} from './places.mjs'
import {towns,hindi,km} from './road.mjs'
import {bay,queues,offer} from './contest.mjs'

function stand(stop,short){
 const root=new T.Group(),end=km[stop],begin=end-bay
 const paint=new Batch(),street=new Batch(),crowd=new Batch(),rest=new Batch()
 const yellow=0xffcf43,ink=0x143334
 function stripe(s,u,d,l){
  paint.quad(at(s,d,.038),at(s,l,.038),at(u,l,.038),at(u,d,.038),yellow)
 }
 for(let i=0;i<bay;i++){
  const s=begin+i
  stripe(s,s+1,-4.15,-3.92)
  if(i%3!==2)stripe(s,s+1,-.51,-.29)
  if(i%6===0)stripe(s,s+.6,-3.92,-3.19)
  street.box(...at(s+.5,-5.72,-.11),2.37,.42,1.1,i%4<2?0x8e8779:0xaaa394,-route(s+.5).a)
 }
 for(const s of [begin,begin+1,end-1.6,end-.6])stripe(s,s+.56,-4.1,-.31)
 paint.add(root,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
 const a=begin-(stop===1||stop===4?8:2)
 for(let y=0;y<8;y++)street.box(...at(a,-5.22,.21+y*.41),.14,.41,.14,y%2?ink:yellow)
 const map=surface(512,320,(g,w,h)=>{
  g.fillStyle='#ffcd42';g.fillRect(0,0,w,h);g.fillStyle='#102f30';g.fillRect(10,10,w-20,h-20)
  g.fillStyle='#ffcd42';g.fillRect(20,20,w-40,92)
  g.textAlign='center';g.fillStyle='#102f30';g.font='bold 76px Title';g.fillText('BUS STOP',256,92)
  g.fillStyle='#fff3db';g.font='bold 89px Shop';g.fillText(hindi[stop],256,213,460)
  g.font='bold 70px Title';g.fillText(towns[stop].toUpperCase(),256,289,461)
 })
 decal(root,map,2.49,1.56,...at(a,-5.22,3.5),-route(a).a)
 const random=rng(420+stop),pick=a=>a[Math.floor(random()*a.length)]
 const people=[crowd,rest].map(b=>passengers(b,random,pick))
 const n=queues[stop]
 for(let i=0;i<n;i++){
  const group=Number(i>=n-Math.round(n*(short?.41:.35))),s=end-7-i*1.26-random()*.42,d=-5.15-random()*1.07
  people[group](s,d,at(s,d,.108))
  if(i%3===1){
   const b=group?rest:crowd
   b.box(...at(s+.54,d,.39),.35,.59,.41,pick([0x196f75,0xb35231,0x82464f,0x504043]),-route(s).a)
   b.box(...at(s+.54,d,.71),.13,.08,.08,ink)
  }
 }
 street.add(root)
 const mat=new T.MeshLambertMaterial({vertexColors:true,emissive:0x34251d})
 const first=crowd.add(root,mat)
 rest.add(root,mat)
 return {root,first}
}
export function stands(scene){
 const built=new Map(),showGroups=roadRiders(scene)
 return r=>{
  showGroups(r)
  for(const {root} of built.values())root.visible=false
  if(!r?.rival||r.result||r.pending||r.next-r.s>320)return
  const stop=r.rival.stop
  const short=r.cup.format!=='full',key=stop+Number(short)*10
  if(!built.has(key)){
   const stopScene=stand(stop,short)
   built.set(key,stopScene);scene.add(stopScene.root)
  }
  const {root,first}=built.get(key)
  root.visible=true;first.visible=!r.rival.arrived
 }
}
export function marker(scene){
 const map=surface(512,154,g=>{
  g.fillStyle='#ffe2a0';g.beginPath();g.roundRect(3,3,506,105,24);g.fill()
  g.fillStyle='#aa1939';g.beginPath();g.roundRect(10,10,492,91,18);g.fill()
  g.fillStyle='#fff1cd';g.textAlign='center';g.font='bold 74px Title';g.fillText('SULTAJ STAR',256,81)
  g.fillStyle='#ffcf63';g.beginPath();g.moveTo(223,115);g.lineTo(289,115);g.lineTo(256,154);g.fill()
 })
 const tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}))
 scene.add(tag);return tag
}

// Pool one verge scene. Group members, the hand signal and luggage are
// attached to a local coordinate frame at the current roadside request.
function roadRiders(scene){
 const root=new T.Group(),people=[],random=rng(392),pick=a=>a[Math.floor(random()*a.length)]
 const fabric=new T.MeshLambertMaterial({vertexColors:true,emissive:0x473638})
 const foot=new Batch()
 foot.box(-5.52,0,0,2.6,.28,12,0x948477)
 for(let j=0;j<10;j++){
  const b=new Batch()
  passengers(b,random,pick)(j*17,-5,[-5.2-(j%2)*.7,.16,j*1.12-4.4],j===0?0xfec44a:null,j===0?1:null,j===0)
  people.push(b.add(root,fabric))
 }
 const bags=new Batch()
 for(const z of [-3,0,3]){
  bags.box(-4.7,.5,z,.49,.67,.58,0xdb8d43)
  bags.box(-4.7,.87,z,.16,.11,.08,0x153439)
 }
 const luggage=bags.add(root,fabric)
 const arm=new T.Group(),sleeve=new Batch()
 sleeve.box(0,.34,0,.16,.71,.16,0xfec44a);sleeve.rock(0,.78,0,.122,.144,.11,0xce9464)
 sleeve.add(arm,fabric);arm.position.set(-5.04,1.46,-4.38);root.add(arm)
 foot.add(root,fabric);root.visible=false;scene.add(root)
 const map=surface(512,132,g=>{
  g.fillStyle='#f8c86c';g.beginPath();g.roundRect(16,8,480,98,33);g.fill()
  g.fillStyle='#073634';g.font='700 64px Title';g.textAlign='center';g.fillText('P  ·  PICKUP',256,78)
  g.fillStyle='#f8c86c';g.beginPath();g.moveTo(233,100);g.lineTo(256,132);g.lineTo(279,100);g.fill()
 })
 const tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true}))
 root.add(tag)
 return r=>{
  const g=r?.pickups?.find(g=>!g.done&&g.s>r.s-6&&g.s-r.s<210)
  root.visible=!!g&&!r.pending&&!r.result&&!r.troubleAt
  if(!root.visible)return
  root.position.set(...at(g.s));root.rotation.y=-route(g.s).a
  for(let i=0;i<people.length;i++)people[i].visible=i<g.n
  luggage.visible=!g.suspect
  arm.rotation.z=-.51+.49*Math.sin(r.elapsed*6.5)
  const w=clamp((g.s-r.s+9)*.114,3.3,16)
  tag.scale.set(w,.26*w,1);tag.position.set(-5.12,2.83+w*.165,0)
  tag.visible=!r.pickup&&offer(r)===g
 }
}

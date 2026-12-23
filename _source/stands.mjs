// Race furniture is built on demand and shared between retries.
import * as T from 'three'
import {rng,at,route} from './drive.mjs'
import {Batch,surface,decal} from './mesh.mjs'
import {passengers} from './places.mjs'
import {towns,hindi,km} from './road.mjs'
import {bay,queues,score} from './contest.mjs'

function stand(stop){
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
  const group=Number(i>=score(n)),s=end-7-i*1.26-random()*.42,d=-5.15-random()*1.07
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
 const built=new Map()
 return r=>{
  for(const {root} of built.values())root.visible=false
  if(!r?.rival||r.result||r.pending||r.next-r.s>320)return
  const stop=r.rival.stop
  if(!built.has(stop)){
   const stopScene=stand(stop)
   built.set(stop,stopScene);scene.add(stopScene.root)
  }
  const {root,first}=built.get(stop)
  root.visible=true;first.visible=!r.rival.arrived
 }
}
export function marker(scene){
 const map=surface(512,154,g=>{
  g.fillStyle='#ffe2a0';g.beginPath();g.roundRect(3,3,506,105,24);g.fill()
  g.fillStyle='#aa1939';g.beginPath();g.roundRect(10,10,492,91,18);g.fill()
  g.fillStyle='#fff1cd';g.textAlign='center';g.font='bold 74px Title';g.fillText('SUTLEJ STAR',256,81)
  g.fillStyle='#ffcf63';g.beginPath();g.moveTo(223,115);g.lineTo(289,115);g.lineTo(256,154);g.fill()
 })
 const tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}))
 scene.add(tag);return tag
}

import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.ASSETS=JSON.parse(fs.readFileSync('../index.html','utf8').split('const ASSETS=')[1].split(';\n')[0])
const {at,unpack,route,curvature}=await import('./drive.mjs')
const {roadside}=await import('./roadside.mjs')
const {vehicle}=await import('./vehicle.mjs')
const night=process.argv.includes('--overnight')
await unpack(night)
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>t[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const scene=new T.Scene(),rock=new T.Texture(),coach={value:new T.Vector4()},clock={value:0}
const made=new Set(),stable=[],mats=new Set()
let triangles=0,vertices=0,max=0,count=0,hits=0,ms=[]
function attach(o){
 count++
 o.traverse(m=>{
  if(!m.geometry)return
  mats.add(m.material)
  const g=m.geometry,p=g.attributes.position
  g.computeBoundingBox()
  assert(Number.isFinite(g.boundingBox.max.x+g.boundingBox.max.y+g.boundingBox.max.z))
  triangles+=g.index?.count/3||p.count/3
  vertices+=p.count
  if(m.material.isMeshPhongMaterial){
   for(let j=0;j<p.count;j+=4) {
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    const i=Math.round(g.attributes.uv.getY(j)*17.2)
    const q=at(i,-4.57)
    assert(Math.hypot(x-q[0],y-q[1],z-q[2])<.003)
    made.add(i)
   }
  }
 })
 scene.add(o);return o
}
const drop=o=>{scene.remove(o);o.traverse(m=>m.geometry?.dispose())}
const stream=roadside(scene,rock,clock,coach,attach,drop,false,undefined,night)
for(let m=0;m<=21000;m+=10){
 const s=night?21000-m:m
 let now=performance.now(),items=stream.load(s,new T.Vector3(...at(s,-2.1)))
 ms.push(performance.now()-now)
 assert(items.length>0)
 max=Math.max(max,items.length)
}
for(let j=0;j<21000;j++)assert(made.has(j))
console.log('Road segments',count,'largest active set',max,'triangles',triangles,'vertices',vertices,'materials',mats.size)
console.log('Construction, ms',ms.reduce((a,b)=>a+b),'p95',ms.sort((a,b)=>a-b)[1995],'worst',Math.max(...ms))
for(let k of ['car','taxi','bus','lorry']){
 const car=vehicle(k,1)
 let low=3,high=-3
 for(let a of [0,Math.PI])for(let s=1;s<21000;s+=3){
  let d=a===0?-2:2,r=route(s)
  car.move(s,d,a)
  car.group.updateMatrixWorld()
  for(let wheel of car.group.children.slice(1,5)){
   let w=wheel.getWorldPosition(new T.Vector3())
   let forward=(w.x-r.x)*Math.sin(r.a)-(w.z-r.z)*Math.cos(r.a)
   let station=s+forward/(1-curvature(s)*(d+wheel.position.x*Math.cos(a)))
   let delta=w.y-(k==='bus'||k==='lorry'?.49:.327)-route(station).h
   low=Math.min(low,delta);high=Math.max(high,delta)
  }
 }
 console.log(k,'tyre clearance m',low,high)
 assert(Math.max(-low,high)<.023)
}

// Render each pickup state with real Three.js geometry and a lightweight
// canvas proxy. This catches failures missed by the races without a renderer.
if(!night){
 const {stands}=await import('./stands.mjs')
 const {entry,accept}=await import('./contest.mjs')
 const {Run}=await import('./drive.mjs')
 const scene=new T.Scene(),show=stands(scene)
 show(null)
 for(const format of ['trial','sprint','full']){
  const cup=entry(format),run=new Run(cup.legs[0][0],false,false,null,42,cup)
  const group=run.pickups[0];assert(group)
  const riders=scene.children[0],tag=riders.children.find(x=>x.isSprite)
  run.s=group.s-211;show(run);assert(!riders.visible)
  run.s=group.s-200;show(run);assert(riders.visible&&!tag.visible)
  run.s=group.s-191;show(run);assert(riders.visible&&tag.visible)
  run.s=group.s-145;show(run);assert(riders.visible&&tag.visible)
  assert(Number.isFinite(tag.scale.x)&&tag.scale.x>=3.3)
  const bags=riders.children[10]
  assert(bags.visible);group.suspect=true;show(run);assert(!bags.visible)
  assert(accept(run));show(run);assert(!tag.visible)
  run.pickup=null;group.done=true;show(run);assert(!riders.visible)
  run.s=run.next-45;show(run)
  run.rival.arrived=true;show(run)
  run.pending=true;show(run)
  assert(!scene.children.some(x=>x.visible))
 }
 console.log('Roadside passengers, luggage, marker, approach and stand visibility passed')
}

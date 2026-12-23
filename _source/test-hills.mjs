import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.ASSETS=JSON.parse(fs.readFileSync('../index.html','utf8').split('const ASSETS=')[1].split(';\n')[0])
const {Run,unpack,curvature,clamp}=await import('./drive.mjs')
const {planBlossoms}=await import('./season.mjs')
const {forestEdge}=await import('./forest.mjs')
const {tripLog}=await import('./log.mjs')
const data=await unpack()
forestEdge(data)
const {list}=planBlossoms(data.edge,data.trees)
console.log("by leg",[0,3000,6000,10000,13000,16000,19000].map((s,i,a)=>list.filter(t=>t.s>=s&&t.s<(a[i+1]||21000)).length))
console.log('Flowering trees',list.length,'petal sources',list.filter(t=>t.petals).length)
assert(list.length>=70&&list.length<480)
for(const p of list){
 assert(Math.abs(p.d)>5.9)
 assert(list.every(t=>p===t||Math.hypot(p.s-t.s,p.d-t.d)>=4.14))
 assert(p.d>0||Math.abs(p.s-557)>9)
}
let records=null
globalThis.localStorage={getItem(){return records},setItem(k,v){records=v}}
const recorder=tripLog(()=>{})
const r=new Run(0,false,true,null,42)
for(let leg=0;leg<7;leg++){
 r.s=r.next-.04;r.v=10;r.fleet=[];r.started=true
 r.elapsed+=35;r.hit(5);r.tick({},.01)
 assert.equal(r.splits.length,leg+1)
 assert.equal(r.splits.at(-1).impacts,1)
 assert.equal(r.splits.at(-1).stop,leg+1)
 assert.equal(Math.round(r.splits.at(-1).seconds),leg===0?35:40)
 recorder.record(r);recorder.record(r)
 assert.equal(JSON.parse(records).length,leg+1)
 if(leg<6){
  const retry=r.retry();assert.deepEqual(retry.splits,r.splits)
  r.resolve('chai');assert.equal(retry.elapsed,r.elapsed-5)
 }
}
assert.equal(r.result,'arrived');assert.equal(r.retry().splits.length,6)
console.log('All seven splits, first-arrival retention and rollback passed')
// Compare responses to the same 10 Hz corrective keyboard policy at both bends.
// This is a steering test on clear road, separate from the full traffic run.
for(const [from,end,name] of [[1810,2320,'Kufri'],[19373,19920,'Kalpa']]){
 {
  const run=new Run(from,false,false,null,42)
  run.fleet=[];run.slides=[]
  let input={},error=0,changes=0,count=0
  for(let i=0;i<14000&&run.s<end&&!run.result;i++){
   if(i%9===0){
    const yaw=clamp((-1.92-run.d)/7,-.16,.16)
    const u=(yaw-run.heading)*7.5+.82*curvature(run.s+.14*run.v)*run.v
    const next={left:u<-.06,right:u>.06,up:run.v<11.4,down:run.v>12}
    if(next.left!==input.left||next.right!==input.right)changes++
    input=next;count++;error+=Math.abs(run.d+1.92)
   }
   run.tick(input,1/90)
  }
  console.log(name,'Light',changes,'key changes, mean lane error',(error/count).toFixed(3),'m, impacts',run.hits)
  assert(run.s>=end&&!run.result&&!run.hits)
 }
}

const {Resolution}=await import('./adaptive.mjs')
const quality=new Resolution()
for(let i=0;i<4;i++)assert(!quality.tick(.12))
assert.equal(quality.value,1)
for(let i=0;i<30;i++)quality.tick(.12)
assert.equal(quality.value,.32)
for(let i=0;i<2100;i++)quality.tick(.016)
assert.equal(quality.value,1)
console.log('Single-frame stalls ignored, sustained slowdown reduction and full recovery passed')

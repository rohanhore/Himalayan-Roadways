import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.ASSETS=JSON.parse(fs.readFileSync('../index.html','utf8').split('const ASSETS=')[1].split(';\n')[0])
const {Run,unpack}=await import('./drive.mjs')
const {returnStarts}=await import('./journey.mjs')
const {deliveries}=await import('./morning-road.mjs')
const starts=JSON.parse(fs.readFileSync('app.mjs','utf8').match(/const stops=(\[.*\])/)[1].replaceAll("'",'"'))
for(const night of [false,true]){
 await unpack(night)
 for(let k=0;k<630;k++){
  const r=new Run(0,true,false,null,8473609*k,null,night),path=r.path
  assert(r.slides.every(h=>h.kind==='market'||h.kind==='works'))
  const scenic=new Run(0,false,false,null,8473609*k,null,night)
  assert(scenic.slides.every(h=>h.kind==='market'||h.kind==='works'))
  for(const h of r.slides.filter(h=>h.kind!=='market')){
   const s=path.physical(h.s)
   assert(!path.road.bridge(s,60)&&!path.road.tunnel(s,55))
   assert(path.road.plazas.every(([c,w])=>Math.abs(c-s)>=w+55))
   if(night)assert(deliveries.every(({u})=>Math.abs(u-s)>380))
  }
 }
 const options=night?returnStarts:starts
 for(const [s,name] of options){
  const r=new Run(s,true,false,null,321,null,night),target=Math.min(20990,s+265)
  for(let i=0;i<2300&&r.s<target;i++){
   r.tick({},1/45)
   for(const h of r.slides)if(h.kind==='market'&&Math.abs(h.s-r.s)<10)assert(r.d>1.04,name+' market clearance')
   assert(!r.pending&&r.hp===100&&Number.isFinite(r.d))
  }
  assert(r.s>=target,name+' blocked')
  const old=[r.s,r.d,r.v,r.u,r.stage,r.path,r.elapsed]
  r.take()
  assert.deepEqual([r.s,r.d,r.v,r.u,r.stage,r.path,r.elapsed],old)
  assert(!r.auto)
  const retry=r.retry()
  assert(!retry.auto&&retry.path===r.path)
 }
 const left=new Run(0,false,false,null,675,null,night),right=new Run(0,false,false,null,675,null,night)
 for(let j=0;j<60;j++){
  left.tick({up:true,analog:-.63},1/60)
  right.tick({up:true,analog:.63},1/60)
 }
 assert(left.d<right.d&&left.wheel<-.6&&right.wheel>.6)
 for(let j=0;j<60;j++)right.tick({down:true},1/60)
 assert(Math.abs(right.wheel)<.01&&right.v<.1)
 console.log(options.length,'tour starts and takeovers plus 630 scenic departures without landslides and analog inputs verified',night?'Kalpa to Shimla':'Shimla to Kalpa')
}
for(const {u,name} of deliveries){
 for(const d of [-2,2]){
  const s=21000-u
  const r=new Run(s-130,false,false,null,293,null,true)
  r.slideTick(.02)
  assert.equal(r.hazard?.kind,'market',name)
  r.s=s-7.9;r.d=d;r.slideContact()
  assert.equal(r.hp,d<0?90:100,name)
 }
}
console.log('All four market lane closures passed')

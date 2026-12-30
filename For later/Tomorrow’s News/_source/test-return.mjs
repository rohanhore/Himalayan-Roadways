import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('../index.html','utf8')
globalThis.ASSETS=JSON.parse(src.split('const ASSETS=')[1].split(';\n')[0])
const {Run,at,route,unpack,selectTerrain,clamp}=await import('./drive.mjs')
const {END}=await import('./road.mjs')
const {homeward,returnTime,returnStarts}=await import('./journey.mjs')
const {cueAt,morningSlots}=await import('./stations.mjs')
const events=[]
for(let m=0;m<=END;m++){
 const cue=cueAt(m?m-1:null,m,true)
 if(cue)events.push([cue,m])
}
assert.deepEqual(events.map(([k])=>k),morningSlots)
assert.deepEqual(events.map(([,m])=>m),[634,3400,6239,8943,11575,14060,17100,20220])
await unpack()
const midday=route(11376)
const assets=await unpack(true)
for(const data of Object.values(assets))assert(data.length>0&&data.every(Number.isFinite))
assert.notDeepEqual(route(11376),midday)
assert.deepEqual(homeward.km,[0,1900,4900,7800,11000,13300,17100,21000])
assert.deepEqual(homeward.km.map(homeward.stamp),['04:45','05:30','06:30','07:35','08:45','09:45','11:00','12:15'])
for(let s=1;s<=END;s++)assert(returnTime(s)>returnTime(s-1))
for(const [start,name] of returnStarts){
 const r=new Run(start,false,false,null,42,null,true)
 assert(r.path.night&&r.next>r.s&&r.u===END-start,name)
 const retry=r.retry()
 assert(retry.path.night&&retry.s===start&&retry.stage===r.stage,name)
}
for(const lane of [-2.03,2.04]){
 const m=new Run(5540,false,false,null,42,null,true)
 m.slideTick(.01)
 assert.equal(m.hazard?.kind,'market')
 assert(m.fleet.some(c=>c.school))
 m.s=5672.2;m.d=lane;m.slideContact()
 assert.equal(m.hp,lane<0?90:100)
 assert.equal(m.events.some(e=>e.market),lane<0)
}
console.log('Morning route, market pass, school traffic, schedule, starts and retry passed')
// Ordinary controls sampled at 10 Hz on the complete route. No teleports.
const test=(auto,timed,topSpeed=25,expected='arrived')=>{
 const r=new Run(0,auto,timed,null,42,null,true);let near=300
 let input={},passing=false
 for(let i=0;i<260000&&!r.result;i++){
  if(!auto&&i%9===0){
   const lead=r.fleet.filter(c=>c.dir===1&&c.s>r.s-12).sort((a,b)=>a.s-b.s)[0]
   const opp=r.fleet.filter(c=>c.dir<0&&c.s>=r.s-9).sort((a,b)=>a.s-b.s)[0]
   let dist=lead?lead.s-r.s:Infinity,oppDist=opp?opp.s-r.s:Infinity
   if(dist>60)passing=false
   if(dist<45&&dist>9&&oppDist>165&&r.v>9){if(r.elapsed-r.lastTap>=9)r.horn();passing=true}
   if(dist<-10)passing=false
   const slide=r.hazard&&r.hazard.kind!=='gravel'?r.hazard.s-r.s:Infinity
   const bypass=slide<83&&slide> -19
   const lane=bypass?1.89:passing?.48:-1.85
   const speed=Math.max(12,topSpeed-230*Math.abs(r.curve(r.s+14)))
   let target=bypass?15:dist<27&&dist>0&&!passing?Math.min(speed,lead.v+(dist-18)*.56):speed
   if((r.hazard?.kind==="gravel"||r.hazard?.kind==="block")&&r.hazard.s-r.s<56&&r.hazard.s-r.s> -7)target=Math.min(target,10.8)
   const yaw=clamp((lane-r.d)/Math.max(7,r.v*.53),-.15,.15)
   const desiredSteer=(yaw-r.heading)*7.5+.82*r.curve(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1}
  }
  r.tick(input,1/90)
  if(r.events.length){

   r.events.length=0
  }
  if(r.pending){
   console.log('Reached',r.path.towns[r.stage],r.path.stamp(r.s),'hits',r.hits)
   const other=r.retry();assert(other.path.night&&other.stage===r.stage&&other.pending&&other.s===r.s)
   r.resolve(r.hp<75?r.energy<50?'both':'repair':r.energy<48?'meal':'skip')
  }
  if(auto)for(const c of r.fleet)if(c.dir===1)near=Math.min(near,Math.abs(c.s-r.s))
 }
 console.log('Run',r.result,Math.round(r.s),r.hp,r.clock)
 assert.equal(r.result,expected)
 if(expected==='late'){assert.equal(r.clock,0);assert(r.s<END);return}
 assert.equal(r.stage,6)
 assert.equal(r.s,END)
 if(auto){assert.equal(r.hp,100);assert(near>10);r.take();assert(!r.auto)}
 else {assert.equal(r.splits.length,7);assert.equal(r.u,0)}
 console.log('Morning',r.result,'distance',r.s,'hits',r.hits,'passes',r.passes,'elapsed',Math.round(r.elapsed))
}
test(true,false)
test(false,false,18)
selectTerrain(false)
assert.deepEqual(route(11376),midday)
assert(!new Run(0,false,true,null,42,null,true).path.night)

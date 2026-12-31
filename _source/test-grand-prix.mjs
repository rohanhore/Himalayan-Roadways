import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64'),overnight:{track:fs.readFileSync('overnight/track.bin').toString('base64')}}
const {Run,selectTerrain,clamp}=await import('./drive.mjs')
const {grid,rank,teams,recordKey}=await import('./grand-prix.mjs')
selectTerrain(true)
const begin=(seed,level=1,traffic=false,long=false)=>grid(new Run(0,false,false,null,seed,null,true),{level,traffic,long})
let records={}
globalThis.localStorage={getItem:k=>records[k],setItem:(k,v)=>records[k]=v}
let sample=begin(3309)
assert.equal(sample.reputation,20)
for(let i=0;i<16;i++){sample.elapsed+=.3;sample.horn()}
assert.equal(sample.result,'police')
sample=sample.retry()
assert.equal(sample.reputation,20);assert.equal(sample.result,'')
sample.hit(10);sample.hit(5);assert.equal(sample.hp,100)
const [x,y,side]=sample.path.gaps[0]
sample.s=x+1;sample.d=4.9*side;sample.edge(.01)
assert(sample.fall)
for(let i=0;i<150;i++)sample.tick({},1/90)
assert.equal(sample.result,'fell')
for(const traffic of [false,true])for(const level of [0,1,2]){
 const r=begin(42,level,traffic),g=r.gp
 assert.equal(g.bots.length,5);assert(!r.slides.length);assert(r.mud)
 assert.equal(!!g.public.length,traffic)
 for(let n=0;n<300;n++)r.tick({up:true},1/90)
 assert.equal(r.v,0);assert.equal(r.s,r.distAtStart)
 for(let i=0;i<380;i++)r.tick({},1/90)
 assert(g.bots.every(c=>c.v>0));assert.equal(r.v,0)
}

// Keep the same steering and braking policy for every slot, including tests
// of the original V8.6 failure. Never read the bots' intentions or next input.
function drive(r,top=26){
 const g=r.gp
 let input={},lane=-2
 return i=>{
  if(i%6===0){
   let b=[...g.bots.filter(c=>!c.dnf),...r.fleet.filter(c=>c.dir>0)].filter(c=>c.s>r.s-10&&c.s-r.s<60&&Math.abs(c.d-lane)<2.62).sort((a,b)=>a.s-b.s)[0]
   const hazard=r.fleet.some(c=>c.dir<0&&c.s-r.s>=-12&&c.s-r.s<149)
   const blocked=[...g.bots,...r.fleet.filter(c=>c.dir===1)].some(c=>Math.abs(c.s-r.s)<16&&Math.abs(c.d+lane)<2.62&&!c.dnf)
   if(hazard&&(lane<0||!blocked))lane=-2
   else if(b&&!blocked&&b.v<Math.max(17,r.v-.38)&&b.s-r.s>0&&b.s-r.s<51)lane=-lane
   let v=top
   for(const span of [8,18,32])v=Math.min(v,Math.sqrt(5.44/Math.max(.001,Math.abs(r.curve(r.s+span)))))
   const yaw=clamp((lane-r.d)/Math.max(8,r.v*.68),-.13,.13)
   const aim=(yaw-r.heading)*7.5+.82*r.curve(r.s+.15*r.v)*r.v
   input={left:aim<-.092,right:aim>.092,up:r.v<v+.18,down:r.v>v+1.1}
  }
  r.tick(input,1/90)
  r.events.length=0
 }
}

// A change in rank can be two noses swapping places. Require a full coach
// of clearance on BOTH sides of a pass. Also time any unbroken two-wide
// obstruction close ahead, even when a different pair takes its place.
function observe(r){
 const last=new Map()
 let blocked=0,threeRows=0
 const m={passes:0,lost:0,other:0,longest:0,packed:0}
 m.sample=dt=>{
  const cars=rank(r).filter(c=>!c.dnf&&!c.fall&&c.finishTime==null)
  for(const a of cars)for(const b of cars){
   if(a.id>=b.id||Math.abs(a.s-b.s)<=9.5)continue
   const k=a.id*6+b.id,side=Math.sign(a.s-b.s)
   if(last.has(k)&&side!==last.get(k)){
    if(a.id)m.other++
    else if(side>0)m.passes++
    else m.lost++
   }
   last.set(k,side)
  }
  const pair=i=>cars[i].s-cars[i+1].s<9.42
  const wall=cars.some((c,i)=>i>0&&pair(i-1)&&c.s>=r.s+9.4&&c.s<r.s+39)
  blocked=wall?blocked+dt:0
  threeRows=cars.length===6&&[0,2,4].every(pair)?threeRows+dt:0
  m.longest=Math.max(m.longest,blocked)
  m.packed=Math.max(m.packed,threeRows)
 }
 return m
}
function test(seed,level,traffic,long,top=26){
 const r=begin(seed,level,traffic,long),g=r.gp
 const step=drive(r,top),m=observe(r)
 let peak=0,stalled=0,overlap=0
 for(let i=0;i<(long?186000:97000)&&!r.result;i++){
  step(i)
  if(i%18===0&&g.clock>0)m.sample(.2)
  if(i%30===0){
   for(const c of g.field){
    if(c.dnf||c.finishTime!=null)continue
    if(c.v<.25&&g.clock>5)stalled++
    for(const a of g.field)if(c.id>a.id&&!a.dnf&&a.finishTime==null&&Math.abs(c.d-a.d)<2.4&&Math.abs(c.s-a.s)<8.95)overlap++
   }
   peak=Math.max(peak,r.v)
  }
  assert(!r.pending&&r.hp===100)
 }
 console.log(seed,level,traffic?'open':'clear',g.finish,r.result,g.position,r.elapsed.toFixed(1),Math.round(peak*3.6),'km/h',r.hits,'hits',m.passes,'passed',m.lost,'lost',m.other,'rival passes',m.longest.toFixed(1),'s blocked at most',stalled,'stalls',overlap,'overlap',g.bots.map(b=>b.dnf?'DNF':b.finishTime?.toFixed(1)||Math.round(b.s)).join(','))
 assert.equal(r.result,'arrived');assert(g.position>=1&&g.position<=6)
 assert.equal(rank(r)[g.position-1],r)
 assert.equal(g.results[g.position-1],r);assert(g.results.every(c=>c.finishTime>0||c.dnf))
 assert.equal(new Set(g.results.map(c=>c.id)).size,6)
 assert(records[recordKey(g)]<=r.finishTime)
 assert.equal(r.lastMark,long?7:4)
 assert(overlap<3)
 assert(m.longest<18,'Two buses blocked the road ahead for '+m.longest+' s')
 assert(m.packed<12,'All three rows held for '+m.packed+' s')
 return {g,m}
}
for(const level of [0,1,2])test(670,level,false,false)
for(const level of [0,1,2])test(670,level,true,false)
test(724,2,true,true)


// One reproducible start in every slot. A capable driver should be able
// to advance from either rear slot. Pole must be vulnerable at a lower pace.
const seeds=[290073,409444,111762,1003317,944377,52822]
for(const [slot,seed] of seeds.entries()){
 const {g,m}=test(seed,1,false,false)
 assert.equal(g.order[slot],0)
 if(slot>=4)assert(m.passes>=2&&g.position<slot+1,'No way through from row three')
 assert(m.other>=1,'Rivals never cleared one another')
}
const slow=test(seeds[0],1,false,false,21)
assert(slow.g.position>1&&slow.m.lost>=2,'A slow leader held off the whole field')

// Deliberately reconstruct a moving two-by-three formation on the road.
// This catches a fix that only changes the starting grid.
for(const seed of seeds)for(const level of [0,1,2]){
 const r=begin(seed,level,false,false),g=r.gp
 g.count=0;g.clock=30
 for(const [i,c] of g.field.entries()){
  c.s=145-14*Math.floor(i/2)-(i%2)*.5
  c.v=21;c.d=i%2?1.83:-1.83
 }
 const m=observe(r),step=drive(r)
 m.sample(0)
 for(let i=0;i<90*22;i++){
  step(i)
  if(i%9===0)m.sample(.1)
 }
 assert(!r.result&&r.s>480)
 assert(m.packed<10&&m.longest<15,'Moving pack stayed locked on grid '+(r.grid+1))
}
console.log('All six starting slots, full passes and 18 forced regroups verified')

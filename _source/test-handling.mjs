import fs from 'node:fs'
import assert from 'node:assert/strict'
import {steerCoach,coachContact,limitG,suspend} from './race-handling.mjs'

globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64'),overnight:{track:fs.readFileSync('overnight/track.bin').toString('base64')}}
const {Run,selectTerrain}=await import('./drive.mjs')
const {grid,raceBegin,raceStep}=await import('./grand-prix.mjs')
selectTerrain(true)
const start=(seed,level,traffic)=>grid(new Run(0,false,false,null,seed,null,true),{level,traffic,long:false})
const bend=(v,grip=1,brake=0)=>{
 const c={heading:0,v,slip:0}
 const angle=steerCoach(c,v,.75,.022*v,grip,brake,1/45)
 return {angle,...c}
}
assert(bend(12).angle>0)
assert(bend(26).angle<0 && bend(26).v<26)
assert(bend(26,.75).angle<bend(26).angle)
assert(bend(26,1,1).angle<bend(26).angle)

// Positive and negative turn requests share the same smooth response.
// Increased steering near the limit still has a small, continuous effect.
for(const side of [-1,1])for(const grip of [.72,.86,1]){
 const max=limitG(grip)
 let previous=0
 for(let i=0;i<=180;i++){
  const c={heading:0,v:25,slip:0}
  steerCoach(c,25,side*i*max/2500,0,grip,0,1/90)
  const load=c.latG*side/max
  assert(load>=previous&&load<1&&load-previous<=.010001)
  if(i<=75)assert(Math.abs(load-i/100)<1e-9)
  if(i>75)assert(load>previous)
  previous=load
 }
}
function body(hz){
 const c={roll:0,pitch:0,latG:5,jostle:0}
 for(let i=0;i<hz/3;i++){
  let before=c.roll
  suspend(c,-4,1/hz)
  assert(c.roll>before&&c.roll<.06&&c.pitch<0)
 }
 return c.roll
}
assert(Math.abs(body(30)-body(120))<1e-8)
for(const level of [0,1,2]){
 const r=start(280,level,false)
 const speeds=r.gp.bots.map(c=>Math.round(c.cruise*3.6))
 assert.equal(Math.min(...speeds),[78,85,92][level])
 assert.equal(Math.max(...speeds),[87,94,101][level])
 assert.equal(new Set(speeds).size,5)
 assert.equal(r.gp.finish,11000)
 assert.deepEqual(r.gp.order,r.retry().gp.order)
}
// The same contacts from both seats, including a sustained squeeze.
for(const playingFront of [true,false]){
 const r=start(34,1,false),b=r.gp.bots[0]
 const [front,tail]=playingFront?[r,b]:[b,r]
 Object.assign(front,{s:100,d:0,v:14});Object.assign(tail,{s:90.8,d:0,v:22})
 const hp=r.hp
 coachContact(r,b,r,1/60,0)
 assert(front.v>14&&tail.v<front.v&&tail.v<15&&front.s-tail.s>9.419)
 assert.equal(r.hp,hp)
 const hits=r.hits
 Object.assign(front,{s:150,d:-1.1,vx:2,v:20})
 Object.assign(tail,{s:149,d:1.3,vx:0,v:20})
 r.gp.clock+=1
 coachContact(r,r,b,1/60,0)
 assert(front.v<tail.v&&tail.v<20)
 assert(tail.d-front.d>2.609&&-1.1-front.d>tail.d-1.3)
 const v=front.v
 front.d+=.1
 coachContact(r,b,r,1/60,0)
 assert(front.v<v&&r.hits===hits+1&&r.hp===hp)
}

for(let level=0;level<3;level++){
 const r=start(20+level,level,level===1),g=r.gp
 g.count=0;r.s=45;r.d=0;r.v=16
 const passed=new Set()
 while(r.s<4800&&g.clock<300&&passed.size<5){
  raceBegin(r,1/45)
  r.s+=16/45;r.d=r.vx=r.heading=0;r.v=16
  raceStep(r)
  for(const b of g.bots){
   assert(Number.isFinite(b.d+b.v+b.heading+b.s))
   if(b.s>r.s+11)passed.add(b.id)
  }
 }
 assert.equal(passed.size,5,'The whole field should find a way around a slow centre-line blocker')
}
console.log('Grand Prix grip, two-way contact and centre-line overtaking passed')

import fs from 'node:fs'
import assert from 'node:assert/strict'
import {steerCoach,coachContact} from './race-handling.mjs'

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

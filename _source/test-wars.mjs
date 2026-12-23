import assert from 'node:assert/strict'
import fs from 'node:fs'
globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64')}
const {Run,curvature,clamp,size}=await import('./drive.mjs')
const {entry,queues,score,boardingSpeed,inBay,rivalContact}=await import('./contest.mjs')
const race=(format='sprint',pace='regular')=>{
 const cup=entry(format,pace)
 return new Run(cup.legs[0][0],false,false,null,42,cup)
}
const dt=1/90
function arrive(r,miss=false){
 r.started=true;r.d=-2;r.s=r.next-(miss?.01:12);r.v=miss?16:2
 r.tick({},dt)
 assert(r.result==='arrived'||r.pending)
}
{
 const r=race()
 for(let i=0;i<120;i++)r.tick({},dt)
 assert.equal(r.rival.time,0);assert.equal(r.elapsed,0)
 assert.equal(r.rival.s,r.s+15)
 r.s=r.next-42;r.v=boardingSpeed
 assert(inBay(r))
 r.v+=.01;assert(!inBay(r))
 r.v=0;r.d=.5;assert(!inBay(r))
 r.d=-2;r.s-=.01;assert(!inBay(r))
}
{
 const r=race('trial')
 r.s=r.rival.s-9.1;r.v=12
 rivalContact(r);assert.equal(r.hp,90)
 r.s=r.rival.s-9.1;r.v=12
 rivalContact(r);assert.equal(r.hp,90)
 const t=r.retry()
 assert.equal(t.hp,100);assert.equal(t.cup.rounds.length,0);assert.equal(t.s,2760)
 arrive(t,true)
 assert.equal(t.cup.you,0);assert.equal(t.cup.star,15);assert(t.cup.rounds[0].miss)
 for(let i=0;i<90;i++)t.tick({up:true},dt)
 assert.equal(t.cup.rounds.length,1)
 assert.equal(t.retry().cup.star,0)
}
{
 const r=race('trial')
 r.started=true
 for(let i=0;i<35*90&&!r.rival.arrived;i++)r.tick({space:true},dt)
 assert(r.rival.arrived&&r.rival.d<=-.5&&r.rival.s>=r.next-42&&r.rival.s<=r.next)
 assert.equal(r.events.filter(o=>o.kind==='starArrived').length,1)
 arrive(r)
 assert.equal(r.cup.you,4);assert.equal(r.cup.star,11)
}
{
 const r=race()
 r.hp=45;r.energy=20;arrive(r)
 assert.equal(r.cup.you,11);assert.equal(r.cup.star,4)
 assert.equal(r.resolve('both'),true)
 assert.equal(r.s,9380);assert.equal(r.next,10000)
 assert.equal(r.hp,100);assert.equal(r.energy,100)
 assert(r.rival.s>r.s+130);assert(Math.abs(r.rival.time-18)<.001)
 assert(!r.resolve('both'))
 const retry=r.retry()
 assert.equal(retry.hp,45);assert(retry.pending)
 assert.equal(retry.cup.you,11);assert.equal(retry.cup.star,4)
 retry.resolve('skip');assert.equal(retry.rival.s,retry.s+15)
 arrive(retry,true)
 assert.equal(retry.cup.star,25);assert.equal(retry.cup.you,11)
 retry.resolve('skip')
 assert.equal(retry.next,21000);assert.equal(retry.s,20500)
 arrive(retry)
 assert.equal(retry.cup.you+retry.cup.star,53)
 assert.equal(retry.cup.rounds.length,3)
 assert.equal(r.cup.rounds.length,1)
 assert.equal(retry.retry().cup.rounds.length,2)
}
{
 const plain=new Run()
 assert.equal(plain.cup,null);assert.equal(plain.rival,null)
 const r=race('full')
 for(let i=1;i<=7;i++){
  assert.equal(r.rival.stop,i);arrive(r)
  assert.equal(r.cup.rounds.length,i)
  if(i<7){assert.equal(r.pending,true);r.resolve('skip')}
 }
 assert.equal(r.result,'arrived')
 assert.equal(r.cup.star+r.cup.you,113)
 assert.equal(r.cup.you,queues.map(score).reduce((a,b)=>a+b,0))
}
// Play through with just key inputs, the horn and dhaba choices, at 10 Hz.
// A regular sprint can be won. This same driving style loses against Express.
for(const format of ['trial','sprint','full'])for(const pace of ['regular','express']){
 // On the hardest event, wait longer for safe gaps and repair more often.
 const cautious=format==='full'&&pace==='express'
 const c=entry(format,pace)
 const r=new Run(c.legs[0][0],false,false,null,42,c)
 let input={},passing=false,overlaps=0,wait=0
 for(let i=0;i<210000&&!r.result;i++){
  const x=r.rival
  if(i%9===0){
   const lead=[...r.fleet,...(x.arrived?[]:[{...x,id:-1,dir:1}])].filter(c=>c.dir===1&&c.s>r.s-12).sort((a,b)=>a.s-b.s)[0]
   const opp=r.fleet.filter(c=>c.dir<0&&c.s>=r.s-9).sort((a,b)=>a.s-b.s)[0]
   let dist=lead?lead.s-r.s:Infinity,oppDist=opp?opp.s-r.s:Infinity
   const left=r.next-r.s
   if(dist>60||left<65)passing=false
   const room=cautious?(lead?.id===-1?228:191):166
   if(left>88&&dist<(cautious?45:65)&&dist>9&&(oppDist>room||format==='trial')&&(r.v>(cautious?9:7)||format==='trial')){r.horn();passing=true}
   if(dist<-10||cautious&&lead?.id===-1&&(oppDist<60||oppDist<93&&dist>9))passing=false
   const slide=r.hazard&&r.hazard.kind!=='gravel'?r.hazard.s-r.s:Infinity
   const bypass=slide<83&&slide> -19
   const lane=bypass?1.89:passing?(lead?.id===-1?1.13:.48):-1.85
   const speed=Math.max(12,(cautious?22.4:23.5)-(cautious?231:246)*Math.abs(curvature(r.s+14)))
   const target=bypass?15:dist<27&&dist>0&&!passing?Math.min(speed,lead.v+(dist-(cautious?17:15))*.56):speed
   const yaw=clamp((lane-r.d)/Math.max(7,r.v*.53),-.15,.15)
   const desiredSteer=(yaw-r.heading)*7.5+.58*curvature(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1,space:left<=r.v*r.v/24+25}
  }
  r.tick(input,1/90)
  r.events.length=0
  if(r.v<.12&&r.started)wait+=1/90;else wait=0
  assert(wait<10,'Unexpected standstill')
  if(!x.arrived&&Math.abs(r.s-x.s)<260)for(const o of r.fleet){
    const [w,l]=size[o.kind]
    if(Math.abs(o.s-x.s)<(l+9.2)/2-.1&&Math.abs(o.d-x.d)<(2.5+w)/2-.08){
     overlaps++
    }
  }
  if(r.pending){r.resolve(r.hp<(cautious?91:56)?'repair':cautious&&r.energy<50?'meal':'skip');passing=false}
 }
 assert.equal(r.result,'arrived')
 assert.equal(r.cup.rounds.length,c.legs.length)
 assert.equal(r.cup.you+r.cup.star,c.legs.reduce((n,[s,stop])=>n+queues[stop],0))
 assert.equal(overlaps,0)
 if(format==='full')assert(r.cup.you>r.cup.star)
 if(format==='trial'){assert.equal(r.hp,100);assert.equal(r.cup.you,11)}
 if(format==='sprint')assert.equal(r.cup.you>r.cup.star,pace==='regular')
 console.log('Sawaari Wars',format,pace,r.cup.you,'to',r.cup.star,'with',r.hp,'HP left')
}

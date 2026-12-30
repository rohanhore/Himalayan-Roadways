import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('../index.html','utf8')
globalThis.ASSETS=JSON.parse(src.split('const ASSETS=')[1].split(';\n')[0])
const {Run,unpack,clamp}=await import('./drive.mjs')
const {END}=await import('./road.mjs')
const {score,bumps,target,ride,extraAt,handoff,jobs}=await import('./errands.mjs')
const {caution:roadWarning}=await import('./cautions.mjs')
await unpack()
await unpack(true)
const fresh=()=>new Run(0,false,false,null,42,null,true,true)
assert(!new Run(0,false,false,null,42,null,true).errands)
assert(!new Run(0,false,false,null,42,null,false,true).errands)
const t=fresh()
t.s=bumps[0]-3;t.v=17
assert.equal(roadWarning(t).label,'Speed breaker')
assert.equal(roadWarning(t).limit,45)
const gentle=fresh()
gentle.s=bumps[0]-2.8;gentle.v=45/3.6
ride(gentle,1/90,gentle.s-.2,0,0,2)
assert.equal(gentle.errands.active[0].quality,100)
gentle.s=bumps[0]-135
assert(!roadWarning(gentle).over)
gentle.v=71/3.6
assert(roadWarning(gentle).over)
gentle.s=1000
assert.equal(roadWarning(gentle).label,'Rough road')
assert.equal(roadWarning(gentle).limit,50)
gentle.s=1110
assert.equal(roadWarning(gentle).dist,0)
gentle.s=1450
assert.equal(roadWarning(gentle).limit,45)
// The cargo guide belongs only to Morning Errands, even at the same location.
for(const r of [new Run(0,false,false,null,42),new Run(0,false,true,null,42),new Run(0,false,false,null,42,null,true),new Run(0,true,false,null,42,null,true)]){
 for(let s=0;s<21000;s+=5){r.s=s;assert.equal(roadWarning(r),null)}
}
const boundary=fresh()
boundary.s=1110
assert.equal(roadWarning(boundary).limit,50)
boundary.hazard={s:1120,kind:'gravel'}
assert.equal(roadWarning(boundary),null)
for(const type of [2,4,5]){
 const r=fresh()
 r.v=(type===4?50:45)/3.6
 ride(r,1,0,0,0,type)
 assert.equal(r.errands.active[0].quality,100)
 r.v+=3
 ride(r,1,0,0,0,type)
 assert(r.errands.active[0].quality<100)
}
t.s+=.3
ride(t,.02,t.s-.3,0,0,0)
assert(t.errands.active[0].quality<100&&t.shock>0)
assert.equal(t.retry().errands.active[0].quality,100)
const late=fresh()
handoff(late,1)
late.elapsed=jobs.veg.seconds+20
handoff(late,2)
const delayed=late.errands.reports[0]
assert(delayed.stars>3&&delayed.stars<5&&delayed.late===20)
assert(late.errands.active[0].id==='apples')
const school=fresh()
handoff(school,3)
school.hit(10)
assert(school.errands.active[0].quality<90)
handoff(school,4)
assert(school.errands.reports[0].stars<5)
const test=(topSpeed,careful)=>{
 const r=fresh()
 let input={},passing=false
 for(let i=0;i<260000&&!r.result;i++){
  if(i%9===0){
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
   const alert=roadWarning(r)
   if(careful&&alert)target=Math.min(target,(alert.limit-3)/3.6)
   const yaw=clamp((lane-r.d)/Math.max(7,r.v*.53),-.15,.15)
   const desiredSteer=(yaw-r.heading)*7.5+.82*r.curve(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1}
  }
  r.tick(input,1/90)
  r.events.length=0
  if(r.pending){
   console.log('Reached',r.path.towns[r.stage],r.path.stamp(r.s),'hits',r.hits)
   const other=r.retry();assert(other.path.night&&other.stage===r.stage&&other.pending&&other.s===r.s)
   assert.deepEqual(other.errands,r.errands)
   if(extraAt(r.stage)){
    r.errands.optIn=true
    const time=other.elapsed
    other.resolve('skip')
    assert(!other.errands.active.some(row=>jobs[row.id].extra))
    assert.equal(other.elapsed,time)
   }
   const time=r.elapsed,extra=extraAt(r.stage)
   const choice=r.hp<75?r.energy<50?'both':'repair':r.energy<48?'meal':'skip'
   assert(r.resolve(choice))
   assert(Math.abs(r.elapsed-time-(extra?8:0)-({skip:0,meal:12,repair:10,both:18})[choice])<1e-6)
   if(extra)assert(r.errands.active.some(row=>row.id===extra))
   assert.deepEqual(r.retry().errands,r.save.errands)
  }

 }
 assert.equal(r.result,'arrived')
 assert.equal(r.stage,6)
 assert.equal(r.s,END)
 assert.equal(r.splits.length,7)
 assert.equal(r.u,0)
 assert.equal(r.errands.reports.length,7)
 assert.equal(r.errands.active.length,0)
 const {total,bonus}=score(r.errands)
 assert.equal(total>=target,careful)
 if(careful)assert.equal(bonus,.2)
 console.log('Morning Errands',careful?'careful':'fast',total.toFixed(2),'stars')
 console.log('Morning',r.result,'distance',r.s,'hits',r.hits,'passes',r.passes,'elapsed',Math.round(r.elapsed))
}
test(18,true)
test(21,false)

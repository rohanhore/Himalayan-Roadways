import assert from 'node:assert/strict'
import fs from 'node:fs'
import {bumps} from './errands.mjs'
import {stretches,depthAt,drag,MUD} from './mud.mjs'
import {cuts} from './cuts.mjs'
import {slidePace,comfort,surfaceShock,approaching,holdLimit,rollingPace} from './driving.mjs'
globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64'),overnight:{track:fs.readFileSync('overnight/track.bin').toString('base64')}}
const {Run,selectTerrain,loose,size}=await import('./drive.mjs')
const {entry,moveStar,rivalContact,accounts}=await import('./contest.mjs')
const dt=1/90
const {abs}=Math
function car(r,dir,delta,v=14,kind='car'){
 const c=r.fleet.find(x=>x.dir===dir)
 return {...c,kind,s:r.s+delta,v,base:v}
}
function tick(r,time){for(let i=0;i<time*90;i++)r.traffic(dt)}
for(const night of [false,true]){
 selectTerrain(night)
 const fresh=()=>new Run(1800,false,false,null,87,null,night)
 for(const kind of Object.keys(size)){
  // A silent driver gets a rolling response in Scenic Drive too.
  const r=fresh(),a=car(r,-1,67,15,kind),b=car(r,-1,96,15,'lorry')
  r.d=2.05;r.fleet=[a,b];r.slides=[]
  tick(r,2.2)
  assert(a.v>=rollingPace-.01&&a.v<14)
  assert(b.s-a.s>(size[kind][1]+size.lorry[1])*.5)
  r.d=-2.14
  tick(r,6)
  assert(a.s<r.s&&a.v>8&&b.v>3)
  const m=fresh(),c=car(m,-1,90,15,kind)
  m.d=1.9;m.v=17;m.fleet=[c];m.slides=[]
  for(let j=0;j<215;j++){m.traffic(dt);m.s+=m.v*dt}
  assert(c.v<9&&c.s>m.s+9)
  m.d=-2
  for(let j=0;j<240;j++){m.traffic(dt);m.s+=m.v*dt;m.contacts()}
  assert.equal(m.hp,100)
  assert(c.s<m.s&&c.v>5)
 }
 const missed=fresh(),near=car(missed,-1,13,15)
 missed.v=20;missed.d=2.2;missed.fleet=[near]
 for(let i=0;i<24;i++){missed.traffic(dt);missed.s+=missed.v*dt;missed.contacts()}
 assert.equal(missed.hp,90)
 const untouched=fresh(),other=car(untouched,-1,70,14)
 untouched.d=2;untouched.fleet=[other];untouched.slides=[]
 tick(untouched,2)
 assert(other.v>=rollingPace-.01&&other.v<14&&other.d>2.24)
 for(const kind of ['gravel','block'])for(const dir of [-1,1]){
  const r=fresh(),s=r.s+270,c=car(r,dir,270-dir*100,15)
  r.fleet=[c];r.slides=[{s,kind,age:-1}];r.hazard=null
  let slow=false
  for(let i=0;i<1500;i++){
   r.traffic(dt)
   if(abs(c.s-s)<9){
    slow=true
    assert(c.v<=slidePace(0,kind==='gravel'?8.7:7.2)+1e-6)
    if(kind==='block')assert(c.d>1.1)
   }
  }
  assert(slow&&(c.s-s)*dir>17)
 }
 // Both directions yield for the coach and then the queue clears.
 {
  const r=fresh(),s=r.s+137,a=car(r,1,55),b=car(r,-1,231)
  r.slides=[{s,kind:'block',age:1}];r.fleet=[a,b]
  tick(r,11)
  assert(a.s<s-22&&b.s>s+48&&a.v<.1&&b.v<.1)
  r.s=s+85;r.d=-2
  let clear=false
  for(let i=0;i<2300;i++){
   r.traffic(dt)
   if(abs(a.s-b.s)<7)assert(abs(a.d-b.d)>1.78)
   if(abs(a.s-s)<7){assert(a.d>1);clear=true}
   if(a.s>s+44&&b.s<s-35)break
  }
  assert(clear&&a.s>s+44)
 }
 const r0=fresh(),h={kind:'block',s:r0.s+156,age:-1}
 r0.slides=[h]
 for(let j=0;j<558;j++){r0.s+=25*dt;r0.slideTick(dt)}
 assert.equal(r0.events.filter(e=>e.kind==='rumble').length,1)
 assert(h.phase>5.8)
 const phase=h.phase
 r0.s-=40;r0.slideTick(dt)
 assert(h.phase>=phase)
 const all=new Set(),counts=new Set()
 const route=stretches[+night]
 assert.equal(route.length,4)
 const challenge=()=>new Run(0,false,!night,null,42,null,night,night)
 // Test exactly the same oncoming pass with and without the horn.
 for(const kind of Object.keys(size)){
  for(const honk of [false,true]){
   const r=challenge(),c=car(r,-1,109,15,kind),b=car(r,-1,123,15)
   r.d=1.95;r.v=18;r.fleet=[b,c];r.slides=[]
   assert.equal(approaching(r),c)
   if(honk)r.horn()
   assert.equal(b.hornAge,undefined)
   for(let j=0;j<285;j++){
    const before=c.v
    r.traffic(dt);r.s+=r.v*dt;r.contacts()
    assert(before-c.v<=7.8*dt+.16)
    if(j===5&&honk)assert(c.v>14)
    if(j===40&&honk)assert(c.v>11)
   }
   if(honk){
    console.log('stop',kind,(c.s-r.s).toFixed(1),c.v.toFixed(2));assert(c.v<2.8&&c.s-r.s>9&&c.s-r.s<31&&c.d>2.78)
    assert(!b.hornAge&&b.s-c.s>6)
   }else assert(c.v>=rollingPace-.01&&c.v<11.5&&c.d<2.65)
   r.d=-2.13
   for(let j=0;j<295;j++){r.traffic(dt);r.s+=r.v*dt;r.contacts()}
   assert(c.s<r.s&&c.v>4)
   assert.equal(r.hp,100)
  }
 }
 {
  const r=challenge(),c=car(r,-1,76,14),lead=car(r,1,34,11)
  r.fleet=[lead,c];r.d=-2;r.slides=[]
  assert.equal(r.horn(),1)
  assert(lead.yieldFor>0&&c.hornAge===0)
  tick(r,.6);r.d=1.9
  for(let j=0;j<11;j++){
   r.elapsed+=.6;r.horn();tick(r,.6)
   if(j===7)assert(c.v===0)
  }
  assert.equal(c.hornAge,holdLimit)
  assert(c.v>2)
  const retry=r.retry()
  assert(retry.fleet.every(c=>c.hornAge==null))
 }
 {
  const r=challenge(),c=car(r,-1,126,15)
  r.fleet=[c];r.slides=[];r.d=2;r.horn()
  assert.equal(c.hornAge,undefined)
  tick(r,1.5)
  assert(c.hornAge==null&&c.v>6)
  c.s=r.s+15;r.v=20;r.elapsed+=2;r.horn()
  for(let i=0;i<27;i++){r.traffic(dt);r.s+=r.v*dt;r.contacts()}
  assert.equal(r.hp,90)
 }
 {
  const r=challenge(),c=car(r,-1,120,15)
  r.slides=[{kind:'block',s:56,age:1}];r.hazard=r.slides[0];r.fleet=[c]
  r.d=2;r.horn();tick(r,3)
  assert(c.v===0&&c.hornAge==null)
 }
 // Same passing line, speed and traffic. Holding the right lane
 // a second longer only works when the approaching driver stops.
 for(const sound of [false,true]){
  const r=challenge(),c=car(r,-1,108,15,'lorry')
  r.slides=[];r.fleet=[c];r.v=18;r.d=1.92
  if(sound)r.horn()
  for(let i=0;i<350;i++){r.traffic(dt);r.s+=r.v*dt;r.contacts()}
  assert.equal(r.hp,sound?100:90)
  r.d=-2.05
  tick(r,2.5)
  if(sound)assert(c.v>5&&c.hornAge===holdLimit)
 }
 console.log('Horn timing, queues, repeated taps, lane clearance and late collision OK')
 for(const auto of [false,true]){
  const scenic=new Run(0,auto,false,null,42,null,night)
  assert.equal(scenic.mud,null)
  assert.equal(scenic.manualPass,!auto)
  assert(!scenic.slides.some(loose))
  for(const [start] of route){scenic.s=start+21;assert.notEqual(scenic.ground,MUD)}
 }
 if(!night){
  for(const format of ['trial','sprint'])assert.equal(new Run(0,false,false,null,42,entry(format)).mud,null)
  for(const format of ['trial','sprint','full']){
   const r=new Run(0,false,false,null,42,entry(format))
   r.rival=null;r.slides=[];r.d=1.85
   const c=car(r,-1,110,14)
   r.fleet=[c]
   tick(r,1.1);assert(c.v>6&&c.v<14)
   r.horn();tick(r,2.6);assert(c.v>0);r.v=16;for(let n=0;n<215;n++){r.traffic(dt);r.s+=r.v*dt};assert(c.v<1.5)
  }
  const quick=new Run(796,false,true,null,42)
  assert([1080,1180].includes(quick.slides.find(loose).s))
 }
 for(const [a,b] of route){
  const r=challenge(),road=r.path.road
  assert.deepEqual(r.mud,route)
  assert.equal(depthAt(route,a),0)
  assert.equal(depthAt(route,a+5),.5)
  assert.equal(depthAt(route,b),0)
  assert.equal(drag(0,1),0)
  for(let s=a;s<=b;s++){
   const u=r.path.physical(s)
   assert(!road.bridge(u,30)&&!road.tunnel(u,30)&&!road.town(u)&&road.roadKind(u)<2)
   assert(!r.path.gaps.some(([l,h])=>s>=l-50&&s<=h+50))
   if(night)assert(!bumps.some(m=>abs(s-m)<70))
  }
  r.s=a;r.stage=r.path.section(a);r.v=21;r.slides=[];r.fleet=[]
  const drive=()=>{r.d=-2;r.heading=r.vx=r.steer=0;r.tick({up:true},dt)}
  for(let j=0;j<1300&&r.s<b;j++){
   drive()
   if(r.s>a&&r.s<b)assert.equal(r.ground,MUD)
  }
  assert(r.s>=b&&!r.result&&r.v<16&&r.v>8)
  assert.equal(r.hp,100)
  assert.notEqual(r.ground,MUD)
  const exit=r.v
  for(let i=0;i<130;i++)drive()
  assert(r.v>exit+1.5)
 }
 for(const dir of [1,-1]){
  const r=challenge(),[a,b]=route[0];r.s=a-90;r.stage=r.path.section(r.s)
  const c=car(r,dir,(dir===1?a-37:b+37)-r.s,16)
  r.fleet=[c];r.slides=[]
  tick(r,6)
  assert(a<c.s&&c.s<b&&c.v>6&&c.v<11.3)
 }
 console.log(night?'Morning':'Outward','wet tracks, traction, traffic and recovery OK')
 for(let i=0;i<250;i++){
  const r=new Run(0,false,!night,null,73781*i,null,night,night)
  const hazards=r.slides.filter(loose)
  assert.deepEqual(hazards,r.retry().slides.filter(loose))
  counts.add(hazards.length)
  assert(hazards.length>=5&&hazards.length<=7)
  assert(hazards.filter(h=>h.kind==='block').length>=2)
  assert(hazards[0].s<3000)
  if(!night){
   const war=new Run(0,false,false,null,73781*i,entry('full'))
   assert.deepEqual(war.slides.filter(loose),hazards)
  }
  for(const h of hazards){
   const cut=cuts[+night][h.s],u=r.path.physical(h.s)
   all.add(h.s)
   assert(!route.some(([a,b])=>h.s>a-200&&h.s<b+200))
   if(night)assert(!bumps.some(m=>abs(h.s-m)<80))
   assert(!r.path.road.plazas.some(([m,w])=>abs(u-m)<w+55))
   assert(cut&&cut.side===-r.path.road.openSide(u))
   assert(cut.rows.every(row=>row[6]-row[1]>4))
   if(h.kind==='block')assert.equal(cut.side,-r.path.dir)
   assert(!r.path.road.tunnel(u,90)&&!r.path.road.bridge(u,100))
   assert(!r.slides.some(b=>b!==h&&abs(h.s-b.s)<375))
  }
 }
 assert.deepEqual(counts,new Set([5,6,7]))
 assert.equal(all.size,Object.keys(cuts[+night]).length)
 console.log(night?'Morning':'Outward',all.size,'rock cuts, 250 departures, moving and stationary traffic, queued crossings OK')
}
selectTerrain(false)
function race(){
 const r=new Run(0,false,false,null,42,entry('full'))
 r.fleet=[];r.slides=[];r.started=true
 return r
}
{
 const r=race(),x=r.rival
 const [a,b]=r.mud[0]
 Object.assign(x,{s:a-25,v:18.33,final:6000,hold:0,standby:false})
 r.s=x.s-80
 for(let j=0;j<470;j++)moveStar(r,dt)
 assert(x.s>a&&x.s<b&&x.v<12.5&&x.v>8)
 assert.equal(r.cup.starLoss,0)
 assert.equal(r.cup.starHP,100)
}
for(const [s,type] of [[1054,2],[1607,5],[540,4]]){
 const speed=(comfort[type]+3)/3.6
 const a={}
 assert(!surfaceShock(a,type,comfort[type]/3.6))
 assert(surfaceShock(a,type,speed)&&!surfaceShock(a,type,speed))
 const r=race(),x=r.rival
 Object.assign(x,{s,v:speed})
 r.s=s+70;r.v=speed
 for(let i=0;i<90;i++)moveStar(r,dt)
 assert.equal(r.cup.starLoss,3)
 assert.equal(r.cup.loss,0)
 assert.equal(r.cup.starHP,100)
 assert.equal(r.cup.starBill,0)
 const u=race()
 u.s=s;u.v=speed;u.tick({},dt)
 assert.equal(u.cup.loss,3)
 assert.equal(u.cup.starLoss,0)
}
for(const gap of [-9.1,9.1]){
 const r=race()
 r.s=900;r.v=gap>0?18:8
 r.rival.s=r.s+gap;r.rival.v=gap>0?8:18
 rivalContact(r);rivalContact(r)
 assert.equal(r.hp,90);assert.equal(r.cup.starHP,90)
 assert.deepEqual(accounts(r).map(x=>x.loss),[5,5])
 assert.deepEqual(accounts(r).map(x=>x.bill),[0,0])
}
for(const kind of ['gravel','block']){
 const r=race(),x=r.rival
 x.s=745;x.v=19;r.s=905;r.d=-2.4
 r.slides=[{s:850,kind}]
 let pass=false
 for(let i=0;i<1400;i++){
  moveStar(r,dt)
  if(abs(x.s-850)<6){
   assert(x.v*3.6<41)
   if(kind==='block')assert(x.d>1)
   pass=true
  }
 }
 assert(pass)
 assert.equal(r.cup.starLoss,kind==='gravel'?3:0)
}
console.log('Sultaj Star and player penalties, shared impacts and slow crossings OK')

// A scripted call never enters the noise ledger. Repeating a request
// cannot reach a second vehicle until the driver has been quiet.
for(const mode of ['timed','errands','wars','scenic','return']){
 const night=mode==='errands'||mode==='return'
 selectTerrain(night)
 const r=new Run(0,false,mode==='timed',null,55,mode==='wars'?entry('full'):null,night,mode==='errands')
 const first=car(r,-1,92),next=car(r,-1,121),front=car(r,1,33),second=car(r,1,49)
 r.fleet=[second,first,next,front]
 assert.equal(r.horn(),1)
 assert.equal(first.hornAge,0);assert.equal(second.yieldFor,0)
 r.fleet=[next,second]
 for(let i=1;i<=8;i++){
  r.elapsed=i*.5
  assert.equal(r.horn(),0);assert.equal(next.hornAge,undefined)
  if(i<=2)assert.equal(r.noise,0)
  if(i===3)assert.equal(r.noise,2)
 }
 assert(r.ignoring&&r.noise>0)
 if(r.cup)assert.equal(r.cup.loss,0)
 r.elapsed+=8.2;assert(!r.ignoring)
 assert.equal(r.horn(),1);assert.equal(next.hornAge,0)
 const n=r.calls.length
 r.horn(true);assert.equal(r.calls.length,n)
 for(let i=0;i<24;i++)r.horn()
 assert.equal(r.result,'police');assert.equal(r.reputation,0)
 assert.equal(r.retry().reputation,20)
}
console.log('Single-driver responses and noise costs in all manual modes passed')
for(const night of [false,true]){
 selectTerrain(night)
 const r=new Run(0,false,false,null,42,null,night)
 r.fleet=[];r.slides=[]
 // Measure steady throttle on the centre of the lane, no traffic delays.
 // Reset lateral motion to isolate forward dynamics in both directions.
 const speeds=[]
 for(let i=0;i<170000&&!r.result;i++){
  r.d=-2;r.heading=r.vx=0
  r.tick({up:true},1/90)
  if(i%10===0)speeds.push(r.v*3.6)
  if(r.pending)r.resolve('skip')
 }
 assert.equal(r.result,'arrived')
 const high=speeds.filter(v=>v>=85).length/speeds.length
 speeds.sort((a,b)=>a-b)
 console.log(night?'Return':'Outward','throttle only, median, peak, share 85+',speeds[speeds.length>>1].toFixed(1),speeds.at(-1).toFixed(1),high.toFixed(3))
 assert(high<.15&&speeds.at(-1)>72&&speeds[speeds.length>>1]>53)
}


// Distinguish movement of the body from steering. The same surfaces apply
// to both routes, including the non-competitive scenic drive.
for(const night of [false,true]){
 selectTerrain(night)
 const r=new Run(0,false,false,null,123,null,night)
 r.fleet=[];r.slides=[]
 r.horn();r.horn();r.horn();assert(r.ignoring)
 for(let i=0;i<760;i++)r.tick({},dt)
 assert(!r.ignoring&&!r.started&&r.elapsed===0)
 for(const type of [2,4,5]){
  let s=0
  while(s<20850&&!(r.path.road.roadKind(r.path.physical(s))===type&&r.path.road.roadKind(r.path.physical(s+40))===type))s+=5
  assert(s<20850)
  function sway(v){
   Object.assign(r,{v,s,d:-2,wobble:0,jolt:0,heading:0,vx:0,started:true,pending:false,stage:r.path.section(s)})
   let peak=0,vert=0
   for(let i=0;i<115;i++){
    r.tick({},dt)
    peak=Math.max(peak,abs(r.wobble));vert=Math.max(vert,abs(r.jolt))
   }
   if(type===4&&v>10)assert(vert>.01)
   return peak
  }
  assert.equal(sway(0),0)
  assert.equal(sway(18)>.04,type!==4)
 }
}
console.log('Speed-dependent lateral sway, patch movement and quiet waiting passed')

import assert from 'node:assert/strict'
import fs from 'node:fs'
globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64')}
const {Run,curvature,clamp,size,loose}=await import('./drive.mjs')
const {entry,queues,share,offer,accept,standings,boardingSpeed,inBay,rivalContact,formats,moveStar,rivalLabel,accounts,sabotage,preference,quote}=await import('./contest.mjs')

const race=(format='sprint')=>{
 const cup=entry(format)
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
 assert.equal(r.rival.s,r.s+24)
 r.s=r.next-42;r.v=boardingSpeed
 assert(inBay(r))
 r.v+=.01;assert(!inBay(r))
 r.v=0;r.d=.5;assert(!inBay(r))
 r.d=-2;r.s-=.01;assert(!inBay(r))
}
{
 const r=race('trial')
 r.s=r.rival.s-9.1;r.v=20
 rivalContact(r);assert.equal(r.hp,90)
 r.s=r.rival.s-9.1;r.v=20
 rivalContact(r);assert.equal(r.hp,90)
 const t=r.retry()
 assert.equal(t.hp,100);assert.equal(t.cup.rounds.length,0);assert.equal(t.s,2600)
 arrive(t,true)
 assert.equal(t.cup.you,0);assert.equal(t.cup.star,15);assert(t.cup.rounds[0].miss)
 for(let i=0;i<90;i++)t.tick({up:true},dt)
 assert.equal(t.cup.rounds.length,1)
 assert.equal(t.retry().cup.star,0)
}
// The closed road isolates side clearance, response time and abort decisions.
function duel(distance){
 const r=race('full')
 r.s=480;r.d=-2.08;r.v=13;r.fleet=[];r.slides=[]
 Object.assign(r.rival,{s:r.s+distance,v:19,d:-2.32})
 return r
}
{
 const r=duel(20),x=r.rival
 r.d=.95;r.v=24
 moveStar(r,dt)
 assert.equal(x.signal,1);assert(x.defend>0&&x.d<-2)
 assert.match(rivalLabel(r),/covers right/)
 // Hold the player's speed and line. No instantaneous lateral jump.
 for(let i=0;i<135;i++){
  const old=x.d
  r.s+=r.v*dt;moveStar(r,dt)
  assert(Math.abs(old-x.d)<=3.11*dt)
 }
 assert(x.d>.48)
 assert(x.cooldown>5)
 const retry=r.retry()
 assert.equal(retry.rival.defend,0);assert.equal(retry.rival.cooldown,0)
 assert.equal(retry.rival.s-retry.s,40)
}
{
 const r=duel(18),x=r.rival
 r.v=24;r.d=1
 r.fleet=[{...race().fleet[7],s:x.s+68}]
 moveStar(r,dt)
 assert.equal(x.defend,0)
 r.fleet=[];r.s=x.s-6
 moveStar(r,dt)
 assert.equal(x.defend,0);assert(x.d< -2)
}
{
 const r=duel(-24),x=r.rival
 let attempt=false,beside=false
 // A slow player in the left lane can be overtaken without any contact.
 for(let i=0;i<90*13;i++){
  r.s+=r.v*dt;moveStar(r,dt);rivalContact(r)
  if(x.passing===-1&&x.attack)attempt=true
  if(Math.abs(x.s-r.s)<9.2){
   beside=true
   assert(Math.abs(x.d-r.d)>=2.5)
  }
 }
 assert(attempt&&beside&&x.s>r.s+10&&x.d< -1.6)
 assert.equal(r.hp,100);assert.equal(r.hits,0)
}
for(const lag of [1.51,1.5,1.01,1,.01,0]){
 const r=race('trial'),x=r.rival
 r.started=true;r.fleet=[];r.s=r.next-16;r.v=2
 Object.assign(x,{arrived:true,time:5,arrival:5+dt-lag,s:r.next-40,v:0})
 assert.equal(accounts(r,true)[1].tickets,9)
 r.tick({},dt)
 assert.equal(r.cup.rounds[0].close,lag<=preference)
 assert.equal(accounts(r,true)[1].tickets,9)
}
for(const distance of [3,13]){
 const r=race('trial'),x=r.rival
 r.started=true;r.fleet=[];r.s=r.next-15;r.v=1
 Object.assign(x,{s:r.next-42-distance,v:4})
 r.tick({},dt)
 assert(r.boarding)
 const original=r.elapsed
 for(let i=0;i<150;i++)r.tick({},dt)
 assert.equal(r.result,'arrived')
 const lap=r.cup.rounds[0]
 assert.equal(lap.first,true);assert.equal(lap.close,distance===3)
 assert.equal(lap.you,distance===3?6:9)
 assert.equal(r.elapsed,original)
 assert.equal(r.cup.rounds.length,1)
}
{
 const r=duel(18)
 r.pickups=[];r.rival.ambush=true
 sabotage(r);assert.equal(r.slides.length,0)
 r.rival.s=r.s-55
 sabotage(r);sabotage(r)
 assert.equal(r.slides.length,1)
 const gate=r.slides[0]
 assert.equal(gate.kind,'barricade');assert.equal(gate.s-r.s,148)
 r.s=gate.s-7.9;r.d=-2;r.v=19;r.slideTick(dt);r.slideContact()
 assert.equal(r.hp,90);assert.equal(r.v,0);assert(!r.fall)
 const retry=r.retry()
 assert(!retry.slides.some(h=>h.kind==='barricade'))
 assert.equal(retry.fleet.length,23);assert.equal(new Run().fleet.length,15)
}
{
 // A straddling driver leaves an inside gap. Star can repass on the left.
 const r=duel(-24),x=r.rival
 r.d=.05
 let attack=false
 for(let i=0;i<90*12;i++){
  r.s+=r.v*dt;moveStar(r,dt);rivalContact(r)
  if(x.attack&&x.passing===null&&x.d<r.d)attack=true
  if(Math.abs(x.s-r.s)<9.2)assert(r.d-x.d>=2.5)
 }
 assert(attack&&x.s>r.s+10&&r.hp===100)
 const closed=duel(-24)
 closed.d=-.48
 moveStar(closed,dt);assert(!closed.rival.attack)
}

{
 const r=race()
 r.hit(10);r.hit(5)
 assert.equal(r.hp,85);assert.equal(accounts(r)[0].rep,23)
 assert.equal(accounts(r)[0].net,2000);assert.equal(quote(r.hp),600)
 arrive(r)
 const row=r.cup.rounds[0]
 assert(row.first&&row.margin>1.5);assert(row.you<row.star)
 const start=accounts(r)[0].net
 assert.equal(start,2000+row.you*100)
 assert(r.resolve('skip'));assert.equal(r.rival.hold,row.margin)
 assert.equal(r.rival.s,r.s);assert(r.rival.standby)
 assert.equal(accounts(r)[0].net,start)
 assert.equal(r.s,9380)
 const retry=r.retry()
 assert(retry.pending);assert.equal(retry.cup.bill,0)
 // A 12-second arrival advantage survives a repair but not a meal and repair.
 retry.cup.rounds[0]={...row,margin:12}
 assert(retry.resolve('repair'));assert.equal(retry.hp,100)
 assert.equal(accounts(retry)[0].net,start-600);assert.equal(retry.rival.hold,2)
 assert.equal(retry.rival.s,retry.s)
 assert(!retry.resolve('repair'))
 const slow=retry.retry()
 slow.cup.rounds[0]={...row,margin:12}
 assert(slow.resolve('both'));assert.equal(slow.rival.carry,-6)
 assert(Math.abs(slow.rival.time-6)<.01);assert(slow.rival.s>slow.s)
 const poor=slow.retry()
 poor.cup.bill+=start-5
 assert(!poor.resolve('repair'));assert.equal(poor.hp,85)
 assert(poor.resolve('skip'))
}
{
 const r=race(),c=r.cup
 c.you=3;c.road=1
 assert.equal(standings(r),1)
 assert.equal(accounts(r)[0].net,2350)
 c.bill=350;assert.equal(standings(r),0)
 c.bill=360;assert.equal(standings(r),-1)
 c.you++;assert.equal(standings(r),1)
}
{
 const r=race()
 r.hazard={s:r.s+2.866,kind:'gravel'}
 r.v=40/3.6;r.slideContact();r.s+=5.733;r.slideContact()
 assert.equal(r.events.filter(e=>e.kind==='jolt').length,2)
 assert.equal(r.cup.loss,3);assert.equal(r.hp,100);assert.equal(r.cup.bill,0)
 const f=race()
 f.hazard={s:f.s+2.866,kind:'gravel'}
 f.v=46/3.6;f.slideContact()
 assert(f.fall?.topple)
}
{
 const r=race(),g=r.pickups[0]
 r.s=g.s-115;g.trap=true
 assert.equal(offer(r),g);assert(accept(r));assert(!accept(r))
 r.tick({down:true},dt);assert(!r.pickup)
 assert(accept(r))
 for(let i=0;!r.troubleAt&&i<2000;i++)r.tick({},dt)
 assert(r.troubleAt);assert.equal(r.cup.road,g.n)
 assert.equal(accounts(r)[0].gross,150*g.n);assert(!offer(r))
 r.s=r.troubleAt;r.tick({},dt)
 assert(r.waiting.dispute);let start=r.elapsed,clock=r.rival.time
 for(let i=0;i<540;i++)r.tick({},dt)
 assert(!r.waiting);assert(Math.abs(r.elapsed-start-30)<1e-6)
 assert(Math.abs(r.rival.time-clock-30)<1e-6);assert.equal(r.cup.delays,1)
 assert.equal(r.retry().cup.road,0)
}
{
 const r=race('full')
 assert.equal(r.cup.other,60)
 assert.equal(preference,1)
 assert.equal(share(r,false,16),5)
 assert.equal(share(r,false,16.1),5)
 assert.equal(share(r,false,30.1),3)
 const g=r.pickups[0]
 r.s=g.s-190
 assert.equal(offer(r),g)
 const s=race()
 assert(share(s,false,14)>share(s,false,17))
 assert(share(s,false,28)>share(s,false,31))
}
console.log('Stops, collisions, accounting, traps, retries and departure order passed')
const cases=[]
const extended=process.argv.includes('--balance')
for(const f of ['trial','sprint','full'])for(const h of ['skip','locals','all'])for(const seed of extended?[42,1009]:[42]){
 if(!extended&&f==='full'&&h==='skip')continue
 cases.push([f,24,130,h,seed])
}
for(const [format,speedBase,roomBase,win,seed=42] of cases){
 const cautious=format==='full'
 const c=entry(format)
 const r=new Run(c.legs[0][0],false,false,null,seed,c)
 let fastMetres=0,allMetres=0,sabotaged=0,blocks=0,attacks=0,rebounds=0,wasAhead=false,previous=0
 let counter=false,input={},passing=false,overlaps=0,wait=0
 assert.equal(r.rival.s-r.s,formats[format].lead)
 assert(r.rival.v>0)
 for(let i=0;i<210000&&!r.result;i++){
  const x=r.rival
  assert(x.v<=70/3.6+.001)
  if(!cautious&&i%9===0){
   const lead=[...r.fleet,...(x.arrived||x.standby?[]:[{...x,id:-1,dir:1}])].filter(c=>c.dir===1&&c.s>r.s-12).sort((a,b)=>a.s-b.s)[0]
   const opp=r.fleet.filter(c=>c.dir<0&&c.s>=r.s-9).sort((a,b)=>a.s-b.s)[0]
   let dist=lead?lead.s-r.s:Infinity,oppDist=opp?opp.s-r.s:Infinity
   const left=r.next-r.s
   if(dist>64||left<55)passing=false
   const room=cautious&&lead?.id===-1?roomBase+19:roomBase
   if(left>88&&dist<(cautious?59:58)&&dist>9&&(oppDist>room)&&(r.v>(cautious?9:7))){if(r.elapsed-r.lastTap>=11)r.horn();passing=true}
   if(dist<-10||lead?.id===-1&&(oppDist<60||oppDist<93&&dist>9))passing=false
   const slide=r.hazard&&r.hazard.kind!=='gravel'?r.hazard.s-r.s:Infinity
   const bypass=slide<83&&slide> -19
   if(x.defend>0&&x.s-r.s>12)counter=true
   if(x.s<r.s-12||x.defend<=0&&x.d<.1||x.s-r.s>30)counter=false
   const lane=bypass?1.89:counter?-2.12:passing?(lead?.id===-1?1.24:.29):-1.85
   const speed=Math.max(12,Math.min(25,28-430*Math.abs(curvature(r.s+10))))
   let target=bypass?14:dist<27&&dist>0&&!passing&&(!counter||lead?.id!==-1)?Math.min(speed,lead.v+(dist-(cautious?17:15))*.56):speed
   if(!passing&&dist<55&&dist>8&&lead?.id!==-1&&oppDist>100&&r.v>10){if(r.elapsed-r.lastTap>=11)r.horn()}
   if(loose(r.hazard)&&r.hazard.s-r.s> -7&&r.hazard.s-r.s<56)target=Math.min(10.9,target)
   const yaw=clamp((lane-r.d)/Math.max(7,r.v*.41),-.15,.15)
   const desiredSteer=(yaw-r.heading)*7.5+.82*curvature(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1,space:left<=r.v*r.v/24+21 && (r.d<-.55||r.v>6)}
  }
  if(cautious&&i%6===0){
   const left=r.next-r.s,gap=x.s-r.s
   const cars=r.fleet.filter(c=>c.dir>0&&c.s-r.s> -12).sort((a,b)=>a.s-b.s)
   const opp=r.fleet.filter(c=>c.dir<0&&c.s-r.s> -11).sort((a,b)=>a.s-b.s)[0]
   const lead=cars[0],dist=lead?lead.s-r.s:Infinity
   const oppDist=opp?opp.s-r.s:Infinity
   const slide=r.hazard&&r.hazard.kind!=='gravel'?r.hazard.s-r.s:Infinity
   const bypass=slide<92&&slide> -17
   const curve=Math.max(...[1,12,24].map(k=>Math.abs(curvature(r.s+k))))
   let target=Math.min(speedBase, Math.max(11.5,28-495*curve))
   // Return to the left between passes instead of straddling the centre line.
   let lane=dist>62?-1.76:0
   // Ask for room when the rival is in front as well as when
   // passing a slower local. The driver still has to judge the gap.
   if(r.elapsed-r.lastTap>=8&&(dist<52||oppDist<121&&(r.d>-.94||gap>0&&gap<31)))r.horn()
   const near=gap<46&&gap>-12&&!x.arrived&&!x.standby
   if(near){
    if(gap>9&&x.defend>0&&gap<24&&dist>27)counter=true
    if(gap>10&&x.d<-.77&&!x.defend)counter=false
    if(gap<10&&gap>-11)counter=x.d>r.d
    const onRight=counter||x.d>.18
    if(onRight&&dist>25)lane=-2.08
    else if(!onRight&&oppDist>roomBase&&gap<31&&left>64)lane=1.16
    if(!onRight&&gap<17&&oppDist>62&&left>61)lane=.91
    if(gap<11&&gap>-11){
     if(x.d<r.d)lane=clamp(x.d+2.94,.02,2.16)
     else lane=clamp(x.d-2.94,-2.37,0)
    }
    if(gap>9&&gap<25&&(Math.abs(lane-x.d)<2.7||oppDist<roomBase&&x.d<-.9&&gap>12)){
     target=Math.min(target,x.v+(gap-16)*.64)
    }
    if(gap>0&&x.d<r.d&&gap<14&&oppDist<44&&x.d< -2.25)lane=.14
   }else counter=false
   if(left<72||x.arrived&&gap>18&&dist>30)lane=-1.9
   if(dist<18&&dist> -10&&lane<0)lane=.025
   if(bypass){lane=1.96;target=Math.min(target,16)}
   if(loose(r.hazard)&&r.hazard.s-r.s> -7&&r.hazard.s-r.s<56)target=Math.min(10.9,target)
   const yaw=clamp((lane-r.d)/Math.max(8,r.v*.53),-.13,.13)
   const desiredSteer=(yaw-r.heading)*8.2+.82*curvature(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1,space:left<=r.v*r.v/24+21 && (r.d<-.55||r.v>6)}
  }
  if(!x.arrived){allMetres+=x.v;if(x.v>=50/3.6)fastMetres+=x.v}
  if(x.defend>0&&previous<=0)blocks++
  previous=x.defend
  if(x.attack)attacks++
  if(x.s<r.s-10)wasAhead=true
  if(wasAhead&&x.s>r.s+10){wasAhead=false;rebounds++}
  const o=offer(r)
  if(o&&!r.pickup&&(win==='all'||win==='locals'&&!o.suspect)&&o.s-r.s<125)accept(r)
  if(r.pickup||r.waiting)input={}
  r.tick(input,1/90)
  if(process.env.LOG&&r.events.length)for(const e of r.events)console.log(e.kind,Math.round(r.s),r.hp,'gap',Math.round(x.s-r.s),r.cup.rounds.at(-1)?.margin?.toFixed(1))

  if(r.events.some(e=>e.type==='barricade'))sabotaged++
  r.events.length=0
  if(r.v<.12&&r.started&&!r.waiting)wait+=1/90;else wait=0
  if(wait>9)break
  if(!x.arrived&&!x.standby&&Math.abs(r.s-x.s)<260)for(const o of r.fleet){
    const [w,l]=size[o.kind]
    if(Math.abs(o.s-x.s)<(l+9.2)/2-.1&&Math.abs(o.d-x.d)<(2.5+w)/2-.08){
     overlaps++
    }
  }
  if(r.pending){wasAhead=false;counter=false;r.resolve(r.hp<(cautious?55:20)?'repair':'skip');passing=false}
 }

 const [me,other]=accounts(r)
 const pct=Math.round(100*fastMetres/allMetres)

 assert.equal(overlaps,0)
 if(!extended||seed===42&&win!=='skip'){
  assert.equal(r.result,'arrived')
  assert(pct>65)
  assert.equal(r.cup.rounds.length,r.cup.legs.length)
  assert.equal(me.tickets+other.tickets-me.road,c.legs.reduce((sum,[,stop])=>sum+queues[stop],0))
  assert.equal(standings(r),format==='sprint'&&win!=='locals'?-1:1)
  if(win==='all'&&format!=='trial')assert(r.cup.delays>0)
 }
 console.log(format,seed,win,r.result,me.rep,other.rep,'extra',me.road,'delays',r.cup.delays,'overlap',overlaps,'50+ km/h %',pct)
}

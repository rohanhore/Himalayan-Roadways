import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('../index.html','utf8')
globalThis.ASSETS=JSON.parse(src.split('const ASSETS=')[1].split(';\n')[0])
const {Run,at,route,unpack,curvature,clamp,failureChance}=await import('./drive.mjs')
const {END,roadKind,caves,bridges,km,gaps,openSide,town,tunnel,bridge,legSeconds,carryMax,weakAt,frail,inns,meals}=await import('./road.mjs')
const assets=await unpack()
for(let [name,v] of Object.entries(assets)){
 if(!fs.existsSync(name+'.bin')){assert(v.length>0&&v.every(Number.isFinite));continue}
 const ref=fs.readFileSync(name+'.bin')
 let b=new v.constructor(ref.buffer,ref.byteOffset,ref.length/v.BYTES_PER_ELEMENT)
 assert.equal(v.length,b.length)
 if(['trees','edge','bars'].includes(name)){
  const m=name==='edge'?5:4
  // Packed points are sorted spatially and stored at centimetre precision
  const originals=new Set()
  const key=(a,i)=>Math.round(Math.fround(a[i]*100))+','+Math.round(Math.fround(a[i+2]*100))
  const even=q=>{let v=Math.round(q);return Math.abs(v-q)===.5&&v%2?v-1:v}
  function signature(a,i){let s='';for(let j=0;j<m;j++)s+=even(Math.fround(a[i+j]*100))+',';return s}
  for(let i=0;i<b.length;i+=m)originals.add(signature(b,i))
  let max=0
  for(let i=0;i<v.length;i+=m)if(!originals.has(signature(v,i)))max++
  console.log(name,'unmatched',max);assert(max===0)
  continue
 }
 let max=0
 for(let j=0;j<v.length;j++)max=Math.max(max,Math.abs(v[j]-b[j]))
 assert(max<=.007)
 console.log(name,v.length,max)
}
let len=0,last=at(0),climb=0,down=0,maxt=0
for(let i=1;i<=END;i++){
 let p=at(i)
 len+=Math.hypot(p[0]-last[0],p[2]-last[2]);climb+=Math.max(0,p[1]-last[1]);down+=Math.max(0,last[1]-p[1]);last=p
 maxt=Math.max(maxt,Math.abs(curvature(i)));assert(Math.abs(curvature(i))<.035)
}
console.log('Plan length',len,'ascent/descent',climb,down,'radius',1/maxt)

const dt=1/90
function runSteps(r,keys,count){
 for(let i=0;i<count;i++)r.tick(keys,dt)
}
const close=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' vs '+y)
{
 let a=new Run(0,false,true);const clock=a.clock
 runSteps(a,{},300);assert.equal(a.clock,clock);assert.equal(a.elapsed,0)
 runSteps(a,{up:true},90)
 close(a.clock,clock-1);assert(a.v>3)
 runSteps(a,{up:true},9000)
 assert(a.hp<100&&a.hits>=1&&a.s<km[1])
 const b=new Run(1600);b.fleet=[];b.v=16;b.started=true
 runSteps(b,{up:true},2300)
 assert(b.hp<100||b.fall,'A bend must require steering')
 const manual=new Run(3200);manual.v=14;manual.started=true
 const a0=route(manual.s).a
 runSteps(manual,{},35)
 close(manual.heading,-.82*(route(manual.s).a-a0))
}
for(const s of [190,3550,10493,14700,15450,20200]){
 let b=new Run(s);b.fleet=[];b.d=0
 runSteps(b,{up:true},218)
 assert(b.v>7)
 b.heading=0;const origin=b.d
 runSteps(b,{right:true},44);assert(b.d>origin)
 runSteps(b,{space:true},190);assert.equal(b.v,0)
 runSteps(b,{down:true},180);assert(b.v<0)
}
{
 let a=new Run(0,false,true),t=a.clock,c=a.fleet[0]
 assert.equal(a.horn(),1);assert.equal(a.horn(),0)
 runSteps(a,{up:true},140);assert(c.d<-2.8&&c.v<c.base)
 assert(a.fleet[7].s<136&&c.s>53)
 assert.equal(a.hp,100);close(a.clock,t-a.elapsed)
}
{
 const r=new Run(10493,false,true)
 r.s+=20;r.d=.5;r.v=20;r.started=true
 r.fleet=[r.fleet[0]]
 let initial=r.clock
 runSteps(r,{up:true},540)
 assert.equal(r.passes,1);assert.equal(r.hp,100)
 close(r.clock,initial-r.elapsed+2)
 r.contacts();assert.equal(r.passes,1)
 const b=new Run(0,false,true),c=b.fleet[0]
 b.s=c.s-8;b.v=14;b.started=true;b.fleet=[c];initial=b.clock
 for(let i=0;i<70;i++){b.s=c.s-8.1;b.contacts()}
 assert.equal(b.hits,1);assert.equal(b.hp,90);close(b.clock,initial-3)
 b.s+=24;b.contacts();assert.equal(b.passes,0)
 const f=new Run(0,false,true)
 f.s=100;f.d=2.02;f.started=true;f.v=15;f.fleet=[f.fleet[7]]
 runSteps(f,{up:true},110);assert.equal(f.hp,90);assert.equal(f.hits,1)
 const u=new Run(0,false,true)
 u.s=18;initial=u.clock
 for(let i=0;i<150;i++){u.d=-3.1;u.edge(dt)}
 assert.equal(u.hp,95);assert.equal(u.hits,1);close(u.clock,initial-3)
 u.d=-2;u.edge(dt);u.d=-3.12;u.edge(dt);assert.equal(u.hp,90)
 u.hp=5;u.hit(5);assert.equal(u.result,'broken')
 assert.equal(u.retry().hp,100)
}
for(const [a,b,side] of gaps){
 for(let s=a;s<b;s++){
  assert.equal(openSide(s),side);assert(!town(s,side)&&!tunnel(s)&&!bridge(s))
 }
 const f=new Run(a);f.d=side*2.96;f.v=12;f.started=true
 runSteps(f,{left:side<0,right:side>0},350);assert.equal(f.result,'fell')
}
{
 let a=new Run(2999,false,true);a.v=8;a.hp=60;a.hits=4
 runSteps(a,{up:true},100)
 assert(a.pending&&a.stage===1&&a.lastGrant>0)
 let saved=a.clock
 runSteps(a,{up:true},120);close(a.clock,saved)
 assert(a.resolve('skip'));assert.equal(a.hp,60)
 a=a.retry();assert(a.pending);assert(a.resolve('repair'))
 assert.equal(a.hp,100);close(a.clock,saved-10)
 assert(!a.resolve('repair'));a=a.retry();assert(a.pending);assert.equal(a.hp,60)
 close(a.clock,saved);assert.equal(a.hits,4);assert.equal(a.stage,1)
 a.resolve('skip');a.clock=.02;runSteps(a,{up:true},10);assert.equal(a.result,'late')
 for(let i=0;i<7;i++){
  const r=new Run(km[i],false,true)
  assert.equal(r.clock,legSeconds[i])
  if(i===6)break
  const t=new Run(km[i+1]-1,false,true);t.clock=65;t.energy=20;t.v=12
  runSteps(t,{up:true},90);assert(t.pending&&t.parked&&t.hp===100)
  assert(inns[t.stage][1]);assert.equal(t.clock,legSeconds[i+1]+carryMax)
  assert(!t.resolve('both'));assert(t.resolve('chai'));assert(t.energy>54)
  for(const [choice,cost] of Object.entries(meals)){
   const y=t.retry();y.hp=40;const time=y.clock
   assert(y.resolve(choice));assert(!y.pending);close(y.clock,time-cost)
   if(choice==='meal'||choice==='both')assert.equal(y.energy,100)
   if(choice==='repair'||choice==='both')assert.equal(y.hp,100)
   assert(!y.resolve(choice))
  }
 }
 assert(failureChance(7,.1)===0&&failureChance(22,.22)>.5)
 for(const [a,b,d] of frail){
  let fails=0
  for(let seed=0;seed<24;seed++){
   const w=new Run(a,false,true,null,seed*3253)
   assert.equal(openSide(a),d);assert(weakAt(a));assert(!town(a,d))
   w.d=d*3.09;w.v=18;w.heading=.18*d;w.edge(dt)
   if(w.fall)fails++
   else assert.equal(w.hp,95)
  }
  assert(fails>0&&fails<24)
 }
 const hazard=new Run(10000,false,true,null,1701)
 const event=hazard.slides.find(h=>h.kind==='block')
 hazard.s=event.s-100;hazard.slideTick(dt);assert(hazard.hazard===event)
 hazard.s=event.s-7.9;hazard.v=11;hazard.slideContact()
 assert.equal(hazard.hp,90);assert.equal(hazard.v,0)
 hazard.s=event.s-7.9;hazard.slideContact();assert.equal(hazard.hp,90)
 hazard.s=event.s;hazard.d=2;hazard.v=12;hazard.slideContact();assert.equal(hazard.v,12)
 const c=new Run(20913,false,false);c.clock=.05
 runSteps(c,{up:true},130);assert(!c.result);assert.equal(c.clock,.05)
}
// Each axle transmits one kick. Works and gates are ordinary obstructions.
for(const kind of ['gravel','block','works','barricade']){
 const loose=kind==='gravel'||kind==='block'
 for(const v of [11.8,19]){
  const r=new Run(10493,false,true,null,42)
  Object.assign(r,{fleet:[],slides:[{s:10512,kind,age:-1}],d:1.98,v,started:true})
  let jolt=0
  for(let i=0;i<320;i++){r.tick({},dt);jolt=Math.max(jolt,Math.abs(r.jolt))}
  const topple=loose&&v>12.5
  assert.equal(r.result,topple?'toppled':'')
  assert.equal(r.events.filter(e=>e.kind==='jolt').length,loose&&!topple?2:0)
  if(loose&&!topple){assert(jolt>.1);assert.equal(r.hp,100)}
  if(topple){
   assert.equal(r.events.filter(e=>e.kind==='rollImpact').length,1)
   assert.equal(r.hp,0);assert.equal(r.hits,1)
   const t=r.retry()
   assert(!t.fall&&!t.shock&&!t.result&&t.hp===100&&t.hits===0)
  }
 }
}
{
 const r=new Run(0)
 r.hazard={kind:'block',s:8}
 r.v=45/3.6;r.d=2;r.s=4
 r.slideContact();assert(!r.fall)
 r.v=46/3.6;r.d=-2;r.s=.01
 r.slideContact();assert(r.fall.topple)
}
console.log('Steering, brakes, penalties, yielding, passes, cliff gaps, repairs, dhaba and retries passed')
// Feed only ordinary steering, horn, throttle, brake and service choices
// to a keyboard driver at 10 Hz. No changes to position, health or clock.
assert.equal(legSeconds.reduce((sum,t)=>sum+t,0),21*60)
assert.equal(carryMax,10)
const test=(auto,timed,topSpeed=25,expected='arrived')=>{
 const r=new Run(0,auto,timed,null,42);let near=300
 let input={},passing=false
 for(let i=0;i<260000&&!r.result;i++){
  if(!auto&&i%9===0){
   const lead=r.fleet.filter(c=>c.dir===1&&c.s>r.s-12).sort((a,b)=>a.s-b.s)[0]
   const opp=r.fleet.filter(c=>c.dir<0&&c.s>=r.s-9).sort((a,b)=>a.s-b.s)[0]
   let dist=lead?lead.s-r.s:Infinity,oppDist=opp?opp.s-r.s:Infinity
   if(dist>60)passing=false
   if(dist<45&&dist>9&&oppDist>165&&r.v>9){if(r.elapsed-r.lastTap>=11)r.horn();passing=true}
   if(dist<-10)passing=false
   const slide=r.hazard&&r.hazard.kind!=='gravel'?r.hazard.s-r.s:Infinity
   const bypass=slide<83&&slide> -19
   const lane=bypass?1.89:passing?.48:-1.85
   const speed=Math.max(12,topSpeed-230*Math.abs(curvature(r.s+14)))
   let target=bypass?15:dist<27&&dist>0&&!passing?Math.min(speed,lead.v+(dist-18)*.56):speed
   if((r.hazard?.kind==="gravel"||r.hazard?.kind==="block")&&r.hazard.s-r.s<56&&r.hazard.s-r.s> -7)target=Math.min(target,10.8)
   const yaw=clamp((lane-r.d)/Math.max(7,r.v*.53),-.15,.15)
   const desiredSteer=(yaw-r.heading)*7.5+.82*curvature(r.s+.14*r.v)*r.v
   input={left:desiredSteer<-.07,right:desiredSteer>.07,up:r.v<target+.18,down:r.v>target+1.1}
  }
  r.tick(input,1/90)
  if(r.events.length){

   r.events.length=0
  }
  if(r.pending){
   console.log('Reached',r.stage,'remaining',r.lastCarry.toFixed(1),'hits',r.hits)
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
 else {assert(r.passes>5);assert(r.clock>0)}
 console.log(auto?'Watch':'Timed',r.result,'distance',r.s,'hits',r.hits,'passes',r.passes,'elapsed',Math.round(r.elapsed))
}
test(true,false)
// A steady pace can now finish. A very slow drive still misses the deadline.
test(false,true,15,'late')
test(false,true,20.5)
test(false,true)

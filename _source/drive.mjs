import {steerCoach,limitG,suspend} from './race-handling.mjs'
import {raceBegin,raceStep,motor,grid} from './grand-prix.mjs'
import {stretches,MUD,depthAt,drag,mudPace} from './mud.mjs'
import {surfaceShock,slidePace,meetCoach,approaching,hornStop,rollingPace} from './driving.mjs'
import {startErrands,copyErrands,depart,handoff,damage,ride} from './errands.mjs'
import {deliveries} from './morning-road.mjs'
import {curbTick,loseTrust,quote,accounts,dispatch,service,settle,sabotage,moveStar,rivalContact,copyCup} from './contest.mjs'
import {outbound,homeward} from './journey.mjs'
import {split} from './log.mjs'
import {END,bridge,roadKind,surfaceInfo,town,bends,tunnel} from './road.mjs'
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)),lerp=(a,b,t)=>a+(b-a)*t;
export const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const ease=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
export const size={car:[1.78,4.25],taxi:[1.85,4.55],lorry:[2.44,7.75],bus:[2.5,9.2]};
function decode(key,src=ASSETS){
 const bin=atob(src[key]),u=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)
 return u
}
let assets={},a=new Float32Array(decode('track').buffer)
const terrain=[{track:a},{}]
export function selectTerrain(night=false){
 const bank=terrain[+night]
 bank.track??=new Float32Array(decode('track',ASSETS.overnight).buffer)
 a=bank.track;assets=bank
}
export async function unpack(night=false){
 selectTerrain(night)
 const bank=assets
 if(bank.land)return bank
 const src=night?ASSETS.overnight:ASSETS
 await Promise.all(['land','tri','shade','wet','trees','edge','houses','water','bars'].map(async key=>{
  let input=new Blob([decode(key,src)]).stream().pipeThrough(new DecompressionStream('gzip'))
  let buf=await new Response(input).arrayBuffer()
  if(key==='shade'||key==='wet')bank[key]=new Uint8Array(buf)
  else if(key==='water'||key==='houses')bank[key]=new Float32Array(buf)
  else {
   let a=new Uint8Array(buf),n=0;for(let i=0;i<a.length;i++)if(a[i]<128)n++
   const tri=key==='tri',land=key==='land',m=tri||land?3:key==='edge'?5:4
   const out=tri?new Uint32Array(n):new Float32Array(n)
   let p=0
   for(let j=0;j<m;j++){
    const delta=land||tri&&j===0||!tri&&(j===2||key==='edge'&&j===3)
    let last=0
    for(let i=j;i<n;i+=m){
     let v=0,b=0
     while(a[p]>127){v|=(a[p++]&127)<<b;b+=7}
     v|=a[p++]<<b
     last=((v>>>1)^-(v&1))+(delta?last:0)
     out[i]=tri?last+(j?out[i-j]:0):last*.01
    }
   }
   bank[key]=out
  }
 }))
 return bank
}
export function data(key){return assets[key]}

export function route(s){
 let t=clamp((s+120)*2,0,a.length/5-1.001),j=(t|0)*5;
 const k=i=>lerp(a[j+i],a[j+i+5],t%1);
 return {x:k(0),z:k(1),h:k(2),a:k(3),grade:k(4)}
}
export function at(s,d=0,height=0){
 let p=route(s);return [p.x+d*Math.cos(p.a),p.h+height,p.z+d*Math.sin(p.a)]
}
export const curvature=s=>(route(s+5).a-route(s-5).a)/10
import {km,section,brokenRail,openSide,legSeconds,carryMax,weakAt,meals} from './road.mjs'
const {min,max,abs,sign,sin,cos}=Math
export const kinds=['lorry','car','taxi','bus','car','lorry','taxi','car','taxi','bus','lorry','taxi','car','bus','car']
const warsKinds=[...kinds,'taxi','lorry','car','bus','car','bus','taxi','lorry']
export const slideLimit=45
export const loose=h=>h?.kind==='gravel'||h?.kind==='block'
const cruise={lorry:9.1,bus:10.8,taxi:13.3,car:12.5}
export const allowance=s=>{
 const i=section(s)
 return s===km[i]?legSeconds[i]:Math.ceil((legSeconds[i]-5)*(km[i+1]-s)/(km[i+1]-km[i]))+5
}
// The same road event repeats on a checkpoint retry. New departures vary.
const markets=deliveries.map(d=>END-d.u)
function clearSlope(path,u){
 const {bridge,tunnel,plazas}=path.road
 return !plazas.some(([c,r])=>abs(u-c)<r+55)&&!bridge(u,60)&&!tunnel(u,55)
}
function slidePlan(seed,night,challenge){
 const path=night?homeward:outbound,events=[]
 const random=rng(seed^0x4ca7d013)
 const pick=sites=>sites[Math.floor(random()*sites.length)]
 function add(kind,s){events.push({s,kind,age:-1,hit:false})}
 if(night){
  for(const s of markets)add('market',s)
 }else{
  // Preserve the original seed-to-maintenance mapping on scenic trips.
  const worksRandom=rng(seed)
  for(let i=0;i<5;i++)worksRandom()
  let s=[13358,14007,15194][Math.floor(worksRandom()*3)]
  if(challenge&&s===14007)s=15194
  if(clearSlope(path,s))add('works',s)
 }
 if(challenge){
  // Five guaranteed locations, with two independently optional falls.
  // Each set of alternatives has been surveyed for space on BOTH sides.
  // The two left-bank closures always leave a usable lane on the right.
  const bands=night?[
   ['gravel',[1130,1270]],['block',[4050,4070]],['gravel',[7530,8430]],
   ['gravel',[9500,11860]],['block',[16320]]
  ]:[
   ['gravel',[1080,1180]],['gravel',[4550,5200]],['block',[11340,11470,11650]],
   ['block',[14060]],['gravel',[17300,18530]]
  ]
  const chosen=bands.map(([kind,options])=>[kind,pick(options)])
  const extra=night?[[chosen[3][1]===9500?11860:9500],[19510]]:[[7970,8070],[9190]]
  for(const options of extra)if(random()<.5)chosen.push(['gravel',pick(options)])
  for(const [kind,s] of chosen)add(kind,s)
 }
 return events.sort((a,b)=>a.s-b.s)
}
export function failureChance(speed,angle){
 const impact=abs(speed*sin(angle))
 return clamp((abs(speed)-9)*.018+max(0,impact-1.2)*.17,0,.95)
}
const extent=c=>(size.bus[1]+size[c.kind][1])*.5
function spawn(id,s,lap=0){
 const kind=warsKinds[id],dir=id<7||id>=15&&id<19?1:-1,base=cruise[kind]+(dir<0?2.2:0)+.65*sin(id*12+lap*4)
 return {id,kind,dir,lap,s,d:-2.12*dir,base,v:base,brake:false,yieldFor:0,contact:false,passed:false,eligible:false}
}
// Two axles reach the same irregular line of repairs at different times.
const safePhase=s=>s*.224+sin(s*.064)*1.2
function patch(s){
 let n=Math.floor(s/10),x=s-10*n-4.8-2.1*sin(n*16.7)
 return Math.exp(-x*x*1.4)*(.65+.32*sin(n*3.77))-.28*Math.exp(-((x-1.6)**2)/1.2)
}
export class Run{
 constructor(s=0,auto=false,timed=false,save=null,seed=(Math.random()*4294967296)>>>0,cup=null,night=false,errands=false){
  this.path=(save?.night||night)&&!timed&&!cup&&!save?.cup?homeward:outbound
  this.errands=copyErrands(save?.errands)??(errands&&this.path.night&&!auto&&s===0?startErrands():null)
  this.cup=copyCup(save?.cup||cup);this.rival=null
  this.splits=save?.splits?.slice()||[]
  this.origin=s;this.timed=timed;this.auto=auto&&!timed;this.boarding=null
  this.stage=save?.stage??this.path.section(s);this.s=save?.s??s
  this.d=-2.03;this.v=this.auto?11:0;this.started=this.auto
  this.steer=this.vx=this.pressure=this.stop=this.roll=this.pitch=this.long=this.heading=this.jolt=0
  this.hp=save?.hp??100;this.hits=save?.hits??0;this.passes=save?.passes??0
  this.clock=save?.clock??allowance(this.s);this.elapsed=save?.elapsed??0
  this.shake=this.rail=this.bump=this.wheel=0;this.hornTime=-10
  this.events=[];this.result='';this.fall=null
  this.energy=save?.energy??100;this.seed=save?.seed??seed
  this.shock=0;this.axle=0;this.wobble=0
  const challenge=!!(this.timed||this.errands||this.cup)
  this.mud=challenge?stretches[+this.path.night]:null
  const finish=this.cup?this.path.km[this.cup.legs.at(-1)[1]]:END
  this.slides=slidePlan(this.seed,this.path.night,challenge).filter(o=>o.s<finish&&o.s>this.s+(o.kind==='market'?-10:72))
  this.railCount=save?.railCount??0;this.hazard=null
  this.lastCarry=save?.lastCarry??0
  this.pending=save?.pending??false;this.lastGrant=save?.lastGrant??0
  this.resetFleet()
  this.noise=clamp(save?.noise||0,0,20);this.quietKm=save?.quietKm||0
  if(this.cup&&!this.pending)dispatch(this)
  this.savePoint()
 }
 resetFleet(){
  this.calls=[];this.lastTap=-15;this.idleSeconds=0
  this.fleet=[53,221,365,542,698,882,1059,136,399,618,808,1091,1340,1582,1755].map((u,i)=>spawn(i,this.s+u))
  if(this.cup)for(let i=kinds.length;i<warsKinds.length;i++)this.fleet.push(spawn(i,this.s+1100))
  if(this.path.night&&this.s<5700)for(const c of this.fleet)c.s=this.s+(c.s-this.s)*1.54
  for(const c of this.fleet)this.schoolRun(c)
  if(this.auto)for(const c of this.fleet)if(c.dir>0)c.s+=125
 }
 take(){
  if(!this.auto)return
  this.auto=false
  // Restore the slow lane beyond the visible scene when leaving a tour.
  let next=493
  for(const c of this.fleet){
   if(c.dir===1&&c.s>=this.s-100&&c.s<this.s+450)next=max(next,c.s-this.s+135)
  }
  for(let i=0;i<this.fleet.length;i++){
   const c=this.fleet[i]
   if(c.dir===1&&c.s>=this.s+450){
    this.fleet[i]=spawn(c.id,this.s+next,c.lap+1)
    next+=140
   }
  }
 }
 get next(){return this.path.km[this.stage+1]}
 get ground(){return depthAt(this.mud,this.s)>0?MUD:this.path.road.roadKind(this.u)}
 get u(){return this.path.physical(this.s)}
 curve(s){return this.path.dir*curvature(this.path.physical(s))}
 get parked(){return this.pending}
 schoolRun(c){
  c.school=this.path.night&&c.kind==='bus'&&c.dir<0&&((c.s>5800&&c.s<12050)||(c.s>18500&&c.s<20400))
 }
 slideTick(dt){
  this.hazard=null
  for(const h of this.slides){
   const left=h.s-this.s
   if(left>(h.kind==='market'?210:156)||left< -155)continue
   if(h.age<0){h.age=0;this.events.push({kind:'slide',type:h.kind})}
   h.age+=dt
   // Early grit is visible with the warning. Time the heavier release to
   // the approach, even when the driver lifts early. A stopped driver can
   // wait it out. Reversing never rewinds falling debris.
   if(loose(h)){
    const phase=h.phase||0
    const rate=phase>=1.1?1:.14+.86*ease(118,79,left)
    h.phase=max(phase+dt*rate,5.95*ease(109,9,left))
    if(!h.rumble&&h.phase>=1.32){
     h.rumble=true;this.events.push({kind:'rumble'})
    }
   }
   this.hazard=h
  }
 }
 slideContact(){
  const h=this.hazard
  if(!h||this.auto)return
  const dist=h.s-this.s
  if(loose(h)){
   // Evaluate the front and rear axle crossings separately. A fast entry
   // rolls the bus even on the open side of a major slide.
   const contact=abs(dist)<=4.1||h.kind==='block'&&abs(dist)<=8&&this.d<=1.04
   if(contact&&abs(this.v)*3.6>slideLimit+.000001){
    this.fall={age:0,side:this.d>0?-1:1,v:this.v,topple:true}
    this.v=0;this.events.push({kind:'fall'});return
   }
   for(const [axle,offset] of [[1,2.867],[-1,-2.867]]){
    if(abs(dist-offset)>.75){if(h.last===axle)h.last=0;continue}
    if(h.last===axle||abs(this.v)<.2)continue
    h.last=axle
    if(this.cup&&this.shockMark!==h.s&&abs(this.v)>35/3.6){
     this.shockMark=h.s;loseTrust(this,3)
    }
    // A safe landslide crossing still shakes the bus, without a hidden cargo penalty.
    this.axle=axle;this.shock=.39
    this.shake=max(this.shake,.23+abs(this.v)*.032)
    this.v*=.94
    this.events.push({kind:'jolt'})
   }
   if(h.kind==='gravel')return
  }
  const end=h.kind==='works'?13:h.kind==='market'?10:8
  if(dist>15||dist< -end-6||this.d>1.65)h.hit=false
  if(dist>8||dist< -end||this.d>1.04)return
  if(!h.hit){this.hit(10);h.hit=true;this.events.push({kind:'debris',barrier:h.kind==='barricade',market:h.kind==='market'})}
  // A glancing blow nudges the bus into the clear lane. A frontal hit
  // stops at the rock face and leaves room to reverse and steer around it.
  if(dist>7.48&&this.d<.4){
   this.s=h.s-8.12;this.v=min(this.v,0)
  }else if(dist< -end+.5&&this.d<.4){
   this.s=h.s+end+.12;this.v=max(this.v,0)
  }else{
   this.d=1.06;this.heading=max(this.heading,0);this.v*=.52
  }
 }
 clearBay(){
  let position=this.s+18
  for(let c of [...this.fleet].sort((a,b)=>a.s-b.s)){
   if(c.dir!==1||c.s<this.s-15)continue
   if(c.s<position){c.s=position;c.passed=true}
   position=c.s+14
  }
 }
 savePoint(){
  const {s,stage,hp,hits,passes,clock,elapsed,energy,seed,railCount,pending,lastGrant,lastCarry}=this
  this.save={noise:this.noise,quietKm:this.quietKm,errands:copyErrands(this.errands),night:this.path.night,cup:copyCup(this.cup),splits:this.splits.slice(),s,stage,hp,hits,passes,clock,elapsed,energy,seed,railCount,pending,lastGrant,lastCarry}
 }
 retry(){
  if(this.gp)return grid(new Run(0,false,false,null,this.seed,null,true),this.gp.settings)
  const r=new Run(this.origin,this.auto,this.timed,this.save)
  return r
 }
 resolve(choice){
  const cost=meals[choice],fix=choice==='repair'||choice==='both'
  if(this.cup&&fix&&quote(this.hp)>accounts(this)[0].net)return false
  if(!this.pending||typeof cost!=='number'||(fix&&this.hp===100)||this.timed&&this.clock<=cost)return false
  this.pending=false;this.elapsed+=cost
  if(this.errands)depart(this)
  if(this.timed)this.clock-=cost
  const rivalDelay=this.cup?service(this,fix):0
  if(fix)this.hp=100
  if(choice==='meal'||choice==='both')this.energy=100
  if(choice==='chai')this.energy=min(100,this.energy+35)
  if(this.cup)dispatch(this,cost,rivalDelay)
  // Keep the pre-purchase checkpoint as a retry point. Restoring it also
  // restores time and health, so a repeat visit can never stack benefits.
  return true
 }
 get manualPass(){return !this.auto}
 get singleLane(){
  const h=this.hazard
  return !!h&&h.kind!=='gravel'&&this.s<h.s+45
 }
 get reputation(){return Math.max(0,20-this.noise)}
 // Separate the physical sound from the response. Rapid taps count even when
 // the horn sample hasn't finished. Only independent requests can be answered.
 get hornClock(){return this.elapsed+this.idleSeconds}
 get ignoring(){return this.calls.filter(t=>this.hornClock-t<8).length>=3||this.hornClock-this.lastTap<1.3}
 horn(scripted=false){
  if(!this.manualPass||this.pending||this.result||this.fall||scripted)return 0
  const t=this.hornClock
  this.calls=this.calls.filter(x=>t-x<8)
  const repeated=t-this.lastTap<1.3
  this.lastTap=t;this.calls.push(t)
  if(this.calls.length>=3){
   const warn=this.calls.length===3
   const loss=warn?0:Math.min(2,this.reputation)
   this.noise+=loss;this.quietKm=0
   this.events.push({kind:'noise',loss,warn})
   if(!this.reputation)this.end('police')
   return 0
  }
  if(repeated)return 0
  this.hornTime=t
  if(!this.singleLane){
   const oncoming=approaching(this)
   if(oncoming&&oncoming.hornAge==null&&!oncoming.contact&&oncoming.s-this.s>extent(oncoming)){
    const span=oncoming.s-this.s
    // A hairpin can hide the next vehicle even at short range. Check the
    // bend along this actual stretch, including a reverse bend halfway.
    let sweep=0
    for(let x=2;x<span;x+=4)sweep+=4*abs(this.curve(this.s+x))
    if(sweep<1.02){
     oncoming.hornAge=0
     const [delay,force]={car:[.36,7.8],taxi:[.31,7.7],bus:[.54,6.3],lorry:[.69,5.6]}[oncoming.kind]
     oncoming.delay=delay;oncoming.decel=force
    }
   }
  }
  const c=this.fleet.filter(c=>c.dir===1&&c.s>=this.s-1&&c.s<=this.s+78&&!c.contact).sort((a,b)=>a.s-b.s)[0]
  if(!c)return 0
  c.yieldFor=clamp(5.2+(c.s-this.s)/10,6,11)
  return 1
 }
 hit(hp){
  if(this.result)return
  if(this.gp){
   if(this.gp.clock>(this.gp.lastKnock??-1)+.38){
    this.hits++;this.shake=hp===10?.68:.47
    this.events.push({kind:'bump',hp})
    this.gp.lastKnock=this.gp.clock
   }
   return
  }
  if(this.errands)damage(this,hp*1.26,hp===10?'Collision':'Scrape')
  if(this.cup)this.cup.loss+=hp===10?5:2
  this.hp=max(0,this.hp-hp);this.hits++;this.shake=hp===10?1:.58
  if(this.timed)this.clock-=3
  for(const c of this.fleet)if(c.dir===1&&abs(c.s-this.s)<22)c.passed=true
  this.events.push({kind:'hit',hp})
  if(!this.hp)this.end('broken')
  else if(this.timed&&this.clock<=0)this.end('late')
 }
 end(reason){this.result=reason;this.v=0;this.clock=max(0,this.clock);return reason}
 // Traffic follows a slower leader. A horn requests room on the left.
 // Oncoming drivers can pull aside and brake under their own power.
 traffic(dt){
  const fleet=this.fleet,manual=this.manualPass&&!this.singleLane
  for(let i=0;i<fleet.length;i++){
   let c=fleet[i],delta=c.s-this.s
   // Keep both buses inside the simulated area when recycling vehicles.
   const rear=min(0,(this.rival?.s??this.s)-this.s)
   if(delta < rear-119 || (c.dir===1&&delta>(this.cup?1390:1250)&&!this.auto)){
    let far=492
    for(let other of fleet)if(c!==other&&c.dir===other.dir)far=max(far,other.s-this.s)
    const span=this.cup?(c.dir<0?([120,123,308][(c.id+c.lap)%3]+17*sin(c.id*19+9*c.lap)):117+29*sin(c.id+7*c.lap)):
     (c.dir<0?244+64*sin(c.id*19+9*c.lap):157+38*sin(c.id+7*c.lap))*(this.path.night?1+.69*ease(8300,2900,this.s):1)
    if(delta>(this.cup?1390:1250)&&fleet.some(b=>b.dir>0&&b.s-this.s<rear-73))continue
    const where=delta<rear-119?far+span:rear-105
    c=fleet[i]=spawn(c.id,this.s+where,c.lap+1)
    this.schoolRun(c)
    if(where<0)c.passed=true
    delta=where
   }
   const old=c.v
   c.yieldFor=max(0,c.yieldFor-dt)
   // Give the guided tour an unobstructed long view. In manual modes
   // distant cars match a common cruising speed to prevent long convoys.
   // A slow lorry emerging from a wash must regain enough speed to
   // leave the timed run passable with the original checkpoint budget.
   const freeSpeed=this.timed&&c.kind==='lorry'&&c.dir>0?max(10.35,c.base):c.base
   const cruiseSpeed=c.dir<0?lerp(c.base,13.4,ease(84,245,delta)):this.auto?16.7:lerp(freeSpeed,11.1,ease(87,235,delta))
   let target=cruiseSpeed*(c.yieldFor>0?.67:1)
   if(this.mud)target=min(target,mudPace(this.mud,c.s,c.dir,min(11,c.base*.80)))
   const star=this.rival?.standby?null:this.rival
   const slide=this.slides.find(h=>loose(h)&&(h.s-c.s)*c.dir<123&&(h.s-c.s)*c.dir> -54)
   const hazard=this.hazard||(star&&this.slides.find(h=>Math.abs(h.s-star.s)<156&&h.kind!=='gravel'))
   if(hazard&&hazard.kind!=='gravel'&&hazard.kind!=='block'){
    const dist=hazard.s-this.s
    if(!this.auto&&hazard.kind!=='market'&&c.dir>0&&dist> -108&&c.s<hazard.s+6){
     // Let drivers already inside the work zone clear it.
     if(c.s<hazard.s-13)target=min(target,max(0,(hazard.s-c.s-17)*.79))
    }
    if(c.dir<0&&dist> -38&&c.s>hazard.s+45)
      target=min(target,max(0,(c.s-hazard.s-71)*.87))
   }
   const [w,len]=size[c.kind]
   const limit=4.13-w*.5
   let lane=-c.dir*(c.yieldFor>0?limit:2.12+.08*sin(c.s/39))
   const bay=this.path.night&&c.dir>0?markets.find(s=>abs(c.s-s)<110):undefined
   if(bay!==undefined){
    const x=c.s-bay
    if(!this.auto&&this.s>bay-212&&this.s<bay+46&&x< -48)target=min(target,max(0,(-54-x)*.72))
    else{
     lane=lerp(lane,2.08,ease(-54,-17,x)*ease(54,17,x))
     target=min(target,9)
    }
   }
   let yielding=false,detour=false,stopping=false
   if(slide){
    const offset=c.s-slide.s
    target=min(target,slidePace(offset*c.dir,slide.kind==='block'?7.2:8.7))
    if(slide.kind==='block'){
     // A coach owns the open lane until its tail clears. Local vehicles
     // already on the bypass finish crossing. Then release the queue.
     const booked=this.s>slide.s-159&&this.s<slide.s+48||star&&star.s>slide.s-159&&star.s<slide.s+48
     if(c.dir<0){
      const passing=fleet.some(b=>b.dir>0&&b.s>slide.s-48&&b.s<slide.s+36&&b.detour)
      if((booked||passing)&&offset>38)target=min(target,max(0,(offset-61)*.74))
     }else{
      if(offset< -47||offset>38)c.detour=false
      if(offset>=-47&&offset<=38){
       const approaching=fleet.some(b=>b.dir<0&&b.s>slide.s-56&&b.s<slide.s+39)
       if(!c.detour&&offset< -16&&(approaching||booked))target=min(target,max(0,(-offset-30)*.7))
       else{
        c.detour=true;detour=true
        lane=lerp(lane,2.12,ease(-45,-17,offset)*ease(37,12,offset))
       }
      }
     }
    }
   }
   if(c.dir<0&&c.contact)lane=limit
   if(c.dir<0&&!this.auto&&delta> -13&&delta<132){
    const cap=meetCoach(this,c,delta,extent(c),w)
    // Apply the rolling floor only to an ordinary pass. A narrower
    // section, queue, or collision may independently require a full stop.
    stopping=manual&&hornStop(this,c,dt)
    if(stopping){
     yielding=true;lane=limit;target=0
    }else if(cap!==Infinity){
     yielding=true
     lane=manual&&!c.contact?2.56:limit
     target=min(target,manual?max(rollingPace,min(cap,cruiseSpeed*.80)):cap)
    }
   }
   if(c.dir===1&&delta<0&&delta>-36&&this.d<.18&&abs(this.d-c.d)<2.7){
    const clear=-delta-extent(c)-(hazard&&hazard.kind!=='gravel'?20:2)
    target=min(target,max(0,this.v+clear*.7),max(0,clear*1.8))
   }
   if(star){
    if(c.dir<0&&delta> -15&&delta<94&&this.d>-.98&&!manual)lane=limit
    const deltaStar=c.s-star.s
    // When Star is alongside a string of vehicles, the next lorry
    // also has to leave space as the coach tucks back in.
    if(c.dir>0&&star.d>-.45&&deltaStar> -11&&deltaStar<16&&c.d< -1.8&&
       star.d-c.d<(w+2.5)/2+.26&&!detour&&bay===undefined)
     lane=min(lane,-limit)
    if(c.dir>0&&deltaStar<0&&deltaStar> -46&&abs(star.d-c.d)<(w+2.5)*.5+.1){
     const room=-deltaStar-(len+9.2)*.5-2
     target=min(target,max(0,star.v+room*.7),max(0,room*1.55))
    }
    if(c.dir<0&&deltaStar> -18&&deltaStar<93&&(star.d>-.96||star.passing!==null)){
     lane=limit
     if(star.d>.44&&deltaStar>10&&!(hazard&&hazard.kind!=='gravel'&&c.s<hazard.s+37))target=min(target,max(manual?rollingPace:0,(deltaStar-16)*.89))
    }
    if(c.dir<0&&hazard&&hazard.kind!=='gravel'&&star.s<hazard.s+38&&star.s>hazard.s-157&&c.s>hazard.s+37)
     target=min(target,max(0,(c.s-hazard.s-64)*.87))
   }
   for(const b of fleet){
    if(b.dir!==c.dir||b===c)continue
    const gap=(b.s-c.s)*c.dir
    if(gap>0&&gap<47){
     const clear=gap-(len+size[b.kind][1])*.5-3.8
     target=min(target,max(0,b.v+.65*(clear-.75*b.v)),max(0,clear*1.3))
    }
   }
   // Do not pull back towards an overtaking coach while it is alongside.
   if(c.dir===1&&(abs(delta)<extent(c)+3&&this.d>c.d+.65||star&&abs(c.s-star.s)<extent(c)+3&&star.d>c.d+.65))
    lane=min(lane,c.d)
   const rate=bay!==undefined||detour?2.56:yielding?1.72:.96
   c.d+=clamp((lane-c.d)*2.3,-rate,rate)*dt
   c.v=max(0,old+(stopping?-min(c.decel,old*5.5):clamp((target-old)*2.2,-7.8,2.2))*dt)
   if(slide&&abs(slide.s-c.s)<=11)c.v=min(c.v,slide.kind==='block'?7.2:8.7)
   if(target<.01&&c.v<.16)c.v=0
   c.brake=c.v<old-.69*dt||target===0
   c.s+=c.v*dt*c.dir
  }
 }
 contacts(){
  for(let c of this.fleet){
   const diff=c.s-this.s,length=extent(c),width=(size.bus[0]+size[c.kind][0])*.5
   if(c.dir===1&&diff>length)c.eligible=true
   if(abs(diff)>length+1.6)c.contact=false
   if(c.dir===1&&!c.passed){
    if(diff< -length-1.5){
     c.passed=true
     if(c.eligible&&!this.auto&&this.v>c.v&&this.d>c.d+.9){
      this.passes++;if(this.timed)this.clock+=2
      this.events.push({kind:'pass'})
     }
    }
   }
   if(abs(diff)>length+.16)continue
   const rel=clamp(diff,-4.35,4.35)*sin(this.heading)
   const separation=this.d+rel-c.d
   if(abs(separation)>width+.45)c.contact=false
   const overlap=abs(diff)<length-.05&&abs(separation)<width-.04
   if(overlap&&!c.contact&&!this.auto){
    c.contact=true;c.passed=true;this.hit(10)
    if(this.result)return
    this.wheel=0
    if(c.dir===1){
     c.yieldFor=6
     if(diff>=0)this.v=max(0,min(this.v*.48,c.v-1.5))
     else {c.v=max(0,this.v-1);this.v=max(this.v,0)}
     this.heading=.047*(separation>=0?1:-1)
    }else{
     c.v*=.24
     this.v=max(0,this.v*.3)
     this.d=min(this.d,c.d-width-.08);this.heading=-.03
    }
   }
   if(c.contact&&c.dir===1&&overlap&&diff>0&&diff>length-1){
    this.v=min(this.v,c.v);this.s=c.s-length
   }

  }
 }
 edge(dt){
  const side=sign(this.d),offset=abs(this.d)
  const limit=3.045-min(.81,abs(sin(this.heading))*3.78)
  const gap=this.path.gaps.find(([a,b])=>this.s>=a&&this.s<b)
  if(this.rail&&(this.rail!==side||offset<limit-.44))this.rail=0
  if(gap&&gap[2]===side){
   if(offset>4.64){
    this.fall={age:0,side,v:this.v}
    this.v=0;this.events.push({kind:'fall'})
   }
   return
  }
  if(offset<=limit)return
  if(this.rail!==side){
   const weak=this.path.frail.find(([a,b])=>this.s>=a&&this.s<b)
   if(weak&&weak[2]===side){
    const roll=rng(this.seed^Math.imul(weak[0]+this.railCount++,0x9e3779b1))()
    if(roll<failureChance(this.v,this.heading)){
     this.fall={age:0,side,v:this.v,rail:weak[0]}
     this.v=0;this.events.push({kind:'fall'});return
    }
   }
   this.hit(5);this.rail=side;this.v*=.57
   if(this.gp){
    this.jostle=.044;this.wheel*=.23
    this.heading=-side*sign(this.v)*.078
   }
  }
  this.d=side*limit
  if(sin(this.heading)*side*sign(this.v)>0)this.heading=0
  this.v*=Math.exp(-dt*1.08)
 }
 tick(k,dt){
  if(this.result)return this.result
  if(this.pending)return
  if(this.fall){
   if(this.fall.topple&&this.fall.age<.94&&this.fall.age+dt>=.94){
    this.hits++;this.hp=0
    this.events.push({kind:'rollImpact'})
   }
   this.fall.age+=dt
   if(this.fall.age>=(this.fall.topple?1.95:1.31))return this.end(this.fall.topple?'toppled':'fell')
   return
  }
  if(this.gp&&!raceBegin(this,dt))return
  if(this.cup&&curbTick(this,k,dt))return this.result
  if(this.boarding){settle(this,dt);return this.result}
  if(!this.started&&!k.up&&!k.down&&!this.pickup){this.idleSeconds+=dt;return}
  this.started=true;this.elapsed+=dt
  this.shake=max(0,this.shake-dt*1.64)
  if(this.timed&&(this.clock-=dt)<=0)return this.end('late')
  if(this.cup)sabotage(this)
  if(!this.gp){this.slideTick(dt);this.traffic(dt)}
  if(this.cup)moveStar(this,dt)
  const {dir,physical,road:{town,tunnel,bridge,roadKind}}=this.path,u=this.u
  const mud=depthAt(this.mud,this.s),base=roadKind(u),type=mud>0?MUD:base
  const grade=dir*route(u).grade,turn=this.curve(this.s),grip=lerp(surfaceInfo[base][1],surfaceInfo[MUD][1],mud)
  let old=this.v
  const steer=clamp((k.analog||0)+Number(!!k.right)-Number(!!k.left),-1,1)
  this.pressure=clamp(this.pressure+dt*(k.down?3.35:-5))
  if(this.auto){
   let target=min(18.65-6.5*ease(.005,.024,abs(this.curve(this.s+19))),surfaceInfo[type][4])
   if(town(u+dir*26)>.05)target=min(target,10.85)
   if(tunnel(u,32)||bridge(u,40))target=min(target,13)
   for(let c of this.path.bends)target=min(target,18.6-10.3*ease(116,59,abs(this.s+6-c)))
   for(let c of this.fleet)if(c.dir===1&&c.s>this.s)target=min(target,c.v+.48*(c.s-this.s-extent(c)-12))
   if(this.hazard&&abs(this.s-this.hazard.s)<80)target=min(target,10)
   target=max(0,min(target,Math.sqrt(max(0,END-this.s)*7.2)))
   this.v+=clamp((target-this.v)*2.6,-6,3.7)*dt
  }else if(this.pickup){
   const room=max(0,this.pickup.s-this.s-1)
   let target=min(17,Math.sqrt(11.9*room))
   for(const c of [...this.fleet,this.rival])if(c&&c.dir!==-1&&c.d<.4&&c.s>this.s&&c.s-this.s<48)
    target=min(target,max(0,c.v+(c.s-this.s-15)*.7))
   this.v=max(0,this.v+clamp(target-this.v,-10*dt,3.6*dt))
  }else if(k.space){this.v=sign(old)*max(0,abs(old)-dt*13*grip);this.stop=0}
  else if(k.down){
   if(this.v>0){this.v=max(0,this.v-(3.6+this.pressure*6.8*grip+grade*9.81)*dt);this.stop=0}
   else if((this.stop+=dt)>.72)this.v=max(-4,this.v-2.4*dt)
  }else{
   this.stop=0
   if(k.up){
    // Load rises at road speed. Tyre scrub on bends and poor surfaces costs
    // momentum, but leaves the low gears available for pulling away uphill.
    const load=1.62*ease(15,24,old)+ease(9,18,old)*(min(3.25,abs(turn)*120)+max(0,1-grip)*3.2)
    if(this.gp)this.v=clamp(this.v+dt*(old<0?7.3:motor(old,grip,grade,turn,this.draft)),-4,29.17)
    else this.v=min(25,this.v+dt*(this.v<0?7.3:4.94*grip-9.81*grade-.0047*old**2-.051*old-load))
   }
   else this.v=sign(old)*max(0,abs(old)-dt*(.58+max(0,grade*9.81*sign(old))))
  }
  if(mud>0&&this.v>0&&!k.down&&!k.space)this.v=max(0,this.v-dt*drag(this.v,mud))
  this.brake=!!(k.down||k.space||(this.auto||this.pickup)&&(this.v-old)<-.9*dt)
  const smooth=(a,b,h)=>lerp(a,b,1-Math.exp(-dt*h))
  const speed=abs(this.v),rate=clamp(1-this.d*turn,.89,1.11)
  const response=this.gp?(!steer?18.5:steer*this.wheel<0?17:9.5):(steer?8.6:12)
  this.wheel=smooth(this.wheel,steer,response)
  const next=clamp(this.s+dt*this.v*cos(this.heading)/rate,0,END)
  const curve=route(physical(next)).a-route(u).a
  if(this.auto){
   const x=this.hazard&&this.hazard.kind!=='gravel'?this.s-this.hazard.s:Infinity
   const lane=-2.03+4.1*ease(-87,-48,x)*ease(40,9,x)
   this.vx=smooth(this.vx,clamp((lane+.12*sin(this.s/29)-this.d)*1.5,-2.3,2.3),6.7)
   this.heading=Math.atan2(this.vx,max(7,speed))
  }else if(this.pickup){
   const aim=clamp((-2.52-this.d)*1.3,-2.95,2.95)
   this.vx=smooth(this.vx,aim,5.3)*clamp(speed/3)
   this.heading=Math.atan2(this.vx,max(6,speed));this.wheel=0
  }else{
   // Supply 18% of the curve yaw. Leave the lane and line to the driver.
   const gain=min(.055, .53/max(1,speed))*grip*(.91+.09*ease(0,25,this.energy))
   const rut=type===5?.021*sin(this.s*.32):0
   if(this.gp){
    // Keep the full keyboard range useful at speed. The steering ratio
    // varies with speed, independent of whether the driver touches the brake.
    const rate=curve/dt,yaw=min(gain*speed,1.35*limitG(grip)/max(1,speed))
    const request=this.wheel*yaw*sign(this.v)+.18*rate+rut*clamp(speed/6)
    const braking=this.brake?clamp((old-this.v)/(dt*13*grip)):0
    this.heading=steerCoach(this,this.v,request,rate,grip,braking,dt)
    this.jostle*=Math.exp(-dt*6.5)
   }else this.heading+=this.wheel*gain*this.v*dt-.82*curve+rut*dt*clamp(speed/6)
   this.heading=clamp(this.heading,-1.15,1.15)
   this.vx=this.v*sin(this.heading)
  }
  if(!this.auto&&!this.gp)this.energy=max(0,this.energy-abs(next-this.s)*.0086)
  const before=this.s,decel=this.brake?(old-this.v)/dt:0
  if(this.noise&&this.hornClock-this.lastTap>8&&next>this.s){
   this.quietKm+=next-this.s
   if(this.quietKm>=750){
    this.quietKm-=750;this.noise--
   }
  }
  this.d+=this.vx*dt;this.s=next
  if(this.s===0&&this.v<0)this.v=0
  if(!this.auto)this.edge(dt)
  if(this.result||this.fall)return this.result
  this.slideContact();if(this.result||this.fall)return this.result
  if(this.cup){
   if(surfaceShock(this,type,speed)){
    this.shake=max(this.shake,.48)
    this.axle=1;this.shock=.36;loseTrust(this,3)
   }
  }
  this.contacts()
  if(this.cup&&!this.result)rivalContact(this)
  if(this.result)return this.result
  this.steer=this.gp?this.steerAngle:smooth(this.steer,clamp(this.auto?turn*17:this.wheel,-1,1),7)
  if(this.errands)ride(this,dt,before,decel,turn,type)
  const drift=clamp(turn*this.v*this.v,-13,13),travel=clamp(speed/14)
  const front=type===4?patch(u+dir*3.04):0,rear=type===4?patch(u-dir*2.8):0
  this.shock=max(0,this.shock-dt)
  const kick=sin((.39-this.shock)*23)*this.shock*(.20+.31*clamp(speed/12))
  this.jolt=((front+rear)*.083*travel+kick)*(this.errands?1.38:1)
  // Uneven wheel tracks push the sprung body laterally. Both frequency and
  // amplitude fall with speed. This does not move the collision envelope.
  const width=type===2?.21:type===5?.29:type===MUD?.13*mud:0
  const throwAt=width*ease(3,22,speed)*(sin(safePhase(this.s))+.32*sin(this.s*.477))
  this.wobble=smooth(this.wobble,throwAt,9)
  const sway=this.wobble*.073+(type===5?.032*sin(.32*this.s)*travel:mud*.014*sin(this.s*.37)*travel)
  const roadPitch=(front-rear)*.021*travel+kick*this.axle*.72
  if(this.gp)suspend(this,(this.v-old)/dt,dt,sway,roadPitch)
  else{
   this.roll=smooth(this.roll,clamp(drift*.005+this.steer*.016+sway,-.075,.075),4.8)
   this.pitch=smooth(this.pitch,clamp((this.v-old)/dt*.0029,-.032,.017)+roadPitch,12)
  }
  if(this.cup){
   settle(this,dt)
   return this.result
  }
  if(this.gp)return raceStep(this)
  if(this.s>END-.18){this.s=END;if(this.errands)handoff(this,7);this.splits.push(split(this,true));return this.end('arrived')}
  if(this.stage<6&&this.s>=this.next){
   this.stage++
   if(this.errands)handoff(this,this.stage)
   this.splits.push(split(this))
   const grant=legSeconds[this.stage]
   this.lastCarry=this.timed?min(carryMax,this.clock):0
   this.lastGrant=this.timed?grant:0
   if(this.timed)this.clock=grant+this.lastCarry
   this.pending=!this.auto
   if(this.pending){
    this.s=this.path.km[this.stage];this.v=this.heading=this.wheel=this.vx=this.roll=this.pitch=this.shake=this.rail=this.jolt=0
    this.d=-2.03;this.started=false
    this.clearBay()
   }
   this.savePoint()
   this.events.push({kind:'checkpoint',grant})
  }
 }
}

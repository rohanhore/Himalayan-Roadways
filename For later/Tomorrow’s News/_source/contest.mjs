// One run consists of timed dispatches. Both buses board at the next
// stand before the following departure. Tickets and condition carry forward.
import {mudPace} from './mud.mjs'
import {surfaceShock,comfort,slidePace} from './driving.mjs'
import {km,roadKind,tunnel,bridge,town,clamp,brokenRail,weakAt} from './road.mjs'
import {curvature,size,rng} from './drive.mjs'
export const bay=42, boardingSpeed=12/3.6
export const queues=[0,15,13,21,11,17,19,17]
export const formats={
 sprint:{label:'Three-stop sprint',lead:24,launch:14,legs:[[2550,1],[9380,3],[20500,7]]},
 full:{label:'Full route',lead:40,launch:6,legs:km.slice(0,7).map((s,i)=>[s,i+1])},
 trial:{label:'Kufri practice',lead:20,launch:14,legs:[[2600,1]]}
}
export const fare=100,partCost=20,visitFee=300,preference=1
export const damage=hp=>Math.max(0,100-hp)*partCost
export const quote=hp=>hp<100?visitFee+damage(hp):0
export const cash=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN')
export const opening=2000,extraFare=150,perRider=5
export function accounts(r,live=false){
 const c=r.cup
 const waiting=live&&r.rival?.arrived&&!r.pending&&!r.result?queues[r.rival.stop]-share(r,false,r.rival.time-r.rival.arrival):0
 function total(tickets,road,bill,visits,start,loss){
  const gross=tickets*fare+road*(extraFare-fare)
  return {tickets,gross,bill,visits,road,net:opening+gross-bill,loss,start,rep:start+tickets*perRider-loss}
 }
 return [total(c.you,c.road,c.bill,c.visits,c.initial,c.loss),
         total(c.star+waiting,0,c.starBill,c.starVisits,c.other,c.starLoss)]
}
export function standings(r){
 const [you,star]=accounts(r)
 return Math.sign(you.rep-star.rep)||Math.sign(you.net-star.net)
}
export function share(r,clear,late=0){
 const c=r.cup,[you,star]=accounts(r)
 // Reputation changes what a clear lead is worth. A close call always favours Star.
 const fraction=clear?(c.format==='trial'?.60:you.rep>=star.rep?.56:.46):c.format==='full'?.35:.41
 return Math.round(queues[r.rival.stop]*(late>30?.22:late>16?.30:fraction))
}
export function service(r,fix){
 const c=r.cup
 if(fix){c.bill+=quote(r.hp);c.visits++}
 // Star uses the same workshop and the same price list when badly damaged.
 if(c.starHP<=55){
  c.starBill+=quote(c.starHP);c.starVisits++;c.starHP=100
  return 10
 }
 return 0
}
export const copyCup=c=>c?{...c,rounds:c.rounds.slice()}:null
export function entry(format){
 const legs=formats[format].legs
 return {format,legs,initial:30,other:format==='full'?60:format==='sprint'?45:35,road:0,loss:0,starLoss:0,groups:0,delays:0,you:0,star:0,bill:0,starBill:0,visits:0,starVisits:0,starHP:100,rounds:[]}
}
export function dispatch(run,delay=0,rivalDelay=0){
 const w=run.cup,round=w.rounds.length
 const [start,stop]=w.legs[round]
 const {lead,launch}=formats[w.format]
 const margin=w.rounds.at(-1)?.margin||0
 const carry=margin+rivalDelay-delay
 const gap=round?0:lead
 const final=km[stop]
 run.stage=stop-1
 run.s=start;run.d=-2.03;run.v=w.format==='full'?0:19;run.started=false
 run.steer=run.heading=run.wheel=run.vx=run.pressure=run.stop=run.rail=run.roll=run.pitch=run.shake=run.jolt=run.shock=run.axle=0
 run.hazard=null;run.brake=false;run.hornTime=-10;run.boarding=null
 run.slides=run.slides.filter(h=>h.kind!=='barricade')
 run.resetFleet()
 run.pickups=groups(run,start,stop)
 run.pickup=null;run.troubleAt=null;run.waiting=null;run.surface=0;run.warned=false;run.shockMark=-1
 run.before=w.road;run.leadChange=false
 // Locals and inbound coaches arrive in packs, leaving passing gaps.
 const departures=w.format==='trial'?[315,408,506,600,684,772,856,933,1013,1096,1192]:
   w.format==='sprint'?(stop===3?[140,315,398,482,563,661,783,880,951,1061,1168]:[273,349,424,510,588,670,740,830,925,1020,1147]):
   [118,211,303,436,513,631,743,836,950,1066,1170]
 const inbound=w.format==='trial'?[95,658,770,988,1169,1330,1534,1700,1860,2060,2240,2400]:
  w.format==='sprint'?[82,150,745,830,946,1053,1231,1436,1611,1844,1980,2187]:
  [105,192,284,603,709,1028,1111,1198,1549,1626,1780,2083]
 let up=0,down=0
 for(const c of run.fleet)c.s=start+(c.dir>0?departures[up++]:inbound[down++])
 const random=rng(run.seed^Math.imul(stop,0x9e3779b1))
 // Sprint passes often finish too close to the stand for a safe blockade.
 // In that format a losing crew can also retaliate on the next approach.
 const ambush=w.format!=='trial'&&random()<(w.format==='sprint'?.33:.54)
 const [you,star]=accounts(run)
 const retaliate=w.format==='sprint'&&round>0&&you.net>star.net
 // The express has pulled away while our conductor secures the last crate.
 // Hold this snapshot until the first input, including on retries.
 run.rival={s:start+gap,d:-2.38,v:round&&w.format==='full'?0:launch,brake:false,turn:0,passing:null,
  defend:0,cooldown:0,signal:0,attack:false,
  time:0,arrived:false,delay,stop,final,start,contact:false,
  hold:max(0,carry),carry,initialGap:gap,standby:round>0&&carry>=0,ambush,retaliate,trigger:25+random()*23}
 // Only the net departure advantage advances the opposing coach.
 if(carry<0){
  const playerD=run.d
  run.d=-7
  for(let rem=-carry;rem>1e-7;rem-=1/30){
   const dt=min(rem,1/30)
   run.traffic(dt);moveStar(run,dt)
  }
  run.d=playerD
  if(run.rival.s-start<10.2)run.rival.d=.98
 }

}
const {abs,max,min,sqrt,sign}=Math
export function inBay(r){
 return r.s>=r.next-bay&&r.s<=r.next&&r.d<=-.50&&abs(r.v)<=boardingSpeed
}
// Only a trailing rival can call its crew. One pre-seeded chance per leg.
// The roadblock is announced well in advance and always leaves the right open.
export function sabotage(r){
 const x=r.rival
 if(!x?.ambush||x.arrived||x.standby||(!x.retaliate&&r.s-x.s<x.trigger)||x.s>r.s+34||r.s<x.start+85||r.next-r.s<267)return
 const s=r.s+148
 if(r.mud?.some(([a,b])=>s>a-184&&s<b+184))return
 if(r.pickups.some(g=>Math.abs(g.s-s)<195)||r.slides.some(h=>Math.abs(h.s-s)<325)||tunnel(s,98)||bridge(s,98)||town(s))return
 for(let u=s-78;u<=s+45;u+=9)if(abs(curvature(u))>.012)return
 if(r.fleet.some(c=>c.dir>0&&abs(c.s-s)<26))return
 x.ambush=false
 r.slides.push({kind:'barricade',s,age:-1,hit:false})
}
// Project the rest of the rival's drive while our bus is off the road
// at the stand. The player never waits for the simulation clock to catch up.
function arrival(r){
 const ghost=Object.assign(Object.create(Object.getPrototypeOf(r)),r,{
  rival:{...r.rival},cup:{...r.cup},fleet:r.fleet.map(c=>({...c})),events:[],d:-8,v:0,hazard:null
 })
 const x=ghost.rival
 let blocked=0
 while(!x.arrived&&blocked<8&&x.time-r.rival.time<Math.max(0,r.rival.hold)+600){
  const previous=x.s
  ghost.traffic(.05);moveStar(ghost,.05)
  blocked=x.s-previous<.005&&x.hold<=0?blocked+.05:0
 }
 // If a queue is gridlocked, estimate the remaining journey at 50 km/h.
 // Only this final projection settles the leg. Apply its new penalties
 // once, without letting a hypothetical future change the live race.
 r.cup.starLoss=ghost.cup.starLoss;r.cup.starHP=ghost.cup.starHP
 return x.arrival??(x.time+max(0,x.final-bay-x.s)/13.89)
}
export function settle(r,dt){
 const x=r.rival,b=r.boarding
 if(b){
  const step=min(dt,max(0,preference-(x.time-b.time)))
  if(step>1e-8){
   const d=r.d;r.d=-8;r.traffic(step);moveStar(r,step);r.d=d
  }
  if(x.arrived||x.time-b.time>=preference-1e-8)award(r,false)
  return
 }
 if(!inBay(r)){
  if(r.s>=r.next)award(r,true)
  return
 }
 if(x.arrived||x.final-bay-x.s>20*preference){award(r,false);return}
 r.boarding={time:x.time}
 r.v=r.heading=r.vx=r.wheel=0;r.brake=true
}
export function award(r,miss){
 const c=r.cup,x=r.rival,waiting=queues[x.stop]
 const seconds=r.boarding?.time??x.time
 const margin=(x.arrived?x.arrival:arrival(r))-seconds
 const close=!miss&&abs(margin)<=preference+1e-7
 const first=!miss&&margin>0
 const tickets=miss?0:share(r,first&&!close,-margin)
 r.boarding=null
 c.you+=tickets;c.star+=waiting-tickets
 const row={stop:x.stop,first,miss,close,you:tickets,star:waiting-tickets,road:c.road-r.before,margin,seconds,from:x.start}
 c.rounds.push(row)
 const last=c.rounds.length===c.legs.length
 r.s=x.final;r.v=r.heading=r.wheel=r.vx=r.roll=r.pitch=r.shake=r.rail=r.jolt=0;r.d=-2.03
 r.stage=Math.min(x.stop,6)
 const prev=r.splits.at(-1)
 r.splits.push({...row,seconds:r.elapsed-(prev?.elapsed||0),elapsed:r.elapsed,hits:r.hits,passes:r.passes,impacts:r.hits-(prev?.hits||0),
  overtakes:r.passes-(prev?.passes||0),control:'Light'})
 if(last){r.end('arrived');return}
 r.pending=true;r.started=false
 r.savePoint()
 r.events.push({kind:'checkpoint'})
}
function starIncident(r,collision){
 const x=r.rival
 r.cup.starLoss+=collision?5:3
 if(collision)r.cup.starHP=max(0,r.cup.starHP-10)
 x.notice=collision?'Crash −5 rep':'Jolt −3 rep'
 x.until=x.time+2.65
}
export function moveStar(r,dt){
 const x=r.rival
 x.time+=dt
 if(x.hold>0){x.hold=max(0,x.hold-dt);x.v=0;x.brake=true;return}
 if(x.standby){
  if(r.s<x.start+10.2&&r.d> -5&&r.d<.35){x.v=0;return}
  x.standby=false
 }
 if(x.arrived){
  // Roll on in the left lane once the queue has boarded. The other coach
  // remains a solid vehicle and never cuts across the waiting passengers.
  let pace=x.time-x.arrival>.65?Math.min(11.5,Math.max(0,(x.final+64-x.s)*.8)):0
  for(const c of r.fleet)if(c.dir===1&&c.s>x.s&&c.d<0)
   pace=min(pace,max(0,c.v+(c.s-x.s-15)*.6),max(0,(c.s-x.s-10)*1.5))
  x.brake=x.v>pace+.1||pace===0
  x.v=max(0,x.v+clamp(pace-x.v,-7*dt,3.5*dt))
  x.d+=(-2.63-x.d)*dt*min(x.v*.38,2)
  x.turn*=1-4*dt
  x.s+=dt*x.v
  return
 }
 const left=x.final-x.s
 const toBay=left-bay
 const lead=x.s-r.s
 const chase=lead< -9&&lead> -300&&left>86
 const curve=max(abs(curvature(x.s)),abs(curvature(x.s+16)),abs(curvature(x.s+38)))
 // The express cruises at 50–70 km/h. Use actual bends, traffic,
 // slide crossings and the stand approach to decide when to brake.
 const road=roadKind(x.s+10)
 const cruise=18.35+.72*Math.sin(.017*x.s+.35*x.stop)+.52*Math.cos(.038*x.s)
 const restriction=road===2?2.65:road===5?1.95:road===4?1.45:0
 const local=(tunnel(x.s,24)||bridge(x.s,20)||town(x.s+16))?1.45:0
 let target=max(14.1,cruise-restriction-local-curve*112)
 // On the long service Star lifts into the bends once clear of the player.
 if(r.cup.format==='full'&&lead>10)target=max(13.9,target-1.25-curve*40)
 if(curve>.012)target=min(target,22-(curve-.012)*420)
 target=min(70/3.6,target+(chase?2.15:0))
 const a=x.s
 const slide=r.slides.find(h=>(h.kind==='gravel'||h.kind==='block')&&h.s-a<102&&h.s-a> -40)
 const block=r.slides.find(h=>h.kind!=='gravel'&&h.s-a<112&&h.s-a> -48)
 // Rejoin the left lane when the back bumper clears the rocks or cones.
 // Waiting longer can trap the express beside the stopped oncoming queue.
 let blocked=block&&a>block.s-68&&a<block.s+(block.kind==='works'?15:11)
 const ahead=[]
 for(const c of r.fleet)if(c.dir===1&&c.s>a-25&&c.s<a+115)ahead.push(c)
 const player={s:r.s,d:r.d,kind:'bus',v:r.v,id:-1}
 if(r.d> -4&&r.s>a-24&&r.s<a+120)ahead.push(player)
 const gap=c=>c.s-a-(9.2+size[c.kind][1])/2
 const follow=(c,pad=4)=>max(0,min(c.v+(gap(c)-pad)*.66,(gap(c)-1)*1.5))
 const next=ahead.filter(c=>c.s>a&&c.d<.15).sort((p,q)=>gap(p)-gap(q))[0]
 const opp=r.fleet.filter(c=>c.dir<0&&c.s>a-13).sort((p,q)=>p.s-q.s)[0]
 const clear=opp?opp.s-a:Infinity
 // A car already inside the closure must exit before the coach pulls out.
 if(blocked&&a<block.s-17&&opp&&opp.s<block.s+37){
  blocked=false
  target=min(target,max(0,(block.s-a-19)*.62))
 }
 x.cooldown=max(0,x.cooldown-dt)
 x.defend=max(0,x.defend-dt)
 if(x.passing!==null){
  const passed=ahead.find(c=>c.id===x.passing)
  if(!passed||passed.s<a-14||passed.s>a+54||passed.d>.4||blocked)x.passing=null
  else if(passed.id===-1&&clear<109&&passed.s>a+9.7&&
    (passed.s-a+12)>max(0,target+.6-passed.v)*clear/max(1,target+(opp?.v||13)))x.passing=null
  else if(clear<69&&passed.s>a+11&&x.d<-.7)x.passing=null
 }
 // Allow more room to pass the player's full-length coach when speeds are
 // close. Unlike local traffic, the player may never pull onto the verge.
 const attack=next?.id===-1
 const room=attack?clamp((next.s-a+14)*(target+(opp?.v||13))/max(3.5,target+.7-next.v),119,310):chase?103:118
 if(!blocked&&x.passing===null&&next&&gap(next)<(attack?38:31)&&gap(next)>.3&&
     target>next.v+(attack?.6:1.1)&&clear>room&&(left>75||next.v<3&&left>51)&&(!block||block.s-a>96)&&
     !(attack&&next.d>-.53)){
  x.passing=next.id
 }
 // If the player straddles the centre line, use the open left lane.
 // Only commit with a full coach width and space beyond the player.
 const inside=lead<0&&lead> -48&&r.d>-.14&&x.d<r.d-1.65&&x.passing===null&&
   !block&&left>53&&!ahead.some(c=>c.id!==-1&&c.s>a-11&&c.s<r.s+23)
 const close=ahead.find(c=>abs(c.s-a)<(9.2+size[c.kind][1])/2+1.8&&c.d<-.54)
 let lane=-2.32
 if(x.passing!==null||blocked||close&&x.d>close.d+1.5){
  if(next&&next.id!==-1&&gap(next)<35&&x.passing!==null)next.yieldFor=max(next.yieldFor,3.6)
  lane=blocked?1.88:1.08
  if(clear<62&&!blocked)lane=.16
  if(close)lane=max(lane,close.d+(size[close.kind][0]+2.5)/2+.24)
  if(x.passing!==null)target=min(70/3.6,target+(x.passing===-1?1.4:.8))
 }
 if(inside){
  lane=min(-2.39,r.d-2.82)
  target=min(70/3.6,target+1.1)
 }
 // One deliberate cover of the passing lane, with a visible wind-up.
 // Commit to the line rather than tracking the steering every frame. Leave
 // a counter-pass on the inside and a long window before the next defence.
 const safe=x.passing===null&&!block&&left>104&&clear>97&&curve<.021&&
   !tunnel(a,24)&&!bridge(a,20)&&!ahead.some(c=>c.id!==-1&&c.s>a-13&&c.s<a+52)
 const closing=r.v-x.v
 if(!safe||lead<9.6||lead>47)x.defend=0
 const showingRight=r.d>-.98||(r.d> -1.85&&r.vx>1)
 if(safe&&!x.cooldown&&lead>max(14,10+1.36*closing)&&lead<22&&
    x.d< -1.7&&x.v>9&&closing>.45&&showingRight&&clear>168){
  x.defend=2.9
  x.cooldown=11
 }
 if(x.defend>0){
  if(x.defend<2.56)lane=.91
  target=min(70/3.6,target+.7)
 }
 // A completed pass on either side is protected until the rear clears.
 // Only steer into a vacant lane, even if the pass was just abandoned.
 if(abs(lead)<11.8&&abs(x.d-r.d)>2.45){
  const side=sign(x.d-r.d)
  if((lane-r.d)*side<2.63)lane=r.d+side*2.63
 }
 x.attack=x.passing===-1||(inside&&x.v>r.v+.6)
 if(block&&block.s-a<90)target=min(target,block.kind==='block'?11.65:13.3)
 // Keep the coach behind slower vehicles until its flank has cleared them.
 for(const c of ahead){
  const width=(2.5+size[c.kind][0])/2
  if(c.s>a&&abs(x.d-c.d)<width+.20&&!(c.id===-1&&x.contact))
   target=min(target,follow(c,x.passing===null?5:2.5))
  if(c.s>a&&c.s-a<13&&abs(lane-c.d)<width+.18&&abs(x.d-c.d)>=width)
   lane=c.d+sign(x.d-c.d)*(width+.23)
 }
 if(toBay<53&&!inside&&x.passing===null&&!close&&abs(lead)>12)lane=-2.52
 // If we cannot clear the player's bus before meeting traffic, lift
 // early and slip behind. Never keep accelerating into a three-wide pass.
 if(opp&&x.d>-.6&&!blocked){
  const meeting=clear/max(1,x.v+opp.v)
  const beside=abs(lead)<12&&x.d>r.d+1.6
  if(beside&&meeting<2.9&&lead+max(0,meeting-.65)*(x.v-r.v)<12){
   x.passing=null;x.attack=false
   target=min(target,max(0,r.v-9))
  }
  if(clear<48){
   const edge=opp.d-(size[opp.kind][0]+size.bus[0])/2-.08
   lane=min(lane,edge)
  }
 }
 // Defensive passes can cost Star goodwill. On a clear road it
 // anticipates rough surfaces and lifts before reaching the seam.
 const pushing=chase||x.attack||x.defend>0||x.passing!==null
 if(!pushing){
  for(const look of [0,12,24,36]){
   const safe=comfort[roadKind(a+look)]
   if(safe)target=min(target,sqrt((safe/3.6-.48)**2+max(0,look-12)*7))
  }
 }
 const crossing=slide?.kind==='block'?8.9:pushing?11.1:9.35
 if(slide)target=min(target,slidePace(a-slide.s,crossing))
 if(r.mud)target=min(target,mudPace(r.mud,a,1,12.3))
 if(left<=bay+10&&lane>-.5)target=min(target,6)
 target=min(target,sqrt(max(4,(toBay+4)*5.05)))
 if(toBay<0)target=min(target,2.8)
 x.signal=x.defend>2.56?1:abs(lane-x.d)>.46?sign(lane-x.d):0
 const prev=x.v,oldD=x.d
 x.v=max(0,prev+clamp((target-prev)*3.8,-9.5,4.65)*dt)
 if(slide&&abs(a-slide.s)<=11)x.v=min(x.v,crossing)
 if(x.v<.1&&target<.1)x.v=0
 x.brake=x.v<prev-.43*dt
 x.d+=clamp((lane-x.d)*2.85,-3.1,3.1)*dt*clamp(x.v/4,x.passing!==null?.46:0,1)
 x.d=clamp(x.d,-2.93,2.93)
 x.turn+=clamp((Math.atan2(x.d-oldD,dt*max(7,x.v))-x.turn)*dt*6,-.06,.06)
 x.s+=x.v*dt
 // Both buses have to brake in the marked left lane.
 // A queue can stop more quickly than a laden coach. Clamp at the last
 // free metre on emergency braking rather than driving through its tail.
 for(const c of ahead){
  if(c.id===-1||c.s<=a||abs(x.d-c.d)>(2.5+size[c.kind][0])*.5+.015)continue
  const stop=c.s-(9.2+size[c.kind][1])*.5-.12
  if(stop>=a&&x.s>stop){x.s=stop;x.v=min(x.v,c.v);x.brake=true}
 }
 if(surfaceShock(x,roadKind(a),prev))starIncident(r,false)
 if(slide&&x.shockMark!==slide.s&&abs(slide.s-x.s)<=3.58&&x.v>35/3.6){
  x.shockMark=slide.s;starIncident(r,false)
 }
 // Never charge an emergency stop. Count a physical overlap with local
 // traffic only on entry, even when contact lasts for several frames.
 let touching=false
 for(const c of r.fleet){
  if(abs(x.s-c.s)>=(9.2+size[c.kind][1])*.5-.05||abs(x.d-c.d)>=(2.5+size[c.kind][0])*.5-.04)continue
  touching=true
  if(!x.trafficContact){starIncident(r,true);x.v*=.48;x.brake=true}
  break
 }
 x.trafficContact=touching
 if(x.s>=x.final-bay&&x.v<=boardingSpeed&&x.d<=-.5){
  x.arrived=true;x.arrival=x.time;x.v=0;x.brake=true;x.signal=0
  r.events.push({kind:'starArrived'})
 }
}
export function rivalContact(r){
 const x=r.rival
 if(x.hold>0||x.standby||r.waiting)return
 const diff=x.s-r.s,sep=r.d+clamp(diff,-4.35,4.35)*Math.sin(r.heading)-x.d
 if(abs(diff)>10.7||abs(sep)>3.35)x.contact=false
 if(abs(diff)>=9.15||abs(sep)>=2.47)return
 const bump=(diff>0?r.v>x.v+.15:x.v>r.v+.15||r.v<-.1)||r.heading*sep<-.08||x.turn*sep>.08
 if(!x.contact&&bump){
  starIncident(r,true)
  r.hit(10);r.wheel=0
  if(r.result)return
 }
 x.contact=true
 if(abs(diff)>7.4&&abs(sep)<2.05){
  if(diff>0){r.s=x.s-9.2;r.v=min(r.v,max(0,x.v-.45))}
  else{x.s=r.s-9.22;x.v=min(x.v,max(0,r.v-.6));if(r.v<0)r.v=0}
 }else{
  const side=sign(sep)||1
  r.d=clamp(r.d+side*(2.51-abs(sep)),-3,3)
  if(r.heading*side<0)r.heading=0
  if(bump)r.v=min(r.v,x.v)
 }
}
export function rivalLabel(r){
 const x=r.rival
 if(r.boarding)return 'Passengers are choosing…'
 if(x.hold>0)return 'Star departs in '+x.hold.toFixed(1)+' s'
 if(x.standby)return 'You have the inside lane'
 if(x.arrived)return 'Star at the stand'
 const diff=x.s-r.s
 if(abs(diff)<9)return 'Side by side'
 if(x.defend>0)return 'Star covers right · '+Math.round(diff)+' m'
 if(x.attack&&diff<0)return 'Star passing '+(x.passing===-1?'right':'left')+' · '+Math.round(-diff)+' m'
 if(diff< -9&&diff> -75&&x.v>r.v+1.5)return 'Star closing · '+Math.round(-diff)+' m'
 return (diff>0?'Star leads ':'You lead ')+Math.round(abs(diff))+' m'
}

// Local queues are deterministic on a checkpoint retry. No surprise queues
// in tunnels, on bridges, inside work sites or beside unsafe shoulders.
function groups(r,start,stop){
 const random=rng(r.seed^Math.imul(73471,stop)^0x33d531)
 const length=km[stop]-start,short=length<900
 const list=[]
 const anchors=short?[.43]:length>=3000?[.19,.49,.78]:[.24,.69]
 for(let i=0;i<anchors.length;i++){
  const origin=Math.round(start+length*anchors[i]+(random()-.5)*(short?15:95))
  for(let k=0;k<(short?14:90);k++){
   const s=origin+(k%2?1:-1)*Math.ceil(k/2)*6
   if(s-start<145||km[stop]-s<156||bridge(s,65)||tunnel(s,90)||town(s)||weakAt(s)||brokenRail(s)||
    r.mud?.some(([a,b])=>s>a-70&&s<b+95)||r.slides.some(h=>abs(s-h.s)<218)||list.some(g=>abs(g.s-s)<405))continue
   if([s-64,s-25,s,s+11].some(u=>abs(curvature(u))>.014))continue
   const suspect=r.cup.format!=='trial'&&(short?stop===3:random()<.34)
   const trap=r.cup.format!=='trial'&&random()<(suspect?.68:.05)
   list.push({s,n:(short?(suspect?8:6):(suspect?5:3))+Math.floor(random()*3),suspect,trap,done:false})
   break
  }
 }
 return list.sort((a,b)=>a.s-b.s)
}
export function offer(r){
 if(!r.cup||r.result||r.pending||r.waiting||r.troubleAt||r.fall||r.boarding)return null
 return r.pickups.find(g=>!g.done&&g.s-r.s<=192&&g.s-r.s>=max(12,r.v*r.v/14+7))
}
export function accept(r){
 const g=offer(r)
 if(!g||r.pickup||r.v<0)return false
 r.pickup=g
 return true
}
export function loseTrust(r,n){
 r.cup.loss+=n;r.events.push({kind:'rough',loss:n})
}
export function curbTick(r,k,dt){
 const c=r.cup,g=r.pickup
 if(r.waiting){
  const w=r.waiting,sim=min(w.left,dt*(w.dispute?5:1))
  r.elapsed+=sim;r.v=0;r.brake=true
  // Locals queue while the express can pull out and pass the parked bus.
  const d=r.d;r.d=-2.5
  for(let left=sim;left>1e-8;left-=1/60){
   const t=min(1/60,left);r.traffic(t);moveStar(r,t)
  }
  r.d=d;w.left-=sim
  if(w.left<1e-7){
   if(!w.dispute){
    const n=w.group.n
    c.you+=n;c.road+=n;c.groups++
    if(w.group.trap)r.troubleAt=r.s+min((r.next-r.s)*.68,max(56,r.next-r.s-252))
    r.events.push({kind:'boarded',n})
   }else r.events.push({kind:'clear'})
   r.waiting=null;r.brake=false;r.pressure=0
  }
  return true
 }
 if(r.troubleAt&&r.s>=r.troubleAt){
  r.troubleAt=null;c.delays++
  r.waiting={left:30,dispute:true};r.events.push({kind:'trouble'})
  r.v=r.heading=r.wheel=r.vx=0
  return true
 }
 if(!g)return false
 if(k.down||k.space){r.pickup=null;return false}
 const left=g.s-r.s
 if(left<=1.4){
  g.done=true;r.pickup=null
  if(r.d<-.48&&r.v<=5.5){
   r.waiting={group:g,left:2.8,dispute:false}
   r.v=r.heading=r.vx=r.wheel=0;r.brake=true
  }else r.events.push({kind:'missedGroup'})
  return true
 }
 return false
}

// One run consists of independent dispatches. Both buses meet at the next
// stand before the following departure. Tickets and condition carry forward.
import {km,roadKind,tunnel,bridge,town,clamp} from './road.mjs'
import {curvature,size} from './drive.mjs'
export const bay=42, boardingSpeed=12/3.6
export const queues=[0,15,13,21,11,17,19,17]
export const formats={
 sprint:{label:'Three-stop sprint',legs:[[2550,1],[9380,3],[20500,7]]},
 full:{label:'Full route',legs:km.slice(0,7).map((s,i)=>[s,i+1])},
 trial:{label:'Kufri practice',legs:[[2760,1]]}
}
export const score=(total)=>Math.round(total*.72)
export const copyCup=c=>c?{...c,rounds:c.rounds.slice()}:null
export function entry(format,pace='regular'){
 const legs=formats[format].legs
 return {format,pace,legs,you:0,star:0,rounds:[]}
}
export function dispatch(run,delay=0){
 const w=run.cup,round=w.rounds.length
 const [start,stop]=w.legs[round]
 const final=km[stop]
 run.stage=stop-1
 run.s=start;run.d=-2.03;run.v=0;run.started=false
 run.steer=run.heading=run.wheel=run.vx=run.pressure=run.stop=run.rail=run.roll=run.pitch=run.shake=run.jolt=0
 run.hazard=null;run.brake=false;run.hornTime=-10
 run.resetFleet()
 // A clear departure and no instantaneous collision on a new dispatch.
 const lead=run.fleet[0]
 lead.s=start+(w.format==='trial'?350:128)
 if(w.format==='sprint')run.fleet[1].s=start+292
 if(w.format==='trial'){run.fleet[1].s=start+235;run.fleet[7].s=start+510}
 const x=run.rival={s:start+15,d:-2.38,v:0,brake:false,turn:0,passing:null,
  time:0,arrived:false,delay,stop,final,start,contact:false}
 // Pay for service by letting the other bus and traffic drive during the stop.
 // No player motion or collisions can occur here.
 for(let i=0;i<delay*30;i++){
  run.traffic(1/30);moveStar(run,1/30)
 }
}
const {abs,max,min,sqrt,sign}=Math
export function inBay(r){
 return r.s>=r.next-bay&&r.s<=r.next&&r.d<=-.50&&abs(r.v)<=boardingSpeed
}
export function award(r,miss){
 const c=r.cup,x=r.rival,waiting=queues[x.stop]
 const first=!miss&&!x.arrived
 const tickets=miss?0:first?score(waiting):waiting-score(waiting)
 c.you+=tickets;c.star+=waiting-tickets
 const row={stop:x.stop,first,miss,you:tickets,star:waiting-tickets,margin:x.arrived?x.time-x.arrival:null,seconds:x.time,from:x.start}
 c.rounds.push(row)
 const last=c.rounds.length===c.legs.length
 r.s=x.final;r.v=r.heading=r.wheel=r.vx=r.roll=r.pitch=r.shake=r.rail=r.jolt=0;r.d=-2.03
 r.stage=Math.min(x.stop,6)
 const prev=r.splits.at(-1)
 r.splits.push({...row,elapsed:r.elapsed,hits:r.hits,passes:r.passes,impacts:r.hits-(prev?.hits||0),
  overtakes:r.passes-(prev?.passes||0),control:r.direct?'Direct':'Assist'})
 if(last){r.end('arrived');return}
 r.pending=true;r.started=false
 r.savePoint()
 r.events.push({kind:'checkpoint'})
}
// Look ahead for the next lane constraint and adjust speed while still
// following the same bends, surfaces and work sites as the player.
export function moveStar(r,dt){
 const x=r.rival,w=r.cup
 x.time+=dt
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
 const hard=w.pace==='express'
 const curve=max(abs(curvature(x.s)),abs(curvature(x.s+16)),abs(curvature(x.s+38)))
 const base=hard?20.6:17.7
 let target=(base+.82*Math.sin(.017*x.s+.35*x.stop)+.42*Math.cos(.038*x.s))*(1-min(.36,curve*12))
 const road=roadKind(x.s+10)
 if(road===2)target*=.79
 if(road===5)target*=.83
 if(road===4)target*=.94
 if(tunnel(x.s,24)||bridge(x.s,20))target*=.91
 if(town(x.s+16)&&left>95)target*=.92
 if(w.format==='trial')target*=.82
 const a=x.s
 const block=r.slides.find(h=>h.kind!=='gravel'&&h.s-a<112&&h.s-a> -48)
 const blocked=block&&a>block.s-68&&a<block.s+27
 const ahead=[]
 for(const c of r.fleet)if(c.dir===1&&c.s>a-25&&c.s<a+115)ahead.push(c)
 const player={s:r.s,d:r.d,kind:'bus',v:r.v,id:-1}
 if(r.s>a-24&&r.s<a+120)ahead.push(player)
 const gap=c=>c.s-a-(9.2+size[c.kind][1])/2
 const follow=(c,pad=4)=>max(0,min(c.v+(gap(c)-pad)*.66,(gap(c)-1)*1.5))
 const next=ahead.filter(c=>c.s>a&&c.d<.15).sort((p,q)=>gap(p)-gap(q))[0]
 const opp=r.fleet.filter(c=>c.dir<0&&c.s>a-13).sort((p,q)=>p.s-q.s)[0]
 const clear=opp?opp.s-a:Infinity
 if(x.passing!==null){
  const passed=ahead.find(c=>c.id===x.passing)
  if(!passed||passed.s<a-14||passed.s>a+54||passed.d>.4||blocked)x.passing=null
  else if(passed.id===-1&&clear<109&&passed.s>a+9.7&&
    (passed.s-a+12)>max(0,target+.6-passed.v)*clear/max(1,target+(opp?.v||13)))x.passing=null
  else if(clear<69&&passed.s>a+11&&x.d<-.7)x.passing=null
 }
 // Allow more room to pass the player's full-length coach when speeds are
 // close. Unlike local traffic, the player may never pull onto the verge.
 const room=next?.id===-1?clamp((next.s-a+13)*(target+(opp?.v||13))/max(2.5,target-next.v),126,315):112
 if(!blocked&&x.passing===null&&next&&gap(next)<31&&gap(next)>1&&
     target>next.v+1.1&&clear>room&&(left>75||next.v<3&&left>51)&&(!block||block.s-a>96)&&
     !(next.id===-1&&next.d>-.85)){
  x.passing=next.id
 }
 const close=ahead.find(c=>abs(c.s-a)<(9.2+size[c.kind][1])/2+1.8&&c.d<-.54)
 let lane=-2.32
 if(x.passing!==null||blocked||close&&x.d>close.d+1.5){
  if(next&&next.id!==-1&&gap(next)<35&&x.passing!==null)next.yieldFor=max(next.yieldFor,3.6)
  lane=blocked?1.88:1.08
  if(clear<62&&!blocked)lane=.16
  if(close)lane=max(lane,close.d+(size[close.kind][0]+2.5)/2+.24)
  if(x.passing!==null)target+=.6
 }
 if(block&&block.s-a<90)target=min(target,13.3)
 // Keep the coach behind slower vehicles until its flank has cleared them.
 for(const c of ahead){
  const width=(2.5+size[c.kind][0])/2
  if(c.s>a&&abs(x.d-c.d)<width+.20&&!(c.id===-1&&x.contact))
   target=min(target,follow(c,x.passing===null?5:2.5))
  if(c.s>a&&c.s-a<13&&abs(lane-c.d)<width+.18&&abs(x.d-c.d)>=width)
   lane=c.d+sign(x.d-c.d)*(width+.23)
 }
 if(toBay<53&&x.passing===null&&!close)lane=-2.52
 if(left<=bay+10&&lane>-.5)target=min(target,6)
 target=min(target,sqrt(max(4,(toBay+8)*11.8)))
 if(toBay<0)target=min(target,2.8)
 const prev=x.v,oldD=x.d
 x.v=max(0,prev+clamp((target-prev)*3.8,-9.5,hard?4.34:3.76)*dt)
 if(x.v<.1&&target<.1)x.v=0
 x.brake=x.v<prev-.43*dt
 x.d+=clamp((lane-x.d)*2.85,-3.1,3.1)*dt*clamp(x.v/4,x.passing!==null?.46:0,1)
 x.d=clamp(x.d,-2.93,2.93)
 x.turn+=clamp((Math.atan2(x.d-oldD,dt*max(7,x.v))-x.turn)*dt*6,-.06,.06)
 x.s+=x.v*dt
 // Both buses have to brake in the marked left lane.
 if(x.s>=x.final-bay&&x.v<=boardingSpeed&&x.d<=-.5){
  x.arrived=true;x.arrival=x.time;x.v=0;x.brake=true
  r.events.push({kind:'starArrived'})
 }
}
export function rivalContact(r){
 const x=r.rival
 const diff=x.s-r.s,sep=r.d+clamp(diff,-4.35,4.35)*Math.sin(r.heading)-x.d
 if(abs(diff)>10.7||abs(sep)>2.94)x.contact=false
 if(abs(diff)>=9.15||abs(sep)>=2.47)return
 const bump=diff>0?r.v>x.v+.15:r.v<-.1||r.heading*sep<-.08
 if(!x.contact&&bump){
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
 if(x.arrived)return 'Star at the stand'
 const diff=x.s-r.s
 if(abs(diff)<9)return 'Side by side'
 return (diff>0?'Star leads ':'You lead ')+Math.round(abs(diff))+' m'
}

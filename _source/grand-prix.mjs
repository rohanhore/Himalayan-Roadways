// Race coordinates are metres from Kalpa, measured in the direction of travel.
// No position boosts. The coaches use the same grade, grip, engine and washes.
import {surfaceInfo,END} from './road.mjs'
import {stretches,drag,depthAt,mudPace} from './mud.mjs'
import {hornStop,meetCoach,rollingPace} from './driving.mjs'
import {route,size,clamp,ease,rng,failureChance} from './drive.mjs'
const {abs,min,max,sin,sign,sqrt}=Math
export const teams=[
 {name:'Himalayan Roadways',short:'You',number:'07',paint:'#10bfae',dark:'#064755',trim:'#fff2b0'},
 {name:'Sultaj Star',short:'Sultaj',number:'11',paint:'#ef354e',dark:'#7a1230',trim:'#ffce55',engine:1.06,bend:.96,attack:.7},
 {name:'Kinnaur Express',short:'Kinnaur',number:'23',paint:'#387de7',dark:'#173477',trim:'#9fe5ff',engine:.99,bend:1.13,attack:.54},
 {name:'Pahadi Panther',short:'Panther',number:'45',paint:'#ed7315',dark:'#582811',trim:'#ffeecb',engine:1.025,bend:1.02,attack:1},
 {name:'Himachal Queen',short:'Queen',number:'61',paint:'#b664df',dark:'#452461',trim:'#ffcced',engine:1,bend:1.05,attack:.38},
 {name:'Sutlej Storm',short:'Storm',number:'88',paint:'#13afcc',dark:'#0b475d',trim:'#dcff6c',engine:1.015,bend:1,attack:.84}
]
export const levels=['Easy','Medium','Difficult']
export const raceClock=t=>Math.floor(t/60)+':'+(Math.floor(t)%60).toString().padStart(2,'0')+'.'+(Math.floor(t*100)%100).toString().padStart(2,'0')
export const recordKey=gp=>'hr.gp.1.'+[gp.finish,gp.level,+gp.traffic].join('.')
export const motor=(v,grip,grade,turn,draft=0)=>5.42*grip-9.81*grade-.0036*v*v-.042*v-1.23*ease(15,28,v)-ease(9,18,v)*(min(3.25,abs(turn)*119)+max(0,1-grip)*3.2)+draft*1.08
const out=c=>c.dnf||c.finishTime!=null||c.fall
const laneOf=c=>c.d>0?1:-1
const compare=(x,y)=>Number(!!(x.dnf||x.fall))-Number(!!(y.dnf||y.fall))||(x.finishTime??Infinity)-(y.finishTime??Infinity)||y.s-x.s||x.grid-y.grid
export const rank=r=>r.gp.field.slice().sort(compare)
export const timeGap=(a,b)=>abs(a.s-b.s)/max(7,(a.v+b.v)*.5)
function proximity(gp,bus){
 let amount=0
 for(const c of gp.field){
  if(c===bus||out(c))continue
  const gap=c.s-bus.s
  if(gap>9&&gap<34)amount=max(amount,ease(34,13,gap)*ease(1.67,.58,abs(c.d-bus.d))*ease(7,16,bus.v))
 }
 return amount
}
export function grid(r,settings){
 const level=clamp(Math.round(+settings.level||0),0,2),traffic=!!settings.traffic
 const finish=settings.long?END:4900
 const random=rng(r.seed^0xa9e337)
 const order=[0,1,2,3,4,5]
 for(let i=5;i;i--){let k=Math.floor(random()*(i+1));[order[k],order[i]]=[order[i],order[k]]}
 r.slides=[];r.fleet=[];r.mud=stretches[1];r.id=0
 const gp=r.gp={level,traffic,finish,field:[],bots:[],public:[],nextScan:0,count:3.5,leaderTimes:[],order,settings:{level,traffic,long:finish===END},clock:0,split:null}
 for(const [slot,id] of order.entries()){
  const c=id?{id,v:0,vx:0,turn:0,roll:0,brake:false,delay:.07+random()*.46,team:teams[id],
   bias:random()*.045-.022,think:0,random:rng(r.seed^Math.imul(id,0xd77491)),mistake:65+random()*81,hesitate:0,lock:0,marker:-1}:r
  c.grid=slot;c.d=slot%2?1.93:-1.93;c.s=32-Math.floor(slot/2)*14-slot%2*4
  c.lane=laneOf(c);c.draft=0;c.distAtStart=c.s;c.lastMark=0
  gp.field.push(c)
  if(id)gp.bots.push(c)
 }
 if(traffic){
  // The same traffic persists no matter who leads or how far the pack spreads.
  for(const dir of [1,-1]){
   let i=0
   for(let s=dir===1?282:480;s<finish*(dir===1?1:2.65);s+=dir===1?452+random()*203:519+random()*239){
    const kind=['car','taxi','lorry','car','bus','taxi'][i++%6]
    const base=10.8+random()*2.5+(dir<0?1.2:0)-(kind==='lorry'?1.3:0)
    gp.public.push({kind,s,base,v:base,d:-dir*2.25,dir,brake:false,yieldFor:0,contact:false,passed:false,eligible:false,school:kind==='bus'&&dir<0})
   }
  }
 }
 return r
}
function civilians(r,dt){
 const g=r.gp
 if(g.clock>=g.nextScan){
  g.nextScan=g.clock+.33
  r.fleet=g.public.filter(c=>g.field.some(b=>!out(b)&&abs(c.s-b.s)<525))
  for(const c of g.public)c.active=false
  for(const c of r.fleet)c.active=true
 }
 for(const c of g.public){
  if(!c.active){c.v=c.base;c.s+=c.dir*c.v*dt;continue}
  c.yieldFor=max(0,c.yieldFor-dt)
  const [w,len]=size[c.kind]
  let lane=c.dir>0?(c.yieldFor?-3.09:-2.35):2.31
  let want=min(c.base*(c.yieldFor?.76:1),mudPace(r.mud,c.s,c.dir,9.8))
  let waiting=false
  if(c.dir<0){
   if(!out(r)&&c.s-r.s<135&&c.s>=r.s){
    waiting=hornStop(r,c,dt)
    const speed=meetCoach(r,c,c.s-r.s,(len+9.2)*.5,w)
    if(waiting){want=0;lane=4.2-w/2}
    else if(isFinite(speed)){want=min(want,max(rollingPace,speed));lane=2.57}
   }
   for(const b of g.bots)if(!out(b)&&b.d>-.2&&c.s>b.s&&c.s-b.s<64){lane=4.23-w/2;want=min(want,7.6)}
  }else{
   for(const b of g.field)if(!out(b)&&b.s>=c.s&&b.s-c.s<44&&abs(b.d-c.d)<2.48)want=min(want,max(0,b.v+(b.s-c.s-(len+9.2)/2-6)*.95))
  }
  for(const n of r.fleet){
   const gap=(n.s-c.s)*c.dir
   if(n!==c&&n.dir===c.dir&&gap>0&&gap<52)want=min(want,max(0,n.v+(gap-14)*.69))
  }
  c.d+=clamp((lane-c.d)*2,-1.7,1.7)*dt
  c.brake=want<c.v-.35
  c.v=max(0,c.v+clamp((want-c.v)*3,-(waiting?c.decel:7.8),2.5)*dt)
  c.s+=c.dir*c.v*dt
 }
 // Cars outside the active area keep their place in the flow, even on long runs.
 const traffic=g.public
 for(const dir of [1,-1]){
  let ahead=null
  for(let i=dir>0?traffic.length-1:0; i>=0&&i<traffic.length; i-=dir){
   const c=traffic[i]
   if(c.dir!==dir)continue
   if(ahead&&(ahead.s-c.s)*dir<12){c.s=ahead.s-dir*12;c.v=min(c.v,ahead.v)}
   ahead=c
  }
 }
}
function plan(r,b){
 const g=r.gp,l=g.level,p=b.team,rand=b.random
 b.think=.084+.055*rand()
 const bend=max(abs(r.curve(b.s+b.v*.71)),abs(r.curve(b.s+b.v*1.53)),abs(r.curve(b.s+3)))
 const rough=r.path.road.roadKind(END-b.s)
 const limit=([20.7,24.6,28.8][l]+(b.id===1?.85:0))*(1+b.bias)
 const corner=sqrt([3.15,4.56,5.85][l]/max(.001,bend))*p.bend
 b.goal=min(limit,corner,mudPace(r.mud,b.s,1,12.75+l*.93))
 if(rough===2||rough===5)b.goal=min(b.goal,limit*(.73+l*.072))
 if(g.clock>b.mistake){
  b.hesitate=g.clock+1.3+3.6*rand();b.mistake=g.clock+42+48*l+rand()*46
 }
 if(b.hesitate>g.clock)b.goal*=.66
 const own=laneOf(b),safe=[true,true],room=[Infinity,Infinity],pace=[Infinity,Infinity]
 let incoming=Infinity,behind=false
 function consider(c,civilian){
  if(c===b||out(c))return
  const gap=c.s-b.s
  if(gap< -39||gap>201)return
  if(civilian&&c.dir<0){
   if(gap> -10)incoming=min(incoming,gap)
   return
  }
  const lane=c.d>0?1:0
  if(gap>0&&gap<room[lane]){room[lane]=gap;pace[lane]=c.v}
  if(gap<0&&gap> -32&&c.v>b.v+.5)behind=true
  if(gap> -14-max(0,c.v-b.v)*1.42&&gap<15+max(0,b.v-c.v)*1.45)safe[lane]=false
  if(!civilian&&c.lane!==laneOf(c)&&abs(gap)<16)safe[c.lane>0?1:0]=false
 }
 for(const c of g.field)consider(c,false)
 for(const c of r.fleet)consider(c,true)
 const a=own>0?1:0,o=1-a
 const threat=incoming<max(98,(b.v+13)*3.3)
 if(threat&&own>0&&safe[0]&&room[0]>13){
  b.lane=-1;b.lock=g.clock+.98
 }else if(g.clock>=b.lock&&abs(b.d)>1.1){
  const trapped=room[a]<26+p.attack*17&&pace[a]<b.goal+.2
  const advantage=room[o]>room[a]+5||pace[o]>pace[a]+1.05&&room[o]>21
  if(safe[o]&&(!o||incoming>132+17*(1-p.attack))&&trapped&&advantage){
   b.lane=-own;b.lock=g.clock+1.64
  }else if(own>0&&safe[0]&&room[0]>56&&(!behind||b.id!==5)&&incoming<180){b.lane=-1;b.lock=g.clock+1.42}
 }
 b.line=b.lane*1.96
 if(b.id===5&&behind&&room[a]>30&&b.lane===own)b.line=own*1.53
 // Only an actual high-speed impact can retire a rival. Most excursions are recovered.
 const weak=r.path.frail.find(([x,y])=>b.s>x-20&&b.s<y)
 if(weak&&b.marker!==weak[0]){
  b.marker=weak[0]
  if(b.v>15&&weak[2]===own&&rand()<(b.id===3?.073:.013)*(1.35-.26*l))b.error=weak
 }
 if(b.error&&b.s>b.error[1])b.error=null
 b.draft=proximity(g,b)
}
function driveRival(r,b,dt){
 const g=r.gp
 if(b.dnf){b.age+=dt;return}
 if(b.finishTime!=null){b.runout=min(98,(b.runout||0)+dt*b.v);return}
 if(b.delay>g.clock)return
 if((b.think-=dt)<=0)plan(r,b)
 const u=END-b.s,type=r.path.road.roadKind(u),mud=depthAt(r.mud,b.s)
 const grip=surfaceInfo[type][1]*(1-mud)+.86*mud,turn=r.curve(b.s)
 const err=b.error&&b.s>b.error[0]-5
 let aim=err?b.error[2]*3.8:b.line
 let cap=b.goal
 for(const c of g.field){
  if(c===b||out(c))continue
  const gap=c.s-b.s
  if(abs(gap)<10.7&&abs(c.d-aim)<2.65)aim=c.d+(b.d>c.d?2.74:-2.74)
  if(gap>0&&gap<53&&abs(c.d-b.d)<2.66)cap=min(cap,max(0,c.v+(gap-11.6)*.73))
 }
 for(const c of r.fleet){
  const gap=c.s-b.s
  if(gap< -11||gap>84)continue
  if(c.dir<0){
   if(abs(b.d-c.d)<2.75||aim>0){
    if(gap<63)aim=min(aim,-1.42)
    cap=min(cap,max(3.2,5+(gap-25)*.32))
   }
  }else{
   if(abs(gap)<10&&abs(c.d-aim)<2.6)aim=c.d+(b.d>c.d?2.74:-2.74)
   if(gap>0&&abs(b.d-c.d)<2.62)cap=min(cap,max(0,c.v+(gap-14)*.58))
  }
 }
 const accel=motor(b.v,grip,-route(u).grade,turn,b.draft)*b.team.engine-drag(b.v,mud)
 b.brake=cap<b.v-.6
 b.v=clamp(b.v+dt*clamp((cap-b.v)*2.8,-8.3,min(accel,5.6)),0,29.17)
 const old=b.d
 b.vx+=clamp((clamp((aim-b.d)*2.3,-3.9,3.9)-b.vx)*6.1,-8,8)*dt
 b.d+=b.vx*dt*clamp(b.v/4)
 if(abs(b.d)>3.02){
  if(err&&b.s>=b.error[0]&&Math.sign(b.d)===b.error[2]&&b.random()<failureChance(b.v,Math.atan2(b.vx,b.v))){
   b.dnf=true;b.age=0;b.side=sign(b.d);g.retired={name:b.team.name,until:g.clock+3};return
  }
  b.d=clamp(b.d,-3.02,3.02);b.vx=0;b.error=null;b.v*=.89
 }
 b.turn=clamp(Math.atan2((b.d-old)/dt,max(9,b.v)),-.16,.16)
 b.roll=clamp(.004*turn*b.v*b.v+b.turn*.095,-.067,.067)
 b.s+=dt*b.v*Math.cos(b.turn)/clamp(1-b.d*turn,.89,1.11)
}
// A missed gap costs momentum. Keep the bus outside the other vehicle's body.
function trafficContact(r,b){
 for(const c of r.fleet){
  const ds=c.s-b.s
  if(abs(ds)>10)continue
  const [w,len]=size[c.kind],length=(len+9.2)*.5,width=(w+2.5)*.5
  if(abs(ds)>=length||abs(c.d-b.d)>=width)continue
  if(c.dir<0){
   c.d=4.21-w*.5
   b.d=min(b.d,c.d-width-.06);b.lane=-1;b.line=-1.96;b.vx=min(b.vx,0)
   if(b.lastMeet!==c){b.lastMeet=c;b.v*=.42;c.v*=.43}
  }else if(ds>=0){
   b.s=c.s-length-.01;b.v=min(b.v,c.v);b.lock=0
  }else{
   c.s=b.s-length-.01;c.v=min(c.v,b.v)
  }
 }
}
function contact(r,a,b){
 const ds=b.s-a.s,dd=b.d-a.d
 if(abs(ds)>=9.42||abs(dd)>=2.61)return
 const g=r.gp,one=a===r||b===r
 const x=9.42-abs(ds),y=2.61-abs(dd)
 if(one&&g.clock>(g.touchUntil||0)){
  g.touchUntil=g.clock+.65
  r.hit(10)
  r.v*=x<y?.78:.91
  r.heading=clamp(r.heading+(r.d>(a===r?b:a).d?.037:-.037),-.85,.85)
 }
 if(x<=y||abs(dd)<.32){
  const front=ds>=0?b:a,tail=ds>=0?a:b
  tail.s=front.s-9.42
  if(tail.v>front.v)tail.v=max(0,front.v-.36)
 }else{
  const left=dd>=0?a:b,right=dd>=0?b:a
  left.d=max(-3.04,min(left.d-y*.5,.43))
  right.d=min(3.04,max(right.d+y*.5,left.d+2.61))
  left.d=min(left.d,right.d-2.61)
  left.vx=min(0,left.vx);right.vx=max(0,right.vx)
 }
}
export function raceBegin(r,dt){
 const g=r.gp
 if(g.count>0){
  const prev=Math.ceil(g.count)
  g.count=max(0,g.count-dt)
  if(Math.ceil(g.count)!==prev)r.events.push({kind:'lights',n:Math.ceil(g.count)})
  return false
 }
 g.clock+=dt;r.started=true
 r.draft=proximity(g,r)
 if(g.traffic)civilians(r,dt)
 for(const b of g.bots)driveRival(r,b,dt)
 return true
}
export function raceStep(r){
 const g=r.gp
 for(let k=0;k<3;k++){
  if(g.traffic)for(const b of g.bots)if(!out(b))trafficContact(r,b)
  for(let i=0;i<6;i++){
   const b=g.field[i];if(out(b))continue
   for(let j=i+1;j<6;j++)if(!out(g.field[j]))contact(r,b,g.field[j])
  }
 }
 for(const c of g.field){
  if(out(c))continue
  const mark=r.path.km[c.lastMark+1]
  if(c.s>=mark){
   c.lastMark++
   g.leaderTimes[c.lastMark]??=g.clock
   if(c===r)g.split={name:r.path.towns[c.lastMark],gap:g.clock-g.leaderTimes[c.lastMark],until:g.clock+3.5}
  }
  if(c.s>=g.finish){
   c.finishTime=g.clock-max(0,c.s-g.finish)/max(1,c.v)
   c.s=g.finish
  }
 }
 r.stage=r.path.section(r.s)
 if(r.finishTime!=null&&!g.classifying){
  const order=g.results=classify(r)
  g.position=order.indexOf(r)+1
  try{
   const key=recordKey(g),prev=+localStorage.getItem(key)
   if(!prev||r.finishTime<prev){g.record=true;localStorage.setItem(key,r.finishTime)}
   g.best=+localStorage.getItem(key)
  }catch{}
  return r.end('arrived')
 }
}


// Finish the remaining runs off camera. Preserve the actual scene at the line.
// The player has left the track, so no more contact or horn requests are possible.
function classify(r){
 const g=r.gp
 if(g.bots.every(out))return rank(r)
 const sim=Object.assign(Object.create(Object.getPrototypeOf(r)),r,{fleet:[],events:[]})
 const field=g.field.map(c=>c===r?sim:{...c})
 const bots=field.filter(c=>c!==sim)
 sim.gp={...g,classifying:true,field,bots,public:g.public.map(c=>({...c})),nextScan:0,leaderTimes:[...g.leaderTimes]}
 const budget=40+max(0,...bots.filter(c=>!out(c)).map(c=>(g.finish-c.s)/5))
 for(let t=0;t<budget&&!bots.every(out);t+=.06){
  raceBegin(sim,.06)
  raceStep(sim)
 }
 for(const b of bots)if(!out(b))b.dnf=true
 return rank(sim).map(c=>c===sim?r:c)
}

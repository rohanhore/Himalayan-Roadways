// Race coordinates are metres from Kalpa, measured in the direction of travel.
// No position boosts. The coaches use the same grade, grip, engine and washes.
import {homeward} from './journey.mjs'
import {limitG,steerCoach,coachContact,suspend} from './race-handling.mjs'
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
// Keep the painted boxes and the physics grid in sync. Each coach starts
// with clear space to both sides, even at the back of the field.
export const sprintFinish=homeward.km[4]
// Different cruising speeds leave openings even on a clear straight.
// A tow can briefly take a bus above its usual cruising pace.
const cruiseOffset=[0,9,0,6,2,4]
export const gridOffset=slot=>(5-slot)*11.5
export const startLine=gridOffset(0)+10
export const levels=['Easy','Medium','Difficult']
export const raceClock=t=>Math.floor(t/60)+':'+(Math.floor(t)%60).toString().padStart(2,'0')+'.'+(Math.floor(t*100)%100).toString().padStart(2,'0')
export const recordKey=gp=>'hr.gp.2.'+[gp.finish,gp.level,+gp.traffic].join('.')
export const motor=(v,grip,grade,turn,draft=0)=>5.42*grip-9.81*grade-.0036*v*v-.042*v-1.23*ease(15,28,v)-ease(9,18,v)*(min(3.25,abs(turn)*119)+max(0,1-grip)*3.2)+draft*1.43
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
 const finish=settings.long?END:sprintFinish
 const random=rng(r.seed^0xa9e337)
 const order=[0,1,2,3,4,5]
 for(let i=5;i;i--){let k=Math.floor(random()*(i+1));[order[k],order[i]]=[order[i],order[k]]}
 r.slides=[];r.fleet=[];r.mud=stretches[1];r.id=0
 const gp=r.gp={level,traffic,finish,field:[],touches:new Float64Array(36).fill(-10),alongSince:new Float64Array(36).fill(-1),bots:[],public:[],nextScan:0,count:3.5,leaderTimes:[],order,settings:{level,traffic,long:finish===END},clock:0,split:null}
 for(const [slot,id] of order.entries()){
  const c=id?{id,v:0,vx:0,turn:0,roll:0,brake:false,delay:.1+random()*.47,team:teams[id],
   bias:random()*.045-.022,think:0,random:rng(r.seed^Math.imul(id,0xd77491)),mistake:65+random()*81,hesitate:0,until:0,nextFake:0,coverAt:0,reply:0,rank:slot,heading:0,pitch:0,paired:false,tuckBehind:-1,liftUntil:0,settleUntil:0}:r
  c.grid=slot;c.d=slot%2?1.93:-1.93;c.s=gridOffset(slot)
  c.lane=laneOf(c);c.steerAngle=c.draft=c.jostle=c.slip=c.latG=0;c.distAtStart=c.s;c.lastMark=0
  gp.field.push(c)
  if(id){
   c.cruise=([78,85,92][level]+cruiseOffset[id])/3.6
   c.cornerLoad=0
   gp.bots.push(c)
  }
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
// Plan in road coordinates, using the available width rather than the lane
// where a bus started. Don't infer a player's intentions from their keys.
const tactics=[
 null,
 {defend:1,feint:.28,braking:5.2,line:.76,follow:18},
 {defend:.47,feint:.19,braking:6.45,line:1,follow:17},
 {defend:.7,feint:.28,braking:5.85,line:.74,follow:15},
 {defend:.24,feint:.08,braking:4.7,line:.88,follow:21},
 {defend:.58,feint:.94,braking:5.54,line:.84,follow:16}
]
const raceGrip=(t,m)=>surfaceInfo[t][1]*(1-m)+.86*m
const live=c=>!out(c)

// Measure a *continuous* side-by-side run, before any bus has moved this tick.
// Forget the timer as soon as either bus clears the other. A new opponent
// alongside must get its own chance to finish a pass.
function resolvePairs(g){
 const now=g.clock
 for(const b of g.field)b.paired=false
 for(let i=0;i<g.field.length;i++){
  const a=g.field[i]
  for(let j=i+1;j<g.field.length;j++){
   const b=g.field[j],key=i*6+j
   if(out(a)||out(b)||abs(a.s-b.s)>10.5||abs(a.d-b.d)<2.45){
    g.alongSince[key]=-1
    continue
   }
   a.paired=b.paired=true
   if(g.alongSince[key]<0)g.alongSince[key]=now
   if(a.liftUntil>now||b.liftUntil>now||min(a.v,b.v)<6)continue
   const pressure=g.field.some(c=>c!==a&&c!==b&&!out(c)&&c.s<max(a.s,b.s)&&c.s>min(a.s,b.s)-42)
   const wait=(pressure?2.65:4.45)+g.level*.24
   if(now-g.alongSince[key]<wait)continue
   // Respect momentum. In a near tie, the bus with space ahead of it
   // can clear the other first. Never apply inputs to the player's bus.
   const advantage=c=>{
    let run=24
    for(const other of g.field)if(other!==c&&!out(other)&&other.s>c.s&&abs(other.d-c.d)<2.6)run=min(run,other.s-c.s)
    return c.s+1.65*c.v+.45*run
   }
   // After a long dead heat at the front of a queue only the AI can
   // choose to disengage. Require the player to draw level first.
   const tied=pressure&&now-g.alongSince[key]>8&&abs(a.s-b.s)<2&&abs(a.v-b.v)<.85
   const giveRoom=tied&&(!a.id||!b.id)
   const lift=giveRoom?(a.id?a:b):(advantage(a)>advantage(b)?b:a)
   const through=lift===a?b:a
   if(!lift.id||through.v-lift.v>2.25)continue
   // The human decides when to back off. Only give up a move against
   // the human once they have earned overlap or both are impeding a queue.
   if(!giveRoom&&!through.id&&through.s<lift.s+(pressure?1.3:3.8))continue
   lift.tuckBehind=through.id
   lift.liftUntil=now+5.3
   lift.settleUntil=now+7.3
   lift.think=0
  }
 }
}
function plan(r,b){
 const g=r.gp,l=g.level,p=b.team,style=tactics[b.id],rand=b.random
 b.think=[.182,.12,.075][l]+.032*rand()
 const own=laneOf(b),tick=g.clock,s=b.s
 const skill=[.625,.77,.91][l],caution=b.id===4?.02:0
 let goal=29.17,apex=0,peak=0,peakAt=0
 const brake=style.braking*[.64,.84,1][l]
 // Evaluate braking distance to each point on the road. A single speed
 // limit across the whole bend would make an early lift unnecessarily slow.
 for(let span=0;span<=84;span+=7){
  const u=s+span,k=r.curve(u),bend=abs(k)
  if(span<=63&&bend>peak){peak=bend;peakAt=span;apex=sign(k)}
  const grip=raceGrip(r.path.road.roadKind(END-u),depthAt(r.mud,u))
  const reserve=clamp((skill+caution+b.bias)*(.986+.32*(p.bend-1)),.59,.976)
  const v2=limitG(grip)*reserve/max(.001,bend)
  goal=min(goal,sqrt(v2+2*brake*max(0,span-b.v*(.58-l*.14))))
 }
 const local=r.curve(s+4)
 if(abs(local)>.004)apex=sign(local)
 const ready=abs(local)>.004||peakAt<19
 const bendAhead=peak>.006&&peakAt<59
 const desired=apex*(ready?1:-1)
 b.goal=min(goal,mudPace(r.mud,s,1,12.2+l*1.22),b.cruise+b.draft*1.12,29.17)
 if(tick>b.mistake){
  b.hesitate=tick+(.7+rand()*2.5)*(b.id===4?.54:b.id===3?1.3:1)
  b.mistake=tick+32+51*l+rand()*47
 }
 if(b.hesitate>tick)b.goal*=.63+.085*l
 const cars=[]
 let incoming=Infinity,lead=null,tail=null,along=null
 function see(c,civilian){
  if(c===b||out(c))return
  const ds=c.s-s
  if(ds< -50||ds>230)return
  if(civilian&&c.dir<0){
   if(ds>-11)incoming=min(incoming,ds)
   return
  }
  if(ds>89)return
  const width=civilian?(2.5+size[c.kind][0])/2:2.54
  const pred=clamp(c.d+(c.vx||0)*.47,-3,3)
  cars.push({c,ds,width,pred})
  const adjacent=abs(ds)<9.65
  if(adjacent&&(!along||abs(ds)<abs(along.s-s)))along=c
  if(!adjacent&&ds>0&&min(abs(c.d-b.d),abs(pred-b.d))<width+.35&&(!lead||ds<lead.s-s))lead=c
  if(!civilian&&ds<=-10.7&&(!tail||ds>tail.s-s))tail=c
 }
 for(const c of g.field)see(c,false)
 for(const c of r.fleet)see(c,true)
 const inside=ready?apex:0
 const threat=incoming<max(90,(b.v+14)*3.25)
 const clear=(x,except=null)=>{
  if(x>0&&incoming<max(99,(b.v+13)*3.65))return false
  for(const {c,ds,width,pred} of cars){
   if(c===except||ds< -12-max(0,c.v-b.v)*1.42||ds>14+max(0,b.v-c.v)*1.58)continue
   if(min(abs(c.d-x),abs(pred-x))<width+.12)return false
  }
  return true
 }
 // Counterattack briefly after losing a position. No history of opponents
 // or contact is carried forward.
 const pos=g.field.reduce((n,c)=>n+Number(!c.dnf&&c.s>b.s),0)
 if(pos>b.rank&&tick>4)b.reply=tick+2.4+p.attack*1.95
 b.rank=pos
 let aim=b.line??own*1.92
 const counter=tick<b.reply
 const aggressiveness=clamp(.22*l+.51*p.attack+(counter?.28:0))
 const freeHand=()=>{b.fake=0;b.target=null;b.until=0}
 const choose=(x,kind,time)=>{
  b.intent=kind;b.until=tick+time;b.line=x;b.lane=sign(x)||own;aim=x
 }
 const settling=b.settleUntil>tick
 if(along){
  // Hold an established line even against a late move by the other bus.
  const side=b.d>along.d?1:-1
  const edge=side*(along.d+side*2.74)
  // Two contenders can attack the same centre-line blocker. Each
  // measures its own space to the shoulder, independently of its partner.
  let hold=side*clamp(edge,1.79,2.89)
  if(lead&&lead.s-b.s<41&&side*lead.d<.16&&(!threat||side<0)){
   const shoulder=lead.d+side*2.83
   if(abs(shoulder)<2.99&&clear(shoulder,lead))hold=shoulder
  }
  freeHand()
  choose(hold,'alongside',.38)
 }else if(settling&&!threat){
  freeHand()
  choose(own>0&&clear(-1.88)?-1.88:own*1.88,'recover',.26)
 }else if(threat&&b.d>-.4&&clear(-1.98)){
  freeHand();choose(-1.98,'return',1.08)
 }else{
  if(b.target&&(!live(b.target)||b.target.s-s>61||b.target.s<s-9.5))freeHand()
  // Complete a pass from the other lane before resuming the racing line.
  // Otherwise a small positive lead gets lost to an early return to the left.
  if(b.intent==='pass'&&b.target&&b.target.s>s+9.5&&b.target.s<s+26&&
     !threat&&abs(b.d-b.target.d)>2.55&&b.v>b.target.v+.22&&clear(aim,b.target))
   b.until=max(b.until,tick+.65)
  if(b.target&&tick<b.until&&b.intent==='pass'){
   const gap=b.target.s-s
   const cover=b.target.d+(b.target.vx||0)*.52
   // When a defender covers an attack, cut back into the opening.
   if(gap>12&&abs(cover-aim)<2.46&&tick>b.switchAt&&l>0){
    const other=-sign(aim)*2.42
    if(clear(other,b.target)&&abs(cover-other)>2.78){
     choose(other,'pass',2.17);b.switchAt=tick+1.13
    }
   }
  }else if(b.target&&b.intent==='feint'&&tick<b.until){
   const away=-sign(aim)*2.4
   if((tick>b.fake||abs(b.target.d-aim)<2.12)&&clear(away,b.target)&&abs(b.target.d-away)>2.65){
    choose(away,'pass',2.26);b.switchAt=tick+1
   }else if(tick+.14>b.until){choose(sign(aim)*2.38,'pass',2.15);b.switchAt=tick+.44}
  }else if(tick>=b.until||lead&&lead.s-s<24&&b.intent==='line'){
   freeHand()
   const gap=lead?lead.s-s:Infinity
   // Do not start a second row of overtakers behind a filled gap.
   const roomAhead=lead&&!cars.some(({c,ds})=>c!==lead&&ds>gap-10&&ds<gap+21&&abs(c.d-lead.d)>2.4&&c.v<=lead.v+1.2)
   const hunt=lead&&gap<38+aggressiveness*13&&roomAhead&&
    (lead.v<b.goal+.55||lead.v<b.v||counter||lead.dir===1)
   if(hunt){
    const prediction=clamp(lead.d+(lead.vx||0)*.67,-2.9,2.9)
    const first=abs(prediction)<.55?(inside||-own):-sign(prediction)
    let pass=0
    for(const side of [first,-first]){
     const x=side*clamp(2.78+side*prediction,2.08,2.87)
     if(abs(x-prediction)>2.58&&clear(x,lead)){pass=x;break}
    }
    const closing=max(0,b.v-lead.v)
    const launch=style.follow+closing*1.8+(counter?7:0)+(inside===sign(pass)&&bendAhead?11:0)
    if(pass&&(gap<launch||lead.dir===1||b.v<8||gap<24&&closing<.5)){
     b.target=lead;b.switchAt=tick+.34
     choose(pass,'pass',2.7)
    }else if(pass&&gap<34&&gap>21&&l&&b.v>12&&!lead.dir&&tick>b.nextFake&&rand()<style.feint*(l===2?.88:.33)){
     b.target=lead;b.fake=tick+.57;b.nextFake=tick+6
     choose(sign(pass)*1.57,'feint',1.00)
    }else{
     choose(clamp(lead.d,-2.36,2.36),'draft',.23)
    }
   }else if(tail&&s-tail.s<30&&tail.v>b.v-.32&&tick>b.coverAt&&tick>4&&rand()<style.defend*[.012,.108,.245][l]){
    const side=abs(tail.d-b.d)>.8?laneOf(tail):inside||-own
    const x=side*1.11
    if(clear(x)){choose(x,'defend',.85+.25*l);b.coverAt=tick+5.2}
    else choose(own*1.92,'line',.29)
   }else{
    // Wide entry, inside at apex, unwind on exit. Leave the other lane
    // available on blind bends and when the pack is already side by side.
    const strength=style.line*[.25,.78,1][l]
    const width=1.82+.54*strength
    const busy=cars.some(({ds})=>ds>-42&&ds<48)
    const queueSide=lead&&abs(lead.d)>1.1?laneOf(lead):-1
    const preferred=busy?queueSide:(bendAhead&&l!==0?desired:own)
    const side=clear(preferred*width)&&!threat?preferred:own
    const line=busy?side*1.89+(bendAhead?desired*.34:0):side*(bendAhead?width:1.79)
    choose(threat&&clear(-1.94)?-1.94:line,'line',.29)
   }
  }
 }
 b.draft=proximity(g,b)
}
function driveRival(r,b,dt){
 const g=r.gp
 if(b.dnf){b.age+=dt;return}
 if(b.finishTime!=null){b.runout=min(98,(b.runout||0)+dt*b.v);return}
 if(b.delay>g.clock)return
 if((b.think-=dt)<=0)plan(r,b)
 const u=END-b.s,type=r.path.road.roadKind(u),mud=depthAt(r.mud,b.s)
 const grip=raceGrip(type,mud),turn=r.curve(b.s),v=b.v
 let aim=b.line,cap=b.goal,lift=Infinity
 for(const c of g.field){
  if(c===b||out(c))continue
  const gap=c.s-b.s,dd=abs(c.d-b.d)
  if(b.tuckBehind===c.id&&g.clock<b.liftUntil){
   if(gap>15||gap< -10){b.tuckBehind=-1;b.liftUntil=0}
   else if(dd>2.42)lift=max(6,c.v-min(4.25,(16-gap)*.72))
  }
  if(gap>0&&gap<57&&dd<2.61){
   const room=c===b.target&&b.intent==='pass'?11.4:12+min(1,v/16)*(b.paired?8:5)
   cap=min(cap,max(0,c.v+(gap-room)*.93))
  }
 }
 for(const c of r.fleet){
  const gap=c.s-b.s
  if(gap< -11||gap>84)continue
  if(c.dir<0){
   if(abs(b.d-c.d)<2.71||aim>0){
    if(gap<65)aim=min(aim,-1.56)
    cap=min(cap,max(3.2,5+(gap-25)*.32))
   }
  }else if(gap>0&&abs(b.d-c.d)<2.55)cap=min(cap,max(0,c.v+(gap-10)*.75))
 }
 const motorForce=motor(v,grip,-route(u).grade,turn,b.draft)
 const load=ease(.005,.02,abs(turn))
 b.cornerLoad+=(load-b.cornerLoad)*(1-Math.exp(-dt*(load>b.cornerLoad?7:.73)))
 const power=motorForce+(b.team.engine-1)*6
 const accel=power-max(0,power)*b.cornerLoad*(.19-.035*g.level)-drag(v,mud)
 b.brake=min(lift,cap)<v-.58
 // Ease out of an inconclusive move. Preserve full braking for traffic.
 const demand=min((cap-v)*3.15,max(-3.2,(lift-v)*2.15))
 const a=clamp(min(demand,accel),-8.5*grip,5.6)
 b.v=clamp(v+dt*a,0,29.17)
 const k=r.curve(b.s+v*dt*.5),rate=clamp(1-b.d*k,.89,1.11)
 const curve=k*b.v*Math.cos(b.heading)/rate
 // Lateral control includes feed-forward for road curvature. The same grip
 // constraint and 18% assist apply to player and computer.
 const yaw=clamp((aim-b.d)*1.07/max(6,b.v),-.193,.193)
 const steering=clamp(.82*curve+(yaw-b.heading)*3.46,-.53*grip,.53*grip)
 b.heading=steerCoach(b,b.v,steering+.18*curve,curve,grip,max(0,-a/9),dt)
 b.turn=b.heading;b.vx=b.v*Math.sin(b.heading)
 b.d+=b.vx*dt
 const width=3.045-min(.81,abs(Math.sin(b.heading))*3.78)
 if(abs(b.d)>width){
  const side=sign(b.d)
  const gap=r.path.gaps.some(([x,y,z])=>b.s>=x&&b.s<y&&z===side)
  if(gap?abs(b.d)>4.64:b.rail!==side&&r.path.frail.some(([x,y,z])=>b.s>=x&&b.s<y&&z===side)&&b.random()<failureChance(b.v,b.heading)){
   b.dnf=true;b.age=0;b.side=side;g.retired={name:b.team.name,until:g.clock+3};return
  }
  if(!gap){
   b.d=width*side
   if(b.rail!==side){b.v*=.57;b.rail=side;b.jostle=.031}
   b.v*=Math.exp(-dt*1.08)
   if(b.heading*side>0)b.heading=b.vx=0
  }
 }else if(abs(b.d)<width-.44)b.rail=0
 suspend(b,(b.v-v)/dt,dt)
 b.jostle*=Math.exp(-dt*6.5)
 b.s+=dt*b.v*Math.cos(b.heading)/rate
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
   b.d=min(b.d,c.d-width-.06);b.lane=-1;b.line=-1.96;b.vx=min(b.vx,0);b.heading=min(0,b.heading)
   if(b.lastMeet!==c){b.lastMeet=c;b.v*=.42;c.v*=.43}
  }else if(ds>=0){
   b.s=c.s-length-.01;b.v=min(b.v,c.v);b.until=0
  }else{
   c.s=b.s-length-.01;c.v=min(c.v,b.v)
  }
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
 g.clock+=dt;g.dt=dt;r.started=true;r.lane=laneOf(r)
 r.draft=proximity(g,r)
 if(g.traffic)civilians(r,dt)
 if(g.clock>=(g.pairScan||0)){
  resolvePairs(g)
  g.pairScan=g.clock+.1
 }
 for(const b of g.bots)driveRival(r,b,dt)
 return true
}
export function raceStep(r){
 const g=r.gp
 for(let k=0;k<3;k++){
  if(g.traffic)for(const b of g.bots)if(!out(b))trafficContact(r,b)
  for(let i=0;i<6;i++){
   const b=g.field[i];if(out(b))continue
   for(let j=i+1;j<6;j++)if(!out(g.field[j]))coachContact(r,b,g.field[j],g.dt,k)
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
 for(const b of bots)b.target=null,b.until=0,b.think=0
 sim.gp={...g,touches:g.touches.slice(),alongSince:g.alongSince.slice(),classifying:true,field,bots,public:g.public.map(c=>({...c})),nextScan:0,leaderTimes:[...g.leaderTimes]}
 const budget=40+max(0,...bots.filter(c=>!out(c)).map(c=>(g.finish-c.s)/5))
 for(let t=0;t<budget&&!bots.every(out);t+=.06){
  raceBegin(sim,.06)
  raceStep(sim)
 }
 for(const b of bots)if(!out(b))b.dnf=true
 return rank(sim).map(c=>c===sim?r:c)
}

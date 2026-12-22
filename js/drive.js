// Himalayan Roadways IV • drive
window.GHAT.drive = (()=>{
"use strict";
// Frenet coordinates. s measures arc length along the centre line, d is positive to the right.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rad=Math.PI/180;
const LEG=2400;
const stops=['Shimla','Kufri','Narkanda','Rampur','Jeori','Karcham','Reckong Peo','Kalpa'];
const hindi=['शिमला','कुफरी','नारकंडा','रामपुर','ज्यूरी','करछम','रिकांग पिओ','कल्पा'];
const stages=['Rooftops & ridges','Deodar forest','Orchard descent','Sutlej valley','Kinnaur cliffs','River crossings','The last climb'];
const END=LEG*(stops.length-1);
const gates=stops.slice(1).map((name,i)=>({name,s:(i+1)*LEG}));
const leg=s=>clamp(Math.floor(s/LEG),0,6);
const startTime=148, gateTime=116;
const bridges=[[2016,2076],[5508,5572],[7472,7536],[9072,9160],[10240,10296],[12096,12200],[13600,13680],[15728,15784]];
const bridge=s=>bridges.some(([a,b])=>s>=a&&s<b);
const drops=[[508,560],[1680,1732],[3048,3124],[4296,4352],[5324,5380],[6280,6364],[7856,7932],[8744,8816],[9944,10020],[10924,11032],[11508,11576],[12380,12448],[13016,13096],[13828,13912],[14672,14732],[15488,15564],[16208,16260]];
const weak=[[1112,1172],[3740,3788],[5792,5856],[8372,8436],[10508,10580],[12720,12776],[14920,14976]];
const exposed=s=>drops.some(([a,b])=>s>=a&&s<b);
const fragile=s=>weak.find(([a,b])=>s>=a&&s<b);
const cutting=s=>[[9716,9872],[10612,10860],[11208,11368],[12640,12716],[13292,13468]].find(([a,b])=>s>=a&&s<=b);
const patches=[358,1342,2810,3978,5188,6090,7432,8460,9530,10440,10890,11748,12866,14118,14634,15912,16420];
const turns=[[-500,0]];
const rand=rng(22564);
for(let j=0;j<7;j++){
 const start=j*LEG;
 turns.push([start,0],[start+28,0]);
 let dist=28,sign=j%2?1:-1,prev=0;
 while(dist<LEG-240){
  let extra=rand()<.19&&Math.abs(prev)>28;
  sign=extra?sign:-sign;
  let deg=sign*(extra?17+rand()*16:27+rand()*[23,30,32,18,29,21,41][j]);
  let space=Math.round(Math.max(72+rand()*66,Math.abs(deg-prev)*1.03));
  dist+=space;if(dist>LEG-106)break;
  turns.push([start+dist,deg]);prev=deg
 }
}
// Open sweeps above Shimla and a pair of switchbacks on the Kufri climb.
const firstLeg=[[0,0],[45,0],[157,29],[284,-33],[391,-23],[548,-64],[726,62],[833,79],[995,-78],[1170,-70],[1344,78],[1476,63],[1636,-36],[1810,-55],[1980,31],[2122,-38],[2270,14]];
turns.splice(1,turns.findIndex(t=>t[0]===LEG)-1,...firstLeg);
turns.push([END,0],[END+1100,0]);
let turnIndex=1;
function theta(s){
 while(turnIndex>1&&turns[turnIndex-1][0]>=s)turnIndex--;
 for(let i=turnIndex;i<turns.length;i++){
  turnIndex=i;
  let [e,f]=turns[i];if(s>e)continue;
  let [a,b]=turns[i-1],q=clamp((s-a)/(e-a));return lerp(b,f,q*q*(3-2*q))*rad
 }
 return 0
}
// A compressed mountain route, with grade transitions spread over 82 metres.
const dhabas=[366,2820,5160,7642,10108,12566,15364].map((s,i)=>({
 s,name:['Pahadi Dhaba','Deodar Dhaba','Apple Valley Dhaba','Sutlej Dhaba','Kinnaur Dhaba','Sangam Dhaba','Kailash Dhaba'][i],
 menu:['Masala chai & aloo paratha','Ginger chai & pakoras','Apple juice & siddu','Rajma chawal & lassi','Chai & butter toast','Kadak chai & Maggi','Siddu & ghee'][i]
}));
const teaNear=s=>dhabas.find(x=>Math.abs(s-x.s)<=64);
function shoulder(s){
 const stop=teaNear(s);if(!stop)return 0;
 const u=clamp((62-Math.abs(s-stop.s))/30);return u*u*(3-2*u);
}
// Signed road grades in percent. Flatten the immediate forecourt of each dhaba.
const slopes=[
 [-400,0],[32,9],[268,-5],[448,11],[752,-8],[1080,10],[1590,-6],[1880,10],[2250,4],
 [2416,-6],[2670,8],[2910,11],[3340,-9],[3770,10],[4240,-6],[4510,7],
 [4790,-11],[5370,6],[5650,-11],[6170,-4],[6330,6],[6560,-12],[7010,-6],
 [7220,8],[7510,-6],[7780,7],[8210,-10],[8590,6],[8830,-5],[9300,9],
 [9630,-7],[9860,11],[10220,-8],[10630,9],[11140,-7],[11490,8],[11810,-4],
 [12030,10],[12420,-8],[12790,9],[13200,-10],[13520,5],[13810,10],[14260,-4],
 [14420,11],[14870,-6],[15110,10],[15520,5],[15730,-7],[15980,12],[16560,7],[16770,0]
];
function gradeAt(s){
 let v=0;
 for(let [d,k] of slopes){
  if(s<d-41)break;
  const t=clamp((s-d+41)/82);v=lerp(v,k,t*t*(3-2*t));
 }
 const dh=teaNear(s),flat=dh?clamp((Math.abs(s-dh.s)-17)/46):1;
 return (v+.45*Math.sin(s/55))*.01*flat*flat*(3-2*flat);
}
let h0=0;
const base=360,track=[];let x0=0,z0=0;
for(let i=-base;i<=END+660;i++){
 let a=theta(i),cur=(theta(i+3)-theta(i-3))/6;
 track.push({x:x0,z:z0,h:h0,a,cur,grade:gradeAt(i)});
 h0+=gradeAt(i+.5);x0+=Math.sin(theta(i+.5));z0-=Math.cos(theta(i+.5))
}
function route(s){
 // Preloaded terrain extends beyond the playable end points.
 if(s< -310||s>END+550){
  const bound=clamp(s,-310,END+550),r=track[bound+base];
  return {...r,z:r.z+bound-s,grade:0};
 }
 const n=clamp(base+s,0,track.length-2),a=track[n|0],b=track[(n|0)+1],t=n%1;
 return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),h:lerp(a.h,b.h,t),a:lerp(a.a,b.a,t),cur:lerp(a.cur,b.cur,t),grade:lerp(a.grade,b.grade,t)}
}
function at(s,d=0,up=0){
 let p=route(s);
 return [p.x+d*Math.cos(p.a),p.h+up,p.z+d*Math.sin(p.a)]
}
const size={car:[1.78,4.25],taxi:[1.85,4.55],lorry:[2.44,7.75],bus:[2.5,9.2]};
class Drive {
 constructor(timed=true,emit=()=>{},origin=0,checkpoint=null){
  this.timed=timed;this.emit=emit;this.s=0;this.d=-2.2;this.v=0;this.vx=0;this.yaw=0;this.roll=0;this.pitch=0;this.shake=0;this.braking=0;this.elapsed=0;
  this.time=checkpoint?.time??startTime;this.stage=origin;this.s=origin*LEG;this.origin=origin;
  this.broken=new Set();this.fall=null;this.lastBump=-40;this.passes=0;this.hits=0;this.hornTime=-10;this.recover=0;this.wallTime=-3;this.reverseHold=0;this.brakePressure=0;this.done='';this.vehicles=[];this.rand=rng(311);this.steer=0;this.engine=0;this.combo=0;this.lastPass=-100;
  if(checkpoint){this.elapsed=checkpoint.elapsed;this.passes=checkpoint.passes;this.hits=checkpoint.hits}
  this.health=checkpoint?.health??100;this.repairPending=!!checkpoint?.repairPending;
  this.parked=null;this.justLeft=null;this.teaStops=checkpoint?.teaStops??0;this.onRail=false;
  this.savePoint();
  for(let i=0;i<8;i++){
   let type=['taxi','lorry','car','bus','taxi','car','lorry','car'][i];
   this.spawn(i,type,1,[32,96,154,221,275,350,416,490][i])
  }
  for(let i=0;i<8;i++)this.spawn(i+8,['car','taxi','bus','car','lorry','taxi','car','bus'][i],-1,[64,149,249,324,421,498,581,666][i])
 }
 savePoint(){
  this.point={stage:this.stage,time:this.time,health:this.health,repairPending:this.repairPending,teaStops:this.teaStops,elapsed:this.elapsed,passes:this.passes,hits:this.hits};
 }
 resolveRepair(accept){
  if(!this.repairPending||this.done)return false;
  this.repairPending=false;
  if(accept){
   this.health=100;this.elapsed+=10;this.recover=0;this.shake=0;
   if(this.timed)this.time-=10;
  }
  if(accept)this.savePoint();return true;
 }
 get stop(){
  const tea=teaNear(this.s);
  return tea&&this.justLeft!==tea&&Math.abs(tea.s-this.s)<=23?tea:null;
 }
 get canPark(){return !!this.stop&&this.d<0&&Math.abs(this.v)<=4.166667}
 park(){
  if(!this.canPark||this.parked||this.repairPending||this.done||this.fall)return false;
  const site=this.stop;
  // A low-speed pull-in should never count as an overtake.
  for(const c of this.vehicles)if(c.dir===1&&c.s<site.s+6)c.passed=true;
  this.parked=site;this.teaStops++;this.shake=this.v=this.vx=this.yaw=this.steer=this.roll=this.pitch=0;
  this.braking=true;this.d=-7.12;this.s=this.parked.s-2;return true
 }
 depart(){if(!this.parked)return false;this.justLeft=this.parked;this.parked=null;return true}
 damage(amount){
  this.hits++;this.shake=1;this.recover=1.45;this.time-=this.timed?3:0;
  this.health=Math.max(0,this.health-amount);this.combo=0;this.emit('hit',amount);
  if(this.health===0){this.done='broken';this.v=this.vx=this.engine=0;this.emit('end',false)}
 }
 spawn(id,type,dir,s){
  s+=this.origin*LEG;
  let [w,l]=size[type],speed=type==='lorry'?8.2:type==='bus'?9.5:type==='taxi'?11.4:13;
  this.vehicles.push({id,type,w,l,s,d:-dir*2.22,dir,desired:speed+(this.rand()-.5)*2,v:speed,yieldFor:0,passed:false,impact:0,blink:0,brake:false,offset:0,ack:false,whistle:false})
 }
 horn(){
  if(this.done||this.parked||this.repairPending||this.fall||this.elapsed-this.hornTime<.56)return;
  this.hornTime=this.elapsed;
  let affected=0;
  for(let c of this.vehicles){
   const ahead=c.s-this.s;
   if(c.dir>0&&ahead>-2&&ahead<78&&c.impact<=0){
    c.yieldFor=Math.max(c.yieldFor,clamp(3.65+ahead/9+Math.max(0,12-this.v)*.23,5.75,11));c.blink=0;affected++
   }
  }
  this.emit('horn',affected)
 }
 impact(c){
  this.damage(10);if(this.done)return;c.impact=2.2;c.passed=true;
  if(c.dir>0){
   c.contact=true;
   if(c.s>=this.s){this.v=Math.max(0,Math.min(this.v*.52,c.v-1));c.yieldFor=6}
   this.vx=clamp((this.d>=c.d?1:-1)*2.5,-3,3)
  }else{
   this.v=Math.max(1,this.v*.36);this.vx=-4.3;c.offset=.8
  }
 }
 update(dt,keys){
  if(this.done||this.repairPending||this.parked)return;
  if(this.fall){
   this.fall.age+=dt;
   if(this.fall.age>=2.22){this.done='fell';this.emit('end',false)}
   return
  }
  if(this.justLeft&&Math.abs(this.justLeft.s-this.s)>65)this.justLeft=null;
  this.elapsed+=dt;
  if(this.timed)this.time-=dt;
  const road=route(this.s),speed=Math.abs(this.v),brake=keys.down||keys.space;
  const lateral=Number(!!keys.right)-Number(!!keys.left);
  this.recover-=dt;this.shake=Math.max(0,this.shake-dt*1.95);
  let acc=0;
  // Progressive pedal travel. A tap trims speed, holding builds braking force.
  this.brakePressure=approach(this.brakePressure,keys.down?1:0,dt*(keys.down?2.8:5));
  if(keys.space){this.v=approach(this.v,0,dt*16.3);this.reverseHold=0}
  else if(keys.down){
   if(this.v>0){this.v=approach(this.v,0,dt*(5.1+6.65*this.brakePressure+9.81*road.grade));this.reverseHold=0}
   else if((this.reverseHold+=dt)>.82)this.v=approach(this.v,-5.4,dt*2.85)
  }else{
   this.reverseHold=0;
   if(keys.up)acc=this.v<0?8.8:4.8-.0025*speed*speed-.064*speed-9.81*road.grade;
   else if(this.v>.3)this.v=Math.max(0,this.v-dt*(.48+.022*speed+road.grade*9.81));
   else this.v=approach(this.v,0,dt*1.3);
   this.v=clamp(this.v+acc*dt,-5.4,32)
  }
  this.braking=brake;this.engine=lerp(this.engine,keys.up&&!brake?1:0,1-Math.exp(-dt*6));
  this.steer=lerp(this.steer,lateral,1-Math.exp(-dt*8));
  const slip=road.cur*this.v*this.v,drift=Math.sign(slip)*Math.max(0,Math.abs(slip)-3.6)*.172;
  const direction=this.v>=0?1:-1;
  let target=this.steer*direction*Math.min(speed*.55,4.2+speed*.041)-drift;
  this.vx=lerp(this.vx,target,1-Math.exp(-dt*(keys.space?2.25:6.45)));
  if(speed<.12)this.vx=0;
  this.d+=dt*this.vx;
  const rail=fragile(this.s),edge=-3.98-4.24*shoulder(this.s);
  if(this.d>edge+.3&&this.d<3.68)this.onRail=false;
  const freeEdge=exposed(this.s)||rail&&this.broken.has(rail[0]);
  if(this.d< -3.98&&rail&&!freeEdge&&speed>17&&this.vx< -2.45){
   this.broken.add(rail[0]);this.shake=.84;this.emit('break')
  }
  if(this.d< -3.98&&(freeEdge||rail&&this.broken.has(rail[0]))){
   if(this.d< -4.88){
    this.fall={age:0,v:this.v,x:Math.min(-2.3,this.vx),yaw:this.yaw};
    this.emit('fall');return
   }
  }else if(this.d<edge||this.d>3.98){
   if(!this.onRail&&speed>10&&Math.abs(this.vx)>2.6&&this.recover<=0){
    this.damage(5);if(this.done)return;
    this.wallTime=this.elapsed;this.v*=.8;
   }
   this.onRail=true;
   if(speed>6&&this.elapsed-this.wallTime>1.4){this.wallTime=this.elapsed;this.shake=.43;this.v*=.82;this.emit('rail')}
   this.d=clamp(this.d,edge,3.98);this.vx*=-.13;
   if(speed>11)this.v*=Math.exp(-dt*.5)
  }
  this.yaw=lerp(this.yaw,clamp(Math.atan2(this.vx*direction,Math.max(13,speed)),-.23,.23),1-Math.exp(-dt*8));
  this.roll=lerp(this.roll,clamp((slip+this.vx*1.1)*.0063,-.075,.075),1-Math.exp(-dt*4));
  this.pitch=lerp(this.pitch,brake&&speed>1?-(keys.space?.036:.015+.015*this.brakePressure):acc*.0023,1-Math.exp(-dt*5));
  let prev=this.s;
  this.s=clamp(this.s+this.v*dt/(1-road.cur*this.d),this.origin*LEG-8,END);
  if(this.s<=this.origin*LEG-8)this.v=Math.max(0,this.v);
  if(speed>9&&this.elapsed-this.lastBump>1.6&&patches.some((x,i)=>prev<x&&this.s>=x&&Math.abs(this.d-(i%2?-2.6:-1.25))<1.44)){
   this.lastBump=this.elapsed;this.shake=Math.max(this.shake,speed*.011);this.v*=.965;this.emit('bump')
  }
  for(const c of this.vehicles){
   let gap=c.s-this.s,orig=c.s;
   c.yieldFor=Math.max(0,c.yieldFor-dt);c.impact=Math.max(0,c.impact-dt);c.blink+=dt;
   let pull=c.yieldFor>0||c.dir===1&&gap<4&&gap>-10&&c.d<-3;
   let aim=c.dir===1?(pull?-3.79:-2.22):2.27+c.offset;
   if(c.dir<0&&gap>-10&&gap<58&&this.d>-.25)aim=3.56;
   if(gap<-9)c.offset=0;
   let oldD=c.d;
   c.d=approach(c.d,aim,dt*(pull?1.68:1.12));c.rot=(c.d-oldD)/dt;
   let want=c.desired*(pull?.73:1)*clamp(1-Math.abs(route(c.s).cur)*5,.7,1);
   for(let o of this.vehicles){
    let ahead=(o.s-c.s)*c.dir;
    if(c!==o&&c.dir===o.dir&&ahead>0&&ahead<22)want=Math.min(want,Math.max(0,o.v+(ahead-(o.l+c.l)*.5-5)*.6))
   }
   if(c.dir===1&&gap<0&&gap>-27&&Math.abs(c.d-this.d)<2.46)want=Math.min(want,Math.max(0,this.v+(-gap-12)*.66));
   if(c.dir===1&&gap<0&&gap>-10.2&&Math.abs(c.d-this.d)<2.48)want=0;
   c.brake=want<c.v-.55;
   c.v=approach(c.v,want,(c.brake?5.6:1.8)*dt);
   c.s+=c.dir*c.v*dt;gap=c.s-this.s;
   if(c.dir<0&&gap<51&&gap>0&&!c.whistle&&(c.type==='bus'||this.d>.55)){c.whistle=true;this.emit('otherHorn',c.type)}
   let longGap=(c.l+size.bus[1])*.5-.27,latGap=(size.bus[0]+c.w)*.5-.045;
   if(Math.abs(gap)>longGap+4||Math.abs(c.d-this.d)>latGap+.65)c.contact=false;
   if(Math.abs(gap)<longGap&&Math.abs(c.d-this.d)<latGap){
    if(this.recover<=0&&!c.contact&&c.impact<=0&&(this.v>1.4||c.dir<0||this.v<-.3))this.impact(c);
    if(this.done)return;
    if(c.dir>0){
     if(orig>=prev&&this.v>=0){this.s=Math.min(this.s,c.s-longGap);this.v=Math.min(this.v,c.v)}
     else if(orig<prev){c.s=Math.min(c.s,this.s-longGap);c.v=Math.max(0,Math.min(c.v,this.v));if(this.v<0)this.v=0}
    }else{
     c.d=clamp(Math.max(c.d,this.d+latGap),2.4,3.97);this.d=Math.min(this.d,c.d-latGap)
    }
   }
   if(gap<-longGap-.8&&c.dir>0&&!c.passed){
    c.passed=true;this.passes++;this.combo=this.elapsed-this.lastPass<10?this.combo+1:1;this.lastPass=this.elapsed;
    const bonus=this.timed?Math.min(2,this.combo):0;
    this.time+=bonus;this.emit('pass',bonus)
   }
   if(c.dir===1&&gap>570){
    // Refill the road beyond the draw distance after a long stop.
    for(let n=0;n<6;n++){
     let candidate=this.s+274+n*42;
     if(this.vehicles.every(o=>o.dir!==1||Math.abs(candidate-o.s)>28)){
      c.s=candidate;c.d=-2.22;c.v=c.desired;c.contact=c.passed=false;c.impact=c.yieldFor=0;break
     }
    }
   }
   if(gap< -48){
    let far=Math.max(this.s+250,...this.vehicles.filter(o=>o!==c&&o.dir===c.dir).map(o=>o.s));
    c.s=far+(c.dir===1?48:64)+this.rand()*43;c.d=-c.dir*2.22;c.v=c.desired;
    c.passed=c.whistle=c.contact=false;c.impact=c.yieldFor=c.offset=0;
   }
  }
  if(this.timed&&this.time<=0){this.time=0;this.done='late';this.emit('end',false)}
  else if(this.s>=gates[this.stage].s){
   this.stage++;
   if(this.stage===gates.length){this.done='arrived';this.emit('end',true)}
   else{if(this.timed)this.time=Math.min(180,this.time+gateTime);this.repairPending=this.health<100;this.savePoint();this.emit('gate',this.stage)}
  }
 }
}

return {clamp, lerp, approach, rng, LEG, stops, hindi, stages, END, gates, leg, startTime, bridges, bridge, drops, weak, exposed, fragile, cutting, patches, dhabas, teaNear, shoulder, route, at, size, Drive, gateTime};
})();

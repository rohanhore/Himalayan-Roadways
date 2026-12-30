import {lensGain,airSpeed} from './speed.mjs'
import {passage} from './passage.mjs'
import {newsGame} from './news.mjs'
import {newsWorld} from './news-world.mjs'
import {newsTime,clockText} from './news-case.mjs'
import {approaching,holdLimit,reaction,pullingOut} from './driving.mjs'
import {touchControls,touchDevice} from './touch.mjs'
let clearTouches=()=>{},acceleratorHeld=false
let news,drawNews,goldenRoad,newsFocus=-1,newsBell,bellOutput
function chimes(){
 if(!newsBell||muted)return
 const a=newsBell,now=a.currentTime
 if(!bellOutput){bellOutput=a.createGain();bellOutput.connect(a.destination)}
 // A low, beating pair of hour rods and their inharmonic overtones.
 for(const [hz,v,decay] of [[72,.088,3.9],[108,.125,4.2],[109.1,.053,3.97],[218,.086,3.1],[291,.05,2.85],[433,.042,2.13],[598,.032,1.52],[886,.018,.91],[1530,.013,.32],[2418,.008,.081]]){
  const o=a.createOscillator(),g=a.createGain()
  o.frequency.setValueAtTime(hz*1.012,now);o.frequency.exponentialRampToValueAtTime(hz,now+.087)
  g.gain.setValueAtTime(.00001,now);g.gain.linearRampToValueAtTime(v,now+.004)
  g.gain.exponentialRampToValueAtTime(v*.41,now+decay*.12);g.gain.exponentialRampToValueAtTime(.00001,now+decay)
  o.connect(g).connect(bellOutput);o.start(now);o.stop(now+decay+.02)
 }
}
function unlockChimes(){
 try{newsBell??=new AudioContext();newsBell.resume().catch(()=>{})}catch{}
}
function quietBell(){
 if(bellOutput){bellOutput.disconnect();bellOutput=null}
}
import {entry,share,cash,extraFare,accept} from './contest.mjs'
import {outbound,homeward,returnStarts} from './journey.mjs'
import {aboutGame} from './about.mjs'
import {briefings} from './brief.mjs'
import {raceMenu,raceHud,raceSheet} from './wars-ui.mjs'
import {Resolution} from './adaptive.mjs'
import {tripLog} from './log.mjs'
import {setForest,showForest} from './forest.mjs'
import {gaps,frail,inns,meals} from './road.mjs'
import {stereo} from './stereo.mjs'
import {reveal,band,bridge,tunnel,openSide,km,towns,section,sight,stampAt,roadKind,surfaceInfo,roadNames,bends,caves,bridges,END} from './road.mjs'
import {traffic} from './traffic.mjs'
import * as T from 'three'
import {world} from './world.mjs'
import {receipt,errandHud} from './errand-ui.mjs'
import {showCaution} from './cautions.mjs'
import {Run,clamp,lerp,route,at,curvature,ease,loose,slideLimit} from './drive.mjs'
import {vehicle} from './vehicle.mjs'
import {cockpit} from './cabin.mjs'
const $=id=>document.getElementById(id),{sin,cos,atan2,abs,PI}=Math
const log=tripLog($)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.13,4300);
let renderer,hero,other,animate,run=new Run(),cam=0,mode='menu',keys={},time=0,stamp=0,raf=0,muted=false,setting=0;
const quality=new Resolution()
let breeze,boost=0,enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{const value=localStorage.getItem('hr.speedEffect');if(value!==null)enabled=value==='1'}catch{}
let radio,hornClip,engine,acc=0,showTill=0,loadOk=false,reverse=0,offset=0,follow=0;
const labels=['Scenic chase','Driver’s seat','Valley view','Road view'];
const cab=$('cab'),view=$('view');
const pos=new T.Vector3(),target=new T.Vector3(),up=new T.Vector3(0,1,0);
const fixed=(s,d,h)=>new T.Vector3().fromArray(at(s,d,h))
let feel=0,startAt=0;
const stops=[[0,'Shimla'],[497,'Blossom road'],[796,'Hill school'],[1023,'First gravel'],[1414,'Roadside shrine'],[1810,'Kufri hairpins'],[2497,'Cricket ground'],[2880,'Kufri approach'],[3000,'Kufri'],[3500,'Deodar forest'],[3640,'Mist on the ridge'],[3900,'Forest temple'],[4040,'Sunlit bend'],[4370,'Cloud bank'],[6000,'Narkanda'],[6164,'Apple orchards'],[6815,'First descent'],[8060,'Sutlej bends'],[9134,'River lookout'],[9870,'Rampur bazaar'],[10000,'Rampur'],[10411,'Sutlej bridge'],[11876,'River road'],[12856,'Jeori approach'],[13000,'Jeori'],[13685,'Cliff tunnel'],[14240,'Taranda Mata'],[14620,'Gravel works'],[15056,'Cascade'],[15391,'Rock gallery'],[16000,'Karcham'],[16354,'Karcham bridge'],[17501,'Blue hour'],[19000,'Reckong Peo'],[19373,'Night climb'],[20563,'Kalpa village'],[20820,'Bus stand']]
let water,gravel,engineGain=.24,hornGain=.68,lastBell=-100

function arrange(dt){
 const home=mode==='menu',r=run,s=home?9167:r.s,d=home?-1.93:r.d;
 const path=r.path,{dir,physical,night}=path,x=physical(s),bearing=route(x).a+(night?PI:0)
 const {roadKind,openSide,bends,caves,bridges,reveal}=path.road
 const unit=(u,v,h)=>fixed(physical(u),v*dir,h)
 const move=(u,v,turn,brake,signal=false,roll=0,pitch=0)=>hero.move(physical(u),dir*v,turn+(night?PI:0),brake,signal,roll,pitch,night)
 const lookBack=!!keys.back&&!home&&!r.fall;
 let speed=Math.abs(r.v),fov=53,tilt=0,pitch=0,yaw=0
 const damp=dt<0?1:1-Math.exp(-dt*4.7)
 const rough=home?roadKind(x):r.ground,rattle=clamp(speed/16)*surfaceInfo[rough][2]
 let crossing=dir*openSide(x);
 for(let c of [...bends,...bridges.map(b=>b[0])])if(abs(x-c)<32)crossing=dir*lerp(openSide(c-38),openSide(c+38),ease(c-32,c+32,x))
 const close=Math.max(...caves.map(([a,b])=>band(x,a-(night?31:8),b+(night?8:31),35)))
 const overhead=Math.max(close,...bridges.map(([c,w])=>band(x,c-w/2-(night?30:15),c+w/2+(night?15:30),47)))
 const look=(u,h)=>{const w=unit(u,0,h);return w}
 follow=lerp(follow,clamp((route(x+32*dir).a-route(x).a),-.61,.61),damp);
 offset=lerp(offset,d,damp)
 const back=clamp(r.v*.09,-.33,2.25);
 const speedLift=clamp(speed/23)
 const accelerate=enabled&&mode==='play'&&!r.news?.landslide&&!lookBack&&!r.fall&&!r.parked
 boost=accelerate?lerp(boost,ease(7,23,r.v),damp):0
 const rush=boost*(1-.7*feel)
 const pace=r.mud?rush:0
 const focus=reveal(x)
 const rise=(cam===0?((r.auto?.753:.2)*focus):cam===2?1:0)*(1-overhead);
 feel=lerp(feel,rise,dt<0?1:1-Math.exp(-dt*2.6))
 const roll=home?0:r.roll,bodySpin=home?0:r.heading
 move(s,d,bodySpin,home?false:r.brake,false,roll,home?0:r.pitch)
 hero.group.visible=home||(!lookBack&&cam!==1&&cam!==3)
 if(!home){
  hero.group.position.y+=r.jolt
  if(r.fall){
   const {age,side,v}=r.fall
   if(r.fall.topple){
    // Pivot round the loaded tyres, then settle onto the side panel.
    const t=clamp(age/1.16),rollTime=clamp(age/.94)
    const rebound=Math.max(0,age-.94)
    const angle=PI/2*(rollTime**1.8)-.16*abs(sin(10*rebound))*Math.exp(-4*rebound)
    const u=s+v*.58*(2*t-t*t)
    const lateral=d+side*(1.25*(1-cos(angle))+.29*ease(.9,1.4,age))
    move(u,lateral,bodySpin,true,false,0,0)
    hero.group.position.y+=1.25*sin(angle)+.13*sin(PI*clamp(age/.5))
    hero.group.rotation.z-=side*angle
   }else{
    hero.group.position.copy(unit(s+age*v*.62,d+side*age*7.4,.04-6*age*age))
    hero.group.rotation.z-=side*age*1.8;hero.group.rotation.x-=age*.9
   }
   hero.group.visible=true
  }
 }
 other.move(r,home||r.parked)
 if(r.news&&!drawNews)drawNews=newsWorld(scene)
 drawNews?.(r)
 if(r.parked&&!home){
  const dhaba=path.inns[r.stage][0]
  hero.move(dhaba-1.7,-6.31,night?PI:0,true,false,0,0,night)
  hero.group.visible=true
  pos.copy(fixed(dhaba+10.5,4.72,3.39))
  target.copy(fixed(dhaba+.5,-7.14,camera.aspect>.99?1.42:-.9))
  fov=camera.aspect>.99?49:68
  if(camera.aspect>=1.16)yaw=-Math.atan(Math.tan(fov*PI/360)*camera.aspect*.30)
 }else if(!home&&r.fall?.topple){
  const {age,v,side}=r.fall,t=clamp(age/1.16)
  const u=s+v*.58*(2*t-t*t)
  pos.copy(unit(u-13,side*3.65,5.4))
  target.copy(unit(u,d+side*2.31*ease(.1,1.12,age),1.6))
  fov=56+5*t
 }else if(!home&&r.fall){
  const {side,age}=r.fall
  pos.copy(unit(s-14,-side*1.65,6.6))
  target.copy(unit(s+5,d+side*age*4.6,1.2-3.1*age*age))
  fov=61+6*age
 }else if(home){
  const port=camera.aspect<1;
  pos.copy(unit(s-17.6,port?-3.35:-4.56,port?6.8:5.22))
  target.copy(unit(s+3.9,-2.12,2.13))
  fov=port?79:clamp(73/camera.aspect,37,60)
  const a=Math.tan(fov*PI/360);
  yaw=-Math.atan(a*camera.aspect*(port?.44:.439));pitch=port?.155:.061
 }else if(lookBack){
  pos.copy(unit(s-4.97,d,3.4));target.copy(unit(s-37,d*.53,1.3));fov=65
 }else if(cam===1||cam===3){
  pos.copy(unit(s+4.42,d+(cam===1?.66:0)+bodySpin*3.48,(cam===1?2.53:2.08)+.011*sin(s*.59)))
  target.copy(unit(s+31,d*.81+bodySpin*8,cam===1?.38:.71))
  fov=(cam===1?73:67)+speedLift*3.8;tilt=roll*.64;pitch=r.pitch*.68;
 }else{
  const span=16.85+back+feel*4.2+speedLift*.82-rush*3.25-pace*.64
  const arm=lerp(clamp(offset*.76+crossing*.34-follow*2.2,-3.15,3.13),-crossing*3.64,feel);
  pos.copy(unit(s-span,arm,6.99+speedLift*.79-rush*.94-pace*.42*(1-overhead)+feel*32.7-close*2.41-overhead*.425))
  let subject=unit(s,d,2.09),ahead=unit(s+23,d*.35,1.5);
  let lead=atan2(ahead.x-pos.x,pos.z-ahead.z)-atan2(subject.x-pos.x,pos.z-subject.z);
  lead=atan2(sin(lead),cos(lead))
  target.copy(subject);
  yaw=clamp(lead*.61,-.17,.17)*(1-feel)+crossing*(.038+.365*feel);
  pitch=.125+speedLift*.014+feel*(r.auto?.076:.175)+r.pitch*.35;
  tilt=.21*roll+sin(s*.98)*rattle*.064;fov=54+speedLift*4.5+feel*9;
 }
 if(!home&&camera.aspect<1.2)fov+=clamp((1.2-camera.aspect)*24,0,23)
 if(!home){pos.y+=rattle*(sin(s*.69)+.62*sin(s*1.67));pitch+=rattle*.043*cos(s*1.091)}
 if(!home){
  if(r.shock>0&&!r.fall){
   pos.y+=r.jolt*(cam===1||cam===3?1:.57)
   pitch+=r.axle*r.jolt*.12;tilt+=r.jolt*.055
  }
  const shock=r.shake**2
  pos.y+=r.jolt*(cam===1?.93:.49)+shock*.17*sin(69*time)
  tilt+=shock*.034*sin(53*time)
  yaw+=shock*.024*cos(61*time)
  pitch+=shock*.018*sin(40*time)
 }
 if(r.news&&newsFocus>=0){
  const i=newsFocus,ed=r.news.ed
  const focusS=[ed.bike-(r.news.book.memory&1?75:0),ed.truck,ed.school,ed.star][i]
  const rider=i===0,left=rider?-4.12:i===3?3.12:i===2?-4.98:-4.82
  const port=camera.aspect<1
  const pad=port?0:Math.min(3.4,camera.aspect*1.54)
  const distance=rider?4.75:i===3?14:13
  pos.copy(unit(focusS-distance,left*.5,rider?1.55:2.48))
  target.copy(unit(focusS,left+pad*(rider?.57:1.08),rider?(port?.53:.92):(port?.63:1.52)))
  fov=port?60:rider?35:33;pitch=yaw=tilt=0
  hero.group.visible=false
 }
 if(r.news?.landslide){
  const age=r.news.landslide,f=ease(.08,3.9,age),safe=r.news.stopped
  const center=4310
  const rear=safe?Math.max(38,center-r.s+10):37
  pos.copy(unit(center-rear+f*6.5,3.32+f*1.3,6.3+f*2.9))
  target.copy(unit(center+2,-6.6+f*6.1,5.25-f*3.35))
  fov=53+f*2+(camera.aspect<1?16:0)
  hero.group.visible=true;tilt=.023*r.shake*Math.sin(age*44);pitch=.018*r.shake*Math.cos(age*53);yaw=0
 }
 const viewDir=target.sub(pos);
 camera.position.copy(pos);camera.rotation.set(atan2(viewDir.y,Math.hypot(viewDir.x,viewDir.z))+pitch,-atan2(viewDir.x,-viewDir.z)-yaw,tilt,'YXZ')
 camera.fov=fov+lensGain(cam,rush,!!r.mud);camera.updateProjectionMatrix()
 document.body.classList.toggle('inside',cam===1&&!r.news?.landslide&&newsFocus<0&&!home&&!lookBack&&!r.fall&&!r.parked)
 if(cam===1&&!r.news?.landslide&&newsFocus<0&&!home&&!lookBack&&!r.fall&&!r.parked)cockpit(cab,cab.width,cab.height,r.steer,gear(),Math.round(speed*3.6),time)
 animate.draw(time,hero.group.position,bearing+bodySpin,r.parked&&!home?path.inns[r.stage][0]:x,home?null:r);
 if(r.news?.race){
  goldenRoad??=passage()
  goldenRoad(renderer,scene,camera,hero.group,r)
 }else renderer.render(scene,camera)
}
function resize(){
 const w=innerWidth,h=innerHeight;
 const ratio=setting===1?.69:setting===2?Math.min(devicePixelRatio,1.75):Math.min(1.35,devicePixelRatio)*quality.value;
 const cap=setting===2?3100000:1950000;
 renderer.setPixelRatio(Math.min(ratio,Math.sqrt(cap/w/h)));renderer.setSize(w,h,false);
 cab.width=w;cab.height=h;camera.aspect=w/h;
 if(loadOk)arrange(-1)
}
let echoSend,echoOut,context
function ambience(on){
 try{
  if(!on){if(context)context.suspend();return}
  if(!context){
   context=new AudioContext()
   const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate)
   let a=noise.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   function stream(hz){
    let n=context.createBufferSource(),f=context.createBiquadFilter(),gain=context.createGain()
    n.buffer=noise;n.loop=true;f.type='lowpass';f.frequency.value=hz;gain.gain.value=0
    n.connect(f).connect(gain).connect(context.destination);n.start()
    return gain
   }
   water=stream(1640);gravel=stream(545);breeze=stream(1420)
   // Short, filtered reflections on the engine and horn inside the bores.
   echoSend=context.createGain();echoOut=context.createGain();echoOut.gain.value=0
   for(const clip of [engine,hornClip]){
    const src=context.createMediaElementSource(clip)
    src.connect(context.destination);src.connect(echoSend)
   }
   const low=context.createBiquadFilter();low.frequency.value=2300;low.type='lowpass'
   echoSend.connect(low)
   for(let [d,v] of [[.085,.41],[.171,.26],[.255,.17],[.394,.095]]){
    const delay=context.createDelay(),gain=context.createGain()
    delay.delayTime.value=d;gain.gain.value=v
    low.connect(delay).connect(gain).connect(echoOut)
   }
   echoOut.connect(context.destination)
  }
  context.resume()
 }catch{}
}
function bell(){
 if(!context||mode!=='play'||muted||time-lastBell<9)return
 lastBell=time
 const start=context.currentTime
 for(let [frequency,weight,decay] of [[497,.042,2.1],[1009,.026,1.1],[1274,.013,1.8],[1494,.021,1.4],[2265,.012,.97]]){
  let osc=context.createOscillator(),gain=context.createGain()
  osc.frequency.value=frequency;gain.gain.value=0
  gain.gain.setValueAtTime(.00001,start)
  gain.gain.linearRampToValueAtTime(weight,start+.016)
  gain.gain.exponentialRampToValueAtTime(.00004,start+decay*1.65)
  osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+decay*1.65+.02)
 }
}
function sound(){
 radio.sync()
 $('sound').classList.toggle('muted',muted);$('sound').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');
 if(muted||mode!=='play'){engine.pause();hornClip.pause();ambience(false);return}
 engine.volume=engineGain;ambience(true);
 if(engine.paused)engine.play().catch(()=>{})
}
function thump(amount){
 if(muted||!context||context.state!=='running')return
 const at=context.currentTime
 for(let [hz,gain] of [[134,.35],[62,.24],[207,.1]]){
  const osc=context.createOscillator(),volume=context.createGain()
  osc.type=hz===207?'sawtooth':'triangle'
  osc.frequency.setValueAtTime(hz,at)
  osc.frequency.exponentialRampToValueAtTime(hz*.24,at+.22)
  volume.gain.setValueAtTime(gain*amount/10,at)
  volume.gain.exponentialRampToValueAtTime(.0001,at+.29)
  osc.connect(volume).connect(context.destination)
  osc.start(at);osc.stop(at+.31)
 }
}
function honk(){
 if(mode!=='play'||run.fall)return
 if(run.auto||run.news?.race||run.news?.landslide)return
 const scripted=run.news&&news.horn()
 const moves=run.horn(scripted)
 if(scripted)keys.storyHorn=true
 if(moves&&!run.auto&&!(run.manualPass&&approaching(run)?.hornAge===0))status('Moving left  ·  Check for oncoming traffic',2.2)
 if(muted)return;
 if(hornGain>0)radio.duck();hornClip.currentTime=0;hornClip.volume=hornGain;hornClip.play().catch(()=>{})}
function status(txt,length=2,hurt=false){
 $('hint').classList.toggle('hurt',hurt)
 $('hint').textContent=txt;showTill=time+length;$('hint').hidden=false;
}
function gear(){let v=run.v;return v<-.1?'R':v<.2?'N':'D'+Math.min(5,Math.ceil(v/4.7))}
function clock(seconds){
 const n=Math.max(0,Math.ceil(seconds-1e-6))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function advisory(){
 const r=run,s=r.s,{gaps,frail,bends,dir,road:{tunnel,roadKind}}=r.path,x=r.u
 if(r.fall||r.waiting)return ''
 if(r.auto)return ''
 if(r.news?.landslide||r.news?.race)return ""
 if(r.hazard){
  const h=r.hazard,left=h.s-s
  if(left> -12){
   const metres=left>6?' · '+Math.round(left)+' m':''
   if(loose(h)){
    const wait=!r.news&&h.kind==='block'&&r.fleet.some(c=>c.dir<0&&c.s>s-6&&c.s<h.s+38)
    const lane=h.kind==='block'?(wait?' · Let traffic clear':' · Pass right'):''
    const rule=' · ≤ '+slideLimit+' km/h'+(r.cup?' · 35 for reputation':'')
    if(h.hit&&r.d<.6&&h.kind==='block')return 'Reverse, then pass right'+rule
    return 'Landslide'+metres+rule+lane
   }
   const label=h.kind==='market'?'Market delivery':h.kind==='barricade'?'Star’s roadblock':'Road works'
   if(h.hit&&r.d<.6)return 'Blocked · Reverse, then pass right'
   const incoming=r.fleet.some(c=>c.dir<0&&c.s>s-7&&c.s<h.s+34)
   return label+metres+(incoming?' · Let traffic clear':' · Pass right')
  }
 }
 if(keys.space)return 'Handbrake'
 if(r.manualPass&&!r.singleLane&&r.started){
  const c=approaching(r)
  if(c){
   const asked=c.hornAge!=null&&c.hornAge<holdLimit
   const out=pullingOut(r)
   // Warn if the gap will close before the approaching driver can stop.
   // Acknowledgement is never permission to drive through a stopped car.
   const delay=Math.max(0,(c.delay??reaction)-(c.hornAge||0))
   const room=12+delay*(c.v+r.v)+c.v*(.5*c.v+Math.max(0,r.v))/(c.decel??7.8)
   if(out&&c.s-s<room)return 'Oncoming too close  ·  Move left'
   if(asked){
    if(c.hornAge<(c.delay??reaction))return 'Oncoming  ·  Horn sounded'
    if(c.v<.2)return out?'Oncoming stopped  ·  Merge back left':'Oncoming stopped  ·  Check the gap'
    return c.committed?'Oncoming braking  ·  Check the gap':'Lights flashed  ·  Still approaching'
   }
   if(out){
    if(r.ignoring||c.hornAge!=null)return 'Oncoming traffic  ·  Keep left'
    return touchDevice()?'Oncoming  ·  Tap Horn to ask for a stop':'Oncoming  ·  Press H to ask for a stop'
   }
  }
 }
 const risk=r.fleet.find(c=>c.dir<0&&c.s>s-4&&c.s<s+Math.max(47,r.v*3.6))
 if(risk&&r.d>-.53)return 'Oncoming traffic  ·  Keep left'
 const gap=gaps.find(([a,b])=>a-s<94&&s<b)
 if(gap)return 'Missing barrier on the '+(gap[2]<0?'left':'right')
 const weak=frail.find(([a,b])=>a-s<69&&s<b)
 if(weak)return 'Weak rail on the '+(weak[2]<0?'left':'right')+(r.errands?'  ·  Slow down':'')
 if(r.mud){
  const wash=r.mud.find(([a,b])=>s<b&&a-s<112)
  if(wash)return wash[0]>s?'Muddy road · '+Math.ceil(wash[0]-s)+' m':'Mud · Keep a steady throttle'
 }
 if(bends.some(c=>c-s>57&&c-s<130))return r.errands?'Hairpin ahead  ·  Slow down':'Hairpin ahead'
 if(tunnel(x,43)&&!tunnel(x))return 'Tunnel  ·  Automatic lights'
 if(r.rail)return 'Steer away from the roadside'
 if(!r.ignoring&&r.started&&r.fleet.some(c=>c.dir===1&&c.s-s>11&&c.s-s<60&&!c.yieldFor&&r.d<-.45))return touchDevice()?'Tap Horn to ask for room':'H  ·  Sound the horn to ask for room'
 return ''
}
function hud(){
 radio?.visual()
 let {s,v,auto,path:{night,sight,stamp:stampAt,towns,road:{tunnel,roadKind}},u}=run;
 $('stretch').textContent=run.errands&&innerWidth<=760?'To '+towns[run.stage+1]:sight(s)
 $('distance').textContent=(s/1000).toFixed(2)+' km'
 $('meta').textContent=stampAt(s)+'   ·   '+roadNames[run.ground]+'   ·   '+Math.ceil((END-s)/100)/10+' km left'
 $('fill').style.width=s/210+'%'
 if((night?[3530,14320,20641]:[1480,3972,14320,20641]).some(x=>abs(x-u)<28))bell()
 if(gravel&&context.state==='running'){
   gravel.gain.setTargetAtTime(muted?0:clamp(abs(v)/18)*surfaceInfo[run.ground][3],context.currentTime,.16)
   const wind=enabled&&run.mud&&!muted?airSpeed(v)*engineGain*(cam===1?.32:.51)*(radio.speaking()?.38:1):0
   breeze.gain.setTargetAtTime(wind,context.currentTime,.38)
   water.gain.setTargetAtTime(muted?0:.042*band(u,night?3700:9740,16480,1200)+.143*(night?band(u,14103,14117,58):band(u,15108,15125,58)),context.currentTime,.35)
 }
 if(echoOut&&context.state==='running')echoOut.gain.setTargetAtTime(tunnel(u)?.85:0,context.currentTime,.16)
 engine.volume=clamp(engineGain*(tunnel(u)?1.15:1)*(radio.speaking()?.42:1))
 const alert=showCaution($,run)
 const speed=abs(v)*3.6
 const above=alert?.over||loose(run.hazard)&&speed>(run.cup?35:slideLimit)
 $('velocity').textContent=above?Math.ceil(speed):Math.round(speed);$('gear').textContent=gear();
 $('take').hidden=!auto;document.body.classList.toggle('auto',auto)
 $('tip').hidden=auto||run.started
 $('tip').textContent=run.cup?(run.cup.rounds.length?'↑ Depart   ·   P Roadside pickup':'↑ Chase Star   ·   B Look back'):run.timed?'↑ Start clock   ·   Clean pass +2 s   ·   Impact −3 s':'↑ Accelerate   ·   ↓ Brake   ·   Space Handbrake'
 $('schedule').hidden=auto||!!run.cup
 errandHud($,run)
 raceHud($,run)
 $('condition').hidden=auto
 $('deadline').hidden=!run.timed
 $('clock').textContent=clock(run.clock)
 $('schedule').classList.toggle('urgent',run.timed&&run.clock<=30)
 const bearing=route(u).a+(night?Math.PI:0)+run.heading
 const tape=$('cardinals'),names=['N','NE','E','SE','S','SW','W','NW']
 if(!tape.firstChild)tape.innerHTML=Array.from({length:13},(_,i)=>'<b>'+names[(i+6)%8]+'</b>').join('')
 const sector=((bearing*4/Math.PI)%8+8)%8
 tape.style.transform='translate3d('+(-100*(sector+2.5)/13)+'%,0,0)'
 const centre=Math.round(sector)+2
 if(tape.dataset.active!=centre){
  tape.children[tape.dataset.active]?.classList.remove('lit')
  tape.children[centre].classList.add('lit')
  tape.dataset.active=centre
  $('headingTape').setAttribute('aria-label','Heading '+names[(centre-2)%8])
 }
 $('hush').hidden=!run.noise||!!run.cup
 if(run.noise)$('hush').textContent='Rep '+run.reputation
 $('nextName').textContent=towns[run.stage+1]
 const rem=Math.max(0,run.next-s)
 $('remaining').textContent=(rem>=1000?(rem/1000).toFixed(2)+' km':Math.ceil(rem)+' m')+' ahead'
 $('health').firstElementChild.style.width=run.hp+'%'
 $('health').firstElementChild.style.background=run.hp>55?'#94d8fd':run.hp>25?'var(--accent)':'#ff8a63'
 $('hp').textContent=run.hp+' HP'
 $('impact').style.opacity=run.shake*.83
 $('energy').textContent=Math.ceil(run.energy)+'%'
 $('stamina').classList.toggle('tired',run.energy<25)
 const text=advisory()
 const warning=run.hazard&&run.hazard.s-s> -10&&!run.fall
 if(showTill<=time||run.fall||warning&&(!run.hazard.hit||loose(run.hazard))||text.startsWith('Oncoming')&&run.shake<=0){
  $('hint').classList.toggle('hurt',text.startsWith('Oncoming too close')||Boolean(warning&&(loose(run.hazard)?abs(run.v)*3.6>slideLimit:run.hazard.kind==='barricade')))
  $('hint').hidden=!text;$('hint').textContent=text
 }
 news.hud(run)
 engine.playbackRate=clamp(.78+Math.abs(v)*.022+.21*Number(!!keys.up||auto)+.14*(Math.abs(v)%4.7)/4.7,.52,1.65)
}
function page(next){
 clearTouches();quality.reset();keys={};mode=next;document.body.dataset.page=next;showTill=0
 const r=run,{towns,stamp:stampAt,sight,inns,night}=r.path,done=next==='done',check=next==='checkpoint',pause=next==='pause'
 document.body.classList.toggle('tomorrow',!!r.news)
 document.body.classList.toggle('laterMorning',!!r.news&&r.news.book.morning>1)
 document.body.classList.toggle('errands',!!r.errands)
 document.body.classList.toggle('wars',!!r.cup)
 $('overlay').hidden=!['done','pause','checkpoint'].includes(mode)
 if(!$('overlay').hidden){
  const where=towns[r.stage],won=r.result==='arrived'
  log.update(r)
  $('settings').hidden=!pause
  if($('hornTip'))$('hornTip').hidden=!r.manualPass
  $('scenes').hidden=!!r.news||r.timed||!!r.cup||!!r.errands
  $('stats').hidden=pause||check
  $('service').hidden=!check
  $('retry').hidden=!pause||r.auto
  $('retry').textContent=r.news?'Retry this drive  ·  R':'Retry this leg  ·  R'
  $('tripTime').textContent=clock(r.elapsed)
  $('tripHealth').textContent=r.hp+' HP'
  $('tripPass').textContent=r.passes
  $('tripHits').textContent=r.hits
  $('stage').value=(night?returnStarts:stops).findLast(t=>t[0]<=r.s)[0]
  $('chapter').textContent=(r.errands?'Morning Errands':r.auto?'Watch the drive':r.timed?'Beat the Clock':night?'Sutlej morning · Kalpa to Shimla':'Scenic drive')+'  /  Leg '+(r.stage+1)+' of 7'
  let title='Paused',desc=sight(r.s)+' · '+stampAt(r.s)+' · '+(r.s/1000).toFixed(2)+' of 21 km'
  let action='Resume'
  if(pause&&r.timed)desc=towns[r.stage+1]+' in '+((r.next-r.s)/1000).toFixed(2)+' km · '+clock(r.clock)+' left · '+r.hp+' HP'
  if(check){
   const split=r.splits.at(-1)
   const [_,name,dish]=inns[r.stage]
   $('chapter').textContent=where+'  /  '+stampAt(r.s)
   title=name
   desc='Next stop · '+towns[r.stage+1]+(r.timed?'  ·  '+clock(r.clock)+' left':'')
   $('serveInfo').textContent=r.timed?'New leg '+clock(r.lastGrant)+'  +  '+clock(r.lastCarry)+' carried over':'Clock off  ·  Stop times count towards the journey'
   if(split)$('serveInfo').textContent+=' · Last leg '+clock(split.seconds)+' · '+split.impacts+' impacts'
   $('order').textContent=dish
   $('driver').textContent='Energy  '+Math.ceil(r.energy)+'%'
   $('busHp').textContent='Bus  '+r.hp+' HP'
   $('repair').querySelector('strong').textContent='10 s'
   $('both').querySelector('strong').textContent='18 s'
   $('repair').disabled=$('both').disabled=r.hp===100
   $('serviceHint').textContent=r.hp===100?'Your bus is in full health.':'Repairs restore the bus to 100 HP.'
   action='Continue  ↵'
  }
  if(done){
   title=({arrived:r.cup?.format==='trial'?'Kufri practice complete':night?'Welcome to Shimla':'Welcome to Kalpa',late:'Time’s up',broken:'Bus breakdown',toppled:'Bus overturned',fell:'Over the edge'})[r.result]
   const remaining=clock(r.clock)+' to spare'
   desc=won?((END-startAt)/1000).toFixed(2)+' km from your departure · '+(r.timed?remaining:stampAt(END)):
    ({late:'You ran out of time before '+towns[r.stage+1]+'. A clean pass earns 2 seconds.',broken:'The bus has no health left. Repair at a checkpoint to restore 100 HP.',toppled:'You crossed the landslide at '+Math.ceil(abs(r.fall?.v||0)*3.6)+' km/h. Slow to 45 km/h or less before the loose rocks.',fell:r.fall?.rail?'The rusty rail gave way. Brake before weak sections and leave a little space at the edge.':'The bus went through a gap in the barrier. Watch for the striped posts.'})[r.result]
   action=won?'Drive again':'Retry leg'
  }
  if(pause&&r.news){
   $('chapter').textContent=r.news.book.morning===1?'Kalpa to Shimla  /  Monday':'Tomorrow’s News  /  Morning '+r.news.book.morning
   desc=sight(r.s)+' · '+clockText(newsTime(r.s,r.news.ed))+' · Returning home restarts this drive from departure.'
  }
  $('title').textContent=title
  $('desc').textContent=desc+((done||pause)&&!r.auto&&!r.cup?'  ·  Driver reputation '+r.reputation+'/100':'')
  $('resume').textContent=action
  $('ticket').hidden=!r.cup
  receipt($,r,check,done,won)
  if(r.cup)raceSheet($,r,check,done,won)
  $('overlay').querySelector('.sheet').scrollTop=0
 }
 document.activeElement?.blur();radio.page(r);sound()
 if(mode==='play')hud()
 arrange(-1);stamp=performance.now();if(!raf&&mode==='play')raf=requestAnimationFrame(frame)
}
function departures(id,night){
 const path=night?homeward:outbound,node=$(id)
 node.replaceChildren()
 for(const [s,name] of night?returnStarts:stops)node.add(new Option(name+'  ·  '+path.stamp(s),s))
}
function tripUI(){
 const {night,km}=run.path
 departures('stage',night)
 $('watch').hidden=false
 $('move').style.gridColumn=''
 $('bar').querySelectorAll('i').forEach((marker,i)=>marker.style.left=km[i+1]/210+'%')
 $('view').setAttribute('aria-label','Three-dimensional drive from '+run.path.towns[0]+' to '+run.path.towns[7])
}
async function begin(auto=false,start=Number($('start').value),timed=false,night=false,errands=false,mystery=false){
 if(loading)return
 if(mystery)unlockChimes()
 night=!!night&&!timed
 const first=night&&!animate.ready(true)
 if(first){
  clearTimeout(fadeTimer);loading=true;keys={}
  $('loader').classList.remove('revealed');$('loader').style.pointerEvents='';$('loader').hidden=false
  $('loader').classList.add('midnight')
  progress('Opening the Sutlej road…',.14)
  try{
   await new Promise(r=>setTimeout(r,70))
   await animate.prepareNight()
  }catch(e){
   console.error(e);animate.choose(false);loading=false
   $('loader').hidden=true;$('loader').classList.remove('midnight')
   home();$(mystery?'news':errands?'errands':auto?'rideBack':'driveBack').click()
   $('routeDetail').textContent='Could not open the morning drive. '+e.message
   return
  }
 }
 animate.choose(night)
 if(mystery){
  news.init()
  if(first)revealHome()
  return
 }
 startAt=start;run=new Run(start,auto,timed,null,undefined,null,night,errands)
 tripUI();change(timed?1:0);page('play')
 if(first)revealHome()
}
function startCup(format){
 animate.choose(false);change(0);const cup=entry(format);startAt=cup.legs[0][0]
 run=new Run(startAt,false,false,null,undefined,cup);tripUI()
 page('play')
}
function home(){news?.off();if(newsBell){newsBell.close().catch(()=>{});newsBell=null}animate.choose(false);run=new Run();page('menu')}
function retry(){
 if(run.news)return news.retry()
 run=run.retry();radio.rewind(run);page(run.pending?'checkpoint':'play')
}
function order(choice){
 const before=run.elapsed
 if(!run.resolve(choice))return
 page('play')
 const spent=Math.round(run.elapsed-before)
 const summary=({skip:'Back on the road',repair:'Bus repaired',chai:'Chai break',meal:'Fully rested',both:'Bus repaired  ·  Fully rested'})[choice]
 status(summary+(spent?'  ·  '+spent+' s stop':''))
}
function toggle(){
 if(mode==='play')page('pause')
 else if(mode==='pause')page('play')
 else if(mode==='checkpoint')order('skip')
 else if(mode==='done'){
  if(run.result==='arrived'&&run.cup)startCup(run.cup.format)
  else if(run.result==='arrived')begin(run.auto,startAt,run.timed,run.path.night,!!run.errands)
  else retry()
 }
 else if(mode==='menu')$('race').click()
}
function take(){if(!run.auto||mode!=='play')return;run.take();keys={};hud();status('You’re driving  ·  Keep left',1.8)}
function mist(on){
 setForest(on);$('forestSwitch').checked=on
 if(mode==='play')status(on?'Forest weather on':'Forest weather off',1.3)
}
function change(n){
 cam=n%4;$('camera').selectedIndex=cam
 if(mode==='play'){status(labels[cam]);arrange(-1)}
}
function step(dt){
 time+=dt
 for(let q=dt;q>0;q-=1/90){
  if(keys.horn&&!keys.storyHorn&&run.manualPass){
   keys.heldFor+=Math.min(1/90,q)
   if(keys.heldFor>=1.25){keys.heldFor=0;run.horn()}
  }
  if(!run.news?.landslide)run.tick(keys,Math.min(1/90,q))
  if(run.news&&news.tick(run,Math.min(1/90,q),keys))return true
  if(!run.news?.landslide)radio.tick(run)
  for(let e of run.events){
   if(e.kind==='noise')status(e.warn?'Noise warning  ·  Drivers are ignoring you':e.loss?'Excessive horn  ·  −'+e.loss+' reputation':'Drivers are ignoring you',2.6,true)
   if(e.kind==='hit'){
    thump(e.hp)
    status((e.hp===10?'Collision':'Roadside impact')+'  ·  −'+e.hp+' HP'+(run.cup?'  ·  −'+(e.hp===10?5:2)+' rep':run.timed?'  ·  −3 s':''),2,true)
   }
   if(e.kind==='fall'||e.kind==='rollImpact')thump(10)
   if(e.kind==='jolt')thump(4)
   if(e.kind==='rough'){status('Rough ride  ·  −'+e.loss+' rep',2,true)}
   if(e.kind==='clear')status('Dispute settled  ·  ↑ Accelerate',2.3)
   if(e.kind==='boarded')status(e.n+' aboard  ·  +'+cash(e.n*extraFare)+'  ·  +'+(e.n*5)+' rep',2.6)
   if(e.kind==='missedGroup')status('Missed the pickup',1.7,true)
   if((e.kind==='rumble'||run.news&&e.kind==='slide')&&!muted&&context?.state==='running'){
    const base=context.currentTime
    if(e.kind==='rumble'){
     // The cliff sheds gravel first. The low impact follows the first slab.
     const n=Math.floor(context.sampleRate*3.45)
     const sound=context.createBuffer(1,n,context.sampleRate),wave=sound.getChannelData(0)
     let bass=0
     for(let i=0;i<n;i++){
      const t=i/context.sampleRate,noise=Math.random()*2-1
      bass=bass*.979+noise*.021
      const level=ease(0,.54,t)*ease(3.45,1.82,t)*(.55+.19*sin(11*t)+.18*sin(17*t))
      wave[i]=level*(bass*1.52+noise*.025)
     }
     const roll=context.createBufferSource();roll.buffer=sound;roll.connect(context.destination);roll.start(base)
    }
    for(let j=0;j<12;j++){
     const t=base+j*(e.kind==='rumble'?.219:.154),a=context.createOscillator(),g=context.createGain()
     a.type='triangle';a.frequency.setValueAtTime(90+25*Math.sin(j),t)
     a.frequency.exponentialRampToValueAtTime(28,t+.4)
     g.gain.setValueAtTime(e.kind==='rumble'?.055:.105,t);g.gain.exponentialRampToValueAtTime(.0001,t+.47)
     a.connect(g).connect(context.destination);a.start(t);a.stop(t+.5)
    }
   }
   if(e.kind==='debris')status((e.market?'Market lorry':e.barrier?'Roadblock':'Rock impact')+'  ·  −10 HP'+(run.cup?'  ·  −5 rep':run.timed?'  ·  −3 s':''),1.4,true)
   if(e.kind==='starArrived'&&!run.boarding){
    const n=share(run,false)
    status('Star arrived  ·  '+n+' still waiting',2.7)
   }
   if(e.kind==='pass')status('Clean pass'+(run.timed?'  ·  +2 s':''),1.7)
   if(e.kind==='checkpoint')log.record(run)
   if(e.kind==='checkpoint'&&run.auto)status(run.path.towns[run.stage]+'  ·  Checkpoint',2.8)
  }
  run.events.length=0
  if(run.result){if(run.result==='arrived')log.record(run);page('done');return true}
  if(run.pending){page('checkpoint');return true}
 }
 return false
}
function frame(now){
 raf=0;if(mode!=='play')return
 log.sample(now,showForest(),run.u)
 const dt=clamp((now-stamp)*.001,0,.12);stamp=Math.max(stamp,now);
 if(!setting&&quality.tick(dt))resize()
 if(step(dt))return;
 hud();arrange(dt);raf=requestAnimationFrame(frame)
}
function flush(){
 if(mode!=='play')return;
 const now=performance.now(),dt=clamp((now-stamp)*.001,0,.12);stamp=now;step(dt)
}
function release(k){if(keys[k])flush();keys[k]=false;if(k==='horn')keys.storyHorn=false}
function input(k){
 if(mode!=='play')return;
 if(k==='horn'){if(!keys.horn){keys.horn=true;keys.heldFor=0;honk()}return}
 flush();if(mode!=='play')return
 if(run.auto&&k!=='back')take()
 keys[k]=true
}
function wire(){
 radio=stereo($,()=>({
  muted,mode,
  pauseIfDriving(){if(mode==='play')page('pause')},
  resume(){if(mode==='pause')page('play')},
  listen(){muted=false;sound()}
 }))
 news=newsGame($,{
  toot(){if(!muted&&hornGain>0){hornClip.currentTime=0;hornClip.volume=hornGain;hornClip.play().catch(()=>{})}},
  honk,renderer:()=>renderer,audio:()=>newsBell,home,run:()=>run,focus:i=>{newsFocus=i},chime:()=>{unlockChimes();chimes()},silence:quietBell,muted:()=>muted,
  mute:()=>{muted=!muted;if(muted)quietBell();else unlockChimes();sound()},
  park(){
   run=new Run(0,false,false,null,22,null,true)
   run.fleet=[];run.slides=[];change(0);page('paper')
  },
  hold(){page('paper')},
  resume(keepThrottle=false){page('play');if(keepThrottle&&acceleratorHeld)keys.up=true},
  redraw(){if(mode==='paper')arrange(-1)},
  impact(){thump(10)},
  collapse(){run.v=run.vx=0;run.brake=true;run.shake=.7;keys={};clearTouches();thump(10)},
  start(j){
   startAt=j.start;run=new Run(startAt,false,false,null,j.ed.seed,null,true)
   run.news=j;run.slides=[];run.noise=j.noise||0;if(j.race)run.fleet=[]
   run.path={...homeward,stamp:s=>clockText(newsTime(s,j.ed))}
   tripUI();page('play')
  }
 })
 departures('start',false)
 departures('stage',false)
 for(let d of km.slice(1,-1)){
   let i=document.createElement('i');i.style.left=d/210+'%';$('bar').append(i)
 }
 $('move').onclick=()=>begin(false,+$('stage').value,false,run.path.night)
 $('watch').onclick=()=>begin(true,+$('stage').value,false,run.path.night)
 
 raceMenu($,startCup,radio)
 briefings($,begin,departures)

 $('motionSwitch').checked=enabled
 $('motionSwitch').onchange=e=>{
  enabled=e.target.checked
  try{localStorage.setItem('hr.speedEffect',enabled?'1':'0')}catch{}
 }
 $('forestSwitch').onchange=e=>mist(e.target.checked)
 for(const id of ['repair','meal','chai','both'])$(id).onclick=()=>order(id)
 $('retry').onclick=retry
 $('overlay').onclick=e=>{if(mode==='pause'&&e.target===$('overlay'))page('play')}
 $('pickup').onclick=()=>{if(mode==='play'&&accept(run)){keys.down=keys.space=false;$('pickup').blur()}}
 $('take').onclick=()=>{take();$('take').blur()};$('menu').onclick=home;$('resume').onclick=$('pause').onclick=toggle;
 $('cam').onclick=()=>change(cam+1);$('camera').onchange=e=>change(e.target.selectedIndex)
 $('quality').onchange=e=>{setting=e.target.selectedIndex;quality.value=1;quality.reset();resize()}
 $('engineLevel').oninput=e=>engineGain=Number(e.target.value)/100
 $('hornLevel').oninput=e=>hornGain=Number(e.target.value)/100
 $('sound').onclick=()=>{muted=!muted;sound()}
 aboutGame($,radio)
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
 document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>begin(run.auto,Number(b.dataset.pos),false,run.path.night))
 clearTouches=touchControls($,input,release,value=>{keys.analog=value})
 const map={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'space',KeyB:'back',KeyH:'horn'}
 window.addEventListener('keydown',e=>{
  if(loading||e.altKey||e.ctrlKey||e.metaKey||$('storyDisc').open||$('info').open||$('musicBox').open||$('dispatch').open||$('brief').open)return
  const k=e.code
  if(mode==='play'&&map[k]==='up')acceleratorHeld=true
  if(mode==='paper'){
   if($('newsDesk').classList.contains('news-prologue')&&['Space','Enter','KeyE'].includes(k))e.preventDefault()
   if(e.repeat)return
   if(news.handle(k)&&!['Tab','Space','Enter','ArrowDown','ArrowUp'].includes(k))e.preventDefault()
   return
  }
  if(run.news&&mode==='play'&&k==='KeyE'&&!e.repeat){e.preventDefault();news.use();return}
  if(run.news&&mode==='play'&&k==='KeyN'&&!e.repeat){e.preventDefault();news.notes();return}
  if(e.target===$('dial')&&k!=='Tab')$('dial').blur()
  if(['INPUT','SELECT'].includes(e.target.tagName)&&e.target!==$('dial')&&k!=='Escape')return;
  if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&['Enter','Space'].includes(k)&&!(mode==='play'&&k==='Space'))return;
  if(map[k]||['Enter','Escape','KeyC','KeyR','KeyM','KeyP'].includes(k))e.preventDefault();
  if(e.repeat)return
  if(k==='KeyV'&&mode==='menu'){$('wars').click();return}
  if(k==='KeyJ'){radio.open();return}
  if(radio.key(k)){e.preventDefault();return}
  if(k==='KeyP'&&mode==='play'&&run.cup){$('pickup').click();return}
  if(['play','menu'].includes(mode)){
   if(k==='KeyK'){radio.toggle();return}
   if(k==='BracketRight'||k==='BracketLeft'){radio.advance(k==='BracketRight'?1:-1);return}
  }
  if(k==='KeyM')$('sound').click()
  if(k==='KeyC'&&mode==='play')change(cam+1)
  if(k==='KeyR'&&['play','done','pause'].includes(mode)){retry();return}
  if(k==='KeyF'&&mode==='play')mist(!showForest())
  if(mode==='checkpoint'){
   const selected={KeyE:'repair',KeyT:'chai',KeyF:'meal',KeyB:'both'}[k]
   if(selected){order(selected);return}
  }
  if(k==='Enter'){if(mode==='play'&&run.auto)take();else toggle();return}
  if(k==='Escape'||k==='KeyP'){if(mode==='done')home();else if(['play','pause'].includes(mode))toggle();return}
  if(mode==='menu'&&map[k]==='up')$('race').click()
  if(map[k])input(map[k])
 })
 window.addEventListener('keyup',e=>{if(map[e.code]==='up')acceleratorHeld=false;release(map[e.code])})
 window.addEventListener('blur',()=>{
  acceleratorHeld=false;clearTouches();keys={}
  setTimeout(()=>{if(mode==='play'&&!document.hasFocus())page('pause')},0)
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')page('pause')})
 window.addEventListener('resize',resize)
}
let loading=true,fadeTimer
function progress(message,k){
 $('loadStatus').textContent=message
 $('loader').style.setProperty('--loaded',k)
}
function revealHome(){
 const el=$('loader')
 progress(el.classList.contains('midnight')?'Next stop · '+run.path.towns[run.stage+1]:'Ready to depart',1)
 el.classList.add('revealed')
 el.style.pointerEvents='none';loading=false
 fadeTimer=setTimeout(()=>{
  if(loading)return
  el.hidden=true;el.classList.remove('revealed','midnight');el.style.pointerEvents=''
 },540)
}
async function init(){
 progress('Plotting the first bends…',.12)
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 await Promise.allSettled([document.fonts.load('700 72px Title'),document.fonts.load('italic 700 72px Title'),document.fonts.load('700 86px Shop','सतलुज'),document.fonts.ready])
 renderer=new T.WebGLRenderer({canvas:view,alpha:false,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const a=renderer.getContext(),dbg=a.getExtension('WEBGL_debug_renderer_info')
 const small=innerWidth<850||matchMedia("(pointer: coarse)").matches||!!(dbg&&/swiftshader|llvmpipe/i.test(a.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))
 if(small)quality.value=.84;
 resize();
 hero=vehicle('bus',0,true);other=traffic(scene);
 scene.add(hero.group);progress('Drawing the mountain pass…',.26);animate=await world(scene,small,renderer,progress);
 engine=new Audio('data:audio/mpeg;base64,'+ASSETS.engine);
 engine.loop=true;engine.preservesPitch=false;
 hornClip=new Audio('data:audio/mpeg;base64,'+ASSETS.horn);
 loadOk=true;wire();page('menu');revealHome()
 if(__TEST__)window.pressQA={begin,run:()=>run,step,page,change,arrange,hud,mode:()=>mode}
 if(__TEST__)import('./film.mjs').then(m=>m.tests({startCup,begin,change,run:()=>run,step,page,render:(s,t,w,h,c,night=false)=>{
  animate.choose(night)
  mode='play';if(raf){cancelAnimationFrame(raf);raf=0};$('overlay').hidden=true;document.body.dataset.page='play';
  cam=c;time=t;run=new Run(s,true,false,null,42,null,night);run.v=13;run.roll=run.curve(s)*.7
  if(view.width!==w||view.height!==h){renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h}
  arrange(-1);hud();return view
 }}))
}
init().catch(e=>{$('loadStatus').textContent='Open this file in a browser with WebGL 2. '+e.message;console.error(e)})

import {stereo} from './stereo.mjs'
import {reveal,band,bridge,tunnel,openSide,km,towns,section,sight,stampAt,roadKind,surfaceInfo,roadNames,bends,caves,bridges,END} from './road.mjs'
import {traffic} from './traffic.mjs'
import * as T from 'three'
import {world} from './world.mjs'
import {Run,clamp,lerp,route,at,curvature,ease} from './drive.mjs'
import {vehicle} from './vehicle.mjs'
import {cockpit} from './cabin.mjs'
const $=id=>document.getElementById(id),{sin,cos,atan2,abs,PI}=Math
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.13,4300);
let renderer,hero,other,animate,run=new Run(),cam=0,mode='menu',keys={},time=0,stamp=0,raf=0,muted=false,setting=0,budget=1;
let radio,hornClip,engine,acc=0,showTill=0,loadOk=false,lag=0,reverse=0,offset=0,follow=0;
const labels=['Scenic chase','Driver’s seat','Valley view','Road view'];
const cab=$('cab'),view=$('view');
const pos=new T.Vector3(),target=new T.Vector3(),up=new T.Vector3(0,1,0);
const unit=(s,d,h)=>new T.Vector3().fromArray(at(s,d,h))
let feel=0,startAt=0;
const stops=[[0,'Shimla'],[796,'Hill school'],[1023,'First gravel'],[1414,'Roadside shrine'],[1810,'Kufri hairpins'],[2497,'Cricket ground'],[3000,'Kufri'],[3570,'Deodar forest'],[3900,'Forest temple'],[6000,'Narkanda'],[6164,'Apple orchards'],[6815,'First descent'],[8060,'Sutlej bends'],[9134,'River lookout'],[9870,'Rampur bazaar'],[10411,'Sutlej bridge'],[11876,'River road'],[12920,'Jeori'],[13685,'Cliff tunnel'],[14240,'Taranda Mata'],[14620,'Gravel works'],[15056,'Cascade'],[16000,'Karcham'],[16354,'Karcham bridge'],[17501,'Blue hour'],[18843,'Reckong Peo'],[19373,'Night climb'],[20563,'Kalpa village'],[20820,'Bus stand']]
let water,gravel,engineGain=.24,hornGain=.68,lastBell=-100

function arrange(dt){
 const home=mode==='menu',r=run,s=home?9167:r.s,d=home?-1.93:r.d,p=route(s);
 const lookBack=!!keys.back&&!home;
 let speed=Math.abs(r.v),fov=53,tilt=0,pitch=0,yaw=0
 const damp=dt<0?1:1-Math.exp(-dt*4.7)
 const rough=roadKind(s),rattle=clamp(speed/16)*surfaceInfo[rough][2]
 let crossing=openSide(s);
 for(let c of [...bends,10530,16470])if(abs(s-c)<32)crossing=lerp(openSide(c-38),openSide(c+38),ease(c-32,c+32,s))
 const close=Math.max(...caves.map(([a,b])=>band(s,a-8,b+31,35)))
 const overhead=Math.max(close,...bridges.map(([c,w])=>band(s,c-w/2-15,c+w/2+30,47)))
 const look=(u,h)=>{const w=unit(u,0,h);return w}
 follow=lerp(follow,clamp((route(s+32).a-p.a),-.61,.61),damp);
 offset=lerp(offset,d,damp)
 const back=clamp(r.v*.09,-.33,2.25);
 const speedLift=clamp(speed/23);
 const focus=reveal(s)
 const rise=(cam===0?((r.auto?.753:.2)*focus):cam===2?1:0)*(1-overhead);
 feel=lerp(feel,rise,dt<0?1:1-Math.exp(-dt*2.6))
 const roll=home?0:r.roll,bodySpin=home?0:Math.atan2(r.vx,Math.max(7,speed))*.61
 hero.move(s,d,bodySpin,home?false:r.brake,false,roll,home?0:r.pitch)
 hero.group.visible=home||(!lookBack&&cam!==1&&cam!==3)
 other.move(s,time)
 if(home){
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
  const span=16.85+back+feel*4.2+speedLift*.82
  const arm=lerp(clamp(offset*.76+crossing*.34-follow*2.2,-3.15,3.13),-crossing*3.64,feel);
  pos.copy(unit(s-span,arm,6.99+speedLift*.79+feel*32.7-close*2.41-overhead*.425))
  let subject=unit(s,d,2.09),ahead=unit(s+23,d*.35,1.5);
  let lead=atan2(ahead.x-pos.x,pos.z-ahead.z)-atan2(subject.x-pos.x,pos.z-subject.z);
  lead=atan2(sin(lead),cos(lead))
  target.copy(subject);
  yaw=clamp(lead*.61,-.17,.17)*(1-feel)+crossing*(.038+.365*feel);
  pitch=.125+speedLift*.014+feel*.215+r.pitch*.35;
  tilt=.21*roll+sin(s*.98)*rattle*.064;fov=54+speedLift*4.5+feel*9;
 }
 if(!home&&camera.aspect<1.2)fov+=clamp((1.2-camera.aspect)*24,0,23)
 if(!home){pos.y+=rattle*(sin(s*.69)+.62*sin(s*1.67));pitch+=rattle*.043*cos(s*1.091)}
 const dir=target.sub(pos);
 camera.position.copy(pos);camera.rotation.set(atan2(dir.y,Math.hypot(dir.x,dir.z))+pitch,-atan2(dir.x,-dir.z)-yaw,tilt,'YXZ')
 camera.fov=fov;camera.updateProjectionMatrix()
 document.body.classList.toggle('inside',cam===1&&!home&&!lookBack)
 if(cam===1&&!home&&!lookBack)cockpit(cab,cab.width,cab.height,r.steer,gear(),Math.round(speed*3.6),'KALPA  •  '+stampAt(s),time)
 animate(time,hero.group.position,p.a+bodySpin,s);
 renderer.render(scene,camera)
}
function resize(){
 const w=innerWidth,h=innerHeight;
 const ratio=setting===1?.69:setting===2?Math.min(devicePixelRatio,1.75):Math.min(1.35,devicePixelRatio)*budget;
 const cap=setting===2?3100000:1950000;
 renderer.setPixelRatio(Math.min(ratio,Math.sqrt(cap/w/h)));renderer.setSize(w,h,false);
 cab.width=w;cab.height=h;camera.aspect=w/h;
 if(loadOk)arrange(-1)
}
let context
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
   water=stream(1640);gravel=stream(545)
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
function honk(){if(muted||mode!=='play')return;if(hornGain>0)radio.duck();hornClip.currentTime=0;hornClip.volume=hornGain;hornClip.play().catch(()=>{})}
function status(txt,length=2){
 $('hint').textContent=txt;showTill=time+length;$('hint').hidden=false;
}
function gear(){let v=run.v;return v<-.1?'R':v<.2?'N':'D'+Math.min(5,Math.ceil(v/4.7))}
function hud(){
 let {s,v,auto}=run;
 $('stretch').textContent=sight(s)
 $('distance').textContent=(s/1000).toFixed(2)+' km'
 $('meta').textContent=stampAt(s)+'   ·   '+roadNames[roadKind(s)]+'   ·   '+Math.ceil((END-s)/100)/10+' km left'
 $('fill').style.width=s/210+'%'
 if([1480,3972,14320,20641].some(x=>abs(x-s)<28))bell()
 if(gravel&&context.state==='running'){
   gravel.gain.setTargetAtTime(muted?0:clamp(abs(v)/18)*surfaceInfo[roadKind(s)][3],context.currentTime,.16)
   water.gain.setTargetAtTime(muted?0:.042*band(s,9740,16480,1200)+.143*band(s,15108,15125,58),context.currentTime,.35)
 }
 engine.volume=clamp(engineGain*(tunnel(s)?1.41:1))
 $('velocity').textContent=Math.round(abs(v)*3.6);$('gear').textContent=gear();
 $('take').hidden=!auto;document.body.classList.toggle('auto',auto)
 $('tip').hidden=auto||s>startAt+4||v>1
 if(showTill<=time){
  const text=keys.space?'Handbrake':bends.some(c=>c-s>57&&c-s<130)?'Hairpin ahead  ·  Slow down':tunnel(s,43)&&!tunnel(s)?'Tunnel  ·  Automatic lights':roadKind(s+42)===2&&roadKind(s)!==2?'Gravel ahead  ·  Brake early':roadKind(s+42)===5&&roadKind(s)!==5?'Ruts ahead  ·  Slow down':run.pass<49&&run.d>-.6?'Keep left  ·  Oncoming vehicle':''
  $('hint').hidden=!text;$('hint').textContent=text
 }
 engine.playbackRate=clamp(.78+Math.abs(v)*.022+.21*Number(!!keys.up||auto)+.14*(Math.abs(v)%4.7)/4.7,.52,1.65)
}
function page(next){
 keys={};mode=next;document.body.dataset.page=next;showTill=0;
 const done=next==='done'
 $('overlay').hidden=!['done','pause'].includes(mode)
 if(!$('overlay').hidden){
  $('title').textContent=done?'Welcome to Kalpa':'Paused'
  $('desc').textContent=done?((END-startAt)/1000).toFixed(2)+' km from your departure · '+stampAt(END):sight(run.s)+' · '+stampAt(run.s)+' · '+(run.s/1000).toFixed(2)+' of 21 km'
  $('stage').value=stops.findLast(t=>t[0]<=run.s)[0]
  $('resume').textContent=done?'Drive again':'Resume'
 }
 document.activeElement?.blur();sound();stamp=performance.now();
 if(mode==='play')hud()
 arrange(-1);if(!raf&&mode==='play')raf=requestAnimationFrame(frame)
}
function begin(auto=false,start=Number($('start').value)){startAt=start;run=new Run(start,auto);page('play');stamp=performance.now()}
function toggle(){if(mode==='play')page('pause');else if(mode==='pause')page('play');else if(mode==='done')begin(false,startAt);else if(mode==='menu')begin(false)}
function take(){run.auto=false;keys={};hud();status('You’re driving',1.2)}
function change(n){
 cam=n%4;$('camera').selectedIndex=cam
 if(mode==='play'){status(labels[cam]);arrange(-1)}
}
function step(dt){
 time+=dt;run.pass=other.positions(run.s,time);
 for(let q=dt;q>0;q-=1/90)if(run.tick(keys,Math.min(1/90,q))){page('done');return true}
 return false
}
function frame(now){
 raf=0;if(mode!=='play')return
 const dt=clamp((now-stamp)*.001,0,.12);stamp=Math.max(stamp,now);
 if(!setting){
  if(dt>.045)lag++;else lag=Math.max(-80,lag-1)
  if(lag>8&&budget>.59){budget=Math.max(.59,budget*.83);lag=0;resize()}
  if(lag<-75&&budget<1&&dt<.021){budget=Math.min(1,budget+.045);lag=0;resize()}
 }
 if(step(dt))return;
 hud();arrange(dt);raf=requestAnimationFrame(frame)
}
function flush(){
 if(mode!=='play')return;
 const now=performance.now(),dt=clamp((now-stamp)*.001,0,.12);stamp=now;step(dt)
}
function release(k){if(keys[k])flush();keys[k]=false}
function input(k){
 if(mode!=='play')return;
 if(k==='horn'){honk();return}
 flush();if(run.auto&&k!=='back')take()
 keys[k]=true
}
function wire(){
 radio=stereo($,()=>mode==='play'&&!muted)
 for(let [dist,label] of stops){
  for(let el of ['start','stage']){
   let opt=new Option(label+'  ·  '+stampAt(dist),dist)
   $(el).add(opt)
  }
 }
 for(let d of km.slice(1,-1)){
   let i=document.createElement('i');i.style.left=d/210+'%';$('bar').append(i)
 }
 $('move').onclick=()=>begin(false,+$('stage').value)
 $('watch').onclick=()=>begin(true,+$('stage').value)
 
 $('drive').onclick=()=>begin();$('ride').onclick=()=>begin(true)
 $('take').onclick=()=>{take();$('take').blur()};$('menu').onclick=()=>{run=new Run();page('menu')};$('resume').onclick=$('pause').onclick=toggle;
 $('cam').onclick=()=>change(cam+1);$('camera').onchange=e=>change(e.target.selectedIndex)
 $('quality').onchange=e=>{setting=e.target.selectedIndex;budget=1;lag=0;resize()}
 $('engineLevel').oninput=e=>engineGain=Number(e.target.value)/100
 $('hornLevel').oninput=e=>hornGain=Number(e.target.value)/100
 $('sound').onclick=()=>{muted=!muted;sound()}
 $('about').onclick=()=>$('info').showModal();$('close').onclick=()=>$('info').close()
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
 document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>begin(run.auto,Number(b.dataset.pos)))
 document.querySelectorAll('[data-input]').forEach(b=>{
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input(b.dataset.input)}
  b.onlostpointercapture=b.onpointercancel=()=>{release(b.dataset.input)}
 })
 const map={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'space',KeyB:'back',KeyH:'horn'}
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||$('info').open||$('musicBox').open)return
  const k=e.code;
  if(['INPUT','SELECT'].includes(e.target.tagName)&&k!=='Escape')return;
  if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&['Enter','Space'].includes(k))return;
  if(map[k]||['Enter','Escape','KeyC','KeyR','KeyM','KeyP'].includes(k))e.preventDefault();
  if(e.repeat)return
  if(k==='KeyM')$('sound').click()
  if(k==='KeyC'&&mode==='play')change(cam+1)
  if(k==='KeyR'&&mode!=='menu')begin(false,startAt)
  if(k==='Enter'){if(mode==='play'&&run.auto)take();else toggle();return}
  if(k==='Escape'||k==='KeyP'){if(mode!=='menu')mode==='done'?page('menu'):toggle();return}
  if(mode==='menu'&&map[k]==='up')begin()
  if(map[k])input(map[k])
 })
 window.addEventListener('keyup',e=>{release(map[e.code])})
 window.addEventListener('blur',()=>{keys={};if(mode==='play')page('pause')})
 window.addEventListener('resize',resize)
}
async function init(){
 await Promise.allSettled([document.fonts.load('700 72px Title'),document.fonts.load('italic 700 72px Title'),document.fonts.load('700 86px Shop','सतलुज'),document.fonts.ready])
 renderer=new T.WebGLRenderer({canvas:view,alpha:false,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const a=renderer.getContext(),dbg=a.getExtension('WEBGL_debug_renderer_info')
 const small=innerWidth<850||!!(dbg&&/swiftshader|llvmpipe/i.test(a.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))
 if(small)budget=.84;
 resize();
 hero=vehicle('bus',0,true);other=traffic(scene);
 scene.add(hero.group);animate=await world(scene,small,renderer);
 engine=new Audio('data:audio/mpeg;base64,'+ASSETS.engine);
 engine.loop=true;engine.preservesPitch=false;
 hornClip=new Audio('data:audio/mpeg;base64,'+ASSETS.horn);
 loadOk=true;wire();page('menu');$('loader').hidden=true
 if(__TEST__)import('./film.mjs').then(m=>m.tests({begin,change,render:(s,t,w,h,c)=>{
  mode='play';if(raf){cancelAnimationFrame(raf);raf=0};$('overlay').hidden=true;document.body.dataset.page='play';
  cam=c;time=t;run=new Run(s,true);run.v=13;run.roll=curvature(s)*.7
  if(view.width!==w||view.height!==h){renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h}
  arrange(-1);hud();return view
 }}))
}
init().catch(e=>{$('loadStatus').textContent='Open this file in a desktop browser with WebGL 2. '+e.message;console.error(e)})

// GHAT III • main
window.GHAT.main = (()=>{
"use strict";
const T=GHAT.THREE;
const {route,at,Drive,END,gates,clamp,lerp,LEG,stops,stages,drops,weak,dhabas}=GHAT.drive;
const {vehicle}=GHAT.vehicle;
const {terrain}=GHAT.world;
const {Sound,tracks,horns}=GHAT.audio;
const {playlistId,embeddable,videoDock}=GHAT.youtube;
const {cockpit}=GHAT.cabin;
const $=s=>document.getElementById(s),txt=(id,v)=>{let el=$(id);if(el.textContent!==String(v))el.textContent=v};
const stereo=new Sound();
let ready=true,page='home',sim,hero,cars=[],cam=0,timed=true,keys={},view,scene,camera,world;
let W=0,H=0,aspect=1,dpr=1,scale=1,slow=0,frames=0,stamp=0,lastRender=0,simTime=0,notifyUntil=0,toastTimer,verySlow=0,anim=0;
const p=new T.Vector3(),q=new T.Vector3(),look=new T.Vector3();
const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0');
function notice(str,t=1.6){
 if(page!=='run'){clearTimeout(toastTimer);txt('toast',str);$('toast').style.opacity=1;toastTimer=setTimeout(()=>$('toast').style.opacity=0,t*1000);return}
 txt('notice',str);$('notice').style.opacity=1;notifyUntil=simTime+t
}
const mixer=$('player'),garage=$('garage');
let returnTo='home',browseLocal=false,selected=0,usedRetry=false,dock;
let garageRequest=0;
const focusGame=()=>{try{$('game').focus({preventScroll:true})}catch{}};
const updateRoute=()=>{
 const stage=page==='home'?selected:sim.stage;
 [...$('itinerary').children].forEach((el,i)=>el.className=i===stage?'here':i<stage?'passed':'')
};
function updateAudio(){
 $('music').querySelector('span').textContent=stereo.title;
 $('music').classList.toggle('on',!stereo.off&&!stereo.mute&&stereo.live);
 $('music').disabled=stereo.external;
 $('sound').classList.toggle('off',stereo.mute);$('sound').setAttribute('aria-label',stereo.mute?'Enable game audio':'Mute game audio');
 stereo.balance();
 txt('hornTitle',horns[stereo.horn]);
 if(garage.open)renderHorns();
 if(!mixer.open)return;
 txt('source',stereo.local?'MY PLAYLIST':'BUS RADIO');txt('nowSong',stereo.entries[stereo.index]);txt('toggleSong',stereo.off?'▶':'Ⅱ');
 txt('outVol',Math.round(stereo.volume*100)+'%');
 $('mine').disabled=!stereo.custom.length;
 $('mine').setAttribute('aria-pressed',browseLocal);$('built').setAttribute('aria-pressed',!browseLocal);
 [...$('songList').children].forEach((b,i)=>b.classList.toggle('on',stereo.local===browseLocal&&i===stereo.index&&!stereo.off))
}
stereo.onChange=updateAudio;
stereo.warn=s=>garage.open?txt('hornFeedback',s):mixer.open?txt('feedback',s):notice(s,3);
function renderHorns(){
 const captions=['Indian sleeper bus · full melodic call','Kerala terminal · sustained blast','Three pulses · layered air horns','Kerala terminal · quick honk','Your clip · this session'];
 $('horns').replaceChildren(...horns.map((name,i)=>{
  const b=document.createElement('button');b.setAttribute('aria-pressed',i===stereo.horn);
  const icon=document.createElement('span'),t=document.createElement('span'),title=document.createElement('strong'),sub=document.createElement('small');
  icon.textContent='▶';title.textContent=name;sub.textContent=captions[i];t.append(title,sub);b.append(icon,t);
  b.onclick=()=>{
   if(page!=='home'||!garage.open)return;
   ++garageRequest;stereo.wake();stereo.horn=i;stereo.blast();updateAudio();
   $('horns').children[i].focus({preventScroll:true});txt('hornFeedback','')
  };
  return b
 }))
}
function browse(local){
 browseLocal=!!local;
 const titles=browseLocal?stereo.custom.map(t=>t.name.replace(/\.[A-Za-z0-9]+$/,'')):tracks;
 $('songList').replaceChildren(...titles.map((name,i)=>{
  const b=document.createElement('button');let n=document.createElement('b'),label=document.createElement('span');
  n.textContent=String(i+1).padStart(2,'0');label.textContent=name;b.append(n,label);
  b.onclick=()=>{txt('feedback','');stereo.choose(i,browseLocal)};return b
 }));
 $('songList').scrollTop=0;updateAudio()
}
function openPopup(el){
 $('shade').hidden=false;
 for(const e of $('game').children)if(e!==el&&e!==$('shade'))e.inert=true;
 el.show()
}
function closePopup(el){
 el.close();$('shade').hidden=true;
 for(const e of $('game').children)e.inert=false;
 focusGame()
}
function openPlayer(){
 if(mixer.open||garage.open||!['run','home','pause'].includes(page)||sim.fall)return;
 returnTo=page;stereo.wake();keys={};
 if(page==='run'){page='mix';stereo.stopCar()}
 openPopup(mixer);txt('feedback','');txt('ytFeedback','');stereo.setLive(true);browse(stereo.local);playlistPreview()
}
function closePlayer(){
 if(!mixer.open)return;
 closePopup(mixer);keys={};
 page=returnTo;stamp=lastRender=performance.now();stereo.setLive(page==='run'||page==='home');updateAudio();
 if(page==='run'&&!anim)anim=requestAnimationFrame(frame)
}
function closeGarage(){
 ++garageRequest;closePopup(garage);
 try{if(stereo.horn<4)localStorage.setItem('ghat03-horn',String(stereo.horn))}catch{}
}
function playlistPreview(){
 let id=playlistId($('ytInput').value);
 $('ytLink').hidden=!id;
 if(id)$('ytLink').href='https://www.youtube.com/playlist?list='+id;
 txt('ytHint',location.protocol==='file:'?'Use Open on YouTube here. In-game playback needs GitHub Pages or localhost.':!embeddable()?'Widen your window for the player or use Open on YouTube.':'Loading connects to YouTube. Choose a playlist that allows embedding.');
 txt('ytFeedback','');return id
}
function loadPlaylist(){
 const id=playlistPreview();
 if(!id){txt('ytFeedback','Paste a YouTube playlist URL containing list= or a playlist ID.');return}
 if(!embeddable()){txt('ytFeedback','Use the Open on YouTube link above.');return}
 closePlayer();
 if(page==='run')pause();
 dock.load(id);updateRoute()
}
function installPlayer(){
 try{const n=Number(localStorage.getItem('ghat03-horn'));if(Number.isInteger(n)&&n>=0&&n<4)stereo.horn=n}catch{}
 $('itinerary').replaceChildren(...stops.map(name=>{const el=document.createElement('div');el.textContent=name;return el}));updateRoute();
 dock=videoDock($,stereo,size,(resume)=>{
  if(mixer.open)closePlayer();if(garage.open)closeGarage();
  focusGame();if(resume&&page==='pause')pause()
 });
 $('ytInput').oninput=playlistPreview;$('ytLoad').onclick=loadPlaylist;
 $('ytInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();loadPlaylist()}};
 $('library').onclick=openPlayer;$('closeMix').onclick=closePlayer;
 $('shade').onclick=()=>garage.open?closeGarage():closePlayer();
 $('garageButton').onclick=()=>{
  if(page!=='home')return;stereo.wake();txt('hornFeedback','');renderHorns();openPopup(garage)
 };
 $('saveHorn').onclick=$('closeGarage').onclick=closeGarage;
 $('built').onclick=()=>browse(false);$('mine').onclick=()=>browse(true);
 $('toggleSong').onclick=()=>{dock.close();stereo.off=!stereo.off;stereo.play();updateAudio()};
 $('nextSong').onclick=()=>{stereo.choose((stereo.index+1)%stereo.entries.length);browse(stereo.local)};
 $('volume').oninput=()=>{stereo.volume=Number($('volume').value)/100;updateAudio()};
 for(let [b,k] of [['addSong','songs'],['addFolder','folders'],['customHorn','hornFile']]){
  $(b).onclick=()=>$(k).click();
  $(k).onchange=async e=>{
   let files=e.target.files;if(!files.length)return;txt('feedback','');txt('hornFeedback','');
   if(k==='hornFile'){
    const version=++garageRequest;
    await stereo.importHorn(files[0],()=>version===garageRequest&&garage.open&&page==='home')
   }else {stereo.import(files);browse(stereo.local)}
   e.target.value=''
  }
 }
}
function playRadio(){
 if(stereo.external){notice('Use the YouTube player',1);return}
 stereo.wake();
 if(page==='home'&&!stereo.live&&!stereo.off)stereo.setLive(true);
 else{stereo.next();if(page==='home')stereo.setLive(true)}
 updateAudio();notice(stereo.title,1)
}
function mute(){stereo.wake();stereo.mute=!stereo.mute;updateAudio();notice(stereo.mute?'Game audio muted':'Game audio on',1)}
function chooseStart(n){
 selected=(n+7)%7;updateRoute();
 [...$('places').children].forEach((el,i)=>{if(i<7)el.setAttribute('aria-pressed',i===selected);el.classList.toggle('skipped',i<selected)});
 txt('legname',stops[selected]+'  ·  '+stages[selected]+'  ·  '+((END-selected*LEG)/1000).toFixed(1)+' km');
 txt('brief',timed?'Race the clock from '+stops[selected]+' to Kalpa. Honk to pass, and watch the valley edge.':'Follow the road to Kalpa at your own pace. Watch for gaps in the guardrail.');
 if(page==='home'&&world&&!anim)anim=requestAnimationFrame(frame)
}
function setupRoute(){
 for(const [i,stop] of stops.entries()){
  const el=document.createElement(i===7?'span':'button');el.textContent=stop;
  if(i<7)el.onclick=()=>{el.blur();chooseStart(i)};
  $('places').appendChild(el)
 }
 $('prev').onclick=()=>{$('prev').blur();chooseStart(selected-1)};
 $('nextStage').onclick=()=>{$('nextStage').blur();chooseStart(selected+1)};
 chooseStart(0)
}
function service(){
 setPage('service');txt('servicePlace',stops[sim.stage]+'   /   Checkpoint '+sim.stage+' of 6');
 txt('serviceHeadline',sim.health<=20?'Critical damage':'Repair the bus?');
 txt('serviceHealth',sim.health+'%');$('serviceFill').style.width=sim.health+'%';
 txt('serviceText','Restore full health for 10 seconds '+(timed?'off the clock.':'added to your drive time.')+' The clock is paused while you decide.');
 focusGame()
}
function repair(accept){
 if(page!=='service'||!sim.resolveRepair(accept))return;
 stereo.wake();setPage('run');focusGame();notice(accept?'Repaired  ·  100%  ·  10 s':'Continuing  ·  '+sim.health+'% health',2)
}
function tea(){
 if(page!=='run'||sim.fall)return;
 if(!sim.park()){
  const stop=dhabas.find(x=>x!==sim.justLeft&&x.s>=sim.s-23);
  notice(!stop?'No more dhaba stops':!sim.stop?'Dhaba in '+Math.ceil(stop.s-sim.s)+' m':sim.d>=0?'Keep left for the dhaba':'Brake to 15 km/h',1.6);return
 }
 txt('teaName',sim.parked.name);txt('teaMenu',sim.parked.menu+'   ·   '+(sim.parked.s/1000).toFixed(1)+' km from Shimla');
 setPage('tea');focusGame();stereo.fx('hiss');stereo.setLive(true)
}
function depart(){
 if(page!=='tea'||!sim.depart())return;
 ready=true;setPage('run');focusGame();notice('Check traffic and merge right',2.6)
}
function event(type,value){
 if(type==='horn'){
  stereo.blast();notice(value?'Traffic yielding':horns[stereo.horn],1.32)
 }else if(type==='otherHorn')stereo.blast(value);
 else if(type==='pass'){stereo.fx('pass');notice((sim.combo>1?'Pass ×'+sim.combo:'Overtake')+(timed?'   +'+value+' s':''))}
 else if(type==='gate'){updateRoute();stereo.fx('gate');if(sim.repairPending){service();return}notice(gates[value-1].name+'   ·   Checkpoint saved',2.3)}
 else if(type==='bump'){stereo.fx('bump')}
 else if(type==='break'){stereo.fx('hit');notice('Barrier collapsed',1.4)}
 else if(type==='fall'){stereo.setLive(false);stereo.fx('hit');$('notice').style.opacity=0;document.body.classList.add('falling')}
 else if(type==='rail'){stereo.fx('rail');notice('Guardrail scrape',.85)}
 else if(type==='hit'){stereo.fx('hit');notice('Collision  ·  −'+value+' HP'+(timed?'  ·  −3 s':''),1.65)}
 else if(type==='end'){if(!sim.fall&&sim.done!=='broken')stereo.fx(value?'gate':'hit');setPage('end')}
}
function setPage(next){
 const changeSize=scale!==1&&(['home','tea'].includes(page)||['home','tea'].includes(next));
 page=next;document.body.dataset.page=page;updateRoute();keys={};lastRender=stamp=performance.now();
 if(changeSize)size();
 stereo.setLive(page==='run');updateAudio();
 document.body.classList.toggle('cockpit',cam===1);
 if(page==='end'||page==='pause'){
  let done=page==='end',win=sim.done==='arrived';
  txt('mode',(timed?'Express':'Free drive')+'   /   '+stops[selected]+' → Kalpa');txt('title',!done?'Paused':win?'Kalpa reached':sim.done==='broken'?'Bus breakdown':sim.fall?'Over the edge':'Out of time');
  txt('result',(!done?gates[sim.stage].name+' ahead.  ':'')+(Math.max(0,sim.s-selected*LEG)/1000).toFixed(2)+' km in '+format(sim.elapsed)+'  ·  '+sim.passes+' passes  ·  '+sim.hits+' collisions  ·  '+sim.health+'% health  ·  '+sim.teaStops+' chai stops');
  txt('resume',done?(win?'Drive again':'Retry from '+stops[sim.point.stage]):'Resume');$('retry').hidden=done;
  txt('note','Keep left. Tap H within 78 m to ask drivers to pull left. '+(timed?'Clean passes earn time. ':'')+'Hold ↓ after stopping to reverse.');
  if(done&&!win)txt('note',sim.fall?'You went off the valley side. Press Enter to retry this leg or R to restart the run.':'Press Enter to retry this leg. Clean passes add time and collisions cost three seconds.');
  if(sim.done==='broken')txt('note','The bus is out of service. Retry this leg or restart the run. A repair at a checkpoint costs 10 seconds.');
  if(!done)txt('note','H asks traffic to yield. Slow to 15 km/h on the left and press E at a dhaba. Vehicle hits cost 20% health, hard rail hits 10%. Repair at checkpoints for 10 seconds.');
  if(done&&win&&timed&&!usedRetry){
   try{
    const best=Number(localStorage.getItem('ghat03-'+selected))||Infinity;
    if(sim.elapsed<best)localStorage.setItem('ghat03-'+selected,sim.elapsed);
    txt('mode',sim.elapsed<best?'New personal best':'Best time  '+format(best))
   }catch{}
  }
 }
 if(anim===0)anim=requestAnimationFrame(frame)
}
function reset(origin=0,checkpoint=null){document.body.classList.remove('falling');$('flash').style.opacity=0;ready=true;stereo.lastReadyHorn=-10;sim=new Drive(timed,event,origin,checkpoint);notifyUntil=0;$('notice').style.opacity=0;$('toast').style.opacity=0;simTime=0}
function start(){focusGame();stereo.wake();reset(selected);usedRetry=false;setPage('run');notice(stops[selected]+'  →  '+stops[selected+1],1.7)}
function retry(){
 if(page==='home'||sim.done==='arrived')return;
 stereo.wake();reset(sim.point.stage,sim.point);usedRetry=true;if(sim.repairPending){service();return}setPage('run');notice(stops[sim.stage]+'  •  Retry',1.4)
}
function resumeButton(){if(page==='end'){if(sim.done==='arrived')start();else retry()}else pause()}
function home(){reset();setPage('home')}
function pause(){if(page==='run'&&sim.fall)return;if(page==='run')setPage('pause');else if(page==='pause'){stereo.wake();setPage('run')}}
function selectMode(v){
 timed=v;$('express').setAttribute('aria-pressed',v);$('free').setAttribute('aria-pressed',!v);
 chooseStart(selected)
}
function cameraMode(){
 cam=(cam+1)%3;document.body.classList.toggle('cockpit',cam===1);
 notice(['Chase camera','Driver’s seat','Roof camera'][cam],1)
}
// Capture taps between animation frames on slower displays.
function advanceTo(now){
 if(page!=='run'||now<=stamp)return;
 const dt=clamp((now-stamp)/1000,0,.35);stamp=now;simTime+=dt;
 let rest=ready?0:dt;
 while(rest>0&&page==='run'){const h=Math.min(rest,1/80);sim.update(h,keys);rest-=h}
}
function release(key){if(key&&keys[key]){advanceTo(performance.now());keys[key]=false}}
function handle(key){
 advanceTo(performance.now());
 if(page==='run'&&sim.fall&&key!=='reset'&&key!=='retry'&&key!=='mute')return;
 if(page==='service'){if(key==='fix'||key==='enter')repair(key==='fix');return}
 if(page==='tea'){if(['tea','escape','enter'].includes(key))depart();return}
 if(key==='tea'&&page==='run'){tea();return}
 if(key==='playlist'){openPlayer();return}
 if(key==='retry'){retry();return}
 if(page==='home'&&(key==='left'||key==='right')){chooseStart(selected+(key==='left'?-1:1));return}
 if(key==='escape'){if(page==='run')pause();else if(page!=='home')home();return}
 if(key==='music')playRadio();
 else if(key==='mute')mute();
 else if(key==='horn'){stereo.wake();if(page==='run'){if(ready&&simTime-stereo.lastReadyHorn<.56)return;stereo.lastReadyHorn=simTime;if(ready)sim.hornTime=-10;sim.horn()}else if(page==='home'){stereo.blast();notice(horns[stereo.horn])}}
 else if(key==='cam'){cameraMode();if(page==='home')notice(['Chase camera','Driver’s seat','Roof camera'][cam])}
 else if(key==='pause')pause();
 else if(key==='reset'&&page!=='home')start();
 else if(key==='mode'&&page==='home')selectMode(!timed);
 else if(key==='enter'){if(page==='home')start();else if(page==='end'||page==='pause')resumeButton()}
 else {
  if(key==='up'&&page==='home')start();
  if(page==='run'){if(key==='up'||key==='down')ready=false;keys[key]=true;if(key==='space')stereo.fx('hiss')}
 }
}
function keyboard(){
 const map={KeyO:'playlist',KeyK:'retry',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyC:'cam',KeyB:'rear',KeyM:'music',KeyV:'mute',KeyT:'mode',KeyP:'pause',Escape:'escape',KeyR:'reset',Enter:'enter',Space:'space',KeyH:'horn',KeyE:'tea',KeyF:'fix'};
 document.addEventListener('keydown',e=>{
  const k=map[e.code];
  if(e.altKey||e.metaKey||e.ctrlKey||!k)return;
  if(garage.open||mixer.open){
   if(k==='escape'){e.preventDefault();garage.open?closeGarage():closePlayer();return}
   if(e.target.tagName==='INPUT')return;
   if(k==='playlist'&&mixer.open){e.preventDefault();if(!e.repeat)closePlayer()}
   if(k==='horn'&&garage.open){e.preventDefault();if(!e.repeat)stereo.blast()}
   if(k==='enter'&&garage.open&&e.target.tagName!=='BUTTON'){e.preventDefault();closeGarage()}
   return
  }
  if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&(k==='enter'||k==='space'))return;
  e.preventDefault();if(!e.repeat)handle(k)
 });
 document.addEventListener('keyup',e=>{let k=map[e.code];release(k)});
 document.querySelectorAll('[data-key]').forEach(btn=>{
  btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);btn.classList.add('held');handle(btn.dataset.key)};
  btn.onlostpointercapture=btn.onpointercancel=()=>{release(btn.dataset.key);btn.classList.remove('held')}
 });
 const blur=()=>{keys={};if(mixer.open)return;if(page==='run'&&!sim.fall)pause();else if(page==='home'){stereo.setLive(false);updateAudio()}};
 window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
 for(let [k,v] of Object.entries({fix:()=>repair(true),continue:()=>repair(false),teaCall:tea,depart,music:playRadio,sound:mute,pause,start,back:home,resume:resumeButton,retry,free:()=>selectMode(false),express:()=>selectMode(true)})){
  $(k).onclick=()=>{$(k).blur();v()}
 }
}
function size(){
 if(stereo.external&&!embeddable()){dock.close();notice('YouTube disconnected. Widen the window to reconnect.',3);return}
 if(mixer.open)playlistPreview();
 W=$('game').clientWidth;H=$('game').clientHeight;aspect=W/H;
 const applied=page==='home'||page==='tea'?1:scale;
 dpr=Math.min(1.55,window.devicePixelRatio,Math.sqrt(2200000/W/H))*applied;
 $('view').style.filter=applied<.65?'none':'';
 view.setPixelRatio(dpr);view.setSize(W,H,false);camera.aspect=aspect;
 $('cab').width=W;$('cab').height=H;
 if(!anim)anim=requestAnimationFrame(frame)
}
function sceneView(){
 const home=page==='home',driver=cam===1&&!home&&!sim.parked,roof=cam===2&&!home&&!sim.parked,rear=!!keys.rear&&!home;
 let s=sim.s,d=sim.d,r=route(s),v=sim.v;
 hero.move(s,d,sim.yaw,sim.braking,false,sim.roll,sim.pitch);
 hero.group.visible=home||!driver&&!roof&&!rear;
 for(let i=0;i<cars.length;i++){
  let c=sim.vehicles[i],model=cars[i],gap=c.s-s;
  model.group.visible=gap<(rear?18:scale<.65?155:241)&&gap>(rear?-170:-16);
  if(model.group.visible)model.move(c.s,c.d,(c.dir<0?Math.PI:0)+Math.atan2(c.rot||0,Math.max(7,c.v))*c.dir,c.brake,c.yieldFor>0&&c.blink%.6<.33)
 }
 const heading=r.a+sim.yaw;
 let pitch,yaw,fov;
 if(sim.fall){
  const {age:t,v:velocity,x,yaw:spin}=sim.fall;
  const a=Math.max(0,t-.21),slide=t*Math.max(4,-x)+.4*t*t;
  const z=velocity*.79*t,base=at(s,d,0),ca=Math.cos(r.a),sa=Math.sin(r.a);
  hero.group.visible=true;
  hero.group.position.set(base[0]+sa*z-ca*slide,base[1]-4.9*a*a+.08,base[2]-ca*z-sa*slide);
  hero.group.rotation.set(-Math.min(1.1,a*.48),-r.a-spin+t*.31,Math.min(4.1,t*1.26+a*a*.34),'YXZ');
  let offset=14+7*Math.min(1,t*1.3);
  p.set(base[0]+sa*(z-14)-ca*offset,base[1]+6-a*a*2.45,base[2]-ca*(z-14)-sa*offset);
  look.subVectors(hero.group.position,p);yaw=Math.atan2(look.x,-look.z);
  pitch=Math.atan2(look.y,Math.hypot(look.x,look.z));fov=55
 }else if(sim.parked){
  const stop=sim.parked.s;
  p.fromArray(at(stop-(aspect<1?19.8:13.9),-13.8,3.14));q.fromArray(at(stop,-10.05,aspect<1?-.8:1.51));
  look.subVectors(q,p);yaw=Math.atan2(look.x,-look.z);pitch=Math.atan2(look.y,Math.hypot(look.x,look.z));
  fov=aspect<1?59:Math.max(38,Math.min(68,76/aspect));
 }else if(home){
  const port=aspect<1;
  p.fromArray(at(-10.9,port?1.22:3.32,port?4.18:3.48));
  
  pitch=port?-.435:-.102;
  fov=port?78:Math.max(41,Math.min(64,78/aspect));
  yaw=port?-.31:-.264-Math.atan(.9*aspect*Math.tan(fov*Math.PI/360));
 }else if(rear){
  p.fromArray(at(s-4.92,d,3.3));yaw=r.a+Math.PI;pitch=-.135-r.grade;fov=70
 }else if(driver||roof){
  p.fromArray(at(s+3.97,d+(driver?.59:0)+3.7*sim.yaw,(driver?2.43:3.71)+.027*Math.sin(s*.59)));
  yaw=heading+clamp(.165*(route(s+16).a-r.a),-.045,.045);
  pitch=(driver?-.087:-.163)+.69*r.grade+.35*sim.pitch;fov=(driver?72:66)+Math.max(0,v)*.11;
 }else{
  const along=aspect<1?16.2:14.25;
  p.fromArray(at(s-along,d*.8+.71,6.78+Math.min(1,v/30)*.42));
  q.fromArray(at(s+13.2,sim.d*.52,.56));look.subVectors(q,p);
  yaw=Math.atan2(look.x,-look.z)+sim.yaw*.17;
  pitch=Math.atan2(look.y,Math.hypot(look.x,look.z))-.30*r.grade;
  fov=53+Math.max(0,sim.v)*.21;
 }
 if(!home&&aspect<1.3)fov=Math.min(95,fov+23*(1.3-aspect));
 const shake=sim.shake;
 camera.position.copy(p);camera.position.y+=Math.sin(sim.elapsed*55)*.075*shake;
 camera.rotation.set(pitch+Math.sin(sim.elapsed*73)*shake*.014,-yaw,(driver?-.42:-.14)*sim.roll,'YXZ');
 camera.fov=fov;camera.updateProjectionMatrix();
 world(s,yaw,pitch,aspect,fov,!rear&&!driver&&!roof&&!home,rear,!home&&scale<.65,sim.broken,home?selected:-1);
 if(rear)document.body.classList.remove('cockpit');
 else if(driver)document.body.classList.add('cockpit');
 view.render(scene,camera)
}
let lastDial=-1;
function dial(speed){
 if(lastDial===speed)return;lastDial=speed;
 const g=$('dial').getContext('2d');g.clearRect(0,0,480,480);g.save();g.translate(240,240);
 g.fillStyle='#0c2025eb';g.beginPath();g.arc(0,0,222,0,7);g.fill();
 g.lineCap='round';let begin=Math.PI*.75,stop=begin+Math.PI*1.5;
 for(let [radius,width,end,color] of [[222,2,stop,'#fffbd974'],[203,14,stop,'#526063'],[203,14,begin+clamp(speed/120)*4.712,'#ffbc32']]){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(0,0,radius,begin,end);g.stroke()
 }
 for(let i=0;i<=36;i++){
  let a=begin+i/36*4.712,r=i%3?174:162;
  g.strokeStyle=i>30?'#ff7739':'#fff9e6';g.lineWidth=i%3?2:5;g.beginPath();g.moveTo(184*Math.cos(a),184*Math.sin(a));g.lineTo(r*Math.cos(a),r*Math.sin(a));g.stroke()
 }
 g.restore()
}
function hud(){
 let spd=Math.round(Math.abs(sim.v)*3.6),gear=sim.v<-.07?'R':spd===0?'N':Math.min(6,1+Math.floor(Math.abs(sim.v)/5.53));
 stereo.run(sim,typeof gear==='number'?gear:1);dial(spd);
 txt('hp',sim.health+'%');$('hpFill').style.width=sim.health+'%';
 $('healthTrack').setAttribute('aria-valuenow',sim.health);
 $('condition').classList.toggle('low',sim.health<=60);$('condition').classList.toggle('critical',sim.health<=20);
 const slope=Math.round(route(sim.s).grade*100);
 txt('slope',slope===0?'Level road':(slope>0?'↗  Climb  ':'↘  Descent  ')+Math.abs(slope)+'%');
 const stall=dhabas.find(t=>t!==sim.justLeft&&t.s>=sim.s-23&&t.s<=sim.s+155);
 $('teaCall').hidden=!stall;
 if(stall){
  $('teaCall').classList.toggle('available',sim.canPark);
  txt('teaCall',sim.stop?sim.canPark?'E   ·   Stop for chai':sim.d>=0?'←  Dhaba  ·  Keep left':'Dhaba  ·  Brake to 15 km/h':'←  Dhaba  ·  '+Math.round(stall.s-sim.s)+' m  ·  Slow to 15 km/h')
 }
 txt('speed',spd);txt('gear',typeof gear==='number'?'D'+gear:gear);
 txt('timerTitle',timed?'Time left':'Drive time');txt('time',format(timed?Math.ceil(sim.time):sim.elapsed));
 $('clockbox').classList.toggle('urgent',timed&&sim.time<15);
 txt('passes',sim.passes+' passed');txt('routeName',(timed?'Express':'Free')+'   /   '+(Math.min(6,sim.stage)+1)+' of 7   •   '+stops[Math.min(6,sim.stage)]);
 let gate=gates[Math.min(6,sim.stage)],rem=gate.s-sim.s;
 txt('next',gate.name);txt('distance',rem>=1000?(rem/1000).toFixed(2)+' km':Math.max(0,Math.ceil(rem))+' m');
 $('fill').style.width=clamp(sim.s/END)*100+'%';
 $('hand').hidden=!keys.space;
 if(simTime>notifyUntil)$('notice').style.opacity=0;
 $('flash').style.opacity=sim.shake*.6;
 const gap=drops.find(([a,b])=>sim.s>=a-92&&sim.s<b),thin=weak.find(([a,b])=>sim.s>=a-92&&sim.s<b),warning=gap||thin;
 $('roadAlert').hidden=!warning;if(warning)$('teaCall').hidden=true;
 if(warning){
  const risk=gap||sim.broken.has(warning[0]),dist=Math.ceil(warning[0]-sim.s);
  txt('roadAlert',(risk?'⚠ OPEN EDGE':'⚠ WEAK RAIL')+(dist>0?'   ·   '+dist+' m':'   ·   LEFT'));
  $('roadAlert').classList.toggle('urgent',risk&&dist<16)
 }
 let front=sim.vehicles.find(c=>c.dir>0&&c.s>sim.s+6&&c.s<sim.s+65&&c.yieldFor===0&&Math.abs(c.d-sim.d)<2.18);
 let danger=sim.vehicles.find(c=>c.dir<0&&c.s>sim.s&&c.s-sim.s<63&&sim.d>.1);
 let msg=ready?'<kbd>↑</kbd> Accelerate':danger?'<kbd>←</kbd> Oncoming traffic':front?'<kbd>H</kbd> Ask to pass':sim.elapsed<8&&sim.v<2?'<kbd>↑</kbd> Accelerate':'';
 $('call').hidden=!msg;if($('call').innerHTML!==msg)$('call').innerHTML=msg;
 const bend=route(sim.s+clamp(sim.v*1.8,16,50)).cur;
 $('turn').hidden=Math.abs(bend)<.015;document.querySelector('#turn svg').style.transform=bend<0?'scaleX(-1)':'none';
 document.querySelector('#turn span').textContent=Math.abs(bend)>.022?'Tight bend':'Bend ahead';
 if(cam===1&&!keys.rear)cockpit($('cab'),W,H,sim.steer,gear,spd,stereo.title.slice(0,21),sim.elapsed)
}
function frame(now){
 anim=0;
 const dt=clamp((now-lastRender)/1000,0,.35);lastRender=now;
 if(page==='run'){
  advanceTo(now);
  if(dt>.047)slow++;if(dt>.125)verySlow++;frames++;
  if(verySlow>=4||frames>=18){
   if((slow>=12||verySlow>=4)&&scale>.46){scale=Math.max(.46,scale*(verySlow>=4?.63:.81));size()}
   frames=slow=verySlow=0
  }
  if(page==='run')hud()
 }
 sceneView();
 if(page==='run'&&!anim)anim=requestAnimationFrame(frame)
}
async function init(){
 await Promise.allSettled([document.fonts.ready,document.fonts.load('700 82px Shop','कल्पा'),document.fonts.load('700 74px Title')]);
 view=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance',alpha:false});
 scene=new T.Scene();camera=new T.PerspectiveCamera(58,1,.11,460);
 const sun=new T.DirectionalLight(0xffe1ad,2.15);sun.position.set(-38,58,23);
 scene.add(sun,new T.HemisphereLight(0xe2efff,0xe0c3ad,1.78));
 reset();world=await terrain(scene);hero=vehicle('bus',0,true);scene.add(hero.group);
 for(let a of sim.vehicles){const c=vehicle(a.type,a.id);cars.push(c);scene.add(c.group)}
 setupRoute();installPlayer();updateAudio();size();sceneView();$('loading').hidden=true;keyboard();window.addEventListener('resize',size)
}
init().catch(e=>{txt('loadNote','Could not open the road. Try a desktop browser with WebGL 2 enabled. '+e.message);console.error(e)})

return {};
})();

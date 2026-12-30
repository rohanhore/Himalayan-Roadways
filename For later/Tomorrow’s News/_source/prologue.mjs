// This short film shares the game's WebGL canvas but has its own camera,
// animation clock and audio bus. The driving simulation stays parked.
import {makeScene} from './kalpa-scene.mjs'
import {chapter as part,chapterName} from './monday.mjs'
import {printPaper} from './kalpa-print.mjs'
import {ease} from './drive.mjs'
let set
function soundtrack(api){
 const a=api.audio(),out=a?.createGain(),buffers=[],players=new Set()
 let done=false,running=false
 const volume=()=>{if(out)out.gain.value=api.muted()?0:1}
 if(out){volume();out.connect(a.destination)}
 const loaded=out?Promise.allSettled([ASSETS.kalpaStand,ASSETS.kalpaPA].map(async(raw,i)=>{
  const data=Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0))
  buffers[i]=await a.decodeAudioData(data.buffer)
 })):Promise.resolve()
 function play(offset,length,amp,index=0,loop=false){
  if(!buffers[index]||done)return
  const src=a.createBufferSource(),mix=a.createGain()
  src.buffer=buffers[index];src.connect(mix);mix.connect(out)
  const now=a.currentTime
  mix.gain.setValueAtTime(0,now);mix.gain.linearRampToValueAtTime(amp,now+.028)
  players.add(src);src.onended=()=>{src.disconnect();mix.disconnect();players.delete(src)}
  if(loop){
   src.loopStart=offset;src.loopEnd=offset+length;src.loop=true;src.start(now,offset)
  }else{
   mix.gain.setValueAtTime(amp,now+length-.077);mix.gain.linearRampToValueAtTime(0,now+length)
   src.start(now,offset,length)
  }
 }
 function clink(){
  if(!out)return
  for(const [f,v] of [[1030,.032],[1571,.02],[2843,.012]]){
   const o=a.createOscillator(),g=a.createGain(),now=a.currentTime
   o.connect(g).connect(out);o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.00001,now+.24)
   o.start();o.stop(now+.25)
  }
 }
 const cues=[
  
  [9.85,clink],[11.64,()=>play(10.38,.91,3.1)],[13.16,clink],
  [14.85,()=>play(14.1,2.52,14)],[36.85,()=>play(14.51,2.07,12)],
  [39.51,()=>play(0,7.35,1.42,1)],[47.47,()=>play(18.15,4.84,19)],
  ...[48.1,49.32,50.61,51.94,53.28].map(t=>[t,()=>play(23.08,.86,.26)]),
  [50.5,()=>play(18.24,4.75,23)],[55.22,()=>play(21.24,1.54,18)]
 ]
 function cueClock(before,lead,mode){
  if(!running){running=true;play(2,7.07,24,0,true)}
  for(const when of [.15,1.613,3.076,4.54])if(before<when&&when<=lead)api.chime()
  for(let i=0;i<8;i++)if(out&&before<.395+.79*i&&lead>=.395+.79*i){
   const click=a.createOscillator(),g=a.createGain(),n=a.currentTime
   click.type='triangle';click.frequency.value=i%2?1064:782
   click.connect(g).connect(out);g.gain.value=.065;g.gain.exponentialRampToValueAtTime(.00001,n+.054)
   click.start();click.stop(n+.06)
  }
  if(before<5.21&&lead>=5.21)play(14.22,1.18,9)
  if(before<10.34&&lead>=10.34)play(18.21,4.47,21)
 }
 function tick(prev,t){
  if(!running){running=true;play(2,7.07,24,0,true)}
  for(const [time,run] of cues)if(time>prev&&time<=t)run()
 }
 function visibility(){
  if(!a||a.state==='closed')return
  if(document.hidden)a.suspend().catch(()=>{})
  else a.resume().catch(()=>{})
 }
 return {loaded,tick,cueClock,volume,visibility,stop(){
  done=true
  for(const p of players)p.stop()
  out?.disconnect()
  if(a?.state==='suspended')a.resume().catch(()=>{})
 }}
}
export function prologue(desk,api,ed,finish,home,replay,mode='opening',book={morning:1}){
 const audio=soundtrack(api)
 let lead=0,t=0,life=0,stopped=false,armed=0,raf=0,now=0,hold=false,paper,missed=false
 desk.innerHTML=`<div class="cinemaShade"></div>
 <div class="cinemaMatte"><span>Kalpa &nbsp; · &nbsp; 04:00 AM</span></div>
 <div class="cineStamp"><small>Monday &nbsp; / &nbsp; 17 October</small><h2>Kalpa Bus Stand</h2></div>
 <div class="cineChoices"><button data-roll="home" aria-label="Return home">‹ &nbsp; Home</button><span></span>
 <button data-roll="mute"></button><button data-roll="skip">${replay?'Back to mystery':'Skip prologue'} &nbsp; ›</button></div>
 <div class="cueSlot" aria-live="polite"><button data-roll="go" hidden><kbd>E</kbd><span></span></button></div>
 <div class="inkReader" hidden><div class="foldView" tabindex="0" aria-label="Kal Ki Khabar, morning edition"></div>
 <div class="inkTools"><button data-roll="zoom">Zoom in</button><button data-roll="hold">Keep reading</button><button data-roll="put">Put down &nbsp; ›</button></div></div>
 <div class="standPA" role="status" hidden></div>
 <div class="firstChapter" hidden><small>Kalpa &nbsp; • &nbsp; 04:45 AM</small><h2>Chapter 1</h2><i></i><p>Depart towards Shimla</p></div>`
 const el=s=>desk.querySelector(s),key=k=>el('[data-roll="'+k+'"]')
 const cue=key('go'),stamp=el('.cineStamp'),matte=el('.cinemaMatte'),reader=el('.inkReader'),stage=el('.foldView')
 const chapter=el('.firstChapter'),pa=el('.standPA'),tools=el('.cineChoices')
 const loop=mode==='loop',boarding=mode==='boarding',final=mode==='tuesday'
 if(loop||boarding){
  stamp.firstChild.textContent='Monday  /  17 October   ·   Morning '+String(book.morning).padStart(2,'0')
  chapter.querySelector('h2').textContent='Chapter '+part(book)
  chapter.querySelector('p').textContent=chapterName(book)
  key('skip').textContent=boarding?'Skip boarding ›':'Go to the slip ›'
 }
 if(loop){
  reader.insertAdjacentHTML('beforeend','<button data-roll="put" class="carbon"><small>HP 25 B 0707 &nbsp; / &nbsp; Driver’s copy</small><b>Dev, read this before you leave.</b><i>Unfold the slip &nbsp; →</i></button>')
 }
 if(boarding){lead=15.61;t=36.51;life=47.51}
 if(final){stamp.firstChild.textContent='Tuesday  /  18 October';key('skip').textContent='Read Tuesday’s paper ›'}

 const muteLabel=()=>{key('mute').textContent=api.muted()?'Sound off':'Sound on';audio.volume()}
 muteLabel()
 const clear=()=>{desk.focus({preventScroll:true})}
 function toggleHold(keep){
  hold=keep
  // A quick tap during either dissolve must leave a fully opaque page.
  if(keep){t=Math.max(17.45,Math.min(35.7,t));reader.style.opacity=1}
  key('hold').textContent=hold?'Resume':'Keep reading'
 }
 function act(k){
  if(stopped)return
  if(k==='home')return home()
  if(k==='skip')return finish(true)
  if(k==='mute'){api.mute();muteLabel()}
  if(k==='go'&&armed){
   armed=0;cue.hidden=true;now=performance.now()
   api.audio()?.resume().catch(()=>{})
  }
  if(!reader.hidden){
   if(k==='hold')toggleHold(!hold)
   if(k==='put'&&loop)return finish()
   if(k==='put'){toggleHold(false);t=36.51;reader.hidden=true;now=performance.now()}
   if(k==='zoom'){
    const big=stage.classList.toggle('closeRead')
    key('zoom').textContent=big?'Fit page':'Zoom in'
    if(big)toggleHold(true)
    stage.scrollTop=stage.scrollLeft=0
   }
  }
  clear()
 }
 function click(ev){
  const target=ev.target.closest('[data-roll]')
  if(target)act(target.dataset.roll)
 }
 function handle(k){
  if(k==='Escape')act('home')
  else if(k==='KeyE'||k==='Enter'||k==='Space'){
   if(k!=='KeyE'&&document.activeElement?.dataset?.roll)document.activeElement.click()
   else if(armed)act('go')
   else if(!reader.hidden)act('put')
  }
  return true
 }
 function visibility(){now=0;audio.visibility()}
 desk.addEventListener('click',click)
 document.addEventListener('visibilitychange',visibility)
 function paint(){
  const reading=t>=16.86&&t<36.5
  if(t<57.93&&(!reading||t<17.41||t>36.05))set.draw(api.renderer(),t,life,paper,innerWidth,innerHeight,lead,mode)
  matte.firstChild.hidden=true
  matte.style.opacity=Math.max(1-ease(0,.81,lead),.92*(ease(38.43,39,t)-ease(39,39.48,t)),.81*(ease(47.19,47.55,t)-ease(47.55,47.98,t)),ease(56.34,57.89,t))
  stamp.style.opacity=ease(.55,1.02,lead)-ease(2.36,3.02,lead)
  tools.hidden=reading||t>57.34
  if(armed&&cue.hidden){
   cue.querySelector('span').textContent=armed===3?loop?'Sign over the faded signature':'Sign the drivers’ register':armed===1?'Drink chai':'Pick up the newspaper'
   cue.hidden=false
  }
  reader.hidden=!reading
  if(reading){
   reader.style.opacity=Math.min(ease(16.86,17.37,t),1-ease(36.06,36.5,t))
   const counter=loop?'Read the slip  ›':hold?'Put down  ›':'Put down  ·  '+Math.max(1,Math.ceil(36.5-t))+'s'
   if(key('put').textContent!==counter)key('put').textContent=counter
  }
  const message=t<39.7||t>46.52?'':t<41.72?'Your attention, please.':'Boarding for the 4:45 bus to Shimla will begin in five minutes.'
  pa.hidden=!message
  if(message!==pa.textContent)pa.textContent=message
  chapter.hidden=t<57.65
  if(!chapter.hidden)chapter.style.opacity=ease(57.65,58.42,t)-ease(60.39,61,t)
 }
 function update(ms){
  if(stopped)return
  const dt=now?Math.max(0,Math.min(.32,(ms-now)/1000)):0
  now=ms
  if(!document.hidden){
   const prev=t,before=lead
   if(!armed&&!hold){
    if(lead<15.61){
     lead=Math.min(15.61,lead+dt)
     if(before<7.54&&lead>=7.54){lead=7.54;armed=3}
     t=Math.min(4.61,lead)
    }else t+=dt
   }
   if(loop&&t>=36.5){finish();return}
   if(final&&lead>=10.06){finish();return}
   life+=dt
   for(const [at,n] of [[9,1],[14.5,2]])if(prev<at&&t>=at){armed=n;t=at}
   if(t>=61.09){finish();return}
   try{
    paint()
    if(lead!==before)audio.cueClock(before,lead,mode)
    audio.tick(prev,t)
   }catch(err){fail(err);return}
  }
  raf=requestAnimationFrame(update)
 }
 function fail(err){
  if(stopped||missed)return
  missed=true;console.error(err)
  matte.style.opacity=1;matte.firstChild.hidden=false
  matte.firstChild.textContent='The prologue could not load. You can still continue.'
  tools.hidden=false;reader.hidden=true
 }
 function stop(){
  stopped=true;cancelAnimationFrame(raf);audio.stop()
  desk.removeEventListener('click',click)
  document.removeEventListener('visibilitychange',visibility)
  if(__TEST__)delete window.filmQA
 }
 async function roll(){
  await new Promise(r=>requestAnimationFrame(r))
  if(stopped)return
  ;[paper]=await Promise.all([printPaper(ed,book),audio.loaded])
  if(stopped)return
  set??=makeScene()
  const sheet=paper.wet
  sheet.className='inkSheet';sheet.setAttribute('role','img')
  sheet.setAttribute('aria-label',paper.description||'Monday, 17 October. At 06:16, a landslide will cut off the road to Shimla. At 05:32 '+(ed.cause===2?'a lorry axle will break':'a lorry will lose its load')+'. Tea has soaked through the next report. A school trip will be delayed. Light will reach the old gateway at 06:12.')
  stage.append(sheet)
  if(__TEST__)window.filmQA={get:()=>[t,armed,hold,lead],head:x=>{t=Math.min(4.61,x);lead=x;now=0;armed=0;cue.hidden=true;paint()},seek:x=>{lead=15.61;t=x;now=0;armed=0;hold=false;cue.hidden=true;paint()}}
  raf=requestAnimationFrame(update)
 }
 roll().catch(fail)
 return {handle,stop}
}


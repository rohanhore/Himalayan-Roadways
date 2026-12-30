import {setBoardLanguage} from './boards.mjs'
import {tracks,tags,cueAt,slots,morningSlots} from './stations.mjs'
import {tunnel,END} from './road.mjs'
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('fm66.'+key))??fallback}catch{return fallback}}
const remember=(k,v)=>{try{localStorage.setItem('fm66.'+k,JSON.stringify(v))}catch{}}
const data=key=>'data:audio/mpeg;base64,'+ASSETS[key]
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
export function stereo($,state){
 const box=$('musicBox'),music=new Audio(),noise=new Audio(data('tune'))
 const library=ASSETS.fm
 const evening=library.filter(item=>item.shift==='evening')
 const morning=library.filter(item=>item.shift==='morning')
 const theme={title:'Valley Ki Dhun',artist:'Home theme',raga:'Pahadi',src:data('homeTheme'),home:true}
 const homeTrack=theme
 let enabled=read('on',true),rj=read('rj',true),shuffle=read('random',false),level=read('level',28)
 let band='fm',list=library,index=0,tape=[],current=null,opened=false,manual=false,paused=false
 let seen=new Set(),lastS=null,departure=null,run=null,leg=-1,wasTunnel=false,duck=false,announce='',duckTimer
 let voice=null,preview=false,language=read('language','hindi')==='english'?'english':'hindi'
 const local={hindi:new Map(),english:new Map()}
 let localURL='',pendingKey=''
 const homebound=()=>!!run?.path?.night
 const programme=()=>!run?library:homebound()?morning:evening
 const programmeTitle=()=>!run?'Both journeys':homebound()?'Morning ragas':'Evening ragas'
 function setProgramme(){
  list=programme();bag=[];failed.clear()
  index=Math.max(0,list.indexOf(current))
  $('fmHelp').textContent=run?(homebound()?'Kalpa → Shimla':'Shimla → Kalpa')+' · '+programmeTitle()+' ('+list.length+')':'Preview both journeys · 7 ragas per drive'
  rows()
 }
 const host=key=>morningSlots.includes(key)?'RJ Tara':'RJ Mira'
 const folder=(key)=>'music/rj/'+(morningSlots.includes(key)?'tara/':'mira/')+language+'/'
 const isFinal=()=>state().mode==='done'&&run?.result==='arrived'&&run.s>=END
 const voiceAllowed=()=>enabled&&!state().muted&&!document.hidden&&(preview?box.open:!paused&&(state().mode==='play'||isFinal()))

 let blobURL='',failed=new Set(),folderVersion=0
 const name=()=>band==='fm'?'Pahaadi FM':'My Music'
 const present=()=>box.open||!['pause','done','paper'].includes(state().mode)
 const canHear=()=>!state().muted&&!document.hidden&&present()
 const allowed=()=>enabled&&canHear()&&!paused
 const display=()=>current?.title||'Pahaadi FM'
 const singer=()=>current?.artist||''
 let target=-1,fade=0,bag=[]
 function gain(next){
  if(target===next)return
  target=next
  if(typeof requestAnimationFrame!=='function'){music.volume=next;return}
  cancelAnimationFrame(fade)
  const start=performance.now(),initial=music.volume,duration=next<initial?155:540
  if(!next||target===initial||!music.src||music.paused){music.volume=next;return}
  function move(now){
   const fraction=Math.max(0,Math.min(1,(now-start)/duration))
   music.volume=initial+(next-initial)*fraction
   if(fraction<1)fade=requestAnimationFrame(move)
  }
  fade=requestAnimationFrame(move)
 }
 function volume(){
  const g=level/100,base=state().mode==='menu'&&!box.open?.46:state().mode==='checkpoint'?.46:1
  gain(g*base*Math.min(duck?.24:1,announce?.12:1,wasTunnel?.24:1))
  if(voice)voice.volume=Math.min(1,g*3.1)
  noise.volume=g*.38
 }
 function update(){
  $('bandName').textContent=current?.home?'Home theme':band==='fm'&&run?programmeTitle():name()
  $('track').textContent=enabled?display():'Radio off'
  $('singer').textContent=enabled?singer():''
  const raga=enabled&&current?.raga?'Raga '+current.raga:''
  $('playingRaga').textContent=raga
  $('playingRaga').hidden=!raga
  const playing=enabled&&!paused
  $('playIcon').setAttribute('href',playing?'#nowPause':'#nowPlay')
  updatePlayer(playing,raga)
  $('fmOff').textContent=enabled?'Radio off':'Radio on'
  $('openMusic').classList.toggle('chosen',enabled)
  $('rjLanguage').value=language
  $('rjEnabled').checked=rj
  for(const prefix of ['trip','war']){
   $(prefix+'English').setAttribute('aria-pressed',String(language==='english'))
   $(prefix+'Hindi').setAttribute('aria-pressed',String(language==='hindi'))
   $(prefix+'RJ').checked=rj
  }
  $('clipTest').disabled=$('clipTime').disabled=$('chooseClips').disabled=!rj
  $('clipTest').textContent=preview?'Stop':'Listen'
  $('skipFarewell').hidden=!(isFinal()&&announce)
  $('skipFarewell').textContent='Stop '+host(announce)
  $('shuffle').checked=shuffle;$('musicLevel').value=level
  $('display').style.setProperty('--mark',(band==='fm'?49:89)+'%')
  $('myMusic').setAttribute('aria-pressed',String(band==='local'))
  $('originals').setAttribute('aria-pressed',String(band==='fm'))
  const active=current?.home?list.findIndex(song=>song.title===current.title):index
  const queue=$('songs')
  if(queue._active!==active||queue._row!==queue.children[active]){
   queue._active=active;queue._row=queue.children[active]
   queue.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===active)))
   if(box.open&&queue._row){
    const top=queue._row.getBoundingClientRect?.().top
    if(top!==undefined)queue.scrollTop+=top-queue.getBoundingClientRect().top-(queue.clientHeight-queue._row.offsetHeight)/2
   }
  }
 }
 const bar=$('radio'),meter=$('chipMeter'),columns=meter.children
 let lastFrame=-1,lastSecond=-1
 function updatePlayer(playing,raga){
  bar.hidden=state().mode!=='play'||box.open||!enabled
  if(bar.hidden)return
  const muted=state().muted||!level
  const status=paused?'Paused':muted?'Muted':announce?'On air':music.paused||buffering?'Tuning':'Now playing'
  bar.dataset.shift=homebound()?'morning':'evening'
  bar.dataset.active=String(playing&&!muted&&!!(announce||(!music.paused&&!buffering)))
  bar.dataset.source=announce?'voice':current?.meter?'fm':'local'
  $('chipBand').textContent=announce?'Pahaadi FM':name()
  $('chipStatus').textContent=status
  $('chipTrack').textContent=announce?host(announce):display()
  $('chipDetail').textContent=announce?(language==='hindi'?'Hindi':'English')+' · '+announce.slice(0,2)+':'+announce.slice(2):raga||singer()
  $('fmChip').setAttribute('aria-label',[name(),status,$('chipTrack').textContent,$('chipDetail').textContent,'Open player'].filter(Boolean).join(', '))
  $('chipIcon').setAttribute('href',playing?'#nowPause':'#nowPlay')
  $('chipToggle').setAttribute('aria-label',playing?'Pause music':'Play music')
  $('dashLevel').value=level
  $('dashVol').textContent='VOL '+level
  bar.style.setProperty('--turn',(-140+level*2.8)+'deg')
  bar.style.setProperty('--dial',(8+84*index/Math.max(1,list.length-1))+'%')
  lastSecond=lastFrame=-1
  visual()
 }
 // Update the ten frequency bands at most once per 100 ms, using the
 // media clock so a seek, a pause or a dropped frame never desyncs them.
 function visual(){
  if(bar.hidden)return
  const media=announce&&voice?voice:music
  const time=media.currentTime||0,frame=Math.floor(time*10)
  if(frame===lastFrame)return
  lastFrame=frame
  const duration=media.duration,ready=Number.isFinite(duration)&&duration>0
  bar.style.setProperty('--played',ready?Math.min(1,time/duration):0)
  if(lastSecond!==Math.floor(time)){
   lastSecond=Math.floor(time)
   $('chipTime').textContent=stamp(time)
  }
  if(bar.dataset.active!=='true'||bar.dataset.source!=='fm')return
  const offset=frame*10
  for(let i=0;i<columns.length;i++){
   const value=parseInt(current.meter[offset+i],16)||0
   columns[i].style.height=(6+value*6.2)+'%'
  }
 }
 function appendRaga(el,label){
  const tag=document.createElement('span')
  tag.className='raga'
  tag.textContent=label
  el.append(tag)
 }
 function rows(){
  $('songs').replaceChildren();$('songs').hidden=!list.length
  for(const [i,item] of list.entries()){
   const b=document.createElement('button')
   if(item.raga){
    const label=document.createElement('span')
    label.textContent=(i+1)+'  ·  '+item.title
    b.append(label);appendRaga(b,'Raga '+item.raga)
    b.title=item.artist+' · '+(item.shift==='morning'?'Kalpa to Shimla':'Shimla to Kalpa')
   }else b.textContent=(i+1)+'  ·  '+item.title+(item.artist?' — '+item.artist:'')
   b.onclick=()=>{manual=true;bag=[];play(i)}
   $('songs').append(b)
  }
 }
 let starting=false
 function sync(){
  if(!opened)return
  volume()
  if(!allowed()){starting=false;music.pause();noise.pause()}
  else if(current&&music.src&&music.paused&&!starting){
   const item=current
   starting=true
   // A denied autoplay attempt leaves the selected track ready for the first gesture.
   music.play().catch(e=>{
    if(e.name==='NotAllowedError'&&current===item&&music.paused)buffering=false
   })
   queueMicrotask(()=>{starting=false})
  }
  if(voice){
   if(!voiceAllowed())voice.pause()
   else if(voice.paused&&!voice.ended&&!voice.error)playVoice(voice)
  }
  update()
 }
 function changeSource(src){
  if(blobURL)URL.revokeObjectURL(blobURL)
  blobURL=src.startsWith('blob:')?src:''
  buffering=true;starting=false
  music.src=src;music.load();sync()
 }
 function play(i,user=true){
  index=i;const item=list[index];if(!item)return
  current=item;if(user)paused=false
  if(user){manual=true;enabled=true;remember('on',true);state().listen()}
  $('dial').value=0;$('fmTime').textContent='0:00'
  if(item.file)changeSource(URL.createObjectURL(item.file))
  else changeSource(item.src)
 }
 function staticSound(){
  if(canHear()&&enabled){noise.currentTime=0;noise.play().catch(()=>{})}
 }
 function choose(n,user=true){
  if(n==='local'&&!tape.length){$('pickFolder').click();return}
  if(user)manual=true;band=n;failed.clear()
  if(n==='local'){
   list=tape;bag=[];rows()
   $('fmHelp').textContent=tape.length+' local tracks · Your files stay on this device.'
  }else setProgramme()
  play(0,user);if(user)staticSound()
 }
 function advance(delta=1,user=true){
  if(!list.length||current?.home){choose('fm',user);return}
  let i=index
  if(shuffle&&list.length>1&&delta>0){
   if(!bag.length){
    bag=list.map((_,j)=>j).filter(j=>j!==index&&!failed.has(j))
    for(let k=bag.length-1;k>0;k--){
     const j=Math.floor(Math.random()*(k+1))
     ;[bag[k],bag[j]]=[bag[j],bag[k]]
    }
   }
   while(bag.length){
    const j=bag.pop()
    if(!failed.has(j)&&j!==index){play(j,user);return}
   }
  }
  for(let k=0;k<list.length;k++){
   i=(i+delta+list.length)%list.length
   if(!failed.has(i)){play(i,user);return}
  }
 }
 music.onended=()=>{
  if(current?.home){music.currentTime=0;sync()}
  else advance(1,false)
 }
 music.onerror=()=>{if(current&&music.error)unplayable()}
 function unplayable(){
  if(current===theme){
   choose('fm',false);return
  }
  failed.add(index)
  if(failed.size<list.length){advance(1,false);return}
  if(band==='local'){
   choose('fm',false)
   $('fmHelp').textContent='No playable local tracks. Playing Pahaadi FM.'
  }else{paused=true;$('fmHelp').textContent='Audio unavailable. Try another file.';update()}
 }
 let buffering=false
 music.onwaiting=()=>{buffering=true;update()}
 music.onplaying=()=>{starting=false;buffering=false;update()}
 music.onloadedmetadata=()=>{lastFrame=-1;visual()}
 music.ontimeupdate=()=>{
  visual()
  if(!box.open)return
  $('dial').value=music.duration?Math.floor(music.currentTime/music.duration*1000):0
  $('fmTime').textContent=stamp(music.currentTime)
 }
 function setVolume(value){
  level=Math.min(100,Math.max(0,value));remember('level',level);volume();update()
 }
 $('dial').oninput=e=>{if(Number.isFinite(music.duration))music.currentTime=music.duration*e.target.value/1000}
 $('musicLevel').oninput=$('dashLevel').oninput=e=>setVolume(+e.target.value)
 // A drag must not leave the keyboard focused on the volume slider.
 $('dashLevel').onpointerup=e=>e.target.blur()
 $('shuffle').onchange=e=>{bag=[];shuffle=e.target.checked;remember('random',shuffle)}
 function toggle(){
  if(!current){choose('fm');return}
  if(!enabled){enabled=true;paused=false;remember('on',true)}
  else paused=!paused
  if(!paused)state().listen()
  sync()
 }
 function open(){
  if(box.open)return
  boot();const driving=state().mode==='play'
  if(driving)state().pauseIfDriving()
  setPreview(homebound())
  clipInfo();box.showModal();box.scrollTop=0;box.dataset.drive=driving?'1':'0'
  $('tunePlay').textContent=driving?'Back to road':'Done'
  $('radio').hidden=true;rows();sync()
 }
 box.onclose=()=>{if(preview)endVoice();if(box.dataset.drive==='1'&&state().mode==='pause')state().resume();sync()}
 $('fmChip').onclick=$('pauseMusic').onclick=$('openMusic').onclick=open
 $('musicBack').onclick=$('tunePlay').onclick=()=>box.close()
 $('fmOff').onclick=()=>{
  enabled=!enabled;remember('on',enabled);paused=false
  if(!enabled)endVoice()
  else if(!current){choose('fm');return}
  else state().listen()
  sync()
 }
 $('chipToggle').onclick=$('musicToggle').onclick=toggle
 $('chipNext').onclick=$('musicNext').onclick=()=>advance()
 $('chipPrev').onclick=$('musicPrev').onclick=()=>advance(-1)
 $('originals').onclick=()=>choose('fm')
 $('myMusic').onclick=()=>choose('local')
 $('folderButton').onclick=()=>$('pickFolder').click()
 $('fileButton').onclick=()=>$('pickFiles').click()
 async function add(files,replace){
  const batch=tracks(files,music)
  if(!batch.length){$('fmHelp').textContent='No playable audio found. Try an MP3 or another folder.';return}
  if(replace)folderVersion++
  const id=folderVersion,offset=replace?0:tape.length
  tape=replace?batch:tape.concat(batch)
  if(!replace&&band==='local'&&current?.file){
   bag=[];list=tape;rows();update()
   $('fmHelp').textContent=tape.length+' local tracks · Your files stay on this device.'
  }else choose('local')
  for(let i=0;i<batch.length;i++){
   const item=batch[i]
   Object.assign(item,await tags(item.file,item))
   if(id!==folderVersion)return
   if(band!=='local')continue
   const row=$('songs').children[offset+i]
   if(row)row.textContent=(offset+i+1)+'  ·  '+item.title+(item.artist?' — '+item.artist:'')
   if(current===item)update()
   if(i%8===7)await new Promise(resolve=>setTimeout(resolve,0))
  }
 }
 for(let id of ['pickFiles','pickFolder'])$(id).onchange=e=>{add([...e.target.files],id==='pickFolder');e.target.value=''}
 function boot(){
  if(opened)return
  opened=true
  if(enabled){current=homeTrack;changeSource(current.src)}
  else sync()
 }
 function wake(){
  starting=false
  if(!opened)boot()
  else if(allowed()&&music.paused)sync()
 }
 for(const event of ['pointerdown','pointerup','keydown','click'])window.addEventListener(event,wake,{capture:true})
 document.addEventListener('visibilitychange',sync)
 function endVoice(){
  const old=voice
  voice=null;announce='';pendingKey='';preview=false
  if(old){old.onplaying=old.onerror=old.onended=null;old.pause();old.removeAttribute('src');old.load()}
  if(localURL)URL.revokeObjectURL(localURL)
  localURL=''
  volume();update()
 }
 function setPreview(morning){
  $('clipTrip').value=morning?'return':'outward'
  const select=$('clipTime'),keys=morning?morningSlots:slots
  const keep=select.value
  const options=keys.map(key=>{
   const o=document.createElement('option')
   o.value=key
   o.textContent=key==='1200'?'Noon · Shimla approach':key.slice(0,2)+':'+key.slice(2)
   return o
  })
  select.replaceChildren(...options)
  select.value=keys.includes(keep)?keep:keys[0]
  clipInfo()
 }
 function clipInfo(message){
  const morning=$('clipTrip').value==='return'
  const keys=morning?morningSlots:slots
  const count=keys.filter(k=>local[language].has(k)).length
  const key=$('clipTime').value||keys[0]
  $('rjLabel').textContent=morning?'RJ Tara':'RJ Mira'
  $('clipInfo').textContent=message||(!rj?'Music only. Turn on RJ announcements to listen.':
   (count?count+' of '+keys.length+' local · ':'')+folder(key)+key+'.mp3')
 }
 $('clipTrip').onchange=()=>{if(preview)endVoice();setPreview($('clipTrip').value==='return')}
 $('clipTime').onchange=()=>{if(preview)endVoice();clipInfo()}
 setPreview(false)
 function finishVoice(clip,failed=false){
  if(voice!==clip)return
  const key=pendingKey
  if(preview||failed)clipInfo(failed?'Couldn’t play '+folder(key)+key+'.mp3. Check the file or load it here.':undefined)
  endVoice()
 }
 function playVoice(clip){
  clip.play().catch(e=>{if(e.name!=='AbortError')finishVoice(clip,true)})
 }
 function announceSlot(key,test=false){
  if(!(test?[...slots,...morningSlots]:homebound()?morningSlots:slots).includes(key)||!rj||!enabled||state().muted||document.hidden)return
  if(!test&&(!voiceAllowed()||seen.has(key)))return
  if(voice){
   if(!test&&key!=='1200')return
   endVoice()
  }
  if(!test)seen.add(key)
  preview=test;pendingKey=key
  const clip=voice=new Audio()
  const file=local[language].get(key)
  clip.onplaying=()=>{
   if(clip!==voice)return
   announce=key
   if(preview)clipInfo('Playing '+key+'.mp3 · '+(file?'Local file':'Game folder'))
   volume()
   update()
  }
  clip.onended=()=>finishVoice(clip)
  clip.onerror=()=>finishVoice(clip,true)
  // A plain media URL also works from a local, extracted game folder.
  clip.src=file?(localURL=URL.createObjectURL(file)):folder(key)+key+'.mp3'
  playVoice(clip)
  update()
 }
 function preferences(lang,on){
  if(lang!==language||!on)endVoice()
  language=lang;rj=on
  remember('language',language);remember('rj',rj)
  setBoardLanguage(language)
  clipInfo();update()
 }
 for(const prefix of ['trip','war']){
  $(prefix+'English').onclick=()=>preferences('english',rj)
  $(prefix+'Hindi').onclick=()=>preferences('hindi',rj)
  $(prefix+'RJ').onchange=e=>preferences(language,e.target.checked)
 }
 $('rjLanguage').onchange=e=>preferences(e.target.value==='english'?'english':'hindi',rj)
 $('rjEnabled').onchange=e=>preferences(language,e.target.checked)
 setBoardLanguage(language)
 $('chooseClips').onclick=()=>$('localClips').click()
 $('localClips').onchange=e=>{
  if(preview)endVoice()
  let added=0,first
  for(const file of e.target.files){
   const key=file.name.toLowerCase().replace(/\.mp3$/,'')
   if(file.size&&(slots.includes(key)||morningSlots.includes(key))&&/\.mp3$/i.test(file.name)){local[language].set(key,file);first??=key;added++}
  }
  e.target.value=''
  if(added){
   setPreview(morningSlots.includes(first))
   $('clipTime').value=first
   clipInfo()
  }else clipInfo('Use a listed MP3 filename, including leading zeroes.')
 }
 $('clipTest').onclick=()=>{
  if(preview){endVoice();clipInfo();return}
  if(!enabled||state().muted||!level){clipInfo('Turn on the radio and sound, then raise the volume.');return}
  clipInfo('Checking the recording…')
  announceSlot($('clipTime').value,true)
 }
 $('skipFarewell').onclick=endVoice
 function rewind(r){
  // Allow each cue again at its original distance on the next attempt.
  // The trip clock starts at the saved checkpoint, so earlier slots cannot queue.
  seen.clear();departure=null
  endVoice();run=r;lastS=null;leg=-1;wasTunnel=false
 }
 function page(r){
  const mode=state().mode
  if(mode==='menu'){
   if(!opened)boot()
   endVoice();wasTunnel=false;run=null
   if(band==='fm'){
    setProgramme()
    if(enabled&&opened&&!manual&&!current?.home){current=homeTrack;changeSource(current.src)}
   }
   return
  }
  if(mode==='done'){
   if(!isFinal())endVoice()
   // A clip already on air can finish. Arrival never starts another one.
   return
  }
  if(mode!=='play'){if(mode!=='pause')endVoice();return}
  if(!opened)boot()
  if(r!==run){
   rewind(r)
   if(band==='fm'){
    setProgramme()
    // Respect local playback, pause and mute, even on a change of route.
    if(!manual||!list.includes(current))play(0,false)
   }
  }
  if(leg!==r.stage){
   leg=r.stage;lastS=r.s;departure=cueAt(null,r.s,homebound())
  }
 }
 function tick(r){
  if(!r.started||r.result||r.fall||r.pending)return
  // Jeori outbound and Sunni homeward land on the hour. Wait for the first
  // pedal input on departure. In Watch mode the clock crosses continuously.
  const key=departure||cueAt(lastS,r.s,homebound())
  departure=null
  if(key)announceSlot(key)
  lastS=r.s;leg=r.stage
  const inside=(r.path?.road?.tunnel||tunnel)(r.u??r.s)
  if(wasTunnel!==inside){
   wasTunnel=inside;volume();if(inside)staticSound()
  }
 }
 function key(k){
  if(['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k)){
   setVolume(level+(['Equal','NumpadAdd'].includes(k)?5:-5));return true
  }
  return false
 }
 box.addEventListener('keydown',e=>{if(key(e.code)){e.preventDefault();e.stopPropagation()}})
 setProgramme()
 update()
 return {speaking:()=>!!announce&&!voice?.paused,open,sync,advance,toggle,rewind,page,tick,key,visual,duck(){
  duck=true;clearTimeout(duckTimer);volume();duckTimer=setTimeout(()=>{duck=false;volume()},650)
 }}
}

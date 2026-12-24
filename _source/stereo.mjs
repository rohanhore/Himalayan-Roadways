import {stations,tracks,tags,cueAt,slots,morningSlots} from './stations.mjs'
import {tunnel,END} from './road.mjs'
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('fm66.'+key))??fallback}catch{return fallback}}
const remember=(k,v)=>{try{localStorage.setItem('fm66.'+k,JSON.stringify(v))}catch{}}
const data=key=>'data:audio/mpeg;base64,'+ASSETS[key]
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
export function stereo($,state){
 const box=$('musicBox'),music=new Audio(),noise=new Audio(data('tune'))
 const stationsUI=[...$('stations').children,$('myMusic')],http=/^https?:$/.test(location.protocol)
 const legacy=[{title:'Kufri Ki Chaal',artist:'Himalayan Roadways',src:data('kufri')},{title:'Sutlej Ke Us Paar',artist:'Himalayan Roadways',src:data('sutlej')}]
 const newTracks=ASSETS.fm.map(({title,artist,mp3})=>({title,artist,src:'data:audio/mpeg;base64,'+mp3}))
 const [flute,sarod,santoor,tabla,sitar,sarangi]=newTracks
 const house=[santoor,legacy[0],sarod,tabla,flute,sitar,legacy[1],sarangi]
 const theme={title:'Valley theme',artist:'Himalayan Roadways',src:'music/home/theme.mp3',home:true}
 const homeTrack=location.protocol==='file:'?{...legacy[1],home:true}:theme
 let enabled=read('on',true),rj=read('rj',true),shuffle=read('random',false),level=read('level',28)
 let band=4,list=house,index=0,tape=[],current=null,opened=false,manual=false,paused=false
 let seen=new Set(),lastS=null,departure=null,run=null,leg=-1,wasTunnel=false,duck=false,announce='',compact,duckTimer,serial=0
 let voice=null,preview=false,language=read('language','hindi')==='english'?'english':'hindi'
 const local={hindi:new Map(),english:new Map()}
 let localURL='',pendingKey='',queuedArrival=false
 const homebound=()=>!!run?.path?.night
 const host=key=>morningSlots.includes(key)?'RJ Tara':'RJ Meera'
 const folder=(key)=>'music/rj/'+(morningSlots.includes(key)?'return/':'')+language+'/'
 const isFinal=()=>state().mode==='done'&&run?.result==='arrived'&&run.s>=END
 const voiceAllowed=()=>enabled&&!state().muted&&!document.hidden&&(preview?box.open:!paused&&(state().mode==='play'||isFinal()))

 let request,blobURL='',failed=new Set(),folderVersion=0
 const name=()=>stations[band][0]+' · '+stations[band][1]
 const present=()=>box.open||!['pause','done'].includes(state().mode)
 const canHear=()=>!state().muted&&!document.hidden&&present()
 const allowed=()=>enabled&&canHear()&&!paused
 const display=()=>current?.title||'Choose a station'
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
  $('bandName').textContent=current?.home?'Home theme':name()
  $('track').textContent=enabled?display():'Radio off'
  $('singer').textContent=enabled?singer():''
  $('chipBand').textContent=announce?'On air · '+host(announce):name()
  $('chipTrack').textContent=announce?'Pahaadi FM':display()+(singer()?' · '+singer():'')
  const playing=enabled&&!paused
  $('playIcon').setAttribute('href',playing?'#nowPause':'#nowPlay')
  $('chipToggle').textContent=playing?'Ⅱ':'▶'
  $('chipToggle').setAttribute('aria-label',playing?'Pause music':'Play music')
  $('fmOff').textContent=enabled?'Radio off':'Radio on'
  $('openMusic').classList.toggle('chosen',enabled)
  $('rjLanguage').value=rj?language:'off'
  $('clipTest').disabled=$('clipTime').disabled=$('chooseClips').disabled=!rj
  $('clipTest').textContent=preview?'Stop':'Listen'
  $('skipFarewell').hidden=!(isFinal()&&announce)
  $('skipFarewell').textContent='Stop '+host(announce)
  $('shuffle').checked=shuffle;$('musicLevel').value=level
  $('display').style.setProperty('--mark',[14,38,69,89,49][band]+'%')
  stationsUI.forEach((b,i)=>b.setAttribute('aria-pressed',String(band===i)))
  $('originals').setAttribute('aria-pressed',String(band===4))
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
 function show(){
  update();clearTimeout(compact)
  $('radio').hidden=state().mode!=='play'||box.open||!enabled
  compact=setTimeout(()=>{$('radio').hidden=true},4400)
 }
 function rows(){
  $('songs').replaceChildren();$('songs').hidden=!list.length
  for(const [i,item] of list.entries()){
   const b=document.createElement('button')
   b.textContent=(i+1)+'  ·  '+item.title+(item.artist?' — '+item.artist:'')
   b.onclick=()=>{manual=true;bag=[];play(i)}
   $('songs').append(b)
  }
 }
 function sync(){
  if(!opened)return
  volume()
  if(!allowed()){music.pause();noise.pause()}
  else if(current&&music.src&&music.paused)music.play().catch(e=>{if(e.name==='NotAllowedError')$('fmHelp').textContent='Tap play to start audio.'})
  if(voice){
   if(!voiceAllowed())voice.pause()
   else if(voice.paused&&!voice.ended&&!voice.error)playVoice(voice)
  }
  if(!canHear()||state().mode!=='play')$('radio').hidden=true
  update()
 }
 function changeSource(src){
  if(blobURL)URL.revokeObjectURL(blobURL)
  blobURL=src.startsWith('blob:')?src:''
  music.src=src;music.load();sync()
 }
 function play(i,user=true){
  index=i;const item=list[index];if(!item)return
  request?.abort();request=null
  const generation=++serial
  current=item;if(user)paused=false
  if(user){manual=true;enabled=true;remember('on',true);state().listen()}
  $('dial').value=0;$('fmTime').textContent='0:00'
  if(item.file)changeSource(URL.createObjectURL(item.file))
  else if(item.remote&&http){
   // Reuse the selected song for metadata and playback. Skip empty slots.
   music.pause();music.removeAttribute('src');music.load()
   fetch(item.src,{signal:(request=new AbortController()).signal}).then(async res=>{
    if(!res.ok)throw new Error('Empty station slot')
    const blob=await res.blob()
    if(serial!==generation)return
    changeSource(URL.createObjectURL(blob))
    if(item.parsed)return
    Object.assign(item,await tags(blob,item),{parsed:true})
    if(serial===generation){rows();update()}
   }).catch(()=>{if(serial===generation)unplayable()})
  }else changeSource(item.src)
  show()
 }
 function staticSound(){
  if(canHear()&&enabled){noise.currentTime=0;noise.play().catch(()=>{})}
 }
 function choose(n,user=true){
  if(n===3&&!tape.length){$('pickFolder').click();return}
  if(user)manual=true;band=n;failed.clear()
  list=n===3?tape:n===4?house:Array.from({length:7},(_,j)=>{
   const code=String(j+1).padStart(2,'0')
   return {src:'music/'+stations[n][2]+'/'+code+'.mp3',title:'Track '+code,artist:'',remote:true}
  })
  if(n!==3)remember('band',n)
  $('fmHelp').textContent=n===3?tape.length+' local tracks · Your files stay on this device.':n===4?'Eight instrumentals · Choose a folder to play your own music.':'Tuning in…'
  bag=[];rows();play(n===4&&homebound()?house.indexOf(flute):0,user);if(user)staticSound()
 }
 function advance(delta=1,user=true){
  if(!list.length||current?.home){choose(4,user);return}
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
 music.onloadedmetadata=()=>{if(current?.remote)$('fmHelp').textContent='Station ready · Missing tracks are skipped.'}
 music.onerror=()=>{if(current&&music.error)unplayable()}
 function unplayable(){
  if(current===theme){
   current={...legacy[1],home:true};changeSource(current.src);update();return
  }
  failed.add(index)
  if(failed.size<list.length){advance(1,false);return}
  if(band!==4){
   const msg=band===3?'No playable tracks in this selection.':'This station has no playable files yet.'
   const previous=band
   choose(4,false);if(previous!==3)remember('band',4)
   $('fmHelp').textContent=msg+' Playing Pahaadi FM.'
  }else{paused=true;$('fmHelp').textContent='Audio unavailable. Try another file.';update()}
 }
 music.ontimeupdate=()=>{
  if(!box.open)return
  $('dial').value=music.duration?Math.floor(music.currentTime/music.duration*1000):0
  $('fmTime').textContent=stamp(music.currentTime)
 }
 function setVolume(value){
  level=Math.min(100,Math.max(0,value));remember('level',level);volume();update()
 }
 $('dial').oninput=e=>{if(Number.isFinite(music.duration))music.currentTime=music.duration*e.target.value/1000}
 $('musicLevel').oninput=e=>setVolume(+e.target.value)
 $('shuffle').onchange=e=>{bag=[];shuffle=e.target.checked;remember('random',shuffle)}
 function toggle(){
  if(!current){choose(4);return}
  if(!enabled){enabled=true;paused=false;remember('on',true)}
  else paused=!paused
  if(!paused)state().listen()
  sync();show()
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
 box.onclose=()=>{if(preview)endVoice();if(box.dataset.drive==='1'&&state().mode==='pause')state().resume();sync();show()}
 $('fmChip').onclick=$('pauseMusic').onclick=$('openMusic').onclick=open
 $('musicBack').onclick=$('tunePlay').onclick=()=>box.close()
 $('fmOff').onclick=()=>{
  enabled=!enabled;remember('on',enabled);paused=false
  if(!enabled)endVoice()
  else if(!current){choose(4);return}
  else state().listen()
  sync();show()
 }
 $('chipToggle').onclick=$('musicToggle').onclick=toggle
 $('chipNext').onclick=$('musicNext').onclick=()=>advance()
 $('chipPrev').onclick=$('musicPrev').onclick=()=>advance(-1)
 $('originals').onclick=()=>choose(4)
 stationsUI.forEach((b,i)=>b.onclick=()=>choose(i))
 $('folderButton').onclick=()=>$('pickFolder').click()
 $('fileButton').onclick=()=>$('pickFiles').click()
 async function add(files,replace){
  const batch=tracks(files,music)
  if(!batch.length){$('fmHelp').textContent='No playable audio found. Try an MP3 or another folder.';return}
  if(replace)folderVersion++
  const id=folderVersion,offset=replace?0:tape.length
  tape=replace?batch:tape.concat(batch)
  if(!replace&&band===3&&current?.file){
   bag=[];list=tape;rows();update()
   $('fmHelp').textContent=tape.length+' local tracks · Your files stay on this device.'
  }else choose(3)
  for(let i=0;i<batch.length;i++){
   const item=batch[i]
   Object.assign(item,await tags(item.file,item))
   if(id!==folderVersion)return
   if(band!==3)continue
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
  sync()
 }
 for(const event of ['pointerdown','keydown'])window.addEventListener(event,boot,{capture:true,once:true})
 document.addEventListener('visibilitychange',sync)
 function endVoice(){
  const old=voice
  voice=null;announce='';pendingKey='';preview=false;queuedArrival=false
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
   o.textContent=key==='1200'?'Noon · Arrival':key.slice(0,2)+':'+key.slice(2)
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
  $('rjLabel').textContent=morning?'RJ Tara':'RJ Meera'
  $('clipInfo').textContent=message||(!rj?'Music only. Choose Hindi or English for hourly radio.':
   (count?count+' of '+keys.length+' local · ':'')+folder(key)+key+'.mp3')
 }
 $('clipTrip').onchange=()=>{if(preview)endVoice();setPreview($('clipTrip').value==='return')}
 $('clipTime').onchange=()=>{if(preview)endVoice();clipInfo()}
 setPreview(false)
 function finishVoice(clip,failed=false){
  if(voice!==clip)return
  const next=queuedArrival&&isFinal(),key=pendingKey
  if(preview||failed)clipInfo(failed?'Couldn’t play '+folder(key)+key+'.mp3. Check the file or load it here.':undefined)
  endVoice()
  if(next)announceSlot('1200')
 }
 function playVoice(clip){
  clip.play().catch(e=>{if(e.name!=='AbortError')finishVoice(clip,true)})
 }
 function announceSlot(key,test=false){
  if(!(test?[...slots,...morningSlots]:homebound()?morningSlots:slots).includes(key)||!rj||!enabled||state().muted||document.hidden)return
  if(!test&&(!voiceAllowed()||seen.has(key)))return
  if(voice){
   if(!test&&key==='1200'){queuedArrival=true;return}
   if(!test)return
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
   if(!preview&&state().mode==='play')show()
   else update()
  }
  clip.onended=()=>finishVoice(clip)
  clip.onerror=()=>finishVoice(clip,true)
  // A plain media URL also works from a local, extracted game folder.
  clip.src=file?(localURL=URL.createObjectURL(file)):folder(key)+key+'.mp3'
  playVoice(clip)
  update()
 }
 $('rjLanguage').onchange=e=>{
  const v=e.target.value
  endVoice()
  rj=v!=='off'
  if(rj){language=v==='english'?'english':'hindi';remember('language',language)}
  remember('rj',rj);clipInfo();update()
 }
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
   endVoice();wasTunnel=false;run=null
   if(opened&&enabled&&!manual&&!current?.home){++serial;request?.abort();current=homeTrack;changeSource(current.src)}
   return
  }
  if(mode==='done'){
   if(!isFinal())endVoice()
   else if(homebound())announceSlot('1200')
   return
  }
  if(mode!=='play'){if(mode!=='pause')endVoice();return}
  if(!opened)boot()
  if(r!==run){
   rewind(r)
   if(enabled&&!manual&&!paused)choose(4,false)
  }
  if(leg!==r.stage){
   leg=r.stage;lastS=r.s;departure=cueAt(null,r.s,homebound())
  }
 }
 function tick(r){
  if(!r.started||r.result||r.fall||r.pending)return
  // At Jeori a manual bus pauses exactly at 18:00. Wait until the first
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
  if(box.open&&/^Digit[123]$/.test(k)){choose(Number(k.at(-1))-1);return true}
  if(['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k)){
   setVolume(level+(['Equal','NumpadAdd'].includes(k)?5:-5));return true
  }
  return false
 }
 box.addEventListener('keydown',e=>{if(key(e.code)){e.preventDefault();e.stopPropagation()}})
 $('fmHelp').textContent='Choose a music folder or add individual files. Audio stays on your device.'
 update()
 return {speaking:()=>!!announce&&!voice?.paused,open,sync,advance,toggle,rewind,page,tick,key,display:()=>!enabled?'Radio off':announce?host(announce)+' · Pahaadi FM':(band===3?'My Music':stations[band][0])+' · '+display(),duck(){
  duck=true;clearTimeout(duckTimer);volume();duckTimer=setTimeout(()=>{duck=false;volume()},650)
 }}
}

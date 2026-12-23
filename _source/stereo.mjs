import {stations,tracks,tags,cueAt} from './stations.mjs'
import {tunnel} from './road.mjs'
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('fm66.'+key))??fallback}catch{return fallback}}
const remember=(k,v)=>{try{localStorage.setItem('fm66.'+k,JSON.stringify(v))}catch{}}
const data=key=>'data:audio/mpeg;base64,'+ASSETS[key]
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
export function stereo($,state){
 const box=$('musicBox'),music=new Audio(),voice=new Audio(),noise=new Audio(data('tune'))
 const stationsUI=[...$('stations').children],http=/^https?:$/.test(location.protocol)
 const house=[{title:'Kufri Swing',artist:'Himalayan Roadways',src:data('kufri')},{title:'Sutlej Afterglow',artist:'Himalayan Roadways',src:data('sutlej')}]
 const theme={title:'Home · Shimla',artist:'Himalayan Roadways',src:'music/home/theme.mp3',home:true}
 const homeTrack=location.protocol==='file:'?{...house[1],home:true}:theme
 let enabled=read('on',true),rj=read('rj',true),shuffle=read('random',false),level=read('level',28)
 let band=4,list=house,index=0,tape=[],current=null,opened=false,manual=false,paused=false
 let lastCue=-100,seen=new Set(),lastS=0,started=false,run=null,leg=-1,wasTunnel=false,duck=false,announce='',compact,duckTimer,serial=0
 let request,blobURL='',failed=new Set(),folderVersion=0
 const name=()=>stations[band][0]+' · '+stations[band][1]
 const present=()=>box.open||!['pause','done'].includes(state().mode)
 const canHear=()=>!state().muted&&!document.hidden&&present()
 const allowed=()=>enabled&&canHear()&&!paused
 const display=()=>current?.title||'Choose a station'
 const singer=()=>current?.artist||''
 function volume(){
  const g=level/100,base=state().mode==='menu'&&!box.open?.46:state().mode==='checkpoint'?.46:1
  music.volume=g*base*(duck?.24:1)*(announce?.19:1)*(wasTunnel?.24:1)
  voice.volume=Math.min(.94,g*1.32);noise.volume=g*.38
 }
 function update(){
  $('bandName').textContent=current?.home?'Home theme':name()
  $('track').textContent=enabled?display():'Radio off'
  $('singer').textContent=enabled?singer():''
  $('chipBand').textContent=announce?'On air · RJ Meera':name()
  $('chipTrack').textContent=announce?'Pahaadi FM':display()+(singer()?' · '+singer():'')
  const playing=enabled&&!paused
  $('playIcon').setAttribute('href',playing?'#nowPause':'#nowPlay')
  $('chipToggle').textContent=playing?'Ⅱ':'▶'
  $('chipToggle').setAttribute('aria-label',playing?'Pause music':'Play music')
  $('fmOff').textContent=enabled?'Radio off':'Radio on'
  $('openMusic').classList.toggle('chosen',enabled)
  $('rj').checked=rj;$('shuffle').checked=shuffle;$('musicLevel').value=level
  $('display').style.setProperty('--mark',[14,38,69,89,49][band]+'%')
  stationsUI.forEach((b,i)=>b.setAttribute('aria-pressed',String(band===i)))
  $('originals').setAttribute('aria-pressed',String(band===4))
  $('songs').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(current?.home?current.title===list[i]?.title:i===index)))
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
   b.onclick=()=>{manual=true;play(i)}
   $('songs').append(b)
  }
 }
 function sync(){
  if(!opened)return
  volume()
  if(!allowed()){
   music.pause();noise.pause()
   if(!canHear()||!enabled||state().mode!=='play')voice.pause()
   else if(announce&&voice.paused)voice.play().catch(endVoice)
  }else{
   if(current&&music.src&&music.paused)music.play().catch(e=>{if(e.name==='NotAllowedError')$('fmHelp').textContent='Tap play to start audio.'})
   if(state().mode!=='play')voice.pause()
   else if(announce&&voice.paused)voice.play().catch(e=>{if(e.name!=='AbortError')endVoice()})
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
  $('fmHelp').textContent=n===3?tape.length+' local tracks · Your files stay on this device.':n===4?'Two original instrumentals. Choose a folder to play your own music.':'Tuning in…'
  rows();play(0,user);if(user)staticSound()
 }
 function advance(delta=1,user=true){
  if(!list.length||current?.home){choose(4,user);return}
  let i=index
  if(shuffle&&list.length>1&&delta>0)i=(i+Math.floor(Math.random()*(list.length-1)))%list.length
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
   current={...house[1],home:true};changeSource(current.src);update();return
  }
  failed.add(index)
  if(failed.size<list.length){advance(1,false);return}
  if(band!==4){
   const msg=band===3?'No playable tracks in this selection.':'This station has no playable files yet.'
   const previous=band
   choose(4,false);if(previous!==3)remember('band',4)
   $('fmHelp').textContent=msg+' Playing Roadways Originals.'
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
 $('shuffle').onchange=e=>{shuffle=e.target.checked;remember('random',shuffle)}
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
  box.showModal();box.scrollTop=0;box.dataset.drive=driving?'1':'0'
  $('tunePlay').textContent=driving?'Back to road':'Done'
  $('radio').hidden=true;rows();sync()
 }
 box.onclose=()=>{if(box.dataset.drive==='1'&&state().mode==='pause')state().resume();sync();show()}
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
  choose(3)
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
 function endVoice(){voice.pause();announce='';volume();update()}
 voice.onended=voice.onerror=endVoice
 $('rj').onchange=e=>{rj=e.target.checked;remember('rj',rj);if(!rj)endVoice()}
 function say(key,priority=0){
  if(!key||!run||!ASSETS.rj[key]||!rj||!enabled||!canHear()||seen.has(key)||state().mode!=='play')return
  if(!priority&&(announce||run.elapsed-lastCue<(key==='stop'?4:14)))return
  if(priority===1&&announce&&['slide','gate','trouble'].includes(announce))return
  lastCue=run.elapsed;seen.add(key);announce=key
  voice.src=dataVoice(key);volume();show()
  voice.play().catch(e=>{if(e.name!=='AbortError')endVoice()})
 }
 function dataVoice(k){return 'data:audio/mpeg;base64,'+ASSETS.rj[k]}
 function page(r){
  if(state().mode==='menu'){
   endVoice();wasTunnel=false;run=null
   if(opened&&enabled&&!manual&&!current?.home){++serial;request?.abort();current=homeTrack;changeSource(current.src)}
   return
  }
  if(state().mode!=='play'){if(state().mode!=='pause')endVoice();return}
  if(!opened)boot()
  if(r!==run||leg!==r.stage){
   const fresh=run!==r
   run=r;leg=r.stage;seen.clear();lastS=r.s;started=false;lastCue=r.elapsed-30
   if(fresh){endVoice();wasTunnel=false;if(enabled&&!manual&&!paused)choose(read('band',4),false)}
  }
 }
 function tick(r,mist){
  if(!r.started||r.result||r.fall||r.pending)return
  if(leg!==r.stage)page(r)
  if(!started){
   started=true
   if(!r.splits.length)say(r.cup?'wars':r.timed?'apples':'hello')
   else if(r.stage===6)say('night')
   else if(r.stage%2===0)say('station')
  }
  const inside=tunnel(r.s)
  if(wasTunnel!==inside){
   wasTunnel=inside;volume();if(inside)staticSound()
  }
  say(cueAt(lastS,r.s,mist,band));lastS=r.s
  if(r.cup&&r.rival&&!r.rival.standby&&!r.rival.arrived&&r.s>r.rival.s+13&&!r.leadChange){
   r.leadChange=true;say('pass')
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
 return {open,sync,advance,toggle,say,page,tick,key,display:()=>!enabled?'Radio off':announce?'RJ Meera · Pahaadi FM':(band===3?'Tape':stations[band][0])+' · '+display(),duck(){
  duck=true;clearTimeout(duckTimer);volume();duckTimer=setTimeout(()=>{duck=false;volume()},650)
 }}
}

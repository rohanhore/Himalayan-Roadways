import {stations} from './stations.mjs'

export function playlistAddress(raw){
 try{
  const url=new URL(raw.trim())
  if(url.protocol!=='https:'||url.username||url.password||!['music.youtube.com','www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(url.host))return null
  const list=url.searchParams.get('list')
  if(!list||!/^[-_a-zA-Z0-9]{2,200}$/.test(list))return null
  return 'https://music.youtube.com/playlist?list='+list
 }catch{return null}
}
export const wrap=(i,n)=>(i%n+n)%n
export const durationText=t=>Number.isFinite(t)&&t>=0?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):''
export function volumeFor(level,duck){return Math.round(level*(duck?.27:1))}
let scriptReady
function loadYouTube(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!scriptReady)scriptReady=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  const expire=()=>{script.remove();scriptReady=null;reject(Error('YouTube unavailable'))}
  const deadline=setTimeout(expire,12000)
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(deadline);resolve(window.YT)}
  script.onerror=()=>{clearTimeout(deadline);expire()}
  script.referrerPolicy='strict-origin-when-cross-origin'
  script.src='https://www.youtube.com/iframe_api'
  document.head.append(script)
 })
 return scriptReady
}
export function stereo($,mode){
 const box=$('musicBox'),panel=$('radio'),tube=$('tube'),pick=$('stations'),songs=$('songs')
 const input=$('ytList'),link=$('ytOpen'),play=$('musicToggle'),tune=$('tunePlay')
 const audio=new Audio(),web=/^https?:$/.test(location.protocol)
 const roomy=()=>innerWidth>=820&&innerHeight>=540
 const inGame=()=>['play','menu'].includes(document.body.dataset.page)
 const visible=()=>inGame()&&!box.open&&!$('info').open&&!$('dispatch').open&&!document.hidden
 let level=24,ducked=false,timer,files=[],queue=[],station=-1,index=0,active=false,small=false
 let draft=0,chosen=0,currentList='',savedFiles=null,blob='',muted=false,mediaError='',notice=''
 let yt,ready=false,serial=0,loading=false,timeout,slow,attempts=0,autoSkip
 const stream=()=>station>0&&station!==7
 const artist=()=>stations[station]?.name||'Pahadi FM'
 const playing=()=>active&&!muted&&visible()&&(!stream()||roomy())
 const safeRead=(key,fallback)=>{try{return localStorage.getItem('hr62.'+key)??fallback}catch{return fallback}}
 const save=(key,value)=>{try{localStorage.setItem('hr62.'+key,value)}catch{}}
 const num=Number(safeRead('volume','24'))
 if(Number.isFinite(num)&&num>=0&&num<=100)level=num
 input.value=playlistAddress(safeRead('playlist',''))||''
 const trackList=i=>i===7?files.map(f=>['',f.name.replace(/\.[^.]+$/,''),'On this device']):stations[i].tracks||[]
 const address=i=>i===6?playlistAddress(input.value):stations[i].list?'https://music.youtube.com/playlist?list='+stations[i].list:null
 function volume(){
  const vol=volumeFor(level,ducked)
  audio.volume=vol/100
  if(ready)yt.setVolume(vol)
  $('dial').value=$('musicLevel').value=level
  $('levelValue').textContent=level+'%'
 }
 function show(){
  $('openMusic').classList.toggle('chosen',station!==-1)
  panel.hidden=station===-1||!visible()
  document.body.classList.toggle('hasRadio',!panel.hidden)
  document.body.classList.toggle('radioSmall',small)
  if(station===-1)return
  time()
  const video=stream(),n=queue.length
  panel.classList.toggle('video',video)
  panel.classList.toggle('fold',small&&!video)
  tube.hidden=!video||!roomy()||(!yt&&!!mediaError)
  $('fallback').hidden=!video||!(mediaError||notice.startsWith('Still')||!roomy())
  panel.style.setProperty('--record',stations[station].color)
  const collapse=$('packRadio')
  collapse.title=video?'Turn radio off':small?'Expand radio':'Collapse radio'
  collapse.setAttribute('aria-label',collapse.title)
  collapse.querySelector('path').setAttribute('d',video?'M6 6l12 12M6 18 18 6':small?'M6 12h12M12 6v12':'M6 12h12')
  const track=queue[index]
  let title=track?.[1]||artist(),sub=track?.[2]||'YouTube playlist'
  let label=artist()+(n?'  ·  '+(index+1)+'/'+n:'')
  if(video&&ready&&currentList){
   const data=yt.getVideoData?.(),pos=yt.getPlaylistIndex?.(),len=yt.getPlaylist?.()?.length
   if(data?.title)title=data.title
   if(data?.author)sub=data.author
   if(pos>=0&&len)label+='  ·  '+(pos+1)+'/'+len
  }
  if(mediaError||notice||muted||video&&!roomy()){
   sub=video&&!roomy()?'Enlarge window to continue':muted?'Sound off · M to unmute':mediaError||notice
  }else if(!active)sub='Paused  ·  '+sub
  $('bandName').textContent=label
  $('track').textContent=title;$('track').title=title
  $('singer').textContent=sub;$('singer').title=sub
  $('playIcon').setAttribute('href',active?'#nowPause':'#nowPlay')
  play.title=(active?'Pause':'Play')+' music (K)';play.setAttribute('aria-label',play.title)
  $('musicNext').disabled=$('musicPrev').disabled=n===1||video&&!ready
  $('pauseMusic').textContent=active?artist():'Stations & volume'
 }
 function time(){
  if(station<0||panel.hidden)return
  const local=!stream(),pos=local?audio.currentTime:ready?yt.getCurrentTime():0
  const total=local?audio.duration:ready?yt.getDuration():0
  $('radioTime').textContent=durationText(pos)
  $('elapsedTrack').firstElementChild.style.width=(total>0?Math.min(100,100*pos/total):0)+'%'
 }
 setInterval(time,500)
 function dispose(){
  serial++;clearTimeout(timeout);clearTimeout(slow);clearTimeout(autoSkip)
  ready=loading=false;attempts=0
  if(yt){yt.destroy();yt=null}
  tube.replaceChildren()
  audio.pause();audio.removeAttribute('src');audio.load()
  if(blob)URL.revokeObjectURL(blob)
  blob='';mediaError=notice=''
 }
 function error(msg){
  active=false;mediaError=msg;notice=''
  clearTimeout(slow);clearTimeout(timeout);clearTimeout(autoSkip)
  show()
 }
 function hintBlocked(){
  if(!playing())return
  notice='Press play to start';active=false;show()
 }
 function monitor(){
  clearTimeout(slow)
  slow=setTimeout(()=>{if(ready&&playing()&&yt.getPlayerState()!==1){notice='Still loading · try Next';show()}},12000)
 }
 function startVideo(){
  if(!ready||!playing()||yt.getPlayerState()===1)return
  monitor();volume();yt.playVideo()
 }
 async function connect(){
  if(loading||yt||!playing())return
  const token=++serial
  loading=true;notice='Connecting to YouTube…';show()
  let api
  try{api=await loadYouTube()}catch{
   if(serial===token){loading=false;error('Offline · K to retry or J for music')}
   return
  }
  if(serial!==token)return
  loading=false
  if(!playing())return
  const node=document.createElement('div')
  tube.replaceChildren(node)
  const live=fn=>e=>{if(token===serial)fn(e)}
  timeout=setTimeout(()=>{if(!ready&&token===serial){dispose();error('YouTube unavailable · K to retry')}},15000)
  const options={
   width:'100%',height:'100%',host:'https://www.youtube-nocookie.com',
   playerVars:{origin:location.origin,playsinline:1,controls:1,autoplay:0,rel:0,disablekb:1,
    ...(currentList?{list:currentList,listType:'playlist'}:{})},
   events:{
    onReady:live(e=>{
     clearTimeout(timeout);ready=true;notice=''
     volume();if(currentList)yt.setLoop(true)
     if(playing())startVideo()
     show()
    }),
    onStateChange:live(e=>{
     if(!ready)return
     if(e.data===3&&playing())monitor()
     if(e.data===1){
      if(!visible()||muted||!roomy()){yt.pauseVideo();return}
      attempts=0;clearTimeout(slow);clearTimeout(autoSkip);active=true;mediaError=notice='';volume()
     }
     if(e.data===2&&playing()&&!notice){active=false;clearTimeout(slow)}
     if(e.data===0&&playing()&&!currentList){advance(1);return}
     show()
    }),
    onAutoplayBlocked:live(hintBlocked),
    onError:live(e=>{
     if(e.data===153){error('YouTube needs a site address');return}
     if(!ready||!active||++attempts>=Math.min(3,queue.length||3)){
      error('Unavailable · try another station');return
     }
     notice='Unavailable · skipping…';show()
     clearTimeout(autoSkip)
     autoSkip=setTimeout(()=>{if(token===serial&&playing())advance(1,false)},900)
    })
   }
  }
  if(!currentList)options.videoId=queue[index][0]
  try{
   yt=new api.Player(node,options)
   const frame=yt.getIframe()
   frame.title='YouTube • '+artist()
   frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin')
  }catch{dispose();error('Player unavailable · K to retry')}
 }
 function sync(){
  muted=mode().muted
  const run=playing()
  if(!run){
   audio.pause();clearTimeout(slow)
   if(ready&&yt.getPlayerState()!==2)yt.pauseVideo()
  }
  show()
  if(!run)return
  if(stream()){if(ready)startVideo();else connect();return}
  if(audio.paused){
   const ticket=serial
   audio.play().catch(e=>{if(ticket===serial&&e.name!=='AbortError')error(e.name==='NotAllowedError'?'Press play to start':'Cannot play · try Next')})
  }
 }
 function local(){
  serial++;audio.pause()
  if(blob)URL.revokeObjectURL(blob)
  blob=''
  if(station===7){blob=URL.createObjectURL(savedFiles[index]);audio.src=blob}
  else audio.src='data:audio/mpeg;base64,'+ASSETS[queue[index][0]]
  volume();time()
 }
 function off(){
  dispose();active=small=false;station=-1;queue=[];currentList=''
  $('pauseMusic').textContent='Stations & volume';sync()
 }
 function advance(delta,user=true){
  if(station<0||!visible())return
  if(user)attempts=0
  clearTimeout(autoSkip)
  if(stream()&&(!ready||!roomy()||muted))return
  mediaError=notice='';active=true
  if(queue.length)index=wrap(index+delta,queue.length)
  if(stream()){

   if(currentList){if(delta>0)yt.nextVideo();else yt.previousVideo()}
   else yt.loadVideoById(queue[index][0])
   volume();monitor();show();time()
  }else{local();sync()}
 }
 function toggle(){
  if(station<0){open();return}
  clearTimeout(autoSkip)
  if(mediaError&&stream()){dispose()}
  mediaError=notice='';active=!active;sync()
 }
 function validate(){
  const addr=address(draft),online=draft!==0&&draft!==7
  $('linkError').hidden=draft!==6||!input.value.trim()||!!addr
  link.hidden=!online
  if(online){
   const url=addr||(draft===6?'https://music.youtube.com/':'https://music.youtube.com/watch?v='+stations[draft].tracks[chosen][0])
   link.href=url
   link.textContent=addr?'Open playlist in YouTube Music':draft===6?'Open YouTube Music':'Open song in YouTube Music'
  }
  tune.disabled=online&&(!web||!roomy())||draft===6&&!addr||draft===7&&!files.length
  $('fmHelp').textContent=online?
   !web?'Open the game via GitHub Pages or localhost to play YouTube here. You can also open it in a new tab.':
   !roomy()?'Use a larger window for the video player, or open YouTube Music separately.':
   'A visible YouTube player stays on screen. Some songs may be unavailable.':
   draft===7?'Files stay on this device. Select one or more songs.':'Plays offline. Use K to pause and [ or ] to change songs.'
  tune.textContent=mode().paused?'Resume & play':'Tune in'
  if(online&&!web)tune.textContent='Web only'
  else if(online&&!roomy())tune.textContent='Larger view needed'
 }
 function program(i){
  draft=i;chosen=station===i&&(i!==7||files===savedFiles)?index:0
  const items=trackList(i)
  Array.from(pick.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  $('stationName').textContent=stations[i].name
  $('medium').textContent=i===0?'Built in':i===7?'Local audio':i>4?'YouTube playlist':'YouTube · Art Tracks'
  $('personal').hidden=i!==6;$('playlist').hidden=i!==7
  songs.replaceChildren();songs.hidden=!items.length
  items.forEach((item,k)=>{
   const row=document.createElement('button'),num=document.createElement('span'),d=document.createElement('div'),title=document.createElement('strong'),by=document.createElement('small')
   num.textContent=String(k+1).padStart(2,'0');title.textContent=item[1];by.textContent=item[2]
   row.setAttribute('aria-pressed',k===chosen)
   row.onclick=()=>{songs.children[chosen]?.setAttribute('aria-pressed',false);chosen=k;row.setAttribute('aria-pressed',true);validate()}
   d.append(title,by);row.append(num,d);songs.append(row)
  })
  songs.scrollTop=0;validate()
  $('fmOff').hidden=station<0
  box.style.setProperty('--mark',(i+0.5)/stations.length*100+'%')
 }
 function open(){
  if(box.open||!['menu','play','pause'].includes(document.body.dataset.page))return
  mode().pauseIfDriving()
  box.showModal();program(station<0?0:station);sync()
 }
 stations.forEach(({name,sub,color},i)=>{
  const el=document.createElement('button')
  el.innerHTML='<svg class="album"><use href="#'+(['fmArt','fmPeaks','fmTape','fmField','fmStars'][i]||'radioIcon')+'"/></svg><span><strong></strong><small></small></span>'
  el.style.setProperty('--record',color)
  el.querySelector('strong').textContent=name;el.querySelector('small').textContent=sub
  el.onclick=()=>{program(i);if(innerWidth<661)$('stationName').scrollIntoView({block:'nearest'})}
  pick.append(el)
 })
 tune.onclick=()=>{
  if(tune.disabled)return
  const list=address(draft)?.split('list=')[1]||''
  if(station!==draft||chosen!==index||list!==currentList||draft===7&&files!==savedFiles||mediaError){
   dispose();station=draft;index=chosen;queue=trackList(draft);currentList=list
   if(station===6)save('playlist',address(6))
   if(station===7)savedFiles=files
   if(!stream())local()
  }
  active=true;small=false
  box.close();mode().listen()
 }
 $('fallback').onclick=()=>{dispose();station=index=0;queue=trackList(0);currentList='';active=true;small=false;local();mode().listen()}
 $('fmOff').onclick=()=>{off();box.close()}
 $('musicBack').onclick=()=>box.close()
 box.onclose=()=>{if(!box.open){document.activeElement?.blur();sync()}}
 link.onclick=off
 input.oninput=()=>{if(!input.value)save('playlist','');validate()}
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();tune.click()}}
 $('localSongs').onchange=e=>{
  if(!e.target.files?.length)return
  files=[...e.target.files];e.target.value='';program(7)
 }
 $('addFiles').onclick=()=>$('localSongs').click()
 $('openMusic').onclick=$('pauseMusic').onclick=$('tune').onclick=open
 $('packRadio').onclick=()=>{if(stream()){off();return}small=!small;show()}
 $('musicLevel').oninput=$('dial').oninput=e=>{level=Number(e.target.value);save('volume',String(level));volume()}
 $('dial').onchange=()=>$('dial').blur()
 play.onclick=toggle;$('musicPrev').onclick=()=>advance(-1)
 $('musicNext').onclick=audio.onended=()=>advance(1)
 audio.onerror=()=>{if(!stream()&&station>=0&&audio.hasAttribute('src'))error('Cannot play · try Next')}
 window.addEventListener('resize',()=>{if(box.open)validate();if(stream()&&roomy()===tube.hidden)sync()})
 document.addEventListener('visibilitychange',sync)
 volume();show()
 return {sync,open,toggle,advance,duck(){
   if(!level||!active)return
   clearTimeout(timer);ducked=true;volume()
   timer=setTimeout(()=>{ducked=false;volume()},475)
 }}
}

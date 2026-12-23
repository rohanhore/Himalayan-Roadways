// Only open an official music.youtube.com URL in the user's own tab.
// No network calls are made by the game.
export function playlistAddress(raw){
 const home='https://music.youtube.com/'
 if(!raw.trim())return home
 try{
  const url=new URL(raw.trim())
  if(url.protocol!=='https:'||url.username||url.password||!['music.youtube.com','www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(url.host))return null
  const list=url.searchParams.get('list')
  if(!list||!/^[-_a-zA-Z0-9]{2,200}$/.test(list))return null
  return home+'playlist?list='+list
 }catch{return null}
}

export function stereo($,playing){
 const audio=new Audio(),box=$('musicBox'),toggle=$('musicToggle'),skip=$('musicNext')
 let selection=[],index=0,active=false,url='',level=.22,ducked=false,timer
 function volume(){
  audio.volume=level*(ducked?.27:1)
 }
 function show(){
  toggle.hidden=selection.length===0
  skip.hidden=selection.length<2
  toggle.textContent=active?'Turn off':'Turn on'
  $('track').textContent=selection.length?(active?'':'Off · ')+(index+1)+' / '+selection.length+'  ·  '+selection[index].name:'Choose songs to play while driving. Files stay on this device.'
  $('openMusic').classList.toggle('chosen',active)
 }
 function failed(){
  active=false;show()
  $('track').textContent='This track could not play. Try another file or choose Next.'
 }
 function sync(){
  if(playing()&&active&&audio.paused){
   const live=url
   audio.play().catch(e=>{if(e.name!=='AbortError'&&live===url)failed()})
  }else if(!playing()||!active)audio.pause()
 }
 function select(i){
  audio.pause()
  if(url)URL.revokeObjectURL(url)
  index=i%selection.length
  url=URL.createObjectURL(selection[index])
  audio.src=url;active=true;volume();show();sync()
 }
 $('openMusic').onclick=$('pauseMusic').onclick=()=>box.showModal()
 $('musicBack').onclick=()=>box.close()
 $('addFiles').onclick=()=>$('localSongs').click()
 $('localSongs').onchange=e=>{
  if(!e.target.files?.length)return
  selection=[...e.target.files];e.target.value='';select(0)
 }
 $('musicLevel').oninput=e=>{level=Number(e.target.value)/100;volume()}
 toggle.onclick=()=>{active=!active;show();sync()}
 skip.onclick=audio.onended=()=>{if(selection.length)select(index+1)}
 audio.onerror=failed
 const link=$('ytOpen'),input=$('ytList')
 function validate(){
  const address=playlistAddress(input.value)
  if(address)link.href=address;else link.removeAttribute('href')
  link.textContent=input.value.trim()?'Open playlist ↗':'Open YouTube Music ↗'
  $('linkError').hidden=!!address
 }
 input.oninput=validate
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(link.href)link.click()}}
 link.onclick=()=>{if(link.href&&active){active=false;sync();show()}}
 validate();show()
 return {sync,duck(){
  if(!level)return
  clearTimeout(timer);ducked=true;volume()
  timer=setTimeout(()=>{ducked=false;volume()},475)
 }}
}

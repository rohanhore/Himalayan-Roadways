// GHAT III • youtube
window.GHAT.youtube = (()=>{
"use strict";
// Only a list ID is passed to the official player. Never forward a pasted URL or its other parameters.
function playlistId(txt){
 const input=txt.trim();
 let id=input;
 if(!/^[a-zA-Z0-9_-]{10,100}$/.test(input)){
  try{
   const u=new URL(/^[a-z]+:/i.test(input)?input:'https://'+input);
   if(!['https:','http:'].includes(u.protocol)||!/(^|\.)youtube\.com$|^youtu\.be$/i.test(u.hostname))return '';
   id=u.searchParams.get('list')||''
  }catch{return ''}
 }
 return /^[a-zA-Z0-9_-]{10,100}$/.test(id)?id:''
}
const embeddable=()=>location.protocol!=='file:'&&innerWidth>=935&&innerHeight>=475;
let apiLoading=null;
function connect(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(!apiLoading)apiLoading=new Promise((resolve,reject)=>{
  window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
  let js=document.createElement('script');js.src='https://www.youtube.com/iframe_api';
  js.onerror=()=>{apiLoading=null;js.remove();reject(Error('API unavailable'))};
  document.head.append(js)
 });
 return apiLoading
}
function videoDock($,stereo,resize,focus){
 let player=null,gen=0,restore=null,timer=null,ready=false,slow;
 const status=m=>$('ytStatus').textContent=m;
 function setStatus(){status('Press Play in YouTube, then return to the game to use the driving keys.')}
 function close(){
  if(!stereo.external)return;
  ++gen;clearTimeout(slow);clearTimeout(timer);restore=null;ready=false;
  try{player?.destroy()}catch{}
  player=null;$('ytSlot').replaceChildren();$('yt').hidden=true;
  document.body.classList.remove('youtube');stereo.external=false;stereo.onChange();resize()
 }
 function load(id){
  close();stereo.off=true;stereo.external=true;stereo.play();stereo.onChange();
  $('yt').hidden=false;document.body.classList.add('youtube');resize();setStatus();
  const f=document.createElement('iframe');f.id='tube';f.title='YouTube playlist';
  f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;
  f.referrerPolicy='strict-origin-when-cross-origin';
  f.src='https://www.youtube.com/embed?'+new URLSearchParams({listType:'playlist',list:id,origin:location.origin,enablejsapi:1,playsinline:1,controls:1});
  $('ytSlot').replaceChildren(f);
  $('ytGo').href='https://www.youtube.com/playlist?list='+id;
  const token=++gen;
  slow=setTimeout(()=>{if(!ready&&gen===token)status('If the player is blocked, open the playlist on YouTube or use local tracks.')},11000);
  connect().then(YT=>{
   if(token!==gen)return;
   player=new YT.Player('tube',{events:{
    onReady:e=>{if(token!==gen)return;ready=true;clearTimeout(slow);e.target.setVolume(24);setStatus()},
    onError:e=>{if(token!==gen)return;clearTimeout(slow);status('YouTube playback error '+e.data+'. Try an embeddable public playlist or open it on YouTube.')},
    onStateChange:e=>{if(token===gen&&e.data===1)status('Click Return to game after using the player. The horn lowers music temporarily.')}
   }})
  }).catch(()=>{if(token===gen)status('Use the YouTube volume control. If blocked, open the playlist on YouTube.')})
 }
 stereo.onLocal=close;
 stereo.onBlast=duration=>{
  if(!ready||!player?.getVolume)return;
  try{
   clearTimeout(timer);
   const now=player.getVolume();
   if(!restore||now!==restore.soft){
    restore={level:now,soft:Math.round(now*.16)};player.setVolume(restore.soft)
   }
   timer=setTimeout(()=>{
    if(ready&&restore&&player.getVolume()===restore.soft)player.setVolume(restore.level);
    restore=null
   },duration*1000+140)
  }catch{restore=null}
 };
 $('ytClose').onclick=()=>{close();focus(false)};
 $('ytFocus').onclick=()=>focus(true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready)player?.pauseVideo?.()});
 return {load,close}
}

return {playlistId, embeddable, videoDock};
})();

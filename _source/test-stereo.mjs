// Deterministic tests exercise the player bridge, including unavailable tracks.
// YouTube delivery, browser autoplay permissions and decoder support are live tests.
import assert from 'node:assert/strict'
import {playlistAddress,stereo,wrap,durationText} from './stereo.mjs'
import {stations} from './stations.mjs'
for(const p of ['https://music.youtube.com/playlist?list=PLshort12-4&si=test','https://youtube.com/watch?v=a&list=PLshort12-4','https://youtu.be/a?list=PLshort12-4'])assert.equal(playlistAddress(p),'https://music.youtube.com/playlist?list=PLshort12-4')
for(const p of ['','http://music.youtube.com/playlist?list=PL1','https://evil.example/?list=PL1','https://music.youtube.com/playlist?list=AAA%26BBB','javascript:alert(0)','https://music.youtube.com/?v=w','https://youtube.com.example.net/playlist?list=PL1'])assert.equal(playlistAddress(p),null)
const vids=stations.slice(1,5).flatMap(st=>st.tracks.map(row=>row[0]))
assert(vids.every(id=>/^[-\w]{11}$/.test(id)))
assert.equal(new Set(vids).size,23)
assert.equal(durationText(129.85),'2:09')
assert.equal(wrap(-1,3),2)
let muted=false,a,yt
const ui={},$=id=>ui[id]??=new Element()
class Element{
 constructor(){
  this.style={setProperty(){}}
  this.classList={toggle(){}}
  this.children=[];this.dataset={};this.value='';this.firstElementChild={style:{}}
 }
 setAttribute(k,v){this[k]=v}
 replaceChildren(...c){this.children=c}
 append(...c){this.children.push(...c)}
 querySelector(){return new Element()}
 showModal(){this.open=true}close(){this.open=false}
 click(){if(!this.disabled)this.onclick()}
}
class Player{
 constructor(node,{events,videoId,playerVars}){
  yt=this;this.events=events;this.id=videoId;this.list=playerVars.list;this.state=-1
  queueMicrotask(()=>events.onReady({target:this}))
 }
 getIframe(){return new Element()}
 getCurrentTime(){return 1}
 getDuration(){return 66}
 getPlayerState(){return this.state}
 setVolume(v){this.level=v}
 playVideo(){this.state=1;this.events.onStateChange({data:1})}
 pauseVideo(){this.state=2;this.events.onStateChange({data:2})}
 loadVideoById(id){this.id=id;this.playVideo()}
 destroy(){this.destroyed=true}
 nextVideo(){this.skips=(this.skips||0)+1}
 previousVideo(){this.skips--}
 setLoop(bool){this.loop=bool}
}
globalThis.Audio=class{
 constructor(){a=this;this.paused=true}
 pause(){this.paused=true}
 async play(){this.paused=false}
 load(){}
 removeAttribute(k){delete this[k]}
}
const listeners={}
Object.assign(globalThis,{location:{protocol:'https:',origin:'https://example.com'},window:{YT:{Player},addEventListener(k,fn){listeners[k]=fn}},
 innerWidth:1270,innerHeight:720,ASSETS:{kufri:'abc',sutlej:'xyz'},
 document:{createElement:()=>new Element(),body:new Element(),addEventListener(k,fn){listeners[k]=fn}},
 setInterval:()=>{},localStorage:{getItem:()=>null,setItem(){}}})
const page=s=>{document.body.dataset.page=s;player.sync()}
const player=stereo($,()=>({muted,pauseIfDriving(){if(document.body.dataset.page==='play')page('pause')},listen(){page('play')}}))
const choose=i=>{player.open();$('stations').children[i].click()}
const launch=async()=>{$('tunePlay').click();await new Promise(r=>setImmediate(r))}
page('menu');choose(0);await launch()
assert.equal(a.paused,false);assert.match($('track').textContent,/Kufri/);assert.equal(a.volume,.24)
player.duck();assert(a.volume<.07)
$('musicLevel').oninput({target:{value:'53'}});await new Promise(r=>setTimeout(r,500));assert.equal(a.volume,.53)
player.advance(-1);assert.match($('track').textContent,/Sutlej/)
page('checkpoint');assert(a.paused);page('play');assert(!a.paused)
muted=true;player.sync();assert(a.paused);muted=false;player.sync();assert(!a.paused)
choose(7)
const tracks=['chai','valley'].map(name=>Object.assign(new Blob(['clip']),{name}))
$('localSongs').onchange({target:{files:tracks}});await launch()
assert.match($('track').textContent,/chai/);a.onended();assert.match($('track').textContent,/valley/)
choose(1);await launch();assert(a.paused);assert.equal(yt.id,vids[0]);assert.equal(yt.level,53)
assert(!ui.tube.hidden);const same=yt
player.advance(1);assert.equal(yt.id,vids[1])
yt.events.onStateChange({data:0});assert.equal(yt.id,vids[2])
page('pause');assert.equal(yt.state,2);page('play');assert.equal(yt.state,1);assert.equal(yt,same)
document.hidden=true;listeners.visibilitychange();assert.equal(yt.state,2)
document.hidden=false;listeners.visibilitychange();assert.equal(yt.state,1)
innerWidth=550;listeners.resize();assert.equal(yt.state,2);assert(ui.tube.hidden)
innerWidth=1210;listeners.resize();assert.equal(yt.state,1)
player.duck();assert(yt.level<16)
choose(6);$('ytList').value='https://music.youtube.com/playlist?list=PLtest-123&si=test';$('ytList').oninput()
await launch();assert(same.destroyed);assert.equal(yt.list,'PLtest-123');assert(yt.loop)
player.advance(1);assert.equal(yt.skips,1);player.advance(-1);assert.equal(yt.skips,0)
yt.events.onAutoplayBlocked();assert.match(ui.singer.textContent,/Press play/)
player.toggle();assert.equal(yt.state,1)
yt.events.onError({data:153});assert(!ui.fallback.hidden);ui.fallback.click()
assert(yt.destroyed);assert(!a.paused);assert.match(ui.track.textContent,/Kufri/)
choose(5);assert(ui.ytOpen.href.endsWith(stations[5].list));await launch()
assert.equal(yt.list,stations[5].list)
choose(0);$('fmOff').click();assert(yt.destroyed);assert(ui.radio.hidden);assert(a.paused)
console.log('FM controls, URL parsing, 23 track IDs, local files, volume ducking, player events, visibility and fallback passed')

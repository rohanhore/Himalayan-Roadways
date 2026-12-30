import assert from 'node:assert/strict'
import fs from 'node:fs'
import {stereo} from './stereo.mjs'
import {fileInfo,tracks,tags,cueAt} from './stations.mjs'
assert.deepEqual(fileInfo('01 Anu - Home.mp3'),{artist:'Anu',title:'Home'})
assert.deepEqual(fileInfo('01. Singer – Name.m4a'),{artist:'Singer',title:'Name'})
assert.deepEqual(fileInfo('My_Song.flac'),{title:'My Song',artist:''})
assert.equal(cueAt(null,0),'1500')
assert.equal(cueAt(null,13000),'1800')
assert.equal(cueAt(null,19000),undefined)
assert.equal(cueAt(4001,3999),undefined)
for(const [d,id] of [[4000,16],[8666.67,17],[13000,18],[17000,19],[20333.34,20]]){
 assert.equal(cueAt(d-.1,d+.1),id+'00')
 assert.equal(cueAt(d+.1,d+5),undefined)
}
function tagFrame(key,value){
 const raw=Buffer.from(value)
 return Buffer.concat([Buffer.from(key),Buffer.from([0,0,0,raw.length+1,0,0,3]),raw])
}
const frames=Buffer.concat([tagFrame('TIT2','पहाड़ी सफ़र'),tagFrame('TPE1','Test Singer')])
const audio=fs.readFileSync('../music/effects/tune.mp3')
const mp3=audio.subarray(audio.toString('ascii',0,3)==='ID3'?10+audio.subarray(6,10).reduce((n,x)=>n*128+x,0):0)
const tagged=new File([Buffer.from('ID3'),new Uint8Array([4,0,0,0,0,0,frames.length]),frames,mp3],'02.mp3',{type:'audio/mpeg'})
const plain=new File([mp3],'10 Mira - Take Two.mp3',{type:'audio/mpeg'})
assert.deepEqual(await tags(tagged,fileInfo(tagged.name)),{title:'पहाड़ी सफ़र',artist:'Test Singer'})
assert.deepEqual(await tags(plain,fileInfo(plain.name)),{title:'Take Two',artist:'Mira'})
assert.deepEqual(tracks([plain,new File(['ignore'],'cover.png'),tagged],{}).map(x=>x.file),[tagged,plain])
const clips=[],listeners={},ui={},$=id=>ui[id]??=new Element()
class Element{
 constructor(){this.style={setProperty(){}};this.classList={toggle(){}};this.children=[];this.dataset={}}
 setAttribute(k,v){this[k]=v}
 replaceChildren(...c){this.children=c}
 append(...c){this.children.push(...c)}
 querySelectorAll(){return this.children}
 addEventListener(){}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 click(){this.onclick()}
}
class Audio{
 constructor(src){this.src=src;this.paused=true;clips.push(this)}
 load(){this.error=null;this.paused=true}
 pause(){this.paused=true}
 async play(){this.paused=false;this.onplaying?.()}
 removeAttribute(k){delete this[k]}
}
Object.assign(globalThis,{location:{protocol:'file:'},Audio,
 window:{addEventListener(k,fn){listeners[k]=fn}},document:{createElement:()=>new Element(),addEventListener(){}},
 ASSETS:{homeTheme:'welcome',fm:JSON.parse(fs.readFileSync('songs.json')).map(({file,...track})=>({...track,src:'music/tracks/'+file+'.mp3'})),tune:'tune'}})
const cache=JSON.parse(fs.readFileSync('meters.json'))
for(const song of ASSETS.fm)song.meter=cache[song.src.split('/').pop().slice(0,-4)]
$('chipMeter').children=Array.from({length:10},()=>new Element())
const state={mode:'menu',muted:false,listen(){this.muted=false},pauseIfDriving(){this.mode='pause'},resume(){this.mode='play'}}
const player=stereo($,()=>state)
const [music]=clips
assert(music.paused)
player.page(null)
assert(!music.paused,'Home tries playback before a gesture')
music.pause()
listeners.pointerdown()
assert(!music.paused,'A gesture retries a browser-blocked start')
assert.equal($('track').textContent,'Valley Ki Dhun')
const quiet=music.volume
state.mode='play'
const r={s:0,stage:0,started:true,splits:[],elapsed:1,cup:{}}
player.page(r);player.sync()
assert(music.volume>quiet)
assert.equal($('track').textContent,'Shaam in Shimla')
assert.equal($('songs').children.length,7)
assert.equal($('playingRaga').textContent,'Raga Marwa')
const level=music.volume
assert.equal($('radio').hidden,false)
assert.equal($('chipBand').textContent,'Pahaadi FM')
assert.equal($('chipDetail').textContent,'Raga Marwa')
assert.equal($('chipTrack').textContent,'Shaam in Shimla')
assert.equal($('chipStatus').textContent,'Now playing')
music.duration=110;music.currentTime=17.3;player.visual()
assert.equal($('chipTime').textContent,'0:17')
assert($('chipMeter').children.some(c=>parseFloat(c.style.height)>10))
$('chipToggle').click();assert(music.paused)
assert.equal($('chipStatus').textContent,'Paused')
assert.equal($('radio').dataset.active,'false')
$('chipToggle').click();assert(!music.paused)
$('dashLevel').oninput({target:{value:31}});assert.equal($('musicLevel').value,31)
$('dashLevel').oninput({target:{value:Math.round(level*100)}})
player.tick(r)
const voice=()=>clips.at(-1)
const plays=(file,lang='hindi')=>assert.equal(voice().src,'music/rj/mira/'+lang+'/'+file+'.mp3')
const end=()=>voice().onended()
assert.equal($('chipTrack').textContent,'RJ Mira')
assert.equal($('chipStatus').textContent,'On air')
plays('1500');assert.equal(music.volume,level*.12);assert(voice().volume>.85&&!music.paused)
state.mode='pause';player.page(r);player.sync();assert(voice().paused)
state.mode='play';player.page(r);player.sync();assert(!voice().paused)
end();assert.equal(music.volume,level)
assert.equal($('chipTrack').textContent,'Shaam in Shimla')
const count=clips.length
r.s=2500;player.tick(r);assert.equal(clips.length,count)
r.s=4001;player.tick(r);plays('1600');end()
r.s=3900;player.tick(r);r.s=4010;player.tick(r);assert.equal(clips.length,count+1)
r.s=3000;player.rewind(r);player.page(r);r.s=4010;player.tick(r);assert.equal(clips.length,count+2);plays('1600');end()
$('rjLanguage').value='english';$('rjLanguage').onchange({target:$('rjLanguage')});assert.equal($('rjLanguage').value,'english')
r.s=8667;player.tick(r);plays('1700','english')
voice().onerror();assert.equal(music.volume,level)
r.s=13000;r.pending=true;r.stage=4;r.started=false
player.tick(r);state.mode='checkpoint';player.page(r)
state.mode='play';r.pending=false;player.page(r);player.tick(r);assert.equal(clips.length,count+3)
r.started=true;r.s+=.001;player.tick(r);plays('1800','english');end()
r.s=17001;player.tick(r);plays('1900','english');end()
r.s=20334;player.tick(r);plays('2000','english')
state.mode='done';r.result='arrived';r.s=21000;player.page(r);player.sync();assert(!voice().paused)
const lastHour=clips.length
end();assert.equal(clips.length,lastHour);assert($('skipFarewell').hidden)
function start(s,stage=0){
 const next={s,stage,started:true,splits:[],elapsed:0}
 state.mode='play';player.page(next);player.tick(next);return next
}
function finish(r,s,result){
 r.s=s;r.result=result;state.mode='done';player.page(r);player.sync()
}
const loop=start(0)
plays('1500','english');player.rewind(loop);player.page(loop);player.tick(loop);plays('1500','english');end()
const morningPlay=(key,lang='english')=>assert.equal(voice().src,'music/rj/tara/'+lang+'/'+key+'.mp3')
const night={s:0,stage:0,path:{night:true},started:true}
const opening=clips.length;player.page(night);player.tick(night);assert.equal(clips.length,opening);assert.equal($('track').textContent,'Kinnaur First Light')
assert.equal($('songs').children.length,7)
assert.equal($('playingRaga').textContent,'Raga Ahir Bhairav')
for(const [s,key] of [[634,'0500'],[3400,'0600'],[6239,'0700'],[8943,'0800'],[11575,'0900'],[14060,'1000'],[17100,'1100'],[20220,'1200']]){
 night.s=s;player.tick(night);morningPlay(key)
 assert.equal($('chipTrack').textContent,'RJ Tara')
 end()
}
let heardNoon=clips.length
finish(night,21000,'arrived')
assert.equal(clips.length,heardNoon)
state.mode='play'
for(const auto of [true,false]){
 const finalLeg={auto,s:17100,stage:6,path:{night:true},started:true}
 player.page(finalLeg)
 for(let attempt=0;attempt<2;attempt++){
  if(attempt){finalLeg.s=17100;player.rewind(finalLeg);player.page(finalLeg)}
  player.tick(finalLeg);morningPlay('1100');end()
  const prior=clips.length
  finalLeg.s=20219.99;player.tick(finalLeg);assert.equal(clips.length,prior)
  finalLeg.s=20220;player.tick(finalLeg);morningPlay('1200');assert(!voice().paused)
  finalLeg.s=20999;player.tick(finalLeg);assert.equal(clips.length,prior+1)
  if(!attempt)end()
 }
 const total=clips.length
 finish(finalLeg,21000,'arrived')
 assert(!voice().paused);end();assert.equal(clips.length,total)
 state.mode='play'
}
const skipped={s:20290,stage:6,path:{night:true},started:true}
const countSkipped=clips.length
player.page(skipped);player.tick(skipped);finish(skipped,21000,'arrived')
assert.equal(clips.length,countSkipped)
state.mode='play'
const late={s:13300,stage:5,path:{night:true},started:true}
const before=clips.length
player.page(late);player.tick(late);assert.equal(clips.length,before)
late.s=14821;player.tick(late);morningPlay('1000');end()
late.s=13300;player.rewind(late);player.page(late);late.s=14821;player.tick(late);morningPlay('1000');end()
assert.equal(clips.length,before+2)
const base=clips.length
finish(start(2600),3000,'arrived')
finish(start(20500,6),20999,'broken')
const race=start(2550)
for(const [stage,s] of [[2,9380],[6,20500]]){
 Object.assign(race,{stage,s});player.page(race);player.tick(race)
}
assert.equal(clips.length,base)
finish(race,21000,'arrived');assert.equal(clips.length,base)
const tour=start(12999,3)
tour.stage=4;tour.s=13000.01;player.tick(tour);plays('1800','english');end()
player.toggle();tour.s=17000;player.tick(tour);player.toggle();player.tick(tour)
assert.equal(clips.length,base+1)
$('rjEnabled').onchange({target:{checked:false}})
start(0);assert.equal(clips.length,base+1)
$('tripHindi').click()
assert.equal($('rjLanguage').value,'hindi')
assert.equal($('warRJ').checked,false)
$('warEnglish').click()
assert.equal($('tripEnglish')['aria-pressed'],'true')
assert.equal($('rjEnabled').checked,false)
$('warHindi').click()
$('tripRJ').onchange({target:{checked:true}})
assert($('rjEnabled').checked)
assert.equal($('warHindi')['aria-pressed'],'true')
player.open();assert.equal(state.mode,'pause')
$('clipTrip').value='return';$('clipTrip').onchange()
assert.equal($('clipTime').children.length,8)
assert.equal($('rjLabel').textContent,'RJ Tara')
$('clipTest').click();morningPlay('0500','hindi');end()
$('clipTrip').value='outward';$('clipTrip').onchange()
$('clipTime').value='1500';$('clipTest').click();plays('1500');end()
$('localClips').onchange({target:{files:[new File([mp3],'1500.mp3'),plain]}})
$('clipTest').click();assert(voice().src.startsWith('blob:'))
$('clipTest').click();assert(voice().paused)
$('originals').click()
assert.equal($('track').textContent,'Shaam in Shimla')
assert.equal($('songs').children.length,7)
const rotations=[]
for(const night of [false,true]){
 const trip={stage:0,s:1,started:true,path:{night}}
 state.mode='play';player.page(trip);player.tick(trip)
 const rotation=new Set()
 for(let i=0;i<14;i++){
  assert($('playingRaga').textContent.startsWith('Raga '))
  const selected=ASSETS.fm.find(song=>song.title===$('track').textContent)
  assert.equal(selected.src,music.src)
  assert.equal(selected.shift,night?'morning':'evening')
  assert.equal('Raga '+selected.raga,$('playingRaga').textContent)
  rotation.add($('track').textContent);music.onended()
 }
 assert.equal(rotation.size,7)
 rotations.push(rotation)
}
assert(![...rotations[0]].some(s=>rotations[1].has(s)))
state.mode='pause'
$('pickFolder').onchange({target:{files:[plain,tagged]}})
for(let i=0;i<20&&$('singer').textContent!=='Test Singer';i++)await new Promise(resolve=>setTimeout(resolve,5))
assert.equal($('track').textContent,'पहाड़ी सफ़र')
assert.equal($('singer').textContent,'Test Singer')
assert(music.src.startsWith('blob:'))
player.advance()
assert.equal($('track').textContent,'Take Two');assert.equal($('singer').textContent,'Mira')
const oldSource=music.src
$('pickFiles').onchange({target:{files:[new File([mp3],'03 - Snow.mp3',{type:'audio/mpeg'})]}})
assert.equal(music.src,oldSource)
assert.equal($('songs').children.length,3)
$('shuffle').onchange({target:{checked:true}})
const heard=new Set([$('track').textContent])
for(let i=1;i<3;i++){music.onended();heard.add($('track').textContent)}
assert.equal(heard.size,3)
$('tunePlay').click();assert.equal(state.mode,'play')
const ownMusic=music.src
const drive=start(0)
assert(voice().src.startsWith('blob:'))
assert.equal(music.src,ownMusic)
assert(!music.paused)
assert.equal(music.volume,level*.12)
$('rjEnabled').onchange({target:{checked:false}});assert(voice().paused)
assert.equal(music.volume,level)
const offCount=clips.length
drive.s=4001;player.tick(drive)
assert.equal(clips.length,offCount);assert.equal(music.volume,level)
player.toggle();assert(music.paused)
player.toggle();assert(!music.paused)
state.muted=true;player.sync();assert(music.paused)
assert.equal($('chipStatus').textContent,'Muted')
assert.equal($('chipBand').textContent,'My Music')
assert.equal($('chipTrack').textContent,$('track').textContent)
$('fmOff').click();assert($('radio').hidden)
$('fmOff').click();assert(!$('radio').hidden)
console.log('Now playing, cabin dial, meter, folder, ID3, Unicode, untagged audio, playback, controls, missing tracks and hourly radio in both languages passed')

import assert from 'node:assert/strict'
import fs from 'node:fs'
import {stereo} from './stereo.mjs'
import {fileInfo,tracks,tags,cueAt,stations} from './stations.mjs'
assert.deepEqual(fileInfo('01 Anu - Home.mp3'),{artist:'Anu',title:'Home'})
assert.deepEqual(fileInfo('01. Singer – Name.m4a'),{artist:'Singer',title:'Name'})
assert.deepEqual(fileInfo('My_Song.flac'),{title:'My Song',artist:''})
assert.equal(stations.length,5)
assert.equal(cueAt(3549,3551,true,1),'forest')
assert.equal(cueAt(3549,3551,false,1),null)
assert.equal(cueAt(19170,19173,true,2),undefined)
assert.equal(cueAt(13659,13661,true,2),'dusk')
assert.equal(cueAt(13659,13661,true,3),'evening')
function tagFrame(key,value){
 const raw=Buffer.from(value)
 return Buffer.concat([Buffer.from(key),Buffer.from([0,0,0,raw.length+1,0,0,3]),raw])
}
const frames=Buffer.concat([tagFrame('TIT2','पहाड़ी सफ़र'),tagFrame('TPE1','Test Singer')])
const audio=fs.readFileSync('../music/rj/hello.mp3')
const mp3=audio.subarray(audio.toString('ascii',0,3)==='ID3'?10+audio.subarray(6,10).reduce((n,x)=>n*128+x,0):0)
const tagged=new File([Buffer.from('ID3'),new Uint8Array([4,0,0,0,0,0,frames.length]),frames,mp3],'02.mp3',{type:'audio/mpeg'})
const plain=new File([mp3],'10 Meera - Take Two.mp3',{type:'audio/mpeg'})
assert.deepEqual(await tags(tagged,fileInfo(tagged.name)),{title:'पहाड़ी सफ़र',artist:'Test Singer'})
assert.deepEqual(await tags(plain,fileInfo(plain.name)),{title:'Take Two',artist:'Meera'})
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
 load(){this.error=null}
 pause(){this.paused=true}
 async play(){this.paused=false}
 removeAttribute(k){delete this[k]}
}
Object.assign(globalThis,{location:{protocol:'file:'},Audio,
 window:{addEventListener(k,fn){listeners[k]=fn}},document:{createElement:()=>new Element(),addEventListener(){}},
 ASSETS:{rj:{hello:'hello',wars:'wars',apples:'apples',gate:'gate',slide:'slide',trouble:'trouble'},kufri:'first',sutlej:'second',tune:'tune'}})
$('stations').replaceChildren(...Array.from({length:4},()=>new Element()))
const state={mode:'menu',muted:false,listen(){this.muted=false},pauseIfDriving(){this.mode='pause'},resume(){this.mode='play'}}
const player=stereo($,()=>state)
const [music,voice]=clips
assert(music.paused)
listeners.pointerdown()
assert.equal($('track').textContent,'Sutlej Afterglow')
const quiet=music.volume
state.mode='play'
const r={s:0,stage:0,started:true,splits:[],elapsed:1,cup:{}}
player.page(r);player.sync()
assert(music.volume>quiet)
const level=music.volume
player.tick(r,false)
assert(voice.src.endsWith('wars'));assert(music.volume<level)
player.say('gate',1);assert(voice.src.endsWith('gate'))
player.say('trouble',2);assert(voice.src.endsWith('trouble'))
voice.onended();assert.equal(music.volume,level)
player.open();assert.equal(state.mode,'pause')
$('stations').children[0].click()
for(let i=1;i<=7;i++){
 assert(music.src.endsWith('0'+i+'.mp3'))
 music.error=true;music.onerror()
}
assert.match($('fmHelp').textContent,/no playable files/)
assert.equal($('track').textContent,'Kufri Swing')
$('pickFolder').onchange({target:{files:[plain,tagged]}})
for(let i=0;i<20&&$('singer').textContent!=='Test Singer';i++)await new Promise(resolve=>setTimeout(resolve,5))
assert.equal($('track').textContent,'पहाड़ी सफ़र')
assert.equal($('singer').textContent,'Test Singer')
assert(music.src.startsWith('blob:'))
player.advance()
assert.equal($('track').textContent,'Take Two');assert.equal($('singer').textContent,'Meera')
$('tunePlay').click();assert.equal(state.mode,'play')
$('rj').onchange({target:{checked:false}})
player.say('slide',1);assert(voice.paused)
player.toggle();assert(music.paused)
player.toggle();assert(!music.paused)
state.muted=true;player.sync();assert(music.paused)
console.log('Folder, ID3, Unicode, untagged audio, playback, controls, missing tracks and RJ events passed')

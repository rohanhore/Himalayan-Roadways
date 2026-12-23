import {strict as assert} from 'node:assert'
import {playlistAddress,stereo} from './stereo.mjs'
for(const p of ['https://music.youtube.com/playlist?list=PLshort12-4&si=test','https://youtube.com/watch?v=a&list=PLshort12-4','https://youtu.be/a?list=PLshort12-4'])assert.equal(playlistAddress(p),'https://music.youtube.com/playlist?list=PLshort12-4')
for(const p of ['http://music.youtube.com/playlist?list=PL1','https://evil.example/?list=PL1','https://music.youtube.com/playlist?list=AAA%26BBB','javascript:alert(0)','https://music.youtube.com/?v=w','https://youtube.com.example.net/playlist?list=PL1'])assert.equal(playlistAddress(p),null)
let active=false,a
globalThis.Audio=class{
 constructor(){a=this;this.paused=true}
 pause(){this.paused=true}
 async play(){this.paused=false}
}
const ui={},el=id=>ui[id]??={value:'',classList:{toggle(){}}}
const player=stereo(el,()=>active)
let tracks=['chai','valley'].map(name=>Object.assign(new Blob(['clip']),{name}))
ui.localSongs.onchange({target:{files:tracks}})
assert(a.paused);active=true;player.sync();assert(!a.paused);assert.equal(a.volume,.22)
player.duck();assert(a.volume<.07);await new Promise(r=>setTimeout(r,500));assert.equal(a.volume,.22)
ui.musicLevel.oninput({target:{value:'53'}});assert.equal(a.volume,.53)
a.onended();assert.match(ui.track.textContent,/valley/);ui.musicNext.onclick();assert.match(ui.track.textContent,/chai/)
active=false;player.sync();assert(a.paused);active=true;player.sync();assert(!a.paused)
ui.ytOpen.onclick();assert(a.paused);assert.equal(ui.musicToggle.textContent,'Turn on')
console.log('Playlist URL conversion, file queue, ducking, volume, skip, pause and switching sources OK')

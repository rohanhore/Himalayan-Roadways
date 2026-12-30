import * as T from 'three'
import {prologue} from './prologue.mjs'
import {edition} from './news-case.mjs'
const $=id=>document.getElementById(id),desk=$('newsDesk'),curtain=$('curtain'),start=$('start')
let renderer,film,newsBell,bellOutput,muted=false
const current=edition(Math.floor(Math.random()*4294967296))
// The packer supplies the same station bell as the full game.
/*BELL*/
function size(){
 if(!renderer)return
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(1750000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false)
}
function done(finished=false){
 film?.stop();film=null;quietBell()
 desk.replaceChildren();desk.hidden=true;curtain.hidden=false
 $('place').textContent=finished?'Chapter 1   /   04:45 AM':'Kalpa Bus Stand   /   04:00 AM'
 $('heading').textContent=finished?'Depart towards Shimla':'Tomorrow’s News'
 $('detail').textContent=finished?'The prologue ends here. The drive continues in Himalayan Roadways.':'A Himalayan Roadways prologue'
 start.textContent=finished?'Replay prologue':'Play prologue'
 start.focus({preventScroll:true})
}
function begin(){
 unlockChimes()
 try{
  renderer??=new T.WebGLRenderer({canvas:$('view'),antialias:true})
  size()
 }catch{$('detail').textContent='Open this preview in a browser with WebGL 2.';return}
 curtain.hidden=true;desk.hidden=false;desk.focus()
 film=prologue(desk,{
  audio:()=>newsBell,renderer:()=>renderer,muted:()=>muted,mute:()=>{muted=!muted;if(muted)quietBell();else unlockChimes()},
  chime:chimes
 },current,()=>done(true),()=>done(),false)
}
window.addEventListener('resize',size)
window.addEventListener('keydown',e=>{
 if(!film||e.altKey||e.ctrlKey||e.metaKey)return
 if(['Space','Enter','KeyE','Escape'].includes(e.code))e.preventDefault()
 if(!e.repeat)film.handle(e.code)
})
start.onclick=begin


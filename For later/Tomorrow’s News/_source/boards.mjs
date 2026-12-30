import {surface} from './mesh.mjs'

// Cached materials are shared by many shops across the two terrain banks.
// Refresh their canvas in place, including any boards already in the scene.
let english=false
const boards=new Map()
export function setBoardLanguage(lang){
 const next=lang==='english'
 if(english===next)return
 english=next
 for(const [map,paint] of boards){
  const canvas=map.image
  paint(canvas.getContext('2d'),canvas.width,canvas.height)
  map.needsUpdate=true
 }
}
function board(w,h,paint){
 const draw=(g,w,h)=>{
  g.save()
  paint(g,w,h)
  g.restore()
 }
 const map=surface(w,h,draw)
 boards.set(map,draw)
 map.addEventListener('dispose',()=>boards.delete(map))
 return map
}
function type(g,text,face,size,x,y,width){
 g.font='700 '+size+'px '+face
 g.fillText(text,x,y,width)
}
export function roadSign(hi,en,base,ink){
 return board(512,220,g=>{
  g.scale(2/3,2/3)
  g.fillStyle=base;g.fillRect(0,0,768,330)
  g.strokeStyle=ink;g.lineWidth=8;g.strokeRect(12,12,744,306)
  g.fillStyle=ink;g.textAlign='center'
  if(english){
   type(g,en,'Title',129,384,153,701)
   type(g,hi,'Shop',83,384,270,695)
  }else{
   type(g,hi,'Shop',118,384,159,704)
   type(g,en,'Title',78,384,262,700)
  }
 })
}
export function stopSign(hi,en){
 return board(512,320,(g,w,h)=>{
  g.fillStyle='#ffcd42';g.fillRect(0,0,w,h)
  g.fillStyle='#102f30';g.fillRect(10,10,w-20,h-20)
  g.fillStyle='#ffcd42';g.fillRect(20,20,w-40,92)
  g.textAlign='center';g.fillStyle='#102f30'
  type(g,'BUS STOP','Title',76,256,92,460)
  g.fillStyle='#fff3db'
  if(english){
   type(g,en,'Title',102,256,212,460)
   type(g,hi,'Shop',65,256,287,458)
  }else{
   type(g,hi,'Shop',89,256,213,460)
   type(g,en,'Title',70,256,289,461)
  }
 })
}

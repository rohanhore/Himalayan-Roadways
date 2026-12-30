// Capture a separate pointer for every control. Drag distance from the
// initial contact gives a continuous steering input even off the wheel.
export const touchDevice=()=>typeof window!=='undefined'&&
 (navigator.maxTouchPoints>0||window.matchMedia('(any-pointer: coarse)').matches||document.body?.classList.contains('touchDrive'))
export function touchControls($,press,release,turn){
 const pad=$('steerPad'),wheel=$('rim'),held=new Map()
 let steering=null,x=0,travel=64
 function show(){
  document.body.classList.add('touchDrive')
 }
 if(touchDevice())show()
 // A held pedal or a final horn tap can open a results dialog before
 // pointerup. Its compatibility click must not activate a new menu button.
 let fromControls=false
 window.addEventListener('click',e=>{
  if(fromControls&&e.detail>0){
   e.preventDefault();e.stopImmediatePropagation()
  }
  fromControls=false
 },true)
 $('touch').addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
 window.addEventListener('pointerdown',e=>{
  fromControls=!!e.target.closest?.('#touch')
  if(e.pointerType==='touch'&&!document.body.classList.contains('touchDrive'))show()
 },true)
 const move=e=>{
  if(e.pointerId!==steering)return
  const distance=e.clientX-x,amount=Math.min(1,Math.max(0,(Math.abs(distance)-3)/travel))
  const value=Math.sign(distance)*(.43*amount+.57*amount*amount)
  wheel.style.transform='rotate('+(value*128)+'deg)'
  turn(value)
 }
 function finish(id){
  const target=held.get(id)
  if(!target)return
  held.delete(id)
  target.classList.remove('pressed')
  if(steering===id){
   steering=null
   wheel.style.transform=''
   turn(0)
  }else release(target.dataset.input)
  if(target.hasPointerCapture(id))target.releasePointerCapture(id)
 }
 for(const control of [pad,...document.querySelectorAll('#touch button')]){
  control.onpointerdown=e=>{
   e.preventDefault()
   if(control.classList.contains('pressed'))return
   control.setPointerCapture(e.pointerId)
   held.set(e.pointerId,control)
   control.classList.add('pressed')
   if(control===pad){
    steering=e.pointerId;x=e.clientX
    travel=Math.min(86,Math.max(45,innerWidth*.093))
    move(e)
   }else press(control.dataset.input)
  }
  control.onpointercancel=control.onpointerup=control.onlostpointercapture=e=>finish(e.pointerId)
  control.oncontextmenu=e=>e.preventDefault()
 }
 pad.onpointermove=move
 function clear(){for(const id of [...held.keys()])finish(id)}
 window.addEventListener('resize',clear)
 return clear
}

import * as T from 'three'
import {at} from './drive.mjs'

// Draw just one narrow strip in the existing WebGL buffer before the main
// view clears it. Cache a mirrored copy between updates. No extra GL context.
export function rearView($){
 const lens=$('gpMirror'),panel=$('mirrorFrame'),ctx=lens.getContext('2d',{alpha:false})
 const camera=new T.PerspectiveCamera(30,4,.24,4300)
 const target=new T.Vector3(),vp=new T.Vector4(),clip=new T.Vector4()
 let last=-1,previous=null,active=true
 try{active=localStorage.getItem('hr.mirror')!=='0'}catch{}
 const toggle=$('mirrorSwitch')
 toggle.checked=active
 toggle.onchange=()=>{
  active=toggle.checked
  try{localStorage.setItem('hr.mirror',active?'1':'0')}catch{}
 }
 return (renderer,scene,hero,r,visible,time,performanceMode)=>{
  const show=active&&visible&&!!r.gp&&!r.gp.count&&!r.fall&&!r.result
  panel.hidden=!show
  if(!show){previous=null;return}
  const narrow=innerWidth<761||innerHeight<520
  const rate=performanceMode?6:narrow?9:13
  if(previous===r&&time-last<1/rate)return
  previous=r;last=time
  const src=renderer.domElement,scale=renderer.getPixelRatio()
  const w=Math.min(src.width,4*Math.floor(src.height/2),performanceMode?240:narrow?324:448)
  const h=Math.floor(w/4)
  if(w<4)return
  const point=(metres,d,y)=>at(r.u+metres,-d,y)
  camera.position.fromArray(point(4.4,r.d,3.26))
  target.fromArray(point(20,r.d*.87-r.heading*5,1.18))
  camera.lookAt(target)
  const oldHero=hero.visible,scissor=renderer.getScissorTest()
  renderer.getViewport(vp);renderer.getScissor(clip)
  try{
   hero.visible=false
   renderer.setScissorTest(true)
   renderer.setScissor(0,0,w/scale,h/scale)
   renderer.setViewport(0,0,w/scale,h/scale)
   renderer.render(scene,camera)
   if(lens.width!==w||lens.height!==h){lens.width=w;lens.height=h}
   ctx.setTransform(-1,0,0,1,w,0)
   ctx.drawImage(src,0,src.height-h,w,h,0,0,w,h)
  }finally{
   hero.visible=oldHero
   renderer.setViewport(vp);renderer.setScissor(clip);renderer.setScissorTest(scissor)
  }
 }
}


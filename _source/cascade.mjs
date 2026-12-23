import * as T from 'three'
import {Batch} from './mesh.mjs'
import {at,route,rng} from './drive.mjs'

// A stream bending around three shelves. Time on a falling sheet follows
// the square root of the distance fallen, so the streaks speed up as they drop.
export function streamMaterial(rock,clock){
 const sheets=new T.MeshBasicMaterial({map:rock,side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true})
 sheets.forceSinglePass=true
 sheets.onBeforeCompile=s=>{
  s.uniforms.seconds=clock
  s.fragmentShader='uniform float seconds;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 c=vMapUv;
   vec2 flow=vec2(c.x+.023*sin(17.*c.y+seconds*2.),c.y-seconds);
   float turbulence=texture2D(map,flow*vec2(.47,.59)).g;
   float veins=texture2D(map,flow*vec2(.38,.055)+turbulence*.22).r;
   float foam=texture2D(map,flow*vec2(.93,.35)+vec2(veins*.036,turbulence*.27)).b;
   float rim=smoothstep(-.12,.23,min(c.x,1.-c.x)+.54*veins-.146);
   float fleck=clamp(.09+turbulence*1.04+veins*.65+foam*1.54,0.,1.);
   diffuseColor.rgb*=mix(vec3(.22,.38,.381),vec3(.91,.854,.81),fleck);
   diffuseColor.a=rim*clamp(veins*1.9+turbulence*1.43-.032+foam*.77,.134,.9);`)
 }
 const spray=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true})
 spray.forceSinglePass=true
 spray.onBeforeCompile=s=>{
  s.uniforms.seconds=clock
  s.vertexShader='uniform float seconds;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float phase=fract(seconds*1.45+color.x);
   transformed+=vec3(phase*(color.y-.23),phase*(1.-phase)*color.z*3.,phase*(color.x-.16));`)
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   float mist=1.-smoothstep(.04,.49,distance(vUv,vec2(.5)));
   diffuseColor=vec4(.86,.91,.92,mist*.047);`)
 }
 spray.defines={USE_UV:1}
 return {sheets,spray}
}
export function cascade(root,stone,{sheets,spray}){
 const R=rng(1202),stream=new Batch(),mist=new Batch(),q=route(15111).a
 const [x,y,z]=at(15111),co=Math.cos(q),si=Math.sin(q)
 const pt=(d,w,h)=>[x+d*co+w*si,y+h,z+d*si-w*co]
 const ledges=[[-20,4.6,14.05],[-15.2,3.35,10.48],[-12.82,1.81,6.38],[-9.46,-.73,4.72],[-7.74,-.92,1.77],[-6.2,-2.87,.42]]
 const boulder=(d,w,h,a,b,c,k=1)=>stone.rock(...pt(d,w,h),a,b,c,new T.Color(0xbab7a0).multiplyScalar(k),R()*Math.PI,R()*.39)
 for(let j=0;j<ledges.length;j++){
  let [d,w,h]=ledges[j]
  for(let i=0;i<8;i++){
   const t=(i-3.5)*.83
   let r=j>3?.45:.89
   boulder(d-1.32*r,w+t,h-1.34*r-.14*R(),1.92*r,1.55*r,1.46*r,.36+R()*.48)
  }
  for(let i=0;i<22;i++){
   const e=i%2?-1:1,step=j>3?.5:.91
   boulder(d-step*(1.13+R()*4.3),w+e*(2.57+R()*3.54),h+R()*.57-.58,step*(.7+R()*1.32),step*(1+R()*1.58),1+R()*1.67,.55+R()*.62)
  }
  if(j===ledges.length-1)break
  const [D,W,H]=ledges[j+1]
  // Wet rocks projecting into the channel break up the current.
  const fall=h-H
  for(let i=0;i<16;i++){
   const t=.13+R()*.78,u=(R()-.5)*5.47,r=.41+.81*R()
   boulder(d+(D-d)*t+.38*u-.27,w+(W-w)*t+u,h-fall*(.24*t+.76*t*t)-r*1.13,r*.98,r*(.71+R()*.45),r,.35+.51*R())
  }
  for(let k=0;k<11;k++){
   let offset=k===0?0:(R()-.5)*3.73
   let reach=(D-d)*(1.06-R()*.23),sway=(W-w)+R()*.85-.425
   let width=k===0?1.43:.19+R()*.57,drift=(R()-.5)*.76
   const incline=(j%2?.12:.58)+R()*.22, turbulent=.041+.069*R()
   const line=(t,f)=>{
    const u=offset+drift*t+f*width*(1+t*t*.39+.27*Math.sin(18*t+offset))
    return pt(d+reach*t+.43*u+turbulent*Math.sin(16*t+k)-.05,w+sway*t+u,h+.25+k*.022-(h-H+.21)*(incline*t+(1-incline)*t*t)+turbulent*Math.sin(11*t+k+f))
   }
   for(let n=0;n<18;n++){
    let a=n/18,b=(n+1)/18
    stream.quad(line(a,-.5),line(a,.5),line(b,.5),line(b,-.5),k?0xd4e7ed:0x85aeba,0,a*Math.sqrt(fall*.21)+k*.46,1,b*Math.sqrt(fall*.21)+k*.46)
   }
  }
  for(let i=0;i<121;i++){
    let w=W+R()*3.12-1.56,d=D+(w-W)*.39-.32+R()*.66,h=H+.08+R()*.28,r=.043+R()**4*.61
    mist.quad(pt(d-r,w,h-r),pt(d+r,w+r,h-r),pt(d+r,w+r,h+r),pt(d-r,w,h+r),new T.Color(R(),R(),R()))
  }
 }
 for(let j=0;j<28;j++)boulder(-5.63-R()*.62,-6+R()*7,.036,.18+R()*.36,.1+R()*.4,.23+R()*.58,.58)
 for(let j=0;j<12;j++){
  const a=-5.5+j*.49
  stream.quad(pt(-6.87,a,.34),pt(-5.29,a,.26),pt(-5.33,a+.52,.28),pt(-6.95,a+.52,.34),0x668989,0,j*.2,1,(j+1)*.2)
 }
 stream.add(root,sheets).renderOrder=2
 mist.add(root,spray).renderOrder=3
}

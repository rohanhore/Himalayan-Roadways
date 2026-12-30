import {morningLife} from './morning-life.mjs'
import * as T from 'three'
import {mill,paragliders} from './morning-places.mjs'
import {Batch,surface} from './mesh.mjs'
import {at,route,rng,data} from './drive.mjs'
const {sin,cos,PI}=Math
// Two cabins travel on parallel catenaries above the valley. Both terminals
// sit inland of the verge. Lanterns switch off as daylight reaches the valley.
export function nightLife(scene){
 const morning=morningLife(scene)
 const rope=new T.Group(),truss=new Batch(),windows=new Batch(),lights=new Batch()
 const rand=rng(8157),animateWheel=mill(scene),glide=paragliders(scene,data("water"))
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 lit.defines={LIGHT_SOURCE:1}
 const line=[at(17908,16,39),at(17668,-19,47)]
 const catenary=(u,side)=>{
  const p=line[0].map((v,k)=>v+(line[1][k]-v)*u)
  p[0]+=side*3.33;p[1]-=13*4*u*(1-u);return p
 }
 for(const side of [-1,1]){
  for(let j=0;j<40;j++)truss.beam(catenary(j/40,side),catenary((j+1)/40,side),.085,.096,0x29222f)
  const [x,y,z]=line[+(side>0)]
  for(let k of [-1,1])for(let f of [-1,1]){
   truss.beam([x+k*3.21,y-87,z+f*3.31],[x+.78*k,y,z+.79*f],.29,.27,0x485254)
   for(let j=0;j<15;j++){
    const a=.79+.16*j,b=.79+.16*(j+1)
    truss.beam([x+k*a,y-5*j,z+f*a],[x-k*b,y-5*(j+1),z+f*b],.18,.18,0x586869)
   }
  }
  truss.box(x,y,z,8.55,.48,1.04,0x753526)
  for(const k of [-1,1])lights.box(x+k*3.91,y+.29,z,.21,.33,.24,0xff533f)
 }
 const gondolas=[-1,1].map(k=>{
  const node=new T.Group(),body=new Batch(),litGlass=new Batch()
  const paint=k<0?0x9f2529:0x177489
  body.box(0,-1.12,0,.124,2.21,.14,0x56565b)
  body.box(0,-.02,0,.34,.34,1.08,0x323943)
  body.box(0,-2.12,0,2.87,.31,3.8,paint)
  body.box(0,-4.26,0,2.83,1.04,3.76,paint)
  body.box(0,-3.03,0,2.66,1.5,3.58,0x101a29)
  for(const d of [-1,1])for(let j=-1;j<=1;j++){
   litGlass.box(d*1.34,-2.973,j*1.154,.08,1.2,.995,0xffc480)
   litGlass.box(j*.865,-2.973,d*1.806,.74,1.2,.05,0xffd696)
   body.box(d*1.37,-4,j*.14,.1,.115,3.34,0xe9b454)
  }
  body.add(node);litGlass.add(node,lit);rope.add(node);return node
 })
 truss.add(rope);lights.add(rope,lit);scene.add(rope)
 // Small warm lights on the bridge trusses and a few strings of lanterns
 // over market stalls, well above the clearance of the roof rack.
 const strings=[]
 for(const [u,length] of [[9480,46],[17623,27],[20960,65],[19120,65],[9987,94],[14320,43]]){
  const frame=new T.Group(),bulbs=new Batch(),wire=new Batch()
  const span=false
  for(let d of [-1,1]){
   const pt=i=>at(u-length/2+i,d*(span?4.68:5.61),span?9.72-1.1*Math.abs(sin(i/length*PI*4)):7.95-.71*Math.abs(sin(i/length*PI*3)))
   for(let i=0;i<=length;i+=2){
    const [x,y,z]=pt(i)
    if(i)wire.beam(pt(i-2),pt(i),.033,.03,0x2d2835)
    bulbs.rock(x,y-.105,z,.128,.162,.128,span?0xffc47a:[0xf6c373,0xff9575,0xffdfa3,0xfde6ba][rand()*4|0])
   }
   if(!span)for(let i of [0,length]){
    const [x,y,z]=pt(i)
    wire.box(x,y-4.11,z,.088,8.4,.085,0x44342d)
   }
  }
  bulbs.add(frame,lit);wire.add(frame);scene.add(frame);strings.push([u,frame])
 }
 const glow=surface(96,96,g=>{
  const grad=g.createRadialGradient(48,48,0,48,48,48)
  for(const [stop,rgba] of [[0,'#ffffff'],[.24,'#fff5eb94'],[.6,'#fff7ee30'],[1,'#fff6e900']])grad.addColorStop(stop,rgba)
  g.fillStyle=grad;g.fillRect(0,0,96,96)
 })
 // Thin curls of steam above the tea pots at each end of the run.
 const steam=[]
 for(const c of [17623,368])for(let i=0;i<19;i++){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false,color:0xfff4e6}))
  scene.add(sprite);steam.push([c,sprite,rand(),i%3])
 }
 return (s,time,dusk,race)=>{
  morning(s,time,race);animateWheel(s,time);glide(s,time)
  rope.visible=s>=17250&&s<=18390
  if(rope.visible)gondolas.forEach((m,i)=>{
   const t=.5+.49*sin(time*.049+i*PI)
   m.position.set(...catenary(t,i?1:-1))
   m.rotation.z=.035*sin(time*1.3+i)
  })
  for(const [u,g] of strings)g.visible=dusk>.095&&Math.abs(s-u)<480
  for(const [c,m,a,index] of steam){
   m.visible=Math.abs(s-c)<95
   if(!m.visible)continue
   const y=(time*.46+a)%1
   m.position.set(...at(c+(index-1)*9.2+.3*sin(4*y+time),6.94-.74*y,1.64+1.64*y))
   m.scale.setScalar(.31+.85*y);m.material.opacity=.126*sin(y*PI)
  }
 }
}

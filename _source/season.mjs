import * as T from 'three'
import {surface, Batch} from './mesh.mjs'
import {rng,at,route,clamp,ease} from './drive.mjs'
import * as regular from './road.mjs'
import {valleyRoad} from './morning-road.mjs'
const {PI,sin,cos,abs}=Math
// Small sprays of petals and leaves. Several crossed sprays form a bough.
export function flowerMaterial(clock){
 const rnd=rng(4903)
 const image=surface(320,320,g=>{
  for(let j=0;j<390;j++){
   const a=rnd()*6.28,r=(103+21*cos(a*5)+14*sin(a*3))*Math.sqrt(rnd()),x=160+r*cos(a),y=160+r*sin(a)
   const size=2+rnd()*7
   if(rnd()<.31){
    g.fillStyle='#767e5d';g.beginPath();g.ellipse(x,y,2.4,8,a,0,6.29);g.fill();continue
   }
   g.fillStyle=['#ffe5d9','#ffd1cb','#ffdae4','#eab3ac','#fff1de','#f1c5bf'][rnd()*6|0]
   for(let i=0;i<5;i++){
    let angle=i*1.257+a
    g.beginPath();g.ellipse(x+cos(angle)*size,y+sin(angle)*size,size*1.1,size*.65,angle,0,6.29);g.fill()
   }
   g.fillStyle='#e7a566';g.fillRect(x-1.6,y-1.6,3.2,3.2)
  }
 })
 const mat=new T.MeshLambertMaterial({map:image,side:T.DoubleSide,alphaTest:.38,vertexColors:true})
 mat.onBeforeCompile=s=>{
  s.uniforms.windBloom=clock
  s.vertexShader='uniform float windBloom;\n'+s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
   transformed.x+=uv.y*.075*sin(windBloom*1.68+position.z*.56);
   transformed.z+=uv.y*.058*cos(windBloom*1.22+position.x*.41);`)
 }
 return mat
}
// Pick existing terrain vertices in scattered, one-sided pockets. The seed and
// plan stay fixed as roadside tiles are recycled. Keep the valley mostly open.
export function planBlossoms(edge,pines,night=false){
 const {town,weakAt,tunnel,bridge,brokenRail}=night?valleyRoad:regular
 const pockets=[
  [542,1,3,7.2],[577,-1,4,6.6],[615,1,6,8.4],[650,1,1,9.4],
  [1146,1,4,8.6],[1199,-1,2,6.7],[1574,-1,3,6.5],[1632,1,5,9.5],
  [2681,1,2,7.4],[3171,1,5,8.5],[3217,-1,2,6.2],[4138,1,3,8.3],
  [4809,-1,3,6.6],[5502,1,4,9.2],[5581,-1,3,6.7],[5614,1,3,8.7]
 ]
 // Replace a few roadside saplings in each region, with varied gaps.
 if(night)pockets.splice(0,pockets.length,[555,1,7,7],[667,-1,5,8],[1890,1,4,7.5],[2660,-1,7,7.7],[3600,1,5,9],[4510,1,4,7.5],[5100,1,4,8],[5600,-1,5,7.8])
 const sketch=rng(night?59161:86543)
 for(let u=5850;u<20900;u+=185+sketch()*234){
  for(const side of [sketch()<.6?1:-1,0]){
   if(!side&&sketch()>.35)continue
   const s=Math.floor(u+(side?0:55+sketch()*31))
   if(!tunnel(s,65)&&!bridge(s,45)&&!town(s))
    pockets.push([s,side||-pockets.at(-1)[1],3+Math.floor(sketch()*4),6.6+sketch()*3])
  }
 }
 const rnd=rng(4925),palette=[0xfff5ee,0xf1bec0,0xffe4db,0xef999b,0xffefd0,0xfad4d6,0xffeddf,0xf1b8ae]
 const list=[],trees=new Map(),near=[]
 for(let j=0;j<pines.length;j+=4)near.push(j)
 const byPocket=pockets.map(()=>[])
 for(let i=0;i<edge.length;i+=5){
  const s=edge[i+3],d=edge[i+4]
  if((d<0&&abs(s-557)<10)||bridge(s,15)||tunnel(s,12)||brokenRail(s)||abs(d)<5.94||abs(d)>11.7||town(s)||weakAt(s))continue
  const h=edge[i+1]-route(s).h
  if(h< -2.5||h>4.8)continue
  for(let k=0;k<pockets.length;k++){
   const [u,side,count,radius]=pockets[k]
   if(side*d<0||abs(s-u)>count*3.6+3)continue
   byPocket[k].push({i,s,d,h,rank:rnd()*2.1+abs(d*side-radius)*.56+abs(s-u)*.034})
  }
 }
 for(let k=0;k<pockets.length;k++){
  const [u,side,count]=pockets[k]
  let n=0
  for(const pt of byPocket[k].sort((a,b)=>a.rank-b.rank)){
   const {i,s,d,h}=pt,x=edge[i],z=edge[i+2]
   if(list.some(a=>Math.hypot(a.s-s,a.d-d)<4.15))continue
   if(near.some(j=>(pines[j]-x)**2+(pines[j+2]-z)**2<2.2**2))continue
   const scale=(d<0?.97:.68)+.53*rnd(),seed=Math.round(777+s*1001)
   const color=palette[(k+Math.floor(rnd()*3))%palette.length]
   const tree={s,d,h,scale,seed,color,petals:abs(d)<8.8&&h+4.1*scale>2.45}
   trees.set(i,tree);list.push(tree);if(++n>=count)break
  }
 }
 return {trees,list}
}
export function floweringTree(b,leaves,x,y,z,tree){
 const {scale,seed,color}=tree,random=rng(seed)
 const col=new T.Color(color),w=scale*(.78+.4*random())
 const lean=()=>w*(random()-.5)
 const joint=[x+lean()*.38,y+scale*(.87+.62*random()),z+lean()*.38]
 const trunk=[joint[0]+lean(),joint[1]+scale*(.58+random()),joint[2]+lean()]
 b.beam([x,y-.53,z],joint,.23*w,.25*w,0x543d30)
 b.beam(joint,trunk,.157*w,.188*w,0x5c4235)
 const arms=5+Math.floor(4*random()),angle=6.28*random()
 const greens=[0x879859,0x607541,0xa9b771,0x93a576]
 const sparse=.18+random()*.28
 for(let i=0;i<arms;i++){
  const a=angle+i*2.39+random()*.56,r=(.66+random()*1.53)*w
  const u=trunk[0]+r*cos(a),v=trunk[1]+scale*(.77+random()*1.81),h=trunk[2]+r*sin(a)
  const from=i===0?joint:trunk
  const fork=[from[0]+.48*(u-from[0]),v-(.59+random()*.52)*scale,from[2]+.48*(h-from[2])]
  b.beam(from,fork,.119*w,.104*w,0x624336)
  b.beam(fork,[u,v,h],.062*w,.069*w,0x604334)
  const pieces=2+Math.floor(3*random())
  for(let part=0;part<pieces;part++){
   const xx=part?u+lean()*1.73:u,yy=v+lean()+(part===1?-.7*scale:0),zz=part?h+lean()*1.55:h
   if(part)b.beam(fork,[xx,yy,zz],.034*w,.036*w,0x614b36)
   const width=w*(.52+random()*.72),height=(.52+.42*random())*width
   const green=part===1||random()<sparse
   const tone=(green?new T.Color(greens[4*random()|0]):col.clone()).multiplyScalar(.76+random()*.46)
   const shade=tone.clone().multiplyScalar(.68)
   for(let j=0;j<3;j++){
    const offset=a+PI*j/3,dx=cos(offset)*width,dz=sin(offset)*width,tilt=lean()*.62
    leaves.quad([xx-dx,yy-height+tilt,zz-dz],[xx+dx,yy-height-tilt,zz+dz],[xx+dx+.17,yy+height-tilt,zz+dz],[xx-dx+.17,yy+height+tilt,zz-dz],[shade,shade,tone,tone])
   }
  }
 }
}
// Place fruit at opaque canopy texels on the actual crossed foliage surfaces.
export function pickFruit(texture){
 const img=texture?.image
 if(!img)return ()=>true
 const map=document.createElement('canvas');map.width=256;map.height=256
 const g=map.getContext('2d');g.drawImage(img,0,0,256,256)
 const pixels=g.getImageData(0,0,256,256).data
 return (u,v)=>pixels[((255-(v*255|0))*256+(u*255|0))*4+3]>170
}
export function apples(batch,opaque,x,bottom,z,dx,dz,h,u0,u1,top,seed){
 const rnd=rng(seed)
 for(let j=0,made=0;j<65&&made<13;j++){
  const u=.07+rnd()*.86,v=.36+rnd()*.51
  if(!opaque(u0+(u1-u0)*u,v*top))continue
  const p=x+dx*(2*u-1),q=z+dz*(2*u-1),r=.081+.026*rnd(),y=bottom+v*h
  batch.rock(p,y,q,r,r*.97,r,rnd()<.81?0xed3021:0xc9d646,rnd()*PI)
  batch.rock(p+.018,y+r*.83,q-.021,r*.39,r*.27,r*.72,0x6d902f,rnd()*PI)
  made++
 }
}
export function petals(scene,small,trees){
 const n=small?110:185,obj=new T.Object3D()
 const petals=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({side:T.DoubleSide}),n)
 petals.frustumCulled=false;scene.add(petals)
 const rnd=rng(304)
 const seeds=Array.from({length:n},(_,j)=>{
  petals.setColorAt(j,new T.Color([0xffbec7,0xffdae2,0xffedcd,0xa4ac5d,0xffdddc,0xffbdcc][j%6]))
  return [rnd()*3.2-1.6,rnd()*6.28,3.5+rnd()*3.8,rnd()]
 })
 // Every particle is tied to a nearby canopy, even if the bus reverses.
 const sources=trees.filter(x=>x.petals).map((tree,i)=>({...tree,slot:i%6}))
 return (s,t,v,dir=1,clearings=[])=>{
  let count=0
  for(const src of sources){
   if((src.s-s)*dir< -24||(src.s-s)*dir>53)continue
   if(clearings.length){
    const [x,,z]=at(src.s,src.d)
    if(clearings.some(([a,b])=>(x-a)**2+(z-b)**2<136))continue
   }
   for(let j=src.slot;j<n&&count<n;j+=6){
    const [spread,angle,period,drift]=seeds[j]
    const phase=(t/period+angle+src.s)%1
    const gust=.5+.5*sin(.64*t+src.s*.082+angle*.15)
    const u=src.s+spread+phase*(3.1+spread)+1.35*sin(t*.84+angle)
    const wake=clamp(v/18)*ease(4,-3,(u-s)*dir)*ease(-15,-4,(u-s)*dir)
    const d=src.d-Math.sign(src.d)*(1.1+phase*(1.8+6*gust+3.5*drift))+.74*cos(t*1.86+angle)+wake*1.1*sin(t*4+angle)
    const height=(src.h+src.scale*(3.6+drift))*(1-phase)+.04+wake*.8
    obj.position.set(...at(u,d,height))
    obj.rotation.set(phase*18+angle,angle+t*3.51,wake*2+phase*28)
    const scale=(.045+.011*cos(angle))*ease(0,.15,phase)*ease(1,.88,phase)*ease(48,23,(u-s)*dir)*ease(-19,-12,(u-s)*dir)
    obj.scale.set(scale*.73,.005,scale*1.13)
    obj.updateMatrix();petals.setMatrixAt(count++,obj.matrix)
   }
  }
  petals.visible=count>0;petals.count=count
  if(count)petals.instanceMatrix.needsUpdate=true
 }
}

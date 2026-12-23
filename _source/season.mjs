import * as T from 'three'
import {surface, Batch} from './mesh.mjs'
import {rng,at,clamp,ease} from './drive.mjs'
import {blossoms} from './road.mjs'
const {PI,sin,cos,abs}=Math
// Small sprays of petals and leaves. Several crossed sprays form a bough.
export function flowerMaterial(clock){
 const rnd=rng(4903)
 const image=surface(320,320,g=>{
  for(let j=0;j<390;j++){
   const a=rnd()*6.28,r=125*Math.sqrt(rnd()),x=160+r*cos(a),y=160+r*sin(a)
   const size=2+rnd()*7
   if(rnd()<.19){
    g.fillStyle='#767e5d';g.beginPath();g.ellipse(x,y,2.4,8,a,0,6.29);g.fill();continue
   }
   g.fillStyle=['#ffe5d9','#ffa9ba','#ffdae4','#e7899e','#fff1de','#f1c5bf'][rnd()*6|0]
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
export function floweringTree(b,leaves,x,y,z,s,index){
 const random=rng(77+Math.round(s*975))
 const scale=.84+random()*.39,top=y+3.2*scale
 const col=new T.Color([0xffecee,0xdf5261,0xfff0c7,0xffbeca,0xe44b55,0xffddf3,0xe65362,0xffedcc][index])
 const trunk=[x-.11,top-1.32,z+.16]
 b.beam([x,y-.32,z],trunk,.27,.255,0x543d30)
 for(let i=0;i<7;i++){
  const a=i*2.39+random()*.34,w=(1.16+random()*.78)*scale
  let u=x+w*cos(a),v=top+random()*1.6,h=z+w*sin(a)
  let fork=[x+.43*(u-x),top-.29,z+.43*(h-z)]
  b.beam(trunk,fork,.132,.115,0x644339)
  b.beam(fork,[u,v,h],.078,.081,0x57392e)
  for(let part=0;part<2;part++){
   const xx=part?u:x+.54*(u-x),yy=part?v:v+random()*.93,zz=part?h:z+.54*(h-z)
   const width=scale*(.65+random()*.74)
   const tone=col.clone().multiplyScalar(.83+random()*.56)
   for(let j=0;j<3;j++){
    const offset=a+PI*j/3,dx=cos(offset)*width,dz=sin(offset)*width
    leaves.quad([xx-dx,yy-width*.83,zz-dz],[xx+dx,yy-width*.74,zz+dz],[xx+dx+.17,yy+width*.82,zz+dz],[xx-dx+.17,yy+width,zz-dz],tone)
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
export function petals(scene,small){
 const n=small?140:243,obj=new T.Object3D()
 const petals=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({side:T.DoubleSide}),n)
 petals.frustumCulled=false;scene.add(petals)
 const rnd=rng(304)
 const seeds=Array.from({length:n},(_,j)=>{
  petals.setColorAt(j,new T.Color([0xffafbc,0xffdae2,0xffedcd,0x91a044,0xdd525c,0xffbdcc][j%6]))
  return [rnd()*60,rnd()*6.28,3.3+rnd()*3.7,rnd()<.5?-1:1]
 })
 return (s,t,v)=>{
  const grove=blossoms.find(([a,b])=>s>a-52&&s<b+27)
  petals.visible=!!grove
  if(!grove)return
  const [a,b]=grove
  let count=0
  for(let j=0;j<n;j++){
   const [p,angle,period,side]=seeds[j]
   const u=Math.ceil((s-17-p)/60)*60+p
   if(u<a||u>b)continue
   const phase=(t/period+angle)%1,wind=sin(.53*t+u*.036)
   const wake=clamp(v/18)*ease(4,-3,u-s)*ease(-15,-4,u-s)
   const d=side*(5.7-9.5*phase)+wind+.84*cos(t*1.86+angle)+wake*1.28*sin(t*4+angle)
   obj.position.set(...at(u+wind*1.5,d,.04+5.7*(1-phase)+wake*.9))
   obj.rotation.set(phase*18+angle,angle+t*3.51,wake*2+phase*28)
   const scale=(.049+.011*cos(angle))*ease(0,.15,phase)*ease(1,.93,phase)*ease(43,27,u-s)*ease(-17,-12,u-s)
   obj.scale.set(scale*.73,.007,scale*1.13)
   obj.updateMatrix();petals.setMatrixAt(count++,obj.matrix)
  }
  petals.count=count;petals.instanceMatrix.needsUpdate=true
 }
}

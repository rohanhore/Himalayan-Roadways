import {Batch} from './mesh.mjs'
import {at,route,rng,ease} from './drive.mjs'
const {sin,cos,PI}=Math
// This valley stream crosses both alignments without changing the river side.
export function ravine({night,root,blocks,granite,flow,unit,bulbs}){
 const c=night?14110:15111,random=rng(c),a=route(c).a,co=cos(a),si=sin(a),[x,y,z]=at(c)
 const point=(d,w,h)=>[x+co*d+si*w,y+h,z+si*d-co*w]
 const deck=new Batch(),rail=night?0x3a7479:0x606a72
 for(let i=-13;i<13;i++){
  const u=c+i,v=u+1
  deck.quad(at(u,-5.08,-.045),at(v,-5.08,-.045),at(v,5.08,-.045),at(u,5.08,-.045),0x71695e)
  deck.quad(at(u,-5.08,-.77),at(u,5.08,-.77),at(v,5.08,-.77),at(v,-5.08,-.77),0x433d31)
  for(let e of [-1,1]){
   const d=e*4.8
   blocks.beam(at(u,d,-.41),at(v,d,-.41),.63,.77,0x8e8274)
   for(let level of [.48,.97])blocks.beam(at(u,d,level),at(v,d,level),.13,.13,rail)
   if(i%2===0)unit(u,d,.46,.169,1.18,.171,rail)
   if(i%6===0)bulbs.box(...at(u,d,1.063),.14,.064,.14,0xffc360)
  }
 }
 deck.add(root)
 for(let e of [-1,1]){
  const s=c+e*12.45
  unit(s,0,-3.6,10.29,7.08,1.47,0x867967)
  for(let side of [-1,1]){
   unit(s,side*4.81,.421,.64,.97,1.63,0xdac6a6)
   unit(s,side*4.81,.96,.71,.13,1.74,rail)
  }
 }
 const pool=new Batch(),stream=new Batch(),foam=new Batch(),depth=night?21.36:20.4
 const height=d=>-3.12-(depth-3.12)*easeLinear((d-4)/71)-(night?1.55:1.68)*ease(63,82,d)
 function easeLinear(k){return Math.min(1,Math.max(0,k))}
 const center=d=>sin(d*.105)*1.46*easeLinear((d-7)/22)
 const width=d=>4.32+.65*cos(.094*d)+1.34*ease(49,66,d)
 for(let j=-11;j<83;j++){
  const t=(d,n)=>point(d,center(d)+width(d)*n,height(d)+.078*sin(d*1.13+n*1.3))
  // The translucent foam covers a solid water surface right down to the confluence.
  const bed=(d,e)=>point(d,center(d)+width(d)*e,height(d)-.135)
  pool.quad(bed(j,-1),bed(j+1,-1),bed(j+1,1),bed(j,1),0x43818a)
  for(let k=-4;k<4;k++){
   const a=k/4,b=(k+1)/4
   stream.quad(t(j,a),t(j,b),t(j+1,b),t(j+1,a),0x81cacf,(a+1)*.5,j*.27,(b+1)*.5,(j+1)*.27)
  }
  for(let e of [-1,1])if(j<71){
   const r=.44+random()*.99
   granite.rock(...point(j,center(j)+e*(width(j)+r*.55),height(j)-.11),r*1.38,r,r*1.17,random()<.4?0x83705f:0x75695a,random()*6)
  }
  if(j>6&&j<73&&random()<.58){
   const w=3.3*sin(j*2.4),h=height(j)
   granite.rock(...point(j,w,h-.126),.73,.44,.58,0x695d51,random()*PI)
   for(let i=0;i<8;i++){
    const p=point(j+random(),w+random()-.5,h+.12)
    foam.quad([p[0]-.5,p[1]-.3,p[2]],[p[0]+.5,p[1]-.3,p[2]],[p[0]+.5,p[1]+.3,p[2]],[p[0]-.5,p[1]+.3,p[2]])
   }
  }
 }
 pool.add(root)
 stream.add(root,flow.sheets).renderOrder=2
 foam.add(root,flow.spray).renderOrder=3
}

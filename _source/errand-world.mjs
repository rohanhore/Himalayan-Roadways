import * as T from 'three'
import {Batch} from './mesh.mjs'
import {at,route,rng} from './drive.mjs'
import {bumps} from './errands.mjs'
import {END} from './road.mjs'

// Build short, separate meshes so the renderer can cull distant stalls and patches.
export function errandWorld(scene){
 const g=new T.Group(),random=rng(6026)
 scene.add(g)
 for(const s of bumps){
  const u=END-s,b=new Batch()
  for(let i=0;i<12;i++){
   const d=(i-5.5)*.68
   const h=.088+random()*.044
   b.box(...at(u,d,.022),.69,h,1.22+random()*.62,i%3===0?0x494248:0x524c50,-route(u).a)
   b.box(...at(u+.32,d,.027+h/2),.68,.022,.31,i%2?0xeee7ce:0xd29242,-route(u).a)
   for(const f of [-1,1]){
    const t=u+f*(1.05+random()*.68)
    b.box(...at(t,d,.027),random()*.5,.024,.15+random()*.64,0x5c5558,-route(t).a)
   }
  }
  b.add(g)
 }
 // The open spaces between shop fronts face the bus on its left.
 for(const [center,color,fruit] of [[19120,0x266982,0x85ab3f],[16085,0xae5240,0xde4932],[7676,0xb85371,0xffb824],[3910,0x236c74,0xe7994c]]){
  const b=new Batch()
  for(const n of [1,2,3]){
   const u=center+13*n+6.5,d=6.7,a=-route(u).a
   function box(x,y,z,w,h,l,col){b.box(...at(u+z,d+x,y),w,h,l,col,a)}
   for(const k of [-1,1]){
    box(.63,1.16,k*1.86,.085,2.55,.08,0x603d31)
    box(-.65,.42,k*1.77,.1,.92,.1,0x634331)
   }
   box(0,.86,0,1.62,.1,4.1,0xbe8a59)
   box(-.71,.44,0,.06,.8,3.7,0x88543d)
   for(let i=0;i<10;i++){
    const shade=i%2?color:0xffe7c2
    box(0,2.42,(i-4.5)*.44,2.22,.082,.445,shade)
    box(-1.08,2.29,(i-4.5)*.44,.055,.25,.437,shade)
   }
   for(let i=0;i<4;i++){
    const z=i-.5*3
    box(-.12,.99,z,1.16,.19,.89,0xb87545)
    box(-.72,.99,z,.05,.085,.91,0xefd398)
    for(let j=0;j<12;j++)b.rock(...at(u+z+(j%3-1)*.237,d-.53+Math.floor(j/3)*.24,1.14+random()*.07),.145,.15,.146,i===n?0x8caa43:fruit)
   }
  }
  b.add(g)
 }
 return run=>{g.visible=!!run?.errands}
}

import {debris} from './rockslide.mjs'
import * as T from 'three'
import {at,route,rng,clamp,ease} from './drive.mjs'
import {openSide} from './road.mjs'
import {Batch,surface,decal} from './mesh.mjs'
const {sin,cos,PI,abs}=Math
export function rockfall(scene,rock,night){
 const falls=debris(scene,rock,night)
 const group=new T.Group(),random=rng(7223),dummy=new T.Object3D()
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({map:rock,color:0xd5b896}),55)
 stones.frustumCulled=false;stones.castShadow=true;group.add(stones)
 const marks=Array.from({length:55},()=>[random(),random(),random(),random()])
 const puff=surface(96,96,g=>{
  const m=g.createRadialGradient(48,48,1,48,48,47)
  m.addColorStop(0,'#ffe1bfcd');m.addColorStop(.43,'#efc69866');m.addColorStop(1,'#cba47c00')
  g.fillStyle=m;g.fillRect(0,0,96,96)
 })
 const dust=Array.from({length:16},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false}))
  group.add(o);return o
 })
 const equipment=new T.Group(),work=new Batch()
 for(let i=0;i<8;i++){
  const x=-.37-Math.max(0,2-i)*.83,z=9-i*2.48
  work.box(x,.042,z,.45,.075,.45,0x2b2c27)
  for(let n=0;n<5;n++)work.cylinder(x,.12+n*.118,z,.18-.028*n,.127,.18-.028*n,n%2?0xffffff:0xff5415)
 }
 // A compact excavator and two high-visibility jackets mark the work zone.
 for(let x of [-3.7,-2.2])work.box(x,.38,-4.8,.51,.64,3.55,0x343333)
 work.box(-2.96,1.02,-4.8,2.3,.8,2.84,0xf5a722)
 work.box(-3.36,1.97,-4.62,1.13,1.19,1.44,0x293f4d)
 work.box(-3.36,2.66,-4.62,1.3,.17,1.68,0xfcb332)
 work.beam([-2.43,1.23,-4.17],[-2.73,3.46,-2.07],.48,.49,0xe48919)
 work.beam([-2.73,3.46,-2.07],[-2.3,1.38,-.81],.34,.46,0xea9a1e)
 work.box(-2.34,1.18,-.73,.86,.68,.78,0x655238)
 for(let z of [7.4,10.5]){
  const x=-4.28
  for(let d of [-.12,.12]){
   work.box(x+d,.45,z,.15,.89,.18,0x243337)
   work.box(x+2*d,1.16,z,.105,.52,.125,0xb37b4a)
  }
  work.box(x,1.11,z,.43,.59,.25,0xff6521)
  work.box(x,1.08,z,.46,.081,.29,0xffed91)
  work.rock(x,1.59,z,.16,.19,.16,0x965131)
  work.cylinder(x,1.77,z,.213,.13,.213,0xffb625)
 }
 work.add(equipment);group.add(equipment);scene.add(group)
 // Star's crew leaves a folding gate and lamps across the left lane.
 const gate=new T.Group(),frame=new Batch()
 const paint=surface(768,224,(g,w,h)=>{
  g.fillStyle='#101c24';g.fillRect(0,0,w,h)
  g.fillStyle='#fbc448';g.fillRect(0,0,w,11);g.fillRect(0,h-11,w,11)
  for(let j=0;j<5;j++){
   const x=j*142+22
   g.beginPath()
   for(const [u,v] of [[0,27],[64,27],[142,112],[64,197],[0,197],[78,112]])g.lineTo(x+u,v)
   g.closePath();g.fill()
  }
 })
 frame.box(-2.18,1.03,0,3.77,1.1,.13,0x253235)
 const panel=decal(gate,paint,3.73,1.07,-2.18,1.03,.076)
 panel.material.defines={LIGHT_SOURCE:1}
 const lamps=[]
 for(const x of [-3.81,-.54]){
  frame.box(x,.8,0,.095,1.55,.1,0xe5e6e9)
  frame.box(x,.074,0,.57,.148,.91,0x192631)
  frame.cylinder(x,1.61,0,.154,.1,.154,0x151e26)
  const light=new T.Mesh(new T.CylinderGeometry(.11,.14,.22,10),new T.MeshBasicMaterial({color:0xffa316}))
  light.material.defines={LIGHT_SOURCE:1}
  light.position.set(x,1.765,0);lamps.push(light);gate.add(light)
 }
 for(let i=0;i<4;i++){
  const x=-.51-.75*i,z=1.1+i*2.55
  frame.box(x,.052,z,.47,.10,.47,0x1b242d)
  for(let j=0;j<5;j++)frame.cylinder(x,.145+j*.12,z,.186-j*.034,.124,.186-j*.034,j%2?0xffffff:0xff5424)
 }
 frame.add(gate);group.add(gate)
 // Low ridges of shale cross the passable side of an active slide too.
 const shale=new T.Group(),ridge=new Batch()
 for(let i=0;i<68;i++){
  const x=(random()-.5)*8.2,z=(random()-.5)*2.7
  ridge.rock(x,.045,z,.07+random()*.21,.06+random()*.096,.08+random()*.17,i%2?0x877363:0x6f6159)
 }
 ridge.add(shale);group.add(shale)
 return run=>{
  if(falls(run)){group.visible=false;return}
  const h=run?.hazard
  group.visible=!!h&&h.kind!=='market'&&!run.parked
  if(!group.visible)return
  const {dir,physical}=run.path,s=physical(h.s),age=h.kind==='works'?12:h.age,side=-run.path.road.openSide(s),light=h.kind==='gravel',major=h.kind==='works'
  const ambush=h.kind==='barricade'
  gate.visible=ambush;stones.visible=!ambush
  for(const sprite of dust)sprite.visible=!ambush
  shale.visible=light||h.kind==='block'
  if(shale.visible){shale.position.set(...at(s));shale.rotation.y=-route(s).a}
  if(ambush){
   equipment.visible=false
   gate.position.set(...at(s));gate.rotation.y=-route(s).a
   lamps.forEach((lamp,i)=>lamp.material.color.set((Math.floor(age*4)+i)%2?0xffc129:0x9d3113))
   return
  }
  equipment.visible=major
  if(major){equipment.position.set(...at(s));equipment.rotation.y=-route(s).a+(dir<0?PI:0)}
  for(let i=0;i<55;i++){
   const [u,v,w,q]=marks[i],size=light?.058+.154*q:i===0?1.29:i<6?.52+.32*w:.08+.38*q
   const phase=clamp((age-.68-u*1.55)/(1.61+v*.86))
   const a=(light?14:10)*(1-phase*phase)+abs(sin(phase*PI*3))*1.65*phase*(1-phase)
   const end=light?4.45-w*6.8:i===0?2.21:1.22+2.96*w
   const d=(light?side:-dir)*(end+(9.7+3*v-end)*((1-phase)**2))
   const height=a+size*(light?.55:.72)
   dummy.position.set(...at(s+(u-.5)*(light?11:6.4),d,height))
   dummy.rotation.set(phase*8+u,phase*13+v,q*6)
   dummy.scale.set(size*1.08,size*(.74+.33*u),size*(.88+.46*q))
   dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)
  }
  stones.instanceMatrix.needsUpdate=true
  dust.forEach((o,i)=>{
   const [u,v,w]=marks[i]
   const f=clamp((age-u*2.36)/6.85)
   const a=f*12+i*1.42
   o.position.set(...at(s+(v-.5)*11+sin(a)*1.1,side*(6-5.21*f+cos(a)),.22+f*4.6*w+8*(1-ease(.03,.29,f))))
   o.scale.setScalar((.64+3.97*f)*(.76+.36*v))
   o.material.opacity=ease(0,.18,f)*ease(1,.43,f)*.53
   o.visible=o.material.opacity>.001
  })
 }
}

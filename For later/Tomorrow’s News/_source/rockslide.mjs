import * as T from 'three'
import {Batch,surface} from './mesh.mjs'
import {at,clamp,rng,ease,lerp} from './drive.mjs'
import {cuts} from './cuts.mjs'
const {abs,sin,cos,PI,max,min}=Math

// Work in road coordinates so rocks follow the bank even on bends and
// on the reversed valley route. Sample the same surface at every bounce.
function height(cut,x,d){
 if(d<=5)return 0
 const y=d<8?d-5:3+(d-8)*.5
 const j=min(8,Math.floor(y)),t=clamp(y-j)
 const row=r=>lerp(r[j],r[j+1],t)
 return max(0,lerp(row(cut.rows[1]),row(cut.rows[x<0?0:2]),clamp(abs(x)/6)))
}
function ledge(cut,u,random){
 const b=new Batch()
 const rows=[]
 // Feather the crown and flanks into the original slope. Split the
 // exposed layers into interlocking fractured slabs along the fall line.
 for(let i=0;i<=12;i++){
  const band=[],width=8.5-i*.31
  for(let k=0;k<=10;k++){
   const x=(k/5-1)*width+(random()-.5)*.85+sin(i*.65)*.64
   const d=5.18+i*1.14+(random()-.5)*.65
   const edge=k===0||k===10||i===0||i===12
   const h=height(cut,x,d)+(edge?-.58:.37+.56*random()+.14*sin(i*2.2))
   band.push(at(u+x,d*cut.side,h))
  }
  rows.push(band)
 }
 for(let i=0;i<12;i++)for(let k=0;k<10;k++){
  const a=rows[i],b1=rows[i+1]
  const v=i*.23,t=k*.28,br=.82+.43*random()+.14*sin(i*2.2)
  const c=new T.Color([0xb8a295,0xd7c8b4,0xcebdaf,0xe2d0bc][(k+i*3)%4]).multiplyScalar(br)
  b.quad(a[k],a[k+1],b1[k+1],b1[k],c,t,v,t+.28,v+.23)
 }
 for(let i=0;i<60;i++){
  const d=5.7+random()*10.8,x=(random()-.5)*(15-.38*d)
  const a=.54+random()*1.46
  b.rock(...at(u+x,d*cut.side,height(cut,x,d)+.46),.77*a,.58*a,1.13*a,
    i%2?0xd0bcab:0xb9ae9e,random()*2,random()*.47,(random()-.5)*.9)
 }
 return b
}
function haze(){
 return surface(128,128,g=>{
  const random=rng(8948)
  for(let i=0;i<84;i++){
   const a=random()*2*PI,r=random()*37,x=64+sin(a)*r,y=64+cos(a)*r,w=11+random()*16
   const p=g.createRadialGradient(x,y,0,x,y,w)
   p.addColorStop(0,'#fff5e444');p.addColorStop(.49,'#e8d6be24');p.addColorStop(1,'#e2c49c00')
   g.fillStyle=p;g.fillRect(x-w,y-w,w*2,w*2)
  }
 })
}
function shards(){
 const geo=new T.DodecahedronGeometry(1,0)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const f=1+.17*sin(x*32+y*13+z*51)
  pos.setXYZ(i,(x+.17*y)*f,y*f,z*f)
 }
 geo.computeVertexNormals()
 return geo
}
export function debris(scene,rock,night){
 const material=new T.MeshLambertMaterial({map:rock,vertexColors:true,side:T.DoubleSide})
 const banks=new Map()
 const story={"side":1,"rows":[[-0.13,0.75,1.91,3.39,6.38,11.24,15.07,17.77,20.15,22.82],[-0.13,0.98,2.37,4.02,7.16,11.61,15.2,17.46,20.14,22.69],[-0.13,1.07,2.5,4.01,6.42,9.26,12.01,14.83,18.04,20.8]]}
 for(const [key,cut] of Object.entries(night?{...cuts[1],4310:story}:cuts[0])){
  const u=night?21000-Number(key):Number(key)
  const obj=ledge(cut,u,rng(u)).add(scene,material)
  obj.castShadow=obj.receiveShadow=true
  obj.visible=false
  banks.set(+key,obj)
 }
 const flow=new T.Group();scene.add(flow)
 const count=235,dummy=new T.Object3D(),random=rng(38531)
 const stones=new T.InstancedMesh(shards(),new T.MeshLambertMaterial({map:rock}),count)
 stones.instanceMatrix.setUsage(T.DynamicDrawUsage)
 stones.castShadow=stones.receiveShadow=true;stones.frustumCulled=false
 flow.add(stones)
 const parts=Array.from({length:count},(_,i)=>{
  const pale=new T.Color([0xf2dabc,0xb0a8a2,0xcab9ab,0xe8cdb9,0xd2cdbe][i%5])
  stones.setColorAt(i,pale.multiplyScalar(.82+random()*.56))
  const u=random(),v=random(),q=random(),p=random(),t=random(),piece=i<25
  // Scouts, central slabs, then a spray of small fragments on the tarmac.
  const start=i===0?1.23:i<9?1.05+1.45*v:i<25?.62+2.42*v:i<78?.05+1.1*v:1.32+2.5*v
  const distance=9+7.15*p
  const offset=i===0?0:(u-.5)*(piece?5.5:9)
  return {u,v,q,p,t,piece,start,distance,offset}
 })
 const puff=haze()
 const clouds=Array.from({length:36},(_,i)=>{
  const mat=new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false,color:i%3?0xe3ceb4:0xb29e8f})
  const obj=new T.Sprite(mat)
  flow.add(obj);return obj
 })
 let drawn=null,settled=false
 return run=>{
  const active=run&&!run.parked&&!run.news?.race
  for(const [s,obj] of banks)obj.visible=!!active&&abs(s-run.s)<490&&(run.news?s===4310:run.slides.some(h=>h.s===s))
  const h=active&&run.hazard,cut=h&&(run.news&&h.s===4310?story:cuts[+night][h.s])
  flow.visible=!!cut&&(h.kind==='block'||h.kind==='gravel')
  if(!flow.visible)return false
  const age=h.phase??h.age,major=h.kind==='block',u=run.path.physical(h.s)
  if(drawn===h&&settled&&age>10)return true
  drawn=h;settled=age>10
  const road=(x,d,y)=>at(u+x,d*cut.side,y)
  for(let i=0;i<count;i++){
   const a=parts[i],big=major&&a.piece
   const radius=big?(i===0?1.39:i<9?.64+.37*a.q:.26+.32*a.q):a.piece?.16+.21*a.q:.045+.127*a.q
   const duration=1.23+.67*a.p+.25*a.t
   const fall=clamp((age-a.start)/duration)
   const after=clamp((age-a.start-duration)/(.67+.62*a.u))
   const end=big?i===0?2.1:1.15+3.1*a.p:a.piece?3.28+a.p*1.42:4.83-8.88*a.t
   const d=lerp(a.distance,5.05,fall*fall)-(5.05-end)*after*(2-after)
   const x=a.offset*(.45+.55*fall)+(.5-a.q)*(big?.8:2.4)*after
   const bounce=.48*abs(sin(fall*PI*3))*fall+(.28+.7*a.q)*abs(sin(PI*after*2.8))*(1-after)**1.4
   const size=radius*ease(a.start-.23,a.start+.18,age)
   const rest=(big?.49:.38)*size+(big&&i>0?.34*(1-clamp(abs(x)/2.8))*ease(1.21,3.65,end):0)
   const y=height(cut,x,d)+bounce+lerp(.86+.65*size,rest,ease(.78,1,fall))
   dummy.position.set(...road(x,d,y))
   const spin=fall*fall*6.15+after*(2-after)*4.48
   dummy.rotation.set(a.u*3+.43*spin,a.p*5+spin*.32,cut.side*spin+a.q*4)
   dummy.scale.set(size*(1+.21*a.p),size*(.65+a.q*.31),size*(.82+.34*a.t))
   dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)
  }
  stones.instanceMatrix.needsUpdate=true
  clouds.forEach((o,i)=>{
   const a=parts[i+20],onRoad=i>=16
   const start=onRoad?1.72+a.u*3.67:.08+a.u*2.68
   const f=clamp((age-start)/(onRoad?3.45:3.1))
   o.visible=f>0&&f<1
   if(!o.visible)return
   const x=(a.v-.5)*9+f*3.2,d=onRoad?4.68-a.p*4-2*f:13-7*a.p-5*f
   const alt=height(cut,x,d)+(onRoad?.25:1.1)+f*(1.75+2.31*a.t)
   o.position.set(...road(x,d,alt))
   o.material.rotation=a.q*PI+f*(a.p-.46)
   o.material.opacity=ease(0,.19,f)*ease(1,.28,f)*(onRoad?.36:.53)
   const w=(1.6+6.8*f)*(.86+.54*a.q)
   o.scale.set(w*1.21,w*.92,1)
  })
  return true
 }
}

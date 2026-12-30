import * as T from 'three'
import {at,route,clamp,rng,ease} from './drive.mjs'
import {Batch,surface,decal} from './mesh.mjs'
const u=s=>21000-s
const road=(s,d,h)=>at(u(s),-d,h)
// A second, almost empty version of the actual mountain pass. Its road uses
// the same survey as the steering model. We dissolve the valley into this sky.
function door(scene,index,flare){
 const gate=new T.Group(),frame=new Batch(),leaves=[]
 const w=index===3?4.27:2.08
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const bronze=0x87471e,gilt=0xffbb52,cream=0xffefae
 for(const side of [-1,1]){
  const x=w*side
  frame.box(x,2.69,0,.29,5.34,.35,bronze)
  for(let b of [-1,1])frame.box(x+b*.125,2.67,-.19,.033,5.37,.04,cream)
  for(let i=0;i<6;i++)frame.box(x,.08+5.02*(i%2)+.11*(i>>1),0,.51-(i>>1)*.09,.09,.49,gilt)
  const hinge=new T.Group(),p=new Batch()
  hinge.position.x=x;gate.add(hinge)
  const sign=-side,m=sign*w/2
  p.box(m,2.63,0,w,5.2,.11,0x442318)
  for(let i=0;i<9;i++)p.box(sign*w*(i+.5)/9,2.61,-.067,w/9-.012,5.1,.038,i%2?0x82441e:0x743719)
  for(const a of [.035,.965,.09,.91])p.box(sign*w*a,2.63,-.11,.047,5.19,.075,a===.965?cream:gilt)
  for(const y of [.15,.36,2.63,4.92,5.14]){
   p.box(m,y,-.1,w,.086,.086,gilt)
   for(let i=0;i<7;i++)p.rock(sign*w*(i+.5)/7,y,-.175,.042,.044,.036,cream)
  }
  for(const y of [1.48,3.76]){
   for(const f of [.48,.74,1]){
    const diamond=[[0,-.94],[w*.35,0],[0,.94],[-w*.35,0]]
    for(let i=0;i<4;i++){
     const point=k=>[m+diamond[k%4][0]*f,y+diamond[k%4][1]*f,-.125]
     p.beam(point(i),point(i+1),.028,.03,f===1?cream:gilt)
    }
   }
   p.rock(m,y,-.17,.13,.145,.07,gilt)
  }
  p.add(hinge,mat);leaves.push({hinge,side})
  const glow=new T.Sprite(new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,color:0xffad39,transparent:true,depthWrite:false,opacity:.8}))
  glow.position.set(x,4.98,-.3);glow.scale.set(3,3,1);gate.add(glow)
 }
 for(let i=0;i<5;i++)frame.box(0,5.32+i*.097,0,w*2+.4+i*.12,.098,.42+i*.075,[cream,bronze,gilt,bronze,gilt][i])
 for(let i=0;i<2;i++)for(const sign of [-1,1])frame.beam([0,6.65+i*.25,0],[sign*(w+.68),5.53+i*.25,0],.115,.13,i?cream:gilt)
 for(let i=-10;i<=10;i++){
  const h=1.17*(1-Math.abs(i)/11)
  frame.box(i*(w+.64)/11,5.72+h/2,.04,(w+.64)/11,h,.09,i%2?0x683921:0x432c20)
 }
 for(let i=0;i<=6;i++)frame.box(0,5.98,-.11,.036,.52,.041,cream,0,0,i*Math.PI/7)
 frame.add(gate,mat)
 const label=surface(480,120,(g,w,h)=>{
  g.fillStyle='#301e1a';g.fillRect(0,0,w,h);g.strokeStyle='#edb458';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8)
  g.font='700 74px Title';g.fillStyle='#ffefae';g.textAlign='center'
  g.fillText(index===3?'LAST LIGHT':['I','II','III'][index],w/2,84)
 })
 decal(gate,label,index===3?3.4:1.65,index===3?.85:.57,0,5.56,-.44,Math.PI)
 scene.add(gate)
 return (ed,s)=>{
  const goal=ed.checkpoints[index]||{s:ed.goal,side:0}
  const gap=goal.s-s
  gate.visible=gap>-42&&gap<322
  if(!gate.visible)return
  gate.position.set(...road(goal.s,goal.side*2.05,.02))
  gate.rotation.y=-route(u(goal.s)).a
  const f=ease(69,19,gap)
  for(const {hinge,side} of leaves)hinge.rotation.y=side*f*Math.PI*.5
 }
}
export function passage(){
 const scene=new T.Scene(),roadway=new Batch(),random=rng(48185)
 const ink=0x0a101f
 scene.background=new T.Color(ink)
 scene.fog=new T.FogExp2(0x26243d,.0067)
 scene.add(new T.HemisphereLight(0xffebcd,0x323565,1.72))
 const sun=new T.DirectionalLight(0xffc48c,1.7)
 sun.position.set(22,30,12);scene.add(sun)
 const flare=surface(96,96,g=>{
  const h=g.createRadialGradient(48,48,0,48,48,48)
  for(const [f,c] of [[0,'#ffffff'],[.09,'#fff9d9ef'],[.3,'#ffab4066'],[1,'#ff9f1200']])h.addColorStop(f,c)
  g.fillStyle=h;g.fillRect(0,0,96,96)
 })
 const doors=[0,1,2,3].map(i=>door(scene,i,flare))
 const strip=(s,d,e,h,c)=>roadway.quad(road(s,d,h),road(s,e,h),road(s+1,e,h),road(s+1,d,h),c)
 const pts=[],tints=[]
 for(let s=3925;s<5040;s++){
  for(const side of [-1,1]){
   for(let k=0;k<8;k++)strip(s,side*k*.55,side*(k+1)*.55,.015,[0x3b3742,0x353340,0x30303c,0x292e39,0x272b37,0x252935,0x232735,0x201f2c][k])
   strip(s,side*4.03,side*4.115,.035,0xf3ad55)
   strip(s,side*4.33,side*4.39,.035,0xffdd81)
   if(s%8===0){
    roadway.box(...road(s,side*4.28,.45),.06,.91,.06,0xb57732)
    roadway.rock(...road(s,side*4.28,.98),.09,.13,.09,0xffedba)
   }
   for(let i=0;i<4;i++){
    const [x,y,z]=road(s,side*(4+random()*64),random()*54-13)
    pts.push(x,y,z);tints.push(1,.52+.42*random(),.13+random()*.55)
   }
  }
  if(s%7<3)strip(s,-.07,.07,.044,0xffe3a8)
 }
 roadway.add(scene,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 dust.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 const flecks=new T.Points(dust,new T.PointsMaterial({map:flare,vertexColors:true,transparent:true,size:1.3,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(flecks)
 // Freeze the last view of the actual valley in GPU memory, then let it
 // dissolve. No readback, terrain copies or modification of the regular sky.
 const veil=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const mat=new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false})
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),mat);screen.position.z=-1;veil.add(screen)
 let prev,snapshot
 return (renderer,world,camera,bus,r)=>{
  const race=r.news.race
  if(prev!==race){
   prev=race;snapshot?.dispose()
   snapshot=new T.WebGLRenderTarget(960,Math.round(960/Math.max(.65,camera.aspect)))
   renderer.setRenderTarget(snapshot);renderer.render(world,camera);renderer.setRenderTarget(null)
   mat.map=snapshot.texture;mat.needsUpdate=true
  }
  for(const update of doors)update(r.news.ed,r.s)
  flecks.position.y=Math.sin(race.age*.55)*1.75
  const parent=bus.parent
  scene.add(bus)
  renderer.render(scene,camera)
  parent.add(bus)
  if(race.age<1.7){
   mat.opacity=1-ease(.05,1.68,race.age)
   const prevClear=renderer.autoClear;renderer.autoClear=false
   renderer.render(veil,flat);renderer.autoClear=prevClear
  }else if(snapshot){snapshot.dispose();mat.map=null;snapshot=null}
 }
}

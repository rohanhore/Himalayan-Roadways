import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {surface} from './mesh.mjs'
import {ease,lerp} from './drive.mjs'
export const V=(...v)=>new T.Vector3(...v), Y=V(0,1,0),PI=Math.PI
export function node(p,x=0,y=0,z=0){
 const q=new T.Group();p.add(q);q.position.set(x,y,z);return q
}
const boxGeometry=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,18,12)
export function mesh(p,g,c,x=0,y=0,z=0){
 const q=new T.Mesh(g,c.isMaterial?c:new T.MeshPhongMaterial({color:c,shininess:9,specular:0x141414}))
 p.add(q);q.position.set(x,y,z);return q
}
export function box(p,x,y,z,w,h,d,c,r=0){
 const a=mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):boxGeometry,c,x,y,z)
 if(!r)a.scale.set(w,h,d)
 return a
}
export function ball(p,x,y,z,w,h,d,c){
 const a=mesh(p,sphere,c,x,y,z);a.scale.set(w,h,d);return a
}
export function tube(p,x,y,z,top,base,h,col,n=24){
 return mesh(p,new T.CylinderGeometry(top,base,h,n),col,x,y,z)
}
function stroke(p,pts,r,c){
 const line=new T.CatmullRomCurve3(pts.map(x=>V(...x)))
 return mesh(p,new T.TubeGeometry(line,16,r,7,false),c)
}
// Bake the non-moving details of a person into each articulated part.
export function bake(group){
 const items=[]
 for(const o of [...group.children]){
  if(!o.isMesh||o.material.map||o.material.transparent||!o.material.isMeshPhongMaterial)continue
  o.updateMatrix()
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  g.applyMatrix4(o.matrix)
  const cs=new Float32Array(3*g.attributes.position.count)
  for(let i=0;i<cs.length;i+=3)o.material.color.toArray(cs,i)
  g.setAttribute('color',new T.BufferAttribute(cs,3))
  items.push(g);group.remove(o)
 }
 if(items.length)mesh(group,mergeGeometries(items),new T.MeshPhongMaterial({vertexColors:true,shininess:7,specular:0x101010}))
 return group
}
const earth=0x322632,boot=0x442e29,sole=0x1a1820,skin=0xb97351
const coats=[0xbd5526,0x607775,0x81324b,0x55649a,0x978252,0x745183,0x3f597a],hoods=[0x123d49,0xd1a067,0xe09538,0x493443,0x843535,0x356264,0xaf6546]
function hatFabric(){
 const map=surface(640,96,(g,w,h)=>{
  g.fillStyle='#185f50';g.fillRect(0,0,w,h)
  for(let i=0;i<3;i++)for(let y of [5,79]){g.fillStyle=['#f2c680','#9e3122','#e0be84'][i];g.fillRect(0,y+i*4,w,3)}
  for(let x=0;x<w;x+=40){
   g.save();g.translate(x,48);g.scale(.84,1.25);g.rotate(PI/4)
   for(const [s,c] of [[26,'#edc888'],[20,'#971d11'],[12,'#ffd286'],[6,'#365e44']]){g.fillStyle=c;g.fillRect(-s/2,-s/2,s,s)}
   g.restore()
  }
  for(let i=0;i<w;i+=2){g.fillStyle='rgba(40,19,12,.24)';g.fillRect(i,0,1,h)}
 })
 return new T.MeshPhongMaterial({map,shininess:2})
}
function face(parent,who,helmet){
 const driver=!who,hair=who===4?0x969088:0x251e24,c=skin
 const h=node(parent),eyes=node(h)
 ball(h,0,0,0,.125,.149,.121,c)
 ball(h,0,-.044,.014,.117,.109,.11,c)
 ball(h,0,.05,-.023,.132,.127,.123,hair)
 if(who%2===0)ball(h,0,-.092,.014,.11,.076,.111,hair)
 for(let k of [-1,1]){
  ball(h,k*.118,-.014,.002,.024,.044,.026,0xa65c43)
  ball(h,k*.118,.025,-.012,.014,.048,.051,hair)

  ball(eyes,k*.052,.001,.108,.023,.0106,.006,0xf9d8b4)
  ball(eyes,k*.051,.001,.114,.0107,.0108,.005,0x291e19)
  ball(eyes,k*.05,.004,.119,.0029,.0029,.001,0xfffeda)
  stroke(h,[[k*.024,.022,.12],[k*.054,.029,.113],[k*.082,.022,.095]],.008,hair)
  if(who%2===0){
   stroke(h,[[k*.004,-.054,.132],[k*.03,-.058,.134],[k*.056,-.074,.112]],.013,hair)
   ball(h,k*.086,-.064,.02,.034,.053,.067,hair)
  }
 }
 ball(h,0,-.017,.114,.017,.043,.022,c)
 ball(h,0,-.038,.134,.023,.016,.019,0xb46b4d)
 stroke(h,[[-.029,-.078,.119],[0,-.08,.127],[.029,-.078,.119]],.005,0x722e2a)
 if(helmet!=null){
  ball(h,0,.113,-.015,.162,.118,.182,helmet)
  ball(h,0,.074,.135,.116,.018,.086,helmet)
  for(const k of [-1,1]){
   stroke(h,[[k*.137,.081,.02],[k*.133,-.033,.038],[k*.085,-.114,.07]],.008,0x282b32)
   stroke(h,[[k*.055,.168,.125],[k*.06,.222,-.01],[k*.055,.164,-.142]],.011,0x394758)
  }
 }else if(driver||who===4){
  const top=node(h,0,.093,-.009);top.rotation.x=.14;top.rotation.z=.035
  tube(top,0,.016,0,.145,.139,.121,0x86796d,40)
  tube(top,0,.082,0,.135,.144,.018,0xb6a795,40)
  tube(top,0,-.012,0,.143,.142,.072,hatFabric(),48)
  tube(top,0,-.049,0,.144,.143,.009,0x192f27,40)
  if(driver){
   for(let i=0;i<3;i++)ball(top,.107,.055+i*.014,.101,.017,.024,.016,[0xae3c18,0xef8f28,0xffba39][i])
  }
  bake(top)
 }else{
  ball(h,0,.112,-.025,.144,.115,.148,hoods[who])
  tube(h,0,.069,0,.144,.141,.048,hoods[who])
  ball(h,0,.226,-.033,.035,.036,.035,hoods[who])
  if(who%2===1)ball(h,0,-.048,-.092,.125,.16,.078,hair)
 }
 bake(h);bake(eyes)
 return {h,eyes}
}
function link(p,c,l,r,puff=false){
 const arm=node(p)
 tube(arm,0,l*.5,0,r*.86,r,l,c,14)
 for(const end of [0,1])ball(arm,0,l*end,0,r*(1-end*.13),r*.71,r*(1-end*.13),c)
 if(puff)for(let i=0;i<3;i++)ball(arm,0,(i+.45)*l/3,0,r*(1.14-.052*i),l*.25,r*(1.14-.052*i),c)
 bake(arm)
 return (s,e)=>{
  const a=e.clone().sub(s)
  arm.position.copy(s);arm.scale.y=a.length()/l;arm.quaternion.setFromUnitVectors(Y,a.normalize())
 }
}
// Bend an elbow or knee toward its anatomical pole, keeping segment lengths fixed.
function hinge(start,end,pole,l1,l2){
 const dir=end.clone().sub(start),d=dir.length()||.01
 dir.normalize();pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const ax=(d*d+l1*l1-l2*l2)/(2*d)
 return start.clone().addScaledVector(dir,ax).addScaledVector(pole,Math.sqrt(Math.max(.00025,l1*l1-ax*ax)))
}
export function actor(scene,who=0,kit=null){
 const root=node(scene),trunk=node(root),shade=kit?.coat??coats[who],scarf=hoods[who],driver=who===0
 const front=0x363230
 box(trunk,0,.25,0,.429,.575,.292,shade,.095)
 for(let i=0;i<5;i++)box(trunk,0,.036+i*.112,.002,.45-.028*Math.cos(i),.158,.32,shade,.075)
 ball(trunk,0,.503,0,.256,.104,.15,shade)
 tube(trunk,0,.541,0,.096,.11,.13,skin)
 box(trunk,0,.238,.164,.015,.53,.009,front)
 box(trunk,0,.414,.173,.021,.045,.012,0xecd4ab)
 for(let k of [-1,1]){
  box(trunk,.147*k,.112,.148,.019,.141,.018,front,.005).rotation.z=k*.38
  box(trunk,.123*k,.34,.159,.098,.014,.018,0x693d34)
 }
 box(trunk,.123,.371,.17,.089,.038,.007,0xffcf78)
 for(let i=0;i<3;i++)box(trunk,.123,.365+.008*i,.175,.057,.003,.002,0x89432c)
 for(let i=0;i<3;i++)ball(trunk,0,.51+i*.035,.013,.204-i*.012,.067,.191-i*.006,scarf).rotation.z=.14-i*.131
 box(trunk,-.095,.359,.185,.128,.369,.041,scarf,.017).rotation.z=-.19
 for(let i=0;i<4;i++)box(trunk,-.12,.206+.016*i,.21,.122,.009,.006,i%2?0xd79a5a:0xe5d7b1).rotation.z=-.19
 for(let i=0;i<9;i++)box(trunk,-.183+i*.014,.164-.0025*i,.19,.007,.05,.011,scarf)
 if(who%2===1){
  box(trunk,0,.236,-.195,.35,.464,.218,0x854435,.064)
  box(trunk,0,.197,-.31,.29,.207,.047,0xb96a39,.015)
  for(let k of [-1,1])box(trunk,.125*k,.325,0,.04,.51,.372,0x412d28,.02)
 }
 if(kit){
  box(trunk,-.123,.27,.208,.042,.643,.022,0x412a1c).rotation.z=.68
  box(trunk,.193,.131,.207,.336,.287,.141,kit.bag,.035)
  box(trunk,.193,.201,.284,.331,.14,.031,kit.bag,.016)
  box(trunk,.193,.129,.303,.044,.082,.015,0x553326)
  box(trunk,.193,.116,.317,.062,.034,.012,0xf2d5a6)
 }
 bake(trunk)
 const {h,eyes}=face(trunk,who,kit?.helmet)
 const limbs=[-1,1].map(k=>{
  const shoe=node(root),hand=node(root)
  box(shoe,0,-.018,.061,.14,.127,.254,boot,.042)
  box(shoe,0,-.065,.061,.147,.046,.271,sole,.016)
  box(shoe,0,.038,0,.138,.101,.145,boot,.024)
  for(let i=0;i<3;i++)box(shoe,0,.034,.077+i*.017,.086,.008,.009,0x997863)
  bake(shoe)
  const glove=0x343341
  ball(hand,0,0,0,.042,.062,.051,glove)
  for(let f=0;f<4;f++)ball(hand,-k*.012,.031-f*.018,.033,.032,.012,.029,glove)
  ball(hand,-k*.029,.029,-.013,.022,.023,.031,glove)
  ball(hand,k*.016,0,-.018,.052,.06,.052,glove)
  bake(hand)
  return {k,shoe,hand,upper:link(root,shade,.303,.084,true),lower:link(root,shade,.298,.069,true),leg:link(root,0x273143,.427,.099),shin:link(root,0x263042,.428,.075)}
 })
 function pose({t,sit=0,lean=0,look=0,nod=0,gait=0,walk=0,reaches=[],stride=.296,step=0}){
  const phase=gait*2*PI,cycle=Math.sin(phase),bob=walk*(.02-.022*Math.cos(phase*2)),hips=lerp(.91,.551,sit)+bob+.002*Math.cos(t*3)
  trunk.position.set(0,hips,0);trunk.rotation.set(lean,.077*cycle*walk,.036*cycle*walk)
  h.position.set(0,.729,.021);h.rotation.set(nod-lean*.5,look,.021*Math.sin(t*2))
  eyes.scale.y=1-.96*Math.exp(-Math.pow(((t+who*.52)%3.56-1.85)*26,2))
  for(let [i,b] of limbs.entries()){
   const {k}=b,sw=k*cycle,lift=Math.max(0,Math.cos(phase)*k)*walk
   const foot=V(k*(.117+sit*.05),.088+lift*(.125+step),.457*sit+stride*sw*walk)
   const hip=V(k*.114,hips,0),knee=hinge(hip,foot,V(k*.15,0,1),.437,.42)
   b.leg(hip,knee);b.shin(knee,foot);b.shoe.position.copy(foot);b.shoe.rotation.x=lift*-.19
   const shoulder=V(.212*k,.466,0).applyQuaternion(trunk.quaternion).add(trunk.position)
   const rest=V(.28*k,hips-.1+.04*walk, .054-sw*.206*walk)
   const wrist=reaches[i]||rest
   const elbow=hinge(shoulder,wrist,V(k*.44,-1,-.51),.296,.309)
   b.upper(shoulder,elbow);b.lower(elbow,wrist.clone().lerp(elbow,.202))
   b.hand.position.copy(wrist);b.hand.rotation.set(reaches[i]?0:.98,k*.16,-k*.21)
  }
 }
 return {root,pose,head:h}
}

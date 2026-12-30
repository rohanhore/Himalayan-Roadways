import * as T from 'three'
import {clamp,rng,lerp,ease} from './drive.mjs'
import {surface} from './mesh.mjs'
import {actor,V,PI,node,tube,ball,mesh} from './kalpa-cast.mjs'
import {register} from './dispatch.mjs'
import {buildStand} from './kalpa-stand.mjs'
const track=(t,points)=>{
 let i=1
 while(i<points.length-1&&points[i][0]<t)i++
 const a=points[i-1],b=points[i],p=ease(a[0],b[0],t)
 return a.slice(1).map((x,k)=>lerp(x,b[k+1],p))
}
const clear=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
const teaPath=[
 [9.84,-.277,.759,.628,0,0],[10.45,-.197,1.006,.506,-.04,-.09],
 [10.98,-.049,1.092,.387,-.27,-.085],[11.46,-.044,1.106,.372,-.51,-.08],
 [11.72,-.155,.994,.536,.04,-1.11],[11.83,-.157,.948,.551,.08,-1.24],
 [12.12,-.204,.963,.527,-.08,.14],[12.31,-.216,.972,.531,.01,-.04],
 [13.16,-.329,.759,.622,0,0]]
function chai(scene,stand){
 const cup=node(scene),shadow=stand.atFeet(scene,-.277,.628,.26,.16,.758)
 const glass=clear(0xa6e4e8,.26),gleam=clear(0xfff3cd,.61)
 tube(cup,0,.066,0,.043,.032,.132,glass,20)
 tube(cup,0,.009,0,.033,.032,.017,clear(0x77adbd,.58),16)
 const liquid=tube(cup,0,.06,0,.039,.029,.097,0x98421c,24)
 const top=tube(cup,0,.108,0,.0389,.0389,.002,0xdf9450,36)
 for(let i=0;i<23;i++){
  let k=i*2.394
  ball(top,.035*Math.cos(k),.001,.035*Math.sin(k),.0024,.001,.002,i%3===0?0xf4dfa7:0xb06c32)
 }
 for(let i=0;i<12;i++){
  const a=2*PI*i/12
  const rib=tube(cup,.036*Math.cos(a),.053,.036*Math.sin(a),.0007,.0018,.084,i%3===0?gleam:glass,6)
  rib.rotation.z=-.079*Math.cos(a);rib.rotation.x=.079*Math.sin(a)
 }
 for(let [y,r] of [[.132,.043],[.012,.033],[.002,.032]])mesh(cup,new T.TorusGeometry(r,.0016,6,42),gleam,0,y,0).rotation.x=PI/2
 const mist=surface(64,64,g=>{
  const f=g.createRadialGradient(32,32,0,32,32,32)
  f.addColorStop(0,'#fff');f.addColorStop(1,'#fffff000');g.fillStyle=f;g.fillRect(0,0,64,64)
 })
 const steam=Array.from({length:38},()=>{
  let o=new T.Sprite(new T.SpriteMaterial({map:mist,depthWrite:false,transparent:true}))
  scene.add(o);return o
 })
 const r=rng(9),splats=Array.from({length:61},(_,i)=>{
  const start=11.684+r()*.164
  const [x,y,z,rx,rz]=track(start,teaPath)
  const a=V(.023,.129,0).applyEuler(new T.Euler(rx,0,rz)).add(V(x,y,z))
  const b=V((i<9?.24:-.019)+(r()-.5)*.119,.766,(i<9?.568:.658)+(r()-.5)*.053)
  const size=i<9?.0031:.002+r()*.0047
  return {start,a,b,time:.207+r()*.093+(i<9?.086:0),height:r()*.064+.019,drop:ball(scene,0,0,0,size,size*2.67,size,0xd68448)}
 })
 return (t,l)=>{
  const [x,y,z,rx,rz]=track(t,teaPath)
  cup.position.set(x,y,z);cup.rotation.set(rx,0,rz)
  shadow.position.set(x,.758,z);shadow.material.opacity=clamp(1-(y-.759)*4)
  const level=1-.36*ease(11.7,11.97,t)
  liquid.scale.y=level;liquid.position.y=.011+.0485*level
  top.position.y=.012+.097*level
  top.rotation.set(-rx*.42,0,-rz*.47)
  const lip=cup.localToWorld(V(0,.131,0))
  steam.forEach((o,i)=>{
   const u=(l*.61+i/38)%1,k=i%2?1:-1
   o.position.set(lip.x+k*(.009+.008*Math.sin(u*8+l))+.022*u*Math.cos(l*2-u*5),lip.y+u*.24,lip.z+.016*k)
   o.scale.set(.016+.06*u,.05+.08*u,1)
   o.material.opacity=.132*Math.sin(PI*u)*(1-ease(9.88,10.67,t)+.64*ease(12.4,13.5,t))
  })
  for(const {drop,start,time,a,b,height} of splats){
   const u=(t-start)/time;drop.visible=u>=0&&u<1
   if(drop.visible){drop.position.lerpVectors(a,b,u);drop.position.y+=4*height*u*(1-u)}
  }
  return cup.localToWorld(V(-.052,.059,-.006))
 }
}

function broadsheet(scene,stand){
 const shadow=stand.atFeet(scene,.108,.707,.88,.58,.758)
 const map=surface(1120,848,()=>{}),stain=surface(1120,848,()=>{}),progress={value:0}
 // Both ink states upload once. Two expanding fronts follow the landing
 // points of the main spill and the smaller splash across the fold.
 const paperMat=new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:2,specular:0x080808})
 paperMat.onBeforeCompile=shader=>{
  shader.uniforms.chaiPrint={value:stain};shader.uniforms.soak=progress
  shader.fragmentShader='uniform sampler2D chaiPrint;\nuniform float soak;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 pt=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1680.,1272.);
   float a=length((pt-vec2(1268.,757.))*vec2(1.,1.23))/615.;
   float b=.105+length((pt-vec2(429.,1062.))*vec2(1.,1.4))/478.;
   float front=smoothstep(min(a,b),min(a,b)+.04,soak);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*texture2D(chaiPrint,vMapUv).rgb,front);
  `)
 }
 paperMat.customProgramCacheKey=()=>'kalpa-print-v1'
 const geo=new T.PlaneGeometry(.537,.407,42,10),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i)
  pos.setZ(i,.003*Math.cos(x*42)+.006*Math.exp(-Math.abs(x)*160)+.012*(x/.27)**8+.0012*Math.sin(46*y))
 }
 geo.computeVertexNormals()
 const sheet=mesh(scene,geo,paperMat)
 let source
 return (t,paper)=>{
  if(source!==paper.dry){
   source=paper.dry
   for(const [tex,page] of [[map,paper.dry],[stain,paper.wet]]){
    tex.image.getContext('2d').drawImage(page,0,0,1120,848)
    tex.needsUpdate=true
   }
  }
  progress.value=1.38*Math.sqrt(ease(11.915,13.56,t))
  const lift=ease(15.18,16.6,t)-ease(36.7,38.09,t)
  const move=ease(15.04,16.26,t)-ease(36.97,38.21,t)
  const grip=ease(14.5,15.16,t)-ease(38.1,38.78,t)
  shadow.material.opacity=.74-.74*lift
  sheet.position.set(.108-.107*move,.764+.332*lift+.023*Math.sin(lift*PI),.704-.18*move)
  sheet.rotation.set(-PI/2+lift*1.19,PI+.035*Math.sin(PI*lift),.017*lift,'YXZ')
  return {grip,lift,hands:[1,-1].map(k=>sheet.localToWorld(V(k*.253,-.066,.032)))}
 }
}


function shot(t){
 if(t<3.05)return track(t,[[0,2.96,2.3,11.65,-1.69,2.83,-.12,41],[3.22,.74,2.06,7.82,-.54,2.475,.06,44]])
 if(t<4.62)return track(t,[[3,1.9,2.084,1.23,1.35,2.068,-1.35,51],[4.75,1.28,2.231,1.013,1.35,2.086,-1.35,52]])
 if(t<10.21)return track(t,[[4.55,.95,1.48,2.38,-.08,1.07,.18,36],[6.6,.35,1.371,1.374,-.01,1.171,.207,36],[8.93,-.682,1.215,1.077,-.215,.86,.62,34],[10.3,-.72,1.185,1.102,-.213,.931,.552,36]])
 if(t<11.5)return track(t,[[10.2,-.928,1.103,1.088,-.043,1.088,.241,34],[11.55,-.697,1.22,.916,-.025,1.225,.221,33]])
 if(t<=14.5)return track(t,[[11.49,-.341,1.48,1.287,-.04,.909,.605,39],[12.29,-.235,1.428,1.134,-.012,.823,.626,41],[14.52,.37,1.523,.181,.038,.76,.69,38]])
 if(t<16.25)return track(t,[[14.5,.952,1.386,1.67,.04,1.02,.541,39],[16.25,.858,1.381,1.359,.041,1.172,.315,37]])
 if(t<37.1)return track(t,[[16.2,.344,1.506,-.284,.061,1.119,.539,34],[17.23,.252,1.368,.044,.033,1.114,.56,38]])
 if(t<39)return track(t,[[37.05,-.907,1.455,1.42,0,1.099,.39,39],[39,-1.14,1.31,2.02,0,1.07,.314,35]])
 if(t<41)return track(t,[[39,1.36,2.42,.781,1.35,2.55,-1.35,44],[41,1.54,2.26,.59,1.35,2.55,-1.35,42]])
 if(t<45.36)return track(t,[[41,-1.13,1.3,2.52,-.06,1.26,.048,35],[45.55,-.334,1.123,1.415,0,1.243,.137,37]])
 if(t<47.55)return track(t,[[45.35,1.13,2.46,.6,1.35,2.55,-1.35,43],[47.63,1.48,2.42,.982,1.35,2.55,-1.35,43]])
 if(t<48.97)return track(t,[[47.54,-3.28,1.17,1.92,2.82,1.3,3.71,48],[51.96,-.727,1.491,1.558,3.66,1.463,3.93,47]])
 if(t<51.94)return track(t,[[48.97,2.97,1.26,2.06,.12,1.006,.24,39],[51.93,2.93,1.543,2.51,1.286,1.089,.363,42]])
 return track(t,[[51.9,.7,1.712,-.811,2.25,1.408,3.11,48],[55.24,1.343,1.31,.455,3.96,1.593,3.218,48],[57.1,1.692,1.228,.574,4.288,1.99,3.18,47]])
}
export function makeScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.013,172)
 const stand=buildStand(scene),book=register(scene),driver=actor(scene),serve=chai(scene,stand),read=broadsheet(scene,stand)
 const line=[1,2,3,4,5].map(i=>actor(scene,i))
 for(let a of [driver,...line])stand.atFeet(a.root,0,0,1,.66)
 function draw(renderer,t,life,paper,w,h,lead=16,mode='opening'){
  const x=servingTime(t)
  stand.clock(x,life)
  stand.skyLight.intensity=.81+.21*x/45
  const hold=serve(t,life),{hands,lift,grip}=read(t,paper)
  const grab=ease(9,9.8,t)-ease(13.18,13.87,t),sip=ease(10.02,10.94,t)-ease(11.55,11.84,t)
  const gasp=ease(11.52,11.89,t)-ease(12.07,12.96,t)
  const sit=1-ease(48.47,49.56,t),time=life
  const left=V(-.187,.71,.341).lerp(hold,grab).lerp(hands[0],grip)
  const right=V(.184,.71,.341).lerp(V(.121,.962,.47),gasp).lerp(hands[1],grip)
  left.y+=Math.sin(grab*PI)*.151;right.y+=.084*Math.sin(grip*PI);left.y+=.1*Math.sin(grip*PI)
  left.lerp(V(-.28,.791,.088),1-sit);right.lerp(V(.28,.791,.088),1-sit)
  const standUp=Math.sin(PI*sit)
  const posture=.056+.22*ease(5.4,8.9,t)-.089*sip-.23*gasp+.194*Math.sin(grip*PI)-.208*lift-.24*ease(38.3,40.4,t)
  const turn=ease(39.63,41.63,t)-ease(46.75,49.75,t)
  const step1=ease(49.63,51.37,t),step2=ease(51.28,54.91,t),step3=ease(54.77,56.9,t)
  const walk=clamp(3*(Math.sin(PI*step1)+Math.sin(PI*step2)+Math.sin(PI*step3)))
  const walkX=1.27*step1+.867*step2+1.661*step3,walkZ=.24*(1-sit)+2.91*step2
  driver.root.position.set(walkX,.22*ease(3.49,3.84,walkX),walkZ)
  driver.root.rotation.y=PI/2*ease(49.19,49.96,t)-1.28*(ease(50.98,51.72,t)-ease(54.55,55.2,t))
  driver.pose({t:time,sit,lean:posture+.39*standUp+.012*Math.sin(life*2.15)+walk*.036,
   look:-.315*(ease(5,8,t)-ease(9.3,11,t))+.106*(ease(12,13.58,t)-ease(15,16,t))+.478*turn+.083*Math.sin(life*.91),
   nod:.41*(ease(5.58,9,t)-ease(10,10.92,t))+.538*(ease(11.54,12.65,t)-ease(15,16.34,t))+.154*lift+.478*(ease(36.9,38.1,t)-ease(38.74,40,t))-.249*turn+.016*Math.sin(life*2.071),
   reaches:t<49.56?[left,right]:[],gait:(walkX+walkZ*.761)/1.09,walk})
  for(let [i,a] of line.entries()){
   const wait=47.4+.266*i,start=3.129-1.16*i
   const d=Math.max(0,t-wait),s=start+1.089*d*ease(0,.56,d)
   a.root.visible=t>=46.5&&s<4.29
   if(!a.root.visible)continue
   a.root.rotation.y=PI/2
   a.root.position.set(s,.611*ease(3.27,4.04,s),3.16+Math.cos(i*4)*.133*(1-ease(2,3.6,s)))
   a.pose({t:life+i,gait:(s-start)/1.073,walk:ease(0,.52,d),look:Math.sin(time+i)*.134,lean:.063,step:.103*ease(3.13,3.7,s)})
  }
  const reg=book(lead,mode)
  driver.head.visible=lead<6.54||lead>=9.94
  let framing=shot(t)
  if(lead<15.61){
   const f=ease(10.24,12.47,lead),h=ease(12.42,14.51,lead),sitDown=ease(14.42,15.61,lead)
   const x=2.81-1.57*f-1.24*h,z=-.143+.401*f-.258*sitDown
   driver.root.position.set(x,0,z)
   driver.root.rotation.y=-PI+1.82*ease(9.92,10.77,lead)-.25*ease(12.35,12.78,lead)+PI/2*ease(14,14.65,lead)
   const walk=clamp(3.3*(Math.sin(PI*f)+Math.sin(PI*h)))
   const bent=ease(4.55,5.33,lead)-ease(9.6,10.25,lead)
   const swing=Math.sin(PI*sitDown)
   const touches=[V(-.252,.81,.063),V(.252,.81,.063)]
   if(lead<10.2){
    const open=ease(4.65,5.24,lead)-ease(5.76,6.29,lead)
    const pen=ease(7.56,7.89,lead)-ease(9.42,9.97,lead)
    touches[0].lerp(driver.root.worldToLocal(reg.cover),open).lerp(driver.root.worldToLocal(reg.point),pen)
    touches[1].lerp(V(.27,1.048,.367),bent)
   }else if(lead>14.41){
    touches[0].lerp(left,sitDown);touches[1].lerp(right,sitDown)
   }
   driver.pose({t:life,sit:sitDown,lean:.295*bent+.29*swing+.055,nod:.456*bent+.031,look:.212*Math.sin(life*2)*bent,walk,gait:(2.81-x)/1.135,reaches:lead<10.16||lead>14.41?touches:[]})
   if(lead>=4.61&&lead<6.54)framing=track(lead,[[4.61,1.24,1.422,-1.073,2.72,1.277,-.348,42],[6.54,1.71,1.555,-1.107,2.779,1.233,-.504,43]])
   else if(lead>=6.54&&lead<9.94){
    const distance=Math.max(.921,1.267/(w/h))
    framing=track(lead,[[6.54,2.78,1+distance*1.21,-.55,2.81,1,-.741,35],[7.47,2.81,1+distance,-.557,2.81,1,-.735,34],[9.94,2.87,1+distance,-.544,2.831,1,-.737,34]])
   }else if(lead>=9.94)framing=track(lead,[[9.94,1.89,1.295,2.978,2.66,1.24,-.27,41],[12.71,1.557,1.359,2.997,1.197,1.101,.087,42],[15.61,.95,1.48,2.38,-.08,1.07,.18,36]])
  }
  const [cx,cy,cz,fx,fy,fz,fov]=framing
  const aspect=w/h
  camera.aspect=aspect
  camera.fov=lead>=6.54&&lead<9.94?fov:360/PI*Math.atan(Math.tan(fov*PI/360)*clamp(Math.pow(1.27/aspect,.77),1,1.92))
  camera.position.set(cx,cy,cz);camera.lookAt(fx,fy,fz);camera.updateProjectionMatrix()
  const prev=renderer.shadowMap.enabled
  renderer.shadowMap.enabled=false
  try{renderer.render(scene,camera)}finally{renderer.shadowMap.enabled=prev}
 }
 return {draw}
}
export function servingTime(t){
 return Math.round(35*ease(38.85,39.62,t)+5*ease(46.51,47.38,t)+5*ease(55.65,57.7,t))
}


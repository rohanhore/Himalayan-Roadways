import {dampRoad,wheelSpray} from './wash.mjs'
import {depthAt,stretches} from './mud.mjs'
import {roadSign} from './boards.mjs'
import {heights} from './hill-gardens.mjs'
import {ravine} from './tributary.mjs'
import {riverside,gardenMaterial} from './riverside.mjs'
import {planBlossoms,flowerMaterial,floweringTree,apples,pickFruit} from './season.mjs'
import {tunnels} from './tunnels.mjs'
import {streamMaterial,cascade} from './cascade.mjs'
import * as regular from './road.mjs'
import {valleyRoad} from './morning-road.mjs'
import {places,passengers} from './places.mjs'
import * as T from 'three'
import {Batch,surface,decal,solid} from './mesh.mjs'
import {at,route,rng,data,ease,clamp,lerp} from './drive.mjs'
const {PI,cos,sin,abs}=Math
const rnd=rng(2665),pick=a=>a[Math.floor(rnd()*a.length)];
function tar(kind){
 return surface(768,1536,(g,w,h)=>{
  const img=g.createImageData(w,h),rows=new Float32Array(w);
  for(let x=0;x<w;x++)rows[x]=(rnd()-.5)*5
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let i=(x+y*w)*4,u=x/w-.5,v=y/h
   let grain=(rnd()+rnd()+rnd()-1.5)*27
   let wear=sin((u+.003*sin(v*PI*2))*4*PI)**8
   let edge=clamp((abs(u)-.413+sin(y*.063)*.001+rnd()*.021)*19)
   let c=78+grain-7*wear+rows[x]+4*sin(x*.051)+edge*29+3*cos(x*.149+v*12.567)
   if(kind===1)c+=9+grain*.31+4*cos(91*u+9*sin(v*28))
   if(kind===2){c=134+grain*1.6+rows[x]+6*cos(u*96)+4*sin(185*u+sin(v*31))-wear*18;img.data.set([c+18,c+4,c-16,255],i);continue}
   if(kind===4)c+=6+grain*.5+sin(27*u+v*2*PI)*4+edge*9
   if(kind===5){
    const track=(.5-.5*cos((u+.008*sin(v*PI*2)+.005*cos(6*PI*v))*8*PI))**3
    c=124+grain*(1.91-.81*track)+rows[x]+edge*14+6*cos(u*77+2*sin(6*PI*v))+8*wear-29*track+6*sin(v*8*PI+7*u)
    img.data.set([c+20,c-2,c-26,255],i);continue
   }
   if(kind===3)c+=16+4*sin(y*.19)
   img.data.set([c+2+edge*16,c+2+edge*3,c+3-edge*9,255],i)
  }
  g.putImageData(img,0,0);
  for(let j=0;j<27;j++){
   g.beginPath();let x=rnd()*w,y=rnd()*h
   g.moveTo(x,y);for(let n=0;n<20;n++)g.lineTo(x+=rnd()*12-6,y+=rnd()*10);g.strokeStyle='#18141079';g.lineWidth=rnd()*1.4;g.stroke()
  }
  for(let i=0;i<6;i++){g.fillStyle='#282b2a23';g.fillRect(85+475*rnd(),h*rnd(),43+rnd()*100,51+rnd()*133)}
  if(kind!==2&&kind!==5){g.fillStyle=kind===1||kind===4?'#fff6d537':'#fff6d5d8';
  for(let side of [-1,1])g.fillRect(w*.5+side*317-3,0,8,h);
  g.fillStyle=kind===1||kind===4?'#fff7d141':'#fff7d1c4';
  for(let m=0;m<2;m++)g.fillRect(380,200+768*m,8,290)
  }
  if(kind===1)for(let i=0;i<31;i++){g.fillStyle=pick(['#24232239','#3c342b44','#48433861']);g.fillRect(48+604*rnd(),h*rnd(),29+rnd()*147,24+rnd()*142)}
  if(kind===4){
   for(let j=0;j<44;j++){
    let x=rnd()*w,y=rnd()*h,rx=15+rnd()*90,ry=rx*(.56+rnd())
    g.beginPath()
    for(let i=0;i<28;i++){
     let a=i*PI/14,rough=.8+rnd()*.19
     let coord=t=>Math.sign(t)*Math.pow(abs(t),.45)
     g.lineTo(x+coord(cos(a))*rx*rough,y+coord(sin(a))*ry*rough)
    }
    g.closePath();g.fillStyle=pick(['#22252a86','#8c86724a','#211f1e59','#272828b3']);g.fill()
    g.lineWidth=.4+2*rnd();g.strokeStyle='#13141570';g.stroke()
   }
  }
  if(kind===2||kind===5){
   for(let j=0;j<2500;j++){
    let x=w*rnd(),y=h*rnd(),r=1+4*rnd()**3
    if(rnd()<.78&&cos(x/w*PI*8)<-.15)continue
    g.fillStyle='#28190470';g.fillRect(x+1,y+1,r,r*.8)
    g.fillStyle=pick(['#c9bc97b0','#635440a9','#b09c86ab']);g.fillRect(x,y,r,r*.76)
   }
  }
  if(kind===3)for(let i=0;i<4;i++){g.fillStyle='#25272bb9';g.fillRect(0,i*h/4,w,11)}
  for(let j=0;j<48000;j++){
   g.fillStyle=pick(['#35312c56','#fff8de38','#59534992']);g.fillRect(w*rnd(),h*rnd(),1+rnd()*3,1+rnd()*4)
  }
 })
}
export function roadside(scene,rock,clock,coach,attach,drop,small,apple,night=false){
 const {town,roadKind,bends,bridge,tunnel,openSide,brokenRail,gaps,weakAt}=night?valleyRoad:regular
 const blossoms=flowerMaterial(clock),opaque=pickFruit(apple)
 const ground=night?heights():null
 const flow=streamMaterial(rock,clock),beds=night?gardenMaterial(clock):null
 const appleLeaves=new T.MeshLambertMaterial({map:apple||rock,side:T.DoubleSide,vertexColors:true,alphaTest:.38})
 appleLeaves.onBeforeCompile=s=>{
  s.uniforms.wind=clock
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=uv.y*uv.y*.043*sin(1.7*wind+position.z*.63);
   transformed.z+=uv.y*uv.y*.028*sin(1.9*wind+position.x*.56);`)
 }
 const washOn={value:0},spray=wheelSpray(scene)
 const surfaces=Array.from({length:6},(_,kind)=>{
 let pavement=tar(kind);pavement.wrapT=T.RepeatWrapping;pavement.anisotropy=6;pavement.repeat.y=kind===4?.73:kind===5?.86:1
 const asphalt=new T.MeshPhongMaterial({map:pavement,specular:0x161714,shininess:12,vertexColors:true});
 // Project the bus body along the late afternoon sun. The road still receives
 // the higher-resolution static shadow field from trees, railings and houses.
 if(night)asphalt.defines={...asphalt.defines,ROAD_SURFACE:1}
 asphalt.onBeforeCompile=s=>{
  s.uniforms.bus=coach
  s.uniforms.seamMap={value:surfaces[0].map};s.uniforms.noiseMap={value:rock}
  s.vertexShader='attribute float seam;varying float mixRoad;varying vec2 roadUv;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n mixRoad=seam; roadUv=uv;')
  s.fragmentShader='uniform sampler2D seamMap,noiseMap;varying float mixRoad;varying vec2 roadUv;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float uneven=texture2D(noiseMap,tarPoint.xz*.052).r;
    if(mixRoad<.999){
     float cut=smoothstep(.07,.93,mixRoad+clamp(uneven-.18,-.14,.14)*1.61*sin(3.14159*mixRoad));
     diffuseColor.rgb=mix(texture2D(seamMap,roadUv).rgb,diffuseColor.rgb,cut);
    }
    diffuseColor.rgb*=.911+.47*uneven;`)
  s.vertexShader='varying vec3 tarPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tarPoint=position;')
  s.fragmentShader='varying vec3 tarPoint; uniform vec4 bus;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uvRoad=tarPoint.xz-bus.xz;
   if(dot(uvRoad,uvRoad)<135.){
    vec2 xy=vec2(cos(bus.w),sin(bus.w));
    float shade=0.;
    for(int k=0;k<6;k++){
     vec2 d=uvRoad-vec2(1.295,.751)*(.33+.612*float(k));
     vec2 delta=abs(vec2(dot(xy,d),dot(vec2(-xy.y,xy.x),d)))-vec2(1.213,4.52);
     shade=max(shade,1.-smoothstep(-.08,.17+.039*float(k),max(delta.x,delta.y)));
    }
    diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.45,.565),shade);
   }
   diffuseColor.rgb*=.64+.36*smoothstep(.015,.115,min(vMapUv.x,1.-vMapUv.x));
  `);
  dampRoad(s,washOn)
 };

 return asphalt
 })
 const dust=new T.MeshLambertMaterial({map:rock,side:T.DoubleSide,vertexColors:true})
 dust.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb=vec3(.127,.11,.085)+diffuseColor.rgb*.28;`)}
 const turfMat=new T.MeshLambertMaterial({vertexColors:true,map:rock})
 turfMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 lawn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lawn=position.xz;')
  s.fragmentShader='varying vec2 lawn;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   float detail=texture2D(map,lawn*.103).g;
   float ground=texture2D(map,lawn*.031).r;
   diffuseColor.rgb*=vec3(.53+.47*ground+1.09*detail)*(.98+.07*sin(lawn.y*.988));`)
 }
 const tunnelMat=new T.MeshLambertMaterial({map:rock,vertexColors:true,side:T.DoubleSide})
 // Project rock in world metres, so tall skirts and steep portal faces
 // have the same grain size as the mountain they meet.
 tunnelMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cutPos,cutDir;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cutPos=position;cutDir=normal;')
  s.fragmentShader='varying vec3 cutPos,cutDir;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 w=pow(abs(cutDir),vec3(4.));
   w/=max(.001,w.x+w.y+w.z);
   vec3 pCut=cutPos*.144;
   vec4 wall=texture2D(map,pCut.zy)*w.x+texture2D(map,pCut.xz)*w.y+texture2D(map,pCut.xy)*w.z;
   diffuseColor*=vec4(wall.rgb*(.84+.82*texture2D(map,pCut.xy*.31+pCut.z*.17).g),wall.a);
  `)
 }
 const stoneMat=new T.MeshLambertMaterial({map:rock,vertexColors:true})
 const grass=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:rock})
 grass.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cluster;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cluster=position;')
  s.fragmentShader='varying vec3 cluster;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 plot=cluster.xz+vec2(.42,.58)*cluster.y;
   float leaf=texture2D(map,plot*.39).g;
   float tuft=texture2D(map,plot*.087).g;
   diffuseColor.rgb*=vec3(.42+1.66*leaf+.89*tuft);`)
 }
 const bulbMat=new T.MeshBasicMaterial({vertexColors:true});bulbMat.defines={LIGHT_SOURCE:1}
 const paneMat=new T.MeshLambertMaterial({vertexColors:true});paneMat.defines={GLASS_LIGHT:1}
 const waterMat=new T.MeshBasicMaterial({side:T.DoubleSide,map:rock,transparent:true,depthWrite:false})
 waterMat.onBeforeCompile=s=>{
  s.uniforms.uTime=clock
  s.fragmentShader='uniform float uTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   float a=texture2D(map,vMapUv*vec2(2.3,.41)+vec2(0.,uTime*1.3)).r;
   diffuseColor=vec4(vec3(.61,.72,.71)+a*.44,.19+a);
  `)
 }
 const fm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 fm.onBeforeCompile=s=>{s.uniforms.uTime=clock;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.z+=(1.-uv.y)*(.126*sin(uTime*5.+position.x*1.33)+.068*sin(uTime*8.6+position.z*2.37));
 transformed.y+=(1.-uv.y)*.063*sin(uTime*4.+position.x*1.2);`)}

 const images=new Map(),edge=data('edge'),byTile=new Map(),cache=new Map()
 const orchard=planBlossoms(edge,data('trees'),night)
 let exposed=[]
 const L=108
 for(let j=0;j<edge.length;j+=5){
  let k=Math.floor(edge[j+3]/L)
  if(!byTile.has(k))byTile.set(k,[])
  byTile.get(k).push(j)
 }
 // The road bed is always present, even when a compact bend reveals a
 // much later section of the road. Stream only the roadside detail.
 const tint=s=>new T.Color().setScalar(.96+.036*cos(s*.32)+.044*sin(s*.193))
 for(let i=-1;i<21;i++){
  const roads=surfaces.map(()=>new Batch()),base=new T.Group()
  for(let s=i===-1?-108:i*1000;s<(i===20?21140:(i+1)*1000);s++){
    const t=s+1
    roads[roadKind(s+.5)].quad(at(s,-4.57),at(s,4.57),at(t,4.57),at(t,-4.57),[tint(s),tint(s),tint(t),tint(t)],0,s/17.2,1,t/17.2)
  }
  roads.forEach((b,j)=>{
   let m=b.add(base,surfaces[j]);if(!m)return
   m.receiveShadow=true
   const uv=m.geometry.attributes.uv
   const fade=new Float32Array(uv.count).fill(1)
   if(j!==0&&j!==3){
    for(let k=0;k<uv.count;k+=2){
     const s=Math.round(uv.getY(k)*17.2)
     for(let d=0;d<6;d++)if(roadKind(s-d-.5)!==j||roadKind(s+d+.5)!==j){
      fade[k]=fade[k+1]=d/6;break
     }
    }
   }
   m.geometry.setAttribute('seam',new T.BufferAttribute(fade,1))
   const wet=new Float32Array(uv.count)
   for(let i=0;i<uv.count;i+=2){
    const u=Math.round(uv.getY(i)*17.2)
    wet[i]=wet[i+1]=depthAt(stretches[+night],night?21000-u:u)
   }
   m.geometry.setAttribute('wash',new T.BufferAttribute(wet,1))
  })
  attach(base)
 }
 const centers=Array.from({length:197},(_,i)=>route((i-.5)*L))
 function make(k){
 const lo=k*L,hi=Math.min(21140,lo+L),root=new T.Group(),lamps=[]
 root.userData.lamps=lamps
 const rnd=rng(443+k*5397),pick=a=>a[Math.floor(rnd()*a.length)]
 const plants=new Batch()
 let turf=new Batch(),granite=new Batch(),blocks=new Batch(),grit=new Batch(),green=new Batch(),glass=new Batch(),bulbs=new Batch(),flags=new Batch(),falls=new Batch()
 const poster=(hi,en,base,w,h,point,rot,ink='#fffae5')=>{
  const id=[hi,en,base,ink].join()
  if(!images.has(id)){
   const map=roadSign(hi,en,base,ink)
   images.set(id,new T.MeshBasicMaterial({map,side:T.FrontSide}))
   if(night)images.get(id).defines={REFLECTIVE_SIGN:1}
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),images.get(id));m.position.set(...point);m.rotation.y=rot;root.add(m)
 }
 const sign=(s,d,y,w,hi,en,col,ink)=>poster(hi,en,col,w,w*.43,at(s,d,y),-route(s).a+(night?PI:0),ink)
 const unit=(s,d,y,w,h,l,c,ry=0,rx=0,rz=0)=>blocks.box(...at(s,d,y),w,h,l,c,ry-route(s).a,rx,rz);


 for(let s=lo;s<hi;s++){
  let t=s+1
  const type=roadKind(s+.5)
  if(type===2||type===5||type===4){
   const trail=rng(10517*s+342)
   for(let i=0;i<(type===4?2:6);i++){
    const e=trail()>.5?1:-1,r=.025+.063*trail(),d=e*(trail()>.2?3.36+.79*trail():trail()*.62)
    granite.rock(...at(s+trail(),d,.006),r,.42*r,r*.8,trail()>.55?0xb7a389:0xf5e1c4,trail()*PI)
   }
  }
  for(let side of [-1,1]){
   const width=m=>night&&(abs(m-14740)<313||abs(m-18350)<272)?5.22:5.22+8.9*town(m,side)
   let x=4.54*side,d=width(s)*side,j=width(t)*side
   if(abs(s+.5-(night?14110:15111))>13)grit.quad(at(s,x,-.018),at(s,d,-.067),at(t,j,-.067),at(t,x,-.018),0xc5aa80,0,s*.19,Math.abs(d-x)*.21,t*.19)
   if(s%12===0&&type!==2&&type!==5)bulbs.box(...at(s,side*3.92,.022),.109,.037,.19,0xe6af3b,-route(s).a)
  }
  if(bridge(s,1)||tunnel(s,1))continue
  const side=openSide(s),d=4.38*side
  const highMeadow=night&&abs(s-14740)<300
  if(s%3===0&&(town(s,side)<.2||highMeadow)&&!brokenRail(s)){
   if(weakAt(s)){
    const rust=s%2?0x934023:0xae5e39
    const post=new Batch(),origin=at(s,d)
    post.box(0,.43,0,.15,.88,.14,rust,-route(s).a,0,.18*sin(s))
    const end=u=>at(u,d+.14*sin(u),.62+.22*cos(u)).map((v,i)=>v-origin[i])
    post.beam(end(s),end(s+3),.116,.183,rust)
    post.box(0,.75,-.01,.18,.097,.20,0xff641b)
    const piece=post.add(root,solid);piece.position.set(...origin)
    ;(root.userData.railPieces??=[]).push({piece,s,origin,side})
   }else if(Math.sin(s*.009)>.23||bends.some(c=>Math.abs(s-c)<71)){
    unit(s,d,.32,.47,.67,1.93,0xefe4cc,0,Math.atan(route(s).grade));
    for(let dir of [-1,1])unit(s+dir*.65,d,.323,.49,.68,.42,0x36383a,0,Math.atan(route(s).grade));
    unit(s,d-side*.246,.41,.035,.23,.31,0xe9a126)
   }else{
    unit(s,d,.403,.132,.89,.178,0x60615a);
    for(let h of [.45,.69])blocks.beam(at(s,d-side*.06,h),at(s+3,d-side*.06,h),.096,.158,0xb9b7a5)
    unit(s,d-side*.12,.71,.064,.125,.17,0xffc04c)
   }

   if(town(s,-side)<.04&&rnd()<.65)unit(s,-side*4.91,.198,.4,.65,3.03,0x887968,0,Math.atan(route(s).grade))
  }
  if(s%3===0&&gaps.some(([a,b])=>s===a-3||s===b)){
   unit(s,d, .82,.16,1.66,.16,0x222831)
   for(let h of [.43,.95,1.47])unit(s,d,h,.21,.26,.21,0xffac28)
   bulbs.box(...at(s,d,1.71),.23,.14,.23,0xff3921,-route(s).a)
  }
  for(let c of bends)if(abs(s-c)<49&&s%12===0){
   let dir=Math.sign(route(c+12).a-route(c-12).a),x=-dir*4.89
   unit(s,x,1.04,.081,2.34,.09,0x343534);unit(s,x,1.87,.99,1.19,.084,0x1f2824)
   unit(s+(night?.049:-.049),x,1.87,.91,1.12,.06,0xffba20)
   for(let k of [-1,1])unit(s+(night?.105:-.105),x,1.87+k*.208,.233,.694,.07,0x20241f,0,0,k*.787*dir)
  }
 }
 grit.add(root,dust).receiveShadow=true
 const grove=new Set(),fruit=new Batch(),bloom=new Batch(),crop=new Batch()
 for(let i of byTile.get(k)||[]){
  const [x,y,z,s,d]=edge.subarray(i,i+5);
  if(tunnel(s)||bridge(s)||abs(d)<4.79||night&&abs(s-14740)<305)continue
  if(exposed.some(([a,b])=>(x-a)**2+(z-b)**2<136))continue
  if(orchard.trees.has(i))floweringTree(blocks,bloom,x,y,z,orchard.trees.get(i))
  if(!orchard.trees.has(i)&&(night?((s>8700&&s<9340)||(s>5850&&s<6230)||(s>2130&&s<2490)):((s>6190&&s<6460)||(s>6585&&s<6820)||(s>7750&&s<7930)))&&d>5.97&&d<12.1){
   const cell=(s/4.9|0)*2+(d>8.9?1:0)
   if(!grove.has(cell)){
    grove.add(cell)
    const small=rnd()<.49,h=(small?3.55:4.14)+rnd()*1.02,w=h*(small?.484:.404),ang=rnd()*PI
    const color=new T.Color(pick([0xbbcfaa,0xc5daae,0xabc5a1,0xd6d2aa])),base=color.clone().multiplyScalar(.68)
    const left=small?.509:.004,right=small?.995:.492,bottom=y-.22
    for(let j=0;j<3;j++){
     let a=ang+j*PI/3,dx=cos(a)*w,dz=sin(a)*w
     if(d<9.9)apples(crop,opaque,x,bottom,z,dx,dz,h,j===1?right:left,j===1?left:right,small?.827:.989,Math.floor(1031*s)+j*8521)
     fruit.quad([x-dx,bottom,z-dz],[x+dx,bottom,z+dz],[x+dx,bottom+h,z+dz],[x-dx,bottom+h,z-dz],
       [base,base,color,color],j===1?right:left,.008,j===1?left:right,small?.827:.989)
    }
   }
  }
  if(rnd()<.34){
   const k=.055+rnd()**2*Math.min(1.79,(abs(d)-4.62)*.39);
   gritRock(x,y,z,k)
  }else{
   let col=pick([0x9a993b,0x69782b,0xa7a755,0x8f8c41,0x908634]);
   for(let j=0;j<4;j++){
    let a=rnd()*PI*2,k=(.1+rnd()*.5)*clamp(abs(d)-4.28),w=.18*k;
    let p=x+cos(a)*.156,q=z+sin(a)*.156;
    green.quad([p-w,y-.12,q],[p+w,y-.12,q],[p+k*.39*cos(a),y+k,q+k*.39*sin(a)],[p+k*.39*cos(a)-.014,y+k,q+k*.39*sin(a)],col)
   }
  }
 }
 function gritRock(x,y,z,k){
  granite.rock(x,y-.195,z,k*.91,k*(.54+.6*rnd()),k*1.19,pick([0xe9ddcc,0xecdfce,0xd3c9b9,0xb0a68d,0xf5efdf]),rnd()*PI,rnd()*.32)
 }

 const crossing=night?14110:15111
 if(lo<=crossing&&hi>crossing)ravine({night,root,blocks,granite,flow,unit,bulbs})
 if(night)riverside({ground,lo,hi,blocks,green,plants,bloom,unit,sign,flags,granite,flow,root,people:passengers(blocks,rnd,pick),floweringTree})
 if(!night&&lo<=15111&&hi>15111)cascade(root,granite,flow)
 tunnels({night,lo,hi,root,material:tunnelMat,blocks,unit,bulbs,lamps,sign})
 // Leaf silhouettes and fruit share the same opacity mask, including at the carts.
 if(night&&lo<=8950&&hi>8950)for(let i=-4;i<=4;i++){
    const s=8950+8.7*i,[x,y,z]=at(s,11.63+.34*sin(i*7))
    const small=rnd()<.49,h=(small?5.32:5.83)+rnd()*1.13,w=h*(small?.484:.404),ang=rnd()*PI
    const color=new T.Color(pick([0xbbcfaa,0xc5daae,0xabc5a1,0xd6d2aa])),base=color.clone().multiplyScalar(.68)
    const left=small?.509:.004,right=small?.995:.492,bottom=y-.22
    for(let j=0;j<3;j++){
     let a=ang+j*PI/3,dx=cos(a)*w,dz=sin(a)*w
     apples(crop,opaque,x,bottom,z,dx,dz,h,j===1?right:left,j===1?left:right,small?.827:.989,Math.floor(1031*s)+j*8521)
     fruit.quad([x-dx,bottom,z-dz],[x+dx,bottom,z+dz],[x+dx,bottom+h,z+dz],[x-dx,bottom+h,z-dz],
       [base,base,color,color],j===1?right:left,.008,j===1?left:right,small?.827:.989)
    }
 }
 places({night,lo,hi,turf,blocks,glass,bulbs,stone:granite,flags,unit,sign,poster,pick,rnd,lamps,falls})
 for(let [b,m] of [[turf,turfMat],[bloom,blossoms],[plants,beds],[crop,solid],[fruit,appleLeaves],[granite,stoneMat],[blocks,solid],[green,grass],[flags,fm],[bulbs,bulbMat],[glass,paneMat],[falls,waterMat]]){
  let o=b.add(root,m)
  if(o&&!m.isMeshBasicMaterial){o.castShadow=b!==green;o.receiveShadow=true}
 }
 return attach(root)
 }
 return {
  flowering:orchard.list,
  clearBank(next){
   const changed=[...exposed,...next]
   exposed=next
   if(!changed.length)return
   for(const [k,node] of cache){
    const c=centers[k+1]
    if(changed.some(([a,b])=>Math.hypot(c.x-a,c.z-b)<108)){
     drop(node);cache.delete(k)
    }
   }
  },
  load(s,body){
   const show=[]
   for(let i=0;i<centers.length;i++){
    let c=centers[i],k=i-1,d=Math.hypot(body.x-c.x,body.z-c.z)
    let node=cache.get(k)
    if(d<507){
     if(!node){node=make(k);cache.set(k,node)}
     node.visible=true;show.push(node)
    }else if(node){
     node.visible=false
     if(d>665){drop(node);cache.delete(k)}
    }
   }
   return show
  },
  tick(s,t,dusk,run){
   washOn.value=run?.mud&&!run.news?1:0
   spray(run,t)
   const f=run?.fall
   for(const root of cache.values())for(const {piece,s:u,origin,side} of root.userData.railPieces||[]){
    const age=f?.rail&&Math.abs(s-u-1.5)<5?f.age:0
    if(!age&&!piece.userData.bent)continue
    piece.userData.bent=age>0
    piece.position.set(...origin)
    if(age){
     const a=route(u).a
     piece.position.x+=side*Math.cos(a)*age*7
     piece.position.z+=side*Math.sin(a)*age*7
     piece.position.y+=age*(1.4-7*age)
    }
    piece.rotation.set(age*3.7,side*age*2.8,age*4.3)
   }
  }
 }
}

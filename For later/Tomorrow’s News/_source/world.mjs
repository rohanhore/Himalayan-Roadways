import {cuts} from './cuts.mjs'
import {errandWorld} from './errand-world.mjs'
import {petals} from './season.mjs'
import {rockfall} from './slides.mjs'
import {forestEdge} from './forest.mjs'
import * as T from 'three'
import {Batch,solid,decal,surface} from './mesh.mjs'
import {data,at,route,clamp,rng,ease,unpack,selectTerrain} from './drive.mjs'
import {roadside} from './roadside.mjs'
import {lightWorld} from './atmosphere.mjs'
import {canopyMap} from './forest.mjs'
import {nightLife} from './return-life.mjs'
const {sin,cos,PI}=Math
async function texture(name){
 let t=await new T.TextureLoader().loadAsync('data:image/webp;base64,'+ASSETS[name])
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t
}
const windows=new T.MeshLambertMaterial({vertexColors:true})
windows.defines={GLASS_LIGHT:1}
export async function world(main,small,renderer,progress=()=>{}){
 const [pine,rock,sky,apple,packed]=await Promise.all(['pine','rock','sky','apple'].map(texture).concat(unpack()))
 progress('Planting the valley…',.47)
 await new Promise(r=>setTimeout(r,15))
 const clock={value:0},coach={value:new T.Vector4()}
 const {bind,update,switchLight}=lightWorld(main,renderer,small,sky,clock,coach)
 main.traverse(bind)
 const layouts=[]
 let active
 // Keep one shader/light rig. Construct the second corridor only on demand.
 function choose(night){
  selectTerrain(night)
  if(active===layouts[+night]&&active)return
  if(active)main.remove(active.scene)
  active=layouts[+night]??=build(night)
  main.add(active.scene);switchLight(active.crown,night)
 }
 function build(night){
 const scene=new T.Group()
 forestEdge(night?dataBank:packed)
 const crown=canopyMap(night)
 const g=new T.BufferGeometry(),position=data('land'),idx=data('tri')
 g.setAttribute('position',new T.BufferAttribute(position,3))
 g.setAttribute('shade',new T.BufferAttribute(data('shade'),1,true))
 g.setAttribute('riparian',new T.BufferAttribute(data('wet'),1,true))
 g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals()
 const bath=new T.MeshLambertMaterial()
 bath.onBeforeCompile=s=>{
  s.uniforms.strata={value:rock};
  s.vertexShader='attribute float shade,riparian;varying float wet;varying float ambientShade;varying vec3 soil,faceDir;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n soil=position;faceDir=normal;ambientShade=shade;wet=riparian;')
  s.fragmentShader='uniform sampler2D strata;varying float wet;varying float ambientShade;varying vec3 soil,faceDir;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=soil,n=normalize(faceDir);
   vec2 base=vec2(p.x+p.y*.44,p.z-.31*p.y);
   vec3 broad=texture2D(strata,base*.0068).rgb;
   float dry=clamp(broad.r*1.45+.18*sin(p.x*.033+p.z*.036)+.125*cos(p.y*.15),0.,1.);
   vec3 moss=mix(vec3(.037,.105,.058),vec3(.286,.301,.102),dry);
   vec3 fleck=texture2D(strata,base*.052).rgb;
   float steep=1.-smoothstep(.52,.77,n.y+.31*(fleck.r-.2));
   float waterLine=wet;
   vec2 uv=vec2((abs(n.x)>abs(n.z)?p.z:p.x)+p.y*.074,p.y-.25*(p.x+p.z))*.122;
   vec3 crag=texture2D(strata,uv).rgb;
   vec3 gravel=texture2D(strata,base*.49).rgb;
   vec3 forest=moss*(.49+fleck*1.89+gravel*1.04);
   vec3 cliff=crag*vec3(.88,.915,.875)*(.55+fleck+gravel*1.36);
   float gorge=smoothstep(10070.,10800.,-p.z)*(1.-smoothstep(12800.,14000.,-p.z));vec3 biome=mix(forest,cliff,max(steep,gorge*.68));
   if(homebound>.5){
    // Contour plots run across both slopes. Feather the crop rows with
    // distance and leave cliffs, shingle and the waterline uncovered.
    float along=-p.z+14.*sin(.03*p.x)+12.*sin(.017*p.y);
    float tea=max(1.-smoothstep(187.,350.,abs(along-15960.)),max(1.-smoothstep(88.,187.,abs(along-15190.)),1.-smoothstep(96.,211.,abs(along-4106.))));
    float crops=max(1.-smoothstep(220.,485.,abs(along-10286.)),1.-smoothstep(191.,448.,abs(along-4712.)));
    float bloom=1.-smoothstep(250.,340.,abs(along-12675.));
    float run=p.y*.254+.27*sin(.074*p.x+.012*p.z)+.09*cos(.1*p.z)+.17*fleck.r;
    float aa=1.-smoothstep(.13,.68,fwidth(run));
    float hedge=smoothstep(.05,.19,fract(run))*(1.-smoothstep(.79,.99,fract(run)));
    float parcel=.47+.23*sin(p.x*.031+p.z*.035)+.31*cos(p.z*.074-p.x*.008)+.29*(broad.b-.22);
    float plots=max(tea,crops)*smoothstep(.53,.81,n.y)*smoothstep(.12,.38,parcel);
    vec3 crop=mix(vec3(.131,.201,.042),vec3(.335,.382,.101),smoothstep(.28,.72,parcel));
    crop=mix(crop,vec3(.093,.214,.038),tea);
    crop=mix(crop,mix(vec3(.401,.183,.26),vec3(.492,.329,.128),smoothstep(.3,.54,parcel)),bloom*.75);
    vec3 terrace=mix(vec3(.105,.078,.048),crop,mix(.83,hedge,aa));
    biome=mix(biome,terrace*(.59+1.36*fleck+gravel),.79*plots);
    if(bloom>.0){
     // Irregular wildflower drifts extend over the opposite wall of the valley.
     vec2 pMeadow=p.xz+vec2(.39,-.42)*p.y;
     float mottled=sin(pMeadow.x*.157+sin(p.z*.138)*1.5)+.78*cos(pMeadow.y*.11-p.x*.087)+.79*sin((p.x+p.z)*.073);
     float patches=smoothstep(-.66,.81,mottled+fleck.r*2.15-.4);
     float zone=smoothstep(.54,.85,n.y)*bloom;
     vec3 petals=mix(vec3(.44,.136,.24),vec3(.78,.501,.041),smoothstep(.12,.46,broad.r+.18*cos(.032*p.z)));
     petals=mix(petals,vec3(.279,.18,.54),smoothstep(.42,.89,.5+.52*sin(.073*p.x+.033*p.z)));
     vec3 grass=vec3(.148,.292,.066)*(.64+fleck*.8+gravel*.86);
     biome=mix(biome,mix(grass,petals*(.63+1.47*gravel),patches*.78),zone);
    }
   }
   biome=mix(biome,vec3(.241,.208,.172)*(.57+gravel*1.99),waterLine);
   diffuseColor.rgb=biome*(.71+1.06*broad.g)*ambientShade;
  `)
 };
 // Shared vertex buffers keep the normals identical at terrain tile boundaries.
 const tiles=new Map(),tile=(x,z)=>{
  let i=Math.floor(x/218),j=Math.floor(z/218),k=1000*j+i
  if(!tiles.has(k))tiles.set(k,{x:i*218+109,z:j*218+109,f:[],trees:[],houses:[],bars:[],water:[],id:k})
  return tiles.get(k)
 }
 for(let i=0;i<idx.length;i+=3){
  let j=idx[i]*3
  tile(position[j],position[j+2]).f.push(idx[i],idx[i+1],idx[i+2])
 }
 for(let [n,k] of [['trees',4],['houses',5],['bars',4],['water',5]]){
  const a=data(n)
  for(let i=0;i<a.length-(n==='water'?5:0);i+=k)tile(a[i],a[i+2])[n].push(i)
 }
 const twig=new T.MeshLambertMaterial({map:pine,alphaTest:.44,vertexColors:true,side:T.DoubleSide})
 const farleaf=new T.MeshBasicMaterial({map:pine,alphaTest:.48,vertexColors:true,side:T.DoubleSide})
 twig.onBeforeCompile=s=>{
  s.uniforms.uTime=clock
  s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.x+=.179*uv.y*uv.y*sin(uTime*1.19+position.z*.179+position.x*.12);`)
 }
 const aqua=new T.MeshPhongMaterial({side:T.DoubleSide,map:rock,vertexColors:true,specular:0x9baba7,shininess:38})
 aqua.onBeforeCompile=s=>{
  s.uniforms.uTime=clock
  s.fragmentShader='uniform float uTime;\n'+s.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   float flow=uTime*(1.-.89*vColor.g);
   float r=texture2D(map,uv*vec2(2.,1.2)+vec2(.05,.095)*flow).r;
   float k=texture2D(map,uv*vec2(15.,9.)+vec2(.12,.57)*flow+vec2(.02,r*.53)).g;
   float f=texture2D(map,uv*vec2(6.,5.)+vec2(.14,.23)*flow+vec2(r*.3,k*.31)).b;
   float shore=smoothstep(.51,.99,abs(uv.x*2.-1.)+f*.41);
   float rapids=smoothstep(.17,.49,r+.45*k+.21*shore);
   float foam=smoothstep(.23,.61,k+.73*f)*rapids;
   vec3 deep=mix(vec3(.046,.124,.131),vec3(.052,.146,.159),vColor.g);
   vec3 surface=mix(deep,vec3(.261,.283,.221),min(1.,shore*.58+r*.71));
   diffuseColor.rgb=surface*(.88+.82*k+f*.89)+vec3(.68,.694,.656)*foam*(1.-.93*vColor.g);
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.23,.31,.38);`)
 }
 // Regenerate a tile only when the selected road events change. Keep
 // the original trees in scenic modes and the scripted morning story.
 let plan,clearings=[]
 const boulders=new T.MeshLambertMaterial({map:rock,vertexColors:true})
 function treesFor(t,near){
  const group=new T.Group(),b=new Batch(),trees=data('trees'),rand=rng(t.id+353)
  for(let i of t.trees){
   let x=trees[i],y=trees[i+1],z=trees[i+2],h=trees[i+3]
   const u=Math.floor(rand()*3)/3,rot=rand()*PI
   const col=new T.Color([0x9cb69a,0xaccaa9,0xb5ba84,0x7fac9a,0xd2cc8e][i/4%5]).multiplyScalar(near?1.18:.9)
   let bottom=col.clone().multiplyScalar(.56),w=h*(.227+rand()*.062)
   if(i>=(night?dataBank:packed).firstNewPine)w=Math.min(3.47,w*.814)
   if(clearings.some(([a,b])=>(x-a)**2+(z-b)**2<102))continue
   y-=h*.076
   const count=near?3:2
   for(let j=0;j<count;j++){
    const dx=w*cos(rot+PI*j/count),dz=w*sin(rot+PI*j/count)
    b.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[bottom,bottom,col,col],u+.002,0,u+.331,.998)
   }
  }
  const m=b.add(group,near?twig:farleaf)
  if(m)m.castShadow=m.receiveShadow=near
  return group
 }
 function scenery(t){
  const group=new T.Group(),rand=rng(t.id+882)
  if(t.water.length){
   const river=new Batch(),a=data('water')
   const pt=(i,d)=>[a[i]+d*(a[i+3]+2.71),a[i+1],a[i+2]]
   for(let i of t.water){
    const c=new T.Color(1,a[i+4],1)
    river.quad(pt(i,-1),pt(i,1),pt(i+5,1),pt(i+5,-1),c,0,-a[i+2]/18,1,-a[i+7]/18)
   }
   const m=river.add(group,aqua);m.receiveShadow=true
  }
  let b=new Batch(),a=data('bars')
  for(let i of t.bars){
   const w=a[i+3]*.93
   b.rock(a[i],a[i+1]-.33,a[i+2],w*1.2,w*(.48+rand()*.53),w*1.38,0xdfd1bc,rand()*6,.2)
  }
  b.add(group,boulders)
  a=data('houses');b=new Batch()
  const pane=new Batch()
  for(let i of t.houses){
   const x=a[i],y=a[i+1],z=a[i+2],k=a[i+3],yaw=a[i+4],h=3.19+Math.floor(rand()*3)*2.76
   if(z<-10460&&z>-13800&&rand()<.77||night&&z< -13550&&rand()<.52)continue
   const roof=[0x2a5255,0x48736a,0x9d342a,0xa55032,0x447077,0x657975][rand()*6|0]
   const wall=[0xf4d9a9,0xd3b58a,0xf4dfc6,0xbfddc6,0xdeac6f,0xd0804c][rand()*6|0]
   const box=(u,v,w,W,H,L,col,p=0,m=b)=>m.box(x+(cos(yaw)*u+sin(yaw)*w)*k,y+v*k,z+(cos(yaw)*w-sin(yaw)*u)*k,W*k,H*k,L*k,col,yaw,p)
   box(0,h/2-.31,0,6.93,h+.62,7.51,wall)
   box(0,h+.11,0,7,1.15,3.8,0x63432f)
   box(0,night?-1.88:-8.57,0,7.06,night?4.13:17.51,7.61,0x746659)
   if(night){
    box(0,.09,0,8.48,.38,8.78,0x857766)
    box(0,-1.68,0,8.13,3.35,8.38,0x756859)
    box(-1.82,h+.83,1.4,.68,1.86,.63,0x60534b)
    box(-1.82,h+1.84,1.4,.84,.21,.81,0x443c36)
    box(0,1.03,3.77,1.08,2.06,.2,0x463027)
    for(let e of [-1,1])box(3.3*e,h*.5,3.78,.18,h,.16,0x544033)
   }
   for(let e of [-1,1]){
    box(0,h+.51,e*2.04,8.07,.27,4.49,roof,e*.29)
    for(let j=1.67;j<h;j+=2.76){
     box(0,j-.89,e*3.78,7.09,.13,.28,0x61442f)
     for(let k of [-1,0,1]){
      box(2.01*k,j,e*3.77,1.19,1.32,.08,0x18343b,0,rand()>(night?.962:.58)?pane:b)
      box(e*3.49,j,2*k,.09,1.3,1.39,0x18343b,0,rand()>(night?.962:.58)?pane:b)
     }
    }
   }
  }
  const m=b.add(group);if(m)m.castShadow=m.receiveShadow=true;pane.add(group,windows)
  return group
 }
 function attach(o){o.traverse(bind);scene.add(o);return o}
 function drop(o){scene.remove(o);o.traverse(x=>x.geometry?.dispose())}
 const road=roadside(scene,rock,clock,coach,attach,drop,small,apple,night)
 const drift=petals(scene,small,road.flowering),slide=rockfall(scene,rock,night)
 const evening=night?nightLife(scene):null
 const birds=[]
 for(let i=0;i<7;i++){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array([-.08,0,0,-.73,.21,0,-1.36,.09,.21,-.41,.05,.32,0,0,.26,.08,0,0,.73,.21,0,1.36,.09,.21,.41,.05,.32]),3))
  geo.setIndex([0,1,3,1,2,3,3,4,0,5,6,8,6,7,8,8,4,5])
  let o=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x322e2b,side:T.DoubleSide}));scene.add(o);birds.push(o)
 }
 const storyBank=[{s:4310,kind:'block'}]
 const tasks=night?errandWorld(scene):null
 scene.traverse(bind)
 let last=-5000,visible=[],lastRoad=-5000
 return {scene,crown,draw(time,body,bearing,s,run){
  const selected=run?.news?storyBank:run?.slides||null
  if(plan!==selected){
   plan=selected
   const next=[]
   for(const event of selected||[]){
    const cut=selected===storyBank?{side:1}:cuts[+night][event.s]
    if(!cut||!['block','gravel'].includes(event.kind))continue
    const [x,,z]=at(run.path.physical(event.s),11.9*cut.side)
    next.push([x,z])
   }
   for(const t of tiles.values())if(t.grove&&[...clearings,...next].some(([x,z])=>Math.abs(x-t.x)<121&&Math.abs(z-t.z)<121)){
    drop(t.grove);t.grove=null
   }
   clearings=next;last=lastRoad=-5000
   road.clearBank(clearings)
  }
  tasks?.(run)
  drift(s,time,run?.v||0,night?-1:1,clearings);slide(run)
  coach.value.set(body.x,body.y,body.z,bearing)
  clock.value=time
  if(Math.abs(s-last)>21){
   const cx=body.x,cz=body.z
   for(const t of tiles.values()){
    let d=Math.hypot(cx-t.x,cz-t.z)
    if(d<1210&&!t.ground&&t.f.length){
     const geo=new T.BufferGeometry();geo.attributes=g.attributes;geo.setIndex(t.f)
     const bounds=new T.Box3(),v=new T.Vector3()
     for(let j of t.f)bounds.expandByPoint(v.fromArray(position,j*3))
     geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
     t.ground=attach(new T.Mesh(geo,bath));t.ground.receiveShadow=t.ground.castShadow=true
    }
    if(t.ground)t.ground.visible=d<1210
    if(d<952&&!t.group)t.group=attach(scenery(t))
    if(t.group)t.group.visible=d<952
    let near=d<373
    if(t.trees.length&&d<960&&(!t.grove||t.near!==near)){
     if(t.grove)drop(t.grove)
     t.grove=attach(treesFor(t,near));t.near=near
    }
    if(t.grove)t.grove.visible=d<960
    if(d>1180){
     if(t.grove){drop(t.grove);t.grove=null}
     if(t.group){drop(t.group);t.group=null}
    }
   }
   last=s
  }
  if(Math.abs(s-lastRoad)>12){visible=road.load(s,body);lastRoad=s}
  const dusk=update(s,visible,night)
  evening?.(s,time,dusk)
  road.tick(s,time,dusk,run)
  birds.forEach((o,i)=>{
   let a=.103*time+i*5;o.scale.setScalar(.89)
   let p=route(s+(night?-1:1)*(109+i*27))
   o.position.set(p.x-54+cos(a)*(49+i*4),p.h+27+sin(a*3)*4+i*7,p.z-61*cos(i*3)+73*sin(a))
   o.visible=night?s<15950:s<17200;o.rotation.set(-.09,Math.PI-a,.19+.25*sin(a*2))
  })
 }}
 }
 let dataBank=null
 choose(false)
 progress('Warming up the engine…',.83)
 return {
  ready:night=>!!layouts[+night],
  async prepareNight(){
   dataBank=await unpack(true)
   progress('Lighting the villages…',.57)
   await new Promise(r=>setTimeout(r,24))
   choose(true)
   progress('Starting the morning service…',.89)
  },
  choose,
  draw(...args){active.draw(...args)}
 }
}

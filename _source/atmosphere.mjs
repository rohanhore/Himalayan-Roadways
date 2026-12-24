import {surface} from './mesh.mjs'
import {schedule,returnTime} from './journey.mjs'
import {valleyRoad} from './morning-road.mjs'
import {forestWeather,forestShader} from './forest.mjs'
import * as T from 'three'
import {clamp,ease,at,route} from './drive.mjs'
import {band,caves} from './road.mjs'
const environment=`
uniform sampler2D peaks;
uniform float hazeTime;
uniform vec4 weather;
uniform float homebound;
uniform float nightArc;
uniform vec4 probe;
uniform vec4 lights[5];
uniform vec3 sunAxis;
uniform vec3 lampAim;
float cirrusHash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
 v+=dot(v,v.yzx+19.19);
 return fract((v.x+v.y)*v.z);
}
float cirrus(vec2 p){
 vec2 q=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(cirrusHash(q),cirrusHash(q+vec2(1.,0.)),f.x),mix(cirrusHash(q+vec2(0.,1.)),cirrusHash(q+1.),f.x),f.y);
}
vec3 panorama(vec3 v){
 float h=asin(clamp(v.y,-1.,1.)),a=atan(v.x,-v.z)/3.14159265+.337;
 // Keep the distant ridge continuous down to the valley floor. Compress
 // the bottom of the panorama so the dark foreground cannot reappear.
 float elevation=.516+h*.934;
 float distant=.526+.046*exp(min(0.,(elevation-.572)/.046));
 vec2 uv=vec2(a,clamp(max(elevation,distant),.003,.998));
 vec3 p=textureLod(peaks,uv,0.).rgb;
 // Only the snowline and sky belong in the background. Fade lower
 // foothills into the same continuous haze as the outermost terrain.
 vec3 baseHaze=mix(vec3(.281,.365,.419),vec3(.61,.67,.72),smoothstep(-.38,.184,h));
 p=mix(baseHaze,p,smoothstep(-.212,.078,h));
 // Mountains remain in world space. The sky cap takes over before the upper texel.
 if(h>.355){
  vec3 cap=mix(vec3(.223,.41,.595),vec3(.097,.219,.391),smoothstep(.35,1.44,h));
  p=mix(p,cap,smoothstep(.374,.556,h));
  if(weather.y<.999){
   vec2 q=v.xz/max(.301,v.y)*vec2(1.87,3.64)+vec2(.006,.002)*hazeTime;
   float cloud=.54*cirrus(q)+.265*cirrus(2.09*q)+.132*cirrus(4.21*q)+.063*cirrus(8.71*q);
   p=mix(p,vec3(.91,.901,.838),.58*smoothstep(.46,.755,cloud)*smoothstep(.36,.56,h)*(1.-weather.y));
  }
 }
 float u=max(0.,dot(v,sunAxis));
 float sunUp=homebound>.5?smoothstep(.006,.077,sunAxis.y):1.;
 vec3 c=mix(p,vec3(.98,.806,.58),.08+.48*pow(u,7.));
 c=mix(c,vec3(.752,.804,.817),.31*(1.-smoothstep(-.138,.155,v.y)));
 float low=1.-smoothstep(.025,.55,h);
 vec3 fire=p*mix(vec3(.64,.37,.57),vec3(1.31,.64,.38),low);
 fire+=vec3(.37,.126,.056)*low+vec3(.87,.33,.13)*pow(u,10.);
 fire=mix(fire,vec3(.36,.13,.088),.43*(1.-smoothstep(-.19,.12,h)));
 c=mix(c,fire,weather.x);
 c+=vec3(1.,.65-.24*weather.x,.315-.21*weather.x)*(.94*pow(u,75.)+sunUp*(2.1*pow(u,980.)+4.*smoothstep(.99976,.9999,u)));
 vec3 blue=p*vec3(.059,.103,.174)+vec3(.001,.004,.013);
 float sunset=weather.y*(1.-weather.y);
 blue+=vec3(.35,.097,.046)*low*sunset;
 c=mix(c,blue,weather.y);
 vec2 point=vec2(a*3.14159,h)*325.;
 float star=fract(sin(dot(floor(point),vec2(127.1,311.7)))*43758.5453);
 c+=vec3(.92,.93,1.)*smoothstep(.992,1.,star)*(1.-smoothstep(.045,.39,length(fract(point)-.5)))*smoothstep(.21,.425,h)*pow(weather.y,3.);
 if(homebound>.5){
  // Arc is elapsed in-game time measured in units of 90 minutes.
  float predawn=1.-smoothstep(.19,.91,nightArc);
  float scatter=smoothstep(.12,.97,nightArc);
  float belt=sin(3.14159*scatter);
  float rim=1.-smoothstep(.0,.30,abs(h-.083));
  vec3 nocturne=p*vec3(.017,.032,.069)+vec3(.001,.004,.018);
  vec3 early=vec3(.027,.037,.093)*smoothstep(0.,.3,h)+vec3(.34,.109,.049)*rim*(.23+.77*pow(u,3.));
  c=mix(c,nocturne,predawn);
  c+=early*belt*.61;
  c+=vec3(.65,.82,1.)*smoothstep(.988,1.,star)*(1.-smoothstep(.08,.33,length(fract(point)-.5)))*smoothstep(.135,.32,h)*predawn*(.84+.16*sin(3.*hazeTime+star*3525.));
  if(nightArc<.97){
   vec3 lunar=normalize(vec3(.19-.68*nightArc,.253-.179*nightArc,1.));
   float m=max(0.,dot(v,lunar));
   vec3 right=normalize(cross(vec3(0.,1.,0.),lunar));
   vec2 uv=vec2(dot(v,right),dot(v,cross(lunar,right)))*45.;
   float d=length(uv);
   float cloud=smoothstep(.40,.69,cirrus(v.xz*21.+vec2(.031,.013)*hazeTime)+.19*cirrus(v.xy*36.));
   float fade=(1.-smoothstep(.45,.97,nightArc))*(.94-.38*cloud);
   c+=vec3(.105,.16,.32)*(.21*pow(m,96.)+.58*pow(m,1740.))*fade;
   if(d<1.09&&m>.95){
    float relief=.22*cirrus(uv*4.)+.11*cirrus(uv*11.)+.08*cirrus(uv*26.);
    float z=sqrt(max(.0,1.-d*d));
    float earthlight=smoothstep(-.14,.17,dot(vec3(uv,z),normalize(vec3(-.8,.29,.71))));
    vec3 disc=mix(c,vec3(.98,.94,.86)*(.65+relief),earthlight);
    c=mix(c,disc,fade*(1.-smoothstep(.91,1.08,d)));
   }
  }
 }else{
  float moon=max(0.,dot(v,normalize(vec3(-.294,.367,-1.))));
  c+=vec3(.76,.84,1.)*(smoothstep(.99977,.99995,moon)+.1*pow(moon,214.))*weather.y;
 }
 return c;
}`
export function lightWorld(scene,renderer,small,sky,clock,coach){
 const atmosphere=environment+'\n#define FOREST_STEPS '+(small?10:18)+'\n'+forestShader
 const forest={value:new T.Vector3()},crown={value:null}
 const sun=new T.DirectionalLight(0xffdfaa,2.52),hemi=new T.HemisphereLight(0xcbe4ff,0xf0d3a4,1.56)
 sun.castShadow=true
 let span=small?1024:3072
 sun.shadow.mapSize.set(span,span)
 Object.assign(sun.shadow.camera,{left:-167,right:167,top:161,bottom:-161,near:32,far:1390})
 sun.shadow.bias=-.000065;sun.shadow.normalBias=.085;sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,hemi)
 scene.fog=new T.FogExp2(0xafc3c9,.00155)
 sky.wrapS=T.MirroredRepeatWrapping;sky.wrapT=T.ClampToEdgeWrapping
 const weather={value:new T.Vector4()},sunAxis={value:new T.Vector3()},lampAim={value:new T.Vector3()},lights={value:Array.from({length:5},()=>new T.Vector4())}
 const uniforms={homebound:{value:0},nightArc:{value:0},forest,crown,peaks:{value:sky},hazeTime:clock,weather,probe:coach,sunAxis,lampAim,lights}
 const dome=new T.Mesh(new T.SphereGeometry(3540,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
  fragmentShader:atmosphere+`
  varying vec3 ray;
  void main(){
   gl_FragColor=vec4(panorama(normalize(ray)),1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb=forestAir(gl_FragColor.rgb,normalize(ray),1600.);
  }`
 }));dome.frustumCulled=false;dome.renderOrder=30;scene.add(dome)
 T.ShaderChunk.fog_pars_vertex+='\nvarying vec3 horizonRay;\n'
 T.ShaderChunk.fog_vertex+='\nhorizonRay=(vec4(mvPosition.xyz,0.0)*viewMatrix).xyz;\n'
 T.ShaderChunk.fog_pars_fragment+='\nvarying vec3 horizonRay;\n'+atmosphere+'\n'
 T.ShaderChunk.fog_fragment=`
 #ifdef USE_FOG
 float rangeM=length(horizonRay);
 vec3 rayDir=normalize(horizonRay);
 vec3 here=horizonRay+cameraPosition;
 float air=1.-exp(-pow((.00183+weather.w*.00123)*rangeM,1.54));
 float lightDir=max(0.,dot(rayDir,sunAxis));
 float movingShade=1.-smoothstep(-.38,.76,sin(.037*here.x-hazeTime*.066)+.68*sin(.029*here.z+hazeTime*.119));
 vec3 baseCol=gl_FragColor.rgb;
 float darkness=max(weather.y,weather.z);
 if(homebound>.5){
  float haze=sin(3.14159*smoothstep(.17,1.22,nightArc));
  float deep=1.-smoothstep(.17,.82,nightArc);
  gl_FragColor.rgb*=1.-.2*deep;
  gl_FragColor.rgb+=deep*vec3(.014,.023,.046);
  #ifdef ROAD_SURFACE
   // Keep the worn road and edge paint legible as far as the next bend.
   float litTar=(1.-smoothstep(92.,192.,rangeM))*deep;
   vec3 moonRoad=vec3(.041,.063,.092)+sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.171,.222,.282);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,max(gl_FragColor.rgb,moonRoad),litTar);
  #endif
  gl_FragColor.rgb+=vec3(.002,.004,.013)*weather.y;
  gl_FragColor.rgb+=vec3(.064,.023,.041)*haze;
 }
 if(forest.z>0.&&rangeM<125.){
  float hole=sunOpening(here);
  float leafShade=forest.z*(1.-smoothstep(60.,125.,rangeM));
  float passLight=forest.y*hole*(.9+.1*sin(hazeTime*.67+.14*here.z));
  gl_FragColor.rgb*=mix(vec3(1.),vec3(.81,.875,.922)+vec3(.47,.297,.134)*passLight,leafShade);
 }
 gl_FragColor.rgb*=mix(vec3(1.),vec3(.814,.85,.924),movingShade);
 #ifdef BASIC_SHADE
  gl_FragColor.rgb*=mix(vec3(1.),vec3(.28,.34,.48),darkness);
 #endif
 if(darkness>0.001){
  vec3 delta=here-probe.xyz;
  float forward=dot(delta.xz,lampAim.xz);
  float lateral=abs(dot(delta.xz,vec2(lampAim.z,-lampAim.x)));
  float beam=(1.-smoothstep(21.,73.,forward))*smoothstep(3.9,7.,forward);
  beam*=1.-smoothstep(.74+forward*.138,2.26+forward*.314,lateral);
  beam*=1.-smoothstep(1.1,3.1+max(0.,.03*forward),delta.y-.87-forward*lampAim.y);
  if(homebound>.5){
   float split=1.-smoothstep(.17,.91,abs(lateral-.92)/max(1.,forward*.125));
   beam*=1.06+.275*split;
   #ifdef ROAD_SURFACE
    float spill=smoothstep(-8.,8.,forward)*(1.-smoothstep(27.,74.,forward));
    beam+=.21*spill*(1.-smoothstep(1.9,8.1,lateral));
   #endif
  }
  float glow=0.;
  if(rangeM<208.){
   for(int i=0;i<5;i++){
    vec3 q=here-lights[i].xyz;
    glow+=lights[i].w*max(0.,1.-dot(q,q)*.0057)*max(0.,1.-dot(q,q)*.0057);
   }
  }
  gl_FragColor.rgb+=vec3(1.,.805,.522)*(glow*.77+beam)*darkness*(.084+baseCol*vec3(1.95,1.65,1.29));
  #ifdef ROAD_SURFACE
   // A narrow sheen follows the headlights. The wheel tracks stay dark.
   float dew=.5+.5*sin(.67*here.z+1.36*here.x+4.*diffuseColor.r);
   float trace=smoothstep(.0,16.,forward)*(1.-smoothstep(34.,69.,forward));
   float wetLine=1.-smoothstep(.27,1.15,abs(lateral-1.14));
   float cool=1.-smoothstep(.24,.83,nightArc);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.73,.79,.84)+vec3(.009,.019,.026),cool*.96);
   gl_FragColor.rgb+=cool*trace*wetLine*dew*vec3(.022,.028,.036);
  #endif
  #ifdef LIGHT_SOURCE
   gl_FragColor.rgb=mix(gl_FragColor.rgb,baseCol*vec3(1.17,1.02,.79),darkness);
  #endif
  #ifdef REFLECTIVE_SIGN
   gl_FragColor.rgb=max(gl_FragColor.rgb,baseCol*(.18+.48*clamp(glow+.44*beam,0.,1.)));
  #endif
  #ifdef GLASS_LIGHT
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.747,.389),darkness*(homebound>.5?.63:.94));
  #endif
 }
 vec3 airColor=mix(vec3(.57,.69,.766),vec3(1.,.837,.63),.088+.72*pow(lightDir,4.));
 airColor=mix(airColor,vec3(.818,.499,.37)+vec3(.16,.09,.018)*lightDir,weather.x);
 airColor=mix(airColor,vec3(.14,.183,.28),weather.y);
 if(homebound>.5){
  float haze=sin(3.14159*smoothstep(.17,1.22,nightArc));
  airColor=mix(airColor,vec3(.028,.045,.091),1.-smoothstep(.10,.86,nightArc));
  airColor+=haze*vec3(.107,.071,.107);
  float low=1.-smoothstep(-36.,35.,here.y-probe.y);
  float veil=low*smoothstep(60.,520.,rangeM);
  air+=(.17+.31*weather.x)*veil*(1.-air);
  // Low, drifting layers above the tea terraces. No mist over the near lane.
  float plantation=max(1.-smoothstep(173.,422.,abs(probe.z+15960.)),.83*(1.-smoothstep(70.,182.,abs(probe.z+15190.))));
  float ribbon=sin(here.z*.057+hazeTime*.19)+.7*cos(here.x*.082+hazeTime*.22);
  float drift=1.-smoothstep(3.,18.,abs(here.y-probe.y-3.-4.*ribbon));
  air+=plantation*drift*smoothstep(31.,119.,rangeM)*(.29+.084*ribbon)*(1.-air);
 }
 gl_FragColor.rgb=mix(gl_FragColor.rgb,airColor,air*.70);
 if(rangeM>711.){
  gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(panorama(rayDir),1.)).rgb,smoothstep(711.,989.,rangeM));
 }
 gl_FragColor.rgb=forestAir(gl_FragColor.rgb,rayDir,rangeM);
 #endif`
 const materials=new WeakSet()
 function bind(obj){
  const m=obj.material
  if(!m||materials.has(m)||m.isShaderMaterial||!m.fog)return
  materials.add(m)
  if(m.isMeshBasicMaterial&&!m.defines?.LIGHT_SOURCE)m.defines={...m.defines,BASIC_SHADE:1}
  const before=m.onBeforeCompile,program=m.customProgramCacheKey()
  m.onBeforeCompile=function(s,r){before.call(this,s,r);Object.assign(s.uniforms,uniforms)}
  m.customProgramCacheKey=()=>program
 }
 const haloMap=surface(96,96,g=>{
  const r=g.createRadialGradient(48,48,0,48,48,48)
  for(const [t,color] of [[0,'#ffffed'],[.08,'#fff9dcc4'],[.23,'#ffcb774e'],[.56,'#efa36613'],[1,'#ed874000']])r.addColorStop(t,color)
  g.fillStyle=r;g.fillRect(0,0,96,96)
 })
 const halos=Array.from({length:small?7:13},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  o.visible=false;scene.add(o);return o
 })
 let shadowS=-5000
 const orange=new T.Color(0xff914b),warm=new T.Color(0xffdfaa),day=new T.Color(0xcbe4ff),night=new T.Color(0x809ee3),floor=new T.Color(0xf0d3a4),dark=new T.Color(0x637196)
 function update(s,nodes,nightDrive=false){
  const dir=nightDrive?-1:1
  // Keep the same light at each landmark, including sunrise near Karcham.
  const minutes=nightDrive?270+returnTime(21000-s)-schedule[0]:0
  uniforms.nightArc.value=nightDrive?(minutes-270)/90:0
  const golden=nightDrive?ease(288,366,minutes)*ease(524,382,minutes):ease(6700,15300,s)
  const blue=nightDrive?ease(386,296,minutes):ease(14550,19000,s)
  const deep=nightDrive?ease(338,286,minutes):ease(16700,20250,s)
  const bores=nightDrive?valleyRoad.caves:caves
  let tunnel=Math.max(...bores.map(([a,b],i)=>band(s,a+8,b-8,15)*(i===1?.58:1)))
  forestWeather(forest,s,clock.value,nightDrive)
  weather.value.set(golden,blue,tunnel,nightDrive?forest.value.x:band(s,3620,4320,590))
  const phase=clamp((minutes-348)/372)
  const v=nightDrive?sunAxis.value.set(-.33-.47*phase,-.093+.217*ease(311,361,minutes)+1.84*phase,.94-.79*phase).normalize():sunAxis.value.set(-.84,.37-.277*golden-.172*blue,-.5).normalize()
  const a=route(s+dir*12)
  lampAim.value.set(dir*Math.sin(a.a),dir*a.grade,-dir*Math.cos(a.a))
  if(nightDrive)lampAim.value.y=.6*lampAim.value.y+.4*dir*route(s).grade
  sun.color.copy(warm).lerp(orange,golden)
  sun.intensity=(2.52-.31*golden)*(1-.964*blue)*(1-.978*tunnel)
  if(nightDrive)sun.intensity*=.95-.14*blue
  sun.intensity*=1.-forest.value.x*.27+forest.value.y*.24
  hemi.color.copy(day).lerp(night,blue)
  hemi.groundColor.copy(floor).lerp(dark,blue)
  hemi.intensity=Math.max(.073,1.54-.48*golden-.51*blue-.075*deep+(nightDrive?-.225*blue-.448*deep:0))*(1-.9*tunnel)
  if(Math.abs(shadowS-s)>(nightDrive&&minutes<435?55:83)){
   const unit=nightDrive&&minutes<435?48:80,anchor=Math.round(s/unit)*unit
   let c=sun.target.position.fromArray(at(anchor+dir*26,0,8))
   sun.position.copy(c).addScaledVector(v,624)
   shadowS=anchor;renderer.shadowMap.needsUpdate=true
  }
  let near=[]
  for(const o of nodes)if(o.visible&&o.userData.lamps)for(const l of o.userData.lamps)if(Math.abs(l.s-s)<160)near.push(l)
  near.sort((a,b)=>Math.abs(a.s-s-dir*16)-Math.abs(b.s-s-dir*16))
  let count=0
  if(nightDrive&&blue>.01)for(const lamp of near){
   if(!lamp.top)continue
   const o=halos[count++],d=Math.abs(s-lamp.s)
   o.position.fromArray(lamp.top);o.scale.setScalar(3.85+d*.035)
   o.material.opacity=.71*blue*ease(160,75,d);o.visible=true
   if(count===halos.length)break
  }
  while(count<halos.length)halos[count++].visible=false
  lights.value.forEach((v,i)=>{let p=near[i];if(p)v.set(...p.pt,p.power*(nightDrive?.66:1)*(p.flicker?.94+.06*Math.sin(clock.value*18)+.035*Math.sin(clock.value*4):1));else v.set(0,0,0,0)})
  return Math.max(blue,tunnel)
 }
 function switchLight(map,night){
  crown.value=map;uniforms.homebound.value=Number(night)
  shadowS=-5000
 }
 return {bind,update,switchLight}
}

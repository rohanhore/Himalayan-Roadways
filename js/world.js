// Himalayan Roadways IV • world
window.GHAT.world = (()=>{
"use strict";
const T=GHAT.THREE;
const {Batch,solid,surface,decal,mkCanvas}=GHAT.mesh;
const {at,route,clamp,lerp,rng,gates,LEG,END,leg,hindi,stops,bridges,bridge,cutting,drops,weak,exposed,fragile,patches,dhabas,teaNear,shoulder}=GHAT.drive;
const {section,chunkLength}=GHAT.sections;
const {valley}=GHAT.valley;
const cityURL=window.ROAD_ART.shimla;
const riverURL=window.ROAD_ART.gorge;
const skyURL=window.ROAD_ART.sky;
const rockURL=window.ROAD_ART.rock;
const treeURL=window.ROAD_ART.pine;
const white=0xfff6db,iron=0x454b48,asphalt=0x434548;
const grey=v=>new T.Color(v,v,v);
const colors=[0x1976a2,0xf9f5de,0xba3037,0x328954,0xffba32];
const roofs=[0x255f55,0xa04c36,0x295673,0x398276,0x832c2d];
function roadTexture(weathered=false){
 const rand=rng(343);
 return surface(1024,1024,(g,w,h)=>{
  let data=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=4*(y*w+x),d=x/1024-.5;
   let wear=12*Math.sin(d*14)**2+4*Math.cos(d*97)+4*Math.sin(d*51+Math.sin(y*.00614)*.28);
   let a=(weathered?89:77)+(rand()-.5)*31+wear+Math.pow(2*Math.abs(d),16)*(32+rand()*25);
   let edge=Math.abs(d)>.457+rand()*.009;
   data.data[i]=a+2+(edge?33:0);data.data[i+1]=a+2+(edge?15:0);data.data[i+2]=a+3-(edge?6:0);data.data[i+3]=255
  }
  g.putImageData(data,0,0);
  for(let i=0;i<11500;i++){
   g.fillStyle=i%2?'#fffada21':'#0f140e26';g.fillRect(w*rand(),h*rand(),rand()*2,rand()*4)
  }
  for(let i=0;i<14;i++){
   let x=w*rand(),y=h*rand();g.strokeStyle='#1c171539';g.lineWidth=rand()*1.9+.43;
   g.beginPath();g.moveTo(x,y);for(let j=0;j<13;j++)g.lineTo(x+=(rand()-.4)*19,y+=rand()*14);g.stroke()
  }
  for(let x of [54,w-60]){g.fillStyle='#fffbe3cf';g.fillRect(x,0,9,h)}
  if(weathered){
   for(let i=0;i<22;i++){
    g.fillStyle=i%2?'#1f1d1b28':'#77625335';let x=rand()*w,y=rand()*h;
    g.fillRect(x,y,rand()*192,40+rand()*120)
   }
  }
  g.fillStyle=weathered?'#faf2cf1a':'#faf2cfda';for(let y=0;y<h;y+=512)g.fillRect(w/2-6,y,12,229);
  for(let i=0;i<19000;i++){g.fillStyle='#51453b59';let x=[52,w-60,w/2-6][i%3];g.fillRect(x+rand()*17,rand()*h,rand()*2,rand()*2)}
 })
}
function signTex(title,caption,bg='#155d49',color='#fff6cc'){
 return surface(512,216,(g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=6;g.strokeRect(9,9,w-18,h-18);
  g.textAlign='center';g.fillStyle=color;
  g.font=/[ऀ-ॿ]/.test(title)?'700 82px Shop':'700 86px Title,sans-serif';g.fillText(title,w/2,109,461);g.font='700 45px Body,sans-serif';g.fillText(caption,w/2,172,468);
 })
}
const bays=[[128,0],[752,1],[1880,2],[2856,1],[4108,0],[4992,2],[5620,2],[6656,0],[7696,1],[8888,0],[10096,1],[11396,1],[12920,0],[14020,2],[15020,2],[16072,1]];
const bay=s=>bays.some(([a])=>Math.abs(s-a)<=9);
const arid=s=>s>6920&&s<14270;
const forest=s=>!arid(s)&&(s>2250&&s<4440||s%1172>789);
const town=s=>s>54&&s<260||s>=0&&Math.abs(s-Math.round(s/LEG)*LEG)<(s>16500?180:92)&&s>2200||s>966&&s<1090||s>5930&&s<6008||s>8094&&s<8190||s>15064&&s<15190;
const grass=s=>.45*Math.sin(.125*s)+.4*Math.cos(.068*s);
function shadeAt(s){return (cutting(s)?.57:.95)-.13*Math.max(0,Math.sin(s*.17)+.31*Math.sin(s*.37))-(forest(s)?.11:.01)}
function load(src){return new Promise((res,rej)=>{let a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=src})}
function tex(img){let m=new T.Texture(img);m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;return m}
function bushes(){
 const rand=rng(11);
 return surface(256,128,(g,w,h)=>{
  for(let j=0;j<680;j++){
   let x=rand()*w,t=1-(x/128-1)**2;
   let y=h-(.3+rand()*.7)*h*t*.84;
   g.fillStyle=['#334524','#66802d','#737f2f','#526629','#939539','#aeb04e'][j%6];
   g.beginPath();g.ellipse(x,y,2+rand()*3,2+rand()*9,rand()*2-1,0,7);g.fill()
  }
 })
}
const smoothDay=t=>clamp(t)*clamp(t)*(3-2*clamp(t));
async function terrain(scene,sun){
 const ambient=scene.children.find(m=>m.isHemisphereLight);
 const skyTime={value:new T.Vector2()};
 const [pan,rock,tree,city,river]=await Promise.all([skyURL,rockURL,treeURL,cityURL,riverURL].map(load));
 const bg=[pan,city,river].map(img=>{const t=tex(img);t.wrapS=T.MirroredRepeatWrapping;return t});
 const panorama=new T.ShaderMaterial({
  uniforms:{skyTime,snow:{value:bg[0]},towns:{value:bg[1]},canyon:{value:bg[2]},slide:{value:new T.Vector4()},region:{value:new T.Vector2()}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform vec2 skyTime;uniform sampler2D snow,towns,canyon;uniform vec4 slide;uniform vec2 region;varying vec2 q;
  void main(){
   vec2 a=q*slide.xy+slide.zw;
   vec4 c=texture2D(snow,a);
   if(region.x>0.)c=mix(c,texture2D(towns,a),region.x);
   if(region.y>0.)c=mix(c,texture2D(canyon,a),region.y);
   float light=smoothstep(.30,.81,a.y);
   c.rgb=mix(c.rgb,c.rgb*vec3(1.32,.84,.64)+vec3(.15,.063,.004)*light,skyTime.x*.75);
   c.rgb=mix(c.rgb,c.rgb*vec3(.41,.53,.83)+vec3(.02,.024,.051),skyTime.y);
   gl_FragColor=c;
   #include <colorspace_fragment>
  }`,depthTest:false,depthWrite:false});
 const dome=new T.Mesh(new T.PlaneGeometry(2,2),panorama);dome.frustumCulled=false;dome.renderOrder=-900;scene.add(dome);
 scene.fog=new T.FogExp2(0xabc4cf,.0054);
 const stone=tex(rock),road=roadTexture(),dust=roadTexture(true);
 for(let t of [road,stone,dust]){t.wrapT=t.wrapS=T.RepeatWrapping;t.anisotropy=2}
 const ground=new T.MeshBasicMaterial({map:road,vertexColors:true});
 const faded=new T.MeshBasicMaterial({map:dust,vertexColors:true});
 const rockMat=new T.MeshLambertMaterial({map:stone,vertexColors:true,side:T.DoubleSide});
 const treeMat=new T.MeshBasicMaterial({map:tex(tree),vertexColors:true,alphaTest:.42,side:T.DoubleSide});
 const bushMat=new T.MeshBasicMaterial({map:bushes(),vertexColors:true,alphaTest:.5,side:T.DoubleSide});
 const shadows=new T.MeshBasicMaterial({map:treeMat.map,color:0x172533,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
 const viewport={value:new T.Vector2()};
 // An opaque terrain base remains as objects fade to the distance.
 function blend(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(vFogDepth>410.){
     float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float loss=smoothstep(410.,566.,vFogDepth);
     gl_FragColor.rgb=mix(gl_FragColor.rgb, fogColor, loss*.79);
     if(d<smoothstep(485.,590.,vFogDepth))discard;
    }
  `)
 }
 function farBlend(shader){
  Object.assign(shader.uniforms,panorama.uniforms,{uSize:viewport});
  shader.fragmentShader='uniform sampler2D snow,towns,canyon;uniform vec2 uSize,region,skyTime;uniform vec4 slide;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(vFogDepth>710.){
     vec2 vv=gl_FragCoord.xy/uSize*slide.xy+slide.zw;
     vec4 px=texture2D(snow,vv);
     if(region.x>0.)px=mix(px,texture2D(towns,vv),region.x);
     if(region.y>0.)px=mix(px,texture2D(canyon,vv),region.y);
     px.rgb=mix(px.rgb,px.rgb*vec3(1.32,.84,.64)+vec3(.15,.063,.004)*smoothstep(.30,.81,vv.y),skyTime.x*.75);
     px.rgb=mix(px.rgb,px.rgb*vec3(.41,.53,.83)+vec3(.02,.024,.051),skyTime.y);
     gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(px).rgb,smoothstep(710.,1340.,vFogDepth));
    }
  `)
 }
 for(const mat of [ground,faded,rockMat,treeMat,bushMat,solid,shadows])mat.onBeforeCompile=blend;
 const posts=new Map();
 function label(first,second,bg,fg){
  let id=[first,second,bg,fg].join('|');if(!posts.has(id))posts.set(id,signTex(first,second,bg,fg));return posts.get(id)
 }
 const mats={worn:faded,road:ground,cliff:rockMat,blocks:solid,top:solid,trees:treeMat,leaves:bushMat,shade:shadows};
 const chunks=new Map(),queue=new Set();
 function attach(packet){
  if(chunks.has(packet.id))return;
  const group=new T.Group(),metadata=group.userData;
  metadata.high=[];metadata.rails=[];metadata.crossing=packet.crossing;
  for(const {kind,attributes,index,rail} of packet.chunks){
   const g=new T.BufferGeometry();
   for(let [name,array] of Object.entries(attributes))g.setAttribute(name,new T.BufferAttribute(array,name==='uv'?2:3));
   g.setIndex(new T.BufferAttribute(index,1));
   const part=new T.Mesh(g,mats[kind]);group.add(part);
   if(rail!==null)metadata.rails.push([rail,part]);
   if(kind==='top')metadata.high.push(part)
  }
  packet.signs.forEach(({words,args},i)=>{
   const part=decal(group,label(...words),...args);
   part.material.onBeforeCompile=blend;
   if(packet.high.includes(i))metadata.high.push(part)
  });
  group.updateMatrixWorld();group.traverse(o=>{o.matrixAutoUpdate=false});scene.add(group);chunks.set(packet.id,group)
 }
 let last=-999,worker=null;
 function disableWorker(){
  worker?.terminate();worker=null;queue.clear();
  for(let i=last-4;i<=last+9;i++)if(!chunks.has(i)&&last>=0)attach(section(i))
 }
 if(location.protocol!=='file:'&&typeof Worker==='function'){
  try{
   worker=new Worker('./js/terrain-worker.js?v=4');
   worker.onmessage=({data})=>{
    queue.delete(data.id);
    if(data.id>=last-5&&data.id<=last+10)attach(data)
   };
   worker.onerror=()=>disableWorker()
  }catch{worker=null}
 }
 function loadRoad(ix){
  const jump=Math.abs(ix-last)>1;
  last=ix;
  for(let [i,model] of chunks)if(i<ix-5||i>ix+10){
   scene.remove(model);
   model.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material?.transparent&&o.material!==shadows)o.material.dispose()});chunks.delete(i)
  }
  const request=i=>{
   if(chunks.has(i))return;
   // Keep a synchronous safety margin on jumps and when workers are unavailable.
   if(!worker||i>=ix-1&&i<=ix+3||jump&&i<=ix+5&&i>=ix-3){attach(section(i));return}
   if(!queue.has(i)){queue.add(i);worker.postMessage(i)}
  };
  for(let i=ix;i<=ix+9;i++)request(i);
  for(let i=ix-1;i>=ix-5;i--)request(i)
 }
 const backdrop=valley(scene,treeMat.map,stone,farBlend);
 const daySun=new T.Color(0xffedd0),lateSun=new T.Color(0xffaf61),duskSun=new T.Color(0xec9c7b);
 const daylight=new T.Color(0xb4c9cc),lateLight=new T.Color(0xf3c290),duskLight=new T.Color(0x8194ae);
 const clock={value:0};
 // The wind changes the outer flags and foliage without shifting their anchor points.
 treeMat.onBeforeCompile=shader=>{
  blend(shader);shader.uniforms.breeze=clock;
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=0.11*uv.y*uv.y*sin(breeze*1.35+position.z*.076+position.x*.14);')
 };
 treeMat.customProgramCacheKey=()=>'pines';
 return (s,yaw,pitch,aspect,fov,chase,rear,low,broken,home,time,quality)=>{
  const ix=Math.floor(s/chunkLength);
  const canvas=document.getElementById("view");viewport.value.set(canvas.width,canvas.height);
  if(ix!==last)loadRoad(ix);
  clock.value=time;
  backdrop(s,time,home>=0);
  for(const [i,model] of chunks){
   model.visible=rear?i<=ix+2:home>=0?i>=ix-1&&i<=ix+2:i>=ix-5&&i<=ix+9;
   for(const [id,rail] of model.userData.rails)rail.visible=!broken.has(id);
   let relative=s-model.userData.crossing;
   for(let part of model.userData.high)part.visible=!chase||!(relative>-2&&relative<22)
  }
  let th=Math.tan(fov*Math.PI/360),rw=clamp(aspect*.32*th/.53,.22,.95),rh=rw*pan.width/pan.height/aspect;
  if(rh>.95){rw*=.95/rh;rh=.95}
  let cityWeight=home>=0?(home===0?1:0):clamp((1110-s)/990)*.58,dryWeight=home>=0?(home>=3&&home<=5?1:0):clamp(Math.min((s-6700)/1150,(15000-s)/950));
  panorama.uniforms.region.value.set(cityWeight,dryWeight);
  panorama.uniforms.slide.value.set(rw,rh,.428+yaw*.244-rw/2-.01*dryWeight+(home===0?.281:0),clamp((home>=0?.51:.55)+pitch*.86-rh*.5,0,1-rh));
  const progress=home>=0?home/7:s/END,evening=smoothDay((progress-.29)/.54),twilight=smoothDay((progress-.86)/.14);
  skyTime.value.set(evening,twilight);
  sun.color.copy(daySun).lerp(lateSun,evening).lerp(duskSun,twilight);
  sun.position.set(-47+evening*14,56-evening*37,22+evening*14);sun.intensity=2.08+.38*evening-1.05*twilight;
  ambient.intensity=1.8-.2*evening-.28*twilight;
  scene.fog.color.copy(daylight).lerp(lateLight,evening*.65).lerp(duskLight,twilight);
  scene.fog.density=.00135+dryWeight*.00016;
 }
}

return {terrain};
})();

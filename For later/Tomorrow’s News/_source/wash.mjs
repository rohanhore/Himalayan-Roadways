import * as T from 'three'
import {depthAt} from './mud.mjs'
import {at,rng,ease} from './drive.mjs'

// The wash lives on the original triangulation and shares shadows, fog
// and headlights with the tarmac. Use the same taper as tyre resistance.
export function dampRoad(shader,active){
 shader.uniforms.washOn=active
 shader.vertexShader='attribute float wash; varying float saturation;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  saturation=wash;
 `)
 shader.fragmentShader='uniform float washOn; varying float saturation;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float film=0.;
  if(washOn>.5 && saturation>.0){
   vec2 p=vec2((roadUv.x-.5)*9.14,roadUv.y*17.2);
   vec2 coarse=texture2D(noiseMap,p*vec2(.133,.065)).rg;
   vec3 grain=texture2D(noiseMap,p*vec2(.91,.69)).rgb;
   float shift=.094*sin(p.y*.45)+.057*sin(p.y*1.06)+.064*(coarse.r-.2);
   float lane=abs(p.x+shift)-2.09;
   float tread=abs(abs(lane)-1.03);
   float wheel=1.-smoothstep(.11,.39,tread+grain.g*.082);
   float rim=1.-smoothstep(.01,.18,abs(tread-.34));
   float heave=.46*sin(.89*p.y+2.*p.x)+.16*sin(2.82*p.y+6.*p.x)+.2*cos(1.14*p.y-p.x*3.);
   float mud=smoothstep(.02,.87,saturation+(coarse.r-.19)*1.65+(grain.g-.14)*.63);
   float wet=wheel*.46+heave*.27+coarse.r*1.19+.46*grain.b;
   float pool=smoothstep(.63,.8,wet)*smoothstep(.14,.96,mud);
   vec3 clay=mix(vec3(.128,.067,.031),vec3(.34,.211,.113),clamp(.7*coarse.r+grain.g+rim*.28,.0,1.));
   clay*=.72+grain*.91+coarse.g*.82;
   clay*=1.0-wheel*.37;
   float marks=smoothstep(.55,.88,sin(p.y*37.+abs(tread)*13.));
   clay*=1.-.13*marks*wheel*(1.-smoothstep(12.,29.,length(vViewPosition)));
   float sky=pow(1.-clamp(abs(normalize(vViewPosition).y)*.68+.06,0.,1.),3.);
   vec3 puddle=mix(vec3(.115,.073,.045),vec3(.43,.475,.49),sky*.83+grain.g*.11);
   clay=mix(clay,puddle,pool);
   diffuseColor.rgb=mix(diffuseColor.rgb,clay,mud);
   film=pool+.09*wheel*mud;
  }
 `).replace('#include <specularmap_fragment>',`
   #include <specularmap_fragment>
   specularStrength+=film*13.;
 `)
}

// Each rear tyre throws out small clumps. Sample the wheel's recent
// contact point so the spray trails the bus after it leaves a wet patch.
export function wheelSpray(scene){
 const random=rng(17291),dummy=new T.Object3D()
 const parts=Array.from({length:72},(_,i)=>({
  side:i%2?1:-1,life:.23+.32*random(),delay:random(),
  out:.29+.92*random(),size:.019+.053*random(),slope:random()*6.28
 }))
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial(),parts.length)
 spray.frustumCulled=false;spray.visible=false
 spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parts.forEach((a,i)=>spray.setColorAt(i,new T.Color([0x73462e,0x956447,0x4c3022,0xbd8a5a][(i>>1)%4])))
 scene.add(spray)
 return (r,time)=>{
  spray.visible=false
  if(!r?.mud||r.parked||r.fall||r.v<2||r.news)return
  const speed=ease(2,18,r.v),back=r.s-2.867
  if(!depthAt(r.mud,back)&&!depthAt(r.mud,back-14))return
  let i=0
  for(const p of parts){
   const f=(time/p.life+p.delay)%1,age=f*p.life
   const u=back-age*r.v*.83
   const load=depthAt(r.mud,u)
   if(!load)continue
   const size=p.size*(1-.72*f)*Math.sqrt(speed*load)
   const d=r.d-(r.s-u)*Math.sin(r.heading)+p.side*(1.11+p.out*f*speed)
   const y=.055+(1-f)*f*4.905*p.life*p.life*(.6+.92*speed)
   dummy.position.set(...at(r.path.physical(u),d*r.path.dir,y))
   dummy.scale.set(size,size*.82,size*1.44)
   dummy.rotation.set(f*5,p.slope+f*2,f*8)
   dummy.updateMatrix();spray.setMatrixAt(i++,dummy.matrix)
  }
  spray.visible=i>0;spray.count=i;spray.instanceMatrix.needsUpdate=true
 }
}

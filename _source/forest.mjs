import * as T from 'three'
import {data,route,rng} from './drive.mjs'
import {band} from './road.mjs'

let enabled=true
export const setForest=state=>enabled=!!state
export const showForest=()=>enabled

// Small stands on the downhill side, leaving long windows onto the valley.
export function forestEdge(assets){
 const add=[],rnd=rng(285),a=assets.edge
 const groves=[[3400,3436],[3500,3557],[3592,3624],[3663,3735],[3840,3898],[4028,4081],[4117,4156],[4212,4258],[4310,4358],[4443,4518],[4635,4684],[4729,4779],[4980,5035],[5154,5212],[5284,5336]]
 const picks=[]
 for(let i=0;i<a.length;i+=5){
  if(a[i+4]<-8.64&&a[i+4]>-10.36&&a[i+3]>3330&&a[i+3]<5410)picks.push(i)
 }
 picks.sort((i,j)=>a[i+3]-a[j+3])
 let next=0
 for(let i of picks){
  const s=a[i+3]
  if(s<next||!groves.some(([l,r])=>s>=l&&s<r))continue
  add.push(a[i],a[i+1],a[i+2],15.2+5.1*rnd())
  next=s+4.6+6.1*rnd()
 }
 assets.firstNewPine=assets.trees.length;const t=new Float32Array(assets.trees.length+add.length)
 t.set(assets.trees);t.set(add,assets.trees.length);assets.trees=t
}

// Each position on the sun's path through a deodar projects onto the same
// point of a common horizontal plane. Bake a soft canopy-transmission field
// from the actual trees once, then sample it along short camera rays.
export function canopyMap(night=false){
 const W=768,H=3840,scale=1.5
 const image=new Uint8Array(W*H).fill(255)
 const trees=data('trees'),roll=rng(2571)
 const mid={}
 for(let s=night?650:2860;s<=(night?4300:5870);s++){
  const p=route(s)
  mid[Math.round(p.z)]=p.x
 }
 for(let j=0;j<trees.length;j+=4){
  let x=trees[j],y=trees[j+1],z=trees[j+2],h=trees[j+3]
  let road=mid[Math.round(z)]
  if(road===undefined||x>road+2||x<road-81)continue
  for(let l=0;l<=15;l++){
   const f=l/15,dy=y+h*(.08+.85*f)-170
   const u=night?(x+(dy+282)*.49+200)*scale:(x+dy*.84/.37+128)*scale, v=night?(-z+(dy+282)*.17-400)*scale:(-z+dy*(-.50/.37)-2100)*scale
   const r=(.86+.3*roll())*(.255*h*(1-f)+.52)*scale+1.25
   for(let b=Math.max(0,Math.floor(v-r));b<=Math.min(H-1,v+r);b++){
    for(let a=Math.max(0,Math.floor(u-r));a<=Math.min(W-1,u+r);a++){
     const t=Math.max(0,1-((a+.5-u)**2+(b+.5-v)**2)/(r*r))
     image[b*W+a]*=1-.85*t*t*(3-2*t)
    }
   }
  }
 }
 const tex=new T.DataTexture(image,W,H,T.RedFormat,T.UnsignedByteType)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
export function forestWeather(uniform,s,time,morning=false){
 if(morning){
  if(!enabled){uniform.value.set(0,0,0);return}
  // Wind carries banks of cloud across the high descent. River mist gathers
  // in the cuts, then burns off, with a last patch under the pines near Shimla.
  const q=s+7*Math.sin(.17*time+s/37)+3*Math.cos(.32*time)
  const fog=Math.max(.13*band(q,19370,19630,130),.35*band(q,18230,18830,161),
   .57*band(q,17930,18120,186),.25*band(q,17165,17433,173),.18*band(q,16330,16700,215),
   .37*band(q,15900,16020,155),.27*band(q,14788,14916,210),.35*band(q,14020,14203,150),
   .65*band(q,13180,13440,195),.42*band(q,12410,12680,202),.19*band(q,11640,11800,260),
   .17*band(q,2840,3050,163),.12*band(q,1590,1712,122))
  const pines=band(s,1280,3730,210)
  uniform.value.set(fog*(.92+.08*Math.sin(s*.039+time*.26)),pines*.35,Math.max(.44*fog,pines*.64))
  return
 }
 const density=Math.max(.6*band(s,3320,3500,155),.98*band(s,3630,3770,155),.52*band(s,3820,3922,160),.81*band(s,4028,4193,151),.94*band(s,4320,4566,210),.46*band(s,4668,4840,158),.62*band(s,5112,5274,147))
 const canopy=band(s,3410,5330,250)
 const pulse=.56+.29*Math.cos(time*.281+s*.011)+.15*Math.sin(time*.38-s*.023)
 const opening=Math.max(band(s,3482,3580,83),band(s,3818,3996,145),band(s,4020,4187,79),band(s,4660,4803,85),band(s,5208,5322,106))
 if(!enabled){uniform.value.set(0,0,0);return}
 uniform.value.set(density*(.86+.14*Math.sin(s*.044+time*.146)),canopy*(.37+.63*opening)*(.57+.43*pulse),canopy)
}
export const forestShader=`
uniform sampler2D crown;
uniform vec3 forest;
float sunOpening(vec3 p){
 vec2 k=homebound>.5?p.xz+(p.y+112.)*vec2(.49,-.17)+vec2(72.,-1700.):p.xz+(p.y-170.)*vec2(.84,.50)/.37;
 k+=vec2(.54,.37)*sin(k.y*.341+hazeTime*.58)+vec2(.31,.46)*sin(k.x*.63-hazeTime*.87);
 vec2 st=vec2((k.x+128.)/512.,(-k.y-2100.)/2560.);
 return textureLod(crown,st,1.15).r;
}
float moisture(vec3 p){
 vec2 xz=p.xz+vec2(.63,.26)*p.y+vec2(.9,.28)*hazeTime;
 float veils=.63*cirrus(xz*.043)+.37*cirrus(xz*.081+vec2(.017,-.047)*hazeTime);
 float low=1.-smoothstep(-4.,15.,p.y-probe.y+veils*6.);
 return (.28+1.25*veils)*(.59+.81*low);
}
vec3 forestAir(vec3 col,vec3 ray,float dist){
 if(forest.z<=0.)return col;
 float sunFacing=max(dot(ray,sunAxis),0.);
 float glint=pow(sunFacing,5.);
 vec3 tint=mix(vec3(.676,.759,.774),vec3(1.,.882,.653),.12+.72*glint);
 if(homebound>.5)tint=mix(mix(tint,vec3(1.,.763,.55),weather.x*(.12+.68*glint)),vec3(.09,.13,.23),weather.y);
 float lengthToMist=min(dist,176.);
 vec3 mid=cameraPosition+ray*(lengthToMist*.48);
 float wet=.6*moisture(mid)+.4*moisture(cameraPosition+ray*lengthToMist*.86);
 float falloff=1.-.86*smoothstep(.005,.54,ray.y);
 float depth=max(0.,dist-9.);
 float opacity=1.-exp(-depth*(.0092+.006*wet));
 float curl=cirrus(mid.xz*.048+mid.y*.107+vec2(-.073,.027)*hazeTime);
 float bank=1.-smoothstep(-1.,8.,abs(mid.y-probe.y-2.+(curl-.5)*9.));
 float fog=forest.x*falloff*opacity*clamp(.68+.28*wet+bank*.34,.58,1.28);
 col=mix(col,tint,min(.967,fog));
 // Integrate the gaps in the crowns through the first few dozen metres of damp air.
 float reach=min(dist,56.);
 vec3 delta=ray*reach;
 float cover=0.;
 for(int i=0;i<FOREST_STEPS;i++){
  float t=(float(i)+.5)/float(FOREST_STEPS);
  cover+=sunOpening(cameraPosition+delta*t)*(1.-t*.72);
 }
 cover/=float(FOREST_STEPS)*.64;
 float mistLight=forest.y*min(1.,reach/39.)*(.125+.32*glint+.054*sunFacing)*(.47+.42*wet);
 float shafts=smoothstep(.24,.975,cover)*mistLight;
 col+=vec3(1.,.746,.406)*shafts*(1.-.6*col);
 col+=vec3(1.,.79,.48)*forest.y*(.042*pow(sunFacing,18.)+.124*pow(sunFacing,95.))*smoothstep(24.,113.,dist);
 return col;
}`

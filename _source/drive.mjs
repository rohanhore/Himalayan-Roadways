import {END,bridge,roadKind,surfaceInfo,town,bends,tunnel} from './road.mjs'
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)),lerp=(a,b,t)=>a+(b-a)*t;
export const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const ease=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
export const size={car:[1.78,4.25],taxi:[1.85,4.55],lorry:[2.44,7.75],bus:[2.5,9.2]};
function decode(key){
 const bin=atob(ASSETS[key]),u=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)
 return u
}
const assets={}
export async function unpack(){
 await Promise.all(['land','tri','shade','wet','trees','edge','houses','water','bars'].map(async key=>{
  let input=new Blob([decode(key)]).stream().pipeThrough(new DecompressionStream('gzip'))
  let buf=await new Response(input).arrayBuffer()
  if(key==='shade'||key==='wet')assets[key]=new Uint8Array(buf)
  else if(key==='water'||key==='houses')assets[key]=new Float32Array(buf)
  else {
   let a=new Uint8Array(buf),n=0;for(let i=0;i<a.length;i++)if(a[i]<128)n++
   const tri=key==='tri',land=key==='land',m=tri||land?3:key==='edge'?5:4
   const out=tri?new Uint32Array(n):new Float32Array(n)
   let p=0
   for(let j=0;j<m;j++){
    const delta=land||tri&&j===0||!tri&&(j===2||key==='edge'&&j===3)
    let last=0
    for(let i=j;i<n;i+=m){
     let v=0,b=0
     while(a[p]>127){v|=(a[p++]&127)<<b;b+=7}
     v|=a[p++]<<b
     last=((v>>>1)^-(v&1))+(delta?last:0)
     out[i]=tri?last+(j?out[i-j]:0):last*.01
    }
   }
   assets[key]=out
  }
 }))
 return assets
}
export function data(key){return assets[key]}
const a=new Float32Array(decode('track').buffer)
export function route(s){
 let t=clamp((s+120)*2,0,a.length/5-1.001),j=(t|0)*5;
 const k=i=>lerp(a[j+i],a[j+i+5],t%1);
 return {x:k(0),z:k(1),h:k(2),a:k(3),grade:k(4)}
}
export function at(s,d=0,height=0){
 let p=route(s);return [p.x+d*Math.cos(p.a),p.h+height,p.z+d*Math.sin(p.a)]
}
export const curvature=s=>(route(s+5).a-route(s-5).a)/10
export class Run{
 constructor(s=0,auto=false){
  this.s=s;this.d=-2.03;this.v=auto?11:0;this.auto=auto;this.steer=this.vx=this.pressure=this.stop=this.roll=this.pitch=this.long=0
 }
 tick(k,dt){
  const grade=route(this.s).grade, turn=curvature(this.s);
  const type=roadKind(this.s),grip=surfaceInfo[type][1];
  let target=18.65-6.5*ease(.005,.024,Math.abs(curvature(this.s+19)))
  target=Math.min(target,surfaceInfo[type][4])
  if(town(this.s+26)>.05)target=Math.min(target,10.85)
  if(tunnel(this.s,32)||bridge(this.s,40))target=Math.min(target,13)
  for(let c of bends)target=Math.min(target,18.6-10.3*ease(116,59,Math.abs(this.s+6-c)))
  const approach=Math.min(target,Math.sqrt(Math.max(0,END-this.s)*7.2));
  let old=this.v;
  const steer=Number(!!k.right)-Number(!!k.left);
  this.pressure=clamp(this.pressure+dt*(k.down?3.35:-5))
  if(this.auto)this.v+=clamp((approach-this.v)*2.6,-4.4,3.7)*dt;
  else if(k.space){this.v=Math.sign(old)*Math.max(0,Math.abs(old)-dt*13*grip);this.stop=0}
  else if(k.down){
   if(this.v>0){this.v=Math.max(0,this.v-(3.6+this.pressure*6.8*grip+grade*9.81)*dt);this.stop=0}
   else if((this.stop+=dt)>.72)this.v=Math.max(-4,this.v-2.4*dt)
  }else{
   this.stop=0;
   if(k.up)this.v=Math.min(25,this.v+dt*(this.v<0?7.3:4.68*grip-9.81*grade-.0047*old**2-.051*old))
   else this.v=Math.sign(old)*Math.max(0,Math.abs(old)-dt*(.58+Math.max(0,grade*9.81*Math.sign(old))))
  }
  this.brake=!!(k.down||k.space||this.auto&&(this.v-old)<-.9*dt)
  const smooth=(a,b,h)=>lerp(a,b,1-Math.exp(-dt*h));
  const drift=clamp(turn*this.v*this.v,-13,13)
  const wanted=this.auto?clamp((-1.95+.29*Math.sin(this.s/29)-this.d)*1.5,-2.3,2.3):steer*4.1*grip*Math.sign(this.v)-Math.sign(drift)*Math.max(0,Math.abs(drift)-3.45*grip)*.28;
  this.vx=smooth(this.vx,wanted*clamp(Math.abs(this.v)/5),6.7);
  const rate=clamp(1-this.d*turn,.89,1.11);
  this.d+=this.vx*dt
  if(this.pass<65){const side=lerp(-1.09,3.1,ease(11,65,this.pass));if(this.d>side){this.d=side;this.vx=Math.min(this.vx,0);this.v*=Math.exp(-dt*.54)}}
  if(Math.abs(this.d)>3.098){
   this.d=clamp(this.d,-3.098,3.098);this.vx*=.19;
   this.v*=Math.exp(-dt*(.44+clamp((Math.abs(drift)-5)*.22)))
  }
  this.steer=smooth(this.steer,clamp((this.auto?this.vx*.4:steer*.46)+turn*17,-1,1),7);
  this.roll=smooth(this.roll,clamp(drift*.007+this.steer*.008,-.062,.062),3.9)
  this.pitch=smooth(this.pitch,clamp((this.v-old)/dt*.0029,-.032,.017),5)
  this.s=clamp(this.s+dt*this.v/rate,0,END)
  if(this.s===0&&this.v<0)this.v=0;
  if(this.s>END-.18){this.s=END;this.v=0;return true}
 }
}

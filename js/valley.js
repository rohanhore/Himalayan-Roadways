// Himalayan Roadways IV • valley
window.GHAT.valley = (()=>{
"use strict";
const T=GHAT.THREE;
const {Batch,solid,surface}=GHAT.mesh;
const {at,route,clamp,lerp,rng,END,dhabas}=GHAT.drive;

const sin=Math.sin,cos=Math.cos;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const follow=s=>{
 const r=route(clamp(s,-310,END+550));
 if(s<-310)r.z+=-310-s;
 if(s>END+550)r.z-=s-END-550;
 return r
};
// Distance along the route can change very quickly in a switchback. Sample the
// far hills in map coordinates and leave a 25 m corridor around the entire road.
const north=-follow(-310).z, south=-follow(END+550).z;
function station(z){
 if(z<=north)return z-north-310;
 if(z>=south)return z-south+END+550;
 let lo=-310,hi=END+550;
 while(hi-lo>1){
  let mid=Math.floor((lo+hi)/2);
  if(-route(mid).z<z)lo=mid;else hi=mid
 }
 let base=route(lo).z;
 return lo+(z+base)/(base-route(hi).z)
}
function land(progress){
 const p=follow(progress),s=-p.z;
 let h=0,x=0,n=0;
 for(let offset=-300;offset<=300;offset+=20){
  const k=follow(station(s+offset)),w=1+cos(offset*.01);
  x+=w*k.x;h+=w*k.h;n+=w
 }
 x/=n;h/=n;
 let outer=p.x+26;
 for(let delta=-28;delta<=28;delta+=4){
  const r=follow(station(s+delta));
  outer=Math.max(outer,r.x+Math.sqrt(900-delta*delta))
 }
 const center=x;
 const green=smooth((7300-progress)/700)+smooth((progress-13900)/640);
 const noise=(n,w)=>sin(s/n+w)+.32*sin(s/(n*.41)+w*2)+.136*cos(s/(n*.195)+w*5);
 const v=noise(53,5),shelf=Math.min(p.x-108,x-155+15*sin(s/46)+9*cos(s/26)),river=Math.min(shelf-142,x-352+35*sin(s/144));
 const level=h-61+7*sin(s/212),water=h-103-17*sin(s/318);
 const row=[];
 const tint=(alpine,dry)=>new T.Color(dry).lerp(new T.Color(alpine),green);
 function add(d,e,c,z=p.z){row.push({p:[d,e,z],c})}
 const rock=tint(0x617764,0x787269),teal=tint(0x527667,0x987a56),pine=tint(0x35564f,0x615d58);
 const moss=tint(0x8e9e61,0xa88961),pasture=tint(0x9fa56a,0xd1af77);
 const base=tint(0x455844,0x886d57),spruce=tint(0x576b4d,0x89745e);
 add(center-2460,h+190+126*noise(320,8),0x7395a5);
 add(center-1720,h+206+116*noise(190,1),0x79919d);
 add(center-1340,h+108+102*noise(126,4),0x527385);
 add(center-1100,h-22+59*noise(75,12),0x527584);
 add(x-894,h+52+58*noise(99,12),rock);
 add(x-823,h+47+43*noise(95,12),teal);
 add(x-733,h+18+45*noise(88,10),pine);
 add(x-652,h+17+34*noise(98,11),rock);
 add(x-610,h-23+26*noise(65,8),pine);
 add(x-554,h-31+21*noise(43,1),moss);
 add(x-483,h-58+14*noise(54,1),teal);
 add(Math.min(x-432,river-50),h-71+10*noise(41,1),moss);
 add(river-32,water+5+v,pasture);add(river-19,water+.21,0xdbc7a0);
 add(river-17,water-.22,0x439b97);add(river+16,water-.34,0x428e96);
 add(river+20,water+.1,0xc7b190);add(river+36,water+3+sin(s/9),0x959568);
 add(shelf-56,h-81+4*v,teal);add(shelf-19,level-7,moss);add(shelf-6.2,level-.2,pasture);
 add(shelf-5,level,0x73716a);add(shelf+5,level,0x787574);
 add(shelf+6.2,level+.11,pasture);add(shelf+12,level+4+v,base);
 add(p.x-63,p.h-36+v*3,spruce);add(p.x-36,p.h-22+sin(s/11),base);
 add(p.x-17,p.h-17,base);add(p.x-6,p.h-25,base);
 add(p.x+6,p.h-25,base);add(outer,p.h-9,base);
 const bank=Math.max(outer+21,x+79);
 add(bank,h+7+6*noise(48,6),spruce);
 add(bank+41,h+16+12*noise(58,6),pine);
 add(bank+91,h+36+18*noise(52,5),teal);
 add(Math.max(bank+150,x+285),h+86+32*noise(84,2),pine);
 add(Math.max(bank+184,x+413),h+138+40*noise(74,4),teal);
 add(x+730,h+187+72*noise(154,8),rock);
 add(center+1240,h+175+88*noise(280,11),0x547487);
 add(center+2010,h+150+121*noise(320,13),0x7396a9);
 return row
}
function valley(scene,treeMap,stone,farBlend){
 const groundMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const landMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const leafMat=new T.MeshBasicMaterial({map:treeMap,vertexColors:true,side:T.DoubleSide,alphaTest:.48});
 const roadMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const waterMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 for(const mat of [landMat,leafMat,roadMat,waterMat])mat.onBeforeCompile=farBlend;
 // The same mineral texture as the road cut, projected in world space.
 groundMat.onBeforeCompile=shader=>{
  farBlend(shader);
  shader.uniforms.uEarth={value:stone};
  shader.vertexShader='varying vec3 vHill;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHill=position;');
  shader.fragmentShader='varying vec3 vHill;uniform sampler2D uEarth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 tc=vHill.xz+vec2(.37,.54)*vHill.y;
   vec3 tint=texture2D(uEarth,tc*.024).rgb;
   float grain=texture2D(uEarth,tc*.0051).r;
   diffuseColor.rgb*=.59+vec3(.58,.72,.84)*tint+.82*grain;
  `)
 };
 groundMat.customProgramCacheKey=()=>'mountains';
 const span=408,tiles=new Map();
 const cache=new Map();
 const sampled=s=>{if(!cache.has(s))cache.set(s,land(s));return cache.get(s)};
 function grow(ix){
  const group=new T.Group(),rnd=rng(73589+1241*ix),dirt=new Batch(),road=new Batch(),houses=new Batch(),leaf=new Batch(),aqua=new Batch();
  function cedar(row,col,ratio,size){
   let [x,h,z]=row[col].p.map((v,i)=>lerp(v,row[col+1].p[i],ratio));
   const w=size*.26,y=h-size*.14,u=Math.floor(rnd()*3)/3;
   const c=rnd()>.5?0x93b8a5:0x739b8a;
   leaf.quad([x-w,y,z-w*.4],[x+w,y,z+w*.4],[x+w,y+size,z+w*.4],[x-w,y+size,z-w*.4],c,u+.002,0,u+.331,.99);
   leaf.quad([x+w*.22,y,z-w],[x-w*.22,y,z+w],[x-w*.22,y+size,z+w],[x+w*.22,y+size,z-w],c,u+.002,0,u+.331,.99)
  }
  function house(row,k,q,scale){
   let [x,y,z]=row[k].p.map((v,i)=>lerp(v,row[k+1].p[i],q));
   const l=scale*(6+rnd()*4),w=scale*(5+rnd()*3),h=scale*(3+Math.floor(rnd()*3)*2.8);
   houses.box(x,y+h*.5-3,z,w,h+6,l,rnd()>.4?0xe2d6ba:0xd9a671);
   let c=[0xad533d,0x237066,0x4a7284,0xd5d4b8][Math.floor(rnd()*4)];
   for(let k of [-1,1])houses.box(x,y+h+.33,z+k*l*.264,w+.9,.29,l*.577,c,k*.21);
   for(let k of [-1,0,1])houses.box(x+w*.5,y+h-1.54,z+k*l*.278,.06,1.22,l*.17,0x29434b)
  }
  for(let s=ix*span;s<(ix+1)*span;s+=8){
   let a=sampled(s),b=sampled(s+8);
   for(let j=0;j<a.length-1;j++){
    let array=j===14?aqua:j===21?road:dirt;
    let col=j===14?[0x398b90,0x489e9e,0x4fa4a0,0x378586]:[a[j].c,a[j+1].c,b[j+1].c,b[j].c];
    array.quad(a[j].p,a[j+1].p,b[j+1].p,b[j].p,col);
   }
   if(-b[0].p[2]+a[0].p[2]<3&&s%16)continue;
   let dry=s>7040&&s<14000;
   const settled=(sin(s/135)+.5*cos(s/39)>.25);
   if(settled&&rnd()<.47)house(a,10,rnd(),1.35);
   if(settled&&s%24===0&&rnd()>.46)house(a,19,.46,.8);
   if(settled&&s%16===0&&rnd()>.42)house(a,11,rnd()*.63,1.07);
   if(!dry){
    for(let j=0;j<3;j++){
     cedar(a,24,rnd(),7+rnd()*13);
     cedar(a,31+j%2,rnd(),12+rnd()*12);
     if(rnd()<.76)cedar(a,25,rnd(),6+rnd()*12);
     cedar(a,8+Math.floor(rnd()*3),rnd(),11+rnd()*21);
     if(!settled)cedar(a,19,rnd(),7+rnd()*11)
    }
   }
   if(s%24===0){
    let left=a[21].p,right=a[22].p;
    road.beam(left,b[21].p,.52,.24,0xeee0ab);
    road.beam(left.map((v,i)=>(v+right[i])/2+(i===1?.16:0)),b[21].p.map((v,i)=>(v+b[22].p[i])/2+(i===1?.16:0)),.23,.19,0xe5cc8f)
   }
   const u=rnd()*.98;
   const point=row=>row[14].p.map((v,i)=>lerp(v,row[15].p[i],u)+(i===1?.27:0));
   aqua.beam(point(a),point(b),.27,.06,rnd()>.5?0x97d2c4:0x74c2b9)
  }
  dirt.add(group,groundMat);aqua.add(group,waterMat);leaf.add(group,leafMat);road.add(group,roadMat);houses.add(group,landMat);
  scene.add(group);tiles.set(ix,group)
 }
 // Distant buses follow the centre of the lower valley road.
 const traffic=[];
 for(let i=0;i<7;i++){
  const body=new Batch(),g=new T.Group();
  body.box(0,1.43,0,2.65,2.79,8.62,i%2?0xd99745:0xf5ecbe);
  body.box(0,2.01,0,2.72,1.08,8.67,0x304d58);
  body.box(0,2.9,0,2.75,.36,8.73,i%3?0x267e82:0xcf5144);
  body.add(g,landMat);traffic.push(g);scene.add(g)
 }
 let last=-999;
 return (s,time,home)=>{
  const ix=Math.floor(s/span);
  if(ix!==last){
   for(let i=ix-5;i<=ix+6;i++)if(!tiles.has(i))grow(i);
   for(const [i,g] of tiles)if(i<ix-5||i>ix+6){scene.remove(g);g.traverse(e=>e.geometry?.dispose());tiles.delete(i)}
   for(const k of cache.keys())if(k<(ix-5)*span-16||k>(ix+7)*span+16)cache.delete(k);
   last=ix
  }
  for(let [i,t] of tiles)t.visible=!home;
  traffic.forEach((g,i)=>{
   const m=i*221+time*(i%2?9:-10),d=m+Math.round((s-m)/1547)*1547;
   g.visible=!home&&Math.abs(d-s)<635;
   if(!g.visible)return;
   const n=Math.floor(d/8)*8,p=sampled(n)[21].p,q=sampled(n+8)[21].p;
   g.position.set(...p.map((v,k)=>lerp(v,q[k],(d-n)/8)+(k===0?(i%2?2.9:6.6):k===1?.14:0)));g.rotation.y=Math.atan2(p[0]-q[0],p[2]-q[2])
  })
 }
}

return {valley};
})();

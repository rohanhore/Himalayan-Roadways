// Himalayan Roadways IV • mesh
window.GHAT.mesh = (()=>{
"use strict";
const T=GHAT.THREE;
const solid=new T.MeshLambertMaterial({vertexColors:true});
const mkCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function surface(w,h,paint){
 let c=mkCanvas(w,h),g=c.getContext('2d');paint(g,w,h);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function decal(group,map,w,h,x,y,z,rot=0){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rot;group.add(m);return m
}
const v=new T.Vector3(),mat=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),sz=new T.Vector3(),C=new T.Color();
const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(1,1,1,16),ico=new T.IcosahedronGeometry(1,0)
class Batch{
 constructor(){this.p=[];this.c=[];this.i=[];this.u=[]}
 shape(template,x,y,z,a,b,c,col,ry=0,rx=0,rz=0){
  let n=this.p.length/3;
  mat.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),sz.set(a,b,c));
  C.set(col);let {position,uv}=template.attributes;
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyMatrix4(mat);this.p.push(v.x,v.y,v.z);this.c.push(C.r,C.g,C.b);
   if(uv)this.u.push(uv.getX(j),uv.getY(j));
  }
  if(template.index){for(let a of template.index.array)this.i.push(a+n)}
  else for(let a=0;a<position.count;a++)this.i.push(a+n)
 }
 box(...args){this.shape(cube,...args)}
 rock(...args){this.shape(ico,...args)}
 cylinder(...args){this.shape(wheel,...args)}
 beam(a,b,w,h,c){
  let [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,len=Math.hypot(dx,dy,dz);
  if(len<1e-6)return;
  this.box(x+dx*.5,y+dy*.5,z+dz*.5,w,h,len+.022,c,Math.atan2(dx,dz),-Math.asin(dy/len))
 }
 quad(a,b,c,d,col=0xffffff,u=0,v=0,m=1,n=1){
  const i=this.p.length/3;this.p.push(...a,...b,...c,...d);
  this.i.push(i,i+1,i+2,i,i+2,i+3);this.u.push(u,v,m,v,m,n,u,n);
  for(let j=0;j<4;j++){C.set(Array.isArray(col)?col[j]:col);this.c.push(C.r,C.g,C.b)}
 }
 add(group,material=solid){
  if(!this.i.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));geo.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));geo.setIndex(this.i);
  if(!material.isMeshBasicMaterial)geo.computeVertexNormals();
  let mesh=new T.Mesh(geo,material);group.add(mesh);return mesh
 }
}
function shadowTex(){
 return surface(128,256,(g,w,h)=>{let d=g.createImageData(w,h);for(let i=0;i<w*h;i++){let u=(i%w)/64-1,v=Math.floor(i/w)/128-1;d.data[4*i+3]=197*Math.min(1,Math.max(0,(1-Math.max(Math.abs(u),Math.abs(v)))*3.2))}g.putImageData(d,0,0)})
}

return {solid, mkCanvas, surface, decal, Batch, shadowTex};
})();

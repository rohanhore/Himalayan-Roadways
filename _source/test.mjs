import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('../index.html','utf8')
globalThis.ASSETS=JSON.parse(src.split('const ASSETS=')[1].split(';\n')[0])
const {Run,at,route,unpack,curvature}=await import('./drive.mjs')
const {END,roadKind,caves,bridges,km}=await import('./road.mjs')
const assets=await unpack()
for(let [name,v] of Object.entries(assets)){
 if(!fs.existsSync(name+'.bin')){assert(v.length>0&&v.every(Number.isFinite));continue}
 const ref=fs.readFileSync(name+'.bin')
 let b=new v.constructor(ref.buffer,ref.byteOffset,ref.length/v.BYTES_PER_ELEMENT)
 assert.equal(v.length,b.length)
 if(['trees','edge','bars'].includes(name)){
  const m=name==='edge'?5:4
  // Packed points are sorted spatially and stored at centimetre precision
  const originals=new Set()
  const key=(a,i)=>Math.round(Math.fround(a[i]*100))+','+Math.round(Math.fround(a[i+2]*100))
  const even=q=>{let v=Math.round(q);return Math.abs(v-q)===.5&&v%2?v-1:v}
  function signature(a,i){let s='';for(let j=0;j<m;j++)s+=even(Math.fround(a[i+j]*100))+',';return s}
  for(let i=0;i<b.length;i+=m)originals.add(signature(b,i))
  let max=0
  for(let i=0;i<v.length;i+=m)if(!originals.has(signature(v,i)))max++
  console.log(name,'unmatched',max);assert(max===0)
  continue
 }
 let max=0
 for(let j=0;j<v.length;j++)max=Math.max(max,Math.abs(v[j]-b[j]))
 assert(max<=.007)
 console.log(name,v.length,max)
}
let len=0,last=at(0),climb=0,down=0,maxt=0
for(let i=1;i<=END;i++){
 let p=at(i)
 len+=Math.hypot(p[0]-last[0],p[2]-last[2]);climb+=Math.max(0,p[1]-last[1]);down+=Math.max(0,last[1]-p[1]);last=p
 maxt=Math.max(maxt,Math.abs(curvature(i)));assert(Math.abs(curvature(i))<.035)
}
console.log('Plan length',len,'ascent/descent',climb,down,'radius',1/maxt)
for(let auto of [true,false])for(let start of [0,...km.slice(1,7),20820]){
 let a=new Run(start,auto)
 for(let i=0;i<190000;i++){
  a.tick({up:true},1/90)
  assert(a.s>=0&&a.s<=END&&Math.abs(a.d)<=3.10)
  if(a.s===END){console.log(auto?'Autodrive':'Manual',start,'to finish',i/90);break}
 }
 assert.equal(a.s,END)
}
for(let s of [190,3550,10493,14700,15450,20200]){
 let b=new Run(s,false)
 for(let j=0;j<320;j++)b.tick({up:true},.01)
 assert(b.v>8)
 let origin=b.d
 for(let j=0;j<40;j++)b.tick({right:true},.01)
 assert(b.d>origin)
 for(let j=0;j<200;j++)b.tick({space:true},.01)
 assert.equal(b.v,0)
 for(let j=0;j<250;j++)b.tick({down:true},.01)
 assert(b.v<0)
}
console.log('Steering, brakes and reverse OK')

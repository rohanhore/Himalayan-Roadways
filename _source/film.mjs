// Local regression shortcuts only. The release removes this entire import.
export function tests({startCup,page,begin,change,run,step,render}){
 window.testFrame=render
 window.hrqa={run,step,page,begin,change}
 const nav=document.createElement('div')
 nav.style='position:fixed;bottom:0;left:0;background:#000b;color:white;z-index:6;font:13px monospace'
 document.body.append(nav)
 function item(label,fn){
  const b=document.createElement('button');b.textContent=label;b.style.padding='5px';nav.append(b)
  b.onclick=()=>{fn();b.blur()}
 }
 item('QA close',()=>{
  startCup('sprint')
  const r=run()
  Object.assign(r,{s:r.next-15,started:true,d:-1.81,v:1,hp:80,fleet:[]})
  Object.assign(r.rival,{s:r.next-45,v:4})
  step(1.6)
 })
 item('QA bill',()=>{
  startCup('sprint')
  const r=run()
  Object.assign(r,{s:r.next-15,started:true,d:-1.81,v:1,hp:55,fleet:[]})
  step(.12)
 })
 item('QA gate',()=>{
  startCup('full')
  const r=run()
  Object.assign(r,{s:580,d:-1.4,v:0,started:true,fleet:[],slides:[{kind:'barricade',s:599,age:1}]})
  Object.assign(r.rival,{s:515,v:23,ambush:false})
  step(.05)
 })
 item('QA roll',()=>{
  begin(false,10000,true)
  const r=run(),h=r.slides.find(h=>h.kind==='block')
  Object.assign(r,{s:h.s-5,started:true,d:1.92,v:19,fleet:[]})
  h.age=5
  step(.15)
 })
 item('QA pickup',()=>{
  startCup('sprint')
  const r=run()
  r.s=r.next-57;r.rival.s=r.s-27;r.d=-1.51
  page('play')
 })
 item('QA tickets',()=>{
  const r=run()
  if(!r.cup||r.pending||r.result)return
  r.s=r.next-20;r.v=1;r.started=true;r.d=-1.94;r.hp=80
  step(.1)
 })
 item('QA loss',()=>{
  const r=run()
  if(!r.cup||r.pending||r.result)return
  r.s=r.next-.3;r.v=9;r.started=true;r.d=1.94
  step(.1)
 })
 for(let [label,s,c] of [['Bloom',565,0],['Orchard',6233,0],['Portal',13730,0],['Bore',13817,1],['Gallery',15508,0],['Hills',13701,2],['Rock exit',13879,0],['Rust',946,0]]){
  item(label,()=>render(s,135,1000,Math.round(1000*innerHeight/innerWidth),c))
 }
 for(const dist of [3000,6000,10000,13000,16000,19000]){
  item('Stop '+dist/1000,()=>{
   begin(false,dist-1,true)
   Object.assign(run(),{started:true,v:16,hp:65,hits:4,passes:3,elapsed:198,energy:49,clock:23})
   step(.1)
  })
 }
 item('QA impact',()=>{
  begin(false,100,true);let r=run()
  Object.assign(r,{started:true,v:14,d:2.02,fleet:[{...r.fleet[7],s:107.4}]});step(.1)
 })
 item('Debris',()=>{
  begin(false,13001,true)
  const r=run(),h=r.slides.find(h=>h.kind==='works')
  Object.assign(r,{s:h.s-28,started:true,v:0});h.age=3.1;step(.05)
 })
}

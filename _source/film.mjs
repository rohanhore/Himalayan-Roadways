// Only included by node pack.mjs --qa. The release build removes the import.
export function tests({begin,change,run,step}){
 const nav=document.createElement('div')
 nav.style='position:fixed;bottom:0;left:0;background:#000b;color:white;z-index:6;font:14px monospace'
 document.body.append(nav)
 function add(label,setup){
  const b=document.createElement('button')
  b.textContent=label;b.style.padding='4px 8px';nav.append(b)
  b.onclick=()=>{
   const [s,options]=setup()
   begin(false,s,true)
   Object.assign(run(),{started:true,v:14},options)
   step(.1);b.blur()
  }
 }
 add('QA impact',()=>[100,{d:2.02,fleet:[{...run().fleet[7],s:107.4}]}])
 add('QA service',()=>[2999,{hp:65,hits:4,passes:3,elapsed:206}])
 add('QA night',()=>[19201,{hp:90}])
 add('QA finish',()=>[20999,{passes:31,hp:85,hits:4,elapsed:1428}])
 add('QA late',()=>[18200,{clock:.09}])
 add('QA tea',()=>[12974,{v:0}])
 add('QA forest',()=>[3640,{v:3}])
 add('QA gap',()=>[1331,{v:14,d:-4.61,heading:-.16}])
 add('QA low',()=>[400,{hp:5,d:-3.12}])
}

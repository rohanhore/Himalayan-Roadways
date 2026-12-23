export function tests({render}){
 const test=document.createElement('button')
 test.textContent='Test local queue';document.getElementById('musicBox').append(test)
 test.onclick=()=>{
  const input=document.getElementById('localSongs')
  const dt=new DataTransfer()
  for(let k of ['horn','engine']){
   let b=Uint8Array.from(atob(ASSETS[k]),c=>c.charCodeAt(0))
   dt.items.add(new File([b],k+'.mp3',{type:'audio/mpeg'}))
  }
  input.files=dt.files;input.dispatchEvent(new Event('change'))
 }
 const nav=document.createElement('div');nav.style='position:fixed;bottom:0;left:0;background:#000b;color:white;z-index:6;font:14px monospace';document.body.append(nav)
 for(let i of [0,819,848,869,1110,1450,1467,1700,2011,2530,2557,2574,2752,6226,6251,6324,15078,15101,3510,3941,6488,7064,8330,9140,9922,10507,11334,13819,14286,14665,15094,16428,17829,18930,19518,20617,20969]){
   let b=document.createElement('button');b.textContent=i+' m';b.style.padding='3px 5px';
   b.onclick=()=>render(i,1580,1000,Math.round(1000*innerHeight/innerWidth),0);nav.append(b)
 }
 let b=document.createElement('button');b.textContent='Render cut';nav.append(b)
 b.onclick=async()=>{
  b.disabled=true;
  let blobs=[],t0=performance.now(),j=0
  for(let [s,v,n] of [[0,13,28],[3490,16,28],[8250,12,31],[13842,16,24],[14277,13,34],[16409,17,28],[20947,12,31]]){
    for(let i=0;i<n;i++){
     let view=render(s+v*i/17,8+j/17,832,468,0)
     blobs.push(await new Promise(resolve=>view.toBlob(resolve,'image/jpeg',.94)))
     b.textContent='Rendering '+(++j)+' of 204 · '+Math.floor(.001*(performance.now()-t0))+' s'
    }
  }
  b.remove()
  const link=document.createElement('a');link.textContent='Save cut';link.style.color='white';link.href=URL.createObjectURL(new Blob(blobs,{type:'application/octet-stream'}));link.download='KalpaFrames.mjpeg';nav.append(link)
 }
}

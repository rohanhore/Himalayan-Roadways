(function(){
 const start=()=>{const script=document.createElement('script');script.src='./js/main.js?v=4';document.body.appendChild(script)};
 if(location.protocol==='file:'){
  const cache=document.createElement('script');cache.src='./audio/offline.js';cache.onload=start;cache.onerror=start;document.body.appendChild(cache)
 }else start();
})();
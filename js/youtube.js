// Himalayan Roadways IV • youtube
window.GHAT.youtube = (()=>{
"use strict";
// Only a list ID is passed to the official player. Never forward a pasted URL or its other parameters.
function playlistId(txt){
 const input=txt.trim();
 let id=input;
 if(!/^[a-zA-Z0-9_-]{10,100}$/.test(input)){
  try{
   const u=new URL(/^[a-z]+:/i.test(input)?input:'https://'+input);
   if(!['https:','http:'].includes(u.protocol)||!/(^|\.)youtube\.com$|^youtu\.be$/i.test(u.hostname))return '';
   id=u.searchParams.get('list')||''
  }catch{return ''}
 }
 return /^[a-zA-Z0-9_-]{10,100}$/.test(id)?id:''
}

return {playlistId};
})();

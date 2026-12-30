import {loadingScene} from './loading.mjs'
import fs from 'node:fs'
import {build} from 'esbuild'
const qa=process.argv.includes('--qa'),offline=qa||process.argv.includes('--offline')
const read=p=>fs.readFileSync(p,'utf8'),assets='assets/';
let css=read('style.css')+'\n'+read('player.css')+'\n'+read('news.css')+'\n'+read('prologue.css')+'\n'+read('driving.css')
const b64=n=>fs.readFileSync(n).toString('base64')
for(let [name,file,style] of [['Title','BoldBarlowCondensed','normal'],['Title','Bold_ItalicBarlowCondensed','italic'],['Body','RegularDMSans','normal'],['Shop','Hills','normal'],['Display','display','normal']]){
 let h=file==='display'||file==='Hills',fmt='woff'
 css+='@font-face{font-family:'+name+';font-style:'+style+';font-weight:'+(name==='Title'||name==='Shop'?700:400)+';src:url(data:font/'+fmt+';base64,'+b64((h?'':assets)+file+'.'+fmt)+') format("'+fmt+'")}\n'
}
let art={};
for(let n of ['sky','pine','rock','apple'])art[n]=b64(assets+n+'.webp')
for(let n of ['land','tri','houses','edge','shade','trees','water','wet','bars'])art[n]=b64(n+'.gz');
art.kalpaPA=b64(assets+'audio/Kalpa-PA.mp3')
art.kalpaStand=b64(assets+'audio/Kalpa-Stand.mp3')
art.track=b64('track.bin');
art.overnight={}
for(const n of ['land','tri','houses','edge','shade','trees','water','wet','bars','track'])
 art.overnight[n]=b64('overnight/'+n+(n==='track'?'.bin':'.gz'))

art.engine=b64(assets+'audio/effects/motor.mp3');art.horn=b64(assets+'audio/horns/short.mp3')
art.homeTheme=b64(assets+'audio/Valley-Ki-Dhun.mp3')
art.tune=b64("../music/effects/tune.mp3")
let license=read(assets+'LICENSES.txt')+'\n\n'+read(assets+'Fraunces-OFL.txt')+read(assets+'Tag-Licenses.txt')
let code=(await build({entryPoints:['app.mjs'],bundle:true,format:'iife',minify:true,target:'es2020',write:false,define:{__TEST__:JSON.stringify(qa)}})).outputFiles[0].text
// Pages streams tracks and photos on demand. The separate offline build embeds the same files.
const locationFor=(name,mime)=>offline?'data:'+mime+';base64,'+b64('../'+name):name
const meters=JSON.parse(read('meters.json'))
art.fm=JSON.parse(read('songs.json')).map(({file,...metadata})=>({...metadata,meter:meters[file],src:locationFor('music/tracks/'+file+'.mp3','audio/mpeg')}))
art.places=JSON.parse(read('places.json')).map(p=>({...p,
 photo:locationFor('places/'+p.id+'.jpg','image/jpeg'),
 game:locationFor('places/'+p.id+'-drive.webp','image/webp')
}))
let src=read('page.html.in').replace('<!--LOADER-->',loadingScene).replace('/*STYLE*/',()=>css).replace('/*JS*/',()=>('const ASSETS='+JSON.stringify(art)+';\n'+code).replace(/<\/script/gi,'<\\/script'))
src=src.replace('<!--CREDITS-->',()=>'<template>'+license.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>')
fs.writeFileSync(qa?'qa-preview.html':offline?'../Himalayan-Roadways-V8.4.html':'../index.html',src)
console.log('HTML bytes',Buffer.byteLength(src))

import fs from 'node:fs'
import {build} from 'esbuild'
const read=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const app=read('app.mjs'),bell=app.slice(app.indexOf('function chimes()'),app.indexOf('import {entry,share'))
if(!bell.includes('function quietBell()'))throw Error('Missing bell')
const input=read('prologue-player.mjs').replace('/*BELL*/',bell)
const code=(await build({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,format:'iife',target:'es2020',minify:true,write:false,define:{__TEST__:'false'}})).outputFiles[0].text
const data={track:'',kalpaPA:b64('assets/audio/Kalpa-PA.mp3'),kalpaStand:b64('assets/audio/Kalpa-Stand.mp3')}
const fonts=[['Title','assets/BoldBarlowCondensed',700],['Body','assets/RegularDMSans',400],['Display','display',400],['Shop','Hills',700]]
const css=fonts.map(([font,file,weight])=>'@font-face{font-family:'+font+';font-weight:'+weight+';src:url(data:font/woff;base64,'+b64(file+'.woff')+') format("woff")}').join('\n')
const html=`<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Tomorrow’s News · Prologue · Himalayan Roadways</title>
<style>
${css}
*{box-sizing:border-box}
body{background:#09131d;color:#fff6e4;overflow:hidden;margin:0;user-select:none;font:16px Body,sans-serif}
button{display:inline-flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;border:0;background:transparent}
#view,#curtain{position:absolute;inset:0;width:100%;height:100%}
[hidden]{display:none!important}
#curtain{display:grid;place-content:center;justify-items:center;text-align:center;padding:6vw;background:linear-gradient(180deg,#08152588,#08132bc4),url(data:image/webp;base64,${b64('../places/kalpa-drive.webp')}) center/cover}
#curtain h1{font:400 clamp(40px,8vw,112px)/1.08 Display,Georgia;letter-spacing:-.035em;margin:.18em 0}
#curtain small{font:700 clamp(14px,2.3vw,22px) Title;color:#ffda98;letter-spacing:.14em;text-transform:uppercase}
#curtain p{font:clamp(15px,2.2vw,21px)/1.5 Body,sans-serif;max-width:33em;margin:0 auto 5vh}
#curtain button{font:bold 16px Body,sans-serif;border-radius:50px;color:#162331;background:#ffdb9e;min-height:52px;padding:10px 30px}
#curtain button:hover{background:#fff2cf}
${read('news.css')}
${read('prologue.css')}
</style><body>
<canvas id="view"></canvas>
<section id="newsDesk" tabindex="-1" class="news-prologue" hidden></section>
<div id="curtain"><small id="place">Kalpa Bus Stand &nbsp; / &nbsp; 04:00 AM</small><h1 id="heading">Tomorrow’s News</h1><p id="detail">A Himalayan Roadways prologue</p><button id="start">Play prologue</button></div>
<script>const ASSETS=${JSON.stringify(data)};
${code.replace(/<\/script/gi,'<\\/script')}
</script>
<template>${read('../LICENSES.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')}</template>`
fs.writeFileSync('../Tomorrows-News-Prologue.html',html)
console.log('Standalone prologue',Buffer.byteLength(html))


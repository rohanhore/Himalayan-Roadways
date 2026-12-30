import assert from 'node:assert/strict'
import {roadSign,stopSign,setBoardLanguage} from './boards.mjs'
globalThis.document={createElement:()=>{
 const lines=[]
 const g=new Proxy({fillText(t,x,y,w){lines.push([t,y,parseFloat(this.font.split(' ')[1]),w])}}, {get:(target,k)=>target[k]??(()=>{})})
 return {lines,getContext:()=>g}
}}
const board=roadSign('कल्पा','KALPA','#265','white')
const stop=stopSign('शिमला','SHIMLA')
function check(map,first,last){
 const [a,b]=map.image.lines.slice(-2)
 assert.equal(a[0],first);assert.equal(b[0],last)
 assert(a[1]<b[1]&&a[2]>b[2])
}
check(board,'कल्पा','KALPA');check(stop,'शिमला','SHIMLA')
const old=board.version
setBoardLanguage('english')
assert(board.version>old)
check(board,'KALPA','कल्पा');check(stop,'SHIMLA','शिमला')
const late=roadSign('सेब','FRESH APPLES','#265','white')
check(late,'FRESH APPLES','सेब')
setBoardLanguage('hindi')
check(late,'सेब','FRESH APPLES');check(stop,'शिमला','SHIMLA')
console.log('Both road sign orders verified on new and cached signs and bus stands')

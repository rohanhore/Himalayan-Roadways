import assert from 'node:assert/strict'
import fs from 'node:fs'
import {roadAction,stopMask} from './monday.mjs'
import {edition,fresh,journey,allowed,replyMatches,intervene,answer,routeState,assess,printNext,count,newsTime,escape,raceTick,budget,choice,bay,finish,slideSite} from './news-case.mjs'
const variants=new Set(),signals=new Set(),layouts=new Map()
for(let seed=1;seed<=1024;seed++){
 const id=Math.imul(seed,2654435761)>>>0,e=edition(id),b=fresh(id)
 assert.deepEqual(e,edition(id))
 variants.add(e.cause)
 signals.add([e.first,e.second,e.reverse].join(' '))
 layouts.set(e.goal+':'+e.checkpoints[0].side,e)
 assert.equal(b.morning,1)
 for(let i=0;i<3;i++){
  const q=e.questions[i]
  assert(new Set(q.options).size===4&&q.options.includes(q.answer))
  assert(!answer(b,e,i,q.answer))
 }
 assert(replyMatches(e,e.reverse?e.second:e.first,e.reverse?e.first:e.second))
 assert(!replyMatches(e,e.reverse?e.first:e.second,e.reverse?e.second:e.first))
 assert.equal(newsTime(0,e),285);assert.equal(newsTime(finish,e),376)
 assert.equal(newsTime(choice,e),372)
 for(let x=0;x<finish;x+=47)assert(newsTime(x,e)<newsTime(x+35,e))
 const first=journey(e,b)
 assert(!intervene(first,0)&&!allowed(first,1))
 printNext(first)
 assert.equal(b.morning,2)
 const miss={...b},q=e.questions[0]
 assert(!answer(miss,e,0,q.options.find(k=>k!==q.answer)))
 assert(!answer(miss,e,0,q.answer))
 printNext(journey(e,miss));assert(answer(miss,e,0,q.answer))
 for(let mask=0;mask<16;mask++){
  const book={...b},j=journey(e,book)
  for(let k=0;k<4;k++)if(mask&1<<k)intervene(j,k)
  const st=routeState(e,j.actions)
  assert.equal(st.held,st.released&&st.rider&&!!(mask&4))
  assert.equal(st.signal,st.held&&!!(mask&8))
  assert.equal(st.released,(j.actions&stopMask(e))===stopMask(e))
  assert.equal(assess(j,true),j.actions?'An Unfinished Story':'The Survivor')
  assert(!assess(j));j.stopped=true
  printNext(j)
  if(mask===15)assert.equal(book.ending,'A New Morning')
  else{
   assert(!book.ending)
   const follow=journey(e,book)
   assert((follow.actions&j.actions)===follow.actions)
   assert.equal(journey(e,book,true).actions,0)
   for(let n=0;n<4;n++)if(!(follow.actions&(1<<n)))assert(intervene(follow,n))
   follow.stopped=true;assert.equal(printNext(follow).ending,'A New Morning')
  }
 }
 for(let i=0;i<3;i++)assert(answer(b,e,i,e.questions[i].answer))
 const early=journey(e,b)
 assert(!roadAction(early,0,'stop',20,9,-2))
 assert(!roadAction(early,0,'stop',20,0,1))
 assert(roadAction(early,0,'stop',20,0,-2))
 assert.equal(roadAction(early,1,'horn',165,18,-2),e.cause!==2)
 for(let k=0;k<4;k++)assert(intervene(early,k))
 early.stopped=true;assert.equal(printNext(early).ending,'The Final Edition')
 assert.equal(b.morning,2);assert.equal(count(b),9)
 assert.equal(budget(b,e)-budget(fresh(id),e),2)
}
assert.equal(signals.size,12);assert.equal(variants.size,3);assert.equal(layouts.size,6)
console.log('1,024 editions, all 16 intervention combinations, early and late rescue, both escapes and both signal orders passed')
globalThis.ASSETS={track:fs.readFileSync('track.bin').toString('base64'),overnight:{track:fs.readFileSync('overnight/track.bin').toString('base64')}}
const {Run,selectTerrain,clamp}=await import('./drive.mjs')
selectTerrain(true)
function newRun(e,s){
 const r=new Run(s,false,false,null,e.seed,null,true)
 r.news=journey(e,{...fresh(e.seed),morning:2});r.fleet=[];r.slides=[]
 return r
}
function steer(r,lane){
 const yaw=clamp((lane-r.d)/Math.max(9,r.v*.75),-.105,.105)
 const input=(yaw-r.heading)*7.5+.82*r.curve(r.s+.14*r.v)*r.v
 return {up:true,left:input<-.07,right:input>.07}
}
for(const [key,e] of layouts){
 const r=newRun(e,choice),j=r.news
 escape(j)
 let k,result,peak=0
 for(let i=0;i<90*61&&!result;i++){
  if(i%5===0)k=steer(r,(e.checkpoints[j.race.next]?.side||0)*1.7)
  r.tick(k,1/90);peak=Math.max(peak,r.v)
  assert(!r.result&&!r.pending&&!r.fall)
  result=raceTick(j,r.s,r.d,1/90)
 }
 assert.equal(result,'escaped');assert.equal(j.race.misses,0);assert.equal(r.hits,0)
 assert(j.race.left>5&&j.race.left<7)
 console.log('Doors',key,r.elapsed.toFixed(1),'s, peak',(peak*3.6).toFixed(1),'km/h, spare',j.race.left.toFixed(1))
 escape(j);const t=j.race.left
 for(const a of e.checkpoints)raceTick(j,a.s,-2*a.side,0)
 assert.equal(j.race.left,t-12);assert.equal(raceTick(j,e.goal,0,t-12),'expired')
 for(const brake of ['space','down']){
  const m=newRun(e,choice)
  let t=0
  while(m.s<bay&&t++<4000)m.tick(steer(m,-1.74),1/90)
  for(let i=0;i<400&&m.v>0;i++)m.tick({[brake]:true},1/90)
  assert.equal(m.v,0);assert(m.s>=bay&&m.s<finish)
 }
 assert(!r.path.road.bridge(21000-slideSite,60))
}
// The story and scenic service must share exactly the same controls.
const e=edition(731),r=newRun(e,0),m=new Run(0,false,false,null,e.seed,null,true)
m.fleet=[];m.slides=[]
for(let n=0;n<13000&&!m.result&&!m.fall;n++){
 const input=n<3900?steer(m,-1.74):{}
 r.tick(input,1/90);m.tick(input,1/90)
 for(const key of ['heading','v','s','d','wheel'])assert.equal(r[key],m[key])
}
assert(m.hits>0);assert.equal(r.v,0)
console.log('Scenic and story controls match, unattended bus loses its line and stops')


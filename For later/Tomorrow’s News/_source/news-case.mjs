import {compose,stopMask,changes} from './monday.mjs'
// A single seed owns the facts, the forecast, the props and the answer key.
// Once printed, facts do not change on a rewind. Only decisions change.
export const colour={Saffron:'#ffac32',Turquoise:'#16c8ba',Violet:'#a67bec',Crimson:'#e53952'}
export const symbols=['Sun','Crescent','Kite','Star']
const bags=Object.keys(colour),gates=['Pine','Lotus','Fish','Mountain']
const routes=['S17','K24','P08','H31']
export const turns=['bike','truck','school','star']
export const people=['Inspector','Lorry','School bus','Sultaj Star']
export const storageKey='hr.tomorrow.edition.3'
export const choice=4000,bay=4242,finish=4284,slideSite=4310
export function edition(seed){
 let a=seed>>>0
 const random=()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const colour=pick(bags),mark=pick(symbols),gate=pick(gates),route=pick(routes)
 const origin=pick(['Temple','Chai stall','Orchard','Bazaar']),bike=({Temple:360,'Chai stall':576,Orchard:456,Bazaar:625})[origin]
 const cargo=pick(['Apples','Apricots','Peaches','Pears']),truck=pick([1836,1860,1890])
 const school=pick([2580,2640,2700]),star=pick([3640,3680,3744])
 const cause=pick([0,1,2]),first=pick([1,2,3]),second=pick([1,2,3].filter(n=>n!==first))
 const sign=pick(['North','East','West']),goal=pick([4880,4910,4940])
 const lane=pick([-1,1]),reverse=pick([false,true])
 const checkpoints=[4160,4440,4690].map((s,i)=>({s,side:i===1?-lane:lane}))
 function shuffle(pool){
  const options=[...pool]
  for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
  return options
 }
 const e={seed:seed>>>0,colour,mark,gate,route,origin,cargo,bike,truck,school,star,cause,first,second,sign,reverse,goal,checkpoints}
 e.questions=compose(e,pick,shuffle)
 return e
}
export const replyMatches=(e,a,b)=>e.reverse?a===e.second&&b===e.first:a===e.first&&b===e.second
export function fresh(seed){
 return {seed:seed>>>0,morning:1,solved:0,memory:0,locked:0,previous:0,reason:'',ending:'',lastEscape:false,noise:0}
}
export const bit=(mask,i)=>!!(mask&1<<i)
export const score=m=>m.toString(2).split('1').length-1
export const count=b=>score(b.solved)
export function routeState(ed,mask){
 const rider=bit(mask,0),truck=bit(mask,1),released=(mask&stopMask(ed))===stopMask(ed)
 const held=released&&rider&&bit(mask,2),signal=held&&bit(mask,3)
 return {rider,truck,released,held,signal,safe:[rider,truck,!released||held,signal],all:rider&&truck&&held&&signal}
}
// A shortcut carries ONLY the unbroken prefix already acted out. It never
// repeats a decision after the player has returned to the road.
export function prefix(b){
 let i=0
 while(i<4&&bit(b.previous,i))i++
 return i
}
export function startAt(e,b){return [0,e.truck-275,e.school-270,e.star-265,choice-130][prefix(b)]}
export function journey(ed,book,full=false){
 const n=full?0:prefix(book),start=full?0:startAt(ed,book)
 return {ed,book,start,initial:n,actions:(1<<n)-1,passed:(1<<n)-1,noise:book.noise,approach:false,landslide:0,race:null,stopped:false,visited:0}
}
export function answer(b,e,i,value){
 if(b.morning<2||i<0||i>2||bit(b.memory|b.locked,i))return false
 if(e.questions[i].answer!==value){b.locked|=1<<i;return false}
 b.solved|=1<<i;b.memory|=1<<i;return true
}
export function allowed(j,i){
 if(!j||i<0||i>3||j.book.morning===1||j.approach||j.race||bit(j.actions,i))return false
 const st=routeState(j.ed,j.actions)
 return i===0||i===1&&(j.ed.cause!==2||st.rider)||i===2&&st.released&&st.rider||i===3&&st.held
}
export function intervene(j,i){
 if(!allowed(j,i))return false
 j.actions|=1<<i
 // Reconstruct the account from the actions actually taken, not proximity.
 j.book.solved|=[8,16,96,128][i]
 return true
}
export function assess(j,escaped=false){
 const st=routeState(j.ed,j.actions)
 if(escaped)return j.actions?'An Unfinished Story':'The Survivor'
 if(st.all&&j.stopped)return count(j.book)===9?'The Final Edition':'A New Morning'
 return ''
}
export function recap(j){
 const s=routeState(j.ed,j.actions)
 if(j.race)return 'The last light went out. This time you know where the doors will open.'
 if(j.book.morning===1)return 'The bus number was mine. So is the handwriting on this slip. I remember the bend. What else did I see?'
 if(s.released&&!s.held)return changes[j.ed.cause]+' The school bus was at the bend when the rocks came down. '+(s.rider?'Get the order to the school.':'The inspector has the signed order. Give him a lift.')
 if(!s.rider)return 'The district office never heard from its inspector. Someone with a bicycle was trying to flag me down.'
 if(!s.truck)return j.ed.cause===2?'The recovery crew never got a call. The inspector carries a radio.':'The lorry blocked the recovery crew. Warn the driver or help reload the crates.'
 if(!s.signal)return 'The school stayed back. A convoy on the other side never got the message. Look for the two groups of lights.'
 return 'The warning got through. Park the 04:45 short of the fracture.'
}
export function printNext(j,escaped=false){
 const b=j.book
 if(!escaped&&j.stopped&&routeState(j.ed,j.actions).all)b.solved|=256
 b.ending=assess(j,escaped);b.reason=b.ending?'':recap(j)
 b.previous=j.actions;b.lastEscape=escaped;b.locked=0
 if(!b.ending)b.morning++
 return b
}
export const clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export function newsTime(s,ed){
 const times=[[0,285],[ed.bike,ed.origin==='Temple'?295:300],[ed.truck,332],[2350,348],[ed.school,355],[3080,360],[ed.star,369],[choice,372],[finish,376]]
 for(let i=1;i<times.length;i++){
  const [x,a]=times[i-1],[y,b]=times[i]
  if(s<=y)return a+(b-a)*Math.max(0,(s-x)/(y-x))
 }
 return 376
}
export const budget=(b,e)=>({4880:50,4910:52,4940:53})[e.goal]+Math.min(2,score(b.memory))
export function escape(j){
 const left=budget(j.book,j.ed)
 j.race={left,initial:left,next:0,misses:0,flash:'',until:0,started:false,age:0}
}
export function raceTick(j,s,d,dt){
 const r=j.race
 r.left=Math.max(0,r.left-dt)
 const target=j.ed.checkpoints[r.next]
 if(target&&s>=target.s){
  const hit=d*target.side>=.92
  if(!hit){r.left=Math.max(0,r.left-4);r.misses++}
  r.flash=hit?'Through the light':'Missed door  ·  −4 s'
  r.until=r.left-1.8;r.next++
 }
 if(r.left<=0)return 'expired'
 if(s>=j.ed.goal&&r.next===3)return 'escaped'
}

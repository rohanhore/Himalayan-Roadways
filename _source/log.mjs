import {towns,km} from './road.mjs'
export function split(r,finish=false){
 const prev=r.splits.at(-1),stop=r.stage+(finish?1:0)
 return {stop,from:prev?r.path.km[prev.stop]:r.origin,elapsed:r.elapsed,hits:r.hits,passes:r.passes,
  seconds:r.elapsed-(prev?.elapsed||0),impacts:r.hits-(prev?.hits||0),
  overtakes:r.passes-(prev?.passes||0),control:r.auto?'Tour':'Light',
  clock:r.timed?r.clock:null,hp:r.hp}
}
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
export function tripLog($){
 const hz=[[],[]]
 let since=0,n=0,weather
 function reset(){since=0;n=0}
 function sample(now,on,s){
  if(s<3300||s>5430){reset();return}
  if(!since||weather!==on){weather=on;n=0;since=now;return}
  n++
  if(now-since>=1200){
   const values=hz[+on];values.push(1000*n/(now-since))
   if(values.length>100)values.shift()
   reset()
  }
 }
 const storage='hr62.first'
 function first(){
  try{const value=JSON.parse(localStorage.getItem(storage));return Array.isArray(value)?value:[]}catch{return []}
 }
 function record(r){
  if(r.auto||r.origin!==0||!r.timed||!r.splits.length)return
  const old=first(),lap=r.splits.at(-1)
  if(!old.some(row=>row.stop===lap.stop))try{localStorage.setItem(storage,JSON.stringify([...old,lap]))}catch{}
 }
 function update(r){
  reset()
  const table=$('splitTable'),summary=$('journeyLog'),rows=r.splits
  const history=first()
  summary.hidden=!(history.length||rows.length||hz.some(x=>x.length))
  summary.open=false
  table.replaceChildren()
  const add=(label,from)=>{
   const el=document.createElement('div');el.className='split'
   for(const txt of label){const cell=document.createElement('span');cell.textContent=txt;el.append(cell)}
   if(from!==undefined)el.title='From km '+(from/1000).toFixed(2)
   table.append(el)
  }
  for(const [caption,set] of [['This drive',rows],['First arrivals · Beat the Clock from Shimla',history]]){
   if(!set.length)continue
   const title=document.createElement('strong');title.textContent=caption;table.append(title)
   add(['Stop','Time','Hits','Passes','Steering'])
   for(const q of set)add([(set===rows?r.path.towns:towns)[q.stop],stamp(q.seconds),q.impacts,q.overtakes,q.control],q.from)
  }
  if(rows.length||history.length)table.append('Times include the previous dhaba stop. Impacts and passes are per leg.')
  $('clearRuns').hidden=!history.length
  $('clearRuns').onclick=()=>{
   try{localStorage.removeItem(storage)}catch{}
   update(r);summary.open=true
  }
  const value=arr=>arr.length?(arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(1)+' fps':'—'
  $('forestRate').textContent=hz.some(x=>x.length)?'Forest · mist on '+value(hz[1])+' / off '+value(hz[0]):''
 }
 return {update,sample,record,reset}
}

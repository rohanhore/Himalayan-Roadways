import {sprintFinish,rank,teams,timeGap,levels,recordKey,raceClock} from './grand-prix.mjs'
export function setupRace($){
 const box=$('gpConfig')
 const choices=[
  ['gpLength','Race distance',['Sprint · '+sprintFinish/1000+' km','Full · 21 km'],0],
  ['gpLevel','Rival skill',levels,1],
  ['gpTraffic','Civilian traffic',['Off','On'],0]
 ]
 box.innerHTML=choices.map(([name,title,labels,init])=>`<fieldset><legend>${title}</legend><div>${labels.map((label,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i===init?'checked':''}><span>${label}</span></label>`).join('')}</div></fieldset>`).join('')
 const read=name=>+box.querySelector('input[name="'+name+'"]:checked').value
 const current=()=>{
  const level=read('gpLevel'),traffic=!!read('gpTraffic'),long=!!read('gpLength')
  let best
  try{best=+localStorage.getItem(recordKey({level,traffic,finish:long?21000:sprintFinish}))}catch{}
  $('routeDetail').textContent='Kalpa → '+(long?'Shimla':'Rampur')+'   ·   '+(best?'Best  '+raceClock(best):'6 buses   ·   Random grid')
  return {level,traffic,long}
 }
 box.addEventListener('change',current)
 return current
}
export function lights(ctx,n){
 if(!ctx||ctx.state!=='running')return
 const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type='sine';osc.frequency.value=n?480:935
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.088,t+.012)
 gain.gain.exponentialRampToValueAtTime(.0001,t+(n?.175:.55))
 osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.61)
}
const time=t=>raceClock(t).slice(0,-1)
const gap=(r,c)=>c.dnf?'DNF':c===r?'YOU':r.gp.count?'P'+(c.grid+1):c.finishTime!=null?'FIN':(c.s>=r.s?'−':'+')+timeGap(c,r).toFixed(1)+'s'
export function raceDisplay($,r,keys){
 const g=r.gp
 $('gpHud').hidden=!g
 if(!g)return
 $('tip').hidden=true
 $('nextName').textContent=r.path.towns[Math.min(r.stage+1,r.path.km.indexOf(g.finish))]
 $('meta').textContent=r.path.stamp(r.s)+'   ·   '+((g.finish-r.s)/1000).toFixed(2)+' km left'
 $('distance').textContent=g.finish===sprintFinish?'Sprint':'Full'
 $('fill').style.width=r.s/g.finish*100+'%'
 const order=rank(r),place=order.indexOf(r)+1
 if(g.displayAt==null||g.clock>=g.displayAt){
  g.displayAt=g.clock+.12
  $('gpPlace').innerHTML='P'+place+' <small>/ 6</small>'
  const list=$('gpList')
  if(list.childElementCount!==6)list.innerHTML='<div><i></i><b></b><span></span></div>'.repeat(6)
  order.forEach((c,i)=>{
   const row=list.children[i],team=teams[c.id]
   row.classList.toggle('player',c===r)
   row.style.setProperty('--car',team.paint)
   row.children[0].textContent=i+1
   row.children[1].textContent=c===r?'Roadways':team.short
   row.children[2].textContent=gap(r,c)
  })
  const rivals=g.bots.filter(c=>!c.dnf&&c.finishTime==null&&c.s>r.s-17&&c.s<r.s+4)
  for(const [sign,id] of [[-1,'gpLeft'],[1,'gpRight']]){
   const c=rivals.find(c=>(c.d-r.d)*sign>0)
   $(id).hidden=!c
   if(c)$(id).style.color=teams[c.id].paint
  }
 }
 $('gpRep').hidden=!r.noise
 if(r.noise)$('gpRep').textContent='Driver rep  '+r.reputation+'/20'
 $('gpTime').textContent=time(g.clock)
 const n=Math.min(3,Math.ceil(g.count)),lights=$('gpLights')
 lights.hidden=g.clock>1.05
 if(!lights.hidden&&lights.dataset.step!==n+":"+r.grid){
  lights.dataset.step=n+":"+r.grid
  lights.innerHTML=`<span>${n?'KALPA  /  GRID '+(r.grid+1):'PAHAADI GP'}</span><b>${n||'GO'}</b><div>${[3,2,1].map(i=>`<i class="${i>=n?'on':''}"></i>`).join('')}</div>`
 }
 const line=g.clock<1.05?'':r.slip>.58?'Losing grip   ·   Ease off':g.retired?.until>g.clock?g.retired.name+' retired':
  g.split?.until>g.clock?g.split.name+'   /   '+(g.split.gap<.01?'Leading':'+'+g.split.gap.toFixed(1)+' s'):
  r.draft>.12&&keys.up?'Slipstream   ·   '+Math.round(100*r.draft)+'%':r.s>g.finish-200?'Finish   ·   '+Math.ceil(g.finish-r.s)+' m':''
 $('gpInfo').hidden=!line
 $('gpInfo').textContent=line
}
export function finishDisplay($,r){
 const g=r.gp,order=g.results||rank(r),arrived=r.result==='arrived'
 $('gpEnd').hidden=false
 if(arrived){
  $('title').textContent=g.position===1?'Victory in '+(g.finish===sprintFinish?'Rampur':'Shimla'):'Finished '+['','1st','2nd','3rd','4th','5th','6th'][g.position]
  $('desc').textContent=raceClock(r.finishTime)+'   ·   '+levels[g.level]+'   ·   '+(g.traffic?'Civilian traffic':'Clear road')
 }
 const podium=arrived&&g.position<=3?`<div class="gpPodium">${[1,0,2].map(i=>{
  const c=order[i],t=teams[c.id]
  return c.finishTime!=null?`<div style="--car:${t.paint}"><span>${t.short}</span><b>${i+1}</b></div>`:`<div class="openPlace"></div>`
 }).join('')}</div>`:''
 const gap=order[1]?.finishTime!=null&&arrived&&g.position===1?'  ·  Won by '+(order[1].finishTime-r.finishTime).toFixed(2)+' s':''
 const rows=order.map((c,i)=>{
  const t=teams[c.id],label=c.dnf||c===r&&!arrived?'DNF':c.finishTime!=null?raceClock(c.finishTime):((g.finish-c.s)/1000).toFixed(2)+' km left'
  return `<div class="${c===r?'player':''}" style="--car:${t.paint}"><i>${c.dnf||c===r&&!arrived?'–':i+1}</i><b>${t.name}${c===r?'  ·  You':''}</b><span>${label}</span></div>`
 }).join('')
 $('gpEnd').innerHTML=podium+`<div class="gpTable">${rows}</div>`+
   (arrived?`<p>${g.record?'New personal best':g.best?'Personal best   '+raceClock(g.best):'Finish recorded'} &nbsp; · &nbsp; ${r.hits} ${r.hits===1?'contact':'contacts'}${gap}</p>`:'')
}

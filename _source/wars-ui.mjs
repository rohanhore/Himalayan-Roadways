import {towns} from './road.mjs'
import {queues,score,rivalLabel,bay,formats} from './contest.mjs'

export function raceMenu($,start,radio){
 const dispatch=$('dispatch')
 let format='sprint'
 const update=(id,key,value)=>{
  for(const button of $(id).querySelectorAll('button'))
   button.setAttribute('aria-pressed',String(button.dataset[key]===value))
 }
 const choose=value=>{
  format=value;update('formats','format',value)
  $('headStart').textContent=formats[format].lead+' m head start'
 }
 for(const b of $('formats').querySelectorAll('button'))b.onclick=()=>choose(b.dataset.format)
 choose(format)
 $('wars').onclick=()=>{
  dispatch.showModal();dispatch.scrollTop=0;radio.sync()
  $('goWars').focus({preventScroll:true})
 }
 $('closeDispatch').onclick=()=>dispatch.close()
 dispatch.onclose=()=>radio.sync()
 $('goWars').onclick=()=>{dispatch.close();start(format)}
 dispatch.addEventListener('keydown',e=>{
  const value={Digit1:'trial',Digit2:'sprint',Digit3:'full'}[e.code]
  if(value){e.preventDefault();choose(value);$('goWars').focus()}
 })
}
export function raceHud($,r){
 const w=r.cup,x=r.rival
 $('raceBoard').hidden=!w
 const banner=$('boarding')
 banner.hidden=true
 if(!w||!x)return
 const left=Math.max(0,Math.ceil(x.final-r.s))
 const total=queues[x.stop],waiting=x.arrived?total-score(total):total
 $('meta').textContent=$('meta').textContent.split('   ·   ').slice(0,2).join('   ·   ')+'   ·   Stop '+(w.rounds.length+1)+' / '+w.legs.length
 $('yourCount').textContent=w.you
 $('starCount').textContent=w.star+(x.arrived?score(total):0)
 $('warTarget').textContent=towns[x.stop]+' · '+(left>=1000?(left/1000).toFixed(2)+' km':left+' m')+' · '+waiting+' waiting'
 $('warGap').textContent=rivalLabel(r)
 $('warGap').classList.toggle('duel',!x.arrived&&(x.defend>0||x.attack||Math.abs(x.s-r.s)<9))
 if(left>158||r.fall)return
 banner.hidden=false
 const fast=Math.abs(r.v)>3.33,wrong=r.d>-.5,inside=left<=bay
 const slow=fast&&left<=Math.max(bay,Math.ceil(r.v*r.v/20+24))
 banner.classList.toggle('active',inside||slow)
 const lead=wrong?'Move left':slow?'Brake now':inside?'Left lane':'Yellow zone in '+(left-bay)+' m'
 banner.textContent=lead+'  ·  ≤ 12 km/h'+(inside?'  ·  '+left+' m left':'')
}
export function raceSheet($,r,check,done,won){
 const c=r.cup,row=c.rounds.at(-1)
 const finished=done&&won
 const n=c.rounds.length
 const stop=check||finished?n:n+1
 $('chapter').textContent='Sawaari Wars · Express  /  Stop '+stop+' of '+c.legs.length
 const ticket=$('ticket')
 ticket.replaceChildren()
 function add(tag,txt,klass,parent=ticket){
  const e=document.createElement(tag);if(klass)e.className=klass
  if(txt)e.textContent=txt;parent.append(e);return e
 }
 const strip=add('div')
 for(const [label,value,cls] of [['You',c.you,'us'],['Sutlej Star',c.star+(!check&&!done&&r.rival.arrived?score(queues[r.rival.stop]):0),'foe']]){
  const side=add('span',label,cls,strip);add('b',String(value),null,side)
 }
 for(const lap of (check?[row]:c.rounds)){
  const line=add('div','','leg')
  add('span',towns[lap.stop],null,line)
  add('small',lap.miss?'Missed':lap.first?'You first':'Star first',null,line)
  add('b','+'+lap.you,null,line);add('b','+'+lap.star,null,line)
 }
 if(check){
  const next=c.legs[n][1]
  $('desc').textContent=row.miss?'You missed the pickup. Star took all '+row.star+'.':row.first?'First at '+towns[row.stop]+'! You picked up '+row.you+'.':'Star got there first. You picked up '+row.you+'.'
  $('serveInfo').textContent='Next · '+towns[next]+' · '+queues[next]+' waiting. Star starts '+formats[c.format].lead+' m ahead and keeps going while you stop.'
  $('resume').textContent='Next stop  ↵'
 }else if(finished){
  const win=c.you>c.star
  $('title').textContent=win?'You win!':'Sutlej Star wins'
  $('desc').textContent=formats[c.format].label+' · '+(win?'You carried ':'Star carried ')+Math.abs(c.you-c.star)+' more passengers.'+
   (c.format==='trial'&&row.miss?' Brake earlier in the yellow left lane.':'')
  $('resume').textContent='Race again'
 }else if(!done){
  $('desc').textContent=formats[c.format].label+' · '+towns[r.rival.stop]+' in '+Math.ceil(r.next-r.s)+' m. Brake to 12 km/h or less in the yellow left lane.'
 }
}

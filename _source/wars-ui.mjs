import {towns} from './road.mjs'
import {queues,share,offer,standings,extraFare,entry,rivalLabel,bay,formats,accounts,cash,quote,visitFee,partCost} from './contest.mjs'

export function raceMenu($,start,radio){
 const dispatch=$('dispatch')
 let format='sprint'
 const update=(id,key,value)=>{
  for(const button of $(id).querySelectorAll('button'))
   button.setAttribute('aria-pressed',String(button.dataset[key]===value))
 }
 const choose=value=>{
  format=value;update('formats','format',value)
  $('headStart').textContent=formats[format].lead+' m at launch'
  $('rivalPlan').textContent='Star starts with '+entry(format).other+' reputation'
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
 const pickup=$('pickup')
 pickup.hidden=true
 if(!w||!x)return
 const left=Math.max(0,Math.ceil(x.final-r.s))
 const total=queues[x.stop],waiting=x.arrived?share(r,false,x.time-x.arrival):total
 $('meta').textContent=$('meta').textContent.split('   ·   ').slice(0,2).join('   ·   ')+'   ·   Stop '+(w.rounds.length+1)+' / '+w.legs.length
 const [you,star]=accounts(r,true)
 $('yourCount').textContent=cash(you.net)
 $('starCount').textContent=cash(star.net)
 $('yourRep').textContent=you.rep+' rep'
 $('starRep').textContent=star.rep+' rep'
 $('starSpeed').textContent=x.arrived||x.hold>0||x.standby||r.boarding?'':'Star '+Math.round(x.v*3.6)+' km/h'
 $('warTarget').textContent=towns[x.stop]+' · '+(left>=1000?(left/1000).toFixed(2)+' km':left+' m')+' · '+waiting+' waiting'
 $('warGap').textContent=rivalLabel(r)
 $('warGap').classList.toggle('duel',!x.arrived&&(x.defend>0||x.attack||Math.abs(x.s-r.s)<9))
 const wait=r.waiting,g=r.pickup||offer(r)
 if(wait||g){
  pickup.hidden=false;pickup.disabled=!!(r.pickup||wait)
  pickup.classList.toggle('dispute',!!wait?.dispute)
  $('pickAction').textContent=wait?(wait.dispute?'Disturbance on board':'Boarding '+wait.group.n+' riders')+' · '+Math.ceil(wait.left)+' s':
   (r.pickup?'Pulling in':'P  ·  Board '+g.n+' for '+cash(g.n*extraFare))+'  ·  '+Math.ceil(g.s-r.s)+' m'
  $('pickInfo').textContent=wait?(wait.dispute?'30 s delay  ·  Time running at 5×':'Doors open  ·  Star can pass'):
   r.pickup?'Automatic stop  ·  Brake to cancel':(g.suspect?'No luggage in sight':'Bags by the roadside')+'  ·  +'+(g.n*5)+' rep'
  return
 }
 if(left>158||r.fall||r.boarding)return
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
 const [you,star]=accounts(r,!check&&!done)
 function line(label,v1,v2,detail='',cls=''){
  const el=add('div','','leg '+cls)
  const title=add('span',label,null,el)
  if(detail)add('small',detail,null,title)
  add('b',String(v1),null,el);add('b',String(v2),null,el)
 }
 line('Trip account','You','Star','','columns')
 line('Passengers',you.tickets,star.tickets)
 line('Roadside riders',you.road,star.road,'included')
 line('Ticket sales',cash(you.gross),cash(star.gross))
 line('Repairs paid',cash(-you.bill),cash(-star.bill))
 line('Cash',cash(you.net),cash(star.net))
 line('Reputation lost',you.loss,star.loss)
 line('Reputation',you.rep,star.rep,'','net')
 if(check||finished)for(const lap of (check?[row]:c.rounds)){
  line(towns[lap.stop],'+'+lap.you,'+'+lap.star,lap.miss?'Missed':lap.close?'Close':lap.first?'You first':'Star first','pickup')
 }
 if(check){
  const next=c.legs[n][1],other=c.starHP<=55?10:0
  const gap=row.margin+other,price=quote(r.hp)
  const dispatch=Math.abs(gap)<.05?'Level departure':(gap>0?'Your lead':'Star’s lead')+' · '+Math.abs(gap).toFixed(1)+' s'
  $('desc').textContent=row.miss?'You missed the stand. Star took all '+row.star+'.':
   (row.close?'Close call. Most chose the newer coach. ':row.first?'You arrived first. ':'Star arrived first. ')+row.you+' boarded your bus and '+row.star+' chose Star.'
  $('serveInfo').textContent=dispatch+' before your stop'+(other?' (Star repairs for 10 s)':'')+'. Next up · '+towns[next]+' · '+queues[next]+' waiting.'
  if(r.hp<100){
   $('repair').querySelector('strong').textContent=cash(price)+' · 10 s'
   $('both').querySelector('strong').textContent=cash(price)+' · 18 s'
   $('both').disabled=$('repair').disabled=you.net<price
  }
  $('serviceHint').textContent=(price>you.net?'Insufficient cash. ':'')+'Your stop time comes out of your lead. Repairs cost '+cash(visitFee)+' plus '+cash(partCost)+' per lost HP.'
  $('resume').textContent='Next stop  ↵'
 }else if(finished){
  const diff=standings(r),rep=Math.abs(you.rep-star.rep)
  $('title').textContent=diff===0?'Dead heat':diff>0?'You win!':'Sultaj Star wins'
  $('desc').textContent=(rep?(diff>0?'You won':'Star won')+' by '+rep+' reputation points. ':diff?'Tied on reputation. Cash decided it. ':'Tied on reputation and cash. ')+
   (c.delays?'Disturbances cost you '+(30*c.delays)+' s.':diff<0&&!c.road?'Try a roadside pickup. Look for luggage.':you.road+' roadside riders earned '+cash(you.road*extraFare)+'.')
  $('resume').textContent='Race again'
 }else if(!done){
  $('desc').textContent=formats[c.format].label+' · '+towns[r.rival.stop]+' in '+Math.ceil(r.next-r.s)+' m. Slow to 12 km/h in the yellow left lane. Press P for a roadside pickup.'
 }
}

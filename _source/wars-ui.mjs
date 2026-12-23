import {towns} from './road.mjs'
import {queues,score,rivalLabel,bay,formats,accounts,cash,quote,preference,visitFee,partCost,fare} from './contest.mjs'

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
  $('rivalPlan').textContent=(format==='full'?'Standing start':'Rolling start')+' · '+(format==='trial'?'Watch Star’s indicators.':'Watch for Star’s roadblocks.')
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
 const [you,star]=accounts(r,true)
 $('yourCount').textContent=cash(you.net)
 $('starCount').textContent=cash(star.net)
 $('starSpeed').textContent=x.arrived||x.hold>0||r.boarding?'':'Star '+Math.round(x.v*3.6)+' km/h'
 $('warTarget').textContent=towns[x.stop]+' · '+(left>=1000?(left/1000).toFixed(2)+' km':left+' m')+' · '+waiting+' waiting'
 $('warGap').textContent=rivalLabel(r)
 $('warGap').classList.toggle('duel',!x.arrived&&(x.defend>0||x.attack||Math.abs(x.s-r.s)<9))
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
 line('Fares × '+cash(fare),cash(you.gross),cash(star.gross))
 line('Repairs paid',cash(-you.bill),cash(-star.bill))
 line('Damage due',cash(-you.due),cash(-star.due))
 line('Net earnings',cash(you.net),cash(star.net),'','net')
 for(const lap of (check?[row]:c.rounds)){
  line(towns[lap.stop],'+'+lap.you,'+'+lap.star,lap.miss?'Missed':lap.close?'Chose Star':lap.first?'You first':'Star first','pickup')
 }
 const story=lap=>lap.miss?'Missed the pickup. Star took all '+lap.star+'.':
  lap.close?(lap.first?'You led by '+lap.margin.toFixed(1)+' s. ':'Close arrival. ')+'Most chose the newer coach.':
  lap.first?'First at '+towns[lap.stop]+'! You picked up '+lap.you+'.':'Star got there first. You picked up '+lap.you+'.'
 if(check){
  const next=c.legs[n][1]
  $('desc').textContent=story(row)
  $('serveInfo').textContent='Next · '+towns[next]+' · '+queues[next]+' waiting. Star starts '+formats[c.format].lead+' m ahead and can pull away while you stop.'
  if(r.hp<100){
   $('repair').querySelector('strong').textContent=cash(quote(r.hp))+' · 10 s'
   $('both').querySelector('strong').textContent=cash(quote(r.hp))+' · 18 s'
  }
  $('serviceHint').textContent='Damage costs '+cash(partCost)+' per HP, even at the finish. A repair restores 100 HP and adds a '+cash(visitFee)+' workshop fee.'
  $('resume').textContent='Next stop  ↵'
 }else if(finished){
  const diff=you.net-star.net
  $('title').textContent=diff===0?'Dead heat':diff>0?'You win!':'Sutlej Star wins'
  const close=c.rounds.filter(l=>l.close).length
  const extra=n===1?story(row):close?'Star won '+close+' close pickup'+(close===1?'':'s')+'.':''
  const margin=cash(Math.abs(diff))
  const lead=diff===0?'Net earnings are tied.':(diff>0?'You finished ':'Star finished ')+margin+' ahead after repairs.'
  const advantage=you.tickets-star.tickets
  const reversal=diff<0&&advantage>0?'You carried '+advantage+' more passenger'+(advantage===1?'':'s')+', but repairs put Star '+margin+' ahead.':
   diff>0&&advantage<0?'Star carried '+(-advantage)+' more passenger'+(advantage===-1?'':'s')+', but you spent less on repairs and won by '+margin+'.':''
  $('desc').textContent=reversal||lead+' '+extra
  $('resume').textContent='Race again'
 }else if(!done){
  $('desc').textContent=formats[c.format].label+' · '+towns[r.rival.stop]+' in '+Math.ceil(r.next-r.s)+' m. Slow to 12 km/h in the yellow left lane. Beat Star by more than '+preference+' s.'
 }
}

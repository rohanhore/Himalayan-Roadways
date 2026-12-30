import {edition,fresh,journey,allowed,bit,turns,people,score,replyMatches,count,answer,intervene,printNext,routeState,startAt,prefix,storageKey,clockText,newsTime,choice,finish,slideSite,bay,budget,escape,raceTick} from './news-case.mjs'
import {chapterName,location,roadAction,closeTo,changes} from './monday.mjs'
import {valley} from './news-art.mjs'
import {prologue} from './prologue.mjs'
import {touchDevice} from './touch.mjs'

const date='Monday, 17 October'
const fmt=n=>String(n).padStart(2,'0')
const marks=n=>'● '.repeat(n).trim()
const btn=(action,title,type='',extra='')=>`<button type="button" data-act="${action}" class="${type}" ${extra}>${title}</button>`
function read(){
 try{
  const b=JSON.parse(localStorage.getItem(storageKey))
  if(b&&Number.isInteger(b.seed)&&Number.isSafeInteger(b.morning)&&b.morning>0&&
   [b.memory,b.solved,b.locked,b.previous].every(n=>Number.isInteger(n)&&n>=0&&n<=511)&&
   (b.memory&b.solved)===b.memory&&b.memory<=7&&b.previous<=15&&b.locked<=7&&Number.isInteger(b.noise)&&b.noise>=0&&b.noise<=100&&['','The Survivor','An Unfinished Story','A New Morning','The Final Edition'].includes(b.ending)&&typeof b.reason==='string'&&!/[<>]/.test(b.reason))return b
 }catch{}
}
const save=b=>{try{localStorage.setItem(storageKey,JSON.stringify(b))}catch{}}
const times=(e,i)=>clockText(newsTime(i===4?choice:i===5?finish:e[turns[i]],e))
function seed(last){
 let n=(Math.random()*4294967296)>>>0
 for(let k=0;k<1024&&last;k++,n=(Math.imul(n,1664525)+1013904223)>>>0){
  const a=edition(n)
  if(a.cause!==last.cause&&a.colour!==last.colour&&a.mark!==last.mark&&a.origin!==last.origin&&a.reverse!==last.reverse&&(a.first!==last.first||a.second!==last.second))break
 }
 return n
}
export function newsGame($,api){
 const desk=$('newsDesk'),light=$('newsLight')
 let skipBoard=false,film,b,e,j,screen='',delay,anim=[],idx,first,taps,half,selected=0
 let lastMsg='',nextHint='',effectTime=0,beforeChange=''
 const timersOff=()=>{anim.forEach(clearTimeout);anim=[];clearTimeout(delay);api.silence()}
 const later=(fn,ms)=>anim.push(setTimeout(fn,ms))
 const stopFX=()=>{light.hidden=true;light.className='';light.style.removeProperty('opacity')}
 function off(){
  film?.stop();film=null
  timersOff();desk.hidden=true;desk.replaceChildren();stopFX();screen='';api.focus(-1)
 }
 function close(){
  off();j=null;api.home()
 }
 function render(name,html,style=''){
  screen=name;desk.hidden=false;desk.className='news-'+name+' '+style
  desk.innerHTML=html;desk.scrollTop=0
  desk.tabIndex=-1;desk.focus({preventScroll:true})
 }
 const edge=(title,right='')=>`<div class="pressTop">${btn('home','‹ &nbsp; Home')}<span>${title}</span>${right||'<span>KALPA &nbsp; / &nbsp; HP</span>'}</div>`
 const code=()=>b.seed.toString(36).toUpperCase().padStart(6,'0')
 function init(){
  const saved=read()
  b=saved||fresh(seed());e=edition(b.seed);save(b)
  if(saved){api.park();return welcome()}
  bench()
 }
 function welcome(){
  j=null
  render('change',`<div class="resetInk welcomeNews"><small>Kalpa bus stand &nbsp; / &nbsp; Driver’s register</small>
  <h2>Tomorrow’s News</h2><p>Dev Negi &nbsp; · &nbsp; HP 25 B 0707<br>Monday, 17 October &nbsp; / &nbsp; Morning ${fmt(b.morning)}</p>
  ${btn('continue',b.ending?'Read the ending again':'Continue · Morning '+fmt(b.morning),'solid')}
  ${btn('change','New mystery · Morning 01','outline')}${btn('home','Home','quiet')}</div>`)
  screen='welcome'
 }
 function newBook(){
  const last=e
  b=fresh(seed(last));e=edition(b.seed)
  save(b);bench()
 }
 // The same station, register, spill and newspaper run on every Monday.
 // The slip is examined at the bench. Boarding resumes from the exact cut.
 function roll(mode,done){
  off();j=null;api.park()
  render('prologue','')
  film=prologue(desk,api,e,skip=>{off();done(!!skip)},close,false,mode,b)
 }
 function bench(){
  skipBoard=false;j=null;lastMsg=nextHint=""
  if(b.morning===1)return roll('opening',()=>drive(true))
  roll('loop',skip=>{skipBoard=skip;front()})
 }
 function launch(full=false){
  if(skipBoard)return drive(full)
  roll('boarding',()=>drive(full))
 }
 function mast(final=false){
  return `<div class="mast"><span class="pressDate">${final?'Tuesday, 18 October':date}<br>Kalpa &nbsp; · &nbsp; ₹5</span>
   <div><strong>Kal Ki Khabar</strong><span lang="hi">कल की ख़बर</span></div>
   <span class="pressDate">${final?'Valley':'Morning'} edition<br>№ ${code()}</span></div>`
 }
 const benefits=()=>[
  'The inspector flags you down early. You can pick him up at the lay-by 75 m before his bicycle.',
  e.cause===2?'Once the inspector is aboard, use his radio up to 170 m before the lorry.':'You can warn the right lorry from 172 m away.',
  'The school knows you’re coming. The driver will wait seven extra seconds.'
 ]
 const chart=mask=>`<div class="safety">${people.map((p,i)=>'<span class="'+(bit(mask,i)?'cleared':'')+'">'+(bit(mask,i)?'✓ ':'· ')+p+'</span>').join('')}</div>`
 function front(){
  off();j=null
  const p=prefix(b),start=startAt(e,b)
  const rows=[
    ['Kalpa descent','A bicycle on the verge. No rider at the district office.'],
    ['Reckong Peo','The fruit lorry is blocking the emergency access road.'],
    ['Tea garden school','23 children on the excursion list. The time of departure is smudged.'],
    ['River lookout','The far convoy has no radio contact with the inspector.']
  ]
  const next=['Find the cyclist','Clear the access road','Beat the school bell','Reach the lookout','Stop before the slide'][p]
  const copy=['Pull over on the left near the stranded rider. Find out what he was carrying.',
    e.cause===2?'Use the inspector’s radio at the broken lorry.':'Warn the driver before the crates fall.',
    'Clearing the road changed the school timetable. Stop on the left and deliver the order before the bus leaves.',
    'The school driver called the lookout. Count the flashes and send the closure code.',
    'Both approaches are closed. Stop your bus inside the striped bay.'][p]
  const ink=score(b.memory)
  render('paper',edge('Monday, 17 October &nbsp; / &nbsp; Morning '+fmt(b.morning),btn('change','New mystery'))+`
   <div class="edition dispatchNote"><section class="sheetNews"><div class="strap"><b>Driver’s copy</b><small>HP 25 B 0707</small></div>
    <h2>${b.morning===2?'Dev, what did you see?':b.previous&4?'One last crossing.':routeState(e,b.previous).released?'I changed the headline.':'Before the bell rings.'}</h2>
    <ol>${rows.map(([name,line],i)=>`<li class="${i<p?'checked':i===p?'upNext':''}"><time>${times(e,i)}</time><div><b>${name}</b><span>${i<p?['Signed order collected','Emergency road clear','School bus held','Convoy stopped'][i]:line}</span></div></li>`).join('')}</ol>
    <footer>${ink} / 3 remembered <em>Dev Negi</em></footer></section>
    <aside class="editor"><small>Morning ${fmt(b.morning)} &nbsp; / &nbsp; ${chapterName(b)}</small><h2>${next}</h2>
    <div class="paperNotice">${b.reason}</div>
    <p>${copy}</p>
    ${ink<3?'<p>Three lines come from what you remember. The other six come from what you do on the road.</p>':''}
    ${btn('quiz',ink===3?'Read my notes':'Answer from memory',ink?'outline':'solid')}
    ${btn('drive',start?'Keep earlier choices · '+(p===4?'Last bend':location(e,p))+' →':'Drive from Kalpa →',ink?'solid':'outline')}
    ${start?btn('full','Change my choices · Drive from Kalpa','quiet'):''}</aside></div>`)
 }
 function quiz(i=-1){
  const available=n=>!bit(b.locked|b.memory,n)
  selected=i>=0?i:([0,1,2].find(available)??0)
  const q=e.questions[selected],done=bit(b.memory,selected),locked=bit(b.locked,selected)
  render('quiz',edge('Kalpa bus stand &nbsp; / &nbsp; Morning '+fmt(b.morning),btn('paper','Back to departure'))+`
  <div class="edition notebook"><section class="sheetNews"><div class="strap"><b>Before you leave</b><small>First Monday</small></div>
    <div class="qnums">${[0,1,2].map(k=>btn('q'+k,bit(b.memory,k)?'✓':bit(b.locked,k)?'–':k+1,k===selected?'chosenNum':'')).join('')}</div>
    <h2>${q.prompt}</h2>
    ${done?`<div class="solution"><b>${q.answer}</b><p>${q.detail}</p></div>`:locked?'<div class="solution">The ink has run. This question returns next Monday. You can still act on the road.</div>':`<div class="answers">${q.options.map((o,k)=>btn('answer'+k,o,'answer')).join('')}</div>`}
    <p class="feedback" role="status">${done?benefits()[selected]:locked?selected===2?'Leave the road unchanged on a drive from Kalpa to see what caused the delay.':'Look again on your next drive from Kalpa.':'One guess each morning. You can leave it blank.'}</p>
    <div class="turnPage">${[0,1,2].some(k=>k!==selected&&available(k))?btn('nextQ',done||locked?'Next question →':'Leave blank','subInk'):''}${btn('paper','Return to the register','ink')}</div>
   </section><aside class="editor"><small>In my handwriting</small><h2>${score(b.memory)} of 3 remembered</h2>
   <p>${b.reason}</p><p>You can save everyone with a blank slip. Each correct answer gives you an advantage. Remember all three and complete the rescue to find out who wrote to you.</p>
   <p>${Math.min(2,score(b.memory))} extra seconds of light on the escape road.</p>
   ${btn('drive',startAt(e,b)?'Continue the route →':'Drive from Kalpa →','solid')}</aside></div>`)
 }
 function drive(full=false){
  off();lastMsg=nextHint='';effectTime=0;j=journey(e,b,full)
  api.start(j)
 }
 function card(heading,copy,extra='',buttons='',style='',place=''){
  render('scene',`<div class="sceneCard"><small>${place||times(e,idx)+' &nbsp; / &nbsp; '+location(e,idx)}</small>
    <h2>${heading}</h2><p>${copy}</p>${extra}<div class="sceneButtons">${buttons}</div></div>`,style)
 }
 function ready(){
  off();j.flash=false;lastMsg='';api.resume()
 }
 function replay(){
  timersOff();j.flash=false
  const target=$('flashes')
  if(!target)return
  let wait=380
  target.textContent='Watch the lamps'
  for(const [k,n] of [e.first,e.second].entries()){
   if(k)wait+=700
   for(let a=0;a<n;a++){
    later(()=>{target.textContent='●';target.classList.add('lit');j.flash=true;api.redraw()},wait)
    later(()=>{target.textContent='·';target.classList.remove('lit');j.flash=false;api.redraw()},wait+280)
    wait+=540
   }
  }
  later(()=>{target.textContent='Your turn';desk.querySelector('[data-act="lamp"]').disabled=false},wait)
 }
 function signal(note=''){
  timersOff();j.flash=false
  card('Call the far bank',e.reverse?'The inspector’s order reads “Reverse the groups”. Count the two sets of flashes. Send the last set first.':'The inspector’s order reads “Echo the groups”. Send the two sets of flashes in the same order.',
   `<div class="signalFace"><strong>Lookout</strong><span id="flashes">${taps||half?'Your turn':'Watch the lamps'}</span></div><div class="signalFace"><strong>Your reply</strong>${marks(first||taps)||'—'} / ${half?(marks(taps)||'—'):'…'}</div><p role="status">${note||'One tap per flash. Separate the groups with a pause.'}</p>`,
   btn('lamp',touchDevice()?'Flash':'Flash · F','solid',taps>=3?'disabled':'')+btn('pauseLight',half?'Send reply':'Pause between groups','outline',!taps?'disabled':'')+btn('reset','Watch again','outline')+btn('go','Leave','quiet'),'fieldStop')
  if(!taps&&!half){desk.querySelector('[data-act="lamp"]').disabled=true;replay()}
 }
 function approach(){
  idx=4;j.approach=true;api.hold()
  const st=routeState(e,j.actions),missed=[0,1,2,3].find(i=>!bit(j.actions,i))
  const info=[
   'The signed order is still in the inspector’s satchel. Find the stranded cyclist.',
   'A recovery vehicle needs the market road clear. The lorry is blocking its way.',
   'Clearing the road put 23 children in the path of the slide. Get the inspector’s order to the school before the coach leaves.',
   'The school bus stayed back. The far convoy is still coming. Reach Sultaj Star and send the signal.',
   'Both directions have stopped. Your 04:45 is the last bus moving. Brake inside the striped bay.'
  ][missed??4]
  const changed=st.released&&!st.held
  const head=st.all?'The last bus moving':changed?'23 children on the road':st.held?'A light across the river':'A break in the mist'
  const retry=missed==null?'':btn('backTo'+missed,'Retry from '+location(e,missed),'outline')
  const line=st.all?'Park before the white line.':changed?'A line appears in the margin. “School coach due at Karcham, 06:16.”':'Monday will repeat at the bend.'
  const options=btn('stay',st.all?'Drive to the bay →':'See what happens →','solid')+retry+(!st.all?btn('escape','Take the golden road · '+budget(b,e)+' s','outline'):'')
  card(head,info,chart(j.actions)+'<p>'+line+(!st.all?' Or race through three doors to escape with your own bus. Miss a door and lose 4 seconds.':'')+'</p>',options,'wide','06:12 &nbsp; / &nbsp; First light')
 }
 function rememberHint(text,seconds=4){nextHint=text;effectTime=api.run().elapsed+seconds}
 function commit(i){
  if(!intervene(j,i))return false
  save(b)
  const titles=['Inspector aboard',e.cause===2?'Recovery crew dispatched':j.spilled?'Market road cleared':'Tailgate secured','23 children safe','Both approaches closed']
  const changed=changes[e.cause]
  const text=[
   'Inside his satchel is a signed order. A crack is widening above Karcham. Hold traffic on BOTH sides. The inspector needs the market road clear for his crew.',
   (e.cause===0?'The access lane is clear. ':changed+' ')+(routeState(e,j.actions).released?'The ink on my paper is moving. “School coach now due at Karcham, 06:16.” That’s when the hillside falls.':'The inspector is still on the verge. I need his order to stop the school coach.'),
   'The school driver cuts the engine and calls the lookout. Across the valley, two headlights flicker. The inspector underlines the last line on his order.',
   'Two short flashes. Sultaj Star has stopped the far convoy. The only engine you can still hear is your own.'
  ][i]
  const unlocked=routeState(e,j.actions).released&&!routeState(e,j.actions&~(1<<i)).released
  rememberHint(unlocked?'School coach due at 06:16':i===2?'23 pupils to stay at school':i===3?'Far convoy comes to a halt':titles[i],unlocked?5:3.5)
  if(screen){
   const slip=i===0||i===2?`<div class="reportStamp">Roads Division &nbsp; / &nbsp; Karcham<br>06:16 · Close both approaches<br>Lookout protocol · ${e.reverse?'Reverse the two groups':'Repeat both groups in order'}</div>`:''
   card(titles[i],text,slip,btn('go','Continue driving →','solid'),'resultCard')
   if(i===3)for(const t of [80,540]){
    later(()=>{j.flash=true;api.redraw()},t)
    later(()=>{j.flash=false;api.redraw()},t+215)
   }
  }
  return true
 }
 function horn(){
  if(!j||screen||!allowed(j,1)||!roadAction(j,1,'horn',closeTo(e,1,api.run().s),0,0))return false
  return commit(1)
 }
 function radioTow(r){
  return e.cause===2&&bit(b.memory,1)&&allowed(j,1)&&e.truck-r.s>20&&e.truck-r.s<=170
 }
 function use(){
  if(!j||screen||b.morning===1||j.landslide||j.race||j.approach||api.run().fall)return
  const r=api.run()
  if(radioTow(r))return commit(1)
  const i=[0,1,2,3].find(k=>canStop(k,r))
  if(i===undefined)return
  idx=i;api.hold();api.focus(i);api.redraw()
  const st=routeState(e,j.actions)
  if(i===0)return card('A snapped chain','A district seal on the satchel. The rider holds up a folder stamped Karcham. His bicycle can wait here.', '',btn('act','Offer him a seat','solid')+btn('go','Drive on','quiet'),'fieldStop')
  if(i===1)return card(e.cause===2?'One wheel folded under':j.spilled?'The tailgate is open':'A strap is hanging loose',e.cause===2?'The driver needs a tow. The inspector has the only radio that reaches the depot.':j.spilled?'The crew needs help stacking crates. A school coach uses the same access road.':'The crew can still fasten the latch before the fruit spills.','',btn('act',e.cause===2?'Request a tow':j.spilled?'Help clear the road':'Warn the crew','solid')+btn('go','Leave it','quiet'),'fieldStop')
  if(i===2)return card('The last head count','The engine is ticking over. The teacher has just counted 23 heads. A timetable hangs beside the window.',
    `<div class="reportStamp">Tea garden school &nbsp; / &nbsp; ${e.route}<br>Depart 05:55 &nbsp; · &nbsp; Karcham 06:16<br>Previous delay &nbsp; · &nbsp; ${st.released?'Cleared':'In force'}</div>`,
    btn('act','Show the closure order','solid')+btn('send','Wave the bus through','outline'),'fieldStop')
  if(i===3){taps=first=0;half=false;signal()}
 }
 function target(i){
  return e[turns[i]]-(i===0&&bit(b.memory,0)?75:0)
 }
 function canStop(i,r){
  if(!allowed(j,i)||i===2&&j.departed)return false
  const gap=target(i)-r.s
  return roadAction(j,i,'stop',gap,r.v,r.d)
 }
 function restart(i){
  const prev=j
  off();lastMsg=nextHint=''
  j=journey(e,b,true)
  j.start=i===4?choice:Math.max(0,target(i)-(i===2?270:212))
  j.initial=i;j.actions=prev.actions&((1<<i)-1);j.passed=(1<<i)-1
  j.noise=api.run().noise;j.retryPoint=i
  if(i===4){
   j.approach=true
   if(prev.race)escape(j)
  }
  api.start(j)
 }
 function finishMorning(escaped=false){
  const st=routeState(e,j.actions)
  b.noise=api.run().noise
  printNext(j,escaped);save(b)
  api.focus(-1);stopFX()
  if(!b.ending){
   const lost=!!j.race
   render('reset',`<div class="resetInk"><small>Monday, 17 October &nbsp; / &nbsp; Karcham</small>
    <h2>${lost?'The light faded.':'06:16'}</h2>
    <p>${b.morning===2?'':b.reason}</p>
    ${btn('wake','Return to Kalpa →','solid')}</div>`)
   if(!lost){
    const clock=desk.querySelector('.resetInk h2')
    for(let k=1;k<=32;k++)later(()=>{clock.textContent=clockText(376-Math.round(136*(1-Math.cos(Math.PI*k/32))/2))},820+42*k)
   }
   delay=setTimeout(bench,b.morning===2?3000:6400);return
  }
  if(!escaped)roll('tuesday',()=>ending(st,false))
  else ending(st,true)
 }
 function ending(st,escaped){
  const perfect=b.ending==='The Final Edition'
  const report=escaped?'Witnesses saw the 04:45 drive into a strip of sunlight just before the bend. Every passenger reached Shimla. Nobody remembers crossing the bridge.':'At 06:16, the hillside above Karcham gave way. The road crew had cleared the market lane. A school driver held 23 children at the gate. Sultaj Star stopped the convoy. Dev Negi parked the 04:45 just short of the fracture.'
  render('ending',edge('Tomorrow’s News &nbsp; / &nbsp; '+fmt(b.morning)+' mornings')+`
   <div class="edition"><section class="sheetNews">${mast(true)}
    <div class="finalStory"><small>06:18 &nbsp; / &nbsp; THE CLOCK MOVED ON</small><del>Rockfall will trap morning buses</del>
    <h2>${escaped?'Kalpa service disappears, arrives in Shimla':'Two drivers stop the line at Karcham'}</h2>
    ${valley()}<p>${report}</p></div>
    <div class="weather">${perfect?'<b>From our correspondent</b> &nbsp; Dev Negi, driver of the 04:45.':'Tuesday’s forecast &nbsp; / &nbsp; Clear skies over Karcham.'}</div></section>
   <aside class="editor"><small>${count(b)} / 9 LINES &nbsp; · &nbsp; ${escaped?'ESCAPE':'RESCUE'} &nbsp; · &nbsp; REP ${100-b.noise}</small><h2>${b.ending}</h2>
    <p>${escaped?(st.signal?'The convoy stopped, but the recovery crew never made it past the lorry. ': 'The far convoy never received a confirmed closure. ')+(st.held?'The school bus stayed at the gate.':st.released?'The children were on the road.':'The original delay held the children back.'):perfect?'The editor returns your report. Hold it to the light. There’s writing on the back.':'For the first time the paper is in the past tense. Remember all three details at the station to find out who wrote to you.'}</p>
    ${chart(b.previous)}
    ${perfect?btn('turn','Turn over the driver’s copy →','outline'):''}
    ${!perfect?btn('again','Reopen this Monday','outline'):''}${btn('new','New mystery →','solid')}${btn('home','Home page','quiet')}</aside></div>`)
 }
 function slide(){
  j.landslide=.01
  api.collapse()
  const r=api.run()
  r.hazard={s:slideSite,kind:'block',age:0}
  r.events.push({kind:'slide'})
  r.fleet=r.fleet.filter(c=>c.s<r.s-12||c.s>slideSite+70)
 }
 function secondChance(race){
  api.hold();stopFX();idx=4
  card(race?'The doors went dark':'Past the white line',race?'Line up with the open door. A missed door takes four seconds. You can try this stretch again without replaying the morning.':'Start braking at the gold stripe. Stop before the white stripe.',
   '',btn('bend',race?'Retry the golden road':'Retry the last bend','solid')+btn('resetDay','Return to Monday','outline'),'wide')
  screen='chance'
 }
 function freeze(r,text){
  api.hold()
  if(j.race)return secondChance(true)
  const i=[0,1,2,3].find(k=>!bit(j.actions,k))??4
  card(text,b.morning===1?'The 04:45 is ready for another run.':'Your notes are safe. You can keep the choices you made before this stretch.',
   '',(b.morning>1&&i>0?btn('backTo'+i,'Retry near '+location(e,i),'solid'):'')+btn('retry','Retry drive','outline')+btn('home','Home','quiet'),'','Tomorrow’s News')
  screen='retry'
 }
 function lampAt(t){
  const y=t-e.first*.54-.7
  return t>=0&&(t<e.first*.54?t%.54<.28:y>=0&&y<e.second*.54&&y%.54<.28)
 }
 function tick(r,dt,keys){
  if(!j||r.news!==j||screen)return
  if(r.result){freeze(r,r.result==='fell'?'Over the edge':'The bus broke down');return true}
  if(r.fall)return
  if(j.race){
   j.race.age+=dt
   j.race.started||=!!keys.up||Math.abs(r.v)>0
   const n=j.race.next
   const result=raceTick(j,r.s,r.d,j.race.started?dt:0)
   if(n!==j.race.next&&j.race.flash==='Through the light')api.chime()
   if(result==='expired'){secondChance(true);return true}
   if(result){api.hold();finishMorning(true);return true}
   return
  }
  const st=routeState(e,j.actions)
  if(j.landslide){
   const old=j.landslide,t=j.landslide+=dt
   r.hazard.age=t
   if(old<2.65&&t>=2.65)api.impact()
   r.shake=t<1?.13:t<3.45?.64:.1
   if(t>=(j.stopped?8.8:5.95)){
    if(!j.stopped&&st.all)secondChance(false)
    else{api.hold();finishMorning()}
    return true
   }
   return
  }
  const s=r.s
  if(!j.spilled&&s>=e.truck-22&&!st.truck){j.spilled=true;j.spillAt=r.elapsed}
  if(st.released&&!st.held&&!j.departed&&s>=e.school-228){
   j.bell??=24+(bit(b.memory,2)?7:0)
   if(!canStop(2,r))j.bell=Math.max(0,j.bell-dt)
   if(!j.bell||s>e.school+9)depart(r)
  }
  if(st.held&&!st.signal&&s>e.star-120&&s<e.star+16){
   j.lamps=(j.lamps||0)+dt
   j.flash=lampAt(j.lamps%((e.first+e.second)*.54+2.25))
  }else j.flash=false
  for(let i=0;i<4;i++)if(!bit(j.passed,i)&&target(i)-s< -9){
   j.passed|=1<<i
   if(b.morning>1&&!bit(j.actions,i)&&!j.departed)rememberHint('Passed '+location(e,i)+(touchDevice()?' · Tap Paper':' · N to retry'))
  }
  if(!j.approach&&b.morning>=2&&s>=choice){approach();return true}
  if(s>=bay&&s<finish&&j.approach&&Math.abs(r.v)<.45&&st.all){
   j.stopped=true;slide()
  }else if(s>=finish)slide()
 }
 function depart(r){
  j.departed=true;j.leftAt=r.elapsed
  rememberHint('School coach leaves for Karcham',5)
 }
 function hud(r){
  const n=$('newsHud')
  n.hidden=!r.news
  if(!r.news||!j)return
  const plain=b.morning===1&&!j.landslide
  $('schedule').hidden=!plain;n.hidden=plain
  const s=r.s,race=j.race,st=routeState(e,j.actions)
  if(plain){
   const leg=s<e.truck?e.truck:finish,remaining=Math.max(0,leg-s)
   $('nextName').textContent=s<e.truck?'Reckong Peo':'Karcham'
   $('meta').textContent=clockText(newsTime(s,e))+'  ·  '+((finish-s)/1000).toFixed(2)+' km to Karcham'
   $('fill').style.width=Math.min(100,100*s/finish)+'%'
   $('remaining').textContent=(remaining>999?(remaining/1000).toFixed(2)+' km':Math.ceil(remaining)+' m')+' ahead'
   return
  }
  $('newsNotes').hidden=!!race||!!j.landslide||!!j.approach
  const control=$('newsDo')
  control.hidden=true;control.dataset.horn=''
  const clock=race?Math.ceil(race.left)+' s':j.landslide?j.stopped&&j.landslide>=5.3?j.landslide>=7?'06:18':'06:17':'06:16':clockText(newsTime(s,e))
  $('stretch').textContent=clock+'  ·  '+(race?'Last light':'Morning '+fmt(b.morning))
  $('distance').textContent='N° '+code().slice(-3)
  $('meta').textContent=race?'Through '+(race.next-race.misses)+' of 3 doors':j.landslide?'Karcham bend':'Driver’s copy  ·  '+count(b)+'/9'
  $('fill').style.width=Math.min(100,100*(race?(s-choice)/(e.goal-choice):s/finish))+'%'
  const touch=touchDevice(),drive=touch?'Hold Drive':'Hold ↑ or W',brake=touch?'Brake or Stop':'↓ or Space'
  let heading='',sub=''
  if(j.landslide){
   heading=clock+'  ·  Karcham bend'
   sub=clock==='06:18'?'The clock moved on.':j.stopped?'No one is on the road.':st.released&&!st.held?'The yellow bus reached the bend.':''
   light.hidden=false;light.className='newsDust'
   light.style.opacity=String(j.stopped?.14*Math.sin(Math.PI*Math.min(1,j.landslide/7)):Math.min(1,Math.max(0,(j.landslide-3.95)/1.6)))
  }else if(race){
   const gate=e.checkpoints[race.next]
   light.hidden=false;light.className='newsGold'
   light.style.opacity=String(.24+.4*(1-race.left/race.initial))
   heading=gate?'Door '+(race.next+1)+' / 3  ·  '+Math.ceil(gate.s-s)+' m'+(gate.side<0?'  ← Left':'  Right →'):'Last light · '+Math.ceil(e.goal-s)+' m'
   sub=!race.started?drive+' to start the timer':race.flash&&race.left>race.until?race.flash:'Stay inside the gold door'
  }else if(j.approach){
   if(st.all){
    heading=s<bay?'Stopping bay · '+Math.ceil(bay-s)+' m':'Brake now · '+Math.ceil(finish-s)+' m left'
    sub=s<bay?'Brake at gold · Stop before white':brake+' to stop'
   }else{
    heading='Karcham bend · '+Math.ceil(finish-s)+' m'
    sub=st.released&&!st.held?'The yellow bus is ahead':'One more Monday'
   }
  }else{
   const i=[0,1,2,3].find(k=>!bit(j.passed,k)&&!bit(j.actions,k)&&!((k===2&&(!st.released||j.departed))||(k===3&&!st.held)))
   const gap=i===undefined?Infinity:target(i)-s,d=Math.max(0,Math.ceil(gap))
   const sound=i===1&&!st.truck&&roadAction(j,1,'horn',gap,r.v,r.d)
   const tap=i!=null&&(canStop(i,r)||radioTow(r))
   if(sound||tap){
    control.hidden=false;control.dataset.horn=sound?'1':''
    control.textContent=(touch?'':sound?'H · ':'E · ')+(sound?'Sound the horn':radioTow(r)?'Call recovery':i===3?'Watch lights':'Investigate')
   }
   if(effectTime>r.elapsed&&nextHint&&d>110&&(!j.bell||j.departed||st.held)){
    heading=nextHint
    sub=j.departed?'Open your paper to retry':st.held&&!st.signal?'Watch for Sultaj Star':st.released&&!st.held?'The rockfall is due at 06:16':'Continue towards Karcham'
   }
   else if(i!==undefined){
    const stops=['Cyclist','Fruit lorry','School gate','Sultaj Star']
    heading=stops[i]+' · '+d+' m'+(i===2&&j.bell?' · '+Math.ceil(j.bell)+' s':'')
    sub=i===1&&e.cause!==2&&gap>22?(sound?'Warn them before the load drops':'Sound the horn as you approach'):
     !allowed(j,i)?'Need the inspector · Open your paper':
     tap?'':i===2?'Stop on the left before departure':i===3?'Stop left · Watch the lookout':d>90?'Pull over on the left':r.d>=-.3?'Keep left to pull over':d>39?'Slow down · Stop within 39 m':'Stop here · '+brake
   }else{
    heading='Karcham bend · '+Math.ceil(choice-s)+' m'
    sub=st.all?'Both approaches closed':j.departed?'The school coach left · Open your paper':'First light at 06:12'
   }
   if(!r.started)sub=drive+' to set off'
  }
  const out=heading+'|'+sub
  if(out!==lastMsg){
   lastMsg=out
   const headline=heading===nextHint&&/^(School coach|23 pupils|Far convoy)/.test(heading)
   $('newsTask').classList.toggle('newInk',headline)
   $('newsCopy').innerHTML=(headline?'<em>Kal Ki Khabar &nbsp; / &nbsp; Late edition</em>':'')+'<b>'+heading+'</b><small>'+sub+'</small>'
   $('newsNotes').textContent=touch?'Paper':'N · Paper'
  }
 }
 function notes(){
  if(!j||b.morning===1||j.landslide||j.race||j.approach||api.run().fall||screen)return
  api.hold()
  const links=[0,1,2,3].filter(i=>bit(j.passed,i)||i===2&&j.departed).map(i=>btn('backTo'+i,'↶ '+location(e,i),'outline')).join('')
  const st=routeState(e,j.actions)
  const notes=[
    'A snapped chain. One man on foot. The order we need is in his satchel.',
    'The inspector has a closure order for 06:16. Clear the market lane so his crew can reach the hill.',
    changes[e.cause]+' The children are due at the bend at 06:16.',
    'School held. Relay through Sultaj Star. '+(e.reverse?'Reverse':'Echo')+' the two groups of flashes.',
    'The convoy is safe. The last bus is yours.'
  ]
  render('scene',`<div class="sceneCard"><small>Driver’s copy · Morning ${fmt(b.morning)}</small><h2>${st.held?'The far bank':st.released?'The school run':'The missing signature'}</h2><p>${notes[[0,1,2,3].find(i=>!bit(j.actions,i))??4]}</p>${chart(j.actions)}
   ${btn('resume','Resume drive','solid')}${links?'<small>Retry from here</small>'+links:''}</div>`,'wide')
  screen='notes'
 }
 function retry(){
  if(!j)return
  if(j.retryPoint!==undefined)return restart(j.retryPoint)
  if(j.race)return restart(4)
  drive(!j.start)
 }
 function handle(key){
  if(film)return film.handle(key)
  if(!screen)return false
  if(key==='Escape'){
   if(screen==='notes'||screen==='scene'&&j&&!j.approach)ready()
   else if(screen==='quiz')front()
   else if(screen==='change')back()
   else if(['paper','welcome','ending'].includes(screen))close()
   return true
  }
  if(key==='KeyN'&&screen==='notes'){ready();return true}
  if(screen==='scene'&&key==='KeyF')desk.querySelector('[data-act="lamp"]')?.click()
  if(screen==='scene'&&key==='KeyE')desk.querySelector('[data-act="act"]')?.click()
  if(key==='Enter'&&document.activeElement===desk)desk.querySelector('button.solid,button.ink')?.click()
  return true
 }
 function back(){
  if(beforeChange==='welcome')welcome()
  else front()
 }
 desk.addEventListener('click',ev=>{
  const node=ev.target.closest('[data-act]')
  if(!node||node.disabled)return
  const a=node.dataset.act
  if(a.startsWith('backTo'))return restart(+a.slice(-1))
  if(/^q\d/.test(a))return quiz(+a.slice(1))
  if(a.startsWith('answer')){
   const q=e.questions[selected]
   answer(b,e,selected,q.options[+a.slice(-1)])
   save(b);quiz(selected);return
  }
  switch(a){
   case 'home':close();break
   case 'continue':if(b.ending)ending(routeState(e,b.previous),!!b.lastEscape);else bench();break
   case 'change':beforeChange=screen;timersOff();render('change','<div class="resetInk welcomeNews"><h2>Print a fresh edition?</h2><p>Replace this morning’s notes and draw a different mystery.</p>'+btn('new','New mystery · Morning 01','solid')+btn('back','Keep this morning','outline')+'</div>');break
   case 'back':back();break
   case 'new':newBook();break
   case 'turn':{
    const page=desk.querySelector('.sheetNews')
    page.classList.add('revealNote')
    page.innerHTML=`<div class="strap"><b>Driver’s copy</b><small>HP 25 B 0707</small></div>
     <h2>Dev, what did you see?</h2>
     <p>At 06:18 you wrote your account of the first Monday. The pen went through to the carbon sheet beneath.</p>
     <ol>${e.questions.map(q=>'<li>'+q.prompt+' <em>'+q.answer+'</em></li>').join('')}</ol>
     <div class="weather">The tea ring closes when you lay this sheet on Monday’s paper. <em>Dev Negi</em></div>`
    desk.querySelector('.editor p').textContent='The signature matches the one you traced at four. You wrote the questions after the rescue. The copy found its way back to Kalpa before you left.'
    node.dataset.act='ending';node.textContent='Read Tuesday’s paper'
    desk.scrollTop=0;break
   }
   case 'ending':ending(routeState(e,b.previous),!!b.lastEscape);break
   case 'again':b.ending='';b.reason='One more chance to change what gets printed.';b.morning++;save(b);bench();break
   case 'wake':bench();break
   case 'paper':front();break
   case 'quiz':quiz();break
   case 'nextQ':quiz([1,2].map(i=>(selected+i)%3).find(k=>!bit(b.memory|b.locked,k)));break
   case 'full':launch(true);break
   case 'drive':launch();break
   case 'act':commit(idx);break
   case 'send':depart(api.run());ready();break
   case 'go':case 'resume':case 'stay':ready();break
   case 'escape':escape(j);restart(4);break
   case 'reset':taps=first=0;half=false;signal();break
   case 'lamp':if(taps<3)taps++;signal();light.hidden=false;light.className='sending';later(stopFX,155);break
   case 'pauseLight':if(!half){first=taps;taps=0;half=true;signal()}
    else if(replyMatches(e,first,taps))commit(3)
    else{taps=first=0;half=false;signal('No reply. Watch the pause and try again.')}break
   case 'bend':restart(4);break
   case 'resetDay':finishMorning();break
   case 'retry':retry();break
  }
 })
 $('newsNotes').onclick=notes
 $('newsDo').onclick=()=>{if(!j||screen)return;if($('newsDo').dataset.horn)api.honk();else use()}
 return {init,tick,hud,handle,horn,use,notes,retry,off,close}
}

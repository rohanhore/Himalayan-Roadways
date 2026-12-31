import {setupRace} from './gp-ui.mjs'
import {touchDevice} from './touch.mjs'
import {km,section,towns,legSeconds,carryMax,END} from './road.mjs'
import {homeward,outbound} from './journey.mjs'
import {allowance} from './drive.mjs'
import {formats,entry,preference} from './contest.mjs'

const horn='Press [H] once to sound the horn when the other driver is in sight. Give heavy vehicles space to brake. Repeated calls are ignored. A third blast in eight seconds earns a warning. Each further blast costs 2 of 20 points. At zero the police stop you.'
const passing=horn
const controls='Keep left. Hold [↑] to accelerate, press [↓] to brake and tap [←] [→] to steer.'
const rocks='Slow to *45 km/h or less* before a landslide. Go faster and the bus tips over.'
const wash='Mud slows everyone down. Keep a steady throttle through the wet tracks.'
const guides={
 grandPrix:{
  title:'Pahaadi Grand Prix',action:'Join the grid',
  story:['Kalpa, 04:45. Five rival drivers have lined up outside the depot. Sultaj Star is already revving. Your old Himalayan Roadways bus has one last race in it.'],
  objective:['Cross the chequered line first. Race 11 km to *Rampur* or 21 km to *Shimla*.','Tuck in behind a rival to build speed. Pull out before you touch its bumper or you’ll give it a push.'],
  guide:[controls,'Brake on the straight. Ease off as you turn, then accelerate as the road opens out. If the tyres squeal, ease off the throttle. Hold [B] to look back.','[H] sounds the horn. Rivals ignore it. Repeated blasts cost reputation. At zero the police stop you.'],
  rules:['No stops, landslides or HP loss. Rubbing sides slows both buses. Expect less grip on mud and gravel.','A fall ends your race. [R] restarts the same grid. Choose *Race again* for a fresh draw.']
 },
 drive:{
  title:'Scenic Drive',action:'Start driving',
  story:['Your conductor hands you a flask of chai as the afternoon bus pulls out of Shimla.','The road winds past apple orchards, drops to the Sutlej and climbs again. By the time you reach Kalpa, the stars will be out.'],
  objective:['Bring the bus to *Kalpa* in one piece. There’s no deadline.','Start in Shimla for the whole trip, or pick a stretch of road below. Try Reckong Peo for a night drive.'],
  guide:[controls,horn,'You start in Scenic Chase. Press [C] twice for a wide, cinematic Valley View.'],
  rules:['HP shows bus health. At zero you break down. Repair at a checkpoint café before that happens.','A meal restores driver energy. Press [R] to retry a stretch.']
 },
 night:{
  title:'Scenic Drive',action:'Drive to Shimla',
  story:['It’s *4:45 AM* in Kalpa. Most of the town is asleep, the kettle is on and the first bus to Shimla is yours.',
   'Catch the sunrise by Karcham. After Rampur, follow the Sutlej through Luhri and Sunni, then climb the pine ridge into Shimla.'],
  objective:['Bring everyone to *Shimla* for lunch. You’ll pull into the stand at *12:15 PM*. The clock follows the road.',
   'Start in Kalpa for all seven legs. For a shorter run, try *Sunrise crossing* or *Lake lookout*.'],
  guide:[controls,horn,'Press [C] twice for Valley View. Headlights come on automatically.'],
  rules:['At markets, slow down, let traffic clear and pass the lorry on the right. Eat and repair at dhabas.',
   'Press [R] to retry a leg or [Esc] to jump to another stretch.']
 },
 race:{
  title:'Beat the Clock',action:'Deliver the apples',
  story:['The orchard truck broke down. You’ve got the last crates of apples on your bus and a missed call from the market.','The trader in Kalpa is waiting by the shutters. This is your last chance to get the fruit there today.'],
  objective:['Reach *each checkpoint* before its countdown hits zero. The first timer starts when you accelerate or brake.','Each stop gives you a new timer. Carry up to *'+carryMax+' seconds* forward. The smaller clock shows local time.'],
  guide:['You start in the driver’s seat. '+controls,passing,rocks,wash],
  rules:['A clean overtake adds *2 seconds*. A hit costs *3 seconds* and 5 or 10 health points (HP).','At a checkpoint, repairs take 10 seconds from the next leg and restore all HP. Zero HP ends the run.','Press [R] to retry the current leg.']
 },
 ride:{
  title:'Watch the Drive',action:'Take a seat',
  story:['It’s your day off. Someone else has the keys to the bus, and you’ve finally got that window seat.','The light changes along the route, from afternoon in Shimla to the first stars above Kalpa.'],
  objective:['Enjoy the ride. Choose where to join the bus below.','For the best river views, start at *River lookout*. For the full journey, start in *Shimla*.'],
  guide:['Press [C] to change cameras. Two presses from Scenic Chase give you the wide Valley View.','Press [J] for Pahaadi FM. Keep the music on with RJ announcements off, or load songs in My Music.'],
  rules:['The driver steers, brakes and continues through every checkpoint. You can pause with [Esc].','Click *Take control* or press [Enter] to drive from here. Use the arrows to drive and [H] to sound the horn.']
 },
 wars:{
  story:['Your family has run this bus for three generations. Today your regulars are lining up for Sultaj Star’s shiny new coach.','Star’s local backers play dirty. Watch for roadblocks and passengers paid to start a fight.'],
  objective:['Finish with *more reputation* than Star. Each rider adds *5 points*. Cash breaks a tie.','Arrive within '+preference+' second of Star and most riders choose the newer bus. The later you arrive, the fewer people wait.'],
  guide:[controls,'Press [H] once to sound the horn. Repeated calls are ignored. After the third blast in eight seconds, each extra blast costs 2 of 20 points. At zero, police stop you.','Enter the yellow lane on the left at *12 km/h or less* to board. Mud slows both buses.'],
  rules:['Press [P] or tap to board roadside riders. Look for bags. A planted rider costs *30 seconds*.','Each rider pays ₹100 at a stand or ₹150 roadside. A crash costs 10 HP and 5 reputation for each bus involved. Pay only for repairs.','Both buses lose 3 rep above these speeds in km/h. Landslides *35*, gravel *45*, ruts *55*, patches *65*. Above 45 on a slide, you tip over.']
 }
}
guides.rideBack={...guides.ride,action:'Ride to Shimla',
 story:['The first bus leaves *Kalpa at 4:45 AM*. You’ve got a window seat and a flask of tea for the descent.',
 'Watch the first light wash over Karcham, then follow the river through wildflowers and busy village markets.'],
 objective:['Ride all the way to *Shimla* at *12:15 PM* or choose a stretch below.',
 'Try *Sunrise crossing* for the river at dawn or *Twin falls* for a view over the cascade.']
}
guides.errands={
 title:'Morning Errands',action:'Start the run',
 story:['It’s *4:45 AM in Kalpa*. The first passenger is a grower with six crates of apples and a favour to ask. Can you get them to Sunni Bakery?',
 'By the time you leave town, the phone is ringing again. A vegetable seller needs a lift for his produce. There’s a school run in Jeori. And someone’s wedding flowers still haven’t left Luhri.'],
 objective:['Reach *Shimla* with an average of *3.70 stars* across five errands. Bring the vegetables to Karcham and the children to school in Rampur.',
 'Leave the apples in Sunni. Collect the bakery order there and take it to Shimla with the marigolds. Pickups and drop-offs happen automatically.'],
 guide:[controls,passing,'*On board* shows condition and time left. A + on the clock means you’re late. *Delivered* shows your stars. Follow the speed alert. Keep to *45 km/h* on gravel, ruts and speed breakers, *50* on patched tarmac.',rocks,wash],
 rules:['Hard braking, fast bends, rough roads and impacts cost stars. The school values comfort, the florist wants intact garlands and the vegetable seller cares most about time.',
 'Late deliveries still count. Meals and repairs use time. Optional jobs take *8 seconds* to load. Each one rated 4 stars or better adds *0.10* to your average, up to 5 stars.']
}
const headings=['Story','Objective','Guide','Rules']
const icons=[
 'M12 6Q6 2 2 5v14q4-3 10 1 6-4 10-1V5q-5-3-10 1v14',
 'M5 22V3m0 1c6-5 8 4 15 0v10c-7 4-9-5-15 0',
 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 11q10-4 20 0M12 22v-9m-2-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 'M4 5l2 2 3-4m3 2h9M4 12l2 2 3-4m3 2h9M4 19l2 2 3-4m3 2h9'
]
// A different stretch of the road on each mode’s story card.
function postcard(mode){
 const node=document.createElement('div')
 node.className='raceArt'
 node.setAttribute('aria-hidden','true')
 const dusk=mode==='grandPrix'||mode==='errands'||mode==='ride'||mode==='night'||mode==='rideBack',apples=mode==='race'
 const tree=(x,y,s)=>'<path transform="translate('+x+' '+y+') scale('+s+')" fill="#182345" d="M0 0l-14 25 8-4-14 21 10-3-15 24 21-6v15h8V57l21 6-15-24 10 3-14-21 8 4Z"/>'
 const light=dusk?'#fff4db':'#fff3cd'
 const scene=dusk?'<circle cx="409" cy="27" r="26" fill="#66689d"/>':
   '<path fill="#ffefee" d="M250 45l63-37 42 30-45-18-16 17-1-9Z"/>'
 const stars=Array.from({length:31},(_,i)=>'<circle fill="white" cx="'+(i*107%619)+'" cy="'+(i*43%60)+'" r="'+(i%4===0?1.8:1)+'"/>').join('')
 const orchard=Array.from({length:4},(_,i)=>{
  const x=58+i*58,y=65+(i%2)*16
  return '<g transform="translate('+x+' '+y+')"><path d="M0 0V60" stroke="#442e40" stroke-width="7"/><circle r="31" fill="#363960"/><circle cx="-14" cy="-9" r="27" fill="#49507a"/><path d="M-20-9h1M-7 10h1M9-13h1M16 8h1" stroke="#ff8674" stroke-width="9" stroke-linecap="round"/></g>'
 }).join('')
 const village=Array.from({length:16},(_,i)=>{
  const x=8+i*40,y=84+Math.sin(i*.6)*16
  return '<g transform="translate('+x+' '+y+')"><path fill="#27315b" d="M-17 0L0-13 17 0v23h-34Z"/><path stroke="#ffbd92" stroke-width="6" stroke-linecap="butt" d="M-10 8h5M2 8h5"/></g>'
 }).join('')
 node.innerHTML=`<svg viewBox="0 0 620 150" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="ridge" x2="0" y2="1"><stop stop-color="${dusk?'#2d3971':apples?'#d67882':'#7da4cd'}"/><stop offset="1" stop-color="${dusk?'#be8dba':apples?'#ffd4ac':'#ffdbc6'}"/></linearGradient></defs>
 <path fill="url(#ridge)" d="M0 0h620v150H0Z"/>${dusk?stars:''}
 <circle cx="397" cy="35" r="26" fill="${light}"/>${scene}
 <path fill="${dusk?'#454879':'#866b91'}" d="M0 14l117 56 78-27 27 14 91-49 78 51 48-21 94 24 87-57v145H0Z"/>
 <path fill="${dusk?'#a3a5d7':'#fff0e1'}" d="M255 39l58-31 46 30-39-15 3 9-16-12-31 23 4-11zM412 50l27-12 46 12-46-5-15 8 5-5z"/>
 <path fill="#414d7c" d="M0 41l148 19 131 36 89-30 66 5 186-43v122H0Z"/>
 ${dusk?village:''}<path fill="#212f54" d="M0 82q98-5 180 19t160-4q130 25 280-40v93H0Z"/>
 <path fill="${apples?'#c79498':dusk?'#84789a':'#93c8ea'}" d="M269 95q209 4 70 22t-26 33H153q-4-25 139-35t-23-20"/>
 ${apples?orchard:tree(123,59,.91)+tree(161,82,.7)+tree(43,13,2)+tree(90,45,1.45)}
 ${tree(534,44,1.25)+tree(595,6,2.12)+tree(494,68,.88)}
 <path fill="#141c36" d="M0 104Q160 106 223 150H0ZM620 101Q390 123 376 150H620Z"/>
 </svg>`
 return node
}
function panels(parent,mode){
 parent.replaceChildren()
 const guide=guides[mode]
 for(const [i,rows] of [guide.story,guide.objective,guide.guide,guide.rules].entries()){
  const panel=document.createElement('section')
  panel.innerHTML='<h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+headings[i]+'</h3>'
  for(const row of rows){
   const p=document.createElement('p')
   const line=touchDevice()?row.replace(controls,'Keep left. Slide your left thumb sideways to steer. Hold *Drive* or *Brake* with your right thumb.')
    .replace('Hold [B] to look back.','Hold *Rear view* to look back.')
    .replace('[R] restarts the same grid.','Restart from pause to keep your grid.')
    .replace('Press [B] to look behind.','Hold *Rear view* to look behind.').replace('[H] sounds the horn.','Tap *Horn* to ask civilian drivers for room.')
    .replace('Press [H] once to sound the horn','Tap *Horn* once').replace('Press [E] or tap a prompt','Tap a prompt').replace('Press [Esc] to pause','Tap pause at the top right').replace('Press [J]','Tap the radio').replace('Press [C] twice','Tap the camera twice')
    .replace('Press [C] to change cameras. Two presses','Tap the camera to switch views. Two taps')
    .replace('Press [R] to retry a leg or [Esc] to jump to another stretch.', 'Pause to retry a leg or jump to another stretch.')
    .replace(/Press .R. to retry/,'Pause to retry').replace('with [Esc]', 'at the top right')
    .replace(/Click .Take control.*/,'Tap *Take control* to drive from here. Drag left or right on the wheel and hold *Drive* to accelerate.')
    .replace(' or press [E] to drink',' to drink').replace('Press [P] or tap','Tap').replace(' or press [N]',''):row
   p.innerHTML=line.replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>').replace(/\*([^*]+)\*/g,'<strong>$1</strong>')
   panel.append(p)
  }
  if(i===0)panel.prepend(mode==='wars'?document.getElementById('raceArt'):postcard(mode))
  parent.append(panel)
 }
}
function countdown(n){return Math.floor(n/60)+':'+String(Math.ceil(n)%60).padStart(2,'0')}
export function raceDetails($,format){
 const {lead}=formats[format],w=entry(format)
 $('headStart').textContent='Reputation  ·  You '+w.initial+'  /  Star '+w.other
 $('rivalPlan').textContent='Star leaves Shimla '+lead+' m ahead. Your lead carries over. Meals and repairs cost time.'
}
export function briefings($,begin,departures){
 const d=$('brief')
 panels($('warPanels'),'wars')
 let active,night=false
 const saved=[0,0]
 const raceSettings=setupRace($)
 function describe(){
  if(active==='grandPrix'){raceSettings();return}
  if(active==='errands'){$('routeDetail').textContent='Kalpa to Shimla · 21 km · Five errands';return}
  const {km,towns,section}=night?homeward:outbound
  const s=Number($('start').value),i=section(s),left=km[i+1]-s
  saved[+night]=s
  $('routeDetail').textContent=active==='race'?'Next stop · '+towns[i+1]+' in '+countdown(allowance(s))+(s?'':'  /  '+legSeconds.reduce((a,b)=>a+b,0)/60+' min across 7 legs'):
   ((END-s)/1000).toFixed(2)+' km to '+towns[7]+'  ·  '+towns[i+1]+' in '+(left<1000?left+' m':(left/1000).toFixed(2)+' km')
 }
 $('start').onchange=describe
 function setDirection(back){
  night=back
  const key=active==='grandPrix'?'grandPrix':active==='errands'?'errands':night?(active==='ride'?'rideBack':'night'):active,guide=guides[key]
  $('directions').hidden=true
  $('choose').hidden=active==='errands'||active==='grandPrix'
  $('outward').setAttribute('aria-pressed',String(!night))
  $('returnTrip').setAttribute('aria-pressed',String(night))
  departures('start',night);$('start').value=saved[+night]
  $('gpConfig').hidden=active!=='grandPrix'
  d.classList.toggle('gpMenu',active==='grandPrix')
  $('briefTitle').textContent=guide.title
  panels($('aboutMode'),key)
  describe()
  $('beginMode').textContent=guide.action+'  →'
 }
 $('outward').onclick=()=>setDirection(false)
 $('returnTrip').onclick=()=>setDirection(true)
 for(const [id,key,back] of [['race','race',false],['drive','drive',false],['ride','ride',false],['driveBack','drive',true],['rideBack','ride',true],['errands','errands',true],['grandPrix','grandPrix',true]])$(id).onclick=()=>{
  active=key;setDirection(back)
  d.showModal();d.scrollTop=0
  $('beginMode').focus({preventScroll:true})
 }
 $('briefClose').onclick=()=>d.close()
 $('beginMode').onclick=()=>{d.close();begin(active==='ride',active==='errands'?0:undefined,active==='race',night,active==='errands',active==='grandPrix'?raceSettings():null)}
 for(const box of [d,$('dispatch'),$('info'),$('musicBox'),$('storyDisc')])box.addEventListener('click',e=>{
  if(e.target!==box)return
  const rect=box.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close()
 })
}

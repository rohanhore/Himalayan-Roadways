// Each story leads to the same route-specific briefing as its home button.
const stories={
 grandPrix:'At the Kalpa depot, five shiny coaches pull up beside your battered bus. Someone from Sultaj Star bets the old engine won’t make the first hairpin. Your conductor quietly tucks the wager behind the sun visor. He knows what’s under that bonnet.',
 drive:'Your first solo trip to Kalpa. Dad has given you his old bus, a flask of chai and one piece of advice. “At the bend above the Sutlej, look up.” He’s been driving this road for thirty years. Tonight you’ll find out why he still takes the late shift.',
 race:'The orchard truck has thrown a wheel. The last apples of the season are on your bus, the Kalpa trader is pulling down his shutters and your conductor has just told him, “Five minutes, bhaiya.” You’re still in Shimla.',
 wars:'For three generations, your family bus was the only alarm clock this valley needed. Now Sultaj Star has a gleaming new coach, friends in the local mafia and a plan to empty your seats. That fellow waving by the roadside? You saw him getting off their bus.',
 ride:'You’ve spent years driving this route. Today you have the window seat. The new driver swears there’s a stretch where the river runs uphill. You know exactly which bend he means. You’re going to let him tell the story anyway.',
 driveBack:'At 4:45 in Kalpa, the chaiwala is still asleep. He’s left a hot flask on your bonnet with a note. “Bring this back full of sunlight.” Down in the valley, the first kayaks are slipping onto the Sutlej. You’ve got a whole morning to work out how.',
 errands:'You said yes to six crates of apples. Somehow that became a vegetable run, a busload of schoolchildren and a wedding in Shimla. The bride’s marigolds are still in Luhri. Your conductor has stopped answering the phone.',
 rideBack:'Your cousin promised to wake you for the sunrise. He’s asleep before the first hairpin. You’ve got two cups of chai, the front seat and a perfect view of the valley waking up. Somewhere below, a paddler is racing the bus to Karcham.'
}
export function aboutGame($,radio){
 const info=$('info'),disc=$('storyDisc')
 let selected
 // Reuse the rendered landscapes from the loading sequence.
 const landscape=back=>document.querySelector(back?'.lastSky':'.firstSky')?.style.backgroundImage||'none'
 $('aboutVista').style.backgroundImage=landscape(true)
 const photos=postcards($)
 $('about').onclick=()=>{info.showModal();info.scrollTop=0;photos();radio.sync()}
 info.onclose=()=>radio.sync()
 $('close').onclick=()=>info.close()
 $('storyBack').onclick=()=>disc.close()
 $('storyTry').onclick=()=>{
  disc.close()
  info.close()
  selected.click()
 }
 for(const [i,source] of [...document.querySelectorAll('#routes .departure')].entries()){
  const section=document.createElement('section')
  const heading=document.createElement('h4')
  heading.textContent=source.querySelector('h2').textContent
  const ul=document.createElement('ul')
  section.append(heading,ul)
  $('storyList').append(section)
  for(const home of source.querySelectorAll('button')){
   const li=document.createElement('li'),link=home.cloneNode(true)
   const title=home.querySelector('span').textContent
   link.removeAttribute('id')
   li.append(link);ul.append(li)
   if(home.disabled)continue
   link.dataset.story=home.id
   link.setAttribute('aria-haspopup','dialog')
   link.setAttribute('aria-label',title+' · '+heading.textContent)
   link.onclick=()=>{
    selected=home
    $('storyDirection').textContent=heading.textContent
    $('storyName').textContent=title
    $('storyText').textContent=stories[home.id]
    $('storyVista').style.backgroundImage=landscape(i===1)
    $('storyBadge').replaceChildren(home.querySelector('svg').cloneNode(true))
    disc.showModal()
    disc.scrollTop=0
   }
  }
 }
}

// No image gets a URL until the player opens About. Only the selected
// comparison needs a second frame from the game.
function postcards($){
 const places=ASSETS.places,album=$('photoAlbum'),pair=$('photoPair')
 const views=Array.from(pair.querySelectorAll('.expandPhoto'))
 let current=0,expanded=null,firstTouch=null,swiped=false
 function zoom(view){
  expanded=view
  for(const [i,b] of views.entries()){
   const active=b===expanded
   b.parentElement.hidden=!!expanded&&!active
   b.setAttribute('aria-pressed',String(active))
   b.setAttribute('aria-label',active?'Show both views':i?'Enlarge game view':'Enlarge photograph')
  }
  pair.classList.toggle('expanded',!!expanded)
 }
 function show(index){
  current=(index+places.length)%places.length
  const p=places[current]
  const position=(current+1)+' / '+places.length
  $('albumCount').textContent=position
  $('placeHeading').textContent=p.title
  $('photoCaption').textContent=p.spot+' · '+p.title
  views[1].querySelector("span").textContent="Game · "+p.direction
  $('gameCaption').textContent=p.stop+' · '+p.distance.toFixed(2)+' km'
  $('placeStory').textContent=p.note
  $('placePhoto').alt=p.alt
  $('placeGame').alt=p.scene+' '+p.direction
  $('placePhoto').src=p.photo
  $('placeGame').src=p.game
  $('photographer').textContent='Photo by '+p.author
  $('photographer').href=p.source
  $('photographer').title=p.work+' · Wikimedia Commons'
  $('photoLicence').href=p.terms
  $('photoLicence').textContent=p.license
  for(const [i,btn] of Array.from($('photoSteps').children).entries())
   btn.setAttribute('aria-current',String(i===current))
  $('photoStatus').textContent=p.title+', '+position+'. '+p.direction+'. '+p.note
  if(!album.open)album.showModal()
  album.scrollTop=0
 }
 $('closeAlbum').onclick=()=>album.close()
 $('prevPlace').onclick=()=>show(current-1)
 $('nextPlace').onclick=()=>show(current+1)
 album.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1))
  }
 })
 album.oncancel=e=>{if(expanded){e.preventDefault();zoom(null)}}
 album.onclick=e=>{
  if(e.target!==album)return
  const r=album.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)album.close()
 }
 pair.onpointerdown=e=>{
  swiped=false
  firstTouch=e.isPrimary&&e.pointerType==='touch'?[e.clientX,e.clientY]:null
 }
 pair.onpointercancel=()=>{firstTouch=null}
 pair.onpointerup=e=>{
  if(!firstTouch||!e.isPrimary)return
  const dx=e.clientX-firstTouch[0],dy=e.clientY-firstTouch[1]
  firstTouch=null
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){
   swiped=true;show(current+(dx>0?-1:1))
  }
 }
 for(const b of views)b.onclick=e=>{
  if(swiped&&e.detail){swiped=false;return}
  zoom(expanded?null:b)
 }
 return ()=>{
  if($('postcards').childElementCount)return
  for(const [i,p] of places.entries()){
   const btn=document.createElement('button'),pic=new Image(),name=document.createElement('span')
   btn.setAttribute('aria-label','Compare '+p.title+' with the game')
   btn.setAttribute('aria-haspopup','dialog')
   pic.alt='';pic.draggable=false;pic.decoding='async';pic.src=p.photo
   name.textContent=p.title
   btn.append(pic,name)
   btn.onclick=()=>{zoom(null);show(i)}
   $('postcards').append(btn)
   const dot=document.createElement('button')
   dot.setAttribute('aria-label',p.title);dot.title=p.title
   dot.onclick=()=>show(i)
   $('photoSteps').append(dot)
  }
 }
}

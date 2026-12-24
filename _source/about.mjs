// Each story leads to the same route-specific briefing as its home button.
const stories={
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
 $('about').onclick=()=>{info.showModal();info.scrollTop=0;radio.sync()}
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

export function briefings($,begin){
 const d=$('brief')
 const modes={
  race:['Beat the Clock','The last stall at Kalpa market is holding its shutters open for your crates of apples. The truck that was meant to take them never showed up.',
   'Deliver the apples before closing. From Shimla you have 19 minutes across seven checkpoint deadlines. A later start gives you the remaining legs.',
   'Start in Road View. Use ↑ to accelerate, ↓ to brake and ← → to steer. Tap C to change the view. Brake early on loose rock.',
   'A clean pass earns 2 seconds. Each impact costs 3 seconds and 5 or 10 HP. Carry up to 5 seconds between legs. Repairs take 10 seconds.','Deliver the apples'],
  drive:['Scenic Drive','A free afternoon in Shimla, a thermos of chai and the road to Kalpa. Follow the orchards down to the Sutlej, then climb into the evening light.',
   'Reach Kalpa at your own pace. Stop for a local meal at the dhabas along the way.',
   'Start in Scenic Chase. Press C twice for a cinematic Valley View. Steer with ← → and control speed with ↑ ↓. Use H to ask for room.',
   'No deadline. Traffic, damage and driver fatigue still count. Brake to 45 km/h or less before landslides.','Start driving'],
  ride:['Watch the Drive','Your shift is over. Take a window seat on the afternoon bus and let the driver handle the hairpins all the way to Kalpa.',
   'Enjoy the ride, listen to Meera and watch the valley change from afternoon to night.',
   'Press C to change seats or J to tune Pahaadi FM. Valley View opens up the landscape.',
   'The driver steers, brakes and passes checkpoints automatically. Press Enter or a driving key to take over in Scenic Drive.','Take a seat']
 }
 let active
 for(const [key,[title,...rows]] of Object.entries(modes))$(key).onclick=()=>{
  active=key;$('briefTitle').textContent=title
  $('aboutMode').replaceChildren()
  for(const [i,name] of ['Story','Objective','Driving guide','Rules'].entries()){
   const head=document.createElement('h3'),copy=document.createElement('p')
   head.textContent=name;copy.textContent=rows[i];$('aboutMode').append(head,copy)
  }
  $('beginMode').textContent=rows[4]+'  →';d.showModal();d.scrollTop=0
  $('beginMode').focus({preventScroll:true})
 }
 $('briefClose').onclick=()=>d.close()
 $('beginMode').onclick=()=>{d.close();begin(active==='ride',undefined,active==='race')}
 for(const box of [d,$('dispatch'),$('info'),$('musicBox')])box.addEventListener('click',e=>{
  if(e.target!==box)return
  const rect=box.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close()
 })
}

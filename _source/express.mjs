import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {decal} from './mesh.mjs'

// Panoramic glass coach on the same chassis as the player's bus. Positive
// z is the rear, so the graphics on the two sides need opposite sweeps.
export function express({team,shell,b,soft,box,lens,lamp,brakeMat,indicators,art,banner}){
 const red=team?parseInt(team.paint.slice(1),16):0xe5253b,night=0x101c29,silver=0xe3edf2,trim=0x313e4a
 soft(1.81,0,2.5,2.85,9.2,red,.25)
 soft(2.54,0,2.508,1.64,9.2,night,.215)
 soft(3.34,0,2.39,.15,8.99,silver,.074)
 soft(.51,0,2.49,.27,9.08,night,.12)
 // A slim roof fairing with twin condenser fans and recessed vents.
 soft(3.46,.54,1.82,.23,3.73,0xc8d2dc,.11)
 for(let z of [-.26,1.28]){
  b.cylinder(0,3.582,z,.57,.025,.57,trim)
  for(let i=0;i<10;i++)box(0,3.605,z,.05,.015,1.09,night,i*Math.PI/10)
  b.cylinder(0,3.627,z,.14,.026,.14,0x9aa5b0)
 }
 for(let k=-1;k<=1;k+=2){
  box(.74*k,3.577,.54,.146,.019,3.25,trim)
  box(0,3.428,3.05*k,.87,.046,.72,trim)
  box(0,3.45,3.05*k,.78,.035,.65,0x85939d)
 }
 const window=art(1536,248,({g,w,h,rect,shape})=>{
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#0e2036');grad.addColorStop(.26,'#46728d')
  grad.addColorStop(.64,'#183853');grad.addColorStop(1,'#08131e')
  rect(0,0,w,h,grad)
  for(let j=0;j<22;j++){
   const x=j*75,y=82+52*Math.sin(j*.8)+22*Math.cos(j*3)
   shape('#0f243984',[x-28,168],[x,y],[x+70,159],[x+90,141],[x+96,248],[x-40,248])
   rect(x+11,162,58,86,'#09192499')
  }
  for(let x of [0,471,847,960,1424])shape('#d0eeff18',[x,0],[x+64,0],[x-52,248],[x-208,248])
  for(let j=1;j<7;j++)rect(w*j/7,0,8,h,'#0d1b29')
  rect(0,0,w,9,'#0c1724');rect(0,230,w,18,'#081523')
 })
 for(let d of [-1,1]){
  const angle=d*Math.PI/2
  decal(shell,window,8.77,1.43,1.26*d,2.526,0,angle)
  const wrap=art(1600,240,({g,w,h,rect,txt,shape})=>{
   const grad=g.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,team?.paint||'#f53041');grad.addColorStop(1,team?.dark||'#a00929')
   rect(0,0,w,h,grad)
   g.save()
   if(d>0){g.translate(w,0);g.scale(-1,1)}
   shape(team?.dark||'#71112c',[0,178],[908,177],[1600,0],[1600,240],[0,240])
   shape('#fff6de',[0,173],[792,170],[1430,0],[1596,0],[824,202],[0,199])
   shape(team?.trim||'#ffbe44',[0,210],[845,210],[1600,16],[1600,58],[901,222],[0,222])
   g.restore()
   if(team)txt(d>0?270:1330,162,170,team.number,team.trim,230)
   txt(d>0?900:700,125,121,team?.name.toUpperCase()||'SULTAJ STAR','#ffffff',730)
  })
  decal(shell,wrap,8.79,1.245,1.257*d,1.236,0,angle)
  box(1.26*d,1.867,0,.025,.034,8.79,silver)
  // Recessed wheel surrounds, flush luggage doors and glazed entry.
  for(let z of [-2.867,2.867]){
   b.cylinder(1.248*d,.53,z,.574,.04,.574,night,0,0,Math.PI/2)
   box(1.271*d,.74,z+.81,.032,.062,.18,0xffb122)
  }
  for(let z of [-2.1,-.7,.7,2.1])box(d*1.265,1.153,z,.012,.99,.014,0x961f32)
  for(let z of [-1.4,0,1.4])box(d*1.277,1.48,z,.03,.048,.205,trim)
  if(d<0){
   box(-1.268,1.933,-3.928,.04,2.56,.866,night)
   for(let z of [-4.13,-3.724])box(-1.291,1.936,z,.014,2.4,.36,0x234359)
  }
  for(let j=0;j<6;j++)box(d*1.27,.79+.077*j,3.896,.033,.038,.77,night)
  b.beam([d*1.18,3.06,-4.21],[d*1.485,3.06,-4.6],.082,.088,night)
  b.shape(new RoundedBoxGeometry(.192,.57,.23,2,.083),1.486*d,2.828,-4.62,1,1,1,red)
  box(d*1.49,2.807,-4.495,.145,.433,.016,trim)
 }
 const display=art(640,102,({rect,txt})=>{
  rect(0,0,640,102,'#080e19')
  txt(320,81,86,team?team.number+'   PAHAADI GP':'11   KALPA   EXPRESS','#ffbf49',596,'700 ')
  for(let y=0;y<102;y+=6)rect(0,y,640,1.5,'#12121b77')
  for(let x=0;x<640;x+=6)rect(x,0,1,102,'#12121b66')
 })
 const windshield=art(600,368,({g,w,h,shape,rect})=>{
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#6390ae');grad.addColorStop(.54,'#244862');grad.addColorStop(1,'#0a1521')
  rect(0,0,w,h,grad)
  shape('#c7f3ff23',[0,0],[353,0],[80,354],[0,340])
  shape('#e8fffc25',[460,0],[600,0],[600,212],[260,272])
  for(let i=0;i<2;i++){
   const x=127+337*i
   rect(x-52,248,104,120,'#0d1d29')
   g.beginPath();g.arc(x,204,34,0,7);g.fillStyle='#0d1d29';g.fill()
  }
 })
 box(0,2.32,-4.54,2.25,1.97,.16,night)
 decal(shell,windshield,2.21,1.49,0,2.166,-4.63,Math.PI)
 decal(shell,display,1.98,.311,0,3.105,-4.626,Math.PI)
 for(let j=0;j<4;j++)box(0,.697+.106*j,-4.591,1.365,.065,.058,night)
 box(0,1.196,-4.605,1.735,.058,.03,silver)
 // Black rear screen with the Star crest above a continuous red light bar.
 const rear=art(768,485,({g,w,h,rect,txt,shape})=>{
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#263e53');grad.addColorStop(1,'#060e19')
  rect(0,0,w,h,grad)
  shape('#a6e3ff17',[0,0],[360,0],[102,348],[0,376])
  shape('#9bd0f611',[407,0],[520,0],[202,411],[140,399])
  const pts=[]
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5-Math.PI/2,r=i%2?35:85
   pts.push([384+Math.cos(a)*r,222+Math.sin(a)*r])
  }
  if(team){
   txt(384,296,235,team.number,team.trim,410,'italic 700 ')
   for(const sign of [-1,1])for(let k=0;k<3;k++){
    const x=384+sign*(242+k*37)
    shape(k===2?team.trim:team.paint,[x-21,278],[x+12,146],[x+39,146],[x+6,278])
   }
  }else shape('#ffbf3b',...pts)
  txt(384,420,123,team?.name.toUpperCase()||'SULTAJ STAR','#fff',670)
 })
 decal(shell,rear,2.08,1.346,0,2.48,4.612)
 decal(shell,display,1.73,.271,0,2.995,4.628)
 box(0,1.68,4.6,2.29,.191,.045,night)
 lens(0,1.69,4.62,2.21,.064,brakeMat)
 lens(0,3.274,4.557,1.62,.059,brakeMat)
 for(let j=0;j<5;j++)box(0,1.035+j*.095,4.604,1.58,.05,.038,night)
 decal(shell,banner(team?'HP 25 GP '+team.number:'HP  25  X  1111','#ffcd48','#2c1b10'),.716,.163,0,.785,4.627)
 box(0,.52,4.562,2.12,.055,.071,silver)
 for(let d of [-1,1]){
  box(1.022*d,1.18,4.592,.277,.943,.073,night)
  lens(d*1.097,1.325,4.614,.063,.77,brakeMat)
  lens(d*.986,1.415,4.614,.037,.47,brakeMat)
  lens(d*1.009,1.028,4.629,.223,.08,indicators[d>0?1:0])
  lens(d*1.009,.843,4.627,.218,.05,brakeMat)
  box(.936*d,1.078,-4.582,.505,.264,.092,night)
  lens(.929*d,1.161,-4.62,.48,.06,lamp)
  lens(1.117*d,1.079,-4.616,.06,.184,lamp)
  lens(.887*d,1.047,-4.625,.245,.089,lamp)
  b.beam([d*.96,1.494,-4.65],[d*.065,1.738,-4.65],.026,.03,night)
 }
}

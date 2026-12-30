import * as T from 'three'
import {node,box,tube,mesh,ball,V,PI} from './kalpa-cast.mjs'
import {surface} from './mesh.mjs'
import {ease,clamp} from './drive.mjs'

// The driver's plate matches the one already painted on the rear of the coach.
const stroke=[[0,49],[18,5],[6,43],[24,4],[40,3],[49,13],[39,29],[14,41],[51,34],[67,23],[51,24],[53,38],[75,28],[81,39],[99,17],[113,35],[131,0],[121,38],[148,18],[141,36],[166,22],[149,27],[156,41],[176,28],[169,60],[160,61],[196,17],[189,35],[217,28],[53,51],[233,35]]
export function register(scene){
 const table=node(scene,2.81,0,-.737)
 for(let x of [-.61,.61])for(let z of [-.261,.261])box(table,x,.466,z,.085,.936,.082,0x473332)
 box(table,0,.943,0,1.44,.083,.681,0x643823,.018)
 box(table,0,.983,0,1.405,.02,.64,0xb0794c)
 box(table,0,.758,-.307,1.34,.308,.04,0x573228)
 for(const x of [-.43,0,.43])ball(table,x,.791,-.337,.026,.026,.026,0xc29450)
 const p=node(table,0,1.006,0)
 box(p,0,-.006,0,.72,.017,.451,0x362125,.006)
 const leaf=surface(1440,900,()=>{})
 const print=leaf.image.getContext('2d')
 const sheet=mesh(p,new T.PlaneGeometry(.70,.435),new T.MeshBasicMaterial({map:leaf}),0,.004,0)
 sheet.rotation.x=-PI/2
 const spine=node(p,-.36,.008,0)
 const cover=box(spine,.36,.006,0,.72,.012,.45,0x514037,.005)
 const title=surface(768,480,g=>{
  g.fillStyle='#522d25';g.fillRect(0,0,768,480);g.strokeStyle='#d7a451';g.lineWidth=4;g.strokeRect(22,22,724,436)
  g.fillStyle='#f9d792';g.textAlign='center';g.font='700 32px Title';g.fillText('H I M A L A Y A N   R O A D W A Y S',384,129)
  g.font='64px Display';g.fillText('Drivers’ Register',384,249,676);g.font='700 38px Title';g.fillText('KALPA     •     OCTOBER',384,345)
 })
 mesh(cover,new T.PlaneGeometry(.71,.44),new T.MeshBasicMaterial({map:title}),0,.0065,0).rotation.x=-PI/2
 const pen=node(table)
 tube(pen,0,.074,0,.007,.007,.135,0x182f48)
 tube(pen,0,.004,0,.006,.0008,.016,0xffc352)
 tube(pen,0,.13,0,.008,.008,.007,0xd6a951)
 pen.rotation.set(.48,0,-.38)
 tube(table,.508,1.068,-.124,.055,.044,.15,0x32575c)
 for(let k=0;k<4;k++)tube(table,.504+.014*k,1.168,-.125,.006,.006,.175,[0x142433,0xa95125,0x272036,0xc19343][k]).rotation.z=.35-k*.19
 const at=(i,t)=>stroke[Math.max(0,i)][t]
 let last=''
 function update(t,mode){
  const tuesday=mode==='tuesday'
  const open=ease(5.17,6.47,t),sign=ease(7.86,9.42,t)
  spine.rotation.z=3.086*open
  const k=sign*(stroke.length-1),i=Math.min(stroke.length-2,Math.floor(k)),f=k-i
  const pt=axis=>at(i,axis)*(1-f)+at(i+1,axis)*f
  const x=1103+pt(0),y=374+pt(1)
  if(last!==mode+sign){
   last=mode+sign
   const g=print
   g.fillStyle='#f5e9c9';g.fillRect(0,0,1440,900)
   g.fillStyle='#632f21';g.font='65px Display';g.fillText('Drivers’ Register',51,111)
   g.font='700 38px Title';g.fillText('KALPA    /    HIMALAYAN ROADWAYS',55,179)
   g.textAlign='right';g.fillText(tuesday?'TUESDAY   18 OCTOBER':'MONDAY   17 OCTOBER',1384,111);g.textAlign='left'
   g.fillStyle='#32454c';g.fillRect(40,224,1360,91)
   g.fillStyle='#f6ce77';g.fillRect(40,315,1360,159)
   const xs=[40,252,491,798,1058,1400]
   for(let x of xs)g.fillRect(x,227,1,87)
   g.fillStyle='#776e5b'
   for(let x of xs)g.fillRect(x,314,2,476)
   for(let y of [315,474,631,789])g.fillRect(40,y,1360,2)
   for(const [r,row] of [['DEPARTS','ROUTE','VEHICLE NO.','DRIVER','SIGNATURE'],['04:45','Shimla','HP 25 B 0707','Dev Negi',''],['05:20','Rampur','HP 25 A 1622','K. Rana',''],['06:10','Jeori','HP 25 C 2619','R. Bisht','']].entries()){
    g.fillStyle=r===0?'#fff7e0':r===1?'#302223':'#887d68'
    g.font=r===0?'700 36px Title':r===1?'700 54px Title':'700 41px Title'
    row.forEach((v,col)=>g.fillText(v,xs[col]+24,r?[0,415,570,725][r]:284,xs[col+1]-xs[col]-40))
   }
   g.fillStyle='#803b25';g.font='700 33px Title';g.fillText('SIGN BEFORE DEPARTURE',50,853)
   g.strokeStyle='#293655';g.lineWidth=5;g.lineJoin='round';g.lineCap='round';g.beginPath()
   if(mode==='loop'){
    g.save();g.strokeStyle='#34446366'
    for(const [sx,sy] of stroke)g.lineTo(1100+sx,381+sy)
    g.stroke();g.restore();g.beginPath()
    g.fillStyle='#803b25';g.fillText('CARBON COPY    /    0707',931,853)
   }
   if(sign>0){
    for(let j=0;j<=i;j++)g.lineTo(1103+at(j,0),374+at(j,1))
    g.lineTo(x,y);g.stroke()
   }
   leaf.needsUpdate=true
  }
  const write=ease(7.57,7.87,t)-ease(9.42,9.94,t)
  pen.visible=t>=7.57&&t<9.94
  pen.position.set(.7*(x/1440-.5),.018+(.24*(1-write)),.435*(y/900-.5))
  pen.position.y+=1
  return {point:pen.localToWorld(V(0,.057,0)),cover:spine.localToWorld(V(.62,.035,.115)),open}
 }
 return update
}


import * as T from 'three'
import {vehicle} from './vehicle.mjs'
import {at,route} from './drive.mjs'
import {actor,V} from './kalpa-cast.mjs'
import {bicycle} from './morning-life.mjs'
import {Batch,surface,decal} from './mesh.mjs'
import {glyph} from './news-art.mjs'
import {paint as colours} from './monday.mjs'
import {colour,routeState} from './news-case.mjs'

const u=s=>21000-s
function badge(name,text,stripe){
 return surface(512,300,(g,w,h)=>{
  g.fillStyle='#172d3b';g.fillRect(0,0,w,h)
  g.strokeStyle='#e7aa4b';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16)
  g.save();g.translate(169,21);g.scale(1.7,1.7);g.fillStyle='#ffd680'
  g.fill(new Path2D(glyph[name]),'evenodd');g.restore()
  g.fillStyle='#fff0c4';g.font='700 74px Title';g.textAlign='center';g.fillText(text,256,257,465);g.fillStyle="#"+colours[stripe].toString(16).padStart(6,"0");g.fillRect(14,265,484,21)
 })
}
export function newsWorld(scene){
 const root=new T.Group()
 scene.add(root)
 const truck=vehicle('lorry',2),school=vehicle('bus',3,false,false,true),star=vehicle('bus',1,false,true)
 root.add(truck.group,school.group,star.group)
 const lamp=new T.MeshBasicMaterial({color:0xfff29b,fog:false})
 const flare=surface(96,96,g=>{
  const h=g.createRadialGradient(48,48,0,48,48,48)
  for(const [p,c] of [[0,'#fffdf1'],[.18,'#fff8cae6'],[.44,'#ffdc7180'],[1,'#ffad3800']])h.addColorStop(p,c)
  g.fillStyle=h;g.fillRect(0,0,96,96)
 })
 const beams=new T.Group();star.group.add(beams)
 const panel=surface(512,80,g=>{
  g.fillStyle='#101320';g.fillRect(0,0,512,80)
  g.textAlign='center';g.fillStyle='#ffcc65';g.font='700 66px Title';g.fillText('SULTAJ STAR',256,62)
 })
 decal(star.group,panel,2.02,.318,0,3.103,-4.659,Math.PI)
 for(const x of [-.95,.95]){
  const o=new T.Mesh(new T.BoxGeometry(.53,.105,.06),lamp)
  o.position.set(x,1.15,-4.66);beams.add(o)
  const beam=new T.Sprite(new T.SpriteMaterial({map:flare,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  beam.position.set(x,1.16,-4.79);beam.scale.set(1.84,1.84,1);beams.add(beam)
 }
 const flag=decal(truck.group,null,2.13,1.26,0,2,4.02)
 const crest=decal(school.group,null,1.72,.99,0,1.57,4.71)
 const loads=new T.Group(),fruit=new Batch()
 for(let i=0;i<6;i++){
  const x=(i%2)*.87,z=.74*(i>>1)
  fruit.box(x,.18,z,.8,.36,.62,0xbd763c)
  for(const side of [-1,1])for(let y of [.09,.29])fruit.box(x,y,z+.31*side,.82,.074,.025,0xeab369)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)fruit.rock(x+a*.22,.381,z+b*.17,.115,.12,.105,(i+a+b)%2?0xca3824:0xf09423)
 }
 fruit.add(loads);root.add(loads)
 const van=vehicle('taxi',2)
 root.add(van.group)
 const blockage=new T.Group();root.add(blockage)
 const bar=new Batch()
 for(let d of [-1,1])bar.box(d,.47,0,.115,.97,.16,0x555566)
 for(let n=0;n<6;n++)bar.box((n-2.5)*.46,.78,0,.461,.34,.15,n%2?0xffefd5:0xcb3826)
 bar.add(blockage)
 const reason=decal(blockage,null,2.85,.53,0,1.32,-.08,Math.PI)
 const reg=decal(truck.group,null,1,.225,0,.826,4.045)
 const rider=new T.Group(),cycle=new T.Group();root.add(rider,cycle)
 let previous=null,placeBike,inspector
 const bay=new T.Group();root.add(bay)
 const paint=new Batch()
 for(let i=0;i<42;i++){
  const s=4242+i
  for(const d of [-4,.03,4])if(i%4<3)paint.quad(at(u(s),d,.065),at(u(s),d+.19,.065),at(u(s+1),d+.19,.065),at(u(s+1),d,.065),0xffe29b)
  if(i===0||i>=39)paint.quad(at(u(s),-4,.066),at(u(s),4,.066),at(u(s+1),4,.066),at(u(s+1),-4,.066),i>=39?0xfff4dc:0xffbe60)
 }
 paint.add(bay,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 return r=>{
  const j=r.news
  root.visible=!!j&&!j.race
  if(!j||j.race)return
  const ed=j.ed,st=routeState(ed,j.actions)
  if(previous!==ed.seed){
   previous=ed.seed
   function label(str,bg,fg){
    return surface(540,104,g=>{
     g.fillStyle=bg;g.fillRect(0,0,540,104);g.fillStyle=fg
     g.font='700 76px Title';g.textAlign='center';g.fillText(str,270,79,513)
    })
   }
   for(const [plate,map] of [[flag,badge(ed.mark,ed.cargo.toUpperCase(),ed.stripe)],[crest,badge(ed.gate,ed.route,ed.schoolStripe)],[reg,label('HP 25 A '+ed.plate,'#ffce44','#191d26')],[reason,label(['SEARCH IN PROGRESS','MARKET DETOUR','TOW TRUCK ACCESS'][ed.cause],'#a53017','#ffffff')]]){
    plate.material.map?.dispose();plate.material.map=map;plate.material.needsUpdate=true
   }
   for(const group of [rider,cycle]){group.traverse(o=>o.geometry?.dispose());group.clear()}
   placeBike=bicycle(cycle,2,null,0x536e7b,null,true)
   inspector=actor(rider,2,{bag:parseInt(colour[ed.colour].slice(1),16),coat:colours[ed.coat],helmet:colours[ed.helmet]})
   inspector.root.position.set(...at(u(ed.bike),4.03))
   inspector.root.rotation.y=-route(u(ed.bike)).a-2.78
  }
  const near=(s,before=235)=>s-r.s<before&&s-r.s> -24
  const wait=ed.bike-(j.book.memory&1?75:0)
  cycle.visible=near(ed.bike)
  if(cycle.visible)placeBike(0,0,{s:u(ed.bike+1.14),d:4.69})
  rider.visible=near(wait)&&!st.rider
  if(rider.visible){
   inspector.root.position.set(...at(u(wait),4.03))
   inspector.root.rotation.y=-route(u(wait)).a-2.78
   const t=r.elapsed
   const wave=.08*Math.sin(t*5)
   inspector.pose({t,nod:.05+.052*Math.cos(t*2),look:.16,lean:.035,reaches:[null,V(.54+wave,1.71,.148)]})
  }
  for(const [obj,s,d,turn] of [[truck,ed.truck,4.82,Math.PI],[school,ed.school,4.98,Math.PI],[star,ed.star,-4.86,0]]){
   obj.group.visible=near(s,obj===star?102:206)
   if(obj===truck&&ed.cause===2&&st.truck)obj.group.visible=false
   if(obj===star&&r.s>s+14)obj.group.visible=false
   if(obj.group.visible)obj.move(u(s),d,turn,true,false,0,0,true)
  }
  if(school.group.visible&&st.released&&!st.held){
   const progress=j.departed?Math.min(1,(r.elapsed-j.leftAt)/2):0
   school.move(u(ed.school+progress*12),4.98-progress*1.75,Math.PI,!j.departed,true,0,0,true)
   if(progress>=1)school.group.visible=false
  }
  if(truck.group.visible&&ed.cause===2){
   const drop=j.spilled?Math.min(1,(r.elapsed-j.spillAt)*3):0
   truck.group.rotation.z+=.098*drop
   truck.group.position.y-=.115*drop
  }
  const entry=u(ed.school-6.9)
  blockage.visible=near(ed.school)&&!st.released
  if(blockage.visible){
   blockage.position.set(...at(entry,4.21));blockage.rotation.y=-route(entry).a
  }
  van.group.visible=blockage.visible&&ed.cause===0
  if(van.group.visible)van.move(u(ed.school+9.8),4.78,Math.PI,true,false,0,0,true)
  beams.visible=!!j.flash
  loads.visible=(near(ed.truck)&&j.spilled&&!st.truck&&ed.cause!==2)
  if(loads.visible){
   const f=Math.min(1,(r.elapsed-j.spillAt+(j.spillTime||0))/.78)
   const s=u(ed.truck-4.2-3.62*f)
   loads.position.set(...at(s,4.75-.41*f,1.53*(1-f*f)+Math.sin(f*Math.PI)*.12));loads.rotation.y=-route(s).a+.17*f
  }
  // The consequence is visible in the same shot as the collapse.
  if(st.released&&!st.held&&!j.race&&r.s>4130){
   school.group.visible=true
   school.move(u(4301),2,Math.PI,true,false,0,0,true)
  }
  if(j.landslide&&st.signal){
   star.group.visible=true
   star.move(u(4343),-2.16,0,true,true,0,0,true)
  }
  bay.visible=!j.race&&r.s>3990&&j.book.morning>1

 }
}

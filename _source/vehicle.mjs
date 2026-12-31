import {express} from './express.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Batch,surface,decal,shadowTex} from './mesh.mjs'
import {at,route,size,clamp,curvature} from './drive.mjs'
const gold=0xf8a52c,chrome=0xabb5b7,glass=0x142c39,black=0x181e22,cream=0xffefd2;
const liveries=[0x0b7174,0xb43134,0x28588b,0xa72b32,0x1c624b];
let shadow;
function art(w,h,cb){
 return surface(w,h,(g,w,h)=>{
  function txt(x,y,sz,label,col='#fff6c6',max=w-10,font='italic 700 '){
   g.fillStyle=col;g.textAlign='center';g.font=font+sz+'px Title,sans-serif';g.fillText(label,x,y,max)
  }
  function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
  function shape(c,...p){g.fillStyle=c;g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
  cb({g,w,h,txt,rect,shape})
 })
}
function glassPane(w,h,count){
 return art(w,h,({g,rect,shape})=>{
  const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#43636b');grad.addColorStop(.5,'#1c3b47');grad.addColorStop(1,'#0a181b');rect(0,0,w,h,grad);
  for(let i=0;i<count;i++){
   let u=(i+.5)*w/count;
   rect(u-w/count*.34,h*.66,w/count*.61,h*.4,'#13262d');
   if(i%3!==0){g.beginPath();g.ellipse(u,h*.62,w/count*.18,h*.173,0,0,7);g.fillStyle='#12242a';g.fill()}
  }
  for(let j=0;j<count;j++){
   let x=w*j/count,t=w/count;
   shape('#97ced22a',[x,0],[x+t,0],[x+t*.34,h*.56],[x,h*.42]);
   for(let i=0;i<8;i++)shape('#22373575',[x+i*t/8,h*.56],[x+i*t/8+t/16,h*(.13+.29*Math.abs(Math.sin(i+j)))],[x+(i+1)*t/8,h*.56]);
  }
  rect(0,h*.42,w,h*.12,'#76939714');
 })
}
function face(color,truck=false){
 return art(768,410,({rect,txt,shape,g,w,h})=>{
  rect(0,0,w,h,color);
  rect(0,7,w,5,'#fcbb48');rect(0,17,w,3,'#fef3bf');rect(0,291,w,6,'#ffb83d');
  for(let i=0;i<9;i++){
   let x=(i+.5)*w/9;
   shape('#f29d29',[x-40,53],[x,28],[x+40,53],[x,78]);
   shape('#b83126',[x-21,53],[x,35],[x+21,53],[x,71]);
   g.beginPath();g.arc(x,53,6,0,7);g.fillStyle='#fff8bd';g.fill()
  }
  txt(w*.5,truck?208:184,truck?131:121,truck?'GOOD LUCK':'HIMALAYAN','#061f32');
  txt(w*.5-3,truck?204:180,truck?131:121,truck?'GOOD LUCK':'HIMALAYAN','#fff1c0');
  if(!truck){
   for(let sign of [-1,1])for(let k=0;k<3;k++)rect(384+sign*(225+9*k)-71,206+k*15,142,7,['#f8df81','#f5a830','#ff7547'][k]);
   txt(w*.5,254,64,'ROADWAYS','#ffbb36')
  }else txt(384,265,49,'INDIA  •  ROADLINES','#fbda71');
  rect(0,304,w,105,'#a42321');
  txt(154,384,86,'HORN');txt(601,384,86,'PLEASE');txt(360,387,89,'OK','#ffcc49');
  for(let a of [275,449])shape('#f7c438',[a-12,354],[a,338],[a+12,354],[a,370])
 })
}
function banner(word,base='#282728',color='#ffdc8e'){
 return art(600,90,({rect,txt})=>{rect(0,0,600,90,base);txt(300,71,74,word,color,568,'700 ')})
}
export function vehicle(type,id=0,hero=false,star=false,school=false,team=null){
 const group=new T.Group(),b=new Batch(),[w,l]=size[type],half=w/2,end=l/2,bus=type==='bus',truck=type==='lorry',big=truck||bus;
 let destination,shimla,kalpa,rampur
 const wheels=[],shell=new T.Group();group.add(shell);
 const body=school?0xffb317:hero?0x086564:bus?liveries[id%5]:truck?0xaf3f23:type==='taxi'?0xfff0ce:[0xc53f2c,0x23839a,0x9fa8b0,0xf6e4cf,0x485061][id%5];
 const paint='#'+body.toString(16).padStart(6,'0');
 const box=(...a)=>b.box(...a);
 function soft(y,z,w,h,l,color,r=.09){
  b.shape(new RoundedBoxGeometry(w,h,l,1,r),0,y,z,1,1,1,color)
 }
 let brakeMat=new T.MeshBasicMaterial({color:0xb11414}),flash=new T.MeshBasicMaterial({color:0xe88515});
 function lens(x,y,z,wd,ht,material){
  let m=new T.Mesh(new T.BoxGeometry(wd,ht,.06),material);m.position.set(x,y,z);shell.add(m)
  return m
 }
 const lamp=new T.MeshBasicMaterial({color:0xfff4ce}),frontLamps=[]
 lamp.defines={LIGHT_SOURCE:1}
 brakeMat.defines={LIGHT_SOURCE:1}
 
 const indicators=star?[flash,flash.clone()]:null
 if(star){
  for(const indicator of indicators)indicator.defines={LIGHT_SOURCE:1}
  express({team,shell,b,soft,box,lens,lamp,brakeMat,indicators,art,banner})
 }else if(bus){
  const sideTex=glassPane(1024,150,9)

  soft(1.81,0,w,2.79,l,body,.16);soft(2.48,0,w+.012,1.5,l-.006,cream,.12);
  soft(3.26,0,w-.09,.19,l-.08,body,.085);
  box(0,.58,0,w+.014,.27,l-.06,0x222729);
  for(let d of [-1,1]){
   const x=d*half;
   for(let [y,h,col] of [[.84,.066,cream],[.93,.08,gold],[1.06,.145,0xc13527],[1.67,.08,cream],[1.78,.068,gold],[3.07,.062,0xcd3529]])box(x,y,0,.036,h,l-.17,col);
   box(x,2.455,0,.047,1.11,l-.14,black);
   decal(shell,sideTex,8.88,1.01,x+d*.029,2.458,0,d*Math.PI/2);
   for(let j=0;j<=9;j++){
    box(x+d*.043,2.45,-4.42+j*.982,.055,1.12,.063,j===1?cream:0x162227);
    if(j<9)box(x+d*.037,2.976,-3.93+j*.98,.052,.07,.87,chrome)
   }
   for(let y of [2.04,2.18,2.32])box(x+d*.065,y,.85,.043,.032,7.24,chrome);
   for(let j=-3;j<=3;j++){box(x+d*.032,1.38,j,.024,.41,.017,0x124c49);box(x+d*.056,1.51,j+.48,.036,.041,.17,chrome)}
   if(school)for(const y of [1,1.74])box(x+d*.041,y,0,.052,.086,8.68,0x1c2734)
   let insignia=art(1024,142,({rect,txt,shape})=>{
    rect(0,0,1024,142,paint);for(let k=0;k<4;k++)for(let a of [-1,1]){
     let s=512+a*(303+58*k);shape(k%2?'#fde068':'#f9633a',[s-26,29],[s+16,29],[s+38,111],[s,111])
    }
    txt(512,110,95,school?'HILL VALLEY SCHOOL':'HIMALAYAN ROADWAYS',school?'#182032':'#fff6dc',530)
   });
   decal(shell,insignia,4.5,.51,x+d*.062,1.39,0,d*Math.PI/2);
   for(let k=0;k<2;k++)box(d*1.07,3.48+k*.14,0,.057,.057,7.2,chrome);
   for(let j=-3;j<=3;j++)box(d*1.07,3.49,j,.05,.33,.049,chrome);
   box(d*1.38,2.68,-4.34,.35,.056,.06,ironColor());box(d*1.54,2.48,-4.36,.182,.38,.115,black);
   for(let z of [-3.54,3.54])box(0,3.61,z,2.16,.047,.05,chrome);
   box(d*1.06,2.38,end+.008,.077,1.086,.048,black)
  }
  if(!school)for(let [x,y,z,width,h,len,c] of [[-.35,3.65,-.48,1.15,.56,1.82,0x293d4a],[.47,3.63,1.51,.73,.51,1.68,0xb75727],[-.49,3.61,1.48,1.07,.48,1.41,0x71664d],[.62,3.58,-1.36,.63,.39,1.84,0x726d3c]]){
   b.shape(new RoundedBoxGeometry(width,h,len,1,.1),x,y,z,1,1,1,c);
   for(let k of [-1,1])box(x,y,z+k*len*.28,width+.013,h+.014,.052,0x352a24)
  }
  box(0,2.39,end+.018,2.19,1.03,.035,black);
  decal(shell,glassPane(560,224,4),2.074,.932,0,2.39,end+.04);
  for(let y of [2.01,2.14,2.27])box(0,y,end+.062,2.16,.032,.03,0xb7a794);
  kalpa=banner(school?'SCHOOL    BUS':hero?'K A L P A   •   07':'LOCAL   EXPRESS')
  if(hero)rampur=banner('R A M P U R','#161d39','#ffe6a1')
  if(hero)shimla=banner('S H I M L A  •  08','#161d39','#ffe6a1')
  destination=decal(shell,kalpa,2.015,.275,0,3.043,end+.019)
  if(hero)destination.material.defines={LIGHT_SOURCE:1}
  decal(shell,face(paint),1.97,1.035,0,1.302,end+.042);
  for(let x of [-1.18,-.88])box(x,2.135,end+.128,.037,2.85,.048,chrome);
  for(let j=0;j<10;j++)box(-1.03,1+j*.268,end+.113,.328,.037,.045,chrome);
  box(0,2.35,-end-.018,2.26,1.14,.037,black);
  decal(shell,glassPane(560,224,2),2.175,1.033,0,2.35,-end-.042,Math.PI);
  decal(shell,banner(school?'SCHOOL    BUS':hero?'HIMALAYAN  ROADWAYS':'PAHADI   LOCAL'),2.06,.26,0,3.062,-end-.02,Math.PI);
  for(let i=0;i<23;i++)box(i*.09-.99,2.7+.18*Math.cos(i*Math.PI/5.5),-end-.06,.075,.087,.052,i%3?gold:0xe8451c);
  box(0,2.35,-end-.069,.055,1.06,.065,cream);
  box(0,1.164,-end-.04,1.37,.64,.045,black);
  for(let k=0;k<5;k++)box(0,.913+k*.12,-end-.068,1.36,.044,.03,chrome)
 }else if(truck){
  soft(1.53,-2.66,w,2.21,2.43,body);
  box(0,1.84,1.03,w,2.35,5.53,0x79522c);
  box(0,3.1,1.03,w+.06,.42,5.55,0x425957);
  for(let d of [-1,1]){
   box(d*half,1.86,-2.71,.05,.73,1.69,glass);
   for(let j=0;j<7;j++)box(d*half,1.86,-1.32+j*.811,.07,2.31,.074,gold)
  }
  for(let i=0;i<8;i++)box(0,1.02+i*.26,end-.05,w,.19,.05,0xa64725);
  decal(shell,face('#296563',true),2.22,1.4,0,2.08,end+.022);
  box(0,1.89,-end-.026,2.2,.99,.08,glass);
  decal(shell,banner('ALL  INDIA','#19405c'),2.25,.29,0,2.501,-end-.062,Math.PI);
  box(0,.97,-end-.052,1.16,.61,.025,black)
 }else{
  let taxi=type==='taxi';
  soft(.69,0,w,.857,l,body,.18);
  soft(1.236,.13,w-.19,taxi?.926:.774,taxi?3.24:2.62,0x203b46,.22);
  soft(taxi?1.691:1.584,.19,w-.226,.137,taxi?2.98:2.32,body,.067);
  for(let d of [-1,1]){
   box(d*(half-.096),1.36,.1,.068,.57,.118,black);
   box(d*(half+.01),1.24,-.998,.21,.118,.165,body);
   if(taxi){box(d*half,.82,0,.02,.121,l-.39,0xefab23);box(d*.59,1.84,.18,.046,.06,2.4,black)}
  }
  if(taxi){for(let j=-1;j<2;j++)box(0,1.789,j+.18,1.3,.094,.076,black);box(0,1.9,.15,.52,.183,.275,0xf6b82b);decal(shell,banner('T A X I','#f7b522','#171e22'),.5,.167,0,1.92,.294)}
  box(0,.6,-end-.016,.76,.229,.04,black)
 }
 let lampY=big?.949:.81;
 if(!star)for(let d of [-1,1]){
  let x=d*(half-(big?.174:.28));
  box(x,lampY,end+.027,big?.24:.42,big?.57:.199,.067,black);
  lens(x,lampY-.032,end+.054,big?.19:.373,big?.19:.12,brakeMat);
  lens(x,lampY+(big?.174:.056),end+.06,big?.177:.32,big?.091:.049,d<0?flash:new T.MeshBasicMaterial({color:gold}));
  frontLamps.push(lens(x,lampY,-end-.05,big?.39:.44,.175,lamp))
  box(0,big?.482:.38,d*(end+.01),w*.984,.166,.12,0x36383b);
  if(big)box(0,.586,d*(end+.044),w,.057,.082,chrome)
 }
 if(hero){
  decal(shell,banner('HP  25  B  0707','#f9bc29','#291f16'),.81,.162,0,.686,end+.089);
  for(let i=0;i<11;i++)box(-1.12+i*.224,3.217,end-.014,.099,.052,.07,i%2?gold:0xffe077)
 }else if(!star)box(0,big?.746:.578,end+.064,.525,.137,.033,0xf2b026);
 const radius=big?.49:.327;
 for(let d of [-1,1])for(let front of [-1,1]){
  let z=front*(big?(truck?2.31:2.867):l*.322);
  const wheel=new Batch(),cx=d*(half-.112)
  wheel.cylinder(0,0,0,radius,.348,radius,0x131919,0,0,Math.PI/2);
  wheel.cylinder(d*.161,0,0,radius*.79,.033,radius*.79,0x252722,0,0,Math.PI/2);
  wheel.cylinder(d*.181,0,0,radius*.653,.041,radius*.653,0xa9a99a,0,0,Math.PI/2);
  wheel.cylinder(d*.205,0,0,radius*.39,.056,radius*.39,0x353636,0,0,Math.PI/2);
  if(hero||star)for(let j=0;j<8;j++){
    wheel.cylinder(d*.211,radius*.518*Math.sin(j*.7854),radius*.518*Math.cos(j*.7854),.046,.033,.046,0x1f2421,0,0,Math.PI/2)
    wheel.cylinder(d*.243,radius*.252*Math.sin(j*.7854),radius*.252*Math.cos(j*.7854),.021,.03,.021,chrome,0,0,Math.PI/2)
  }
  let m=wheel.add(group);m.position.set(cx,radius,z);wheels.push(m)
 }
 if(hero){
  for(let j=-4;j<=4;j++){
   b.beam([-1.04,3.535,j*.73-.46],[0,4.003,j*.73],.026,.029,0x5c4935);
   b.beam([0,4.003,j*.73],[1.04,3.535,j*.73+.46],.026,.029,0x5c4935);
  }
  for(let k of [-1,1]){
   box(k*.977,.294,end-.951,.44,.424,.06,black);
   box(k*1.18,1.677,end+.025,.094,.046,.093,0xf6c360)
  }
  for(let j=0;j<8;j++)box(.637+.078*j,1.92,end+.077,.054,.097,.024,j%2?gold:cream)
 }
 const enamel=new T.MeshPhongMaterial({vertexColors:true,specular:0x554c38,shininess:31});
 const painted=b.add(shell,enamel);painted.receiveShadow=true;

 shadow??=shadowTex();
 let foot=decal(group,shadow,w*1.51,l*1.21,0,.085,0);foot.rotation.x=-Math.PI/2;foot.material.alphaTest=.02;foot.material.depthWrite=false;
 let contact=decal(group,shadow,w*1.56,l*1.14,.36,.065,.26);contact.rotation.x=-Math.PI/2;contact.material.alphaTest=.01;contact.material.opacity=.53;contact.material.depthWrite=false;
 return {group,move(s,d,turn=0,brake=false,signal=false,roll=0,pitch=0,night=false,reply=false,steeringAngle=null,short=false){
  if(!star&&!hero){
   lamp.color.set(reply?0xffffff:0xfff4ce)
   for(const light of frontLamps)light.scale.set(reply?1.22:1,reply?1.88:1,1)
  }
  if(hero)destination.material.map=short?rampur:night?shimla:kalpa
  let road=route(s);
  // Project each contact onto the local road, including reverse-facing vehicles.
  const st=Math.sin(turn),ct=Math.cos(turn),bend=curvature(s)
  const pts=wheels.map(m=>{
    let {x,z}=m.position,lateral=d+ct*x-st*z,forward=-st*x-ct*z
    return route(s+forward/clamp(1-lateral*bend,.86,1.14)).h
  })
  const grade=Math.atan((pts[0]+pts[2]-pts[1]-pts[3])*.5/(wheels[1].position.z-wheels[0].position.z))
  const bank=Math.atan((pts[2]+pts[3]-pts[0]-pts[1])*.5/(wheels[2].position.x-wheels[0].position.x))
  const base=pts.reduce((a,b)=>a+b,0)/4
  group.position.set(...at(s,d,base-road.h+.012));group.rotation.set(grade,-road.a-turn,bank,'YXZ')
  for(let i=0;i<wheels.length;i++){
    let m=wheels[i];m.rotation.x=-s/radius*Math.sign(ct)
    m.position.y=radius+(pts[i]-base+Math.sin(grade)*m.position.z)/Math.cos(grade)-Math.sin(bank)*m.position.x-.009
    if(m.position.z<0){
     if(steeringAngle==null){
      m.rotation.order='XYZ'
      m.rotation.y=-st*1.23-bend*(big?4:2)
     }else{
      // Steer the axle first, then spin the tyre around its local hub.
      // The inside front tyre follows a slightly smaller circle.
      const tangent=Math.tan(steeringAngle)
      m.rotation.order='YXZ'
      m.rotation.y=-Math.atan(tangent/(1-m.position.x*tangent/5.734))
     }
    }
  }
  shell.rotation.set(pitch,0,roll,'YXZ');shell.position.y=.013*Math.sin(s*.83)+.008*Math.sin(1.48*s)
  brakeMat.color.set(brake?0xff5038:s>(night?16400:15000)?0xed3422:0xa81213)
  if(star)indicators.forEach((m,i)=>m.color.set(signal===2*i-1?0xffc446:0x522228))
  else flash.color.set(signal?0xffe36d:0xbd5513)
 }}
}
function ironColor(){return 0x38434a}

import * as T from 'three'
import {morningStops,luhri} from './morning-places.mjs'
import {Batch,decal} from './mesh.mjs'
import {at,route,ease,lerp} from './drive.mjs'
import nightInfo from './overnight/route.json' with {type:'json'}
import * as regular from './road.mjs'
import {valleyRoad} from './morning-road.mjs'
const {PI,cos,sin,abs}=Math
const wood=0x58371f,ochre=0xe99421,iron=0x374142,cream=0xffedd0
const shops=[
 ['चाय','HOT CHAI'],['पहाड़ी ढाबा','PAHADI DHABA'],['सेब','FRESH APPLES'],['दवा','CHEMIST'],['परिवहन','BUS BOOKING'],['ऊन','HILL WOOLLENS'],['फल','FRUIT MART'],['मिठाई','SWEET HOUSE'],['टायर','TYRE REPAIR'],['भोजनालय','BHOJANALAYA'],['किराना','GENERAL STORE'],['चाय घर','TEA HOUSE'],['होटल','HOTEL SNOW VIEW'],['सेब मंडी','APPLE MARKET'],['बस अड्डा','BUS STAND'],['पेट्रोल','FUEL POINT'],['किन्नौर','KINNAUR HANDLOOM']]
export function places({night,lo,hi,turf,blocks,glass,bulbs,stone,flags,unit,sign,poster,pick,rnd,lamps,falls}){
 const {inns,town,bridge,tunnel,plazas,temples,bridges,caves,pairs,openSide,bends,km,hindi,towns,damU}=night?valleyRoad:regular
 const contains=s=>s>=lo&&s<hi
 const add=(s,d,y,a,b,c,col,ry=0,rx=0,rz=0,batch=blocks)=>batch.box(...at(s,d,y),a,b,c,col,ry-route(s).a,rx,rz)
 const beam=(s,d,h,t,e,g,w,c,b=blocks)=>b.beam(at(s,d,h),at(t,e,g),w,w,c)
 const people=passengers(blocks,rnd,pick)
 function house(s,side,id,levels){
  const d=10.15*side,yaw=-route(s).a
  const [x,y,z]=at(s,d,-.14)
  const local=(u,v,w)=>[x+cos(yaw)*u+sin(yaw)*w,y+v,z+cos(yaw)*w-sin(yaw)*u]
  function put(u,v,w,W,H,L,c,pitch=0,b=blocks){b.box(...local(u,v,w),W,H,L,c,yaw,pitch)}
  let high=levels*2.75+.42,roof=pick([0x28575b,0x42726b,0x912e20,0x903e32,0x387077,0x737974]),wall=pick([0xf4d9a9,0xd3b58a,0xf4dfc6,0xbfddc6,0xdeac6f,0xd0804c,0xf3c6b1]),trim=pick([0x6e4428,0x374842,0x664435])
  let beam=trim,dark=0x193338
  put(0,high*.5-1.5,0,6.93,high+3,7.5,wall)
  put(0,-1.58,0,7.05,3.56,7.53,0x766961)
  put(0,high-.22,0,7.19,.23,7.6,beam)
  let flat=levels>2&&rnd()<.62
  for(let k of [-1,1]){
   put(0,high+(flat?0:.51),k*2.04,7.98,.24,4.42,flat?0x71665b:roof,flat?0:k*.29)
   if(!flat)for(let i=-12;i<=12;i++)put(i*.306,high+.631,k*2.04,.044,.05,4.45,roof,k*.29)
   if(flat){put(k*3.4,high+.5,0,.21,1,7.8,wall);put(0,high+.5,k*3.73,7,.98,.19,wall)}
   for(let h=1.6;h<high;h+=2.75){
    for(let i of [-1,0,1]){
     put(2.15*i,h,k*3.78,1.17,1.48,.094,beam)
     put(2.15*i,h,k*3.85,.98,1.23,.064,dark,0,rnd()>(night?.943:.47)?glass:blocks)
     put(3.48*k,h,i*2.23,.13,1.41,1.35,dark,0,rnd()>(night?.943:.41)?glass:blocks)
     put(2.15*i,h,k*3.91,.097,1.33,.064,wall)
     put(3.56*k,h,i*2.23,.06,1.38,.09,wall)
     put(3.69*k,h+.74,i*2.23,.69,.095,1.61,roof)
    }
    put(0,h-.96,k*3.81,7.07,.113,.3,beam)
   }
  }
  if(flat)blocks.cylinder(...local(1,high+.99,1),.94,1.86,.94,0x21272c)
  else put(0,high+.18,0,6.95,1.1,3.21,beam)
  const awning=pick([0xa3321b,0x187273,0x994122,0x275676,0xc08121])
  put(-side*3.88,3.01,0,1.13,.21,7.65,beam)
  put(-side*3.87,2.81,0,1.73,.144,7.68,awning)
  for(let i=-10;i<=10;i++){
   if(levels>1)put(-side*4.62,3.58,i*.361,.062,1.07,.055,beam)
   put(-side*4.71,2.65,i*.362,.09,.29,.36,i%2?0xe3d098:awning)
  }
  if(levels>1)for(let h of [3.26,3.61,4.02])put(-side*4.63,h,0,.105,.079,7.55,beam)
  for(let i of [-1,1])put(-side*4.47,1.31,i*3.39,.12,2.85,.12,beam)
  put(-side*3.56,1.22,0,.17,2.22,1.43,beam)
  for(let i=-3;i<=3;i++)put(-side*4.01,.54,i*.49,.92,1.12,.41,i%2?0xaa6333:0xc47c39)
  put(-side*4.01,1.08,0,.93,.08,3.51,beam)
  if(id===2||id===6||id===13){
   for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)blocks.rock(...local(-side*(3.77+j*.2),1.23,i*.37),.15,.144,.15,pick([0xc33320,0xb54424,0x9cad39]))
   for(let j=0;j<3;j++)put(-side*4.13,.407+j*.61,2.5,.84,.56,1.04,0xb98036)
  }
  if(id===8)for(let j=0;j<4;j++)blocks.cylinder(...local(-side*4.43,.17+j*.28,2.53),.55,.267,.55,0x1f1e1c)
  const l=shops[id],bg=pick(['#982e1a','#185755','#1b4581','#922332','#5c3427'])
  poster(...l,bg,3.43,1.49,local(-side*1.64,2.51,night?-3.944:3.944),yaw+(night?PI:0))
  poster(...l,bg,3.71,1.59,local(-side*4.78,3.69,-.13),yaw-side*PI/2)
  if(!night||s<17150||id===0||id===4)put(-side*4.2,2.71,.56,.1,.09,1.69,0xffdc87,0,bulbs)
  if(rnd()<(night&&s>17500?.08:.85))people(s+rnd()*3-1.5,side*(4.95+rnd()*.42))
 }
 function temple(s,e){
  const d=e*9.94,h=s>20000?3:2
  for(let j=0;j<4;j++)add(s,d,.09+.17*j,9.31-j*.56,.24,10.61-j*.59,j%2?0xb29574:0xe8cfa7)
  let y=.74
  for(let j=0;j<h;j++){
   let w=6.04-j*1.39,ht=j?1.52:3.74
   add(s,d,y+ht*.5,w,ht,w,j?0x8f381f:0xc99360)
   for(let k of [-1,1]){
    for(let f of [-1,1])add(s+k*w*.498,d+w*.498*f,y+ht*.5,.23,ht,.23,wood)
    for(let f of [.19,.85])add(s,d,y+ht*f,w+.26,.195,w+.26,wood)
    if(j===0)for(let f of [-1,0,1]){
     add(s+f*1.76,d+k*w*.504,y+1.46,.12,2.86,1.23,wood)
     add(s+f*1.76,d+k*w*.521,y+1.47,.12,2.59,.96,0x241c1c,0,0,0,f?blocks:glass)
    }
   }
   y+=ht
   for(let a=0;a<9;a++){
    let b=(w+1.96)*(1-.064*a)
    add(s,d,y+.147*a,b,.2,b,a?0x333a3d:0x993925)
   }
   y+=1.25
  }
  for(let j=0;j<6;j++)add(s,d,y+j*.28,1.86-j*.298,.34,1.86-j*.298,j%2?ochre:0xdd7919)
  add(s,d,y+2.3,.07,2.37,.07,iron)
  flags.quad(at(s,d,y+2.25),at(s,d+1.77,y+2.64),at(s,d+1.72,y+2.87),at(s,d,y+3.42),0xf66319)
  for(let k of [-1,1]){
   add(s+5.22*k,e*5.01,2.77,.13,5.87,.13,0xb53c19)
   blocks.cylinder(...at(s+5.22*k,e*5.01,5.81),.29,.46,.29,ochre)
  }
  if(s===1480)sign(1470.78,-8.65,4.85,3.21,'मंदिर','MANDIR','#913315')
  else sign(s-6.7,e*6.91,2.61,3.49,s===14320?'तरांडा माता':'मंदिर',s===14320?'TARANDA MATA':'MANDIR','#913315')
  for(let j of [-4,2,4])people(s+j,5.3*e)
 }
 function pennants(s,height=9.75){
  for(let k of [-1,1])unit(s,4.98*k,height/2,.112,height+.14,.12,0x664736)
  for(let i=0;i<28;i++){
   let p=j=>at(s,-4.98+9.96*j/28,height-1.12*sin(j*PI/28))
   let a=p(i),b=p(i+.95);blocks.beam(a,b,.016,.022,0x363c30)
   let lower=p=>[p[0]+.11,p[1]-.473,p[2]-.123]
   flags.quad(lower(a),lower(b),b,a,[0xd6452a,0xe5bc49,0x177975,0xfaf3d3,0x3a73a6][i%5])
  }
 }
 function lamp(s,d,low=false){
  let k=Math.sign(d),h=low?5.9:9.78
  unit(s,d,h/2,.12,h,.12,iron)
  beam(s,d,h-.19,s,d-k*1.23,h+.19,.103,iron)
  add(s,d-k*1.26,h+.09,.68,.11,.34,0xffe8ad,0,0,0,bulbs)
  lamps.push({s,top:at(s,d-k*1.26,h+.03),pt:at(s,d-k*1.26,h-3.43),power:night?1.65:1.22})
 }
 if(night)for(const u of [20802,20724,20547,20347,20124,20097,20014,19918,19842,19775,19708,19618,19530,19307,19238,18935,18500,18390,18036,17960,17711])if(contains(u))lamp(u,5.05,true)
 // A long verandah facing the road, tiled roof, painted skirting and a school crossing.
 if(contains(876)){
  const yaw=-route(876).a,[x,y,z]=at(876,10.6,.15),red=0x934126,sky=0x317080
  const pt=(u,v,w)=>[x+cos(yaw)*u+sin(yaw)*w,y+v,z+cos(yaw)*w-sin(yaw)*u]
  const part=(u,v,w,a,b,c,col,roll=0)=>blocks.box(...pt(u,v,w),a,b,c,col,yaw,0,roll)
  part(0,2.3,0,6.1,8,33,0xffde98)
  part(-.7,-.61,0,7.84,1.74,33.5,0x897565)
  for(let v of [.23,3.16]){
   part(-3.73,v,0,2.06,.2,33.52,cream)
   part(-3.09,v+.45,0,.12,.82,33.08,sky)
   for(let i=-5;i<=5;i++){
    let door=i%3===0
    part(-3.13,v+(door?1.1:1.54),i*3,.17,door?2.25:1.42,1.54,wood)
    part(-3.2,v+(door?1.1:1.54),i*3,.074,door?2.08:1.24,1.34,door?0x305554:0x263a3c)
    part(-3.27,v+1.55,i*3,.054,1.28,.063,cream)
    part(-4.45,v+1.53,i*3+1.44,.24,3.06,.26,cream)
    part(-4.45,v+.49,i*3+1.44,.28,.97,.31,sky)
    if(v>2){
     part(-4.48,v+.43,i*3,.13,.71,3,0xeac98d)
     part(-4.51,v+.83,i*3,.2,.12,3,red)
    }
   }
  }
  for(let j of [-1,1]){
   part(-.67+j*2.26,6.82,0,4.81,.23,34.9,red,-.25*j)
   for(let n=-49;n<=49;n++)part(-.67+j*2.26,6.95,n*.352,4.84,.038,.053,0xc4613e,-.25*j)
   part(-.75,3.65,j*16.51,4.03,.28,.17,red)
   for(let h of [1.65,4.85])part(-.53,h,j*16.53,2.1,1.3,.1,sky)
  }
  part(-.67,6.51,0,4.43,.77,33.22,red)
  part(-4.9,6.14,0,.23,.34,34.8,cream)
  poster('राजकीय विद्यालय','GOVT. SCHOOL','#105366',6.52,2.04,pt(-4.99,5.81,0),yaw-PI/2)
  poster('विद्यालय','HILL SCHOOL','#105366',4.08,1.68,pt(-.8,3.34,night?-16.74:16.74),yaw+(night?PI:0))
  for(let i=0;i<9;i++)unit(852,3.47-.87*i,.018,.43,.019,3.15,0xf2ddab,0,Math.atan(route(852).grade))
  post(night?914:825,night?5.79:-5.79,'स्कूल क्षेत्र','SCHOOL   •   20','#915119')
  for(let i=0;i<10;i++)people(859+rnd()*27,5.04+rnd()*.45,undefined,0x76b8de,.76)
  for(let i=0;i<15;i++){
   let s=835+3.54*i
   add(s,-11.9,.54,.41,1.47,3.62,0xdebc8b)
   add(s,-11.9,1.32,.58,.151,3.68,red)
   add(s,-11.9,1.03,.53,2.12,.39,cream)
   if(i%3===0){
    add(s,-8.71,.49,.82,.12,2.75,wood)
    add(s,-9.05,.79,.11,.6,2.75,wood)
    for(let k of [1,-1])add(s+k,-8.71,.24,.51,.61,.14,iron)
    if(i===0||i===3)lamp(s,-6.1,true)
   }
  }
  for(let d of [5.65,-5.65])for(let s of [846,856]){
   unit(s,d,1.46,.08,2.96,.08,iron)
   blocks.cylinder(...at(s,d,2.97),.18,.33,.18,ochre)
  }
 }
 // Small hill shrine with a bronze bell and marigold garlands at the gate.
 if(!night&&contains(1480)){
  temple(1480,-1)
  for(let k of [-1,1])add(1471,-8.65+k*2,2.02,.27,4.56,.28,0xb34517)
  add(1471,-8.65,4.21,4.99,.44,.57,0xf19e27)
  add(1471,-8.65,3.6,.056,1.33,.056,iron)
  blocks.cylinder(...at(1471,-8.65,3.12),.156,.5,.39,0xb98135)
  blocks.cylinder(...at(1471,-8.65,2.87),.43,.09,.43,ochre)
  for(let i=0;i<=42;i++)blocks.rock(...at(1470.62,-10.8+i*.102,4.12-.41*abs(sin(i*PI/21))),.104,.14,.107,i%3?0xf78f1a:0xffd735)
  for(let s of [1478,1495])pennants(s,7.26)
 }
 if(!night&&contains(2575)){
  const yaw=-route(2575).a,[x,y,z]=at(2575,-27,-2.86)
  const pt=(u,w,v=0)=>[x+cos(yaw)*u-sin(yaw)*w,y+v,z-sin(yaw)*u-cos(yaw)*w]
  const ring=(t,f,v)=>pt(20*f*cos(t),33*f*sin(t),v)
  const put=(u,w,v,a,b,c,col)=>blocks.box(...pt(u,w,v),a,b,c,col,yaw)
  const field=r=>new T.Color(0x88964f).multiplyScalar(.84+.21*r)
  for(let j=0;j<80;j++){
   const a=j*PI/40,b=(j+1)*PI/40
   for(let i=0;i<10;i++){
    let r=i/10,t=(i+1)/10
    turf.quad(ring(a,r,0),ring(a,t,0),ring(b,t,0),ring(b,r,0),field(.42+.22*cos(j*.65)+rnd()*.41),a*2,r*3,b*2,t*3)
   }
   blocks.quad(ring(a,1,0),ring(a,1,-6),ring(b,1,-6),ring(b,1,0),0x776d56)
   blocks.beam(ring(a,.91,.044),ring(b,.91,.044),.138,.072,cream)
   if(j%2===0){
    blocks.beam(ring(a,.99,.03),ring(a,.99,1.19),.096,.097,0x29443b)
    const c=(j+2)*PI/40
    for(const h of [.37,1.1])blocks.beam(ring(a,.99,h),ring(c,.99,h),.048,.052,0x375545)
   }
  }
  put(0,0,.019,3.51,.041,22,0xd3ac6d)
  for(const e of [-1,1]){
   put(0,e*8.9,.06,3.35,.031,.107,cream)
   put(0,e*10,.06,2.76,.031,.085,cream)
   for(let k of [-1,0,1])put(k*.11,e*10,.433,.045,.79,.045,0xffeed0)
   put(0,e*10,.846,.34,.044,.045,0xfaf2d4)
   for(let k of [-1,1])put(k*1.26,e*9.81,.052,.08,.042,1.89,cream)
  }
  for(let [u,w,shirt] of [[-.34,9,0x215ca8],[1.45,-8,0x215ca8],[.3,12],[-.65,-14],[-13,-5],[8,18],[-8,-20],[11,-12],[13,2],[-8,14]]){
   people(2575,0,pt(u,w,.06),shirt||0xf3e9d3,1)
   if(shirt)blocks.beam(pt(u+.12,w,.98),pt(u+.52,w-.3,.12),.14,.08,0xe3bb72)
  }
  for(let j=0;j<4;j++){
   put(-16+j*.51,0,1.53-j*.445,.61,.48,21,j%2?0x879d9a:0xe6c498)
   for(let i=0;i<6;i++)people(2575,0,pt(-16+j*.51,8-i*3.15+rnd(),1.76-j*.445))
  }
  for(let i of [-1,1])put(-16.6,i*10,3,.16,6.1,.18,wood)
  put(-15.12,0,6.12,4.43,.26,22,0x9e3f28)
  for(let w of [-21,21])for(let u of [-14.68,14.68]){
   put(u,w,6,.21,12,.21,iron)
   put(u,w,12,2.08,1.07,.23,iron)
   for(let j=-2;j<=2;j++)for(let v of [11.78,12.21])put(u+j*.373,w-.11,v,.314,.32,.11,cream)
  }
  post(night?2600:2534,-5.51,'खेल मैदान','CRICKET GROUND','#1f5546')
 }
 for(let [c,r,side] of plazas){
  if(c+r+40<lo||c-r-40>=hi)continue
  let shrine=temples.some(([x])=>x===c)
  if(shrine&&contains(c))temple(c,side)
  for(let k of (side?[side]:[-1,1])){
   for(let n=-Math.floor((r-6)/13);n<=Math.floor((r-6)/13);n++){
    let s=c+n*13
    if(c===1480||c===876&&(k>0||n<1)||c===2575&&n===0)continue
    if(night&&[2575,5020,6350,8950,11110,17285,18350,14740,12280,15320,15660,15804,11930,8055,2060,6790].includes(c))continue
    if(!contains(s)||shrine&&abs(n)<2)continue
    if(night&&(c===9480&&abs(n)<3||c===5420||c===17623&&abs(n)<2||c===368&&abs(n)<2))continue
    if(c===75&&k===1&&s<83||(c===20960||c===20936)&&k<0&&s>20920||c===9978&&k>0&&n>=0&&n<=4||inns.some(x=>x&&x[0]===c)&&k<0&&n===0)continue
    let main=c===75||c===368||c===9978||c===(night?19120:18930)
    let id=c===6530||c===7690?pick([2,13,0]):(c===20960||c===20936)?pick([11,12,16]):c===(night?13166:12986)?pick([1,9,0,11]):c===10960?pick([8,8,1,15]):main?pick([0,1,3,4,5,6,7,8,10,11,12]):pick([0,1,2,6,9,10,11,12])
    if(main&&n===1)id=14
    if(c===75&&s<25)id=n%2?0:4
    if(rnd()>.19||n===1)house(s,k,id,main?pick([2,3,3,4]):pick([1,2,2,3]))
    else if(!night||s<17200)for(let j=0;j<3;j++)people(s+j*1.19,k*(5.26+rnd()*.94))
   }
  }
  if(c===1480||c===876||night&&[5020,6350,11110,2575,8950,17285,18350,14740,12280,15320,15660,15804,11930,8055,2060,6790].includes(c))continue
  let d=(side||1)*5.43
  for(let s=c-r;s<c+r;s+=28){
   if(!contains(s))continue
   if(!inns.some(x=>x&&Math.abs(x[0]-s)<8))lamp(s,-d*.92)
   unit(s,d,3.91,.158,8.02,.16,0x654c38)
   for(let h of [7.47,7.94]){
    unit(s,d,h,1.65,.1,.11,0x464442)
    if(s+28>=c+r)continue
    for(let f of [-1,1]){
     let a=at(s,d+f*.69,h+.081),b=at(s+28,d+f*.69,h+.081),old=a
     for(let j=1;j<=7;j++){
      let t=j/7,q=a.map((x,k)=>lerp(x,b[k],t)-(k===1?2.75*t*(1-t):0))
      blocks.beam(old,q,.031,.028,0x292923);old=q
     }
    }
   }
  }
 }
 // The turnout between the two rows of shops is reserved for the coach.
 for(const [dhaba,name,food,local,roof,bg] of inns.slice(1)){
  if(!contains(dhaba))continue
  const m=dhaba+2.4
  add(m,-11.2,.1,5.45,.26,11.1,0xb58e69)
  add(m,-13.16,1.6,.17,3.2,10.8,0xeab479)
  add(m,-10.98,3.32,5.78,.22,11.18,roof)
  add(m,-10.97,3.09,5.48,.24,10.98,0x533623)
  for(let j=-5;j<=5;j++){
   add(m+j,-8.08,2.9,.18,.44,1.02,j%2?roof:cream)
   add(m+j,-8.17,2.69,.12,.115,.11,0xffb343,0,0,0,bulbs)
  }
  for(let side of [-1,1]){
   add(m+side*5.3,-11.6,1.53,3.23,3.24,.18,0xd89558)
   for(let f of [0,1])add(m+side*(5.2-f*3.12),-8.56,1.56,.17,3.13,.18,wood)
   add(m+side*2.73,-11.6,2.83,.22,.095,2.34,0xffc76c,0,0,0,bulbs)
  }
  for(let h of [1.12,1.68,2.24]){
   add(m,-12.76,h,.59,.085,8.2,wood)
   for(let j=-7;j<=7;j++)blocks.cylinder(...at(m+j*.47,-12.6,h+.19),.23,.31,.23,pick([0xc47426,0xe7bd80,0x38857d,0x8f2a16]))
  }
  add(m+1.23,-9.57,.61,1.17,.98,6.44,0xb65127)
  add(m+1.23,-9.57,1.15,1.29,.12,6.6,cream)
  for(let j=0;j<7;j++)blocks.cylinder(...at(m+.7+j*.25,-9.29,1.32),.154,.2,.154,cream)
  for(let j of [2.88,3.75])blocks.cylinder(...at(m+j,-9.64,1.39),.63,.4,.63,0x9a9d93)
  poster(local,name.toUpperCase(),bg,6.34,2.34,at(m,-8.64,4.55),PI/2-route(m).a,'#ffeba8')
  sign(m-5.56,-10.7,2.21,3.14,local,food.toUpperCase(),bg)
  for(let j of [-1,1])add(m+j*3.31,-8.63,4.46,.13,2.54,.14,wood)
  if([6010,3010,3910,7676].includes(dhaba)){
   for(let j of [3.74,4.75]){
    add(m+j,-8.79,.49,.7,.53,.89,0xb87837)
    for(let n=0;n<12;n++)blocks.rock(...at(m+j+(n%4-1.5)*.194,-8.8+((n/4|0)-1)*.187,.84),.112,.103,.123,n%4?0xb32618:0x9fb436)
   }
  }
  if(dhaba>=15940)for(let i=0;i<17;i++)add(m-4.8+i*.6,-8.07,3.45+.27*((i-8)/8)**2,.04,.36,.44,[0xf5c127,0xb03224,0x224d89,0xffffff,0x277956][i%5])
  
  for(let j of [-1.9,1.9])add(m+j,-8.77,4.31,.13,2.43,.13,wood)
  people(m+2.3,-10.48,at(m+2.3,-10.48,.22),0x438674)
  people(m+1.1,-8.69,at(m+1.1,-8.69,.22),0xc36219)
  lamps.push({s:m,pt:at(m,-8.95,2.63),power:1.4})
 }
 for(let s of night?[60,360,2010,2581,3520,3540,3905,5020,6370,7670,8920,9888,13170,14303,14339,16125,17268,19158,20628,20658,20980]:[59,326,1851,2954,3939,3986,5980,7260,8154,9888,12958,14297,14336,14348,16730,18870,19802,20625,20661,20976])if(contains(s))pennants(s)
 for(let s of [12,10007,20974])if(contains(s)){
  let e=s===20974?-1:1
  unit(s,8.8*e,4.13,6.03,.24,19.65,0x246566)
  for(let k of [-1,1])for(let j of [-8,-3,2,8])unit(s+j,8.95*e+k*2.49,2.01,.21,4.25,.21,0x525b55)
  unit(s,11.21*e,2.14,.29,4.17,19.65,0xc28b3e)
  unit(s,10.22*e,.54,1.21,1.07,16.4,0x69513d)
  for(let j=0;j<(night&&s>19000?3:12);j++)people(s+rnd()*15-7.4,e*(5.23+rnd()*3.61))
  sign(s+(night?9.89:-9.89),8.91*e,3.44,4.39,'बस अड्डा',s===12?'SHIMLA':s===10007?'RAMPUR':'KALPA','#9f351c')
 }
 for(let [c,w,dir] of bridges)if(contains(c)){
  let n=w>100?12:8,color=w>100?0x9e4936:0x426769
  add(c,0,-.72,10.12,1.38,w+1,0x847c70,0,.005)
  if(night&&c===16540){
   // A white bowstring span. Twin ribs, cross-ties and hangers above a low rail.
   for(let e of [-1,1]){
    const rib=j=>[c+j*w/32,4.92*e,1.04+21.9*(1-(j/16)**2)]
    for(let i=-16;i<=16;i++){
     const [x,d,y]=rib(i)
     if(i<16){
      beam(...rib(i),...rib(i+1),.659,0xffe5bc)
      beam(x,d,.66,x+w/32,d,.66,.18,0x263d47)
      beam(x,d,1.26,x+w/32,d,1.26,.126,0x396477)
     }
     beam(x,d,.04,x,d,y,.12,0x385763)
     if(Math.abs(i)<12&&i%4===0&&e===1)beam(x,d,y,x,-d,y,.416,0xe8d1ab)
     if(i%2===0)unit(x,e*4.68,.34,.44,.72,2.12,0xe0d9bf)
     if(Math.abs(i)===16)unit(x,d,.22,1.04,1.89,2.4,0x686960)
    }
   }
   continue
  }
  if(night&&c===7150){luhri(c,w,unit,beam);continue}
  for(let j=0;j<=n;j++){
   let s=c-w/2+j*w/n
   for(let e of [-1,1]){
    let d=4.88*e
    add(s,d,5.21,.43,10.64,.41,color)
    if(j<n){
     let t=s+w/n
     for(let h of [.37,1.23,10.15])beam(s,d,h,t,d,h,h===1.23?.16:.43,color)
     beam(s,d,j%2?.31:10.14,t,d,j%2?10.14:.31,.373,color)
     beam(s,d,10.12,t,-d,10.12,.17,color)
    }
    if(j%2===0)add(s,e*4.67,1.495,.22,.13,.34,0xffd49d,0,0,0,bulbs)
   }
   beam(s,-5.03,10.19,s,5.03,10.19,.34,color)
   if(!(j%3))lamp(s,4.78,true)
  }
 }
 for(let j=1;j<km.length;j++){
  const i=night?7-j:j,s=km[i]+(night?1:-1)*(j===7?168:176)
  if(contains(s))post(s,night?5.36:-5.3,hindi[i],towns[i].toUpperCase()+'   ↑')
 }
 function post(s,d,h,en,col='#145646'){
  for(let k of [-1,1])unit(s,d+k,1.42,.085,3.02,.09,iron)
  sign(s+(night?.083:-.083),d,2.68,3.26,h,en,col)
 }
 if(night){
  morningStops({contains,unit,blocks,flags,falls,beam,sign,people,post})
  for(const [s,d,h,en,col] of [
   [20927,5.33,'शिमला','SHIMLA   ↑'],[20752,5.32,'मंदिर','KALPA TEMPLE','#a1392b'],
   [19364,5.3,'ढाबा','HOT THUKPA','#8b3143'],[18070,5.4,'रोपवे','VALLEY ROPEWAY'],
   [16693,5.3,'करछम','KARCHAM BRIDGE'],[15812,5.3,'नदी तट','KAYAK LANDING'],
   [14305,5.28,'झरना','TWIN FALLS'],[14414,5.3,'तरांडा माता','TARANDA MATA','#8d371f'],
   [13822,5.35,'शैल मार्ग','ROCK GALLERY'],[7330,5.31,'सतलुज','LUHRI BRIDGE'],
   [9610,5.4,'सेब मंडी','APPLE MARKET','#8b3143'],[8674,5.35,'सुरंग','TUNNEL   ↑','#8d371f'],
   [5544,-5.25,'झील दर्शन','LAKE LOOKOUT','#834031'],[3610,5.35,'मंदिर','CEDAR TEMPLE'],
   [422,5.4,'चाय','LUNCH & TEA','#953236'],[39,5.17,'शिमला','SHIMLA  •  STOP']
  ])if(contains(s))post(s,d,h,en,col)
  for(let c of bends)if(contains(c+108))post(c+108,5.33*openSide(c+108),'तीखा मोड़','HAIRPIN   •   60 M','#8d371f')
  // A fruit exchange, early tea and a lunch counter.
  const stalls=[[17623,1,'गरम चाय','FIRST CHAI',0x634592],[9480,1,'सेब मंडी','APPLE MARKET',0xae3941],[368,1,'चाय घर','LUNCH & TEA',0x255f68]]
  for(const [c,e,label,english,roof] of stalls)if(contains(c)){
   const market=c===9480,n=market?2:1
   for(let j=-n;j<=n;j++){
    const s=c+j*9.2,d=e*8.63
    unit(s,d,.09,5.71,.25,8.91,0x785c48)
    unit(s,d+2.33,1.56,.17,3.1,8.63,0x66432c)
    for(let u of [-3.97,3.97])for(let k of [-2.19,2.19])unit(s+u,d+k,1.69,.14,3.51,.14,wood)
    for(let b=-8;b<=8;b++)unit(s+b*.52,d-.22,3.38,6.06,.135,.537,b%2?roof:cream,0,0,.065)
    unit(s,d-1.66,.72,.94,.98,7.57,0xb07349)
    unit(s,d-1.66,1.239,1.14,.13,7.84,cream)
    for(let b=-3;b<=3;b++){
     const m=s+b*.99
     add(m,d-2.25,2.9,.17,.165,.17,b%2?0xffc97d:0xfff4bd,0,0,0,bulbs)
     if(market){
      for(let x of [-.41,.41])unit(m,d-1.66+x,1.399,.062,.19,.91,0x81442c)
      for(let a of [-1,0,1])for(let h of [-1,0,1])blocks.rock(...at(m+a*.258,d-1.66+h*.233,1.47+.08*rnd()),.135,.145,.136,b%3?0xc22824:0xb4c451)
     }else{
      blocks.cylinder(...at(m,d-1.71,1.505),b%2?.14:.22,.39,b%2?.14:.22,0xb4bdb0)
      blocks.cylinder(...at(m,d-1.71,1.723),.21,.05,.22,0xd7d2be)
     }
    }
    sign(s+4.3,d,2.39,3.3,label,english,market?'#88283f':'#144c61')
    people(s+1.9,d-.47,at(s+1.9,d-.47,.24),market?0x6585c8:0xc65c25)
    people(s-2.04,5.33)
    lamps.push({s,pt:at(s,6.87,2.75),power:1.53})
   }
  }
  if(contains(5420)){
   // Timber deck, stone parapet, benches and a row of brass telescopes.
   for(let i=-20;i<=20;i++)unit(5420+i*.66,-10,.16,9.4,.32,.64,i%2?0x9c6945:0x875739)
   for(let i=-5;i<=5;i++)unit(5420+i*2.6,-14.29,.89,.15,1.45,.15,wood)
   for(const h of [.75,1.468])beam(5407,-14.29,h,5433,-14.29,h,.15,wood)
   for(let j of [-9,0,9]){
    const m=5420+j
    unit(m,-8.24,.68,.86,.177,3.3,wood)
    for(const k of [-1,1])unit(m+k,-8.24,.46,.55,.54,.13,iron)
    blocks.cylinder(...at(m,-13,1),.09,1.49,.09,iron)
    blocks.cylinder(...at(m,-13,1.87),.129,1.36,.18,0xc09643,-route(m).a,0,1.46)
    people(m+1.69,-12.4,at(m+1.69,-12.4,.33))
   }
   pennants(5428,10.1)
   sign(5433,-10,2.33,4.02,'झील दर्शन','LAKE LOOKOUT','#5f3460')
   for(let d of [-11.54,-8.46])unit(5433,d,1.38,.16,2.52,.16,wood)
  }
 }else{
 for(let [s,d,h,en,color] of [[116,5.31,'कल्पा','KALPA   ↑'],[557,-5.52,'कुफरी','KUFRI   ↑'],[3827,-5.48,'मंदिर','MANDIR  •  150 M','#962a1a'],[6404,-5.34,'सेब मंडी','APPLE MARKET'],[7090,5.21,'हॉर्न दें','BLOW  HORN','#9b3328'],[9366,-5.5,'सतलुज','SUTLEJ  VALLEY'],[10397,-5.33,'रामपुर','RAMPUR  BRIDGE'],[10903,5.4,'टायर','TYRE  REPAIR','#822b19'],[12843,5.4,'ढाबा','DHABA   ↑','#932924'],[13631,5.33,'सुरंग','TUNNEL   ↑'],[14151,5.3,'मंदिर','TARANDA  MATA'],[14512,5.51,'धीरे चलें','ROAD WORKS','#9c2e19'],[16289,5.3,'सांगला','SANGLA   →'],[16612,-5.2,'कल्पा','KALPA  ↑'],[18680,-5.37,'रिकांग पिओ','RECKONG PEO'],[20996,5.2,'कल्पा','KALPA   •   STOP']])if(contains(s))post(s,d,h,en,color)
 for(let c of bends)if(contains(c-108))post(c-108,5.33*openSide(c-108),'तीखा मोड़','HAIRPIN   •   60 M','#8d371f')
 }
 for(let j=0;j<21;j++){
  let s=j*1000+248
  if(!contains(s))continue
  let d=openSide(s)*4.84
  unit(s,d,.4,.74,.92,.42,cream);unit(s,d,.965,.75,.252,.43,ochre)
  sign(s+(night?.217:-.217),d,.46,.71,night?'शिमला':'कल्पा',night?'SHIMLA  '+Math.round(s/1000):'KALPA  '+(21-j),'#ffefce','#292614')
 }
 // Spillway, inspection catwalk and service gates above the fast water.
 if(contains(16301)){
  const a=night?nightInfo.damX:-271.80,b=night?nightInfo.damY:46.44,z=-(night?nightInfo.damU:damU)+4
  blocks.box(a,b-8.71,z,106,23.62,9.85,0x766f63)
  blocks.box(a,b+3.75,z,106,1.47,8.13,0xada89b)
  for(let e of [-1,1]){
   blocks.box(a,b+5.68,z+e*3.84,106,.127,.17,iron)
   for(let j=-51;j<=51;j+=3)blocks.box(a+j,b+4.88,z+e*3.84,.12,1.7,.11,iron)
  }
  for(let i=-4;i<=4;i++){
   blocks.box(a+i*9,b-4.45,z+4.86,1.93,20.13,6.15,0xb8ac96)
   blocks.box(a+i*9,b+6.65,z,3.09,4.53,6.04,0xc8b79c)
   blocks.box(a+i*9,b+9.07,z,3.67,.54,6.44,0x345973)
   if(i!==4){
    blocks.box(a+i*9+4.5,b-4.7,z+5.08,7.11,14.26,.47,0x24505b)
    falls.quad([a+i*9+1,b-11,z+12],[a+i*9+8,b-11,z+12],[a+i*9+8,b+.57,z+5.66],[a+i*9+1,b+.57,z+5.66],0xffffff,0,0,3,2)
   }
  }
 }
 // Transmission towers above the reservoir
 const towers=night?[15832,16000,16342,16730,16937,17186]:[15912,16123,16342,16692,16937,17186]
 for(const c of towers)if(contains(c)){
  let d=-openSide(c)*7.9
  for(let e of [-1,1])for(let k of [-1,1]){
   beam(c+e*2,d+2*k,-6,c+.5*e,d+.5*k,31,.25,iron)
   for(let j=0;j<9;j++){
    let a=1.75-j*.145
    beam(c+e*a,d+a*k,j*3.4,c-e*(a-.145),d+(a-.145)*k,j*3.4+3.4,.11,iron)
    beam(c+e*a,d+a*k,j*3.4,c+e*(a-.145),d-(a-.145)*k,j*3.4+3.4,.11,iron)
   }
  }
  let next=towers[towers.indexOf(c)+1]
  for(let j of [20,24,28]){
   unit(c,d,j,11,.3,.29,iron)
   if(next)for(let side of [-1,1]){
    let x=at(c,d+side*5.2,j),y=at(next,-openSide(next)*7.9+side*5.2,j),prev=x
    for(let i=1;i<=16;i++){
     const q=i/16,here=x.map((v,k)=>lerp(v,y[k],q)-(k===1?35*q*(1-q):0))
     blocks.beam(prev,here,.064,.064,iron);prev=here
    }
   }
  }
 }
 if(!night)for(let i=14634;i<14955;i+=12)if(contains(i)){
  unit(i,-4.12,.11,.54,.18,.55,iron)
  for(let j=0;j<5;j++)unit(i,-4.12,.24+j*.136,.436-.067*j,.15,.44-.068*j,j%2?cream:0xf48119)
 }
}

export function passengers(blocks,rnd,pick){
 function people(s,d,base,shirt,scale,waving=false){
  const k=scale||.89+.16*rnd(),ya=waving?0:-route(s).a+rnd()*4.71
  const [x,y,z]=base||at(s,d,-.05)
  const pt=(u,v,w)=>[x+k*(cos(ya)*u+sin(ya)*w),y+k*v,z+k*(-sin(ya)*u+cos(ya)*w)]
  const skin=pick([0xa76340,0x964d2f,0xc58451,0x874330])
  const cloth=shirt||pick([0xcd5634,0xb1242d,0x216a82,0xefae30,0xa9487e,0x35937c,0xebd6ae,0x255277])
  const pants=pick([0x363235,0x263952,0x4a3823,0x41394d])
  const shape=(u,v,w,a,b,c,col)=>blocks.rock(...pt(u,v,w),a*k,b*k,c*k,col,ya)
  for(let e of [-1,1]){
   blocks.beam(pt(e*.103,.91,0),pt(e*.148,.09,e*.076),.139,.168,pants)
   blocks.box(...pt(e*.148,.07,.052+e*.076),.158,.113,.28,iron,ya)
   if(waving&&e===1)continue
   let f=.02+rnd()*.27
   blocks.beam(pt(e*.17,1.33,0),pt(e*.265,1.05,.05),.143,.145,cloth)
   blocks.beam(pt(e*.265,1.05,.05),pt(e*.21,.8+f,.09+f*.6),.112,.116,cloth)
   shape(e*.207,.78+f,.09+f*.6,.077,.109,.068,skin)
  }
  shape(0,1.12,0,.29,.486,.214,cloth)
  shape(0,1.56,0,.16,.213,.171,skin)
  const style=shirt?0:Math.floor(abs(s*12.83+d*5.19))%13
  const wrap=pick([0x841f2e,0x124f52,0x461d44,0xb96826,0x304260])
  const band=s>13700?0x14824d:pick([0x871c25,0x215c45,0xab2631])
  const fabric=(u,v,w,a,b,c,col,rz=0)=>blocks.box(...pt(u,v,w),a*k,b*k,c*k,col,ya,0,rz)
  const ring=(h,r,t,col,tilt=0)=>blocks.cylinder(...pt(0,h,0),r*k,t*k,r*k,col,ya,0,tilt)
  shape(0,1.665,-.031,.18,.148,.183,0x241a18)
  if(shirt){shape(0,1.74,-.008,.18,.085,.18,shirt);return}
  if(style===1||style===8){
   // Visitors in a pleated turban and a quilted jacket.
   const fabricColor=style===1?0xe77a19:0x204e90
   for(let f of [-1,1])ring(1.757+.024*f,.197,.122,fabricColor,.32*f)
   shape(0,1.862,-.033,.116,.067,.134,fabricColor)
   shape(0,1.449,.064,.142,.13,.13,0x36291f)
   fabric(0,1.14,.183,.043,.43,.026,cream)
  }else if(style===3||style===9){
   // A cotton wrap with a woven gold border under a warm shawl.
   for(let j=0;j<6;j++)ring(.21+.121*j,.30-.012*j,.132,0xf2efdb)
   ring(.224,.307,.028,0xc69a45)
   fabric(.08,.523,.259,.033,.735,.047,0xc19d54)
   fabric(-.133,1.13,.172,.151,.69,.072,wrap,-.16)
  }else if(style===5||style===10||style===12){
   for(let j=0;j<6;j++)ring(.24+.13*j,.332-.018*j,.144,wrap)
   for(let y of [.21,.267,.335])ring(y,.339-(y-.21)*.13,.025,ochre)
   shape(0,1.24,-.034,.326,.27,.265,wrap)
   for(let j=0;j<3;j++)fabric(0,1.22-j*.041,.226,.55,.021,.047,j===1?0x278e84:cream,.29)
   shape(0,1.53,-.138,.191,.251,.143,wrap)
   shape(.09,1.25,.273,.048,.048,.035,0xebe9bb)
  }else{
   ring(1.745,.17,.15,0x655545,.056)
   ring(1.702,.183,.093,band,.056)
   for(let j of [-1,1])ring(1.702+j*.047,.186,.013,0xe6c47e,.056)
   fabric(0,1.11,.187,.05,.48,.032,wrap)
   if(style%2===0){ring(1.371,.234,.109,wrap);fabric(.115,1.112,.222,.11,.513,.046,wrap,.11)}
   for(let y of [.897,.94,.99])ring(y,.247,.023,y>.95?cream:band)
  }
 }
 return people
}

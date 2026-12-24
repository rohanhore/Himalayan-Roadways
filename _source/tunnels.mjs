import {at,route,ease} from './drive.mjs'
import * as regular from './road.mjs'
import {valleyRoad} from './morning-road.mjs'
import {Batch} from './mesh.mjs'
const {PI,cos,sin,abs}=Math
// Loft each bore and its mountainside over the same curved, graded centreline.
// Consecutive scenery tiles sample the same endpoint on their shared section.
export function tunnels({night,lo,hi,root,material,blocks,unit,bulbs,lamps,sign}){
 const {caves}=night?valleyRoad:regular
 const stone=new Batch(),lining=new Batch()
 const N=24
 for(const [begin,end] of caves){
  if(begin>hi+42||end<lo-42)continue
  const gallery=begin===caves[1][0]
  const noise=(s,j)=>.38*sin(s*.56+j*1.19)+.29*cos(s*.92-j*.77)+.16*sin(s*1.92+j*2.51)
  const shape=(s,j,extend=0,rough=0)=>{
   const angle=PI*Math.max(0,Math.min(1,(j-3)/(N-6)))
   const level=Math.min(1,j/3,(N-j)/3)
   const radius=5.26+extend+rough*noise(s,j)
   return [-cos(angle)*radius,level*4.84-.56+sin(angle)*radius*.825]
  }
  const interior=(s,j,x=0,r=0)=>at(s,...shape(s,j,x,r))
  const rim=(s,j)=>{
   const t=j/N
   const summit=(.68+.32*sin((s-begin)*.033))*(gallery?35:49)
   const left=t<.36?Math.pow(t/.36,.51):1
   let d=-53+Math.pow(t,.81)*76.8+1.35*noise(s*.29,j)
   let h=(summit*left*(1-ease(.36,1.022,t))+11*sin(t*PI)+noise(s*.19,j*.64)*4.5)-4.8
   // Extend the foot into the valley floor and knit both shoulders to the cut.
   if(j===0||j===N)h=-74
   if(j===N-1){h=-18;d+=4.1}
   if(j===N)d+=13.7
   if(j===1)h=-15
   if(gallery&&j>=18&&s>=begin+12&&s<=end-12){
    d=5.3+(j-18)*.17
    h=10.4-(j-18)*.63+noise(s,j)*.23
   }
   return [d,h]
  }
  function face(s,j,k){
   const t=k/6,[x,y]=shape(s,j,.94),[u,v]=rim(s,j)
   const normal=s===begin?-1:1
   const w=sin(t*PI),f=noise(s+k*.51,j)*w
   const shift=normal*(t*4.1+(w*1.55+f*1.1)+t*8*(1-ease(0,7,j)))
   return at(s+shift,x+(u-x)*t+.63*f,y+(v-y)*t+1.1*f)
  }
  // Match the outside ridge to the last row of each exposed cut.
  const crest=(s,j)=>{
   const [d,h]=rim(s,j)
   const push=4.1+8*(1-ease(0,7,j))
   return at(s+push*(ease(end-24,end,s)-ease(begin+24,begin,s)),d,h)
  }
  const arcade=(s)=>gallery&&s>=begin+12&&s<end-12
  const liner=(s)=>s-begin<11||end-s<10||gallery||((s-begin+1)%42<8)
  function arch(s,t,delta,col,last=N){
   for(let j=0;j<last;j++){
    const a=interior(s,j,delta),b=interior(s,j+1,delta),c=interior(t,j+1,delta),d=interior(t,j,delta)
    blocks.quad(a,b,c,d,col)
    blocks.quad(d,c,b,a,col)
    for(const [p,z,g] of [[a,b,s],[d,c,t]])blocks.beam(p,z,.24,.33,col)
   }
  }
  for(let s=Math.max(lo,begin);s<Math.min(end,hi);s++){
   const t=s+1,base=liner(s),open=arcade(s)
   const detail=u=>liner(u)||liner(u-1)?0:.24
   for(let j=0;j<N;j++){
    if(!open||j<19){
     const wall=base?lining:stone,wet=noise(s*.15,j*.29)
     const tint=base?(j<3||j>N-4?0x736d61:0xb8b4a9):(wet<-.32?0x827766:0xcbbdac)
     wall.quad(interior(s,j,0,detail(s)),interior(t,j,0,detail(t)),interior(t,j+1,0,detail(t)),interior(s,j+1,0,detail(s)),tint,s/7,j/6,t/7,(j+1)/6)
    }
    if((s-begin)%3===0){
     const z=Math.min(s+3,end)
     stone.quad(crest(s,j),crest(z,j),crest(z,j+1),crest(s,j+1),0xe2ddd3,s/10,j*.318,z/10,(j+1)*.318)
    }
   }
   if((s-begin)%9===2)arch(s,s+.48,-.13,0x807d75,open?19:N)
   if(open){
    // A solid lintel seals the underside of the open gallery. Its daylight
    // openings below the lintel have a continuous high sill and stone piers.
    for(let j=19;j<=N;j++){
     const wall=(u,i)=>i===19?interior(u,19):crest(u,Math.min(N,i-1))
     stone.quad(wall(s,j),wall(t,j),wall(t,j+1),wall(s,j+1),0x8d8079,s/5,j/5,t/5,(j+1)/5)
    }
    unit(s+.5,5.62,6.52,2.06,1.38,1.09,night?0xc9ba94:0x777368)
    unit(s+.5,5.28,.43,.84,1.23,1.2,0x8f8372)
    unit(s,5.39,6.12,1.84,1.57,1.08,0x7d7666)
    if((s-begin)%(night?10:8)===0){
     unit(s,5.29,3,.93,6.4,1.1,0x98917f)
     unit(s,5.29,4.99,1.23,.78,1.48,0x9e947f)
    }
   }
   for(let k of [-1,1]){
    const slope=Math.atan(route(s).grade)
    unit(s+.5,k*4.85,.14,.65,.3,1.08,0x49443b,0,slope)
    unit(s+.5,k*4.95,.55,.34,.69,1.08,(s>>1)%2?0xeed59a:0x272825,0,slope)
    if(k<0||!open){
     for(let h of [3.32,3.51])blocks.beam(at(s,k*4.91,h),at(t,k*4.91,h),.077,.088,0x322e28)
     if(s%4===0)unit(s,k*4.93,3.43,.24,.39,.064,0x96928a)
    }
    if(s%5===0)bulbs.box(...at(s,k*4.73,.69),.13,.13,.23,k===1?0xff8531:0xffecaf,-route(s).a)
   }
   if((s-begin)%9===5){
    const d=gallery?-3.35:(s%2?3.48:-3.48),h=6.99
    unit(s,d,h+.12,.47,.22,2.56,0x373531)
    bulbs.box(...at(s,d,h-.01),.33,.11,2.36,0xffce80,-route(s).a)
    lamps.push({s,pt:at(s,d,h-.33),power:1.36,flicker:s%4===1})
   }
   if((s-begin)%34===11){
    unit(s,-4.88,1.66,.29,1.21,.74,0xb62d17)
    unit(s,-4.71,1.66,.078,.9,.4,0xe8dbc5)
   }
  }
  for(const s of [begin,end]){
   if(s<lo||s>=hi)continue
   const normal=s===begin?-1:1
   for(let j=0;j<N;j++){
    for(let k=0;k<6;k++){
     stone.quad(face(s,j,k),face(s,j+1,k),face(s,j+1,k+1),face(s,j,k+1),0xd9d0c4,j*.27,k*.43,(j+1)*.27,(k+1)*.43)
    }
    const u=s+normal*.28
    lining.quad(interior(u,j,-.09),interior(u,j+1,-.09),interior(s,j+1,.94),interior(s,j,.94),0xe6d9c0,j*.18,0,(j+1)*.18,.15)
   }
   // Tie the lining to the keystone all the way around, including the base.
   for(let j=0;j<N;j++){
    const u=s+normal*.28
    lining.quad(interior(s,j),interior(s,j+1),interior(u,j+1,-.09),interior(u,j,-.09),0xb7ac99)
   }
   for(let side of [-1,1]){
    const j=side===1?N:0
    for(let k=0;k<6;k++){
     const a=face(s,j,k),b=face(s,j,k+1),low=p=>[p[0],p[1]-76,p[2]]
     stone.quad(a,b,low(b),low(a),0x817468)
    }
   }
   // Dressed portal edges give way to uneven outcrops. Keep the
   // projected edge of each stone back from the opening.
   for(let j=4;j<N-1;j++){
    for(let k of [3,4,5,6]){
     const [rd,rh]=rim(s,j),[sd,sh]=shape(s,j,.94)
     const h=sh+(rh-sh)*k/6,d=sd+(rd-sd)*k/6
     const r=1.2+1.55*abs(noise(s+k*.5,j))+.22*k
     if(h<1.1||abs(d)<6.7+1.45*r&&h<11+1.6*r)continue
     const pt=face(s,j,k)
     stone.rock(...pt,r*1.38,r*1.51,1.06+.27*r,noise(s+k,j*4)<0?0x988975:0xc7b7a7,j*.71+k*.44,k*.45)
    }
   }
   arch(s-.33,s+.33,-.14,night?0xbfb298:0xaea898)
   if(night){
    for(let k of [-1,1]){
     unit(s,k*6.66,2.91,2.96,6.73,2.08,0x827665)
     unit(s,k*6.66,6.43,3.16,.433,2.24,0xe8d9ad)
     for(let j=0;j<=6;j++)unit(s+normal*1.04,6.81*k,.75+j*.76,2.54,.057,.11,0x494543)
    }
    unit(s,0,9.95,12.8,.74,1.95,0x6e6659)
    unit(s,0,10.45,13.31,.31,2.33,0x344f51)
   }
   for(let k of [-1,1]){
    unit(s,5.53*k,2.3,1.08,4.72,1.37,0xc6bcaa)
    for(let j=0;j<7;j++)unit(s+normal*.711,5.54*k,.39+j*.47,.83,.47,.08,j%2?0x252421:0xefad35)
   }
   if(s===(night?end:begin))sign(s+normal*(night?1.33:.6),0,8.89,3.65,gallery?'शैल मार्ग':'सुरंग',gallery?'ROCK GALLERY':'TUNNEL   •   30','#175143')
  }
 }
 for(const b of [stone,lining]){
  const m=b.add(root,material)
  if(m)m.receiveShadow=m.castShadow=true
 }
}

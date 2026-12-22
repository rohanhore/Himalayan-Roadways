// Himalayan Roadways IV • sections
window.GHAT.sections = (()=>{
"use strict";
const T=GHAT.THREE;
const {Batch,solid}=GHAT.mesh;
const {at,route,clamp,lerp,rng,gates,LEG,END,leg,hindi,stops,bridges,bridge,cutting,drops,weak,exposed,fragile,patches,dhabas,teaNear,shoulder}=GHAT.drive;
const white=0xfff6db,iron=0x454b48,asphalt=0x434548;
const grey=v=>new T.Color(v,v,v);
const colors=[0x1976a2,0xf9f5de,0xba3037,0x328954,0xffba32];
const roofs=[0x255f55,0xa04c36,0x295673,0x398276,0x832c2d];
const bays=[[128,0],[752,1],[1880,2],[2856,1],[4108,0],[4992,2],[5620,2],[6656,0],[7696,1],[8888,0],[10096,1],[11396,1],[12920,0],[14020,2],[15020,2],[16072,1]];
const bay=s=>bays.some(([a])=>Math.abs(s-a)<=9);
const arid=s=>s>6920&&s<14270;
const forest=s=>!arid(s)&&(s>2250&&s<4440||s%1172>789);
const town=s=>s>54&&s<260||s>=0&&Math.abs(s-Math.round(s/LEG)*LEG)<(s>16500?180:92)&&s>2200||s>966&&s<1090||s>5930&&s<6008||s>8094&&s<8190||s>15064&&s<15190;
const grass=s=>.45*Math.sin(.125*s)+.4*Math.cos(.068*s);
function smooth(a,b,x){const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
function transition(s,width,test){
 if(test(s))return 1;
 for(let i=2;i<width;i+=2)if(test(s+i)||test(s-i))return 1-smooth(0,width,i);
 return 0
}
function shadeAt(s){
 const cut=transition(s,22,cutting),woods=transition(s,22,forest);
 return 1.03-.43*cut-.14*Math.max(0,Math.sin(s*.17)+.31*Math.sin(s*.37))-.13*woods
}
const chunkLength=96;
function section(index){
 const signs=[],chunks=[],label=(...x)=>x;
 const decal=(group,words,...args)=>signs.push({words,args})-1;
  const group={userData:{}},rand=rng(27648+index*531983),start=index*chunkLength,end=start+chunkLength;
  const overhead=new Batch(),blocks=new Batch(),cliff=new Batch(),floor=new Batch(),spruce=new Batch(),leaves=new Batch(),shade=new Batch();
  const worn=new Batch(),weakBatches=new Map();group.userData.rails=[];let batch=blocks;group.userData.high=[];
  const place=(s,d,y,w,h,l,c,extra=0,rx=0,rz=0)=>batch.box(...at(s,d,y),w,h,l,c,-route(s).a+extra,rx,rz);
  function panel(s,d,y,width,title,body,bg,fg){
   let pos=at(s,d,y),ang=-route(s).a;
   return decal(group,label(title,body,bg,fg),width,width*.421875,...pos,ang)
  }
  function treeAt(s,d,y,h,id,tint){
   let [x,v,z]=at(s,d,y-.16),w=Math.min(h*(.41+rand()*.14),Math.max(4,2*(Math.abs(d)-4.93)));
   let r=route(s),k=id/3,off=.003;
   for(let rot of [-r.a,-r.a+1.48]){
    const dx=Math.cos(rot)*w/2,dz=-Math.sin(rot)*w/2;
    spruce.quad([x-dx,v,z-dz],[x+dx,v,z+dz],[x+dx,v+h,z+dz],[x-dx,v+h,z-dz],tint,k+off,.003,k+.333-off,.997);
   }
   if(Math.abs(d)<9&&y>-4&&d<0&&h>8&&s%7<4){
    let p=(u,a)=>at(s+u,d+a,.029);
    let l=Math.min(h*.72,10),b=h*.21;
    for(let j=0;j<3;j++)shade.quad(p(-b+j,l*j/3),p(b+j,l*j/3),p(b+j+1,l*(j+1)/3),p(-b+j+1,l*(j+1)/3),0xffffff,k+.002,j/3,k+.332,(j+1)/3)
   }
  }
  function village(s,dir){
   let size=7+rand()*2,ht=3+Math.floor(rand()*3)*2.46,offset=dir*10.5;
   let c=[0xce804f,0xf6bd77,0xb4d6c2,0xdeb697,0xfff1c7][Math.floor(rand()*5)],roof=roofs[Math.floor(rand()*5)];
   let [x,y,z]=at(s,offset),a=route(s).a,cos=Math.cos(a),sin=Math.sin(a);
   function atHouse(u,v,w){return [x+cos*u+sin*w,y+v,z+sin*u-cos*w]}
   function wall(u,v,w,width,height,length,color,rx=0){
    blocks.box(...atHouse(u,v,w),width,height,length,color,-a,rx)
   }
   const border=0xeed9aa,glass=0x274151,rail=0x4b3833;
   wall(0,ht/2-2,0,6.4,ht+4,size,c);
   wall(0,.08,0,6.53,.39,size+.16,0x7d7663);
   wall(0,ht-.2,0,6.64,.24,size+.32,border);
   wall(0,ht+.24,0,6.45,.49,size*.57,rail);
   for(let k of [-1,1])wall(0,ht+.52,k*size*.255,7.2,.18,size*.57,roof,-.262*k);
   if(s%48===0){
    blocks.cylinder(...atHouse(1.52,ht+1.47,.27),.65,1.4,.65,0x2c3433);
    for(let m=0;m<4;m++)blocks.cylinder(...atHouse(1.52,ht+1.03+m*.315,.27),.68,.06,.68,0x444b46)
   }else wall(1.46,ht+1.22,.38,.56,1.66,.53,0x634a3f);
   for(let face of [-1,1]){
    let front=face*size*.5;
    for(let j=-1;j<=1;j++)for(let h=1.49;h<ht;h+=2.46){
     wall(j*1.96,h,front,1.3,1.49,.1,rail);
     wall(j*1.96,h,front+face*.064,1.11,1.28,.052,glass);
     wall(j*1.96,h,front+face*.106,.055,1.34,.046,border);
     wall(j*1.96,h+.26,front+face*.106,1.14,.069,.046,border);
     wall(j*1.96,h-.72,front+face*.12,1.42,.109,.36,border)
    }
   }
   for(let h=1.52;h<ht;h+=2.46){
    for(let i=-1;i<=1;i++){
     wall(-dir*3.202,h,i*2.24,.15,1.46,1.52,glass);
     wall(-dir*3.35,h+.71,i*2.24,.47,.145,1.8,roof);
     wall(-dir*3.29,h,i*2.24,.035,1.45,.065,border);
    }
    if(h>2){
     wall(-dir*3.56,h-1.05,0,1.01,.145,size+.2,border);
     for(let v of [.035,.48,.72])wall(-dir*3.99,h-v,0,.065,.065,size,rail);
     for(let n=-3;n<=3;n++)wall(-dir*3.99,h-.56,n*(size/6),.07,1.12,.07,rail)
    }
   }
   if(dir>0){
    const shops=[['गरम चाय','HOT TEA'],['पहाड़ी ढाबा','HILL DHABA'],['सेब','FRESH APPLES'],['राजमा चावल','RAJMA CHAWAL'],['होटल कल्पा','HOTEL KALPA']];
    const [hi,en]=shops[(s/16)%shops.length];
    let awning=[0xb64128,0x146560,0xc36317,0x264866][s/16%4];
    wall(-3.77,2.64,0,1.63,.14,size+.42,awning);
    for(let sign of [-1,1])wall(-4.45,1.25,sign*size*.49,.094,2.74,.094,iron);
    for(let j=-8;j<=8;j++)wall(-4.57,2.53,j*size/16,.079,.25,size/16,j%2?border:awning);
    decal(group,label(hi,en,'#'+awning.toString(16),'#fff4ae'),3.67,1.55,...atHouse(-2.44,2.62,-size*.5-.24),-a)
   }
  }
  function person(s,d,j){
   let shirt=[0xb6452d,0xdb9541,0x295173,0x72507a][j%4];
   place(s,d,1.06,.44,.64,.32,shirt);
   for(let k of [-1,1]){
    place(s,d+k*.119,.43,.156,.76,.196,0x27303e);
    place(s-.08,d+k*.119,.104,.175,.13,.31,0x18191d);
    place(s,d+k*.268,1.07,.136,.5,.22,shirt);
    place(s,d+k*.268,.79,.115,.13,.156,0xa26238)
   }
   blocks.rock(...at(s,d,1.53),.169,.239,.181,0xa66240);
   blocks.cylinder(...at(s,d,1.702),.197,.114,.197,j%2?0x434636:0x852d1e);
   place(s-.17,d,1.699,.29,.067,.04,j%2?0x278b51:0xd04e31)
  }
  function roadside(s,kind){
   // Tea stalls, fruit sellers and bus shelters occupy small bays beside the cut.
   let col=kind===0?0x296552:kind===1?0xb12e18:0x334966;
   const signs=[['बस अड्डा','BUS STOP'],['गरम चाय','CHAI   •   NOODLES'],['सेब','FRESH APPLES']];
   place(s,7.84,.035,4.62,.29,7.2,0x736454);
   place(s,9.29,1.42,.18,2.66,6.67,0x657564);
   place(s,7.71,2.82,4.45,.175,6.94,col);
   for(let k of [-1,1])place(s+k*3.18,5.81,1.414,.133,2.8,.16,iron);
   panel(s-3.49,7.39,2.62,3.82,...signs[kind],kind===0?'#145f6e':kind===1?'#ac3813':'#30683b','#fff5b5');
   if(!kind){
    place(s,8.1,.55,.72,.16,5.99,0x563228);
    for(let i of [-2,0,2])place(s+i,8.1,.31,.5,.54,.18,0x25262c);
    for(let i=0;i<3;i++)person(s-2+i*1.46,6.33+.3*i,i);
    place(s+1.21,6.01,.4,.44,.6,.63,0x8a3325)
   }else{
    place(s+.69,7.2,.64,.97,.98,3.42,0x9a6236);
    person(s+.4,8.05,1);
    if(kind===1){
     blocks.cylinder(...at(s,7.11,1.37),.238,.424,.238,0xb4afa3);
     blocks.cylinder(...at(s,7.11,1.6),.26,.062,.26,0x393734);
     for(let j=0;j<5;j++)blocks.cylinder(...at(s+.51+.21*j,6.94,1.23),.062,.17,.062,0xf6e7ba);
     for(let z of [-2.58,-1.67]){
      place(s+z,6.39,.58,.55,.11,.58,0xbd2512);
      place(s+z,6.63,.84,.54,.51,.07,0xd2341b);
      for(let a of [-.213,.213])for(let b of [-.214,.214])place(s+z+a,6.39+b,.37,.06,.45,.064,0xc93316)
     }
    }else{
     for(let z of [-2.38,-1.47])for(let k of [0,1]){
      place(s+z,6.36,.32+k*.4,.62,.34,.83,k?0x1c694b:0xd88618);
      for(let e=0;e<10;e++)blocks.rock(...at(s+z-.31+e%5*.152,6.24+Math.floor(e/5)*.225,.52+k*.4),.105,.094,.086,e%3?0xae1608:0xf6a226)
     }
    }
   }
  }
  function dhaba(site){
   const s=site.s,red=0xa52719,cream=0xffe19a,green=0x09635d,black=0x382923;
   const o=at(s,-13.6),a=route(s).a,C=Math.cos(a),S=Math.sin(a);
   function pt(u,y,v){return [o[0]+C*u+S*v,o[1]+y,o[2]+S*u-C*v]}
   function wall(u,y,v,w,h,l,color,rx=0){blocks.box(...pt(u,y,v),w,h,l,color,-a,rx)}
   function pot(u,y,v,r,h,color){blocks.cylinder(...pt(u,y,v),r,h,r,color)}
   wall(0,-.45,.36,7.33,1.22,10.8,0x9e8b70);
   wall(0,-.622,-5.04,7.31,1.18,.12,0x8f6c53);
   for(let j=-2;j<3;j++)wall(j*1.53,-.01,-5.27,1.5,.14,.42,0xbba282);
   for(let j=-7;j<=7;j++)wall(j*.46,.165,-4.599,.017,.009,.842,0x927a5d);
   for(let j=0;j<8;j++)wall(3.58,.17,-3.93+j*1.16,.154,.04,1.16,j%2?cream:red);
   for(let k of [-1,1])wall(k*2.65,3.65,-.73,.1,1.5,.14,iron);
   wall(0,1.84,2.6,6.38,3.36,4.91,cream);
   wall(0,.46,2.58,6.43,.63,4.99,red);
   wall(0,3.55,2.5,7.08,.23,5.91,green);
   wall(-.35,1.65,.09,4.99,2.13,.17,black);
   wall(3.23,1.72,2.14,.11,1.98,3.1,green);
   for(let i=0;i<4;i++)wall(3.29,1.72,1+i*.75,.08,1.7,.63,0x273738);
   for(let j=0;j<4;j++)wall(-.38,.95+.49*j,-.025,4.96,.063,.19,0x936130);
   for(let j=0;j<3;j++)for(let k=0;k<9;k++)pot(-2.42+k*.51,1.15+.49*j,-.087,.123,.31,[0xd17e09,red,0x3d886a][(k+j)%3]);
   wall(.26,.65,-1.52,4.65,.96,.95,green);
   wall(.26,1.16,-1.52,4.84,.12,1.11,0xedd2a0);
   wall(.26,.63,-2.008,4.4,.64,.032,0xcc7731);
   for(let j=-3;j<=3;j++)wall(.25+j*.59,.63,-2.032,.37,.37,.02,cream);
   for(let j=0;j<6;j++)pot(-.44+.28*j,1.34,-1.77,.082,.23,0xffe3b3);
   for(let j of [-1.5,1.86]){
    pot(j,1.45,-1.5,.34,.47,0xbfc0b9);pot(j,1.7,-1.5,.36,.06,iron);pot(j,1.77,-1.5,.075,.1,black)
   }
   // The chaiwala stands on the raised step behind the counter.
   wall(.11,1.46,-.67,.59,.78,.35,0x148879);
   blocks.rock(...pt(.11,2.016,-.69),.21,.251,.187,0x9f5a32);
   pot(.11,2.19,-.69,.228,.147,0x883b23);pot(.11,2.244,-.69,.23,.043,0x229777);
   for(let k of [-1,1]){
    wall(.11+k*.34,1.51,-.77,.152,.45,.22,0xffdd92);
    wall(.11+k*.34,1.34,-1.04,.139,.15,.38,0xb36943);
    wall(.11+k*.077,2.024,-.875,.034,.036,.03,black)
   }
   wall(.11,1.935,-.875,.153,.038,.023,black);
   for(let k of [-1,1]){
    wall(k*3.14,1.69,-2.52,.124,3.12,.14,red);
    for(let i=0;i<3;i++)wall(k*3.14,.39+.56*i,-2.52,.135,.28,.16,cream)
   }
   for(let i=-7;i<=7;i++){
    const c=i%2?red:cream;
    wall(i*.484,3.13,-1.09,.49,.14,3.68,c,.145);
    wall(i*.484,2.75,-2.91,.488,.34,.07,c);
    if(i%2)blocks.rock(...pt(i*.468,2.48,-2.78),.088,.142,.088,0xffc448);
   }
   wall(0,4.38,-.78,6.53,2.36,.144,black);
   decal(group,label('पहाड़ी ढाबा','CHAI   •   PARATHA','#a42312','#ffe2a1'),6.38,2.24,...pt(0,4.38,-.865),-a);
   decal(group,label('गरम चाय','DHABA','#196058','#fff4b0'),3.69,1.58,...pt(3.31,2.1,2.33),-a+Math.PI/2);
   for(let j of [-2.38,1.94]){
    pot(j,.66,-3.65,.68,.107,0x85382a);pot(j,.41,-3.65,.084,.55,iron);pot(j,.205,-3.65,.31,.075,iron);
    for(let side of [-1,1]){
     const u=j+.816*side;
     wall(u,.49,-3.65,.45,.14,.53,green);
     wall(u+.19*side,.78,-3.65,.076,.56,.54,green);
     for(let k of [-1,1])wall(u,.31,-3.65+k*.208,.35,.31,.059,iron);
    }
   }
   person(s+4.27,-10.13,3);
   for(let k of [-1,1]){
    pot(3.16,.39,k*4,.32,.5,0xb75029);
    for(let j=0;j<4;j++)blocks.rock(...pt(3.16+.16*Math.sin(j*3),.9,k*4+.139*Math.cos(j)),.22,.31,.23,0x5b7b25)
   }
   let v=s-27;
   for(let u of [-10.36,-9.18])place(v,u,1.49,.1,3,.1,iron);
   panel(v-.1,-9.76,2.83,3.59,'DHABA','←   PARK HERE','#e99918','#2b190b');
  }
  // One continuous rock cut and roadbed. Only the bridge spans get a lower channel.
  function cross(p){
   // Continuous verges and embankments. Every boundary is evaluated in route coordinates.
   const n=grass(p),A=(d,h)=>at(p,d,h);
   const pull=shoulder(p),village=transition(p,26,x=>town(x)||bay(x));
   const ravine=transition(p,12,x=>!!(exposed(x)||fragile(x)));
   const dry=smooth(6800,7190,p)*(1-smooth(14010,14480,p));
   const cut=cutting(p),lip=cut?Math.min(smooth(0,25,p-cut[0]),smooth(0,25,cut[1]-p)):0;
   const span=bridges.find(([a,b])=>p>=a&&p<=b);
   const low=span?Math.min(smooth(0,13,p-span[0]),smooth(0,13,span[1]-p)):0;
   const bend=clamp(.4+Math.sin(p*.019)*.4+.12*Math.sin(p*.117));
   const rise=4.5+bend*7+2*Math.cos(p*.046)+dry*6;
   const slope=1-Math.max(village,low);
   let ledge=lerp(lerp(-4.8+n,-10.2,ravine),-.44,village);
   return [
    A(-19-pull*1.6,lerp(-18-8*ravine,-5.2,pull)-low*13),
    A(-10.9-3*village-4.3*pull,lerp(ledge,-.14,pull)-low*16),
    A(-6.29-4.93*pull,-.16+.11*pull-17*low),
    A(-5.67,-.06-18*low),A(5.67,-.06-18*low),A(6.3,-.065-18*low),
    A(7.32+.32*n,.05+slope*(1.27+.47*n)-low*14),
    A(8.8+.51*n-lip*2.4,.04+slope*lerp(rise*.48,7.6,lip)-low*11),
    A(11.6+.77*n-lip*11.2,.12+slope*lerp(rise,10.9+n,lip)-low*7),
    A(15.6-lip*8.5,1.94+slope*(rise+1.7+n+lip*6)-low*3),
    A(22,5.2+rise*.77+3*Math.sin(p*.061)+lip*4)
   ]
  }
  for(let s=start;s<end;s+=2){
   let r=route(s),t=s+2,a=cross(s),b=cross(t),dry=arid(s),span=bridge(s),open=exposed(s),thin=fragile(s);
   let sa=grey(shadeAt(s)),sb=grey(shadeAt(t));
   let surface=(cutting(s)||dry&&s%500<270)?worn:floor;
   surface.quad(at(s,-5.67),at(s,5.67),at(t,5.67),at(t,-5.67),[sa,sa,sb,sb],0,s/16,1,t/16);
   if(shoulder(s)||shoulder(t)){
    let l=-5.67-4.55*shoulder(s),m=-5.67-4.55*shoulder(t);
    const bank=x=>-5.67-12.6*shoulder(x);
    blocks.quad(at(s,bank(s),-.024),at(s,l,-.024),at(t,m,-.024),at(t,bank(t),-.024),s%6?0x937d62:0x948063);
    blocks.quad(at(s,l,-.012),at(s,-5.65,-.012),at(t,-5.65,-.012),at(t,m,-.012),0x827969);
    if(shoulder(s)>.99&&shoulder(t)>.99){
     blocks.beam(at(s,-9.1,.015),at(t,-9.1,.015),.112,.028,0xffb42a);
     if(s%6===0)blocks.beam(at(s,-5.91,.015),at(t,-5.91,.015),.115,.028,0xffcf5b)
    }
   }
   const ramp=[-3.91,-1.54,-.16,.02,1.42,1.52,1.88,2.42,3.37,4.36,5.22];
   for(let j=0;j<10;j++){
    const c=span?0x8b8274:dry?(j<2?0x8c806f:0xecd4b9):j<=1||j>=8?0x8f9e69:j===5?[0xdacba6,0xffffff,0xffffff,0xdacba6]:0xffffff;
    cliff.quad(a[j],a[j+1],b[j+1],b[j],c,ramp[j],s/12,ramp[j+1],t/12)
   }
   const foot=p=>at(p,-24,-83),shelf=p=>at(p,26,-70);
   cliff.quad(foot(s),a[0],b[0],foot(t),0x796d5b,0,s/16,3,t/16);
   cliff.quad(a[10],shelf(s),shelf(t),b[10],0x8e7f68,0,s/18,3,t/18);
   if(span){
    for(let side of [-1,1]){
     const v=side*5.68;
     blocks.quad(at(s,v,-1.07),at(t,v,-1.07),at(t,v,.005),at(s,v,.005),0xb3a698);
     blocks.beam(at(s,side*4.34,-1.26),at(t,side*4.34,-1.26),.58,.89,0x754938);
     blocks.beam(at(s,side*5.43,.14),at(t,side*5.43,.14),.44,.33,s%4?0xe4a528:0x242d30)
    }
    blocks.quad(at(s,-5.68,-1.07),at(t,-5.68,-1.07),at(t,5.68,-1.07),at(s,5.68,-1.07),0x6a6059);
    if(s%12===0||!bridge(s-2)||!bridge(s+2)){
     place(s,0,-1.86,10.72,1.22,2.6,0x9f9082);
     for(let d of [-3.65,3.65])place(s,d,-11.52,1.84,20.8,2.1,0x887e74);
    }
    const bank=(p,d)=>at(p,d,-13.97+.17*Math.sin(p*.91));
    blocks.quad(bank(s,-14),bank(s,11),bank(t,11),bank(t,-14),s%6?0x437e7b:0x508984);
    for(let dir of [-1,1]){
     let X=dir*5.32;
     if(s%12===0){
      place(s,X,3.21,.23,6.5,.28,0x9f3723);
      place(s,X,1.2,.33,2.3,.4,0xb14125)
     }
     const truss=u=>at(u,X,1.16+4.8*(1-Math.abs(u%12-6)/6));
     blocks.beam(truss(s),truss(t),.23,.23,0xb94727);
     blocks.beam(at(s,X,6.24),at(t,X,6.24),.25,.31,0xb84125)
    }
   }else{
    if(!town(s)&&!bay(s)&&rand()<.54){
     let d=rand()<.53?-1:1,v=5.9+rand()*.42;
     if(d>0||!open&&!teaNear(s))blocks.rock(...at(s,d*v,-.03),.16+rand()*.37,.1+rand()*.42,.45+rand()*.49,rand()<.5?0x806e58:0x8d8271,rand()*3)
    }
    for(let dir of [-1,1])if((dir>0||!teaNear(s))&&!open&&!thin&&!town(s)&&rand()<(dry?.085:.55)){
     let d=dir*(6.09+rand()*.65),h=.42+rand()*.91;
     const p=(x,y)=>at(s,d+x,y-.08);
     leaves.quad(p(-h,0),p(h,0),p(h,h),p(-h,h),dry?0xc49366:0xc8d3a2)
    }
    if(!town(s)&&!bay(s)&&s%314<76&&!open&&!thin){
     for(let h of [.19,.56,.93])place(s+1,5.95,h,.63,.365,2.04,rand()<.5?0x8a8173:0x9f9683,0,Math.atan(r.grade))
    }
   }
   for(let dir of [-1,1]){
    if(!span&&(dir>0||town(s)||open))continue;
    if(dir<0&&teaNear(s)){
     if(Math.abs(s+1-teaNear(s).s)>9){
      const edge=x=>-5.34-5.17*shoulder(x);
      blocks.beam(at(s,edge(s),.58),at(t,edge(t),.58),.17,.24,0xa19e90);
      place(s,edge(s),.32,.16,.79,.14,iron);
      if(s%4===0)place(s,edge(s),.76,.21,.15,.14,0xffb135)
     }
     continue
    }
    let d=dir*5.34;
    if(thin){
     const id=thin[0];
     if(!weakBatches.has(id))weakBatches.set(id,new Batch());
     batch=weakBatches.get(id)
    }
    if(span||thin||s%400>258){
     for(let y of [.48,.79])batch.beam(at(s,d,y),at(t,d,y),.14,thin?.192:.147,span?0xbd452a:thin?0xae623a:0x9ca09e);
     place(s,d,.38,.146,.87,.15,thin?0x803a24:iron);
     if(s%6===0)place(s,d,.93,.19,.13,.14,0xfcbd44)
    }else if(s%4===0){
     let accent=s%800>400?0xf0a32e:0xcbc2ad;
     place(s,d,.337,.46,.72,2.74,accent,0,Math.atan(r.grade));
     for(let k of [-1,1])place(s+k*.81,d,.476*.75,.476,.69,.4,0x31383b,0,Math.atan(r.grade));
     place(s,d,.736,.49,.081,2.76,0xeee5d4,0,Math.atan(r.grade));
     place(s-1.38,d,.54,.28,.13,.026,0xf5ad38)
    }
    batch=blocks
   }
   if(s%8===0)for(let d of [-4.91,4.91])place(s,d,.013,.105,.04,.2,0xffd575);
   if(patches.includes(s)){
    const d=patches.indexOf(s)%2?-2.6:-1.25;
    for(let i=0;i<8;i++)place(s+rand()*1.4,d+rand()*1.2-.6,.009,.34+rand()*.76,.024,.63+rand()*.97,i%2?0x303031:0x383739,rand()*.4-.2,Math.atan(r.grade))
   }
   if(drops.some(([a,b])=>s===a||s===b)){
    for(let i=0;i<5;i++)place(s,-5.38,.12+i*.235,.2,.237,.2,i%2?0xffcb42:0x42241c);
    if(exposed(s))blocks.beam(at(s,-5.37,.8),at(s+2.6,-5.58,.09),.11,.18,0x999895);
    else blocks.beam(at(s,-5.37,.8),at(s-2.6,-5.58,.09),.11,.18,0x999895)
   }
  }

  for(let s=start;s<end;s+=4){
   if(bridge(s)||bay(s)||cutting(s))continue;
   if(town(s)){
    if(s%16===0){if(s%LEG!==32&&!bay(s-4)&&!bay(s+4))village(s,1);if(rand()<.51)village(s,-1);else if(rand()<.5)treeAt(s,-9.2,-.62,7,1,0xe4f4d1)}
    continue
   }
   if(arid(s))continue;
   if(s>0&&(s%12===0||forest(s))){
    let p=s+rand()*2;
    treeAt(p,10.2+rand()*5,2.3+grass(p),8+rand()*12,Math.floor(rand()*3),rand()>.4?0xe2ecdd:0xafc8c3)
   }
   if(!teaNear(s)&&!exposed(s)&&!fragile(s)&&s>8&&(rand()<(forest(s)?.65:.125))){
    treeAt(s,-(7.3+rand()*1.9),-2.9,forest(s)?9+rand()*11:6+rand()*5,Math.floor(rand()*3),0xfffbdf)
   }
   if(!teaNear(s)&&rand()<.64)treeAt(s,-12-rand()*6,-11,8+rand()*9,rand()<.53?0:2,0x92afa2)
  }
  for(let s=start;s<end;s+=32){
   let d=5.94;
   if(!bridge(s)&&!cutting(s)&&!bay(s)){
    place(s,d,3.55,.137,7.18,.137,0x625449);
    for(let y of [6.66,7.08])place(s,d,y,1.19,.095,.085,iron);
    for(let c of [-.48,.48]){
     place(s,d+c,7.17,.11,.26,.11,0x27393c);
     if(!bridge(s+32)&&!cutting(s+32)&&!bay(s+32)){
      const p=at(s,d+c,7.26),q=at(s+32,d+c,7.26);
      let prev=p;
      for(let j=1;j<=4;j++){let u=j/4,cur=p.map((v,k)=>lerp(v,q[k],u)-(k===1?2.3*u*(1-u):0));blocks.beam(prev,cur,.026,.026,0x282a25);prev=cur}
     }
    }
   }
   if(!teaNear(s)&&Math.abs(route(s+9).cur)>.010&&!town(s)&&!bay(s)&&!exposed(s)&&!bridge(s)){
    let d=route(s+9).cur>0?-5.61:5.61,side=Math.sign(d);
    place(s,d,1.025,.082,2.06,.09,0x353836);
    place(s,d,1.97,1.04,1.1,.067,0xffb321);
    for(let sign of [-1,1])place(s-.04,d,1.97+sign*.188,.235,.624,.044,0x222426,0,0,-sign*side*.79);
   }
  }
  for(let s=start;s<end;s++){
   if(s<0||s>END)continue;
   const i=leg(s),gateAhead=gates[i],km=(gateAhead.s-s)/1000;
   if(s%LEG===28||s%LEG===1240||s%LEG===2112){
    for(let x of [5.32,6.42])place(s,x,1.37,.09,2.74,.09,iron);
    panel(s-.07,5.86,2.7,3.24,hindi[i+1],gateAhead.name.toUpperCase()+'   '+km.toFixed(1)+' KM  ↑')
   }
   let tea=dhabas.find(v=>v.s===s);if(tea)dhaba(tea);
   const kiosk=bays.find(v=>v[0]===s);
   if(kiosk)roadside(s,kiosk[1]);
   const edge=drops.some(([a])=>s===a-48),rust=weak.some(([a])=>s===a-48);
   if(edge||rust){
    place(s,5.55,1.08,.09,2.25,.12,iron);
    panel(s-.09,5.55,2.1,2.95,edge?'OPEN EDGE':'WEAK RAIL','KEEP RIGHT  •  50 M','#ffb422','#251b11')
   }
   if(!teaNear(s)&&s%320===80&&!town(s)&&!bridge(s)&&!exposed(s)&&!fragile(s)&&!bay(s)){
    place(s,-5.73,.51,.84,1.09,.34,0xffefe0);
    place(s,-5.73,1.13,.84,.29,.34,0xf5ac12);
    panel(s-.184,-5.73,.65,.856,stops[i+1].toUpperCase(),km.toFixed(1)+' KM','#f1eddb','#1c242b')
   }
   if(s===461||s===795||s===1118){place(s,5.94,1.17,.14,2.56,.13,0x31342b);panel(s-.08,5.94,2.75,3.38,'HAIRPIN','SLOW   •   HORN','#efb52c','#331710')}
   if(s%LEG===368||s%LEG===1596){
    let slogans=[['BETTER LATE','THAN NEVER'],['HORN PLEASE','BLIND CURVE'],['BE GENTLE','ON MY CURVES'],['PEEP PEEP',"DON’T SLEEP"],['धीरे चलें','DRIVE SLOW'],['SPEED THRILLS','BUT KILLS']];
    for(let d of [5.1,6.3])place(s,d,1.11,.12,2.34,.12,0x252c28);
    panel(s-.12,5.76,2.19,3.24,...slogans[(i+(s%LEG>500?3:0))%6],'#214879','#fff3c8')
   }
   if(s===45||(s%LEG===856||s%LEG===1936)&&!bridge(s)&&!cutting(s)){
    for(let d of [-5.73,5.73])place(s,d,3.35,.098,6.7,.098,0x56483b);
    batch=overhead;let prev=at(s,-5.73,6.5);
    for(let j=0;j<22;j++){
     let u=(j+.5)/22,d=lerp(-5.73,5.73,u),h=6.52-4*u*(1-u);
     place(s,d,h-.3,.426,.61,.038,colors[j%5],0,.14+rand()*.42);
     let cur=at(s,d,h);batch.beam(prev,cur,.025,.025,iron);prev=cur
    }
    batch=blocks;group.userData.crossing=s
   }
   if(gates.some(o=>o.s===s)){
    let gate=gates.find(o=>o.s===s);
    for(let sign of [-1,1]){
     place(s,5.21*sign,3.36,.26,6.72,.29,0x116661);
     for(let j=0;j<5;j++)place(s,5.21*sign,.48+.56*j,.28,.3,.32,white)
    }
    batch=overhead;place(s,0,6.53,10.69,.38,.36,0x13806d);
    group.userData.high.push(panel(s-.24,0,6.07,5.34,hindi[i+(s===END?1:0)],gate.name.toUpperCase()+(s===END?' • END OF LINE':'  •  NH 05'),'#12524e'));
    batch=blocks;group.userData.crossing=s;
    for(let j=-9;j<10;j++)place(s,.514*j,.024,.52,.022,.57,j%2?white:0x333633)
   }
  }
  // A packet has only numeric buffers and sign specifications. No DOM or GPU access.
  function send(batch,kind,rail=null){
   if(!batch.i.length)return;
   const mesh=batch.add(new T.Group(),kind==='cliff'||kind==='blocks'||kind==='top'?solid:{isMeshBasicMaterial:true});
   const g=mesh.geometry,attributes={};
   for(let [key,a] of Object.entries(g.attributes))attributes[key]=a.array;
   chunks.push({kind,rail,attributes,index:g.index.array})
  }
  for(const [id,b] of weakBatches)send(b,'blocks',id);
  send(overhead,'top');send(worn,'worn');send(floor,'road');send(cliff,'cliff');send(blocks,'blocks');
  send(spruce,'trees');send(leaves,'leaves');send(shade,'shade');
  return {id:index,chunks,signs,crossing:group.userData.crossing,high:group.userData.high}
}

return {chunkLength, section};
})();

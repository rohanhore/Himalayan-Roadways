import * as T from 'three'
import {vehicle} from './vehicle.mjs'
import {Batch,surface,decal} from './mesh.mjs'
import {node,box,mesh,tube,ball,bake,PI} from './kalpa-cast.mjs'
import {rng} from './drive.mjs'
const dark=0x302520,wood=0x884226,trim=0xb36b3c
const basic=color=>new T.MeshBasicMaterial({color})
const lit=basic(0xffe5ac),ember=basic(0xffb34a)
function pane(p,x,y,z,w,h,map,angle=0){
 const q=decal(p,map,w,h,x,y,z,angle)
 q.material.transparent=false
 return q
}
function painted(w,h,fn){
 return surface(w,h,(g,w,h)=>{
  const random=rng(201)
  fn(g,w,h)
  for(let i=0;i<w*h/89;i++){g.fillStyle=random()<.5?'#300b0014':'#fffdf11c';g.fillRect(random()*w,random()*h,1+random()*3,1+random()*1.5)}
 })
}
const label=(p,x,y,z,w,h,top,sub,color='#14443e')=>{
 const map=painted(900,300,(g,w,h)=>{
  g.fillStyle=color;g.fillRect(0,0,w,h)
  g.lineWidth=5;g.strokeStyle='#f9d391';g.strokeRect(10,10,w-20,h-20)
  g.fillStyle='#fff2cf';g.textAlign='center'
  g.font='700 125px Shop';g.fillText(top,w/2,142,w-64)
  g.font='700 105px Title';g.fillStyle='#ffda96';g.fillText(sub,w/2,255,w-65)
 })
 return pane(p,x,y,z,w,h,map)
}
function backdrop(scene){
 const sky=painted(3072,1330,(g,w,h)=>{
  const r=rng(743),grad=g.createLinearGradient(0,0,0,800)
  ;['#080f25','#113261','#426899','#b98ba0'].forEach((c,i)=>grad.addColorStop(i/3,c))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let i=0;i<2600;i++){
   const x=r()*w,y=r()*651,m=r()**5*1.82+.45
   g.fillStyle='rgba(245,248,255,'+(.9*r()*(1-y/820))+')';g.fillRect(x,y,m,m)
  }
  for(let j=0;j<4;j++){
   const pts=[],y0=575+j*71
   let noise=0
   for(let x=0;x<=w;x+=2){
    noise=noise*.953+(r()-.5)*6
    const h=y0+noise+Math.sin(x*.012+j)*41+55*Math.sin(x*.0079+3*j)+22*Math.cos(x*.021+j)+9*Math.sin(x*.048)
    pts.push(h)
   }
   for(let i=0;i<pts.length;i++){
    const x=i*2,y=pts[i],slope=pts[Math.min(i+10,pts.length-1)]-y
    g.fillStyle=['#394b72','#273a5d','#172e48','#112039'][j];g.fillRect(x,y,2,1100)
    if(j===0&&y<601){
     const d=Math.max(0,(572-y)*.49+9*Math.sin(x*.113)+5*Math.sin(.261*x))
     g.fillStyle=slope<-5?'#aabad2':slope>9?'#546e9a':'#8094b7'
     g.beginPath();g.moveTo(x,y);g.lineTo(x+2.3,y);g.lineTo(x+2.3+d*.7,y+d);g.lineTo(x+d*.7,y+d);g.fill()
    }
    if(j>0&&r()<.74){g.fillStyle=['','#2b3f60','#172e48','#112039'][j];g.beginPath();g.moveTo(x-3,y+6);g.lineTo(x,y-r()*j*7);g.lineTo(x+3,y+5);g.fill()}
   }
   if(j>0)for(let i=0;i<380;i++){
    const x=Math.floor(r()*pts.length);g.fillStyle=r()<.25?'#efb573':'#af8271';g.fillRect(x*2,pts[x]+6+r()*123,2+r(),2)
   }
  }
  const grd=g.createLinearGradient(0,800,0,1300);grd.addColorStop(0,'#0c183000');grd.addColorStop(1,'#0a1427');g.fillStyle=grd;g.fillRect(0,800,w,530)
 })
 const geo=new T.CylinderGeometry(79,79,160,128,1,true)
 geo.scale(-1,1,1)
 mesh(scene,geo,new T.MeshBasicMaterial({map:sky,side:T.DoubleSide}),0,6,0)
}
function clockFace(scene){
 const p=node(scene,1.35,2.55,-1.47)
 for(const [r,z,c] of [[.544,0,0x191f26],[.512,.086,0xbe8748],[.481,.10,0x342820]])tube(p,0,0,z,r,r,.12,c,60).rotation.x=PI/2
 const face=surface(512,512,g=>{
  g.translate(256,256);g.fillStyle='#ffe7b6';g.beginPath();g.arc(0,0,248,0,2*PI);g.fill()
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#34251f';g.font='bold 47px Georgia'
  for(let i=1;i<=60;i++){
   g.save();g.rotate(PI/30*i);g.fillRect(-2,-241,i%5?3:6,i%5?10:21);g.restore()
   if(!(i%5))g.fillText(i/5,192*Math.sin(PI/30*i),-192*Math.cos(PI/30*i))
  }
  g.font='700 23px Title';g.fillText('K A L P A',0,100)
 })
 decal(p,face,.943,.943,0,0,.167)
 const minute=node(p,0,0,.175),hour=node(p,0,0,.18)
 box(hour,0,.105,0,.038,.31,.009,0x1e1b1c);box(minute,0,.149,0,.019,.418,.009,0x1e1b1c)
 ball(p,0,0,.2,.03,.03,.014,0x9c3219)
 const bob=node(p,0,-.368,.15)
 box(p,0,-.856,-.025,.57,1.27,.188,0x523529,.04)
 box(p,0,-.935,.078,.467,.975,.039,0x1d1b23,.022)
 for(const y of [-1.49,-1.417])box(p,0,y,.046,.66,.068,.24,0x99542b,.017)
 for(const d of [-1,1])box(p,.251*d,-.928,.112,.034,1.007,.063,0xa16b36)
 box(bob,0,-.38,0,.026,.755,.02,0xdca458)
 for(const [r,z,c] of [[.14,0,0xbd752e],[.112,.032,0xf2bd61],[.041,.05,0xcd8a39]])ball(bob,0,-.764,z,r,r,.038,c)
 return (m,t)=>{bob.rotation.z=.116*Math.sin(t*Math.PI/.79);minute.rotation.z=-m*PI/30;hour.rotation.z=-(4+m/60)*PI/6}
}
export function buildStand(scene){
 backdrop(scene)
 const r=rng(3877),decor=node(scene),b=new Batch(),X=(...v)=>b.box(...v)
 const shadow=surface(128,128,g=>{
  const gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'#0b051cdd');gr.addColorStop(.57,'#0a061966');gr.addColorStop(1,'#05030e00');g.fillStyle=gr;g.fillRect(0,0,128,128)
 })
 const atFeet=(p,x,z,w,d,y=.007)=>{
  const o=decal(p,shadow,w,d,x,y,z);o.rotation.x=-PI/2;o.material.depthWrite=false;o.material.alphaTest=.001;return o
 }
 const gl=surface(256,256,g=>{
  const grad=g.createRadialGradient(128,128,0,128,128,128)
  for(const [t,c] of [[0,'#fff8d4f4'],[.065,'#ffc97695'],[.27,'#ffbe7145'],[.58,'#ffb35d19'],[1,'#f4983e00']])grad.addColorStop(t,c)
  g.fillStyle=grad;g.fillRect(0,0,256,256)
 })
 function glow(x,y,z,w,col=0xffdaa6,opacity=.73){
  const q=new T.Sprite(new T.SpriteMaterial({map:gl,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}))
  q.position.set(x,y,z);q.scale.setScalar(w);scene.add(q)
 }
 const moon=ball(scene,-25.4,11.7,-42,1.36,1.36,1.36,basic(0xffefcf))
 glow(-25.2,11.75,-41.9,15,0xb7daff,.55)
 const roadMap=painted(1024,1024,(g,w,h)=>{
  g.fillStyle='#515664';g.fillRect(0,0,w,h)
  for(let i=0;i<16;i++)for(let j=0;j<9;j++){
   g.fillStyle='rgba(33,38,46,'+r()*.4+')';g.fillRect(128*j-(i%2)*64,64*i,126,62)
  }
  for(let j=0;j<39000;j++){
   g.fillStyle=r()>.5?'#d4cfb620':'#00000027';g.fillRect(r()*1024,r()*1024,r()*7,1+r()*3)
  }
 })
 roadMap.wrapS=roadMap.wrapT=T.RepeatWrapping;roadMap.repeat.set(11,11)
 const floor=mesh(scene,new T.PlaneGeometry(50,50),new T.MeshPhongMaterial({map:roadMap,shininess:17,specular:0x393f4c}))
 floor.rotation.x=-PI/2
 // Hillside houses, deodars and a row of lamps beyond the forecourt.
 for(let i=0;i<59;i++){
  const x=r()*58-29,z=r()<.7?-10-r()*12:13+r()*7
  const hh=1.7+r()*5,tw=1+r()*2
  X(x,hh*.5-.04,z,tw,hh,2.56,[0x565464,0x63616c,0x896354,0x504557][i%4])
  for(let d of [-1,1]){
   X(x+d*tw*.25,hh+.22,z,tw*.7,.11,2.9,0x303d50,0,0,-d*.39)
   for(let k=0;k<3;k++)X(x+(.28*k-.28)*tw,hh-.72,z+1.29*d,.29,.56,.021,r()<.19?0xf8aa53:0x1d2740)
  }
 }
 const cone=new T.ConeGeometry(1,1,8)
 for(let i=0;i<85;i++){
  const a=r()*PI*2,d=13+r()*14,x=Math.cos(a)*d,z=Math.sin(a)*d,h=3+r()*10
  if(x>-12&&x<10&&z>-8&&z<13)continue
  X(x,h*.38,z,.17,h*.77,.17,0x1b2132)
  for(let m=0;m<14;m++){
   const l=h*(.21-m*.012)
   const fir=cone
   b.shape(fir,x,h*(.39+m*.043),z,l*(.78+r()*.21),h*.292,l*.98,m%3?0x122735:0x1b363b,r()*6)

  }
 }
 for(const [x,z] of [[-7,5],[-4,12],[9,-1],[11,11],[-10,-2]]){
  X(x,2.26,z,.078,4.52,.078,0x262a34);X(x,4.57,z,.39,.15,.39,0x232531);box(scene,x,4.48,z,.33,.054,.33,lit)
  glow(x,4.42,z,2.65)
 }
 // Stone and timber station. Carved wooden braces below a ribbed slate roof.
 X(-1,1.69,-3.22,10.8,3.4,3.1,0x94634a)
 for(let j=0;j<17;j++)for(let i=0;i<19;i++){
  const x=-6.08+i*.559-(j%2)*.26
  X(x,.092+j*.19,-1.651,.55,.184,.15,[0x827266,0x917963,0x735f59,0xa89678,0x968679][Math.floor(5*r())])
 }
 for(let x of [-6.34,-4.26,-1.81,.54,2.17,4.33]){
  X(x,1.69,-1.51,.172,3.38,.226,dark)
  X(x,3.18,.1,.124,.21,3.136,wood)
  b.beam([x,2.55,-1.54],[x,3.21,-.31],.139,.146,wood)
  for(let j=0;j<3;j++)X(x,3.1-j*.071,-.26-j*.125,.2,.071,.45,trim)
 }
 for(let h of [.144,.85,1.88,2.95,3.25])X(-1,h,-1.51,10.85,.092,.23,wood)
 for(const d of [-1,1]){
  X(-1,4.04,-1.07+d*1.57,11.54,.16,3.72,0x323b46,0,d*.43)
  for(let i=0;i<=68;i++)X(-6.71+i*.167,4.136,-1.07+d*1.57,.037,.06,3.74,0x657287,0,d*.43)
 }
 X(-1,4.88,-1.07,11.69,.154,.24,0x4c586b)
 X(-1,3.29,1.63,11.74,.227,.18,wood)
 for(let i=0;i<95;i++)X(-6.7+i*.122,3.21,1.733,.082,.077,.048,i%2?trim:0xe5ac66)
 for(const x of [-5.55,-2.98,-.642,3.29]){
  const w=x===-2.98?2.19:1.54
  X(x,1.522,-1.487,w,1.695,.19,0x241e25)
  for(let k=0;k<4;k++)for(let i=0;i<3;i++)box(scene,x+w*(k-1.5)*.236,1.53+.508*(i-1),-1.375,.21*w,.459,.048,basic(i===0?0x966138:x< -2?0xef9d53:0x72523e))
  X(x,.753,-1.216,w+.113,.1,.56,wood)
 }
 for(let x of [-2.95,.95])X(x,3.32,2.21,.078,.87,.072,wood)
 X(-1,3.7,2.255,4.89,1.04,.16,dark)
 label(scene,-1,3.69,2.347,4.78,.965,'कल्पा बस अड्डा','K A L P A    •    B U S   S T A N D')
 X(-3.025,2.51,-1.221,2.107,.638,.1,wood)
 label(scene,-3.025,2.51,-1.162,2.03,.591,'गरम चाय','CHAI  •  ₹10','#9d341c')
 label(scene,3.23,2.48,-1.201,1.78,.536,'टिकट घर','TICKETS','#193852')
 for(let i=0;i<8;i++){
  const x=-3.9+.251*i,h=.17+r()*.25
  b.cylinder(x,.83+h*.5,-1.18,.081,h,.081,i%3===0?0xc88b46:0x814329)
  b.cylinder(x,.845+h,-1.18,.089,.044,.089,0xb7ae9c)
 }
 for(let i=0;i<=38;i++){
  const x=i*.278-6.32,y=3.16-.325*Math.abs(Math.sin(i/9.5*PI))
  if(i)b.beam([x-.278,3.16-.325*Math.abs(Math.sin((i-1)/9.5*PI)),.04],[x,y,.04],.011,.011,0x231616)
  X(x,y-.118,.04,.187,.219,.013,[0xc24932,0x287086,0xf7d685,0xe59a28,0x398469][i%5],0,0,.093*Math.sin(i))
 }
 for(const x of [-5.64,-2.318,.67,3.52]){
  X(x,3.19,.82,.02,.481,.02,0x1c171a)
  tube(scene,x,2.96,.82,.07,.188,.109,0x43372b,15);ball(scene,x,2.898,.82,.069,.086,.069,lit)
  glow(x,2.891,.88,1.158)
 }
 for(const x of [-6.12,-2.85,3.74]){
  X(x,1.62,1.414,.18,3.28,.18,dark)
  for(let k of [-1,1])b.beam([x,2.46,1.42],[x+k*.639,3.204,1.42],.094,.104,wood)
  X(x,.2,1.414,.293,.4,.293,0x726555)
 }
 // Long waiting bench with through bolts, striped edge and a chai table.
 for(let i=0;i<5;i++)X(-.45,.42,i*.093-.217,2.695,.074,.09,i%2?wood:0x9e5b34)
 for(let i=0;i<4;i++)X(-.45,.63+i*.113,-.256,2.695,.097,.071,i%2?trim:wood)
 for(let x of [-1.5,.601]){
  for(let z of [-.266,.166])X(x,z<0?.52:.215,z,.09,z<0?1.04:.425,.066,0x3c3432)
  X(x,.36,0,.098,.091,.65,0x423e43)
  for(let y of [.626,.982])b.rock(x,y,-.211,.016,.016,.01,0xa29986)
  atFeet(scene,x,0,.55,.99)
 }
 atFeet(scene,0,.5,2,1.48)
 atFeet(scene,0,0,.6,1.5,.461)
 const grain=painted(1200,480,(g,w,h)=>{
  g.fillStyle='#9c5732';g.fillRect(0,0,w,h)
  for(let i=0;i<4400;i++){
   const x=r()*w,y=r()*h
   g.strokeStyle=r()<.4?'#3311092a':'#ffa75f30';g.lineWidth=.2+r()
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-40,y-4,x-99,y,x-240,y+r()*12-6);g.stroke()
  }
  for(let x of [39,w-39])for(let i=0;i<4;i++){const y=i*120+62;g.beginPath();g.fillStyle='#613a21';g.arc(x,y,5,0,PI*2);g.fill()}
  for(let i=1;i<4;i++){g.fillStyle='#44261a';g.fillRect(0,i*120-2,w,4);g.fillStyle='#d79858';g.fillRect(0,120*i+1,w,2)}
 })
 X(-.12,.718,.743,1.45,.074,.513,wood)
 const board=pane(scene,-.12,.756,.743,1.449,.511,grain);board.rotation.x=-PI/2
 board.material=new T.MeshPhongMaterial({map:grain,shininess:21,specular:0x423120})
 for(let x of [-.743,.486])for(let z of [.55,.942])X(x,.354,z,.056,.708,.056,0x4f392e)
 for(let i=0;i<3;i++){
  const x=-1.558+i%2*.482,y=.189+Math.floor(i/2)*.381,z=.817
  for(let l=0;l<3;l++)X(x,y+(l-1)*.108,z,.477,.095,.415,l%2?0xaa6a3a:0xbb7d47)
  for(let d of [-1,1])X(x+d*.18,y,z,.04,.382,.426,0x93522a)
  for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++)b.rock(x+k*.132,y+.163,z+j*.107,.066,.067,.06,k===j?0xce542c:0xaf2521)
 }
 const bus=vehicle('bus',0,true).group
 scene.add(bus);bus.position.set(5.4,0,6.3)
 const doorZ=3.16
 // The bus body recedes at the door. A warm landing, a rear bench and
 // three stair nosings sit behind the folding leaves and grab handles.
 const portal=painted(500,960,(g,w,h)=>{
  g.fillStyle='#43352d';g.fillRect(0,0,w,h)
  g.fillStyle='#dfcd99';g.fillRect(0,0,w,233)
  g.fillStyle='#472c20';g.fillRect(0,124,w,85)
  for(let x of [-25,208,441]){
   g.fillStyle='#152f42';g.fillRect(x,218,220,289)
   g.fillStyle='#28425a';g.fillRect(x+9,228,202,182)
   g.fillStyle='#d3ab68';g.fillRect(x+12,422,202,8)
   for(let y of [333,384]){g.fillStyle='#f2b373';g.fillRect(x+78,y,14,14)}
  }
  for(let x of [0,315]){
   g.fillStyle='#21555b';g.fillRect(x,409,173,216);g.fillStyle='#baa57d';g.fillRect(x,416,173,57)
   g.fillStyle='#386666';g.fillRect(x,582,181,36)
  }
  g.fillStyle='#c7b697';g.fillRect(0,638,w,117)
  for(let i=0;i<6;i++){g.fillStyle='#ad8451';g.fillRect(0,654+i*21,w,4)}
  g.fillStyle='#d59043';g.fillRect(0,814,w,15)
 })
 pane(scene,3.937,1.61,doorZ,1.104,2.64,portal,-PI/2)
 for(const d of [-1,1]){
  X(3.998,1.647,doorZ+d*.54,.257,2.587,.101,0x086460)
  X(3.848,1.69,doorZ+d*.629,.102,2.365,.184,0x192f31)
  X(3.782,1.953,doorZ+d*.639,.036,1.418,.108,0x385364)
  X(3.722,1.422,doorZ+d*.47,.06,1.669,.064,0xffbc5a)
  for(let y of [.606,2.23])X(3.862,y,doorZ+d*.473,.309,.062,.062,0xdda545)
  glow(5.4+d*1.045,.953,1.57,1.223)
 }
 X(3.965,2.955,doorZ,.334,.126,1.241,0x0b4041)
 box(scene,3.815,2.88,doorZ,.093,.065,.762,lit)
 for(let i=0;i<4;i++){
  X(3.396+i*.155,.076+i*.152,doorZ,.179,.149,1.01,0x374247)
  X(3.308+i*.155,.139+i*.152,doorZ,.04,.037,1.01,0xffb335)
 }
 label(scene,5.4,3.057,1.614,2.086,.368,'शिमला','SHIMLA   •   04:45','#15223a').rotation.y=PI
 const clock=clockFace(scene)
 b.add(decor,new T.MeshPhongMaterial({vertexColors:true,specular:0x121212,shininess:12}))
 const light=(x,y,z,c,s,l)=>{
  const pt=new T.PointLight(c,s,l,1.7);pt.position.set(x,y,z);scene.add(pt);return pt
 }
 const key=light(-.85,2.32,1.26,0xffc27e,7.9,4.77)
 light(3.24,2.48,3.16,0xffd986,5.9,5.5)
 light(-3.31,2.5,-.08,0xff9b52,4.35,4)
 const skyLight=new T.HemisphereLight(0xb2cdff,0xab8d89,.82)
 scene.add(skyLight)
 const rim=new T.DirectionalLight(0x94baff,1.38);rim.position.set(3,6,-4);scene.add(rim)
 const fill=new T.DirectionalLight(0xe9efff,.71);fill.position.set(4,3,4);scene.add(fill)
 return {atFeet,clock,skyLight,key}
}

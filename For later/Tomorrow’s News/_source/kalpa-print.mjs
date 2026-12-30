// One sheet for the table, the driver's hands and the full-size reader.
import {routeState} from './news-case.mjs'
import {valley} from './news-art.mjs'
import {rng} from './drive.mjs'
export async function printPaper(ed,book={}){
 const state=routeState(ed,book.previous||0)
 const w=1680,h=1272,r=rng(ed.seed^2242)
 const create=()=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 const paper=create(),g=paper.getContext('2d',{willReadFrequently:true}),blur=create()
 const image=new Image()
 image.src='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(valley().replace('<svg ','<svg width="720" height="222" xmlns="http://www.w3.org/2000/svg" '))
 await Promise.allSettled([image.decode(),document.fonts.load('700 42px Shop','कल की ख़बर'),document.fonts.load('66px Display'),document.fonts.load('700 42px Title')])
 const ink='#25241e',red='#802e1e',t='Title',ser='Georgia,"Times New Roman",serif'
 function block(x,y,a,b,c=ink){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function label(txt,x,y,sz,f=ser,col=ink,align='left',mx=w,weight=400){
  g.fillStyle=col;g.font=weight+' '+sz+'px '+f;g.textAlign=align;g.fillText(txt,x,y,mx)
 }
 const over=(txt,x,y,mx=w)=>label(txt,x,y,34,t,red,'left',mx,700)
 block(0,0,w,h,'#f5edd5')
 block(48,39,1584,6);block(48,52,1584,2)
 label('कल की ख़बर',840,107,52,'Shop',ink,'center',470,700)
 label('Kal Ki Khabar',840,220,127,'Display',ink,'center',842)
 label('MONDAY, 17 OCTOBER',58,138,39,t,ink,'left',370,700)
 label('KALPA   /   KINNAUR',58,185,35,t,red,'left',365,700)
 label(book.morning>1?'EDITION   /   '+String(book.morning).padStart(2,'0'):'MORNING EDITION',1622,138,39,t,ink,'right',364,700)
 label('No. '+ed.seed.toString(36).toUpperCase().padStart(6,'0')+'     •     ₹5',1622,185,33,t,red,'right',352,700)
 block(48,253,1584,4);block(48,263,1584,2)
 over('06:16   /   KARCHAM BEND',53,323)
 label(state.signal?'Convoy will stop':state.held?'Convoy will approach':state.released?'School bus will reach':'Landslide will cut off',47,418,96,'Display',ink,'left',884)
 label(state.signal?'before the bridge':state.held?'the closed crossing':state.released?'bend as rocks fall':'the road to Shimla',47,516,96,'Display',ink,'left',884)
 g.save();g.beginPath();g.rect(52,550,881,315);g.clip()
 if(image.naturalWidth)g.drawImage(image,-15,550,1022,315)
 for(let i=0;i<110;i++)block(50,550+3*i,900,1,'#28200e30')
 g.restore()
 label('The Sutlej crossing at Karcham, looking west.',53,901,29,ser,ink,'left',874,'italic')
 block(52,922,881,2)
 ;['At sunrise, rocks will fall across both lanes','just ahead of the 04:45 bus from Kalpa.',...(state.signal?['Two lights will answer from the far bank.','Only the 04:45 will still be moving.']:['The crew at the lookout will need','a signal to close the far end of the bridge.'])].forEach((s,i)=>label(s,52,974+49*i,43,ser,ink,'left',872))
 block(967,296,2,842)
 function brief(y,by,title,lines){
  over(by,1001,y,621);label(title,997,y+61,55,'Display',ink,'left',632)
  lines.forEach((s,i)=>label(s,1000,y+117+i*44,39,ser,ink,'left',627))
 }
 const fruit=ed.cause===1
 const ordinary=[['Kalpa XI win by a run','Last-ball catch settles the cup.'],['Apple prices hold steady','Growers expect a busy weekend.'],['Shawl fair opens Friday','Eight villages will send weavers.'],['Library reopens today','The new reading room seats 40.']]
 const index=ed.seed%ordinary.length
 function item(y,kicker,title,text){
  label(kicker,1001,y,29,t,red,'left',615,700)
  label(title,999,y+51,49,'Display',ink,'left',627)
  label(text,1001,y+99,37,ser,ink,'left',623)
  block(1000,y+127,626,2)
 }
 item(306,'VALLEY ROUNDUP',...ordinary[index])
 const tow=ed.cause===2
 const stories=[
  [490,'05:32    /    RECKONG PEO',state.truck?tow?'Tow truck will clear depot':'Crew will secure tailgate':tow?'Axle will fail near depot':'Fruit lorry will lose its load',state.truck?'The market road will stay open.':tow?'A queue will form at the school.':fruit?'Traffic will use the school lane.':'Fruit will scatter across the yard.'],
  [665,'05:48    /    DISTRICT OFFICE',state.rider?'Inspector will check in':'Cyclist will go missing',state.rider?'He will travel on the 04:45 bus.':'A road inspector will miss his call.'],
  [842,'05:55    /    SCHOOL DESK',state.held?'School will call the lookout':state.released?'Pupils will arrive at 06:16':'School trip will be delayed',state.held?'All 23 pupils will stay at school.':state.released?'All 23 are due at the fracture.':'All 23 pupils will wait at school.']
 ]
 for(const row of stories)item(...row)
 item(1010,'THE LOCAL PAGE',...ordinary[(index+1+((ed.seed>>>5)%3))%4])
 block(48,1165,1584,5);block(48,1175,1584,2)
 over('VALLEY WEATHER',50,1228)
 label('First light at the old gateway, 06:12. The glow will last less than a minute.',332,1228,38,ser,ink,'left',1286,'italic')
 // A vertical fold, edge wear and uncoated newsprint fibres.
 for(const [x,y,dx,dy] of [[0,0,w,0],[0,0,0,h],[0,0,0,h*.98]]){
  const grad=g.createLinearGradient(x,y,dx,dy)
  for(const [p,c] of [[0,'#73400824'],[.05,'#eee4d500'],[.472,'#78552100'],[.499,'#71441b29'],[.501,'#fffbe074'],[.53,'#78552100'],[.9,'#ba853400'],[1,'#79562320']])grad.addColorStop(p,c)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 const pix=g.getImageData(0,0,w,h),p=pix.data
 for(let i=0;i<p.length;i+=4){
  const v=(r()-.5)*19
  for(let k=0;k<3;k++)p[i+k]+=v
 }
 g.putImageData(pix,0,0)
 const bg=blur.getContext('2d',{willReadFrequently:true});bg.filter='blur(8px)';bg.drawImage(paper,0,0)
 const bb=bg.getImageData(0,0,w,h).data
 const wet=create(),ctx=wet.getContext('2d'),dst=ctx.createImageData(w,h),d=dst.data
 // Intersecting irregular capillary fronts leave a dark perimeter, dilute ink
 // and small separated droplets. Obscured lines are typeset before the spill.
 const stains=[[1272,745,337,110],[1485,716,115,131],[1086,783,105,70],[1461,771,167,78],[867,822,117,46],[697,856,33,26],[1468,527,66,33],[967,965,51,27],[1125,554,31,38],[429,1062,349,50],[554,1080,281,47]]
 for(let i=0;i<130;i++){const size=2+r()**3*18;stains.push([1230+(r()-.5)*853,743+(r()-.5)*654,size,size*(.33+r())])}
 const field=new Float32Array(w*h);field.fill(4)
 for(const [x,y,rx,ry] of stains){
  const k=r()*7
  for(let v=Math.max(0,Math.floor(y-ry*1.4));v<Math.min(h,y+ry*1.4);v++)
   for(let u=Math.max(0,Math.floor(x-rx*1.4));u<Math.min(w,x+rx*1.4);u++){
    const dx=(u-x)/rx,dy=(v-y)/ry,a=Math.atan2(dy,dx),o=v*w+u
    const f=Math.hypot(dx,dy)*(1+.066*Math.cos(5*a+k)+.037*Math.sin(9*a)+.017*Math.sin(22*a)+.012*Math.cos(57*a)+.035*(r()-.5))
    if(f<field[o])field[o]=f
   }
 }
 for(let o=0;o<field.length;o++){
  const i=4*o,u=o%w,v=Math.floor(o/w),f=field[o]
  const ring=Math.abs(Math.hypot((u-1383)/189,(v-734)/181)-1+.019*Math.sin(v*.09))
  const rim=Math.max(0,1-23*ring)*(.14+.34*r())
  if(f>1.05&&rim<.01){d[i]=p[i];d[i+1]=p[i+1];d[i+2]=p[i+2];d[i+3]=255;continue}
  const m=Math.min(1,Math.max(0,(1.05-f)*15)),bleed=m*Math.min(1,Math.max(0,(1.02-f)*6))
  const tea=Math.min(.94,rim+m*(.42+.138*(1-f)+.32*Math.exp(-((f-.98)**2)*710)+.06*Math.cos(u*.068+v*.032)+.11*(r()-.5)))
  for(let k=0;k<3;k++)d[i+k]=(p[i+k]*(1-bleed)+bb[i+k]*bleed)*(1-tea)+tea*[135,63,16][k]
  d[i+3]=255
 }
 ctx.putImageData(dst,0,0)
 return {dry:paper,wet,description:'Monday, 17 October. 06:16. Landslide at Karcham. '+stories.map(row=>row.slice(1).join('. ')).join('. ')+'. First light at the old gateway at 06:12.'}
}

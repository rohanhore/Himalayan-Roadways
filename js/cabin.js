// Himalayan Roadways IV • cabin
window.GHAT.cabin = (()=>{
"use strict";
function cockpit(c,w,h,steer,gear,km,radio,time) {
 const g=c.getContext('2d');w=c.width;h=c.height;g.clearRect(0,0,w,h);
 const box=(x,y,a,b,cl)=>{g.fillStyle=cl;g.fillRect(x,y,a,b)};
 function path(coords,col,lw=0){
  g.beginPath();for(let [x,y] of coords)g.lineTo(x,y);if(!lw){g.closePath();g.fillStyle=col;g.fill()}else{g.lineWidth=lw;g.strokeStyle=col;g.stroke()}
 }
 function circle(x,y,r,col,lw=0){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(!lw){g.fillStyle=col;g.fill()}else{g.lineWidth=lw;g.strokeStyle=col;g.stroke()}
 }
 const black='#11191e',light='#596264',gold='#ffac1c',r=Math.min(w*.141,h*.217);
 let x=w*.615,y=h*1.029;
 g.lineJoin='round';
 const grad=g.createLinearGradient(0,h*.79,0,h);grad.addColorStop(0,'#5b6464');grad.addColorStop(.12,'#273235');grad.addColorStop(.17,'#121b20');grad.addColorStop(.21,'#293437');grad.addColorStop(1,'#0d1416');
 for(let d of [-1,1]){
  let a=d===-1?0:w;path([[a,0],[a-d*.046*w,0],[a-d*.019*w,h*.83],[a,.83*h]],'#202627');
  path([[a-d*.036*w,0],[a-d*.013*w,h*.83]],light,3)
 }
 path([[0,0],[w,0],[w,h*.049],[w*.76,h*.044],[w*.33,h*.049],[0,h*.069]],'#0d191d');
 box(0,0,w,h*.023,'#3c2921');
 for(let i=0;i<55;i++){
  let u=i/54,yy=h*(.05+.036*Math.abs(Math.sin(4*Math.PI*u)));
  circle(u*w,yy,w/92,i%5===2?'#b9280d':'#eb7e0e');circle(u*w-2,yy-2,w/138,i%5===2?'#ec5018':'#ffb92b')
 }
 g.save();g.translate(w*.336,h*.048);g.rotate(.05*Math.sin(time*2.84)-steer*.21);
 for(let i=0;i<15;i++)circle(0,i*h*.009,3,i%3===0?gold:'#732318');
 let yh=h*.151;circle(0,yh,18,black);circle(0,yh,16,gold,3);circle(0,yh,6,'#e35628');for(let j=-3;j<=3;j++)path([[j,yh+17],[j*2.5,yh+51]],j%2?'#fa6b26':'#a52614',3);
 g.restore();
 for(let d of [.05,.54]){
  let u=w*d;path([[u,h*.815],[u+w*.185,h*.742],[u+w*.268,h*.747]],'#191d20',5);
  path([[u+w*.112,h*.744],[u+w*.408,h*.755]],'#171b1d',7)
 }
 path([[0,h*.815],[w*.145,h*.79],[w*.84,h*.79],[w,h*.826],[w,h],[0,h]],grad);
 g.textAlign='center';g.fillStyle=gold;g.font='700 '+Math.min(18,w*.016)+'px Title';
 box(w*.18,h*.854,w*.216,h*.064,black);g.fillStyle=gold;g.fillText('♫   '+radio.toUpperCase(),w*.284,h*.897);
 for(let i=-1;i<=1;i++){
  let a=x+i*r*.78,b=y-r*.65;
  circle(a,b,r*.43,'#10161a');circle(a,b,r*.43,'#6e7979',3);
  for(let j=0;j<26;j++){
   let rad=2.45+j*.179;path([[a+Math.cos(rad)*r*.365,b+Math.sin(rad)*r*.365],[a+Math.cos(rad)*r*.31,b+Math.sin(rad)*r*.31]],j>21?'#ff693d':'#ffc782',2)
  }
  let ang=2.45+4.46*(i===0?km/120:i===1?.77:((km/20)%1)*.39+.27);
  path([[a,b],[a+Math.cos(ang)*r*.32,b+Math.sin(ang)*r*.32]],'#f4552b',4);
  circle(a,b,5,'#d2ad81')
 }
 g.save();g.translate(x,y);g.rotate(steer*.93);
 circle(0,0,r,'#0a1014',r*.164);circle(0,-3,r,'#30393c',r*.108);circle(0,-5,r,'#5a635f',2);
 for(let a of [-.23,Math.PI+.23,Math.PI*.5])path([[0,0],[Math.cos(a)*r,Math.sin(a)*r]],black,r*.163);
 circle(0,0,r*.305,'#172024');circle(0,0,r*.27,'#787775',3);g.restore()
}

return {cockpit};
})();

// Himalayan Roadways IV • audio
window.GHAT.audio = (()=>{
"use strict";
const {clamp}=GHAT.drive;
const horns=['Sleeper melody','Kozhikode long','Triple pressure','Bus stand'];
const tracks=window.GHAT_MUSIC.map(t=>t.title);
const songs=window.GHAT_MUSIC.map(t=>'audio/music/'+encodeURIComponent(t.file));
const samples=['sleeper','kozhikode','twin','stand'].map(n=>'audio/horns/'+n+'.mp3');
const engine='audio/effects/engine.mp3',rush='audio/effects/pass-baraat.mp3',flute='audio/effects/pass-shilpgram.mp3';
const offline=location.protocol==='file:';
async function load(url){
 if(offline)return Uint8Array.from(atob(window.ROAD_AUDIO[url]),c=>c.charCodeAt(0)).buffer;
 const response=await fetch(url);if(!response.ok)throw Error('Audio unavailable');
 return response.arrayBuffer()
}
class Sound{
 constructor(){
  this.ctx=null;this.index=0;this.live=false;this.off=true;this.horn=0;this.hornVolume=.78;this.engineVolume=.72;this.mute=false;this.volume=.27;this.custom=[];this.local=false;
  this.bus=[];this.games=[];this.sfx=[];this.onChange=()=>{};this.warn=()=>{};
 }
 get entries(){return this.local?this.custom.map(x=>x.name.replace(/\.[a-z0-9]+$/i,'')):tracks}
 get title(){return this.off?'Radio off':this.local?this.custom[this.index].name.replace(/\.[a-z0-9]+$/i,''):tracks[this.index]}
 gain(v=1,dest=this.out){const g=this.ctx.createGain();g.gain.value=v;g.connect(dest);return g}
 wake(){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
  if(!window.AudioContext&&!window.webkitAudioContext)return;
  const a=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.out=a.createGain();const comp=a.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;comp.knee.value=14;
  this.out.connect(comp).connect(a.destination);this.out.gain.value=this.mute?0:.82;
  this.engineMix=this.gain(this.engineVolume);this.hornMix=this.gain(this.hornVolume);this.motor=this.gain(0,this.engineMix);this.wind=this.gain(0);this.duck=this.gain(1);this.volumeGain=this.gain(this.volume,this.duck);
  const speaker=a.createBiquadFilter();speaker.type='lowpass';speaker.frequency.value=9600;speaker.connect(this.volumeGain);
  const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=84;hp.connect(speaker);
  const player=this.player=new Audio();player.preload='auto';if(!offline)a.createMediaElementSource(player).connect(hp);else player.volume=this.volume;
  player.onended=()=>{if(!this.live||this.off)return;this.index=(this.index+1)%this.entries.length;this.play();this.onChange()};
  this.loadSong();
  this.sfx=samples.map(s=>load(s).then(b=>a.decodeAudioData(b)).catch(()=>null));
  const loop=(url,node,rate=1)=>load(url).then(b=>a.decodeAudioData(b)).then(b=>{
   const src=a.createBufferSource();src.buffer=b;src.loop=true;src.playbackRate.value=rate;src.connect(node);src.start();return src
  }).catch(()=>null);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1340;lp.connect(this.motor);
  loop(engine,lp).then(src=>this.motorSound=src);
  [rush,flute].forEach(url=>{let gain=this.gain(0,this.duck);this.bus.push(gain);const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=2200;f.connect(gain);loop(url,f,.972)});
  const noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=noise.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  this.noise=noise;
  const wind=a.createBufferSource();wind.buffer=noise;wind.loop=true;
  const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=505;f.Q.value=.48;wind.connect(f).connect(this.wind);wind.start();
  const r=a.createOscillator();r.type='triangle';r.frequency.value=42;r.connect(this.gain(.265,this.motor));r.start();this.idle=r;
  this.echo=a.createDelay();this.echo.delayTime.value=.196;
  const e=a.createBiquadFilter();e.type='lowpass';e.frequency.value=2430;this.echo.connect(e);e.connect(this.gain(.09,this.hornMix));e.connect(this.gain(.22,this.echo))
 }
 loadSong(){
  if(!this.player)return;
  this.player.pause();
  if(this.url)URL.revokeObjectURL(this.url);
  this.url=this.local?URL.createObjectURL(this.custom[this.index]):null;this.player.src=this.url||songs[this.index];
  this.loaded=(this.local?'local':'game')+this.index;
 }
 play(){
  if(!this.player)return;
  if(this.loaded!==(this.local?'local':'game')+this.index)this.loadSong();
  if(this.off||!this.live){this.player.pause();return}
  if(this.player.paused)this.player.play().catch(e=>{if(e.name!=='AbortError'){this.off=true;this.warn('Cannot play this track. Try another MP3.');this.onChange()}})
 }
 choose(i,local=this.local){
  this.wake();this.local=local;this.index=i;this.off=false;this.play();this.onChange()
 }
 import(list){
  const items=[...list].filter(x=>x.type.startsWith('audio/')||/\.(mp3|wav|m4a|flac|ogg|opus|aac)$/i.test(x.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(!items.length){this.warn('Choose audio files such as MP3 or WAV.');return}
  this.custom=items;this.loaded=null;this.choose(0,true)
 }
 next(){
  if(this.off)this.choose(0);
  else if(this.index===this.entries.length-1){this.off=true;this.play();this.onChange()}
  else this.choose(this.index+1)
 }
 balance(){
  if(!this.ctx)return;
  if(offline)this.player.volume=this.mute?0:this.volume*(this.dipped?.16:1);
  const a=this.ctx.currentTime;
  this.out.gain.setTargetAtTime(this.mute?0:.82,a,.014);
  this.hornMix.gain.setTargetAtTime(this.hornVolume,a,.02);
  this.engineMix.gain.setTargetAtTime(this.engineVolume,a,.02);
  this.volumeGain.gain.setTargetAtTime(this.volume,a,.02);
  if(!this.live)this.stopCar();
 }
 stopCar(){
  if(!this.ctx)return;
  for(const g of [this.motor,this.wind,...this.bus])g.gain.setTargetAtTime(0,this.ctx.currentTime,.052)
 }
 setLive(v){this.live=v;this.balance();this.play()}
 async importHorn(file,allow){
  this.wake();if(!file||!this.ctx)return;
  try{
   if(file.size>8e6)throw Error();
   const decoded=await this.ctx.decodeAudioData(await file.arrayBuffer());
   if(decoded.duration>12)throw Error();
   if(!allow())return;horns[4]='My horn';this.sfx[4]=Promise.resolve(decoded);this.horn=4;this.onChange();this.blast()
  }catch{this.warn('Choose a short horn clip under 12 seconds and 8 MB.')}
 }
 async blast(other=false){
  const a=this.ctx;if(!a)return;
  const i=other?(other==='bus'?2:other==='lorry'?1:3):this.horn;
  const b=await this.sfx[i];if(!b){this.warn('Horn audio unavailable');return}
  const now=a.currentTime,src=a.createBufferSource();src.buffer=b;
  if(other)src.playbackRate.value=other==='bus'?.924:other==='lorry'?.82:1.21;
  else if(this.lastHorn){try{this.lastHorn.stop(now+.025)}catch{}}
  const length=Math.min(other?1.6:12,b.duration/src.playbackRate.value);
  const g=this.gain(other?.38:1.23,this.hornMix);
  if(!other){
   if(!this.mute&&this.hornVolume>0){

    if(offline){
     clearTimeout(this.recoverVolume);this.dipped=true;this.balance();
     this.recoverVolume=setTimeout(()=>{this.dipped=false;this.balance()},length*1000+90)
    }
   }
   this.lastHorn=src;const v=this.duck.gain;
   v.cancelScheduledValues(now);v.setTargetAtTime(this.hornVolume>0?.178:1,now,.012);
   v.setTargetAtTime(1,now+length+.035,.16)
  }
  g.gain.setTargetAtTime(0,now+Math.max(.02,length-.052),.013);
  src.connect(g);g.connect(this.echo);src.start(now);src.stop(now+length+.025);
  src.onended=()=>{g.disconnect();if(src===this.lastHorn)this.lastHorn=null}
 }
 fx(type){
  if(!this.ctx)return;
  let a=this.ctx,t=a.currentTime;
  if(type!=='pass'&&type!=='gate'){
   let sound=a.createBufferSource(),filter=a.createBiquadFilter(),g=this.gain(type==='bump'?.28:type==='hiss'?.092:.45);
   sound.buffer=this.noise;filter.type='lowpass';filter.frequency.setValueAtTime(type==='bump'?342:type==='hiss'?3700:1450,t);filter.frequency.exponentialRampToValueAtTime(90,t+.24);g.gain.exponentialRampToValueAtTime(.001,t+(type==='bump'?.22:.57));
   sound.connect(filter).connect(g);sound.start();sound.stop(t+.6);sound.onended=()=>g.disconnect()
  }else if(type==='gate'){
   for(let j=0;j<2;j++){
    const o=a.createOscillator(),g=this.gain(.052),p=t+j*.147;o.frequency.value=1568;o.frequency.linearRampToValueAtTime(1760,p+.071);g.gain.setValueAtTime(.046,p);g.gain.exponentialRampToValueAtTime(.0001,p+.141);o.connect(g);o.start(p);o.stop(p+.16);o.onended=()=>g.disconnect()
   }
  }
 }
 run(sim,gear){
  if(!this.ctx||!this.live||sim.fall)return;
  const a=this.ctx.currentTime,spd=Math.abs(sim.v),rev=clamp((spd-(gear-1)*5.5)/7.5);
  const rate=.7+.51*rev+.116*sim.engine+spd*.006;
  if(this.motorSound)this.motorSound.playbackRate.setTargetAtTime(rate,a,.16);
  this.idle.frequency.setTargetAtTime(49*rate,a,.09);
  this.motor.gain.setTargetAtTime(.134+.126*sim.engine,a,.12);this.wind.gain.setTargetAtTime(spd*.0031,a,.14);
  let vol=[0,0];
  for(const c of sim.vehicles)if(c.type==='bus'){
   let k=c.id===3?1:0;vol[k]=Math.max(vol[k],.35*clamp(1-Math.abs(c.s-sim.s)/48)**2)
  }
  this.bus.forEach((o,i)=>o.gain.setTargetAtTime(vol[i]*this.volume,a,.077))
 }
}

return {horns, tracks, Sound};
})();

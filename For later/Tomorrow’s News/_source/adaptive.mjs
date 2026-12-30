// Keep the HUD at native resolution. Lower only the 3D canvas when frame
// delivery stays slow, with a longer recovery window to avoid oscillations.
export class Resolution{
 constructor(value=1){this.value=value;this.reset()}
 reset(){this.slow=0;this.recover=0;this.severe=0}
 tick(dt){
  if(dt<=0)return false
  this.severe=dt>.116?this.severe+1:Math.max(0,this.severe-2)
  this.slow=dt>.045?this.slow+1:Math.max(-12,this.slow-1)
  this.recover=dt<(this.value<.59?.031:.021)?this.recover+1:Math.max(0,this.recover-3)
  const before=this.value
  if(this.severe>=5&&before>.32)this.value=Math.max(.32,before*.63)
  else if(this.slow>=9&&before>.59)this.value=Math.max(.59,before*.83)
  else if(this.recover>=110&&before<1)this.value=Math.min(1,before+.045)
  if(before===this.value)return false
  this.reset()
  return true
 }
}

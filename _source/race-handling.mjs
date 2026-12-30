// All six buses share this lateral acceleration envelope, in m/s². Braking
// consumes grip, so turning first and stamping on the brake runs wide.
const {min,max,abs,sign}=Math
const bound=(x,limit)=>min(limit,max(-limit,x))
export const limitG=(grip,brakes=0)=>5.28*grip**1.5*(1-.18*min(1,brakes))
export function steerCoach(c,v,request,curve,grip,brakes,dt){
 const speed=abs(v),limit=limitG(grip,brakes)
 const rate=bound(request,limit/max(1,speed))
 // A short squeal at the limit. Raise the threshold on a straight to keep
 // small keyboard corrections quiet.
 const load=abs(rate)*speed/limit,needed=abs(curve)*speed/limit
 const skid=speed>8&&load>.93?min(1,(load-.93)*7+max(0,needed-.83)):0
 c.slip+=(skid-c.slip)*(1-Math.exp(-dt*(skid>c.slip?12:5)))
 c.latG=rate*v
 if(c.slip>.06&&v>0)c.v=max(0,c.v-c.slip*dt*(.63+.95*min(1,needed)))
 return bound(c.heading+(rate-curve)*dt,1.14)
}

// Resolve a coach pair once per physics step. Extra positional passes separate
// a pack against the rail without charging for the same impact repeatedly.
export function coachContact(r,a,b,dt,pass){
 const ds=b.s-a.s,dd=b.d-a.d
 if(abs(ds)>=9.42||abs(dd)>=2.61)return
 const g=r.gp,idx=6*min(a.id,b.id)+max(a.id,b.id)
 const nose=9.42-abs(ds)<=2.61-abs(dd)||abs(dd)<.32
 const fresh=g.clock-g.touches[idx]>.34
 if(!pass){
  g.touches[idx]=g.clock
  if(fresh&&(a===r||b===r))r.hit(10)
 }
 if(nose){
  const front=ds>=0?b:a,tail=ds>=0?a:b
  const closing=max(0,tail.v-front.v)
  if(!pass&&fresh&&closing>.18){
   const kick=min(2.55,.32*closing)
   front.v=min(29.17,front.v+kick)
   tail.v=max(0,tail.v-closing*.89-.83)
   const jolt=(sign(front.d-tail.d)||1)*min(.05,closing*.005)
   front.heading+=jolt;tail.heading-=jolt*.62
   front.jostle=min(.043,.006*closing)
  }
  tail.s=max(0,front.s-9.42)
  if(front.s<9.42)front.s=9.42
  if(tail.v>front.v)tail.v=front.v
  return
 }
 const left=dd>=0?a:b,right=dd>=0?b:a
 const overlap=2.61-abs(dd)
 // A bus already alongside cannot be pushed out of its lane for free.
 // The driver crossing the other's line takes most of the displacement.
 const squeezeL=max(0,left.vx),squeezeR=max(0,-right.vx)
 const weight=(.48+squeezeL)/(.96+squeezeL+squeezeR)
 const lo=-3.035,hi=3.035-2.61
 left.d=min(hi,max(lo,left.d-overlap*weight))
 right.d=left.d+2.61
 if(pass)return
 const hit=min(4,squeezeL+squeezeR)
 for(const c of [left,right]){
  const side=c===left?-1:1
  const into=c===left?squeezeL:squeezeR
  const drag=(2.65+.55*hit+1.33*into)*dt+(fresh?.18+.16*hit+.37*into:0)
  if(c.v>0)c.v=max(0,c.v-drag)
  if(c.heading*side<0)c.heading*=.16
  if(fresh)c.heading+=side*(.012+.008*hit)
  c.vx=c.v*Math.sin(c.heading)
 }
}


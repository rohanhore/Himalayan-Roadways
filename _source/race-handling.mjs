// All six buses share this lateral acceleration envelope, in m/s². Braking
// consumes grip, so turning first and stamping on the brake runs wide.
const {min,max,abs,sign}=Math
const bound=(x,limit)=>min(limit,max(-limit,x))
// The longitudinal share of available grip reduces the lateral budget.
export const limitG=(grip,brakes=0)=>5.55*grip**1.35*Math.sqrt(1-.19*min(1,max(0,brakes))**2)
export function steerCoach(c,v,request,curve,grip,brakes,dt){
 const speed=abs(v),limit=limitG(grip,brakes)
 // Bicycle model, 5.734 m between axles. A progressive tyre response
 // leaves small corrections linear and approaches the grip limit smoothly.
 const demand=abs(request)*speed/limit
 const extra=max(0,demand-.76)
 const load=min(.76,demand)+extra/Math.sqrt(1+(extra/.24)**2)
 const rate=demand>0?request*load/demand:request
 c.steerAngle=speed>.1?bound(Math.atan(5.734*request/v),.36):0
 c.latG=rate*v
 const scrub=min(1,max(0,(demand-load-.04)*2.2))*min(1,max(0,(speed-7)/5))
 c.slip+=(scrub-c.slip)*(1-Math.exp(-dt*(scrub>c.slip?9:5)))
 if(v>0)c.v=max(0,c.v-c.slip*dt*(.34+.54*load))
 return bound(c.heading+(rate-curve)*dt,1.14)
}

// Exact critically damped response over one physics tick, with no overshoot
// on a steady turn. Road disturbances act on the same sprung body.
function spring(c,key,velocity,target,w,dt){
 const x=c[key]-target,v=c[velocity]||0,t=(v+w*x)*dt,k=Math.exp(-w*dt)
 c[key]=target+(x+t)*k
 c[velocity]=(v-w*t)*k
}
export function suspend(c,accel,dt,sway=0,roadPitch=0){
 spring(c,'roll','rollSpeed',bound(c.latG*.012+sway,.092),13,dt)
 spring(c,'pitch','pitchSpeed',bound(accel*.0046+roadPitch+c.jostle,.06),17,dt)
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


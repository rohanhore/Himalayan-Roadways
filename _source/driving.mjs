// Speeds are in m/s internally. Rough sections are charged once per
// continuous stretch, independently for the two vehicles.
export const comfort={2:45,4:65,5:55}
export function surfaceShock(bus,type,speed){
 if(type!==bus.surface){bus.surface=type;bus.warned=false}
 if(!comfort[type]||bus.warned||Math.abs(speed)*3.6<=comfort[type]+1e-6)return false
 bus.warned=true
 return true
}

// Offset is negative on approach, regardless of the traffic direction.
export function slidePace(offset,crossing){
 return Math.sqrt(crossing**2+Math.max(0,-offset-18,offset-13)*6.6)
}
// A single short blast addresses only the nearest oncoming vehicle.
// Keep its timer on the vehicle so repeats never renew a stop or catch
// the next vehicle as it comes into earshot. Units are metres and seconds.
export const hornRange=125, reaction=.30, holdLimit=6, rollingPace=6.8
export function approaching(bus,range=hornRange){
 let nearest=null
 for(const c of bus.fleet){
  if(c.dir!==-1||c.s<bus.s||c.s-bus.s>range)continue
  if(!nearest||c.s<nearest.s)nearest=c
 }
 return nearest
}
export const pullingOut=bus=>bus.d>-.94||bus.vx>.65
export function hornStop(bus,c,dt){
 const age=c.hornAge
 if(age==null||age>=holdLimit)return false
 const passing=pullingOut(bus)
 if(passing)c.movedOut=true
 // A driver who stays left or has merged back releases the other lane.
 if(c.contact||c.s<bus.s||bus.singleLane||(!passing&&(c.movedOut||age>=2.65))){
  c.hornAge=holdLimit
  return false
 }
 c.hornAge=Math.min(holdLimit,age+dt)
 if(!passing||c.hornAge<(c.delay??reaction)||c.hornAge>=holdLimit)return false
 // Keep rolling until the closing distance demands a stop. Once committed
 // let the vehicle finish braking without toggling each frame.
 const v=c.v,closing=Math.max(0,bus.v)
 const mustBrake=17+(v*.5+closing)*v/(c.decel||7.8)
 return c.committed ||= c.s-bus.s<=Math.max(36,mustBrake)
}
export function meetCoach(bus,car,distance,extent,width){
 // Include a short projection of the nose, so a turning bus is seen
 // before its centre crosses the paint. Do not brake for a passing tail.
 const drift=Math.max(0,Math.min(1.35,bus.vx*.52))
 const nose=bus.d+Math.max(0,4.35*Math.sin(bus.heading))+drift
 const margin=car.d-nose-(width+2.5)/2
 if(margin>.74||distance<=-extent)return Infinity
 if(distance<0)return car.v
 if(margin>.24&&nose<.38)return 9.8
 // Leave a bus length as a buffer. Reduce the remaining speed as the
 // range closes, with the actual wheel braking bounded in traffic().
 const closing=Math.max(0,bus.v)
 const room=distance-extent-6.4-.62*closing
 return Math.sqrt(closing*closing+Math.max(0,room)*10.4)-closing
}

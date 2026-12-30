// Route metres (in the direction the player travels). Shallow washes
// taper at both ends, clear of slides, stalls and narrow structures.
export const stretches=[
 [[3525,3635],[6990,7110],[11935,12065],[19595,19695]],
 [[4610,4718],[10005,10120],[14740,14840],[17555,17645]]
]
export const MUD=6
export function depthAt(stretches,s){
 if(!stretches)return 0
 for(const [start,end] of stretches){
  if(s<=start)return 0
  if(s<end){
   const t=Math.min(1,(s-start)/10,(end-s)/10)
   return t*t*(3-2*t)
  }
 }
 return 0
}
export function mudPace(stretches,s,dir,speed){
 if(!stretches)return Infinity
 for(const [start,end] of stretches){
  const ahead=dir>0?start-s:s-end
  if(ahead>55||s<start&&dir<0||s>end&&dir>0)continue
  return Math.sqrt(speed*speed+Math.max(0,ahead)*5.8)
 }
 return Infinity
}
// Rolling resistance grows with speed. Low-speed starts and reversing
// stay easy, even on a grade. The mud never applies a direct HP penalty.
export function drag(speed,depth){
 return depth*Math.min(6.2,speed*speed*.021)
}

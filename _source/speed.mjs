// Let the roadside move faster through the frame without softening it.
// Keep the high valley view steady and give the cab its own wider lens.
export function lensGain(view,intensity,challenge){
 if(!challenge)return intensity*(view===0?3.5:4.2)
 return intensity*[5.8,6.5,4.2,7][view]
}
export function airSpeed(v){
 const f=Math.max(0,Math.min(1,(v-8)/14))
 return f*f*(3-2*f)
}

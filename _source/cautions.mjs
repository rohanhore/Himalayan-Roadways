// Metres are in the direction of travel. Speeds are km/h in both UI and physics.
import {bumps,limits,breakerLimit} from './errands.mjs'
import {END} from './road.mjs'
const surfaces=new WeakMap()
function zones(path){
 if(!surfaces.has(path)){
  const result=[]
  for(let s=0;s<END;s++){
   const limit=limits[path.road.roadKind(path.physical(s))]
   if(!limit)continue
   const last=result.at(-1)
   if(last?.limit===limit&&last.end===s)last.end++
   else result.push({start:s,end:s+1,limit,label:'Rough road'})
  }
  surfaces.set(path,result)
 }
 return surfaces.get(path)
}
const crossings=bumps.map(s=>({start:s-3,end:s+3,limit:breakerLimit,label:'Speed breaker'}))
export function caution(r){
 if(r.auto||r.fall||r.parked||r.result)return null
 const speed=Math.abs(r.v)*3.6
 // Landslides already have a priority speed and lane advisory.
 if(['gravel','block'].includes(r.hazard?.kind)&&r.hazard.s-r.s> -12)return null
 // Even at the top speed this gives more than six seconds to ease off.
 const ahead=Math.min(190,Math.max(135,Math.abs(r.v)*7))
 let best=null
 function consider(x){
  if(!x||x.end<r.s||x.start-r.s>ahead)return
  const d=x.start-r.s
  // Show the nearer hazard, switching early for a lower upcoming limit.
  if(!best||d<=0&&best.dist>0||x.limit<best.limit&&d<=100||
     x.limit===best.limit&&x.label==='Speed breaker'&&d<=85||
     best.dist>0&&d<best.dist&&x.limit<=best.limit)
   best={label:x.label,dist:Math.max(0,Math.ceil(d)),limit:x.limit,over:speed>x.limit+.001}
 }
 for(const x of zones(r.path)){
  if(x.start-r.s>ahead)break
  consider(x)
 }
 if(r.errands)consider(crossings.find(x=>x.end>=r.s))
 return best
}
export function showCaution($,r){
 const a=caution(r),el=$('roadAlert')
 el.hidden=!a
 document.body.classList.toggle('roadAlertOn',!!a)
 if(!a)return null
 const action=a.over?'Slow down':'Maintain'
 const where=a.dist>0?a.dist+' m':'Now'
 const html='<b>'+a.label+' · '+where+'</b><span>'+action+' ≤ '+a.limit+' km/h</span>'
 if(el._shown!==html){
  el.innerHTML=html;el._shown=html
  el.classList.toggle('tooFast',a.over)
 }
 return a
}

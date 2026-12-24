import {valleyRoad as road,deliveries} from './morning-road.mjs'
import {clamp,END} from './road.mjs'

// Each deadline is measured in seconds of driving and service, from pickup.
// Weight sets the share of the grade awarded for condition or ride comfort.
export const jobs={
 apples:{name:'Apples',from:0,to:6,seconds:1315,weight:.7,fragile:.32,
  pickup:'The grower has tied down six crates for Sunni.',good:'The baker saves you a slice of apple cake.',bad:'The baker puts the bruised apples aside for jam.'},
 veg:{name:'Vegetables',from:1,to:2,seconds:215,weight:.35,fragile:.81,
  pickup:'The stallholders in Karcham need their first delivery before the breakfast rush.',good:'The crates are on the stalls before the first customers arrive.',bad:'A vendor starts sorting the crushed tomatoes.'},
 honey:{name:'Honey jars',from:2,to:3,seconds:216,weight:.7,fragile:1.32,extra:true,
  pickup:'Take a case of glass jars to the shop in Jeori.',good:'The shopkeeper counts twelve unbroken jars.',bad:'The bottom of the box is sticky.'},
 school:{name:'School run',from:3,to:4,seconds:254,weight:.75,fragile:1.12,
  pickup:'The children climb aboard. One of them is trying to finish a drawing before the bell in Rampur.',good:'The last row gives you a cheer. The drawing made it in one piece.',bad:'The children ask for a gentler ride tomorrow.'},
 pears:{name:'Pears',from:4,to:5,seconds:174,weight:.6,fragile:1.24,extra:true,
  pickup:'A farmer needs two baskets taken to Luhri.',good:'The fruit seller puts your pears in the front row.',bad:'The fruit seller finds bruises under the top layer.'},
 flowers:{name:'Marigolds',from:5,to:7,seconds:583,weight:.83,fragile:.83,
  pickup:'The wedding party in Shimla is waiting for these garlands. Mind the bumps.',good:'The flowers go straight up over the wedding gate.',bad:'The florist has to restring several garlands.'},
 bread:{name:'Bakery order',from:6,to:7,seconds:303,weight:.44,fragile:.82,
  pickup:'Sunni Bakery sends warm buns for the lunch crowd at Shimla bus stand.',good:'The tea stall serves the first bun maska while it’s still warm.',bad:'The stall owner opens the box to find flattened buns.'}
}
export const target=3.70
export const bumps=[540,1570,2350,3170,3740,5130,6350,7115,8000,9310,10220,10840,11360,12130,13650,14290,15505,16414,17780,18625,19673,20150,20610]
 .filter(s=>!road.bridge(END-s,30)&&!road.tunnel(END-s,30)&&deliveries.every(d=>Math.abs(END-s-d.u)>125))
const limits={2:35,4:46,5:34}
export const extraAt=stage=>Object.keys(jobs).find(id=>jobs[id].extra&&jobs[id].from===stage)
export const copyErrands=data=>data?JSON.parse(JSON.stringify(data)):null
function load(e,id,time){
 e.active.push({id,quality:100,due:time+jobs[id].seconds})
 e.active.sort((a,b)=>a.due-b.due)
}
export function startErrands(){
 const e={active:[],reports:[],optIn:false,notice:'',until:0}
 load(e,'apples',0)
 return e
}
export function depart(r){
 const e=r.errands,id=extraAt(r.stage)
 if(id&&e.optIn){r.elapsed+=8;load(e,id,r.elapsed)}
 e.optIn=false
}
export function score(e){
 const main=e.reports.filter(row=>!jobs[row.id].extra)
 const bonus=e.reports.filter(row=>jobs[row.id].extra&&Number(row.stars.toFixed(2))>=4).length*.1
 const mean=main.reduce((v,x)=>v+x.stars,0)/Math.max(1,main.length)
 return {bonus,total:Number(Math.min(5,mean+bonus).toFixed(2))}
}
export function handoff(r,stop){
 const e=r.errands
 e.notice='';e.until=0
 for(const item of e.active){
  const job=jobs[item.id]
  if(job.to!==stop)continue
  const late=Math.max(0,r.elapsed-item.due)
  const punctual=clamp(1-late/(job.seconds*.38))
  const stars=5*(job.weight*item.quality/100+(1-job.weight)*punctual)
  e.reports.push({...item,late,stars})
 }
 e.active=e.active.filter(item=>jobs[item.id].to!==stop)
 for(const [id,job] of Object.entries(jobs))if(job.from===stop&&!job.extra)load(e,id,r.elapsed)
}
export function damage(r,amount,reason){
 if(amount<=0)return
 const e=r.errands
 for(const item of e.active)item.quality=Math.max(0,item.quality-amount*jobs[item.id].fragile)
 if(amount>.1||e.until<r.elapsed){e.notice=reason;e.until=r.elapsed+(amount>.1?2.1:1)}
}
export function roadWarning(r){
 const b=bumps.find(x=>x>=r.s-4)
 if(b-r.s<108)return 'Raised patch · '+(b>r.s+4?Math.ceil(b-r.s)+' m · ':'')+'30 km/h'
 for(const d of [0,22,44,66]){
  const limit=limits[road.roadKind(r.u-d)]
  if(limit&&Math.abs(r.v)*3.6>limit-3)return 'Rough road · '+limit+' km/h or less'
 }
 return ''
}
export function ride(r,dt,before,brake,turn,type){
 const speed=Math.abs(r.v)*3.6
 const b=bumps.find(x=>x>before-2.867)
 if(b!==undefined&&before<r.s){
  for(const axle of [1,-1]){
   const point=b-axle*2.867
   if(before<point&&r.s>=point){
    r.shock=.39;r.axle=axle
    r.shake=Math.max(r.shake,clamp((speed-17)/91,0,.8))
    damage(r,Math.max(0,speed-30)*.092,'Hard bump')
   }
  }
 }
 const rough=limits[type]
 if(speed>rough)damage(r,(speed-rough)*.049*dt,'Rough road')
 const lateral=Math.abs(turn)*r.v*r.v
 if(lateral>4)damage(r,(lateral-4)*.5*dt,'Fast corner')
 if(brake>7&&speed>9)damage(r,(brake-7)*.84*dt,'Hard braking')
}

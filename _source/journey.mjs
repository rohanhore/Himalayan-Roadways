import * as outwardRoad from './road.mjs'
import {valleyRoad as valley,deliveries} from './morning-road.mjs'
const {END,km,towns,inns,section,stampAt,sight,gaps,frail,bends,openSide,lerp,clamp}=outwardRoad
const reverseRanges=rows=>rows.map(([a,b,d])=>[END-b,END-a,-d]).reverse()
export const outbound={
 night:false,dir:1,km,towns,inns,section,stamp:stampAt,sight,gaps,frail,bends,road:outwardRoad,
 physical:s=>s,side:openSide
}
// 'night' is the terrain-bank flag inherited from V6.8. Daylight follows returnTime.
const back=valley.km.map(s=>END-s).reverse()
const leg=s=>Math.max(0,Math.min(6,back.findLastIndex(start=>start<=s)))
export const schedule=[270,315,375,440,510,570,645,720]
export function returnTime(s){
 const i=leg(s)
 return lerp(schedule[i],schedule[i+1],clamp((s-back[i])/(back[i+1]-back[i])))
}
function morning(s){
 const minutes=Math.floor(returnTime(s)+1e-7)
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
const zones=[[147,'Kalpa bus stand'],[680,'Moonlit bazaar'],[1680,'Kalpa descent'],[2070,'Reckong Peo'],
 [2290,'Tea country'],[2940,'Tea gardens'],[3190,'Valley ropeway'],[3450,'First chai'],[3650,'Hillside tea'],[3910,'First light'],[4570,'Sunrise crossing'],[5160,'Karcham'],
 [5170,'Reservoir bend'],[5500,'Kayak landing'],[5840,'Produce market'],[5990,'Sutlej bank'],[6520,'Valley of flowers'],[6790,'Taranda cliffs'],[7030,'Twin falls'],[7610,'River mist'],[8050,'Jeori'],
 [8510,'Sutlej narrows'],[8940,'Terrace farms'],[9250,'Cliff road'],[10090,'River mill'],[10600,'Sutlej valley'],[11260,'Rampur'],
 [11630,'Apple market'],[12340,'Orchard terraces'],[13030,'The rock cut'],[13560,'Luhri'],[14080,'Luhri crossing'],
 [15150,'Riverside farms'],[15424,'Upper tea slopes'],[15850,'Lake lookout'],[16520,'Canvas camp'],[16900,'Sunni waters'],[17300,'Sunni'],
 [17900,'Pine ascent'],[18570,'Flower market'],[19600,'Cedar ridge'],[20020,'Hill school'],[20520,'Blossom lane'],
 [20860,'Lunch bazaar'],[Infinity,'Shimla bus stand']]
function returnSight(s){
 const m=END-s
 for(const d of deliveries)if(Math.abs(m-d.u)<100)return d.name
 if(Math.abs(m-6790)<95)return 'Flower stalls'
 if(valley.tunnel(m))return m>13000&&m<15000?'Rock gallery':'Rock tunnel'
 if(valley.bridge(m))return Math.abs(m-14110)<14?'Twin Falls bridge':m>13000?'Karcham bridge':'Luhri bridge'
 if(valley.bends.some(c=>Math.abs(m-c)<59))return 'Hairpin bend'
 if(Math.abs(m-14320)<80)return 'Taranda Mata'
 if(Math.abs(m-3530)<65)return 'Cedar temple'
 return zones.find(([end])=>s<end)[1]
}
export const homeward={
 night:true,dir:-1,road:valley,km:back,towns:valley.towns.slice().reverse(),inns:[null,...valley.inns.slice(1).reverse()],
 section:leg,stamp:morning,sight:returnSight,gaps:reverseRanges(valley.gaps),frail:reverseRanges(valley.frail),
 bends:valley.bends.map(c=>END-c).reverse(),physical:s=>END-s,side:s=>-valley.openSide(END-s)
}
export const returnStarts=[
 [0,'Kalpa'],[286,'Temple lights'],[860,'Moonlit hairpins'],[1900,'Reckong Peo'],[2320,'Tea gardens'],
 [2970,'Valley ropeway'],[3280,'First chai'],[3610,'First light'],[4150,'Sunrise crossing'],[4900,'Karcham'],
 [5140,'Kayak landing'],[5540,'Produce market'],[5960,'Valley of flowers'],[6580,'Taranda Mata'],[6790,'Twin falls'],[7190,'River mist'],[7800,'Jeori'],
 [8330,'Sutlej narrows'],[8530,'Terrace farms'],[8920,'Fruit exchange'],[9790,'River mill'],[11000,'Rampur'],[11430,'Apple market'],
 [11960,'Orchard terraces'],[12340,'The rock cut'],[12790,'Marigold market'],[13300,'Luhri'],[13680,'Luhri bridge'],
 [14090,'Flower stalls'],[14500,'Riverside farms'],[15130,'Upper tea slopes'],[15444,'Lake lookout'],[15875,'Canvas camp'],[17100,'Sunni'],
 [17600,'Pine ascent'],[18340,'Flower market'],[18790,'Peach market'],[19880,'Hill school'],[20290,'Blossom lane'],[20860,'Shimla approach']
]

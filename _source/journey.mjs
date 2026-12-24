import {END,km,towns,inns,section,stampAt,sight,gaps,frail,bends,openSide,lerp,clamp} from './road.mjs'

// Terrain features are addressed from Shimla. Trips, AI vehicles, overtakes,
// and the trip log always count metres from the selected terminus.
const reverseRanges=rows=>rows.map(([a,b,d])=>[END-b,END-a,-d]).reverse()
export const outbound={
 night:false,dir:1,km,towns,inns,section,stamp:stampAt,sight,gaps,frail,bends,
 physical:s=>s,side:openSide
}
const back=km.map(s=>END-s).reverse()
const leg=s=>Math.max(0,Math.min(6,back.findLastIndex(start=>start<=s)))
const schedule=[1420,1465,1520,1575,1635,1715,1765,1815]
export function returnTime(s){
 const i=leg(s)
 return lerp(schedule[i],schedule[i+1],clamp((s-back[i])/(back[i+1]-back[i])))
}
function morning(s){
 const minutes=Math.round(returnTime(s))%1440
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
const names={'Kalpa climb':'Kalpa descent','The descent':'Narkanda ascent','Kufri ascent':'Kufri descent','Road works':'Cliff road','Fir ridge':'First light ridge','River road':'Sutlej narrows','Apple country':'Orchard ridge'}
function returnSight(s){
 const m=END-s
 if(m>5330&&m<5550)return 'Dawn lookout'
 if(m>9350&&m<9575)return 'Night market'
 if(m>16370&&m<16570)return 'Karcham bridge'
 if(m>17600&&m<18200)return 'Moonlit bends'
 if(m>15000&&m<15180)return 'Moonfall cascade'
 if(m>2780&&m<2960)return 'Sunrise bend'
 if(m>550&&m<705)return 'Blossom lane'
 const label=sight(m)
 return names[label]||label
}
export const homeward={
 night:true,dir:-1,km:back,towns:towns.slice().reverse(),inns:[null,...inns.slice(1).reverse()],
 section:leg,stamp:morning,sight:returnSight,gaps:reverseRanges(gaps),frail:reverseRanges(frail),
 bends:bends.map(c=>END-c).reverse(),physical:s=>END-s,side:s=>-openSide(END-s)
}
export const returnStarts=[
 [0,'Kalpa'],[286,'Temple lights'],[988,'Peo hairpins'],[2000,'Reckong Peo'],
 [2980,'Moonlit bends'],[4385,'Karcham bridge'],[5000,'Karcham'],[5367,'Rock gallery'],
 [5790,'Moonfall cascade'],[6580,'Taranda Mata'],[7020,'Cliff tunnel'],[8000,'Jeori'],
 [9170,'River road'],[10340,'Sutlej crossing'],[11000,'Rampur'],[11430,'Night market'],
 [12400,'Orchard climb'],[14200,'Apple country'],[15000,'Narkanda'],
 [15436,'Dawn lookout'],[16460,'Deodar mist'],[16945,'Forest temple'],[18000,'Kufri'],
 [18120,'Sunrise bend'],[18670,'Downhill hairpins'],[20030,'Hill school'],
 [20290,'Blossom lane'],[20600,'Morning bazaar'],[20860,'Shimla approach']
]

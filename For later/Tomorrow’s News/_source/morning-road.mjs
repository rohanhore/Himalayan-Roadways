import config from './overnight/route.json' with {type:'json'}
import {band,ease,inns as regular} from './road.mjs'
// World-space metres along an independent terrain. A homebound trip counts
// upwards from Kalpa, while the terrain sampler counts from Shimla.
const {pairs,bridges,caves,plazas,temples}=config
// The same bays drive the scenery, warnings, collisions and traffic merges.
export const deliveries=[
 {u:15320,name:'Produce market',hi:'सब्ज़ी मंडी',color:0x147e85,awning:0xb63729,r:3},
 {u:11930,name:'Fruit exchange',hi:'फल मंडी',color:0xa32c27,awning:0x9e2737,r:3},
 {u:8055,name:'Marigold market',hi:'गेंदा मंडी',color:0xd07924,awning:0xd06317,r:2},
 {u:2060,name:'Peach market',hi:'आड़ू मंडी',color:0x375e9b,awning:0x2f6998,r:3}
]
const km=[0,3900,7700,10000,13200,16100,19100,21000]
const towns=['Shimla','Sunni','Luhri','Rampur','Jeori','Karcham','Reckong Peo','Kalpa']
const hindi=['शिमला','सुन्नी','लूहरी','रामपुर','ज्यूरी','करछम','रिकांग पिओ','कल्पा']
const inns=[null,[3910,'Sunni Bakery','Bun maska & tea','सुन्नी बेकरी',0x7d392a,'#33545d'],
 [7676,'Riverbank Dhaba','Kadhi chawal','नदी किनारा',0x145e66,'#812739'],
 regular[3],[13166,...regular[4].slice(1)],[16085,...regular[5].slice(1)],[19120,...regular[6].slice(1)]]
const bends=pairs.flatMap(([a,b])=>[a,b])
function openSide(s){
 let sign=s>bridges[0][0]&&s<bridges[1][0]?1:-1
 for(const [a,b] of pairs)if(s>=a&&s<=b)sign*=-1
 return sign
}
const bridge=(s,w=0)=>Math.abs(s-14110)<=13+w||bridges.some(([a,l])=>Math.abs(s-a)<=l*.5+w)
const tunnel=(s,w=0)=>caves.some(([a,b])=>s>=a-w&&s<=b+w)
function town(s,d=0){
 let z=0
 for(const [m,r,k] of plazas)if(k*d>=0&&Math.abs(s-m)<r+19)z=Math.max(z,ease(r+19,r+2,Math.abs(s-m)))
 return z
}
const segments=(a,len)=>a.map(x=>[x,x+len,openSide(x)])
const gaps=segments([573,1863,2691,4524,6048,7416,9213,11610,12414,15120,17073,18519,20259],39)
const frail=segments([750,1191,2235,2814,3747,4788,5226,6504,7863,8241,8754,9687,10425,11298,12105,12804,14205,14412,15864,17460,18927,20529],33)
const brokenRail=s=>gaps.find(([a,b])=>s>=a&&s<b)
const weakAt=s=>frail.find(([a,b])=>s>=a&&s<b)
const patches=[[521,648,4],[963,1062,5],[1830,1953,2],[2300,2500,4],[2770,2910,5],[3435,3645,1],
 [4135,4320,4],[4600,4800,1],[5188,5340,4],[5760,5920,2],[6600,6700,5],[7325,7540,4],[8200,8360,5],
 [8740,8850,4],[9240,9330,2],[10400,10600,5],[11400,11760,4],[12190,12330,2],[12650,12850,4],
 [13410,13522,4],[13840,14110,1],[14470,14660,5],[14810,14910,2],[15390,15546,4],[15890,16000,1],
 [16700,16800,4],[17100,17230,2],[17450,17540,4],[18200,18300,1],[18590,18740,4],[19000,19200,1],
 [19490,19565,5],[19765,19920,4],[20220,20350,4]]
const roadKind=s=>{
 if(bridge(s))return 3
 for(const [a,b,k] of patches){if(s<a)break;if(s<b)return k}
 return s<490||s>20580||town(s)>.36?1:0
}
const reveal=s=>Math.max(...pairs.map(([a,b])=>band(s,a+83,b-94,84)),band(s,4500,4920,105),band(s,11245,11800,90),.93*band(s,14555,14960,103),.68*band(s,18175,18536,82),.67*band(s,14096,14129,50))
export const valleyRoad={...config,km,towns,hindi,inns,bends,openSide,bridge,tunnel,town,gaps,frail,brokenRail,weakAt,roadKind,reveal}

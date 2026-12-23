import routeInfo from './route.json' with {type:"json"}
export const {pairs,caves,bridges,temples,plazas,damU}=routeInfo
export const towns=['Shimla','Kufri','Narkanda','Rampur','Jeori','Karcham','Reckong Peo','Kalpa']
export const hindi=['शिमला','कुफरी','नारकंडा','रामपुर','ज्यूरी','करछम','रिकांग पिओ','कल्पा']
export const km=[0,3000,6000,10000,13000,16000,19000,21000]
export const END=21000
export const section=s=>Math.max(0,Math.min(6,km.findLastIndex(x=>x<=s)))
export const timeAt=s=>{let i=section(s);return 900+45*(i+(s-km[i])/(km[i+1]-km[i]))}
export const stampAt=s=>{let n=Math.round(timeAt(s));return Math.floor(n/60)+':'+String(n%60).padStart(2,0)}
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)),lerp=(a,b,t)=>a+(b-a)*t
export const ease=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
export const band=(s,a,b,w=20)=>ease(a-w,a,s)*ease(b+w,b,s)
export const town=(s,d=0)=>{let f=0;for(let [m,r,k] of plazas)if(k*d>=0&&Math.abs(s-m)<r+19)f=Math.max(f,ease(r+19,r+2,Math.abs(s-m)));return f}
export const tunnel=(s,t=0)=>caves.some(([a,b])=>s>=a-t&&s<=b+t)
export const bridge=(s,t=0)=>bridges.some(([a,w])=>Math.abs(s-a)<=w/2+t)
export function openSide(s){
 let side=s>10530&&s<16470?1:-1;
 for(let [a,b] of pairs)if(s>=a&&s<=b)side*=-1
 return side
}
export function reveal(s){
 let a=0;for(let [l,r] of pairs)a=Math.max(a,band(s,l+98,r-110,82),band(s,r+114,r+209,94))
 return Math.max(a,.67*band(s,2544,2579,52),band(s,9160,9230,106),band(s,11220,11300,121),band(s,17080,17147,130))
}
// Measured along the centreline, independent of how fast the coach travels.
export const repairs=[
 [534,683,4],[1050,1210,2],[1355,1442,4],[1604,1790,5],[2014,2162,4],[2310,2445,2],
 [2700,2891,4],[3239,3416,5],[3712,3901,4],[4200,4385,2],[4640,4876,4],[5191,5450,5],
 [5690,5854,2],[6086,6275,4],[6660,6796,5],[7133,7250,2],[7448,7715,4],[7803,8020,5],
 [8400,8625,4],[8741,8972,2],[9210,9395,5],[9580,9780,4],[10634,10848,4],[11147,11316,2],
 [11600,11864,5],[12261,12523,4],[12609,12784,2],[13220,13545,2],[13545,13697,4],
 [13966,14149,5],[14439,14620,4],[14620,14970,2],[14970,15080,5],[15227,15390,4],
 [15620,15837,5],[16053,16224,2],[16582,16809,4],[16973,17127,5],[17529,17709,4],
 [17850,18130,2],[18453,18697,4],[19256,19364,5],[19888,20060,4]
]
// Surface, traction, camera vibration, tyre noise, scenic drive speed limit in m/s.
export const surfaceInfo=[
 ['Asphalt',1,.005,.012,25],['Worn asphalt',.94,.016,.025,25],
 ['Loose gravel',.72,.048,.069,10.8],['Bridge deck',1,.005,.03,25],
 ['Patched tarmac',.89,.023,.037,15.3],['Rutted earth',.80,.035,.054,12.8]
]
export function roadKind(s){
 if(bridge(s))return 3;
 for(const [start,end,type] of repairs){if(s<start)break;if(s<end)return type}
 if(s<640||(s>3810&&s<4450)||(s>6230&&s<6730)||(s>7920&&s<8490)||(s>9330&&s<10230)||(s>11245&&s<12234)||(s>12730&&s<13170)||(s>15110&&s<15340)||(s>18300&&s<19140)||s>20130)return 1;
 return 0
}
export const roadNames=surfaceInfo.map(t=>t[0])
export const bends=pairs.flatMap(p=>p.slice(0,2))
export function sight(s){
 if(tunnel(s))return 'Rock tunnel'
 if(bridge(s))return s>13000?'Karcham bridge':'Sutlej crossing'
 for(let [c] of temples)if(Math.abs(c-s)<60)return c===3972?'Forest temple':c===14320?'Taranda Mata':'Kalpa temple'
 if(s>=782&&s<925)return 'Hill school'
 if(s>=1418&&s<1516)return 'Roadside shrine'
 if(s>=2480&&s<2610)return 'Cricket ground'
 if((s>6190&&s<6460)||(s>6585&&s<6820)||(s>7750&&s<7930))return 'Apple orchards'
 if(bends.some(c=>Math.abs(c-s)<58))return 'Hairpin bend'
 return [[208,'Shimla bus stand'],[518,'Shimla bazaar'],[1250,'Hill road'],[2400,'Kufri ascent'],[3130,'Kufri'],[4740,'Deodar forest'],[5800,'Fir ridge'],[6180,'Narkanda'],[6800,'Apple country'],[8770,'The descent'],[9740,'Sutlej valley'],[10410,'Rampur bazaar'],[11100,'Rampur outskirts'],[12770,'River road'],[13110,'Jeori'],[14500,'Taranda cliffs'],[15000,'Road works'],[15250,'Cascade'],[15850,'Rock gallery'],[16700,'Karcham'],[18700,'Kinnaur valley'],[19140,'Reckong Peo'],[20500,'Kalpa climb'],[20900,'Kalpa village'],[Infinity,'Kalpa bus stand']].find(a=>a[0]>s)[1]
}

// Missing sections are shared by the rail geometry, HUD and collision checks.
export const gaps=[1323,4428,5856,7509,9081,11715,14529,17190,20262].map(s=>[s,s+42,openSide(s)])
export function brokenRail(s){return gaps.find(([a,b])=>s>=a&&s<b)}

// Seconds from one bus stand to the next, including the final climb.
export const legSeconds=[205,220,275,190,225,220,155]
export const carryMax=12
// The turnout positions refer to the physical plazas, a few metres from each stop.
export const inns=[
 null,
 [3010,'Snowview Dhaba','Chai & pakoras','स्नोव्यू ढाबा',0x295b60,'#8b2919'],
 [6010,'Apple Valley Café','Apple juice & parathas','एप्पल वैली',0x993a32,'#155239'],
 [9978,'Satluj Bhojanalaya','Rajma chawal','सतलुज भोजनालय',0x21547b,'#124777'],
 [12986,'Pahadi Dhaba','Maggi & chai','पहाड़ी ढाबा',0x185459,'#902616'],
 [15940,'Sangam Dhaba','Siddu','संगम ढाबा',0x753423,'#88351b'],
 [18930,'Kinnaur Kitchen','Thukpa','किन्नौर रसोई',0x194739,'#13514e']
]
export const blossoms=[[527,670],[1119,1219],[1552,1654],[2645,2720],[3142,3234],[4112,4190],[4780,4840],[5475,5632]]
export const bloomAt=s=>blossoms.findIndex(([a,b])=>s>=a&&s<b)
export const frail=[966,1749,2805,4164,5598,6297,7380,8715,9576,11097,12129,13227,14154,15021,16911,17985,19296,20403].map(a=>[a,a+36,openSide(a)])
export const weakAt=s=>frail.find(([a,b])=>s>=a&&s<b)
export const meals={skip:0,chai:5,meal:12,repair:10,both:18}

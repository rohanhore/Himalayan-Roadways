// A slip remembers the first version of Monday. The new headline can change.
export const causes=['Search van','Freight diversion','Breakdown queue']
export const changes=['The inspector checked in. No search van took the school lane.','The lorry lane is open. Traffic can bypass the school again.','The axle failed, but a tow cleared the queue before school.']
export const chapter=b=>b.morning===1?1:b.previous&4?4:b.previous&3?3:2
export const chapterName=b=>['','Just Another Monday','Déjà Vu','The Butterfly Effect','The Other Side'][chapter(b)]
export const stopMask=e=>e.cause===2?3:1<<e.cause
export const actions=e=>['Give the inspector a lift',e.cause===2?'Radio for a tow':'Secure the tailgate','Show the stop order','Signal the lookout']
export const location=(e,i)=>[e.origin,'Reckong Peo','Tea garden school','River lookout','Karcham bend'][i]
export const closeTo=(e,i,s)=>e[['bike','truck','school','star'][i]]-s
export const paint={Mustard:0xffb821,Blue:0x348aff,Red:0xff3831,Green:0x23cb75,White:0xffffff,Yellow:0xffed33,Orange:0xff8400}
export const roadAction=(j,i,kind,distance,speed,d)=>{
 if(j.book.morning<2||j.race||j.approach||j.landslide||distance< -9)return false
 if(kind==='horn')return i===1&&j.ed.cause!==2&&distance<=(j.book.memory&2?172:103)&&distance>22&&!j.spilled
 return kind==='stop'&&Math.abs(speed)*3.6<=3&&distance<=39&&d<-.3
}
export function compose(e,pick,shuffle){
 const coats=['Mustard','Blue','Red','Green'],bags=['Saffron','Turquoise','Violet','Crimson']
 e.coat=pick(coats);e.helmet=pick(['White','Orange','Blue','Yellow'])
 e.stripe=pick(coats);e.plate=pick(['3167','7251','0843','4902']);e.schoolStripe=pick(coats)
 e.post=pick(['Jangi','Akpa','Powari','Tapri'])
 const q=(prompt,options,detail,key=0)=>({prompt,answer:options[key],options:shuffle([...options]),detail})
 const bag=pick([false,true])
 const trigger=['The inspector missed a call','A lorry lost its fruit','A broken axle blocked traffic'][e.cause]
 const cleared=['The rider checks in','The market crew clears the road','The tow crew clears the road'][e.cause]
 return [
 q(bag?'What colour was the cyclist’s satchel?':'Which jacket did the cyclist wear?',bag?bags:coats,'The missing inspector was last seen at the '+e.origin.toLowerCase()+'. His satchel holds a signed closure order.',(bag?bags:coats).indexOf(bag?e.colour:e.coat)),
 q('Which emblem was on the fruit lorry?', ['Sun','Crescent','Kite','Star'],e.cause===2?'The inspector can call recovery ahead of the breakdown.':'You know which driver to warn. One blast from farther back will do it.',['Sun','Crescent','Kite','Star'].indexOf(e.mark)),
 q('What held up the school bus the first time?', [...causes,'Road repairs'],cleared+'. That puts the children on the road four minutes too early. Hold them at the gate.',e.cause),
 q('The road office missed a check-in. Who never made it to work?',['The stranded rider','The lorry driver','The school driver','The conductor'],'The cyclist is the missing inspector. His order covers both approaches to Karcham.'),
 q(e.cause===2?'A wheel has folded under the lorry. What will clear the lane?':'A lorry loses its load. What needs checking?',[e.cause===2?'A recovery truck':'The rear latch','The tyre pressure','The fuel pump','The loading permit'],changes[e.cause]),
 q('Why did the children survive the first Monday?',['They left late','They took another bridge','School was closed','They arrived early'],trigger+'. The delay kept them away from the slide.'),
 q('Which action protects the children without causing another accident?',['Hold the bus at school','Send it before the convoy','Wave it across the bridge','Block the market road'],'The inspector’s order keeps the school bus parked. The driver can call the lookout.'),
 q('The school driver called the lookout. Who can stop the far queue?',['Sultaj Star’s crew','The market porter','The school conductor','The recovery team'],'The lookout has a clear line to the convoy. Send the two groups of flashes.'),
 q('The order says “both approaches”. Where should the 04:45 wait?',['Before the fracture','On the bridge','Beside the loose rocks','Beyond the crossing'],'Stop in the striped bay. The hill will still fall.')
 ]
}

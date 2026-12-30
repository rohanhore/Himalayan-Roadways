import {jobs,extraAt,score,target} from './errands.mjs'
const fmt=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const time=s=>s<0?'+'+fmt(Math.ceil(-s)):fmt(Math.ceil(s))
const quality=x=>Math.round(x.quality)+'%'
function stars(value){
 return '<span class="rating"><span aria-hidden="true" style="--grade:'+value*20+'%">★★★★★</span> '+value.toFixed(2)+'</span>'
}
function summary(e){
 if(!e.reports.length)return ''
 const {total,bonus}=score(e)
 return '<div class="billTotal">Route rating '+stars(total)+'</div>'+(bonus?'<small>Extra jobs earned +'+bonus.toFixed(2)+' · Maximum 5 stars.</small>':'')
}
function manifest(r,live){
 return r.errands.active.map(x=>{
  const j=jobs[x.id],t=x.due-r.elapsed
  return '<div class="parcel"><b>'+j.name+'</b><span>'+(live?'':' → ')+r.path.towns[j.to]+'</span><b>'+quality(x)+'</b><time class="'+(t<=30?'low':'')+'">'+time(t)+'</time></div>'
 }).join('')
}
export function errandHud($,r){
 const el=$('manifest'),e=r.errands
 el.hidden=!e
 if(!e)return
 const msg=e.until>r.elapsed?e.notice:''
 const {total}=score(e)
 const delivered=e.reports.length?'<div class="deliveryHead"><b>Delivered · '+e.reports.length+'</b><strong>★ '+total.toFixed(2)+' / 5</strong></div><div class="deliveries">'+e.reports.map(x=>'<span>'+jobs[x.id].name+(jobs[x.id].extra?' +':'')+' <b>★ '+x.stars.toFixed(2)+'</b></span>').join('')+'</div>':''
 const html='<div class="tripHead"><b>'+(msg||'On board')+'</b><span>'+ (msg?'Condition ↓':'Due in')+'</span></div>'+manifest(r,true)+delivered
 if(el._shown!==html){el.innerHTML=html;el._shown=html;el.classList.toggle('warn',!!msg)}
}
export function receipt($,r,check,done,won){
 const el=$('receipt'),e=r.errands
 el.hidden=!e
 if(!e)return
 const town=r.path.towns,stop=won?7:r.stage
 if(check){
  $('title').textContent=town[stop]
  $('chapter').textContent='Morning Errands  /  '+r.path.stamp(r.s)
  $('desc').textContent=r.path.inns[stop][1]+'  ·  Next stop at '+town[stop+1]
  $('serveInfo').textContent='Service time counts toward every open deadline.'
 }else if(done&&won){
  $('title').textContent=score(e).total>=target?'Morning well spent':'Room to improve'
  $('chapter').textContent='Morning Errands  /  Shimla · 12:15 PM'
  $('desc').textContent='Five errands complete. '+(score(e).total>=target?'You met the 3.70-star target.':'Aim for 3.70 stars. Slow down before speed breakers and leave time for stops.')
 }
 let html=check?'':summary(e)
 for(const item of e.reports){
  const j=jobs[item.id]
  if(check&&j.to!==stop)continue
  const response=item.quality<75?j.bad:item.late>0?('You kept '+(item.id==='school'?'the teacher':'the customer')+' waiting, but the '+(item.id==='school'?'ride was smooth.':'order arrived in good shape.')):j.good
  html+='<div class="drop"><div><b>'+j.name+(j.extra?' · Extra':'')+'</b>'+stars(item.stars)+'</div><small>'+town[j.to]+' · '+quality(item)+(item.id==='school'?' comfort':' condition')+' · '+(item.late?Math.ceil(item.late)+' s late':'On time')+'</small>'
  if(check||won&&j.to===7)html+='<div class="reply">'+response+'</div>'
  html+='</div>'
 }
 if(!done){
  for(const x of e.active){
   const j=jobs[x.id]
   if(check&&j.from===stop)html+='<div class="reply"><strong>On board · '+j.name+'</strong><br>'+j.pickup+'</div>'
  }
  html+='<div class="loadList">'+manifest(r,false)+'</div>'
  const id=check&&extraAt(stop)
  if(id)html+='<label class="extra"><input type="checkbox" id="extraJob"><span><b>Extra · '+jobs[id].name+' (+8 s)</b><br>'+jobs[id].pickup+' Earn 4 stars for a +0.10 bonus.</span></label>'
 }
 el.innerHTML=html
 const select=$('extraJob')
 if(select){
  select.checked=e.optIn
  select.onchange=()=>{e.optIn=select.checked;select.blur()}
 }
}

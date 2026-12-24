import {returnTime} from './journey.mjs'
import {timeAt} from "./road.mjs"
import {parseBlob} from 'music-metadata'

export const stations=[
 ['91.2 FM','Pahaadi Beats','pahaadi'],['94.3 FM','Musafir','musafir'],
 ['98.6 FM','Purani Yaadein','yaadein'],['TAPE','My Cassette'],['NH 05','Roadways Originals']
]
export function fileInfo(name){
 const base=name.split('/').pop().replace(/\.[^./]+$/,'').replaceAll('_',' ').trim()
 const clean=base.replace(/^\d{1,3}[.\s-]+(?=\S)/,'')
 const parts=clean.split(/\s+[-–—]\s+/)
 return parts.length>=2?{artist:parts.shift(),title:parts.join(' – ')}:{title:clean,artist:''}
}
export function tracks(files,audio){
 return [...files].filter(f=>f.size&& !f.name.startsWith('.')&&
   (/\.(mp3|m4a|wav|wave|aac|flac|opus|ogg|oga|webm)$/i.test(f.name)||f.type.startsWith('audio/')&&audio.canPlayType(f.type)))
  .sort((a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name,undefined,{numeric:true}))
  .map(file=>({...fileInfo(file.name),file}))
}
export async function tags(file,base){
 try{
  const {common}=await parseBlob(file,{skipCovers:true,duration:false})
  return {title:common.title?.trim()||base.title,artist:common.artist?.trim()||common.artists?.join(', ')||base.artist}
 }catch{return base}
}

// Only fire an hour the bus actually travels through. A jump to a later
// departure (including a sprint segment) starts a new observation interval.

export const slots=['1500','1600','1700','1800','1900','2000']
// The noon clip doubles as the Shimla arrival. Only the finish screen can request it.
export const morningSlots=['0500','0600','0700','0800','0900','1000','1100','1200']
export function cueAt(previous,current,morning=false){
 if(morning){
  const now=returnTime(current),last=previous==null?now:returnTime(previous)
  const hour=Math.floor(now/60)
  if(hour>=5&&hour<=11&&(previous==null?now===hour*60:last<hour*60))return String(hour).padStart(2,'0')+'00'
  return
 }
 const now=timeAt(current),hour=Math.floor(now/60)
 if(hour<15||hour>20)return
 const boundary=hour*60
 if(previous==null?now===boundary:timeAt(previous)<boundary)return hour+'00'
}

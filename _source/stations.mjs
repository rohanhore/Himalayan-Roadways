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
// Trigger on crossings so jumping into an evening leg never plays a backlog.
export function cueAt(start,end,mist,band){
 const marks=[[2470,'kufri'],[3550,mist?'forest':null],[5820,'orchard'],[9440,'rampur'],[10110,'river'],[13660,band===2?'dusk':'evening'],[19170,'night'],[20625,'kalpa']]
 return marks.find(([m])=>start<m&&end>=m)?.[1]
}

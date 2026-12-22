// Classic worker so that Windows and Mac archives can use exactly the same geometry.
self.window=self;
importScripts('three.js?v=4','drive.js?v=4','mesh.js?v=4','sections.js?v=4');
self.onmessage=event=>{
 const packet=GHAT.sections.section(event.data);
 const transfer=[];
 for(const part of packet.chunks){
  transfer.push(part.index.buffer);
  for(const attr of Object.values(part.attributes))transfer.push(attr.buffer)
 }
 postMessage(packet,transfer)
};

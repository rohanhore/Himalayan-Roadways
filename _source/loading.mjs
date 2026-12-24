// Frames rendered by the game camera. Both are inline before WebGL starts.
import fs from 'node:fs'
export function loadingScene(){
 const still=(name,cls)=>'<div class="vista '+cls+'" style="background-image:url(data:image/webp;base64,'+fs.readFileSync('assets/'+name+'.webp').toString('base64')+')"></div>'
 return `<div id="loader" role="status">
 <div class="travelArt" aria-hidden="true">${still('first-pass','firstSky')}${still('sunrise','lastSky')}<div class="vapour"></div></div>
 <div class="loadType"><div class="loadWordmark">Himalayan Roadways</div>
 <strong>Preparing the road<br>to <span class="firstSky">Kalpa</span><span class="lastSky">Shimla</span></strong>
 <div class="loadLine"><i></i></div><small id="loadStatus">Setting out…</small></div>
 </div>`
}

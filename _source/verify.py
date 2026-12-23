from pathlib import Path
import re,base64,json
html=Path('../index.html').read_text()
assert 'Test local queue' not in html and 'Render cut' not in html and 'KalpaFrames' not in html and 'QA impact' not in html and 'QA service' not in html
assert not re.search('<(?:script|link|img|audio|video) [^>]*(?:src|href)=',html)
for k in ['land','tri','trees','edge','houses','track','wet','shade','bars','water']:
 x=re.search('"'+k+'":"(.*?)"',html)[1]
 assert base64.b64decode(x)==Path(k+('.bin' if k=='track' else '.gz')).read_bytes()
for key in ['apple','sky','pine','rock']:
 assert base64.b64decode(re.search(chr(34)+key+chr(34)+':"(.*?)"',html)[1])==Path('assets/'+key+'.webp').read_bytes()
for name,path in [('engine','effects/motor.mp3'),('horn','horns/short.mp3'),('kufri','music/Kufri-Swing.mp3'),('sutlej','music/Sutlej-Afterglow.mp3')]:
 assert base64.b64decode(re.search('"'+name+'":"(.*?)"',html)[1])==Path('assets/audio/'+path).read_bytes()
assert 'Shimla to Kalpa' in html and 'Take the wheel' in html and 'Watch the drive' in html
assert 'Beat the Clock' in html and 'Beat the time' not in html
assert 'Meal &amp; repair' in html and 'id="service"' in html
assert 'QA impact' not in html and 'Render cut' not in html
assert 'Pahaadi FM' in html and 'iframe_api' not in html and 'Kufri Swing' in html and 'Sutlej Afterglow' in html
rj=json.loads(re.search(r'"rj":(\{[^}]+\})',html)[1])
assert len(rj)==20 and 'My Cassette' in html and 'webkitdirectory' in html
for key,data in rj.items():
 assert base64.b64decode(data)==Path('../music/rj/'+key+'.mp3').read_bytes()
assert base64.b64decode(re.search('"tune":"(.*?)"',html)[1])==Path('../music/effects/tune.mp3').read_bytes()
ids=re.findall(r' id="([^"]+)"',html.split('<script>')[0])
assert len(ids)==len(set(ids))
assert not any('QA '+label in html for label in ['pickup','tickets','close','bill','gate','roll'])
assert 'V6.6' in html and 'Sawaari Wars' in html and 'Sultaj Star' in html
assert 'Keyboard assist' not in html and 'id="steering"' not in html and 'Reputation' in html and 'Bus overturned' in html
assert 'data-pace' not in html and 'id="pace"' not in html
assert 'Carry up to 5 seconds' in html and 'id="headStart"' in html
print('Release asset validation passed',len(html))

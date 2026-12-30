from pathlib import Path
import re,base64,json
import sys
offline='--offline' in sys.argv
html=Path('../Himalayan-Roadways-V8.6.html' if offline else '../index.html').read_text()
assert 'Test local queue' not in html and 'Render cut' not in html and 'KalpaFrames' not in html and 'QA impact' not in html and 'QA service' not in html
assert not re.search('<(?:script|link|img|audio|video) [^>]*(?:src|href)=',html)
overnight=json.loads(html.split('const ASSETS=')[1].split(';\n')[0])['overnight']
assert 'id="returnTrip"' in html and 'window.hrqa' not in html and 'pressQA' not in html
for k in ['land','tri','trees','edge','houses','track','wet','shade','bars','water']:
 x=re.search('"'+k+'":"(.*?)"',html)[1]
 assert base64.b64decode(overnight[k])==Path('overnight',k+('.bin' if k=='track' else '.gz')).read_bytes()
 assert base64.b64decode(x)==Path(k+('.bin' if k=='track' else '.gz')).read_bytes()
for key in ['apple','sky','pine','rock']:
 assert base64.b64decode(re.search(chr(34)+key+chr(34)+':"(.*?)"',html)[1])==Path('assets/'+key+'.webp').read_bytes()
assert 'filmQA' not in html and 'kalpaPA' not in html and 'Kal Ki Khabar' not in html
for name,path in [('engine','effects/motor.mp3'),('horn','horns/short.mp3')]:
 assert base64.b64decode(re.search('"'+name+'":"(.*?)"',html)[1])==Path('assets/audio/'+path).read_bytes()
assert 'Shimla to Kalpa' in html and 'Take control' in html and 'Watch the drive' in html
assert 'Beat the Clock' in html and 'Beat the time' not in html
assert 'Meal &amp; repair' in html and 'id="service"' in html
assert 'QA impact' not in html and 'Render cut' not in html
assert 'Pahaadi FM' in html and 'iframe_api' not in html and 'Sunni Side Up' in html and 'Kalpa Afterglow' in html
assert 'My Music' in html and 'webkitdirectory' in html
assert 'music/rj/' in html and 'id="rjLanguage"' in html and '"rj":{' not in html
assert 'sound the horn' in html and 'id="warPanels"' in html
assert base64.b64decode(re.search('"tune":"(.*?)"',html)[1])==Path('../music/effects/tune.mp3').read_bytes()
ids=re.findall(r' id="([^"]+)"',html.split('<script>')[0])
assert len(ids)==len(set(ids))
assert not any('QA '+label in html for label in ['pickup','tickets','close','bill','gate','roll'])
assert 'id="clipTrip"' in html and '4:45 AM to 12:15 PM' in html
assert 'V7.3' not in html.split('<script>')[0] and 'Sawaari Wars' in html and 'Sultaj Star' in html
assert 'Keyboard assist' not in html and 'id="steering"' not in html and 'Reputation' in html and 'Bus overturned' in html
assert 'data-pace' not in html and 'id="pace"' not in html
assert 'id="headStart"' in html
assert 'About this game' in html and 'id="storyDisc"' in html and 'id="storyTry"' in html
assert 'Brake Check' not in html and 'Tomorrow’s News' not in html and 'Pahaadi Grand Prix' in html
assert all(('id="'+k+'"') in html for k in ['radio','chipMeter','dashLevel','chipTrack','chipStatus','miniTimeline','chipToggle'])
assert 'id="grandPrix"' in html and 'id="gpConfig"' in html and '<small>New</small>' not in html
assert all(k in ids for k in 'gpMirror mirrorSwitch mirrorFrame'.split())
manifest=json.loads(html.split('const ASSETS=')[1].split(';\n')[0])
def check(url,name,mime):
 path=Path('..',name)
 assert path.stat().st_size>10000
 if offline:
  prefix='data:'+mime+';base64,'
  assert url.startswith(prefix) and base64.b64decode(url[len(prefix):])==path.read_bytes()
 else:assert url==name
places=manifest['places']
assert len(places)==len(set(row['id'] for row in places))==5
assert 'id="photoAlbum"' in html and 'id="postcards"' in html
for p,desc in zip(places,json.loads(Path('places.json').read_text()),strict=True):
 assert all(p[k]==v for k,v in desc.items())
 assert p['author'] and p['source'].startswith('https://commons.wikimedia.org/wiki/File:') and p['terms'].startswith('https://creativecommons.org/licenses/')
 check(p['photo'],'places/'+p['id']+'.jpg','image/jpeg')
 check(p['game'],'places/'+p['id']+'-drive.webp','image/webp')
fm=manifest['fm']
meters=json.loads(Path('meters.json').read_text())
assert len(fm)==14 and len({row['raga'] for row in fm})==14
assert all(sum(r['shift']==period for r in fm)==7 for period in ['morning','evening'])
for row,track in zip(fm,json.loads(Path('songs.json').read_text()),strict=True):
 name=track.pop('file')
 assert row['meter']==meters[name] and len(row['meter'])%10==0 and len(row['meter'])>7500
 assert all(row[k]==value for k,value in track.items())
 check(row['src'],'music/tracks/'+name+'.mp3','audio/mpeg')
assert 'Morning Errands' in html and 'Loading the valley' in html
assert 'Purani Yaadein' not in html and 'Pahaadi Beats' not in html and 'Musafir' not in html
assert 'raised patch' not in html.lower() and 'Speed breaker' in html
assert all(k in ids for k in 'tripHindi tripEnglish warHindi warEnglish tripRJ warRJ rjEnabled roadAlert'.split())
assert base64.b64decode(re.search('"homeTheme":"(.*?)"',html)[1])==Path('assets/audio/Valley-Ki-Dhun.mp3').read_bytes()
print('Release asset validation passed',len(html))

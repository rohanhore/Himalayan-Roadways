from pathlib import Path
import shutil
here=Path(__file__).resolve().parent
game=here.parents[1]
dst=game.parent/'Himalayan-Roadways-V8.4'
dst.mkdir()
for name in ['music','places','_source']:
 shutil.copytree(game/name,dst/name,ignore=shutil.ignore_patterns('node_modules','__pycache__','*.mjs','*.py','*.css','*.html','*.html.in','*.json','*.woff','*.md','*.txt') if name=='_source' else None)
shutil.copytree(game/'_source'/'assets',dst/'_source'/'assets',dirs_exist_ok=True)
shutil.copytree(here/'_source',dst/'_source',dirs_exist_ok=True)
for name in ['Tomorrows-News-Prologue.html','README.md','CREDITS.txt','TODO.md']:
 shutil.copyfile(here/name,dst/name)
shutil.copyfile(game/'LICENSES.txt',dst/'LICENSES.txt')
rj=dst/'music'/'rj'
(rj/'tara').rename(rj/'return')
for name in ['hindi','english']:(rj/'mira'/name).rename(rj/name)
if not any((rj/'mira').iterdir()):(rj/'mira').rmdir()
shutil.copytree(here/'original-notes',dst,dirs_exist_ok=True)
print('Restored',dst)

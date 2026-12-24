"""Scenic return alignment in the same artistic 21 km corridor.
Run in a clean copy of the Python terrain tools. Does not replace outbound files."""
from pathlib import Path
import subprocess,sys,shutil
def build():
 p=Path(__file__).resolve().parent
 dest=p/'overnight'
 dest.mkdir(exist_ok=True)
 for filename in ['route','landscape','soften','terrace','compact']:
  shutil.copyfile(p/(filename+'.py'),dest/(filename+'.py'))
  with (dest/'build.log').open('a' if filename!='route' else 'w') as out:
   subprocess.run([sys.executable,filename+'.py'],cwd=dest,check=True,env=dict(__import__('os').environ,HR_OVERNIGHT='1',OPENBLAS_NUM_THREADS='1'),stdout=out,stderr=out)
  print(filename,'complete',flush=True)
 for f in dest.glob('*.bin'):
  if f.name!='track.bin':f.unlink()
 for f in dest.glob('*.py'):f.unlink()
 shutil.rmtree(dest/'__pycache__',ignore_errors=True)
 (dest/'build.log').unlink()
if __name__=='__main__':build()

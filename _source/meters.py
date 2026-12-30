"""Cache display levels from existing FM recordings. Optional rebuild with Python, NumPy and FFmpeg."""
from pathlib import Path
import json
import subprocess
import numpy as np

root=Path(__file__).resolve().parent
def analyse(name):
    path=root.parent/'music'/'tracks'/(name+'.mp3')
    data=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-ac','1','-ar','16000','-f','f32le','-'])
    samples=np.frombuffer(data,dtype='<f4')
    frames=np.pad(samples,(0,-len(samples)%1600)).reshape(-1,1600)
    power=abs(np.fft.rfft(frames*np.hanning(1600),axis=1))**2
    edges=[4,9,14,21,32,50,80,125,210,360,740]
    levels=np.stack([power[:,a:b].sum(axis=1) for a,b in zip(edges,edges[1:])],axis=1)
    db=10*np.log10(levels+1e-12)
    ceiling=np.maximum(np.percentile(db,98,axis=0),-20)
    bars=np.rint(np.clip((db-ceiling+32)*15/32,0,15)).astype('uint8')
    return ((bars[:,::2]<<4)|bars[:,1::2]).tobytes().hex()

if __name__=='__main__':
    cache={song['file']:analyse(song['file']) for song in json.loads((root/'songs.json').read_text())}
    (root/'meters.json').write_text(json.dumps(cache,separators=(',',':'))+'\n')

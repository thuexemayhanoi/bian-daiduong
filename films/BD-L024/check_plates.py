"""Decode every source plate, measure luma black-pixel counts to spot horizon clipping.
Frame count, size, fps and codec also checked. Dark jaw interior may be natural CGI;
the worst frames were reviewed separately, not blindly thresholded."""
from pathlib import Path
import subprocess as sp,numpy as np,concurrent.futures,json
p=Path(__file__).resolve().parent
def f(file):
 probe=json.loads(sp.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_streams','-of','json',str(file)]))['streams'][0]
 assert (probe['width'],probe['height'],probe['r_frame_rate'],probe['codec_name'],int(probe['nb_read_frames']))==(960,540,'15/1','h264',120),(file,probe)
 raw=sp.check_output(['ffmpeg','-v','error','-xerror','-err_detect','explode','-threads','1','-i',str(file),'-vf','scale=240:136:flags=area','-pix_fmt','yuv420p','-f','rawvideo','-'])
 a=np.frombuffer(raw,np.uint8).reshape(-1,48960)[:,:32640];assert len(a)==120
 q=np.sum(a<=19,axis=1)
 return dict(name=file.stem,frames=120,black_luma_pixels_max=int(max(q)),frame_at_max=int(np.argmax(q)))
files=sorted((p/'plates').glob('*.mkv'));assert len(files)==40
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:report=list(ex.map(f,files))
(p/'plate-scan.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report))

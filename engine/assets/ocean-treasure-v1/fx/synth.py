"""Original deterministic SFX synthesis; no recorded samples, MIDI, or paid APIs."""
from pathlib import Path
import json, math, wave, hashlib, subprocess
from time import perf_counter
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SR = 32000
TAU = 2*np.pi
DUR = [3.1, 2.0, 4.4, 1.25, 2.1, 4.2, 4.3, 3.2, 3.5, 3.4]
NAMES = ["Dây thừng căng rít", "Ván gỗ chịu tải", "Chuông boong tàu bằng đồng", "Khóa rương bật", "Đồng xu rơi rải", "Sóng táp mạn tàu", "Sóng rút trên sỏi", "Ba xung sonar khảo sát", "Động cơ chân vịt ROV", "Tiếng bùn trượt đáy biển"]
CAPTIONS = ["ROPE UNDER TENSION","TIMBER FLEX","DECK BELL","CHEST LATCH","COIN SCATTER","HULL WASH","SHINGLE BACKWASH","SONAR SWEEP","ROV THRUSTER","SEABED SLUMP"]

def fnoise(rng,n,lo,hi,slope=0.):
    f=np.fft.rfftfreq(n,1/SR)
    s=np.fft.rfft(rng.normal(0,1,n))
    filt=(1-np.exp(-(f/max(lo,1))**4))*np.exp(-(f/hi)**4)*(np.maximum(f,20)/100.)**slope
    y=np.fft.irfft(s*filt,n)
    return y/max(y.std(),1e-10)
def env(t,start,rise,fall):
    s=np.maximum(0,t-start)
    return (t>=start)*(1-np.exp(-s/rise))*np.exp(-s/fall)
def tone(t,base,glide=0,rate=1):
    return np.sin(TAU*(base*t+glide*(1-np.exp(-rate*np.maximum(t,0)))/rate))
def hit(t,start,partials,fall):
    u=np.maximum(t-start,0)
    return env(t,start,.0007,fall)*sum(w*np.sin(TAU*f*u) for f,w in partials)
def synth(i):
    n=round(DUR[i]*SR)
    t=np.arange(n)/SR
    rng=np.random.default_rng(80621+i)
    noise=lambda lo,hi,slope=0.: fnoise(rng,n,lo,hi,slope)
    if i==0:
        y=np.zeros(n)
        for s,w,g in [(.18,1.,80),(.82,.63,64),(1.38,.85,95),(2.05,.40,67)]:
            u=np.maximum(t-s,0)
            y+=w*env(t,s,.09,.31)*(.48*tone(u,110,g,3)+.20*tone(u,237,-40,3)+.46*noise(180,1850,-.22))*(1+.20*np.cos(TAU*13*u))
    elif i==1:
        y=(.65*tone(t,57,81,1.7)+.22*tone(t,119,10,4)+.19*noise(100,490,-.15))*env(t,.14,.28,.52)
        for s,w in [(.45,.48),(.77,.25),(.93,.53),(1.28,.32)]:
            y+=w*env(t,s,.0015,.062)*noise(80,3100,-.5)
    elif i==2:
        y=hit(t,.16,[(443,1),(755,.44),(1121,.32),(1642,.15)],1.22)
        y+=hit(t,1.41,[(443,.66),(906,.36),(1274,.21),(1538,.14)],.86)
        y+=.11*noise(800,3500)*env(t,.16,.001,.038)
    elif i==3:
        y=.40*noise(230,1600)*env(t,.09,.065,.085)
        for s,w,d in [(.31,.75,.025),(.55,.50,.015),(.74,.61,.055)]:
            y+=w*env(t,s,.0008,d)*noise(540,4900)+hit(t,s,[(632,w*.35),(1460,w*.25)],d)
    elif i==4:
        y=np.zeros(n)
        for j,s in enumerate([.15,.20,.29,.37,.44,.47,.61,.69,.88,1.05,1.22,1.36,1.53]):
            k=float(rng.uniform(.89,1.11))
            w=(1-.043*j)*float(rng.uniform(.45,.95))
            y+=w*hit(t,s,[(1850*k,.82),(2910*k,.38),(3896*k,.21)],.027+.015*(j%3))
            y+=.19*w*noise(600,4700)*env(t,s,.001,.040)
    elif i==5:
        y=(.70*noise(22,175,-.25)+.32*noise(160,780))*env(t,.08,.33,1.86)
        y += .33*noise(290,4200,-.15)*env(t,.92,.14,.82)
        y += .18*noise(700,4040)*env(t,2.27,.12,.62)
    elif i==6:
        y=.44*noise(140,4900,-.55)*env(t,.06,.65,1.86)
        for j,s in enumerate(rng.uniform(.38,3.3,72)):
            y+=float(rng.uniform(.027,.11))*env(t,s,.002,.048+j%5*.015)*tone(np.maximum(t-s,0),430+j%17*62,80,6)
        y+=.21*noise(650,5700,-.2)*env(t,1.34,.22,1.3)
    elif i==7:
        y=np.zeros(n)
        for j,s in enumerate([.12,.97,1.87]):
            u=np.maximum(t-s,0)
            y+=env(t,s,.007,.19)*(tone(u,550+115*j,780,12)+.17*tone(u,850+130*j,630,8))
            y+=.18*env(t,s+.29,.011,.23)*tone(np.maximum(t-s-.29,0),530+115*j,520,12)
    elif i==8:
        warp=TAU*(64*t+19*t*t-.93*t**3)
        y=np.clip((t-.03)/.5,0,1)*np.clip((3.49-t)/.60,0,1)*(.43*np.sin(warp)+.26*np.sin(2*warp)+.13*np.sin(4*warp)+.20*noise(100,635))*(.84+.16*np.sin(TAU*23*t))
    else:
        y=(.73*noise(22,127,-.3)+.42*noise(114,560,-.6))*env(t,.06,.26,1.45)
        for s,w in [(.41,.31),(.89,.43),(1.67,.32),(2.05,.37)]:
            y+=w*noise(200,2400,-.48)*env(t,s,.019,.17)
        y+=.24*tone(t,30,37,1.4)*env(t,.29,.31,.8)
    fade=np.minimum(np.clip(t/.032,0,1),np.clip((DUR[i]-t-.0001)/.18,0,1))
    y=(y-y.mean())*fade
    return (.815*y/np.max(np.abs(y))*32767).astype('<i2')

def preview(p, idx, samples):
    nx, ny=650,365
    im=Image.new('RGB',(nx,ny),'#0b1929')
    d=ImageDraw.Draw(im)
    d.text((20,18),f'AT{801+idx}  /  {CAPTIONS[idx]}',fill='#dae9fa')
    d.text((20,38),f'ORIGINAL SYNTHESIS     {DUR[idx]:.2f}s     PCM16 MONO     32kHz',fill='#9ebacd')
    d.rectangle((19,58,630,161),outline='#456170')
    for j,x in enumerate(np.array_split(samples,610)):
        d.line((20+j,110+int(x.min()/680),20+j,110+int(x.max()/680)),fill='#54dad5')
    d.line((20,110,629,110),fill='#466575')
    win=1024
    steps=np.linspace(0,len(samples)-win,610).astype(int)
    raw=np.stack([samples[j:j+win] for j in steps])*np.hanning(win)
    fft=np.abs(np.fft.rfft(raw,axis=1))[:,1:244]
    db=20*np.log10(np.maximum(fft,1)/fft.max())
    a=np.clip((db+67)/67,0,1)**1.7
    colors=np.stack([12+229*a,26+153*a,42+71*a],axis=-1).astype(np.uint8).transpose(1,0,2)[::-1,:,:]
    im.paste(Image.fromarray(colors).resize((610,158)),(20,177))
    d.text((20,340),'0.00 s',fill='#9ebacd');d.text((584,340),f'{DUR[idx]:.2f} s',fill='#9ebacd')
    im.save(p,optimize=True)

def run():
    for sub in ['audio','previews']:
        (HERE/sub).mkdir(exist_ok=True)
    records=[]
    for i in range(10):
        t0=perf_counter()
        ident=f'AT{801+i}'
        wav=HERE/'audio'/f'{ident}.wav'
        png=HERE/'previews'/f'{ident}.png'
        a=synth(i)
        with wave.open(str(wav),'wb') as fp:
            fp.setnchannels(1);fp.setsampwidth(2);fp.setframerate(SR);fp.writeframes(a.tobytes())
        preview(png,i,a)
        ff=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(wav),'-f','null','-'],capture_output=True)
        b=np.abs(a.astype('float64')/32768)
        rms=float(np.sqrt((b*b).mean()))
        with wave.open(str(wav),'rb') as fp:
            assert (fp.getnchannels(),fp.getsampwidth(),fp.getframerate(),fp.getnframes())==(1,2,SR,len(a))
        with Image.open(png) as im:
            assert im.format=='PNG' and im.size==(650,365)
            im.verify()
        assert ff.returncode==0 and not ff.stderr and .6 < b.max() < .94 and .023 < rms < .5 and abs(int(a[0])) <2 and abs(int(a[-1]))<2
        assert .03 < (b>.01).mean() < .97 and np.array_equal(a,synth(i))
        records.append(dict(id=ident,name=NAMES[i],duration=DUR[i],sample_rate=SR,channels=1,codec='PCM signed 16-bit little endian',peak_dbfs=round(20*math.log10(b.max()),2),rms_dbfs=round(20*math.log10(rms),2),sha256=hashlib.sha256(wav.read_bytes()).hexdigest(),ffmpeg_decode='PASS',waveform_spectrogram='PASS',rights='Original procedural synthesis; no externally sampled audio',listening_review='NOT TESTED — no monitored playback in renderer',render_seconds=round(perf_counter()-t0,3)))
    assert len({r['sha256'] for r in records})==10
    (HERE/'audio-qa.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(records)} PCM assets and unique waveform/spectrogram previews verified, {sum(r["render_seconds"] for r in records):.2f}s')
if __name__=='__main__':run()

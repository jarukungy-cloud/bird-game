"""Original synthesized sound design, no third-party samples or melodies."""
import numpy as np, wave, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'audio';root.mkdir(exist_ok=True)
sr=44100;rng=np.random.default_rng(211)
def save(name,y):
    y=np.clip(y,-.92,.92)
    p=root/(name+'.wav')
    with wave.open(str(p),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((y*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(p),'-codec:a','libmp3lame','-b:a','96k',str(root/(name+'.mp3'))],check=True);p.unlink()
def timeline(d):return np.arange(int(sr*d))/sr
def add(y,start,x):
    pos=int(start*sr);n=min(len(x),len(y)-pos)
    if n>0:y[pos:pos+n]+=x[:n]
t=timeline(16);y=.055*np.sin(2*np.pi*55*t)+.033*np.sin(2*np.pi*58.25*t)*(.6+.4*np.sin(2*np.pi*.25*t))
for start in np.arange(0,16,1):
    s=timeline(.28);pulse=(.23*np.sin(2*np.pi*(68*s-38*s*s))+.065*np.sin(2*np.pi*120*s))*np.exp(-s*20)*np.minimum(1,s*180)
    add(y,start+.08,pulse);add(y,start+.30,pulse*.68)
for start in np.arange(.56,16,2):
    s=timeline(.36);add(y,start,.10*np.sin(2*np.pi*(165*s-48*s*s))*np.exp(-s*10)*np.minimum(1,s*140))
y*=np.minimum(1,np.minimum(t*12,(16-t)*12));save('tension',y)
t=timeline(.18);y=.28*rng.normal(0,1,len(t))*np.exp(-t*110)*np.minimum(1,t*1400)+.21*np.sin(2*np.pi*730*t)*np.exp(-t*38)
s=timeline(.11);add(y,.038,.22*np.sin(2*np.pi*310*s)*np.exp(-s*55)+.11*rng.normal(0,1,len(s))*np.exp(-s*84));save('click',y)
t=timeline(.66);noise=rng.normal(0,1,len(t));low=np.convolve(noise,np.ones(36)/36,mode='same')
y=.32*np.sin(2*np.pi*(89*t-28*t*t)+.65*np.sin(2*np.pi*19*t))*np.exp(-t*5)*np.minimum(1,t*65)+.55*low*np.exp(-t*4)
s=timeline(.14);add(y,.005,.42*rng.normal(0,1,len(s))*np.exp(-s*75)+.30*np.sin(2*np.pi*520*s)*np.exp(-s*34));add(y,.06,.20*np.sin(2*np.pi*210*s)*np.exp(-s*36))
y*=np.minimum(1,t*250)*np.minimum(1,(.66-t)*20);save('snap',y)

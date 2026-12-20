"""Original rhythmic suspense and toy-jaw sound design, no sampled media."""
import numpy as np, wave, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'audio'; root.mkdir(exist_ok=True)
sr=44100; rng=np.random.default_rng(211)
def timeline(d):return np.arange(int(sr*d))/sr
def add(y,start,x):
    pos=int(start*sr); n=min(len(x),len(y)-pos)
    if n>0:y[pos:pos+n]+=x[:n]
def noise(t):return rng.normal(0,1,len(t))
def env(t,decay,attack=350):return np.exp(-t*decay)*np.minimum(1,t*attack)
def save(name,y):
    y=np.tanh(y*1.25)*.91
    p=root/(name+'.wav')
    with wave.open(str(p),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((y*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(p),'-codec:a','libmp3lame','-b:a','96k',str(root/(name+'.mp3'))],check=True);p.unlink()
beat=60/118;dur=beat*16;t=timeline(dur);y=np.zeros_like(t)
# Propulsive original rhythmic ostinato, dark bass, accelerating percussion.
for j in range(16):
    z=j*beat
    s=timeline(.24);add(y,z,(.49*np.sin(2*np.pi*(83*s-88*s*s))+.08*noise(s))*env(s,15))
    s=timeline(.16);add(y,z+beat*.72,.23*np.sin(2*np.pi*(108*s-100*s*s))*env(s,24))
    if j%2:
        s=timeline(.19);n=noise(s);add(y,z,(.23*(n-np.roll(n,1))+.12*np.sin(2*np.pi*179*s))*env(s,25))
    for k in range(4):
        s=timeline(.052);n=noise(s);add(y,z+k*beat/4,.065*(n-np.roll(n,1))*env(s,65)*(1 if k%2 else 1.4))
    for k in range(2):
        s=timeline(beat*.43);f=[55,55,65.41,58.27,55,55,73.42,65.41][(j*2+k)%8]
        add(y,z+k*beat/2,(.18*np.sin(2*np.pi*f*s)+.10*np.sin(2*np.pi*f*2*s)+.04*np.sin(2*np.pi*f*3*s))*env(s,7,90))
    if j%4 in (0,3):
        s=timeline(.32);f=220 if j%4==0 else 233.08
        add(y,z+beat*.25,(.10*np.sin(2*np.pi*f*s)+.06*np.sin(2*np.pi*f*1.5*s)+.025*np.sin(2*np.pi*f*2.08*s))*env(s,8,60))
y*=np.minimum(1,np.minimum(t*70,(dur-t)*70));save('tension',y)
t=timeline(.125);n=noise(t);y=(.30*(n-np.roll(n,1))+.25*np.sin(2*np.pi*920*t)+.17*np.sin(2*np.pi*360*t))*env(t,75,1500)
s=timeline(.07);add(y,.023,(.24*np.sin(2*np.pi*520*s)+.13*noise(s))*env(s,62,1300));save('click',y)
t=timeline(.82);n=noise(t);low=np.convolve(n,np.ones(18)/18,mode='same')
# Immediate jaw crack, bass hit, short deliberately synthetic raspy growl.
y=(.57*np.sin(2*np.pi*(100*t-40*t*t)+.9*np.sin(2*np.pi*24*t))+.80*low)*env(t,5,600)
s=timeline(.14);add(y,0,(.63*noise(s)+.40*np.sin(2*np.pi*(730*s-1400*s*s)))*env(s,45,2400))
s=timeline(.54);f=180-105*s;phase=2*np.pi*np.cumsum(f)/sr
add(y,.025,(.30*np.sin(phase+1.6*np.sin(2*np.pi*31*s))+.15*np.sin(phase*3)+.08*noise(s))*env(s,5,160)*(0.6+.4*np.sin(2*np.pi*27*s)**2))
y*=np.minimum(1,(.82-t)*24);save('snap',y)

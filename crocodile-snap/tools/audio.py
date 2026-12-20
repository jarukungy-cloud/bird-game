"""Original procedural audio. Python 3 + ffmpeg; no third-party samples."""
import math,random,wave,struct,tempfile,subprocess
from pathlib import Path
R=32000; rng=random.Random(52); outdir=Path(__file__).resolve().parents[1]/"audio"
def buf(t): return [0.] * int(R*t)
def add(a,t,dur,fn):
 start=int(t*R)
 for i in range(min(int(dur*R),len(a)-start)):
  a[start+i]+=fn(i/R)
def note(a,t,d,n,v):
 f=440*2**((n-69)/12)
 add(a,t,d,lambda x:v*min(1,x/.012,max(0,(d-x)/.055))*(math.sin(2*math.pi*f*x)+.2*math.sin(4*math.pi*f*x)))
def kick(a,t): add(a,t,.17,lambda x:.22*math.exp(-33*x)*math.sin(2*math.pi*(85*x-100*x*x)))
def save(a,name):
 with tempfile.TemporaryDirectory() as tmp:
  f=Path(tmp)/"a.wav"
  with wave.open(str(f),"wb") as w:
   w.setparams((1,2,R,0,"NONE","not compressed"));w.writeframes(b"".join(struct.pack("<h",round(max(-.88,min(.88,x))*32767)) for x in a))
  subprocess.run(["ffmpeg","-v","error","-y","-i",str(f),"-codec:a","libmp3lame","-b:a","48k",str(outdir/(name+".mp3"))],check=True)
a=buf(7.68)
seq=[45,45,48,43,45,52,50,43,45,45,48,55,52,50,48,43,45,48,52,55,50,48,45,43,45,52,50,48,55,52,48,43]
for i,n in enumerate(seq):
 t=i*.24;note(a,t,.21,n,.18);note(a,t,.15,n+24,.08)
 if i%2==0:kick(a,t)
 if i%4==3:add(a,t,.08,lambda x:.08*math.exp(-55*x)*rng.uniform(-1,1))
save(a,"tension")
a=buf(.18);add(a,0,.11,lambda x:.42*math.exp(-49*x)*(math.sin(2*math.pi*530*x)+.25*rng.uniform(-1,1)));save(a,"click")
a=buf(1.05)
add(a,0,.20,lambda x:.45*math.exp(-23*x)*(rng.uniform(-1,1)+math.sin(2*math.pi*(95*x-100*x*x))))
add(a,.08,.85,lambda x:.27*min(1,x/.06)*math.exp(-3.8*x)*(.65*math.sin(2*math.pi*(78*x-20*x*x))+.35*math.sin(2*math.pi*140*x)+.45*rng.uniform(-1,1)))
save(a,"snap")

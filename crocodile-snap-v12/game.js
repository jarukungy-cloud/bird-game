"use strict";
const $=id=>document.getElementById(id), stage=document.querySelector(".stage");
// Real media elements are the primary music path, including iOS silent-mode routing.
const tracks=Object.fromEntries(["tension","click","snap"].map(name=>{const el=document.createElement("audio");el.src="audio/"+name+".mp3";el.preload="auto";el.setAttribute("playsinline","");el.hidden=true;document.body.append(el);return [name,el]}));
const music=tracks.tension;music.loop=true;music.volume=.72;tracks.click.volume=.83;tracks.snap.volume=.88;
let sound=false,started=false,round=0,danger,ended=false,pressed=new Set(),pending=null,playingRequest=false,epoch=0;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let context=null,buffers={},voices=new Set();
const AudioEngine=window.AudioContext||window.webkitAudioContext;
function rate(){return 1+Math.min(.62,pressed.size*.033)}
function status(message=""){$("audio-status").textContent=message}
function unlockEffects(){
 if(ios||!AudioEngine)return;
 try{if(!context){context=new AudioEngine();for(const name of ["click","snap"])fetch("audio/"+name+".mp3").then(r=>{if(!r.ok)throw Error("audio");return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)).then(b=>{buffers[name]=b}).catch(()=>{})}
 if(context.state!=="running")void context.resume().catch(()=>{});
 }catch{}
}
function playMedia(el){try{return Promise.resolve(el.play()).then(()=>true).catch(()=>false)}catch{return Promise.resolve(false)}}
function bufferVoice(name){const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[name];gain.gain.value=name==="click"?.82:.89;source.connect(gain);gain.connect(context.destination);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()};source.start()}
function stopMusic(){music.pause();playingRequest=false}
function stopAll(){epoch++;pending=null;stopMusic();for(const v of voices)try{v.stop()}catch{};for(const el of Object.values(tracks)){el.pause();try{el.currentTime=0}catch{}}}
function tempo(){try{music.playbackRate=rate()}catch{}}
function startMusic(force=false){
 if(!sound||ended||document.hidden)return;
 started=true;tempo();if(!music.paused||playingRequest&&!force)return;
 const seq=epoch;playingRequest=true;status("กำลังเปิดเสียง...");
 // Invoke play synchronously in the actual user gesture. Never wait for Web Audio.
 void playMedia(music).then(ok=>{if(seq!==epoch)return;playingRequest=false;if(sound&&!ended)status(ok?"เสียงกำลังเล่น":"เบราว์เซอร์ปิดกั้นเสียง — แตะทดสอบเสียง")})
}
function playEffect(name,gesture=false){
 if(!sound)return;
 if(!ios&&context?.state==="running"&&buffers[name]){bufferVoice(name);return}
 if(!gesture){pending=name;return}
 const el=tracks[name];try{el.currentTime=0}catch{}
 void playMedia(el).then(ok=>{if(!ok&&sound)status("เสียงเอฟเฟกต์ถูกปิดกั้น — แตะทดสอบเสียง")});
}
function release(){if(!sound)return;unlockEffects();const name=pending;pending=null;if(name)playEffect(name,true);if(started&&!ended)startMusic(true)}
function enableSound(){sound=true;started=true;$("sound").textContent="ปิดเสียง";$("sound").setAttribute("aria-pressed","true");$("start-panel").hidden=true;unlockEffects();if(!ended){startMusic(true);playEffect("click",true)}else playEffect("snap",true)}
function disableSound(){sound=false;started=false;stopAll();$("sound").textContent="เปิดเสียง";$("sound").setAttribute("aria-pressed","false");status("ปิดเสียงแล้ว");$("start-panel").hidden=true}
document.addEventListener("pointerup",release,true);document.addEventListener("touchend",release,true);
// Bounds on the approved illustration (543 × 724 reference coordinates).
const upper=[[143,108,55,56],[212,106,54,57],[280,106,54,57],[347,108,55,57],[88,150,53,58],[79,218,51,55],[76,287,52,54],[397,156,54,57],[408,224,54,55],[413,291,50,54]];
const lower=[[78,391,51,54],[82,456,54,56],[94,521,56,56],[411,391,52,55],[406,454,53,55],[390,517,56,58],[140,568,59,61],[210,579,56,61],[279,580,55,61],[343,567,61,62]];
function randomTooth(){const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=4294967280);return a[0]%20}
function update(){$("remaining").textContent="เหลือ "+(20-pressed.size)+" ซี่"}
function newRound(){stopAll();started=false;round++;danger=randomTooth();pressed=new Set();ended=false;stage.classList.remove("snapped");$("round").textContent="รอบ "+round;$("hint").textContent="ผลัดกันกดฟันคนละ 1 ซี่";update();tempo();for(const b of document.querySelectorAll(".tooth")){b.removeAttribute("aria-disabled");b.classList.remove("pressed")}}
function choose(i,b){if(ended||pressed.has(i))return;pressed.add(i);b.classList.add("pressed");b.setAttribute("aria-disabled","true");update();if(i===danger){ended=true;stopMusic();pending=null;playEffect("snap");stage.classList.add("snapped");$("hint").textContent="โดนงับแล้ว!";for(const t of document.querySelectorAll(".tooth"))t.setAttribute("aria-disabled","true")}else{startMusic();playEffect("click");tempo();$("hint").textContent=pressed.size>=15?"ระวัง! ส่งให้คนต่อไป":"รอดแล้ว! ส่งให้คนต่อไป"}}
for(const [group,pts,offset] of [["upper",upper,0],["lower",lower,10]])pts.forEach(([x,y,w,h],i)=>{const b=document.createElement("button");b.className="tooth";b.type="button";Object.assign(b.style,{left:x/543*100+"%",top:(y-(offset?362:0))/362*100+"%",width:w/543*100+"%",height:h/362*100+"%"});b.setAttribute("aria-label","ฟันซี่ "+(offset+i+1));const patch=document.createElement("span");patch.className="patch";Object.assign(patch.style,{backgroundSize:543/w*100+"% "+724/h*100+"%",backgroundPosition:x/(543-w)*100+"% "+y/(724-h)*100+"%"});const nub=document.createElement("span");nub.className="nub";b.append(patch,nub);b.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;choose(offset+i,b)});b.addEventListener("click",()=>{choose(offset+i,b);release()});$(group).append(b)});
$("reset").addEventListener("click",()=>{newRound();if(sound){startMusic(true);unlockEffects()}});
$("sound").addEventListener("click",()=>{if(sound)disableSound();else enableSound()});
$("start-sound").addEventListener("click",enableSound);
$("start-silent").addEventListener("click",disableSound);
$("test-sound").addEventListener("click",enableSound);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopAll();else if(sound&&started&&!ended)startMusic()});
newRound();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js?v=audio3").then(()=>navigator.serviceWorker.ready).then(()=>{$("offline").hidden=false}).catch(()=>{});

"use strict";
const $=id=>document.getElementById(id), stage=document.querySelector(".stage");
const tracks=Object.fromEntries(["tension","click","snap"].map(name=>{const el=new Audio("audio/"+name+".mp3");el.preload="auto";return [name,el]}));
const music=tracks.tension;music.loop=true;music.volume=.72;tracks.click.volume=.83;tracks.snap.volume=.88;
let sound=true,started=false,round=0,danger,ended=false,pressed=new Set();
let context=null,buffers={},voices=new Set(),musicVoice=null,pending=null,unlocking=null,epoch=0;
const AudioEngine=window.AudioContext||window.webkitAudioContext;
try{if(AudioEngine){context=new AudioEngine();for(const name of Object.keys(tracks))fetch("audio/"+name+".mp3").then(r=>{if(!r.ok)throw Error("audio");return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)).then(b=>{buffers[name]=b}).catch(()=>{})}}catch{context=null}
function rate(){return 1+Math.min(.62,pressed.size*.033)}
function status(message=""){$("audio-status").textContent=message}
function playMedia(el){return el.play().then(()=>{status();return true}).catch(e=>{if(e.name!=="AbortError"&&sound)status("แตะปุ่มเสียงเพื่อเปิดเสียงอีกครั้ง");return false})}
function bufferVoice(name,loop=false){const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[name];source.loop=loop;source.playbackRate.value=loop?rate():1;gain.gain.value=name==="tension"?.64:name==="click"?.82:.89;source.connect(gain);gain.connect(context.destination);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()};source.start();return source}
function stopVoice(source){if(source)try{source.stop()}catch{}}
function stopMusic(){music.pause();stopVoice(musicVoice);musicVoice=null}
function stopAll(){epoch++;pending=null;stopMusic();for(const v of voices)stopVoice(v);for(const el of Object.values(tracks)){el.pause();try{el.currentTime=0}catch{}}}
function tempo(){music.playbackRate=rate();if(musicVoice)musicVoice.playbackRate.value=rate()}
function startMusic(){if(!sound||ended||document.hidden)return;started=true;tempo();if(musicVoice||!music.paused)return;if(context?.state==="running"&&buffers.tension){musicVoice=bufferVoice("tension",true);status()}else if(!context||!buffers.tension){void playMedia(music)}}
function produce(name){if(context?.state==="running"&&buffers[name]){bufferVoice(name);status();return true}if(context&&buffers[name])return false;const el=tracks[name];try{el.currentTime=0}catch{};const seq=epoch;void playMedia(el).then(ok=>{if(!ok&&sound&&epoch===seq)pending=name});return true}
function playEffect(name){if(!sound)return;if(!produce(name))pending=name}
function unlock(){if(!sound)return;const seq=epoch;if(context&&context.state!=="running"&&!unlocking){try{unlocking=context.resume().then(()=>{if(epoch===seq&&sound){const name=pending;pending=null;if(name)playEffect(name);if(started&&!ended)startMusic()}}).catch(()=>{}).finally(()=>{unlocking=null})}catch{}}if(context?.state==="running"||!context){const name=pending;pending=null;if(name)playEffect(name)}if(started&&!ended)startMusic()}
document.addEventListener("pointerup",unlock,true);document.addEventListener("touchend",unlock,true);document.addEventListener("keydown",unlock,true);
// Bounds on the approved illustration (543 × 724 reference coordinates).
const upper=[[143,108,55,56],[212,106,54,57],[280,106,54,57],[347,108,55,57],[88,150,53,58],[79,218,51,55],[76,287,52,54],[397,156,54,57],[408,224,54,55],[413,291,50,54]];
const lower=[[78,391,51,54],[82,456,54,56],[94,521,56,56],[411,391,52,55],[406,454,53,55],[390,517,56,58],[140,568,59,61],[210,579,56,61],[279,580,55,61],[343,567,61,62]];
function randomTooth(){const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=4294967280);return a[0]%20}
function update(){$("remaining").textContent="เหลือ "+(20-pressed.size)+" ซี่"}
function newRound(){stopAll();started=false;round++;danger=randomTooth();pressed=new Set();ended=false;stage.classList.remove("snapped");$("round").textContent="รอบ "+round;$("hint").textContent="ผลัดกันกดฟันคนละ 1 ซี่";update();tempo();for(const b of document.querySelectorAll(".tooth")){b.disabled=false;b.classList.remove("pressed")}}
function choose(i,b){if(ended||pressed.has(i))return;pressed.add(i);b.classList.add("pressed");b.disabled=true;update();if(i===danger){ended=true;stopMusic();pending=null;playEffect("snap");stage.classList.add("snapped");$("hint").textContent="โดนงับแล้ว!";for(const t of document.querySelectorAll(".tooth"))t.disabled=true}else{startMusic();playEffect("click");tempo();$("hint").textContent=pressed.size>=15?"ระวัง! ส่งให้คนต่อไป":"รอดแล้ว! ส่งให้คนต่อไป"}}
for(const [group,pts,offset] of [["upper",upper,0],["lower",lower,10]])pts.forEach(([x,y,w,h],i)=>{const b=document.createElement("button");b.className="tooth";b.type="button";Object.assign(b.style,{left:x/543*100+"%",top:(y-(offset?362:0))/362*100+"%",width:w/543*100+"%",height:h/362*100+"%"});b.setAttribute("aria-label","ฟันซี่ "+(offset+i+1));const patch=document.createElement("span");patch.className="patch";Object.assign(patch.style,{backgroundSize:543/w*100+"% "+724/h*100+"%",backgroundPosition:x/(543-w)*100+"% "+y/(724-h)*100+"%"});const nub=document.createElement("span");nub.className="nub";b.append(patch,nub);b.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;choose(offset+i,b);unlock()});b.addEventListener("click",()=>{choose(offset+i,b);unlock()});$(group).append(b)});
$("reset").addEventListener("click",()=>{newRound();startMusic();unlock()});
$("sound").addEventListener("click",()=>{sound=!sound;$("sound").textContent="เสียง: "+(sound?"เปิด":"ปิด");$("sound").setAttribute("aria-pressed",String(sound));$("audio-status").textContent="";if(sound){if(!ended)startMusic();playEffect("click");unlock()}else{stopAll();started=false}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopAll()}else if(sound&&started&&!ended){startMusic();unlock()}});
newRound();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{$("offline").hidden=false}).catch(()=>{});

"use strict";
const $=id=>document.getElementById(id), stage=document.querySelector(".stage");
const music=new Audio("audio/tension.mp3"),effect=new Audio("audio/click.mp3");
music.loop=true; music.preload="auto"; effect.preload="auto"; music.volume=.55;effect.volume=.75;
let sound=true,started=false,round=0,danger,ended=false,pressed=new Set();
// Bounds on the approved illustration (543 × 724 reference coordinates).
const upper=[[143,108,55,56],[212,106,54,57],[280,106,54,57],[347,108,55,57],[88,150,53,58],[79,218,51,55],[76,287,52,54],[397,156,54,57],[408,224,54,55],[413,291,50,54]];
const lower=[[78,391,51,54],[82,456,54,56],[94,521,56,56],[411,391,52,55],[406,454,53,55],[390,517,56,58],[140,568,59,61],[210,579,56,61],[279,580,55,61],[343,567,61,62]];
function randomTooth(){const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=4294967280);return a[0]%20}
function playMedia(el){return el.play().then(()=>{$("audio-status").textContent=""}).catch(e=>{if(e.name!=="AbortError"&&sound)$("audio-status").textContent="แตะปุ่มเสียงเพื่อเปิดเสียงอีกครั้ง"})}
function playEffect(name){if(!sound)return;const src="audio/"+name+".mp3";if(!effect.src.endsWith(src))effect.src=src;else effect.currentTime=0;void playMedia(effect)}
function tempo(){music.playbackRate=1+Math.min(.65,pressed.size*.033)}
function startMusic(){if(!sound||ended)return;started=true;tempo();void playMedia(music)}
function update(){$("remaining").textContent="เหลือ "+(20-pressed.size)+" ซี่"}
function newRound(){round++;danger=randomTooth();pressed=new Set();ended=false;stage.classList.remove("snapped");$("round").textContent="รอบ "+round;$("hint").textContent="ผลัดกันกดฟันคนละ 1 ซี่";update();music.playbackRate=1;music.currentTime=0;for(const b of document.querySelectorAll(".tooth")){b.disabled=false;b.classList.remove("pressed")}}
function choose(i,b){if(ended||pressed.has(i))return;pressed.add(i);b.classList.add("pressed");b.disabled=true;update();if(i===danger){ended=true;music.pause();playEffect("snap");stage.classList.add("snapped");$("hint").textContent="โดนงับแล้ว!";for(const t of document.querySelectorAll(".tooth"))t.disabled=true}else{if(!started||music.paused)startMusic();playEffect("click");tempo();$("hint").textContent=pressed.size>=15?"ระวัง! ส่งให้คนต่อไป":"รอดแล้ว! ส่งให้คนต่อไป"}}
for(const [group,pts,offset] of [["upper",upper,0],["lower",lower,10]])pts.forEach(([x,y,w,h],i)=>{const b=document.createElement("button");b.className="tooth";b.type="button";Object.assign(b.style,{left:x/543*100+"%",top:(y-(offset?362:0))/362*100+"%",width:w/543*100+"%",height:h/362*100+"%"});b.setAttribute("aria-label","ฟันซี่ "+(offset+i+1));const patch=document.createElement("span");patch.className="patch";Object.assign(patch.style,{backgroundSize:543/w*100+"% "+724/h*100+"%",backgroundPosition:x/(543-w)*100+"% "+y/(724-h)*100+"%"});const nub=document.createElement("span");nub.className="nub";b.append(patch,nub);b.addEventListener("click",()=>choose(offset+i,b));$(group).append(b)});
$("reset").addEventListener("click",()=>{newRound();startMusic()});
$("sound").addEventListener("click",()=>{sound=!sound;$("sound").textContent="เสียง: "+(sound?"เปิด":"ปิด");$("sound").setAttribute("aria-pressed",String(sound));$("audio-status").textContent="";if(sound){if(!ended)startMusic();playEffect("click")}else{music.pause();effect.pause();started=false}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){music.pause();effect.pause()}else if(sound&&started&&!ended)startMusic()});
newRound();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{$("offline").hidden=false}).catch(()=>{});

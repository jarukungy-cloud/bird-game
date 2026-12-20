"use strict";
const $=id=>document.getElementById(id);
const stage=document.querySelector(".stage");
const music=new Audio("audio/tension.mp3"),effect=new Audio("audio/click.mp3");
music.loop=true;music.preload="auto";effect.preload="auto";music.volume=.48;effect.volume=.7;
let sound=true, started=false, round=0, danger, ended=false, pressed=new Set();
// Four across the muzzle plus three along each side of each jaw.
const positions=[[25,55],[42,54],[58,54],[75,55],[15,68],[85,68],[15,81],[85,81],[15,94],[85,94]];
const lower=[[25,66],[42,68],[58,68],[75,66],[15,53],[85,53],[15,35],[85,35],[15,16],[85,16]];
function randomTooth(){const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=4294967280);return a[0]%20}
function audioWarning(){ $("audio-status").textContent="เสียงยังไม่พร้อม — แตะปุ่มเสียงอีกครั้ง"; }
function playMedia(el){return el.play().catch(e=>{if(e.name!=="AbortError"&&sound)audioWarning()})}
function bootAudio(){if(!sound)return;started=true;music.playbackRate=1;void playMedia(music);effect.src="audio/click.mp3";void playMedia(effect)}
function playEffect(name){if(!sound)return;effect.src="audio/"+name+".mp3";void playMedia(effect)}
function tempo(){music.playbackRate=1+Math.min(.65,pressed.size*.032)}
function setMessage(title,body){$("message").replaceChildren(Object.assign(document.createElement("strong"),{textContent:title}),Object.assign(document.createElement("span"),{textContent:body}))}
function update(){ $("remaining").textContent="เหลือ "+(20-pressed.size)+" ซี่"; }
function newRound(){
 round++;danger=randomTooth();pressed=new Set();ended=false;stage.classList.remove("snapped");$("snap").hidden=true;$("round").textContent="รอบ "+round;$("hint").textContent="เลือกฟันซี่ไหนก็ได้";setMessage("พร้อมงับ!","ผลัดกันกดฟันคนละ 1 ซี่");update();music.playbackRate=1;
 for(const b of document.querySelectorAll(".tooth")){b.disabled=false;b.classList.remove("pressed")}
}
function choose(i,b){
 if(ended||pressed.has(i))return;
 if(!started&&sound){started=true;void playMedia(music)}
 pressed.add(i);b.classList.add("pressed");b.disabled=true;update();
 if(i===danger){ended=true;music.pause();playEffect("snap");stage.classList.add("snapped");$("snap").hidden=false;$("hint").textContent="โดนงับแล้ว! ส่งให้คนต่อไป";for(const t of document.querySelectorAll(".tooth"))t.disabled=true;}
 else{playEffect("click");tempo();setMessage(pressed.size>=15?"ระวัง!":"รอดแล้ว!", "ส่งให้คนต่อไป");$("hint").textContent="ผลัดกันกดฟัน";}
}
for(const [group,pts,offset] of [["upper",positions,0],["lower",lower,10]])pts.forEach(([x,y],i)=>{const b=document.createElement("button");b.className="tooth";b.type="button";b.style.left=x+"%";b.style.top=y+"%";b.setAttribute("aria-label","ฟันซี่ "+(offset+i+1));b.addEventListener("click",()=>choose(offset+i,b));$(group).append(b)});
$("reset").addEventListener("click",()=>{newRound();bootAudio()});
$("sound").addEventListener("click",()=>{sound=!sound;$("sound").textContent="เสียง: "+(sound?"เปิด":"ปิด");$("sound").setAttribute("aria-pressed",String(sound));$("audio-status").textContent="";if(sound){if(!ended)bootAudio();else playEffect("click");tempo()}else{music.pause();effect.pause();started=false}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){music.pause();effect.pause()}else if(sound&&started&&!ended)void playMedia(music)});
newRound();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{$("offline").hidden=false}).catch(()=>{})}

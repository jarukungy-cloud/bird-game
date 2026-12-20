const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{
const server=http.createServer((req,res)=>{let name=new URL(req.url,'http://localhost').pathname.replace(/^\/crocodile-snap-v12\//,'');if(!name)name='index.html';const f=path.join(root,name);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.setHeader('content-type',mime[path.extname(f)]||'text/plain');res.end(fs.readFileSync(f))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/crocodile-snap-v12/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try {
 for(const dev of [null,'iPad (gen 7)','iPhone 13','Pixel 7']){
 const ctx=await browser.newContext(dev?{...devices[dev]}:{viewport:{width:1366,height:768}});
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=19;return a}return orig(a)};window.played=[];const origStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.played.push({node:this,duration:this.buffer?.duration,loop:this.loop});return origStart.apply(this,args)};const Native=window.Audio;window.media=[];window.Audio=function(...a){const el=new Native(...a);window.media.push(el);return el}});
 await p.goto(url);await p.locator('.tooth').last().waitFor();assert.equal(await p.locator('.tooth').count(),20);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(dev==='iPad (gen 7)')await p.screenshot({path:'/tmp/croc-v12-ipad.png'});
 await p.locator("#start-sound").click();await p.waitForFunction(()=>music.currentTime>0&&!music.paused);
 const first=p.locator('.tooth').first();const box=await first.boundingBox();
 if(dev){const cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});assert.equal(await p.locator('.tooth.pressed').count(),1);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 else{await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();assert.equal(await p.locator('.tooth.pressed').count(),1);await p.mouse.up()}
 assert.equal(await p.locator('.tooth.pressed').count(),1);
 await p.waitForFunction(()=>tracks.click.currentTime>0||window.played.some(v=>!v.loop));
 for(let i=1;i<19;i++){await p.locator('.tooth').nth(i).click();assert.equal(await p.locator('.tooth.pressed').count(),i+1)}
 assert.match(await p.locator('#remaining').textContent(),/1 ซี่/);assert.ok(await p.evaluate(()=>music.playbackRate>1.5));
 await p.locator('.tooth').last().click();assert.equal(await p.locator('.stage.snapped').count(),1);assert.equal(await p.locator('.tooth[aria-disabled=true]').count(),20);
 await p.waitForFunction(()=>tracks.snap.currentTime>0||window.played.some(v=>!v.loop&&v.duration>.6));
 if(dev==='iPad (gen 7)'){await p.waitForTimeout(400);await p.screenshot({path:'/tmp/croc-v12-snap.png'});}
 await p.locator('#reset').click();assert.equal(await p.locator('.tooth:not([aria-disabled=true])').count(),20);
 await p.locator('#sound').click();assert.ok(await p.evaluate(()=>Object.values(tracks).every(a=>a.paused)));
 await p.locator('#offline').waitFor();await ctx.setOffline(true);await p.reload();await p.locator('#start-sound').click();await p.waitForFunction(()=>music.currentTime>0&&!music.paused);await p.locator('.tooth').first().click();assert.equal(await p.locator('.tooth.pressed').count(),1);
 assert.deepEqual(errors,[]);console.log('PASS',dev||'Desktop','20 teeth, audio, snap, reset, offline');await ctx.close();
 }
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

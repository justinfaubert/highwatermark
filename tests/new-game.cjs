// node tests/new-game.cjs [--web] — a saved character can start over,
// leave without saving and still continue the exact earlier journey.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url'),os=require('node:os');
const web=process.argv.includes('--web');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'new-game-')),file=path.join(dir,'game.html');
const hook=`
window.testTitle={
 tick(){
   readPad();update(STEP);render();
   return {mode,selected,route,place,coins}
 },
 title(){resetTitle();return this.tick()},
 seed(){
   for(const id of [4,0,1,3])for(const i of [0,1]){
     resetTitle();route=id;start(i);if(mode==='talk')nextLine(true);
     coins=200+id*10+i;pauseGame();saveRun();
   }
   resetTitle();route=4;selected=0
 }
};
`;
(async()=>{
 let b;
 try{
   require('./support/write-game.cjs')(file,hook,{web});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({viewport:{width:1190,height:868},hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.pad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
   });
   const tick=()=>p.evaluate(()=>testTitle.tick());
   const back=()=>p.evaluate(()=>testTitle.title());
   const saved=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('miramar.register.'))));
   const key=async k=>{await p.keyboard.press(k);return tick()};
   const pad=i=>p.evaluate(i=>{
     const button=window.pad.buttons[i];button.pressed=true;
     const state=testTitle.tick();button.pressed=false;testTitle.tick();return state
   },i);
   const click=async(x,y,touch=false)=>{
     const rect=await p.locator('#game').boundingBox();
     const width=await p.locator('#game').evaluate(canvas=>canvas.width);
     const u=rect.x+(x+(width-960)/2)*rect.width/width,v=rect.y+y*rect.height/720;
     if(touch)await p.touchscreen.tap(u,v);else await p.mouse.click(u,v);
     return tick()
   };
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await tick();
   assert.equal((await click(680,556)).mode,'play');
   await back();
   await p.evaluate(()=>testTitle.seed());
   const slots=await saved();
   assert.equal(Object.keys(slots).length,8);
   await p.reload();
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await tick();
   // 0.13 painted Continue over the only visible start button on reload.
   const first=await click(602,556);
   assert.equal(first.mode,'play');assert.equal(first.coins,20);await back();
   async function archive(id){
     if(id===4)return;
     await key('v');await key('ArrowRight');
     for(let i=0;i<id;i++)await key('ArrowDown');
     assert.equal((await key('Enter')).route,id)
   }
   for(const id of [4,0,1,2,3]){
     for(const actor of [0,1]){
       await archive(id);
       await key('b'); // Alternate classic and wide for each title pair.
       const title=await click(actor?309:127,556,!!actor);
       assert.equal(title.mode,'title');assert.equal(title.selected,actor);
       const fresh=await click(602,556,!!actor);
       assert.equal(fresh.mode,id===1?'talk':'play');assert.equal(fresh.coins,20);
       assert.equal(fresh.place,['viaduct',actor?'room':'hotel','watch','shaft','firstSwim'][id]);
       if(id===4){const first=await key('Escape');assert.equal(first.place,actor?'wood':'berta');assert.equal(first.mode,'play')}
       await back();await archive(id);
       if(id===2){assert.equal((await key('r')).mode,'title');await back();continue}
       const kept=await click(810,556,!!actor);
       assert.equal(kept.mode,'pause');assert.equal(kept.coins,200+id*10+actor);
       await back()
     }
   }
   assert.deepEqual(await saved(),slots);
   assert.equal((await key('ArrowDown')).route,4);
   assert.equal((await key('Enter')).coins,20);await back();
   assert.equal((await key('r')).coins,241);await back();
   assert.equal((await pad(14)).selected,0);
   assert.equal((await pad(0)).coins,20);await back();
   assert.equal((await pad(8)).coins,240);await back();
   assert.deepEqual(await saved(),slots);
   // The first Escape skips the opening; the second opens the map.
   await key('Enter');await key('Escape');await key('Escape');await key('r');
   const changed=await saved(),slot='miramar.register.2.4.0';
   assert.equal(JSON.parse(changed[slot]).coins,20);
   assert.deepEqual(changed,{...slots,[slot]:changed[slot]});
   assert.deepEqual(errors,[]);
   console.log('PASS New Game and Continue after reload, both heroes, all routes, keyboard, pad, mouse, touch and explicit overwrite')
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

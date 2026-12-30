// CHROME=/usr/bin/chromium node tests/steam-input.cjs [--web]
// Chromium receives browser-standard Gamepad objects. A real controller,
// Steam Input and the native Steam overlay still need a hardware check.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
function pollController(){
 readPad();update(STEP);render();
 return {mode,place,selected,controller,width:c.width,
   x:hero?.x,charging:hero?.charging,pad:document.getElementById('device').textContent,
   held:[...pads],aim:sight.device,vx:shots.at(-1)?.vx}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'steam-input-')),file=path.join(tmp,'local.html');
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();',()=>`
window.stepController=${pollController.toString()};
boot();`));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1440,height:810}}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.makePad=(index,id,mapping='standard')=>({index,id,mapping,connected:true,
       axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
     window.controllers=[makePad(0,'Idle physical pad',''),null,makePad(2,'Steam Virtual Gamepad')];
     window.blocked=false;
     Object.defineProperty(navigator,'getGamepads',{value(){
       if(blocked)throw new DOMException('Gamepad access disabled','SecurityError');
       return controllers
     }});
   });
   const loaded=()=>page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const step=()=>page.evaluate(()=>stepController());
   const key=async code=>{await page.keyboard.press(code);return step()};
   const press=(i,slot=2)=>page.evaluate(([i,slot])=>{
     const b=controllers[slot].buttons[i];b.pressed=true;
     const s=stepController();b.pressed=false;stepController();return s
   },[i,slot]);
   const full=on=>page.waitForFunction(on=>!!document.fullscreenElement===on,on,{polling:25,timeout:4000});
   await page.goto(pathToFileURL(file).href);await loaded();
   assert.equal((await step()).width,1280);
   assert.equal((await key('b')).width,960);
   await page.reload();await loaded();assert.equal((await step()).width,960);
   assert.equal((await key('b')).width,1280);
   await page.locator('#screen').click();await full(true);
   await key('F4');await full(false);
   await key('Alt+Enter');await full(true);assert.equal((await step()).mode,'title');
   await page.locator('#screen').click();await full(false);
   // Native and virtual devices may both report the same button.
   const first=await page.evaluate(()=>{
     for(const p of [controllers[0],controllers[2]])p.buttons[15].pressed=true;
     const s=stepController();controllers[2].buttons[15].pressed=false;stepController();
     return s
   });
   assert.equal(first.selected,1);assert.equal(first.pad,'PAD 3');
   assert.deepEqual((await step()).held,[]);
   await page.evaluate(()=>controllers[0].buttons[15].pressed=false);await step();
   assert.equal((await press(14)).selected,0);
   const play=await press(0);assert.equal(play.place,'wood');assert.equal(play.width,1280);
   assert.equal((await press(9)).mode,'pause');
   assert.equal((await press(4)).width,960);
   assert.equal((await press(4)).width,1280);
   assert.equal((await press(9)).mode,'play');
   const moving=await page.evaluate(()=>{
     const p=controllers[2];p.axes=[.94,0,.5,-.5];p.buttons[7].value=.8;
     for(let i=0;i<30;i++)stepController();
     return stepController()
   });
   assert.ok(moving.charging&&moving.aim==='pad'&&moving.x>play.x);
   // A right pad configured as a mouse can aim behind a moving hero.
   await page.evaluate(()=>{controllers[2].axes=[.75,0,0,0];controllers[2].buttons[7].value=0});
   await page.evaluate(()=>{for(let i=0;i<50;i++)stepController()});
   const box=await page.locator('#game').boundingBox();
   await page.mouse.move(box.x+box.width*.04,box.y+box.height*.48);
   await page.evaluate(()=>controllers[2].buttons[7].value=.84);
   const track=await step();
   assert.ok(track.controller&&track.aim==='mouse'&&track.vx<0,JSON.stringify(track));
   await page.evaluate(()=>controllers[2].axes[2]=.76);await step();
   // Deliberate input from a different device wins. Old held buttons and
   // their releases must never fire a charged shot under the new player.
   const switched=await press(14,0);
   assert.equal(switched.pad,'PAD 1');assert.deepEqual(switched.held,['left']);
   assert.equal(switched.charging,false);assert.equal(switched.aim,'');
   assert.equal((await step()).pad,'PAD 1');
   await page.evaluate(()=>{controllers[2].axes=[0,0,0,0];controllers[2].buttons[7].value=0});await step();
   await press(15);
   await page.evaluate(()=>{controllers[2].axes=[.92,0,.5,.5];controllers[2].buttons[7].value=.8});
   await step();
   await page.evaluate(()=>controllers[2]=null);
   const lost=await step();assert.equal(lost.mode,'pause');assert.equal(lost.aim,'');
   assert.equal(lost.charging,false);assert.deepEqual(lost.held,[]);assert.equal(lost.controller,false);
   await page.evaluate(()=>controllers[1]=makePad(1,'Reconnected Steam Input'));
   assert.equal((await step()).mode,'pause');
   const live=await press(9,1);assert.equal(live.mode,'play');assert.equal(live.pad,'PAD 2');
   await page.evaluate(()=>blocked=true);assert.equal((await step()).mode,'pause');
   assert.equal((await key('Escape')).mode,'play');
   await page.evaluate(()=>blocked=false);assert.equal((await step()).mode,'play');
   assert.deepEqual(errors,[]);
   console.log('PASS wide default, remembered classic, F4, Alt+Enter, click, active pad, switch, charge, trackpad, reconnect and permissions')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

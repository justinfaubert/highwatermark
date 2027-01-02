// CHROME=/usr/bin/chromium node tests/steam-controller.cjs --web
// A Steam Controller with no Steam running, as Linux browsers report it
// through hid-steam and joydev: no standard mapping, 21 buttons with the two
// trackpad touches first, the D-pad clicks last, and triggers on axes 6 and
// 7 that rest at -1. The game should know this layout, check it with one
// press of A, keep it, and fall back to learning every button when A is
// somewhere else. Layouts saved by older builds are set aside.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 window.tick=(buttons=[],axes={},frames=1)=>{
   pad.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=+b.pressed});
   pad.axes=Object.assign([0,0,0,0,0,0,-1,-1],axes);
   for(let i=0;i<frames;i++){readPad();update(STEP)}
   const p=navigator.getGamepads()[1],slot=padGuide.wiring(p),logical=padBindings.decode(p,slot);
   return {mode,place,held:[...pads],open:padGuide.visible,saved:!!slot.saved,builtin:slot.builtin,
     on:logical.buttons.map((b,i)=>b?.pressed||b?.value>.5?i:-1).filter(i=>i>=0),
     signal:document.querySelector('#pad-signal').textContent}
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'steam-controller-')),file=path.join(tmp,'local.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.pad={id:'Valve Software Steam Controller (Vendor: 28de Product: 1102)',index:1,connected:true,mapping:'',
       axes:[0,0,0,0,0,0,-1,-1],buttons:Array.from({length:21},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[null,window.pad]})
   });
   const step=(...args)=>page.evaluate(args=>tick(...args),args);
   const press=async(buttons=[],axes={})=>{const state=await step(buttons,axes);await step();return state};
   const load=async(prep)=>{
     await page.goto(pathToFileURL(file).href);
     if(prep)await page.evaluate(prep);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     return step()
   };
   // An old saved layout (the pre-0.32 key) with X and Y on the triggers.
   const stale=()=>{const key=JSON.stringify(['Valve Software Steam Controller (Vendor: 28de Product: 1102)','',21,8]);
     localStorage.setItem('hwm.pad.'+key,JSON.stringify({map:[2,3,0,1,6,7,4,5,8,9,10,11,12,13,14,15],axes:[0,1,2,3].map(a=>({a,sign:1}))}))};
   // Woken by A: the layout is kept at once and A starts the journey.
   let s=await load(stale);
   s=await press([2]);
   assert.equal(s.builtin,'Steam Controller','layout recognised');
   assert.ok(s.saved,'kept on the first A');assert.equal(s.open,false);
   assert.equal((await step([],{},2)).place,'firstSwim','that A starts the journey');
   // Woken by Start instead: one check, on the title.
   s=await load(()=>localStorage.clear());
   s=await press([11]);
   assert.ok(s.open,'the check opens on the title');
   assert.match(s.signal,/Steam Controller found\. Press A\./);
   // A thumb on the right pad first, then Start: neither is A.
   s=await press([1]);assert.match(s.signal,/That was button #1\./);
   s=await press([11]);assert.match(s.signal,/That was button #11\./);
   s=await press([2]);
   assert.match(s.signal,/Steam Controller ready/);assert.ok(s.saved,'confirmed layout saved');
   s=await press([11]);assert.equal(s.open,false,'Start closes the panel');
   // The layout itself.
   for(const [raw,slot] of [[2,0],[3,1],[4,2],[5,3],[6,4],[7,5],[10,8],[11,9],[13,10],[14,11],[17,12],[18,13],[19,14],[20,15]])
     assert.deepEqual((await step([raw])).on,[slot],'raw #'+raw);
   assert.deepEqual((await step([0,1])).on,[],'trackpad touches do nothing');
   assert.deepEqual((await step([],{7:1})).on,[6],'left trigger');
   assert.deepEqual((await step([],{6:1})).on,[7],'right trigger');
   assert.deepEqual((await step([],{6:-1,7:-1})).on,[],'triggers at rest');
   await step();
   // Kept across a reload; no second check.
   s=await load();assert.equal(s.open,false);assert.ok(s.saved);
   s=await press([2]);assert.equal(s.place,'firstSwim','A starts a journey');
   console.log('PASS built-in layout: recognised, stale save ignored, checked with A, saved, mapped, kept');
   // When A is elsewhere, pressing it twice learns the whole pad.
   s=await load(()=>localStorage.clear());
   s=await press([9]);assert.ok(s.open);
   s=await press([9]);assert.match(s.signal,/That was button #9\./);
   s=await press([9]);assert.match(s.signal,/2 \/ 20/,'full setup continues from B');
   assert.equal(s.saved,false);
   console.log('PASS a different A falls back to learning every control');
   assert.deepEqual(errors,[]);
 }finally{
   await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

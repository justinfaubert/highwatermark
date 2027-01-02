// CHROME=/usr/bin/chromium node tests/pad-profiles.cjs --web
// Real DOM events for the desktop profile. The second half exercises a
// raw pad with a scrambled layout, analog triggers and a two-axis hat.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 // New Game opens with the swim. The rest of this test walks the Saltwood.
 window.walkIn=()=>{start(selected);update(STEP)};
 window.tick=(buttons=[],axes={},frames=1)=>{
   if(window.pad){
     pad.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=+b.pressed});
     pad.axes=Object.assign([0,0,-1,0,0,-1,0,0],axes)
   }
   for(let i=0;i<frames;i++){readPad();update(STEP)}
   return {mode,place,held:[...pads],left:sight.left,aim:sight.device,
     open:padGuide.visible,vy:hero?.vy,
     signal:document.querySelector('#pad-signal').textContent}
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pad-profiles-')),file=path.join(tmp,'local.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.rawPad=()=>window.pad={id:'Eight-axis raw pad',index:1,connected:true,mapping:'',
       axes:[0,0,-1,0,0,-1,0,0],buttons:Array.from({length:20},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[null,window.pad]})
   });
   const step=(...args)=>page.evaluate(args=>tick(...args),args);
   const load=async()=>{
     await page.goto(pathToFileURL(file).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});await step()
   };
   const key=async code=>{await page.keyboard.press(code);return step()};
   const press=async(buttons=[],axes={})=>{const state=await step(buttons,axes);await step();return state};
   const click=async id=>{await page.locator('#pad-'+id).click();return step()};
   await load();await key('F3');
   await click('all');
   for(const k of ['Enter','Escape','PageUp','PageDown','ControlLeft','ShiftLeft'])await key(k);
   await page.mouse.click(390,210,{button:'right'});await step();
   await page.mouse.click(390,210);await step();
   for(const k of ['Backspace','Tab','Home','End','ArrowUp','ArrowDown','ArrowLeft'])await key(k);
   assert.match((await key('ArrowRight')).signal,/Saved/);
   await key('F3');await load();
   // Launch the pier from the couch without a physical right stick.
   assert.equal((await key('PageUp')).mode,'title');
   assert.equal((await key('Enter')).place,'lowChoir');
   await load();
   assert.equal((await key('Enter')).place,'firstSwim');await page.evaluate(()=>walkIn());await step([],{},65);
   for(const [code,expected] of [['PageUp','attack'],['PageDown','use'],['Escape','dash'],['ControlLeft','grab'],['ArrowRight','right']]){
     assert.deepEqual((await key(code)).held,[expected],code);
     assert.deepEqual((await step()).held,[])
   }
   await page.keyboard.down('ArrowRight');await page.keyboard.down('Enter');
   assert.deepEqual((await step()).held,['jump','right']);
   await page.keyboard.up('Enter');await page.keyboard.up('ArrowRight');await step();
   await page.mouse.click(390,210);
   assert.deepEqual((await step()).held,['shoot']);
   await step();
   assert.equal((await key('Tab')).mode,'pause');await step();
   assert.equal((await key('Escape')).mode,'play');await step();
   await key('F3');await click('keys');await click('close');
   assert.equal((await key('Escape')).mode,'play','ordinary Escape resumes when desktop profile disabled');
   console.log('PASS emulated Steam layout with keyboard, mouse, chords, stick-free pier visit, persistence and return to keyboard');
   await load();await page.evaluate(()=>rawPad());await step();await key('F3');
   await click('all');
   for(const i of [18,8,17,0,4,5])await press([i]);
   await step([],{2:.2});await step([6],{2:1});
   assert.match((await step()).signal,/RT button/,'dual trigger signals advance once');
   await press([],{5:1});
   for(const i of [10,9,7,11])await press([i]);
   for(const axis of [{7:-1},{7:1},{6:-1},{6:1},{1:1},{0:-1},{4:1}])await press([],axis);
   const done=await press([],{3:-1});assert.match(done.signal,/Saved/);
   assert.match((await press([8])).signal,/Dash/);
   assert.match((await press([],{5:1})).signal,/Fire/);
   await key('F3');await load();
   await page.evaluate(()=>rawPad());await step();
   assert.equal((await press([18])).place,'firstSwim');await page.evaluate(()=>walkIn());await step([],{},65);
   assert.equal((await step()).aim,'','resting analog triggers must not hijack aim');
   assert.deepEqual((await press([],{6:1})).held,['right']);
   const swim=await press([],{1:.7,0:.7,4:.65});
   assert.ok(swim.left[0]>.5&&swim.left[1]<-.5&&swim.aim==='pad',JSON.stringify(swim));
   assert.deepEqual((await press([],{5:0})).held,['shoot']);
   await key('F3');await click('bind-4');
   assert.match((await press([19])).signal,/Saved/);
   assert.equal((await press([10])).open,false);
   assert.equal((await press([9])).mode,'play');
   assert.deepEqual((await press([19])).held,['grab']);
   assert.deepEqual((await press([8])).held,['dash']);
   assert.deepEqual(errors,[]);
   console.log('PASS complete raw pad setup, #8 as B, inverted sticks, analog triggers, axis D-pad, individual rebind and reload')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

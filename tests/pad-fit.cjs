// CHROME=/usr/bin/chromium node tests/pad-fit.cjs [--web]
// Deliberately swap A and Y on a Steam-like device. Only the browser
// input source is synthetic. The journey starts at the real title.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const writeGame=require('./support/write-game.cjs');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
function pilot(){
 window.drive=(buttons=[],n=1)=>{
   const device=window.devices.find(Boolean);
   if(device)device.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=+b.pressed});
   for(let i=0;i<n;i++){readPad();update(STEP)}
   return {mode,selected,place,x:hero?.x,ground:hero?.ground,vy:hero?.vy,grip:hero?.vine?.id,
      held:[...pads],shots:shots.length,open:document.getElementById('pad-fit').open,
      signal:document.getElementById('pad-signal').textContent}
 };
 // New Game opens with the swim. The rest of this test walks the Saltwood.
 window.walkIn=()=>{start(selected);update(STEP)};
 window.byVine=()=>{
   for(let i=0;i<390&&hero.x<1014;i++)drive([15]);
   return drive([],30)
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pad-fit-')),file=path.join(tmp,'game.html');
 const web=process.argv.includes('--web');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.attach=(index,id='Steam Virtual Gamepad',mapping='standard')=>{
       window.devices=[null,null,null];
       if(index>=0)devices[index]={index,id,mapping,connected:true,axes:[0,0,0,0],
         buttons:Array.from({length:20},()=>({pressed:false,value:0}))}
     };
     attach(1);
     Object.defineProperty(navigator,'getGamepads',{value:()=>devices})
   });
   const drive=(buttons=[],n=1)=>p.evaluate(([buttons,n])=>drive(buttons,n),[buttons,n]);
   const tap=async k=>{const s=await drive([k]);await drive();return s};
   const key=async k=>{await p.keyboard.press(k);return drive()};
   const load=async()=>{
     await p.goto(pathToFileURL(file).href);
     await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     await drive()
   };
   const route=async actor=>{
     if(actor)await tap(15);
     const s=await tap(3);
     assert.equal(s.place,'firstSwim');assert.equal(s.selected,actor);await p.evaluate(()=>walkIn());
     const by=await p.evaluate(()=>byVine());assert.ok(by.ground&&by.x>970&&by.x<1088,JSON.stringify(by));
     const look=await drive([12],6);
     assert.ok(look.ground,'Up alone should not jump');
     await drive();
     const leap=await drive([3],4);
     assert.ok(!leap.ground&&leap.vy<0&&leap.grip==null,'Physical A jumps by a vine');
     assert.deepEqual(leap.held,['jump']);
     const grip=await drive([],115);
     assert.equal(grip.grip,8,'The hands take the first vine by themselves');
     const release=await drive([3],2);
     assert.ok(release.grip==null&&release.vy<0,'A leaps from the vine')
   };
   await load();
   // Open and finish the calibration with just the pad.
   assert.ok((await tap(10)).open);
   assert.match((await tap(3)).signal,/Use/);
   assert.match((await tap(9)).signal,/Press your A/);
   await tap(3);
   assert.match((await tap(3)).signal,/Already used/);
   for(const i of [1,2,0])await tap(i);
   assert.match((await tap(3)).signal,/Jump/);
   assert.ok(!(await tap(8)).open);
   await route(0);
   await drive([]);
   await p.evaluate(()=>attach(-1));assert.equal((await drive()).mode,'pause');
   await p.evaluate(()=>attach(2));
   assert.equal((await tap(9)).mode,'play');
   assert.deepEqual((await drive([3])).held,['jump']);
   await drive();
   await load();await route(1);
   console.log('PASS pad-only calibration, duplicate, slot change, reload, both heroes jump beside vine, catch and leap');
   await load();await tap(3);await p.evaluate(()=>walkIn());
   await p.evaluate(()=>byVine());
   const lb=await drive([4],22);
   assert.equal(lb.grip,8);assert.equal(lb.shots,0);
   const combo=await drive([4,3]);
   assert.ok(combo.grip==null&&combo.vy<0,'Hold LB and leap with A');
   await drive([4,9]);assert.equal((await drive([4])).mode,'pause');
   await drive();
   assert.ok((await key('F3')).open);
   assert.equal((await key('Tab')).mode,'pause','Keyboard navigation must not resume play');
   await p.locator('#pad-lb').click();await key('Escape');
   assert.equal((await tap(1)).mode,'play','B resumes from the map');
   assert.deepEqual((await drive([4])).held,['shoot']);
   await drive();
   // Cancel a partial calibration. Test the stored profile again. Verify
   // another device remains standard even when using the same slot.
   await key('F3');await key('Space');await tap(1);await key('Escape');
   assert.match((await tap(3)).signal,/Jump/);
   await p.evaluate(()=>attach(1,'Another pad',''));await drive();
   assert.match((await tap(3)).signal,/Use/);
   await p.evaluate(()=>attach(1));await drive();
   assert.match((await tap(3)).signal,/Jump/);
   await p.locator('#pad-reset').click();
   assert.match((await tap(0)).signal,/Jump/);
   await key('Escape');
   console.log('PASS LB hold, alternate Fire, B back, cancelled calibration, second pad and reset');
   // Steam desktop layouts sometimes expose Return rather than buttons.
   await load();await p.evaluate(()=>attach(-1));
   await key('F3');assert.match((await key('Enter')).signal,/Keyboard/);
   await key('Space');assert.match((await key('Enter')).signal,/B button/);
   assert.match((await key('Escape')).signal,/X button/);
   assert.match((await key('PageUp')).signal,/Y button/);
   assert.match((await key('PageDown')).signal,/Saved/);
   assert.match((await key('Escape')).signal,/Dash/);
   await key('F3');await load();await p.evaluate(()=>attach(-1));
   assert.equal((await key('Enter')).place,'firstSwim');await p.evaluate(()=>walkIn());
   await p.keyboard.down('d');await drive([],305);await p.keyboard.up('d');await drive([],50);
   await p.keyboard.down('Enter');
   assert.ok((await drive([],5)).vy<0,'Enter now jumps during play');
   await p.keyboard.up('Enter');
   await p.keyboard.down('e');assert.equal((await drive([],6)).grip,8);
   await p.keyboard.up('e');
   console.log('PASS keyboard diagnosis, four Steam desktop buttons, Enter jump and separate E grip');
   await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage blocked')}}));
   await load();await p.evaluate(()=>attach(1,'Raw pad',''));
   await key('F3');await key('Space');
   for(const i of [18,1,2])await tap(i);
   assert.match((await tap(0)).signal,/Session only/);
   await key('Escape');
   await p.evaluate(()=>attach(-1));await drive();
   await p.evaluate(()=>attach(2,'Raw pad',''));
   assert.equal((await tap(18)).place,'firstSwim','Learned raw buttons wake a reconnected device');await p.evaluate(()=>walkIn());
   await drive([],90);
   assert.ok((await drive([18],3)).vy<0);
   assert.deepEqual(errors,[]);
   console.log('PASS raw input above button 16, slot change, and session profile without storage')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1})

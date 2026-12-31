// After python3 build.py: CHROME=/usr/bin/chromium node tests/aim.cjs
// Add --web for an index.html build. Only the temporary test page exposes the clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miramar-aim-')),html=path.join(dir,'aim.html');

function assemble(){
 const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
 const hook=`
 // Project all scenes into the same classic mouse grid, including the
 // letterboxed shaft. sail-loft and running-cut check the wide inverse.
 wideView=false;fitPanel();
 window.pad={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),mapping:'standard',connected:true,index:0};
 Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
 window.testMedium=()=>{
   resetTitle();route=3;start(0);list=[];hero.x=480;hero.y=1680;hero.wet=false;
   arc.jet=1;wakeField=[];dust=[];heights.fill(0);velocity.fill(0);
   const dart={x:467,y:1839,vy:1238,vx:0,wet:false,mine:true,friend:true};
   const copy={...dart};
   moveRound(copy,STEP,true);moveRound(copy,STEP,true);
   const clean=!dust.length&&velocity.every(v=>!v);
   moveRound(dart,STEP);moveRound(dart,STEP);
   const matched=dart.y===copy.y&&dart.vy===copy.vy;
   const broke=dart.crossed&&dart.vy>850&&dart.vy<895&&dust.length>=6&&velocity.some(v=>v>0);
   const quick={x:480,y:2210,vx:892,vy:0,wet:true,mine:true,friend:true};
   const heavy={...quick,heavy:true};
   for(let i=0;i<18;i++){moveRound(quick,STEP,true);moveRound(heavy,STEP,true)}
   return {clean,matched,broke,lightBends:quick.y<heavy.y&&heavy.y<2210}
 };
 window.scene=(wet,actor=wet?0:1)=>{
   resetTitle();route=wet?3:0;start(actor);
   if(wet)arrive('shaft',480,2330);else arrive('viaduct',1550,583);
   list=[];window.tick(1);
 };
 window.tick=n=>{
   for(let i=0;i<n;i++){readPad();update(STEP)}
   render();
   const p=hero,pose=heroPose(p);
   return {mode,cam,scrollYpx,x:p.x,y:p.y,h:p.h,vx:p.vx,face:p.face,wet:p.wet,
     stance:pose.state,lower:pose.lowerGun,
     charging:p.charging,hold:p.hold,swing:p.swing,shoot:held('shoot'),aim:aimVector(p),
     rounds:shots.filter(b=>b.friend&&b.mine&&!b.small).map(({x,y,vx,vy,heavy})=>({x,y,vx,vy,heavy}))}
 };
 `;
 assert.ok(source.includes('\nboot();'),'Unrecognized game startup');
 if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
 fs.writeFileSync(html,source.replace('\nboot();','\n'+hook+'\nboot();'))
}

// Check the line of the actual projectile, independent of the reticle or muzzle's offset.
function hitLine(s,tx,ty,heavy=false){
 const shots=s.rounds.filter(b=>!!b.heavy===heavy);
 assert.equal(shots.length,1,JSON.stringify(s));
 const {x,y,vx,vy}=shots[0],dx=tx+s.cam-x,dy=ty+s.scrollYpx-y;
 const miss=Math.abs(dx*vy-dy*vx)/Math.hypot(vx,vy);
 assert.ok(dx*vx+dy*vy>0&&miss<8,`Miss by ${miss.toFixed(1)}px toward ${tx},${ty}: ${JSON.stringify(s)}`)
}

async function test(page){
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   // This route exercises the optional old LB Fire layout alongside RT.
   // pad-fit and steam-input test the default LB grab layout.
   localStorage.setItem('hwm.pad.lb','fire');
   let seed=913;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   window.requestAnimationFrame=()=>1
 });
 await page.goto(pathToFileURL(html).href);
 await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
 const scene=(wet=true,actor)=>page.evaluate(args=>window.scene(...args),[wet,actor]);
 const tick=(n=1)=>page.evaluate(n=>window.tick(n),n);
 const pad=(axes,lb=false)=>page.evaluate(({axes,lb})=>{
   window.pad.axes=axes;window.pad.buttons[4]={pressed:lb,value:Number(lb)}
 },{axes,lb});
 const {mouse,keyboard}=page;
 const box=await page.locator('#game').boundingBox();
 assert.ok(box.x>10&&box.width<880,'Expected letterboxed canvas');
 const point=(x,y)=>mouse.move(box.x+x*box.width/960,box.y+y*box.height/720);

 // A click entirely between ticks must still fire once. Movement and shot face opposite ways.
 await scene(false);await keyboard.down('d');
 const run=await tick(24);
 assert.ok(run.cam>500&&!run.wet&&run.vx>0);
 await point(142,270);await mouse.down();await mouse.up();
 let s=await tick(2);
 assert.ok(s.x>run.x&&s.x-run.x<12&&s.face===1&&!s.charging,JSON.stringify(s));
 hitLine(s,142,270);
 await keyboard.up('d');
 await tick(40);await mouse.click(box.x+box.width*.41,box.y+box.height*.45,{button:'right'});
 s=await tick(2);
 assert.equal(s.swing,1,'Right click should slash');
 assert.ok(s.rounds.length<=1,'Right click also fired');

 // A steep shot in a vertically scrolling room. Retarget the charged follow-up across the body.
 await scene();const wet=await tick(15);
 assert.ok(wet.wet&&wet.scrollYpx>1500);
 const up=wet.x-wet.cam;
 await point(up,98);await mouse.down();
 s=await tick(2);hitLine(s,up,98);
 assert.ok(s.rounds[0].vy<0&&Math.abs(s.rounds[0].vx)<30,'Expected a vertical shot');
 s=await tick(84);assert.ok(s.charging&&s.hold>=.97);
 await point(826,505);await mouse.up();
 s=await tick(2);hitLine(s,826,505,true);
 assert.ok(!s.charging&&!s.shoot);
 await keyboard.press('q');
 assert.equal((await tick()).aim,null,'Assisted aim shortcut failed');
 console.log('PASS scaled mouse, strafing, vertical and horizontal cameras, slash, charged retarget');

 // Chromium sends pointermove, not another pointerdown, when the second button is pressed.
 await scene();await point(702,288);await mouse.down();await tick(32);
 await mouse.down({button:'right'});s=await tick(2);
 assert.ok(s.swing===1&&s.charging&&s.shoot,'Slash interrupted the trigger');
 await mouse.up({button:'right'});s=await tick(4);
 assert.ok(s.charging&&s.shoot,'Releasing slash also released fire');
 await mouse.move(box.x-40,box.y+120);await mouse.up();s=await tick(2);
 assert.ok(!s.charging&&!s.shoot,'Mouse release outside canvas was lost');
 console.log('PASS simultaneous parry and charge, release outside the canvas');

 // Pausing with a fully wound shot must not fire it after returning to play.
 for(const blur of [false,true]){
   await scene();await point(190,400);await mouse.down();s=await tick(88);
   assert.ok(s.charging&&s.hold>=.97);
   if(blur)await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   else await keyboard.press('Escape');
   assert.equal((await tick()).mode,'pause');
   await mouse.up();await keyboard.press('Escape');s=await tick(30);
   assert.equal(s.mode,'play');
   assert.ok(!s.shoot&&!s.charging&&!s.rounds.some(b=>b.heavy),JSON.stringify(s))
 }
 console.log('PASS pause and blur during charge');

 // Repeated hover still supplies a line for the blade, never the gun pose.
 for(const actor of [0,1])for(const wet of [false,true]){
   await scene(wet,actor);
   await point(733,159);s=await tick(11);
   assert.ok(s.aim&&s.stance==='idle',JSON.stringify(s));
   await keyboard.down('d');await point(163,291);s=await tick(31);
   assert.ok(s.aim&&s.aim[0]<0&&s.stance===(wet?'swim':'run'),JSON.stringify(s));
   await keyboard.up('d');s=await tick(143);
   assert.equal(s.aim,null,'Parked mouse took over keyboard aim');
   // The press itself deliberately re-acquires the cursor on that frame.
   await mouse.down();await mouse.up();s=await tick(1);
   assert.equal(s.stance,'shoot');
   hitLine(s,163,291);
   await point(764,192);s=await tick(38);
   if(wet)assert.ok(['idle','swim'].includes(s.stance),'Underwater follow-through blocked the kick');
   else assert.ok(s.lower>0&&s.lower<1,'Arm did not lower');
   s=await tick(27);
   assert.ok(s.aim&&s.stance!=='aim','Pointer drew the gun again after firing');
 }
 await scene(false);await point(764,191);await mouse.down();await mouse.up();await tick(1);
 await keyboard.press('c');s=await tick(27);
 assert.ok(s.stance!=='aim'&&!s.lower,'Canceled recovery resurfaced after a dodge');
 await scene(false);s=await tick(2);
 assert.ok(!s.aim&&s.stance==='idle','Previous game carried a drawn weapon through the title');
 console.log('PASS both heroes, idle, run, swim, parked mouse, immediate redraw, dodge and recovery');

 // The simulated standard pad goes through the game's real polling and dead zones.
 await scene(false);await pad([0,0,-.7,.6]);s=await tick(4);
 assert.equal(s.stance,'aim','Aiming with the stick should draw the pistol');
 await pad([0,0,.02,-.03]);s=await tick(1);
 assert.ok(s.stance==='idle'&&s.aim,'Stick release should lower the gun but keep flick aim');
 s=await tick(31);assert.equal(s.aim,null);
 await pad([0,0,.7,-.5]);
 const gap=await page.evaluate(()=>{
   window.pad.buttons[2].pressed=true;
   const stances=Array.from({length:133},()=>window.tick(1).stance);
   window.pad.buttons[2].pressed=false;
   return stances.includes('aim')||!stances.includes('attack')
 });
 assert.ok(!gap,'A gun appeared between aimed sword cuts');
 const speeds=[];
 for(const x of [0,.32,1]){
   await pad([0,0,0,0]);await scene();
   await pad([x,0,.03,-.04]);s=await tick(32);
   assert.equal(s.aim,null,'Stick drift took aim');
   speeds.push(s.vx)
 }
 assert.ok(speeds[1]>speeds[0]+10&&speeds[1]<speeds[2]*.6,'Left stick speeds '+speeds);
 const px=s.x;
 await pad([1,0,-.8,.6],true);
 s=await tick(2);
 const b=s.rounds[0];
 assert.ok(s.x>px&&s.x-px<14&&s.vx>0&&s.face===1,JSON.stringify(s));
 assert.ok(b&&(-.8*b.vx+.6*b.vy)/Math.hypot(b.vx,b.vy)>.999,JSON.stringify(s));
 await pad([0,0,0,0]);await tick(44);
 await point(794,141);await mouse.down();await mouse.up();
 s=await tick(2);
 hitLine({...s,rounds:s.rounds.slice(-1)},794,141);
 await scene();await point(125,299);await mouse.click(box.x+125*box.width/960,box.y+299*box.height/720);
 await point(855,301);s=await tick(2);
 assert.ok(s.rounds.length===1&&s.rounds[0].vx<0,'A cursor flick redirected a shot already pressed');
 await scene();await pad([0,0,.6,-.8]);
 await page.evaluate(()=>window.pad.buttons[7].value=.6);s=await tick(2);
 assert.ok(s.charging&&s.rounds[0].vy< -650);
 await pad([0,0,0,0]);await tick(82);
 await page.evaluate(()=>window.pad.buttons[7].value=.1);s=await tick(2);
 assert.ok(s.rounds.some(b=>b.heavy&&b.vy< -750),'A centered stick lost its charge heading');
 await page.evaluate(()=>window.pad.buttons[2].pressed=true);
 s=await tick(22);assert.ok(s.swing>=1,'X did not cut');
 await page.evaluate(()=>window.pad.buttons[6].value=0);
 const result=await page.evaluate(()=>window.testMedium());
 assert.deepEqual(result,{clean:true,matched:true,broke:true,lightBends:true});
 console.log('PASS click snapshot, trigger aim retention, parry, water entry, trace isolation and jet deflection');
 assert.deepEqual(errors,[]);
 console.log('PASS analog swimming, right-stick dead zone, LB, opposite aim and mouse takeover')
}

(async()=>{
 let browser;
 try{
   assemble();
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   await test(await browser.newPage({viewport:{width:1080,height:620},deviceScaleFactor:1.5}))
 }finally{
   if(browser)await browser.close();
   fs.rmSync(dir,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

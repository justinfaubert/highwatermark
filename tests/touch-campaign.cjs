// CHROME=/usr/bin/chromium node tests/touch-campaign.cjs --web [--captures DIR]
// Real pointer capture from two simultaneous Chromium touch contacts. Only the
// test clock and scene setup live in the hook. Input goes through the screen.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 window.rehearse=(n=1,room)=>{
   if(room){
     resetTitle();selected=0;
     if(room==='desk'){visitBertas();hero.x=paintedHere().doors.find(d=>d.tag==='blueJar').x;hero.vx=0}
     if(room==='mill')visitNelo();
     if(room==='swim')beginTale(0);
     if(room==='wood'){beginTale(1);endTale()}
   }
   for(let i=0;i<n;i++){readPad();update(STEP)}
   render();
   return {mode,selected,place,hero:which,visits:visitMenu.open,x:hero?.x,y:hero?.y,vx:hero?.vx,
     guard:hero?.guard,cut:hero?.attack,stroke:hero?.stroke,dash:hero?.dash,ground:hero?.ground,
     chart:passageBook.show,aim:sight.device,line:hero?.shotLine,charge:hero?.hold,
     taps:[...taps.values()].sort()}
 }
}
(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'hwm-helm-')),file=path.join(temp,'check.html');
 const out=process.argv.includes('--captures')?process.argv[process.argv.indexOf('--captures')+1]:null;
 if(out)fs.mkdirSync(out,{recursive:true});
 let b;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await b.newPage({viewport:{width:900,height:540},hasTouch:true,isMobile:true});
   const cdp=await page.context().newCDPSession(page),errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(()=>{window.paintTurn=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:60,timeout:90000});
   const tick=(n=1,room)=>page.evaluate(([n,room])=>rehearse(n,room),[n,room]);
   const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+'.png')})};
   const box=async sel=>{
     const r=await page.locator(sel).boundingBox();assert.ok(r,'missing '+sel);return r
   };
   const at=async(sel,x=.5,y=.5,id=1)=>{
     const r=await box(sel);return {x:r.x+x*r.width,y:r.y+y*r.height,id}
   };
   const hand=k=>at('#thumb [data-hand='+k+']',.5,.5,2);
   const touch=async(type,...touchPoints)=>{
     await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
     await page.evaluate(()=>new Promise(paintTurn))
   };
   const tap=async(key,section='nav')=>{
     const point=await at('#helm '+section+' [data-hand='+key+']');
     await page.touchscreen.tap(point.x,point.y);return tick()
   };
   const check=async()=>{
     const bad=await page.evaluate(()=>[document.querySelector('#game'),...document.querySelectorAll('#helm button,#rose')]
       .filter(e=>e.offsetWidth).filter(e=>{
         const r=e.getBoundingClientRect();
         return r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
           e.id!=='game'&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
       }).map(e=>e.id||e.textContent));
     assert.deepEqual(bad,[])
   };
   let f=await tick();assert.equal(f.mode,'title');
   await check();await shot('title');
   assert.equal((await tap('right')).selected,1);
   assert.equal((await tap('right')).selected,0);
   assert.ok((await tap('attack')).visits);
   assert.equal((await tap('pause')).visits,false);
   f=await tap('use');assert.equal(f.place,'firstSwim');
   await check();await shot('swim');
   const label=()=>page.locator('#thumb [data-hand=jump]').textContent();
   assert.match(await label(),/kick/i);
   await touch('touchStart',await hand('jump'));assert.ok((await tick(3)).stroke>0);
   await touch('touchEnd');await tick(45);
   await touch('touchStart',await hand('dash'));assert.ok((await tick(3)).dash>0);
   await touch('touchEnd');await tick(22);
   f=await tap('pause');assert.equal(f.place,'berta');assert.equal(f.mode,'play');
   await tick(120);assert.match(await label(),/jump/i);await shot('home');await check();
   const walk=await at('#rose',.64),run=await at('#rose',.91);
   await touch('touchStart',walk);f=await tick(18);
   assert.deepEqual(f.taps,['right','town']);
   await touch('touchMove',run);f=await tick(36);
   assert.deepEqual(f.taps,['right']);assert.ok(f.vx>100,'running');
   await touch('touchStart',run,await hand('jump'));f=await tick(6);
   assert.deepEqual(f.taps,['jump','right']);assert.ok(!f.ground);
   await touch('touchEnd',await hand('jump'));assert.deepEqual((await tick()).taps,['right']);
   await touch('touchCancel');assert.deepEqual((await tick()).taps,[]);
   f=await tap('pause');assert.equal(f.mode,'pause');await check();await shot('menu');
   assert.equal((await tap('brace')).chart,true);
   assert.equal((await tap('pause')).chart,false);
   assert.equal((await tap('pause')).mode,'play');
   assert.equal((await tap('gear')).mode,'wardrobe');
   assert.equal((await tap('pause')).mode,'play');
   await tick(24,'desk');
   assert.equal((await tap('use','#thumb')).mode,'tale');
   assert.equal((await tap('pause')).mode,'play');
   await tick(30,'mill');await shot('mill');await check();
   await touch('touchStart',await hand('brace'));f=await tick(12);
   assert.ok(f.guard>0);await touch('touchEnd');await tick(8);
   await touch('touchStart',await hand('attack'));f=await tick(5);
   assert.ok(f.cut>0);await touch('touchEnd');await tick(80);
   f=await tick(24,'wood');
   const shotKey=await hand('shoot');
   await touch('touchStart',run,shotKey);f=await tick(16);
   await touch('touchMove',run,{...shotKey,x:shotKey.x-60,y:shotKey.y-45});
   f=await tick(70);assert.equal(f.aim,'thumb');assert.equal(f.charge,1);
   assert.deepEqual(f.taps,['right','shoot']);
   await touch('touchEnd',shotKey);f=await tick(2);
   assert.ok(Math.abs(f.line[0]+.8)<.02&&Math.abs(f.line[1]+.6)<.02);
   assert.deepEqual(f.taps,['right']);assert.equal(f.aim,'');
   await touch('touchCancel');
   f=await tick(24,'wood');assert.equal(f.hero,'silvio');
   await shot('wood');await check();
   await touch('touchStart',run,await hand('jump'));await tick(6);
   await touch('touchMove',run,await hand('grab'));f=await tick(2);
   assert.deepEqual(f.taps,['grab','right']);
   await touch('touchMove',run,await hand('jump'));f=await tick();
   assert.deepEqual(f.taps,['grab','jump','right']);
   await touch('touchMove',run,await hand('attack'));f=await tick();
   assert.deepEqual(f.taps,['attack','grab','right']);
   await touch('touchCancel');assert.deepEqual((await tick(80)).taps,[]);
   f=await tap('dash','#thumb');assert.ok(f.dash>0);
   for(const [width,height] of [[768,1024],[1024,600],[800,480],[640,360],[390,844],[320,568]]){
     await page.setViewportSize({width,height});await tick();
     await check();await shot('wood-'+width)
   }
   assert.deepEqual(errors,[]);
   console.log('Passed title, Visits, swim, home, pause, wardrobe, desk, guard, cut, dash, charged aim, two fingers, grip transfer, cancellation and seven sizes.')
 }finally{await b?.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

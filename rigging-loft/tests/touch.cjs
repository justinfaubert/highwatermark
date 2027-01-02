// node touch.cjs <capture directory> <player.html>
// Browser input proof. Inject real two-touch sequences via Chromium, step
// the same 120 Hz room as desktop and check both the poses and the inputs.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {mkdirSync}=require('node:fs');
const root=process.argv[2],url=require('node:url').pathToFileURL(process.argv[3]||path.join(root,'loft.html')).href;
(async()=>{
 mkdirSync(root,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const errors=[];
 try{
   const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1024,height:768}});
   const cdp=await page.context().newCDPSession(page);
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(url+'#proof');await page.waitForFunction(()=>!!window.trial,null,{timeout:65000});
   const tap=go=>page.locator('#rail [data-go='+go+']').tap();
   const drill=go=>page.locator('#drills [data-go='+go+']').tap();
   const shot=name=>page.screenshot({path:path.join(root,'touch-'+name+'.png')});
   const tick=n=>page.evaluate(n=>{
     trial.advance(n);
     const {loft:{p},steel:{s}}=trial;
     return {x:p.x,v:p.vx,mode:p.mode,line:p.line,action:s.action,attack:s.index,keys:s.old,
       round:s.round,duel:s.duel,win:s.win,grip:p.grip,gait:p.gait};
   },n);
   const controls=new Map();
   for(const id of ['stick','Space','KeyX','KeyE','KeyQ','KeyC']){
     const b=await page.locator(id==='stick'?'#windrose':'[data-press='+id+']').boundingBox();
     assert.ok(b.width>=43&&b.height>=43,id+' size');
     controls.set(id,{x:b.x+b.width/2,y:b.y+b.height/2,r:b.width/2});
   }
   const points=new Map();
   function send(type){
     return cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...points.values()]});
   }
   function hold(id,key,x=0,y=0){
     const type=points.has(id)?'touchMove':'touchStart',point=controls.get(key);
     points.set(id,{id,x:point.x+point.r*x,y:point.y+point.r*y});
     return send(type).then(()=>page.evaluate(()=>new Promise(requestAnimationFrame)));
   }
   function lift(id){const p=points.get(id);points.delete(id);return cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[p]})}
   function cancel(){points.clear();return send('touchCancel')}
   const run=(x=1,y=0)=>hold(1,'stick',x*.86,y*.86);
   const hand=key=>hold(2,key);

   await tap('lane');await tick(1);
   await run(.36);
   let f=await tick(42);
   assert.ok(f.keys.x>.22&&f.keys.x<.65&&f.gait==='walk','inner compass');
   await run();
   f=await tick(36);
   assert.ok(f.keys.x===1&&f.gait==='run','outer compass');
   await cancel();f=await tick(1);assert.equal(f.keys.x,0);

   await tap('flow');await tick(72);
   assert.equal(await page.locator('#rail [data-go=demo]').getAttribute('aria-pressed'),'true');
   await run(-1);await tick(1);
   assert.equal(await page.locator('#rail [data-go=demo]').getAttribute('aria-pressed'),'false');
   await lift(1);

   // Play the running draw with two thumbs. Move the right thumb from
   // Jump up to Grip, back to Jump for the release, then down to Cut.
   await tap('lane');await run();await tick(44);
   for(const [i,duration] of [21,34,65].entries()){
     await hand('KeyX');f=await tick(5);assert.ok(f.keys.attack&&f.keys.x===1);
     await lift(2);f=await tick(i===2?20:duration-5);assert.equal(f.attack,i);
     if(i===2){await shot('finish');await tick(duration-25)}
   }
   f=await tick(1);assert.equal(f.gait,'run');assert.ok(f.v>0);
   for(let i=0;i<120&&f.x<699;i++)f=await tick(1);
   await hand('Space');f=await tick(22);assert.ok(f.keys.jump);
   await hand('KeyE');f=await tick(1);assert.ok(f.keys.grip&&!f.keys.jump);
   for(let i=0;i<100&&f.mode!=='rope';i++)f=await tick(1);
   assert.ok(f.mode==='rope'&&f.line===0,'first line');
   await tick(20);await hand('Space');f=await tick(6);
   assert.ok(f.keys.jump&&f.keys.grip&&f.mode==='air','slide off line');
   await hand('KeyX');f=await tick(12);assert.ok(f.keys.grip&&f.keys.attack);
   await shot('flight');await tick(8);
   await hand('KeyE');f=await tick(1);
   for(let i=0;i<120&&f.mode!=='rope';i++)f=await tick(1);
   assert.ok(f.mode==='rope'&&f.line===1,'second line');
   const grip=f.grip;
   await run(0,-1);f=await tick(22);
   assert.ok(f.keys.y<-.48&&f.grip<grip,'climb while holding');
   await lift(2);f=await tick(2);
   assert.ok(f.keys.y<-.48&&!f.keys.grip,'remaining pointer still active');
   await lift(1);
   await tap('lane');await hand('Space');await tick(26);await lift(2);
   await run(0,1);await hand('KeyX');f=await tick(3);assert.equal(f.action,'plunge');
   await cancel();await tick(1);
   await tap('duel');await run(.6);await hand('KeyQ');f=await tick(12);
   assert.ok(f.duel&&f.keys.guard&&f.keys.x>.22);
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   f=await tick(1);assert.ok(!f.keys.guard&&!f.keys.x,'focus loss');
   await cancel();
   await tap('lane');await hand('KeyC');f=await tick(1);assert.ok(f.keys.slip);
   await lift(2);await tick(1);
   await tap('pause');await shot('menu');
   await drill('pace');await drill('view');await drill('sound');
   await drill('measure');f=await tick(1);
   assert.ok(f.duel&&f.round===3,'direct measure');
   await tap('demo');f=await tick(1400);assert.equal(f.win,1,'fourth demonstration');
   await tap('pause');await drill('restart');await tick(1);
   await page.keyboard.press('n');assert.equal((await tick(1)).round,3,'N opens Measure');
   await tap('lane');
   await page.evaluate(()=>{
     const pad={connected:true,buttons:Array.from({length:16},(_,i)=>({pressed:i===4||i===11})),axes:[0,0]};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
   });
   f=await tick(1);assert.ok(f.duel&&f.round===3,'LB + R3 opens Measure');
   await page.evaluate(()=>delete navigator.getGamepads);
   await tap('pause');await drill('restart');await tick(1);
   for(const [width,height] of [[1024,768],[768,1024],[800,512],[844,390],[390,844],[320,580]]){
     await page.setViewportSize({width,height});
     await tick(1);
     const result=await page.evaluate(()=>{
       const visible=[...document.querySelectorAll('#rail button,#hands button,#windrose,canvas')].filter(b=>b.offsetWidth);
       return [document.body.scrollWidth<=innerWidth,document.body.scrollHeight<=innerHeight,
         visible.every(b=>{const r=b.getBoundingClientRect();return r.width>=43&&r.left>=0&&r.right<=innerWidth+.1&&r.top>=0&&r.bottom<=innerHeight+.1})];
     });
     assert.deepEqual(result,[true,true,true],width+' × '+height);
     if(width===800||width===768)await shot(width+'x'+height);
   }
   assert.deepEqual(errors,[]);
   console.log('Passed touchscreen walk, run, combo, two ropes, airborne cut, climb, plunge, guard, slip, capture loss, fourth bout and six viewports.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

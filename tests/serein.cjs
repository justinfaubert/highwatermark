// node tests/serein.cjs [--web]. Stage specific edge cases in a temporary
// test page. The two full playthroughs live in ghost.cjs and assault.cjs.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'serein-'));
const pagePath=path.join(tmp,'fort.html'),web=process.argv.includes('--web');
const test=()=>{
 const q=window.q;
 const check=(v,label)=>{if(!v)throw Error(label+'  '+q('[mode,place,hero?.x,hero?.y,interaction().active?.tag,lines?.[0]?.[0]]'))};
 const tick=(n=1)=>q('for(let i=0;i<'+n+';i++)update(STEP);render()');
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 const press=(code='KeyE',n=2)=>{key(code,true);tick(n);key(code,false)};
 const at=(room,mode='play')=>check(q('place')===room&&q('mode')===mode,'Expected '+room+' / '+mode);
 const skip=()=>{check(q('mode')==='talk','Dialogue');press('Escape')};
 function use(tag){check(q('interaction().active?.tag')===tag,'Interact with '+tag);press()}
 const choose=(i=0)=>{check(q('mode')==='choice','Options');while(i-->0)press('ArrowDown');press()};
 function saveLoad(){
   press('Escape');press('KeyR');check(q('register.status').startsWith('Saved'),'Save');
   const before=q('JSON.stringify([arc,hero,place,coins,flags])');
   q('resetTitle()');tick();
   // The old town and fort share the Long Arcade register.
   for(const k of ['KeyV','ArrowRight','Enter','KeyR'])press(k);
   check(q('mode')==='pause'&&before===q('JSON.stringify([arc,hero,place,coins,flags])'),'Restore exact state');
   press('Escape')
 }
 tick();
 const start=()=>{
   q('resetTitle();selected=0');
   for(const k of ['KeyV','ArrowRight','ArrowDown','ArrowDown','ArrowDown','ArrowDown','Enter'])press(k);
   at('saltPans')
 };
 const fresh=()=>{start();q('toastTime=0;tipTime=0')};
 const placeAt=(place,x,y=610)=>{q('arrive("'+place+'",'+x+','+y+');');tick()};
 const hold=(k='KeyE')=>key(k,true),release=(k='KeyE')=>key(k,false);
 const testWith=(code,label)=>check(q(code),label);
 fresh();
 testWith('garrison()===10&&list.length===5','Fort entry');
 q('hero.x=388');press();testWith('!hero.bind','Running behind a guard does not subdue');
 hold('KeyS');hold();tick(17);testWith('hero.bind&&list[0].bound','Grab');
 release();tick(16);
 testWith('!hero.bind&&!list[0].bound&&list[0].phase==="call"&&arc.fort.spotted===1','Release breaks hold');
 tick(149);testWith('yard().alarm&&list.length===6&&garrison()===11','Alarm reinforcements');
 q('soundAlarm(440)');testWith('list.length===6','Only one reserve per yard');
 release('KeyS');
 fresh();
 q('hero.x=388');hold('KeyS');hold();tick(42);
 saveLoad();hold('KeyS');hold();hold('KeyA');tick(80);release();release('KeyA');
 testWith('arc.fort.quiet===1&&list[0].dead&&list[0].x<407','Hold restored with directional pull');
 tick(2);hold();tick(3);hold('KeyA');tick(95);
 release();release('KeyA');release('KeyS');tick(4);
 testWith('inCover(list[0].x,610)&&yard().out[0].x===list[0].x','Hide a body');
 const hidden=q('list[0].x');placeAt('weighHouse',82);placeAt('saltPans',128);
 testWith('list[0].dead&&list[0].x==='+hidden,'Body location survives both gates');
 q('Object.assign(list[2],{x:530,face:-1});hero.x=35');tick(1);
 testWith('!list[2].seenBodies[0]','Blue crate blocks a body sighting');
 fresh();
 q('hero.x=65;list[0].x=652;standDown(list[0],true);Object.assign(list[2],{x:812,face:-1})');
 tick(1);testWith('list[2].kind==="body"','Guard saw prisoner');
 tick(196);testWith('list[2].phase==="free"','Rescue windup');
 tick(185);testWith('!list[0].dead&&garrison()===10&&arc.fort.quiet===0&&!yard().out[0]','Guard unties prisoner');
 fresh();
 q('Object.assign(list[0],{x:484,face:-1});hero.x=299');hold('KeyS');tick(24);
 testWith('hero.sneak&&list[0].suspicion===0','Crate breaks sight');
 release('KeyS');tick(14);testWith('list[0].suspicion>.15','Exposed in light');
 hold('KeyS');tick(25);testWith('list[0].phase==="search"&&list[0].aimX===299','Search last known position');
 release('KeyS');
 fresh();
 q('arc.fort.surf=true;soundAt(332,610,250,"dash")');
 testWith('list[0].phase==="patrol"','Wave covers dash');
 q('arc.fort.surf=false;soundAt(332,610,250,"dash")');
 testWith('list[0].phase==="search"&&list[0].kind==="dash"','Audible dash');
 fresh();press('KeyR');tick(107);
 testWith('coins===19&&list[0].kind==="coin"&&list[1].kind!=="coin"','Paid decoy on one deck');
 press('KeyR');tick(107);testWith('coins===18&&list[0].kind==="trick"&&list[0].wary','Distractor loses effect');
 fresh();
 q('arc.liria={cup:3,known:{},landings:{},due:0};flags.cup=true;T=8.1');
 hold('KeyS');press('KeyR');testWith('arc.liria.sample&&coins===20','Fill at high surf');
 press('KeyR');tick(66);testWith('!arc.liria.sample&&list[0].darkUntil>T&&saltRange(list[0])===91&&coins===20','Water douses moving lamp');
 saveLoad();testWith('saltRange(list[0])===91','Doused across reload');release('KeyS');
 q('T+=7');testWith('saltRange(list[0])>300','Lamp relit');
 fresh();
 q('hero.x=348;hero.y=330;hero.vy=300;hero.ground=false');hold('KeyD');tick(1);
 testWith('hero.wall===-1&&hero.vy<=54','Brace on brass rail');press('Space');release('KeyD');
 testWith('hero.vy<0&&hero.vx<0&&hero.kickFloat>0','Wall kick');
 fresh();placeAt('saltPans',226,409);use('felt');at('saltPans','lock');
 for(let i=0;i<3;i++){q('lockP=lockTargets[lockIndex]');press()}
 skip();testWith('flags.felt&&coins===60','Lock reward');
 placeAt('saltPans',1247);use('sack');placeAt('weighHouse',1348,401);use('eye');skip();
 testWith('flags.pelican&&arc.fort.swapped&&!yard().alarm','Tripwire swap');
 q('hero.power=4;hero.hp=4;for(let n=0;n<3;n++)pelicanReturn()');
 testWith('hero.hp===5&&hero.power===37&&flags.returns===0','Third return heals');
 saveLoad();
 press('Escape');press('KeyA');press('KeyA');press();choose();
 testWith('garrison()===10&&!anyAlarm()&&flags.felt&&flags.pelican&&coins===60','Reset keeps unique loot');
 fresh();placeAt('weighHouse',1348,401);use('eye');choose();skip();
 testWith('flags.pelican&&yard().alarm&&!arc.fort.swapped','Steal trips reserve');
 fresh();placeAt('weighHouse',1610);
 q('list[4].face=1');hold('KeyS');tick(1);
 testWith('quietTarget()?.locked','Captain whistle');
 q('arc.fort.surf=true');testWith('quietTarget()?.ready','Surf opens captain');
 release('KeyS');
 placeAt('weighHouse',960,221);use('cord');q('soundAlarm(960)');
 testWith('yard().cut&&!yard().alarm&&!arc.fort.saltPans.cut','Independent alarm lines');
 fresh();
 q('raised(list[0]);arrive("weighHouse",93,610)');
 testWith('arc.fort.saltPans.alarm&&!yard().alarm','Escaping a live call has a cost');
 fresh();
 q('hero.x=420;hero.dash=.15;arc.south=true');
 hold('KeyS');tick();testWith('list[0].hp===list[0].max','Down sheathes the low fork');
 release('KeyS');tick();testWith('list[0].hp===list[0].max-4','The low fork strikes on a normal dash');
 fresh();
 testWith('(()=>{const e=list[1]; e.x=635;e.face=-1;hero.x=250;return watchAngle(e,hero)&&!watchAngle(e,{x:566,y:610})})()','Deck shelter');
 q('setPhase(list[1],"wind",0);list[1].aim=2.57;list[1].volley=true;updateFoe(list[1],STEP)');
 testWith('(()=>{const b=shots[0],e=list[1];return abs((b.x-e.x)*b.vy-(b.y-e.y)*b.vx)<.001})()','Crossfire follows its sight line');
 fresh();
 q('raised(list[0]);saltHit(list[0],7,"blast")');tick(150);
 testWith('!yard().alarm&&list[0].called','Charged shot interrupts call');
 q('setPhase(list[0],"wind",.12);list[0].volley=false;saltHit(list[0],2,"saber")');
 testWith('list[0].phase==="wind"&&list[0].cool===.12','Light hit cannot cancel thrust');
 for(const vote of [0,1]){
   fresh();
   q('for(const e of list)standDown(e,false)');placeAt('weighHouse',1790);
   q('for(const e of list)standDown(e,false)');use('charter');choose(vote);skip();
   testWith('flags.mantle&&coins===270&&arc.fort.bounty===250','Unrung bells reward');
   placeAt('weighHouse',780);use('worker');skip();
   placeAt('saltPans',510);use('worker');skip();
   placeAt('liria',1158,584);saveLoad();
   q('arc.liria.net=true;arrive("viaduct",33,583);landCatch();landCatch()');
   testWith('arc.liria.due==='+(vote?9:18),'One net dividend on new route');
   q('hero.inv=0;damagePlayer(500)');
   testWith('hero.hp==='+(vote?7:6),'Field ration first hit');
   q('hero.inv=0;damagePlayer(500)');
   testWith('hero.hp==='+(vote?6:5),'Next hit costs health');
   q('hero.hurt=0;hero.x=33;hero.y=390;hero.ground=false;hero.vy=170;fortCling(hero,-1)');
   testWith('mantleRoom()&&hero.wall===1','Mantle outside wall');
   q('local=1;freeze=0;hero.vx=0');hold('KeyA');tick(3);at('viaduct');press('Space');release('KeyA');
   testWith('hero.vx>0&&hero.vy<0','Kick before open exit');
   placeAt('atrium',500,419);placeAt('liria',1158,584);use('fortPier');choose();
   at('atrium')
 }

};
(async()=>{
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(pagePath,src.replace('\nboot();','\nwindow.q=o=>eval(o);boot();'));
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(pagePath).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   await page.evaluate(test);
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS grip, memory, rescue, sound, water, raiding, both charters, payouts and equipment')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

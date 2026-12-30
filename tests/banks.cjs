// CHROME=/usr/bin/chromium node tests/banks.cjs [--web]
// Stage at the lip of every exposed platform to cover all heights and
// facings, then use the normal controls to cross the lips and to drop.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function ledgeTests(actor){
 const check=(ok,msg)=>{
   if(!ok)throw Error(JSON.stringify({msg,which,place,x:hero.x,y:hero.y,vy:hero.vy,
     face:hero.face,ground:hero.ground,wall:hero.wall,hold:hero.grip,mode}))
 };
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const until=(test,n,msg)=>{while(!test()&&n-->0)tick();check(test(),msg)};
 const set=(...held)=>{keys.clear();for(const k of held)keys.add(k)};
 const startAt=(room,x,y)=>{flush();arrive(room,x,y)};
 const direction=d=>d===1?'right':'left';
 const count={};
 flush();resetTitle();selected=actor;route=4;start(actor);
 arc.journey.met=true;
 for(const id of ['wood','roofs','liria','hours']){
   count[id]=banks(id).length;
   for(const [x,y,d,h] of banks(id)){
     const toward=direction(d);
     startAt(id,x-d*36,y+48);set(toward);tick();
     check(hero.grip?.x===x&&hero.grip.face===d,'missed '+x+' at '+y);
     set();tick(28);
     check(hero.grip&&!hero.grip.pull&&hero.y===y+h&&hero.y<rooms[id].floor,'ground clearance');
     const raw=snapshot(),s=decodeRun(raw);
     check(s?.hero.grip.x===x,'save '+x);
     s.hero.grip.x+=1;
     check(!decodeRun(JSON.stringify(s)),'reject invented edge');
     set(toward);
     const startPull=T;
     until(()=>hero.ground,52,'pull up');
     if(h===134)check(T-startPull>.40&&T-startPull<.43,'a full lift from hanging');
     check(hero.y===y&&(hero.x-x)*d>35,'top of edge');
   }
 }
 check(count.wood>=16&&count.roofs>=33&&count.liria===4&&count.hours===2,'edge coverage');
 // A jump from a standstill against the fallen tree must reach the lip,
 // even with a quick tap. Also try running in, both ways and at full height.
 for(const d of [1,-1])for(const high of [false,true])for(const gap of [36,120,high?253:178]){
   const x=d>0?1710:2100,dir=direction(d);
   startAt('wood',x-d*gap,628);tick(3);
   set('jump',dir);press.add('jump');tick();
   if(!high){tick(5);set(dir)}
   until(()=>hero.grip,96,'tree from '+gap+' / '+high);
   check(hero.grip.x===x,'right tree lip');
   until(()=>hero.ground,61,'climb without a second jump');
   check(hero.y===348,'cross the tree');
 }
 // Holding Use across a transfer must never pull the hero down
 // onto the root again, even as the stem swings back after release.
 for(let id=0;id<4;id++){
   const [x,y,,f]=lianas[id];
   startAt('wood',x-45*f,628);
   set(direction(f),'use');press.add('use');
   until(()=>hero.vine?.id===id,25,'take root '+id);
   set(direction(f),'use','up');
   until(()=>hero.grip,125,'root to bank '+id);
   const grip=hero.grip;
   for(let i=0;i<97;i++){
     tick();
     check(!hero.vine&&(!hero.grip||hero.grip===grip),'no second grab '+id)
   }
   check(hero.ground&&hero.y===grip.y&&(hero.x-x)*f>105,'carry through to the bough '+id)
 }
 // Undershoot the first roof jump. Hold right, without Up, to roll
 // over the eave and buffer a second ground action as the knee clears.
 for(const next of ['jump','dash']){
   startAt('roofs',208,1100);tick(3);set('jump','right');press.add('jump');
   until(()=>hero.grip,110,'run to the eave');
   check(hero.grip.x===480,'first eave');
   set('right');until(()=>hero.grip.pull>.202,54,'over the lip');
   set('right',next);press.add(next);tick();
   until(()=>hero.ground,11,'mantle before '+next);
   tick();
   check(!hero.grip&&(next==='dash'?hero.dash:hero.vy<0&&!hero.air),'chain '+next);
 }
 // Near misses lower down the torso can vault or fall into a full grip.
 startAt('roofs',439,973);set('right');tick();
 check(hero.grip?.x===480,'shin at the eave');
 const shortStart=T;
 until(()=>hero.ground,36,'short vault');
 check(T-shortStart>.25&&T-shortStart<.30,'a quick vault over a shin-high lip');
 check(hero.y===958,'vault reaches the landing');
 startAt('roofs',438,973);set('right');tick();set();tick(26);
 check(hero.grip?.x===480&&hero.y===1092,'release to settle into a full hold');
 // Direction released a few ticks before contact still catches.
 startAt('wood',1100,565);hero.vx=355;set('right');tick(2);set();tick(12);
 check(hero.grip?.x===1170&&!hero.grip.pull,'buffered reach');
 // Up reaches a little further. A dash, a sail or an upward jump
 // never catches the edge in passing.
 for(const state of [{dash:.1},{reef:true},{vy:-230},{drop:.12}]){
   startAt('wood',1656,460);
   Object.assign(hero,state);findBank(hero,1,0);
   check(!hero.grip,'through movement '+JSON.stringify(state))
 }
 startAt('wood',1647,502);tick();findBank(hero,1,-1);
 check(hero.grip?.x===1710,'deliberate stretch');
 // Approach from on top. Hold the chord through the turn, save mid-turn,
 // finish it after resuming, then kick back out.
 for(const d of [1,-1]){
   const x=d===1?1170:1625;
   startAt('wood',x+65*d,506);tick(3);set('down',direction(-d));
   until(()=>hero.grip,30,'lower over edge');tick(12);
   check(hero.grip.lower&&hero.y>506&&hero.y<628,'continuous turn');
   pauseGame();resumeSnapshot(decodeRun(snapshot()));resume();
   set('down',direction(-d));tick(52);
   check(hero.grip?.x===x&&hero.face===d&&hero.y===624,'keep holding chord');
   set();tick();set('jump');press.add('jump');tick();
   check(!hero.grip&&hero.vy<0&&hero.vx*d<0,'kick out');
   startAt('wood',x+8*d,506);set('down',direction(-d),'jump');press.add('jump');tick();
   check(!hero.grip&&hero.drop&&hero.vy>0,'ordinary drop-through')
 }
 return {which,count}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'banks-')),file=path.join(tmp,'banks.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.ledgeTests='+ledgeTests+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const result=await page.evaluate(actor=>window.ledgeTests(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',result)
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// node tests/portable.cjs [--web]. The shipped game keeps its private clock.
// Only this temporary copy exposes the fixture builder to Playwright.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url'),os=require('node:os');
const writeGame=require('./support/write-game.cjs');
const web=process.argv.includes('--web');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'register-')),file=path.join(dir,'game.html');
const hook=`
window.q=s=>eval(s);
window.tick=()=>{update(STEP);render();return mode};
`;
(async()=>{
 let browser;
 try{
   writeGame(file,hook,{web});
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const errors=[];
   let page;
   const q=s=>page.evaluate(s=>window.q(s),s);
   const tick=()=>page.evaluate(()=>window.tick());
   async function open(){
     page=await browser.newPage({viewport:{width:1280,height:900}});
     page.on('pageerror',e=>errors.push(e.message));
     await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
     await page.goto(pathToFileURL(file).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     await tick()
   }
   async function load(file){
     const chosen=page.waitForEvent('filechooser');
     await q('register.status=""');
     await page.keyboard.press('i');
     await (await chosen).setFiles(file);
     await page.waitForFunction(()=>window.q('!!register.status'),null,{polling:30});
     return tick()
   }
   const fixture=text=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(text)});
   await open();
   // Rehearse a fixed hunt. Spray and camera shake pull from Math.random.
   // Neither their count nor extra movement rolls should change what drops.
   function hunt(noise){
     return q(`(()=>{
       resetTitle();route=0;start(0);seedRun(87113);
       const rows=[];
       for(let i=0;i<24;i++){
         for(let m=0;m<${noise};m++){rnd(0,1);rollRun("motion")}
         flags.scale=flags.round=false;arc.drop=0;
         addLoot({type:'pike',x:50,y:50});arcKill({type:'moth'});
         rows.push([flags.scale,flags.round])
       }
       resetTitle();return rows
     })()`)
   }
   const huntOrder=await hunt(0);
   assert.deepEqual(await hunt(137),huntOrder);
   for(const i of [0,1])assert.equal(new Set(huntOrder.map(row=>row[i])).size,2);
   const raw=await q(`(()=>{
     route=3;start(1);arrive('shaft',465,2271);
     seedRun(541);coins=119;hero.vy=-411;whirl(400,2330,111,-231);
     fireRound(hero,true,[1,0]);shots.at(-1).hit=[list[0]];
     pauseGame();return snapshot()
   })()`);
   const sample='Array.from({length:32},()=>[rollRun("drops"),rollRun("motion")])';
   const expected=await q(sample);
   await q('seedRun(541); for(let j=0;j<100;j++){Math.random();rnd(0,1);rollRun("motion")}');
   assert.deepEqual(await q('Array.from({length:32},()=>rollRun("drops"))'),expected.map(pair=>pair[0]));
   await q('seedRun(541);Storage.prototype.setItem=()=>{throw Error("blocked")};saveRun()');
   assert.match(await q('register.status'),/unavailable/);
   assert.equal(await tick(),'pause');
   const box=await page.locator('canvas').boundingBox(),downloading=page.waitForEvent('download');
   await page.mouse.click(box.x+141/960*box.width,box.y+70/720*box.height);
   const download=await downloading,copy=path.join(dir,'backup.json');
   assert.match(download.suggestedFilename(),/^highwatermark-silvio-shaft-.*\.json$/);
   await download.saveAs(copy);
   assert.equal(fs.readFileSync(copy,'utf8'),raw);
   await page.close();
   await open();
   // Different browser profile, selected route and hero. Keep this profile's
   // resident slot throughout import, even for a good file.
   const saved=JSON.parse(raw);saved.coins=13;
   const key='miramar.register.2.3.1';
   await page.evaluate(([k,s])=>localStorage.setItem(k,s),[key,JSON.stringify(saved)]);
   const resident=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).coins,key);
   for(const bad of ['{','x'.repeat(1024*1024+1),...[
      {version:55},{route:2},{random:{}},{hero:{x:1,y:2,hp:3}},
      {route:4,arc:{...saved.arc,journey:[]}},
      {water:{...saved.water,heights:[1]}},{shots:[{...saved.shots[0],hit:[999]}]},
      {arc:{...saved.arc,backwash:[null]}},{list:[null]},{flags:JSON.parse('{"__proto__":1}')}
   ].map(edit=>JSON.stringify({...saved,...edit}))]){
     assert.equal(await load(fixture(bad)),'title');
     assert.match(await q('register.status'),/incompatible/);
     assert.equal(await resident(),13)
   }
   assert.equal(await load(copy),'pause');
   assert.equal(await q('snapshot()'),raw);
   assert.equal(await q('shots.at(-1).hit[0]===list[0]'),true);
   assert.deepEqual(await q(sample),expected);
   assert.equal(await resident(),13);
   await q('saveRun()');
   assert.equal(await resident(),119);
   console.log('PASS real download with storage blocked, fresh profile, file import, invalid records, paused restoration, independent RNG streams');
   saved.version=1;delete saved.random;
   await page.evaluate(([k,s])=>{localStorage.removeItem(k);localStorage.setItem(k.replace(".2.",".1."),s)},[key,JSON.stringify(saved)]);
   await q('resetTitle()');
   // Open the Service Shaft cover before continuing its legacy slot.
   for(const k of ['v','ArrowRight','ArrowDown','ArrowDown','ArrowDown','Enter','r']){
     await page.keyboard.press(k);await tick()
   }
   assert.equal(await tick(),'pause');
   assert.equal(await q('coins'),13);
   const legacy=await q(sample);
   await q('resetTitle()');
   assert.equal(await load(fixture(JSON.stringify(saved))),'pause');
   assert.deepEqual(await q(sample),legacy);
   await q('saveRun()');
   assert.equal(await q('JSON.parse(localStorage.getItem(slotKey(1))).version'),1);
   assert.equal(await q('JSON.parse(localStorage.getItem(slotKey())).version'),2);
   // Cover ordinary states, including fresh fort guards and the office.
   const failed=await q(`(()=>{
     const failed=[];
     for(const id of Object.keys(rooms)){
       if(id==='watch')continue;
       resetTitle();route=['wood','roofs','hours','fulling','loftway','lucero','azul','assay','supper','patio','alcove','relay','heights','lido','lidoGallery','backPassage','sixth','arsenal','lowChoir'].includes(id)?4:id==='court'||id==='shaft'?3:arcRooms[id]?0:1;
       start(0);
       if(place!==id)arrive(id,350,rooms[id].floor||400);
       if(id==='supper')arc.journey.home.invited=true;
       if(id==='alcove')arc.journey.home.room.key=true;
       pauseGame();
       if(!decodeRun(snapshot()))failed.push(id)
     }
     return failed
   })()`);
   assert.deepEqual(failed,[]);
   // Preserve a half completed roof crossing, including the runner and book.
   await q('resetTitle();route=4;start(0)');
   await require('./first-light.cjs').runToRoof(page);
   await tick();
   assert.equal(await q('place'),'roofs');
   const roof=await q(`(()=>{
     Object.assign(arc.journey,{leg:3,fraction:.375,met:true});
     pauseGame();const raw=snapshot();resetTitle();return raw
   })()`);
   const broken=JSON.parse(roof);broken.arc.journey.leg=10000;
   assert.equal(await load(fixture(JSON.stringify(broken))),'title');
   assert.equal(await load(fixture(roof)),'pause');
   assert.equal(await q('snapshot()'),roof);
   const reloadSlot=async()=>{
     await page.keyboard.press('r');await tick();
     assert.match(await q('register.status'),/^Saved/);
     const raw=await q('snapshot()');
     await page.reload();
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     await tick();await page.keyboard.press('r');
     assert.equal(await tick(),'pause');
     assert.equal(await q('snapshot()'),raw)
   };
   // The bell changes respawn position, starts the watch and returns the spurs.
   // Take up the slack, load the line and release at the flash, twice.
   await q(`(()=>{
     resume();hero.x=ropeX;hero.y=ropeY;hero.ground=true;
     const j=arc.journey;
     Object.assign(j,{leg:ringerPath.length-1,fraction:0,lesson:true,turn:.5});
     pullRope(j);
     const waitFor=phase=>{
       let left=355;
       while(j.turn<phase||j.turn>=phase+.01){
         if(!--left)throw Error('Bell stopped at '+j.turn);
         update(STEP)
       }
     };
     for(let i=1;i<=2;i++){
       waitFor(.19);keys.add('use');press.add('use');update(STEP);
       waitFor(.49);keys.delete('use');update(STEP);
       if(j.beat!==i)throw Error('Missed stroke '+i)
     }
     pauseGame()
   })()`);
   await reloadSlot();
   assert.ok(await q('flags.spurs&&arc.journey.rung&&arc.journey.watch===1&&arc.journey.notes.includes("lights")'));
   await q('resume();descend(arc.journey,1);for(let i=0;i<17;i++)update(STEP);pauseGame()');
   await reloadSlot();
   assert.ok(await q('place==="liria"&&arc.journey.notes.includes("quay")&&arc.journey.stair===1&&arc.journey.watch===1'));
   console.log('PASS a moving roof runner, bell reward, clock, field notes and a town visit across full page reloads');
   assert.deepEqual(errors,[]);
   console.log('PASS legacy local and file upgrade without changing the old slot, snapshots in every non-practice room')
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

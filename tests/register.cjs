// Exercise a complete page reload at the same file URL using a temporary build.
// Only this test copy exposes a clock, scenario setup and game state.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url'),os=require('node:os');
const web=process.argv.includes('--web');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'register-')),file=path.join(dir,'game.html');
const hook=`
window.q=s=>eval(s);
window.tick=()=>{update(STEP);render();return mode};
`;
(async()=>{
 let b;
 try{
   require('./support/write-game.cjs')(file,hook,{web});
   b=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const page=await b.newPage({viewport:{width:1280,height:900}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   const q=s=>page.evaluate(s=>window.q(s),s);
   const tick=()=>page.evaluate(()=>window.tick());
   const press=async k=>{await page.keyboard.press(k);return tick()};
   const archive=async id=>{
     await press('v');await press('ArrowRight');
     for(let i=0;i<id;i++)await press('ArrowDown');
     await press('Enter')
   };
   const load=async()=>{
     await page.goto(pathToFileURL(file).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:30});
     await tick()
   };
   const capture=async name=>{
     if(process.env.SHOTS)await page.screenshot({clip:await page.locator('canvas').boundingBox(),path:path.join(process.env.SHOTS,name+'.png')})
   };
   await load();await press('Enter');assert.equal(await q('place'),'firstSwim');await q('start(0)');await tick();
   await page.keyboard.down('d');
   await q('for(let i=0;i<835;i++){if(hero.x>1660&&hero.x<1710&&hero.ground){keys.add(\'jump\');press.add(\'jump\')}update(STEP)}keys.delete(\'jump\')');
   await page.keyboard.up('d');
   assert.ok(await q("place==='wood'&&hero.x>1920&&hero.x<2880"));
   await press('Escape');await press('r');
   const forest=await q('snapshot()');
   await load();assert.equal(await press('r'),'pause');
   assert.equal(await q('snapshot()'),forest);
   await press('Escape');await require('./first-light.cjs').runToRoof(page);
   await tick();assert.equal(await q('place'),'roofs');
   // A 0.41 pause can contain the original speaker name in a hint.
   // Continue keeps the old slot intact until an explicit Save.
   const old=await q(`JSON.stringify({...JSON.parse(snapshot()),tip:'Follow Tesa east and climb to the watch bell.',tipTime:2,toast:'Tesa’s watch',toastTime:1})`);
   await q('localStorage.setItem(slotKey(),'+JSON.stringify(old)+')');
   await load();assert.equal(await press('r'),'pause');
   assert.equal(await q('tip'),'Follow Birdy east and climb to the watch bell.');
   assert.equal(await q('toast'),'Birdy’s watch');
   assert.match(await q('fieldNotes.first[1]'),/Birdy/);
   assert.equal(await q('localStorage.getItem(slotKey())'),old);
   await press('r');
   const saved=JSON.parse(await q('localStorage.getItem(slotKey())'));
   assert.equal(saved.tip,'Follow Birdy east and climb to the watch bell.');
   assert.deepEqual(saved.arc.journey.notes,JSON.parse(old).arc.journey.notes);
   await q('localStorage.removeItem(slotKey())');
   console.log('PASS Continue midway through the forest and run to the Tile Sea');
   await load();await archive(3);
   assert.equal(await q('route'),3);
   assert.equal(await press('Enter'),'play');
   await q("arrive('shaft',465,2271);hero.vx=88;hero.vy=-411;flags.boots=true;arc.returns=6;coins=122;whirl(400,2330,111,-231);fireRound(hero,true,[1,0]);shots.at(-1).hit=[list[0]]");
   await press('Escape');assert.equal(await press('r'),'pause');
   await capture('pause-save');
   assert.match(await q('register.status'),/^Saved/);
   await load();await archive(3);await capture('title-save');
   await press('ArrowRight');assert.equal(await press('r'),'title');
   await press('ArrowLeft');await press('Escape');await press('Escape');assert.equal(await press('r'),'title');
   await archive(3);
   const rect=await page.locator('canvas').boundingBox();
   await page.mouse.click(rect.x+(721+160)/1280*rect.width,rect.y+556/720*rect.height);
   assert.equal(await tick(),'pause');
   assert.ok(await q('flags.boots&&arc.returns===6&&hero.wet&&coins===122&&hero.vy===-411&&wakeField.length>0&&shots.at(-1).hit[0]===list[0]'));
   await press('Escape');assert.equal(await tick(),'play');
   await q('coins=0; resetTitle()');await archive(3);assert.equal(await press('r'),'pause');
   assert.equal(await q('coins'),122);
   console.log('PASS reload, mouse Continue, paused dive, wake, retained piercing hits and independent slots');
   await q('resetTitle();route=0;start(1);initPost();flags.boots=flags.familiar=flags.split=true;arc.north=arc.delivered=true;arc.cleared.undertow=true;arc.dead[2]=true;coins=251;backToShop()');
   await press('Escape');await press('r');await capture('saved-shop');
   await load();await archive(0);await press('ArrowRight');
   assert.equal(await press('r'),'pause');
   assert.ok(await q('place==="emporium"&&arc.dead[2]&&flags.familiar&&arc.north&&coins===251&&arc.delivered'));
   await press('Escape');await press('e');assert.equal(await q('place'),'shaft');
   await q('resetTitle();route=1;start(0);nextLine(true);arrive("deep",381,455);flags.spurs=true');
   await press('Escape');await press('r');await load();
   await archive(1);assert.equal(await press('r'),'pause');
   assert.ok(await q('hero.wet&&place==="deep"&&flags.spurs'));
   await q('resetTitle();route=2;start(0)');await press('Escape');await press('r');
   assert.equal(await q('localStorage.getItem(slotKey())'),null);
   await q('resetTitle();route=0;localStorage.setItem(slotKey(),"{");register.key=null');
   assert.equal(await press('r'),'title');
   await press('Enter');await press('Escape');
   await q('Storage.prototype.setItem=()=>{throw Error("no storage")}');
   assert.equal(await press('r'),'pause');assert.match(await q('register.status'),/unavailable/);
   assert.deepEqual(errors,[]);
   console.log('PASS restored delivery, shortcut, hotel, practice exclusion, invalid record and denied storage')
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

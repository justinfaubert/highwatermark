// CHROME=/usr/bin/chromium node tests/broken-mile.cjs [--web]
// Short fixtures for the gorge. first-light.cjs and saltwood.cjs drive the
// continuous route with keyboard events in both directions.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function crossingTest([actor,wide]){
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const check=(ok,what)=>{if(!ok)throw Error(JSON.stringify([which,wide,what,T,hero.x,hero.y,hero.vine]))};
 const until=(ok,n,label)=>{while(n-->0&&!ok())tick();check(ok(),label)};
 const hold=(...ks)=>{keys.clear();for(const k of ks)keys.add(k)};
 const startAt=(x,y=628)=>{flush();arrive('wood',x,y);tick(10)};
 const jump=()=>{keys.add('jump');press.add('jump');tick()};
 const attach=(id,n=175)=>until(()=>hero.vine?.id===id,n,'catch '+id);
 flush();resetTitle();wideView=wide;selected=actor;route=4;start(actor);
 // Old single-file saves can lie over the new void. Preserve their
 // progress towards town, and expand the dry sample arrays exactly once.
 startAt(9550);
 const old=JSON.parse(snapshot());old.hero.x=5630;
 for(const k of ['heights','velocity'])old.water[k].length=1441;
 const migrated=decodeRun(JSON.stringify(old));
 check(migrated?.hero.x===12830&&migrated.water.heights.length===3241,'old east gate');
 check(decodeRun(JSON.stringify(migrated)).hero.x===12830,'one migration');
 startAt(1390);hold('right');tick(195);
 check(hero.x<=1675&&hero.ground,'the old walking route stops');
 press.add('dash');tick(30);check(hero.x<=1675,'no dash through tree');
 hold('use','up');attach(0);until(()=>hero.grip,144,'handoff');
 until(()=>hero.ground,72,'climb');check(hero.y===348,'top of bank');
 // First free vine over solid ground. Compare releases from the same save.
 startAt(905);hold('right','use');attach(8);
 tick(15);hold();
 const saved=snapshot();render();check(snapshot()===saved,'render changes physics');
 const replay=()=>{
   resumeSnapshot(decodeRun(saved));resume();
   hold('right');tick(45);jump();tick(10);return [hero.vx,hero.vy,hero.x,hero.y]
 };
 const a=replay(),b=replay();
 check(a.every((v,i)=>v===b[i]),'save restores arc');
 resumeSnapshot(decodeRun(saved));resume();hold('left');tick(45);hold('right');jump();tick(10);
 check(a[0]>hero.vx+90,'pumping changes the launch');
 for(const [k,v] of [['id',99],['len',-4],['theta',77],['omega','bad'],['phase',98765]]){
   const corrupt=JSON.parse(saved);corrupt.hero.vine[k]=v;
   check(!decodeRun(JSON.stringify(corrupt)),'reject '+k)
 }
 // The same run and jump that used to reach the gate cannot clear the cut.
 startAt(9550);const hp=hero.hp,balance=coins;
 hold('right');tick(40);jump();tick(30);press.add('dash');tick();hold('right','down');
 until(()=>hero.washBack,195,'miss first crossing');hold();
 const drowned=snapshot();resumeSnapshot(decodeRun(drowned));resume();
 tick(54);check(hero.ground&&hero.x===9592&&hero.hp===hp&&coins===balance,'local recovery');
 startAt(10860,415);hold('right');until(()=>!hero.ground,60,'off the middle bank');hold('right','down');until(()=>hero.washBack,197,'miss second crossing');
 hold();tick(54);check(hero.x===10860&&hero.y===415&&hero.ground,'middle bank retained');
 // The glove needs a deliberate climb. It stays empty after descending
 // and coming back. Birdy knows how it got up there.
 startAt(9550);hold('use','right');attach(4);tick(46);jump();attach(5);
 hold('up');until(()=>arc.journey.notes.includes('glove'),340,'find glove');
 check(coins===balance+9,'nine gold');hold('down');tick(72);hold('up');tick(148);
 check(coins===balance+9&&arc.journey.notes.filter(n=>n==='glove').length===1,'no repeat gold');
 arrive('roofs',250,1100);hold();tick();
 check(!hero.vine&&!hero.vineExit&&mode==='talk'&&lines.some(l=>l[1].includes(actor?'robber':'pear')),'Birdy remembers');
 return {which,wide,velocity:a[0]}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'crossingTest-')),file=path.join(tmp,'crossingTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.crossingTest='+crossingTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.crossingTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'migration, catches, arc replay, recovery, discovery')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

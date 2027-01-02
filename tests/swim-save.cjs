// CHROME=/usr/bin/chromium node tests/swim-save.cjs [--web]
// A pad disconnect or a loss of focus can pause the opening before Esc skips it.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');

function swimSave(){
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 function check(ok,label){
   if(!ok)throw Error([label,place,mode,which,tale.hero,tale.act,tale.rise].join(' / '))
 }
 function store(i){
   resetTitle();beginTale(i);tick(167);
   loseFocus();check(mode==='pause','blur paused the swimmer');
   saveRun();
   const saved=decodeRun(localStorage.getItem(slotKey()));
   check(saved?.place==='firstSwim'&&saved.selected===i&&saved.hero.x===hero.x,'opening saved');
   resetTitle()
 }
 function skip(i){
   route=4;selected=i;
   const key=slotKey(),raw=localStorage.getItem(key);
   continueRun();
   check(mode==='pause'&&inSwim()&&hero.x===JSON.parse(raw).hero.x,'saved position');
   check(tale.hero===i&&!tale.act&&!tale.rung&&!tale.rise,'new swim state');
   resume();tick(3);render();
   press.add('pause');tick();
   check(mode==='play'&&which===(i?'silvio':'celia')&&place===(i?'wood':'berta'),'sibling wakes at home');
   check(localStorage.getItem(key)===raw,'continuing did not rewrite the save');
   resetTitle()
 }
 function ascent(){
   beginTale(1);
   // Use the actual crossing of the bell and the surface, then interrupt
   // the climb. Older saves carry the camera and swimmer but no tale object.
   for(let n=0;n<14400&&tale.rise<.5;n++)tick();
   check(tale.rung&&tale.rise>=.5&&mode==='play','rising past bell');
   loseFocus();
   const saved=decodeRun(snapshot());
   check(saved,'mid-rise snapshot');
   resetTitle();beginTale(0);tick(5);
   resumeSnapshot(saved);
   check(tale.hero===1&&tale.rung&&tale.rise>0&&tale.rise<1,'mid-rise resumed');
   resume();render();
   for(let n=0;n<2600&&inSwim();n++)tick();
   check(mode==='play'&&which==='silvio'&&place==='wood','natural finish');
   resetTitle()
 }
 return {store,skip,ascent}
}

(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'swim-save-')),file=path.join(dir,'game.html');
 let b;
 try{
   require('./support/write-game.cjs')(file,'window.swimSave=('+swimSave.toString()+')();',
     {web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   const ready=()=>p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await p.goto(pathToFileURL(file).href);await ready();
   await p.evaluate(()=>{window.swimSave.store(0);window.swimSave.store(1)});
   await p.reload();await ready();
   await p.evaluate(()=>{
     window.swimSave.skip(1);   // fresh page defaults to Celia
     window.swimSave.ascent();  // replaced Celia's tale with Silvio's rise
     window.swimSave.skip(0);   // previous story spent its bell and rise
   });
   assert.deepEqual(errors,[]);
   console.log('PASS swim saves, reload, both siblings, Skip and the natural ascent')
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

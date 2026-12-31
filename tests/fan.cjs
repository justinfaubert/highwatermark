// node tests/fan.cjs [--web]. Use the real balcony, both directions and a
// save during the last beat. The staged enemy is isolated only in this copy.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function fanTest(actor){
 const check=(ok,label)=>{if(!ok)throw Error([which,place,label].join(' / '))};
 function tick(n=1){for(let i=0;i<n;i++)update(STEP)}
 function until(test,n=120){
   for(let i=0;i<n&&!test();i++)tick();
   check(test(),'Timed out in '+list[0].phase)
 }
 resetTitle();route=0;wideView=!!actor;start(actor);
 const side=actor?1:-1;
 arrive('belfry',1400+330*side,567,-side);
 let e=list.find(o=>o.perch);
 list=[e];e.cool=.2;hero.inv=8;
 until(()=>e.phase==='wind');
 const initial=e.aim;
 hero.x-=100*side;tick(16);render();
 check(e.face===side&&Math.abs(e.aim-initial)>.1,'Did not follow during draw');
 until(()=>e.cool<=.2);
 const a=e.aim;
 hero.x+=185*side;tick(3);render();
 check(e.aim===a&&e.phase==='wind','Turned after lock');
 const saved=decodeRun(snapshot());
 check(saved&&saved.list[0].aim===a,'Lost lock in register');
 resumeSnapshot(saved);resume();e=list[0];
 until(()=>shots.length>0,30);render();
 check(e.phase==='rest'&&shots.length===3&&e.pattern===1,'First fan');
 shots.forEach((b,j)=>{
   const angle=a+(j-1)*.22;
   check(Math.hypot(b.vx-276*Math.cos(angle),b.vy-276*Math.sin(angle))<.001,'Shot missed its lane');
   check(canTurn(b)===(j!==1),'Iron centre or gold sides changed')
 });
 shots=[];
 until(()=>e.phase==='wind'&&e.cool<.18,240);
 delete e.aim; // A save from before the fan held its heading.
 render();until(()=>shots.length>0,30);
 check(shots.every(b=>Number.isFinite(b.vx+b.vy))&&shots.length===3,'Legacy aim');
 until(()=>!e.perch,240);render();
 check(e.pattern===2&&!e.volley&&e.y===rooms[place].floor-80,'Did not leave the balcony');
 hero.x=e.x+125*side;until(()=>e.phase==='wind');
 check(!e.volley&&e.hp===e.max,'Did not resume the standard duel');
 return which
}

(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fan-')),file=path.join(tmp,'balcony.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.testFan='+fanTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage();
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.testFan(actor),actor);
     console.log('PASS',who,'draw, aim lock, register, lanes, legacy volley, return to fencing')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

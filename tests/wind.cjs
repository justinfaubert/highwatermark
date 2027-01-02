// node tests/wind.cjs [--web]. Fixed-step world reactions on both roads.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function windTest(actor){
 const check=(pass,name)=>{if(!pass)throw Error([which,place,local,name].join(' / '))};
 const tick=n=>{for(let i=0;i<n;i++)update(STEP)};
 const flight=i=>birdFlight(roosts[place][i],i,hero.roost.at[i]);
 const clear=()=>hero.roost.at.every(n=>!n);
 resetTitle();route=4;start(actor);
 tick(80);check(clear(),'roost at rest');
 tick(141);check(hero.roost.at[0]>0&&flight(0)[3]>=0,'bird leads runner');
 pauseGame();const raw=snapshot(),pose=flight(0).join('/');
 tick(60);render();check(raw===snapshot()&&flight(0).join('/')===pose,'pause holds wingbeat');
 const run=decodeRun(raw);
 check(run,'saved flight');
 resumeSnapshot(run);check(flight(0).join('/')===pose,'same wingbeat on restore');resume();
 tick(150);check(flight(0)[0]===1264&&flight(0)[3]<0,'lands on moss');
 delete hero.roost;tick(1);check(!!roostClock(roosts.wood),'legacy save');
 hero.roost.at[3]='bad';tick(1);check(!!roostClock(roosts.wood),'old ground state can reset');
 arrive('roofs',148,1100);tick(2);render();
 check(clear()&&hero.roost.place==='roofs','new district');
 arc.journey.met=true;arc.journey.leg=1;
 tick(1);check(hero.roost.at[0]>0,'Birdy scatters the first martin');
 // Move to the rope with the player below the birds on the stairhouse.
 arrive('roofs',ropeX,ropeY);
 Object.assign(arc.journey,{leg:ringerPath.length-1,lesson:true,turn:.5});
 tick(2);check(clear(),'pair waiting on the stairhouse');
 pullRope(arc.journey);tick(68);
 keys.add('use');press.add('use');tick(61);keys.delete('use');tick(42);render();
 check(hero.roost.at[6]>0&&hero.roost.at[7]>hero.roost.at[6]&&flight(6)[3]>=0&&flight(7)[3]>=0,'staggered response to bell');
 arrive('wood',771,628);tick(2);check(hero.roost.at[0]>0,'first perch');
 hero.x=2321;tick(549);check(hero.roost.at[0]<0,'returns when coast is clear');
 tick(160);check(flight(0)[0]===819&&flight(0)[3]<0,'back at home');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'windTest-')),file=path.join(tmp,'windTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.windTest='+windTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.windTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'runner and Birdy, crossed perches, bell, pose restore and migration')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

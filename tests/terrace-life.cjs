// CHROME=/usr/bin/chromium node tests/terrace-life.cjs [--web]
// SHOTS=existing-directory saves the frames as seen by a player.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');

function pilot(){
 const tick=n=>{while(n-->0)update(STEP)};
 const check=(ok,msg)=>{if(!ok)throw Error([msg,mode,place,T,hero.x,hero.y,JSON.stringify(hero.roost?.nest)].join(' / '))};
 const nest=()=>hero.roost.nest;
 const walk=slow=>{
   if(slow)keys.add('town');
   keys.add('right');tick(slow?69:41);keys.clear()
 };
 window.doves=(scene,actor,wide)=>{
   let j=arc?.journey;
   switch(scene){
   case 'roost':
     flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);
     j=arc.journey;j.met=true;j.leg=ringerPath.length-1;
     arrive('roofs',1690,566,1);hero.ground=true;
     tick(6);
     check(art.eavesDoves&&nest()&&!nest().out,'parent on the bowl');
     break;
   case 'feed':
     walk(true);tick(258);check(hero.x>1730&&!nest().out,'quiet approach allows feed');break;
   case 'flight':{
     walk(false);check(nest().out,'runner flushed an adult');
     const raw=snapshot(),s=decodeRun(raw),at=nest().out;
     check(s,'save mid-flight');pauseGame();tick(60);check(snapshot()===raw,'pause');
     resumeSnapshot(s);resume();check(nest().out===at,'restore mid-flight');break
   }
   case 'circle':
     hero.x=1861;hero.y=566;hero.vx=hero.vy=0;hero.ground=true;
     tick(345);check(nest().out&&!nest().back,'keeps circling above noisy roof');break;
   case 'return':
     hero.x=1730;
     for(let n=0;n<300&&!nest().back;n++)tick(1);
     check(nest().back,'coming home');tick(62);break;
   case 'home':
     tick(180);check(!nest().out,'bird landed');break;
   case 'bell':
     j.strokeAt=T;tick(19);frameClock.before();tick(1);check(nest().out,'bell reaches nest');
     frameClock.paint(.45);tick(1);break;
   case 'runner':
     arrive('roofs',1580,708,1);j.leg=7;j.fraction=0;tick(6);
     check(nest().out,'Birdy startled the nest');break;
   case 'old':
     delete hero.roost.nest;
     check(decodeRun(snapshot()),'save without nest');
     j.leg=ringerPath.length-1;tick(2);check(!nest().out,'old save starts quietly');break;
   case 'cork':
     hero.x=1750;hero.y=566;hero.vx=hero.vy=0;hero.ground=true;flags.cork=true;
     hero.impactAt=T;hero.impactSpeed=750;tick(2);check(!nest().out,'cork quiets landing');
     flags.cork=false;hero.impactAt=T;tick(2);check(nest().out,'bare soles wake chick');break
   }
   const raw=snapshot();render();check(snapshot()===raw,'draw changed save')
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'doves-')),file=path.join(tmp,'play.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   for(const actor of [0,1])for(const wide of [true,false]){
     for(const shot of ['roost','feed','flight','circle','return','home','bell','runner','old','cork']){
       await page.evaluate(a=>window.doves(...a),[shot,actor,wide]);
       if(process.env.SHOTS)await page.locator('#game').screenshot({path:path.join(process.env.SHOTS,'doves-'+actor+'-'+(wide?'wide':'classic')+'-'+shot+'.png')})
     }
   }
   if(errors.length)throw Error(errors.join('\n'));
   console.log('PASS Rock doves · both heroes and widths, tread, return, pause, save, reload, bell and Birdy')
 }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

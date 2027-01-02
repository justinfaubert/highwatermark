// CHROME=/usr/bin/chromium [SHOTS=/tmp/salt-sleeve] node tests/salt-sleeve.cjs [--web]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const serveGame=require('./support/serve-game.cjs');
function runSleeve([actor,wide,capture]){
 const pictures={};
 const k=choirBook;
 function check(ok,why){
   if(!ok)throw Error(JSON.stringify({why,mode,which,place,wide,gold:coins,capacity:saltCapacity(),n:nightSaltCount(),
     target:interaction().active?.n,choice:liriaChoice?.options.map(row=>row[0])}))
 }
 function n(t=1,...inputs){
   for(const v of inputs)if(!keys.has(v))press.add(v);
   keys.clear();for(const v of inputs)keys.add(v);
   while(t-->0)update(STEP)
 }
 function shot(id){
   render();
   if(capture&&wide)pictures[id]=c.toDataURL().split(',')[1]
 }
 function select(label){
   const i=liriaChoice?.options.findIndex(([s])=>s.includes(label));
   check(mode==='choice'&&i>=0,'missing '+label);pickLiria(i);n()
 }
 function reload(){
   const raw=snapshot();render();const d=decodeRun(raw);
   check(d&&raw===snapshot(),'paint or save');
   resumeSnapshot(d);resume();flush();n(2);check(mode==='play','resume')
 }
 function gear(id){
   openWardrobe();const pos=wardrobeItems(0).findIndex(i=>i.id===id);
   check(pos>=0,'gear '+id);wardrobeSelect(0,pos);render()
 }
 function toggle(){
   gear('saltSleeve');wardrobeAction();closeWardrobe();flush()
 }
 function drawer(){
   check(interaction().active?.n==='Wet drawer','reach drawer');
   n(1,'use');n();check(mode==='choice','open drawer')
 }
 function bank(){
   const sheet=document.createElement('canvas'),b=sheet.getContext('2d');
   sheet.width=1090;sheet.height=4*306;b.fillStyle='#14132a';b.fillRect(0,0,sheet.width,sheet.height);
   const original=flags,painted=new Set();
   try{
     for(let j=0;j<4;j++){
       flags={...original,saltSleeve:!!(j&1),tideCuff:!!(j&2)};
       const frames=[['walk',8],['turn',0],['run',28],['turn',36],['guard',0]];
       frames.forEach(([family,i],a)=>quayWear.ink(b,family,i,a<2?-1:1,108+a*209,300+j*306,2));
       const x=b.getImageData(0,300*j+j*6,210,306).data;
       let total=0;for(let i=0;i<x.length;i++)total+=x[i];painted.add(total)
     }
   }finally{flags=original}
   check(painted.size===4,'independent materials on the same walk');
   if(capture&&wide)pictures.board=sheet.toDataURL().split(',')[1]
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;visitProof();n(6);
 arc.journey.choir=newChoir();k().bag[2]=3;coins=11;
 arc.journey.sailBag={wax:1,thread:1,wire:1,moths:0,rims:0};
 reload();check(!flags.saltSleeve&&nightSaltCount()===3&&looseSalt()===1,'old save loaded with three');
 const old=JSON.parse(snapshot());
 for(const bad of [false,0,1,'true',null]){
   old.flags.saltSleeve=bad;check(!decodeRun(JSON.stringify(old)),'invalid sleeve flag '+bad)
 }
 drawer();select('A sleeve');select('Use my');
 check(!flags.saltSleeve&&coins===11&&sailTrade.stock().thread===1&&sailTrade.stock().wax===1,'cannot spend missing money');
 coins=45;drawer();select('A sleeve');shot('sew');select(actor?'Use yours':'Use my');
 check(mode==='talk'&&worn('saltSleeve'),'fitted');nextLine(true);n(55);
 check(coins===(actor?15:33)&&sailTrade.stock().thread===actor&&sailTrade.stock().wax===actor&&sailTrade.stock().wire===1,'payment');
 check(nightSaltCount()===3&&saltCapacity()===3&&!looseSalt()&&saltCost(k())===1,'third now protected');reload();
 drawer();check(!liriaChoice.options.some(o=>o[0].includes('A sleeve')),'no duplicate sale');select('Leave');
 gear('saltSleeve');wardrobeInspect();shot('full');wardrobeAction();closeWardrobe();
 check(worn('saltSleeve'),'cannot stow while loaded');
 check(arc.journey.notes.includes('saltPocket')&&fieldNotes.saltPocket[0]==='The third measure','loaded journal');
 if(!actor)bank();
 takeNightSalt();toggle();check(saltCapacity()===2&&flags.saltSleeve,'stowed');
 landSalt(1);toggle();check(looseSalt()===1&&!worn('saltSleeve')&&saltCost(k())>1,'cannot refit when overloaded');
 reload();check(looseSalt()===1,'stow survives reload');
 const cash=coins;
 k().bag[0]=2;k().bag[1]=3;drawer();shot('sale');select('Sell only');
 check(coins===cash+11&&nightSaltCount()===2&&k().bag[0]===2&&k().bag[1]===3,'sell loose only');
 toggle();check(saltCapacity()===3,'refit below threshold');gear('saltSleeve');wardrobeInspect();shot('empty');closeWardrobe();
 flags.tideCuff=true;landSalt(1);arrive('lowChoir',saltComb.x,4025);n(90,'right');shot('dive');
 check(hero.wet&&saltCost(k())===1&&!saltRescue(true)&&nightSaltCount()===3,'swim with third');
 landSalt(1);check(saltCost(k())===1.28&&looseSalt()===1,'fourth carries risk');
 check(saltRescue(true)&&liriaChoice.index===1,'rescue decision');
 check(liriaChoice.text.includes('three')&&liriaChoice.text.includes('one loose measure'),'accurate rescue bill');shot('rescue');
 select('Keep swimming');check(onChoir()&&nightSaltCount()===4,'decline rescue');
 saltRescue(true);select('Take the sling');
 check(place==='arsenal'&&nightSaltCount()===3,'sling saves three');reload();
 arrive('lowChoir',saltComb.x,4025);n(5);landSalt(2);hero.hp=0;setMode('dead');n(1,'use');n();
 check(onChoir()&&nightSaltCount()===3&&hero.hp>0,'death saves three');reload();
 // Force exposure through the same inspection window every tick.
 arrive('backPassage',923,503);n(5);
 const h=arc.journey.home,s=h.lidoNight.freight;
 function inspect(){
   for(let i=0;i<72&&mode==='play';i++){
     local=(1330-923)/235;hero.x=923;freight.patrol(h,STEP)
   }
 }
 check(s,'inspector');inspect();check(!s.seized&&mode==='play'&&nightSaltCount()===3,'quiet third');
 landSalt(2);inspect();check(mode==='talk'&&s.seized===1&&nightSaltCount()===3,'two loose seized');nextLine(true);
 s.deal=true;s.carrying=true;inspect();check(mode==='talk'&&s.seized===2&&nightSaltCount()===2&&!s.carrying,'stamp beats the sleeve');
 nextLine(true);const purse=coins;landSalt(1);freight.finishLift(2,0,true);freight.finishLift(1,0,true);
 check(s.sold===2&&nightSaltCount()===1&&coins===purse+30,'quota unchanged');
 return {which,pictures}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sleeve-')),file=path.join(tmp,'test.html'),out=process.env.SHOTS;
 let browser;
 try{
   const web=process.argv.includes('--web');
   require('./support/write-game.cjs')(file,'window.runSleeve='+runSleeve.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   if(web)await serveGame(page,tmp,fs.readFileSync(file));
   else await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   if(out)fs.mkdirSync(out,{recursive:true});
   for(const wide of [true,false])for(const who of [0,1]){
     const {which,pictures}=await page.evaluate(args=>window.runSleeve(args),[who,wide,!!out]);
     if(errors.length)throw Error(errors.join('; '));
     for(const [name,png] of Object.entries(pictures))fs.writeFileSync(path.join(out,which+'-'+name+'.png'),Buffer.from(png,'base64'));
     console.log('PASS',which,wide?'wide':'classic','felt, cost, inventory, old saves, air, risks, stamp, quota')
   }
 }finally{
   if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// node tests/viaduct.cjs [--web]. Isolate just the first shield on the bridge.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function viaductTest(actor){
 let e;
 const pad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 function tick(n=1,button=-1){
   pad.buttons.forEach((b,i)=>b.pressed=i===button);
   while(n-->0){readPad();update(STEP)}
 }
 function check(ok,what){
   if(!ok)throw Error(what+' '+JSON.stringify({which,T,mode,
     player:[hero.x,hero.y,hero.dash,hero.hp,hero.inv,hero.counter],
     shield:[e.x,e.y,e.hp,e.phase,e.cool,e.face,e.lineHeight,e.reprise,e.slipped,e.openUntil]}))
 }
 function wait(test,what){
   for(let i=0;i<154&&!test();i++)tick();
   check(test(),what)
 }
 function stage(){
   pad.axes.fill(0);tick();
   resetTitle();route=4;start(actor);arrive('viaduct',550,583);
   hero.inv=0;e=list[0];list=[e];e.cool=0;tick();
   check(e.hp===18&&e.phase==='wind'&&e.lineHeight===-1,'initial high cut')
 }
 function vault(){
   pad.axes[0]=1;tick(28,0);tick(16);pad.axes[0]=0
 }
 stage();vault(); // A while the blade is still rising
 wait(()=>e.phase==='rush','first cut');
 check(e.face===-1&&hero.x>e.x,'initial heading through early leap');
 wait(()=>e.reprise,'turn after the committed cut');
 check(e.phase==='wind'&&e.face===1&&e.lineHeight===1&&e.cool>=.5,'second full warning low');
 wait(()=>hero.hp<hero.max,'return finds a stationary back');
 wait(()=>e.phase==='rest','no third cut');
 check(hero.hp===hero.max-1,'one hit');
 stage();wait(()=>e.cool<.32,'wait for the shoulder to rise');vault();
 wait(()=>e.phase==='rest','slip the blade');
 check(e.openUntil>T&&e.face===-1&&e.hp===18&&hero.hp===hero.max,'a clean pass opens him');
 wait(()=>hero.ground,'land');pad.axes[0]=-1;tick(2);tick(1,2); // turn and draw with X
 wait(()=>e.hp<18,'blade into opening');
 check(e.hp<=12&&!e.openUntil,'opening spent on one hit');
 stage();vault();
 wait(()=>e.reprise&&e.cool<.1,'low return can be met');
 pad.axes[0]=-1;pad.axes[1]=1;tick(2);tick(1,2);
 wait(()=>hero.counter,'low counter');
 check(e.phase==='rest'&&e.openUntil>T&&hero.hp===hero.max,'ordinary counter still works');
 stage();tick(110,6);
 check(hero.hp===hero.max&&hero.strain===1&&!e.reprise,'LT stops the first stroke');
 // Approach at speed from the real entrance with the whole watch present.
 pad.axes.fill(0);tick();resetTitle();route=4;start(actor);arrive('viaduct',168,583);
 e=list[0];pad.axes[0]=1;
 wait(()=>e.phase==='wind'&&e.cool<.47,'closing at speed');
 vault();wait(()=>e.openUntil>T,'open from a running approach');
 check(hero.x>e.x&&hero.hp===hero.max&&list.length>1,'passed under pressure');
 delete navigator.getGamepads;
 return which
}
(async()=>{
 const web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'viaduct-')),file=path.join(tmp,'viaduct.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.viaductTest='+viaductTest.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.viaductTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'viaduct, cross early or on the beat, draw, low counter and block')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

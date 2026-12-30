// CHROME=/usr/bin/chromium node tests/cadence.cjs [--web]
// Test on the viaduct to keep the blade independent of the mill lesson.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function cadence(actor){
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tick(n=1){while(n-->0)update(STEP)}
 function tap(code){key(code,true);tick();key(code,false)}
 function check(ok,msg){
   const p=hero;
   if(!ok)throw Error(JSON.stringify({msg,which,T,x:p.x,y:p.y,vx:p.vx,attack:p.attack,
     swing:p.swing,contact:p.contact,guard:p.guard,cut:p.cut,queue:p.queue,face:p.face,freeze}))
 }
 function until(test,n=80){
   while(n-->0&&!test())tick();
   check(test(),test.toString())
 }
 function stage(...targets){
   flush();resetTitle();route=0;start(actor);arrive('viaduct',500,583);
   const sample=list[0];
   list=targets.map(x=>({...sample,x,shield:0,broken:5,hp:48,max:48,cool:5}));
   tick();return hero
 }
 // Deliberately turn AND change line with a very short tap during hit
 // stop, then release both directions before the next simulation step.
 const p=stage(630,365);
 tap('KeyX');const startT=T;
 until(()=>p.contact);check(freeze>0&&list[0].hp===46,'first contact');
 key('KeyA',true);key('KeyW',true);tap('KeyX');key('KeyA',false);key('KeyW',false);
 tick(7);check(p.swing===1&&p.face===1&&p.queue,'committed first cut');
 check(decodeRun(snapshot())?.hero.cutEdge?.[0]===-1,'saved direction');
 until(()=>p.swing===2);const link=T-startT;
 check(link>.25&&link<.265&&p.linked&&p.turnCut&&p.face===-1&&p.cut===-1&&p.ground,'early rising return');
 until(()=>p.contact);check(list[1].hp===46,'reverse contact');
 tap('KeyX');until(()=>p.swing===3);
 check(p.finish&&!p.turnCut&&p.linked&&p.cut===0,'third hit');render();
 until(()=>p.contact);check(list[1].hp===40,'earned finisher damage');
 const miss=stage();tap('KeyX');tick(11);tap('KeyX');
 until(()=>miss.swing===2);
 check(T-miss.last<STEP&&T>.25&&miss.intent&&!miss.linked,'whiff recovered in full');
 // The last command wins. Guard beats a stale queued cut. A dodge
 // clears both the held pose and an older press in the same direction.
 const guards=[];
 for(const hit of [true,false]){
   const q=stage(hit?630:928);tap('KeyX');const start=T;
   tick(7);tap('KeyX');key('KeyG',true);
   until(()=>guarding(q));guards.push(T-start);
   check(!bladeSet(q)&&!q.queue,'guard must set');tick(6);
   check(bladeSet(q)&&q.swing===1,'no ghost swing');
   key('KeyG',false);tick(15);tap('KeyX');tick(8);
   key('KeyD',true);tap('KeyX');key('KeyD',false);
   key('KeyA',true);tap('KeyC');key('KeyA',false);
   until(()=>q.dash);
   check(q.face===-1&&q.vx<0&&!q.attack&&!q.queue,'reverse dodge');
   tick(34);check(q.swing===2,'dodge cleared buffer')
 }
 check(guards[0]>.21&&guards[0]<.22&&guards[1]>.26&&guards[1]<.28,'guard control');
 const feet=stage();tap('KeyX');tick(43);
 check(feet.x>507&&feet.x<512&&feet.ready===1,'measured front step');
 tick(160);check(!feet.ready,'stance expiry');
 tap('Digit1');tick(16);check(feet.ready===1,'draw at rest');
 tick(154);key('KeyD',true);tick(17);key('KeyD',false);
 check(heroPose(feet).ready===1,'saber stride');
 const retreat=stage(609);key('KeyG',true);tick(8);
 key('KeyA',true);tick(11);tap('KeyX');tick(13);
 check(retreat.face===1&&retreat.vx<0&&retreat.contact,'backstep while cutting');
 until(()=>guarding(retreat));
 check(retreat.face===1&&retreat.vx<0,'cover recovery');
 const close=stage(595);key('KeyD',true);tap('KeyX');tick(33);
 check(close.face===1&&close.x<540&&list[0].x-close.x>66,'crowding');
 const ledge=stage();ledge.y=393;ledge.x=1243;
 tap('KeyX');tick(37);
 check(ledge.ground&&ledge.y===393&&ledge.x<1246,'step at a ledge');
 // A low slash can skim a deck without burying its tip.
 for(const gear of [false,true]){
   const sweep=stage();flags.saber=gear;
   key('KeyS',true);tap('KeyX');
   let nearest=Infinity;
   while(sweep.attack){
     const h=sweep.traces.at(-1)[3];
     nearest=Math.min(nearest,sweep.y-h);
     tick()
   }
   key('KeyS',false);
   check(nearest>0&&nearest<16,'clear floor by a hand')
 }
 return {which,link,guards}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cadence-')),file=path.join(tmp,'cadence.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.cadence='+cadence.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.cadence(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'links, guard, reversal, input memory, footing and stance')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

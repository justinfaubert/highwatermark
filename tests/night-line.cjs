const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// Test the time clock separately from the gamepad expedition. The different
// shift outcomes all start from the same clock state and inventory.
function nightTest([actor,wide]){
 const check=(test,msg)=>{if(!test)throw Error(JSON.stringify([msg,which,wide,place,mode,T,hero.x,hero.y,arc.journey?.shift]))};
 const hold=(...next)=>{for(const k of next)if(!keys.has(k))press.add(k);keys.clear();for(const k of next)keys.add(k)};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const save=()=>{
   const s=snapshot();render();check(s===snapshot(),'drawing changed play');
   const obj=decodeRun(s);check(obj,'valid save');return s
 };
 const load=s=>{resumeSnapshot(decodeRun(s));resume()};
 const turn=()=>{hold('use');tick();hold()};
 const skip=()=>{check(mode==='talk','dialogue');render();nextLine(true)};
 const at=(x,y)=>{flush();arrive('loftway',x,y);tick(3)};
 flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);resetTitle();controller=true;
 for(const k of ['attack','up','up','jump']){hold(k);tick();hold()}
 check(mode==='pause'&&onLine()&&hero.x===155&&selected===actor,'title shortcut');
 check(decodeRun(snapshot()),'practice save');resume();
 resetTitle();controller=false;route=4;selected=actor;start(actor);flags.spurs=true;
 at(150,510);
 const startHere=save(),n=arc.journey.shift;
 for(const [x,y] of [[155,510],[1140,427],[2020,455],[3420,500],[155,835],[1110,833],[2100,860],[3180,834]]){
   at(x,y);save()
 }
 check(Object.keys(arc.cells).filter(k=>k.startsWith('loftway')).length===8,'eight survey cells');
 for(const patch of [{hand:-2},{stage:9},{card:'invented'},{card:'own',paid:'tom'}, {swing:{2:{at:0,omega:0,theta:0}}}]){
   const obj=JSON.parse(startHere);Object.assign(obj.arc.journey.shift,patch);
   check(!decodeRun(JSON.stringify(obj)),'malformed shift')
 }
 const obj=JSON.parse(startHere);
 obj.hero.vine={id:8};check(!decodeRun(JSON.stringify(obj)),'not a hook');
 // Lose the ledge, land on the walk, compare footsteps. The timer on
 // the machine is set separately from the forewoman's position.
 const drop=(soft,cover,stopped=false)=>{
   load(startHere);at(2069,455);
   const n=arc.journey.shift;
   Object.assign(n,{x:2255,face:1,wait:3,look:1});arc.journey.brake=stopped;
   hold('down','jump');tick();hold(...(soft?['down']:[]));
   for(let i=0;i<160&&!hero.ground;i++)tick();
   check(hero.ground&&hero.y===860,'drop');
   check(lineCover(n)===cover,'window');
   if(soft)check(hero.softAt===T&&hero.sneak&&hero.stride?.softLoad,'landing pose');
   check(soft||cover?n.alarm<0:n.alarm===T,'sound');save();
 };
 drop(true,false,true);drop(false,true);drop(false,false,true);
 tick(70);check(arc.journey.shift.seen,'turn to investigate');
 turn();skip();check(mode==='choice','ask for room');pickLiria(0);skip();
 check(arc.journey.shift.cleared,'permission');
 // Contact, pause, brake and release on a moving load.
 load(startHere);
 tick(191);at((lineLoad[0]+lineLoad[1])/2,lineLoad[2]);
 const old=hero.x;tick(82);check(hero.ground&&hero.x>old+80,'ride');
 const mid=save(),px=hero.x;tick(14);load(mid);tick();
 check(hero.ground&&abs(hero.x-px)<3,'ride restore');
 brakeMill(arc.journey);const frozen=hero.x;tick(90);check(hero.x===frozen,'sluice stop');
 brakeMill(arc.journey);hold('jump');tick();check(!hero.ground&&hero.vx>120,'bale momentum');hold();
 for(const [i,card] of ['tom','own','joint'].entries()){
   load(startHere);at(2076,860);const n=arc.journey.shift;
   if(i===2){at(1980,455);turn();skip();at(2076,860);check(n.slip,'agreement')}
   turn();check(mode==='choice'&&liriaChoice.options.length===(i===2?4:3),'choice list');render();
   const before=coins;pickLiria(i);skip();check(n.card===card&&!n.paid,'signed');
   at(3420,500);turn();skip();check(n.paid===card&&n.exit&&coins===before+(i===1?12:0),'payment');
   const after=coins;turn();skip();check(coins===after,'no duplicate pay');
   at(3720,500);turn();check(place==='loft','cage');
   load(save());check(arc.journey.shift.paid===card,'away');
   turn();check(onLine(),'return cage');
   at(90,510);turn();check(place==='hours','back to washing');
   meetRosa(arc.journey);skip();check(arc.journey.shift.atHome,'Rosa remembers');save()
 }
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nightTest-')),file=path.join(tmp,'nightTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.nightTest='+nightTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.nightTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'shift, soft landing, roller cover, ride, wages, visits')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// node tests/softstep.cjs [--web]. Exercise the production movement and paint path.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function softTest(actor){
 const check=(ok,name)=>{if(!ok)throw Error([which,place,local,name].join(' / '))};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const hold=(...next)=>{
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k)
 };
 function pose(){
   const m=bodyMass(hero,hero.stride),legs=[solePose(m,0),solePose(m,1)];
   const left=armsFor(m,hero,false),right=armsFor(m,hero,true);
   softStepPose(hero,m,...legs,left,right);
   check([...legs.flat(),...left,...right,m.hx,m.hy,m.nod,m.pitch].every(Number.isFinite),'finite joints');
   check(legs.every(l=>l[3]<=-14),'knees above boards');
   return {m,legs,left,right}
 }
 resetTitle();selected=actor;startFort();flush();tick(25);
 check(!paintSoftStep(hero),'normal stance');
 hold('down');tick(10);
 check(hero.stride.softDepth>0&&hero.stride.softDepth<1,'ease down');
 tick(19);check(hero.stride.softDepth===1&&hero.sneak&&paintSoftStep(hero),'crouch');
 const rest=pose().m.hy;
 check(rest<-80&&rest>-100,'low hips');
 for(const action of ['bind','climb','drag','grip','wet','hurt','attack','dash','fire','charging']){
   check(!paintSoftStep({...hero,[action]:1}),'yield to '+action)
 }
 // Follow each painted toe through several steps. Heel roll must not
 // move the pivot in room space until the shoe actually leaves the floor.
 for(const dir of ['right','left']){
   hold('down',dir);tick(23);
   let prev=[],plants=0,lift=0;
   for(let j=0;j<107;j++){
     tick();
     const {m,legs}=pose();
     const next=[];
     for(const [i,leg] of legs.entries()){
       const [, , , ,u,v,a]=leg;
       const x=hero.x+(u+34*Math.cos(a)-22*Math.sin(a))*m.k*hero.face;
       const y=v+34*Math.sin(a)+22*Math.cos(a);
       check(y<1e-6,'no penetration');
       lift=Math.max(lift,-y);
       if(abs(y)<1e-6){
         next[i]=x;
         if(prev[i]!=null){check(abs(prev[i]-x)<1e-6,'no slide '+dir);plants++}
       }
     }
     check(next.length>0,'at least one foot bears weight');
     prev=next
   }
   check(plants>=98&&lift>11,'full strides '+dir)
 }
 hold('down');tick(40);
 pauseGame();const raw=snapshot(),save=decodeRun(raw);
 render();check(raw===snapshot()&&save,'paint without save drift');
 resumeSnapshot(save);resume();check(paintSoftStep(hero),'saved crouch');
 hold();tick(31);check(!paintSoftStep(hero),'stand back up');
 Object.assign(hero,{x:116,y:290,vy:50,ground:false,drop:.42});
 hold('down');
 for(let n=0;n<150&&!hero.ground;n++)tick();
 check(hero.impactAt===T&&hero.stride.softLoad>.9,'down at contact');
 tick(14);
 const contact=pose();
 check(contact.m.hy>rest+13&&contact.left[5]>-24,'brush deck');
 tick(42);
 check(!hero.stride.softLoad&&abs(pose().m.hy-rest)<4,'recover');
 hold('jump');tick();check(!hero.ground&&!paintSoftStep(hero),'jump interrupts');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'softTest-')),file=path.join(tmp,'softTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.softTest='+softTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.softTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'quiet foot plants, landing, interrupts and resume')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

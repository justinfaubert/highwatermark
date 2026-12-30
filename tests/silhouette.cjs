// CHROME=/usr/bin/chromium node tests/silhouette.cjs [--web]
// Isolate the painting at fixed speeds so a change in the length of the
// run-up cannot hide a slipping foot. The route tests drive the actual run.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');

function silhouette(actor){
 flush();resetTitle();selected=actor;route=4;start(actor);
 const check=(ok,note)=>{if(!ok)throw Error(which+' '+note)};
 const p={...hero,strolling:false,ground:true,face:1,runningIn:false};
 const costume=tailor(which);
 check(costume.loose&&costume.palm&&costume.lower,'painted hand registers');
 const stride={...emptyStride(),heading:1,run:1,advance:1};
 let longest=0,peak=0,previous=0,contacts=0;
 for(const speed of [400,420,470,560,640,780,900]){
   p.vx=speed;p.x=p.walk=0;
   const step=stepLength(p),cadence=speed/step;
   check(cadence>=previous&&cadence<5,'cadence at '+speed);
   previous=cadence;
   const planted=[null,null],last=[null,null];
   for(let j=0;j<240;j++){
     const m=bodyMass(p,stride);
     check(Math.abs(m.pitch)<.24,'torso pitch at '+speed);
     for(const i of [0,1]){
       const leg=solePose(m,i);
       check(leg.every(Number.isFinite),'joint registers');
       const [x,y,,,u,v]=leg;
       longest=Math.max(longest,Math.hypot(x-u,y-v));
       if(last[i])peak=Math.max(peak,Math.hypot(last[i][0]-u,last[i][1]-v)*m.k);
       last[i]=[u,v];
       if((m.cycle+i)%2<stanceTime(m.run,m.gear)){
         const lock=p.x+m.k*leg[7];
         if(planted[i]==null){planted[i]=lock;contacts++}
         check(Math.abs(lock-planted[i])<.01,'support slides at '+speed)
       }else planted[i]=null
     }
     p.x+=speed*STEP;p.walk+=speed*STEP/(step*3.68)
   }
 }
 check(longest<150&&peak<9&&contacts>=56,'recovery arc');
 // Halfway through the flourish both boots point over the back shoulder.
 // The weight remains on one foot until the heel comes back down.
 Object.assign(p,{vx:0,attackTime:1,attack:1-.466/2,finish:true,counter:false});
 const pivot=bodyMass(p,{...emptyStride(),heading:1,steel:1});
 const front=solePose(pivot,0),back=solePose(pivot,1);
 check(front[8]<-.95&&back[8]<-.95&&front[5]===-22&&back[5]<-52,'spin on planted boot');
 return {which,contacts,maxAnkleDelta:+peak.toFixed(2),maxLegReach:+longest.toFixed(2)}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'silhouette-')),file=path.join(tmp,'silhouette.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.silhouette='+silhouette.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.silhouette(args),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'support, recovery and pivot')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

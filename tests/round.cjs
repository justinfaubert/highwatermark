// node tests/round.cjs [--web]   A temporary test page exposes no API in a release.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function checkRound(actor){
 const check=(ok,s)=>{if(!ok)throw Error([which,fitting.angle,s].join(' / '))};
 resetTitle();route=4;selected=actor;visitYard();openWardrobe();fitting.page=2;
 const world=T,pins=new Set(),pin=pearlPin;
 pearlPin=(id,...args)=>{
   check(args.slice(0,4).every(Number.isFinite),id+' matrix');pins.add(id);
   return pin(id,...args)
 };
 let passes=0;
 try{
   const p={...newPlayer(),x:210,y:524,h:371,face:1,ground:true,stride:{...emptyStride(),heading:1}};
   for(let i=0;i<(actor?3:6);i++){
     fitPearl(i);
     const reg=snapshot();
     for(const angle of [1,3,2,0]){
       turnGlass();check(fitting.angle===angle,'order');
       let lifted=0;
       for(let j=0;j<=36;j++){
         clock=fitting.turned+j/60;
         const m=bodyMass(p,p.stride),limbs=[[],[],[],[]];
         mirrorPose(p,m,...limbs);
         for(const arm of limbs)check(arm.slice(0,6).every(Number.isFinite),'joints');
         for(const leg of limbs.slice(0,2)){
           if(leg[5]<-23)lifted++;
           check(leg[5]<=-22,'below floor')
         }
         if(j===36){
           check(abs(limbs[0][4]-limbs[1][4])>29,'crossed boots');
           if(angle===1||angle===2){
             for(const [x,y,k,l,u,v] of limbs.slice(2)){
               check(abs(k-m.core)>abs(x-m.core)+5,'elbow folded into ribs');
               check(abs(u-k)<6&&abs(u-m.core)>28,'wrist');
               check(l>y+38&&v>l+34,'arm foreshortening');
               check(dist(x-k,y-l)<=44.01&&dist(k-u,l-v)<=42.01,'arm stretched')
             }
             check(limbs[0][9]===(angle===1?1:-1),'directional shoes');
           }
         }
         if(j%6===0){
           pins.clear();driveFigure(p,mirrorPose);passes++;
           if(j===36&&(angle===1||angle===2)){
             check(Array.from(pins).some(id=>id.startsWith('step')||id==='coastBuckle'),'painted shoe');
             check(pins.has(actor?'coastPalm':'openPalm'),'hand');
             check(pins.has(actor?(angle===1?'coastFront':'coastBack'):(angle===1?'direct':'turnBack')),'head')
           }
         }
       }
       check(lifted>8,'weight shift')
     }
     clock=fitting.turned+2.3;pins.clear();driveFigure(p,mirrorPose);
     check(pins.has(actor?'coastQuiet':'turnQuiet'),'private gesture');
     for(let study=1;study<=3;study++){
       pins.clear();movingGlass({...p,stride:{...p.stride}},study);check(pins.size>6,'moving study')
     }
     check(T===world&&snapshot()===reg,'menu advanced the world')
   }
 }finally{pearlPin=pin}
 return which+' · '+passes+' poses'
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-')),file=path.join(tmp,'wardrobe.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.checkRound='+checkRound.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.checkRound(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'turns and joint limits')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// node tests/stride.cjs [--web]. Travel, contact, hearing and a quiet visit.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function strideTest(actor){
 const check=(pass,name)=>{if(!pass)throw Error([which,place,local,name].join(' / '))};
 const tick=(n=1)=>{for(let i=0;i<n;i++)update(STEP)};
 resetTitle();route=4;selected=actor;start(actor);
 for(const kind of ['Stride','Spring','Step']){
   const k=which+kind,sheet=art[k],frames=travelFrames[k];
   check(frames.length===16&&frames.every(([x,y,r,b,cx,cy])=>
     x>=0&&y>=0&&r<=sheet.width&&b<=sheet.height&&x<cx&&cx<r&&y<cy&&cy<b),'register '+k)
 }
 tick(108);keys.add('town');keys.add('right');
 for(let k=0;k<510&&hero.x<703;k++)tick();
 check(hero.strolling&&hero.vx>100&&hero.vx<132,'walk');
 keys.clear();tick(288);render();
 check(hero.roost.at[0]===0&&hero.roost.visit?.lit&&travelPose(hero)[0]===42,'hand');
 check(arc.journey.notes.includes('perch'),'journal');
 pauseGame();const raw=snapshot(),run=decodeRun(raw);
 tick(61);render();check(raw===snapshot()&&run,'pause and save');
 const older=JSON.parse(raw);
 delete older.hero.gait;delete older.hero.roost;delete older.hero.impactAt;delete older.hero.impactSpeed;
 check(decodeRun(JSON.stringify(older)),'old saves');
 resumeSnapshot(run);resume();render();check(hero.roost.visit?.lit,'return to hand');
 keys.add('left');press.add('left');tick();keys.clear();
 check(!hero.roost.visit&&hero.roost.from?.i===0,'interrupt');
 tick(171);
 check(hero.roost.at[0]>0&&arc.journey.notes.filter(n=>n==='perch').length===1,'new perch');
 // Stay by the second perch, looking west past the automatic return time.
 Object.assign(hero,{x:1180,y:506,vx:0,vy:0,face:-1,ground:true});tick(481);
 check(hero.roost.at[0]>0&&!hero.roost.visit,'quiet company at second perch');
 hero.face=1;tick(171);
 check(hero.roost.visit?.lit&&arc.journey.notes.filter(n=>n==='perch').length===1,'second visit');
 arrive('wood',510,628);check(!hero.roost,'clear on arrival');tick(44);keys.add('right');
 const ids=new Set();
 for(let i=0;i<72;i++){tick();ids.add(travelPose(hero)[0])}
 check(ids.has(12)&&ids.has(13)&&ids.size>=15,'start and stride '+[...ids]);
 keys.clear();tick(5);
 check(hero.gait.brake>0&&travelPose(hero)[0]===14,'heel plant');
 tick(40);keys.add('jump');press.add('jump');ids.clear();
 for(let i=0;i<161;i++){tick();if(!hero.pivot&&!hero.tuck)ids.add(travelPose(hero)[0])}
 keys.clear();check([33,34,35,36,37,38,39,40,41,42,43,44].every(id=>ids.has(id)),'jump '+[...ids]);
 const sound=key=>{
   resetTitle();selected=actor;startFort();tick(24);
   keys.add('right');if(key)keys.add(key);
   let radius=0;
   for(let i=0;i<110;i++){
     tick();const f=arc.fort;
     if(f.lastStep===T&&f.noise.kind==='step'){radius=f.noise.r;break}
   }
   keys.clear();return radius
 };
 const runR=sound(),walkR=sound('town'),sneakR=sound('down');
 check(runR>walkR&&walkR>0&&sneakR===0,'audibility '+[runR,walkR,sneakR]);
 resetTitle();route=4;start(actor);tick(68);
 const pad={connected:true,axes:[.48,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 readPad();tick(49);check(hero.strolling&&hero.vx>85&&hero.vx<160&&!hero.runningIn,'stick takes control');
 pad.axes[0]=.64;readPad();tick(25);check(hero.vx>160&&hero.vx<208,'longer step');
 pad.buttons[15].pressed=true;readPad();tick(32);check(!hero.strolling&&hero.vx>350,'digital run');
 delete navigator.getGamepads;flush();
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'strideTest-')),file=path.join(tmp,'strideTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.strideTest='+strideTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.strideTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'stride, jump, hearing, visit, save and interrupt')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

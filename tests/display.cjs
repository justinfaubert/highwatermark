// node tests/display.cjs [--web]. Exercise the fractional clock on real game
// state, including a missed frame, a cut and two lenses on a high-DPI page.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function inspectDisplay(){
 const check=(ok,label)=>{if(!ok)throw Error([place,mode,label].join(' / '))};
 const close=(a,b)=>Math.abs(a-b)<1e-7;
 const tick=(n=1)=>{while(n--)update(STEP)};
 const quality=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'F2'}));
 function geometry(){
   const r=c.getBoundingClientRect(),w=frameWidth(),s=c.width/w;
   check(Number.isInteger(s)&&s===PX&&c.height===720*s,'backing size');
   check(close(g.getTransform().a,s)&&close(g.getTransform().d,s),'art grid');
   check(Math.abs(r.width/r.height-w/720)<.0001,'lens');
   const [px,py]=pointer({clientX:r.left+r.width*.32,clientY:r.top+r.height*.71});
   check(close(px+uiOrigin(),w*.32)&&close(py,720*.71),'pointer')
 }
 render(.5);geometry();check(PX===2,'forced detail');
 const original=playFrame;
 for(const actor of [0,1]){
   resetTitle();route=4;selected=actor;start(actor);
   arrive('wood',1010,628);keys.add('right');tick(99);
   const prev={x:hero.x,y:hero.y,walk:hero.walk,T,local};
   tick();keys.clear();
   const raw=snapshot();
   let sample;
   playFrame=()=>{
     sample={x:hero.x,y:hero.y,walk:hero.walk,T,local,
       attack:hero.attack,px:snap(hero.x)-cam,
       arm:hero.stride?.gripX,ax:shots[0]?.x,boot:clothesLift[2]}
   };
   for(const a of [0,.15,.5,.82,1]){
     render(a);
     for(const [k,v] of Object.entries(prev)){
       const now=k==='T'?T:k==='local'?local:hero[k];
       check(close(sample[k],lerp(v,now,a)),'phase '+k)
     }
     check(snapshot()===raw,'state changed by display')
   }
   const lead=426.26;
   hero.stride={gripX:6};hero.attack=.25;shots=[{x:200,y:317}];
   for(let i=0;i<15;i++){
     trackX=hero.x-lead;cam=Math.round(trackX);
     const x=shots[0].x,arm=hero.stride.gripX,attack=hero.attack;
     frameClock.before();
     T+=STEP;local+=STEP;clock+=STEP;
     hero.x+=3.131;hero.attack-=STEP;hero.stride.gripX+=2;
     trackX=hero.x-lead;cam=Math.round(trackX);shots[0].x+=4;
     render(.25);
     check(sample.px===snap(lead),'camera tremor');
     check(close(sample.arm,arm+.5)&&close(sample.ax,x+1),'pose or projectile');
     check(close(sample.attack,attack-STEP*.25),'attack time')
   }
   hero.attack=.4;hero.swing++;hero.stride={gripX:99};
   render(.5);check(sample.arm===99&&sample.attack===.4,'new swing');
   hero.x+=420;render(.1);check(sample.x===hero.x,'teleport');
   arrive('hours',541,514);render(0);check(sample.x===541,'arrival');
   arc.journey.axle=1.4;setLift(arc.journey);hero.y=clothesLift[2];hero.ground=true;
   tick(2);render(.33);check(close(sample.y,sample.boot),'moving lift');
   const saved=snapshot();pauseGame();render(.9);
   check(sample.x===hero.x&&sample.T===T,'pause');
   resumeSnapshot(decodeRun(saved));resume();render(0);
   check(close(sample.T,T)&&snapshot()===saved,'restore');
   // Even a failed paint must leave authoritative motion untouched.
   tick(3);const current=snapshot(),signal=new Error('test');
   playFrame=()=>{throw signal};
   try{render(.3)}catch(e){if(e!==signal)throw e}
   check(snapshot()===current,'failed paint');playFrame=original
 }
 const roomsSeen=Object.keys(rooms);
 for(const id of roomsSeen){
   resetTitle();
   route=['wood','roofs','hours','fulling','loftway','lucero','azul','assay','supper','patio','alcove','relay','heights','lido','sixth','arsenal','lowChoir'].includes(id)?4:id==='watch'?2:
     ['shaft','court'].includes(id)?3:arcRooms[id]?0:1;
   start(0);
   if(place!==id)arrive(id,350,rooms[id].floor||400);
   if(inLiria()){arc.liria.cup=4;arc.liria.reveal=-10;flags.redTin='home'}
   const before=snapshot();
   for(const lens of [false,true]){
     wideView=lens;render(.66);geometry();
     check(PX===2,'room detail')
   }
   check(before===snapshot(),'paint side effect');
   pauseGame();render(.82);geometry()
 }
 resetTitle();route=0;quality();render(.5);geometry();check(PX===3,'3x');
 quality();
 for(let i=0;i<24;i++)detail.pace(1/60);
 render(.4);check(PX===2,'Auto on high-DPI');
 for(let i=0;i<36;i++)detail.pace(1/30);
 render(.4);check(PX===1,'sustained slowdown');
 quality();render(.3);geometry();check(PX===1,'1x');
 quality();render(.4);check(PX===2,'2x');
 render();check(c.width===1280&&c.height===H,'native wide title screenshot');
 return roomsSeen.length
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hwm-display-')),file=path.join(tmp,'display.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();',()=>'\nwindow.inspectDisplay='+inspectDisplay.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1310,height:778},deviceScaleFactor:2}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1;localStorage.setItem('hwm.scale','2')});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const n=await page.evaluate(()=>window.inspectDisplay());
   if(errors.length)throw Error(errors.join('\n'));
   console.log('PASS interpolated motion, camera, cuts, restore, 1x to 3x, pointer and both lenses across',n,'rooms')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

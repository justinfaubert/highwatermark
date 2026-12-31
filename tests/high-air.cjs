// CHROME=/usr/bin/chromium node tests/high-air.cjs [--web]
// A clean title to either lookout. Use only movement controls until the
// isolated flight and impact measurements at the end.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function climbTest([actor,wide]){
 const check=(ok,what)=>{if(!ok)throw Error(JSON.stringify([which,wide,what,T,hero.x,hero.y,hero.vx,hero.vy,hero.vine?.id]))};
 const startRun=()=>{flush();resetTitle();wideView=wide;route=4;selected=actor;start(actor)};
 const hold=(...next)=>{
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k)
 };
 let high=628,fast=0;
 const tick=(n=1)=>{
   while(n-->0){
     update(STEP);
     high=Math.min(high,hero.y);fast=Math.max(fast,abs(hero.vx));
     if(local>3&&mode==='play'){
       const x=(hero.x-forestLeft())*forestZoom(),y=(hero.y-forestTop())*forestZoom();
       check(x>0&&x<frameWidth()&&y>85&&y<710,'lost runner')
     }
   }
 };
 const to=(ok,n=260)=>{while(!ok()&&n-->0)tick();check(ok(),ok.toString())};
 const climb=id=>{
   to(()=>hero.vine?.id===id,630);hold('up');
   to(()=>hero.grip,740);to(()=>hero.ground,94);hold();tick(20);
   check(hero.y===lianas[id][1],'hands on wrong bough')
 };
 const read=id=>{
   check(interaction().active?.tag===id,'missed '+id);
   hold('use');tick();check(mode==='talk'&&arc.journey.notes.includes(id),'listen');
   hold();tick();hold('pause');tick();hold();tick();
   const saved=decodeRun(snapshot());
   check(saved&&saved.hero.y<0&&saved.arc.journey.notes.includes(id),'save at '+id);
   resumeSnapshot(saved);resume();tick();
   check(!interaction().active&&mode==='play','only one read')
 };
 startRun();
 // The lanterns need the second dash, in the air. That is the Pike scale.
 flags.scale=true;
 hold('right','use');climb(8);
 hold('right');to(()=>hero.x>1420);hold('right','jump','use');climb(9);
 hold('right');to(()=>hero.x>2250);hold();tick(28);
 hold('left');to(()=>hero.x<1960);hold('left','jump');tick(23);
 hold('left');tick(3);hold('left','jump');to(()=>hero.x<1810);hold();to(()=>hero.ground);tick(32);
 check(hero.y===-741&&!flags.spurs,'western pier');
 hold('right');to(()=>hero.x>1790);hold();tick(34);
 hold('left');to(()=>hero.x<1480);hold('left','jump');tick(36);
 hold('left');tick(3);hold('left','jump');to(()=>hero.x<984);hold('left');to(()=>hero.ground);hold();tick(120);
 check(hero.y===-1020,'western lantern');
 hold('left');to(()=>hero.x<820);hold();tick(38);
 const before=coins;read('penny');check(coins===before+13,'pennies');
 startRun();
 hold('right');to(()=>hero.x>1650,800);hold('right','jump');to(()=>hero.grip);
 hold('right');to(()=>hero.x>4740,1360);hold('right','use');climb(13);
 hold('right');to(()=>hero.x>5570);hold('right','jump','use');climb(18);
 hold('right');to(()=>hero.x>6236);hold('right','jump','use');to(()=>hero.x>6390);
 hold('right','use');tick(4);hold('right','jump','use');tick(10);
 check(hero.turnUsed&&hero.tuck>0,'second press after run');
 const state=snapshot();render();check(state===snapshot(),'mutating render');
 const run=()=>{
   to(()=>hero.x>6750);hold();tick(115);
   check(hero.y===-1703&&!flags.spurs,'highest pier');
   return [hero.x,hero.walk,trackX,trackY]
 };
 const a=run();resumeSnapshot(decodeRun(state));resume();hold('right','jump','use');
 check(run().every((v,i)=>v===a[i]),'turn restore');
 hold('right');to(()=>hero.x>7338);hold();tick(28);read('meridian');
 pauseGame();render();resume();
 // The same short run-up above the brass sight should give both
 // runners a turn. Silvio has a small advantage in ground speed.
 flush();arrive('wood',6815,-1703);
 hold('right');tick(63);hold('right','jump');tick(37);hold('right');tick(4);
 hold('right','jump');tick(5);check(hero.turnUsed&&hero.tuck>0,'short run-up over the dome');
 // Same landing speed and input on the middle moss bank and a stone pier.
 const impact=(x,y)=>{
   flush();arrive('wood',x,y-300);hero.vy=1340;hold('down');
   to(()=>hero.y>y-83,50);hold('down','jump');to(()=>hero.ground,30);
   tick();check(hero.vy<0,'missed rebound');return -hero.vy
 };
 const moss=impact(5350,258),stone=impact(6520,-761);
 check(moss>stone+170,'elastic surfaces');
 flush();arrive('wood',4750,628);hold('right','use');
 const rides=new Set();let turns=0;
 for(let k=0;k<960&&hero.x<7870;k++){
   if(hero.vine){
     rides.add(hero.vine.id);
     if(hero.vine.age>.66)hold('right','use','jump');
     else hold('right','use')
   }else if(!hero.turnUsed&&hero.vy> -85&&canWheel(hero)){
     hold('right','use');hold('right','use','jump');turns++
   }
   tick()
 }
 check(rides.has(13)&&rides.has(14)&&rides.has(15)&&turns>=2,'linked pendulums');
 // Verify the actual crown, impact freeze, dodge and harp current.
 // The locked sole should meet the bird at y=0 on either side of
 // the collision. Camera, cloth and render cadence cannot move it.
 if(!actor){
   const inspect=()=>{
     const saved=snapshot()
     check(westPier.draw(hero),'left painted figure')
     const pose=highAir.frame(hero)
     for(const arm of [pose.near,pose.far]){
       check(abs(dist(arm[2]-arm[0],arm[3]-arm[1])-21)<.01,'upper arm')
       check(abs(dist(arm[4]-arm[2],arm[5]-arm[3])-23)<.01,'forearm')
     }
     for(let i=0;i<2;i++){
       const [kx,ky]=pose.knees[i],[x,y]=pose.legs[i]
       check(abs(dist(x-kx,y-ky)-36)<.01,'shin')
     }
     render(.37);check(snapshot()===saved,'air paint changed the game')
     return pose
   }
   flush();arrive('wood',6010,119)
   flags.cormorant=wide
   hold('down','dash','jump');tick()
   check(hero.bootDive&&hero.vy===0,'missing heel preparation')
   tick(3)
   const gather=inspect()
   hold('jump');to(()=>hero.vy>0,16)
   const heel=inspect()
   check(gather.knees[0][1]<heel.knees[0][1]-20,'missing knee lift')
   check(abs(heel.legs[0][1]+10.46)<.2&&heel.legs[0][2]===0,'boot misses the crown')
   to(()=>hero.boundOff,44)
   const rebound=inspect()
   check(rebound.legs[0].every((v,i)=>abs(v-heel.legs[0][i])<.05),'foot jumped on contact')
   tick(24)
   check(inspect().knees[0][1]<heel.knees[0][1]-27,'knee did not spring back')
   flush();arrive('wood',5900,325);hero.vx=698;flags.scale=true
   hold('right','dash');tick(9)
   check(hero.airDodge,'missing airborne dodge')
   const slip=inspect()
   check(slip.pitch>.7&&slip.knees[0][1]>slip.y,'collapsed dodge')
   flush();arrive('wood',windHarps[0].vent,windHarps[0].base)
   hold('up');to(()=>hero.liftPose>.95,85)
   const lift=inspect()
   check(lift.far[5]<lift.far[1]-20&&lift.look<0,'missing ride')
 }
 return {which,wide,high:Math.round(high),fast:Math.round(fast),moss:Math.round(moss),stone:Math.round(stone),turns}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'climbTest-')),file=path.join(tmp,'climbTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.climbTest='+climbTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.climbTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'two lookouts, save mid-turn, dive, rebound, relay')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

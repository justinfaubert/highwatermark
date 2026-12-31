// CHROME=/usr/bin/chromium node tests/bearing.cjs [--web]
// Exercise both ends of a move, its interruption and its saved presentation.
// All motion is produced by the live integrator and ordinary button presses.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

function bearingTest(){
 const check=(ok,msg)=>{
   if(!ok)throw Error(JSON.stringify({msg,which,place,mode,T,x:hero.x,y:hero.y,vx:hero.vx,vy:hero.vy,
     wet:hero.wet,ground:hero.ground,grip:hero.grip,move:landfall.record()}))
 };
 function hold(...next){
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k)
 }
 function advance(n,...next){hold(...next);while(n-->0)update(STEP)}
 function until(test,n,msg,...next){
   hold(...next);while(!test()&&n-->0)update(STEP);check(test(),msg)
 }
 function save(){
   const raw=snapshot();
   render(.42);render();
   check(raw===snapshot(),'render changed save');
   check(decodeRun(raw),'invalid snapshot');return raw
 }
 function load(raw){
   const state=decodeRun(raw);
   resumeSnapshot(state);resume();
   check(JSON.stringify(landfall.record())===JSON.stringify(state.landfall),'lost motion on restore');
   render()
 }
 function at(x,y=1160){flush();arrive('arsenal',x,y)}
 function visit(actor){flush();resetTitle();route=4;selected=actor;visitYard()}
 visit(0);
 check(livingCelia()&&onDock()&&hero.x===145,'visit');
 until(()=>landfall.over(),110,'running contact','right');
 check(landfall.record().rush,'fast approach');
 advance(38);
 check(abs(landfall.record().t-.147)<.004,'palm should rest on bronze');
 const palm=save();
 advance(43,'left');check(hero.ground&&hero.x<258&&!landfall.busy(),'back away');
 load(palm);advance(1,'jump','right');
 check(hero.vy< -1000&&hero.vx>400&&!landfall.busy(),'spring from stopped palm');
 load(palm);advance(19,'right');const crossing=save();
 advance(50,'right');check(hero.ground&&hero.y===1160&&hero.x>421,'follow through');
 const end=hero.x;
 load(crossing);advance(50,'right');check(abs(end-hero.x)<.01,'resume over the crown');
 at(432);until(()=>landfall.over(),60,'return contact','left','town');
 check(!landfall.record().rush,'walk modifier');
 advance(70,'left','town');check(landfall.over(),'walk carries weight longer');
 advance(30,'left','town');check(hero.ground&&hero.x<258,'walk out');
 at(336);advance(2);check(hero.ground&&hero.y===1098,'old spawn sits on top');
 advance(70,'right');check(hero.ground&&hero.x>420&&hero.y===1160,'step off old spawn');
 at(272);advance(1,'dash','right');check(hero.dash&&!landfall.busy(),'dash input');
 advance(1,'right');check(hero.x===287&&!hero.dash,'dash stops at metal');
 at(272);advance(1,'attack','right');check(!landfall.busy()&&hero.attack,'attack input');
 at(948);advance(8,'down');
 const turn=save();check(landfall.record()?.kind==='turn','turn inland');
 advance(1,'jump');check(hero.vy<0&&!landfall.busy(),'cancel turn');
 load(turn);advance(140,'down');
 check(hero.grip&&landfall.record().t===0,'lower both boots');
 const hanging=save();
 advance(6);advance(7,'down');advance(1,'up','left');
 check(hero.grip&&!hero.air,'retake the edge before getting wet');
 load(hanging);advance(1,'jump','left');
 check(hero.vy< -1000&&!hero.grip,'jump away from edge');
 load(hanging);advance(30,'up');const knee=save();
 advance(150);check(landfall.record().t===0,'settle back to hanging');
 load(knee);
 until(()=>hero.ground,160,'finish pull','up','left');
 check(hero.vx< -200,'continue running after a pull');
 at(951);advance(166,'down');advance(6);advance(27,'down');
 check(hero.wet&&!hero.grip,'drop into water');
 until(()=>hero.grip,45,'catch from the water','up','left');
 check(landfall.record().reach>0,'finish last stroke');
 advance(4,'up','left');load(save());
 until(()=>hero.ground,175,'climb to the stone','up','left','town');
 check(hero.x<980&&hero.y===1160&&hero.vx===-106,'walk after a wet pull');
 const [x,y,d]=banks('heights')[0],toward=d>0?'right':'left';
 flush();arrive('heights',x-d*36,y+48);advance(1,toward);
 check(hero.grip&&!landfall.busy()&&landfall.draw(hero),'ordinary town grip');
 advance(28);load(save());advance(56,toward);
 check(hero.ground&&hero.y===y,'original town timing');
 load(crossing);oldExposures=true;advance(75,'right');
 check(!landfall.busy()&&hero.ground&&hero.x>421,'change presentation in midair');
 oldExposures=false;
 visit(1);advance(82,'right');
 check(which==='silvio'&&hero.x>353&&hero.y===1160&&!landfall.busy()&&
   !rooms.arsenal.platforms.some(q=>q[2]===1098),'clear quay for Silvio')
}

(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bearing-')),file=path.join(tmp,'bearing.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.bearingTest='+bearingTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.bearingTest());
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS Arsenal contact, balance, reversal, launch, wet re-grip, town lift, save, cast change')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

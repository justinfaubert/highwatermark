const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// First Light to the Tile Sea without a warp or a double jump.
// Stop the clock to inspect the wind field, save and restore mid-ascent,
// and return by the same stair. Exercise the reed separately at the end.
function windTest([actor,wide]){
 const check=(test,msg)=>{if(!test)throw Error(JSON.stringify([msg,which,wide,place,mode,T,hero.x,hero.y,hero.hp,flags.harps]))};
 const hold=(...next)=>{for(const k of next)if(!keys.has(k))press.add(k);keys.clear();for(const k of next)keys.add(k)};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const to=(cond,n=600)=>{while(!cond()&&n-->0)tick();check(cond(),cond.toString())};
 const save=()=>{
   const s=snapshot();render();check(s===snapshot(),'drawing changed play');
   const obj=decodeRun(s);check(obj,'valid save');return obj
 };
 flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);
 hold('right');to(()=>hero.x>=1650,800);hold('right','jump');to(()=>hero.grip);
 hold('right');to(()=>hero.x>=8160,2600);hold('right','jump');tick(72);
 hold('right');to(()=>hero.x>=9546);hold();tick(80);
 check(hero.hp===hero.max&&windStrength(hero)>.99,'clear the shell');
 const invalid=save();invalid.list.find(isChoir).id=57;
 check(!decodeRun(JSON.stringify(invalid)),'bad nest');
 const light={x:hero.x,y:hero.y-42,vx:320,vy:0,mine:true},heavy={...light,heavy:true};
 const dart={...light,mine:false},sight={...light};
 for(let j=0;j<24;j++)for(const b of [light,heavy,dart,sight])moveRound(b,STEP,b===sight);
 check(dart.vy<light.vy&&light.vy<0&&light.y===sight.y&&heavy.vy===0,'loose shot, sight, dart and slug');
 for(const [i,h] of windHarps.entries()){
   hold('up');to(()=>hero.y<h.y+92);
   check(hero.liftPose>.95&&hero.vy<-860,'lift pose');
   // One pair turns on the way up. The other waits for the crown.
   if(wide)tick(63);
   const state=save();resumeSnapshot(state);resume();
   hold('up','right');to(()=>hero.x>=h.x-92);
   hold();to(()=>hero.ground);tick(17);
   check(hero.y===h.y&&interaction().active?.tag==='wire'+i,'on plinth');
   hold('use');tick();hold();tick(40);
   check(flags.harps===(2<<i)-1&&!!flags.reed===(i===2),'award');
   save();
   if(i===2)break;
   hold('right');to(()=>hero.x>=h.x+138);
   hold('jump','right');to(()=>hero.x>=windHarps[i+1].vent-66)
 }
 check(!flags.spurs&&worn('reed'),'unassisted crossing');
 hold('right');to(()=>hero.x>=12786);hold();tick(32);
 check(interaction().active?.tag==='eastStair','east stair');
 hold('use');tick(2);hold();tick(28);check(place==='roofs','arrived');
 const roof=save();
 hold('right');to(()=>mode==='talk');
 check(lines.some(([,s])=>s.includes(actor?'paws':'glasses')),'heard from home');
 hold();resumeSnapshot(roof);resume();
 hold('down','jump');tick(2);hold();tick(100);
 check(interaction().active?.tag==='highStair','return stairs');
 hold('use');tick(2);hold();tick(30);check(inWood(),'back to the sun');save();
 // Compare identical firings with the brass reed stowed and worn.
 hold('jump');tick(12);hold();
 const p=save();flags.stowed=['reed'];fireRound(hero,true,[-1,0]);
 const {vx,vy}=hero;check(!hero.spentReed,'stowed');
 resumeSnapshot(p);resume();fireRound(hero,true,[-1,0]);
 check(hero.spentReed&&hero.vx>vx+300&&hero.vy<vy,'kick');
 const old=hero.vx;fireRound(hero,true,[-1,0]);
 check(hero.vx-old<200,'once per flight');
 const shell=list.find(e=>e.type==='shell');
 setPhase(shell,'wind',1);shell.age=.36;
 check(shellGuard(shell,'steel')&&!shellGuard(shell,'heel')&&shell.phase==='rest','open a sealed shell');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'windTest-')),file=path.join(tmp,'windTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.windTest='+windTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.windTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'wind, all three harps, stair both ways, reed, shell')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

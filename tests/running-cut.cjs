const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// One clean new game. No warps, spurs or scripted steering until after
// the second vine. Real actions buffered during the preceding swing.
function runningTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([which,wide,msg,T,hero.x,hero.y,hero.vx,hero.vy,hero.flightCut,list[0]?.hp]))};
 const hold=(...next)=>{for(const k of next)if(!keys.has(k))press.add(k);keys.clear();for(const k of next)keys.add(k)};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const to=(cond,n=220)=>{while(!cond()&&n-->0)tick();check(cond(),cond.toString())};
 const save=()=>{
   const s=snapshot();render();check(snapshot()===s,'drawing changes simulation');
   const obj=decodeRun(s);check(!!obj,'save invalid');return obj
 };
 flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);
 hold('right');to(()=>hero.x>=1650,700);
 hold('right','jump');to(()=>hero.grip);hold('right');to(()=>hero.x>=4810,1300);
 hold();tick(72);
 const old=save();old.list=[];
 check(decodeRun(JSON.stringify(old)),'legacy wood save');
 resumeSnapshot(old);resume();
 check(list.filter(e=>e.type==='kite').length===7&&list.filter(isChoir).length===choirNests.length,'migration');
 hold('right','use');to(()=>hero.vine?.id===13);to(()=>hero.vine.age>=.66);
 hold('right','jump');tick(26);
 const phases=[];
 for(let cut=1;cut<=3;cut++){
   hold('right','jump','attack');tick();hold('right','jump');
   to(()=>hero.combo===cut&&hero.contact&&hero.attack>0,70);
   check(!hero.ground&&hero.links===cut&&list[0].hp===[6,4,2,-4][cut],'three clean hits');
   check(airCutWithin(hero,list[0],list[0].w*.36,24),'contact missed actual saber');
   phases.push(Math.round(100-hero.attack*100/hero.attackTime));
   const back=save();
   if(cut===2){
     // Resume leaves the cosmetic hit freeze behind. Compare equal simulation time.
     while(freeze>0)tick();
     tick(6);const after=[hero.x,hero.y,list[0].x,list[0].y];
     resumeSnapshot(back);resume();keys.add('right');keys.add('jump');tick(6);
     check(after.every((v,j)=>v===[hero.x,hero.y,list[0].x,list[0].y][j]),'mid-lift resume')
   }
   if(cut<3)to(()=>hero.attack/hero.attackTime<.54)
 }
 check(list[0].dead&&hero.finish&&arc.journey.notes.includes('lantern'),'turn');
 hold('right');to(()=>hero.ground,120);const run=hero.vx;
 check(hero.y===324&&run>=535&&hero.runOut?.through,'land running');
 tick(26);hold('right','jump');tick();check(hero.vy<-810&&hero.vx>530,'run into next jump');
 to(()=>!hero.ground&&heelLine(hero,1).mark===list[1],118);
 const glint=snapshot();tick(5);
 hold('right','jump','down','dash');tick();
 check(hero.bootDive&&hero.vy===0,'gather before dive');save();
 hold('right','jump');to(()=>hero.boundOff,60);
 check(list[1].hp===6&&hero.vy===-866&&!hero.turnUsed&&!hero.dash,'one damage and rebound');
 save();tick(43);hold('right');tick(4);hold('right','jump','use');tick();
 check(hero.turnUsed&&hero.tuck,'renewed turn');
 to(()=>hero.vine?.id===15,226);save();
 check(!flags.spurs&&hero.hp===hero.max,'no upgrade required');
 // Try every tick of the glint. Even a late press must leave a route to
 // the next vine without changing the jump and catch timing.
 let windowTicks=0;
 for(let delay=0;delay<45;delay++){
   resumeSnapshot(decodeRun(glint));resume();keys.add('right');keys.add('jump');
   tick(delay);
   if(heelLine(hero,1).mark!==list[1])break;
   hold('right','jump','down','dash');tick();hold('right','jump');
   to(()=>hero.boundOff,60);check(list[1].hp===6,'glint promised a bounce');
   tick(43);hold('right');tick(4);hold('right','jump','use');
   to(()=>hero.vine?.id===15,226);
   windowTicks++
 }
 check(windowTicks>=20,'heel cue too short at speed');
 // Isolate failure cases and collisions at the difficult boundaries.
 const startAt=(x,y)=>{flush();arrive('wood',x,y);hero.inv=0;hero.last=-10;hero.combo=0};
 startAt(4990,315);hero.vx=620;hero.vy=621;
 hold('right','attack');tick();hold('right');to(()=>hero.ground);
 check(!hero.contact&&hero.vx>=520,'a missed rake must land in stride');
 startAt(6490,179);const bird=list[0];bird.x=6490;bird.y=422;
 check(!heelLine(hero,0).mark,'shelf should cover crown');
 hold('down','dash');tick();hold();to(()=>hero.ground);
 check(!hero.bootDive&&!hero.dash&&bird.hp===6&&hero.y===324,'land on the shelf above a bird');
 for(const pin of [false,true]){
   startAt(6010,119);flags.kitePin=pin;
   hold('down','dash','jump');tick();hold('jump');to(()=>hero.boundOff,40);
   check(hero.vy===(pin?-1032:-866)&&list[0].hp===5,'pin height');
   check(crownHeight(list[0])==null,'crown cooldown');save()
 }
 startAt(5900,325);flags.scale=true;const k=list[0];k.x=6010;k.y=253;k.vx=-800;k.vy=0;
 setPhase(k,'rush',.32);hero.vx=698;hero.turnUsed=true;
 hold('right','dash');tick();hold('right');to(()=>hero.airDodge?.clean,19);
 check(hero.cool===0&&!hero.turnUsed&&hero.hp===hero.max,'crossing a swoop');
 startAt(5900,325);const unguarded=list[0];unguarded.x=5941;unguarded.y=248;
 setPhase(unguarded,'rush',.32);let hp=hero.hp;tick(3);
 check(hero.hp===hp-1,'swoop should punish and hit once');
 startAt(5940,324);const warning=list[0];tick(10);to(()=>warning.wind>.61);
 const aim=warning.aim;hold('left');tick(14);
 check(warning.aim===aim,'swoop steered after flash');
 startAt(5990,628);
 const low=list[0];low.x=6090;low.y=505;
 hold('up','attack');tick();hold('right');to(()=>hero.contact,28);
 check(!hero.ground&&hero.vy<-525&&low.lift>0,'grounded high cut should launch both');
 startAt(5935,30);
 const below=list[0];below.x=6032;below.y=94;
 hero.vy=816;hold('down','attack');tick();hold();
 to(()=>hero.contact,39);
 check(below.hp===3&&hero.vy<-465,'falling blade speed bonus and return');
 startAt(5510,628);
 const shard=save();shard.list[0].id=999;
 check(!decodeRun(JSON.stringify(shard)),'invalid kite index');
 for(const kite of list.slice(0,4))damageFoe(kite,9);
 check(flags.kitePin&&wardrobeItems(0).some(item=>item.id==='kitePin'),'equipable pin');
 save();
 // The same move is noisy at Fort Serein and never awards a silent hold.
 flush();arrive('saltPans',440,344);const guard=list[0];
 hold('down','dash');tick();hold('down');to(()=>hero.boundOff,40);
 check(guard.hp===guard.max-1&&!guard.bound&&arc.fort.noise?.kind==='steel','fort crown sound');
 // Also exercise the inverse projection used by the mouse above y = 0.
 startAt(7000,-1703);tick(2);
 sight.device='mouse';sight.until=T+1;
 const [x,y]=sightOrigin(hero,false);
 sight.x=(x+265-forestLeft())*forestZoom();sight.y=(y-130-forestTop())*forestZoom();
 const [dx,dy]=aimVector(hero);
 check(dx>0&&abs(130*dx+265*dy)<.001,'camera and aim disagree');
 hold('shoot');tick();check(shots.length&&shots[0].vy<0,'high shot clipped');
 render();
 return {hero:which,wide,run,phases,windowTicks}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'runningTest-')),file=path.join(tmp,'runningTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.runningTest='+runningTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.runningTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'chain, sprint, heel, flip, catch, save, dodge, pin')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

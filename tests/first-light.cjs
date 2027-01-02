// node tests/first-light.cjs [--web] [--laundry]. Both heroes start at a clean title.
// Only time and keyboard input drive the run. The private observations are
// snapshots, so the pilot cannot change the hero, a quest or a room.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
const web=process.argv.includes('--web');
// Drive the actual forest with input alone. The same walk works after
// loading a register at the old bridge or starting with the title run.
function crossMile(stop=12818){
 const held=new Set(),rides=[];
 function button(code,on){
   if(held.has(code)===on)return;
   if(on)held.add(code);else held.delete(code);
   window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 }
 button('KeyD',true);
 let climbed=false;
 for(let i=0;i<4600&&hero.x<stop;i++){
   if(hero.washBack||mode!=='play'||place!=='wood')throw Error('Lost crossing at '+hero.x);
   if(hero.grip)climbed=true;
   const v=hero.vine;
   if(v&&!rides.includes(v.id))rides.push(v.id);
   button('KeyE',hero.x>9560&&hero.x<11960);
   // Commit to a long jump over the ferryman before it seals and charges.
   button('Space',hero.x>1655&&hero.x<1710&&!hero.grip||
                  hero.x>8160&&hero.x<8492||!!v&&v.age>=.275);
   update(STEP)
 }
 for(const key of [...held])button(key,false);
 for(let i=0;i<28;i++)update(STEP);
 if(hero.x<stop-4||!hero.ground||rides.length<3)throw Error('Missed crossing '+JSON.stringify([hero.x,hero.y,rides]));
 return climbed
}
const hook=`
window.crossMile=${crossMile.toString()};
window.walkIn=i=>start(i);
window.stepFrames=(n=1)=>{for(let i=0;i<n;i++)update(STEP);render()};
window.observe=()=>({
  T,mode,route,selected,place,which,coins,x:hero?.x,y:hero?.y,ground:hero?.ground,
  basket:place==='hours'?clothesLift[2]:null,
  runner:place==='roofs'?tesaRoute(arc.journey):null,
  action:mode==='play'?interaction().active?.tag:null,voice:lines[0]?.[0],
  met:arc?.journey?.met,turn:arc?.journey?.turn,beat:arc?.journey?.beat,
  rung:arc?.journey?.rung,guide:arc?.journey?.guide,watch:arc?.journey?.watch,
  nextWatch:arc?.journey?.nextWatch,sail:arc?.journey?.sailReady,reef:arc?.journey?.reef,
  gliding:hero?.reef,vy:hero?.vy,width:c.width,
  spurs:flags?.spurs,dial:arc?.journey?.dial,told:arc?.journey?.told,
  cup:arc?.liria?.cup,equipped:flags?.cup,heard:arc?.liria?.heard,
  surf:arc?.fort?.surf,current:arc?.liria?.sample?.u,
  notes:arc?.journey?.notes.slice(),page:bookPage
});
`;
function play({hero:i,expedition=false,laundry=false,wide=false,night=false,coast=false}){
 const {observe:q,stepFrames:tick}=window;
 const check=(v,label)=>{if(!v)throw Error(label+' '+JSON.stringify(q()))};
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function press(code='KeyE',n=2){key(code,true);tick(n);key(code,false)}
 function until(test,limit,label,stride=4){
   for(let n=0;n<limit;n+=stride){if(test(q()))return;tick(stride)}
   check(test(q()),label)
 }
 function at(room,mode='play'){check(q().place===room&&q().mode===mode,'Expected '+room+' / '+mode)}
 function use(tag){check(q().action===tag,'Interact with '+tag);press()}
 function skip(){check(q().mode==='talk','Expected dialogue');press('Escape')}
 // The road to Fort Serein: up under the last arch and along the sea wall.
 function upToWall(){
   walk(635);use('luna');at('coveredStairs4');walk(470);
   key('KeyA',true);key('KeyW',true);until(s=>s.place==='breakwater',900,'Up the last steps');
   key('KeyA',false);key('KeyW',false);tick(4);
   key('KeyD',true);until(s=>s.x>1690,1200,'Along the wall');key('KeyD',false);tick(40)
 }
 function intoFort(){key('KeyD',true);until(s=>s.place==='saltPans',120,'The fort gate',1);key('KeyD',false)}
 function walk(x){
   const delta=x-q().x;
   if(Math.abs(delta)>2)press(delta<0?'KeyA':'KeyD',Math.round(120*Math.abs(delta)/(i?384:370)));
   tick(32);
   check(Math.abs(q().x-x)<10&&q().ground,'Walk to '+x)
 }
 function jump(x,y,twice=false){
   const d=x-q().x,dir=d<0?'KeyA':'KeyD';
   const run=Math.round(120*Math.abs(d)/(i?384:370));
   key(dir,true);key('Space',true);
   if(twice){
     tick(48);key('Space',false);tick(2);key('Space',true)
   }
   tick(run-(twice?50:0));key(dir,false);tick(25);key('Space',false);
   until(s=>s.ground,190,'Landing');tick(20);
   check(q().y===y&&Math.abs(q().x-x)<25,'Jump to '+x+', '+y)
 }
 function westRidge(){
   // The long jump up the ridge needs the new spurs.
   for(const [edge,x,y,twice] of [[2399,2203,433],[2050,1853,566],[1688,1381,278,true]]){
     walk(edge);jump(x,y,twice)
   }
   if(laundry){
     // A long return from the high ridge overshoots both little roofs.
     // Reach the line by sail and dash, then get to the wheel in one jump.
     walk(1450);
     check(q().width===(wide?1280:960),'View width on ridge');
     key('KeyA',true);press('Space',38);tick(2);
     key('Space',true);key('KeyW',true);tick(35);press('ShiftLeft');
     until(s=>s.gliding,75,'Wind after dash');
     until(s=>s.ground,360,'Crossing to the laundry');
     for(const k of ['KeyA','KeyW','Space'])key(k,false);
     tick(24);check(q().y===552,'Catch under rain wheel');
     walk(142);use('laundry');check(q().voice==='Pinned to a line','Read wash bill');skip();
     press('Space',98);tick(20);check(q().ground&&q().y===393,'Jump from line to wheel');
     return
   }
   for(const [edge,x,y] of [[1171,904,420],[813,580,518],[417,192,393]]){walk(edge);jump(x,y)}
 }
 tick();
 check(q().mode==='title'&&q().route===4&&q().selected===0,'Default start');
 if(laundry&&(q().width===1280)!==wide)press('KeyB');
 if(i)press('ArrowRight');
 // New Game opens with the swim; this test is about the walk in from the wood.
 press('Enter');at('firstSwim');window.walkIn(i);at('wood');
 check(q().which===(i?'silvio':'celia')&&!q().spurs&&!q().guide,'New runner');
 check(window.crossMile(),'Use the fallen tree');
 at('wood');tick(1);
 check(q().ground&&q().notes.includes('wood')&&Math.abs(q().x-12830)<110,'City entrance');
 use('path');at('roofs');
 check(q().x===148&&q().y===1100,'Arrive at the Tile Sea');
 press('KeyD',46);at('roofs','talk');
 check(q().met&&q().voice==='Birdy','Automatic greeting');
 check(q().runner.dir===-1&&q().runner.pose==='wave','Face the hero throughout the greeting');
 skip();
 const balance=q().coins;
 if(i||laundry){
   // Detour through the arcade below the first ledge. A repeat visit
   // must not pay twice, and the route back needs no tide spurs.
   walk(325);key('KeyS',true);press('Space');key('KeyS',false);tick(94);
   walk(461);use('window');skip();use('window');skip();
   check(q().coins===balance+6&&q().notes.includes('wages'),'Six pennies once');
   walk(145);press('Space',110);tick(25);check(q().y===1248,'First step up');
   press('Space',110);tick(25);check(q().y===1100,'Regain starting roof')
 }
 // Six ordinary jumps on the high road. No dash or extra jump required.
 for(const [edge,x,y] of [[379,560,958],[734,959,831],[1152,1370,708],
   [1512,1740,566],[1888,2112,433],[2220,2450,490]]){
   walk(edge);jump(x,y)
 }
 walk(2590);until(s=>s.action==='rope',260,'Wait for Birdy');use('rope');skip();
 for(let beat=1;beat<=2;beat++){
   until(s=>s.turn>.17&&s.turn<.23,300,'Birdy takes the weight');key('KeyE',true);
   until(s=>s.turn>.46&&s.turn<.51,248,'Rope at balance');key('KeyE',false);tick(1);
   check(q().beat===beat&&q().spurs===(beat===2),'Bell strike '+beat);tick(48)
 }
 check(q().spurs&&q().rung&&q().watch===1,'Tide spurs and first watch');
 until(s=>s.mode==='talk',220,'Count kitchens');skip();
 if(expedition){
   // Take the high western crossing and drop down to the low passage.
   // This surveys the upper left cell and every street under the roofs.
   westRidge();
   while(q().y<1330){
     const y=q().y;
     key('KeyS',true);press('Space');key('KeyS',false);
     until(s=>s.ground&&s.y>y,240,'Drop to street')
   }
   walk(2070);walk(1416);use('millway');at('hours');
   walk(285);use('rosa');skip();
   walk(424);until(s=>s.basket===514,1000,'A basket for the crossing');
   walk(565);until(s=>s.basket===279,490,'Ride above the millrace');
   walk(879);use('wash');skip();
   jump(1170,430);
   if(night){
     walk(1632);use('line');at('loftway');tick(24);
     press('Escape');at('loftway','pause');return q()
   }
   use('fulling');at('fulling');
   walk(555);use('nelo');skip();at('fulling','choice');press('Escape');
   walk(1052);walk(89);use('washExit');at('hours');
   walk(1828);use('freight');skip();use('freight');at('loft');
   walk(55);use('bell');at('lowerBell');walk(712);use('inez');skip();
   check(q().notes.includes('cuff'),'Inez makes a cuff');
   walk(893);use('return');at('liria');upToWall();
   // Wait for the same phase of the surf as the standalone ghost run.
   const period=1152;
   tick(period-1-Math.round(q().T*120)%period);
   intoFort();
   return q()
 }
 walk(2786);use('stair');at('liria');
 if(coast){
   walk(635);use('luna');at('coveredStairs4');
   // The Covered Stairs come between the Quay and the plaza. Keep west,
   // down into the canal and up the far street, until the plaza.
   key('KeyA',true);until(s=>s.place==='azul',6000,'Climb the Covered Stairs');key('KeyA',false);tick(30)
   walk(835);use('arsenalStair');at('arsenal');
   return q()
 }
 walk(959);use('ferry');at('lowerBell');
 walk(338);use('alma');skip();walk(92);use('cup');skip();
 check(q().cup===1,'Chipped cup');walk(891);use('return');at('liria');
 walk(65);use('west');at('shore');walk(184);use('pier');tick(162);use('pier');
 check(q().cup===2,'Lift at high water');
 until(s=>s.mode==='talk',590,'Vesper');check(q().heard,'Witnessed the other side');skip();
 walk(888);use('east');at('liria');
 walk(614);press('Space',112);tick(20);use('tesa');skip();
 check(q().mode==='tale'&&!q().told,'Birdy puts the book in your hands');
 press('KeyE',365);until(s=>s.mode==='play',310,'Birdy lifts her pen');
 check(q().told&&q().notes.includes('answer'),'Birdy and the seventh kitchen');
 if(i||laundry){
   use('tesa');at('liria','choice');press();skip();
   check(q().notes.includes('sail')&&q().coins===balance,'Invest Birdy’s wages in the sail');
   // At the same awning a chalk note covers her appointment. Let the
   // clock run normally except while reading in the journal.
   const appointment=q().nextWatch;
   tick(Math.floor((appointment-q().T-14)*120));
   check(!q().sail&&!q().reef&&q().watch===1,'Sail needs time');
   use('tesaNote');skip();
   const paused=q().T;press('KeyJ');at('liria','journal');tick(2400);
   check(q().T===paused&&q().nextWatch===appointment&&!q().sail,'Journal suspends the appointment');
   press('KeyJ');press('Escape');at('liria');
   tick(Math.ceil((appointment-q().T)*120)+2);
   check(q().watch===2&&q().sail&&!q().reef&&q().action==='tesaNote','Birdy rings the second watch');
   tick(8*120);use('tesa');skip();
   check(q().reef&&q().notes.includes('reef'),'Receive the offcut in person');
   use('tesa');at('liria','choice');press('ArrowDown');press('ArrowDown');press();skip();
   check(q().notes.includes('keel2'),'Birdy writes The Seventh Light on the order');
   use('tesa');skip();
   check(q().coins===balance,'No second charge');
   // One jump does not open the sail. After the second kick, hold Up
   // through the apex and check both the speed and the distance sailed.
   press('ArrowUp',74);
   check(!q().gliding&&q().vy>176,'A single jump descends normally');
   tick(75);check(q().ground&&q().y===412,'Back on the awning');
   for(const up of ['ArrowUp','KeyW']){
     press('Space',45);tick(2);press('Space',5);key(up,true);tick(54);
     const start=q();
     check(start.gliding&&start.vy>0&&start.vy<=176,'Catch the wind after a second kick');
     press('KeyD',18);
     check(q().x>start.x+32&&q().gliding,'Steer across the awning');
     press('KeyA',18);tick(12);
     check(Math.abs(q().x-start.x)<7,'Reverse course in the air');
     check(q().gliding&&q().vy<=176&&q().y-start.y>62&&q().y-start.y<71,'Sustained controlled descent');
     key(up,false);tick(14);
     check(!q().gliding&&q().vy>340,'Releasing Up restores the fall');
     tick(90);check(q().ground&&q().y===412&&!q().gliding,'Ready to glide again')
   }
 }
 key('KeyS',true);press('Space');key('KeyS',false);tick(100);
 walk(960);use('ferry');at('lowerBell');walk(580);use('bowls');skip();
 check(q().cup===3&&q().equipped,'Set the table and keep the cup');
 walk(890);use('return');at('liria');upToWall();intoFort();
 key('KeyS',true);tick(8);
 until(s=>s.surf&&s.T%9.6<9.4,1200,'Wait for surf');press('KeyR');key('KeyS',false);
 const current=q().current;
 check(Math.abs(current)>=240,'Take the surf');walk(62);use('west');at('breakwater');
 key('KeyA',true);until(s=>s.place==='coveredStairs4',3000,'Walk the breakwater');key('KeyA',false);
 key('KeyD',true);until(s=>s.place==='liria',2400,'Down the steps to the quay');key('KeyD',false);tick(30);
 walk(749);use('stair');at('roofs');
 check(q().current===current,'Carry a current from the fort');
 westRidge();
 use('wheel');tick(3);
 check(!q().current&&q().dial,'Rain wheel spends the current once');
 use('wheel');at('belfry');use('roofCar');at('roofs');
 check(q().dial&&q().notes.includes('line'),'Roof car stays open');
 const notes=q().notes;
 for(const id of ['first','lights','quay','chest','post','brother','answer','setting','current','line']){
   check(notes.includes(id),'Journal entry '+id)
 }
 check(new Set(notes).size===notes.length,'No duplicate notes on return visits');
 press('KeyJ');at('roofs','journal');check(!q().guide,'Quiet by default');
 const paused=q().T;press('ArrowRight');check(q().page===1,'Journal paging');
 press('KeyH');check(q().guide,'Guide enabled');press('KeyJ');at('roofs','pause');
 press('KeyH');check(!q().guide&&q().T===paused,'Guide disabled while clock paused');
 press('Escape');at('roofs');return q()
}
// File and HTTP tests have a private clock and real Playwright input.
// Advance the held movement only. Leave the room transition and asset
// load to the calling test's own paused or real-time loop.
async function runToRoof(page){
 const atGate=await page.evaluate(fn=>window.q('('+fn+')();interaction().active?.tag==="path"'),crossMile.toString());
 if(!atGate)throw Error('Could not reach the gate through the forest');
 await page.keyboard.press('e')
}
module.exports={play,hook,runToRoof,crossMile};
if(require.main===module)(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'first-light-'));
 const pagePath=path.join(tmp,'play.html');
 let browser;
 try{
   writeGame(pagePath,hook,{web});
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const laundry=process.argv.includes('--laundry');
   for(const hero of [0,1])for(const wide of laundry?[false,true]:[false]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     await page.goto(pathToFileURL(pagePath).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     const state=await page.evaluate(play,{hero,laundry,wide});
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',state.which,'from title to Vesper, Birdy, surf, rain wheel, Belfry and back.',state.reef?'Glide and watch change.':'',state.notes.length,'journal entries.',laundry?'Laundry '+(wide?'16:9':'4:3'):'');
     await page.close()
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

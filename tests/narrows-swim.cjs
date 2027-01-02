// CHROME=/usr/bin/chromium node tests/narrows-swim.cjs [--web] [--trace] [--currents] [--journey|--home]
// Default is the Low Choir visit. --journey uses the Saltwood test start
// and the watch. --home skips the prologue with Escape, then plays Celia's
// actual street route from Berta's without gear, a visit or a room jump.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const first=require('./first-light.cjs');
const writeGame=require('./support/write-game.cjs');

function swimNarrows([actor,wide,trace,delay,journey,home]){
 let held=[],deaths;
 function input(ticks,...codes){
   for(const code of held)if(!codes.includes(code))window.dispatchEvent(new KeyboardEvent('keyup',{code}));
   for(const code of codes)if(!held.includes(code))window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
   held=codes;
   for(let i=0;i<ticks;i++)update(STEP)
 }
 function tap(code){input(1,code);input(1)}
 function position(){
   const p=hero;
   return [which,wide,delay,mode,place,...[T,p?.x,p?.y-70,p?.vx,p?.vy,p?.hp].map(Math.round),onChoir()?interaction().active?.n:null]
 }
 function check(ok,why){if(!ok)throw Error(why+' '+JSON.stringify(position()))}
 function run(d,goal,max=1000){
   for(let i=0;i<max&&!goal();i++)input(1,d);
   input(26);check(goal(),'street')
 }
 resetTitle();
 if(wideView!==wide)tap('KeyB');
 if(journey){
   if(selected)tap('ArrowLeft');
   if(home){
     tap('Enter');input(60);check(inSwim(),'new game');
     tap('Escape');input(120);check(place==='berta','wake at home');
     run('ArrowLeft',()=>hero.x<=128);
     tap('KeyE');input(110);check(place==='waterside','blue door');
     run('ArrowRight',()=>place==='azul');
     run('ArrowRight',()=>hero.x>=811);
     tap('KeyE');input(110);
     check(!arc.journey.rung&&!flags.spurs,'eastern street before the watch')
   }else firstRoad({hero:actor,coast:true});
   check(onDock()&&!flags.divingMain&&!flags.tideglass,'ordinary Arsenal');
   deaths=deathCount;
   for(let i=0;i<150&&hero.x<1120&&onDock();i++)input(6,'ArrowRight');
   input(70,'ArrowDown','ArrowRight');input(0);
   swim('under Gaspar',1520,1820);
   swim('to outfall',3690,1840);
   tap('KeyE')
 }else{
   if(selected!==actor)tap('ArrowRight');
   tap('KeyV');check(visitMenu.open,'open Visits');tap('Enter')
 }
 check(onChoir()&&mode==='play'&&selected===actor&&wideView===wide,'Low Choir from First Light');
 // Wait at the launch for different phases of the forty-second current.
 input(delay*120);
 const before=T,k=choirBook();
 deaths=deathCount;
 function saved(rose){
   const record=decodeRun(snapshot())?.arc.journey.choir;
   check(record?.mains===1&&record.rose===rose&&record.lodged[0],'save after '+(rose?'ring':'wheel'))
 }
 // Steer every 50 ms. Lead the swimmer by a fraction of a second to allow
 // for the slip when crossing a current. All target heights are body centres.
 function swim(label,x,y,rx=80,ry=80){
   for(let i=0;i<240;i++){
     const p=hero,dx=x-p.x,dy=y-(p.y-70);
     check((onChoir()||journey&&onDock())&&mode==='play'&&p.hp>0&&deathCount===deaths,label);
     if(Math.abs(dx)<rx&&Math.abs(dy)<ry){
       input(0);render();
       if(trace)console.log(label,JSON.stringify(position()));
       return
     }
     const buttons=[],u=dx-.14*p.vx,v=dy-.14*p.vy;
     if(Math.abs(u)>42)buttons.push(u>0?'ArrowRight':'ArrowLeft');
     if(p.wet&&Math.abs(v)>42)buttons.push(v>0?'ArrowDown':'ArrowUp');
     if(trace&&!(i%10))console.log(label,JSON.stringify(position()),buttons.join(' '));
     input(6,...buttons)
   }
   check(false,'No progress reaching '+label)
 }
 swim('stove',1375,2030);
 check(k.lodged[0]&&arc.spawn.x===1375,'stove checkpoint');
 tap('KeyE');check(mode==='choice'&&liriaChoice.bell,'first kitchen');render();
 tap('Escape');check(mode==='play','leave kitchen');
 tap('KeyV');check(k.ping,'sound the way');
 swim('lintel',1490,2470);
 swim('opening',1860,2610);
 // Stay between the long shelf and the ridge, then descend through
 // the narrow opening between their supports.
 swim('dive',1940,3240,70,55);
 swim('under the stone',3290,3235,80,53);
 swim('cleft',3990,3240,52,54);
 swim('east channel',3990,3690);
 swim('under the bed',4440,3690);
 swim('shut grille',4920,3480);
 input(54,'ArrowUp');input(0);
 check(hero.y-70>=3420&&Math.abs(hero.x-4920)<200,'grille holds before opening');
 swim('wheel',4920,3970);
 check(!k.mains,'wheel starts shut');
 tap('KeyE');check(k.mains===1,'turn wheel');saved(false);
 // Hands off the controls. The initial shove cannot carry a diver all
 // the way to the ring unless the water itself has changed course.
 const liftAt=T;
 let through=false;
 for(let i=0;i<80&&hero.y-70>2780&&mode==='play';i++){
   input(6);
   const y=hero.y-70;
   if(y>=3260&&y<=3420&&Math.abs(hero.x-4920)<220)through=true;
   if(trace&&!(i%10))console.log('lift',JSON.stringify(position()))
 }
 check(through&&hero.y-70<=2780,'ride the lift through the grille');
 const liftSeconds=+(T-liftAt).toFixed(2);
 swim('ring',4620,2540);
 check(!k.rose,'ring starts latched');
 tap('KeyE');check(k.rose,'pull iron ring');saved(true);
 tap('KeyE');check(place==='patio','Rose Yard');
 input(12);render();
 tap('KeyE');check(onChoir()&&choirBook().rose&&(choirBook().mains&1),'return from Rose Yard');
 render();
 if(journey){
   tap('KeyE');check(place==='patio','yard again');
   run('ArrowLeft',()=>hero.x<=142);
   tap('KeyE');check(place==='lucero','green gate');
   run('ArrowRight',()=>place==='azul');
   // The plaza and quay once touched. Walk each of the four rooms
   // between them so a shortcut or a missing exit fails at its own door.
   for(const next of ['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4','liria']){
     run('ArrowRight',()=>place===next);
   }
   check(arc.journey.rung===!home&&arc.journey.choir.rose&&!!decodeRun(snapshot()),'same journey');
   tap('Tab');tap('KeyG');render();
   check(passageBook.show&&passageBook.atlas().paths.has('lowChoir'),'coast visible from home')
 }
 return {which,wide,delay,journey,home,liftSeconds,seconds:+(T-before).toFixed(2),hp:hero.hp}
}

(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'narrows-')),file=path.join(tmp,'swim.html');
 let browser;
 try{
   writeGame(file,first.hook+'const firstRoad='+first.play.toString()+';window.swimNarrows='+swimNarrows.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[],trace=process.argv.includes('--trace');
   p.on('pageerror',e=>errors.push(e.message));
   if(trace)p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const home=process.argv.includes('--home'),journey=home||process.argv.includes('--journey');
   const starts=process.argv.includes('--currents')?[0,5,10,15,20,25,30,35]:[0];
   for(const wide of [false,true])for(const actor of home?[0]:[0,1])for(const delay of starts){
     const result=await p.evaluate(args=>window.swimNarrows(args),[actor,wide,trace,delay,journey,home]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',JSON.stringify(result))
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

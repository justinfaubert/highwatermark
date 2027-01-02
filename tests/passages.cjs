// CHROME=/usr/bin/chromium node tests/passages.cjs [--web]
// Exercise the charts in a fresh game and after unlocks. The 39-room
// section is a graph check with a staged journal, not a playthrough.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');

function passageTest([actor,wide]){
 const k=choirBook;
 function check(ok,label){
   if(!ok)throw Error(JSON.stringify([label,which,wide,mode,place,hero?.x,hero?.y,
     onChoir()?interaction().active?.n:null,liriaChoice?.options.map(o=>o[0])]))
 }
 function tick(n=1){for(let i=0;i<n;i++)update(STEP)}
 function tap(code){
   window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));tick();
   window.dispatchEvent(new KeyboardEvent('keyup',{code}));tick()
 }
 resetTitle();flush();
 if(selected!==actor)tap('ArrowRight');
 if(wideView!==wide)tap('KeyB');
 tap('Enter');tick(60);check(place==='firstSwim','opening');start(actor);tick(60);
 check(place==='wood','First Light');tap('Tab');tap('KeyG');render();
 const map=()=>passageBook.atlas();
 check(passageBook.show&&mode==='pause'&&map().ids.join()==='wood,roofs','bell gates');
 tap('ArrowRight');render();tap('Escape');check(!passageBook.show&&mode==='pause','back to local');
 tap('Escape');check(mode==='play','resume');
 resetTitle();flush();tap('KeyV');tap('Enter');tick(40);
 check(place==='lowChoir','coast');
 tap('Tab');render();
 const before=snapshot();
 tap('KeyG');render();
 check(map().paths.get('patio').join()==='lowChoir,arsenal,azul,lucero,patio','dry return');
 check(!map().ids.includes('court')&&!map().ids.includes('fontaine'),'concealed');
 for(const id of map().ids){tap('ArrowRight');render()}
 tap('KeyG');render();
 check(before===snapshot(),'route inspection changes nothing');
 const j=arc.journey;
 Object.assign(k(),{race:true,east:true,rose:true});
 j.home.high.passage=true;
 for(const id of ['hours','shore','patio'])check(map().edges.some(([a,b])=>a===id&&b==='lowChoir'),'opened '+id);
 const saved=decodeRun(snapshot());check(saved,'decode');
 resumeSnapshot(saved);render();
 check(!passageBook.show&&mode==='pause'&&map().edges.some(([a,b])=>a==='hours'&&b==='lowChoir'),'resume');
 const trip=arc.journey;
 Object.assign(trip,{lift:true,after:true,dial:true});
 trip.shift.exit=trip.home.six.proof=trip.home.invited=trip.home.room.key=true;
 // The opening swim is a story, not a place on the chart.
 visited=Object.keys(arcRooms).filter(id=>!['watch','firstSwim'].includes(id));
 arc.liria={fed:true,cup:4};arc.short=arc.north=arc.south=arc.upper=true;
 for(const [id,x,y] of [['hours',8760,5140],['patio',4620,2540],['shore',45040,2640]]){
   hero.x=x;hero.y=y+70;
   check(map().paths.get(id).length===2,'direct swim from '+id)
 }
 hero.x=44800;hero.y=2690;
 check(map().paths.get('liria')[1]==='shore','take the nearby east exit');
 hero.x=330;hero.y=1010;
 check(map().paths.get('liria')[1]==='arsenal','no 46-screen detour');
 arc.cleared.undertow=flags.passage=true;
 const total=visited.length;
 check(total-Object.keys(paintedPlan).filter(id=>id!=='firstSwim').length===39,'campaign room count');
 // Compare the folded layout with the survey rules, independently of
 // how many rooms have been visited in this save.
 let cells=0;
 for(const id of visited){
   if(id==='lowChoir')continue;
   const cols=id==='loft'||inWard(id)&&rooms[id].wide===1280?1:Math.ceil(rooms[id].wide/(rooms[id].cell||W));
   cells+=cols*({roofs:2,heights:3,loftway:2,shaft:4,arsenal:3}[id]||1)
 }
 check(cells===passageBook.landCells,'survey count '+cells);
 for(const room of visited){
   place=room;
   const a=map();
   if(room==='court')check(a.ids.length===1,'office closes during duel');
   else check(visited.every(id=>a.paths.has(id))&&a.ids.length===total,'connected from '+room);
   if(room==='shore')check(a.paths.get('undertow').length===2,'one way departure');
   if(room==='undertow')check(a.paths.get('shore').length>2,'no false return');
   passageBook.reset();passageBook.toggle();passageBook.paint()
 }
 passageBook.reset();place='lowChoir';
 arc.delivered=true;
 check(!map().ids.includes('court')&&map().edges.some(([a,b])=>a==='shaft'&&b==='emporium'),'delivery opens freight instead of office');
 return {actor,wide,total}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'passages-')),file=path.join(tmp,'graph.html');
 let browser;
 try{
   writeGame(file,'window.passageTest='+passageTest.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const stats=await page.evaluate(args=>window.passageTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',JSON.stringify(stats))
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

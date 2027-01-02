// CHROME=/usr/bin/chromium node tests/tidemarks.cjs [--web]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');

function probe(){
 window.checkMarks=actor=>{
   const check=(ok,why)=>{if(!ok)throw Error(place+' '+why)};
   const tick=n=>{while(n-->0)update(STEP)};
   function draw(){
     for(let i=0;i<120;i++)paintedViews();
     check(!viewFade||viewLast?.art!=='floodPlates','plate still opens a panel');
     check(!window.tinks,'rang '+window.tinks+' times')
   }
   flush();resetTitle();route=4;start(actor);streetBook(arc.journey);skipStreet(40);
   enterPainted('waterside',206,787);
   // Saves through 0.42.0 could have the note but no record of its room.
   delete arc.journey.marks;
   recordNote('marks');
   const old=decodeRun(snapshot());check(old,'old save rejected');
   resumeSnapshot(old);resume();
   window.tinks=0;
   draw();check(!arc.journey.marks?.length,'drawing recorded a mark');
   tick(12);draw();check(!arc.journey.marks?.length,'passing the wall counted');
   tick(160);draw();check(arc.journey.marks?.[0]==='waterside','missed first mark');
   const saved=decodeRun(snapshot());check(saved,'new save rejected');
   resumeSnapshot(saved);resume();tick(120);draw();
   const j=arc.journey;
   check(j.marks.length===1,'lost or duplicated a mark on reload');
   arrive('lucero',222,658);tick(160);draw();
   check(j.marks[1]==='lucero','missed the step');
   check(highMarks.length===13,'update coverage for new plates');
   for(const [id,,,,year,a] of highMarks){
     const site=markSites.get(id);
     arrive(id,site.x,site.y);hero.ground=true;
     check(rooms[id].platforms.some(([l,r,y])=>site.x>=l&&site.x<=r&&site.y===y),'off the floor');
     window.tinks=0;
     const views=paintedHere()?.views||townViews[id]||[];
     check(!views.some(v=>v.art==='floodPlates'),'found a plate overlay');
     draw();
     hero.vx=200;
     for(let i=0;i<90;i++)noticeFloodMark(STEP);
     if(id!=='waterside'&&id!=='lucero')check(!j.marks.includes(id),'running counted');
     hero.vx=0;
     for(let i=0;i<240;i++)noticeFloodMark(STEP);
     draw();check(j.marks.filter(k=>k===id).length===1,'did not remember once');
     const [title,line]=localMarkNote(j);
     check(year?title.includes(year)&&line.includes(a):title===fieldNotes.marks[0],'wrong inscription')
   }
   for(const key of ['marks','dry','blank'])check(j.notes.filter(n=>n===key).length===1,key+' note');
   arrive('lowerBell',236,584);draw();
   check(viewLast?.art==='bellKitchen'&&viewFade===1,'lost kitchen window');
   check(validJourney(j)&&!validJourney({...j,marks:['bad']})&&!validJourney({...j,marks:['lucero','lucero']}),'invalid list');
   return which+' · '+j.marks.length+' silent marks, one record each, no forced view, kitchen window intact'
 }
}

(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tidemarks-')),file=path.join(dir,'game.html');
 let b;
 try{
   writeGame(file,'('+probe.toString()+')();',{web:process.argv.includes('--web'),onPlay:"if(event==='tink')window.tinks++;"});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   for(const actor of [0,1])console.log('PASS',await p.evaluate(i=>window.checkMarks(i),actor));
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

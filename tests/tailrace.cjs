// CHROME=/usr/bin/chromium node tests/tailrace.cjs [--web]
// Stage the two approaches, then cross and recross on the Use button.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
const serveGame=require('./support/serve-game.cjs');
function checkRace([actor,wide]){
 function check(ok,label){
   if(!ok)throw Error(JSON.stringify([label,which,wide,place,mode,hero.x,hero.y,hero.wet,interaction().active?.n]))
 }
 function step(n,...down){
   for(const key of down)if(!keys.has(key))press.add(key);
   keys.clear();for(const key of down)keys.add(key);
   while(n-->0)update(STEP);
   check(mode==='play','play')
 }
 function use(label){
   check(interaction().active?.n===label,'reach '+label);
   step(1,'use');keys.clear()
 }
 function restore(){
   const raw=snapshot(),s=decodeRun(raw);
   check(s,'valid save');render();check(snapshot()===raw,'draw preserved state');
   resumeSnapshot(s);resume()
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;step(1,'choirVisit');
 const [x,y]=tailraceMouth;
 const legacy=JSON.parse(snapshot());
 legacy.arc.journey.choir.race=1;check(!decodeRun(JSON.stringify(legacy)),'reject damaged latch');
 delete legacy.arc.journey.choir.race;
 const old=decodeRun(JSON.stringify(legacy));check(old,'old journey still valid');
 resumeSnapshot(old);resume();
 arrive('hours',746,674);
 use('Feel the grille');check(inMill()&&!choirBook().race,'cannot open on dry side');
 // Silvio also checks the quiet crossing, with the actual stop lever set.
 if(actor){
   arrive('hours',428,514);use('Stop wheel');check(arc.journey.brake,'brake on')
 }
 arrive('lowChoir',x-335,y+70);
 step(1,'toll');
 check(choirEchoes.some(e=>e.x===x&&e.y===y&&e.kind==='metal'),'metal return from the grate');
 const start=arc.journey.axle;
 for(let i=0;i<340&&hero.x<x-45;i++)step(1,'right');
 check(abs(hero.x-x)<85&&hero.wet,'approach from the west');
 const before=raceAxle(arc.journey);
 check(actor?before===start:before>start,'brake reaches the outfall');
 choirBook().breath=.2;
 use('Unbar the millrace');
 check(onChoir()&&choirBook().race&&choirBook().breath===1,'release and breathe');
 step(30);restore();check(choirBook().race,'open on load');
 use('Up to the washing floor');
 check(inMill()&&hero.wet&&arc.spawn.id==='hours','washed in');
 check(actor?hero.vx===0:hero.vx>200,'mill surge');
 restore();step(3);
 use('Back of the Mills');
 check(onChoir()&&hero.wet&&arc.spawn.id==='lowChoir','back in the sea');
 check(actor?hero.vx===0:hero.vx< -200,'outgoing surge');
 check(choirBook().race&&arc.journey.notes.filter(key=>key==='tailrace').length===1,'one note');
 restore();step(5);use('Up to the washing floor');
 check(inMill()&&hero.wet,'second crossing');
 // Swim past the wheel towards the existing low landing.
 step(126,'right','down');check(hero.x>960,'free of the wheel');
 return [which,wide?'wide':'classic',actor?'stopped':'running']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game entry point missing');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.checkRace='+checkRace.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await p.evaluate(args=>window.checkRace(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'barred side, wheel, two-way swim, return, old and current saves')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

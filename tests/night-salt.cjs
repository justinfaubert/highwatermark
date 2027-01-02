// CHROME=/usr/bin/chromium node tests/night-salt.cjs [--web]
// Staged approach, 120 Hz input through the moving catch and both exits.
// Celia starts at the west end and Silvio starts at the east.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function runSalt([actor,wide]){
 const check=(ok,why)=>{if(!ok)throw Error(JSON.stringify([why,which,wide,place,mode,
   hero.x,hero.y,surface,interaction().active?.n,liriaChoice?.title,liriaChoice?.options.map(o=>o[0]),coins,choirBook()?.bag]))};
 function n(t=1,...keysDown){
   for(const key of keysDown)if(!keys.has(key))press.add(key);
   keys.clear();for(const k of keysDown)keys.add(k);
   while(t-->0)update(STEP)
 }
 function there(x,y,id='lowChoir'){flush();arrive(id,x,y);n(2)}
 function use(label){
   check(mode==='play'&&interaction().active?.n.includes(label),'use '+label);
   n(1,'use');n(1);render()
 }
 function select(label){
   const index=liriaChoice?.options.findIndex(([s])=>s.includes(label));
   check(mode==='choice'&&index>=0,'select '+label);
   const count=liriaChoice.options.length,down=(index+count-liriaChoice.index)%count;
   for(let i=0;i<down;i++){n(1,'down');n()}
   n(1,'use');n();render()
 }
 const k=choirBook;
 function reload(){
   const raw=snapshot();render();check(raw===snapshot(),'paint changed state');
   const info=decodeRun(raw);check(info,'save');resumeSnapshot(info);resume();flush();
   check(mode==='play','resume')
 }
 function bell(i){const b=choirBells[i];there(b.x,b.y+70)}

 flush();resetTitle();route=4;selected=actor;wideView=wide;n(1,'choirVisit');n(10);
 check(onChoir()&&nightSaltCount()===0&&k().comb===undefined,'old bag');
 reload();
 const d=actor?-1:1,key=actor?'left':'right';
 if(!actor)n(38);
 there(saltComb.x-saltComb.gap*d,4025);
 n(1,'toll');n(actor?84:64);render();
 check(k().comb?.dir===d&&nightSaltCount()===1,'first shard');
 reload();
 n(30,'jump',key);n(30,key);n(30,'jump',key);n(120,key);
 check(k().comb.caught===7&&nightSaltCount()===3&&saltCost(k())>1,'swim through all three');
 check(arc.journey.notes.includes('twoSalts')&&arc.journey.notes.includes('saltLoad'),'trade and risk');
 n(240);n(1,'toll');n(1);
 check(combSpent(k())&&k().comb.caught===7&&nightSaltCount()===3,'no duplicates this watch');
 reload();
 for(const [key,value] of [['at',T+12],['dir',0],['caught',8],['day',-1]]){
   const obj=JSON.parse(snapshot());obj.arc.journey.choir.comb[key]=value;
   check(!decodeRun(JSON.stringify(obj)),'reject '+key)
 }
 n(1,'pause');actPause(4);n();check(liriaChoice.index===1,'rescue opts out');select('Keep swimming');
 check(onChoir()&&nightSaltCount()===3,'decline the sling');
 n(1,'pause');actPause(2);n();n(1,'pause');n();
 check(onChoir()&&nightSaltCount()===3,'decline retry');
 there(116,1900);use('Arsenal outfall');
 check(place==='arsenal'&&nightSaltCount()===3,'swim out with three');reload();
 for(const bad of [-1,0,NaN,1.2,'1',4])check(!takeNightSalt(bad)&&nightSaltCount()===3,'invalid withdrawal '+bad);
 there(3725,1910,'arsenal');use('Low Choir');n(5);bell(0);
 use('table');select('Ask about night salt');select('Ask what it does');check(liriaChoice.index===1,'taste opts out');select('Leave');
 check(nightSaltCount()===3&&k().saltAt===undefined,'no accidental taste');
 use('table');select('Ask about night salt');select('Ask what it does');select('Taste it');
 check(nightSaltCount()===2&&saltAge(k())<1,'taste costs one');
 reload();
 const s=JSON.parse(snapshot());s.arc.journey.choir.saltAt=T+100;
 check(!decodeRun(JSON.stringify(s)),'reject future dose');
 use('table');select('Ask about night salt');select('Ask what it does');
 check(liriaChoice.options.length===1,'no stacking');select('Leave');
 there(820,4100);n(1,'toll');n(13);render();
 check(list.some(e=>e.openUntil>T),'salt opens the claw');
 bell(0);n(120*saltRush);
 check(saltCost(k())>1.5,'short breath');reload();
 there(3530,5210);n(144);
 check(k().breath<.87,'debt in deep water');
 bell(0);n(120*saltDebt);check(saltCost(k())===1,'recovery');reload();
 skipStreet(35);skipStreet(35);
 check(!combSpent(k()),'fresh watch');
 there(saltComb.x,4311);n(1,'toll');n(64);
 flags.tideCuff=true;render();delete flags.tideCuff;
 n(404);check(!k().comb.caught,'miss the fall');
 there(saltComb.x,4025);n(1,'toll');n(200);
 check(nightSaltCount()===3,'retry a clean miss');
 n(1,'pause');actPause(4);n();select('Take the sling');
 check(place==='arsenal'&&nightSaltCount()===2,'sling saves two');reload();
 there(3725,1910,'arsenal');use('Low Choir');n(2);bell(0);
 landSalt(4);hero.hp=0;setMode('dead');n(1,'use');n();
 check(onChoir()&&nightSaltCount()===2&&hero.hp>0,'drowning saves two');reload();
 check(takeNightSalt(2)&&!takeNightSalt()&&nightSaltCount()===0,'spend once');reload();
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 // The standalone atlas can exceed the maximum size of one JS string.
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game entry point missing');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.runSalt='+runSalt.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await p.evaluate(args=>window.runSalt(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'swim, trade, taste, breath, retry, rescue, reloads')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

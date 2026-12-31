// CHROME=/usr/bin/chromium node tests/choir-motion.cjs [--web]
// Start each crossing at rest. Drive the live 120 Hz input path through
// the surface, a catch, a swing, a landing, an underwater wall and shots.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function runWater([actor,wide]){
 const check=(ok,why)=>{if(!ok)throw Error(JSON.stringify([why,which,wide,place,mode,T,
   hero.x,hero.y,hero.vx,hero.vy,surface,hero.wet,hero.vine?.id,hero.grip?.x]))};
 function advance(n,...down){
   for(const k of down)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of down)keys.add(k);
   for(let i=0;i<n;i++)update(STEP);
   check(mode==='play'&&onChoir(),'stay on course')
 }
 function at(x,y){flush();arrive('lowChoir',x,y)}
 function save(){
   const raw=snapshot(),s=decodeRun(raw);
   check(s,'save motion');resumeSnapshot(s);resume();return raw
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;advance(1,'choirVisit');
 const jet=choirJets[0];
 at(jet,choirLevel()+555);
 const marks=[];
 tideglassScales(hero,(x,y,u,v,brass)=>{if(brass&&v<0)marks.push(x)});
 check(marks.some(x=>x<jet)&&marks.some(x=>x>jet),'gold scales both sides of live jet');
 check(choirJet({x:8810,y:2100})==null,'no suction through a ceiling');
 for(let i=0;i<176&&hero.wet;i++)advance(1,'up','right');
 check(!hero.wet&&hero.vy< -1510&&hero.vx>395,'jet thrust carries through waterline');
 for(let i=0;i<135&&!(hero.vine&&hero.y<765&&hero.x>1462);i++)advance(1,'grab','right','up');
 check(hero.vine?.id===0,'jet to hawser');save();
 advance(1,'right','jump');
 check(!hero.vine&&hero.vx>150&&hero.vy< -412,'release the loaded hawser');
 for(let i=0;i<190&&!hero.ground&&!hero.grip&&!hero.wet;i++){
   if(hero.x<1790)advance(1,'right','jump');else advance(1,'jump')
 }
 if(hero.grip)advance(128,'up');
 check(hero.ground&&hero.y===618,'reach the east cap');
 advance(1);advance(1,'down','jump');advance(127,'down');
 check(hero.wet&&hero.diveAt!=null&&hero.vy>951,'drop through to a steep dive');
 save();advance(29,'down');check(hero.y>2310,'carry the dive into the Choir');

 // The heel can find a buttress after steering across it. A jump
 // aimed upwards should clear both the corner and the adjacent current.
 at(2000,2750);
 for(let i=0;i<120&&!hero.pushDir;i++)advance(1,'right');
 check(hero.pushDir===-1,'touch submerged bone');
 save();advance(1,'up','jump');
 check(hero.vy< -905&&hero.vx< -350,'push off');advance(39,'up');
 check(hero.x<1998&&hero.y<2480,'glide out of the wall');

 // A level dash in the last arm's length of water skips three times.
 const x=14440;
 at(x,choirLevel()+124);
 const speeds=[];let count=0;
 for(let i=0;i<178;i++){
   if(!i)advance(1,'dash','right');else advance(1,'right');
   if(hero.skipCount>count){
     count=hero.skipCount;speeds.push(hero.vx);
     if(count===2)save()
   }
   if(count&&hero.wet)break
 }
 check(count===3&&speeds[0]>speeds[1]&&speeds[1]>speeds[2]&&hero.x>x+790&&hero.wet,'three diminishing skips');
 const bad=JSON.parse(save());bad.hero.skipCount=4;
 check(!decodeRun(JSON.stringify(bad)),'reject impossible chain length');

 // Follow an actual airborne round. A charge begun in air cannot fire
 // again from below. Once under the surface either press sounds the sea.
 at(608,choirLevel()-85);
 advance(10,'shoot','down');
 const round=shots.find(b=>b.mine);check(round&&hero.charging,'air shot');
 const vx=abs(round.vx);
 for(let i=0;i<75&&!round.crossed;i++)advance(1,'shoot','down');
 check(round.crossed&&round.wet&&abs(round.vx)<vx*.68,'shot bends on entering');
 advance(53,'shoot','down');advance(2);
 check(hero.wet&&!hero.charging&&!hero.firePending&&!hero.load,'wet powder cancels the charge');
 const power=hero.power;
 advance(1,'shoot');
 check(choirBook().ping?.at===T,'underwater trigger sounds the glass');
 advance(184,'shoot');
 check(!choirBook().ping&&!hero.charging&&!shots.some(b=>b.mine),'one trigger press, one sounding');
 advance(1,'toll');
 check(choirBook().ping?.at===T&&!pulse&&!hero.toll&&hero.power===power,'sounding does not consume the Bell');
 at(45860,1790);advance(17,'right');
 check(Number.isFinite(surfaceAt(hero.x))&&Number.isFinite(surfaceAt(46080)),'far eastern wave samples');
 save();

 // Place the starting swimmer in open water above the local jet bed.
 // Up and Right carry the crossing. Take the rope only once in air.
 let catches=0;
 if(!wide)for(const t of [5,70,130,190])for(const x of choirJets){
   flush();resetTitle();route=4;selected=actor;advance(1,'choirVisit');
   arc.journey.home.t=t;
   at(x,Math.min(choirJetBed.get(x)-63,choirLevel()+537));
   for(let i=0;i<156&&hero.wet;i++)advance(1,'up','right');
   check(!hero.wet&&hero.vy< -1550,'plume at '+x+' watch '+t);
   advance(97,'grab','right');
   check(choirLines[hero.vine?.id]?.[0]===x+312,'hawser at '+x+' watch '+t);
   catches++
 }
 return [which,wide?'wide':'classic',speeds.map(Math.round),catches]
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
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.runWater='+runWater.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await p.evaluate(args=>window.runWater(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'jet, hawser, spire, dive, push, skims, bent shot, sounding, resume')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

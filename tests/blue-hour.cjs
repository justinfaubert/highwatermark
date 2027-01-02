const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

// Follow Paz from the punch clock to her kitchen on foot, including the two
// crossings for Berta's tin. Only the clock, never the player, skips a walk.
function blueTest([actor,wide]){
 let h;
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,actor,wide,place,mode,hero?.x,hero?.y,h]))};
 const hold=(...next)=>{for(const k of next)if(!keys.has(k))press.add(k);keys.clear();for(const k of next)keys.add(k)};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const tap=k=>{hold(k);tick();hold()};
 const skip=()=>{check(mode==='talk','dialogue');render();tap('pause')};
 const pick=i=>{check(mode==='choice'&&i<liriaChoice.options.length-1,'choice '+i);render();pickLiria(i)};
 const walk=x=>{
   const d=Math.sign(x-hero.x),room=place;
   if(!d)return;
   hold(d>0?'right':'left');
   for(let n=0;n<1200&&d*(x-hero.x)>3&&place===room&&mode==='play';n++)tick();
   hold();check(mode==='play'&&place===room&&abs(x-hero.x)<6,'walk to '+x)
 };
 const use=(tag,x)=>{
   if(x!=null)walk(x);
   const a=interaction().active;
   check(mode==='play'&&a?.tag===tag,'expected '+tag+', got '+a?.tag);tap('use')
 };
 const cross=(d,to)=>{
   const room=place;hold(d>0?'right':'left');
   for(let n=0;n<1200&&place===room&&mode==='play';n++)tick();
   hold();check(place===to&&mode==='play','exit to '+to)
 };
 const until=(t,at,pose)=>{
   check(h.t<=t,'missed stop '+t);
   tick(Math.ceil((t-h.t)/STEP));
   check(abs(h.t-t)<=STEP&&h.at===at&&h.action===pose,'itinerary '+t)
 };
 const save=()=>{
   const raw=snapshot();render();check(raw===snapshot(),'drawing mutated play');
   check(decodeRun(raw),'valid snapshot');return raw
 };
 const load=raw=>{
   const s=decodeRun(raw);check(s,'decode');resumeSnapshot(s);h=arc.journey.home;
   check(mode==='pause','resume opens map');render();tap('pause')
 };
 const pause=()=>{
   tap('pause');check(mode==='pause','map');const s=save();tick(240);
   check(s===snapshot(),'clock moved while paused');tap('pause')
 };
 const startWalk=pad=>{
   resetTitle();route=4;selected=actor;wideView=wide;controller=pad;
   const old=localStorage.getItem(slotKey());
   if(pad){for(const k of ['attack','right','up','up','jump'])tap(k)}
   else{
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));tick();
     window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyQ'}))
   }
   h=arc.journey?.home;
   check(mode==='play'&&onLine()&&selected===actor&&h?.t===-10&&hero.x===2210,'title shortcut');
   check(old===localStorage.getItem(slotKey()),'shortcut replaced a journey')
 };
 startWalk(true);startWalk(false);pause();
 use('whistleBell',2305);pick(0);check(h.t===0,'wait for bell');
 until(8,'loftway','stamp');check(h.x===2076,'punch');
 until(12,'loftway','walk');check(h.x>2076&&h.x<2574,'leaving work');
 const steps=save(),x=h.x;
 until(15.5,'loftway','key');load(steps);check(h.x===x,'restore walking progress');
 until(15.5,'loftway','key');use('redGate',2574);check(place==='lucero','red gate');
 until(22,'lucero','talk');check(h.x===521&&h.belen.action==='walk','bakery and garden');
 const bakery=save(),purse=coins;
 hold('right','town');until(28,'lucero','talk');
 check(h.x-hero.x>70&&h.x-hero.x<120,'walk waits behind Paz');
 until(35,'lucero','walk');check(abs(h.x-hero.x-95)<22,'walking pace follows her');
 hold();load(bakery);
 use('paz',521);const still=h.t;tick(120);check(h.t===still&&h.invited,'conversation stops time');skip();
 use('berta',411);pick(0);skip();check(h.errand===1,'receive tin');
 use('berta');pick(0);check(h.loaf&&coins===purse-1,'warm loaf');
 walk(1375);until(40,'lucero','talk');
 check(h.belen.at==='lucero'&&h.belen.action==='talk'&&h.belen.x>h.x,'meeting at the garden');
 use('belen',1477);skip();use('yardDoor',1516);check(place==='patio'&&h.met,'rose yard');
 use('rose',500);check(h.picked&&h.rose,'take one cutting');save();
 use('rose');skip();use('yardDoor',125);cross(1,'azul');
 until(57,'azul','talk');check(h.belen.at==='patio','Belén back home');
 use('lido',259);pick(0);skip();check(h.lido&&h.dance,'shell switch');
 use('teo',465);skip();check(h.errand===2,'return tin');
 cross(-1,'lucero');use('berta',411);skip();
 check(!h.errand&&h.room.key&&coins===purse-1,'key earned');cross(1,'azul');
 walk(1173);until(75,'azul','key');use('blueDoor');check(place==='supper','invited in before Paz');
 until(81,'supper','walk');until(88,'supper','cook');pause();
 use('chair',530);tick(23);check(h.seated&&h.seat>0&&h.seat<1,'sit down');
 const sitting=save();load(sitting);tick(70);check(h.seat===1&&hero.x===530,'restored chair');
 use('eat');pick(1);skip();check(h.vase&&!h.rose,'flower in glass');
 use('eat');pick(0);skip();
 check(h.t===103&&h.action==='sit'&&h.shared&&h.story===1&&h.meal===h.day&&!h.loaf,'supper');
 use('eat');pick(0);skip();check(h.story===1,'one story per day');
 tap('pause');tap('register');check(localStorage.getItem(slotKey())===snapshot(),'manual save');
 resetTitle();tap('register');h=arc.journey.home;
 check(mode==='pause'&&place==='supper'&&h.seated&&h.seat===1,'continue at table');
 tap('pause');hold('left');tick(72);hold();check(!h.seated&&!h.seat&&hero.x<530,'move to stand');
 until(130,'supper','sleep');use('homePaz',804);skip();use('homeDoor',240);
 until(153,'azul','walk');check(h.face===-1,'return from supper');
 use('lodging',1472);check(place==='alcove','red door');
 use('balcony',640);skip();use('wick',230);check(!h.room.lamp&&h.room.viewed,'window signal');
 use('blueJar',306);pick(1);check(coins===0&&h.room.jar===purse-1,'deposit');
 const day=h.day;
 until(174.5,'lucero','key');tick(120);
 check(h.t<0&&h.day===day+1&&h.at==='loftway'&&!h.picked&&h.room.key&&h.vase,'new shift while away');
 load(save());use('blueJar');pick(0);check(coins===1&&h.room.jar===purse-2,'one coin out');
 use('blueJar');pick(2);check(!h.room.jar&&coins===purse-1,'remaining balance');
 use('rest',1117);pick(1);check(h.room.rested&&h.t===-45,'wake before work');
 use('balcony',640);skip();check(h.room.signal===1,'two flashes');
 use('redDoor',108);for(const id of ['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4','liria'])cross(1,id);
 check(arc.journey.down&&arc.journey.notes.includes('quay'),'Birdy can come down to the quay');
 use('ferry',960);use('signalLamp',146);skip();check(h.room.signal===2,'Alma saw the lamp');
 load(save());use('return',893);use('luna',635);check(place==='coveredStairs4','quay connection');
 for(const id of ['coveredStairs3','coveredStairs2','coveredStairs','azul'])cross(-1,id);
 // Dropping in on a later evening advances the story, even without the loaf.
 use('blueDoor',1173);pick(0);skip();use('chair',530);tick(72);use('eat');pick(0);skip();
 check(h.story===2&&h.meal===h.day,'next evening');save();

 // Without an invitation the rose stays put. When Belén returns, the
 // same cutting can instead be kept in the book across a save and load.
 load(bakery);use('yardDoor',1516);use('rose',500);skip();
 check(!h.picked&&!h.rose,'ask before cutting');
 until(61,'azul','talk');use('belen',1020);skip();use('rose',500);use('belen',1020);pick(0);
 load(save());check(h.pressing&&h.picked&&!h.rose&&!h.vase,'pressed rose');
 // The Night Line tests the pay window itself. Here replay a paid shift
 // and check an old position in the save cannot leave a duplicate Belén.
 const evicted=JSON.parse(bakery);
 Object.assign(evicted.arc.journey.shift,{card:'own',paid:'own',exit:true});
 load(JSON.stringify(evicted));until(40,'lucero','talk');
 check(h.belen.at==='hours'&&!interaction().a.some(a=>a.tag==='belen'),'staying with Rosa');
 use('yardDoor',1516);check(!interaction().a.some(a=>a.tag==='belen'),'empty yard');save();

 // A different choice at the bakery. Buy the key once and fill the last
 // space in the jar. Neither the price nor the change can be lost on reload.
 load(bakery);cross(1,'azul');use('lodging',1472);pick(0);
 check(h.room.key&&coins===purse-8&&place==='alcove','paid key');
 use('redDoor',108);use('lodging',1472);check(coins===purse-8,'no second rent');
 const full=JSON.parse(save());full.arc.journey.home.room.jar=9998;load(JSON.stringify(full));
 use('blueJar',306);pick(0);check(h.room.jar===9999&&coins===purse-9,'jar capacity');
 const cap=save();
 for(const patch of [{t:175},{day:0},{meal:999},{story:4},{room:{...h.room,jar:10000}},{room:{...h.room,key:false}},{seated:true}]){
   const s=JSON.parse(cap);Object.assign(s.arc.journey.home,patch);check(!decodeRun(JSON.stringify(s)),'invalid home '+JSON.stringify(patch))
 }
 const drift=JSON.parse(sitting);drift.hero.x++;check(!decodeRun(JSON.stringify(drift)),'chair anchor');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'blueTest-')),file=path.join(tmp,'blueTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.blueTest='+blueTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.blueTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'shortcuts, homeward walk, supper, lodgings, jar, rollover, saves')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/kettles.cjs [--web]
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function runFreight([actor,wide]){
 const check=(ok,why)=>{if(!ok)throw Error(JSON.stringify([why,which,wide,place,mode,
   hero.x,hero.y,surface,interaction().active?.n,liriaChoice?.title,liriaChoice?.options.map(o=>o[0]),coins,choirBook()?.bag]))};
 function n(t=1,...keysDown){
   for(const key of keysDown)if(!keys.has(key))press.add(key);
   keys.clear();for(const k of keysDown)keys.add(k);
   while(t-->0)update(STEP)
 }
 const account=()=>arc.journey.home.lidoNight.freight;
 const skip=()=>{check(mode==='talk','dialogue');n(1,'pause');n()};
 const walk=(x,tag)=>{
   const d=Math.sign(x-hero.x),here=place;
   for(let i=0;i<1200&&d*(x-hero.x)>3&&mode==='play'&&here===place;i++)n(1,d>0?'right':'left');
   n(13);
   check(here===place&&mode==='play'&&interaction().active?.tag===tag,'walk '+x+' expected '+tag+' got '+interaction().active?.tag);
   n(1,'use');n()
 };
 function choose(s){
   const i=liriaChoice?.options.findIndex(([label])=>label.includes(s));
   check(mode==='choice'&&i>=0,'missing '+s);render();pickLiria(i);n()
 }
 function save(){
   const raw=snapshot();render();check(snapshot()===raw&&decodeRun(raw),'round trip');return raw
 }
 function restore(raw){resumeSnapshot(decodeRun(raw));resume();flush();n(2);check(mode==='play','reload')}
 function shot(label){
   render();if(!actor&&wide&&window.capture)(window.pictures??={})[label]=c.toDataURL('image/jpeg',.96)
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;visitBlue();
 arrive('lido',440,604,1);arc.journey.choir??=newChoir();landSalt(2);
 flags.tideCuff=true;coins=40;
 walk(440,'bathStair');choose('Wait');skip();n(95);
 check(place==='lidoGallery','upstairs');shot('stairs');
 for(let i=0;i<300&&hero.x<347;i++)n(1,'right');
 n(210);shot('balcony');
 walk(1322,'amadeo');n(100);shot('amadeo');skip();choose('night boats');skip();choose('Take the work');
 n(115);shot('office');check(account().deal,'agreed');restore(save());
 const raw=save(),bad=JSON.parse(raw);
 bad.arc.journey.home.lidoNight.freight.tank=110;check(!decodeRun(JSON.stringify(bad)),'reject overfill');
 landSalt(4);walk(810,'freightGate');n(65);
 for(let i=0;i<500&&hero.x>1159&&mode==='play';i++)n(1,'left');
 n(860);check(mode==='talk'&&account().seized===1&&nightSaltCount()===2,'loose cargo impounded');skip();save();
 restore(raw);
 walk(617,'lidia');skip();choose('past Ruy');n(130);shot('lidia');skip();choose('Pay 3');skip();
 walk(810,'freightGate');n(93);save();
 walk(300,'weighSalt');choose('Carry');check(account().carrying,'carry');restore(save());
 check(account().carrying&&account().letter===1,'stamped on reload');
 const forged=JSON.parse(save());forged.arc.journey.choir.bag[2]=0;
 check(!decodeRun(JSON.stringify(forged)),'reject empty stamped sack');
 walk(1440,'letterHatch');n(12);
 check(account().sold===1&&coins===49&&nightSaltCount()===1&&account().letter===2,'safely delivered');
 walk(300,'weighSalt');choose('Carry');
 for(let i=0;i<500&&hero.x<685&&mode==='play';i++)n(1,'right');
 shot('light');n(900);check(mode==='talk'&&account().seized===1&&nightSaltCount()===0,'caught');skip();
 check(!account().carrying&&coins===49&&account().tank===100,'one lost');save();
 restore(raw);
 walk(810,'freightGate');n(90);shot('linen');
 walk(300,'weighSalt');choose('Work the hoist');choose('empty drum');n(36,'jump');n(38);n(1,'pause');n();
 check(account().tank===100&&nightSaltCount()===2,'practice costs nothing');
 walk(300,'weighSalt');choose('Work the hoist');choose('Take the handle');
 n(30);n(6,'use');n(14);n(1,'pause');n();check(account().tank===83&&account().sold===0,'abort costs water only');
 walk(300,'weighSalt');choose('Work the hoist');choose('Take the handle');n(80);
 for(let i=0;i<5;i++){n(6,'jump');n(38)}
 for(let i=0;i<5&&mode==='tale';i++){
   for(const q of [.52,.75,.44,.63,.81,.58]){
     if(mode!=='tale')break;
     const ticks=Math.ceil(Math.log1p(q*.62/.71)/Math.log1p(.62/120));
     n(ticks,'jump');if(!i&&q===.52)shot('hoist');n(45)
   }
 }
 check(mode==='talk'&&account().tank===0&&account().sold===2&&coins===70&&nightSaltCount()===0,'two sold');skip();save();
 walk(1751,'bathStair');n(70);
 walk(465,'hotTap');n(104);shot('bath');skip();n(80);shot('gallery');
 walk(617,'lidia');if(!account().intro||mode==='talk')skip();
 choose('desk');skip();choose(actor?'Push it':'Take the kettle');if(mode==='talk')skip();
 check(coins===(actor?70:72),'bill');
 restore(save());skipStreet(-64);n(86);check(account().line&&account().tank===100&&!account().sold,'next watch');
 walk(315,'kettleLine');n(90);shot('pulley');skip();choose('Ride');n(75);check(place==='lucero','line');
 restore(save());walk(522,'kettleLine');n(60);check(place==='lidoGallery','back up');
 restore(raw);walk(810,'freightGate');n(70);walk(99,'freightGate');n(60);
 check(place==='cisternPump','to main');save();check(interaction().active?.tag==='freightGate','flywheel');
 delete flags.tideCuff;
 enterPainted('cisternPump',1158,690);n(20);n(1,'use');n();choose('brass');skip();
 check(worn('tideCuff'),'warden fit');n(1,'use');n();choose('hold the main');skip();
 enterPainted('cisternPump',802,684);n(10);n(1,'use');n();n(65);
 check(place==='backPassage','to linen');walk(300,'weighSalt');choose('main is shut');skip();
 check(!account().sold&&account().tank===100,'shut main');
 // Follow the visible drum at zero audio. The 120 Hz release tick sees
 // the next beat. Three well-timed pulls can lift two full sacks.
 restore(raw);walk(810,'freightGate');n(70);walk(300,'weighSalt');
 choose('Work the hoist');choose('Take the handle');n(3);
 for(const q of [.52,.44,.81]){
   const ticks=Math.ceil(Math.log1p(q*.62/.71)/Math.log1p(.62/120));
   for(let i=0;i<=65;i++){
     const b=(local+tale.t+(ticks+1)/120)*230/118.34;
     if(Math.abs(b-Math.round(b))<.04)break;
     n()
   }
   n(ticks,'jump');shot('drum');n(42)
 }
 n(121);check(mode==='play'&&account().sold===2&&account().tank===49&&!account().cold&&coins===70,'three doubles');
 walk(1751,'bathStair');n(85);walk(617,'lidia');skip();choose('measuring');skip();n(65);
 check(account().line&&account().survey&&!account().paid,'warm return');restore(save());
 n(216);shot('line');
 walk(315,'kettleLine');skip();choose('Ride');n(60);check(place==='lucero','no forced loss');
 return [which,wide]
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
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.runFreight='+runFreight.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     await p.evaluate(value=>window.capture=value,!!process.env.SHOTS);const who=await p.evaluate(args=>window.runFreight(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     if(process.env.SHOTS&&wide&&!actor)for(const [k,v] of Object.entries(await p.evaluate(()=>window.pictures)))fs.writeFileSync(path.join(process.env.SHOTS,k+'.jpg'),Buffer.from(v.split(',')[1],'base64'));
     console.log('PASS',who,'letter, seizure, practice, ratchet, kettle bill, outside line, reloads')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

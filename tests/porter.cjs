// CHROME=/usr/bin/chromium node tests/porter.cjs [--web]
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function runPorter([actor,wide]){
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
 const h=()=>arc.journey.home;
 arrive('lucero',630,658,1);n(90);
 check(!interaction().a.some(o=>o.tag==='kettleHaul'),'unearned order');
 walk(630,'waitHome');choose('kettle round');n(133);
 shot('carrier');
 check(!h().porter&&porter.position(h()).id==='lucero','first crossing');
 walk(779,'kettleMan');skip();n();
 const walking=save(),x=porter.position(h()).x;
 restore(walking);check(Math.abs(porter.position(h()).x-x)<3,'resume stride');
 for(const [t,id] of [[82,'azul'],[87,'lido'],[91,'lidoGallery']]){
   skipStreet(t);
   check(porter.position(h()).id===id,'crossing '+id)
 }
 arrive('lido',440,604,1);n(55);walk(440,'bathStair');choose('Wait');skip();n(105);
 // The freight tests earn both routes. Start just after the desk settles.
 Object.assign(account(),{deal:true,met:true,intro:true,cold:h().day,round:1});
 skipStreet(-20);check(account().line,'line across from bakery');
 walk(315,'kettleLine');skip();choose('Ride');n(105);check(place==='lucero','back in street');
 const cash=coins;
 walk(874,'kettleHaul');shot('offer');choose('cold water');n(27,'jump');n();n(1,'pause');n();
 check(mode==='play'&&!h().porter&&coins===cash,'leave practice');
 const tryLine=s=>{walk(874,'kettleHaul');choose(s);n(3);check(tale.act==='pail','pick up')};
 const cross=(key='jump')=>{
   n(168,key);shot('copper');n(134,key);n(27);shot('coast');n(282)
 };
 tryLine('cold water');cross('use');
 check(!h().porter&&coins===cash&&mode==='play','no practice pay');
 const order=save();
 tryLine('Send');n(366,'use');shot('tooFast');n(208);
 check(porter.bath(h())==='cold'&&coins===cash&&mode==='play','hard collision');restore(save());check(h().porter.miss,'recorded miss');restore(order);
 tryLine('Send');n(79,'jump');n(79);n(320);
 check(porter.bath(h())==='cold'&&coins===cash&&mode==='play','spilled');restore(save());check(h().porter.miss,'recorded miss');restore(order);
 tryLine('Send');n(10,'jump');n(1490);
 check(porter.bath(h())==='cold'&&coins===cash&&mode==='play','cooling');restore(save());check(h().porter.miss,'recorded miss');restore(order);
 tryLine('Send');n(1,'dash');n();check(!h().porter,'free exit before first pull');
 tryLine('Send');n(80,'use');n(1,'dash');n();check(h().porter.miss,'no free exit mid-pull');
 walk(874,'kettleHaul');check(!liriaChoice.options.some(([s])=>s.startsWith('Send')),'one attempted hot delivery');choose('Leave');
 skipStreet(90);check(porter.position(h()).id==='lidoGallery','missed delivery means stairs');
 restore(order);
 flags.tideCuff=true;
 tryLine('Send');cross();skip();choose('Keep');
 check(h().porter.day===h().day&&!h().porter.band&&coins===cash+4,'take pay');
 restore(save());walk(874,'kettleHaul');
 check(!liriaChoice.options.some(([s])=>s.startsWith('Send')),'one wage per watch');choose('Leave');
 walk(522,'kettleLine');n(85);hero.hp=1;walk(465,'hotTap');choose('Wash');
 check(hero.hp===hero.max&&porter.bath(h())==='spent','basin used');skip();restore(save());
 walk(465,'hotTap');check(mode==='talk','no second basin');skip();walk(315,'kettleLine');skip();choose('Ride');n(72);
 skipStreet(-20);tryLine('Send');cross();skip();choose('Hire');
 check(h().porter.band&&coins===cash+4,'four gold for the pans');skip();choose('Wait and walk');
 n(141);shot('band');check(place==='lido'&&porter.playing(h()),'late set');
 const withBand=save();restore(withBand);
 const bad=JSON.parse(withBand);bad.arc.journey.home.porter.day++;check(!decodeRun(JSON.stringify(bad)),'future pay');
 bad.arc.journey.home.porter.day--;bad.arc.journey.home.porter.band=false;bad.arc.journey.home.porter.duet=true;
 check(!decodeRun(JSON.stringify(bad)),'duet without hire');
 walk(526,'lateSet');skip();
 const heels=()=>{
   walk(646,'danceFloor');
   for(let i=1;i<=8;i++){
     const next=Math.floor(lidoBeat()+.22)+1;
     for(let j=0;j<120&&lidoBeat()<next-.04;j++)n();
     n(1,'use');n();
     check(lidoTurn(h()).count===i,'heel '+i);
     if(i===6)shot('heels')
   }
 };
 heels();check(h().porter.duet&&coins===cash+11,'split the hat');
 restore(save());heels();check(coins===cash+11,'one hat');
 skipStreet(154);check(!porter.playing(h()),'closes');
 skipStreet(104);check(porter.playing(h()),'another night');
 restore(order);check(!h().porter&&!porter.playing(h()),'untouched order');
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
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.runPorter='+runPorter.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     await p.evaluate(value=>window.capture=value,!!process.env.SHOTS);const who=await p.evaluate(args=>window.runPorter(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     if(process.env.SHOTS&&wide&&!actor)for(const [k,v] of Object.entries(await p.evaluate(()=>window.pictures)))fs.writeFileSync(path.join(process.env.SHOTS,k+'.jpg'),Buffer.from(v.split(',')[1],'base64'));
     console.log('PASS',who,'round, coast, spills, wage, hire, late set, return and reload')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

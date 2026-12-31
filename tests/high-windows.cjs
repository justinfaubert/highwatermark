const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

// Use the title visits and ordinary movement through all five storeys.
// Pause a loaded and an empty lift, then finish each ride from a save.
function highTest([actor,wide]){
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
 const launch=pad=>{
   resetTitle();route=4;selected=actor;wideView=wide;controller=pad;
   const old=localStorage.getItem(slotKey());
   if(pad){
     const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
     const device={id:'Steam Input',mapping:'standard',index:0,buttons,axes:[0,0,0,0]};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
     for(const i of [2,13,13,13,13,0]){
       buttons[i]={pressed:true,value:1};readPad();tick();
       buttons[i]={pressed:false,value:0};readPad()
     }
     delete navigator.getGamepads
   }
   else{
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyU'}));tick();
     window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyU'}))
   }
   h=arc.journey.home;
   check(place==='heights'&&hero.y===1848&&h.high.speed===0,'straight to street');
   check(old===localStorage.getItem(slotKey()),'slot preserved')
 };
 const leap=y=>{
   hold('jump');tick(44);hold();tick();hold('jump');tick(13);hold();
   for(let i=0;i<130&&!hero.ground;i++)tick();
   check(hero.ground&&hero.y===y,'jump to '+y);render()
 };
 launch(true);launch(false);pause();
 use('lowStair',165);
 const legacy=JSON.parse(save());delete legacy.arc.journey.home.high;
 load(JSON.stringify(legacy));check(h.high?.power==='lift','legacy street migration');
 use('highStair',1533);walk(462);
 for(const y of [1640,1424,1152,882,611,348])leap(y);
 use('viewScope',396);render();tap('use');tap('right');tick(94);render();
 check(closeWork.zoom&&closeWork.i===1,'spyglass');tap('pause');
 hold('left');tick(207);check(hero.wall===1&&hero.vy<=106,'brake on rail');save();
 tap('jump');check(hero.vy<0&&hero.vx>0,'wall kick');
 launch(false);use('hoist',777);pick(0);tick(141);
 const moving=save();pause();load(moving);tick(300);
 check(hero.ground&&hero.y===1152,'stayed with the car');
 use('flats',1233);skip();use('flats');pick(0);skip();
 check(h.high.loss===2,'coffin on board');tick(244);load(save());
 tick(710);check(hero.y===1848&&hero.ground,'ride down');use('hoist');pick(0);skip();
 check(h.high.loss===3,'help at foot');
 use('coldRoom',1234);render();for(let i=0;i<3;i++){tap('use');tick(8);render()}
 check(h.high.heel===3,'seat heel');tap('pause');
 use('hoist',790);pick(0);tick(430);use('flats',1230);skip();
 check(h.high.loss===4,'shoe delivery');
 const beforeBill=save(),purse=coins;
 hold('down','jump');tick();hold();tick(120);
 hold('down','jump');tick();hold();tick(120);
 hold('down','jump');tick();hold();tick(120);
 use('coldRoom',1233);tap('use');render();tap('pause');check(h.high.account===1&&coins===purse-1,'own coin');
 load(save());arrive('loft',200,584);use('nera');pick(0);skip();
 check(h.high.collected&&coins===purse+9,'one private contribution');load(save());
 use('nera');check(mode==='choice'&&liriaChoice.options[0][0].startsWith('Fit'),'no repeat payment');tap('pause');
 arrive('heights',1233,1848);use('coldRoom');
 for(let i=0;i<10;i++)tap('use');
 check(h.high.account===11&&coins===purse-1,'settlement');render();tap('pause');load(save());
 arrive('lucero',1780,658);
 use('cats');render();tap('use');check(!h.high.passage,'wrong cat');
 tap('right');tap('use');tap('pause');leap(507);leap(280);use('washingDay');check(place==='heights'&&hero.y===1152,'linen stair');
 use('backStair');load(save());use('washingDay');check(h.high.passage,'two way stair');
 use('pulley',395);tick(90);render();check(h.high.sheet,'washing');
 load(beforeBill);
 walk(1150);leap(882);leap(611);leap(348);use('relayDoor',1392);
 check(place==='relay','top door');pause();
 use('switchDesk',764);render();tap('use');tick(75);render();tap('pause');check(h.high.photo,'read back');
 use('powerBox',1114);render();tap('use');check(h.high.power==='off','trip both');
 tap('use');check(h.dance&&h.high.power==='lights','only lamps');tap('pause');load(save());
 use('relayDoor',109);walk(986);hold('left','jump');tick(46);hold('left');tick(68);hold();walk(399);hold('down','jump');tick();hold();tick(93);
 check(hero.y===611,'fourth landing');use('tiles',278);render();
 for(const n of [1,2,3,1,3,2]){
   for(let i=n;i<4;i++)tap('use');
   tap('right')
 }
 check(shipWhole(h.high),'ship whole');render();tap('pause');
 const solved=save();
 for(const patch of [{tiles:[8]},{loan:true},{power:'both'},{y:1850},{to:353},{speed:-333},{loss:2}]){
   const s=JSON.parse(solved);Object.assign(s.arc.journey.home.high,patch);
   check(!decodeRun(JSON.stringify(s)),'reject '+JSON.stringify(patch))
 }
 hold('left');tick(146);hold('down');tick(242);hold();
 use('lowStair',166);hold('down','jump');tick();hold();tick(90);use('lodging',1472);pick(0);
 use('redDoor',108);walk(1534);leap(400);use('highStair');
 walk(475);for(const y of [1640,1424,1152,882,611])leap(y);
 use('tiles',280);tap('use');tap('pause');load(save());
 check(h.high.loan&&h.high.power==='both'&&!h.room.lamp,'dark window');
 skipStreet(54);
 leap(348);use('viewScope',375);tick(360);render();tap('pause');check(h.t>=56.9,'time in the spyglass');
 check(h.high.amparo.at==='azul'&&h.high.amparo.act==='dance','Amparo downstairs');
 tick(Math.floor((64.92-h.t)/STEP));check(h.high.amparo.act==='dance'&&h.t>64.85&&h.t<65,'dance through the last measure');
 hold('left');tick(145);hold('down');tick(248);hold();
 use('lowStair',164);hold('down','jump');tick();hold();tick(92);use('lodging',1472);
 use('wick',230);check(!h.high.loan&&h.high.power==='lift'&&h.room.lamp,'call back light');
 load(save());
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'highTest-')),file=path.join(tmp,'highTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.highTest='+highTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.highTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'stairs, car, descent, mending, ship, room supply, bill, return stair, imports')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

// Walk in from the plaza and test both outcomes using a deterministic pulse.
function testLido([actor,wide]){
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
 resetTitle();route=4;selected=actor;wideView=wide;
 visitBlue();h=arc.journey.home;
 arrive('azul',259,632);
 const old=JSON.parse(save());delete old.arc.journey.home.lidoNight;
 check(decodeRun(JSON.stringify(old)),'old export without Lido');
 use('lido');pick(0);skip();
 use('lido');pick(1);check(place==='lido'&&h.dance,'entered under lights');
 use('doorman',247);skip();
 const start=coins;
 use('danceFloor',646);
 check(!!lidoTurn(h),'step in');
 const heel=beat=>{
   window.testPulse=.038+beat*(8.34-.038)/16;
   check(abs(lidoBeat()-beat)<.001,'audio pulse');tick(30);tap('use');render()
 };
 heel(.5);check(lidoDancer.count===0,'missed step');
 heel(1);heel(1.2);check(lidoDancer.count===1,'one per beat');
 heel(2);heel(3);heel(4);
 check(coins===start+4&&h.lidoNight.paid,'dance tip');
 const tipped=save();
 load(tipped);check(!lidoTurn(h),'save releases boots');
 use('danceFloor');for(let i=0;i<5;i++)heel(i);
 check(coins===start+4,'one hat');
 use('lidoVera',894);check(!lidoTurn(h),'left dance floor');pick(0);skip();
 use('rovira',1183);pick(1);skip();
 check(h.lidoNight.lost&&coins===start+2,'rigged wager');
 use('rovira');skip();check(coins===start+2,'cannot keep betting');
 use('barman',1425);pick(0);skip();check(h.lidoNight.tray,'bright tray');
 const tray=save();
 use('rovira',1262);check(mode==='play','align the tray first');render();
 for(const patch of [{paid:4},{deal:'smuggle'},{tray:false,deal:'out'}]){
   const bad=JSON.parse(tray);Object.assign(bad.arc.journey.home.lidoNight,patch);
   check(!decodeRun(JSON.stringify(bad)),'invalid save');
 }
 use('rovira',1183);pick(1);skip();
 check(coins===start+7&&h.lidoNight.deal==='paid','hush money');
 use('rovira');skip();check(coins===start+7,'paid once');
 load(tray);
 use('rovira',1183);pick(0);skip();load(save());
 check(!interaction().active&&h.lidoNight.deal==='out','empty stool');
 use('doorman',274);skip();
 use('lidoExit',96);check(place==='azul','plaza');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'testLido-')),file=path.join(tmp,'testLido.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('clubTime(){', 'clubTime(){if(window.testPulse!=null)return window.testPulse;').replace('\nboot();','\nwindow.testLido='+testLido.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.testLido(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'Lido, dance, tempo, wager, both outcomes, saves')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

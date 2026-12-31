// CHROME=/usr/bin/chromium node tests/home-waters.cjs [--web]
// Confirm the finished frame uses the new actor. A unit sample of her
// palette alone would miss a fallback to the older figure during play.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function crossing(){
 const check=(ok,reason)=>{if(!ok)throw Error(JSON.stringify([reason,place,mode,T,hero?.x,hero?.y]))};
 function advance(frames,...next){
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k);
   while(frames-->0)update(STEP)
 }
 function go(key){
   flush();resetTitle();selected=0;route=4;
   advance(1,key);advance(3)
 }
 const old=westPier.draw,faces={...linePortrait},pads=[],frames=[];
 let used;
 westPier.draw=p=>(used=old(p));
 linePortrait.windows=(...args)=>{pads.push(args[3]);return faces.windows(...args)};
 linePortrait.detail=(...args)=>{if(args[1]>.6)frames.push('moth');return faces.detail(...args)};
 linePortrait.draw=(...args)=>{if(faces.draw(...args))frames.push('line')};
 const mark=(kind,expect=true)=>{
   used=undefined;
   const before=snapshot();render(.47);render();
   check(used===expect,kind+' painter');
   check(before===snapshot(),kind+' changed save');
 };
 for(const wide of [true,false]){
   wideView=wide;
   go('town');advance(126);
   check(place==='liria'&&livingCelia()&&frameWidth()===(wide?1280:960),'town shortcut');
   mark('standing');advance(26,'left','town');mark('walk');
   advance(6,'right');mark('turn');
   arrive('liria',798,584,-1);advance(143,'up');
   check(hero.ground&&hero.y===584,'look toward bell');mark('watch');
   check(pads.at(-1)===false,'one lamp');
   arc.liria.cup=4;advance(12,'up');mark('after supper');
   check(pads.at(-1)===true,'two lamps');
   advance(2,'jump','up');check(!hero.ground&&hero.vy<0,'jump out of portrait');mark('jump');
   for(const kind of ['fish','hand','silk']){
     arrive('liria',liriaCatX()-55,584);advance(3);
     beginPeanutMoment(kind);advance(128);mark(kind);
     check(peanutMoment().kind===kind,'pause with Peanut');
     const saved=decodeRun(snapshot());check(saved,'paws save');
     resumeSnapshot(saved);resume();advance(30);mark(kind+' after restore');
     advance(2,'left');check(!peanutMoment(),'walk out of invitation')
   }
   go('yardVisit');check(onDock()&&livingCelia(),'pier shortcut');
   arrive('arsenal',746,1160);advance(48);
   frames.length=0;
   for(let i=0;i<32&&!frames.includes('line');i++){advance(45);mark('signal')}
   check(frames.includes('line'),'line portrait');
   for(let i=0;i<34&&!frames.includes('moth');i++){advance(21,'up');mark('sea')}
   check(frames.includes('moth'),'hairpin portrait');
   flush();arrive('arsenal',1660,1083);advance(105,'grab','left');
   check(hero.vine?.id===0,'halyard');mark('catch');
   const save=decodeRun(snapshot());
   advance(43,'up');check(hero.vine.pull>.7,'haul');mark('climb');
   resumeSnapshot(save);resume();mark('still on the line');
   advance(9,'jump','left');check(hero.vineExit&&!hero.vine,'release');mark('cast off');
   advance(129,'left');check(hero.ground&&hero.x<975,'home');mark('home');
   flags.enamel=[0,1,0,0];advance(2);mark('mixed outfit',false);
   delete flags.enamel;advance(2);mark('pearl again')
 }
 console.log('PASS painted town, both lights, all three invitations, two pier portraits, catch, climb, saved swing, release, alternate clothes, both lenses')
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'home-waters-')),file=path.join(tmp,'test.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.crossing='+crossing.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text().startsWith('PASS'))console.log(m.text())});
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.crossing());
   if(errors.length)throw Error(errors.join('; '))
 }finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/fish.cjs [--web]
// Travel directly between rooms. Operate the real wheel, then measure cue
// requests and the first ring drawn on the surface of Belén's bowl.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');

function fishTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,arc.journey.home.t]))};
 function tick(n=1){while(n-->0)update(STEP)}
 function tap(key){press.add(key);tick()}
 function here(...at){flush();arrive(...at)}
 function load(raw){
   const s=decodeRun(raw);check(s,'valid journey');
   resumeSnapshot(s);resume()
 }
 function frame(){
   const before=snapshot(),ellipse=g.ellipse,rings=[];
   g.ellipse=function(x,y,...v){
     if(x===430&&y===497)rings.push(v[0]);
     return ellipse.call(g,x,y,...v)
   };
   try{render()}finally{g.ellipse=ellipse}
   check(snapshot()===before,'render mutated journey');return rings
 }
 function inspect(){
   check(interaction().active?.tag==='yardFish','fish in reach');
   tap('use');check(mode==='talk','inspect');
   const text=lines.slice();tap('pause');return text
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;visitBlue();
 here('patio',326,584);tick();
 check(!flags.divingMain&&inspect()[0][1].includes('cork'),'old saves start wet');
 // Open it at the pier and save before meeting Belén.
 here('arsenal',379,2064);tap('use');check(flags.divingMain,'open scour');
 here('patio',326,584);tick();skipStreet(110);
 const dry=snapshot();load(dry);window.fishHits=0;
 tick(432);check(!window.fishHits&&!frame().length,'quiet bowl on restore');
 check(inspect().length===1,'stranger');
 here('patio',668,584);tick(120);tap('use');tap('pause');
 here('patio',326,584);tick();
 check(inspect()[1]?.[0]==='Belén','steps to the bakery');
 const away=JSON.parse(snapshot());
 Object.assign(away.arc.journey.shift,{card:'own',paid:'own',exit:true});
 load(JSON.stringify(away));check(inspect().length===1,'no voice from the Mill');
 load(dry);
 here('arsenal',379,2064);tap('use');check(!flags.divingMain,'shut scour');
 here('patio',326,584);tick();
 // Cross the 175 -> -65 rollover mid-count. A new shift must not
 // manufacture a strike. At 120 Hz consecutive hits are 207 or 208 ticks.
 skipStreet(173);window.fishHits=0;
 const times=[];
 for(let i=0;i<740;i++){
   tick();
   if(window.fishHits===times.length)continue;
   const hit=frame();
   check(hit.length===1&&hit[0]<7,'first ripple on the cue');
   times.push(i)
 }
 check(times.length===3&&times.slice(1).every((n,i)=>[207,208].includes(n-times[i])),'constant beat');
 tick(96);
 const raw=snapshot(),ring=frame();
 check(ring.length&&ring[0]>7,'expanding ripple');
 tap('pause');tick(240);tap('pause');
 check(raw===snapshot(),'fountain paused with street');
 tick(108);load(raw);
 check(frame().join()===ring.join(),'restored mid-ripple');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fishTest-')),file=path.join(tmp,'fishTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('function play(event,contact){',"$&if(event==='yardWater')window.fishHits++;")
     .replace('\nboot();','\nwindow.fishTest='+fishTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.fishTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'scour, dry cork, Belén, shift, ripple, restore')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

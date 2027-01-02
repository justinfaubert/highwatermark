// The first crossing survives a genuine cold load. Each page gets its own
// storage. Only the manual save travels to the next browser context.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function crossing([act,slot,raw]){
 const check=(ok,what)=>{if(!ok)throw Error(JSON.stringify([what,which,place,mode,hero?.x,hero?.y,interaction().active?.n]))};
 const go=(ticks,...down)=>{
   for(const k of down)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of down)keys.add(k);
   for(let i=0;i<ticks;i++)update(STEP);
   const old=snapshot();render();check(snapshot()===old,'render mutated state')
 };
 const tap=k=>{go(1,k);go(1)};
 const save=()=>{
   tap('pause');saveRun();const sav=localStorage.getItem(slotKey());
   check(mode==='pause'&&sav===snapshot()&&decodeRun(sav),'manual save');return sav
 };
 resetTitle();selected=slot;wideView=!slot;route=4;
 if(act==='record'){
   visitChain();
   go(5000); // longer than the old 900 frame cap
   go(25,'left');go(20);go(65,'right');go(50,'right','jump');go(100,'right');
   check(hero.climb,'first catch');
   go(20,'right','jump');go(169,'right');go(36);
   check(interaction().active?.n==='The niche','reached the fare');
   tap('use');tap('use');tap('use');go(10);
   check(flags.fare&&mode==='play','gold sun');
   const saved=save(),s=JSON.parse(saved),rec=s.plumb.rec;
   check(rec.length>100&&rec.some(f=>f[2]<-200)&&rec.some(f=>f[5]===2)&&rec.at(-1)[0]>9600,'kept turn, catch, landing');
   check(JSON.stringify(s.plumb).length<24*1024,'compact');
   for(const bad of [[...rec,...Array(plumbLimit).fill(rec[0])],[null],[[1]],[[1e9,...rec[0].slice(1)]]]){
     s.plumb.rec=bad;check(!decodeRun(JSON.stringify(s)),'reject bad movement')
   }
   return saved
 }
 const fresh=JSON.parse(raw);
 check(!plumb.rec.length&&!plumb.haul&&!localStorage.getItem(slotKey()),'fresh session');
 localStorage.setItem(slotKey(),raw);register.key=null;continueRun();check(mode==='pause','loaded');tap('pause');
 check(JSON.stringify(plumb.rec)===JSON.stringify(fresh.plumb?.rec||[]),'each step restored');
 if(act!=='finish'){
   go(35,'left');go(35,'left','jump');go(140,'left');check(hero.climb,'return to the chain');
   go(380,'down');go(10);check(place==='farSide'&&!plumb.turn&&hero.climb,'inverted');
   go(20,'left','jump');go(139,'left');go(30);
   check(interaction().active?.n==='Take the rope','found the other end');
   tap('use');go(35);check(plumb.haul>0,'haul');
   tap('use');check(!plumb.haul&&flags.plumb===1,'let go to try again');
   tap('use');go(105);check(plumb.haul>0,'take hold again');
   if(act==='cross'){
     // Read what is actually rendered under the water.
     const draw=drawGhost,seen=[];drawGhost=p=>{seen.push(p);draw(p)};
     try{for(let i=0;i<28;i++)go(12)}finally{drawGhost=draw}
     check(seen.some(p=>p.vx<-200)&&seen.some(p=>p.climb)&&seen.some(p=>p.vy<-250),'replayed the reversal, climb and jump');
     return save()
   }
 }else check(plumb.haul>2,'hold restored');
 go(1600);check(flags.plumb===2&&mode==='play'&&!plumb.haul&&!plumb.rec.length,'wordless latch, movement released');
 check(interaction().active?.n==='Your knot','latch holds');
 resetTitle();start(slot);check(!plumb.shown&&!plumb.rec.length&&!plumb.gate&&!plumb.turn&&!plumb.haul,'next run starts clean')
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'test-plumb-')),web=process.argv.includes('--web');
 const file=path.join(dir,'chain.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.crossing='+crossing.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   async function run(...args){
     const page=await browser.newPage(),errors=[];
     try{
       page.on('pageerror',e=>errors.push(e.message));
       await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
       await page.goto(pathToFileURL(file).href,{timeout:90000});
       await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:90000});
       const result=await page.evaluate(a=>window.crossing(a),args);
       if(errors.length)throw Error(errors.join('; '));
       return result
     }finally{await page.close()}
   }
   for(const slot of [0,1]){
     const saved=await run('record',slot),second=await run('cross',slot,saved);
     await run('finish',slot,second);
     const old=JSON.parse(saved);delete old.plumb;
     await run('legacy',slot,JSON.stringify(old));
     console.log('PASS',slot?'Silvio':'Celia','cold Chain House replay, mid-haul save, legacy fare, reset, invalid data')
   }
 }finally{if(browser)await browser.close();fs.rmSync(dir,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// node tests/tideglass.cjs [--web]
// Start after Roque's payment. Collect the marks the game actually draws.
function tideglassTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,T,hero.x,hero.y]))};
 function advance(n,...next){
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k);
   for(let i=0;i<n;i++)update(STEP)
 }
 function at(x,y){flush();arrive('arsenal',x,y);advance(1)}
 function toggle(){
   advance(1,'gear');advance(1,'down');advance(1);advance(1,'down');
   check(wardrobeItems(0)[fitting.slot[0]].id==='tideglass','find fitting');
   advance(1,'use');advance(1,'gear');advance(1)
 }
 function marks(){
   const raw=snapshot(),read=tideglassScales,a=[];
   tideglassScales=(p,show)=>read(p,(x,y,u,v,gold,f,tail)=>{
     a.push({x,y,u,v,gold});show(x,y,u,v,gold,f,tail)
   });
   try{render()}finally{tideglassScales=read}
   check(raw===snapshot(),'rendering changed state');
   check(a.every(s=>s.y>surfaceAt(s.x)),'marks above water');
   return a
 }
 function restore(){
   const s=decodeRun(snapshot());check(s,'valid save');
   resumeSnapshot(s);resume()
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);
 at(2680,1760);
 check(!marks().length&&!wardrobeItems(0).some(r=>r.id==='tideglass'),'no fitting before payment');
 flags.tideglass=true;
 check(!decodeRun(snapshot()),'unpaid glass in save');
 (streetBook(arc.journey).assay??={}).paid=true;
 restore();
 const a=marks().filter(s=>s.gold);
 check(a.length>=2&&a.every(s=>s.v<0)&&a.some(s=>s.x<2680)&&a.some(s=>s.x>2680),'paired lift');
 toggle();restore();check(!worn('tideglass')&&!marks().length,'stowed');
 toggle();restore();check(worn('tideglass')&&marks().some(s=>s.gold),'refitted');
 advance(62,'up');advance(173,'left');check(hero.ground&&hero.y===596,'launch');
 check(!marks().length,'dry landing');
 at(1160,2064);check(!marks().some(s=>s.gold),'under throat');
 at(1920,2064);check(!marks().length,'calm before scour');
 at(379,2064);advance(1,'use');check(flags.divingMain,'open scour');
 at(1920,2064);const east=marks();
 check(east.length&&east.every(s=>!s.gold&&s.u>0),'scour east');
 at(1920,1620);const west=marks();
 check(west.length&&west.every(s=>!s.gold&&s.u<0),'return west');
 at(379,2064);advance(1,'use');at(1920,1620);check(!marks().length,'calm after scour');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tideglassTest-')),file=path.join(tmp,'tideglassTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.tideglassTest='+tideglassTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.tideglassTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'Tideglass stow, restore, lift, eastward scour, westward return')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

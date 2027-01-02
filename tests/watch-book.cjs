// Set up the two possible orders in which the wages and the lamp can be found.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function leaf([wide,cmd]){
 const j=()=>arc.journey;
 const check=(v,msg)=>{if(!v)throw Error(place+' '+mode+' '+tale.act+' '+msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(STEP);render()};
 if(cmd==='start'){
   flush();route=4;selected=wide?0:1;start(selected);wideView=wide;
   const a=j();a.met=a.after=a.rung=true;a.leg=ringerPath.length-1;
   arrive('roofs',461,1330,1);
   window.pay=coins+6;
   if(wide){payWindow(a);nextLine(true)}
   descend(a,1);arc.liria.heard=true;tesaOnQuay();
   check(mode==='talk'&&!a.told,'no early answer');nextLine(true);
   check(tale.act==='book','book');tick(200)
 }else if(cmd==='stroke'){
   keys.add('use');tick(90);keys.delete('use')
 }else if(cmd==='rest'){
   tick(231);check(mode==='tale'&&!j().told,'hold released')
 }else if(cmd==='finish'){
   keys.add('use');tick(159);keys.delete('use')
 }else if(cmd==='coin'){
   tick(268);check(j().told&&mode==='play'&&decodeRun(snapshot()),'recorded');
   arrive('roofs',461,1330,1);payWindow(j());if(mode==='talk')nextLine(true);
   check(tale.act==='penny','settle');tick(210)
 }else{
   tick(230);payWindow(j());check(mode==='talk'&&j().porterPaid&&coins===window.pay,'pay once');
   nextLine(true);check(mode==='play'&&decodeRun(snapshot()),'return to play')
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ledger-')),file=path.join(tmp,'game.html');
 let browser;
 try{
   writeGame(file,'window.leaf='+leaf.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:90000});
   for(const wide of [true,false])for(const cmd of ['start','stroke','rest','finish','coin','done']){
     await page.evaluate(a=>window.leaf(a),[wide,cmd]);
     if(process.env.SHOTS)await page.locator('#game').screenshot({path:path.join(process.env.SHOTS,(wide?'wide':'classic')+'-'+cmd+'.png')})
   }
   if(errors.length)throw Error(errors.join(' / '));
   console.log('PASS Hold, let go, ink, one payment and a penny for the seventh house in both collection orders.')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

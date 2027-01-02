// node tests/pearl.cjs [--web]   A temporary test page exposes no API in a release.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function tryPearl(actor){
 const check=(yes,msg)=>{if(!yes)throw Error([which,mode,place,msg].join(' / '))};
 const key=code=>{
  window.dispatchEvent(new KeyboardEvent('keydown',{code}));update(STEP);
  window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 };
 resetTitle();route=4;selected=actor;visitYard();
 check(mode==='play'&&place==='arsenal','pier');
 flags.saber=true;flags.stowed=['saber'];
 Object.assign(flags,actor?{coast:2}:{enamel:[1,2,0,5],cormorant:true,oldSilk:true});
 const raw=snapshot(),save=decodeRun(raw);
 check(save?.flags.saber&&!['coast','oldSilk','enamel','cormorant'].some(id=>id in save.flags),'legacy cosmetics retired');
 check(save.flags.stowed[0]==='saber','real gear remains');
 const corrupt={coast:[-1,'1',3,1.1,{}],enamel:[[0,0,0],[1,2,0,1,1],[1,1,0,-1],[1,0,0,6],[0,0,0,.1],'2201'],
  cormorant:[false,null,1,'yes',{}],oldSilk:[false,null,1,'yes',{}]};
 for(const [id,values] of Object.entries(corrupt)){
   for(const value of actor&&['cormorant','oldSilk'].includes(id)?[...values,true]:values){
     const bad=JSON.parse(raw);bad.flags[id]=value;
     check(!decodeRun(JSON.stringify(bad)),'bad '+id+' was accepted')
   }
 }
 resetTitle();resumeSnapshot(save);resume();
 check(quayWear.enabled()===!actor&&!worn('saber'),'load in home clothes');
 const clean=snapshot();
 key('KeyI');key('ArrowLeft');
 check(fitting.page===1,'gear wraps into pockets');
 const original=g.drawImage,frames=[];
 g.drawImage=function(img,...a){
   if(img===art.kitPortraits)frames.push(a);
   return original.call(this,img,...a)
 };
 try{
   for(const wide of [false,true]){
     wideView=wide;key('ArrowRight');check(fitting.page===0,'back to gear');
     key('Backquote');check(!oldExposures,'legacy study disabled in release');
     render();key('ArrowRight');render();check(fitting.page===1,'only pockets')
   }
 }finally{g.drawImage=original}
 check(frames.length===4,'one painted portrait per view');
 for(const [x,y,w,h,u,v,dw,dh] of frames){
   check((x>art.kitPortraits.width*.4)===!!actor,'actor portrait');
   check(Math.abs(w/h-dw/dh)<.0001,'no aspect change')
 }
 key('KeyI');check(mode==='play'&&snapshot()===clean,'no simulation drift');
 return which
}
(async()=>{
 const web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-')),file=path.join(tmp,'wardrobe.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.tryPearl='+tryPearl.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.tryPearl(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'pre-journal saves, painted portraits and registry checks')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

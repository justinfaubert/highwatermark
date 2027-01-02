// CHROME=/usr/bin/chromium node tests/washing-basket.cjs [--web]
// Real inputs from a clean title. Verify the two approaches without
// writing to the hero, the room or the platform.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');
function ride(east){
 const check=(ok,label)=>{if(!ok)throw Error([label,mode,place,hero?.x,hero?.y,hoist.t].join(' / '))};
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tick(n=1){while(n--)update(STEP)}
 function tap(code){key(code,true);tick();key(code,false);tick()}
 function until(fn,max=450){while(!fn()&&max-->0)tick();check(fn(),String(fn))}
 function walk(to){
   const sign=Math.sign(to-hero.x),code=sign>0?'KeyD':'KeyA';
   key(code,true);until(()=>sign*(hero.x-to)>=0);key(code,false);tick(26)
 }
 tick();if((frameWidth()===1280)===east)tap('KeyB');
 tap('Enter');tap('Escape');until(()=>place==='berta'&&mode==='play');
 tick(190);walk(139);tap('KeyE');until(()=>place==='waterside');tick(118);
 if(east)walk(697);
 walk(east?630:572);render();
 check(interaction().active?.tag==='pulley'&&quayWear.enabled(),'approach');
 const frames=new Set(),original=g.drawImage;
 g.drawImage=function(src,x,...args){
   if(src===westPier.folio().quaypull){
     check(Math.sign(g.getTransform().a)===(east?1:-1),'facing line');
     frames.add(x)
   }
   return original.call(this,src,x,...args)
 };
 tap('KeyE');tick(20);const lift=hoist.y;
 check(hoist.on&&!interaction().active,'basket is moving');
 tap('KeyE');check(hoist.y<lift,'tap does not restart');
 let n=0;
 while(place==='waterside'&&n++<80){render();tick(4)}
 g.drawImage=original;
 check(place==='roofs'&&hero.ground&&arc.journey.washed,'arrive at the roof');
 check(!hoist.on&&!rooms.waterside.platforms.includes(hoistFloor),'return line clear');
 check(frames.size>=4,'both hands on the rope');
 return [frameWidth(),east?'east':'west',frames.size]
}
(async()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'wash-')),file=path.join(folder,'ride.html');
 let browser;
 try{
   writeGame(file,'window.ride='+ride.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const east of [false,true]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
     await page.goto(pathToFileURL(file).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     const result=await page.evaluate(east=>window.ride(east),east);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS washing basket',...result);
     await page.close()
   }
 }finally{await browser?.close();fs.rmSync(folder,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

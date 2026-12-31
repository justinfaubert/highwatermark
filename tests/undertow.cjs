// CHROME=/usr/bin/chromium node tests/undertow.cjs [--web]
// Both production jets, the handoff to the dry roll and other water rooms.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

function undertowTest(){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify({msg,place,T,x:hero.x,y:hero.y,vy:hero.vy,
   face:hero.face,wet:hero.wet,tuck:hero.tuck,attack:hero.attack,dash:hero.dash,mode}))};
 const drawing=document.createElement('canvas');
 drawing.width=drawing.height=300;
 const b=drawing.getContext('2d',{willReadFrequently:true});
 function at(room,x,y,d){
   flush();arrive(room,x,y,d)
 }
 function tick(...next){
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k);
   update(STEP)
 }
 function paint(fn){
   b.resetTransform();b.clearRect(0,0,300,300)
   b.translate(150-hero.x,150-hero.y+hero.h*.5)
   check(fn(),'paint unavailable')
   const pixels=b.getImageData(0,0,300,300).data
   let count=0,x=0,y=0
   for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>126){
     count++;x+=(i/4)%300;y+=Math.floor(i/1200)
   }
   check(count>800&&count<9500,'lost swimmer')
   return [count,x/count,y/count]
 }
 resetTitle();flush();route=4;selected=0;visitYard();
 check(livingCelia(),'failed to load swimmer');
 const sheets=westPier.folio()
 const stroke=()=>pierSwim(b,hero,sheets)
 const vault=()=>pierPool.breach(b,hero)
 for(const cloak of [false,true]){
   if(cloak)flags.cormorant=true;else delete flags.cormorant
   check(wornMantle()===cloak,'wardrobe')
   for(const x of dockJets){
     at('arsenal',x,1925,x===dockJets[0]?1:-1)
     let last,air=0,max=0
     for(let n=0;n<120&&hero.wet;n++){
       tick('up')
       if(!hero.wet)break
       const [,x1,y1]=paint(stroke)
       if(last)max=Math.max(max,dist(x1-last[0],y1-last[1]))
       last=[x1,y1]
       check(westPier.draw(hero),'wet draw')
     }
     check(!hero.wet&&hero.tuck>0&&hero.vy<-900,'pump missed breach')
     check(max<9,'wet stroke jumped '+max)
     while(air<30&&vault()){
       paint(vault)
       check(!pierPool.breach(b,{...hero,attack:.1}),'saber interruption')
       check(westPier.draw(hero),'wet to dry')
       tick('up')
       air++
     }
     check(air>=12&&air<=17&&hero.tuck&&westPier.draw(hero),'lost tuck '+air)
     const before=snapshot();render(.42);render();check(snapshot()===before,'paint touched saved state')
   }
 }
 function bank(x,y,n,...keys){
   at('arsenal',x,y,1)
   for(let i=0;i<n;i++)tick('right',...keys)
   let max=0,prev=paint(stroke)
   for(let i=0;i<28;i++){
     tick('left',...keys)
     const next=paint(stroke)
     max=Math.max(max,dist(next[1]-prev[1],next[2]-prev[2]));prev=next
   }
   check(hero.face<0&&max<8,'bank discontinuity '+max)
 }
 bank(1018,1364,9,'down')
 bank(1655,1750,46)
 for(let i=0;i<8;i++)tick('dash','left')
 const ghost=echo.find(p=>p.wet)
 check(ghost&&ghost.state==='dash','dash echo')
 const shot=paint(stroke),before=snapshot()
 check(pierPool.glass(2.7)?.width===408,'glass')
 paint(()=>pierSwimEcho(b,ghost,sheets))
 check(!pierSwimEcho(b,{...ghost,hero:'silvio'},sheets),'wrong ghost')
 check(String(shot)===String(paint(stroke))&&snapshot()===before,'glass or ghost disturbed live swimmer')
 tick('attack')
 check(!pierSwim(b,{...hero,attack:.1},sheets),'stroke over attack')
 for(const room of ['deep','vault','shaft']){
   flush();resetTitle();route=room==='shaft'?3:1;start(0);setMode('play')
   at(room,448,room==='shaft'?2150:272,-1)
   for(let n=0;n<8;n++)tick()
   check(hero.wet&&westPier.draw(hero),'room '+room)
   paint(stroke)
 }
}

;(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'undertow-')),file=path.join(tmp,'undertow.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.undertowTest='+undertowTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.undertowTest());
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS Celia at both jets, water to dry tuck, bank, coat, mirror, dash echo and other basins')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

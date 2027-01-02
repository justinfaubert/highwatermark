// CHROME=/usr/bin/chromium [SHOTS=/tmp/shells] node tests/cuff.cjs [--web]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const serveGame=require('./support/serve-game.cjs');

function study(){
 const check=(x,msg)=>{if(!x)throw Error([msg,which,mode,place].join(' / '))};
 const ink=document.createElement('canvas'),b=ink.getContext('2d');
 ink.width=ink.height=420;
 function walk(){
   b.clearRect(0,0,420,420);
   quayWear.ink(b,'walk',8,-1,200,332,2);
   return ink.toDataURL()
 }
 function tick(n,key){
   flush();if(key){keys.add(key);press.add(key)}
   while(n-->0)update(STEP);
   flush()
 }
 let count=0;
 for(const [id,table] of Object.entries(cuffContacts)){
   check(table.length===(quayWardrobe[id]?.length??(id==='swim'?36:29)),id+' length');
   for(let i=0;i<table.length;i++){
     const m=table[i];
     check([0,3,6].includes(m.length)&&m.every(Number.isFinite),id+' contact '+i);
     if(['walk','turn','run','swim'].includes(id))check(m.length,id+' missing wrist '+i);
     count+=m.length/3
   }
 }
 const poses=new Set(),skin=soundingCuff.draw,grip=soundingCuff.grip;
 soundingCuff.draw=(ctx,id,...rest)=>{poses.add(id);skin(ctx,id,...rest)};
 soundingCuff.grip=(...args)=>{poses.add('grip');grip(...args)};
 // At sheet density. First row pairs each unadorned frame with the same
 // frame wearing the gauge. The following rows show turns and runs.
 window.cuffSheet=()=>{
   const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
   sheet.width=1320;sheet.height=908;
   ctx.fillStyle='#17162e';ctx.fillRect(0,0,sheet.width,sheet.height);
   const rows=[['walk',[0,0,8,8,28,28]],['turn',[0,8,13,16,24,34]],['run',[0,8,12,16,24,32]]];
   rows.forEach(([name,frames],j)=>frames.forEach((frame,i)=>{
     if(!j&&i%2===0)delete flags.tideCuff;
     else flags.tideCuff=true;
     quayWear.ink(ctx,name,frame,i<4?-1:1,110+220*i,300+j*302,2)
   }));
   delete flags.tideCuff;
   return sheet.toDataURL().split(',')[1]
 };
 window.cuffTake=(id,who)=>{
   switch(id){
     case 'swim':
       openWardrobe();wardrobeSelect(0,wardrobeItems(0).findIndex(o=>o.id==='tideCuff'));
       wardrobeAction();closeWardrobe();poses.clear();
       arrive('lowChoir',saltComb.x,4025);
       for(let j=0;j<13;j++){tick(10,'right');render()}
       check(hero.wet&&poses.has(who?'grip':'swim'),'fitted in water '+[...poses]);
       break;
     case 'bare':
       flush();resetTitle();route=4;start(who);
       check(!worn('tideCuff')&&!wardrobeItems(0).some(i=>i.id==='tideCuff'),'starter gear');
       check(decodeRun(snapshot()),'existing save');
       flags.tideCuff='false';check(!decodeRun(snapshot()),'reject malformed grant');
       delete flags.tideCuff;
       if(!who)window.plain=walk();
       break;
     case 'gift':{
       freight.cuff();nextLine(true);
       check(worn('tideCuff')&&decodeRun(snapshot())?.flags.tideCuff===true,'grant');
       openWardrobe();const slot=wardrobeItems(0).findIndex(i=>i.id==='tideCuff');
       check(slot>=0,'item row');wardrobeSelect(0,slot);
       check(wardrobeItems(0)[slot].status==='Fitted','status');
       if(!who)check(walk()!==window.plain,'no visible difference');
       wardrobeAction();
       check(!worn('tideCuff')&&decodeRun(snapshot())?.flags.stowed?.includes('tideCuff'),'stow');
       if(!who)check(walk()===window.plain,'stow leaves no mark');
       wardrobeAction();check(worn('tideCuff'),'refit');
       wardrobeInspect();render();clock+=.33;render();break
     }
     case 'street':{
       closeWardrobe();enterPainted('berta',689,822);tick(115);
       poses.clear();render();
       check(who?poses.has('grip'):poses.size>0,'room wrist '+[...poses]);
       if(!who){
         const before=walk(),p={vx:0};
         soundingCuff.step(p,STEP);p.vx=420;
         for(let j=0;j<16;j++)soundingCuff.step(p,STEP);
         const after=walk();
         check(before!==after&&walk()===after,'response to impulse and repeat render');
         tick(3,'right');render()
       }
       break
     }
     case 'stow':
       openWardrobe();wardrobeSelect(0,wardrobeItems(0).findIndex(o=>o.id==='tideCuff'));
       wardrobeAction();closeWardrobe();poses.clear();render();
       check(!poses.size,'stowed fitting still drawing');break
   }
   return count
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cuff-')),file=path.join(tmp,'test.html'),out=process.env.SHOTS;
 let browser;
 try{
   const web=process.argv.includes('--web');
   require('./support/write-game.cjs')(file,'('+study.toString()+')();',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   if(web)await serveGame(page,tmp,fs.readFileSync(file));
   else await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   if(out)fs.mkdirSync(out,{recursive:true});
   for(const who of [0,1]){
     let count;
     for(const id of ['bare','gift','street','stow','swim']){
       count=await page.evaluate(([a,b])=>window.cuffTake(a,b),[id,who]);
       if(errors.length)throw Error(errors.join('; '));
       if(out&&!who&&id==='bare'){
         const raw=await page.evaluate(()=>window.cuffSheet());
         fs.writeFileSync(path.join(out,'board.png'),Buffer.from(raw,'base64'))
       }
       if(out&&id!=='bare')await page.locator('#game').screenshot({path:path.join(out,(who?'silvio':'celia')+'-'+id+'.png')})
     }
     console.log('PASS',who?'Silvio':'Celia',count,'wrist contacts, grant, stow, save, refit, world draw')
   }
 }finally{
   if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

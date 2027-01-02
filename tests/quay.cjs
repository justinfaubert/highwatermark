// CHROME=/usr/bin/chromium node tests/quay.cjs --web [--photos /tmp/quay]
const {chromium}=require('playwright-core'),writeGame=require('./support/write-game.cjs');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function pass(){
 const check=(ok,msg)=>{if(!ok)throw Error([place,mode,which,msg].join(' / '))};
 function hold(...buttons){
   for(const key of buttons)if(!keys.has(key))press.add(key);
   keys.clear();for(const key of buttons)keys.add(key)
 }
 function tick(n=1){while(n--){frameClock.before();update(STEP)}}
 function until(test,n=96){while(!test()&&n-->0)tick();check(test(),test.toString())}
 function tap(key){hold('right',key);tick();hold('right')}
 const q=()=>1-hero.attack/hero.attackTime;
 const ctx=CanvasRenderingContext2D.prototype,raw=ctx.drawImage,names=new Map(),seen=new Set();
 const main=g.drawImage;g.drawImage=(src,...args)=>{if(names.has(src))seen.add(names.get(src));return main.call(g,src,...args)}
 ctx.drawImage=function(src,...args){
   if(names.has(src))seen.add(names.get(src));
   return raw.call(this,src,...args)
 };
 window.takeQuay=(scene)=>{
   let need;
   switch(scene){
   case 'home':
     flush();resetTitle();selected=0;route=4;wideView=true;visitBertas();tick(405);
     check(quayWear.enabled(),'costume was skipped');
     for(const [key,frames] of Object.entries(quayWardrobe)){
       const sheet=westPier.folio()['quay'+key];
       check(sheet?.width&&frames.every(([x,y,w,h])=>x>=0&&y>=0&&w>0&&h>0&&x+w<=sheet.width&&y+h<=sheet.height),key+' bounds');
       names.set(sheet,key)
     }
     need='turn';break;
   case 'room':
     washingRun.exit();tick(128);hold('use');tick();hold();tick(228);need='home';break;
   case 'roof':
     arc.journey.met=true;arc.journey.leg=ringerPath.length-1;
     arrive('roofs',106,1100,1);hero.ground=true;tick(30);
     hold('right');tick(49);need='run';break;
   case 'ring':
     hold();arrive('roofs',2480,490,1);hero.ground=true;tick(6);
     hold('use');tick();hold();tick();nextLine(true);
     until(()=>hero.x===2633,190);tick(48);need='pull';break;
   case 'bank':{
     const [x,y,d]=banks('roofs')[0];
     flush();arrive('roofs',x-d*36,y+48);
     hold(d===1?'right':'left');tick();hold();tick(26);
     check(hero.grip?.x===x,'grip');need='rope';break
   }
   case 'table':
     flush();resetTitle();route=4;selected=0;visitKitchen();
     hold('right');until(()=>hero.x>482);hold('use');tick();hold();tick(175);
     check(arc.journey.home.seat===1,'sit');need='tea';break;
   case 'sip':{
     hold('up');tick();hold();tick(160);
     const job=arc.journey.home.guest.work;
     check(job?.id==='tea'&&quayWear.tea(job.time).cup[3]>.95,'lift tea');need='tea';break
   }
   case 'saucer':
     tick(175);check(!arc.journey.home.guest.work,'put tea down');need='tea';break;
   case 'market':
     hold();arrive('liria',775,584,-1);tick(69);need='turn';break;
   case 'peanut':
     arrive('liria',367,584,-1);T=14.76;tick();
     beginPeanutMoment('hand');tick(160);need='room';break;
   case 'glass':{
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyI'}));tick();
     window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyI'}));
     check(wardrobeItems(0).some(i=>i.name==='Quay dagger'),'starter blade');
     names.set(art.kitPortraits,'portrait');need='portrait';break
   }
   case 'change':{
     flags.saber=true;fitting.slot[0]=wardrobeItems(0).findIndex(i=>i.id==='saber');
     check(fitting.slot[0]>=0,'missing sunsteel');
     wardrobeAction();
     check(quayWear.enabled()&&!worn('saber')&&decodeRun(snapshot())?.flags.stowed.includes('saber'),'stow sunsteel and save');
     const bad=JSON.parse(snapshot());bad.flags.oldSilk='0';
     check(!decodeRun(JSON.stringify(bad)),'bad clothing flag');
     wardrobeAction();check(quayWear.enabled()&&worn('saber'),'wear sunsteel with red sash');need='portrait';break
   }
   case 'draw':
     flush();resetTitle();route=0;start(0);arrive('viaduct',530,583,1);list=[];
     hold('right');tick(40);tap('attack');until(()=>q()>=.32);need='cut';break;
   case 'second':
     tap('attack');until(()=>hero.combo===2&&q()>.24);need='cut';break;
   case 'third':
     tap('attack');until(()=>hero.combo===3&&q()>.4);need='end';break;
   case 'cross':
     hold();flush();resetTitle();route=0;start(0);arrive('viaduct',380,583,1);
     hold('right');tick(42);tap('attack');until(()=>q()>=.32);need='cut';break;
   case 'vine':
     flush();resetTitle();route=4;start(0);arrive('wood',4780,628,1);list=[];
     hold('right');tick(40);tap('attack');until(()=>q()>.32);tap('attack');until(()=>hero.combo===2&&q()>.42);
     hold('right','jump');tick();hold('right','jump','grab');until(()=>hero.vine,110);tick(12);need='rope';break;
   case 'leap':
     hold('right','grab');tick(8);
     hold('right','jump');tick(13);need='jump';break;
   case 'other':
     flush();resetTitle();route=4;start(1);tick();check(!quayWear.enabled(),'Silvio');break
   }
   seen.clear();
   const before=snapshot();render(.7);render();
   check(snapshot()===before,'drawing changed save');
   if(need)check(seen.has(need),scene+' missing '+need+' saw '+[...seen]+' x '+hero.x+' v '+hero.vx);
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sash-')),file=path.join(dir,'study.html');
 const out=process.argv.includes('--photos')&&process.argv[process.argv.indexOf('--photos')+1];
 if(out)fs.mkdirSync(out,{recursive:true});
 let browser;
 try{
   writeGame(file,'('+pass.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:100000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:100000});
   for(const name of ['home','room','roof','ring','bank','table','sip','saucer','market','peanut','glass','change','draw','second','third','cross','vine','leap','other']){
     await page.evaluate(n=>takeQuay(n),name);
     if(out)await page.locator('#game').screenshot({path:path.join(out,name+'.png')});
     console.log('PASS',name)
   }
   if(errors.length)throw Error(errors.join('; '));
 }finally{if(browser)await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

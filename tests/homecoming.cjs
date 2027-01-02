// CHROME=/usr/bin/chromium node tests/homecoming.cjs [--web]
// SHOTS=directory for a take of the actual frames presented to the player.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 const check=(ok,reason)=>{if(!ok)throw Error([reason,place,mode,hero.x,hero.y,T,local,bodyMemory.action(),JSON.stringify(arc.journey?.body)].join(' / '))};
 const tick=(n,...k)=>{
   flush();k.forEach(s=>{press.add(s);keys.add(s)});
   while(n-->0)update(STEP);
   flush()
 };
 let paint,events=[];
 const pose=bodyMemory.pose;
 bodyMemory.pose=(m,p)=>{pose(m,p);if(m.bearing)paint={...m.bearing,dip:m.dip,lean:m.lean,look:m.look,rise:m.rise}};
 window.foleyCue=id=>{if(["homeRelease","wetCuff"].includes(id))events.push(id)};
 function snap(){
   const before=snapshot();paint=null;render(.49);render(1);check(snapshot()===before,'painting changed the save');
   return paint
 }
 window.take=(name,w)=>{
   let b=arc.journey?.body;
   switch(name){
   case 'wake':
     flush();resetTitle();selected=0;route=4;wideView=w;visitBertas();tick(405);
     check(place==='berta'&&!bodyMemory.action()&&!bodyMemory.focus(),'opening confused with a return');
     events=[];break;
   case 'street':{
     washingRun.exit();tick(128);
     const file=snapshot(),s=JSON.parse(file);
     check(!!decodeRun(file),'save outside');
     s.arc.journey.body.load=-1;check(!decodeRun(JSON.stringify(s)),'invalid effort accepted');
     delete s.arc.journey.body;check(!!decodeRun(JSON.stringify(s)),'older save rejected');
     resumeSnapshot(decodeRun(file));resume();
     tick(1,'use');tick(62);
     check(place==='berta','blue door');break
   }
   case 'intake':
     tick(122);check(snap()?.lift< -5&&bodyMemory.action()==='home','intake not painted');break;
   case 'release':
     tick(121);check(snap()?.lift>4.6&&bodyMemory.focus()>.9,'release not painted');
     check(events.join()==='homeRelease','release sound');break;
   case 'straighten':
     tick(187);check(snap().look<0,'head does not lift');break;
   case 'rest':
     tick(420);check(events.length===1&&nearView.lens().z===1&&!bodyMemory.action(),'repeating camera');break;
   case 'repeat':
     washingRun.exit();tick(104);enterPainted('berta',230,822);tick(281);
     check(!bodyMemory.action()&&!bodyMemory.focus()&&events.length===1,'door farming');break;
   case 'climb':
     arrive('roofs',502,958);hero.ground=true;arc.journey.met=true;arc.journey.leg=2;
     tick(100);break;
   case 'leap':
     arrive('roofs',1292,708);hero.ground=true;arc.journey.leg=6;arc.journey.fraction=0;
     tick(45);check(tesaRoute(arc.journey).pose==='leap','runner in flight');break;
   case 'eaves':
     arrive('roofs',1701,566);hero.ground=true;arc.journey.leg=8;arc.journey.fraction=0;
     tick(176);check(arc.journey.waitTime>0,'did not wait');break;
   case 'lower':
     arrive('roofs',1305,1330);hero.ground=true;tick(93);break;
   case 'effort':
     arrive('roofs',18,1330);hero.ground=true;tick(472,'right');
     tick(81);check(b.load>.32&&snap().lean>.021,'no breathing after running');break;
   case 'hurt':
     hero.inv=0;damagePlayer(hero.x+10,2);tick(254);check(arc.journey.body.bruise>0&&snap().elbow<-.5,'no guarded side');break;
   case 'balcony':
     enterPainted('waterside',834,532);tick(60);enterPainted('berta',830,822);tick(244);
     check(bodyMemory.focus()>.88&&events.length===2,'hurt balcony return');break;
   case 'interrupt':
     tick(1,'jump','right');check(hero.vy<0&&!bodyMemory.action(),'interruption');tick(160);
     check(bodyMemory.focus()===0&&events.length===2,'interrupted release restarted');break;
   case 'bell':
     enterPainted('waterside',140,787);tick(90);bodyMemory.bell();
     enterPainted('berta',230,822);tick(227);check(!b.bell&&snap()?.rise>.94,'ear after bell');break;
   case 'swim':
     arrive('arsenal',1610,1495);tick(125);
     check(b.salt>38&&b.cuff,'swimming');break;
   case 'cuff':
     arrive('arsenal',746,1160);tick(142);check(snap()?.elbow< -1&&bodyMemory.action()==='cuff','inspect cuff');break;
   case 'flick':
     tick(40);check(events.at(-1)==='wetCuff','missing wrist sound');
     break;
   case 'sleep':
     tick(283);check(events.filter(x=>x==='wetCuff').length===1,'cuff repeated');
     enterPainted('waterside',140,787);tick(80);enterPainted('berta',1535,822);tick(4);
     sleepAtBertas();tick(1,'use');tick(150);
     check(!b.load&&!b.salt&&!b.bruise&&!b.pending,'sleep failed');break;
   case 'brother':
     flush();resetTitle();selected=1;route=4;wideView=w;visitBertas();tick(48);
     washingRun.exit();tick(140);enterPainted('berta',230,822);tick(268);
     check(which==='silvio'&&livingCelia()===false&&!bodyMemory.focus()&&!bodyMemory.action(),'wrong lead');break
   }
   snap();return {name,w,paint,x:hero.x,y:hero.y,z:nearView.lens().z,events}
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'homecoming-')),file=path.join(dir,'test.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web'),onPlay:'window.foleyCue?.(event);'});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[],out=process.env.SHOTS;
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   await p.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     localStorage.setItem('hwm.scale','2')
   });
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   if(out)fs.mkdirSync(out,{recursive:true});
   for(const wide of [true,false]){
     const width=wide?1280:960;
     await p.setViewportSize({width:width*2,height:1440});
     if(out)await p.evaluate(()=>{
       const canvas=document.getElementById('game');
       document.body.append(canvas);
       canvas.style.cssText='position:fixed;inset:0;z-index:99999;margin:0;width:100vw!important;height:100vh!important;border:none;max-width:none;max-height:none'
     });
     for(const name of 'wake street intake release straighten rest repeat climb leap eaves lower effort hurt balcony interrupt bell swim cuff flick sleep brother'.split(' ')){
       const result=await p.evaluate(([name,w])=>window.take(name,w),[name,wide]);
       if(errors.length)throw Error(errors.join('\n'));
       if(out&&wide){
         console.log(JSON.stringify(result));
         await p.screenshot({path:path.join(out,name+'.png')})
       }
     }
     console.log('PASS',wide?'wide':'classic','both leads, doorway, balcony, gesture, effort, injury, cuff, save, sleep, Birdy')
   }
 }finally{await browser?.close();fs.rmSync(dir,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

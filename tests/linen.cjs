// CHROME=/usr/bin/chromium node tests/linen.cjs [--web]
// Optional SHOTS=directory captures the story beats through the real canvas.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');

function pilot(){
 const hand=()=>arc.journey?.body?.hand;
 const linen=()=>mode==='tale'&&tale.act==='linen';
 function check(ok,why){
   if(!ok)throw Error(why+' '+JSON.stringify({which,place,mode,T,act:tale.act,at:tale.t,
     hero:[hero.x,hero.y,hero.hp,hero.max],hand:hand(),near:mode==='play'&&interaction().active?.n}))
 }
 function tick(n=1,key,done){
   flush();if(key){keys.add(key);press.add(key)}
   while(n-->0&&!done?.())update(STEP);
   flush()
 }
 function until(test,limit,reason,key){
   tick(limit,key,test);check(test(),reason)
 }
 function roundTrip(){
   const before=hand(),hp=hero.hp,s=decodeRun(snapshot());
   check(s,'save rejected');resumeSnapshot(s);resume();tick(3);
   check(mode==='play'&&hand()===before&&hero.hp===hp,'changed on load')
 }
 function watch(actor){
   flush();resetTitle();selected=actor;route=4;start(actor);
   Object.assign(arc.journey,{met:true,rung:true,after:true,lesson:true,pear:'tip',
     leg:ringerPath.length-1,watch:1,nextWatch:T+240,litAt:T,strokeAt:T})
 }
 function wound(loss=1){
   // No hit hooks or manually edited health. Let the first watch take a cut.
   arrive('viaduct',500,583);const before=hero.hp;
   until(()=>hero.hp<=before-loss,1200,'the watch never landed steel');
   check(mode==='play'&&hero.hp===before-loss,'unexpected wound')
 }
 let hurt;
 function withdraw(){
   hurt=hero.hp;
   until(()=>place!=='viaduct',360,'west exit blocked','left');
   check(place==='emporium'&&hero.hp===hurt,'Gunsmith healed the wound');
   tick(64);check(hero.hp===hurt,'healed while inside the shop')
 }
 function walkTo(x){
   const sign=Math.sign(x-hero.x);
   until(()=>(x-hero.x)*sign<=7,600,'could not walk to '+x,sign>0?'right':'left');tick(22)
 }
 function home(){
   // Skip the intervening districts. Play the quay, door and room normally.
   enterPainted('waterside',410,787,-1);tick(65);walkTo(140);
   check(interaction().active?.tag==='door','missed the blue door');
   tick(1,'use');tick(154);check(place==='berta'&&mode==='play','enter home');
   walkTo(565*bertaK);
   check(Math.abs(hero.x-565*bertaK)<18&&Math.abs(hero.y-822*bertaK)<2,'missed the chair')
 }
 function begin(){
   tick(1,'use');tick(88);
   check(linen()&&hero.hp===hurt,'offer did not wait for a decision')
 }
 function finish(touch=false){
   const note=hand()==='refused'?'cleanEnd':'twoStripes';
   if(touch){
     const {left,top,width,height}=c.getBoundingClientRect();
     c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:46,pointerType:'touch',
       clientX:left+.56*width,clientY:top+.6*height,bubbles:true}));
     tick(145);dispatchEvent(new PointerEvent('pointerup',{pointerId:46}));
     check(hand()==='bound','holding the cloth did not bind')
   }
   until(()=>mode==='play',460,'binding did not finish',touch?null:'jump');
   tick(9);check(hand()==='bound'&&hero.hp===Math.min(hero.max,hurt+2),'wrong healing');
   roundTrip();
   check(arc.journey.notes.includes(note),'missing journal variant '+note)
 }
 window.take=(name,wide)=>{
   switch(name){
   case 'cut':
     wideView=wide;watch(0);wound(3);check(hand()==='cut','missing cut');break;
   case 'gunsmith':{
     withdraw();roundTrip();
     const older=JSON.parse(snapshot());
     delete older.arc.journey.body.hand;
     check(decodeRun(JSON.stringify(older)),'older guest without a hand flag');
     older.arc.journey.body.hand='invalid';
     check(!decodeRun(JSON.stringify(older)),'unknown hand state accepted');
     break
   }
   case 'chair':
     home();check(hero.hp===hurt&&hand()==='cut','lost wound on the quay');break;
   case 'offer':begin();break;
   case 'hesitate':
     tick(35,'jump');check(linen()&&hero.hp===hurt,'brief hold gave health');break;
   case 'refused':
     tick(1,wide?'pause':'dash');tick(30);
     check(mode==='play'&&hand()==='refused'&&hero.hp===hurt,'aborted with a benefit');
     roundTrip();break;
   case 'back':begin();break;
   case 'binding':
     tick(57,'jump');check(linen(),'premature exit');break;
   case 'bound':finish();break;
   case 'again':
     wound();check(hand()==='bound','a second wound restarted the scene');
     withdraw();home();tick(1,'use');tick(24);
     check(!linen()&&hero.hp===hurt,'repeated binding');break;
   case 'cap':
     watch(0);wound();withdraw();home();
     tick(175,'use');check(linen()&&hand()==='cut'&&hero.hp===hurt,'holding Use into the offer accepted it');
     tick(5);finish(true);
     check(hero.hp===hero.max,'healing cap');break;
   case 'pad':{
     watch(0);wound();withdraw();home();
     const pad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
     function hold(button,n){
       pad.buttons.forEach((b,i)=>b.pressed=i===button);
       while(n-->0){readPad();update(STEP)}
     }
     hold(3,176);check(linen()&&hand()==='cut','held Y should only open');
     hold(-1,4);hold(1,1);hold(-1,24);
     check(mode==='play'&&hand()==='refused'&&hero.hp===hurt,'B to withdraw');
     hold(3,1);hold(-1,36);hold(0,144);hold(-1,254);
     check(hand()==='bound'&&hero.hp===hero.max&&mode==='play','A to accept');
     delete navigator.getGamepads;break
   }
   case 'rest':
     watch(0);wound();withdraw();home();walkTo(1535*bertaK);
     tick(1,'use');check(mode==='choice','bed');
     tick(1,'use');tick(84);
     check(hand()==='closed'&&hero.hp===hero.max,'sleep did not close an untreated wound');
     roundTrip();break;
   case 'healed':
     watch(0);wound();heal();tick(16);
     check(hand()==='closed','a full heal must close the wound');break;
   case 'silvio':
     watch(1);wound();check(!hand(),'Celia’s wound on Silvio');
     home();tick(1,'use');tick(15);check(!linen()&&!hand(),'offered to Silvio');break
   }
   const before=snapshot();render(.5);render(1);
   check(snapshot()===before,'render mutated state');
   return [name,place,hero.hp,hand()]
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'linen-')),file=path.join(dir,'test.html'),out=process.env.SHOTS;
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   if(out){
     fs.mkdirSync(out,{recursive:true});
     await p.evaluate(()=>{
       const c=document.getElementById('game');document.body.append(c);
       c.style.cssText='position:fixed;inset:0;z-index:99999;margin:0;width:100vw!important;height:100vh!important;border:none;max-width:none;max-height:none'
     })
   }
   for(const wide of [true,false]){
     await p.setViewportSize({width:wide?1280:960,height:720});
     for(const name of 'cut gunsmith chair offer hesitate refused back binding bound again cap pad rest healed silvio'.split(' ')){
       const result=await p.evaluate(([n,w])=>window.take(n,w),[name,wide]);
       if(errors.length)throw Error(errors.join('\n'));
       if(out&&wide){
         console.log(result);
         await p.screenshot({path:path.join(out,'linen-'+name+'.png')})
       }
     }
     console.log('PASS',wide?'wide':'classic','watch, west exit, home, refusal, hold, one binding, touch, Y/B/A, healing cap, rest, save, Silvio')
   }
 }finally{await browser?.close();fs.rmSync(dir,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

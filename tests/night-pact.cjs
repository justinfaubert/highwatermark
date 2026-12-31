// CHROME=/usr/bin/chromium node tests/night-pact.cjs [--web]
// Reach the Night Line from the title. Resume the same journey with a
// standard pad and a second device whose A and Y signals are reversed.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const {play,hook}=require('./first-light.cjs');
function ride(swapped){
 const A=swapped?3:0,Y=swapped?0:3,LB=4,Start=9;
 const drive=(buttons=[],count=1)=>{
   window.device.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=+b.pressed});
   for(let i=0;i<count;i++){readPad();update(STEP)}
 };
 const tap=k=>{drive([k]);drive()};
 const check=(ok,label)=>{
   if(!ok)throw Error(label+' '+JSON.stringify({which,swapped,place,mode,x:hero.x,y:hero.y,active:interaction().active?.tag}))
 };
 const at=(y,tag)=>{
   render();
   check(hero.ground&&hero.y===y&&mode==='play','Expected landing on '+y);
   if(tag)check(interaction().active?.tag===tag,'Expected '+tag);
   check(decodeRun(snapshot()),'Save on '+y)
 };
 const walk=x=>{
   drive([x<hero.x?14:15],Math.round(120*Math.abs(x-hero.x)/(which==='celia'?370:384)));
   drive([],32)
 };
 const jump=(x=hero.x,twice=false)=>{
   const d=x<hero.x?14:15,steps=Math.round(120*Math.abs(x-hero.x)/(which==='celia'?370:384));
   for(let i=0;i<250;i++){
     drive([i<steps?d:-1,twice&&(i===48||i===49)?-1:A]);
     if(i>4&&hero.ground)break
   }
   drive([],26)
 };
 const drop=()=>{drive([A,13],4);drive([],120)};
 drive();
 if(swapped){
   tap(10);tap(Start);
   for(const i of [A,1,2,Y,8])tap(i)
 }
 tap(Start);at(510,'washing');
 const balance=coins;
 // Grip stays down even in front of the exit and the inspection notice.
 for(let i=0;i<260&&hero.x<730;i++)drive([LB,15]);
 check(place==='loftway'&&mode==='play'&&hero.x>=730,'LB used a ground object');
 drive([A,LB,15]);
 check(!hero.ground&&hero.vy<0,'Jump at the edge');
 const trail=[];
 for(let i=0;i<400;i++){
   if(hero.vine&&!trail.includes(hero.vine.id)){
     trail.push(hero.vine.id);render();check(decodeRun(snapshot()),'Save on hook')
   }
   const leap=!hero.vine||hero.vine.age>=.29;
   drive([hero.x<1870?15:-1,LB,leap?A:-1]);
   if(hero.ground)break
 }
 check(trail.join()==='0,1','Catch both hooks');
 drive([],25);at(455,'agreement');tap(Y);tap(Start);
 check(arc.journey.shift.slip,'Read agreement');
 walk(2076);drive([A,13],3);drive([13],100);drive([],15);at(860,'clock');
 tap(Y);render();
 if(mode==='talk')tap(Start);
 if(mode==='choice'&&liriaChoice.title==='Paz'){
   tap(A);tap(Start);drive([],96);at(860,'clock');tap(Y)
 }
 check(mode==='choice'&&liriaChoice.title==='One shift','Clock options');
 tap(13);tap(13);tap(A);tap(Start);
 check(arc.journey.shift.card==='joint'&&coins===balance-6,'Joint bond');
 drop();walk(2890);at(1176);
 jump();at(1020);walk(3010);jump(3220);at(834);
 walk(3280);jump(3490);at(683);jump();at(500);
 walk(3420);at(500,'envelope');tap(Y);tap(Start);
 check(arc.journey.shift.paid==='joint'&&coins===balance,'Share collected');
 walk(3720);at(500,'eastCage');tap(Y);at(566,'nightCage');tap(Y);at(500,'eastCage');
 // The trip home sits fourth in a five-button pause, two left of Resume.
 tap(Start);tap(14);tap(14);tap(A);at(510,'washing');
 drop();at(835);drop();at(1176);jump(hero.x,true);at(835);jump(hero.x,true);at(510,'washing');
 tap(Y);at(430,'line');tap(Y);at(510,'washing');
 check(arc.journey.shift.paid==='joint'&&coins===balance,'Ledger on return');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'night-pact-'));
 const web=process.argv.includes('--web'),file=path.join(tmp,'game.html');
 let b;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\n'+hook+'\nwindow.saveNight=()=>snapshot();window.night=raw=>resumeSnapshot(decodeRun(raw));window.ride='+ride.toString()+';\nboot();'));
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const hero of [0,1]){
     const p=await b.newPage(),errors=[];
     p.on('pageerror',e=>errors.push(e.message));
     await p.addInitScript(()=>{
       window.requestAnimationFrame=()=>1;
       window.device={index:1,id:'Steam Virtual Gamepad',mapping:'standard',connected:true,axes:[0,0,0,0],
         buttons:Array.from({length:20},()=>({pressed:false,value:0}))};
       Object.defineProperty(navigator,'getGamepads',{value:()=>[null,device]})
     });
     await p.goto(pathToFileURL(file).href);
     await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     await p.evaluate(play,{hero,expedition:true,night:true});
     const raw=await p.evaluate(()=>saveNight());
     for(const reversed of [false,true]){
       const name=await p.evaluate(([raw,r])=>{night(raw);return ride(r)},[raw,reversed]);
       console.log('PASS',name,reversed?'reversed':'standard','pad, both hooks, bond, pay, east cage, west stair')
     }
     if(errors.length)throw Error(errors.join('; '));
     await p.close()
   }
 }finally{if(b)await b.close();fs.rmSync(tmp,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

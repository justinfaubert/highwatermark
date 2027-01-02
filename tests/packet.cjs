// CHROME=/usr/bin/chromium node tests/packet.cjs [--web]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 const state=littlePacket.state;
 const check=(ok,reason)=>{if(!ok)throw Error([reason,place,mode,hero.x,hero.y,T,tale.act,JSON.stringify(state())].join(' / '))};
 const tick=(n,...k)=>{
   flush();k.forEach(s=>{press.add(s);keys.add(s)});
   while(n-->0)update(STEP);
   flush()
 };
 function land(d){
   // The last fifty pixels are an unloaded run. A release at high
   // speed is a miss. A touch in the other direction checks the boat.
   for(let n=0;n<440&&!state().port&&state().first!==d;n++){
     const {x,v}=state(),left=359-d*(x-836);
     const desired=clamp(left*2.02,81,390);
     const turn=d*v<desired?d:d*v>desired+50?-d:0;
     if(!turn)tick(1);else tick(1,turn>0?'right':'left');
   }
   check(state().first===d||state().port===d,'mooring');
 }
 let dir;
 window.toy=(name,i,w)=>{
   let j=arc.journey;
   switch(name){
   case 'sill':
     flush();resetTitle();route=4;selected=i;wideView=w;start(i);
     j=arc.journey;j.met=true;j.leg=6;j.pear='tip';
     arrive('roofs',1060,831);tick(60);
     tick(1,'down','jump');tick(172);
     check(hero.y===1091&&interaction().active?.tag==='toyShip','unreachable from roof');break;
   case 'open':
     tick(1,'use');tick(118);
     check(tale.act==='packet'&&state().x===836,'wrong window');
     dir=w?1:-1;break;
   case 'hit':
     tick(242,dir===1?'right':'left');check(state().rocked&&!state().first,'held through collision');
     tick(1,'pause');check(mode==='play'&&!j.packet,'early exit');
     tick(3);tick(1,'use');tick(76);break;
   case 'boarding':land(dir);tick(53);check(state().aboard,'pickup');break;
   case 'cross':
     tick(114);tick(129,dir===1?'left':'right');
     check(state().aboard&&!state().port,'crossing');break;
   case 'landed':
     land(-dir);tick(119);
     check(j.packet.side===-dir&&j.packet.clean,'passenger at destination');break;
   case 'together':tick(198);break;
   case 'back':
     tick(1,'dash');tick(11);check(mode==='play','controller exit');
     const raw=snapshot(),saved=decodeRun(raw);
     check(saved,'save');
     saved.arc.journey.packet.side=0;
     check(!decodeRun(JSON.stringify(saved)),'malformed save');
     resumeSnapshot(decodeRun(raw));resume();tick(1,'use');tick(140);
     check(state().port===-dir,'mooring forgotten');break;
   case 'reply':
     tick(1,'pause');
     j.rung=j.lesson=j.after=true;j.leg=ringerPath.length-1;
     j.litAt=T-20;j.strokeAt=T-20;j.watch=1;j.nextWatch=T+4;
     arrive('roofs',2508,490);tick(5);tick(1,'use');
     check(j.packet.told&&mode==='talk','Birdy');
     nextLine(true);tick(14);descend(j,1);tick(510);
     check(j.packet.back&&j.watch===2,'second watch');
     arrive('roofs',1032,1091);tick(52);tick(1,'use');tick(142);
     check(!state().port&&state().x===836,'figurines reset');
     littlePacket.point(w?1000:780,300,391);tick(25);
     dispatchEvent(new PointerEvent('pointerup',{pointerId:391}));
     check(state().v>0,'finger on capstan');
     littlePacket.point(w?1230:920,38,392);check(mode==='play','touch exit');break;
   }
   const before=snapshot();render(.45);render(1);check(snapshot()===before,'render changed save');
   return {name,x:state().x}
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'packet-')),file=path.join(dir,'test.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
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
   for(const wide of [true,false])for(const i of [0,1]){
     const width=wide?1280:960;
     await p.setViewportSize({width:width*2,height:1440});
     if(out)await p.evaluate(()=>{
       const canvas=document.getElementById('game');
       document.body.append(canvas);
       canvas.style.cssText='position:fixed;inset:0;z-index:99999;margin:0;width:100vw!important;height:100vh!important;border:none;max-width:none;max-height:none'
     });
     for(const name of 'sill open hit boarding cross landed together back reply'.split(' ')){
       await p.evaluate(args=>window.toy(...args),[name,i,wide]);
       if(errors.length)throw Error(errors.join('\n'));
       if(out&&!i){
         await p.screenshot({path:path.join(out,(wide?'wide-':'classic-')+name+'.png')})
       }
     }
     console.log('PASS',i,wide?'wide':'classic','sill, impact, transfer, crossing, persistence, watch, touch')
   }
 }finally{await browser?.close();fs.rmSync(dir,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

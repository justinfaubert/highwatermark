// CHROME=/usr/bin/chromium node tests/sea-view.cjs [--web]
// The quick run is tested in kitchen.cjs. Dally, follow a detail,
// take the long way back and put a save in the middle of it.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 const check=(c,m)=>{if(!c)throw Error([m,mode,place,hero.x,interaction().active?.n,tale.act,JSON.stringify(arc.journey?.berta)].join(' '))};
 const step=(n=1)=>{for(let i=0;i<n;i++)update(STEP)};
 const use=(k='use',n=1)=>{keys.add(k);press.add(k);step(n);keys.delete(k);step(2)};
 const turn=(n=1)=>{while(n-->0)use('right')};
 const b=()=>arc.journey.berta,w=()=>b().window;
 function stand(x,label){
   hero.x=Math.round(x*paintedK());hero.vx=0;hero.ground=true;step(18);
   check(interaction().active?.n===label,'Want '+label);use()
 }
 function shot(){
   const before=mode==='play'&&snapshot();render();
   if(before)check(before===snapshot()&&decodeRun(before),'bad save or draw mutation')
 }
 window.stage=(name)=>{
   switch(name){
   case 'wide':case 'classic':
     flush();resetTitle();selected=0;route=4;wideView=name==='wide';use('jump');step(18);use('pause');
     check(place==='berta','opening');step(210);break;
   case 'quiet':{
     check(b().call.time< -14&&nearView.lens().z>1,'wake with Peanut');
     step(366);check(nearView.lens().z===1,'room settles');
     const when=b().call.time;
     seaView.begin('sill');step(2700);check(b().call.time===when,'sightseeing does not miss the call');
     use('pause');check(mode==='play','leave balcony');
     const s=decodeRun(snapshot());check(s,'save during grace');resumeSnapshot(s);use('pause');
     check(b().call.time< -11,'keep free time across a load');
     while(b().call.time<.7)step();
     check(washingRun.speaking(),'she arrives');break
   }
   case 'give':{
     const x=hero.x;hero.x=830*bertaK;step(2);use();check(mode==='play'&&!interaction().active,'listen before opening balcony');
     use('up',43);check(hero.ground&&mode==='play'&&!interaction().active,'rail cannot steal the call or turn Up into a jump');
     hero.x=x;while(b().call.time<1.69)step();break
   }
   case 'toss':step(64);check(hero.face<0&&nearView.lens().z>1.5,'look at Birdy');break;
   case 'wait':step(1130);check(b().call.time>=7&&w().knocked,'sister left, neighbour woke');break;
   case 'near':use('toll');step(81);check(nearView.lens().z>2.5,'near');break;
   case 'peanut':use('toll');step(81);stand(1106,'Peanut');step(118);check(mode==='talk'&&b().paw===1,'close view');break;
   case 'kneel':while(mode==='talk')use();use('toll');step(73);stand(1199,'Line the pan');step(81);
     check(seaView.gesture()?.id==='pan','kneel');break;
   case 'pan':use('toll');step(195);check(w().rag&&w().quiet,'pan');break;
   case 'desk':stand(424,'Writing desk');step(55);check(tale.act==='window','desk');use();check(w().saved&&coins===20,'penny kept separate');break;
   case 'needle':use();turn();use();turn(3);use();step(41);for(let i=0;i<6;i++){use();step(42)}
     check(w().stitch===6&&!w().prick,'six stitches with a thimble');break;
   case 'window':use('pause');check(mode==='play','leave hem');
     stand(830,'The balcony');step(110);break;
   case 'coin':step(220);use();step(26);check(tale.act==='window','bay');use('right',93);use('attack',100);check(w().mine,'cover the Bell');break;
   case 'bay':use('dash');turn();use();step(234);check(w().answered&&!w().home,'light answered');
     use();step(42);use();step(32);check(w().pulses[0].length===1,'signal stored');break;
   case 'kitchen':turn();use();step(88);break;
   case 'street':use();step(164);turn();use();use();step(32);check(w().leftAt>0,'shirt');break;
   case 'light':turn(3);use();use();step(94);check(w().rightAt>0,'canary');
     use('dash');use('dash');use('dash');step(30);check(mode==='play','return');break;
   case 'morning':{
     const s=decodeRun(snapshot());check(s,'load state');resumeSnapshot(s);use('pause');
     check(w().rag&&w().stitch===6&&w().answered,'home survives save');
     stand(1535,'Lie down');use();step(186);check(b().dawn&&w().rested,'morning');break
   }
   case 'thanks':
     stand(147,'Down to the water');step(123);stand(330,'The oven');check(mode==='talk','oven');
     for(let i=0;i<5&&mode==='talk';i++)use();
     check(w().ends,'baker');break;
   case 'bread':{
     resumeSnapshot(decodeRun(snapshot()));use('pause');
     use('gear');use('right');use();check(!w().eaten&&mode==='wardrobe','keep until hungry');
     hero.hp-=2;break
   }
   case 'fed':{
     use();check(hero.hp===hero.max-1&&w().eaten,'eat once');
     check(!wardrobeItems(1).some(row=>row.id==='ends'),'empty wrapper');use('gear');
     const run=decodeRun(snapshot());check(run,'edible save');
     resumeSnapshot(run);use('pause');
     check(w().eaten&&!wardrobeItems(1).some(row=>row.id==='ends'),'still eaten');
     const call=b().call,late=call.time;call.time='late';check(!decodeRun(snapshot()),'invalid time');call.time=late;
     const windowState=w();delete b().call;delete b().window;check(decodeRun(snapshot()),'legacy guest');b().call=call;b().window=windowState;break
   }
   case 'bird':{
     hero.y=470;stand(1190,'The canary');use();step(45);
     check(mode==='play','canary');break
   }
   case 'rush':
     flush();resetTitle();beginTale(0);endTale();stand(147,'Down to the water');step(148);check(place==='waterside'&&b().call.street>0,'street lead');break;
   case 'cord':
     flush();resetTitle();selected=0;visitBertas();step(1100);use('toll');step(73);stand(346,'Shut lamp');step(52);
     check(seaView.gesture()?.id==='lamp'&&!w().home,'lamp cord');break;
   case 'interrupt':
     use('right',19);check(!seaView.gesture(),'gesture gives way');break;
   case 'bare':
     flush();resetTitle();beginTale(0);endTale();stand(1364,'The red silk');step(51);
     for(let i=0;i<3;i++){use();step(41)}
     check(w().stitch===2&&w().prick,'prick');use();step(22);check(w().stitch===3,'continue');break;
   default:throw Error(name)
   }
   shot();return [mode,tale.act,place,wideView]
 };
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'seaview-')),file=path.join(tmp,'game.html');
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:48,timeout:90000});
   for(const size of ['wide','classic']){
     for(const name of [size,'quiet','give','toss','wait','near','peanut','kneel','pan','desk','needle','window','coin','bay','kitchen','street','light','morning','thanks','bread','fed','bird','rush','cord','interrupt','bare']){
       const st=await page.evaluate(k=>stage(k),name);
       if(process.env.TRACE)console.log(name,st);
       if(errors.length)throw Error(errors.join(' '));
       if(process.env.SHOTS)await page.locator('#game').screenshot({path:path.join(process.env.SHOTS,size+'-'+name+'.png')})
     }
     console.log('PASS',size,'/ Birdy / pan / thimble / signals / morning / save / shortcut')
   }
 }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})()

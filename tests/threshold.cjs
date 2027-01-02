// CHROME=/usr/bin/chromium node tests/threshold.cjs --web
// Drive the real presentation loop. A fixed-step-only test cannot see
// a single destination frame sneaking through before the door turn.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');

function pilot(){
 const check=(ok,label)=>{if(!ok)throw new Error(label)};
 let ms=1000,drawn=[],poses=[];
 const paint=paintPanel;
 paintPanel=function(){if(!unseen)drawn.push(place);paint()};
 const drive=driveFigure;
 driveFigure=function(p,pose){
   if(!livingCelia()){
     const m=g.getTransform();
     poses.push({size:m.d/PX,x:(m.e+p.x*m.a)/PX,foot:(m.f+p.y*m.d)/PX})
   }
   return drive(p,pose)
 };
 const draw=g.drawImage;
 g.drawImage=function(img,...args){
   // The Living Figure uses the same ankle origin in both directions.
   if([176,352,528].includes(img.width)&&args[0]===-88&&args[1]===-165){
     const m=this.getTransform();
     poses.push({size:m.d/PX,x:m.e/PX,foot:m.f/PX,sample:img.width})
   }
   return draw.call(this,img,...args)
 };
 function next(buttons=[],dt=1000/60){
   pad.buttons.forEach((b,i)=>{b.value=+(b.pressed=buttons.includes(i))});
   drawn=[];poses=[];loop(ms+=dt);
   check(!faults.seen.size,[...faults.seen.keys()].join(', '))
 }
 window.exercise=()=>{
   // A held through Quit > Title may not start another journey.
   for(const actor of [0,1]){
     selected=actor;visitBertas();next();
     next([9]);next();check(mode==='pause','Map');
     next([12]);next();check(menuIndex===3,'Quit');
     next([0]);next();check(mode==='ask','Confirmation');
     next([15]);next();check(menuIndex===1,'Title');
     for(let i=0;i<14;i++){
       next([0]);check(mode==='title'&&place==='title'&&!visitMenu.open,'A carried through on frame '+i)
     }
     next();next([0]);check(place==='firstSwim','Fresh A accepted after release');
     next();resetTitle();next()
   }
   for(const actor of [0,1,2])for(const wide of [true,false]){
     wideView=wide;selected=actor===1?1:0;visitBertas();
     if(actor===2){flags.enamel=[1,2,1,1];bertaBook().dawn=true}
     const door=paintedPlan.berta.doors.find(d=>d.tag==='door');
     hero.x=door.x+37;hero.y=door.y;hero.face=-1;
     for(let i=0;i<70;i++)update(STEP);
     next();
     const dt=1000/(wide?30:120);
     next([3],dt);
     check(doorway.busy()&&place==='waterside','Left the room');
     let scales=[],centres=[],feet=[];
     while(doorway.busy()){
       check(!drawn.length,'Early destination paint');
       check(local===0,'Hidden simulation advanced');
       check(poses.length===1,'Missing or double figure');
       check(c.width/PX===(wide?1280:960),'Frame jumped');
       scales.push(poses[0].size);centres.push(poses[0].x);feet.push(poses[0].foot);
       check(scales.length<90,'Turn did not finish');
       next([],dt)
     }
     check(scales[0]===1&&Math.abs(scales.at(-1)-.955)<.001,'Depth of step');
     check(scales.every((s,i)=>!i||s<=scales[i-1]+1e-6),'Pulsing size during walk');
     check(Math.abs(centres.at(-1)-113)<1,'Missed the centre of the blue door');
     check(Math.abs(feet.at(-1)-590)<1,'Missed the painted sill');
     check(feet[0]-feet.at(-1)>38,'Boots stayed on the rug');
     check(drawn.join()==='waterside'&&poses.length===1,'Reveal');
     check(Math.abs(poses[0].size-scales.at(-1))<.01,'Inconsistent scale at cut');
     check(doorway.opening()>.8&&doorway.arriving(),'Door shut on quay');
     if(actor===2)check(flags.enamel.join()==='1,2,1,1'&&!livingCelia()&&bertaDawn(),'Dawn or clothes changed at door');
     const arrival=scrollYpx;
     check(hero.y-arrival<650,'Feet outside frame');
     for(let i=0;i<35;i++)next();
     check(Math.abs(scrollYpx-arrival)<1,'Camera flew to the landing');
     check(poses[0].size===1,'Back on street scale');
     // Pointer uses the same path. A second tap only shortens the turn.
     const hit=(x,y)=>{
       const r=c.getBoundingClientRect();
       c.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+(x-leftEdge())*r.width/frameWidth(),clientY:r.y+(y-scrollYpx)*r.height/H,button:0,pointerType:'touch'}))
     };
     hit(hero.x,hero.y-12);
     check(doorway.busy()&&place==='berta','Touch turn');
     next();hit(hero.x,hero.y);next();
     check(!doorway.busy()&&place==='berta'&&mode==='play','Tap consumed at the door');
     check(Math.abs(poses[0].x-113)<2&&Math.abs(poses[0].foot-590)<2,'Returned against the desk');
     check(doorway.opening()>.8,'Door still shut at landing');
     // A player can turn and go before the front view has settled.
     const first=poses[0];
     next([15]);
     check(poses[0].x-first.x<7&&Math.abs(poses[0].size-first.size)<.01,'Move cancelled depth in one frame');
     for(let i=0;i<50;i++)next();
     check(doorway.opening()===0,'Hinge did not close');
     resetTitle();next()
   }
   // Let both thresholds finish on their own. The release must start
   // behind the closed door and the first live pad signal must win.
   for(const wide of [true,false]){
     selected=0;wideView=wide;visitBertas();
     hero.x=115;hero.face=-1;next();next([3]);
     for(let i=0;i<84;i++)next();
     check(place==='waterside'&&!doorway.busy(),'Downstairs');
     next([3]);
     for(let i=0;i<199;i++){
       next();
       if(doorway.busy()||doorway.opening()>.08)check(bodyMemory.focus()<.05,'Zoom ahead of the latch')
     }
     check(bodyMemory.focus()>.9&&poses[0].sample===528,'Missed release or wrong sampling');
     next([0,15]);next();
     check(hero.vy<0&&!bodyMemory.action(),'Jump out of release');
     for(let i=0;i<35;i++)next();
     check(!bodyMemory.focus(),'Released lens');
     const j=arc.journey;j.met=true;j.leg=8;
     arrive('roofs',1035,1091);hero.ground=true;next();next([3]);next();
     check(tale.act==='packet','Y at sill');
     pad.axes[0]=-.94;
     for(let i=0;i<19;i++)next();
     pad.axes[0]=0;next();
     check(littlePacket.state().v< -50,'Left stick');
     next([1]);next();
     check(mode==='play'&&hero.ground&&!hero.dash,'B back from toy');
     resetTitle();next()
   }
   selected=0;
   // The near lens in Paz's kitchen is an optical zoom. Recapture
   // its camera, then apply exactly the same *relative* depth step.
   visitKitchen();hero.x=240;hero.face=-1;next();
   next([5]);for(let i=0;i<90;i++)update(STEP);
   next();
   const near=poses[0].size;
   check(near>2.5&&poses[0].sample===528,'Near lens sampling');
   next([3]);
   check(doorway.busy()&&place==='azul'&&poses[0].size===near,'Lens jumped on exit');
   for(let i=0;i<18;i++)next([],1000/30);
   check(Math.abs(poses[0].size/near-.955)<.002&&poses[0].sample===528,'Same perspective and sampling in close view');
   next([0]);
   check(!doorway.busy()&&place==='azul'&&hero.ground,'Skip does not jump');
   check(Math.abs(poses[0].x+leftEdge()-1176)<2,'Appeared beside the blue door at Paz’s')
 }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'threshold-')),file=path.join(tmp,'test.html');
 let b;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({viewport:{width:1360,height:900}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     localStorage.setItem('hwm.scale','2');
     window.pad={index:0,id:'Pad',mapping:'standard',connected:true,axes:[0,0,0,0],
       buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
   });
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await p.evaluate(()=>exercise());assert.deepEqual(errors,[]);
   console.log('PASS Held A through Quit, both heroes. Sills, dawn, mixed costume, door motion, near sampling and interrupted landing. No early destination paint, hidden ticks or camera sweep. Wide/Classic, pad and touch.')
 }finally{await b?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

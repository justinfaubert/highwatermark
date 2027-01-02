// Run with CHROME=/usr/bin/chromium node tests/kitchen.cjs [--web].
// A controller journey from the kitchen to the rooftops. Drive the real
// input reader and observe the world without teleporting the player.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 window.pad={index:1,id:'Gamepad',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
 navigator.getGamepads=()=>[window.pad];
 window.startLens=(wide)=>{flush();resetTitle();wideView=wide;selected=0;render()};
 window.drive=([k,n,goal])=>{
   const p=window.pad;
   p.axes[0]=k==='right'?1:k==='left'?-1:0;
   p.axes[1]=k==='down'?1:0;
   p.buttons.forEach((b,i)=>{b.pressed=k===i;b.value=+b.pressed});
   readPad();
   for(let i=0;i<n;i++){
     update(STEP);
     if(goal==='door'&&hero.x<139||goal==='basket'&&hero.x>575||goal==='pear'&&tale.act==='pear')break
   }
   const before=mode==='play'&&hero?snapshot():'';
   render();if(before&&snapshot()!==before)throw Error('Draw mutated the world');
   const j=arc?.journey,b=j?.berta;
   return {mode,room:place,x:hero?.x,act:tale.act,held:tale.got,heard:b?.heard,rap:b?.rap,
    pear:j?.pear,readable:before?!!decodeRun(before):null,controller,at:mode==='play'?interaction().active?.n:''}
 };
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kitchen-')),file=path.join(tmp,'game.html');
 let b;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({viewport:{width:1600,height:1000}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href,{timeout:90000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40,timeout:90000});
   const view=async (name)=>{
     if(!process.env.SHOTS)return;
     await p.locator('#game').screenshot({path:path.join(process.env.SHOTS,name+'.png')})
   };
   const move=async(k,n=1,goal)=>{
     const s=await p.evaluate(args=>drive(args),[k,n,goal]);
     if(errors.length)throw Error(errors.join('; '));
     if(process.env.TRACE)console.log(k,n,s.mode,s.room,s.act,s.x,s.at,s.pear);
     return s
   };
   const wait=n=>move(null,n),tap=async k=>{await move(k);return wait(1)};
   for(const wide of [true,false]){
     const shot=n=>view((wide?'wide-':'classic-')+n);
     await p.evaluate(w=>startLens(w),wide);await wait(1);
     await tap(2);await tap(12);await shot('visits');await tap(0);
     const start=await wait(160);assert.equal(start.act,'kitchen');assert(start.controller);await shot('sink');
     await tap(0);await wait(65);await shot('water');await wait(102);
     await move('right',wide?132:109);await wait(14);await tap(0);await wait(29);await tap(0);await wait(52);await tap(0);await wait(wide?7:59);await shot('door');
     await move('right',125);await shot('walk');await move('right',108);await wait(46);await shot('table');
     await tap(0);assert.equal((await wait(603)).act,'supper');await shot('paw');
     assert((await move('down',147)).held);const cat=await wait(191);assert.equal(cat.act,'through');await shot('cat');
     const face=await wait(302);assert.equal(face.act,'faces');await shot('father');
     const dish=await wait(356);assert.equal(dish.act,'liria');await shot('dish');
     const wake=await wait(526);assert.equal(wake.room,'berta');
     assert.deepEqual(wake.rap,[0,31,54]);assert.equal(wake.readable,true);await shot('home');
     assert.equal((await wait(440)).heard,3);
     await move('left',430,'door');const exit=await wait(16);assert.equal(exit.at,'Down to the water');await tap(3);await wait(69);
     await move('right',410,'basket');const basket=await wait(11);assert.equal(basket.at,'Up with the washing');
     await tap(3);const roof=await wait(940);assert.equal(roof.room,'roofs');await shot('roof');
     const meet=await move('right',130,'pear');assert.equal(meet.act,'pear');
     await wait(149);await shot('sisters');await wait(255);
     await move(wide?'left':'right',65);await shot('choose');await tap(0);await wait(40);await shot('reach');
     await wait(174);await shot('look');const run=await wait(235);
     assert.equal(run.mode,'play');assert.equal(run.pear,wide?'stem':'tip');assert(run.readable);
     console.log('PASS',wide?'wide':'classic',run.pear,'kitchen / knock rhythm / cat / washing / sisters')
   }
 }finally{if(b)await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

// CHROME=/usr/bin/chromium node tests/visits.cjs --web
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function pilot(){
 window.tick=(buttons=[],axes=[0,0,0,0])=>{
   window.pad.axes=axes;
   pad.buttons.forEach((b,i)=>{b.value=+(b.pressed=buttons.includes(i))});
   readPad();update(STEP);render();
   const {open,page,row}=visitMenu;
   return {mode,open,page,row,route,selected,place,width:c.width}
 };
 window.title=()=>{resetTitle();return tick()};
 window.staleGuard=()=>{controller=true;press.add('brace');return tick()};
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'visits-')),file=path.join(tmp,'game.html');
 let b;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({viewport:{width:1300,height:810},hasTouch:true}),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.addInitScript(()=>{
     window.requestAnimationFrame=()=>1;
     window.pad={index:1,id:'Gamepad',mapping:'standard',connected:true,axes:[0,0,0,0],
       buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]})
   });
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const tick=(...args)=>p.evaluate(args=>tick(...args),args);
   const key=async code=>{await p.keyboard.press(code);return tick()};
   const pad=async i=>{const s=await tick([i]);await tick();return s};
   const title=()=>p.evaluate(()=>title());
   const click=async(x,y,touch=false)=>{
     const {width}=await tick(),r=await p.locator('#game').boundingBox();
     const u=r.x+(x+(width-960)/2)*r.width/width,v=r.y+y*r.height/720;
     if(touch)await p.touchscreen.tap(u,v);else await p.mouse.click(u,v);
     return tick()
   };
   const saves=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('miramar.register.')));
   await tick();
   for(const i of [3,4,5,6,7,11,12,13]){const s=await pad(i);assert.equal(s.mode,'title');assert.equal(s.route,4)}
   // B on the main title asks before leaving the game; B again stays.
   assert.equal((await pad(1)).mode,'ask');assert.equal((await pad(1)).mode,'title');
   // A stale R3 edge from holding guard through a return to the title
   // must never be treated as the keyboard's hidden Fort shortcut.
   assert.equal((await p.evaluate(()=>staleGuard())).mode,'title');
   assert.equal((await tick([],[0,0,.8,1])).mode,'title');
   assert.equal((await pad(2)).open,true);
   for(const axes of [[0,1,0,1],[0,-1,1,1],[1,0,0,1],[0,0,0,1]]){
     const s=await tick([],axes);assert.equal(s.mode,'title');assert.ok(s.open);assert.equal(s.route,4);
   }
   assert.equal((await pad(1)).open,false);
   await pad(2);assert.equal((await pad(0)).place,'lowChoir');
   await title();await key('ArrowRight');
   const places=['lowChoir','arsenal','assay','supper','heights','loftway','loftway','fulling'];
   for(const [i,place] of places.entries()){
     assert.equal((await key('v')).open,true);
     for(let n=0;n<i;n++)await key('ArrowDown');
     const dest=await key('Enter');assert.equal(dest.place,place);assert.equal(dest.selected,1);
     assert.equal(dest.mode,i===6?'pause':'play');assert.equal((await title()).route,4)
   }
   for(const touch of [false,true]){
     await key('b');assert.equal((await click(227,636,touch)).open,true);
     assert.equal((await click(689,139,touch)).page,1);
     for(let i=0;i<4;i++){
       const state=await click(210,189+50*i,touch);
       assert.equal(state.route,i);assert.equal(state.mode,'title');assert.equal(state.open,false);
       assert.equal((await click(233,635,touch)).page,1)
     }
     assert.equal((await click(170,603,touch)).open,false);
     assert.equal((await tick()).route,4)
   }
   for(const [n,place] of [[1,'liria'],[2,'saltPans']]){
     await pad(2);await pad(15);
     for(let i=0;i<n;i++)await pad(12);
     const state=await pad(0);
     assert.equal(state.place,place);assert.equal(state.route,0);await title()
   }
   await key('v');await key('ArrowRight');assert.equal((await key('Escape')).open,false);
   assert.equal((await key('Enter')).place,'wood');
   assert.deepEqual(await saves(),[]);assert.deepEqual(errors,[]);
   console.log('PASS Visits, no stick launches, all places, route covers, back, mouse/touch in both views, First Light reset and no save writes')
 }finally{await b?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

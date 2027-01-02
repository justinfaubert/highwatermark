// node tests/wardrobe.cjs [--web]   A temporary test page exposes no API in a release.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function tryGear(actor){
 const check=(yes,msg)=>{if(!yes)throw Error([which,mode,place,msg].join(' / '))};
 const key=code=>{
  window.dispatchEvent(new KeyboardEvent('keydown',{code}));update(STEP);
  window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 };
 function tap(x,y){
   render();const r=c.getBoundingClientRect();
   c.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',
    clientX:r.left+(x+uiOrigin())*r.width/c.width,clientY:r.top+y*r.height/H}))
 }
 function pad(button){
  const p={axes:[0,0,0,0],buttons:Array.from({length:16},(_,i)=>({pressed:i===button}))};
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[p]});
  readPad();update(STEP);p.buttons[button].pressed=false;readPad();
  delete navigator.getGamepads
 }
 resetTitle();route=4;start(actor);
 const frozen=snapshot();key('KeyI');render();
 check(mode==='wardrobe'&&wardrobeItems(0)[0].id==='blade','open first weapon');
 key('KeyE');check(fitting.turn,'private inscription');
 key('ArrowRight');check(fitting.page===1,'pockets');
 key('KeyI');check(mode==='play'&&snapshot()===frozen,'no time, movement, loot or save changes');
 flags.saber=true;
 check(decodeRun(snapshot())&&worn('saber'),'old save defaults');
 key('Escape');tap(120,661);check(mode==='wardrobe','open by touch from pause');
 tap(534,230);tap(774,652);check(flags.saber&&!worn('saber'),'stow sunsteel');
 const data=decodeRun(snapshot());
 check(data?.flags.stowed?.[0]==='saber','stowed survives save decoding');
 for(const bag of [['boots'],['saber','saber'],['round'],'saber']){
   data.flags.stowed=bag;check(!decodeRun(JSON.stringify(data)),'invalid bag')
 }
 tap(210,655);check(mode==='pause','return to map');
 pad(5);pad(13);pad(13);pad(2);check(fitting.turn,'inspect by gamepad');
 pad(0);check(worn('saber')&&!flags.stowed,'fit by gamepad');
 pad(1);check(mode==='pause','gamepad return to map');pad(9);check(mode==='play','resume');
 for(const key in wardrobeWear)flags[key]=true;
 Object.assign(flags,{boots:true,spurs:true,mantle:true,bell:true,passage:true,split:true,returns:2});
 arc.wing=spawnLetter();arc.stamp=T+1;
 const volley=()=>{shots=[];fireRound(hero,true,[1,0]);return shots.length};
 arc.north=true;
 check(volley()===3,'split and familiar stack');
 key('KeyI');
 for(const item of wardrobeItems(0)){
   render();key('KeyE');key('ArrowDown')
 }
 check(Object.keys(wardrobeWear).every(k=>flags[k]&&!worn(k)),'every clasp opens, ownership retained');
 check(!arc.wing&&!arc.stamp&&volley()===2,'split remains without familiar');
 arc.north=false;check(volley()===1,'unassisted volley');
 check(flags.boots&&flags.mantle&&flags.spurs&&flags.bell,'movement cannot be stowed');
 for(const item of wardrobeItems(0)){key('KeyE');key('ArrowDown')}
 check(!flags.stowed&&arc.wing&&volley()===2,'fittings restored');
 const journey=arc.journey;
 journey.reef=true;
 journey.sailBag={wax:2,wire:1,thread:3,moths:0,rims:0};
 const stocked=snapshot();
 for(const wide of [false,true]){
   wideView=wide;wardrobeSelect(0,0);render();
   const r=907+uiOrigin(),l=399-Math.round(uiOrigin()*.15),last=wardrobeItems(0).length-1;
   tap(r-145,395);check(fitting.slot[0]===5,'page down by touch');
   tap(l+145,395);check(!fitting.slot[0],'page back by touch');
   for(let pos=0;pos<last;pos+=5)tap(r-145,395);
   check(fitting.slot[0]===last,'reach the last row');
   const atlas=actor?art.kitSilvioAir:art.kitCeliaAir,old=g.drawImage,cells=new Set();
   g.drawImage=function(img,...a){
     if(img===atlas)cells.add(a.slice(0,2).join());
     return old.call(this,img,...a)
   };
   try{
     tap((l+r)/2,651);check(fitting.turn,'inspect by touch');
     render();clock+=.47;render();clock+=.47;render();
     check(cells.size>=2,'inspect the sail in flight')
   }finally{g.drawImage=old}
   tap(r-45,211);check(fitting.slot[0]===0&&fitting.turn,'wrap in detail view');
   tap((l+r)/2,651);check(!fitting.turn,'back to bag by touch')
 }
 check(wardrobeItems(0).some(row=>row.id==='sail'),'sail in gear');
 for(const supply of sailTrade.materials){
   const item=wardrobeItems(1).find(row=>row.id===supply.id);
   check(item?.name.endsWith('x '+journey.sailBag[supply.id])&&item.effect.includes(supply.price+' G'),'show quantity and price '+supply.id)
 }
 for(const page of [0,1]){
   wardrobeSelect(page,0);wardrobeInspect();
   for(const item of wardrobeItems(page)){
     check(fitting.turn,'browse in close-up');render();wardrobeStep(1)
   }
 }
 check(snapshot()===stocked,'inspection spent or consumed goods');
 resetTitle();route=1;start(actor);nextLine(true);
 enemy('pike',327,553);damageFoe(list.at(-1),100,false,'saber');
 enemy('pike',327,553);damageFoe(list.at(-1),100,false,'shot');
 check(flags.shotKills===1&&flags.bladeKills===1,'weapon history');
 return which
}
(async()=>{
 const web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-')),file=path.join(tmp,'wardrobe.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.tryGear='+tryGear.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.tryGear(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'gear, pack, keyboard, touch, pad, save checks, familiar and weapon history')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

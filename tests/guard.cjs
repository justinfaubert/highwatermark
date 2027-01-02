// node tests/guard.cjs [--web]   A temporary test page exposes no API in a release.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function guardTest(actor){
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
 function tick(n=1){while(n-->0)update(STEP)}
 function keyState(code,down){
   window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 }
 function mouse(buttons,dx=301,dy=0){
   const r=c.getBoundingClientRect(),down=buttons&~sight.buttons;
   const kind=!buttons?'pointerup':sight.buttons?'pointermove':'pointerdown';
   c.dispatchEvent(new PointerEvent(kind,{pointerType:'mouse',buttons,button:down&2?2:0,
     clientX:r.left+(hero.x+dx-leftEdge())*r.width/c.width,
     clientY:r.top+(hero.y-hero.h*.77+dy-scrollYpx)*r.height/H}))
 }
 function stage(){
   flush();resetTitle();route=0;start(actor);arrive('viaduct',500,583);
   hero.inv=0;freeze=0;const first=list[0];list=[];tick();render();
   return first
 }
 function front(kind,side=1){
   const x=hero.x+side*27,y=hero.y-76;
   shots.push({x,y,kind,vx:-side*387,vy:0,life:1,friend:false});
   tick()
 }
 const e=stage();
 const legacy=decodeRun(snapshot());check(!legacy.flags.weapon,'legacy save defaults');
 // One grip: sabre and pistol together. An old save that names a single
 // weapon still opens, and changes nothing.
 check(weaponMode()==='pair','both hands');
 flags.weapon='gun';check(weaponMode()==='pair'&&decodeRun(snapshot())?.flags.weapon==='gun','old grip has no effect');
 flags.weapon='invalid';check(!decodeRun(snapshot()),'validate gear');delete flags.weapon;
 key('Digit2');check(!flags.weapon&&weaponMode()==='pair','no grip to change');
 keyState('KeyG',true);tick(20);
 check(heroPose(hero).state==='guard'&&!hero.swing&&!shots.length,'brace on G');
 const hp=hero.hp;
 render();list=[e];e.face=-1;e.x=hero.x+128;e.vx=-706;e.volley=false;e.lineHeight=1;
 setPhase(e,'rush',.2);tick();
 check(hero.hp===hp&&hero.strain===1&&hero.vx<0&&!hero.inv&&e.phase==='rest','impact stopped at the blade');
 check(e.hp===e.max&&!hero.counter&&!e.openUntil,'no riposte for passive block');
 render();list=[];tick(13);front('dart');
 check(hero.strain===2&&hero.hp===hp&&!shots.length,'brass notch, no reflected shot');
 check(decodeRun(snapshot())?.hero.strain===2,'strain survives register');
 tick(10);front('harpoon');
 check(!guarding(hero)&&hero.hp===hp&&hero.strain===3,'third strain breaks');
 tick(135);check(!guarding(hero),'holding a broken guard cannot re-arm it');
 front('dart');check(hero.hp===hp-1,'follow-up finds broken guard');
 keyState('KeyG',false);tick(219);check(!hero.strain,'recover after lowering the blade');
 stage();keyState('KeyG',true);tick(14);
 keyState('KeyA',true);tick(24);
 check(hero.vx<0&&hero.vx> -160&&hero.face===1,'controlled backstep');
 keyState('KeyA',false);mouse(2);tick(2);
 check(hero.attack>0&&!guarding(hero)&&!shots.length,'cut out of guard');
 mouse(0);tick(46);check(guarding(hero),'back to guard');keyState('KeyG',false);
 for(const [kind,side,learned] of [['dart',-1,false],['spine',1,false],['crescent',1,false],['crescent',1,true]]){
   stage();flags.passage=learned;keyState('KeyG',true);tick(20);
   const hp=hero.hp;front(kind,side);
   check(hero.hp===hp-Number(!learned),'rear, iron and lunar rules '+kind)
 }
 stage();keyState('KeyG',true);tick(2);front('dart');
 check(hero.hp<hero.max,'a late block gets hit during the raise');
 stage();keyState('KeyG',true);tick(16);
 damagePlayer(hero.x+61,2,{type:'salt',captain:true,x:hero.x+61,lineHeight:-1});
 check(hero.strain===2&&hero.blockLine===-1&&hero.hp===hero.max,'captain takes two notches');
 stage();keyState('KeyG',true);tick(16);const before=hero.hp;
 damagePlayer(hero.x+51,2,{type:'regent',x:hero.x+51});
 check(hero.hp===before-2,'a god rushes through guard');
 // Triggers and sticks on the pad: LT guards, the right stick draws and aims
 // out of that guard, RT fires along it, X cuts.
 stage();
 const device={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
 function holdPad(buttons,n=1){
   device.buttons.forEach((v,i)=>v.pressed=buttons.includes(i));
   while(n-->0){readPad();tick()}
 }
 holdPad([6],20);check(guarding(hero),'LT guards');
 device.axes=[0,0,-.7,-.7];holdPad([6],10);
 check(!guarding(hero)&&heroPose(hero).state==='aim','the stick draws the pistol out of the guard');
 holdPad([6,7]);holdPad([6],30);
 check(shots.some(b=>b.mine&&b.vx< -300&&b.vy< -300),'RT fires along the stick with LT held');
 device.axes=[0,0,0,0];shots=[];holdPad([6],70);
 check(guarding(hero),'the blade comes back up');
 holdPad([6,2]);check(hero.swing===1&&hero.attack>0&&!shots.length,'X cuts out of the guard');
 holdPad([],60);holdPad([10]);holdPad([11]);holdPad([]);
 check(weaponMode()==='pair','stick clicks change nothing');
 holdPad([]);delete navigator.getGamepads;
 const w=stage(),rear={...w,x:w.x+640},far={...w,x:w.x+1230};
 list=[w,rear,far];
 check(w.type==='warden','first shield on the Viaduct');
 returnFire(rear,.57);
 damageFoe(w,2,true,'parry');
 check(w.pressUntil>T&&rear.loadIron&&!far.loadIron,'return travels one rank');
 wardenShot(rear);
 check(shots.length===1&&canTurn(shots[0]),'committed windup preserved');
 shots=[];returnFire(rear,.57);
 check(rear.iron,'loaded before tell');
 wardenShot(rear);
 check(shots.length===1&&!canTurn(shots[0])&&shots[0].kind==='spine'&&
       Math.abs(Math.atan2(shots[0].vy,shots[0].vx)-rear.aim)<1e-6,'iron matches tell');
 returnFire(rear,.57);
 check(!rear.iron,'one iron volley');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'guard-')),file=path.join(tmp,'guard.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.guardTest='+guardTest.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.guardTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'gear, grip changes, guard, attack rules, hip fire, sights and charged shots')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

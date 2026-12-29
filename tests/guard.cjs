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
 key('KeyI');key('KeyZ');check(weaponMode()==='blade','draw saber');
 key('ArrowDown');tap(781,652);check(weaponMode()==='gun','touch draw pistol');
 pad(4);check(weaponMode()==='pair','pair from gear');
 key('KeyI');pad(10);check(weaponMode()==='blade','cycle from pad');
 key('Digit2');
 const saved=decodeRun(snapshot());
 check(saved?.flags.weapon==='gun','selected pistol in register');
 saved.flags.weapon='invalid';check(!decodeRun(JSON.stringify(saved)),'validate gear');
 key('Digit3');check(!flags.weapon,'restore classic pairing');
 key('Digit1');mouse(2);tick(20);
 check(heroPose(hero).state==='guard'&&!hero.swing&&!shots.length,'brace on RMB');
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
 mouse(0);tick(219);check(!hero.strain,'recover after lowering the blade');
 pad(11);check(hero.guard>0,'right-stick click raises guard');
 stage();keyState('Digit1',true);mouse(1);mouse(0);tick();keyState('Digit1',false);
 check(hero.attack>0&&!shots.length,'a same-tick quick draw cuts without shooting');
 stage();key('Digit1');mouse(2);tick(14);
 keyState('KeyA',true);tick(24);
 check(hero.vx<0&&hero.vx> -160&&hero.face===1,'controlled backstep');
 keyState('KeyA',false);mouse(3);tick(2);
 check(hero.attack>0&&!guarding(hero)&&!shots.length,'left cut out of guard');
 mouse(2);tick(46);check(guarding(hero),'back to guard');mouse(0);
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
 stage();key('Digit2');mouse(1,310,-201);tick(1);render();
 check(hero.hip&&!hero.charging&&shots.length===1&&Math.abs(shots[0].vy)<1,'unassisted hip fires level');
 check(Math.abs(shots[0].y-hero.y+hero.h*.59)<1,'actual lowered barrel');
 tick(98);mouse(0);tick(2);
 check(!shots.some(b=>b.heavy),'hip shot cannot charge');
 stage();key('Digit2');mouse(2,310,-201);tick(8);render();
 check(heroPose(hero).state==='aim'&&!shots.length&&!hero.swing,'right click sights');
 mouse(3,310,-201);tick();
 check(!hero.hip&&shots.length===1&&shots[0].vy< -500,'aim up independently');
 tick(83);mouse(2,-310,11);tick();
 check(shots.some(b=>b.heavy&&b.vx< -1000),'charged piercing reversal');
 mouse(0);tick(53);
 mouse(2);mouse(3);tick(85);key('Digit1');mouse(0);tick(4);
 check(!hero.charging&&!shots.some(b=>b.heavy)&&!hero.swing,'swap cancels crossed inputs');
 key('KeyX');check(hero.swing===1,'direct keyboard cut');tick(48);
 key('KeyZ');tick(8);check(shots.some(b=>b.mine),'direct keyboard shot');
 // Simulate physical trigger changes in sequence, including a squeeze
 // that crosses the selection boundary with no release in between.
 stage();key('Digit1');
 const device={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
 function holdPad(buttons,n=1){
   device.buttons.forEach((v,i)=>v.pressed=buttons.includes(i));
   while(n-->0){readPad();tick()}
 }
 holdPad([6],15);check(guarding(hero),'LT guards with saber');
 holdPad([6,7]);check(hero.swing===1&&!shots.length,'RT cuts');
 holdPad([],55);holdPad([10]);holdPad([]);
 check(weaponMode()==='gun','L3 cycles');
 holdPad([7]);check(hero.hip&&shots.length===1&&!hero.charging,'RT hip shot');
 holdPad([],40);device.axes=[0,0,-.7,-.7];holdPad([6],10);
 check(heroPose(hero).state==='aim','LT sights pistol');
 holdPad([6,7]);check(!hero.hip&&shots.some(b=>b.vx< -500&&b.vy< -500),'RT shoots along stick');
 holdPad([6,7,10]);holdPad([6,7],30);
 check(weaponMode()==='pair'&&!hero.charging&&hero.swing===1,'no trigger leak across grip');
 holdPad([]);delete navigator.getGamepads;
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'guard-')),file=path.join(tmp,'guard.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.guardTest='+guardTest.toString()+';\nboot();'));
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

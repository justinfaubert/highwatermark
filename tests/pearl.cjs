// node tests/pearl.cjs [--web]   A temporary test page exposes no API in a release.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function tryPearl(actor){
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
 resetTitle();route=4;selected=actor;visitYard();
 check(mode==='play'&&place==='arsenal','pier');
 const first=snapshot();
 key('KeyI');key('ArrowLeft');render();
 check(fitting.page===2&&!flags.enamel,'legacy defaults');
 check(livingCelia()===!actor&&!wornMantle(),'painted pearl on Celia only');
 if(!actor){
   // Check the live painter, not a second copy of the pose from the field.
   const still=westPier.glass,stroke=pierPool.glass;
   let pixels,swimming;
   westPier.glass=m=>{
     const result=still(m),c=result.master;
     const alpha=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     pixels=0;for(let i=3;i<alpha.length;i+=4)if(alpha[i]>127)pixels++;
     return result
   };
   pierPool.glass=t=>swimming=stroke(t);
   try{
     render();const bare=pixels;
     key('ArrowUp');key('KeyE');render();
     check(wornMantle()&&bare>0&&pixels>bare*1.1,'fasten Cormorant in the mirror');
     const raw=snapshot(),data=decodeRun(raw);
     check(data?.flags.cormorant===true&&data.flags.mantle===JSON.parse(first).flags.mantle,'distinct from the White mantle');
     for(const bad of [false,null,1,'yes',{}]){
       data.flags.cormorant=bad;check(!decodeRun(JSON.stringify(data)),'invalid Cormorant')
     }
     for(const angle of [1,3,2,0]){
       key('KeyX');clock+=.21;render();clock+=.35;pixels=0;render();
       check(fitting.angle===angle&&pixels>0,'painted view '+angle)
     }
     for(let i=0;i<3;i++){key('KeyZ');render()}
     check(swimming?.width>0&&snapshot()===raw,'painted swim paused');
     key('KeyZ');pad(0);check(snapshot()===first,'stow with gamepad');
     tap(727,364);check(wornMantle(),'fasten by touch');
     key('ArrowDown');pad(0);
     check(!livingCelia()&&!wornMantle()&&flags.cormorant,'pin stays on pearl');
     tap(727,364);check(flags.enamel.join()==='1,1,1,1','preview before replacing a set');
     tap(654,426);check(livingCelia()&&wornMantle()&&!flags.enamel,'fit with pearl');
     key('KeyI');resetTitle();resumeSnapshot(decodeRun(raw));resume();
     check(livingCelia()&&wornMantle(),'resume wearing Cormorant');
     key('KeyI');key('ArrowLeft');tap(727,364);key('ArrowDown');
     check(!wornMantle()&&!fitting.slot[2],'remove and wrap to full suit')
   }finally{westPier.glass=still;pierPool.glass=stroke}
 }else{
   const state=decodeRun(first);state.flags.cormorant=true;
   check(!decodeRun(JSON.stringify(state)),'no pearl fitting on Silvio')
 }
 key('KeyZ');render();check(fitting.study===1,'walk');
 pad(4);render();check(fitting.study===2,'run');
 tap(646,649);render();check(fitting.study===3,'swim');
 key('KeyX');render();check(fitting.face===-1,'left stroke');
 key('KeyX');key('KeyZ');render();check(!fitting.study&&snapshot()===first,'pause preview never advances world');
 key('KeyX');check(fitting.angle===1,'face front');
 if(actor){
   pad(0);check(flags.coast===1,'West Pier');
   key('KeyZ');render();key('KeyZ');render();key('KeyZ');render();
   tap(734,324);check(flags.coast===2,'evening dress');
   key('KeyZ');key('KeyX');render();
   key('KeyI');const s=snapshot();
   const data=decodeRun(s);check(data?.flags.coast===2,'coast register');
   for(const id of [-1,'1',3,1.1,{}]){
     data.flags.coast=id;check(!decodeRun(JSON.stringify(data)),'invalid coat')
   }
   resetTitle();resumeSnapshot(decodeRun(s));resume();
   check(flags.coast===2,'saved evening dress');render();
   key('KeyI');key('ArrowLeft');pad(0);render();
   check(!flags.coast,'back in uniform');return which
 }
 pad(0);check(flags.enamel?.join()==='1,1,1,1','whole suit');
 tap(796,245);tap(824,409);check(!livingCelia()&&flags.enamel.join()==='1,2,1,1','swap just the arms');
 pad(2);check(fitting.angle===3,'other side');tap(217,242);check(fitting.angle===2,'back');
 key('KeyI');const saved=snapshot();
 const data=decodeRun(saved);
 check(data?.flags.enamel?.join()==='1,2,1,1','new file');
 for(const enamel of [[0,0,0],[1,2,0,1,1],[1,1,0,-1],[1,0,0,6],[0,0,0,.1],'2201']){
   data.flags.enamel=enamel;check(!decodeRun(JSON.stringify(data)),'invalid kit '+enamel)
 }
 resetTitle();resumeSnapshot(decodeRun(saved));resume();
 check(pearlKit().join()==='1,2,1,1','reload');
 const orig=pearlPin,seen=new Set(),used=new Set();
 pearlPin=(name,...a)=>{used.add(name);return orig(name,...a)};
 try{
   for(let n=0;n<6**4;n++){
     const [plate,arms,legs,belt]=flags.enamel=Array.from({length:4},(_,k)=>Math.floor(n/6**k)%6);
     used.clear();driveFigure(hero);
     for(const id of ['shell'+plate+0,arms===3?'bracelet':'cuff'+arms,legs===3?'sandal':'toe'+legs,legs===3?'calf':'boot'+legs,'silk'+belt])
       check(used.has(id),'missing '+id+' for '+n);
     seen.add([...used].join())
   }
   check(seen.size===6**4,'distinct sets of parts')
 }finally{pearlPin=orig}
 key('KeyI');key('ArrowLeft');key('Backquote');render();
 check(!fitting.page&&oldExposures,'leave mirror in study mode');
 key('Backquote');key('ArrowLeft');tap(486,410);
 check(!flags.enamel,'return to pearl');
 key('KeyI');check(mode==='play','exit');

 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wardrobe-')),file=path.join(tmp,'wardrobe.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.tryPearl='+tryPearl.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.tryPearl(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'armour and register checks')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

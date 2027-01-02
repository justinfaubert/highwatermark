// node tests/watch-rope.cjs [--web]. Physical contacts at the two ends of
// the street, save boundaries, misses and interruptions on both routes.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function trials(i){
 const check=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify([T,hero.x,hero.y,mode,j.turn,j.misses,j.beat]))};
 const tick=n=>{for(let i=0;i<n;i++)update(STEP)};
 const until=(fn,n,msg)=>{while(n--&&!fn())tick(1);check(fn(),msg)};
 const down=key=>{keys.add(key);press.add(key);tick(1)};
 const up=key=>{keys.delete(key);tick(1)};
 const draw=()=>{const s=snapshot();render();check(s===snapshot(),'paint mutates save')};
 route=4;selected=i;start(i);let j=arc.journey;
 j.met=true;j.leg=ringerPath.length-1;
 arrive('roofs',1416,1078,1);hero.ground=true;
 tick(70);check(hero.ground&&hero.y===truckFloor[2]&&hero.y<1078,'cage picks up passenger');draw();
 check(decodeRun(snapshot()),'save the hoist halfway up');
 tick(110);check(hero.ground&&hero.y===893,'top of the rise');
 down('jump');tick(63);up('jump');tick(74);
 check(hero.ground&&hero.y===708,'one jump from the cage');
 tick(210);check(truckFloor[2]===1078,'empty cage returns');
 arrive('roofs',2480,490,1);hero.ground=true;tick(6);
 down('use');up('use');check(mode==='talk','take the rope');nextLine(true);
 tick(12);down('left');tick(9);up('left');tick(32);
 check(hero.x<2500,'turn away during approach');
 // Reacquire, then exercise the same swing with actual action edges.
 const swing=(phase,wait=345)=>until(()=>j.turn>=phase&&j.turn<phase+.01,wait,'swing to '+phase);
 const change=(on,source='keys')=>{
   if(source==='touch'){
     c.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{pointerId:31,pointerType:'touch',button:0}));
   }else if(source==='pad'){
     if(on){pads.add('use');press.add('use')}else pads.delete('use')
   }else{(on?down:up)('use');return}
   tick(1)
 };
 down('use');up('use');swing(.19);draw();
 // Short taps on the flash and mashing can't win.
 swing(.49);down('use');up('use');
 for(let k=0;k<124;k++){down('use');up('use')}
 check(!j.beat&&j.misses>=2,'no shortcut by tapping');
 swing(.17);down('use');tick(498);up('use');draw();
 check(!j.beat&&!j.rung,'no automatic catch after holding for two swings');
 swing(.2);down('use');swing(.4);up('use');check(!j.beat,'early release');
 swing(.2);down('use');swing(.59);up('use');check(!j.beat,'late release');
 const source=i?'touch':'keys';
 swing(.19);change(true,source);swing(.39);draw();
 swing(.48);draw();change(false,source);draw();
 check(j.beat===1&&!j.rung,'first stroke on release');
 const saved=decodeRun(snapshot());
 check(saved&&saved.arc.journey.beat===1,'save first stroke');
 tick(15);draw();tick(32);draw();
 swing(.23);down('use');swing(.56);up('use');
 check(j.beat===1&&!j.rung,'quicker return swing');
 // A reload can keep the first bell, but it cannot pull the second for us.
 swing(.21);down('use');swing(.47);
 const mid=decodeRun(snapshot());check(mid,'load a live grip');
 resumeSnapshot(mid);resume();j=arc.journey;tick(33);draw();
 check(j.beat===1&&!j.rung,'restoring a held input did not strike');
 down('use');up('use');swing(.21);change(true,'pad');swing(.51);draw();change(false,'pad');
 check(j.beat===2&&j.rung&&flags.spurs,'both strokes');
 tick(15);draw();tick(147);draw();tick(120);
 check(mode==='talk'&&j.after,'Birdy counted the lamps')
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rope-')),file=path.join(tmp,'play.html');
 let browser;
 try{
   writeGame(file,'window.trials='+trials.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   for(const i of [0,1])await page.evaluate(i=>window.trials(i),i);
   if(errors.length)throw Error(errors.join('\n'));
   console.log('PASS Watch rope, two holds and releases, both heroes, keys, touch and pad, mistiming, no tap or hold shortcuts, interrupted approach, loaded hoist and empty return.')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

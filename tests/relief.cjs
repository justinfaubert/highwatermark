// node tests/relief.cjs [--web]. Movement in town uses keyboard events and
// fixed ticks. Only the temporary copy stages late-game progress and foes.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'relief-'));
const pagePath=path.join(tmp,'town.html'),web=process.argv.includes('--web');
const test=()=>{
 const q=window.q;
 const check=(v,label)=>{if(!v)throw Error(label+'  '+q('[mode,place,hero?.x,hero?.y,interaction().active?.tag,lines?.[0]?.[0]]'))};
 const tick=(n=1)=>q('for(let i=0;i<'+n+';i++)update(STEP);render()');
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 const press=(code='KeyE',n=2)=>{key(code,true);tick(n);key(code,false)};
 const at=(room,mode='play')=>check(q('place')===room&&q('mode')===mode,'Expected '+room+' / '+mode);
 const skip=()=>{check(q('mode')==='talk','Dialogue');press('Escape')};
 function walk(x){
  const delta=x-q('hero.x'),speed=q('which')==='celia'?370:384;
  if(Math.abs(delta)>2)press(delta<0?'KeyA':'KeyD',Math.round(120*Math.abs(delta)/speed));
  tick(33);
  check(Math.abs(q('hero.x')-x)<9,'Walk to '+x)
 }
 function use(tag){check(q('interaction().active?.tag')===tag,'Interact with '+tag);press()}
 const choose=(i=0)=>{check(q('mode')==='choice','Options');while(i-->0)press('ArrowDown');press()};
 function saveLoad(){
   press('Escape');press('KeyR');check(q('register.status').startsWith('Saved'),'Save');
   const before=q('JSON.stringify([arc,hero,place,coins,flags])');
   q('resetTitle()');tick();
   // The old town and fort share the Long Arcade register.
   for(const k of ['KeyV','ArrowRight','Enter','KeyR'])press(k);
   check(q('mode')==='pause'&&before===q('JSON.stringify([arc,hero,place,coins,flags])'),'Restore exact state');
   press('Escape')
 }
 tick();
 const verify=(s,label)=>check(q(s),label);
 // Both stories can get Lio out, with no debug placement or forced menu state.
 for(let i=0;i<2;i++){
   q('resetTitle()');if(i)press('KeyD');
   press('KeyT');walk(960);use('ferry');walk(338);use('alma');skip();use('alma');choose();skip();
   verify('flags.redTin==="carry"&&coins===20','Alma entrusted tin');
   walk(889);use('return');walk(1158);use('fortPier');at('saltPans');
   key('KeyD',true);press('Space',68);key('KeyD',false);tick(60);
   use('winch');tick(48);verify('flags.redTin==="line"','Tin in motion');saveLoad();
   tick(265);verify('flags.redTin==="table"','Tin at blue crate');
   key('KeyS',true);tick(1500);
   verify('yard().duty.leg===2&&yard().duty.served','Two sentries speak');
   saveLoad();key('KeyS',true);tick(580);key('KeyS',false);
   verify('flags.redTin==="home"&&list[0].home&&list[2].covering&&garrison()===9&&!arc.fort.spotted&&!anyAlarm()','Peaceful relief');
   // The fort's west gate opens on the Breakwater; its wall walks back to the Quay.
   press('KeyA',112);at('breakwater');
   key('KeyA',true);for(let n=0;n<20&&q('place')!=='liria';n++)tick(60);key('KeyA',false);
   at('liria');tick(24);walk(600);use('baker');skip();saveLoad();
   verify('flags.bakeryKey&&arc.fort.saltPans.out[0].home','Baker key retained');
   walk(1158);use('fortPier');choose(1);at('weighHouse');
   verify('hero.y===221','Stair over the scales');use('cord');verify('yard().cut','Cut the line');
   // Finish the remaining roster in a staged fixture. Check the full payroll.
   q('for(const e of list)standDown(e,true);arrive("saltPans",53,610)');
   verify('list[0].home&&list[2].covering','Return preserves relief');
   q('for(const e of list)if(!e.dead)standDown(e,true);arrive("weighHouse",1790,610)');
   use('charter');choose(i);skip();verify('arc.fort.quiet===9&&arc.fort.bounty===350','Pay for nine holds plus one release');
 }
 const start=()=>{q('resetTitle()');press('KeyG');at('saltPans');press('KeyA',26);tick(6)};
 start();tick(1900);
 verify('yard().duty.leg===2&&!arc.fort.spotted','Normal conversation');
 const pair=q('list.map(e=>[e.x,e.phase,e.face])');
 const when=q('yard().duty.time');
 q('arrive("liria",1158,584)');tick(1380);saveLoad();
 q('arrive("saltPans",53,610)');
 check(JSON.stringify(pair)===q('JSON.stringify(list.map(e=>[e.x,e.phase,e.face]))')&&when===q('yard().duty.time'),'Continuous roster between rooms');
 tick(880);verify('list[0].beat===2&&list[2].beat===0&&list[2].a===397','Exchange posts');
 tick(4000);verify('yard().duty.round===2&&list[0].beat===0&&list[2].beat===2','Repeat change');
 start();
 q('list[0].x=295;standDown(list[0],true)');tick(1950);
 verify('yard().duty.missing===0&&list[2].checking&&!list[2].seenBodies[0]','Last beat search respects cover');
 start();tick(1870);q('soundAt(537,610,313,"shot")');tick(3);
 verify('!yard().duty.leg&&!list[0].relief&&!list[2].relief','Noise interrupts handoff');
 start();q('flags.redTin="carry";sendTin(true)');tick(2400);
 verify('flags.redTin==="home"&&garrison()===9','Direct delivery');
 press('Escape');press('KeyA');press('KeyA');press();choose();tick();
 verify('list[0].home&&garrison()===9&&list[2].covering','Fresh watch preserves departure');

};
(async()=>{
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(pagePath,src.replace('\nboot();','\nwindow.q=o=>eval(o);boot();'));
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(pagePath).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   await page.evaluate(test);
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS both heroes, changing watch, persistence, missed patrol, red tin, stair, payroll and reset')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

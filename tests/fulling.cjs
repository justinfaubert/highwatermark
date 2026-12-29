// node tests/fulling.cjs [--web]. Stage the return of the apron, then use
// ordinary keys through the room, a page reload and the rehearsal shortcut.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function visitFulling(actor,saved){
 const nelo=()=>list[0],ledger=()=>[hero.hp,coins,caught,flags.shotKills,flags.bladeKills,arc.teeth].join('/');
 function check(ok,label){
   if(!ok)throw Error(label+' '+JSON.stringify({which,mode,place,T,x:hero?.x,y:hero?.y,
    active:mode==='play'&&interaction().active?.tag,phase:nelo()?.phase,score:nelo()?.him}))
 }
 const hold=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
 function tick(n=1){for(let i=0;i<n;i++)update(STEP);render()}
 function press(code,n){hold(code,true);tick(n);hold(code,false)}
 function until(test,n,label){
   for(let i=0;i<n&&!test();i++)update(STEP);
   render();check(test(),label)
 }
 function walk(x){
   const d=x-hero.x;
   if(abs(d)>3)press(d<0?'KeyA':'KeyD',Math.round(120*abs(d)/(actor?384:370)));
   tick(28);check(hero.ground&&abs(hero.x-x)<16,'Walk to '+x)
 }
 function use(tag){
   check(mode==='play'&&interaction().active?.tag===tag,'Reach '+tag);press('KeyE')
 }
 function choose(name){
   const i=mode==='choice'?liriaChoice.options.findIndex(([n])=>n===name):-1;
   check(i>=0,'Offer '+name);
   for(let k=0;k<i;k++)press('ArrowDown');
   press('KeyE')
 }
 function exitWest(){
   hold('KeyA',true);
   until(()=>hero.ground&&interaction().active?.tag==='yield',720,'Reach the west door');
   hold('KeyA',false);use('yield');
   check(!nelo().duel&&nelo().phase==='idle','Yield');
   use('washExit')
 }
 if(!saved){
   route=4;start(actor);
   const j=arc.journey;
   Object.assign(j,{met:true,lesson:true,after:true,beat:2,rung:true,watch:1,nextWatch:240,
     litAt:0,strokeAt:0,leg:ringerPath.length-1,linen:'carry',down:true,lift:true});
   flags.spurs=flags.bell=true;arrive('lowerBell',554,584);
   walk(712);use('inez');press('Escape');
   check(worn('cuff')&&j.linen==='sent','Inez returns the cuff');
   walk(802);use('loft');walk(861);use('lift');
   check(inMill()&&hero.y===430,'Return by the staff lift');
   press('Digit2');walk(1206);use('fulling');
   check(inFulling()&&weaponMode()==='blade'&&flags.weapon==='gun','Loan blade');
   check(!interaction().a.some(o=>o.tag==='rosaStair'),'Far stair closed');
   walk(290);
   until(()=>hero.y<476,320,'West trestle rises');
   check(hero.ground&&hero.y===trestles[0][2],'Carried on the planks');
   until(()=>hero.y===fullFloor,850,'Return to the floor');
   walk(554);use('nelo');
   check(j.nelo&&mode==='talk'&&lines[0][0]===(actor?'Silvio':'Nelo'),'First greeting');
   press('Escape');choose('Show me the strokes');
   check(mode==='talk'&&lines.length>=2,'Lesson');press('Escape');
   choose('Show him the cuff');press('Escape');
   check(j.backStair&&!flags.shuttle&&j.notes.includes('backStair'),'Pass without a bout');
   walk(1220);use('rosaStair');
   check(inMill()&&hero.y===514&&weaponMode()==='gun','Rosa’s end, pistol restored');
   use('backStair');walk(780);use('nelo');
   check(j.notes.filter(id=>id==='nelo').length===1&&mode==='choice','Nelo remembers');
   choose('Fence to three');
   const e=nelo(),before=ledger();
   check(e.duel&&e.phase==='salute','Start friendly bout');
   press('Digit3');press('KeyV');press('KeyZ',20);
   check(weaponMode()==='blade'&&flags.weapon==='gun'&&!shots.length&&!hero.fire&&
     !hero.charging&&!hero.toll&&!pulse&&hero.power===100,'No gun, toll or grip change');
   until(()=>e.phase==='wind'&&e.him===1,3000,'Second exchange');
   check(ledger()===before&&e.hp===1,'First touch costs no blood');
   press('Escape');press('KeyR');
   const raw=snapshot();
   check(mode==='pause'&&register.status.startsWith('Saved')&&localStorage.getItem(slotKey())===raw,'Save '+register.status);
   for(const fields of [{type:'pike'},{him:4},{phase:'idle'},{lineHeight:.1},{x:-1},{span:0},
      {hard:1},{read:2},{phase:'rush',drive:null},{phase:'spring',dest:null},{phase:'jump',dest:null}]){
     const s=JSON.parse(raw);Object.assign(s.list[0],fields);
     check(!decodeRun(JSON.stringify(s)),'Reject '+JSON.stringify(fields))
   }
   const rehearsal=JSON.parse(raw);rehearsal.arc.journey.rehearsal=true;
   check(!decodeRun(JSON.stringify(rehearsal)),'Rehearsal cannot enter via import');
   tick(180);check(raw===snapshot(),'Pause freezes Nelo and trestles');
   return raw
 }
 if(actor)press('ArrowRight');
 press('KeyN');
 check(inFulling()&&arc.journey.rehearsal&&selected===actor,'Rehearsal from title');
 use('nelo');press('Escape');choose('Fence to three');
 press('Escape');press('KeyR');press('KeyO');
 check(mode==='pause'&&register.status.startsWith('Rehearsal')&&localStorage.getItem(slotKey())===saved,
       'Rehearsal keeps real save');
 press('Escape');exitWest();check(mode==='title','Leave rehearsal to title');
 press('KeyR');
 check(inFulling()&&mode==='pause'&&snapshot()===saved&&!arc.journey.rehearsal,'Reload exact exchange');
 check(trestles.every((plank,i)=>plank[2]===pressHeight(local+i*4)),'Restore both trestles');
 const e=nelo(),before=ledger();press('Escape');
 until(()=>mode==='choice',4000,'Loss at three');
 check(e.him===3&&!e.you&&!e.duel&&!e.dead&&!flags.shuttle&&ledger()===before,'No injury, loot or kills');
 choose('Again');
 check(e.duel&&!e.you&&!e.him&&e.phase==='salute','Run it back');
 exitWest();check(inMill()&&weaponMode()==='gun'&&ledger()===before&&decodeRun(snapshot()),'Keep grip and leave');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fulling-')),file=path.join(dir,'game.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.visitFulling='+visitFulling.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const actor of [0,1]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     const title=()=>page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     await page.goto(pathToFileURL(file).href);await title();
     const saved=await page.evaluate(i=>window.visitFulling(i),actor);
     await page.reload();await title();
     const who=await page.evaluate(([i,save])=>window.visitFulling(i,save),[actor,saved]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'Fulling Room, cuff, doors, rehearsal, reload, loss, rematch and yield');
     await page.close()
   }
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

// node tests/mill.cjs [--web]. Only the post-bell starting point is staged.
// Run the lift, swim and delivery by keyboard, reloading the page mid-ride.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function visitMill(actor,saved){
 function check(ok,label){
   if(!ok)throw Error(label+' '+JSON.stringify({which,mode,place,T,x:hero?.x,y:hero?.y,
     wet:hero?.wet,ground:hero?.ground,lift:clothesLift[2],axle:arc.journey?.axle,
     active:mode==='play'&&interaction().active?.tag}))
 }
 const hold=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
 function tick(n=1){for(let i=0;i<n;i++)update(STEP);render()}
 function press(code,n=1){hold(code,true);tick(n);hold(code,false)}
 function until(done,n,label){
   for(let i=0;i<n&&!done();i++)update(STEP);
   render();check(done(),label)
 }
 function walk(x){
   const d=x-hero.x;
   if(Math.abs(d)>3)press(d<0?'KeyA':'KeyD',Math.round(120*Math.abs(d)/(actor?384:370)));
   tick(28);check(hero.ground&&Math.abs(hero.x-x)<12,'Walk to '+x)
 }
 function use(tag){
   check(mode==='play'&&interaction().active?.tag===tag,'Reach '+tag);press('KeyE')
 }
 function talk(name){
   check(mode==='talk'&&lines[0]?.[0]===name,'Talk to '+name);press('Escape')
 }
 function save(){
   press('Escape');press('KeyR');
   check(mode==='pause'&&register.status.startsWith('Saved'),'Save '+register.status);
   return snapshot()
 }
 if(!saved){
   route=4;start(actor);
   const j=arc.journey;
   Object.assign(j,{met:true,lesson:true,after:true,beat:2,rung:true,watch:1,nextWatch:240,
                    litAt:0,strokeAt:0,leg:ringerPath.length-1});
   flags.spurs=true;arrive('roofs',1148,1330);tick();
   walk(1416);use('millway');
   check(inMill()&&j.notes.includes('hours'),'Enter the washing floor');
   walk(285);use('rosa');talk('Rosa');check(j.rosa,'Rosa remembers us');
   walk(427);use('brake');
   const phase=j.axle,height=clothesLift[2];
   tick(190);
   check(j.brake&&j.axle===phase&&clothesLift[2]===height&&current(903,609).every(n=>!n),
         'Sluice stops both lift and race');
   use('brake');
   check(!j.brake&&current(903,609)[1]<-300,'Updraft returns');
   until(()=>clothesLift[2]===514,960,'Wait for the basket');
   walk(569);
   until(()=>clothesLift[2]<410,360,'Ride up');
   check(hero.y===clothesLift[2]&&hero.y>279&&hero.ground,'On the moving basket');
   const raw=save();
   tick(480);check(snapshot()===raw&&clothesLift[2]===hero.y,'Pause freezes the machinery');
   return raw
 }

 if(actor)press('ArrowRight');
 press('KeyR');
 check(mode==='pause'&&inMill()&&snapshot()===saved&&hero.y===clothesLift[2],'Continue mid-ride');
 const j=arc.journey;
 press('Escape');
 until(()=>clothesLift[2]===279,240,'Basket reaches the upper landing');
 check(hero.ground&&hero.y===279,'Carried to the top');
 walk(879);check(hero.y===279,'Walk off the basket without jumping');
 use('wash');talk('A blue apron');
 check(j.linen==='carry'&&wardrobeItems(1).some(item=>item.id==='apron'),'Carry the blue hem');
 use('wash');check(j.brake,'Upper lever replaces the apron');use('wash');
 check(!j.brake,'Start the wheel from above');

 // Drop into the millrace, swim under the upper landing and breach to the east.
 hold('KeyS',true);press('Space');
 until(()=>hero.wet,160,'Drop into the race');
 hold('KeyD',true);
 until(()=>hero.x>1010,110,'Swim past the wheel');hold('KeyS',false);
 check(hero.wet&&hero.vx>0,'Swim east');
 press('Space',2);
 until(()=>!hero.wet&&hero.vy<0,70,'Breach');
 until(()=>hero.x>1200,200,'Reach the sill');hold('KeyD',false);
 until(()=>hero.ground,170,'Land above the race');
 tick(24);check(!hero.wet&&hero.y===430,'Land on the window walk');
 walk(1485);tick(310);
 check(j.notes.includes('wake')&&j.notes.filter(n=>n==='wake').length===1,'One private line at the window');
 check(arc.cells.hours0&&arc.cells.hours1&&leftEdge()<1244&&leftEdge()+c.width>1726,
       'Both mill cells and the ferry crossing in view');
 walk(1828);use('freight');talk('On the gate');
 check(j.lift&&j.notes.includes('payroll'),'Release the staff lift');
 use('freight');check(place==='loft'&&j.down&&!onDuty(j),'Birdy goes down to the quay when we take the staff lift');
 walk(55);use('bell');check(place==='lowerBell','Descend to the Lower Bell');
 walk(712);use('inez');talk('Inez');
 check(j.linen==='sent'&&worn('cuff')&&!wardrobeItems(1).some(i=>i.id==='apron'),'Exchange apron for fitted cuff');
 press('KeyI');
 const row=wardrobeItems(0).findIndex(i=>i.id==='cuff');
 check(mode==='wardrobe'&&row>=0,'Find the cuff in equipment');
 for(let i=0;i<row;i++)press('ArrowDown');
 press('KeyE');check(!worn('cuff'),'Stow cuff');
 press('KeyE');check(worn('cuff'),'Refit cuff');press('KeyI');
 use('inez');talk('Inez');
 check(j.notes.includes('apron')&&j.notes.filter(id=>id==='cuff').length===1,'Unique cuff entry');
 walk(802);use('loft');walk(861);use('lift');
 check(inMill()&&hero.y===430&&worn('cuff'),'Return to the window from the loft');
 walk(1828);use('freight');
 check(place==='loft'&&j.notes.filter(id=>id==='payroll').length===1,'Unlocked two-way lift');
 const end=JSON.parse(save());
 check(end.flags.cuff&&end.arc.journey.linen==='sent'&&end.arc.journey.lift,'Save completed delivery');
 return which
}

(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mill-')),file=path.join(dir,'game.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.visitMill='+visitMill.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const actor of [0,1]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     const title=()=>page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     await page.goto(pathToFileURL(file).href);await title();
     const saved=await page.evaluate(i=>window.visitMill(i),actor);
     await page.reload();await title();
     const who=await page.evaluate(([i,save])=>window.visitMill(i,save),[actor,saved]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'Rosa, sluice, basket reload, apron, breach, window, Inez, fitted cuff and return lift');
     await page.close()
   }
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

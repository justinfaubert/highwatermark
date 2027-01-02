// node tests/saltwood.cjs [--web]. Start a clean game for each outcome.
// Only keyboard events and the regular fixed clock move the player.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');

function crossing({actor,sale}){
 const check=(pass,label)=>{
   if(pass)return;
   const p=hero||{};
   throw Error(label+' '+JSON.stringify({actor,sale,T,mode,place,which,
    x:p.x,y:p.y,vx:p.vx,vy:p.vy,ground:p.ground,wall:p.wall,grip:p.grip,keys:[...keys],
    action:mode==='play'?interaction().active?.tag:null,voice:lines[0]?.[0]}))
 };
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tick(n=1){for(let i=0;i<n;i++)update(STEP)}
 function tap(code='KeyE',frames=2){key(code,true);tick(frames);key(code,false)}
 function until(test,limit,label){
   for(let n=0;n<limit&&!test();n++)tick();
   check(test(),label);render()
 }
 function use(tag){check(interaction().active?.tag===tag,'Interact with '+tag);tap()}
 function skip(){check(mode==='talk','Dialogue');tap('Escape')}
 function walk(x){
   // Approach by position, since the two heroes and the wet stone
   // underneath the bridge all have different maximum speeds.
   const dir=Math.sign(x-hero.x),code=dir<0?'KeyA':'KeyD';
   key(code,true);
   until(()=>dir*(x-hero.x)<=9,1500,'Reach '+x);
   key(code,false);tick(32);
   check(Math.abs(hero.x-x)<14&&hero.ground,'Stop on the path at '+x)
 }
 function jump(x,y){
   const dir=Math.sign(x-hero.x),code=dir<0?'KeyA':'KeyD';
   if(dir)key(code,true);key('Space',true);tick();
   if(dir){
     until(()=>dir*(x-hero.x)<=14,120,'Jump toward '+x);
     key(code,false)
   }
   until(()=>hero.ground,152,'Land on '+y);
   key('Space',false);tick(24);
   check(Math.abs(hero.x-x)<20&&hero.y===y,'Land at '+x+', '+y)
 }
 function hang(x){
   key('KeyD',true);key('Space',true);
   // Include the contact tick as well as the blend into the hang.
   let height=hero.y;
   const smooth=()=>{
     check(Math.abs(hero.y-height)<32,'Ease into the catch');
     height=hero.y
   };
   until(()=>{smooth();return hero.grip},122,'Catch by hand');
   key('KeyD',false);key('Space',false);
   for(let i=0;i<24;i++){tick();smooth()}
   check(hero.grip?.x===x&&!hero.grip.pull&&!hero.ground&&!hero.vy,'Hang without climbing at '+x)
 }
 function slide(){
   key('KeyD',true);
   until(()=>hero.wall===-1,199,'Slide on the east bank');
   tick(14);
   check(!hero.ground&&!hero.grip&&hero.wall===-1&&hero.vy>0&&hero.vy<=74,'Steady slide')
 }
 tick();check(mode==='title'&&route===4,'Cold launch');
 if(actor)tap('ArrowRight');
 tap('Enter');check(place==='firstSwim','Opening swim');start(actor);tick(98);render();
 check(place==='wood'&&hero.runningIn&&hero.vx>0&&!flags.spurs,'Opening run');
 const j=arc.journey;
 if(sale)tap('KeyD',43);
 key('KeyA',true);
 for(let i=0;i<30;i++){
   const from=leftEdge();tick();
   check(Math.abs(leftEdge()-from)<96,'Keep the camera continuous through the interruption')
 }
 key('KeyA',false);check(hero.vx<0&&!hero.runningIn,'Interrupt the entrance');
 key('KeyD',true);tick(2);render();
 check(hero.pivot&&hero.pivot.dir===-1,'Pivot from left to right');
 tick(34);key('KeyD',false);tick(30);
 check(!hero.pivot&&hero.x>leftEdge()&&hero.x<leftEdge()+frameWidth(),'Recover camera and stride');

 key('KeyD',true);tap('ShiftLeft',3);key('Space',true);tick(2);render();
 check(hero.tuck>0&&hero.vy<0&&!hero.dash,'Roll out of a running dash');
 until(()=>hero.ground,148,'Finish the roll');key('KeyD',false);key('Space',false);tick(20);
 check(!hero.tuck,'Reset on landing');
 walk(1490);hang(1710);
 tap(sale?'KeyA':'KeyS');
 check(!hero.grip&&hero.vy>0,'Let go by pulling away or pressing Down');
 until(()=>hero.ground,130,'Return to soil');
 check(hero.y===628,'Clear the ledge after release');
 walk(1350);jump(1350,506);
 slide();key('KeyD',false);key('KeyA',true);key('Space',true);tick(2);render();
 const outward=hero.vx,low=hero.vy;
 check(hero.pushOff&&outward< -480&&low<0&&!hero.wall,'Kick away from the wall');
 key('KeyA',false);until(()=>hero.ground,155,'Return from the long kick');key('Space',false);tick(25);
 check(hero.y===506,'Land back on moss');
 slide();key('Space',true);tick(2);render();
 check(hero.pushOff&&hero.vy<low&&hero.vx>outward&&hero.vx<0,'Tighter rising kick toward the bank');
 // Hands off the vine above, to judge the kick alone.
 until(()=>{hero.letGoAt=T;return hero.ground},155,'Steer back over the wall');
 key('KeyD',false);key('Space',false);tick(20);
 check(hero.y===348&&!flags.spurs,'High bough without a second jump');

 walk(2950);use('peg');
 check(j.step&&j.notes.includes('step')&&lines[0][0]===(actor?'Silvio':'Celia'),'Find the step');
 skip();walk(3820);jump(3820,512);walk(3862);hang(4130);
 key('KeyW',true);tick(12);render();
 check(hero.grip?.pull>0,'Start a pull-up');
 until(()=>hero.ground,55,'Over the lip');key('KeyW',false);
 check(hero.y===310&&!hero.grip&&!flags.spurs,'Reach the hive on foot');
 walk(4475);use('comb');
 check(j.comb&&j.cutComb&&j.notes.includes('comb')&&interaction().active?.tag!=='comb','Cut a single comb');
 check(wardrobeItems(1).some(item=>item.id==='comb'),'Honey in pockets');
 window.crossMile();use('path');
 check(place==='roofs'&&!flags.spurs,'Reach the Tile Sea');
 tap('KeyD',46);
 // When he saw the step, Silvio opens the conversation. Celia and
 // Birdy have a longer exchange than their ordinary race greeting.
 const speakers=lines.map(l=>l[0]);
 check(mode==='talk'&&j.met&&j.step&&speakers[0]===(actor?'Silvio':'Birdy')&&
   speakers.includes('Birdy')&&speakers.includes(actor?'Silvio':'Celia'),'Birdy remembers the bridge');
 skip();
 for(const [from,x,y] of [[379,560,958],[734,959,831],[1152,1370,708],[1512,1740,566],
                           [1888,2112,433],[2220,2450,490]]){
   walk(from);jump(x,y)
 }
 walk(2590);
 until(()=>interaction().active?.tag==='rope',310,'Birdy reaches the bell');
 use('rope');skip();
 for(let beat=1;beat<=2;beat++){
   until(()=>j.turn>.17&&j.turn<.23,300,'Birdy takes the weight');key('KeyE',true);
   until(()=>j.turn>.46&&j.turn<.51,250,'Balance the rope');
   key('KeyE',false);tick();check(j.beat===beat&&flags.spurs===(beat===2),'Earn the spurs after the second ring');tick(48)
 }
 until(()=>mode==='talk',235,'Count kitchens');skip();
 walk(2786);use('stair');walk(959);use('ferry');walk(470);
 const before=coins;
 use('stove');check(mode==='choice'&&liriaChoice.title==='Alma','Alma recognizes the honey');
 tap('ArrowDown');tap('ArrowDown');tap();skip();
 check(j.comb&&coins===before&&!flags.beeswax,'Ask for the ordinary recipe and keep the comb');
 use('stove');if(sale)tap('ArrowDown');tap();render();
 check(!j.comb&&j.cutComb&&!wardrobeItems(1).some(item=>item.id==='comb'),'Spend the honey once');
 check(coins===before+(sale?18:0)&&worn('beeswax')===!sale&&j.notes.includes('wax')===!sale,
       'Sell for 18 G or keep the climbing wax');
 use('stove');skip();check(coins===before+(sale?18:0),'No repeat payment');

 if(!sale){
   tap('KeyI');
   const wax=wardrobeItems(0).findIndex(item=>item.id==='beeswax');
   check(wax>=0&&mode==='wardrobe','Inspect the climbing wax');
   for(let i=0;i<wax;i++)tap('ArrowDown');
   tap();check(!worn('beeswax')&&flags.beeswax,'Stow wax without losing it');
   tap();tap('KeyI');check(worn('beeswax')&&mode==='play','Refit the wax')
 }
 // Backtrack through the low arcade, then compare the same bank with
 // and without Alma’s wax and check that the hive stays empty.
 walk(890);use('return');walk(1510);use('underpass');walk(145);
 jump(145,1248);jump(145,1100);walk(57);use('forestPath');
 // A return swing from the city side. Turn towards the far crest,
 // jump out from each rim, hold Use across handoffs and launch again.
 key('KeyA',true);
 until(()=>hero.x<12520,164,'East bank');
 key('Space',true);
 until(()=>hero.grip,140,'Climb from below the city');key('Space',false);
 until(()=>hero.ground&&hero.x<12020,230,'Run along the high side');
 key('KeyE',true);key('Space',true);
 for(let n=0;n<1500&&(hero.x>9620||hero.vine);n++){
   if(hero.vine){
     if(hero.vine.age<.04)key('Space',false);
     if(hero.vine.age>=.38&&!held('jump'))key('Space',true)
   }else if(hero.ground&&hero.y===415){
     if(hero.x>10520)key('Space',false);
     else if(!held('jump'))key('Space',true)
   }
   check(!hero.washBack,'Return crossing');tick()
 }
 key('Space',false);key('KeyE',false);
 until(()=>{hero.letGoAt=T;return hero.x<4540},2110,'Cross the avenue westward');
 until(()=>hero.x<4040,180,'Back under the honey');key('KeyA',false);tick(80);
 // Drop through either branch after a long arc from the west vine.
 for(let i=0;i<2&&hero.y!==628&&hero.ground;i++){key('KeyS',true);tap('Space');key('KeyS',false);tick(116)}
 walk(3820);jump(3820,512);slide();
 const y0=hero.y;
 tick(24);
 const speed=(hero.y-y0)*5;
 check(hero.wall===-1&&Math.abs(speed-(sale?74:13))<1,'Wax changes the physical descent');
 key('KeyS',true);tick(10);key('KeyD',false);key('KeyS',false);
 check(!hero.wall&&hero.vy>100,'Down releases the slide');
 until(()=>hero.ground,111,'Land after letting go');
 walk(3820);jump(3820,512);walk(3862);hang(4130);
 tap('KeyW',45);walk(4475);
 check(interaction().active?.tag!=='comb'&&!j.comb&&j.cutComb,'No second harvest');
 return {which,sale,descent:Math.round(speed),seconds:Math.round(T)}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'saltwood-')),file=path.join(tmp,'test.html');
 let browser;
 try{
   const html=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,html.replace('\nboot();','\nwindow.crossMile='+require('./first-light.cjs').crossMile.toString()+';window.crossing='+crossing.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const actor of [0,1])for(const sale of [false,true]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',err=>errors.push(err.message));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     await page.goto(pathToFileURL(file).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     const result=await page.evaluate(args=>window.crossing(args),{actor,sale});
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',result);await page.close()
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/proof-house.cjs [--web]
// The visit, workshop and trips out through the doors use game inputs.
// Only the wait for another shift skips time. Nothing teleports the player.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');

function proofTest([actor,wide]){
 const glass=()=>arc.journey.home.assay,work=()=>glass().work;
 function check(ok,msg){
   if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,hero?.x,coins,arc.journey?.home?.assay]))
 }
 function step(n=1,...input){
   for(const k of input)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of input)keys.add(k);
   while(n-->0)update(STEP)
 }
 function tap(key){press.add(key);step()}
 function walk(x){
   const d=Math.sign(x-hero.x);
   for(let i=0;i<600&&d*(x-hero.x)>0;i++)step(1,d<0?'left':'right');
   check(abs(hero.x-x)<7&&hero.ground,'walk to '+x)
 }
 function use(tag){
   const target=interaction().active;
   check(mode==='play'&&target?.tag===tag,'expected '+tag+', got '+target?.tag);
   step(1,'use')
 }
 function door(tag,dest){
   use(tag);step(2);check(place===dest,'through to '+dest)
 }
 function save(){
   const raw=snapshot();render();
   check(raw===snapshot(),'render changed play');
   check(decodeRun(raw),'valid save');
   return raw
 }
 function restore(raw=save()){
   resumeSnapshot(decodeRun(raw));resume()
 }
 // Test both the solved contact and what actually reaches the screen.
 // A one-pixel miss here becomes eight in the two-shot.
 function meeting(){
   const heroModel=proofPlayers[which],master=proofMaster();
   const [x,y]=proofGrip(heroModel,heroModel.catch,0),[u,v]=proofGrip(master,0,0);
   check(Math.hypot(x-u,y-v-13)<.01,'suspension ring alignment');
   const pose=proofPose,shell=proofShell,hands={},rings=[];
   proofPose=(name,...args)=>hands[name]=pose(name,...args);
   proofShell=(x,y,...args)=>{rings.push([x,y]);shell(x,y,...args)};
   try{save()}finally{proofPose=pose;proofShell=shell}
   check(rings.length===1&&hands[which]&&hands.roque,'one glass and two hands');
   const [[cx,cy]]=rings,[px,py]=hands[which],[rx,ry]=hands.roque;
   check(Math.hypot(cx-px,cy-py+13)<.1&&Math.hypot(cx-rx,cy-ry)<.1,'painted contact')
 }
 // Solve the three painted fingertips independently of the inverse
 // remap. A correct ring target alone did not catch the disappearing
 // fingers at the bottom of the reach, or Silvio leaving his source sheet.
 function fingers(){
   const m=proofPlayers[which],src=art[m.src];
   const marks=which==='celia'?[[872,312],[916,323],[931,325]]:[[916,308],[965,324],[984,326]];
   for(const [angle,tilt] of [[1.416,.017],[1.39,0],[1.25,-.015],[1.06,0],[m.catch,0],[.16,0],[-.07,-.09]]){
     proofArm(m,src,angle,tilt);
     const {dst,x0,y0}=proofSkin.get(src);
     for(const pt of marks){
       const [x,y]=proofJoint(proofJoint(pt,m.wrist,tilt-angle),m.elbow,angle);
       const pixel=(Math.round(y)-y0)*dst.width+Math.round(x)-x0;
       check(dst.data[4*pixel+3]>210,'finger '+pt+' at '+angle)
     }
   }
 }
 function outfits(line){
   const raw=save(),stage=proofCloth,seen=[];
   proofCloth=(id,...args)=>{seen.push(id);stage(id,...args)};
   try{
     if(which==='celia'){
       flags.enamel=[2,1,4,5];save();
       check(seen.includes(line?'shell20':'shell23')&&seen.includes('cuff1')&&
         seen.includes('silk5')&&(line||seen.includes('boot4')),'mixed clothes');
       for(let i=1;i<6;i++){flags.enamel=[i,i,i,i];save()}
     }else{
       flags.coast=2;save();check(seen.includes('coast21'),'evening coat');
       flags.coast=1;save();delete flags.coast;save();check(seen.includes('coast01'),'service coat')
     }
   }finally{proofCloth=stage;restore(raw)}
 }
 function belt(){
   const shell=proofShell,seen=[];
   proofShell=(x,y,h,...args)=>{if(h===12)seen.push(h);shell(x,y,h,...args)};
   function toggle(){
     openWardrobe();wardrobeSelect(0,wardrobeItems(0).findIndex(r=>r.id==='tideglass'));
     wardrobeAction();closeWardrobe()
   }
   try{
     save();check(seen.length===1,'one shell at the waist');
     toggle();save();check(!worn('tideglass')&&seen.length===1,'no shell in the bag on screen');
     toggle();save();check(worn('tideglass')&&seen.length===2,'refit the same glass')
   }finally{proofShell=shell}
 }
 function sound(){
   const draw=carryGlass;
   let pin;
   carryGlass=p=>{pin=glassPin;draw(p)};
   function pose(lifted){
     pin=null;save();
     check(pin&&!glassPin,'one pin on the live figure');
     const d=Math.hypot(pin.x-pin.u,pin.y-pin.v)/pin.unit;
     check(lifted?pin.lift>.99&&d>15&&d<88:!pin.lift&&d===0,'glass on '+(lifted?'palm':'belt'))
   }
   try{
     pose(false);tap('toll');step(72);pose(true);
     restore();pose(true);step(106);pose(false)
   }finally{carryGlass=draw}
 }
 function engage(id){
   if(id==='line')use('proofLine');
   else{
     use('roque');check(mode==='choice','speak to Roque');
     step();step(1,'use')
   }
   check(work()?.id===id,'start '+id)
 }
 function exit(key='left'){
   tap(key);step(60);check(!work()&&mode==='play','exit on '+key)
 }
 function ready(id){
   engage(id);step(220,'use');
   check(work().close===1&&work().reach===0&&!work().pull&&!work().armed,'wait for fresh press');
   step()
 }
 function miss(n){
   const before=glass().marks;
   // Exercise the close-up's press-and-release pointer path as well.
   if(wide){
     render();
     const rect=c.getBoundingClientRect();
     const pointer=(event,buttons)=>c.dispatchEvent(new PointerEvent(event,{
       clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2,
       pointerId:7,pointerType:'mouse',button:0,buttons
     }));
     pointer('pointerdown',1);step(n);
     check(work().ready,'pointer owns line');pointer('pointerup',0)
   }else step(n,'use');
   step();
   check(work().flash<0&&before===glass().marks,'miss changes nothing');
   step(96)
 }
 function pin(n){
   const before=glass().marks;
   step(n-1,'use');restore();step(1,'use');
   check(work().ready&&glass().marks===before,'resume mid-pull');
   step();
   check(work().flash>0&&glass().marks===before+1,'pin '+(before+1));
   step(96)
 }
 const wornCount=()=>wardrobeItems(0).filter(r=>r.id==='tideglass').length;
 flush();resetTitle();route=4;selected=actor;wideView=wide;
 const disk=localStorage.getItem(slotKey());
 if(wide){
   const pad={id:'Proof check',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   navigator.getGamepads=()=>[pad];
   pad.buttons[3]={pressed:true,value:1};readPad();step();
   pad.buttons[3]={pressed:false,value:0};readPad()
 }else{
   for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'F2'}));
   step()
 }
 check(place==='assay'&&mode==='play'&&selected===actor&&wideView===wide,'visit');
 check(localStorage.getItem(slotKey())===disk&&!glass().loan&&!wornCount(),'clean visit, slot preserved');
 const purse=coins;
 save();walk(626);engage('take');step(7);
 check(work().t<0,'in approach');restore();exit('jump');
 check(!glass().loan,'abort approach');
 ready('take');fingers();outfits(false);step(54,'use');check(work().reach>0&&!glass().loan,'hands apart');
 restore();step(62);check(work().reach===0,'withdraw');exit();
 check(!glass().loan&&!wornCount(),'cancel before handover');
 ready('take');step(123,'use');
 check(!glass().loan&&work().reach>.98,'last tick before handover');restore();
 step(1,'use');check(glass().loan&&!wornCount()&&work().done,'contact transfers custody only');
 meeting();restore();step(160,'use');check(!glass().marks&&coins===purse,'hold without retrigger');
 step(88,'up');check(work().lift===1,'tilt the glass');save();
 step(81,'down');check(work().zoom===1,'wider view');save();
 exit('use');check(glass().loan&&arc.journey.notes.includes('glassLoan'),'keep loan');
 walk(363);ready('line');miss(17);miss(208);
 step(78,'use');exit('right');check(!glass().marks,'walk away in gold before release');
 ready('line');outfits(true);pin(78);miss(22);restore();exit();
 walk(110);door('door','azul');restore();
 check(glass().loan&&glass().marks===1,'one pin outside');
 door('proofDoor','assay');walk(305);ready('line');pin(142);restore();exit('use');
 check(glass().marks===2&&!wornCount()&&coins===purse,'proof awaits return');
 walk(716);ready('give');step(120,'use');restore();exit('dash');
 check(glass().loan&&glass().marks===2&&coins===purse&&!wornCount(),'cancel before payment');
 ready('give');step(123,'use');
 tap('pause');const frozen=save();step(32);
 check(mode==='pause'&&snapshot()===frozen,'pause near contact');restore(frozen);
 check(coins===purse&&!work().done,'before payment');step(1,'use');
 check(coins===purse+12&&!glass().loan&&glass().paid&&worn('tideglass'),'first wage and fitting');
 meeting();
 const paid=save(),bad=JSON.parse(paid);
 bad.arc.journey.home.assay.loan=true;
 check(!decodeRun(JSON.stringify(bad)),'reject duplicated custody');
 restore(paid);step(155,'use');restore();
 // Roque gives back the first glass at 56% of the inspection.
 step(19);meeting();step();meeting();step(150);
 check(work().settle===1,'return to player after inspection');exit('right');
 check(coins===purse+12&&wornCount()===1&&arc.journey.notes.includes('glassPaid'),'one wage after restore');
 belt();engage('look');step(252,'up');check(work().lift===1&&work().done,'inspect own glass');restore();exit('use');
 walk(922);use('divingBell');check(mode==='talk'&&glass().read&&arc.journey.notes.includes('deepBell'),'hull');
 tap('pause');walk(1160);door('arsenalStair','arsenal');restore();door('proofDoor','assay');
 check(worn('tideglass')&&coins===purse+12,'kit through east stair');
 skipStreet(22);
 walk(729);ready('take');step(130,'use');exit();
 walk(374);ready('line');miss(78);pin(101);miss(207);pin(156);exit('use');
 walk(648);ready('give');step(124,'use');meeting();restore();step(156,'use');exit('use');
 check(coins===purse+18&&wornCount()===1&&!glass().loan,'later watch pays six without another fitting');
 // Bring that actual instrument to supper, through the plaza. Test the
 // pointer projection and both halves of a phrase at the closer distance.
 walk(100);door('door','azul');skipStreet(104);walk(1170);use('blueDoor');
 if(mode==='talk')tap('use');
 check(place==='supper','go home with the glass');
 step(4);tap('toll');step(76);walk(524);step(44);save();
 const {dx,dy,z}=nearView.lens();
 check(z>2&&nearView.available(),'close lens');
 nearView.touch(530*z+dx,519*z+dy);step(230);
 check(arc.journey.home.seated,'chair through near lens');
 function gleam(reply){
   const scale=glassScale,turns=[];
   glassScale=(...args)=>{turns.push(args[4]);scale(...args)};
   try{save()}finally{glassScale=scale}
   check(turns.includes(reply),'scale travels with '+(reply?'spoon':'hand'))
 }
 tap('down');step(34);gleam(false);tap('down');step(22);tap('down');step(126);gleam(true);
 tap('toll');step(76);check(nearView.lens().z===1,'wide again');
 save();
 // Try the instrument on the first landing, then walk off and ring
 // it again underwater. Both gestures must resume on the same stroke.
 flush();resetTitle();route=4;selected=actor;wideView=wide;step(1,'choirVisit');step(120);
 check(onChoir()&&hero.ground,'first spire');sound();
 for(let k=0;k<280&&!hero.wet;k++)step(1,'right');
 step(66,'down');step();
 check(hero.wet,'dive');sound();
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'proofTest-')),file=path.join(tmp,'proofTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   // Validate even if browser audio is muted or still loading.
   fs.writeFileSync(file,source.replace('function play(event,contact){',
     "$&if(event==='chairChain'&&![contact?.side,contact?.distance].every(Number.isFinite))throw Error('chain position');")
     .replace('\nboot();','\nwindow.proofTest='+proofTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.proofTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'Proof House visit, handovers, line, interruption, routes, reload, wages, fitting and sonar')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

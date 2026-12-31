// node tests/pursuit.cjs [--web]. Stage witnesses in the compiled game, run
// the real clock and use keyboard events for the rail climb and the register.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pursuit-'));
const pagePath=path.join(tmp,'fort.html'),web=process.argv.includes('--web');
const test=()=>{
 const q=window.q;
 const tick=(n=1)=>q('for(let i=0;i<'+n+';i++)update(STEP);render()');
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 const press=(code,n=2)=>{key(code,true);tick(n);key(code,false)};
 function expect(expr,label){
   if(!q(expr))throw Error(label+' '+q('JSON.stringify([mode,place,hero.x,hero.y,list.filter(e=>!e.dead)])'))
 }
 function until(expr,seconds,label){
   q('for(let i=0;i<'+Math.round(seconds*120)+'&&!('+expr+');i++)update(STEP);render()');
   expect(expr,label)
 }
 function stage(room,x,ids){
   q('resetTitle();selected=0');
   for(const k of ['KeyV','ArrowRight','ArrowUp','ArrowUp','Enter'])press(k);
   q('arrive("'+room+'",'+x+',610);hero.inv=100;for(const e of list)if(!['+ids+'].includes(e.id))e.dead=e.home=true');
 }
 function resumeGuard(){
   press('Escape');press('KeyR');expect('register.status.startsWith("Saved")','Save');
   const before=q('JSON.stringify(list)');
   q('resetTitle()');tick();
   // The old town and fort share the Long Arcade register.
   for(const k of ['KeyV','ArrowRight','Enter','KeyR'])press(k);
   if(before!==q('JSON.stringify(list)'))throw Error('Mid-climb register mismatch');
   expect('mode==="pause"','Restore');press('Escape')
 }
 tick();
 // A watchman who can see the player through the gap still holds his post
 // during a quiet crossing. An alert watchman cannot see through the boards.
 stage('saltPans',330,[1]);
 q('list[1].x=682');
 expect('watchAngle(list[1],hero)','Clear firing line');
 tick(50);expect('!list[1].trail&&!list[1].pursuit','Quiet crossing');
 q('hero.x=702;list[1].x=list[1].aimX=862;list[1].seen=true;setPhase(list[1],"hunt",3)');
 tick(86);expect('!list[1].trail&&!list[1].pursuit','Solid deck');

 // The shot precedes the descent. Move out of sight as the sentry commits.
 stage('saltPans',330,[1]);
 q('Object.assign(list[1],{x:682,aimX:682,face:-1,seen:true});setPhase(list[1],"hunt",3)');
 until('list[1].phase==="strike"&&list[1].volley&&!list[1].pursuit',1,'Covering shot');
 until('list[1].phase==="climb"&&list[1].floor>463',4,'Descent');
 q('hero.x=1710');
 until('list[1].floor===610&&list[1].phase==="recover"',2,'Landing');
 expect('list[1].aimX===330','Last sighting');
 until('!list[1].pursuit&&list[1].phase==="patrol"',22,'Return to post');
 expect('list[1].floor===390&&list[1].l===623&&list[1].r===1007','Beat restored');

 // Follow an actual climb in the Weigh House. A light blow interrupts the
 // rhythm. A heavy one knocks the guard to the paving for a longer opening.
 function ascend(){
   stage('weighHouse',390,[0,2]);
   q('list[2].x=645;for(const e of [list[0],list[2]]){e.face=-1;raised(e)}');
   press('KeyW',130);press('KeyD',22);
   expect('hero.ground&&hero.y===401','Hero stepped onto the deck');
   until('list.some(e=>e.phase==="climb"&&e.floor<541)',5,'Ascent');
   expect('list.filter(e=>e.pursuit).length===1','Only one pursuer');
   return q('list.findIndex(e=>e.phase==="climb")')
 }
 let id=ascend();resumeGuard();
 const pos=q('list['+id+'].floor');
 q('saltHit(list['+id+'],1,"saber")');tick(12);
 expect('list['+id+'].floor==='+pos,'Stalled climb');
 q('saltHit(list['+id+'],2,"blast")');tick(10);
 expect('list['+id+'].pursuit.stage==="fall"','Grip released');
 until('list['+id+'].floor===610&&list['+id+'].stun>0',1,'Landed stunned');

 id=ascend();
 q('saltHit(list['+id+'],100,"blast")');
 expect('yard().out['+id+'].floor===610&&list['+id+'].dead','No body left in midair');
 id=ascend();
 until('list['+id+'].floor===401&&list['+id+'].phase==="recover"',2,'Arrival on balcony');
 q('saltHit(list['+id+'],100,"blast");arrive("saltPans",88,610);arrive("weighHouse",88,610)');
 expect('list['+id+'].dead&&list['+id+'].floor===401&&list['+id+'].y===331','Body stays on deck');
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
   console.log('PASS pursuit, sightlines, single responder, register, interruptions and return')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

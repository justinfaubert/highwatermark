// CHROME=/usr/bin/chromium node tests/liana-pose.cjs [--web]
// Check the actual painted wrists against the stem, including reversals.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function riderTest([actor,wide]){
 wideView=wide;
 const check=(ok,name)=>{if(!ok)throw Error([which,place,name,T,hero.x,hero.y,JSON.stringify(hero.vine)].join(' / '))};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const until=(test,max=200)=>{for(let i=0;i<max&&!test();i++)tick();check(test(),'reach '+test)};
 const original=lianaPose;
 let poses=0,arms,maxStep=0;
 lianaPose=(p,m,near,far,hand,other)=>{
   original(p,m,near,far,hand,other);
   check([near,far,hand,other].every(a=>a.slice(0,7).every(Number.isFinite)),'finite limbs');
   const world=a=>[p.x+a[4]*p.face*m.k,p.y+a[5]*m.k];
   arms=[world(hand),world(other)];
   poses++
 };
 const sample=()=>{
   arms=null;
   check(drawLianaRider(hero)&&arms,'draw the rider');
   return arms
 };
 const continuity=(before,after)=>{
   for(let i=0;i<2;i++){
     const [x,y]=before[i],[u,v]=after[i];
     const d=Math.hypot(x-u,y-v);
     maxStep=Math.max(maxStep,d);
     check(d<18,'continuous reach '+d)
   }
 };
 const stem=()=>{
   const {theta,id}=hero.vine;
   const [ax,ay]=lianas[id];
   const s=Math.sin(theta),c=Math.cos(theta);
   return sample().map(([x,y])=>[(x-ax)*c-(y-ay)*s,(x-ax)*s+(y-ay)*c])
 };
 const idle=()=>{
   const hands=stem();
   check(hands.every(([x])=>Math.abs(x)<.01),'both palms on stem');
   check(Math.abs(hands[1][1]-hero.vine.len)<.01,'high hand on origin')
 };
 const checkResume=()=>{
   const before=snapshot(),hands=sample();
   render(.5);
   check(snapshot()===before,'fractional frame does not advance the swing');
   pauseGame();resumeSnapshot(decodeRun(before));resume();
   check(JSON.stringify(sample())===JSON.stringify(hands),'same hands on resume')
 };
 flush();resetTitle();selected=actor;route=4;start(actor);
 const catchAt=(x,id,forward)=>{
   flush();arrive('wood',x,628);tick(27);
   keys.add(forward);keys.add('use');press.add('use');
   until(()=>hero.vine);check(hero.vine.id===id,'catch stem '+id);
   keys.clear();tick(21);idle()
 };
 for(const [dir,x,id] of [['right',1590,0],['left',2220,1]]){
   catchAt(x,id,dir);keys.add('up');
   until(()=>hero.vine.len<30);
   let last=sample();
   for(let n=0;n<20&&!hero.grip;n++){
     tick();const current=sample();continuity(last,current);last=current
   }
   check(hero.grip&&hero.vineExit,'give the hands to the bank');
   check(hero.grip.face===(dir==='right'?1:-1),'hand to bank');
   checkResume();
   keys.add('up');
   for(let n=0;n<14;n++){
     tick();const current=sample();continuity(last,current);last=current
   }
   until(()=>hero.ground);
   check(hero.y===348,'climb the broken tree')
 }
 catchAt(9550,4,'right');checkResume();
 keys.add('up');tick(26);
 // The hand bearing the weight stays on one fixed point of bark.
 function climb(sign,steps){
  const pinned=new Set();
  for(let i=0;i<steps;i++){
    const v=hero.vine;
    check(v&&v.climb*sign>0,'climb on stem');
    const q=v.phase/38,fixed=Math.floor(q)%2?0:1;
    if(v.pull>.999){
      const [across,along]=stem()[fixed];
      check(Math.abs(across)<.02,'stay on the line');
      const before=along,mark=Math.floor(q);
      tick();
      if(Math.floor(hero.vine.phase/38)===mark){
        check(Math.abs(stem()[fixed][1]-before)<.02,'do not slide through palm');
        pinned.add(fixed)
      }
    }else tick()
  }
  check(pinned.size===2,'exchange hands')
 }
 climb(-1,100);checkResume();
 keys.clear();keys.add('down');tick(12);climb(1,53);
 keys.clear();keys.add('right');tick(51);idle();
 until(()=>hero.vine.theta>.38);idle();checkResume();
 let last=sample();
 press.add('jump');keys.add('jump');tick();
 check(!hero.vine&&hero.vineExit,'let go');
 for(let i=0;i<17;i++){
   const current=sample();continuity(last,current);last=current;tick()
 }
 tick(2);check(!drawLianaRider(hero),'back to jump');
 // Jump back the way we arrived, keeping the handoff through the turn.
 catchAt(9550,4,'right');keys.add('left');tick(14);
 last=sample();press.add('jump');keys.add('jump');tick();
 check(hero.vineExit.face===1&&hero.face===-1,'reverse from swing');
 for(let i=0;i<17;i++){
   const current=sample();continuity(last,current);last=current;tick()
 }
 lianaPose=original;
 return {which,width:frameWidth(),poses,maxStep}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'riderTest-')),file=path.join(tmp,'riderTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.riderTest='+riderTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.riderTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'roots, free swing, fixed hands, release and save')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

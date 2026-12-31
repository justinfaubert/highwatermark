// CHROME=/usr/bin/chromium node tests/wall-form.cjs [--web]
// Sample the actual limbs passed to the painter after each 120 Hz step.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function wallForm(actor){
 const check=(ok,name)=>{if(!ok)throw Error([which,place,name,T,hero.x,hero.y].join(' / '))};
 const tick=(n=1)=>{while(n-->0)update(STEP)};
 const pressJump=()=>{keys.add('jump');press.add('jump')};
 const until=test=>{for(let n=0;n<190&&!test();n++)tick();check(test(),'reach '+test)};
 const distance=([a,b],[x,y])=>Math.hypot(a-x,b-y);
 const original=wallPose;
 let pose=null;
 wallPose=(p,m,near,far,hand,other)=>{
   original(p,m,near,far,hand,other);
   const toe=a=>[p.x+p.face*a[4]*m.k,p.y+a[5]*m.k];
   pose={feet:[toe(near),toe(far)],hands:[toe(hand),toe(other)],flip:p.face*(m.flip||0)};
 };
 // Read the same two palm targets passed to the painted figure. Include
 // the final image offset, pivot and reflection, removing only the world
 // transform in force before drawing the figure.
 const paintedHold=()=>{
   const atlas=window.testQuay,paint=atlas.paint,draw=g.drawImage;
   let art,world,hands;
   atlas.paint=(a,t,clock)=>{
     const im=paint(a,t,clock);
     if(a.kind==='lip'){art=im;world=g.getTransform().inverse()}
     return im
   };
   g.drawImage=function(image,...args){
     if(image===art?.canvas){
       const m=world.multiply(g.getTransform()),[left,top]=args;
       hands=[art.frame.near,art.frame.far].map(h=>{
         const v=m.transformPoint({x:left-art.x+h[4],y:top-art.y+h[5]});
         return [v.x,v.y]
       })
     }
     return draw.call(g,image,...args)
   };
   try{render(.5)}finally{atlas.paint=paint;g.drawImage=draw}
   const {x,y,face}=hero.grip;
   check(hands&&hands.every((h,i)=>distance(h,[x+face*(i?7.8:.7),y-3.08])<.01),'painted palms on ledge');
   return hands
 };
 const sample=()=>{
   pose=null;
   check(drawVault(hero)&&pose,'use articulated figure');
   check([...pose.feet,...pose.hands].flat().every(Number.isFinite),'finite limbs');
   return pose
 };
 const compatible=()=>{
   const before=snapshot();
   check(decodeRun(before),'decode motion in progress');
   const frame=sample();
   oldExposures=true;pose=null;
   check(drawVault(hero)&&!pose,'legacy pose');
   oldExposures=false;
   check(snapshot()===before,'cosmetic comparison');
   return frame
 };
 const continuity=n=>{
   let prev=sample();
   while(n--){
     tick();
     const next=sample();
     for(const key of ['hands','feet'])for(const i of [0,1])
       check(distance(prev[key][i],next[key][i])<25,'release '+key+' '+i);
     prev=next
   }
 };
 flush();resetTitle();selected=actor;route=4;start(actor);
 const stand=(x,y)=>{flush();arrive('wood',x,y);tick(45)};
 const hang=dir=>{
   const x=dir>0?1710:2100;
   stand(x-dir*226,628);
   keys.add(dir>0?'right':'left');pressJump();
   until(()=>hero.grip);
   check(hero.grip.x===x&&hero.grip.face===dir,'bank');
   keys.clear();tick(16);
   return compatible()
 };
 for(const dir of [1,-1]){
   const grab=hang(dir);
   for(let i=0;i<19;i++){
     tick();
     const {hands}=sample();
     check(hands.every((h,j)=>distance(h,grab.hands[j])<.01),'fixed hands at rest')
   }
   const still=actor===0&&paintedHold();
   keys.add('up');tick(5);
   const before=snapshot();pose=null;
   if(!actor){
     check(paintedHold().every((h,j)=>distance(h,still[j])<.01),'painted hands through lift');
     // The articulated costume remains playable as well.
     const kit=flags.enamel;
     flags.enamel=[1,1,1,1];
     try{render(.5)}finally{if(kit)flags.enamel=kit;else delete flags.enamel}
   }else render(.5);
   check(pose&&pose.hands.every((h,j)=>distance(h,grab.hands[j])<.01),'interpolated hold');
   check(snapshot()===before,'fractional frame cannot advance a climb');
   compatible();
   const x=hero.grip.x,y=hero.grip.y;
   let lifted=false;
   while(hero.grip){
     const {hands,feet}=sample();
     if(hero.grip.pull<.11)check(hands.every((h,j)=>distance(h,grab.hands[j])<.01),'press through palms');
     if(hero.grip.pull>.20){
       check(feet[0][1]<y-10&&dir*(feet[0][0]-x)>35,'clear front toe');
       lifted=true
     }
     tick()
   }
   check(lifted&&hero.ground&&hero.y===y&&hero.stride.air===0,'take weight on foot')
 }
 hang(1);keys.add('left');continuity(16);
 hang(1);pressJump();continuity(17);
 const slide=()=>{
   stand(1410,506);keys.add('right');
   until(()=>hero.wall===-1);tick(16);
   const frame=compatible();
   check(frame.hands.every(([x])=>Math.abs(x-1710)<5),'palms at trunk');
   check(frame.feet[0][1]<frame.feet[1][1]-10,'staggered shoes')
 };
 slide();keys.clear();keys.add('left');continuity(11);
 slide();keys.clear();keys.add('left');pressJump();continuity(19);
 check(hero.vx< -450,'launch out');
 slide();pressJump();continuity(19);
 until(()=>{hero.letGoAt=T;return hero.ground});
 check(hero.y===348,'launch up and turn back');
 for(const dash of [true,false]){
   stand(300,628);keys.add('right');tick(20);
   if(dash){press.add('dash');tick(3)}
   else {flags.spurs=true;pressJump();tick(30);keys.delete('jump');tick()}
   pressJump();tick();
   check(hero.tuck>0,'begin roll');
   compatible();
   let previous=-1,frames=0;
   while(hero.tuck){
     const angle=sample().flip;
     check(angle>previous&&angle-previous<1.1,'continuous rotation');
     if(dash&&frames===14){keys.delete('right');keys.add('left')}
     previous=angle;frames++;tick()
   }
   check(frames>=48&&previous>6.27,'full rotation before release')
 }
 // The same hands should reach an eave (the roof race requires Up),
 // brass rails in the fort and the curving wall of the Service Shaft.
 flush();arrive('roofs',1242,838);keys.add('right');keys.add('up');tick();
 check(hero.grip?.x===1274,'roof eave');
 keys.clear();tick(18);
 check(distance(sample().hands[0],[1276,705])<.1,'roof hand target');
 for(const post of [false,true]){
   flush();resetTitle();selected=actor;route=post?3:0;start(actor,post?false:'fort');
   if(post)flags.boots=true;
   Object.assign(hero,{x:post?wallInset(972):348,y:post?972:330,vy:74,ground:false});
   keys.add(post?'left':'right');tick(14);
   check(hero.wall===(post?1:-1),'wall normal');
   const hold=sample(),dir=hero.wall;
   check(hold.hands.every(([x])=>dir*(hero.x-x)>27),'reach wall');
   keys.clear();pressJump();tick();keys.clear();
   check(hero.vy<0&&hero.vx*dir>180&&hero.kickFloat>0,'wall recoil');
   continuity(15)
 }
 wallPose=original;
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wallForm-')),file=path.join(tmp,'wallForm.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   const hook='const drawQuay=quayDrawings;quayDrawings=(...args)=>(window.testQuay=drawQuay(...args));';
   fs.writeFileSync(file,source.replace('\nboot();','\n'+hook+'\nwindow.wallForm='+wallForm.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.wallForm(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'fixed holds, mantle, releases, kicks, flips, save and comparison')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/smooth.cjs --web
// Or give a path to a past web or offline build. Optional --json --wide
// --hz=60,120,144,165,240 --jitter --full --scale=2. The default paints
// just the actor to keep simulated display intervals independent of load.
// --check verifies steady motion, planting, blade registers and transitions.
// --live=5 separately measures five seconds of real rAF intervals per room.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function smooth({rates,jitter,wide,full,check}){
 const requireTest=(value,message)=>{if(!value)throw Error([which,place,mode,message].join(' / '))};
 const rows=[],checks=[],transitions=[];
 const fmt=x=>Math.round(1000*x)/1000;
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 let paint,point,steel,frame,rate,seed,counters;
 const old=playFrame;
 window.__smoothPose=value=>{point=value};
 // The existing painter in 0.13 returns its two sword registers.
 if(typeof actionCell==='function'){
   const action=actionCell;
   actionCell=(...args)=>{
     const v=action(...args);
     steel={id:args.slice(0,2).join(':'),wrist:v.slice(0,2),tip:v.slice(2,4)};
     return v
   }
 }
 playFrame=()=>{
   point=steel=null;
   if(full)old();
   else{
     g.save();g.translate(-leftEdge(),-scrollYpx);
     drawVault(hero)||stealthPose(hero)||paintSaber(hero)||drawTraveller(hero);
     g.restore()
   }
   // Legacy steps translated the entire drawing to pin the supporting leg.
   // Account for that offset even though it never affected collision.
   const p=hero,x=p.x,edge=leftEdge();
   let legacy;
   if(!point&&!steel&&typeof travelPose==='function'){
     const [id,dx]=travelPose(p);
     legacy={id,x:x+dx*p.face}
   }
   const anchor=point||steel||legacy||{};
   const X=anchor.x??x,pixels=typeof PX==='number'?PX:1;
   paint={x,X,id:anchor.id,screen:Math.round(X*pixels)-Math.round(edge*pixels),
     foot:anchor.foot,side:anchor.side,tip:anchor.tip,wrist:anchor.wrist,T,
     action:p.attack>0,swing:p.swing,rig:!!point,scale:pixels}
 };
 function startAt(x,y,blade=false){
   resetTitle();route=blade?0:4;start(selected);
   arrive(blade?'viaduct':'wood',x,y);if(blade)list=[];
   for(let i=0;i<45;i++)update(STEP);
   // Start halfway between ticks. Exact alignment can produce an
   // accidental zero-tick / double-tick pair from binary rounding.
   lastTime=1000;carry=STEP*.5;frame=0;seed=0x5380;counters=0
 }
 // Fixed-seed Box–Muller noise on presentation timestamps. Every 300th
 // refresh is missed. Simulation updates still come through loop().
 function random(){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   return (seed+.5)/4294967296
 }
 function next(){
   if(jitter&&(frame+1)%300===0)frame++;
   const dt=jitter ? .3*Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random()) : 0;
   frame++;const now=1000+frame*1000/rate+dt;
   paint=null;loop(now);
   counters++;
   requireTest(paint&&mode==='play'&&counters<rate*40,'unexpected route or missing display sample');
   return paint
 }
 function road(actor,hz,walk){
   selected=actor;rate=hz;startAt(walk?740:338,628);
   keys.add('right');if(walk)keys.add('town');
   const through=1620; // Leave room to stop before the fallen tree.
   let prev,first,planted;
   const sizes=[],shifts=[],slips=[],sequence=[];
   let pinned=0,repeated=0,frames=0,changes=0;
   while(hero.x<through){
     const v=next();
     // Exclude camera easing and the left limit of the wide lens. Both
     // starting points leave enough flat road to observe steady travel.
     if(v.T<1.35||v.x<695)continue;
     requireTest(v.id!=null&&Number.isFinite(v.X),'missing pose');
     if(prev){
       frames++;
       const dx=v.x-prev.x,shift=v.X-prev.X;
       if(abs(dx)<1e-6)repeated++;
       if(Math.round(v.X*v.scale)===Math.round(prev.X*v.scale))pinned++;
       shifts.push(abs(shift));
       if(v.id!==prev.id){
         sizes.push(prev.x-first);first=v.x;changes++
       }
       if(v.foot&&prev.foot&&v.side===prev.side)
         slips.push(distance(v.foot,planted));
       else planted=v.foot;
     }else{first=v.x;planted=v.foot}
     sequence.push(v.screen);prev=v
   }
   keys.clear();sizes.push(prev.x-first);
   requireTest(frames>100&&changes>1,'insufficient steady travel');
   rows.push({who:which,hz,gait:walk?'walk':'run',rig:prev.rig,px:prev.scale,n:frames,
     repeatPct:fmt(100*repeated/frames),pinnedPct:fmt(100*pinned/frames),
     peakShift:fmt(Math.max(...shifts)),
     screenRange:Math.max(...sequence)-Math.min(...sequence),
     peakHold:fmt(Math.max(...sizes)),changes,
     footDrift:slips.length?fmt(Math.max(...slips)):null});
 }
 wideView=wide;
 for(const actor of [0,1])for(const hz of rates)for(const walk of [true,false]){
   road(actor,hz,walk)
 }
 // Compare movement through the same three full cuts without a target,
 // hitstop or blade contact. Use game time so all swings are sampled.
 function swing(actor){
   rate=120;selected=actor;startAt(500,583,true);
   let prev,swings=0,frames=0,changes=0;
   const tip=[],wrist=[];
   while(hero.swing<3||hero.attack){
     if(hero.swing===swings&&swings<3&&(!hero.attack||hero.attack<.1)){
       press.add('attack');swings++
     }
     const v=next();
     if(v.action){
       requireTest(v.tip&&v.wrist,'blade needs two registers');
       if(prev&&prev.swing===v.swing){
         frames++;if(v.id!==prev.id)changes++;
         tip.push(distance(v.tip,prev.tip));wrist.push(distance(v.wrist,prev.wrist))
       }
       prev=v
     }
   }
   requireTest(hero.swing===3&&frames>50,'expected three strokes');
   return {samples:frames,poseChanges:changes,
     peakWrist:fmt(Math.max(...wrist)),peakTip:fmt(Math.max(...tip))}
 }
 // Land, brake, grab a lip and approach a bird. Use actual controls once
 // placed. These checks guard the movement paths independently of art.
 function routes(actor){
   selected=actor;rate=120;
   function hold(key){keys.add(key);press.add(key)}
   function jump(x,y){
     startAt(x,y);hold('right');while(frame<25)next();
     hold('jump');const ids=new Set();
     // Measure the jump itself: hands off the vines it passes.
     do{hero.letGoAt=T;const v=next();if(!hero.ground)ids.add(v.id)}while(!hero.ground);
     requireTest(hero.y===628,'running jump landing '+hero.y);
     keys.clear();while(abs(hero.vx)>.1)next();
     return ids.size
   }
   const flat=jump(500,628),drop=jump(4378,310);
   startAt(1490,628);hold('right');hold('jump');
   while(!hero.grip)next();
   requireTest(hero.grip.x===1710,'catch the bank');
   while(hero.grip)next();
   requireTest(hero.ground&&hero.y===348,'pull up');
   startAt(390,628);hold('town');hold('right');
   while(hero.x<703)next();
   keys.clear();while(!hero.roost?.visit?.lit)next();
   requireTest(arc.journey.notes.includes('perch'),'visit');
   return {who:which,flat,drop,bank:true,visit:true,...swing(actor)}
 }
 for(const actor of [0,1])checks.push(routes(actor));
 // Sweep a full stride in 48 phase offsets. Switching step length in a
 // single tick can throw the hips twenty pixels at one particular toe-off.
 // Probe the bones before rasterisation so a screen snap cannot hide it.
 function switchGait(actor,from,to){
   const peaks=[0,0,0,0,0];selected=actor;
   for(let phase=0;phase<48;phase++){
     startAt(740,628);keys.add('right');
     if(from==='walk')keys.add('town');
     for(let i=0;i<96;i++)update(STEP);
     hero.walk=(phase/24)/3.68;
     if(to==='run')keys.delete('town');
     if(to==='walk')keys.add('town');
     if(to==='stop')keys.clear();
     if(to==='reverse'){keys.delete('right');keys.add('left');press.add('left')}
     if(to==='jump'){keys.add('jump');press.add('jump')}
     let prev;
     for(let i=0;i<=20;i++){
       if(i)update(STEP);
       const m=bodyMass(hero,hero.stride),hand=armsFor(m,hero,false);
       const xy=(x,y)=>[hero.x+x*m.k*hero.face,hero.y+y*m.k];
       const end=a=>xy(a[4],a[5]);
       const pose=[xy(m.hx,m.hy),xy(m.neckX,m.neckY),end(hand),end(solePose(m,0)),end(solePose(m,1))];
       if(prev)pose.forEach((pt,j)=>peaks[j]=Math.max(peaks[j],distance(pt,prev[j])));
       prev=pose
     }
   }
   const [hip,neck,wrist,near,far]=peaks.map(fmt),ankle=Math.max(near,far);
   transitions.push({who:which,from,to,hip,neck,wrist,ankle});
   requireTest(hip<=(to==='jump'?13:6)&&neck<=(to==='jump'?14:8)&&
     ankle<19&&wrist<(to==='jump'?24:18),'abrupt '+from+' to '+to+' '+peaks)
 }
 if(check){
   for(const r of rows){
     requireTest(r.rig&&r.repeatPct===0&&r.screenRange<=1&&r.peakHold<=2&&
       r.footDrift!==null&&r.footDrift<=1,'steady motion '+JSON.stringify(r))
   }
   for(const b of checks){
     requireTest(b.flat>30&&b.drop>30&&b.poseChanges>.85*b.samples&&
       b.peakWrist<35&&b.peakTip<100,'strokes or jump '+JSON.stringify(b))
   }
   for(const actor of [0,1]){
     switchGait(actor,'walk','run');switchGait(actor,'run','walk');
     switchGait(actor,'walk','stop');switchGait(actor,'run','stop');
     switchGait(actor,'walk','reverse');switchGait(actor,'run','reverse');
     switchGait(actor,'run','jump')
   }
 }
 return {rows,checks,transitions}
}

// Run this before installing the synthetic probe. Use the normal complete
// renderer. The browser still handles presentation and issues timestamps.
async function live({seconds,wide}){
 const frame=()=>new Promise(window.driveFrame);
 const samples=[];
 wideView=wide;
 for(const room of ['wood','hours','fulling']){
   resetTitle();route=4;selected=0;
   if(room==='fulling')visitNelo();
   else{
     start(0);
     if(room==='hours')arrive(room,639,514);
     else arrive(room,910,628)
   }
   let direction=1,now=await frame(),first=now;
   lastTime=now;carry=0;
   const deltas=[];
   while(now-first<1000*(seconds+1)){
     if(room==='fulling')keys.add('attack');
     else if(room==='wood'){
       if(hero.x>2430)direction=-1;
       if(hero.x<910)direction=1;
       keys.clear();keys.add(direction<0?'left':'right')
     }
     const stamp=await frame();
     if(now-first>=1000)deltas.push(stamp-now);
     now=stamp;loop(now);
     if(mode!=='play'||place!==room)throw Error('Unexpected live route '+place+' '+mode)
   }
   keys.clear();
   deltas.sort((a,b)=>a-b);
   const at=q=>+deltas[Math.ceil(q*deltas.length)-1].toFixed(2);
   samples.push({room,n:deltas.length,medianMs:at(.5),p95ms:at(.95),p99ms:at(.99),maxMs:at(1)})
 }
 return samples
}

(async()=>{
 const args=process.argv.slice(2),options=name=>args.find(x=>x.startsWith('--'+name+'='))?.split('=')[1];
 const rates=(options('hz')||'60,120,144,165,240').split(',').map(Number),scale=Number(options('scale')||1);
 if(!rates.every(n=>Number.isInteger(n)&&n>=30&&n<=360)||![1,2,3].includes(scale))throw Error('Check --hz and --scale');
 const seconds=Number(options('live')||0);
 if(!Number.isInteger(seconds)||seconds<0||seconds>120)throw Error('Use --live=seconds from 1 to 120');
 const root=path.resolve(__dirname,'..'),file=path.resolve(args.find(x=>!x.startsWith('-'))||
   path.join(root,args.includes('--web')?'index.html':'High-Water-Mark.html'));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hwm-smooth-')),html=path.join(tmp,'motion.html');
 let browser;
 try{
   const game=fs.readFileSync(file,'utf8');
   const assets=path.join(path.dirname(file),'assets');
   if(fs.existsSync(assets))fs.symlinkSync(assets,path.join(tmp,'assets'),'dir');
   if(!game.includes('\nboot();'))throw Error('Expected standalone or web game');
   fs.writeFileSync(html,game.replace('\nboot();',()=>'\nwindow.smooth='+smooth.toString()+';window.liveCheck='+live.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage({viewport:{width:1300,height:778},deviceScaleFactor:scale}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(n=>{
     window.driveFrame=window.requestAnimationFrame.bind(window);
     window.requestAnimationFrame=()=>1;localStorage.setItem('hwm.scale',String(n))
   },scale);
   await p.goto(pathToFileURL(html).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const cfg={rates,jitter:args.includes('--jitter'),wide:args.includes('--wide'),full:args.includes('--full'),check:args.includes('--check')};
   if(seconds){
     const session=await browser.newBrowserCDPSession();
     const {gpu}=await session.send('SystemInfo.getInfo');
     const renderer=gpu.auxAttributes?.glRenderer||gpu.devices[0]?.deviceString||'Unavailable';
     const samples=await p.evaluate(args=>window.liveCheck(args),{seconds,wide:cfg.wide});
     if(errors.length)throw Error(errors.join('; '));
     if(args.includes('--json'))console.log(JSON.stringify({file,seconds,scale,wide:cfg.wide,renderer,samples},null,2));
     else {console.log(renderer);console.table(samples)}
     return
   }
   const results=await p.evaluate(cfg=>window.smooth(cfg),cfg);
   if(errors.length)throw Error(errors.join('; '));
   if(args.includes('--json'))console.log(JSON.stringify({file,...cfg,...results},null,2));
   else {console.table(results.rows);console.table(results.checks);if(cfg.check)console.table(results.transitions)}
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

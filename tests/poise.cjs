// CHROME=/usr/bin/chromium node tests/poise.cjs [--web]
// Pass --report and a previous web or standalone build to see its baseline.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function poise(actor){
 const tick=n=>{while(n-->0)update(STEP)};
 function stage(arcade=false){
   flush();resetTitle();selected=actor;route=arcade?0:4;start(actor);
   if(arcade){arrive('viaduct',490,583);list=[]}
   else arrive('wood',320,628);
   tick(40)
 }
 stage();
 const peak={},observe=(name,n)=>{peak[name]=Math.max(peak[name]??0,Math.abs(n))};
 // Inspect the original opaque lower edge of the boot, including its heel
 // and toe. Checking just an animated anchor would miss a sliding picture.
 const {s,x,y}=tailor(which).shoe;
 const alpha=s.getContext('2d').getImageData(0,0,s.width,s.height).data;
 // Match paintLeg’s horizontal scale at the ankle before rotating it.
 const sole=[];
 for(let i=0;i<s.width;i++)for(let j=s.height-1;j>=0;j--){
   if(alpha[(i+j*s.width)*4+3]<128)continue;
   sole.push([(i+.5+x)*.96,j+1+y]);break
 }
 if(!sole.length)throw Error('No painted sole');
 function contact([,,,,x,y,t]){
   const cos=Math.cos(t),sin=Math.sin(t);
   let floor=-Infinity,ankle;
   for(const [u,v] of sole){
     const height=y+sin*u+cos*v;
     // Project the point touching the road back to the ankle in the
     // flat pose. A boot rolling in place keeps this mark nearly still.
     if(height>floor){floor=height;ankle=x+(cos-1)*u-sin*v}
   }
   return {floor,ankle}
 }
 const degrees=a=>a*180/Math.PI;
 function flex([x,y,u,v,i,j]){
   const a=u-x,b=v-y,c=i-u,d=j-v;
   return degrees(Math.atan2(a*d-b*c,a*c+b*d))
 }
 const count={walk:0,guard:0,retreat:0,run:0};
 for(const gait of ['idle','walk','run','guard','retreat']){
   const guard=gait==='guard'||gait==='retreat';
   stage(guard);
   if(guard){keys.add('brace');tick(30)}
   if(gait==='walk')keys.add('town');
   if(gait!=='idle')keys.add(gait==='retreat'?'left':'right');
   tick(80);
   const planted=[null,null];
   const frames=gait==='run'?80:160;
   for(let j=0;j<frames;j++){
     tick(1);
     const p=hero,m=bodyMass(p,p.stride);
     if(!p.ground||p.face!==1||guard&&!guarding(p))throw Error('Unexpected stance '+gait);
     if(gait==='run')observe('sprintPitch',degrees(m.pitch));
     for(const i of [0,1]){
       const leg=solePose(m,i);
       const t=(m.cycle+i)%2;
       const end=typeof stanceTime==='function'?stanceTime(m.run):lerp(1.08,.44,m.run);
       if(t>=end){planted[i]=null;continue}
       const {floor,ankle}=contact(leg);
       observe('soleY',m.k*floor);
       if(gait==='idle'){observe('idleKnee',flex(leg));continue}
       const mark=p.x+m.k*ankle;
       planted[i]??=mark;
       observe('slip',mark-planted[i]);
       // Compare the loaded knee in the middle fifth of each support.
       if(t/end>=.4&&t/end<=.6){
         count[gait]++;
         observe(gait+'Knee',flex(leg))
       }
     }
   }
 }
 if(Object.values(count).some(n=>n<3))throw Error('Missing support '+JSON.stringify(count));
 // Contact happens before the landing pose has fully settled. Test the
 // carried pose on that tick for both a full jump and an early release.
 for(const short of [true,false]){
   stage();keys.add('right');tick(90);
   keys.add('jump');press.add('jump');
   let hands,landed=false;
   for(let i=0;i<180;i++){
     if(short&&i===8)keys.clear();
     tick(1);
     const p=hero,m=bodyMass(p,p.stride);
     const next=[false,true].map(far=>{
       const arm=armsFor(m,p,far);
       return [p.x+m.k*arm[4],p.y+m.k*arm[5]]
     });
     if(hands&&p.ground){
       const floor=Math.max(...[0,1].map(j=>contact(solePose(m,j)).floor));
       observe('landingY',floor*m.k);
       for(const j of [0,1])observe('landingWrist',
         Math.hypot(next[j][0]-hands[j][0],next[j][1]-hands[j][1]));
       landed=true;break
     }
     if(!p.ground)hands=next
   }
   if(!landed)throw Error('Missing landing')
 }
 // Keep the shoulder over the feet while striking out of a sprint.
 stage(true);keys.add('right');tick(72);
 let previous;
 for(let i=0;i<100;i++){
   if([0,30,62].includes(i))press.add('attack');
   tick(1);
   const p=hero,m=bodyMass(p,p.stride);
   if(p.attack)observe('cutPitch',degrees(m.pitch));
   const hand=armsFor(m,p,false);
   const now=[p.x+hand[4]*m.k,p.y+hand[5]*m.k];
   if(previous)observe('cutWrist',Math.hypot(now[0]-previous[0],now[1]-previous[1]));
   previous=now
 }
 if(hero.swing!==3)throw Error('Expected three cuts');
 return {which,...peak}
}

(async()=>{
 const args=process.argv.slice(2);
 const source=path.resolve(args.find(a=>!a.startsWith('-'))||
   path.join(__dirname,'..',args.includes('--web')?'index.html':'High-Water-Mark.html'));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'poise-')),file=path.join(dir,'probe.html');
 let browser;
 try{
   const assets=path.join(path.dirname(source),'assets');
   let game=fs.readFileSync(source,'utf8');
   if(fs.existsSync(assets)){
     fs.symlinkSync(assets,path.join(dir,'assets'),'dir');
     // Only the Step sheets need pixel readback in the external art build.
     for(const lead of ['celia','silvio']){
       const name='hero/'+lead+'Step.png';
       game=game.replace('assets/'+name,()=>'data:image/png;base64,'+fs.readFileSync(path.join(assets,name),'base64'))
     }
   }
   fs.writeFileSync(file,game.replace('\nboot();',()=>'\nwindow.poise='+poise.toString()+';boot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage({offline:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const {which,...metrics}=await p.evaluate(i=>window.poise(i),actor);
     console.log(which,Object.entries(metrics).map(([k,v])=>k+'='+v.toFixed(2)).join(' '));
     if(args.includes('--report'))continue;
     // Art pixels for travel and degrees for flexion from straight or upright.
     const limits={idleKnee:30,walkKnee:32,guardKnee:65,retreatKnee:65,runKnee:78,
       sprintPitch:23,cutPitch:40,soleY:2,slip:1.5,landingY:3.5,landingWrist:20,cutWrist:23};
     for(const [key,max] of Object.entries(limits))if(!(metrics[key]<=max))errors.push(which+' '+key+' > '+max)
   }
   if(errors.length)throw Error(errors.join(', '))
 }finally{
   if(browser)await browser.close();
   fs.rmSync(dir,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

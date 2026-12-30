// Check the actual wrist and muzzle in the water at both hero scales.
// The harness wraps the pose callback only in the temporary browser page.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function swimmerTest(){
 const check=(v,tag)=>{if(!v)throw Error('Swim pose: '+tag)};
 resetTitle();flush();route=4;selected=0;visitYard();
 arrive('arsenal',1780,1950);
 for(let i=0;i<24;i++)update(STEP);
 check(hero.wet,'wrong room');
 const source=tideStroke;
 let live;
 tideStroke=(...args)=>{
   source(...args);
   const [p,o,m,leg,far,hand,other]=args;
   check([m.hx,m.hy,m.neckX,m.neckY,...leg.slice(0,7),...far.slice(0,7),...hand.slice(0,7),...other.slice(0,7)].every(Number.isFinite),'non-finite joint');
   check(abs(dist(m.hx-m.neckX,m.hy-m.neckY)-84)<.001,'torso changed length');
   const transform=g.getTransform();
   const room=(x,y)=>transform.transformPoint({x:snap(p.x)+x*m.k*p.face,y:snap(p.y)+y*m.k});
   live={o,m,leg,hand,room}
 };
 const before=snapshot();
 g.save();g.resetTransform();
 try{
   check(!paintNereidSwimmer({...hero,wet:false}),'dry override');
   oldExposures=true;check(!paintNereidSwimmer(hero),'classic override');oldExposures=false;
   for(const h of [147,183])for(const face of [-1,1]){
     const p={...hero,h,face,vx:face*310,vy:0,angle:0,inv:0};
     let last;
     for(let i=0;i<=90;i++){
       const u=i/90;
       const tick={...p,finPhase:u,stride:{...hero.stride,heading:face}};
       check(paintNereidSwimmer(tick),'free stroke');
       const {leg}=live;
       check(abs(dist(leg[2]-leg[0],leg[3]-leg[1])-69)<.01,'thigh length');
       check(abs(dist(leg[4]-leg[2],leg[5]-leg[3])-65)<.01,'shin length');
       if(last)check(dist(last[4]-leg[4],last[5]-leg[5])<6,'jump between kicks');
       last=leg
     }
     for(const v of [[1,0],[0,-1],[0,1],[-.6,.8],[-.8,-.6],[.6,-.8],null]){
       const shot={...p,angle:.82,fire:.203,shotLine:v,aimRest:v?.39:0};
       check(paintNereidSwimmer(shot),'firing');
       const {m,room,hand}=live,b=m.barrel;
       const muzzle=room(b.x,b.y),[x,y]=v?barrel(shot,v):swimPoint(shot,.74,.04);
       check(dist(muzzle.x-x,muzzle.y-y)<.002,'muzzle missed shot');
       check(dist(hand[4]-b.ux,hand[5]-b.uy)<.01,'lost grip')
     }
     check(paintNereidSwimmer({...p,charging:true,hold:.78})&&live.m.barrel?.charge===.78,'charge in motion');
     for(const combo of [1,2,3]){
       const attack={...p,combo,attack:.21,attackTime:.32};
       check(paintNereidSwimmer(attack)&&live.m.s.steel===1,'cut '+combo)
     }
     const dash={...p,dash:.086,vx:1020*face};
     check(paintNereidWake(heroPose(dash)),'wake');
     for(const state of [{toll:.43},{hurt:.11},{stroke:.23},{dash:.1}])check(paintNereidSwimmer({...p,...state}),'action');
     for(let j=-12;j<=12;j++)paintNereidSwimmer({...p,stride:{...p.stride,heading:j/12}})
   }
 }finally{g.restore();tideStroke=source}
 check(snapshot()===before,'painting changed the save');
 resetTitle();flush();route=4;selected=1;visitYard();arrive('arsenal',1780,1950);
 for(const index of [0,1,2]){
   flags.coast=index;
   check(hero.wet&&paintNereidSwimmer(hero),'Silvio coat '+index);
   check(paintNereidSwimmer({...hero,attack:.21,attackTime:.32,combo:1}),'Silvio cut '+index)
 }
 oldExposures=true;check(!paintNereidSwimmer(hero),'Silvio legacy');oldExposures=false;
 return 'Celia scull, kick, turn, three cuts, aimed and free muzzle, dash echo, old plates and Silvio'
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'swimmerTest-')),file=path.join(tmp,'swimmerTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.swimmerTest='+swimmerTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   console.log('PASS',await page.evaluate(()=>window.swimmerTest()));
   if(errors.length)throw Error(errors.join('\n'))
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

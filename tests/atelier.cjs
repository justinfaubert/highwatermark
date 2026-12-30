// CHROME=/usr/bin/chromium node tests/atelier.cjs --web
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
async function atelierTest(){
 const check=(ok,what)=>{if(!ok)throw Error(what)};
 const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}));
 const tick=n=>{while(n-->0)update(STEP)};
 const compare=()=>modelStudy.draw(hero);
 resetTitle();selected=0;route=4;start(0);tick(108);
 keys.add('town');keys.add('right');tick(42);
 check(!compare(),'painted by default');
 const saved=snapshot();
 key('F8');
 if(!PICTURES.celiaModel){
   check(!compare()&&saved===snapshot(),'painted release only')
 }else{
   for(let i=0;i<300&&!compare();i++)await new Promise(r=>setTimeout(r,15));
   check(compare()&&modelStudy.sample(hero)<128,'model walk');
   render();check(saved===snapshot(),'toggling changes the journey');
   for(let i=0;i<510&&hero.x<703;i++)tick(1);
   keys.clear();tick(6);
   check(compare()&&modelStudy.sample(hero)>=339,'quiet halt without sprint recoil');
   tick(282);render();
   check(hero.roost.visit?.lit&&!compare(),'offer the bird a painted hand');
   pauseGame();resumeSnapshot(decodeRun(snapshot()));resume();render();
   check(hero.roost.visit?.lit&&!compare(),'save visit');
   arrive('wood',350,628);tick(30);keys.add('right');tick(72);
   check(compare()&&modelStudy.sample(hero)>>7===1,'run');
   keys.clear();tick(6);
   check(compare()&&modelStudy.sample(hero)>>7===2&&modelStudy.sample(hero)<305,'hard stop');
   keys.add('jump');press.add('jump');tick(30);
   check(compare()&&modelStudy.sample(hero)>>7===3,'jump');
   key('F8');check(!compare(),'toggle off');key('F8');
 }
 key('Backquote');check(oldExposures&&!compare(),'earlier drawings');
 key('Backquote');key('F8');
 flush();resetTitle();selected=1;route=4;start(1);tick(110);
 check(!compare(),'preserve Silvio');
 for(const actor of [0,1]){
   flush();resetTitle();selected=actor;route=0;start(actor);arrive('viaduct',500,583);list=[];tick(36);
   check(!compare(),'model outside the Saltwood');
   const p=hero;
   keys.add('right');tick(74);takeWeapon('gun');keys.add('aim');
   sight.device='pad';sight.stick=true;
   let inspected=0;
   const original=paintBarrel;
   try{
     for(const low of [false,true])for(let i=0;i<24;i++){
       const a=i*Math.PI/12,line=[Math.cos(a),Math.sin(a)];
       [sight.ux,sight.uy]=line;
       p.fire=.244;p.hip=low;p.shotLine=line;p.aimRest=low?.244:.43;
       paintBarrel=pose=>{
         const dir=abs(line[0])>.062?Math.sign(line[0]):sight.hand;
         const [x,y]=barrel(p,line);
         check(Math.hypot(p.x+dir*pose.x*p.h/282-x,p.y+pose.y*p.h/282-y)<.01,'muzzle at release');
         check(Number.isFinite(pose.ux+pose.uy),'hand');inspected++
       };
       const step=p.walk,face=p.face;
       check(aimedFigure(p)&&p.walk===step&&p.face===face,'aim and movement independent')
     }
   }finally{paintBarrel=original}
   check(inspected===48,'all angles');
   render()
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atelier-')),file=path.join(dir,'test.html');
 let b;
 try{
   const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();',()=> '\nwindow.atelierTest='+atelierTest.toString()+';boot();'));
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({offline:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await p.evaluate(()=>window.atelierTest());
   if(errors.length)throw Error(errors.join(', '));
   console.log('PASS painted default, optional study switch and 96 muzzle contacts')
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

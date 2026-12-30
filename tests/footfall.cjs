// CHROME=/usr/bin/chromium node tests/footfall.cjs [--web]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function footfallTest(actor){
 const check=(test,label)=>{if(!test)throw Error([which,label,hero.combo,hero.swing,T].join(' / '))};
 resetTitle();selected=actor;route=0;start(actor);arrive('viaduct',500,583);
 const guard={...list[0],x:630,shield:0,broken:5,hp:48,max:48,cool:5};
 list=[guard];update(STEP);
 const p=hero,beats=[],min=[.22,.18,.405];
 let turned=false;
 press.add('attack');
 for(let i=0;i<180&&beats.length<3;i++){
   update(STEP);
   if(!p.attack)continue;
   const m=bodyMass(p,p.stride),arm=armsFor(m,p,false);
   if(p.finish&&m.sideways<-.8)turned=true;
   const [u,v,x,y]=edgePosition(p,m,arm);
   const fresh=[p.x+u*p.face*m.k,p.y+v*m.k,p.x+x*p.face*m.k,p.y+y*m.k,T];
   check(fresh.every((n,k)=>Math.abs(n-p.traces.at(-1)[k])<.001),'blade and wake agree');
   if(!p.contact||beats.length===p.swing)continue;
   check(p.combo===beats.length+1&&p.swing===p.combo,'one contact per cut');
   check(m.q>=min[beats.length]&&m.q<min[beats.length]+STEP/p.attackTime+.001,'on time');
   check(guard.hp===[46,44,38][beats.length],'damage');
   beats.push(m.q.toFixed(3));
   check(freeze>0,'hit stop');
   render();
   const receipt=snapshot();
   const parsed=decodeRun(receipt);
   check(parsed&&parsed.hero.traces.at(-1)[2]===fresh[2],'saved tip');
   const bad=JSON.parse(receipt);bad.hero.stride.shift=null;
   check(!decodeRun(JSON.stringify(bad)),'reject incomplete pose');
   oldExposures=true;render();oldExposures=false;render();
   check(snapshot()===receipt,'comparison is paint only');
   if(beats.length<3)press.add('attack');
   update(STEP);
   check(p.traces.at(-1)[4]===fresh[4]&&T===fresh[4],'blade holds in freeze')
 }
 check(beats.length===3&&turned,'linked finishing turn');
 return [which,...beats]
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'footfallTest-')),file=path.join(tmp,'footfallTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.footfallTest='+footfallTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.footfallTest(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'linked hits, spin, freeze, save and comparison')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

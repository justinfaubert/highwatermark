// A second kick off the high road, a catch across both pennants, a
// deliberate release and a turn. Run after build.py [--web].
const {chromium}=require('playwright-core'),fs=require('fs'),os=require('os'),path=require('path');
const writeGame=require('./support/write-game.cjs');

function cross(actor){
 function check(ok,msg){
   if(!ok)throw Error(which+' '+msg+' at '+[hero.x,hero.y,hero.vx,hero.vy,sailAir.exposure(hero)].join(', '))
 }
 function tick(n,...down){
   for(const k of down)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of down)keys.add(k);
   while(n-->0)update(STEP)
 }
 resetTitle();route=4;start(actor);streetBook(arc.journey);skipStreet(40);
 Object.assign(arc.journey,{met:true,rung:true,leg:ringerPath.length-1,watch:1,nextWatch:240,
    after:true,lesson:true,reef:true,paid:true,shared:true,sailReady:true});
 flags.spurs=true;
 arrive('roofs',1167,278,-1);
 tick(3);tick(38,'left','jump');tick(2,'left');tick(35,'left','jump','up');
 check(hero.reef&&hero.vx< -478&&hero.vy<160,'missed the tailwind');
 const raw=snapshot(),saved=decodeRun(raw),bad=JSON.parse(raw);
 check(saved,'rejected flight snapshot');
 bad.hero.offcut.face=0;check(!decodeRun(JSON.stringify(bad)),'accepted bad offcut');
 const pose=sailAir.exposure(hero);
 check(pose>0&&pose<7,'cloth did not open');
 tick(41,'left','jump','up');render();
 check(sailAir.exposure(hero)>3.8&&sailAir.exposure(hero)<5.5,'bank missing');
 for(let i=0;i<215&&!hero.ground;i++)tick(1,'left','jump','up');
 check(hero.ground&&hero.y===393&&!hero.reef&&!hero.offcut,'missed the wheel');
 check(arc.journey.notes.includes('windHem'),'missed the note');
 check(decodeRun(snapshot()),'journal note broke save');
 const landing=Math.round(hero.x);
 resumeSnapshot(saved);resume();
 check(sailAir.exposure(hero)===pose,'changed pose across save');
 tick(1,'right','up');
 check(hero.vx> -480&&sailAir.facing(hero)===-1,'turn has no follow through');
 tick(12,'right','up');
 check(hero.reef&&hero.vx>170&&sailAir.facing(hero)===1,'failed to tack');
 tick(1,'right');check(!hero.reef&&sailAir.exposure(hero)!=null,'release snapped');
 tick(13,'right');check(sailAir.exposure(hero)>6,'sail did not spill');
 tick(16,'right');check(!hero.offcut&&hero.vy>412,'failed to dive');
 tick(4,'right','up');check(hero.reef&&hero.vy>176&&hero.vx>390,'dive did not carry into catch');
 arrive('roofs',377,424,-1);
 check(!hero.reef&&!hero.offcut,'carried sail through a door');
 Object.assign(hero,{air:1,vy:176,vx:-458,ground:false});
 tick(12,'left','up');check(hero.reef&&!hero.grip,'wheel stole a held glide');
 tick(1,'left');check(hero.grip?.x===283&&!hero.offcut,'missed ledge handoff');
 flush();arrive('viaduct',180,300,1);
 Object.assign(hero,{air:1,vy:472,vx:290,ground:false});
 tick(15,'right','up');check(hero.reef,'cannot use the sail away from the roofs');
 tick(1,'up','right','attack');
 check(hero.attack&&!hero.reef&&sailAir.exposure(hero)==null,'cloth took priority over sword');
 flush();arrive('roofs',1167,278,-1);tick(3);
 const pad={connected:true,index:0,id:'Xbox',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 function stick(n,h,v,a){
   pad.axes[0]=h;pad.axes[1]=v;pad.buttons[0]={pressed:a,value:+a};
   while(n-->0){readPad();update(STEP)}
 }
 try{
   stick(38,-1,0,true);stick(2,-1,0,false);stick(49,-.72,-.68,true);
   check(hero.reef&&hero.vx< -478,'stick did not open');
   stick(34,0,-1,false);check(hero.reef&&hero.vx< -76&&hero.vx> -130,'no drift under relaxed trim');
   stick(20,0,0,false);check(!hero.offcut,'stick release');
 }finally{delete navigator.getGamepads;flush()}
 return {which,landing}
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sail-')),file=dir+'/run.html',errors=[];
 let b;
 try{
   writeGame(file,'window.cross='+cross.toString()+';',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME});
   const p=await b.newPage();p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto('file://'+file,{timeout:110000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   for(const actor of [0,1])console.log(await p.evaluate(i=>window.cross(i),actor));
   if(errors.length)throw Error(errors.join('; '))
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})()

// CHROME=/usr/bin/chromium node tests/tesa-pull.cjs --web
// A temporary build observes the actual tower drawings. SHOTS=... also
// keeps gameplay-sized exposures from the continuous run for visual review.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function trial([i,wide,capture]){
 flush();resetTitle();route=4;selected=i;wideView=wide;start(i);
 const j=arc.journey;
 j.met=true;j.leg=ringerPath.length-1;
 arrive('roofs',2633,490,1);hero.ground=true;
 const check=(ok,why)=>{if(!ok)throw Error(why+' '+[which,wide,T,j.turn,j.beat,mode].join('/'))};
 const tick=()=>update(STEP);
 for(let n=0;n<90;n++)tick();
 press.add('use');keys.add('use');tick();keys.delete('use');tick();
 check(mode==='talk','lesson');nextLine(true);
 const [x,y]=ringerPath.at(-1),seen=new Set(),screens={};
 const stamp=tesaPull.draw,ink=g.drawImage;
 let active,last,splitY,drift=0,drops=[],deltas=[],sampled=0,free=0;
 tesaPull.draw=q=>{active=q;stamp(q)};
 g.drawImage=function(img,l,t,w,h){
   if(l===310&&t===545&&w===39&&h===59)drops.push(this.getTransform());
   if(l===862&&t===258&&w===148&&h===148)splitY=this.getTransform().f;
   return ink.apply(this,arguments)
 };
 function photo(label){
   const before=snapshot();render(.5);check(before===snapshot(),'render changed save');
   if(!capture)return;
   const shot=document.createElement('canvas');shot.width=frameWidth();shot.height=720;
   shot.getContext('2d').drawImage(c,0,0,shot.width,shot.height);screens[label]=shot
 }
 function sample(){
   drops=[];active=null;
   g.save();g.resetTransform();
   watchRope.bell(j);watchRope.partner(j,x,y);g.restore();
   sampled++;
   check(active?.art?.width===1448,'sheet registration');
   const {id,grip}=active;
   check(drops.length===2,'two rope ends');
   const {e:u,f:v}=drops[0];
   if(grip){
     check(v<y&&v>y-155&&u>x-4&&u<x+55,'grip outside reach');
     check(Math.abs(grip.x-u)<.1&&Math.abs(grip.y+grip.length-v)<.1,'loose ferrule')
   }else free++;
   if(last){
     if(last.id===7&&id===7)check(Math.abs(splitY-last.splitY)<4,'split jumped at impact');
     const step=Math.hypot(last.x-u,last.y-v);
     drift=Math.max(drift,step);
     if(step>19)deltas.push([last.id,id,Math.round(step)])
   }
   last={x:u,y:v,id,splitY};
   if(!seen.has(id)){seen.add(id);photo('cel-'+String(id).padStart(2,'0'))}
 }
 function to(test){
   for(let k=0;k<400&&!test();k++){tick();sample()}
   check(test(),'timeout')
 }
 function ring(){
   to(()=>j.turn>.145&&j.turn<.16);
   press.add('use');keys.add('use');tick();sample();
   to(()=>j.turn>.51);photo('release-'+j.beat);
   keys.delete('use');tick();sample()
 }
 try{
   ring();check(j.beat===1&&!j.rung,'first stroke');
   to(()=>j.turn<.04);
   // Hold a second catch past the flash, let it run back, recover.
   to(()=>j.turn>.145&&j.turn<.16);
   press.add('use');keys.add('use');tick();sample();
   to(()=>j.turn>.62);keys.delete('use');tick();sample();
   check(j.beat===1&&j.misses,'late grip counted as failed');
   to(()=>j.turn<.04);
   ring();check(j.rung,'second stroke');
   to(()=>T-j.strokeAt>=2.09);
   check(seen.size===24&&free>180,'complete follow-through');
   // The town still rings the next watch with or without us.
   j.after=true;j.nextWatch=T+3;last=null;
   to(()=>j.watch===2);check(active.id===7,'change of watch');
   to(()=>T-j.strokeAt>1.68);check(active.id===21,'look for lights');
   check(drift<26,'grip jumps '+JSON.stringify(deltas));
   photo('next-watch');
   window.takes=screens;
   return [which,wide?'wide':'classic',sampled,seen.size,Math.round(drift)]
 }finally{tesaPull.draw=stamp;g.drawImage=ink}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tilesea-')),file=path.join(tmp,'play.html');
 try{
   writeGame(file,'window.trial='+trial.toString()+';',{web:process.argv.includes('--web')});
   const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   try{
     const p=await b.newPage(),errors=[],shots=process.env.SHOTS;
     p.on('pageerror',e=>errors.push(e.message));
     await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
     await p.goto(pathToFileURL(file).href);
     await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     for(const i of [0,1])for(const wide of [true,false]){
       const w=wide?1280:960;await p.setViewportSize({width:w,height:720});
       const summary=await p.evaluate(data=>window.trial(data),[i,wide,!!shots]);
       if(errors.length)throw Error(errors.join('\n'));
       console.log('PASS',JSON.stringify(summary));
       if(shots){
         fs.mkdirSync(shots,{recursive:true});
         for(const k of await p.evaluate(()=>Object.keys(window.takes))){
           await p.evaluate(k=>{
             document.getElementById('proof')?.remove();
             const shot=window.takes[k];shot.id='proof';
             shot.style='position:fixed;top:0;left:0;z-index:1000000;width:'+shot.width+'px;height:720px';
             document.body.append(shot)
           },k);
           await p.screenshot({path:path.join(shots,i+'-'+w+'-'+k+'.png')})
         }
         await p.evaluate(()=>document.getElementById('proof')?.remove())
       }
     }
   }finally{await b.close()}
 }finally{fs.rmSync(tmp,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

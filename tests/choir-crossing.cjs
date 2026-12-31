// CHROME=/usr/bin/chromium node tests/choir-crossing.cjs [--web]
// Cross the playable sea from the title using keyboard events. Only the
// separate overshoot trials stage a swimmer at the east end of the map.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');

function crossing([actor,wide,skills]){
 const check=(ok,label)=>{if(!ok)throw Error(JSON.stringify([label,actor,wide,skills,
   mode,place,T,hero?.x,hero?.y,hero?.hp]))};
 let held=[];
 function input(ticks,...codes){
   for(const code of held)if(!codes.includes(code))window.dispatchEvent(new KeyboardEvent('keyup',{code}));
   for(const code of codes)if(!held.includes(code))window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
   held=codes;
   for(let i=0;i<ticks;i++)update(STEP)
 }
 function start(){
   input(0);resetTitle();
   if(selected!==actor){input(2,'ArrowRight');input(4)}
   if(wideView!==wide){input(2,'KeyB');input(4)}
   input(1,'KeyY');input(1);
   check(onChoir()&&mode==='play'&&selected===actor&&wideView===wide,'Y from title')
 }
 start();
 const began=T,runs=new Set(),jets=new Set();
 let nextKick=0,skims=0,kicks=0;
 // Reconsider direction every 50 ms. Beginners only hold Right until
 // the last descent. Skilled runs alternate timed kicks and skimming.
 for(let f=0;f<24000&&onChoir()&&mode==='play';f+=6){
   const p=hero,{x,y}=p,d=y-surfaceAt(x),reach=reachAt(x),jet=choirJet(p);
   if(jet!=null)jets.add(jet);
   if(!runs.has(reach)){
     runs.add(reach);render();check(decodeRun(snapshot()),'save at reach '+reach)
   }
   const buttons=[],lastSkip=p.skipAt,lastStroke=p.strokeAt;
   const kick=()=>{buttons.push('Space');nextKick=f+48};
   if(x<44380){
     buttons.push('ArrowRight');
     const deep=reach%2===0;
     if(skills){
       if(!p.wet){
         if(p.ground&&f>60&&f%60===0)buttons.push('Space','ArrowDown');
         else if(p.wall||p.grip||deep&&p.skipAt!=null)buttons.push('ArrowDown')
       }else if(deep){
         if(f>=nextKick&&d>192&&d<304&&Math.abs(p.vy)<406)kick();
         else if(d>310||d>225&&p.vy>370)buttons.push('ArrowUp');
         else if(d<210)buttons.push('ArrowDown')
       }else{
         if(d>335||d>158&&p.vy>470)buttons.push('ArrowUp');
         else if(d<151&&p.cool<.01&&!p.dash)buttons.push('ShiftLeft');
         else if(d>191&&f>=nextKick&&!p.dash&&Math.abs(p.vy)<360)kick()
       }
     }
   }else if(interaction().active?.n==='The Outer Sea'){
     render();buttons.push('KeyE')
   }else{
     const dx=45040-x,dy=2710-y;
     if(Math.abs(dx)>50)buttons.push(dx>0?'ArrowRight':'ArrowLeft');
     if(Math.abs(dy)>49)buttons.push(dy>0?'ArrowDown':'ArrowUp');
     if(skills&&(Math.abs(dy)>345||dx< -141)&&f>=nextKick&&!p.dash)kick()
   }
   input(6,...buttons);
   if(p.strokeAt!=null&&p.strokeAt!==lastStroke)kicks++;
   if(p.skipAt!=null&&p.skipAt!==lastSkip)skims++
 }
 input(0);
 check(place==='shore'&&arc.journey.choir.east&&hero.hp>0&&mode==='play','live Outer Sea landing');
 check(runs.size===12&&jets.size===choirJets.length,'cross all reaches and jet zones');
 check(skills?kicks>20&&skims>=3:!kicks&&!skims,'prescribed strokes');
 render();check(decodeRun(snapshot()),'shore save');
 const result={which,wide,skills,seconds:+(T-began).toFixed(2),hp:hero.hp,kicks,skims};
 if(!wide&&!skills){
   let recovered=0;
   for(let i=0;i<12;i++){
     start();input(i*28);arrive('lowChoir',45350,2708);
     for(let j=0;j<600&&!interaction().active;j+=6)input(6,'ArrowLeft');
     check(interaction().active?.n==='The Outer Sea','recover overshoot with Left');
     input(1,'KeyE');check(place==='shore','return from overshoot');recovered++
   }
   input(0);result.recovered=recovered
 }
 return result
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 // The standalone atlas can exceed the maximum size of one JS string.
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game entry point missing');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.crossing='+crossing.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1])for(const skills of [false,true]){
     const who=await p.evaluate(args=>window.crossing(args),[actor,wide,skills]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',JSON.stringify(who))
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

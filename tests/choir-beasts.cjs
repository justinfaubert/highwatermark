// CHROME=/usr/bin/chromium node tests/choir-beasts.cjs [--web]
// Stage specific contacts in a temporary build. Use the ordinary controls,
// enemy list, save codec and renderer for both heroes and camera widths.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function testBeasts([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,T,hero.x,hero.y]))};
 function advance(n,...down){
   for(const k of down)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of down)keys.add(k);
   for(let i=0;i<n;i++)update(STEP);
   check(mode==='play','still swimming')
 }
 function restore(msg){
   const raw=snapshot(),s=decodeRun(raw);
   check(s,msg+' save');
   render();check(raw===snapshot(),msg+' painting advanced the clock');
   resumeSnapshot(s);resume()
 }
 function beside(kind,dx,dy=0,spot=choirBrood.find(b=>b.kind===kind)){
   flush();arrive('lowChoir',spot.x+dx,spot.y+dy+hero.h*.5,dx<0?1:-1);
   hero.hp=hero.max;hero.inv=0;
   const e=list.find(b=>b.key===spot.id);check(e?.type===kind,'find '+kind);return e
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;advance(1,'choirVisit');
 check(onChoir()&&list.length===choirBrood.length,'full brood on entry');
 // Exercise every pose, including those a fast kill can skip. Both the
 // animal and its white sonar silhouette need a clean transparent rim.
 if(!actor&&!wide)for(const [kind,[sheet,k,...boxes]] of Object.entries(beastPlates)){
   for(const [i,[sx,sy,sw,sh,ox,oy]] of boxes.entries()){
     const {c,flash,x,y,w,h}=beastPlate(kind,i),label=kind+' '+i;
     const pad=(c.width-sw)/2;
     check(pad>=1&&c.height===sh+2*pad&&w===c.width*k&&h===c.height*k,label+' native pixels');
     check(abs(x+(ox-sx+pad)*k)<.001&&abs(y+(oy-sy+pad)*k)<.001,label+' pivot');
     for(const frame of [c,flash]){
       const {width,height}=frame;
       const rgba=frame.getContext('2d').getImageData(0,0,width,height).data;
       let ink=0,rim=0;
       for(let v=0;v<height;v++)for(let u=0;u<width;u++){
         const a=rgba[4*(v*width+u)+3];
         if(a>128)ink++;
         if(u<=pad||u>=width-pad-1||v<=pad||v>=height-pad-1)
           rim=Math.max(rim,a)
       }
       check(ink>sw*sh*.12&&rim<=(sheet==='Shoal'?2:12),label+' clean cut, rim '+rim)
     }
   }
 }
 check(list.every(validBeast)&&validBrood(hero,list),'valid actors');
 check(!validBrood(hero,list.slice(1))&&!validBeast({...list[0],key:'?'}),'invalid actor rejected');
 restore('arrival');

 const cord=beside('psalter',-71,112);
 advance(25,'grab');check(hero.living?.id===cord.id,'caught bell cord');
 restore('grip');advance(277,'grab');
 check(!hero.living&&hero.hp===hero.max-1,'held too long');
 const ray=beside('ray',-135);hero.y=ray.y+hero.h*.5+16;
 advance(44,'grab');check(hero.living?.id===ray.id&&hero.vx>115,'ray tow');
 advance(1,'grab','right','jump');check(!hero.living&&hero.strokeAt===T,'release into a kick');
 check(choirRay({x:ray.x,y:surface+33}),'ray at the surface');
 const taps=[0,.125,.558,.8];
 const colony=choirBrood.find(b=>b.kind==='psalter'&&choirBand(b.y)===2);
 const bell=beside('psalter',-177,0,colony);
 streetBook(arc.journey).guest.phrase={day:1,taps};
 const times=[];
 for(let i=0;i<132;i++){
   advance(1);if(bell.tollAt===T)times.push(T)
 }
 check(times.length===4&&times.every((n,i)=>abs(n-times[0]-taps[i])<STEP+.0001),'the kitchen phrase');

 let e=beside('lamp',-177);advance(6);
 check(e.phase==='wind','the window opens');
 advance(1,'toll');
 check(e.phase==='dark','sonar puts out the lure');restore('snuffed window');
 const lone=beside('shroud',-110);advance(25);
 check(lone.phase==='idle','a quiet approach');
 choirNoise(lone.x-316,lone.y,.54);const target=lone.tx;
 advance(65);check(lone.phase==='seek'&&lone.tx===target,'follows the sound');
 const covered=choirBeds.find(([x,y])=>choirShrimp(x,y));
 check(covered,'active shrimp bed');
 lone.x=covered[0]-180;lone.y=covered[1];setPhase(lone,'idle',1);
 choirNoise(...covered,.56);check(lone.phase==='idle','shrimp cover');
 soundBeasts(...covered,1);check(lone.phase==='turn','a ping carries through the cover');

 const mason=choirBrood.find(b=>b.id==='mason');
 for(const dir of [-1,1]){
   e=beside('bonewright',dir*113,0,mason);advance(1,'toll');
   check(e.phase==='wind','cock claw');advance(15,'up');restore('claw lock');
   advance(124,'up');check(!!choirBook().cracked===(dir>0),'bait the snap toward the wall')
 }

 e=beside('pike',-52);setPhase(e,'rush',.41);e.vx=-713;
 advance(1,'jump','right');check(e.openUntil>T&&hero.hp===hero.max,'stroke parry');
 const hp=e.hp;advance(25,'attack','right');
 check(e.hp<hp,'counter connected');
 const thrust=waterBlade({face:1,angle:0,vx:501,vy:0,combo:3});
 check(thrust>waterBlade({face:1,angle:0,vx:0,vy:501,combo:3}),'drag across the stroke');

 e=beside('weaver',-183);advance(58);
 const lane=choirFlow(1670,2780)[0];
 check(choirWake(e.x-169,e.y)[0]>130,'wake');
 damageFoe(e,1);check(e.phase==='flee'&&!choirSlain(e.key),'injury, lane still open');
 damageFoe(e,e.hp);check(choirSlain(e.key)&&choirFlow(1670,2780)[0]<lane-270,'lane fades');
 restore('silent lane');
 check(beside('weaver',-183).dead,'spent lane on re-entry');
 e=beside('choirmaster',-341);
 advance(1);check(e.phase==='inhale'&&e.face===-1,'inhalation');
 advance(74);check(choirWake(e.x-310,e.y)[0]>120,'pull');
 damageFoe(e,3);const hurt=e.hp;
 advance(274);check(e.phase==='exhale'&&choirWake(e.x-310,e.y)[0]<-120,'outflow');
 check(choirWake(e.x-310,e.y-218)[0]>120,'return above the pipes');
 damageFoe(e,3);check(e.hp===hurt,'shell resists');
 restore('singing');
 // Replay the whole fight on the controls, leaving the jet line early.
 // Steer into the return over the shell and come down on the next breath.
 e=beside('choirmaster',-392);
 for(let i=0;i<9000&&!e.dead;i++){window.beastTicks=i;
   const x=e.x-hero.x,y=e.y-hero.y+hero.h*.5,down=[];
   if(e.phase==='exhale'){
     if(y<203)down.push('up');else if(y>247)down.push('down');
     if(x<188)down.push('left');else if(x>301)down.push('right')
   }else{
     if(e.cool<.35||y< -42)down.push('up');else if(y>44)down.push('down');
     if(x>184)down.push('right');else if(x<98)down.push('left');
     if(abs(x)<241&&abs(y)<107)down.push('attack')
   }
   advance(1,...down)
 }
 check(e.dead&&choirSlain(e.key)&&!solidChoir(choirGate),'pipes go quiet');
 restore('silence');
 return [which,wide?'wide':'classic',list.length+' creatures']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game entry point missing');
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await serveGame(page,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.testBeasts='+testBeasts.toString()+';'),src.subarray(boot)]));
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const report=await page.evaluate(args=>window.testBeasts(args),[actor,wide]);
     if(errors.length)throw Error(errors.join(', '));
     console.log('PASS',report,'holds, kitchen echo, sonar, parry, wall, current, boss, saves')
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

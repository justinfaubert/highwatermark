// python3 build.py --web && CHROME=/usr/bin/chromium node tests/assault.cjs --web
// Omit --web to test the standalone build. Add --visual to render each step.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');

// Only expose queries and the fixed clock in a temporary copy. Both heroes
// start from a new title screen. All play, including menus, uses key events.
function assemble(folder){
 const file=path.join(folder,'assault.html');
 const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
 const hook=`
 window.readGame=()=>({mode,place,hero,which,coins,flags,guards:list,shots,
   fort:arc.fort,cleared:arc.cleared,active:hero&&interaction().active?.tag});
 window.advance=(n,draw)=>{for(let i=0;i<n;i++)update(STEP);if(draw)render()};
 `;
 if(!source.includes('\nboot();'))throw Error('Unrecognized game startup');
 fs.writeFileSync(file,source.replace('\nboot();','\n'+hook+'\nboot();'));
 if(web)fs.symlinkSync(path.join(root,'assets'),path.join(folder,'assets'),'dir');
 return pathToFileURL(file).href
}
function trial({silvio,visual,trace}){
 const read=window.readGame,summary=[],held=new Set();
 let ticks=0;
 function check(ok,label){
  if(ok)return;
  const {place,mode,hero:p,guards}=read();
  const enemies=guards.filter(e=>!e.dead).map(e=>[e.id,Math.round(e.x),e.floor,e.hp,e.phase]);
  throw Error(label+' '+JSON.stringify({place,mode,ticks,x:p?.x,y:p?.y,hp:p?.hp,enemies,summary}))
 }
 function input(keys){
  const send=(type,k)=>window.dispatchEvent(new KeyboardEvent(type,{code:k===' '?'Space':'Key'+k}));
  for(const k of held)if(!keys.includes(k)){send('keyup',k);held.delete(k)}
  for(const k of keys)if(!held.has(k)){send('keydown',k);held.add(k)}
 }
 function step(keys,n=12){
  input(keys);ticks+=n;window.advance(n,visual);
  check(read().mode!=='dead','Fell in combat')
 }
 function tap(key){step(key,4);input('')}
 function until(done,keys,seconds){
  const end=ticks+seconds*120;
  while(!done()){
   check(ticks<end,'Timed out waiting for '+done);
   step(typeof keys==='function'?keys():keys)
  }
  input('')
 }
 function assault(room){
  const {hero:p,fort,guards}=read(),yard=fort[room],start=ticks;
  check(read().place===room&&guards.length===5&&!yard.alarm,'Wrong starting watch');
  // Fire one shot at the first sentry and let him finish his call.
  tap('Z');until(()=>yard.alarm,'',5);
  check(guards.length===6&&guards[5].hp>0&&!yard.cut,'Missing live reserve');
  // Invite the first volley. Keep references to the darts so even a return
  // that hits on the next physics tick still counts as a parry.
  until(()=>read().shots.some(b=>!b.friend),'',8);
  let low=p.hp,jumps=0,dodges=0,overhead=0;
  const swings=p.swing,charged=new Set(),incoming=new Set();
  // Celia holds a firing lane. Silvio closes to saber range and dashes
  // through committed thrusts. Both can charge while parrying.
  const spacing=silvio?125:328,toward=x=>x>p.x?'D':'A';
  const distance=e=>Math.abs(e.x-p.x)+.65*Math.abs(e.floor-p.y);
  while(guards.some(e=>!e.dead)){
   check(ticks-start<120*65&&read().place===room&&read().mode==='play','Failed to clear yard');
   const live=guards.filter(e=>!e.dead);
   const target=live.sort((a,b)=>distance(a)-distance(b))[0];
   const dx=target.x-p.x,dy=target.floor-p.y,range=Math.abs(dx);
   const darts=read().shots.filter(b=>!b.friend);
   for(const b of darts){
    // Count actual descending rounds first seen high above the hero's feet.
    if(!incoming.has(b)&&b.y<p.y-130&&b.vy>0)overhead++;
    incoming.add(b)
   }
   const bolt=darts.find(b=>Math.abs(b.y-p.y+76)<104&&Math.abs(b.x-p.x)<206&&(b.x-p.x)*b.vx<0);
   const thrust=live.find(e=>e.phase==='wind'&&!e.volley&&e.cool<.19&&Math.abs(p.y-e.floor)<85&&Math.abs(p.x-e.x)<220);
   let keys='';
   if(thrust&&!p.cool&&!p.hurt&&p.x>240&&p.x<1680){
    keys=toward(thrust.x)+'C'
   }else if(bolt){
    keys=(Math.sign(bolt.x-p.x)===p.face?'':toward(bolt.x))+'X'
   }else{
    if(range>spacing||p.face!==Math.sign(dx)&&range>40)keys=toward(target.x);
    if(dy>130&&p.ground)keys+='S '; // Drop through an upper deck.
    else if((range<263&&dy< -110&&p.ground)||(held.has(' ')&&!p.ground&&p.vy<0))keys+=' ';
    if(range<191&&Math.abs(dy)<120)keys+='X';
    else if(!p.charging&&!held.has('Z'))keys+='Z'
   }
   if(p.charging&&(p.hold<.98||bolt))keys+='Z';
   if(keys.includes(' ')&&!held.has(' '))jumps++;
   if(trace&&ticks%60<12)console.log(room,ticks,keys,Math.round(p.x),Math.round(p.y),p.hp,target.id,target.hp,target.phase);
   const wasDashing=p.dash;
   step(keys);
   if(!wasDashing&&p.dash)dodges++;
   for(const shot of read().shots)if(shot.mine&&shot.heavy)charged.add(shot);
   low=Math.min(low,p.hp)
  }
  step('',48);
  const parries=[...incoming].filter(b=>b.friend).length;
  check(p.swing>swings&&charged.size&&parries,'Expected parries and charged rounds');
  check(overhead>0,'No crossfire from the upper deck');
  check(Object.keys(yard.out).length===6&&guards.every(e=>e.hp<=0&&!yard.out[e.id].quiet),'Watch still active or bound');
  check(!fort.quiet&&fort.spotted>0,'Expected a detected assault');
  summary.push({room,seconds:+((ticks-start)/120).toFixed(1),low,swings:p.swing-swings,
   charges:charged.size,jumps,dodges,parries,overhead,guards:guards.length})
 }
 tap('M');if(silvio)tap('D');tap('G');
 const {which,hero:p,fort,flags}=read();
 check(which===(silvio?'silvio':'celia')&&p.hp===7&&read().coins===20,'Fresh start');
 check(!flags.bell&&!flags.saber&&!flags.felt&&!flags.pelican,'Fresh equipment');
 assault('saltPans');
 until(()=>read().place==='weighHouse','D',9);
 check(read().guards.some(e=>e.captain),'Missing captain');
 assault('weighHouse');
 until(()=>p.ground&&read().active==='charter',()=>p.x<1790?'D':'A',9);
 const before=read().coins;
 tap('E');check(read().mode==='choice'&&!fort.charter,'Missing charter choice');
 if(silvio)tap('S');tap('E');
 check(read().mode==='talk'&&fort.charter===(silvio?'kitchen':'boat'),'Wrong charter');
 check(fort.bounty===170&&read().coins===before+170&&!flags.mantle,'Wrong alarmed reward');
 check(flags.saltEdge&&!flags.counterstroke,'Missing captain’s blade');
 check(read().cleared.saltPans&&read().cleared.weighHouse&&p.hp===p.max,'Capture not applied');
 until(()=>read().mode==='play',()=>held.has('E')?'':'E',4);
 tap('E');check(read().place==='liria'&&read().coins===before+170,'Return from charter');
 // The first visit unlocks the ferry menu. A return trip must neither repopulate
 // the garrison nor dispense a second bounty from the same desk.
 check(read().active==='fortPier','Missing return ferry');
 tap('E');check(read().mode==='choice','No ferry menu');
 tap('E');check(read().place==='saltPans'&&!read().guards.length,'Outer yard repopulated');
 until(()=>read().place==='weighHouse','D',9);
 check(!read().guards.length,'Inner yard repopulated');
 until(()=>read().active==='charter','D',8);
 tap('E');check(read().place==='liria'&&read().coins===before+170,'Repeat bounty');
 return {which,summary,spotted:fort.spotted,charter:fort.charter,coins:read().coins}
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'serein-assault-'));
 let browser;
 try{
  const url=assemble(dir);
  browser=await chromium.launch({executablePath:process.env.CHROME});
  for(const silvio of [false,true]){
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>console.log(m.text()));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(url);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   const result=await page.evaluate(trial,{silvio,visual:process.argv.includes('--visual'),trace:process.argv.includes('--trace')});
   if(errors.length)throw Error(errors.join('\n'));
   console.log('PASS',JSON.stringify(result));
   await page.close()
  }
 }finally{
  await browser?.close();
  fs.rmSync(dir,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/narrows-graph.cjs [--web]
// Geometric reachability, then staged arrivals with real interaction inputs.
// The continuous keyboard swim is in narrows-swim.cjs.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');

function graphTest([actor,wide]){
 const k=choirBook;
 function check(ok,label){
   if(!ok)throw Error(JSON.stringify([label,which,wide,mode,place,hero?.x,hero?.y,
     onChoir()?interaction().active?.n:null,liriaChoice?.options.map(o=>o[0])]))
 }
 function tick(n=1){for(let i=0;i<n;i++)update(STEP)}
 function tap(code){
   window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));tick();
   window.dispatchEvent(new KeyboardEvent('keyup',{code}));tick()
 }
 function stage(x,y){flush();arrive('lowChoir',x,y+70);tick(2)}
 function use(label){
   check(mode==='play'&&interaction().active?.n.includes(label),'use '+label);
   tap('KeyE');render()
 }
 function choose(label){
   const i=liriaChoice?.options.findIndex(([s])=>s===label);
   check(mode==='choice'&&i>=0,'choose '+label);
   for(let j=0;j<i;j++)tap('ArrowDown');
   tap('KeyE');render()
 }
 function load(raw){
   const saved=decodeRun(raw);check(saved,'decode');
   resumeSnapshot(saved);resume();flush();
   check(mode==='play','resume')
 }
 resetTitle();
 if(selected!==actor)tap('ArrowRight');
 if(wideView!==wide)tap('KeyB');
 tap('KeyV');check(visitMenu.open,'Visits from title');render();tap('Enter');
 check(onChoir()&&mode==='play'&&selected===actor&&wideView===wide,'Visits / Low Choir');
 check(seaMains.length===3&&k().mains===0,'new mains');

 // Four-way flood at 20 px intervals, with a solid outer border. Use
 // the swimmer clearance from choirBlocks, including the undersides.
 const inside=(x,y)=>choirStone.some(b=>solidChoir(b)&&x>b[0]-48&&x<b[2]+48&&y>b[1]-39&&y<b[3]+39);
 const step=20,row=Math.ceil(choirWidth/step)+2,start=1440;
 const height=Math.floor((rooms.lowChoir.floor-hero.h/2-start)/step)+3;
 const cell=(x,y)=>(Math.round((y-start)/step)+1)*row+Math.round(x/step)+1;
 function flood(){
   const grid=new Uint8Array(row*height).fill(1),queue=new Uint32Array(grid.length);
   for(let j=1;j<height-1;j++)grid.fill(0,j*row+3,j*row+row-2);
   for(const block of choirStone){
     if(!solidChoir(block))continue;
     const [x,y,r,b]=block;
     const lo=Math.max(0,Math.ceil((x-48)/step)),hi=Math.min(row-3,Math.floor((r+48)/step));
     const top=Math.max(0,Math.ceil((y-start-39)/step)),bottom=Math.min(height-3,Math.floor((b-start+39)/step));
     for(let j=top;j<=bottom;j++)grid.fill(1,(j+1)*row+lo+1,(j+1)*row+hi+2)
   }
   let read=0,write=0;
   function visit(i){if(!grid[i]){grid[i]=2;queue[write++]=i}}
   visit(cell(340,start));
   while(read<write){
     const i=queue[read++];visit(i-1);visit(i+1);visit(i-row);visit(i+row)
   }
   const reached=(x,y)=>grid[cell(x,y)]===2;
   function target(name,x,y,expected=true){
     // A dry object needs an actual landing over connected water.
     const dry=y<start;
     if(dry)check(choirTops.some(([a,b,h])=>x>=a&&x<=b&&Math.abs(h-y-65)<20),'missing platform '+name);
     if(expected)check(!inside(x,y),['embedded',name,x,y]);
     check(reached(x,dry?start:y)===expected,[name,x,y,expected])
   }
   for(const b of choirBells)target('bell '+b.id,b.x,b.y,b.id!==5||k().cracked);
   for(const o of [...choirGather,...choirBrood])target(o.id,o.x,o.y);
   for(const x of highLamps)target('lamp',x,267);
   for(const point of [...choirDoors,...glassFry,stillEye,tailraceMouth,[116,1830],[8990,3040],[45990,680]])
     target('landmark',...point);
   for(const [i,m] of seaMains.entries()){
     target(m.name,m.x,m.y);
     target(m.name+' grille',m.x,m.lip+80,!!(k().mains&(1<<i)))
   }
   target('sieve',(choirGate[0]+choirGate[2])/2,(choirGate[1]+choirGate[3])/2,choirSlain('master'));
   return write
 }

 const closed=flood();
 // Legacy records have no mains field. A new rib or gate may now
 // occupy the old swimming position. A clear save must stay exact.
 stage(1375,2030);
 const legacy=JSON.parse(snapshot());
 // A diver may take the three mains in any order.
 for(let mask=0;mask<8;mask++){
   legacy.arc.journey.choir.mains=mask;
   load(JSON.stringify(legacy));
   check(k().mains===mask,'restore mains '+mask);
   flood()
 }
 for(const value of [-1,.5,8,'1',null,{}]){
   legacy.arc.journey.choir.mains=value;
   check(!decodeRun(JSON.stringify(legacy)),'reject mains '+JSON.stringify(value))
 }
 delete legacy.arc.journey.choir.mains;
 for(const [x,y,blocked] of [[1375.125,2030.25,false],[3100,2370,true],[4400,2800,true],[4920,3320,true]]){
   check(inside(x,y)===blocked,'legacy fixture');
   legacy.hero.x=x;legacy.hero.y=y+legacy.hero.h/2;
   load(JSON.stringify(legacy));
   check(k().mains===0&&!inside(hero.x,hero.y-hero.h/2),'rescue old save');
   if(!blocked)check(hero.x===x&&hero.y===legacy.hero.y,'do not move clear save')
 }

 function boat(label){
   const {t,day}=arc.journey.home;
   choose(label);
   const h=arc.journey.home,elapsed=h.t-t+240*(h.day-day);
   // Depart on the next minute and arrive two seconds after the bell,
   // even when a trip crosses the end of the 240-second harbour watch.
   check(Math.abs(elapsed-(62-(t+240)%60))<.05,['boat watch',t,h.t,elapsed])
 }
 const lift=[];
 for(const [i,m] of seaMains.entries()){
   const {x,y,lip,out,name}=m;
   stage(x,lip-92);use('Inspect the grille');
   check(!mainOpen(i)&&k().ping,'inspect '+name);
   stage(x,y);
   const idle=choirFlow(x,lip)[1];
   use('Unbolt the '+name);
   check(choirFlow(x,lip)[1]<idle-500&&hero.vy<0,'lift current '+name);
   const mask=(2<<i)-1;
   load(snapshot());check(k().mains===mask,'persist '+name);
   const began=T;
   for(let n=0;n<160&&hero.y-70>out+260;n++)tick(6);
   check(hero.y-70<=out+260&&Math.abs(hero.x-x)<220,'ride '+name);
   lift.push(+(T-began).toFixed(2));
   stage(x,y);use('Signal the pipe boat');
   const options=liriaChoice.options.map(o=>o[0]);
   for(const [j,dest] of seaMains.entries())check(options.includes(dest.name+' main')===(j<i),'unlocked links');
   boat('Back to the kitchen');
   check(onChoir()&&Math.abs(hero.x-1375)<5&&Math.abs(hero.y-2100)<5,'kitchen arrival');
   use('A place at table');choose('Call the pipe boat');boat(name+' main');
   check(onChoir()&&Math.abs(hero.x-x)<5&&Math.abs(hero.y-y-70)<5,'boat to '+name);
   load(snapshot());check(k().mains===mask,'boat save')
 }
 const raised=flood();
 check(raised>closed,'opened grilles');
 use('Signal the pipe boat');boat('Roses main');
 check(Math.abs(hero.x-seaMains[0].x)<5,'Sleep to Roses');
 check(breakChoirWall(12280,4050,12090),'mason opens shell');
 const cracked=flood();
 check(cracked>raised,'bed reachable after cracking');
 const jaw=choirBells[5];stage(jaw.x,jaw.y);use('made bed');choose('Take the jar');
 load(snapshot());check(k().letter===1&&k().cracked,'Jaw save');

 // Stage the master kill event. The fight itself has a separate test.
 choirKill('master','choirmaster',22800,2770);
 stage(97,940);load(snapshot());
 const open=flood();check(open>cracked,'sieve lifts');
 use('East pier');check(onDock()&&hero.ground,'pier door');
 // Walk and swim over the room border without using the door. Motion
 // must carry into the new room in both directions.
 for(const wet of [false,true]){
   stage(130,wet?1830:940);
   for(const dir of [-1,1]){
     const code=dir<0?'ArrowLeft':'ArrowRight',from=place;
     window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
     for(let j=0;j<240&&place===from;j++)tick();
     window.dispatchEvent(new KeyboardEvent('keyup',{code}));
     check((dir<0?onDock():onChoir())&&hero.wet===wet&&hero.vx*dir>0&&fade===0,['pier',wet,dir]);
     render()
   }
 }
 stage(116,1830);use('Arsenal outfall');check(place==='arsenal','outfall');
 use('Low Choir');check(onChoir(),'outfall return');
 stage(4620,2540);use('iron ring');use('Rose Yard');check(place==='patio','patio');
 tick(12);use('Little Mouths');check(onChoir(),'patio return');
 skipStreet(68);stage(9530,541);use('tide stair');check(k().stair&&hero.y>2900,'chapel descent');
 stage(8990,3040);use('Up to the chapel');check(hero.y<800,'chapel return');
 stage(45040,2640);use('Outer Sea');check(place==='shore','shore');
 tick(12);use('East Lantern');check(onChoir(),'shore return');
 load(snapshot());check(k().mains===7&&k().rose&&k().east&&k().stair&&k().cracked,'links saved');
 return {which,wide,closed,raised,cracked,open,lift,bells:choirBells.length,gather:choirGather.length,brood:choirBrood.length}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'narrows-graph-')),file=path.join(tmp,'graph.html');
 let browser;
 try{
   writeGame(file,'window.graphTest='+graphTest.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const stats=await page.evaluate(args=>window.graphTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',JSON.stringify(stats))
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

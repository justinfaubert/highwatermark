// The story opening, Celia's home, the Chain House, Harbour Crossing and the
// town under the Low Choir. Keys drive every door and every story act.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
function testOpening([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,hero?.x,hero?.y,tale?.act,lines?.[0],interaction?.().active?.n]))};
 const hold=(...k)=>{for(const q of k)if(!keys.has(q))press.add(q);keys.clear();for(const q of k)keys.add(q)};
 const tick=(n=1)=>{while(n-->0)update(STEP)},tap=k=>{hold(k);tick();hold();tick()};
 const until=(f,n,msg)=>{while(n-->0&&!f())tick();check(f(),msg)};
 const read=()=>{check(mode==='talk','expected words');render();for(let i=0;i<30&&mode==='talk';i++)tap('use');check(mode!=='talk','words end')};
 const use=label=>{const a=interaction().active;check(mode==='play'&&a?.n===label,'use '+label);tap('use')};
 const save=()=>{const raw=snapshot();render();check(raw===snapshot(),'painting changed the game');const s=decodeRun(raw);check(s,'save reads back');return s};
 const reload=()=>{const at=place,x=hero.x;resumeSnapshot(save());check(mode==='pause','opens on the map');render();tap('pause');check(place===at&&abs(hero.x-x)<2,'same spot after loading')};
 flush();resetTitle();route=4;selected=actor;wideView=wide;const disk=localStorage.getItem(slotKey());
 // Steer through the story, walk from the sink and feed the cat.
 tap('jump');check(place==='firstSwim'&&mode==='play','the swim');
 for(let i=0;i<9600&&mode==='play';i++){hold(i%900<450?'up':'down');tick();if(i%240===0)render()}hold();
 check(mode==='tale'&&tale.act==='turn','the sea turns over');
 // The old man and the dish are how we come to Celia. Silvio wakes on the road.
 if(!actor){
   until(()=>{if(tale.t%.5<STEP)render();return tale.act==='kitchen'},3000,'the old man');tick(130);render();
   hold('right');tick(362);hold();tick(34);tap('use');
   until(()=>tale.act==='supper',450,'the table');render();
   tick(300);check(!tale.got,'he waits for you');hold('down');until(()=>tale.got,900,'the paw takes it');hold()
 }
 const acts=new Set();for(let i=0;i<9000&&mode==='tale';i++){tick();acts.add(tale.act);if(i%120===0)render()}
 check(mode==='play'&&(actor||acts.has('through')),'through the dish');
 check(place===(actor?'wood':'berta'),'each begins where they live');check(localStorage.getItem(slotKey())===disk,'the story never touches a save');
 check(!Object.keys(arc.cells).some(k=>k.startsWith('firstSwim'))&&coins===20&&hero.hp===hero.max,'a clean start '+[Object.keys(arc.cells),coins,hero.hp,hero.max]);
 // Skipping gives the same place.
 resetTitle();route=4;selected=actor;tap('jump');tick(60);tap('pause');check(mode==='play'&&place===(actor?'wood':'berta'),'skip');
 // Home, out by the street door, up with the washing and down again.
 enterPainted('berta',1075,822,1);tick(20);use(actor?'The dish':'Peanut');read();reload();
 enterPainted('waterside',600,787,1);tick(20);reload();use('Up with the washing');
 until(()=>{if(hoist.on)check(hero.ground&&abs(hero.y-hoistFloor[2])<2,'she stands in the basket');return place==='roofs'},1200,'up to the tiles');
 check(!rooms.waterside.platforms.includes(hoistFloor),'basket cleared away');tick(20);use(which==='celia'?'Home with the washing':'The washing basket');check(place==='waterside','down again');
 // The chain: down it, through the water, and out of it climbing.
 Object.assign(arc.journey,{after:true,met:true});enterPainted('chainHouse',260,364,1);tick(500);if(mode==='talk')read();reload();
 // The ring wants a fare, and lets nobody through without one.
 const swing=(at,to)=>{const o=chainRooms[at];hero.x=o.x+10;hero.y=300;hero.vx=hero.vy=0;hero.ground=false;hero.climb=null;hold('up');until(()=>!!hero.climb,240,'catches the chain');
   hold('down');if(to)until(()=>place===to,1500,'over from '+at);else{tick(700);check(place===at,'no fare, no crossing')}hold();tick(20);if(mode==='talk')read()};
 flags.fare=false;swing('chainHouse');flags.fare=true;
 swing('chainHouse','farSide');until(()=>!plumb.turn,600,'the room comes round');check(hero.hp===hero.max&&flags.plumb===1,'over, and no harm in it');
 hold('up');tick(60);hold();reload();swing('farSide','chainHouse');until(()=>!plumb.turn,600,'and back');
 // Under the harbour: a penny, once.
 enterPainted('harbourCrossing',2150,1250,1);tick(40);use('The fountain');check(mode==='choice','the bowl');const had=coins;pickLiria(0);if(mode==='talk')read();check(coins===had-1&&arc.journey.pennies==='left','a penny left');reload();
 enterPainted('harbourCrossing',1280,600,1);tick(20);use('The Water Side');check(place==='waterside','steps up to the street');
 // Forty-one chambers, forty-one rooms of the town, and air in the bowls.
 visitChoir();tick(10);check(underside.length===41&&new Set(underside.map(o=>o.room)).size===41,'one room each');
 check(underside.every(o=>o.x!=null&&rooms[o.room]&&basinName(o)),'each hangs in its own chamber');
 const max=hero.max;
 for(const o of underside){
   arrive('lowChoir',o.x+10,o.down?underY(o)+190:o.y);hero.inv=9;hero.vx=hero.vy=0;choirBook().breath=.2;tick(2);
   hero.x=o.x+10;if(o.down)hero.y=underY(o)+190;hero.vx=hero.vy=0;tick(1);use(o.name);read();
   check(underFound().includes(o.id),'found '+o.name);if(o.down&&!o.sea)check(choirBook().breath>.55,'air at '+o.name)
 }
 check(hero.max===max+1,'a heart for the whole town');reload();
 return [which,wide?'wide':'classic']
 function basinName(o){return basinAt(o.x,o.down?(o.sea?surface+120:o.y+40):o.y-40)[2]===o.chamber}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'testOpening-')),file=path.join(tmp,'testOpening.html');
 let browser;
 try{
   require('./support/write-game.cjs')(file,'window.testOpening='+testOpening.toString()+';',{web});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const [actor,wide] of [[0,true],[1,false]]){
     const who=await page.evaluate(args=>window.testOpening(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'swim, story, home, washing, chain, harbour and the forty-one hanging pieces')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

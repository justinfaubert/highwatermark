// node tests/steel.cjs [--web]. Isolate one opponent in a temporary game.
// Inputs then pass through the same clock, hit tests and AI as a live run.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function duel(actor){
 let foe;
 function check(ok,label){
   if(ok)return;
   const h=hero,e=foe;
   throw Error(label+' '+JSON.stringify({which,place,mode,T,freeze,
     hero:[h.x,h.y,h.hp,h.inv,h.swing,h.intent,h.cut,h.counter],
     enemy:e&&[e.x,e.y,e.hp,e.shield,e.phase,e.cool,e.lineHeight,e.volley],
     shots:shots.map(b=>[b.x,b.y,b.friend])}))
 }
 function tick(n=1){for(let i=0;i<n;i++)update(STEP)}
 function until(ready,n,label){
   for(let i=0;i<n&&!ready();i++)tick();
   check(ready(),label)
 }
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tap(code){key(code,true);tick();key(code,false)}
 function cut(line){
   const direction=line<0?'ArrowUp':line>0?'ArrowDown':null;
   if(direction)key(direction,true);
   tap('KeyX');
   if(direction)key(direction,false);
   check(hero.cut===line&&hero.ground,'Cut selected the wrong line or caused a jump')
 }
 function stage(id,x,y,story=false){
   resetTitle();route=story?4:0;start(actor);arrive(id,x,y);
   hero.inv=0;hero.power=20;foe=null
 }
 function bridge(x=500,story=false){
   stage('viaduct',x,583,story);
   foe=list[0];list=[foe];foe.cool=5;
   check(foe.type==='warden'&&foe.shield>0,'Missing shield bearer')
 }
 function attack(line,story=false){
   bridge(500,story);
   foe.rememberCut=line;foe.cool=0;tick();
   check(foe.phase==='wind'&&!foe.volley&&foe.lineHeight===line,'Missing blade warning');
   render()
 }
 function waitForCut(){
   until(()=>foe.phase==='wind'&&foe.cool<.105,90,'Missed the beat');
   render()
 }
 // Three intentional cuts land in time. Holding a key or missing either
 // opening cut still plays the ordinary animation without stealing the lift.
 for(const style of ['lift','drive','held','miss','late']){
   bridge();
   foe.shield=0;foe.broken=4;foe.hp=foe.max=40;foe.x=style==='miss'?949:590;
   if(style==='held')key('KeyX',true);else tap('KeyX');
   // Bring the target in only after the first stroke's active arc.
   tick(style==='miss'?32:25);
   if(style==='miss')foe.x=590;
   if(style!=='held')tap('KeyX');
   until(()=>hero.combo===2&&hero.lag<.06,65,'Missing second strike');
   render();
   if(style==='late')tick(38);
   const up=style==='lift';
   if(up)key('ArrowUp',true);
   if(style!=='held')tap('KeyX');
   until(()=>hero.combo===3,32,'Missing third strike');
   if(up)key('ArrowUp',false);
   if(style==='held')key('KeyX',false);
   check(hero.finish===(up||style==='drive'),'Incorrect bonus for '+style);
   check(up?hero.vy<0&&!hero.ground:hero.ground,'Footing after '+style);
   // Both heights need the point to come around on the third cut.
   if(up||style==='drive'){
     tick(20);check(foe.max-foe.hp===4,'Finisher landed behind the shoulder');
     tick(3)
   }else tick(19);
   render();
   if(style==='drive'||up)check(foe.max-foe.hp===10,'Wrong three-cut damage for '+style)
 }
 // Turn only pearl-marked rounds. Simulate two simultaneous returns to
 // prevent the weapon from melting a boss by reflecting its entire fan.
 for(const [kind,passage,damage] of [
   ['dart',false,2],['crescent',false,0],['crescent',true,3],
   ['spine',true,0],['harpoon',false,2],['roe',false,2],['shard',false,2],['letter',false,2]
 ]){
   bridge(260);
   foe.shield=0;foe.broken=4;flags.passage=passage;
   for(let j=0;j<2;j++)bolt(foe,365,503+j*4,Math.PI,340,kind);
   tick(3);render();tap('KeyX');tick(9);render();
   check(shots.length===2&&shots.every(b=>b.friend===!!damage),'Eligibility for '+kind);
   if(damage){
     until(()=>foe.hp<foe.max,74,'Return failed for '+kind);tick(10);
     check(foe.max-foe.hp===damage,'Wrong damage from a double '+kind)
   }
 }
 bridge(260);
 const shield=foe.shield;
 tap('KeyZ');
 until(()=>foe.phase==='wind',53,'No reply to a distant shot');
 check(foe.volley&&foe.hp===foe.max&&foe.shield===shield,'Light round bypassed shield');
 until(()=>shots.some(b=>!b.friend&&b.vx<0),90,'Shield bearer did not shoot back');
 bridge();
 key('KeyZ',true);tick(90);
 check(hero.hold>=.97&&foe.shield===shield,'Tap should glance off, charge should build');
 key('KeyZ',false);
 until(()=>foe.shield===0,20,'Charged release failed to spend shield');
 check(foe.hp===foe.max&&foe.broken>0,'One blast both broke shield and dealt damage');
 tick(48);tap('KeyZ');
 until(()=>foe.hp<foe.max,24,'Open guard blocked a follow-up');

 for(const salt of [false,true]){
   bridge();flags.saltEdge=salt;
   hero.combo=2;hero.last=T;tap('KeyX');tick(11);render();
   check(salt?foe.hp<foe.max&&!foe.shield:foe.hp===foe.max&&foe.shield===1,'Violet salt should hook a waiting shield')
 }
 for(const line of [-1,0,1]){
   attack(line);waitForCut();cut(line);
   check(hero.counter&&hero.intent&&foe.phase==='rest'&&foe.openUntil>T&&
     foe.hp<foe.max&&hero.hp===hero.max&&hero.power>30,'Fresh matching cut failed');
   render();
   const hp=foe.hp;
   tick(34);cut(0);tick(16);
   check(hp-foe.hp>=6&&!foe.openUntil,'Opening failed to reward the follow-up');

   attack(line);cut(line);
   until(()=>hero.hp<hero.max,130,'Early cut parried');
   check(!hero.counter&&foe.hp===foe.max,'Early strike crossed the guard');

   attack(line);waitForCut();cut(line===0?1:0);
   until(()=>hero.hp<hero.max,58,'Wrong height stopped a committed attack');
   check(!hero.counter&&foe.hp<foe.max,'An open cut should trade, not parry')
 }
 // Begin early enough for the second automatic swing to land on the beat.
 attack(0);
 until(()=>foe.cool<.419,62,'No early wind-up');
 key('KeyX',true);
 until(()=>hero.swing===2,55,'Held cut did not chain');
 check(!hero.intent&&!hero.counter&&foe.cool<.14,'An automatic cut counted as fresh');
 until(()=>hero.hp<hero.max,42,'Holding the saber parried the warden');
 key('KeyX',false);

 function captain(){
   stage('weighHouse',1538,610);
   foe=list.find(e=>e.captain);
   for(const e of list)if(e!==foe)e.stun=5;
   foe.seen=true;foe.aimX=hero.x;setPhase(foe,'hunt',2);tick();
   check(foe.phase==='wind'&&!foe.volley,'Captain did not commit');
   render()
 }
 captain();tap('KeyZ');
 until(()=>foe.hp<foe.max,22,'Close shot missed the captain');
 check(foe.phase==='wind'&&!foe.volley,'Pistol canceled the captain’s thrust');
 until(()=>hero.hp<hero.max,82,'Committed attack never landed');
 check(hero.max-hero.hp===2,'Captain’s thrust lost its bite');
 captain();waitForCut();cut(foe.lineHeight);
 check(hero.counter&&foe.phase==='recover'&&foe.openUntil>T,'Captain cannot be parried');
 captain();waitForCut();tap('KeyC');tick(58);
 check(hero.x>foe.x&&foe.face===-1&&hero.hp===hero.max,'Captain followed a dash through the blade');

 // Same vertical trajectories below the middle deck and in the gap west
 // of it. The higher start places the muzzle on the other side of the deck.
 for(const x of [736,507]){
   const solid=x===736;
   for(const feet of [610,544]){
     stage('saltPans',x,feet);list=[];
     fireRound(hero,false,[0,-1]);tick(14);
     check(solid?shots.length===0:shots.length===1&&shots[0].y<390,'Pistol vs deck at '+feet)
   }
   stage('saltPans',x,610);list=[];
   bolt(null,x,316,Math.PI/2,400);tick(41);
   check(solid?shots.length===0:shots.length===1&&shots[0].y>390,'Returning fire vs deck')
 }
 attack(0,true);waitForCut();cut(0);tick(16);
 check(hero.counter&&arc.journey.notes.includes('steel')&&decodeRun(snapshot()),'Riposte cannot be saved');
 tap('KeyJ');render();check(mode==='journal','Journal after a riposte');
 return which
}

(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'steel-')),file=path.join(tmp,'duel.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.duel='+duel.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.duel(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'chains, lift, shot families, shield and return fire, three lines, timing, held saber, captain, decks and journal')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

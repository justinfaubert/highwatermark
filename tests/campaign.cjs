// Run after python3 build.py. Playwright is a development-only dependency.
// A temporary copy exposes the fixed clock for keyboard simulations. The released HTML stays intact.
const path=require('node:path'), fs=require('node:fs'), os=require('node:os');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miramar-'));
const qa=path.join(folder,'campaign.html');
const flags=new Set(process.argv.slice(2));
// expedition links the default story, silent fort and long route in a single run.
if(flags.has('expedition'))for(const flag of ['fort','secret','mail'])flags.add(flag);
function assemble(){
 const first=flags.has('fort')?require('./ghost.cjs').hook:'';
 const hook=(flags.has('wide')?'wideView=true;':'wideView=false;')+first+(flags.has('expedition')?require('./first-light.cjs').hook:'')+'window.q=o=>eval(o);window.advance=(s,draw)=>{for(let i=0;i<Math.round(s*120);i++)update(STEP);if(draw)render()};';
 writeGame(qa,hook,{web:flags.has('--web')});
}
function run(opts){
 const q=window.q,readP=()=>q('hero'),room=()=>q('place'),mode=()=>q('mode'),active=()=>q('interaction().active?.tag');
 const clock=performance.now(),log=[],stat={strikes:0,charges:0,shots:0,parries:0,bells:0,dash:0,jumps:0,hurt:0},traces=[];
 let held='',now=0,frame=0;
 const code=k=>({t:'KeyT',j:'Space',e:'KeyE',c:'KeyC',v:'KeyV',x:'KeyX',z:'KeyZ',a:'KeyA',s:'KeyS',w:'KeyW',d:'KeyD',q:'Escape',m:'KeyM',r:'Enter'}[k]);
 const event=(type,k)=>window.dispatchEvent(new KeyboardEvent(type,{code:code(k),bubbles:true,cancelable:true}));
 const set=chars=>{
   for(const k of held)if(!chars.includes(k))event('keyup',k);
   for(const k of chars)if(!held.includes(k))event('keydown',k);
   held=chars
 };
 const seen=new WeakSet(),parried=new WeakSet();
 function step(chars,dt=.1){
   const p=readP();
   let prev=p&&{hp:p.hp,swing:p.swing,dash:p.dash,pow:p.power,hold:p.hold};
   if(chars.includes('j')&&!held.includes('j'))stat.jumps++;
   set(chars);
   window.advance(dt,opts.visual&&frame%3===0);
   if(p&&prev){
     if(p.dash&&!prev.dash)stat.dash++;
     if(p.power<prev.pow-75)stat.bells++;
     if(p.hp<prev.hp)stat.hurt++;
     if(p.swing!==prev.swing)stat.strikes++;
     for(let z of q('shots')){
       if(z.friend&&z.mine&&!seen.has(z)){seen.add(z);stat.shots++;if(z.heavy)stat.charges++}
       else if(z.friend&&!z.mine&&!parried.has(z)){parried.add(z);stat.parries++}
     }
   }
   now+=dt;frame++;
 }
 const tap=(k,dt=.033)=>{step(k,dt);set('')};
 const mark=(text,extra='')=>{
   const p=readP();
   const row=[Math.round(now*10)/10,room(),text,p&&[Math.round(p.x),Math.round(p.y),'hp'+p.hp,'gold'+q('coins'),q('caught')+'K',active()||'-'].join('/'),extra].join(' ');
   log.push(row)
 };
 function test(value,why){
   if(!value){mark('FAILED '+why,'mode='+mode());throw Error(why)}
 }
 function go(input,condition,limit=12,dt=.1){
   const until=now+limit;
   while(!condition()&&now<until){
     test(mode()!=='dead','Player killed while navigating');
     step(typeof input==='function'?input():input,dt)
   }
   set('');test(condition(),'Timeout on '+String(condition))
 }
 function use(tag,where){
   test(active()===tag,'Missing '+tag);
   tap('e');
   if(where)test(room()===where,'Expected '+where+' via '+tag);
   mark(tag);
 }
 function talk(){test(mode()==='talk','Expected dialogue');tap('q')}
 function walk(x,dead=16){
   const p=readP(),orig=room();
   go(()=>p.x<x?'d':'a',()=>Math.abs(p.x-x)<dead||room()!==orig,13,.075);step('',.25);
   test(room()===orig,'Walk left '+orig);
 }
 function platform(x,y,tag){
   walk(x,18);const p=readP();
   if(p.y>y+55){
     if(!p.ground)go('',()=>p.ground,2);
     step('j',.38);step('',.034);step('j',.46);step('',.72);
   }
   if(p.y<y-85&&p.ground){tap('sj');step('',.65)}
   if(tag)test(active()===tag,'Could not reach '+tag+' at '+x+','+y);
 }
 function moveRoom(next){
   const prev=room();go('d',()=>room()!==prev,15,.15);
   test(room()===next,'Expected '+next+' after '+prev);mark('Walked east')
 }
 const dist=(p,e)=>Math.hypot(p.x-e.x,p.y-e.y-79);
 let repeats=0; // opponents met again after a retry
 function combat(keep=()=>true){
   const orig=room(),start=now,tk=q('caught'),prevHP=readP().hp;
   let retries=0,first=true,t0=0,latched=0,cycle=0,base=tk;
   const p=readP();
   while(q('live()').some(keep)){
     test(room()===orig,'Accidental exit while fighting '+orig);
     test(now-start<110,'Combat timed out');
     if(mode()==='dead'){
       mark('Retry '+(++retries));repeats+=q('caught')-base;base=q('caught');
       test(retries<=3,'Combat too hard in '+orig);
       tap('r');step('',.05);continue
     }
     const enemies=q('live()').filter(keep).sort((a,b)=>dist(p,a)-dist(p,b));
     const target=enemies[0],dx=target.x-p.x,ax=Math.abs(dx),dy=target.y+77-p.y;
     const boss=target.type==='regent',w=target.type==='warden',m=target.type==='moth';
     const steer=dx>0?'d':'a';
     if(boss&&target.pattern!==latched){latched=target.pattern;mark('Pattern '+latched,'Regent HP '+target.hp)}
     const stuck=p.x<114&&dx<0||p.x>q('span()')-114&&dx>0;
     let chars='';
     const danger=enemies.find(e=>e.phase==='wind'&&!e.volley&&e.cool<.18&&dist(p,e)<(e.type==='regent'?390:298));
     if(danger&&!p.cool&&!p.hurt&&!p.toll&&!stuck&&p.x>240&&p.x<q('span()')-240){
       chars=(danger.x>p.x?'d':'a')+'c'
     }else if(q('flags.bell')&&p.power>=100&&!p.hurt&&(!boss||target.hp>7)&&ax<515&&!q('pulse')&&!held.includes('v')){
       chars='v'
     }else{
       const inMelee=ax<(boss?213:157)&&Math.abs(dy)<(boss?142:w?122:109);
       if(!stuck&&(ax>(inMelee?106:122)||Math.sign(dx)!==p.face&&ax>38))chars+=steer;
       if(p.wet&&Math.abs(dy)>72)chars+=dy>0?'s':'w';
       else if(!p.wet){
         if(dy<-106&&ax<321&&(p.ground||p.vy<-90&&held.includes('j')))chars+='j';
         else if(dy>135&&p.ground&&p.y<q('rooms[place].floor')-25)chars+='sj';
       }
       const nearDart=q('shots').some(b=>!b.friend&&dist(p,b)<173);
       if(p.charging&&p.hold<.985)chars+='z';
       else if(inMelee||nearDart)chars+='x';
       else if(!p.charging&&!held.includes('z'))chars+='z';
       if(stuck&&Math.sign(dx)!==p.face&&!p.dash&&p.x>51&&p.x<q('span()')-51)chars+=steer;
       if(!p.wet&&chars.includes('j')&&!p.ground&&dy>0)chars=chars.replace('j','');
     }
     if(opts.trace&&cycle++%2===0)mark(chars,[target.type,target.hp,Math.round(dx),Math.round(dy),p.face,target.phase].join('/'));
     step(chars,.117);
   }
   set('');step('',.75);
   test(room()===orig,'Combat ended after leaving '+orig);
   mark('Cleared '+(q('caught')-tk)+' opponents in '+(now-start).toFixed(1)+'s','from '+prevHP+' hearts');
 }
 function hunt(linked){
     const p=readP(),kills=q('caught'),tr=()=>[Math.round(p.vx),Math.round(p.vy),p.ground?'ground':p.wet?'swim':'air'].join('/');
     const deep=e=>e.type==='pike'||e.type==='ray';
     const foes=()=>q('live()').map(e=>[e.type,Math.round(e.x),Math.round(e.y),e.hp].join('/')).join(' ');
     if(!linked){
       go(()=>p.x<445?'ds':'s',()=>p.wet,4,.05);mark('Dived',foes());
       go('s',()=>p.y>2110,3,.04);
     }
     test(q('live()').filter(deep).length===4,'Missing dive targets');
     combat(deep);test(q('arc.water')&&q('caught')===kills+4,'Postbag stayed locked');
     go(()=>Math.abs(p.x-746)>36?(p.x<746?'ds':'as'):'s',()=>active()==='boots',7,.05);
     use('boots');talk();test(mode()==='play'&&q('flags.boots&&flags.bell'),'Failed to get boots');
     mark('Equipped',JSON.stringify(q('flags')));
     go(()=>Math.abs(p.x-480)>25?(p.x<480?'dw':'aw'):'w',()=>p.y<1970,9,.05);
     mark('Jet',tr());step('wj',.05);
     go(()=>p.x>672?'j':'dj',()=>!p.wet&&(p.wallTime>0||p.ground),3,.025);mark('Breach',tr());
     test(q('arc.breach'),'Missed the central jet');
     const startClimb=now;
     let lastKick=-1;
     // Jump from the right balcony. Let the boots carry the hero across each gap.
     while(!(p.y<=600&&p.ground)){
       test(mode()==='play','Lost while climbing');
       test(now-startClimb<22,'Wall climb timeout');
       let key='';
       const side=p.x<480?'a':'d';
       const near=p.wallTime>0;
       if(near&&now-lastKick>.4&&p.y>610){
         set('');key='jx';lastKick=now;mark('Wall kick',tr());
       }else if(p.ground){
         set('');key=side+'jx';mark('Ledge',tr());
       }else if(p.y<610)key='jx'+(p.x>590?'a':p.x<370?'d':'');
       else if(now-lastKick<.70)key='jx';
       else key=side+'x';
       if(opts.trace&&frame%4===0)mark(key,tr());
       step(key,.025);
     }
     set('');mark('Summit after '+q('arc.kicks')+' kicks',foes());
     test(q('arc.kicks>=3&&arc.mid'),'Wall climb or checkpoint bypassed');
     combat();test(q('arc.upper&&flags.familiar&&flags.split')&&q('caught')===kills+7,'Missing Postmaster reward');
     walk(480);use('summons');talk();test(room()==='court','Court failed to load');
     test(q("live().some(e=>e.type==='addressee')"),'No final boss');mark('Court',foes());
     combat();test(q('flags.won')&&q('caught')===kills+8,'Expected eight hunt defeats and a victory');walk(480);
     use('seal');talk();
 }
 function supper(){
   if(!opts.fort)tap('t');
   atQuay();
   walk(962);use('ferry','lowerBell');
   if(opts.expedition){walk(802);use('loft','loft');walk(53);use('bell','lowerBell')}
   walk(324);use('alma');talk();
   walk(92);use('cup');talk();walk(893);use('return','liria');
   walk(63);use('west','shore');walk(182);use('pier');
   step('',1.32);use('pier');step('',4.9);talk();
   walk(896);use('east','liria');walk(939);use('ferry','lowerBell');
   walk(578);use('bowls');talk();test(q('flags.cup&&arc.liria.cup===3'),'No place at supper');
   walk(889);use('return','liria');moveRoom('emporium');moveRoom('viaduct')
 }
 function atQuay(){test(room()==='liria'&&q('route')===(opts.expedition?4:0),'No town start')}
 function returnForSupper(){
   walk(60);use('west','liria');atQuay();
   walk(962);use('ferry','lowerBell');walk(578);use('bowls');talk();
   test(q('arc.liria.cup===4'),'Missing guest');
   walk(886);use('return','liria');walk(58);use('west','shore');
   walk(185);use('pier');test(mode()==='choice','No passage');tap('e');
   test(room()==='undertow','No shortcut from the sea');
   mark('Back via Santa Liria')
 }
 function path(high){
   const atrium=room()==='atrium';
   if(high)platform(atrium?775:857,atrium?300:293,'high');
   else platform(atrium?1360:1725,580,'low');
   use(high?'high':'low',high?'belfry':'undertow');
   combat();
   if(!high&&opts.mail){
     const swimTo=(tag,x,y)=>go(()=>{
       const p=readP(),dx=x-p.x,dy=y-p.y;
       return (Math.abs(dx)<24?'':dx>0?'d':'a')+(Math.abs(dy)<33?'':dy>0?'s':'w')
     },()=>active()===tag,20,.025);
     swimTo('mailHatch',2240,538);use('mailHatch','shaft');hunt(true);
     test(room()==='emporium'&&q('arc.delivered'),'Delivery failed');
     if(opts.town)returnForSupper();
     else {
       use('freight','shaft');swimTo('mailHatch',167,2670);
       use('mailHatch','undertow');mark('Back at Procession')
     }
   }
   moveRoom(high?'aviary':'ossuary');combat();
   if(high&&opts.secret){
    platform(1510,253,'secret');use('secret','fontaine');
    walk(750);use('heart');test(q('flags.harp'),'Pearl not gained');walk(135);use('home','aviary')
   }
   if(high)platform(2490,378,'fork');else walk(2590,37);
   use('fork');talk();
   test(q(high?'arc.north':'arc.south'),'Missing fork');
   if(high){
     step('z',.72);step('',.1);
     test(q('shots.some(b=>b.small)'),'Charged shot did not split');
     mark('Split shot');
   }
   if(active()!=='shortcut')walk(2697,27);
   use('shortcut','organ');combat()
 }
 try{
   if(opts.shaft){
     tap('m');if(opts.silvio)tap('d');
     test(q('route')===4,'First Light should open by default');for(const k of 'vdsssr')tap(k);test(q('route')===3,'No Service Shaft');
     tap('r');if(mode()==='talk')talk();step('',.15);mark('Start');
     const p=readP();
     test(room()==='shaft'&&Math.abs(p.y-1730)<5&&Math.abs(p.x-214)<6,'Wrong room/spawn');
     test(q('which')===(opts.silvio?'silvio':'celia'),'Wrong hero');
     tap('q');test(mode()==='pause','Pause broken');tap('q');test(mode()==='play','Resume broken');
     hunt(false);test(mode()==='end','Missing end');mark('End',q('arc.returns')+' returned letters');
   }else{
     if(opts.fort){
       test(q("arc.fort.quiet===10&&flags.mantle")&&room()==='liria','Fort handoff');
       mark('From the salt boat');
       if(opts.expedition){
         walk(1690);use('nets');talk();walk(395);
         if(active()!=='cat')walk(q('liriaCatX()'));
         use('cat');tap('e');talk();step('',5.6);
         walk(444);use('soundDoor','soundings');
         walk(400);use('lesson');talk();
         for(const key of ['x','wx','sx','sx','wx','x']){
           go('',()=>q('list[0].phase==="wind"&&list[0].cool<.11'),4,.025);
           tap(key);step('',.17);
           if(mode()==='talk'){talk();step('',.47)}
           if(key==='sx'&&q('flags.passage&&!list[0].practising&&!flags.counterstroke')){
             use('lesson');talk()
           }
         }
         test(q('flags.counterstroke&&flags.passage'),'Captain did not teach Second point');
         walk(59);use('west','liria');mark('Back at the blue stair')
       }
     }else{
       tap('m');if(opts.silvio)tap('d');for(const k of opts.watch?'vdssr':'vdr')tap(k)
     }
     if(opts.town)supper();else tap('r');
     if(mode()==='talk')talk();step('',.15);mark('Start');test(room()===(opts.watch?'watch':'viaduct'),'Wrong starting room');
     if(opts.watch){
       for(let i=1;i<=5;i++){
         test(q('arc.wave')===i,'Watch did not advance to '+i);
         combat();
         go('',()=>q('arc.wave')===i+1,4,.2)
       }
       mark('Wave 6');tap('q');test(mode()==='pause','Watch pause broken')
     }else{
       if(opts.rich){
         go('a',()=>room()==='emporium',3);
         test(!q('interaction().a.some(z=>z.tag==="home")'),'Unopened Orpheum shortcut');
         moveRoom('viaduct');
       }
       step('z',.23);mark('Tap round');
       step('z',.55);step('',.13);mark('Charged round');
       combat();
       if(opts.rich){platform(1478,263,'chest');use('chest')}
       moveRoom('atrium');
       if(opts.rich){
         platform(1125,300,'shopdoor');use('shopdoor','emporium');
         walk(190);use('shop');tap('s');tap('e');tap('q');test(q('flags.saber'),'No enhanced saber');
         test(q('coins>=85'),'Gold after saber purchase');
         use('shop');tap('s');tap('s');tap('s');tap('e');tap('q');
         test(q('flags.rights'),'Missing toll rights');
         walk(620);use('home','atrium');
       }
       if(opts.town&&!opts.rich)walk(1500); // See the far side of the Orpheum before taking the low door.
       path(!opts.low);path(opts.low);
       test(q('arc.north&&arc.south'),'Missing fork');
       moveRoom('crown');combat();
       if(opts.rich){platform(1090,239,'chest');use('chest')}
       moveRoom('throne');combat();test(q('flags.won'),'No win flag');walk(480);
       use('seal');talk();test(mode()==='end','No ending');mark('End');
       test(q('caught')-repeats===(opts.mail?73:65),'Unexpected enemy total');
       if(opts.rich&&opts.secret)test(q('visited.length')===(opts.mail?13:11)+(opts.town?3:0)+(opts.fort?2:0)+(opts.expedition?6:0),'Missed a room');
       if(opts.town&&opts.secret&&opts.mail)test(q('Object.keys(arc.cells).length')===(opts.expedition?66:opts.fort?40:36),'Incomplete map '+q('Object.keys(arc.cells).join(",")'));
     }
   }
   return {ok:true,log,stat,summary:{elapsed:q('elapsed'),deaths:q('deathCount'),flags:q('flags'),visited:q('visited'),best:q('arc.best'),cells:q('Object.keys(arc.cells).length')}};
 }catch(err){
   return {ok:false,log,stat,error:err.stack,foes:q('live()').map(z=>[z.type,Math.round(z.x),Math.round(z.y),z.hp,z.phase,z.shield]),flags:q('flags'),hero:readP()};
 }finally{set('')}
}
(async()=>{
 let browser;
 try{
   assemble();
   const options={headless:true};
   if(process.env.CHROME)options.executablePath=process.env.CHROME;
   browser=await chromium.launch(options);
   const page=await browser.newPage({viewport:{width:1200,height:830}}),errors=[];
   page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
   await page.addInitScript(()=>{
     // Seed only test randomness and advance simulation time explicitly.
     let seed=120;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     window.requestAnimationFrame=()=>1
   });
   await page.goto(pathToFileURL(qa).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   const opts=Object.fromEntries(['secret','silvio','low','watch','rich','visual','trace','shaft','mail','town','fort','expedition'].map(s=>[s,flags.has(s)]));
   if(opts.expedition){
     const start=await page.evaluate(require('./first-light.cjs').play,{hero:Number(opts.silvio),expedition:true});
     console.log(start.which,'from the first watch to the salt boat',start.T);
   }
   if(opts.fort){
     opts.town=true;
     const fort=await page.evaluate(require('./ghost.cjs').replay,opts.silvio);
     console.log(fort.log.join('\n'))
   }
   const {ok,log,...result}=await page.evaluate(run,opts);
   console.log(log.join('\n'));console.log(ok?'PASS':'FAIL',JSON.stringify(result,null,1));
   if(!ok||errors.length)process.exitCode=1
 }finally{
   if(browser)await browser.close();
   fs.rmSync(folder,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1});

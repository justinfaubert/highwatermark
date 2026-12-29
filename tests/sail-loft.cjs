// The passenger and cargo persist on both sides of a crossing.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function visit(actor){
 function check(result,label){
   if(!result)throw Error(label+' '+JSON.stringify([place,mode,hero.x,hero.y,interaction().active?.tag,
     arc.liria.cat,coins]))
 }
 function step(n=1){for(let i=0;i<n;i++)update(STEP);render()}
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tap(code='KeyE',n=2){key(code,true);step(n);key(code,false)}
 function walk(x){
   const d=x-hero.x;
   if(Math.abs(d)>2)tap(d<0?'KeyA':'KeyD',Math.round(Math.abs(d)*120/(actor?384:370)));
   step(33);check(Math.abs(hero.x-x)<10,'walk to '+x)
 }
 function use(tag){check(interaction().active?.tag===tag,'missing '+tag);tap()}
 function skip(){check(mode==='talk','expected speech');tap('Escape')}
 function waitFor(fn,label){
   for(let n=0;n<330&&!fn();n++)update(STEP);
   check(fn(),label);render()
 }
 function play(){
   const saved=decodeRun(snapshot());check(saved,'invalid record');
   resumeSnapshot(saved);check(mode==='pause','resume');tap('Escape')
 }

 resetTitle();route=4;start(actor);
 Object.assign(arc.journey,{down:true,rung:true,nextWatch:T+230,watch:1,strokeAt:T,litAt:T});
 if(!wideView)tap('KeyB');
 arrive('liria',384,584,-1);T=14.76;step();
 check(c.width===1280,'wide quay');
 walk(1690);use('nets');skip();walk(400);if(interaction().active?.tag!=='cat')walk(liriaCatX());
 use('cat');tap();skip();
 const cat=()=>arc.liria.cat;
 step(925);walk(965);
 waitFor(()=>cat()?.act==='leap','jump onto skiff');step(27);play();
 waitFor(()=>cat()?.act==='boat','board');use('ferry');
 check(c.width===960&&cat().at==='lowerBell'&&cat().act==='ashore','ferry trip');
 waitFor(()=>cat().act==='thread','stalk');play();
 waitFor(()=>arc.liria.lace,'missing lace');
 step(1770);
 check(cat().ate&&cat().played&&cat().act==='home','missed meal or passage home');
 walk(802);use('loft');step(22);
 check(place==='loft'&&c.width===1280,'sail loft');
 // Native client coords at the edge of the wide view must hit the right person.
 walk(218);
 const r=c.getBoundingClientRect();
 c.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',button:0,
   clientX:r.left+r.width*212/1280,clientY:r.top+r.height*501/720}));
 check(mode==='choice'&&liriaChoice.title==='Nera','touch cobbler');
 const initial=coins;tap();
 check(worn('cork')&&coins===initial-12,'apprentice discount');play();
 tap('KeyI');check(mode==='wardrobe','no gear');
 const i=wardrobeItems(0).findIndex(row=>row.id==='cork');check(i>=0,'no cork');
 for(let k=0;k<i;k++)tap('ArrowDown');
 tap();tap('Escape');play();check(!worn('cork')&&flags.cork,'stow soles');
 walk(642);use('log');skip();
 walk(1077);check(arc.cells.loft0&&!arc.cells.loft1,'extra cell');
 use('baltasar');tap();tap();check(coins===initial-12&&arc.liria.freight==null,'short of gold');
 coins+=18;use('baltasar');tap('ArrowDown');tap();tap();play();
 check(arc.liria.freight===1&&coins===initial-14,'contract');
 const raw=JSON.parse(snapshot());raw.arc.liria.freight=3;
 check(!decodeRun(JSON.stringify(raw)),'bogus route');
 raw.arc.liria.freight=1;raw.arc.liria.cat.act='absent';
 check(!decodeRun(JSON.stringify(raw)),'bogus passenger');
 use('baltasar');skip();check(!arc.liria.paid,'premature payout');
 arc.cleared.aviary=true;use('baltasar');tap();play();use('baltasar');skip();
 check(arc.liria.paid&&coins===initial+28,'cargo paid twice');
 tap('KeyB');check(c.width===960,'classic');walk(59);use('bell');
 walk(893);use('return');check(cat().at==='liria','lost on way home');
 step(430);check(cat().act!=='boat','no second walk');
 walk(773);use('whistle');walk(959);step(570);check(cat().act==='boat','call');
 use('ferry');use('return');check(cat().at==='lowerBell','left too early');
 step(2350);use('ferry');walk(890);use('return');check(cat().visits===2&&cat().at==='liria','pickup');
 // A late lace pays the same six gold once, even if the player already
 // bought the soles. The cargo stays delivered if the gallery is replayed.
 arrive('loft',214,566,1);
 const purse=coins;
 arc.liria.lacePaid=false;use('nera');tap();play();use('nera');skip();
 check(coins===purse+6&&arc.liria.lacePaid,'apprentice wages');
 // Repeat one physical aim point on both sides of the lens at three
 // camera positions. The pad and UI are independent of the atlas origin.
 if(!wideView)tap('KeyB');
 for(const x of [134,1440,2740]){
   arrive('viaduct',x,583,1);render();
   const rect=c.getBoundingClientRect();
   for(const screen of [42,1230]){
     const e={clientX:rect.left+screen*rect.width/1280,clientY:rect.top+331*rect.height/720};
     mouseSight(e);
     const [ux,uy]=aimVector(hero),[ox,oy]=sightOrigin(hero);
     const dx=screen+leftEdge()-ox,dy=331-oy;
     check(Math.abs(ux*dy-uy*dx)<.001&&dx*ux+dy*uy>0,'wide pointer');
   }
 }
 arrive('saltPans',890,610,1);render();
 const f=c.getBoundingClientRect();
 mouseSight({clientX:f.left+f.width*(hero.x-leftEdge()+372)/1280,clientY:f.top+f.height*.6});
 flingCoin();
 check(Math.abs(arc.fort.coin.vx*.78-372)<.01,'wide coin distance');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'loft-')),file=path.join(tmp,'visit.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.visit='+visit.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.visit(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'outward & return crossings, touch, cargo, cork, reloads, aiming and coin range at wide width')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

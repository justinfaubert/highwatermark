// Side trip and consequences in the production simulation. Stage the walk
// from the roof and the fort outcome here. campaign.cjs walks both in full.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function visit(actor){
 function check(result,label){
   if(!result)throw Error(label+' '+JSON.stringify([place,mode,hero.x,hero.y,interaction().active?.tag,
     list[0]?.phase,list[0]?.score,list[0]?.feedback,hero.cut,hero.intent]))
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
 function respond(line,mouse=false){
   waitFor(()=>list[0].phase==='wind'&&list[0].cool<.106,'blue beat');
   if(mouse){
     const rect=c.getBoundingClientRect();
     const send=(event,buttons)=>c.dispatchEvent(new PointerEvent(event,{pointerType:'mouse',button:2,buttons,
       clientX:rect.left+rect.width*535/960,clientY:rect.top+rect.height*(475+line*42)/720}));
     send('pointerdown',2);send('pointerup',0);step()
   }else{
     if(line)key(line<0?'ArrowUp':'ArrowDown',true);
     tap('KeyX');
     if(line)key(line<0?'ArrowUp':'ArrowDown',false)
   }
   step(inSchool()?32:13)
 }
 resetTitle();route=4;start(actor);
 Object.assign(arc.journey,{down:true,rung:true,nextWatch:T+230,watch:1,strokeAt:T,litAt:T});
 arrive('liria',384,584,-1);T=14.76;step();
 check(!interaction().a.some(z=>z.tag==='soundDoor'),'secret open too soon');
 use('cat');check(lines[0][1].includes('PEANUT'),'collar');skip();
 walk(1690);use('nets');skip();walk(400);if(interaction().active?.tag!=='cat')walk(liriaCatX());
 use('cat');tap();check(lines[0][0]==='Peanut','wrong cat');skip();
 const fedAt=liriaCatX();step(115);check(fedAt===liriaCatX(),'teleported while eating');
 play();step(640);check(liriaCatX()===315,'did not settle');
 hero.hp--;walk(315);use('cat');skip();check(hero.hp===hero.max,'no purr');
 walk(444);use('soundDoor');check(inSchool()&&!list[0].captain,'school');
 walk(116);use('book');skip();walk(286);use('glass');step(84);play();step(190);
 check(flags.reply&&arc.journey.notes.includes('window'),'reply missed');
 walk(56);use('west');walk(602);tap('Space',108);step(19);use('tesa');
 check(flags.nameLight,'Birdy does not know Ada');skip();
 key('KeyS',true);tap('Space');key('KeyS',false);step(122);
 walk(444);use('soundDoor');walk(287);use('glass');step(347);
 check(arc.journey.notes.includes('knockBack'),'window forgot Birdy');
 walk(862);use('tunnel');skip();check(inSchool(),'gate open too soon');
 walk(420);use('lesson');skip();step(64);
 tap('KeyZ',18);check(!hero.charging&&!shots.length,'practice gun');
 waitFor(()=>list[0].phase==='wind','lesson begins');tap('KeyX');step(14);
 check(list[0].feedback==='Early','early hit');
 respond(-1);check(!list[0].score&&list[0].feedback==='Wrong height','wrong height counts');
 respond(0);check(list[0].score===1,'first mark');play();
 respond(-1,true);check(list[0].score===2,'fast right click');
 respond(1,true);skip();check(flags.passage&&!flags.counterstroke,'normal lesson');
 check(hero.hp===hero.max&&coins===20&&!caught,'training farms or wounds');
 walk(860);use('tunnel');check(place==='atrium','east link');use('soundDoor');
 check(inSchool(),'west link');play();
 arc.fort=newWatch();arc.fort.charter='boat';
 arc.fort.weighHouse.out[4]={quiet:false};arrive('soundings',420,555);
 check(!list[0].captain,'fallen teacher');
 arc.fort.weighHouse.out[4].quiet=true;arrive('soundings',420,555);
 check(list[0].captain,'no teacher');use('lesson');skip();
 respond(1);respond(1);check(!list[0].score,'captain should reset marks');
 respond(1);respond(-1);respond(0);skip();step(45);play();
 check(flags.counterstroke&&arc.journey.notes.includes('counterstroke'),'technique forgotten');
 arrive('viaduct',500,583,1);
 const a=list[0];list=[a];recruit('warden',830,503,5);
 a.rememberCut=0;a.cool=0;step();respond(0);check(!!shots.find(b=>b.counter),'no second point');
 play();step(48);
 check(list[0].hp===list[0].max-5&&list[1].hp===list[1].max-6,'second point did not pass through first');
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'soundings-')),file=path.join(tmp,'visit.html');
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
     console.log('PASS',who,'Peanut, pilot, glass, Birdy, saved lesson, second point, passage and return')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

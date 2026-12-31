const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// A first clue at sea, a second on the hill. Preserve what a player
// did with the original, including journeys made before the lamp existed.
function sixthTest([actor,wide]){
 const check=(v,msg)=>{if(!v)throw Error([msg,mode,place,hero?.x,hero?.y,which,wide].join())};
 function tick(n=1){while(n-->0)update(STEP)}
 function tap(k='use'){press.add(k);tick()}
 function save(){
   const raw=snapshot();render();check(raw===snapshot(),'drawing changed save');
   check(!!decodeRun(raw),'valid export');return raw
 }
 function restore(raw){resumeSnapshot(decodeRun(raw));resume()}
 function legacy(raw){
   const before=JSON.parse(raw);delete before.arc.journey.home.six.proof;
   restore(JSON.stringify(before));check(state().proof===false,'legacy brake')
 }
 function proof(material){
   arrive('relay',263,584);tap();
   check(closeWork?.kind==='proof'&&plateWords(closeWork,arc.journey.home)[0]===material,'lamp ' + material);
   tap();check(!state().proof,'cannot read a dislocated strip');
   for(let i=0;i<3;i++){tap('right');tick(18);render()}
   tap();check(state().proof&&mode==='inspect','in register');
   tap('left');check(closeWork.i===3,'no sliding during playback');
   const calls=[],answers=[];
   for(let i=0;i<23;i++){
     while(closeWork.beat<i)tick();
     if(proofCalls.includes(i))calls.push(i);
     if(proofReplies.includes(i))answers.push(i);
     if(i%3===0)render()
   }
   check(calls.join()==='0,1,6,7,12,13,18,19'&&answers.join()==='3,9','two unanswered calls');
   tick(96);tap();check(closeWork.beat===0,'replay');tap('pause');
   restore(save());tap();check(mode==='choice','release the cage');
   pickLiria(0);check(place==='sixth'&&hero.ground,'dry landing');render();
   tap();pickLiria(0);check(place==='relay'&&hero.ground,'cage return');save()
 }
 function scrap(keep){
   arrive('arsenal',3654,1160);const had=coins;tap();pickLiria(1);
   check(mode==='choice'&&liriaChoice.options[0][0].includes('Keep'),'destruction requires confirmation');
   pickLiria(0);check(state().strip==='pocket'&&coins===had+14,'decline to sell');
   tap();pickLiria(1);pickLiria(1);nextLine(true);
   check(state().strip==='scrap'&&coins===had+44&&state().proof===keep,'pier purse and scrap');
   restore(save());tap();check(coins===had+44&&list.length===0,'no duplicate rewards');pickLiria(0);
   check(place==='azul','return main');
   arrive('relay',263,584);tap();
   if(keep){check(mode==='choice'&&liriaChoice.options.length===2,'ride only');pickLiria(0)}
   else{check(mode==='talk','lost access');nextLine(true)}
 }
 const state=()=>arc.journey.home.six;
 resetTitle();flush();route=4;selected=actor;wideView=wide;
 if(wide){controller=true;tap('attack');tap('down');tap('jump')}else tap('yardVisit');
 check(onDock(),'harbour shortcut');controller=false;sight.triggers=0;
 const early=JSON.parse(save());early.arc.journey.home.six.proof=true;
 check(!decodeRun(JSON.stringify(early)),'cage before retrieval');
 arrive('relay',263,584);tap();check(mode==='talk','locked before diving');nextLine(true);
 arrive('arsenal',563,1160);tap();check(state().met,'line tender');nextLine(true);
 arrive('arsenal',3450,2091);tap();check(place==='sixth','underwater tunnel');
 arrive('sixth',1369,584);tap();check(closeWork?.kind==='dogs','capstan');
 for(let turn=1;turn<=3;turn++){
   render();tick(48);tap();check(state().cut===turn,'turn '+turn);
   if(turn===1){tap('pause');legacy(save());tap()}
   if(turn===2){
     const text=plateWords(closeWork,arc.journey.home)[1];
     check(text.includes(actor?'blotter':'thumb'),'different involuntary habits')
   }
 }
 tick(48);tap();check(mode==='play'&&state().strip==='pocket','witness strip');
 const branch=save(),bad=JSON.parse(branch);
 bad.arc.journey.home.six.cut=1;check(!decodeRun(JSON.stringify(bad)),'early evidence rejected');
 legacy(branch);
 arrive('arsenal',552,1160);tap();pickLiria(0);nextLine(true);
 check(state().strip==='pocket','a question alone keeps the strip');
 tap();pickLiria(1);nextLine(true);
 const given=save();restore(given);check(state().strip==='witness','Gaspar keeps strip');
 legacy(given);proof('Oiled paper');check(state().strip==='witness','copy uses paper');
 restore(branch);arrive('arsenal',3310,1160);flags.divingMain=true;
 T=Math.ceil(T/5.6)*5.6+4.876;list[0].x=3310;tick(2);
 check(hero.vy<0&&list[0].shield===0,'pressure plate breaks guard');save();
 for(const e of list)damageFoe(e,40,true,'blast');
 tick(40);check(state().rakers===3,'pier won');
 const pier=save();
 scrap(false);const sold=coins;
 legacy(save());check(state().strip==='scrap'&&coins===sold,'earlier sale stands');
 restore(pier);proof('On the slide');scrap(true);
 arrive('heights',484,1152);const h=arc.journey.home;h.high.sheet=true;
 tap();check(closeWork?.kind==='glassPrint','second photograph');render();tap();tap('pause');
 talkBelen(h);nextLine(true);
 check(arc.journey.notes.includes('sixDance')&&!h.high.photo,'weddings independent');
 save();return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sixthTest-')),file=path.join(tmp,'sixthTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.sixthTest='+sixthTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href,{timeout:web?30000:90000});
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.sixthTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'lock, proof lamp, wire cage, legacy choices, pressure grate, foundry, photographs')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

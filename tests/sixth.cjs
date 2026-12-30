const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// The same events are incriminating in different ways for each protagonist.
function sixthTest([actor,wide]){
 const check=(v,msg)=>{if(!v)throw Error([msg,mode,place,hero?.x,hero?.y,which,wide].join())};
 function tick(n=1){while(n-->0)update(STEP)}
 function tap(k='use'){press.add(k);tick()}
 function save(){
   const raw=snapshot();render();check(raw===snapshot(),'drawing changed save');
   check(!!decodeRun(raw),'valid export');return raw
 }
 function restore(raw){resumeSnapshot(decodeRun(raw));resume()}
 const state=()=>arc.journey.home.six;
 resetTitle();flush();route=4;selected=actor;wideView=wide;
 if(wide){controller=true;sight.triggers=2;tap('attack')}else tap('yardVisit');
 check(onDock(),'harbour shortcut');controller=false;sight.triggers=0;
 save();
 arrive('arsenal',563,1160);tap();check(state().met,'line tender');nextLine(true);
 arrive('arsenal',3450,2091);tap();check(place==='sixth','underwater tunnel');
 arrive('sixth',1369,584);tap();check(closeWork?.kind==='dogs','capstan');
 for(let turn=1;turn<=3;turn++){
   render();tick(48);tap();check(state().cut===turn,'turn '+turn);
   if(turn===1){tap('pause');restore(save());tap()}
 }
 tick(48);tap();check(mode==='play'&&state().strip==='pocket','witness strip');
 const branch=save(),bad=JSON.parse(branch);
 bad.arc.journey.home.six.cut=1;check(!decodeRun(JSON.stringify(bad)),'early evidence rejected');
 arrive('arsenal',552,1160);tap();pickLiria(0);nextLine(true);
 restore(save());check(state().strip==='witness','Gaspar keeps strip');
 restore(branch);arrive('arsenal',3310,1160);flags.divingMain=true;
 T=Math.ceil(T/5.6)*5.6+4.876;list[0].x=3310;tick(2);
 check(hero.vy<0&&list[0].shield===0,'pressure plate breaks guard');save();
 for(const e of list)damageFoe(e,40,true,'blast');
 tick(40);check(state().rakers===3,'pier won');
 arrive('arsenal',3654,1160);const had=coins;tap();pickLiria(1);nextLine(true);
 check(state().strip==='scrap'&&coins===had+44,'pier purse and scrap');
 restore(save());tap();check(coins===had+44&&list.length===0,'no duplicate rewards');pickLiria(0);
 check(place==='azul','return main');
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
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.sixthTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'lock, witness, pressure grate, foundry, photographs')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

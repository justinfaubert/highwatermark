// CHROME=/usr/bin/chromium node tests/at-table.cjs [--web]
// Interactions run on the fixed game clock. Capture foley requests before
// the audio device so this also works in a silent browser.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');

function tableTest([actor,wide]){
 let h;
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,hero?.x,h?.t,h?.seat,h?.guest]))};
 window.bells=[];window.tickIndex=0;
 const sounds=id=>window.bells.filter(x=>x[0]===id).map(x=>x[1]);
 function tick(n=1){while(n-->0){window.tickIndex++;update(STEP)}}
 function tap(key){press.add(key);tick()}
 function here(x,f=1){flush();arrive('supper',x,584,f);tick(4)}
 function save(){
   const s=snapshot();render();check(snapshot()===s,'render changed play');
   check(decodeRun(s),'valid snapshot');return s
 }
 function load(s){
   const obj=decodeRun(s);check(obj,'decode');resumeSnapshot(obj);resume();
   h=arc.journey.home
 }
 function use(tag){
   const a=interaction().active;check(mode==='play'&&a?.tag===tag,'expected '+tag+', got '+a?.tag);
   tap('use')
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;
 const disk=localStorage.getItem(slotKey());
 if(wide){
   const pad={id:'Table check',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   navigator.getGamepads=()=>[pad];
   pad.buttons[4]={pressed:true,value:1};readPad();tick();
   pad.buttons[4]={pressed:false,value:0};readPad()
 }else{
   for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyO'}));
   tick()
 }
 h=arc.journey.home;
 check(place==='supper'&&mode==='play'&&h.invited&&h.action==='cook'&&selected===actor,'direct visit');
 check(wideView===wide,'shortcut changed lens');
 check(disk===localStorage.getItem(slotKey()),'shortcut replaced a journey');
 keys.add('right');for(let i=0;i<200&&hero.x<476;i++)tick();
 use('chair');tick(6);keys.clear();load(save());tick(42);
 check(hero.x===530&&h.seat>0&&h.seat<1,'approach then lower');
 for(let i=0;i<14;i++){
   tick();
   const [x,y,u,v,w,h2]=houseFigure.figure(h).near;
   for(const n of [Math.hypot(x-u,y-v),Math.hypot(w-u,h2-v)])
     check(n>22&&n<25,'arm stretched pulling chair '+n)
 }
 load(save());tick(110);
 check(h.seat===1&&h.guest.out===1&&sounds('chairDrag').length===1,'pull once');
 const rest=houseFigure.figure(h);
 check(abs(584+rest.y+8-540)<1.5,'seat contact');
 check(abs(rest.cup[1]+5-508)<.1,'cup on table');
 const seated=save(),old=JSON.parse(seated);delete old.arc.journey.home.guest;
 load(JSON.stringify(old));tick();check(h.guest.out===1,'0.27 seat restored');
 load(seated);use('eat');pickLiria(0);check(mode==='talk'&&h.meal===h.day,'meal');tap('pause');
 const before=save();
 tap('down');tick(23);tap('down');tick(36);tap('down');tick(96);
 check(sounds('spoonNote').length===1,'first reply');load(save());tick(165);
 for(const event of ['knuckle','spoonNote']){
   const a=sounds(event);
   check(a.length===3&&abs(a[1]-a[0]-24)<=1&&abs(a[2]-a[1]-37)<=1,'wrong timing '+event+' '+a)
 }
 check(arc.journey.notes.includes('blueKnock'),'journal after final reply');
 const learned=save();
 skipStreet(90);tick(48);check(!h.guest.beat,'wait until both seated');
 skipStreet(103);tick(96);check(h.guest.beat?.recall&&h.guest.beat.next===1,'Paz leads tomorrow');
 load(save());tick(408);const echo=sounds('spoonNote').slice(3);
 check(echo.length===3&&abs(echo[1]-echo[0]-24)<=1&&abs(echo[2]-echo[1]-37)<=1&&
       sounds('knuckle').length===3,'one unaccompanied echo with original spacing');
 load(learned);
 tap('up');tick(168);
 const pose=houseFigure.figure(h),[x,y,a]=pose.cup;
 const neckX=530+pose.x+43.4*Math.sin(pose.pitch),neckY=584+pose.y-43.4*Math.cos(pose.pitch);
 const rimX=x-.88*(7*Math.cos(a)-5*Math.sin(a)),rimY=y-.88*(7*Math.sin(a)+5*Math.cos(a));
 check(abs(rimX-neckX-(actor?13:6))<1&&abs(rimY-neckY+(actor?2:5))<1&&a<-.4,'cup rim at lips '+pose.cup);
 tap('pause');const paused=save();tick(160);check(paused===snapshot(),'pause during sip');
 load(paused);tick(180);check(h.seated&&!h.guest.work&&sounds('cupDown').length===2,'tea returned');
 for(const n of [18,89,159,230,300]){
   load(before);tap('up');tick(n);keys.add('left');tick(92);keys.clear();
   check(!h.seat&&!h.guest.work&&!h.seated&&h.guest.out===1,'hasty exit '+n);save()
 }
 here(596,-1);use('chair');tick(43);load(save());tick(147);
 check(hero.x===530&&hero.face===1&&h.seat===1&&sounds('chairDrag').length===1,'right approach without another pull');
 use('eat');pickLiria(liriaChoice.options.findIndex(([label])=>label==='Push the chair in'));
 tick(50);load(save());tick(60);check(!h.seat&&!h.guest.out&&sounds('chairDrag').length===2,'tuck');
 load(before);skipStreet(130);tap('down');tick(150);
 check(sounds('spoonNote').length===6,'no reply while asleep');
 here(1103);use('peel');tick(63);check(!h.guest.rind,'before tearing');load(save());
 keys.add('left');tick();keys.clear();check(!h.guest.work&&!h.guest.rind,'cancel');
 here(1103);use('peel');tick(66);check(h.guest.rind,'peel in hand');load(save());
 tick(125);save();tick(244);
 here(962);use('grate');tick(100);load(save());check(h.guest.rind,'before throw');
 tick(5);check(!h.guest.rind&&h.guest.heat>44&&h.guest.spiced===h.day,'peel on fire');
 const bad=JSON.parse(save());bad.arc.journey.home.guest.rind=true;
 check(!decodeRun(JSON.stringify(bad)),'reject duplicate peel');
 load(save());tick(132);check(sounds('rindFire').length===1,'burn once');
 here(1047);h.rose=true;h.picked=true;use('blueGlass');tick(92);load(save());
 check(!h.vase&&h.rose,'in hand');tick(5);load(save());tick(122);
 check(h.vase&&!h.rose,'in glass');here(240);use('homeDoor');
 check(place==='azul'&&h.guest.heat>0,'leave for plaza');
 skipStreet(30);check(h.guest.heat===0,'stove cooled');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tableTest-')),file=path.join(tmp,'tableTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('function play(event,contact){',"$&window.bells?.push([event,window.tickIndex]);")
     .replace('\nboot();','\nwindow.tableTest='+tableTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.tableTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'visit, seat, rhythm, cup, peel, fire, rose, restore')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

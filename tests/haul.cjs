const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// A check is sent up the rope and an answer travels back down it.
// Exercise the real clock, watch, sound and pressure lift together.
function haulTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,T,hero.x,hero.y]))};
 function advance(n,...inputs){
   for(const k of inputs)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of inputs)keys.add(k);
   while(n-->0)update(STEP)
 }
 function paint(){
   const raw=snapshot();render();check(raw===snapshot(),'render changed state');
   check(decodeRun(raw),'save after drawing');return raw
 }
 flush();resetTitle();route=4;selected=actor;wideView=wide;visitYard();
 arrive('arsenal',442,1160);
 // Observe the actual sound calls across a cycle boundary.
 const sounds=[];
 while(T%8.4>.25)advance(1);
 window.onQuay=(event,contact)=>{
   if(contact?.side!=null&&['latch','chair'].includes(event))sounds.push([event,T%8.4])
 };
 const points=[];
 for(let i=0;i<1008;i++){
   advance(1);
   const {grip}=tenderPose(hero,T);
   if(i){
     const [x,y]=points.at(-1);
     check(dist(x-grip[0],y-grip[1])*tenderScale<3,'grip discontinuity')
   }
   points.push(grip);
   if(i%104===0)paint()
 }
 window.onQuay=null;
 check(sounds.map(s=>s[0]).join()==='latch,latch,chair','calls '+JSON.stringify(sounds));
 for(const [i,k] of [1.13,1.49,2.29].entries())
   check(abs(sounds[i][1]-k)<=STEP,'capstan timing');
 for(const t of [1.13,1.49]){
   check(haulLoad(t-.19,1).load>.68&&haulLoad(t-.19,0).load<.5,'intake before grip');
   check(haulLoad(t+.1,0).load>.68&&haulLoad(t+.1,1).load<.2,'grip receives')
 }
 check(haulLoad(2.51,0).reply>.99&&!haulLoad(2.51,1).reply,'reply starts at hand');
 check(haulLoad(2.81,1).reply>.99,'reply reaches intake');
 const [x,y]=tenderPose(hero,2.19).grip,[u,v]=tenderPose(hero,2.56).grip;
 check((x-u)*tenderScale>11&&(y-v)*tenderScale>35,'body takes up the slack');
 // Launch out of the western jet with the line at rest. A saved
 // mid-air glance is derived from the same breach after restoring.
 while(T%8.4<6.42)advance(1);
 arrive('arsenal',1160,1760);
 advance(62,'up');advance(17,'left');
 check(hero.reboundAt!=null&&hero.vy<0&&!hero.wet,'actual breach');
 const {look}=tenderPose(hero,T);
 check(look>.82&&tenderPose({...hero,reboundAt:null},T).look<.5,'watch resurfacing diver');
 check(tenderPose(hero,2.53).look===0,'work comes first');
 const saved=paint();
 advance(56,'left');advance(154);
 check(hero.ground&&abs(hero.x-992)<.01&&hero.y===1160&&hero.vy===0,'near miss settles onto quay');
 check(tenderPose(hero,T).nod>.9,'acknowledge the landing');
 paint();
 advance(1,'jump');check(hero.vy<0,'jump from the lip');
 resumeSnapshot(decodeRun(saved));resume();
 check(tenderPose(hero,T).look===look,'saved glance');
 arrive('arsenal',830,1670);advance(18,'up','right');paint();
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'haulTest-')),file=path.join(tmp,'haulTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('function play(event,contact){',
     'function play(event,contact){window.onQuay?.(event,contact);').replace('\nboot();','\nwindow.haulTest='+haulTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.haulTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'intake, grip, capstan, reply, breach and restore')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

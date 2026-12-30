const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

// Sample rendered glass, excluding the balcony rails and interaction
// ornament. Compare like frames so the test needs no golden PNG.
function ninaTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,T]))};
 flush();resetTitle();route=4;selected=actor;wideView=wide;visitHigh();
 arrive('heights',870,1152);fade=tipTime=toastTime=0;
 const b=arc.journey.home.high,start=Math.ceil(T/10.8)*10.8;
 function frame(time){
   T=start+time;
   const raw=snapshot();render();check(snapshot()===raw&&decodeRun(raw),'save after paint');
   return g.getImageData(1219-leftEdge(),1005-scrollYpx,69,90).data
 }
 function changes(a,b,x,y,w,h){
   let n=0;
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
     const k=4*(j*69+i);
     if(Math.abs(a[k]-b[k])>25)n++
   }
   return n
 }
 const wait=frame(0);
 b.y=b.to=1152;
 const car=frame(0);
 check(changes(wait,car,0,25,26,52)>150,'sash follows the car');
 check(changes(car,frame(0),0,0,69,90)===0,'repeat paint');
 b.loss=2;b.to=1848;
 const empty=frame(0);
 check(changes(car,empty,0,0,69,90)>1200,'dark room');
 b.loss=3;b.y=1848;
 check(changes(wait,frame(0),0,0,69,90)===0,'back at the window');
 b.loss=4;b.heel=3;
 const down=frame(0),pull=frame(1.2);
 check(changes(down,pull,23,49,39,28)>120,'needle lifts');
 check(changes(down,frame(0),0,0,69,90)===0,'same stitch under replay');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ninaTest-')),file=path.join(tmp,'ninaTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.ninaTest='+ninaTest.toString()+';\nboot();'));
   browser=await chromium.launch({args:['--allow-file-access-from-files'],executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.ninaTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'casement, descent, return, stitch and replay')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

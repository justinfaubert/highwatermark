// node tests/flock.cjs [--web]. Watch both flights in actual play.
// Observe draw calls so this also tests file:// without untainting the canvas.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const writeGame=require('./support/write-game.cjs');
function flight(wide){
 const check=(v,msg)=>{if(!v)throw Error(place+' '+T.toFixed(2)+' '+msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(STEP)};
 route=4;selected=0;start(0);wideView=wide;
 const j=arc.journey;
 j.met=true;j.leg=ringerPath.length-1;j.lesson=true;
 arrive('roofs',2590,490,1);tick(120);
 const draw=g.drawImage;
 let seen,cover;
 g.drawImage=function(cv,...args){
   // The wing sheet has 20 beats and 7 angles in each of 6 tones.
   if(args.length===8&&cv.width===20*args[2]&&cv.height===42*args[3]){
     const [a,b,,,x,y,w,h]=args;
     seen.push([x+w/2,y+h/2,a,b])
   }
   if(cv.width===706&&cv.height===224&&args.length===2)cover++;
   return draw.call(this,cv,...args)
 };
 function sample(){
   const state=snapshot();seen=[];cover=0;render();
   check(state===snapshot(),'render changed game state');
   check(seen.flat().every(Number.isFinite),'invalid wing pose');
   return seen
 }
 try{
   const rest=sample();
   check(rest.length===255&&!cover,'watch sky');
   check(JSON.stringify(rest)===JSON.stringify(sample()),'paused flock moved');
   function strokeBell(){
     for(let n=0;n<235&&(j.turn<.18||j.turn>.24);n++)tick(1);
     keys.add('use');press.add('use');tick(1);
     for(let n=0;n<120&&j.turn<.48;n++)tick(1);
     keys.delete('use');tick(1)
   }
   pullRope(j);tick(41);strokeBell();tick(72);
   const first=sample();
   check(!j.rung&&j.beat===1&&first.some(([x])=>Math.abs(x-1176)>180),'eye before second stroke');
   const stroke=j.strokeAt;j.strokeAt=-100;
   const idle=sample();j.strokeAt=stroke;
   check(first.every((p,i)=>idle[i][1]-p[1]>26),'first stroke failed to lift the flock');
   tick(48);strokeBell();tick(174);
   const answer=sample();
   check(j.rung&&answer.length===255,'second stroke');
   check(answer.every(([x,y])=>Math.abs(x-1176)<178&&Math.abs(y-211)<67),'above the kitchens');
   const iris=answer.filter(([x,y])=>Math.abs(x-1176)<50&&Math.abs(y-211)<44);
   check(iris.length>56&&iris.reduce((n,[,y])=>n+y,0)/iris.length>216,'glance at the submerged light');
   enterPainted('longRoofs3',300,670,1);tick(10);
   const hill=sample();
   check(hill.length>220&&cover===1,'flight and sky on Swifts’ Hill');
   const wind={...gust};gust.warn=0;gust.blow=.95;
   const pushed=sample();Object.assign(gust,wind);
   const leader=row=>Math.max(...row.map(([x])=>x));
   check(leader(pushed)<leader(hill)-10,'gust failed to bend the flight');
   tick(31);
   check(JSON.stringify(hill)!==JSON.stringify(sample()),'wind over the hill');
   enterPainted('longRoofs2',300,670,1);tick(10);
   check(!sample().length&&!cover,'flight spilled into the next plate')
 }finally{g.drawImage=draw}
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rooftop-')),file=path.join(tmp,'play.html');
 let browser;
 try{
   writeGame(file,'window.flight='+flight.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   for(const wide of [true,false])await page.evaluate(w=>window.flight(w),wide);
   if(errors.length)throw Error(errors.join('\n'));
   console.log('PASS Rooftop flight, watch strokes, submerged light and quiet redraw in both lenses.')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

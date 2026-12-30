// Compare two built web editions with the Saltwood bake. Use local builds
// you trust. Node and Playwright Core are only required for capture.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const [before,output]=process.argv.slice(2);
if(!before||!output)throw Error('Supply a 0.14 index.html and output file');
function capture(take){
 flush();resetTitle();selected=0;route=4;start(0);arrive('wood',355,628);
 function step(n){while(n-->0)update(STEP)}
 step(32);
 if(take==='wood'){
   const runner=driveFigure;
   driveFigure=()=>true;hero.ground=false;
   render();driveFigure=runner;
   return c.toDataURL()
 }
 keys.add('right');
 if(take==='walk')keys.add('town');
 step(88);
 const p=hero,sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 sheet.width=4096;sheet.height=1792;
 const original=g,origin=p.x,floor=p.y;
 const track=[];
 p.walk=0;
 if(take==='stop')keys.clear();
 if(take==='jump'){keys.add('jump');press.add('jump')}
 let tick=0;
 // Travel is periodic and distance-driven. The two one-off actions use
 // actual simulation ticks, including the difference in deceleration.
 for(let j=0;j<128;j++){
   let phi=j/128;
   let n=Math.floor(phi*(take==='walk'?128/107:192/370)/STEP);
   if(take==='jump')n=Math.round(j/127*108);
   if(take==='stop')n=Math.round(j/127*.52/STEP);
   step(n-tick);tick=n;
   if(take==='walk'||take==='run')p.walk=phi*2/3.68;
   track.push([+((p.x-origin).toFixed(2)),+(floor-p.y).toFixed(2)]);
   g=ctx;
   ctx.save();
   const x=(j%16)*256,y=(j>>4)*224;
   ctx.beginPath();ctx.rect(x,y,256,224);ctx.clip();
   ctx.translate(x+128-snap(p.x),y+206-snap(p.y));
   driveFigure(p);ctx.restore();g=original
 }
 return {track,src:sheet.toDataURL()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--allow-file-access-from-files']});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'poise-'));
 try{
   const pack={};
   for(const [id,file] of [['Footfall',before],['Poise','index.html']]){
     const page=await browser.newPage({viewport:{width:960,height:720}});
     const dir=path.join(tmp,id),test=path.join(dir,'study.html');
     fs.mkdirSync(dir);
     fs.symlinkSync(path.join(path.dirname(path.resolve(file)),'assets'),path.join(dir,'assets'),'dir');
     fs.writeFileSync(test,fs.readFileSync(file,'utf8').replace('const c=document.getElementById','let c=document.getElementById').replace('\nboot();',()=>'\nwindow.capture='+capture.toString()+';boot();'));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     await page.goto(pathToFileURL(test).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     for(const key of ['wood','walk','run','stop','jump']){
       const result=await page.evaluate(key=>window.capture(key),key);
       if(key==='wood'){pack.wood=result;continue}
       const clip=pack[key]??={};clip[id]=result.src;clip.track=result.track;
       console.log(id,key,clip.track.at(-1))
     }
     await page.close()
   }
   pack.bake='data:image/png;base64,'+fs.readFileSync('assets/hero/celiaModel.png').toString('base64');
   fs.writeFileSync(output,fs.readFileSync(path.join(__dirname,'poise.html'),'utf8').replace('/* PLATES */{}',()=>JSON.stringify(pack)))
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

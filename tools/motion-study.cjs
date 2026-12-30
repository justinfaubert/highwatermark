// Run from root after building --web in both worktrees.
// CHROME=/usr/bin/chromium node tools/motion-study.cjs ../living-hours/index.html /tmp/Footwork.html
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const [before,output]=process.argv.slice(2);
if(!before||!output)throw Error('Supply a 0.13 web build and a destination HTML file');
function sample(actor,clip){
 flush();resetTitle();selected=actor;
 const fight=clip==='Saber',rush=clip==='Run';
 route=fight?0:4;start(actor);
 if(fight){
   arrive('viaduct',500,583);
   list=[{...list[0],x:641,shield:0,broken:5,hp:48,max:48,cool:5}]
 }else arrive('wood',321,628);
 const tick=n=>{while(n-->0)update(STEP)};
 tick(34);
 if(!fight){
   if(!rush)keys.add('town');
   keys.add('right');tick(70)
 }
 const w=400,h=248,count=fight?90:rush?62:72;
 const sheet=document.createElement('canvas');
 sheet.width=10*w;sheet.height=h*Math.ceil(count/10);
 const ctx=sheet.getContext('2d',{alpha:false});
 const hits=[];
 let targetX=hero.x;
 for(let i=0;i<count;i++){
   if(fight&&i===4)press.add('attack');
   for(let j=0;j<2;j++){
     update(STEP);
     if(fight&&hero.contact&&hero.swing===hits.length+1){
       hits.push(i);
       if(hits.length<3)press.add('attack')
     }
   }
   render();
   const anchor=fight?targetX:hero.x;
   ctx.drawImage(c,Math.round(anchor-leftEdge()-(fight?114:200)),Math.round(hero.y-211),
     w,h,w*(i%10),h*Math.floor(i/10),w,h)
 }
 if(fight&&hits.length!==3)throw Error('Missing touches '+hits);
 return {count,hits,url:sheet.toDataURL('image/webp',.94)}
}
(async()=>{
 const browser=await chromium.launch({args:['--allow-file-access-from-files'],executablePath:process.env.CHROME||undefined});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'footfall-'));
 try{
   const all={};
   for(const [index,file] of [before,'index.html'].entries()){
     const page=await browser.newPage({viewport:{width:1024,height:768}});
     const dir=path.join(tmp,String(index)),test=path.join(dir,'study.html');
     fs.mkdirSync(dir);
     fs.symlinkSync(path.join(path.dirname(path.resolve(file)),'assets'),path.join(dir,'assets'),'dir');
     fs.writeFileSync(test,fs.readFileSync(file,'utf8').replace('\nboot();','\nwindow.sample='+sample.toString()+';boot();'));
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     await page.goto(pathToFileURL(test).href);
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
     for(const actor of [0,1])for(const clip of ['Walk','Run','Saber']){
       const pair=all[actor+clip]??=[];
       const result=await page.evaluate(([actor,clip])=>window.sample(actor,clip),[actor,clip]);
       console.log(index,actor,clip,result.count,result.hits);
       pair.push(result)
     }
     await page.close()
   }
   fs.writeFileSync(output,fs.readFileSync(path.join(__dirname,'study.html'),'utf8').replace('/* SAMPLES */{}',()=>JSON.stringify(all)))
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

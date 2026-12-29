// node tests/mill-life.cjs [--web]
// Inspect the procedural passes in isolation. No release hooks or golden
// files, and no dependence on a specific machine's antialiasing.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function millLife(){
 const check=(ok,label)=>{if(!ok)throw Error(label)};
 const tick=n=>{while(n-->0)update(STEP)};
 function sample(draw,x,y,w,h){
   // Reset the origin-clean flag after a file:// backdrop. These layers
   // use only the game's own drawing commands.
   c.width=c.width;
   g.save();g.translate(-x,-y);draw();g.restore();
   const bytes=g.getImageData(0,0,w,h).data;
   let hash=0;
   for(let i=0;i<bytes.length;i+=4)hash=Math.imul(hash,31)+(bytes[i]+256*bytes[i+1]+65536*bytes[i+2])|0;
   return hash
 }
 function harmless(paint){
   const raw=snapshot();paint();paint();
   check(raw===snapshot(),'Rendering mutated a journey')
 }
 wideView=true;route=4;start(0);arrive('hours',169,514);
 const j=arc.journey;tick(120);
 const spray=()=>sample(()=>driveWater(j),567,344,387,232);
 const fish=()=>sample(()=>raceFish(j),450,568,682,117);
 const air=()=>sample(()=>washAir(j),279,150,100,72);
 const moving=spray(),flutter=air(),shoal=fish();
 check(moving&&flutter&&shoal,'Empty wash layer');
 check(fish()===shoal&&spray()===moving&&air()===flutter,'Wash changes while clock is frozen');
 hero.x=945;hero.y=684;
 check(fish()!==shoal,'Shoal failed to part');
 hero.x=169;hero.y=514;
 tick(45);
 check(spray()!==moving&&air()!==flutter,'Stationary spray or hems');
 brakeMill(j);check(!spray(),'Spray survived the closed sluice');
 const idle=fish(),shaft=j.axle;
 tick(90);
 check(idle!==fish()&&shaft===j.axle,'Idle fish froze or wheel kept turning');
 const glow=()=>sample(()=>millView(j),1576,368,34,53);
 check(!glow(),'Lamp already on');
 j.linen='sent';arrive('hours',1724,430);
 check(!glow(),'Lamp came on before the visit');
 tick(360);check(glow(),'Blue lamp missing after delivery');
 harmless(paintMill);
 arrive('fulling',506,fullFloor);
 const lights=()=>sample(()=>fullingGlass(local*rad/32),360,205,515,280);
 const reflections=()=>sample(fullingReflections,0,672,960,48);
 const sun=lights(),ring=reflections();
 check(sun&&ring&&lights()===sun&&reflections()===ring,'Unstable clock or landing ripples');
 tick(240);
 check(sun!==lights()&&ring!==reflections(),'Stationary rose or reflections');
 harmless(paintFulling)
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mill-life-')),file=path.join(dir,'game.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.millLife='+millLife.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.millLife());
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS apron delivery lamp, moving cloth, spray and sluice, shoal, rose, reflection, clock and snapshot stability')
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

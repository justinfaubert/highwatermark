const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
// Exercise the two launch paths and the optional deep circuit. Inputs
// advance the production integrator. No velocity, pose or timer overrides.
function dockTest([actor,wide]){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,which,wide,place,mode,T,hero.x,hero.y,hero.vy]))};
 function advance(n,...next){
   for(const k of next)if(!keys.has(k))press.add(k);
   keys.clear();for(const k of next)keys.add(k);
   for(let i=0;i<n;i++)update(STEP)
 }
 // Check the final paint transform as well as each atlas crop. Stretching
 // the complete layer can deform the lion even when a crop looks square.
 const painted=new Set();
 function save(){
   const raw=snapshot(),draw=g.drawImage;
   g.drawImage=function(image,...v){
     if(image===art.yardarm||image===art.sounders){
       const [sw,sh]=v.length===8?v.slice(2,4):[image.width,image.height];
       const [dw,dh]=v.length===2?[sw,sh]:v.slice(-2);
       const {a,b,c,d}=g.getTransform();
       check(abs(Math.hypot(a,b)*dw/sw-Math.hypot(c,d)*dh/sh)<1e-5,'distorted harbour art '+v);
       painted.add(image)
     }
     return draw.call(g,image,...v)
   };
   try{render()}finally{g.drawImage=draw}
   check(raw===snapshot(),'rendering changed state');
   check(decodeRun(raw),'snapshot');return raw
 }
 function load(s){resumeSnapshot(decodeRun(s));resume()}
 function at(x,y){flush();arrive('arsenal',x,y);check(onDock(),'enter dock')}
 flush();resetTitle();route=4;selected=actor;wideView=wide;start(actor);
 // Run off the pier, fight through the bubbles and turn vertically.
 at(actor?820:838,1160);
 advance(106,'right');check(hero.wet,'pier splash');
 advance(164,'down');check(hero.wet&&hero.y>1890,'dive against pump');
 save();advance(120,'up');
 check(hero.vy< -1060,'pressure stroke');advance(180,'right');
 check(hero.ground&&hero.y===596,'western launch to yard');save();
 at(2680,1760);advance(62,'up');advance(173,'left');
 check(hero.ground&&hero.y===596,'eastern launch to yard');save();
 // The mast can take a slide and release a wall kick.
 at(1850,596);advance(24,'jump','down');advance(87,'right');
 check(hero.wall===-1&&hero.vy<=114,'mast slide');save();
 advance(12,'jump','left');check(hero.vx<0&&hero.vy<0,'kick away');
 // Save on the live rope. Continue after a restore, first leaping away
 // and then climbing the same rope all the way to its eye.
 at(1660,1083);advance(105,'grab','left');check(hero.vine?.id===0,'halyard');
 const line=save();load(line);advance(1,'jump','left');
 check(!hero.vine&&hero.vx< -470,'cast off');save();
 advance(137,'left');check(hero.x<975&&hero.ground,'swing to pier');
 load(line);advance(353,'up');check(!hero.vine&&hero.ground&&hero.y===596,'haul to yard');save();
 const bad=JSON.parse(line);bad.hero.vine.id=6;
 check(!decodeRun(JSON.stringify(bad)),'reject a forest stem in the dock');
 // Cross the undertow without needing to steer. The valve can be shut
 // again and water lower down is calm enough to return against the flow.
 at(379,2064);advance(1,'use');check(flags.divingMain,'open scour');
 advance(209);check(hero.vx>680&&hero.x>1030,'eastward jet');
 const mid=save();load(mid);advance(230);
 check(hero.x>3060&&hero.wet,'scour crosses bay');save();
 at(379,2064);advance(1,'use');check(!flags.divingMain,'close scour');save();
 at(2400,984);save();at(3430,2050);save();
 check(painted.has(art.yardarm)&&painted.has(art.sounders),'dock and drowned city drawn');
 return [which,wide?'wide':'classic']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dockTest-')),file=path.join(tmp,'dockTest.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.dockTest='+dockTest.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await page.evaluate(args=>window.dockTest(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'dive, pressure lift, slide, swing, live rope restore, scour, square atlas pixels')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

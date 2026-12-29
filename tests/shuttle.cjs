// node tests/shuttle.cjs [--web]   Nelo's knot shares neither the bone
// shuttle nor Inez's blue racing knot. It only extends a connected attack.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function tryShuttle(actor){
 const check=(ok,msg)=>{if(!ok)throw Error(which+' / '+msg)};
 resetTitle();route=4;start(actor);arrive('liria',1540,584,-1);
 arc.liria.fed=true;
 check(!worn('shuttle')&&!wardrobeItems(0).some(r=>r.id==='shuttle'),'no gear from Peanut');
 flags.shuttle=flags.cuff=true;
 openWardrobe();
 const pockets=wardrobeItems(1),bone=pockets.findIndex(r=>r.id==='boneShuttle');
 check(bone>=0&&!Object.hasOwn(wardrobeWear,pockets[bone].id),'bone shuttle stays in Pockets');
 wardrobeSelect(1,bone);wardrobeAction();render();
 check(fitting.turn&&worn('shuttle'),'inspecting bone leaves clasp alone');
 const i=wardrobeItems(0).findIndex(r=>r.id==='shuttle');
 check(i>1&&wardrobeItems(0)[i].origin.includes('Nelo'),'find Nelo’s knot');
 wardrobeSelect(0,i);render();wardrobeInspect();render();
 // The wrist stays registered in either direction. Stowing removes its paint.
 function tassel(face){
   let n=0;
   g.fillRect=(x,y,w,h)=>{
     const pt=g.getTransform().transformPoint({x:x+w/2,y:y+h/2});
     check((pt.x-80)*face<0&&pt.y>66&&pt.y<108,'wrist registration');n++
   };
   try{drawShuttle({state:'idle',h:150,x:80,y:170,face,time:1})}
   finally{delete g.fillRect}
   return n
 }
 check(tassel(1)>0&&tassel(-1)>0,'both facings');
 wardrobeAction();
 check(!tassel(1)&&worn('cuff')&&!worn('shuttle')&&flags.shuttle,'stow one clasp');
 const saved=decodeRun(snapshot());
 check(saved?.flags.stowed?.includes('shuttle'),'stowed in register');
 // Resolve the same 580 ms follow-up with the two equipment states.
 function chain(wait,ground=true,wet=false,hit=true){
   const p={...newPlayer(),last:T-wait,connected:hit?2:1,swing:2,combo:2,links:2,linkRoom:place,queue:.1,ground,wet};
   beginCut(p,0);return p.finish
 }
 check(chain(.47)&&!chain(.48)&&!chain(.58),'ordinary window when stowed');
 wardrobeAction();
 check(!flags.stowed&&worn('shuttle'),'fit again');
 check(chain(.58)&&chain(.59)&&!chain(.60),'extra 120 ms after a landed hit');
 check(!chain(.58,false)&&!chain(.58,true,true)&&!chain(.58,true,false,false),'no extension in air, water or on a miss');
 flags.knot=true;
 check(!wardrobeItems(1).some(r=>r.id==='boneShuttle')&&worn('shuttle'),'Inez uses only bone shuttle');
 // Toggle only the wardrobe's location so no actual bout or art is required.
 const outside=place;
 flags.weapon='gun';place='fulling';
 const [blade,gun]=wardrobeItems(0);
 check(blade.name==='Wrapped saber'&&blade.status==='Drawn'&&gun.status==='Belt','practice grip');
 wardrobeSelect(0,1);choiceRects=[];drawWardrobe();
 check(!choiceRects.some(([x,y])=>x>600&&y===630),'no gun draw button');
 wardrobeDraw('gun');wardrobeDraw('blade');
 place=outside;
 check(wardrobeItems(0)[1].status==='Drawn'&&weaponMode()==='gun','hand restored');
 closeWardrobe();
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'shuttle-')),file=path.join(tmp,'shuttle.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.tryShuttle='+tryShuttle.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.tryShuttle(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'independent clasps, wrist, portable state and dry chain timing')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

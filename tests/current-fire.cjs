// CHROME=/usr/bin/chromium node tests/current-fire.cjs [--web]
// Exercise the actual input and combat clocks. Observe the paint at the
// lion's mouth, independently of the current, the stroke and the camera.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');

function currentFire(){
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify({msg,place,T,wet:hero.wet,face:hero.face,
   fire:hero.fire,hold:hero.hold,dash:hero.dash,hurt:hero.hurt,attack:hero.attack,mode}))}
 const c=document.createElement('canvas');c.width=c.height=400
 const b=c.getContext('2d'),draw=b.drawImage.bind(b)
 resetTitle();flush();route=4;selected=0;visitYard()
 check(livingCelia(),'new figure unavailable')
 const folio=westPier.folio()
 const gun=pearlLayer('gun'),fist=pearlLayer('fist')
 const blades=[pearlLayer('blade0').c,pearlLayer('blade1').c]
 let mouth,blade,hand,body
 b.drawImage=(source,x,y,...rest)=>{
   const m=b.getTransform()
   if(source===gun.c)mouth=m.transformPoint(new DOMPoint(x+662*gun.k,y+109*gun.k))
   if(source===fist.c)hand=m.transformPoint(new DOMPoint(x+fist.u,y+fist.v))
   if(blades.includes(source))blade=true
   if(source.width===408&&source.height===256)body=m
   draw(source,x,y,...rest)
 }
 function tick(...next){
   for(const k of next)if(!keys.has(k))press.add(k)
   keys.clear();for(const k of next)keys.add(k)
   update(STEP)
 }
 function basin(){
   flush();resetSight();arrive('arsenal',1690,1680,1)
   for(let i=0;i<40;i++)tick('right')
 }
 function paint(expected='',verify=true){
   mouth=blade=hand=body=null
   b.resetTransform();b.clearRect(0,0,400,400)
   b.translate(200-hero.x,200-hero.y+hero.h*.5)
   const origin=b.getTransform()
   check(hero.wet&&pierSwim(b,hero,folio)&&westPier.draw(hero),'left painted swimmer')
   check(body&&String(b.getTransform())===String(origin),'lost stroke or leaked a transform')
   check(!!mouth===(expected==='gun')&&!!blade===(expected==='blade')&&!!hand===!!expected,'wrong fitting '+expected)
   if(mouth&&verify){
     const aim=poseAim(hero)
     const [x,y]=aim?barrel(hero,aim):swimPoint(hero,.74,.04)
     const error=Math.hypot(mouth.x-origin.e-x,mouth.y-origin.f-y)
     check(error<.2,'muzzle moved '+error)
   }
   return String(body)
 }
 const point=a=>Object.assign(sight,{device:'pad',stick:true,ux:Math.cos(a),uy:Math.sin(a)})
 basin()
 flags.cormorant=true
 // Move right while aiming all the way around, including both vertical
 // handoffs. The gun may take a few ticks to arrive on first raising it.
 point(0)
 for(let i=0;i<20;i++)tick('right','aim')
 const origin=hero.x
 for(let i=0;i<=64;i++){
   point(Math.PI*i/32);tick('right','aim');paint('gun')
 }
 check(hero.face===1&&hero.x>origin,'right stick steered the swimmer')
 point(2.82);tick('right','shoot')
 check(hero.fire&&hero.charging&&shots.some(x=>x.mine&&x.vx<0),'press did not fire backwards')
 paint('gun')
 for(let i=0;i<84;i++){
   point(2.82+.011*i);tick('right','shoot');paint('gun')
 }
 check(hero.hold===1,'no full charge')
 tick('right');check(hero.releasing&&shots.some(x=>x.mine&&x.heavy),'charged round')
 for(let i=0;i<15;i++){paint('gun');tick('right')}
 const memory=snapshot(),held=paint('gun')
 render(.49);render()
 check(memory===snapshot()&&paint('gun')===held,'render altered shot or game')
 tick('left','dash');check(hero.dash&&!hero.fire,'did not interrupt')
 paint()
 for(let i=0;i<24;i++)tick('left')
 paint('gun',false)
 // Hip fire comes through the pointer button, with its own assisted line.
 basin();takeWeapon('gun')
 Object.assign(sight,{device:'mouse',x:0,y:260,until:T+1})
 mouseButtons(1);tick('right');mouseButtons(0)
 check(hero.hip&&!hero.charging&&hero.shotLine[0]<0,'hip shot')
 for(let i=0;i<30;i++){paint(hero.fire?'gun':'');tick('right')}
 for(let i=0;i<23;i++){paint();tick('right')}
 // Keyboard fire has a short wind-up and uses the angled swim origin.
 basin();tick('shoot','down')
 check(hero.firePending,'missing automatic wind-up')
 for(let i=0;i<17;i++){paint('gun');tick('shoot','down')}
 check(!hero.firePending&&shots.some(x=>x.mine),'automatic round')
 hero.inv=0;damagePlayer(hero.x-10)
 for(let i=0;i<12;i++)tick()
 check(hero.hurt,'damage interrupt');paint()
 basin();flags.bell=true;hero.power=100;tick('toll')
 check(hero.toll,'missing Bell')
 for(let i=0;i<60;i++){paint();tick()}
 check(pulse?.pop,'charge did not break')
 basin();takeWeapon('pair')
 const cuts=new Set()
 for(let i=0;i<112;i++){
   tick('attack')
   if(hero.attack)cuts.add(hero.combo)
   paint(hero.attack?'blade':'')
 }
 check(cuts.size===3,'incomplete wet combo')
 // A later swim or fitting must remain readable in the linked-asset build.
 const clean=document.createElement('canvas').getContext('2d')
 clean.drawImage(pierPool.glass(1.23),0,0);clean.getImageData(0,0,1,1)
}
;(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'current-fire-')),file=path.join(tmp,'current-fire.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.currentFire='+currentFire.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.currentFire());
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS wet hip, charge, recoil, 360 aim, keyboard, dash, damage, Bell and three saber cuts')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

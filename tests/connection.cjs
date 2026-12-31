// Integration checks for the optional Long Arcade hunt. Run after python3
// build.py (or add --web for build.py --web) with playwright-core installed.
// Only the temporary copy can stage encounters or move to a test position.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'courier-'));
const pagePath=path.join(tmp,'courier.html'),web=process.argv.includes('--web');
const test=async()=>{
 const q=window.q;
 const check=(v,line)=>{if(!v)throw Error(line+' in '+q('place')+' ('+q('mode')+')')};
 const tick=(t=2)=>q('for(let j=0;j<'+t+';j++)update(STEP);render()');
 const press=code=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code}));
   tick();window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 };
 const use=tag=>{check(q('interaction().active?.tag')===tag,'Missing '+tag);press('KeyE')};
 const skip=()=>{check(q('mode')==='talk','Expected dialogue');press('Escape')};
 const warp=(x,y)=>{q('Object.assign(hero,{x:'+x+',y:'+y+',vx:0,vy:0})');tick()};
 const kill=e=>q('damageFoe('+e+',1000,false,"blast");freeze=0;');
 const clear=match=>killAll(q('live().filter(e=>'+match+').map(e=>list.indexOf(e))'));
 function killAll(ids){for(const id of ids)kill('list['+id+']');tick()}
 const pauseOption=n=>{press('Escape');for(let i=0;i<n;i++)press('ArrowDown');press('Enter')};
 const at=room=>check(q('place')===room&&q('mode')==='play','Expected '+room);
 for(const high of [false,true]){
   q('resetTitle();route=0;start('+Number(high)+');arrive("atrium",1360,581)');
   tick();use('low');at('undertow');warp(q('POOL_DOOR'),538);
   use('mailHatch');at('undertow');check(!q('arc.dead'),'Hatch opened with live watch');
   clear('true');check(q('arc.cleared.undertow'),'Procession stayed locked');
   if(high){q('pickFork(true)');skip()}
   use('mailHatch');at('shaft');check(q('hero.wet&&live().length===7'),'Incorrect mailroom start');
   use('mailHatch');at('undertow');use('mailHatch');at('shaft');
   kill('live()[0]');pauseOption(3);at('undertow');use('mailHatch');
   check(q('live().length===6'),'Withdrawing duplicated a guard');
   clear('e.depth');warp(746,2710);use('boots');skip();
   clear('true');check(q('flags.boots&&flags.familiar&&flags.bell'),'Missing reward');
   warp(480,598);use('summons');skip();at('court');
   q('arc.returns=9');pauseOption(2);at('court');
   check(q('arc.returns===0&&live().length===1'),'Retry leaked progress');
   pauseOption(3);at('undertow');use('mailHatch');warp(480,598);use('summons');skip();at('court');
   if(high)for(let i=0;i<3;i++)q('damageFoe(list[0],6,true,"parry");freeze=0');
   kill('list[0]');check(q('flags.won'),'God did not fall');
   const money=q('coins+loot.reduce((n,z)=>n+(z.taken?0:z.value),0)');
   pauseOption(2);check(q('flags.won&&!live().length'),'Retry duplicated god');
   if(high)pauseOption(3);
   else{warp(480,576);use('seal')}
   skip();at('emporium');
   check(q('arc.delivered&&!flags.won&&flags.boots&&flags.familiar&&flags.split'),'Equipment or win state lost');
   check(q('coins')===money+(high?24:0),'Incorrect postage');
   use('freight');at('shaft');check(!q('live().length'),'Guards reset in completed shaft');
   check(!q('interaction().a.some(z=>z.tag==="summons")'),'Completed god can be farmed');
   use('freight');at('emporium');use('freight');warp(q('RETURN_DOOR'),2640);
   use('mailHatch');at('undertow');tick(60);
   check(q('coins')===money+(high?24:0),'Postage paid twice');
   check(q('arc.wing.x>1700&&arc.wing.y<600'),'Familiar did not follow');
   q('pickFork(false)');skip();
   check(q('flags.split&&arc.south&&flags.familiar'),'Low fork removed the echo');
   if(!high){
     q('shots=[];fireRound(hero,true)');
     check(q('shots.length===2&&shots[1].small&&shots[1].x>1700'),'Missing echo');
     q('pickFork(true)');skip()
   }
   q('shots=[];fireRound(hero,true)');
   check(q('shots.length===3&&shots.filter(b=>b.small).length===2'),'High fork and letter did not combine');
   q('hero.inv=0;damagePlayer(0)');
   check(q('hero.hp===hero.max-1'),'God victory granted permanent immunity');
 }
 q('resetTitle();route=3;start(0)');tick();
 check(q('!arc.delivered&&!flags.familiar&&interaction().a.length===0'),'Standalone hunt inherited campaign state')
};
(async()=>{
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(pagePath,src.replace('\nboot();','\nwindow.q=o=>eval(o);boot();'));
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(pagePath).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   await page.evaluate(test);
   if(errors.length)throw Error(errors.join('; '));
   console.log('PASS hatch, withdrawal, retry, one-time postage, both shortcut directions and fork orders, standalone reset')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

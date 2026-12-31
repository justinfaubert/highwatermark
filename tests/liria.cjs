// node tests/liria.cjs [--web]. Movement in town uses keyboard events and
// fixed ticks. Only the temporary copy stages late-game progress and foes.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'liria-'));
const pagePath=path.join(tmp,'town.html'),web=process.argv.includes('--web');
const test=()=>{
 const q=window.q;
 const check=(v,label)=>{if(!v)throw Error(label+'  '+q('[mode,place,hero?.x,hero?.y,interaction().active?.tag,lines?.[0]?.[0]]'))};
 const tick=(n=1)=>q('for(let i=0;i<'+n+';i++)update(STEP);render()');
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 const press=(code='KeyE',n=2)=>{key(code,true);tick(n);key(code,false)};
 const click=(x,y,type='mouse')=>{
  const c=document.querySelector('canvas'),r=c.getBoundingClientRect();
  c.dispatchEvent(new PointerEvent('pointerdown',{pointerType:type,clientX:r.left+r.width*(x+q('uiOrigin()'))/q('frameWidth()'),clientY:r.top+r.height*y/720}));
  tick()
 };
 const at=(room,mode='play')=>check(q('place')===room&&q('mode')===mode,'Expected '+room+' / '+mode);
 const skip=()=>{check(q('mode')==='talk','Dialogue');press('Escape')};
 function walk(x){
  const delta=x-q('hero.x'),speed=q('which')==='celia'?370:384;
  if(Math.abs(delta)>2)press(delta<0?'KeyA':'KeyD',Math.round(120*Math.abs(delta)/speed));
  tick(33);
  check(Math.abs(q('hero.x')-x)<9,'Walk to '+x)
 }
 function use(tag){check(q('interaction().active?.tag')===tag,'Interact with '+tag);press()}
 const choose=(i=0)=>{check(q('mode')==='choice','Options');while(i-->0)press('ArrowDown');press()};
 function saveLoad(){
   press('Escape');press('KeyR');check(q('register.status').startsWith('Saved'),'Save');
   const before=q('JSON.stringify([arc,hero,place,coins,flags])');
   q('resetTitle()');tick();
   // The old town and fort share the Long Arcade register.
   for(const k of ['KeyV','ArrowRight','Enter','KeyR'])press(k);
   check(q('mode')==='pause'&&before===q('JSON.stringify([arc,hero,place,coins,flags])'),'Restore exact state');
   press('Escape')
 }
 tick();
 for(let i=0;i<=1;i++){
  q('resetTitle();selected='+i);tick();
  if(!i)press('KeyT');
  else{
    click(253,632,'touch');click(692,134,'touch');click(203,440,'touch')
  }
  at('liria');check(q('route===0&&visited.length===1&&!arc.liria.cup'),'Campaign entry');
  press('KeyX',19);press('KeyZ',21);press('KeyV');tick(2);
  check(q('!hero.attack&&!hero.toll&&!hero.charging&&!shots.length'),'Weapons stowed');
  walk(1682);use('nets');skip();walk(1410);
  click(1325-q('leftEdge()+uiOrigin()'),522);skip();use('nico');choose();
  check(q('arc.liria.net&&coins===8'),'Net investment');
  walk(963);use('ferry');at('lowerBell');walk(362);use('alma');skip();
  walk(93);use('cup');skip();use('cup');skip();
  check(q('arc.liria.cup===1'),'Chipped cup');
  walk(895);use('return');at('liria');
  walk(604);press('Space',107);tick(14);check(q('hero.y===412'),'First awning');
  key('KeyA',true);press('Space',80);key('KeyA',false);tick(38);
  check(q('hero.y===254'),'Second awning');use('tree');
  key('KeyS',true);press('Space');key('KeyS',false);tick(128);
  check(q('hero.y===584'),'Drop to quay');
  walk(q('liriaCatX()'));use('cat');choose();skip();
  walk(202);use('shoes');skip();
  press('KeyA',68);at('shore');walk(208);use('pier');use('pier');
  check(q('arc.liria.cup===1&&arc.liria.misses===1'),'Early lift');
  tick(76);saveLoad();tick(81);use('pier');
  check(q('arc.liria.cup===2'),'Lift at high water');tick(582);skip();
  walk(896);use('east');at('liria');walk(957);use('ferry');at('lowerBell');
  walk(753);use('inez');choose();skip();check(q('flags.knot'),'Knot');
  walk(471);use('stove');choose();press('Escape');saveLoad();
  use('stove');choose(i);
  check(q(i?'coins===44&&hero.max===7':'hero.max===8&&coins===8'),'One jar, two outcomes');
  use('stove');skip();walk(577);
  if(i)q('arc.delivered=true;arc.cleared.undertow=true');
  use('bowls');skip();check(q('arc.liria.cup===3'),'Place at supper');
  if(!i){use('bowls');skip();check(q('arc.liria.cup===3'),'Guest too soon')}
  walk(890);use('return');walk(1857);use('east');at('emporium');walk(888);use('east');at('viaduct');
  const clear=()=>q('for(const e of live())damageFoe(e,1000,false,"blast");freeze=0;');
  clear();tick();check(q('arc.liria.due===9'),'First catch');q('replayRoom()');clear();tick();
  check(q('arc.liria.due===9'),'Replay catch duplicate');
  walk(71);use('west');at('emporium');walk(64);use('west');at('liria');
  walk(1340);const balance=q('coins');use('nico');choose();
  check(q('coins')===balance+9&&q('!arc.liria.due'),'Collect balance');
  if(!i)q('arc.delivered=true;arc.cleared.undertow=true');
  walk(986);use('ferry');walk(580);use('bowls');skip();
  check(q('arc.liria.cup===4'),'Guest after delivery');saveLoad();
  walk(203);use('mara');skip();
  walk(892);use('return');walk(63);use('west');at('shore');walk(206);
  use('pier');choose();at('seaCave');q('hero.x=7062;paintedSide(1)');tick();at('undertow');
  q('hero.power=0');key('KeyD',true);press('Space');tick(43);press('Space');key('KeyD',false);
  check(q('hero.power>8&&hero.vx>750&&wakeField.length>=2'),'Racing knot stroke');
  check(q('Object.keys(arc.cells).includes("liria1")&&arc.cells.lowerBell0&&arc.cells.shore0'),'Visited cells')
  // The hatch wins over the cup. Sweep a jet toward the right, leave the
  // room carrying the sample and pour it in a different gallery.
  check(q('flags.cup&&arc.liria.cup===4'),'Cup returned');
  q('arrive("undertow",1086,401);hero.vx=988;hero.vy=0;hero.wet=true');
  press();check(q('arc.liria.sample.u>340'),'Catch the current');
  const sample=q('JSON.stringify(arc.liria.sample)');
  q('arrive("ossuary",439,360);hero.wet=true');
  check(q('JSON.stringify(arc.liria.sample)')===sample,'Sample survived transit');
  press();tick(36);check(q('!arc.liria.sample&&arc.liria.stream&&hero.vx>90'),'Drift along the jet');
  saveLoad();
  const [along,side,dart,heavy,guard]=q(`(()=>{
    const t=arc.liria,j=t.stream,{x,y}=j;
    const along=cupFlow(j,x,y)[0],side=cupFlow(j,x,y+100)[0];
    let dart={x,y,vx:0,vy:145},heavy={...dart,heavy:true};
    driftRound(dart,.1);driftRound(heavy,.1);
    const foe=live()[0];Object.assign(foe,{x,y,phase:'rest',cool:1});
    arcAI(foe,.1);
    return [along,side,dart.vx,heavy.vx,foe.x-x]
  })()`);
  check(along>300&&side<0&&dart>50&&heavy<dart*.2&&guard>16,'One current, return flow and three responses');
  press();check(q('!arc.liria.sample'),'Stream cannot refill itself');
  tick(266);check(q('!arc.liria.stream'),'Current dissipates');
  q('arrive("undertow",POOL_DOOR,534);hero.wet=true;initPost();arc.upper=true;flags.boots=true');
  use('mailHatch');at('shaft');check(q('!arc.liria.sample'),'Door priority');
 }
 q('resetTitle();route=0;start(0);arrive("emporium",60,522,-1)');tick();use('west');at('liria');
 check(q('!arc.liria.cup&&!flags.knot'),'Existing campaign entry');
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
   console.log('PASS both heroes, markets, cat, awnings, saves, turn of tide, trade, catches, guest, shortcut, racing knot and transferable current')
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1});

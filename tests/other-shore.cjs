// The cut from the father's kitchen to Celia. No teleports past the bowl.
// CHROME=/usr/bin/chromium node tests/other-shore.cjs [--web]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
function pilot(){
  let frame=0,shoal=0,rose=false,seen;
  const check=(test,why)=>{if(!test)throw Error(JSON.stringify([why,place,mode,tale.act,tale.t,hero.x,hero.y,frame]))};
  const hold=(...ks)=>{for(const k of ks)if(!keys.has(k))press.add(k);keys.clear();for(const k of ks)keys.add(k)};
  const tick=(n=1)=>{while(n--){frameClock.before();update(STEP);frame++}};
  const tap=k=>{hold(k);tick();hold();tick()};
  const until=f=>{for(let i=0;!f()&&i<9000;i++)tick();check(f(),'timeout')};
  const draw=g.drawImage;
  const proto=CanvasRenderingContext2D.prototype,raw=proto.drawImage;
  proto.drawImage=function(img,...args){
    if(place==='berta'&&img===westPier.folio().quayrise)rose=true;
    return raw.call(this,img,...args)
  };
  g.drawImage=function(img,...args){
    if(place==='firstSwim'&&img.width===480&&img.height===64&&args[2]===40&&args[3]===16){
      const m=this.getTransform();
      if(m.e>0&&m.e<frameWidth()&&m.f>44&&m.f<650)shoal++
    }
    if(place==='berta'&&img===westPier.folio().quayrise)rose=true;
    if(seen&&img===seen)seen=null;
    return draw.call(this,img,...args)
  };
  function see(i){
    seen=openingLight.get('basinAnswer'+i);
    check(seen?.width,'take loaded');render();check(seen===null,'take drawn '+i)
  }
  function cross(actor){
    flush();resetTitle();route=4;selected=actor;wideView=!actor;
    frame=shoal=0;tap('jump');
    until(()=>hero.x>3290);render();check(shoal>10,"ribbon in shot");
    until(()=>tale.act==='turn');check(tale.rung&&frame>=38*120&&frame<47*120,'timed ascent');
    const elapsed=frame/120;
    if(actor){tap('pause');check(place==='wood','Silvio after turn')}
    return {elapsed,shoal}
  }
  function steer(){
    flush();resetTitle();beginTale(0);tick(10);
    hold('left','up','jump','attack','shoot');tick(2);
    check(hero.stroke>0&&!hero.attack&&!hero.fire,'only kick');
    tick(260);check(hero.y-hero.h>swimLane+44,'clear top bar');
    hold('down','dash');tick(2);check(hero.dash>0,'dive burst');
    tick(268);check(hero.y<swimLane+650&&hero.y>swimLane+535,'clear captions');
    hold();tap('pause');check(place==='berta','skip swim')
  }
  function meal(choice){
    const quiet=choice==='quiet';
    if(!quiet){flush();resetTitle();wideView=choice!=='carry';visitOldMan()}
    until(()=>tale.act==='kitchen');tick(140);
    hold('right');
    if(!quiet){
      tick(130);hold();tick(23);tap('use');tick(137);tap('use');tick(125);tap('use');
      tick(96);hold('right');tick(222)
    }else tick(362);
    hold();tick(35);tap('use');
    until(()=>tale.act==='supper');hold('down');until(()=>tale.act==='liria');hold();
    tick(211);see(0);
    if(choice==='skip'){
      tap('pause');check(place==='berta'&&!arc.journey.berta.heard,'early cut carries all knocks')
    }else{
      tick(184);
      if(quiet){check(!tale.answer,'quiet');see(0)}
      else{check(tale.answer.heard===1,'first knock');see(2)}
      until(()=>place==='berta');rose=false;tick(7);render();check(rose,'crouch under player control');
      if(quiet){
        const x=hero.x;hold('left');tick(12);hold();check(hero.x<x-1,'leave at once');return
      }
      const b=arc.journey.berta;
      check(b.heard===2&&b.rap.length===3,'last knock still to come');
      const remaining=b.due;tick(remaining-1);check(b.heard===2,'no early tap');tick();
      check(b.heard===3,'on time after the cut')
    }
    tick(600);check(arc.journey.berta.heard===3,'complete once')
  }
  return ()=>{steer();const other=cross(1),hers=cross(0);meal('quiet');meal('carry');meal('skip');return {hers,other}}
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'the-other-shore-')),file=path.join(dir,'game.html');
 let b;
 try{
   require('./support/write-game.cjs')(file,'window.crossing=('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href,{timeout:90000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:90000});
   const report=await p.evaluate(()=>crossing());
   assert.deepEqual(errors,[]);console.log('PASS swim, interruption, silence, late knock and skipped reply',report)
 }finally{await b?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

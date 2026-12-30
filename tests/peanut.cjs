// Three ways to play with Peanut. Exercise both the collar route and the fed patrol.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
function visit(actor){
 function check(result,label){
   if(!result)throw Error(label+' '+JSON.stringify([place,mode,hero.x,hero.y,interaction().active?.tag,
     arc.liria.cat,coins]))
 }
 function step(n=1){for(let i=0;i<n;i++)update(STEP);render()}
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 function tap(code='KeyE',n=2){key(code,true);step(n);key(code,false)}

 function play(kind){
   check(interaction().active?.tag==='cat','find Peanut');
   tap();check(mode==='choice','play menu');
   const label={hand:'Offer your knuckles',silk:'Dangle a tassel',fish:'Toss the canvas fish'}[kind];
   const i=liriaChoice.options.findIndex(([name])=>name===label);
   check(i>=0,'missing activity');
   for(let j=0;j<i;j++)tap('ArrowDown');
   tap();check(peanutMoment()?.kind===kind,kind+' did not start')
 }
 resetTitle();route=4;start(actor);
 Object.assign(arc.journey,{down:true,rung:true,nextWatch:T+230,watch:1,strokeAt:T,litAt:T});
 if(!!actor!==wideView)tap('KeyB');
 arrive('liria',367,584,-1);T=14.76;step();
 tap();check(mode==='talk'&&lines[0][1].includes('PEANUT'),'read collar');tap('Escape');
 const drawn=new Set();
 const draw=g.drawImage;
 g.drawImage=function(image,x,y,...args){
   if(image===art.catKick&&args[0]===384)drawn.add(x/384+4*(y/341));
   return draw.call(this,image,x,y,...args)
 };
 play('fish');
 for(let i=0;i<97;i++)step(3);
 const snapshotData=decodeRun(snapshot());check(snapshotData,'save during wrestle');
 const age=peanutMoment().age;
 resumeSnapshot(snapshotData);check(peanutMoment()?.age===age,'restore kick');tap('Escape');
 for(let i=0;i<94;i++)step(3);
 check(!peanutMoment()&&drawn.size===12,'missed a drawing '+[...drawn]);
 check(liriaCatX()===304&&!arc.liria.fed,'moved the patrol or fed with toy');
 play('hand');step(143);check(!!peanutMoment(),'left too soon');
 tap('Space');check(!peanutMoment()&&hero.vy<0,'jump out of kneel');
 step(136);play('silk');step(285);check(!!peanutMoment(),'missed the leap');step(170);
 check(!peanutMoment()&&!arc.liria.cat,'stray passenger');
 arc.liria.rack=true;tap();tap();tap('Escape');step(938);
 check(arc.liria.fed&&arc.liria.cat?.at==='liria','real sprat');
 hero.hp--;tap();tap('Escape');step(12);
 check(hero.hp===hero.max&&peanutMoment()?.kind==='hand','scratching did not heal');
 step(550);check(arc.liria.cat.called&&arc.liria.cat.x>315,'missed ferry call');
 g.drawImage=draw;
 return which
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'peanut-')),file=path.join(tmp,'visit.html');
 let browser;
 try{
   const source=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,source.replace('\nboot();','\nwindow.visit='+visit.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const actor of [0,1]){
     const who=await page.evaluate(actor=>window.visit(actor),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'collar, 12 wrestling cels, reload during kick, scratch, tassel, feeding and ferry call')
   }
 }finally{
   if(browser)await browser.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});

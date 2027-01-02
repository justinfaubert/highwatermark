// CHROME=/usr/bin/chromium node tests/offcut.cjs [--web] [SHOTS=directory]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');

function pilot(){
 const seen=new Map();
 const frames=new Set(),proto=CanvasRenderingContext2D.prototype,canvasDraw=proto.drawImage;
 proto.drawImage=function(img,...args){
   if(img===art.kitSwim)frames.add(args[0]+','+args[1]);
   return canvasDraw.call(this,img,...args)
 };
 const draw=g.drawImage.bind(g);
 g.drawImage=(img,...args)=>{
   for(const name of ['offcutPin','offcutWind','offcutSeam','offcutQuay','kitPortraits','offcutPattern','offcutGift','offcutCompany'])
     if(img===art[name])seen.set(name,args);
   return draw(img,...args)
 };
 function tick(n,key){
   flush();if(key){keys.add(key);press.add(key)}
   while(n-->0)update(STEP);
   flush()
 }
 function check(ok,label){
   if(!ok)throw Error(label+JSON.stringify({which,place,mode,T,near:interaction().active?.n,act:tale.act,t:tale.t,seen:[...seen.keys()]}))
 }
 function photo(...names){
   seen.clear();render();for(const name of names)check(seen.has(name),'missing '+name);
 }
 // Sample the actual lens every three ticks. Neither aspect should
 // uncover the ghost hand on the left of the loosened-hair frames.
 function shutter(n,key){
   flush();if(key){keys.add(key);press.add(key)}
   const sweep=new Set();let last=-1,count=0;
   for(let j=1;j<=n;j++){
     update(STEP);
     if(j%3)continue;
     seen.clear();unpin.paint(frameWidth(),tale.t);
     const pin=seen.get('offcutPin');
     const [x,y,w,h,left,,width]=pin||seen.get('offcutWind');
     const frame=x/w+(pin?3:4)*y/h;
     if(pin){
       check(frame===0||frame>=4,'blurred grip');
       if(frame>4)check(-left*w/width>=350,'hand in release');
     }else{
       sweep.add(frame);
       count=frame===last?count+1:1;last=frame;
       if(frame%4)check(count<=3,'held a transitional exposure '+frame)
     }
   }
   flush();
   if(key)for(const i of [0,4,8,12])check(sweep.has(i),'missed wind key '+i)
 }
 function next(n=1){while(n-->0)nextLine()}
 window.snap=(take,wide)=>{
   wideView=wide;
   switch(take){
    case 'swim':flush();resetTitle();beginTale(0);frames.clear();
      for(let i=0;i<25;i++){tick(10,'right');photo()}
      check(frames.size>=10,'free stroke missed '+frames.size);
      tick(15,'right');check(hero.wet&&inSwim(),'swim');photo();break;
    case 'home':
      endTale();enterPainted('berta',689,822);tick(140);
      check(interaction().active?.n==='Let your hair down','no pins');photo();break;
    case 'pin':tick(1,'use');tick(38);photo('offcutPin');break;
    case 'grip':shutter(33);photo('offcutPin');break;
    case 'clear':shutter(33);photo('offcutPin');break;
    case 'shoulder':tick(43);photo('offcutWind');break;
    case 'wind':shutter(204,'jump');photo('offcutWind');break;
    case 'linger':
      tick(1070,'use');photo('offcutWind');check(mode==='tale','time cap');
      tick(126);check(mode==='play','let go');tick(1,'use');tick(53);tick(1,'dash');
      check(mode==='play'&&!tale.act,'cancel');photo();break;
    case 'talk':
      arrive('roofs',1740,913);tick(4);sailTrade.bell(arc.journey);photo('offcutCompany');break;
    case 'drawing':next(3);photo('offcutPattern','offcutCompany');break;
    case 'thumb':next();photo('offcutPattern','kitPortraits');break;
    case 'offer':
      nextLine(true);arrive('liria',614,412);sailTrade.offer(arc.journey);
      photo('offcutCompany');check(mode==='choice','deposit');break;
    case 'fitting':pickLiria(liriaChoice.options.length-1);sailTrade.give(arc.journey);photo('offcutGift');break;
    case 'after':next(2);photo('kitPortraits');break;
    case 'nico':nextLine(true);nico(arc.liria);photo('offcutQuay');break;
    case 'inez':nextLine(true);arrive('lowerBell',712,584);inez(arc.liria);photo('offcutQuay');break;
    case 'sew':
      nextLine(true);seamTable.begin(()=>{});tick(134);photo('offcutSeam');break;
    case 'needle':tick(74,'use');photo('offcutSeam');break;
    case 'snug':tick(85,'use');photo('offcutSeam');tick(133);check(mode==='play','still sewing');break;
    case 'silvio':
      flush();resetTitle();route=4;start(1);enterPainted('berta',689,822);tick(6);
      check(interaction().active?.n!=='Let your hair down','crossed heroes');
      arrive('liria',614,412);sailTrade.give(arc.journey);next(2);photo('kitPortraits');break
   }
 }
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offcut-')),file=path.join(dir,'test.html'),out=process.env.SHOTS;
 let browser;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   if(out){
     fs.mkdirSync(out,{recursive:true});
     await p.evaluate(()=>{
       const c=document.getElementById('game');document.body.append(c);
       c.style.cssText='position:fixed;inset:0;z-index:99999;margin:0;width:100vw!important;height:100vh!important;border:none;max-width:none;max-height:none'
     })
   }
   for(const w of [true,false]){
     await p.setViewportSize({width:w?1280:960,height:720});
     for(const name of 'swim home pin grip clear shoulder wind linger talk drawing thumb offer fitting after nico inez sew needle snug silvio'.split(' ')){
       await p.evaluate(([n,w])=>window.snap(n,w),[name,w]);
       if(errors.length)throw Error(errors.join('\n'));
       if(out){
         await p.screenshot({type:'jpeg',quality:95,path:path.join(out,(w?'wide-':'classic-')+name+'.jpg')})
       }
     }
     console.log('PASS',w?'wide':'classic','pin, wind, release and retreat, portraits and both detail shots')
   }
 }finally{await browser?.close();fs.rmSync(dir,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

// Run from the door with the real input queue and a fixed clock. No enemy,
// power or phase changes by the pilots. All practice starts with bare wrists.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');

function fence(actor){
 const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
 const tap=code=>{key(code,true);update(STEP);key(code,false)};
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+which+' '+mode+' '+T+' '+list[0].phase)};
 const bouts=[];
 for(const technique of ['hold','rush','change','pass','answer']){
   resetTitle();route=4;start(actor);flags.spurs=true;arrive('fulling',506,fullFloor);
   const e=list[0],p=hero,j=arc.journey;
   const hp=p.hp,bank=coins;
   tap('KeyE');tap('Escape');tap('KeyE');
   for(let harder=0;harder<=(technique==='answer'?1:0);harder++){
     if(harder){
       tap('KeyE');tap('ArrowDown');tap('KeyE')
     }
     check(e.duel&&e.phase==='salute'&&e.hard===!!harder,'Accept challenge');
     let last=-500,dash=0,phase;
     const results=[];
     for(let i=0;i<5500&&mode==='play';i++){
       const dx=e.x-p.x,d=abs(dx),state=e.phase,reverse=Math.sign(dx)!==p.face;
       if(state!==phase){
         if(state==='point')results.push(e.reason);
         check(decodeRun(snapshot()),'Restore '+state);
         render();phase=state
       }
       let advance=false,cut=false;
       const heldKeys=[];
       const hold=code=>{key(code,true);heldKeys.push(code)};
       switch(technique){
         case 'hold':if(!i)key('KeyX',true);break;
         case 'rush':cut=i%22===0;advance=d>125;break;
         case 'change':{
           advance=d>137&&state!=='point'||reverse;
           const open=state==='salute'&&e.cool<.075||!e.breaking&&['wind','pace','recover'].includes(state);
           cut=open&&d<175&&i-last>=27;
           if(cut&&p.combo===2&&!e.you)hold('KeyS');
           break
         }
         case 'pass':
           advance=d>116&&state!=='point'||reverse;
           if(state==='wind'&&e.cool<.13&&d<146&&!p.cool){hold('ShiftLeft');advance=true;dash=i}
           cut=dash&&i-dash>16&&i-dash<25&&!reverse&&i-last>28;
           break;
         case 'answer':{
           const blue=state==='wind'&&canAnswerNelo(e)&&e.cool<.083&&d<175;
           if(blue&&e.lineHeight)hold(e.lineHeight>0?'KeyS':'KeyW');
           advance=(d>146||reverse)&&!['salute','point'].includes(state);
           cut=(blue||state==='parried'&&e.age>.095&&!p.queue)&&i-last>14;
           break
         }
       }
       if(advance)hold(dx>0?'KeyD':'KeyA');
       if(cut){hold('KeyX');last=i}
       update(STEP);
       for(const code of heldKeys)key(code,false)
     }
     key('KeyX',false);
     check(!e.duel&&p.hp===hp&&coins===bank&&Math.max(e.you,e.him)===3,'Result, health and purse');
     const label=technique+' '+results.join(' ');
     bouts.push(label);
     if(technique==='hold'||technique==='rush')check(e.him===3&&!flags.shuttle,label);
     if(technique==='change')check(results.includes('Sweep')&&results.includes('Turn'),label);
     if(technique==='pass'||technique==='answer'){
       check(e.you===3&&!e.him&&results.every(x=>x===(technique==='pass'?'Pass':'Riposte')),label);
       if(!harder)tap('Escape');
       check(worn('shuttle')&&j.backStair&&j.notes.filter(id=>id==='shuttle').length===1,'First purse');
       if(harder)check(j.lateWin&&j.notes.includes('secondShift'),'Second shift');
       else check(decodeRun(snapshot())?.flags.shuttle,'Carry knot into save')
     }
   }
 }
 return {who:which,bouts}
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nelo-')),file=path.join(dir,'game.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.testNelo='+fence.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   for(const actor of [0,1]){
     const page=await browser.newPage(),errors=[];
     page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     const title=()=>page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     await page.goto(pathToFileURL(file).href);await title();
     const result=await page.evaluate(i=>window.testNelo(i),actor);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',result.who,result.bouts.join(' / '));
     await page.close()
   }
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

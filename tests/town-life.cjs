// Chromium, with either the offline game or python3 build.py --web.
// Compare small painted regions through the browser so the web build can
// keep the usual cross-origin restrictions on reading a local canvas.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');

function checkTown(id,t,phase){
 if(place!==id){
   if(mode==='title'){wideView=true;route=4;start(0)}
   arrive(id,id==='liria'?1550:616,id==='loft'?566:584)
 }
 T=local=t;
 const l=arc.liria;
 if(id==='liria'){cam=960;l.net=phase}
 if(id==='loft'){l.freight=1;l.docked=phase===1;l.paid=phase===2}
 if(id==='shore'){l.cup=phase?4:1;l.reveal=0}
 if(id==='lowerBell'&&phase)l.cat={at:id,age:t,act:'thread',dir:1,x:633};
 const before=snapshot();
 fitPanel();paintLiria();
 g.save();g.translate(-leftEdge(),0);liriaPeople();g.restore();
 if(snapshot()!==before)throw Error('Painting changed the ledger in '+id);
 return c.width
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'town-life-')),file=path.join(dir,'town.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.checkTown='+checkTown.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage({viewport:{width:1320,height:835}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   async function compare(id,[x,y,width,height],a,b,label){
     async function region(args){
       const w=await page.evaluate(v=>window.checkTown(...v),[id,...args]);
       const rect=await page.locator('#game').boundingBox(),scale=rect.width/w;
       return page.screenshot({clip:{x:rect.x+x*scale,y:rect.y+y*scale,width:width*scale,height:height*scale}})
     }
     const one=await region(a),two=await region(b),again=await region(a);
     assert(!two.equals(one),label+' never moved');
     assert(again.equals(one),label+' changed when returning to the same clock')
   }
   await compare('liria',[730,210,203,246],[2,false],[9,false],'Fish delivery');
   await compare('liria',[740,391,54,98],[2,false],[2,true],'Purchased net tie');
   await compare('lowerBell',[98,393,170,108],[.5,0],[2.24,0],'Split-tail flight');
   await compare('lowerBell',[650,450,115,120],[.92,1],[1.19,1],'Inez lifts lace');
   await compare('loft',[600,480,80,45],[2,0],[3.3,0],'Log leaf');
   await compare('loft',[1184,384,55,46],[2,1],[2,2],'Freight signal');
   await compare('shore',[32,370,15,20],[2,0],[3,0],'Headland flash');
   await compare('shore',[420,210,14,14],[7,1],[8,1],'Eyelid answer');
   assert.deepEqual(errors,[]);
   console.log('PASS eight clock and ledger changes, repeatable rendering, unaffected simulation')
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

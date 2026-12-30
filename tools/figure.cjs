// Build index.html first. Export draw lists from the real game in an isolated page.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const bridges=require('./bridges.cjs');
function capture(bridges,plates){
 const frames=[],labels=[],joints=[],textures={},fps=60,width=640,height=540,ids=new Map();
 const original=g.drawImage,images=new Map();
 let list,lines;
 window.sampleRig=(m,near,far,hand,other)=>{
   const mat=g.getTransform();
   const path=(...a)=>{
     const xy=[];
     for(let i=0;i<a.length;i+=2){
       const p=mat.transformPoint({x:a[i],y:a[i+1]});
       xy.push(+p.x.toFixed(2),+p.y.toFixed(2))
     }
     lines.push(xy)
   };
   path(m.hx,m.hy,m.core,m.chest,m.neckX,m.neckY);
   path(near[0],near[1],far[0],far[1]);
   path(hand[0],hand[1],other[0],other[1]);
   for(const limb of [near,far,hand,other])path(...limb.slice(0,6))
 };
 function emit(id,img,x,y){
   if(!list)return;
   if(!images.has(id)){images.set(id,img);textures[id]=img.toDataURL()}
   const M=g.getTransform().translate(x,y);
   list.push([id,...[M.a,M.b,M.c,M.d,M.e,M.f,g.globalAlpha].map(n=>+n.toFixed(5))])
 }
 const restore=bridges(emit);
 g.drawImage=function(img,x,y,...args){
   if(!ids.has(img))for(const [id,value] of pearlLayers){
     if(value.c===img){ids.set(img,id);break}
   }
   const id=ids.get(img);
   if(id)emit(id,img,x,y);
   original.call(g,img,x,y,...args)
 };
 try{
   for(const actor of [0,1]){
     resetTitle();route=4;selected=actor;visitYard();openWardrobe();fitting.page=2;
     const coat=actor?'Silvio':'Celia';
     for(const [study,name] of ['Turn','Walk','Run','Swim','Still','Saber'].entries()){
       if(study===2){
         closeWardrobe();flush();arrive('arsenal',250,1160);
         for(let tick=0;tick<250;tick++)update(STEP);
         keys.add('right')
       }
       fitting.face=1;fitting.angle=0;fitting.study=study;
       delete fitting.turned;delete fitting.from;delete fitting.outgoing;
       fitting.opened=4;
       if(study===5){
         resetTitle();route=0;start(actor);arrive('viaduct',500,583);
         for(let k=0;k<45;k++)update(STEP)
       }
       const count=[4,2,2,2,4,1.5][study]*fps;
       let cuts=0;
       for(let j=0;j<count;j++){
         if(study===2){
           if(j===fps){keys.clear();keys.add('left')}
           update(STEP);update(STEP)
         }else if(study!==5)clock=T=4+j/fps;
         else for(let k=0;k<2;k++){
           if(hero.swing===cuts&&cuts<3&&(!hero.attack||hero.attack<.1)){
             press.add('attack');cuts++
           }
           update(STEP)
         }
         if(!study&&j%fps===12)turnGlass();
         const p={...newPlayer(),x:210,y:524,h:371,face:1,ground:true,stride:{...emptyStride(),heading:1}};
         list=[];lines=[];g.save();g.resetTransform();
         if(study===2){
           g.translate(320,466);g.scale(2.1,2.1);g.translate(-hero.x,-hero.y);
           driveFigure(hero)
         }else if(study===5){
           g.translate(198,445);g.scale(1.76,1.76);g.translate(-500,-583);
           driveFigure(hero)
         }else{
           g.translate(110,-28);
           if(study>0&&study<4)movingGlass(p,study);else driveFigure(p,mirrorPose)
         }
         g.restore();
         if(!list.length)throw Error('Empty '+name+' '+actor);
         if(lines.length!==7)throw Error('Missing joint recording');
         frames.push(list);joints.push(lines);labels.push(coat+'  /  '+name);list=null
       }
       if(study===2){keys.clear();openWardrobe();fitting.page=2}
       if(study===5&&hero.swing!==3)throw Error('Missing saber stroke')
     }
   }
 }finally{restore();g.drawImage=original}
 const ref=document.createElement('canvas');ref.width=width;ref.height=height;
 const references={},ctx=ref.getContext('2d');
 for(const i of plates){
   ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#081429';ctx.fillRect(0,0,width,height);
   for(const [id,a,b,c,d,e,f,alpha] of frames[i]){
     ctx.setTransform(a,b,c,d,e,f);ctx.globalAlpha=alpha;ctx.drawImage(images.get(id),0,0)
   }
   references[i]=ref.toDataURL()
 }
 return {clip:{width,height,fps,labels,frames,joints},textures,references}
}
async function main(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hwm-figure-'));
 const file=path.join(dir,'index.html');
 const b=await chromium.launch({args:['--allow-file-access-from-files'],executablePath:process.env.CHROME});
 try{
   fs.symlinkSync(path.resolve('assets'),path.join(dir,'assets'),'dir');
   fs.writeFileSync(file,fs.readFileSync('index.html','utf8')
     .replace('if(sil)drawCoast(p,m','window.sampleRig(m,near,far,hand,other);if(sil)drawCoast(p,m')
     .replace('\nboot();',()=> '\nwindow.capture=plates=>('+capture+')('+bridges+',plates);boot();'));
   const page=await b.newPage();page.on('pageerror',e=>console.error(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50});
   const plates=process.env.PLATES?[0,48,173,279,424,525,733,844,973,1106,1210,1354,1430,1664,1775]:[0];
   const {clip,textures,references}=await page.evaluate(indices=>window.capture(indices),plates);
   const png=data=>Buffer.from(data.split(',')[1],'base64');
   if(process.argv.includes('--godot')){
     const out=path.join(__dirname,'figure-godot');
     fs.mkdirSync(out+'/textures',{recursive:true});
     for(const [name,data] of Object.entries(textures))fs.writeFileSync(out+'/textures/'+name+'.png',png(data));
     fs.writeFileSync(out+'/clip.json',JSON.stringify(clip))
   }
   const save=process.argv.find(arg=>arg.startsWith('--html='));
   if(save){
     const html=fs.readFileSync(path.join(__dirname,'figure-player.html'),'utf8');
     fs.writeFileSync(path.resolve(save.slice(7)),html.replace('/*CLIP_DATA*/',()=>JSON.stringify({clip,textures})))
   }
   if(process.env.REFERENCE)fs.writeFileSync(process.env.REFERENCE,png(references[0]));
   if(process.env.PLATES){
     fs.mkdirSync(process.env.PLATES,{recursive:true});
     for(const i of plates)fs.writeFileSync(path.join(process.env.PLATES,i+'.png'),png(references[i]))
   }
   console.log(clip.frames.length+' frames, '+Object.keys(textures).length+' shared cutouts')
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1});

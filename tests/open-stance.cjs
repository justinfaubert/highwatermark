// CHROME=/usr/bin/chromium node tests/open-stance.cjs [--web]
// Follow actual drawing calls across a release. The full stop used to swap
// the entire actor long after the last horizontal movement.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {pathToFileURL}=require('node:url')
function openStance(){
  const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,T,hero.x,hero.vx]))}
  function move(t,...held){
    for(const k of held)if(!keys.has(k))press.add(k)
    keys.clear()
    for(const k of held)keys.add(k)
    while(t-->0)update(STEP)
  }
  flush();resetTitle();route=4;selected=0;start(0)
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage
  let head,plate,chest,frames=0
  proto.drawImage=function(src,...args){
    // These are the cuts of vivo_turn at the illustrator's resolution.
    // The two transforms must be independent even at maximum twist.
    if(this.canvas.width===572){
      if(src.width===145&&src.height===94){
        plate??=src
        check(plate===src,'different face')
        head=this.getTransform()
      }
      if(src.width===104&&src.height===184){
        const {a,b}=this.getTransform()
        chest=Math.hypot(a,b)
      }
    }
    draw.call(this,src,...args)
  }
  function sample(){
    head=chest=null
    check(westPier.draw(hero)&&head&&chest,'missing three-quarter view')
    const {a,b,c,d,e,f}=head
    check(abs(Math.hypot(a,b)-1)<1e-5&&abs(Math.hypot(c,d)-1)<1e-5,'head scale')
    frames++
    return {x:e,y:f,width:chest}
  }
  try{
    for(const wide of [true,false])for(const dir of [-1,1])for(const walk of [true,false]){
      wideView=wide
      flush();arrive('viaduct',625,583,dir);list=[]
      move(72)
      const still=sample(),keys=[dir<0?'left':'right',...(walk?['town']:[])]
      move(62,...keys)
      let prev=sample(),min=1,max=0
      for(let j=0;j<(walk?130:70);j++){
        move(1,...keys);prev=sample()
        min=Math.min(min,prev.width);max=Math.max(max,prev.width)
      }
      check(max-min>.12&&min>.6,'no visible shoulder counterturn')
      const start=prev.width
      for(let t=1;t<=64;t++){
        move(1)
        const next=sample()
        check(abs(next.width-prev.width)<.05,'abrupt shoulder change')
        if(t===7)check(next.width>start+.005,'late response to release')
        if(t>=15)check(abs(next.width-still.width)<1e-4,'delayed opening')
        if(t>26)check(Math.hypot(next.x-prev.x,next.y-prev.y)<1.5,'late head jump')
        prev=next
      }
      move(23,...keys);move(6);sample();move(3,...keys);sample()
      const state=snapshot()
      render(.25);render(.75)
      check(state===snapshot(),'render changed save')
    }
  }finally{proto.drawImage=draw}
  console.log('PASS',frames,'registered heads, walking and running releases and restarts in both directions and widths')
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'open-stance-')),file=path.join(tmp,'test.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.openStance='+openStance.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text().startsWith('PASS'))console.log(m.text())});
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.openStance());
   if(errors.length)throw Error(errors.join('; '))
 }finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

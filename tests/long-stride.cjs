// CHROME=/usr/bin/chromium node tests/long-stride.cjs [--web]
// Sample the actual rig, then follow the handoff through the game renderer.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {pathToFileURL}=require('node:url')
function longStride(){
  const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([msg,place,mode,T,hero?.x,hero?.y,hero?.fire]))}
  function advance(t,...next){
    for(const a of next)if(!keys.has(a))press.add(a)
    keys.clear()
    for(const a of next)keys.add(a)
    while(t-->0)update(STEP)
  }
  function stage(){
    flush();resetTitle();route=4;selected=0;start(0)
    arrive('viaduct',325,583);list=[]
    advance(35)
    check(livingCelia()&&hero.ground,'no floor')
  }
  stage()
  // Every contact is in the same place on the paving until toe-off.
  // Solve the tested curves at 200 samples per step including the wrap.
  let count=0
  for(const [run,span] of [[0,56],[.5,76],[1,96],[1,144],[1,216]]){
    let last,zero,high=0,reach=0
    for(let j=0;j<=400;j++){
      const m={step:(j%400)/200,clock:j/800,advance:1,lean:.05,span,run,rise:0,dip:0}
      const feet=westPier.feet(m),b=westPier.stridePose(m,feet),f=feet[0]
      if(last){
        check(Math.hypot(f.x-last.f.x,f.y-last.f.y)<4,'ankle jump '+[run,span,j])
        check(abs(b.y-last.b.y)<1.8,'pelvis jump '+[run,span,j])
      }
      last={f,b}
      if(!j)zero=f.plant
      if(f.down)check(abs(f.plant+m.step*span*3.25-zero)<.001,'skating on paving')
      if(run===1){
        check(b.pitch<.11&&b.pitch>.04,'rib pitch')
        high=Math.max(high,-f.y)
        reach=Math.max(reach,f.x)
        if(f.down){
          const toe=f.x+49*Math.cos(f.a)-34*Math.sin(f.a)
          check(abs(toe-49+m.step*span*3.25-zero)<.001,'lost toe while rolling')
        }
      }
      if(j%20===0)check(westPier.glass({...m,look:0,wind:1,face:1}).boots.length===2,'lost leg')
      count++
    }
    if(run===1)check(high>166&&reach<99,'heel failed to fold')
  }
  const gun=pearlLayer('gun'),draw=g.drawImage.bind(g),paint=westPier.draw
  let mouth,used,rounds=0,frames=0
  g.drawImage=(source,x,y,...rest)=>{
    if(source===gun.c)mouth=g.getTransform().transformPoint(new DOMPoint(x+662*gun.k,y+109*gun.k))
    draw(source,x,y,...rest)
  }
  westPier.draw=p=>(used=paint(p))
  function actor(kind,aim){
    mouth=null;g.save();g.resetTransform();check(westPier.draw(hero),kind+' changed figure');g.restore()
    if(aim){
      const [x,y]=barrel(hero,aim)
      check(mouth&&Math.hypot(mouth.x-x,mouth.y-y)<1.2,kind+' muzzle '+[x,y,mouth?.x,mouth?.y])
      rounds++
    }
    if(frames++%12===0){
      used=null
      const snap=snapshot()
      render(.37);render()
      check(used&&snap===snapshot(),kind+' missed renderer or changed save')
    }
  }
  const point=a=>Object.assign(sight,{device:'pad',stick:true,ux:Math.cos(a),uy:Math.sin(a)})
  for(const wide of [true,false]){
    wideView=wide;stage()
    point(0);advance(22,'right','aim')
    const startX=hero.x
    for(let j=0;j<=64;j++){
      point(j*Math.PI/32)
      advance(1,'right','aim');actor('moving aim',aimVector(hero))
    }
    check(hero.face===1&&hero.x>startX,'aim took over the feet')
    point(2.72);advance(1,'right','shoot')
    check(hero.fire&&shots.some(b=>b.mine&&b.vx<0),'backward shot')
    actor('cross',hero.shotLine)
    for(let i=0;i<79;i++){
      advance(1,'right','shoot');actor('charge')
    }
    check(hero.charging&&hero.hold===1,'spring')
    advance(1,'right')
    check(hero.releasing&&hero.fire,'release')
    actor('charged shot',hero.shotLine)
    stage();advance(10,'right','jump');advance(1,'right','shoot')
    check(!hero.ground&&hero.fire,'jump shot')
    for(let i=0;i<109;i++){
      advance(1,'right');actor('keyboard and recovery')
      if(i===6)check(mouth&&shots.some(b=>b.mine),'missing keyboard shot')
    }
    stage()
    sight.squeeze='hip'
    advance(1,'shoot');check(hipStance(hero),'hip shot')
    actor('hip',hero.shotLine)
    stage();flags.bell=true;hero.power=100
    advance(1,'toll');check(hero.toll,'bell action')
    for(let i=0;i<78;i++){actor('toll');advance(1)}
    hero.hurt=.21
    for(let i=0;i<27;i++){actor('hurt');advance(1)}
    flush();arrive('arsenal',1905,785,1);advance(9,'right')
    check(hero.wall===-1,'missed mast')
    for(let j=0;j<14;j++){advance(1,'right');actor('slide')}
    advance(1,'jump','right');check(hero.vy<0&&!hero.wall,'kick')
    actor('push')
    flush();resetTitle();selected=0;startFort();advance(30)
    for(let k=0;k<100;k++){advance(1,'down','right');actor('crouch')}
    check(hero.sneak&&hero.stride.softDepth===1,'low walk')
    flush();arrive('saltPans',348,610);list=[]
    for(let k=0;k<81;k++){advance(1,'up');actor('rail')}
    check(hero.climb&&hero.y<541,'no rail motion')
    const railY=hero.y
    for(let k=0;k<20;k++){advance(1);actor('rest on brass')}
    check(hero.y===railY,'rail drift')
  }
  console.log('PASS',count,'stride samples,',rounds,'muzzle locations,',frames,'game poses including turn, jump, hip, charge, recovery, mast and Bell')
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'long-stride-')),file=path.join(tmp,'test.html');
 let browser;
 try{
   const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8');
   if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir');
   fs.writeFileSync(file,src.replace('\nboot();','\nwindow.longStride='+longStride.toString()+';\nboot();'));
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text().startsWith('PASS'))console.log(m.text())});
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
   await page.goto(pathToFileURL(file).href);
   await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   await page.evaluate(()=>window.longStride());
   if(errors.length)throw Error(errors.join('; '))
 }finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

// CHROME=/usr/bin/chromium node tests/painted-cut.cjs [--web]
// Verify the hand against the screen transform of the equipped blade, and
// both against the combat trace. Use actual key presses and the game clock.
const {chromium}=require('playwright-core'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {pathToFileURL}=require('node:url')

function swordTest(){
  function verify(ok,reason){
    if(!ok)throw Error(JSON.stringify({reason,place,T,mode,combo:hero.combo,air:hero.flightCut?.kind}))
  }
  function step(...next){
    for(const k of next)if(!keys.has(k))press.add(k)
    keys.clear()
    for(const k of next)keys.add(k)
    update(STEP)
  }
  const cuts=new Set(),blades=[pearlLayer('blade0'),pearlLayer('blade1')]
  let pose,old,hilt,tip,assists=0,turns=0
  const paint=saltBlade.draw,imprint=g.drawImage.bind(g)
  saltBlade.draw=(ctx,p,folio,poses,m)=>{
    const custom=poses.custom
    const tools={...poses,custom:(s,t)=>{pose=s;return custom(s,t)}}
    return paint(ctx,p,folio,tools,m)
  }
  g.drawImage=(img,x,y,...args)=>{
    const blade=blades.find(b=>img===b.c)
    if(blade){
      const mat=g.getTransform(),point=(u,v)=>mat.transformPoint(new DOMPoint(x+blade.u+u*blade.k,y+blade.v+v*blade.k))
      hilt=point(0,0)
      tip=point(612,-7*612/bladeLength(hero))
    }
    imprint(img,x,y,...args)
  }
  function check(){
    const p=hero
    if(!p.attack&&!guarding(p)&&p.stride.steel<.05){old=null;return}
    pose=tip=hilt=null
    g.save();g.resetTransform()
    verify(westPier.draw(p)&&pose&&hilt,'unpainted movement or missing sword')
    g.restore()
    const [sx,sy,ex,ey,wx,wy,a]=pose.near
    const x=snap(p.x)+(wx+5*Math.cos(a))*p.face*p.h/147
    const y=snap(p.y)+(wy+5*Math.sin(a))*p.h/147
    verify(Math.hypot(x-hilt.x,y-hilt.y)<.01,'hand separated from hilt')
    verify(Math.hypot(ex-sx,ey-sy)<29&&Math.hypot(ex-wx,ey-wy)<30,'overextended arm')
    if(old){
      verify(Math.hypot(old.x-pose.x,old.y-pose.y)<10,'jump in hip')
      for(let j=0;j<2;j++){
        const [a,b]=old.legs[j],[c,d]=pose.legs[j]
        verify(Math.hypot(c-a,d-b)<16,'skipped footfall')
      }
    }
    old=pose
    if(guarding(p)){
      cuts.add('guard')
      if(p.guard>.1)verify(pose.legs[1][0]-pose.legs[0][0]>24,'crossed feet under guard')
    }
    if(!p.attack)return
    if(pose.shell&&pose.crown)turns++
    cuts.add(airborneBlade(p)?p.flightCut.kind:p.finish?'linked':p.combo)
    const trace=p.traces?.at(-1)
    verify(trace&&Math.hypot(hilt.x-trace[0],hilt.y-trace[1])<1&&
      Math.hypot(tip.x-trace[2],tip.y-trace[3])<1,'drawn edge left collision trace')
    assists++
  }
  function stage(){
    flush();resetTitle();selected=0;route=4;start(0);arrive('viaduct',500,583);list=[];old=null
    for(let i=0;i<30;i++)step()
  }
  function link(){
    // Start immediately after a pair of confirmed cuts.
    Object.assign(hero,{links:2,linkRoom:place,connected:hero.swing,last:T-.08,combo:2})
  }
  stage()
  for(let i=0;i<165;i++){
    if([0,40,79].includes(i))step('attack')
    else step()
    check()
    if(i===12||i===115){
      const saved=snapshot()
      render(.46);render()
      verify(saved===snapshot(),'render changed simulation')
    }
  }
  stage();link()
  for(let i=0;i<68;i++){
    if(i===0)step('attack')
    else step()
    check()
  }
  stage()
  for(let i=0;i<126;i++){
    if(i<34)step('brace')
    else if(i<92)step('brace','left')
    else step()
    check()
  }
  verify(hero.face===1&&hero.x<475,'guard lost its heading')
  for(const kind of ['reach','turn','lift','fall']){
    stage()
    for(let i=0;i<19;i++)step('jump','right')
    if(kind==='turn')link()
    step('attack','right',kind==='lift'?'up':kind==='fall'?'down':'right')
    verify(hero.flightCut?.kind===kind,'air cut did not begin')
    for(let i=0;i<81;i++){
      check()
      step('right')
    }
    verify(hero.ground,'did not recover the ground')
  }
  // Turn back and commit to a low cut, then let the grip empty again.
  stage()
  for(let i=0;i<24;i++)step('left')
  for(let i=0;i<20;i++)step()
  step('down','attack')
  verify(hero.cut===1&&hero.face===-1,'reverse low cut')
  for(let i=0;i<62;i++){check();step()}
  for(let i=0;i<240;i++)step()
  pose=null
  verify(westPier.draw(hero)&&!pose,'failed to return to idle')
  verify(cuts.size===9&&turns>=12&&assists>300,'missing contact or turn')
  console.log('PASS painted guard, three cuts, linked pivot, four air cuts, landing, '+assists+' grip and edge samples')
}

;(async()=>{
  const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web')
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'painted-cut-')),file=path.join(tmp,'test.html')
  let browser
  try{
    const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8')
    if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir')
    fs.writeFileSync(file,src.replace('\nboot();','\nwindow.swordTest='+swordTest.toString()+';\nboot();'))
    browser=await chromium.launch({executablePath:process.env.CHROME||undefined})
    const page=await browser.newPage(),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.text().startsWith('PASS'))console.log(m.text())})
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>1})
    await page.goto(pathToFileURL(file).href)
    await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40})
    await page.evaluate(()=>window.swordTest())
    if(errors.length)throw Error(errors.join('; '))
  }finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})()

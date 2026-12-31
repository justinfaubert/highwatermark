// CHROME=/usr/bin/chromium node tests/reactions.cjs [--web]
// Exercise actual contacts, including the 120 Hz step and display hooks.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')

function reactions(){
  const check=(ok,note)=>{if(!ok)throw Error(JSON.stringify([note,which,place,hero.x,hero.y,T]))}
  function advance(count,...buttons){
    for(const key of buttons)if(!keys.has(key))press.add(key)
    keys.clear()
    for(const key of buttons)keys.add(key)
    while(count-->0)update(STEP)
  }
  function fall(x,y){
    flush();arrive(place,x,y)
    for(let i=0;i<140&&!hero.ground;i++)advance(1)
    check(hero.ground&&hero.impactAt===T,'landing contact')
    advance(13)
  }
  // Record just the reaction layer. Reading pixels directly is blocked
  // when the web build is opened from a local file.
  let marks,ear
  const pen=new Proxy(g,{
    get(ctx,name){
      const value=ctx[name]
      if(name==='drawImage'||name==='fillRect')return (...args)=>{
        marks.push([name==='drawImage'?'image':'dot',ctx.getTransform().toString(),...args.slice(name==='drawImage'?1:0)])
        value.apply(ctx,args)
      }
      return typeof value==='function'?value.bind(ctx):value
    },
    set(ctx,name,value){ctx[name]=value;return true}
  })
  for(const [name,fn] of Object.entries(harbourResponse)){
    harbourResponse[name]=(...args)=>{
      const random=Math.random,motion=runRandom?.motion,drops=runRandom?.drops
      Math.random=()=>{throw Error('Reaction sampled Math.random')}
      try{
        if(args[0]===g)args[0]=pen
        const result=fn(...args)
        if(name==='listen')ear=result
        check(motion===runRandom?.motion&&drops===runRandom?.drops,'reaction changed run RNG')
        return result
      }finally{Math.random=random}
    }
  }
  function frame(){
    const saved=snapshot()
    function sample(t){marks=[];ear=null;render(t);return JSON.stringify([marks,ear])}
    const first=sample(.35)
    sample(.87)
    check(first===sample(.35),'repeat display changed reaction')
    check(snapshot()===saved,'display changed save')
    return marks.map(([tag])=>tag)
  }
  for(const index of [0,1]){
    flush();resetTitle();route=4;selected=index;wideView=index===0
    startTown();advance(12)
    check(frame().includes('image'),'boots reflected in wet stone')
    advance(130,'left');frame()
    check(ear?.[0]===2&&ear[1]===-1,'Nico follows passing runner')
    flush();arrive('liria',1540,584,-1)
    flags.felt=true;advance(142,'left');frame()
    check(ear?.[0]!==2,'felt soles should pass quietly')
    delete flags.felt
    fall(960,340)
    check(frame().includes('dot'),'splash from hard landing')
    const trip=decodeRun(snapshot())
    check(trip,'landing save')
    resumeSnapshot(trip);resume();advance(1)
    check(!frame().includes('dot'),'restored track contains stale water')

    flush();resetTitle();route=4;selected=index;visitYard()
    fall(674,870)
    const knock=frame()
    check(knock.includes('image')&&knock.includes('dot'),'mooring ring and drops')
    advance(330)
    check(!frame().length,'hoop did not settle')

    flush();resetTitle();route=4;start(index)
    arrive('wood',906,628);advance(3)
    check(frame().includes('image'),'painted fronds on salt road')
    advance(54,'right')
    check(frame().includes('dot'),'shed leaflets after crossing')
    advance(187)
    check(!frame().includes('dot'),'leaflets did not settle')
  }
}
;(async()=>{
  const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web')
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reactions-')),file=path.join(tmp,'test.html')
  let browser
  try{
    if(web)fs.symlinkSync(path.join(root,'assets'),path.join(tmp,'assets'),'dir')
    const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'),'utf8')
    fs.writeFileSync(file,src.replace('\nboot();','\nwindow.reactions='+reactions.toString()+';\nboot();'))
    browser=await chromium.launch({executablePath:process.env.CHROME||undefined})
    const page=await browser.newPage(),errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript(()=>window.requestAnimationFrame=()=>1)
    await page.goto(pathToFileURL(file).href)
    await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40})
    await page.evaluate(()=>window.reactions())
    if(errors.length)throw Error(errors.join('\n'))
    console.log('PASS both leads, wet stone, Nico, mooring rings, ferns, restore, repeated display, RNG')
  }finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

// Compare two offline game files with identical inputs on the 120 Hz clock.
// CHROME=/usr/bin/chromium node tools/stride-review.cjs old.html new.html review.html
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
function reel(kind){
  const move=(t,...actions)=>{
    for(const key of actions)if(!keys.has(key))press.add(key)
    keys.clear()
    for(const key of actions)keys.add(key)
    while(t-->0)update(STEP)
  }
  flush();resetTitle();route=4;selected=0;start(0)
  arrive('viaduct',85,583,1);list=[]
  move(72)
  const walk=kind===1,fire=kind===2
  const keysFor=i=>['right',...(walk?['town']:[]),...(fire&&i>=8&&i<86?['shoot']:[])]
  move(40,...keysFor(0))
  const w=238,h=184,length=walk?126:fire?124:62
  const tile=document.createElement('canvas')
  tile.width=w*10;tile.height=h*Math.ceil(length/10)
  const b=tile.getContext('2d')
  const travel=[]
  for(let j=0;j<length;j++){
    move(1,...keysFor(j))
    if(!hero.ground||!livingCelia())throw Error('lost runner')
    const tx=j%10*w,ty=Math.floor(j/10)*h
    travel.push(Math.round(hero.x*100)/100)
    g.save()
    const field=g.createLinearGradient(0,0,0,h)
    field.addColorStop(0,'#303459');field.addColorStop(1,'#746082')
    g.fillStyle=field;g.fillRect(0,0,w,h)
    g.fillStyle='#b8b9dc20'
    for(let y=10;y<=170;y+=16)g.fillRect(0,y,w,1)
    for(let x=4;x<w;x+=16)g.fillRect(x,0,1,170)
    g.fillStyle='#fac57592';g.fillRect(100,0,1,170)
    g.fillStyle='#272545';g.fillRect(0,170,w,14)
    for(let j=-1;j<9;j++){
      const x=32*j-Math.round(hero.x)%32
      g.fillStyle='#d7be99';g.fillRect(x,170,31,1)
      g.fillStyle='#9485ab';g.fillRect(x,171,31,1)
      g.fillStyle='#504265';g.fillRect(x,172,30,5)
      g.fillStyle='#ebe3db';g.fillRect(x+15,177,1,4)
    }
    g.translate(100-snap(hero.x),170-snap(hero.y))
    if(!westPier.draw(hero)&&!aimedFigure(hero))throw Error('unexpected fallback '+j)
    g.restore()
    b.drawImage(c,0,0,w,h,tx,ty,w,h)
  }
  return {travel,src:tile.toDataURL(),w,h}
}
async function take(browser,file,temp){
  const src=fs.readFileSync(file,'utf8')
  const inject='\nwindow.reel='+reel.toString()+';\nboot();'
  const tmp=path.join(temp,'take.html')
  fs.writeFileSync(tmp,src.replace('\nboot();',()=>inject))
  const page=await browser.newPage()
  try{
    await page.addInitScript(()=>window.requestAnimationFrame=()=>1)
    await page.goto(pathToFileURL(tmp).href,{timeout:90000})
    await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40})
    return await page.evaluate(()=>[0,1,2].map(window.reel))
  }finally{await page.close()}
}
;(async()=>{
  const [base,current,out]=process.argv.slice(2)
  if(!out)throw Error('Pass 0.26, 0.27 and an output path')
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined})
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'))
  try{
    const a=await take(browser,base,temp),b=await take(browser,current,temp)
    for(let i=0;i<a.length;i++){
      if(a[i].travel.some((x,j)=>x!==b[i].travel[j]))throw Error('world travel diverged '+i)
      console.log(i,a[i].travel.length,'samples',a[i].travel.at(-1)-a[i].travel[0],'px')
    }
    const html=fs.readFileSync(path.join(__dirname,'stride-review.html'),'utf8')
    fs.writeFileSync(out,html.replace('/*REELS*/',()=>JSON.stringify([a,b])))
  }finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

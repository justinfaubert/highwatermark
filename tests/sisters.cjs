// CHROME=/usr/bin/chromium node tests/sisters.cjs [--web]
// kitchen.cjs covers the controller route through the room. Here we also
// interrupt the insert, touch early and approach from the opposite side.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core'),writeGame=require('./support/write-game.cjs');
function pilot(){
  window.scene=([wide,frames,input])=>{
    if(input==='open'){
      flush();resetTitle();wideView=wide;route=4;start(0);
      arrive('roofs',240,1100,1);Object.assign(arc.journey,{met:true,washed:true});
      window.contacts=[];roofPear.begin([])
    }
    else if(input)press.add(input);
    for(let i=0;i<frames;i++)update(STEP);
    const saved=snapshot();render();
    if(snapshot()!==saved)throw Error('Scene paint mutated the world');
    return {act:tale.act,mode,fruit:arc.journey.pear,readable:mode==='play'&&!!decodeRun(saved),
      contacts:window.contacts,width:frameWidth()}
  }
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sisters-')),file=path.join(tmp,'play.html');
 let b;
 try{
   writeGame(file,'('+pilot.toString()+')();',{web:process.argv.includes('--web'),
     onPlay:"if((event==='breadBoard'||event==='tearRind')&&window.contacts)window.contacts.push(event);"});
   b=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href,{timeout:90000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40,timeout:90000});
   for(const wide of [true,false]){
     const step=async(n,input,shot)=>{
       const s=await p.evaluate(a=>scene(a),[wide,n,input]);
       if(shot&&process.env.SHOTS)await p.locator('#game').screenshot({path:path.join(process.env.SHOTS,(wide?'wide-':'classic-')+shot+'.png')});
       assert.deepEqual(errors,[]);return s
     };
     await step(70,'open');await step(1,'jump');
     const skip=await step(1,'pause');assert.equal(skip.mode,'play');assert.ok(!skip.fruit);
     await step(308,'open');
     const box=await p.locator('#game').boundingBox();
     await p.mouse.click(box.x+box.width*.32,box.y+box.height*.5);
     assert.equal((await step(1)).fruit,'stem');
     assert.equal((await step(46)).act,'pear');
     const leave=await step(1,'dash');assert.equal(leave.fruit,'stem');assert.equal(leave.mode,'play');assert.ok(leave.readable);
     assert.equal((await step(216,'open','pair')).width,wide?1280:960);await step(310,null,'perch');
     if(wide)await step(74,'left','stem');
     const expect=wide?'stem':'tip';
     assert.equal((await step(1,'use')).fruit,expect);
     assert.deepEqual((await step(49,null,'touch')).contacts,['breadBoard']);await step(15,null,'grip');await step(23,null,'lift');
     await step(21,null,'carry');await step(14,null,'down');await step(30,null,'blink');
     assert.deepEqual((await step(65,null,'look')).contacts,['breadBoard','tearRind']);
     const done=await step(240);assert.equal(done.mode,'play');assert.equal(done.fruit,expect);assert.ok(done.readable)
   }
   console.log('PASS Pear • skip before and after choosing, early touch, both pieces, save decoding and return at both widths')
 }finally{if(b)await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

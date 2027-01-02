// Run after python3 build.py --stream. Exercise the real request and frame
// boundaries over loopback, including a dropped asset and a clean resumption.
const {chromium}=require('playwright-core'),http=require('node:http'),fs=require('node:fs');
const path=require('node:path'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'stream.html'),'utf8');
assert.doesNotMatch(src,/data:(image|audio)\//);
const hook=`
window.q=s=>eval(s);
const draw=render;
render=()=>{
  window.painting=true;
  draw();
  if(onChoir())drawBeasts(leftEdge());else for(const e of list)if(mode!=='title')renderFoe(e);
  window.painting=false;
  window.painted=place+' '+mode+' '+which;
};
`;
const html=src.replace('\nboot();','\n'+hook+'\nboot();')
 .replace('return {begin,wait}', 'return {begin,wait,owns:k=>previous.includes(k)}')
 .replace('art={},W=','art=new Proxy({},{get:(a,k)=>{if(window.painting&&!a[k])throw Error("Missing "+k+" in "+place);return a[k]}}),W=');
const counts=new Map();
let releaseHud;
const server=http.createServer((req,res)=>{
 const name=req.url;
 if(name==='/stream.html'){res.writeHead(200,{'Content-Type':'text/html;charset=UTF-8'});res.end(html);return}
 if(!/^\/assets\/(bg|hero|concept|foes|sound)\/[\w.-]+\.(png|webp|mp3)$/.test(name)){res.writeHead(404);res.end();return}
 const n=(counts.get(name)||0)+1;counts.set(name,n);
 const fail=()=>{res.writeHead(503,{'Cache-Control':'no-store'});res.end()};
 if(n===1&&/00-High-Water-Mark\.png|kit\.mp3$/.test(name)){fail();return}
 if(n===1&&name.endsWith('01-Celia-Miramar.png')){releaseHud=fail;return}
 res.writeHead(200,{'Content-Type':name.endsWith('.webp')?'image/webp':name.endsWith('.png')?'image/png':'audio/mpeg','Cache-Control':'public,max-age=3600'});
 fs.createReadStream(path.join(root,name)).on('error',()=>res.destroy()).pipe(res)
});
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
  const page=await browser.newPage(),errors=[];
  // Keep this real-time keyboard run independent of an attached controller.
  // A held stick or A can move the hero between the first roof paint and
  // the position check. Reapply on reload for the save and import checks.
  await page.addInitScript(()=>Object.defineProperty(navigator,'getGamepads',{value:()=>[]}));
  page.on('pageerror',e=>{errors.push(e);console.error(e.message)});
  const q=s=>page.evaluate(s=>window.q(s),s);
  const state=s=>page.waitForFunction(s=>document.body.dataset.stream===s,s,{timeout:10000});
  const drawn=async s=>{
    try{await page.waitForFunction(s=>window.painted===s||window.q("faults.seen.size"),s,{timeout:15000});assert.equal(await q("window.painted"),s)}
    catch(e){console.error(s,await q('[window.painted,place,mode,document.body.dataset.stream,document.getElementById("loading").textContent,[...faults.seen.keys()]]'));throw e}
  };
  await page.goto('http://127.0.0.1:'+server.address().port+'/stream.html');
  await state('error');await page.keyboard.press('Enter');await drawn('title title celia');
  assert.deepEqual([...counts.keys()],['/assets/concept/00-High-Water-Mark.png']);
  assert.equal(await q('Object.keys(art).length'),1);
  // Count dispatches in the browser. The HTTP server alone cannot tell
  // whether the game started all the image timers before opening sockets.
  await page.evaluate(()=>{
    const m=window.swimLoads={pending:0,peak:0,started:0,original:Image};
    window.Image=function(){
      const img=new m.original();
      m.started++;m.peak=Math.max(m.peak,++m.pending);
      const done=()=>m.pending--;
      img.addEventListener('load',done,{once:true});
      img.addEventListener('error',done,{once:true});
      return img
    }
  });
  await page.keyboard.press('Enter');await state('loading');
  const start=await q('[T,clock,hero.x,hero.y]');
  await page.keyboard.press('d');await page.keyboard.press('Escape');await page.waitForTimeout(135);
  assert.deepEqual(await q('[T,clock,hero.x,hero.y]'),start);
  // A single stalled HUD must not stop the remaining queue or start play.
  await page.waitForFunction(()=>swimLoads.started>20&&swimLoads.pending===1);
  assert.equal(await q('swimLoads.peak'),5);
  assert.match(await page.locator('#loading').textContent(),/99%/);
  assert.deepEqual(await q('[T,clock,hero.x,hero.y]'),start);
  const beforeRetry=await q('swimLoads.started');
  assert.ok(releaseHud);releaseHud();await state('error');
  await page.locator('#loading').click();await drawn('firstSwim play celia');
  assert.equal(await q('swimLoads.started'),beforeRetry+1);
  await page.evaluate(()=>{window.Image=swimLoads.original;delete window.swimLoads});
  assert.equal(start[2],420);
  assert.ok(await q('art.supperTiles&&art.supperActs&&art.supperStride&&art.basinCat&&art.basinMan'));
  await page.keyboard.press('Escape');await drawn('berta play celia');
  assert.ok(await q('art.tesaPear&&art.roomPenny&&art.roomHem'));
  assert.ok(![...counts.keys()].some(k=>k.includes('birdy')),'Bandage loaded on the first morning');
  await q("seaView.begin('desk')");await drawn('berta tale celia');
  await page.keyboard.press('Escape');await drawn('berta play celia');
  await q("washingRun.exit()");await drawn('waterside play celia');
  const swimAssets=new Set(counts.keys());
  assert.equal(await q("start(0);hero.x"),60);await drawn('wood play celia');
  assert.deepEqual([...counts.keys()].filter(k=>!swimAssets.has(k)&&k.includes('/foes/')),['/assets/foes/gale.png']);
  assert.ok(counts.has('/assets/bg/harps.png'));
  assert.deepEqual([...counts.keys()].filter(k=>k!=="/assets/sound/breakwater.mp3"&&/silvio|Serein|breakwater|\/Liria\.png/i.test(k)),[]);
  await page.getByText('Sound unavailable',{exact:false}).click();
  await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(x=>x.name.endsWith('kit.mp3')).length===2);
  assert.equal(counts.get('/assets/sound/kit.mp3'),2);
  await require('./first-light.cjs').runToRoof(page);
  await drawn('roofs play celia');
  assert.deepEqual(await q('[hero.x,hero.y]'),[148,1100]);
  console.log('PASS title only, art retry, suspended input and clock, audio retry, forest to first roof');
  const copy=await q('pauseGame();snapshot()');
  assert.ok(await q('["tileSea","tileRoofs","tileWork","tesa","props"].every(k=>art[k])'));
  // The campaign reuses a subset of the roof kit in two places.
  for(const id of ['liria','belfry']){
    await q('arrive("'+id+'",120,rooms["'+id+'"].floor);pauseGame()');
    await drawn(id+' pause celia');
    assert.ok(await q('["tesa","tileWork"].every(k=>art[k])'))
  }
  // The new close-up shares the old room but only travels on the return.
  await q("resetTitle();route=4;start(0);Object.assign(arc.journey,{met:true,rung:true});arrive('viaduct',500,583);hero.inv=0;damagePlayer(628);enterPainted('waterside',410,787)");
  await drawn('waterside play celia');
  await q("enterPainted('berta',565,822)");
  await drawn('berta play celia');
  assert.ok(await q("['birdyLinen','birdyOffer','birdyPress'].every(k=>stream.owns(k))"));
  await q("cleanEnd.begin()");
  await drawn('berta tale celia');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>window.q("arc.journey.body.hand==='bound'"));
  await page.keyboard.up('Space');
  await drawn('berta play celia');
  // Prepare a save for a different hero and cold-load it through Continue.
  await q('resetTitle();route=0;start(1,"fort");pauseGame();saveRun();resetTitle()');
  await page.reload();await drawn('title title celia');
  assert.deepEqual(await q('Object.keys(art)'),['title']);
  await page.keyboard.press('v');await page.waitForFunction(()=>window.q('visitMenu.open'));
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>window.q('visitMenu.page')===1);
  await page.keyboard.press('Enter');await page.waitForFunction(()=>window.q('route')===0);
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>window.q('selected')===1);
  await page.keyboard.press('r');await drawn('saltPans pause silvio');
  assert.ok(await q('art.saltWatch&&art.silvioDress&&!art.sneakCelia&&!art.sneakSilvio'));
  const picker=page.waitForEvent('filechooser');
  await page.reload();await drawn('title title celia');
  await page.keyboard.press('i');
  await (await picker).setFiles({name:'roof.json',mimeType:'application/json',buffer:Buffer.from(copy)});
  await drawn('roofs pause celia');
  assert.equal(await q('snapshot()'),copy);
  const ids=await q('Object.keys(rooms)');
  for(const id of ids){
    await q(`(()=>{
      window.painted='';
      resetTitle();route=inPainted('${id}')||['wood','roofs','hours','fulling','loftway','lucero','azul','assay','supper','patio','alcove','relay','heights','lido','lidoGallery','backPassage','sixth','arsenal','lowChoir'].includes('${id}')?4:'${id}'==='watch'?2:['shaft','court'].includes('${id}')?3:arcRooms['${id}']?0:1;
      start(0);
      if(place!=='${id}')arrive('${id}',350,rooms['${id}'].floor||400);
      if(inLiria()){arc.liria.cup=4;arc.liria.reveal=-10;flags.redTin='home'}
      pauseGame()
    })()`);
    await drawn(id+' pause celia');
    // Keep at most 24 names, or the current scene alone if it
    // needs more. A panorama and the swim cross many paintings.
    assert.ok(await q("Object.keys(art).length<=24||Object.keys(art).every(k=>stream.owns(k))"),id+' retained distant art')
  }
  // The streamed wardrobe has to acquire both the original uniform
  // and the two casual looks before the first change of clothes.
  for(const id of ['arsenal','heights','wood','assay']){
    await q(`window.painted='';resetTitle();route=4;start(1);arrive('${id}',350,rooms['${id}'].floor||400);pauseGame()`);
    await drawn(id+' pause silvio');
    await q("window.painted='';openWardrobe(true);wardrobeSelect(2)");
    await drawn(id+' wardrobe silvio');
    assert.ok(await q("!!(art.silvioDress&&art.silvioCoast&&art.silvioCoastTrim&&pearlLayers.has('step12')&&pearlLayers.has('coastPalm'))"));
    for(const cut of [1,2,0,1]){
      await q("window.painted='';fitPearl("+cut+");turnGlass()");
      await drawn(id+' wardrobe silvio')
    }
    await q("window.painted='';closeWardrobe()");
    await drawn(id+' pause silvio');
    assert.ok(await q("art.silvioCoast&&Object.keys(art).length<25"),id+' retained uniform')
  }
  assert.deepEqual(errors,[]);
  console.log('PASS cold fort restore, file import and rendering in all '+ids.length+' rooms with bounded image retention');
 }finally{
   await browser?.close();server.closeAllConnections();server.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1});

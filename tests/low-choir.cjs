// CHROME=/usr/bin/chromium node tests/low-choir.cjs [--web]
// Staged stops, real input through each interaction, save round trips.
// The continuous swim, attacks and jet launches have separate tests.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const serveGame=require('./support/serve-game.cjs');
function runCoast([actor,wide]){
 const check=(ok,why)=>{if(!ok)throw Error(JSON.stringify([why,which,wide,place,mode,
   hero.x,hero.y,surface,interaction().active?.n,liriaChoice?.title,liriaChoice?.options.map(o=>o[0]),coins,choirBook()?.bag]))};
 function n(t=1,...keysDown){
   for(const key of keysDown)if(!keys.has(key))press.add(key);
   keys.clear();for(const k of keysDown)keys.add(k);
   while(t-->0)update(STEP)
 }
 function there(x,y,id='lowChoir'){flush();arrive(id,x,y);n(2)}
 function use(label){
   check(mode==='play'&&interaction().active?.n.includes(label),'use '+label);
   n(1,'use');n(1);render()
 }
 function select(label){
   const index=liriaChoice?.options.findIndex(([s])=>s.includes(label));
   check(mode==='choice'&&index>=0,'select '+label);
   for(let i=0;i<index;i++){n(1,'down');n()}
   n(1,'use');n();render()
 }
 function read(){check(mode==='talk','read');n(1,'pause');n()}
 const k=choirBook;
 function reload(){
   const raw=snapshot();render();check(raw===snapshot(),'paint changed state');
   const info=decodeRun(raw);check(info,'save');resumeSnapshot(info);resume();flush();
   check(mode==='play','resume')
 }
 function bell(i){const b=choirBells[i];there(b.x,b.y+70)}
 function take(i){const o=choirGather[i];there(o.x,o.y+(o.type===3?66:i%5===0?55:70));use(o.type===3?'purse':choirProduce[o.type])}
 flush();resetTitle();route=4;selected=actor;wideView=wide;n(1,'choirVisit');n(10);
 check(onChoir()&&flags.tideglass&&choirWidth===46080&&rooms.lowChoir.height===5760,'title');
 const before=coins;
 take(0);take(2);take(3);take(4);check(!readyCrop(choirGather[4])&&coins===before+8,'purse');
 bell(0);check(arc.spawn.x===choirBells[0].x,'checked in');
 use('table');select('Make a pot');check(k().pot===1&&k().bag.join()==='0,0,2','dinner');select('Leave');reload();
 const here=potman();there(here.x,here.y+70);use('Knock');select('Pass him');select('Leave');
 check(k().pot===2&&coins===before+26,'wages');reload();
 bell(0);use('table');select('Give Nuno');select('Leave');check(k().pot===3&&coins===before+8,'account');
 bell(2);hero.hp=2;use('table');select('on the house');select('Leave');
 check(k().fed&&hero.hp===hero.max,'feed');
 use('table');check(!liriaChoice.options.some(o=>o[0].includes('on the house')),'limited');select('Leave');
 bell(1);use('made bed');select('Sleep');skipStreet(65);
 check(readyCrop(choirGather[0])&&!readyCrop(choirGather[4]),'renew only food');
 bell(2);use('table');select('on the house');select('Leave');reload();
 hero.x+=225;retry();check(hero.x===choirBells[2].x&&k().pot===3,'recover at last air bell');
 there(3530,5210);n(228);check(k().breath<.91,'breath drops');
 n(1,'toll');n(125);check(k().seen[choirCell(choirGather[3].x,choirGather[3].y)],'echo');reload();
 there(4620,2610);use('iron ring');reload();use('Rose Yard');check(place==='patio','yard');n(12);use('Little Mouths');check(onChoir(),'back');reload();
 skipStreet(-35);there(9530,611);use('tide stair');read();check(!k().stair,'closed at flood');
 skipStreet(68);there(9530,611);use('tide stair');check(k().stair&&hero.y>2900,'open stair');reload();
 for(const x of highLamps){there(x,332);use('Hoist');reload()}
 check(k().wind,'persistent wind');there(45990,745);use('ladder');check(place==='lightship','up beside the lightship');hero.x=250;hero.y=548;hero.vx=hero.vy=0;hero.wet=false;n(12);use('tender');check(place==='shore','headland');n(12);use('East Lantern');check(onChoir(),'return');
 there(stillEye[0],5290);use('stone');read();reload();check(k().tuned,'eye');
 for(const [i,[x,y]] of glassFry.entries()){
   there(x-201,y+70);n(1,'toll');n(19);n(1,'jump','right');n(46,'right');
   check(k().scales&(1<<i),'shoal '+i);reload()
 }
 check(k().scales===7,'three rings');
 check(breakChoirWall(12280,4050,12090),'shell');
 bell(5);use('made bed');select('Take the jar');check(k().letter===1,'letter');reload();
 take(0);take(2);take(1);
 n(1,'pause');check(mode==='pause','open map');render();actPause(4);n(10);check(place==='arsenal','evacuate');
 there(320,1160,'arsenal');use('Proof House');n(10);
 there(480,554,'assay');const purse=coins;
 use('Wet drawer');select('Pass the jar');read();reload();check(k().letter===2&&coins===purse+24,'pass the letter');
 use('Wet drawer');select('air coil');check(worn('reservoir')&&k().bag[2]===0,'air coil');reload();
 arc.journey.home.invited=true;there(861,584,'supper');use('pot');read();check(k().supper,'cook at home');reload();
 there(530,584,'supper');use('Sit down');n(52);reload();n(128);
 const h=arc.journey.home;check(h.seat===1&&houseFigure.figure(h).glass[3]===1,'glass on cloth');
 n(1,'up');n(145);render();check(h.guest.work?.id==='tea'&&houseFigure.figure(h).glass[3]===1,'glass stays while drinking');
 n(258);n(115,'left');check(!h.seat&&worn('tideglass'),'pick up on leaving');reload();
 there(480,554,'assay');use('Wet drawer');select('Sell');check(coins===purse+28&&k().bag.join()==='0,0,0','sell');reload();
 there(3725,1910,'arsenal');use('Low Choir');check(onChoir()&&k().supper&&k().rose&&k().east&&k().wind,'ordinary entrance');reload();
 for(const [name,v] of [['scales',8],['pot',-1],['cut',{'unreal':1}],['bag',[2,0,-2]],['gone',{lane99:true}],['wind',false],['breath',1.2]]){
   const obj=JSON.parse(snapshot());obj.arc.journey.choir[name]=v;
   check(!decodeRun(JSON.stringify(obj)),'reject '+name)
 }
 while(seaPrint.style!==2)seaPrint.cycle();
 g.fillStyle='#123456';g.fillRect(0,0,c.width,c.height);for(let i=0;i<256;i++){g.fillStyle='rgb('+i+',17,'+(256-i)+')';g.fillRect(i*3,0,3,100)}
 seaPrint.paint();
 const pixels=new Uint32Array(g.getImageData(0,0,768,104).data.buffer);
 check(seaPrint.style===2&&new Set(pixels).size<=64&&new Set(pixels).size>4&&pixels.every((v,i)=>v===pixels[i&~1]&&v===pixels[i%768+(Math.floor(i/1536)*1536)]),'palette and double pixels');
 seaPrint.cycle();seaPrint.cycle();
 return [which,wide?'wide':'classic',Object.keys(k().seen).length+' cells',coins+' G']
}
(async()=>{
 const root=path.resolve(__dirname,'..'),web=process.argv.includes('--web');
 // The standalone atlas can exceed the maximum size of one JS string.
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game entry point missing');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await serveGame(p,root,Buffer.concat([src.subarray(0,boot),Buffer.from('\nwindow.runCoast='+runCoast.toString()+';'),src.subarray(boot)]));
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
   for(const wide of [false,true])for(const actor of [0,1]){
     const who=await p.evaluate(args=>window.runCoast(args),[actor,wide]);
     if(errors.length)throw Error(errors.join('; '));
     console.log('PASS',who,'dinner, boat, trade, return routes, lamp watch, fry, palette, reloads')
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

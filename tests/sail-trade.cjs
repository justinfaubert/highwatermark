// CHROME=/usr/bin/chromium node tests/sail-trade.cjs [--web]
// The long route and glide are in first-light. Here the clock is deliberately
// close to a shift change. Check the purse, the cloth, and what a save keeps.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const writeGame=require('./support/write-game.cjs');

function workshop(actor){
 const j=()=>arc.journey;
 function check(ok,why){
   if(!ok)throw Error(why+' '+JSON.stringify({which,place,mode,T,coins,stage:sailTrade.stage(),
     text:lines?.[0],options:liriaChoice?.options.map(([n])=>n),goods:sailTrade.stock()}))
 }
 function tick(n=1){while(n-->0)update(STEP)}
 function skip(text=''){
   check(mode==='talk'&&lines.some(([,s])=>s.includes(text)),'dialogue '+text);
   render();nextLine(true)
 }
 function pick(name){
   const i=mode==='choice'?liriaChoice.options.findIndex(([n])=>n.includes(name)):-1;
   check(i>=0,'missing option '+name);render();pickLiria(i)
 }
 function roundTrip(){
   const value=snapshot(),saved=decodeRun(value),goods=sailTrade.stock(),purse=coins;
   check(!!saved,'rejected save');
   resumeSnapshot(saved);resume();
   check(coins===purse&&JSON.stringify(goods)===JSON.stringify(sailTrade.stock()),'lost purse or supplies')
 }
 function begin(){
   flush();resetTitle();route=4;start(actor);
   const a=j();Object.assign(a,{rung:true,met:true,after:true,lesson:true,down:true,
     leg:ringerPath.length-1,watch:1,strokeAt:T,litAt:T,nextWatch:T+208});
   arrive('liria',614,412);flags.spurs=true;tick(12);
   check(sailTrade.stage()==='pattern','unexpected first stage')
 }
 function bridge(){
   arrive('viaduct',472,583);
   for(const type of ['warden','moth','moth']){
     const e=list.find(o=>o.type===type&&!o.dead);
     damageFoe(e,40,false,'blast');check(e.dead,'missed strike');
     const before=JSON.stringify(sailTrade.stock());
     damageFoe(e,40,false,'blast');
     check(JSON.stringify(sailTrade.stock())===before,'same body paid twice')
   }
   arrive('liria',614,412);
   check(sailTrade.materials.every(({id})=>sailTrade.stock()[id]===1),'wrong first haul');
   roundTrip()
 }
 function table(){inez(arc.liria)}
 begin();coins=6;
 tesaOnQuay();pick('Leave');check(coins===6&&!j().shared,'charged on cancel');
 tesaOnQuay();pick('Cover');skip();
 check(!coins&&!j().paid&&j().shared&&sailTrade.stage()==='cut','advance');
 arrive('roofs',461,1330);payWindow(j());skip('last night');payWindow(j());skip();
 check(coins===6&&j().paid,'back wages not exact');
 arrive('lowerBell',712,584);
 const h=streetBook(j());skipStreet(h.t+124);
 check(sailTrade.stage()==='seam'&&!j().sailReady,'seam');
 table();skip('sailing in circles');roundTrip();
 const clockAt=T,health=--hero.hp;
 table();pick('Sew until');tick(42);render();
 check(tale.act==='seam'&&mode==='tale','missing seam');
 keys.add('jump');tick(62);render();keys.delete('jump');tick(62);
 press.add('dash');tick(1);flush();
 check(mode==='play'&&T===clockAt&&!j().sailReady&&!j().sailHelp,'charged on withdrawal');
 table();pick('Sew until');tick(12);
 keys.add('jump');tick(129);render();keys.delete('jump');
 tick(140);check(j().sailHelp,'missed the stitch');skip();
 check(T===clockAt&&hero.hp===health&&j().watch===2&&j().sailReady&&sailTrade.stage()==='ready','appointment');
 roundTrip();arrive('liria',614,412);
 check(onDuty(j()),'Birdy should finish her watch first');tick(970);
 check(!onDuty(j()),'did not come back from the bell');tesaOnQuay();check(lines.some(([,s])=>s.includes(actor?'pilot boat':'crooked stitch')),'forgot who sewed');skip('Let me fit this');
 roundTrip();check(j().reef&&sailTrade.stage()==='worn','gift');
 tesaOnQuay();pick('Leave');check(j().boatName==null,'named on exit');
 tesaOnQuay();pick(actor?'Sunday':'Mayor');skip();roundTrip();
 check(j().boatName===actor&&wardrobeItems(0).find(o=>o.id==='sail').origin===sailTrade.boat(j())[0],'name forgotten');
 const forged=JSON.parse(snapshot());forged.arc.journey.boatName=3;
 check(!decodeRun(JSON.stringify(forged)),'accepted unknown boat name');
 nico(arc.liria);skip();nico(arc.liria);pick('Tell him');skip(sailTrade.boat(j())[3]);
 begin();bridge();coins=0;tesaOnQuay();pick('Trade one');skip();
 check(j().shared&&!coins&&!sailTrade.stock().wire&&!sailTrade.stock().wax&&sailTrade.stock().thread===1,'barter');
 arrive('lowerBell',712,584);table();skip();table();pick('Rigging');pick('Silk thread');
 check(coins===5&&!sailTrade.stock().thread,'sale');roundTrip();
 begin();bridge();arrive('lowerBell',712,584);
 for(const [k,v] of [['wire',-1],['wax',100],['thread',1.5],['moths',3]]){
   const bad=JSON.parse(snapshot());bad.arc.journey.sailBag[k]=v;
   check(!decodeRun(JSON.stringify(bad)),'bad stock '+k)
 }
 const before=coins;
 table();pick('Rigging');pick('Bind');skip();
 check(j().boundHooks&&coins===before+18&&!sailTrade.materials.some(m=>sailTrade.stock()[m.id]),'commission');
 roundTrip();arrive('liria',1325,584);nico(arc.liria);skip();nico(arc.liria);pick('Buy a net');
 arrive('viaduct',512,583);landCatch();landCatch();
 check(arc.liria.due===12,'duplicate or missing dividend');
 arrive('liria',1325,584);nico(arc.liria);pick('Take your share');
 check(!arc.liria.due&&coins===before+18,'dividend did not settle');
 roundTrip();
 const book=JSON.parse(snapshot());
 book.arc.journey.notes=Object.keys(fieldNotes);
 check(!!decodeRun(JSON.stringify(book)),'full journal rejected');
 return which+' · prior wages, cancelled and exact-funds deposit, watch, handover, loot, barter, sales, commission, dividend, saves'
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sail-trade-')),file=path.join(dir,'game.html');
 let browser;
 try{
   writeGame(file,'window.workshop='+workshop.toString()+';',{web:process.argv.includes('--web')});
   browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
   const p=await browser.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:50,timeout:60000});
   for(const actor of [0,1])console.log('PASS',await p.evaluate(i=>window.workshop(i),actor));
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

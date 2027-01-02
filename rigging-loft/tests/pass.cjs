// node pass.cjs <output-directory> [path-to-player.html]
// Exercise actual keyboard, pointer and standard gamepad paths in the offline player.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2],file=process.argv[3]||path.join(root,'loft.html');
const url=require('node:url').pathToFileURL(file).href+'#proof';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1490,height:1020}});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  try{
    await page.addInitScript(()=>{
      window.fake=[];
      Object.defineProperty(navigator,'getGamepads',{value:()=>window.fake});
    });
    await page.goto(url);await page.waitForFunction(()=>!!window.trial,null,{timeout:50000});
    // Record the states reached by normal input. The wrapper never changes a command.
    await page.evaluate(()=>{
      const {loft,steel}=trial,{p}=loft,{s,tick}=steel;
      window.trace=[];
      steel.tick=u=>{
        tick(u);
        const f=steel.picture();
        if(!Number.isFinite(p.x+p.y+p.vx+p.vy+f.x+f.y)||!Number.isInteger(f.id)||f.id<0||f.id>=trial.count)
          throw new Error('Invalid exposure or position at tick '+trace.length);
        trace.push({mode:p.mode,gait:p.gait,x:p.x,v:p.vx,dir:p.dir,age:s.age,line:p.line,
          id:f.id,cut:s.action==='cut'?s.index:-1,attack:!!u.attack,jump:!!u.jump,grip:!!u.grip});
      };
    });
    const advance=n=>page.evaluate(n=>trial.advance(n),n);
    const reset=()=>page.evaluate(()=>{trace.length=0});
    const read=()=>page.evaluate(()=>trace);
    const cutOrder=t=>Array.from(new Set(t.map(f=>f.cut).filter(k=>k>=0)));
    const compare=(t,expected,source)=>{
      assert.ok(t.length>=expected.length,source+' ended before the rope');
      expected.forEach((f,i)=>assert.deepEqual(t[i],f,source+' differed at tick '+(i+1)));
    };
    const demo=()=>page.locator('#demo').getAttribute('aria-pressed');
    const shot=name=>page.locator('canvas').screenshot({path:path.join(root,'pass-'+name+'.png')});
    const keys=page.keyboard;
    const runs=[];
    for(let pace=0;pace<3;pace++){
      await keys.press(String(pace+1));
      await reset();await keys.press('h');await advance(720);
      const full=await read(),caught=full.findIndex(f=>f.mode==='rope');
      assert.ok(caught>0,'H should catch a rope');
      const t=full.slice(0,caught+1),first=t.findIndex(f=>f.cut===0),last=t.findLastIndex(f=>f.cut===2);
      const jump=t.findIndex(f=>f.mode==='air');
      assert.deepEqual(cutOrder(t),[0,1,2],'H should chain the three cuts');
      assert.ok(t.slice(0,first).some(f=>f.gait==='run'&&f.v>0),'draw during a run');
      assert.ok(last<jump&&jump<caught,'jump, then catch after finishing the combo');
      assert.ok(t.slice(last+1,jump).some(f=>f.gait==='run'&&f.v>0),'resume running on the tiles');
      assert.ok(t[caught].grip,'hold the rope on contact');
      assert.equal(t.filter((f,i)=>f.attack&&!t[i-1]?.attack).length,3);
      assert.ok(full.some(f=>f.mode==='rope'&&f.line===1),'cut in flight to the second rope');
      runs.push(t);
      console.log('Pace',pace+1,'first cut, end of third, air, rope',first+1,last+1,jump+1,caught+1);
    }
    const base=runs[1],rope=base.length-1,air=base.findIndex(f=>f.mode==='air');
    const at=(index,age)=>base.findIndex(f=>f.cut===index&&f.age>=age);
    await keys.press('2');await reset();await page.locator('#flow').click();
    let now=0;
    for(const [i,label] of [
      [at(0,7),'draw'],[at(0,16),'thrust'],[at(1,22),'rise'],[at(2,16),'high'],
      [at(2,30),'finish'],[base.findLastIndex(f=>f.cut===2)+8,'return'],[air-9,'run'],
      [Math.floor((air+rope)/2),'leap'],[rope+10,'swing']
    ]){
      assert.ok(i>=now,'Missing or out-of-order pose '+label);
      await advance(i+1-now);now=i+1;
      await shot(label);
    }
    compare(await read(),base,'flow button');
    await advance(29);await shot('flight');
    await advance(22);await shot('handoff');
    // A human can steer away while the first blade is still moving.
    await keys.press('h');await advance(at(0,10)+1);
    assert.equal(await demo(),'true');
    await keys.down('a');await advance(1);assert.equal(await demo(),'false');
    await advance(65);await keys.up('a');
    assert.ok(await page.evaluate(()=>trial.loft.p.vx<0),'reverse after takeover');
    // Play the three presses manually, then reverse and attack facing the other way.
    await keys.press('l');await reset();await keys.down('d');await advance(52);
    for(const n of [22,35,98]){await keys.press('x');await advance(n)}
    const t=await read();
    assert.deepEqual(cutOrder(t),[0,1,2]);
    assert.ok(t.at(-1).gait==='run'&&t.at(-1).v>0);
    await keys.up('d');await keys.down('a');await advance(64);
    await keys.press('x');await advance(6);
    assert.ok(await page.evaluate(()=>trial.steel.s.action==='cut'&&trial.steel.s.dir===-1));
    await keys.up('a');
    // Simulate releasing Back slightly before LB. The remaining LB must
    // not be interpreted as a request to walk or cancel the performance.
    await keys.press('r');await reset();
    await page.evaluate(n=>{
      const pad={mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
      fake.push(pad);
      pad.buttons[4].pressed=pad.buttons[8].pressed=true;trial.advance(7);
      pad.buttons[8].pressed=false;trial.advance(3);
      pad.buttons[4].pressed=false;trial.advance(n-10);
    },base.length);
    compare(await read(),base,'LB + Back');
    assert.deepEqual(errors,[]);
    console.log('OK offline H, button, LB + Back, every pace, takeover, manual three-cut run and reverse');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

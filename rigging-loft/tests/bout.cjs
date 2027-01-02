'use strict';
const assert=require('node:assert/strict');
const make=require('../src/trial.js'), steel=require('../src/steel.js'), actor=require('../src/motion.js');
function fight(lib,pace,round=0){
  const loft=make(lib,()=>{},actor), game=steel(loft,lib);
  loft.pace(pace);loft.reset(true);game.reset(true,round);
  return {loft,...game};
}
// A performance captured as ordinary controls. It can be interrupted on
// any tick, including a blade stop. Never let this steer the live player.
function demonstration(lib,pace,round=0){
  const {s,foe:w,tick}=fight(lib,pace,round),tape=[];
  for(let i=0;i<2400;i++){
    const a={x:i<44?1:0,y:0,grip:false,jump:false,guard:false,attack:false,slip:false};
    const tell=['high','mid','low'].includes(w.pose);
    if(!s.win&&!s.freeze){
      if(tell&&!w.feint&&w.age>=w.wind-8&&w.age<w.wind+3)a.guard=true;
      if(s.riposte&&s.action!=='cut'||s.action==='cut'&&s.index<2&&s.age===s.motion[2]-7)a.attack=true;
    }
    tape.push(a);tick(a);
    if(s.win&&s.ends>76)break;
  }
  assert.ok(s.win===1&&s.hp===3,'A timed counter sequence should win cleanly');
  return tape;
}
if(require.main===module){
  const lib=require('./controls.cjs');
  const poses=new Set([...Object.values(lib.clips),...Object.values(lib.routes)].flat());
  function check(g,a){
    g.tick(a);
    const {p,W,floor}=g.loft,pic=g.picture();
    assert.ok(Number.isFinite(pic.x+pic.y+p.vx+p.vy+g.foe.x+g.foe.phase));
    assert.ok(poses.has(pic.id));
    assert.ok(p.x>=53&&p.x<=W-53&&p.y>=250&&p.y<=floor);
  }
  for(let pace=0;pace<3;pace++)for(let round=0;round<3;round++){
    const tape=demonstration(lib,pace,round);
    const f=fight(lib,pace,round),seen=new Set();
    for(const a of tape){
      check(f,a);
      if(f.s.action==='cut')seen.add(f.s.index);
      if(f.foe.feint)seen.add('feint');
    }
    console.log({pace,round,ticks:tape.length,hits:f.s.hits,parries:f.s.parries});
    assert.deepEqual([f.s.win,f.s.hp],[1,3]);
    assert.ok(seen.has(0)&&seen.has(1)&&seen.has(2));
    assert.equal(seen.has('feint'),round===2);
    for(const guard of [true,false]){
      const g=fight(lib,pace,round);
      for(let i=0;i<2600&&!g.s.win;i++)check(g,{x:guard?0:1,guard,attack:!guard&&i%13===0});
      assert.equal(g.s.win,-1,'Holding guard or mashing through his reach');
    }
    const tap=fight(lib,pace,round);
    for(let i=0;i<1300;i++){
      const w=tap.foe;
      check(tap,{x:i<44?1:0,guard:!w.feint&&['mid','high','low'].includes(w.pose)&&w.wind-w.age===10});
    }
    assert.ok(tap.s.hp===3&&tap.s.parries>=4,'A short tap gets the full parry window');
    const g=fight(lib,pace,round);
    let seed=30317;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<15000;i++){
      if(g.s.win&&g.s.ends>70){g.loft.reset(true);g.reset(true,round)}
      check(g,{x:Math.trunc(rand()*3)-1,y:Math.trunc(rand()*3)-1,
        jump:rand()<.035,attack:rand()<.05,grip:rand()<.4,slip:rand()<.015,guard:rand()<.04});
    }
  }
  const dodge=fight(lib,1);
  for(let i=0;i<165;i++)check(dodge,{x:i<44?1:0,slip:i===109});
  assert.equal(dodge.s.slips,1);
  assert.ok(dodge.loft.p.x>dodge.foe.x&&dodge.s.hp===3);
}
module.exports=demonstration;
module.exports.fight=fight;

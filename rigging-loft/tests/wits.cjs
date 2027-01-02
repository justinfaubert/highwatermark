// The Measure. Bake the teacher's exercise as ordinary inputs. No combat
// decisions are delegated to the demonstration at runtime.
'use strict';
const assert=require('node:assert/strict');
const {fight}=require('./bout.cjs');
const wardenWits=require('../src/wits.js');
function exchange(lib,pace,limit=1,reverse=false,lead=8){
  const game=fight(lib,pace,3),{s,foe:w,tick,loft:{p,W}}=game,tape=[];
  if(reverse){
    p.x=W-p.x;w.x=W-w.x;w.dir=1;
  }
  for(let i=0;i<2000;i++){
    const a={x:i<44?(reverse?-1:1):0,y:0,jump:false,grip:false,guard:false,attack:false,slip:false};
    if(!s.win&&!s.freeze){
      // Meet his point on the glint. Stop at the rise. On the second
      // retreat the high shoulder is a lie. Parry the low sweep instead.
      if(['high','mid','low'].includes(w.pose)&&!w.feint&&w.age>=w.wind-lead&&w.age<w.wind+3)a.guard=true;
      if(s.riposte&&s.action!=='cut'||s.action==='cut'&&s.index<limit&&s.age===s.motion[2]-7)a.attack=true;
    }
    tape.push(a);tick(a);
    if(s.win&&s.ends>76)break;
  }
  if(limit===1)assert.deepEqual([s.win,s.hp],[1,3]);
  return {tape,game};
}
function lesson(lib,pace){
  return exchange(lib,pace).tape;
}
if(require.main===module){
  const lib=require('./controls.cjs');
  const poses=new Set([...Object.values(lib.clips),...Object.values(lib.routes)].flat());
  function check(f,a){
    f.tick(a);
    const {p,W}=f.loft,w=f.foe,pic=f.picture();
    assert.ok(poses.has(pic.id)&&Number.isFinite(pic.x+pic.y+p.vx+p.vy+w.x+w.phase));
    assert.ok(w.x>=84&&w.x<=W-84&&w.yieldStep>=0&&w.yieldStep<=1);
  }
  // No read of Celia's current move. The reaction depends on what met
  // his weapon in the previous exchange and how much floor is left.
  for(const [contact,expect] of [['slip',['low']],['block',['high']],['helm',['high','mid']],['parry',['high','low']]]){
    const mind=wardenWits();
    mind.saw(contact);
    assert.deepEqual(mind.call(),expect);
  }
  for(const dir of [-1,1]){
    const mind=wardenWits(),w={dir:-dir,x:dir>0?850:150};
    assert.equal(mind.yieldTo(w,dir,1000),false,'No step through a pier');
    w.x=500;
    assert.equal(mind.yieldTo(w,-dir,1000),false,'No step through Celia');
    assert.ok(mind.yieldTo(w,dir,1000));
    while(mind.retreat(w)){}
    assert.equal(w.x,500+dir*112);
  }
  for(let pace=0;pace<3;pace++){
    const tape=lesson(lib,pace),f=fight(lib,pace,3);
    const {s,foe:w}=f;
    const lines=[];
    let first=-1,steps=0;
    for(let i=0;i<tape.length;i++){
      check(f,tape[i]);
      if(w.yieldStep&&first<0)first=i;
      if(w.yieldStep===1)steps++;
      if(!s.freeze&&!w.age&&['high','low','mid'].includes(w.pose))lines.push(w.pose+(w.feint?'?':''));
    }
    assert.deepEqual([s.win,s.hp,s.parries,steps],[1,3,3,2]);
    assert.deepEqual(lines,['mid','mid','high?','low']);
    for(const lead of [3,8,13]){
      const reverse=exchange(lib,pace,1,true,lead).game;
      assert.deepEqual([reverse.s.win,reverse.s.hp,reverse.s.parries],[1,3,3]);
    }
    // The three-cut habit from the previous lessons costs a wound here.
    const reckless=fight(lib,pace,3);
    for(const a of exchange(lib,pace,2).tape){
      check(reckless,a);
      if(reckless.s.hp<3)break;
    }
    assert.equal(reckless.s.hp,2);
    assert.equal(reckless.foe.pose,'mid');
    // Another exit. Launch from the rise, then come down on the helm
    // just as the point is crossing the space Celia used to occupy.
    for(const takeoff of [6,9,13])for(const dive of [44,48,52]){
      const g=fight(lib,pace,3);
      for(let i=0;i<first;i++)check(g,tape[i]);
      for(let n=0;n<=90&&!g.s.rebound;n++)
        check(g,{x:n>=takeoff?1:0,jump:n>=takeoff&&n<takeoff+55,y:n===dive?1:0,attack:n===dive});
      assert.deepEqual([g.s.hp,g.s.rebound],[3,1]);
    }
    for(const guard of [true,false]){
      const g=fight(lib,pace,3);
      for(let n=0;n<2600&&!g.s.win;n++)check(g,{guard,x:guard?0:1,attack:!guard&&n%13===0});
      assert.equal(g.s.win,-1);
    }
    // Another lesson in the same room cannot inherit a retreat or feint.
    const retry=fight(lib,pace,3);
    for(let i=0;i<first+5;i++)check(retry,tape[i]);
    retry.loft.reset(true);retry.reset(true,3);
    assert.equal(retry.foe.yieldStep,0);
    for(const a of tape)check(retry,a);
    assert.deepEqual([retry.s.win,retry.s.hp,retry.s.parries],[1,3,3]);
    let seed=357+pace;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const g=fight(lib,pace,3);
    for(let i=0;i<15000;i++){
      if(g.s.win&&g.s.ends>70){g.loft.reset(true);g.reset(true,3)}
      check(g,{x:Math.trunc(rand()*3)-1,y:Math.trunc(rand()*3)-1,jump:rand()<.035,
        attack:rand()<.05,grip:rand()<.4,slip:rand()<.015,guard:rand()<.04});
    }
    console.log('The Measure',pace+1,tape.length,'ticks, two steps, false high, nine helm exits');
  }
}
module.exports=lesson;

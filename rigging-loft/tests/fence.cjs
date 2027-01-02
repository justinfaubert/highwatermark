// A lesson in distance. The same buttons the player has, both ways across the floor.
'use strict';
const assert=require('node:assert/strict');
const {fight}=require('./bout.cjs');
function pass(lib,pace,dir=1,lead=12,answer=true){
  const {loft:{p,W},s,foe:w,tick,picture}=fight(lib,pace,3);
  if(dir<0){p.x=W-p.x;w.x=W-w.x;w.dir=1}
  const tape=[],feet=new Set(),turn=new Set();
  let slip=0,first=0,at=0,back=0;
  for(let i=0;i<1400;i++){
    const a={x:i<105?(i>=50&&i<72?-dir:dir):0,y:0,jump:false,grip:false,
             guard:i<105,attack:false,slip:false};
    if(!s.freeze&&!s.win){
      if(!slip&&w.pose==='mid'&&w.age===w.wind-lead){
        slip=i;a.slip=true;a.x=dir;a.guard=false;
      }
      if(slip&&i-slip===18&&answer)a.attack=true;
      // Stay low through his thrust. From behind his buckler wait
      // for the actual sweep, then answer with two touches and break.
      if(slip&&i-slip>42&&!w.active&&['high','mid','low'].includes(w.pose)
          &&!w.feint&&w.age>=w.wind-8&&w.age<w.wind+3)a.guard=true;
      if(s.riposte&&s.action!=='cut'||s.action==='cut'&&s.index<1&&s.age===s.motion[2]-7)a.attack=true;
    }
    tape.push(a);tick(a);
    const pic=picture();
    if(i<105){
      assert.equal(s.action,'cover');
      if(i>10)feet.add(pic.id);
      if(i===0)first=p.x;
      if(i===49)at=p.x;
      if(i===71)back=p.x;
    }
    if(s.action==='cut'&&s.volte){
      assert.equal(s.dir,-dir);
      assert.ok((p.x-w.x)*dir>75);
      assert.ok(lib.clips[dir===1?'Lvolte':'Rvolte'].includes(pic.id));
      turn.add(pic.id);
    }
    if(!answer&&i-slip===65&&slip)break;
    if(s.win&&s.ends>76)break;
  }
  assert.ok((at-first)*dir>42&&(at-back)*dir>8&&feet.size>20);
  assert.equal(s.slips,1);
  if(answer){
    assert.ok(turn.size>=9);
    assert.deepEqual([s.win,s.hp,s.parries,w.hp],[1,3,2,0]);
  }else{
    assert.deepEqual([turn.size,s.hp,w.hp],[0,3,7]);
    assert.ok((p.x-w.x)*dir>80);
  }
  return tape;
}
if(require.main===module){
  const lib=require('./controls.cjs');
  for(const dir of [-1,1])for(const pace of [0,1,2])for(const lead of [7,12,18]){
    pass(lib,pace,dir,lead);
    pass(lib,pace,dir,lead,false);
  }
  console.log('Both guards, a passing cut or a clean escape, two ripostes. 36 input runs.');
}
module.exports=pass;

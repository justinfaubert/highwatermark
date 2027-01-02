// Jump up to line two. Allow the Warden to approach. Take one short swing,
// press Down + Cut and carry forward over his helmet to line three.
'use strict';
const assert=require('node:assert/strict');
const {fight}=require('./bout.cjs');
function plunge(lib,pace=1,offset=0){
  const {loft:{p},s,foe,tick}=fight(lib,pace), tape=[];
  const dive=[190,180,167][pace]+offset;
  let from=false,caught=-1;
  for(let t=0;t<500;t++){
    const a={x:t<12?-1:t<dive-26?0:1,grip:t>9,jump:t>=9&&t<44,
             y:t>=dive&&t<dive+9?1:0,attack:t>=dive&&t<dive+7};
    tape.push(a);tick(a);
    if(t===dive-1)from=p.mode==='rope'&&p.line===1;
    if(p.mode==='rope'&&p.line===2&&caught<0)caught=t;
    if(caught>=0&&t>=caught+37)break;
  }
  assert.ok(from&&caught>=0&&foe.hp===5&&s.rebound===1&&s.hp===3);
  return tape;
}
if(require.main===module){
  const lib=require('./controls.cjs');
  for(let pace=0;pace<3;pace++){
    for(let d=-6;d<=6;d++)plunge(lib,pace,d);
    console.log('Plume to third line, pace',pace,plunge(lib,pace).length,'ticks');
  }
}
module.exports=plunge;

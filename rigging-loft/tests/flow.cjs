// A fencing pass into the first line. Only inputs are recorded. Replay
// may be interrupted at the same tick as the player changes their mind.
'use strict';
const assert=require('node:assert/strict');
const actor=require('../src/motion.js'),make=require('../src/trial.js'),steel=require('../src/steel.js');
function lane(lib,pace,emit){
  const loft=make(lib,emit,actor);
  loft.pace(pace);loft.reset(true);
  return {loft,...steel(loft,lib,emit)};
}
function flow(lib,pace,offset=0){
  const {loft:{p},s,tick}=lane(lib,pace),tape=[],seen=new Set();
  let launch=-1,caught=-1,second=-1;
  for(let t=0;t<620;t++){
    const time=t-[55,44,57][pace]-offset;
    if(launch<0&&p.x>698)launch=t;
    const j=t-launch;
    const off=caught<0?-100:t-caught-[24,21,18][pace];
    const a={x:second>=0&&t-second>16?0:1,y:0,jump:launch>=0&&j<22||off>=0&&off<5,grip:launch>=0,
      attack:time>=0&&time<5||time>=21&&time<25||time>=55&&time<60||off>=6&&off<10};
    tape.push(a);tick(a);
    if(s.action==='cut')seen.add(s.index);
    if(caught<0&&p.mode==='rope')caught=t;
    if(second<0&&p.mode==='rope'&&p.line===1)second=t;
    if(second>=0&&t>=second+81)break;
  }
  assert.deepEqual([...seen],[0,1,2]);
  assert.ok(caught>0&&second>caught&&p.mode==='rope'&&p.line===1);
  return tape;
}
module.exports=flow;
module.exports.lane=lane;

if(require.main===module){
  const lib=require('./controls.cjs');
  const art=new Set([...Object.values(lib.clips),...Object.values(lib.routes)].flat());
  let count=0;
  function step(f,a){
    f.tick(a);count++;
    const {x,y,id}=f.picture();
    assert.ok(art.has(id)&&Number.isFinite(x+y+f.loft.p.vx));
  }
  for(let g=0;g<3;g++){
    const calls=[],run=lane(lib,g,name=>calls.push(name));
    const seen=new Set(),tape=flow(lib,g);
    for(const u of tape){
      step(run,u);
      if(run.loft.p.mode==='rope')seen.add(run.loft.p.line);
    }
    assert.deepEqual([...seen],[0,1]);
    assert.equal(calls.filter(k=>k==='cut').length,4);
    assert.deepEqual(calls.filter(k=>k==='draw'||k==='sheathe'),['draw','sheathe','sheathe']);
    // Two real presses, then jump instead of the overhead. The base of
    // the window, its middle and the last tick all lead to a line.
    for(const tap of [53,59,64]){
      const f=lane(lib,g),start=[172,127,102][g];let rise=false;
      for(let n=-start;n<=207;n++){
        step(f,{x:1,attack:n===0||n===21,jump:n>=tap&&n<tap+37,grip:n>=tap});
        rise||=f.s.wing?.kind==='rise';
        if(f.loft.p.mode==='rope')break;
      }
      assert.ok(rise&&f.loft.p.mode==='rope'&&f.loft.p.line===0,'rising exit '+g+' '+tap);
    }
    // The identical manual sequence from all six gait entries, either
    // direction, at each speed. Use an actual turn for the return pass.
    for(const dir of [-1,1]){
      const entries=new Set();
      for(let i=0;i<82;i++){
        const f=lane(lib,g),p=f.loft.p;
        if(dir===-1)for(let t=0;t<363;t++)step(f,{x:1});
        for(let t=0;t<45+i;t++)step(f,{x:dir});
        const cuts=new Set(),frames=new Set();
        const start=p.x;
        for(let t=0;t<156;t++){
          step(f,{x:dir,attack:[0,21,55].includes(t)});
          if(!t)entries.add(f.s.take);
          if(f.s.action==='cut'){
            cuts.add(f.s.index);
            frames.add(f.picture().id);
            assert.equal(f.s.dir,dir);
          }
          if(t===118)assert.ok(f.s.out?.folding&&p.vx*dir>125);
        }
        assert.deepEqual([...cuts],[0,1,2]);assert.ok(frames.size>=37);
        assert.equal(p.gait,'run');
        assert.ok(p.vx*dir>308&&(p.x-start)*dir>150);
      }
      assert.deepEqual([...entries].sort((a,b)=>a-b),[2,8,14,21,28,34]);
    }
    const single=lane(lib,g),strokes=new Set();
    for(let i=0;i<200;i++){
      step(single,{attack:true});
      if(single.s.action==='cut')strokes.add(single.s.index);
    }
    assert.deepEqual([...strokes],[0]);
    assert.equal(single.picture().id,single.loft.picture().id);
    console.log('Pass, two lines and rise, pace',g+1,tape.length,'ticks');
  }
  console.log('Checked',count,'ticks including 492 running entries');
}

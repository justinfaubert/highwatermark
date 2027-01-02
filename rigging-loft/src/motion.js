// The control surface is a plane. Heading is a ring. A request for a new
// heading has priority over movement. Feet decide when a change is possible.
// Everything on a crossing edge has both an identity and a displacement.
'use strict';
function createActor({clips,steps,routes,delta},x=696,facing='F',size=190) {
  const ratio=size/146;
  const ring='LBRF',sign={L:1,R:-1};
  const stance=s=>sign[s]?clips[s+'step'][0]:routes['L'+s].at(-1);
  // Rear approach, HOLD S0_normal_walk_0 via relay 005. At 120 Hz these
  // are the times in ticks between successive 7.5-degree crossings. Shorten
  // to 40 ticks, sharing the slow onset with the foot gather. At the other
  // end spend a little of the last beat settling into a held look.
  const rearBeats=[18.40,10.89,8.81,7.59,7.40,7.52,7.69,7.80,8.21,7.98,7.59,7.22];
  const beats=rearBeats.reduce((a,b)=>a+b);
  const pace=new Map();
  for(const arc of [routes.LB,routes.RB]){
    for(let i=1;i<arc.length-1;i++){
      const time=(rearBeats[i-1]+rearBeats[i])*.5*40/beats;
      pace.set(arc[i],2/(time+(i===11?1.4:i===10?.5:0)));
    }
  }
  const starts=steps.filter(e=>e.kind==='start');
  const stops=steps.filter(e=>e.kind==='stop');
  const small=phase=>steps.find(e=>e.kind==='short'&&e.phase===phase);
  const length=e=>-e.frames.reduce((n,f)=>n+f.dx,0);
  const actor={x,facing,goal:facing,image:stance(facing),mode:'stand',phase:0,progress:0};
  let nextFoot=1,course=null,edge=null,at=0,credit=1;
  let h=1; // last route, for the tie between two equally short arcs
  const clearance=()=>(actor.facing==='L'?actor.x-69:1211-actor.x)/ratio;
  function distance(a,b) {
    const d=(ring.indexOf(b)-ring.indexOf(a)+4)%4;
    return Math.min(d,4-d);
  }
  function quarter(a,b,look) {
    const profile=sign[a]?a:b;
    const view=profile===a?b:a;
    if(profile===a)return [...routes[a],...routes[a+view].slice(1)];
    const leave=look&&view==='F'?routes[view+b]:routes[b+view].slice().reverse();
    return [...leave,...routes[b].slice(0,-1).reverse()];
  }
  function firstTurn() {
    const a=actor.facing, b=actor.goal;
    const d=(ring.indexOf(b)-ring.indexOf(a)+4)%4;
    // Cross in front when asked for an ordinary walk reversal. Up is an
    // explicit choice to pass through (or rest at) the opposite view.
    const turn=d===2?(a==='L'?-1:a==='R'?1:h):d===1?1:-1;
    h=turn;
    const node=i=>ring[(4+ring.indexOf(a)+turn*i)%4];
    let path=quarter(a,node(1),true);
    if(d===2) {
      const next=quarter(node(1),b,false);
      // No stop or repeat at the centre. A profile is a hinge, only
      // spread the feet if we are actually stopping to face that way.
      path=sign[node(1)]?[...path.slice(0,-4),...next.slice(5)]:[...path,...next.slice(1)];
    }
    course={a,b,path,pos:0,dir:1};
    actor.mode='turn';
  }
  function heading() {
    const c=course, last=c.path.length-1;
    if(actor.goal===c.a)c.dir=-1;
    else if(actor.goal===c.b)c.dir=1;
    else {
      // An interrupt can take the nearest upcoming cardinal, even during
      // a half-turn. A newly requested target is never lost.
      const dest=stance(actor.goal);
      const idx=c.path.indexOf(dest);
      if(idx>0&&idx<last) {
        if(idx===c.pos) {actor.facing=actor.goal;actor.mode="stand";course=null;return}
        if(idx<c.pos){
          c.a=actor.goal;c.path=c.path.slice(idx);c.dir=-1;c.pos-=idx;
        }else{
          c.b=actor.goal;c.path=c.path.slice(0,idx+1);c.dir=1;
        }
      } else {
        const da=distance(c.a,actor.goal)+c.pos/last;
        const db=distance(c.b,actor.goal)+(last-c.pos)/last;
        c.dir=da<db?-1:1;
      }
    }
    c.pos+=c.dir;
    if(c.pos<=0||c.pos>=c.path.length-1) {
      actor.facing=c.pos<=0?c.a:c.b;
      actor.mode='stand'; actor.image=stance(actor.facing);course=null;
    } else actor.image=c.path[c.pos];
  }
  function begin(e,index=-1){
    edge=e;at=index;actor.mode=e.kind;
  }
  function follow(){
    const f=edge.frames[++at];
    actor.x+=ratio*f.dx*sign[actor.facing];
    actor.image=clips[actor.facing+'step'][f.id];
    if(at===edge.frames.length-1){
      if(edge.kind==='start'){
        actor.mode='walk';actor.phase=edge.phase;
      }else{
        actor.mode='stand';
        nextFoot=(edge.phase===33||edge.phase===60||edge.phase===43||edge.phase===5)?1:0;
      }
      edge=null;
    }
  }
  function stride(advance) {
    const phase=actor.phase;
    const stop=stops.find(e=>e.phase===phase);
    if(stop){
      const future=stops.filter(e=>e!==stop).map(e=>{
        let cost=length(e);
        for(let i=phase;i!==e.phase;i=(i+1)%delta.length)cost-=delta[i];
        return cost;
      });
      if(!advance||clearance()<Math.min(...future)+1) {
        begin(stop);follow();return;
      }
    }
    actor.x+=ratio*delta[phase]*sign[actor.facing];
    actor.phase=(phase+1)%delta.length;
    actor.image=clips[actor.facing+'walk'][actor.phase];
  }
  function expose(push) {
    const advance=push>0&&actor.goal===actor.facing;
    if(actor.mode==='stand'){
      if(actor.goal!==actor.facing) firstTurn();
      else if(advance&&sign[actor.facing]){
        const e=starts[nextFoot],tap=small(e.phase);
        if(clearance()<(tap?22:85))return;
        begin(e,0);
      }else return;
    }
    if(course) heading();
    else if(edge){
      if(edge.kind==='start'){
        const tap=small(edge.phase);
        if(tap&&at===tap.hook&&(!advance||clearance()<78))begin(tap);
      }
      follow();
    }else stride(advance);
  }
  // Ticks are 1/120 s. Speed changes alter cadence and root travel together.
  actor.tick=(goal,push=0)=>{
    if(goal)actor.goal=goal;
    let rate=1;
    if(course){
      const q=Math.min(course.pos,course.path.length-1-course.pos);
      rate=pace.get(actor.image)??(q<2?.66:q<4?.85:1);
    }else if(actor.mode==='walk'){
      rate=actor.goal!==actor.facing?1.3:push>0?.53+.47*push:1.16;
    }else if(actor.mode==='stop'||actor.mode==='short'){
      rate=actor.goal!==actor.facing?1.32:1.08;
    }else if(actor.mode==='stand'&&!push&&actor.goal===actor.facing){
      credit=1;return;
    }
    credit+=rate;
    if(credit>=2){credit-=2;expose(push)}
    actor.progress=course?course.pos:edge?at:actor.phase;
  };
  return actor;
}
if(typeof module!=='undefined')module.exports=createActor;

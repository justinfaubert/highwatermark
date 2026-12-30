// The watch has one roving pursuit per yard. Other sentries keep their posts
// and can provide covering fire. The two bell platforms have no rigging.
const pursuitLadders={
 saltPans:[{x:818,top:390,l:610,r:1010},{x:1540,top:401,l:1384,r:1760}],
 weighHouse:[{x:662,top:401,l:402,r:738},{x:1290,top:401,l:1182,r:1518}]
};
function pursuitDeck(e,route,floor){
 const rope=pursuitLadders[place][route.index];
 e.floor=floor;e.y=floor-70;
 if(floor===route.home){
  e.reel={index:route.index,at:T};
  e.l=route.l;e.r=route.r;e.pursuit=null;
 }else{
  e.l=floor===rope.top?rope.l:Math.max(104,rope.x-500);
  e.r=floor===rope.top?rope.r:Math.min(span()-104,rope.x+500);
  route.stage='visit';e.pursuit=route
 }
 e.aimX=clamp(route.goal,e.l,e.r)
}
// A body dragged or freed on a different deck needs that deck's bounds, and
// the original post to return to. Old register entries lack the floor field.
function restorePursuitBody(e,body){
 if(!body.floor||e.floor===body.floor)return;
 const upper=Math.min(body.floor,e.floor);
 const index=pursuitLadders[place].findIndex(b=>b.top===upper&&
   (body.floor>upper?b.x>=e.l&&b.x<=e.r:body.x>=b.l&&body.x<=b.r));
 if(index>=0)pursuitDeck(e,{index,home:e.floor,l:e.l,r:e.r,goal:body.x},body.floor)
}
function pursuitSight(e,p){
 if(e.darkUntil>T)return;
 const ground=rooms[place].floor;
 const ladders=pursuitLadders[place];
 if(e.floor<ground){
  // Keep the last clear line through a gap even after the player disappears.
  if(!watchAngle(e,p))return;
  const i=ladders.findIndex(b=>b.top===e.floor&&b.x>=e.l&&b.x<=e.r&&abs(p.x-b.x)<555);
  if(i>=0)return i
 }else{
  // See the jump in the open air *below* the deck. Once the torso has
  // passed through the boards there is no more information from above.
  const dx=(p.x-e.x)*e.face;
  if(dx<0||dx>saltRange(e)||p.vy>=-60||p.y>=e.floor-95)return;
  const edge=p.climb?80:25;
  const i=ladders.findIndex(b=>b.x>=e.l&&b.x<=e.r&&p.y-72>b.top&&p.x>b.l-edge&&p.x<b.r+edge);
  if(i>=0)return i
 }
}
function startPursuitClimb(e,route,rope){
 const upward=e.floor>rope.top;
 route.stage='climb';route.from=e.floor;route.to=upward?rope.top:rooms[place].floor;
 route.time=0;route.duration=upward?1.56:1.16;
 e.x=rope.x;e.walk=0;e.recoil=0;
 setPhase(e,'climb',route.duration+.36);beep('lock')
}
function interruptPursuit(e,heavy,lethal){
 const route=e.pursuit;
 if(!route)return false;
 if(route.stage==='approach'){
  e.pursuit=null;e.trailUntil=T+1.15;
  return false
 }
 if(e.phase!=='climb')return false;
 // Light hits stall the climber. A charged shot or returned dart breaks the grip.
 if(lethal){
  pursuitDeck(e,route,rooms[place].floor);
  return false
 }
 if(heavy&&route.stage!=='fall'){
  route.stage='fall';route.speed=94;
  burst(e.x,e.y,9,gold,180)
 }else if(route.stage!=='fall')e.stun=.17;
 return true
}
function pursuitClimb(e,dt,route,rope){
 const fall=route.stage==='fall';
 if(fall){
  route.speed+=dt*1780;
  e.floor=Math.min(rooms[place].floor,e.floor+route.speed*dt);
  e.y=e.floor-70;
  if(e.floor<rooms[place].floor)return
 }else{
  if(e.stun>0)return;
  route.time+=dt;
  // A short pause on the first rung, then eight distinct changes of weight.
  const step=8*clamp((route.time-.28)/route.duration,0,1);
  const i=Math.floor(step),t=step-i,progress=(i+t*t*(3-2*t))/8;
  e.x=rope.x-13*e.face*Math.sin(Math.PI*progress);
  e.floor=lerp(route.from,route.to,progress);e.y=e.floor-70;
  if(route.time<route.duration+.36)return
 }
 pursuitDeck(e,route,fall?rooms[place].floor:route.to);
 e.trailUntil=T+2;e.linger=0;
 e.face=Math.sign(e.aimX-e.x)||e.face;
 if(fall){
  e.stun=.34;beep('land');burst(e.x,e.floor-4,10,cream,96);
  setPhase(e,'recover',.62)
 }else if(e.pursuit){
  // A vulnerable landing before commencing the search at the last sighting.
  setPhase(e,'recover',.32)
 }else setPhase(e,'return',0)
}
function saltPursuit(e,dt){
 const p=hero,route=e.pursuit;
 if(route){
  const rope=pursuitLadders[place][route.index];
  if(e.phase==='climb'){pursuitClimb(e,dt,route,rope);return true}
  if(e.stun>0||e.recoil&&abs(e.recoil)>2)return false;
  const sees=canSee(e,p.x,p.y,p.sneak&&!p.bind);
  if(route.stage==='approach'){
   if(e.phase!=='hunt'||sees&&abs(p.y-e.floor)<66){
    e.pursuit=null;return false
   }
  }else{
   if(e.phase!=='return'&&e.phase!=='patrol')return false;
   if(sees){
    e.aimX=clamp(p.x,e.l,e.r);setPhase(e,'hunt',2.5);return true
   }
  }
  if(saltWalk(e,rope.x,route.stage==='approach'?177:116,dt))startPursuitClimb(e,route,rope);
  return true
 }
 // Stay out of the unalerted patrol simulation, including the relief watch.
 if(!(e.seen||yard().alarm)||e.trailUntil>T||e.relief||e.stun>0||
    !['call','hunt','wind','strike','recover'].includes(e.phase))return false;
 if(list.some(other=>!other.dead&&other.pursuit))return false;
 const index=pursuitSight(e,p);
 if(index!==undefined){
  if(e.trail?.index!==index||T-e.trail.at>2.25)e.trail={index};
  e.trail.goal=p.x;e.trail.at=T
 }
 const trail=e.trail;
 if(!trail)return false;
 if(T-trail.at>2.25||e.darkUntil>T||canSee(e,p.x,p.y,p.sneak)&&abs(p.y-e.floor)<66){
  e.trail=null;return false
 }
 // Let a balcony sentry telegraph and fire a shot before leaving his post.
 if(e.phase==='strike'&&e.volley)trail.fired=true;
 if(e.phase!=='hunt'||e.floor<rooms[place].floor&&!trail.fired)return false;
 e.pursuit={index:trail.index,goal:trail.goal,at:T,stage:'approach',home:e.floor,l:e.l,r:e.r};
 e.trail=null;
 return true
}

// The watch pays out a boarding ladder only during pursuit. The two folded
// rungs and bronze davit distinguish it from the player's brass climbing rails.
function drawPursuitLadders(){
 const ground=rooms[place].floor;
 for(const [i,rope] of pursuitLadders[place].entries()){
  const {x,top}=rope;
  if(x<leftEdge()-70||x>leftEdge()+frameWidth()+70)continue;
  const climber=list.find(e=>!e.dead&&e.pursuit?.index===i);
  const reeling=list.find(e=>e.reel?.index===i&&T-e.reel.at<.35);
  const route=climber?.pursuit;
  const extension=route?clamp((T-route.at)/.28,0,1):reeling?1-(T-reeling.reel.at)/.35:0;
  const pitch=(ground-top)/8,end=top+Math.round(lerp(40,ground-top-3,extension));
  const sway=y=>Math.round(Math.sin((y-top)*.033-T*7)*extension*2);
  // Two plaited stays with regularly spaced rungs and brass bindings.
  for(let y=top+6;y<end;y+=6){
   const dx=sway(y);
   for(const side of [-18,18]){
    const u=x+side+dx;
    peg(u-3,y,7,7,ink);peg(u-1,y,3,6,'#936350');
    peg(u-1,y,2,3,'#eab476');peg(u,y+3,2,3,'#c47d59')
   }
  }
  for(let j=1;j<8;j++){
   const y=Math.round(top+j*pitch),u=x+sway(y);
   if(y>end)break;
   const foot=climber&&abs(climber.floor-y)<10;
   peg(u-24,y-2,48,8,ink);peg(u-22,y,44,4,'#723931');
   peg(u-21,y,42,2,foot?cream:'#bd865f');
   for(const dx of [-18,18]){
    peg(u+dx-3,y-3,6,9,'#683c28');peg(u+dx-2,y-2,4,6,foot?cream:gold);
    peg(u+dx,y,2,4,'#ab5a2e')
   }
  }
  peg(x-30,top+3,60,13,ink);peg(x-29,top+4,58,4,'#af6240');
  peg(x-28,top+5,56,2,gold);peg(x-28,top+11,56,2,'#773844');
  for(const dx of [-18,18]){
   peg(x+dx-7,top,14,17,ink);peg(x+dx-5,top+2,10,13,'#a7623a');
   peg(x+dx-4,top+3,8,4,'#ffd277');peg(x+dx-2,top+7,4,5,'#422945');
   peg(x+dx-4,top+14,8,1,'#ed9b47')
  }
  gem(x,top+10,7,route?gold:'#b58e6b');
  if(route&&route.stage!=='visit'){
   const y=climber.phase==='climb'?route.to:climber.floor===top?ground:top;
   const d=y===top?-1:1,u=x+31;
   shine(u,y-28,20,'#fd69206b');
   for(const gap of [0,8]){
    const v=y-29+gap*d+Math.round(3*Math.sin(T*8));
    for(let k=-7;k<=7;k++)peg(u+k-1,v-d*abs(k)-2,3,7,ink);
    for(let k=-7;k<=7;k++)peg(u+k,v-d*abs(k),1,3,cream)
   }
  }
 }
}
function drawPursuitClimb(e){
 const r=e.pursuit;
 const falling=r.stage==='fall';
 const step=8*clamp((r.time-.28)/r.duration,0,1);
 const phase=[3,4,5,4,3,2,3,4][Math.floor(step*4)%8]/12;
 const guard={x:e.x,y:e.floor,face:e.face,captain:e.captain};
 const pose=falling?'wind':step===0||step===8?'idle':'walk';
 g.save();
 if(e.stun>0)g.globalAlpha=.69;
 drawSalt(guard,pose,phase);
 const lamp=saltLamp(guard,pose,phase);
 if(lamp&&!(e.darkUntil>T))shine(...lamp,36,'#ff862f87');
 if(!falling&&pose==='walk'){
  // A gloved hand closes over the far line, with the lantern hanging below.
  const [x,y]=lamp,d=e.face;
  peg(x-4,y-22,9,8,ink);peg(x-3,y-21,7,5,'#ab5535');
  for(let i=0;i<3;i++)peg(x+d*(2*i-2),y-21,1,4,cream);
  if(step%1<.29)peg(x-3,y-23,6,2,gold)
 }
 g.restore();
 if(e.hp<e.max){
  const y=e.floor-(e.captain?161:143);
  peg(e.x-25,y,50,6,ink);peg(e.x-24,y+1,48*e.hp/e.max,4,red)
 }
}

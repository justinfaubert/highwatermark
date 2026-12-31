// Wrist and blade anchors share the diver's rotating local frame.
function swimPoint(p,u,v){
 const c=Math.cos(p.angle),s=Math.sin(p.angle);
 return [p.x+p.face*p.h*(c*u-s*v),p.y+p.h*(s*u+c*v-.5)]
}
function liftCurrent(x,y){
 const dx=x-480,jet=arc.jet;
 const plume=Math.exp(-dx*dx/5470),nearTop=Math.exp(-((y-1890)**2)/10000);
 const depth=clamp((2700-y)/820,0,1);
 let u=Math.cos(T*.69+y*.013)*31+jet*dx*plume*(nearTop*2.5-.55);
 let v=24*Math.sin(T*.94+x*.014)+jet*((1-plume)*72-plume*(360+63*depth));
 for(const w of arc.backwash){
   const d=((x-w.x)**2+(y-w.y)**2)/13500;
   if(d>1)continue;
   let a=w.t/.69*(1-d)**2;u+=w.u*a;v+=w.v*a
 }
 return [u,v]
}
function jetKick(p){
 const speed=dist(p.vx,p.vy)||1,u=p.vx/speed,v=p.vy/speed;
 // A reversing jet travels aft. Darts, drifting enemies and foam use one current.
 arc.backwash.push({x:p.x-u*55,y:p.y-75-v*55,u:-u*525,v:-v*525,t:.69});
 for(let i=0;i<22;i++)fx(p.x-u*63+rnd(-20,20),p.y-74-v*63+rnd(-18,18),-u*rnd(32,140),-v*rnd(32,140),rnd(.25,.68),'bubble',cold,rnd(1,5))
}
function driftRound(b,dt){
 const [u,v]=current(b.x,b.y);
 const rate=b.heavy?.27:b.friend?.8:2.55;
 b.vx+=u*dt*rate;b.vy+=v*dt*rate
}
function wallInset(y){
 // The lower parapets flare out into the water. The top opens into the sorting floor.
 return 86+188*clamp((1770-y)/321,0,1)*clamp((y-390)/200,0,1)
}
function postWalls(p,hor){
 const edge=wallInset(p.y);
 p.wall=0;
 if(p.ground)p.kickFloat=p.kickLock=0;
 if(p.y>1810){p.x=clamp(p.x,79,881);return}
 const direction=p.x<=edge+1?1:p.x>=W-edge-1?-1:0;
 if(!direction)return;
 p.x=clamp(p.x,edge,W-edge);
 if(p.vx*direction<0)p.vx=0;
 if(p.y>1578||p.y<568||!flags.boots)return;
 p.wall=p.wallDir=direction;p.wallTime=.121;
 p.kickFloat=p.kickLock=0;
 if(p.dash){p.dash=0;p.vx=0}
 if(p.vy>0&&hor!==direction&&!p.ground){
   p.vy=Math.min(p.vy,104);
   if(Math.random()<.32)fx(p.x-direction*29,p.y-75,26*direction,52,.24,'spark',gold,2)
 }
}
function wallKick(p){
 const d=p.wallDir;
 p.x+=d*4;p.dash=p.wall=p.wallTime=p.buffer=p.grace=p.drop=p.air=0;
 // The lift shaft is a full screen wide. Let go or push away to cross it;
 // hold into the gold to climb the same wall.
 const same=(held('right')?1:held('left')?-1:0)===-d;
 p.ground=false;p.vx=d*(same?300:694);p.vy=-1124;p.kickLock=same?.09:.16;p.kickFloat=same?.12:.79;p.kickReach=same?300:694;p.pushOff=.19;p.face=d;p.cool=0;
 arc.kicks++;beep('jump');ring(p.x-25*d,p.y-57,67,gold,.27);burst(p.x-22*d,p.y-45,14,cold,191);
 if(arc.kicks===1)hint('Release the direction to cross. Jump again on contact.',2.7);
 if(worn('familiar')){arc.stamp=T+2.6;hero.power=Math.min(100,hero.power+13)}
}
// Both the compass and live rounds advance through the same medium. Sample
// the muzzle first, since the hand can cross a wave before the swimmer does.
function moveRound(b,dt,preview=false){
 const waterline=surface>0&&(place==='shaft'||onChoir()||surface<H);
 const wet=surface<0||waterline&&b.x>=L*4&&b.x<=R*4&&b.y>surfaceAt(b.x);
 if(b.mine&&waterline&&b.wet!==undefined&&b.wet!==wet&&!b.crossed){
   b.crossed=true;
   // Air-fired rounds surrender their extra speed on entry. Breaching
   // rounds retain their speed. Surface chatter cannot drain a shot twice.
   if(wet){
     b.vx*=892/1238;b.vy*=892/1238;
     if(onChoir()){
       const speed=dist(b.vx,b.vy);
       b.vx*=.75;b.vy=Math.sqrt(Math.max(0,speed*speed-b.vx*b.vx))
     }
   }
   if(!preview){
     const x=b.x,y=surfaceAt(x),power=b.heavy?206:96;
     impulse(x,(wet?1:-1)*power);
     for(let j=0;j<(b.heavy?11:6);j++){
       const u=Math.sin(2.4*j),v=Math.cos(4.7*j);
       fx(x+u*6,y-4,b.vx*.094+u*81,-power*(1.06+.5*v),.38,'spray',j%2?cream:cold,2+j%3)
     }
   }
 }
 b.wet=wet;
 // Forked currents also carry rounds in the fully flooded galleries.
 if(wet&&sector())driftRound(b,dt);
 // The same field bends a loose pearl or spine and the sight preview.
 // A heavy charged shot cuts straight through the column.
 if(inWood()&&!b.heavy&&b.x>9370)b.vy=Math.max(-1310,b.vy-dt*windStrength(b)*(b.mine?640:1060));
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(!preview&&wet&&b.mine){
   b.bubbles=(b.bubbles||0)+dt*dist(b.vx,b.vy);
   if(b.bubbles>=26){
     b.bubbles-=26;
     fx(b.x,b.y,b.vx*.035,b.vy*.028,.38,'bubble',cold,b.heavy?3:1.75)
   }
 }
}

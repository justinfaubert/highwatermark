// A guard in the act of sounding a signal can only be stopped by force.
// A coin or the moment they turn at the end of a beat is a better opening.
function quietTarget(){
 const p=hero;
 if(p.climb||p.bind||p.hurt||p.attack||p.toll||p.dash||p.fire||p.charging||p.drag!=null)return;
 let best,range=Infinity;
 for(const e of list){
   if(e.dead||e.bound||e.stun>0||e.suspicion>.36||!['search','patrol','return','free'].includes(e.phase))continue;
   const dx=p.x-e.x,dy=e.floor-p.y;
   const behind=p.ground&&dx*e.face<0&&abs(dx)<78&&abs(dy)<12;
   const above=!p.ground&&p.vy>45&&dy>=32&&dy<170&&abs(dx)<55&&
    !rooms[place].platforms.some(([l,r,y])=>p.x>=l-12&&p.x<=r+12&&y>=p.y&&y<e.floor&&!p.drop);
   if((above||behind)&&abs(dx)<range){
     const locked=e.captain&&!yard().cut&&!yard().alarm&&!arc.fort.surf;
     best={e,above,locked,ready:!locked&&(above||p.sneak&&abs(p.vx)<244)};range=abs(dx)
   }
 }
 return best
}
function silentHold(){
 const match=quietTarget(),p=hero;
 if(match?.ready){
   const {e,above}=match;
   const distracted=e.phase==='search'&&e.kind==='coin'&&e.linger&&!e.rethink;
   const duration=(e.captain?1.19:above?.88:.77)-(distracted?.17:0);
   p.bind={id:e.id,x:p.x,y:p.y,left:duration,duration,above};
   p.vx=p.vy=p.buffer=p.queue=p.dodgeQueue=p.wall=p.wallTime=p.drop=0;
   p.face=e.face;p.ground=true;p.inv=0;p.sneak=true;
   e.bound=true;e.walk=e.recoil=0;beep('catch');tipTime=0;
   // The armour makes a sound even if the guard never sees the player.
   soundAt(e.x,e.floor,above?305:e.captain?270:186,'struggle');
   return true
 }
 if(p.ground&&held('down')){
   const b=list.find(e=>e.dead&&!e.home&&e.floor===p.y&&abs(p.x-e.x)<89);
   if(b){p.drag=b.id;hint('Keep Use and Down held to drag. Leave them behind blue crates.',3);return true}
 }
 if(match&&!interaction().active){
   hint(match.locked?'His whistle is on the alarm line. Cut it or catch him in the surf.':'Crouch and close in quietly. Hold Use until the bar fills.',3);return true
 }
 return false
}
function breakHold(){
 const p=hero,b=p.bind,e=list[b.id];
 p.bind=null;p.sneak=false;p.ground=false;p.y=e.floor;
 e.bound=false;
 raised(e);beep('miss');burst(p.x,p.y-75,6,red,135);
 hint('Grip lost. A charged shot can stop a call.',2.5)
}
function advanceBind(dt){
 const p=hero,b=p.bind,e=list[b.id];
 // A short input grace covers touch jitter and releasing a little early.
 b.loose=held('use')?0:(b.loose||0)+dt;
 if(b.loose>.085||hit('dash')){
   breakHold();
   if(hit('dash'))p.dodgeQueue=.122;
   return
 }
 b.left-=dt;
 const t=clamp((b.duration-b.left)/(b.above?.178:.127),0,1);
 // Pull the captive back into shadow while the hold tightens.
 if(t>=1&&held(p.face>0?'left':'right'))e.x=clamp(e.x-p.face*dt*94,e.l,e.r);
 p.x=clamp(lerp(b.x,e.x-e.face*43,t),33,span()-33);
 p.y=lerp(b.y,e.floor,t*t);
 if(b.left<=0){
   p.bind=null;p.sneak=held('down');p.inv=0;standDown(e,true);
   beep('lock');burst(e.x,e.floor-15,7,cold,81);
   if(arc.fort.quiet===1&&countLeft())hint('Hold Down + Use again to drag. Blue crates hide a body.',4)
 }
}
function flingCoin(){
 const f=arc.fort,p=hero;
 if(f.charter||f.coin||p.bind)return;
 const action=cupAction();
 if(action){throwWater(action);return}
 if(!coins){note('No gold left');return}
 coins--;
 const free=aimVector(p);
 const dir=free&&abs(free[0])>.13?Math.sign(free[0]):p.face;
 let length=415;
 if(sight.device==='mouse'&&free)length=clamp(abs(sight.x+leftEdge()-p.x),130,506);
 f.coin={x:p.x,y:p.y-87,vx:dir*length/.78,vy:-402,t:0};
 beep('move')
}
function fortBefore(dt){
 const p=hero,f=arc.fort;
 p.sneak=!!(held('down')&&p.ground&&!p.dash&&!p.hurt&&!p.attack&&!p.fire&&!p.charging&&!p.toll);
 const surf=T%9.6>=7.1;
 if(surf&&!f.surf&&!f.charter)beep('breaker');
 f.surf=surf;
 if(hit('register'))flingCoin();
 if(p.bind)p.sneak=true;
 if(p.drag!=null&&(!held('use')||!p.sneak))p.drag=null;
 const b=f.coin;
 if(b){
   const before=b.y;
   b.t+=dt;b.vy+=dt*1320;b.y+=b.vy*dt;b.x=clamp(b.x+b.vx*dt,36,1884);
   if(b.water&&splashLamp(b))return;
   for(const [l,r,y] of rooms[place].platforms)if(b.x>l&&b.x<r&&before<=y&&b.y>=y){
     if(b.water){
       f.coin=null;soundAt(b.x,y,164,'drip');burst(b.x,y,14,cold,120);beep('splash');break
     }
     f.coin=null;soundAt(b.x,y,315,'coin');beep('coin');ring(b.x,y-6,63,gold,.45);break
   }
   if(b.y>640)f.coin=null
 }
}
function fortAfter(dt){
 const p=hero,f=arc.fort;
 if(f.charter||p.bind||p.climb)return;
 if(p.drag!=null){
   const body=list[p.drag];
   if(!body.dead||abs(p.y-body.floor)>6||abs(p.x-body.x)>103)p.drag=null;
   else {
     const x=clamp(p.x-p.face*48,body.l,body.r);
     body.x=lerp(body.x,x,1-Math.exp(-dt*13));yard().out[body.id].x=body.x
   }
 }
 if(p.bootDive){
   if(p.bootDive.at===T)soundAt(p.x,p.y,339,'dash')
 }else if(p.boundOff?.at===T)soundAt(p.x,p.y,358,'steel');
 else if(p.runOut?.heel&&p.runOut.at===T)soundAt(p.x,p.y,worn('cork')?145:374,'fall');
 else if(p.dash>.154)soundAt(p.x,p.y,339,'dash');
 else if(p.toll>.62)soundAt(p.x,p.y,1024,'shot');
 else if(p.attack>p.attackTime-.009)soundAt(p.x,p.y,240,'steel');
 else if(p.land>.09&&!held('down')&&!worn('felt'))soundAt(p.x,p.y,worn('cork')?32:223,'fall');
 else if(p.ground&&!p.sneak&&abs(p.vx)>(p.strolling?54:180)&&p.lastFoot===T&&p.lastFoot!==f.lastStep){
   f.lastStep=p.lastFoot;soundAt(p.x,p.y,(worn('felt')?89:173)*(p.strolling?.55:1),'step')
 }
}
function mantleRoom(){return flags.mantle&&sector()&&!postRoom()&&!peaceful()&&!inWood()&&!inFort()&&surface>0}
function fortCling(p,hor){
 p.wall=0;
 if(p.ground){p.kickLock=p.kickFloat=0;return}
 if(!hor||p.vy<0||p.kickLock||p.dash||p.hurt||p.attack||p.fire)return;
 if(!inFort()){
   if(hor<0?p.x>35:p.x<span()-35)return
 }else{
   const pole=railX().find(x=>abs(x-p.x-34*hor)<19);
   if(!pole||pole===p.railBlock||p.y>554)return;
   p.x=pole-hor*34
 }
 p.wall=p.wallDir=-hor;p.wallTime=.127;p.kickFloat=0;
 p.vx=0;p.vy=Math.min(p.vy,held('down')?177:54)
}
function fortKick(p){
 const d=p.wallDir;
 p.wall=p.wallTime=p.buffer=p.grace=p.air=p.dash=0;
 const hor=Number(held('right'))-Number(held('left'));
 kickOff(p,hor,0,[210,330,520],932);p.face=d;p.pushOff=.19;
 p.ground=false;p.x+=d*5;beep('jump');burst(p.x-d*32,p.y-62,8,cold,117)
}
function stealthPose(p){
 if(inFort()){
   if(p.climb&&!p.hurt){drawRailClimb(p);return true}
   if(p.bind){drawSneak(p,'grab',1-p.bind.left/p.bind.duration,p.face);return true}
   if(p.sneak&&!p.dash&&!p.attack&&!p.charging&&!p.fire&&p.ground){
     if(inCover(p.x,p.y))g.globalAlpha*=.68;
     drawSneak(p,abs(p.vx)>23?'sneak':'crouch',p.walk*2,p.face);return true
   }
 }
 if(p.wall&&!p.ground&&p.vy>=0&&!p.wet&&!p.attack&&!p.fire&&!p.dash&&!p.hurt&&!p.toll&&!poseAim(p)){
   drawSneak(p,'cling',0,-p.wall);return true
 }
 return false
}

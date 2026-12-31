// One velocity on both sides of the waterline. Only the Low Choir has
// the room for the long glide after a dive, a wall push or a surface run.
function resetChoirMotion(p){
 for(const key of ['strokeAt','diveAt','skipAt','skipCount','pushDir','pushAt','pushWall',
   'living','freeAt','answeredAt','waterSwing','waterEdge','boomedAt'])delete p[key]
}
function douseCarbine(p){
 // Extinguish a spring already held on entry too. Preserve the pointer,
 // including a second button committed to a cut on the same frame.
 sight.squeeze=sight.release=p.line=p.shotLine=null;
 p.charging=p.heavy=p.firePending=p.hip=false;
 p.load=p.hold=p.fire=p.aimRest=p.hipSide=p.flash=0
}
function validChoirMotion(p,t){
 const stamp=v=>v==null||Number.isFinite(v)&&v>=0&&v<=t+.01;
 return [p.strokeAt,p.diveAt,p.skipAt,p.pushAt,p.pushWall].every(stamp)&&
   (p.skipCount==null||Number.isInteger(p.skipCount)&&p.skipCount>=0&&p.skipCount<=3)&&
   (p.pushDir==null||[-1,0,1].includes(p.pushDir))
}
function choirListen(p){
 // Give the mixer a seat at the swimmer's head. No sound clock can
 // advance the diver, uncover a wall or call an animal.
 if(Math.floor(T*120)%5)return;
 const y=p.y-p.h*.5;
 SFX.depth?.(T,p.wet?Math.max(1,choirBand(y)):0,choirGlass(),choirBreath(),choirCrackle(p.x,y))
}
function choirContact(p,x,y){
 const fromWall=p.pushDir;
 p.pushDir=0;
 choirBlocks(p,x,y);
 // A boot can still find the wall for a few frames after turning out.
 if(!p.wet){p.pushDir=0;p.pushWall=null;return}
 if(p.pushDir)p.pushWall=T;
 else if(T-(p.pushWall??-1)<.092)p.pushDir=fromWall
}
function choirDash(p){
 p.diveAt=p.pushAt=null;
 // From just below the surface a horizontal dash planes up onto it.
 // Angle Down for a submerged dash, Up for an ordinary vault.
 const depth=p.y-surfaceAt(p.x)-29;
 if(abs(p.vy)<115&&depth<138&&abs(p.vx)>860){
   p.vy=-Math.max(226,depth/.145+32)
 }
 choirNoise(p.x,p.y-p.h*.5,.63)
}
function choirKick(p,x,y){
 const wall=p.pushDir&&T-(p.pushAt??-1)>.19;
 if(p.stroke&&!wall)return;
 const beat=T-(p.strokeAt??-1);
 if(wall){
   // Keep an upward line through a narrow shaft. Steering into the
   // face asks for height, pushing away trades it for more reach.
   const dir=p.pushDir,high=y<-.38||x*dir<-.25;
   p.vx=dir*(high?527:882);
   p.vy=y>.38?668:Math.min(p.vy,high?-1110:-547);
   const speed=dist(p.vx,p.vy);
   p.finX=p.vx/speed;p.finY=p.vy/speed;
   p.face=dir;p.kickLock=.114;p.stroke=.32;p.pushAt=T;
   p.buffer=p.pushDir=0;p.pushWall=p.diveAt=null;
   const bx=p.x-dir*33,by=p.y-p.h*.5;
   whirl(bx,by,p.vx,p.vy);ring(bx,by,65,cream,.23);burst(bx,by,10,cream,125);
   SFX.hydro?.('stone',-dir*.22,.93)
 }else{
   swimKick(p,x,y);
   // Match the racing knot's recovery. Catching the end of the last
   // stroke rewards an even rhythm even before buying the knot.
   const u=p.finX,v=p.finY,speed=p.vx*u+p.vy*v;
   if(beat>=.315&&beat<=.54&&speed>520){
     const kick=clamp(982-speed,0,187);
     p.vx+=kick*u;p.vy+=kick*v;
     ring(p.x-64*u,p.y-p.h*.5-64*v,44,cold,.21);
     const k=choirBook();
     if(k.scales===7&&k.breath<1){k.breath=Math.min(1,k.breath+.014);fx(p.x,p.y-72,0,-92,.72,'bubble',cream,7)}
     SFX.hydro?.('stroke',0,.68)
   }
 }
 p.strokeAt=T;
 if(worn('knot'))racingKick(p);
 choirNoise(p.x,p.y-p.h*.5,wall?.73:.52)
}
// A diagonal crossing of the stream gives the most lift. Neither
// drifting with a lane nor swimming straight upstream earns the bonus.
function tackSpeed(x,y,u,v){
 const speed=dist(u,v),throttle=dist(x,y);
 if(speed<60||throttle<.2)return 0;
 const line=(x*u+y*v)/(speed*throttle),along=line*line;
 return Math.min(242,(speed-60)*.64)*4*along*(1-along)
}
function choirPressure(dx){return settle01((180-abs(dx))/96)}
function choirSwim(p,dt,x,y,cruise,u,v){
 const vx=p.vx,vy=p.vy,speed=dist(vx,vy);
 const lift=tackSpeed(x,y,u,v);
 swimDrive(p,dt,x,y,cruise+lift,.86*u,.86*v);
 // Preserve the forward component of a clean entry or an underwater
 // push, without locking the steering. A hard reversal brakes at once.
 const pushed=T-(p.pushAt??-1)<.36,diving=T-(p.diveAt??-2)<1.13;
 if((pushed||diving)&&speed>cruise){
   const nx=vx/speed,ny=vy/speed,along=nx*x+ny*y;
   if(along<-.22||p.hurt||p.attack)p.diveAt=p.pushAt=null;
   else{
     const glide=speed*Math.exp(-dt*(pushed?.91:.46));
     const keep=Math.max(0,glide-nx*p.vx-ny*p.vy);
     p.vx+=nx*keep;p.vy+=ny*keep
   }
 }
 const mouth=choirJet(p);
 if(mouth==null)return;
 const dx=mouth-p.x,core=choirPressure(dx);
 if(y>0){p.vy+=dt*core*y*1540;return}
 const into=clamp(Math.max(-y,p.stroke&&p.finY<-.38?1:0),0,1);
 if(!into)return;
 // Reaching across the plume is safe. Committing Up draws the swimmer
 // towards the centre, with a small trim for the hand reaching shore.
 const pressure=settle01(1-(p.y-surface-68)/670);
 p.vx=lerp(p.vx,dx*5+x*247,1-Math.exp(-dt*core*into*19));
 p.vy=lerp(p.vy,-866-pressure*950,1-Math.exp(-dt*core*into*35))
}
function skimFlight(p,hor,ver){
 if(p.skipAt==null)return false;
 if(p.ground||p.hurt||p.vine||p.grip||ver>0||p.vx*hor<0||T-p.skipAt>.46){
   p.skipAt=null;p.skipCount=0;return false
 }
 return true
}
function choirSpray(p,s,force,count){
 impulse(p.x,force);
 for(let k=0;k<count;k++){
   const side=k%2?1:-1;
   fx(p.x+rnd(-17,17),s,side*rnd(46,231)+.12*p.vx,-abs(force)*rnd(.24,.98),
     rnd(.33,.89),'spray',k%3?cold:cream,rnd(2,5))
 }
}
function choirCross(p,hor,ver,s,wet){
 if(wet===p.wet)return;
 // A flat splash can throw a trough deeper than the swimmer's soles.
 // Crossing the falling wave alone cannot launch another breach.
 if(!wet&&p.vy>=-39&&p.y>surface+7)return;
 const fast=abs(p.vx),speed=dist(p.vx,p.vy);
 const sig=p.skipAt==null?0:p.skipCount;
 const ray=fast>434&&choirRay(p);
 // The first skim can start on either side of the surface. A ray's
 // back puts one more bounce in the run. Down always breaks the arc.
 if((sig<3||ray)&&fast>=(ray?434:sig?542:741)&&ver<=0&&hor*p.vx>=0&&
    (wet?p.vy>=0&&p.vy<fast*.64:p.dash&&p.vy<0)&&!p.hurt&&!p.attack&&!p.toll){
   p.skipCount=ray?Math.max(1,sig):sig+1;
   p.y=s+24;p.vx=Math.sign(p.vx)*(ray?Math.max(889,fast):fast*.86);
   p.vy=ray?-371:-clamp(fast*.355,205,392);
   p.skipAt=p.reboundAt=p.launchAt=T;p.air=p.stroke=p.dash=p.swingCarry=p.wall=p.wallTime=0;
   p.airDodge=p.diveAt=p.pushAt=null;p.tuck=.34;
   choirSpray(p,s,ray?460:318,13);
   SFX.hydro?.('skim',0,ray?1:.76);
   choirNoise(p.x,s,.39);wet=false
 }else if(wet){
   douseCarbine(p);
   // A steep dive carries the fall through the surface. Landing on
   // the broad side throws the energy back into the wave and the air.
   const slope=clamp(p.vy/Math.max(1,speed),0,1);
   const clean=settle01((slope-.46)/.49);
   const keep=.29+.66*clean;
   const loud=.15+.85*clamp(speed/745,0,1)*(1-clean*.83);
   p.vx*=keep;p.vy*=keep;
   p.diveAt=clean>.62&&speed>680?T:null;
   p.skipAt=p.reboundAt=p.grip=p.vineExit=p.pushAt=null;
   p.skipCount=p.air=p.stroke=p.dash=p.wakeRun=p.swingCarry=p.wall=p.wallTime=p.tuck=0;
   p.bootDive=p.airDodge=null;p.knotAt=null;
   choirSpray(p,s,99+522*loud,9+Math.round(loud*27));
   SFX.hydro?.('dive',0,loud);
   choirNoise(p.x,s,loud)
 }else{
   const mouth=choirJet(p);
   const core=mouth==null?0:settle01((171-abs(mouth-p.x))/91);
   const lift=core*settle01((-p.vy-427)/1110);
   if(p.vy< -80){
     p.vy=Math.max(-2070,Math.min(-676,p.vy-154-98*lift));
     if(lift>.1){
       p.vx+=hor*596*lift;p.tuck=.41;p.reboundAt=T;p.swingCarry=.43;
       ring(p.x,s,131,cold,.35)
     }
     p.launchAt=T;p.air=p.dash=0
   }
   p.stroke=0;p.knotAt=p.diveAt=p.pushAt=null;
   choirSpray(p,s,-clamp(-p.vy*.42,93,817),lift>.1?35:17);
   SFX.hydro?.('breach',0,clamp(speed/1270,.36,1))
 }
 if(p.wet!==wet){p.wet=wet;SFX.wet?.(wet)}
}

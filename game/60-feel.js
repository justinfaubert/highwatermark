// How the dash behaves on dry land, and what a body in the way does to it.
// One dash from the ground, carried into a jump by pressing Jump at any point
// in it. In the air it needs the pike scale, once per flight. Water keeps its
// own kick. The rest between dashes is long enough that a fight cannot be
// slid through.
const dashRest=.62,dashGuard=.15;
function canDash(p){
 if(p.wet||p.ground||p.grace>0)return true;
 return worn('scale')&&!p.airStep
}
// An armed guard who has seen you fills the road. Break his guard, knock him
// back, go over his head or get behind him; running or dashing into him stops
// at his chest. A staggered one can be slipped past, and the low fork still
// cuts its way through.
function standsInTheWay(e){
 if(e.dead||e.bound||e.home)return false;
 if(e.broken>0||e.openUntil>T||e.stun>.16)return false;
 if(e.type==='warden')return !e.perch&&e.seen&&['idle','wind','rush'].includes(e.phase);
 if(e.type==='salt')return ['hunt','call','wind','strike'].includes(e.phase);
 return false
}
function bodyBlock(p,oldX){
 if(inPainted()&&paintedPlan[place].risers.length)paintedRisers(p,oldX);
 if(p.wet||p.vine||p.grip||p.climb||p.bind||p.bootDive||p.dash&&arc.south)return;
 for(const e of list){
   if(!standsInTheWay(e)||p.y<e.y-58||p.y>e.y+128)continue;
   const side=oldX<e.x?-1:1,wall=e.x+side*44;
   if((oldX-wall)*side<-1||(p.x-wall)*side>=0)continue;
   p.x=wall;
   if(p.dash){
     p.dash=0;p.vx=side*190;p.lag=Math.max(p.lag,.05);
     e.recoil=(e.recoil||0)-side*70;
     beep('lock');shake=Math.max(shake,2);
     for(let i=0;i<5;i++)fx(e.x+side*22,p.y-70-i*9,side*(50+i*24),-30+i*14,.16,'spark',i%2?cream:gold,2)
   }else if(p.vx*side<0)p.vx=0
 }
}

// The blade under water. There is no floor to brace on, so a swing turns the
// swimmer a little the other way, and whatever the edge meets throws her back
// off it: a body, a shell or the stone of the quay.
const bladeLine=p=>[p.face*Math.cos(p.angle),Math.sin(p.angle)];
function waterSwing(p){
 const [u,v]=bladeLine(p);
 p.vx=p.vx*.82-u*46;p.vy=p.vy*.82-v*46
}
function waterKnock(p,power=1){
 if(p.knockSwing===p.swing)return;
 const [u,v]=bladeLine(p),speed=355*power;
 p.knockSwing=p.swing;p.thrown=.2;
 p.vx=-u*speed+p.vx*.15;p.vy=-v*speed+p.vy*.15;
 whirl(p.x+u*70,p.y-p.h*.5+v*70,-u*430,-v*430);
 for(let i=0;i<7;i++)fx(p.x+u*(70+i*4),p.y-p.h*.5+v*70+(i-3)*7,-u*(40+i*13)+(i-3)*9,-40-i*7,.5+.06*i,'bubble',cold,1+i%3)
}
// The stick has no purchase for a moment after the blow.
function waterHands(p,[x,y],dt){
 p.thrown=Math.max(0,(p.thrown||0)-dt);
 if(!p.thrown)return [x,y];
 const k=1-.85*clamp(p.thrown/.12,0,1);
 return [x*k,y*k]
}
function strikeStone(p){
 if(!onChoir()||p.knockSwing===p.swing)return;
 const [u,v]=bladeLine(p),x=p.x+u*p.h*.72,y=p.y-p.h*.5+v*p.h*.72;
 if(!choirStone.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&solidChoir(b)))return;
 waterKnock(p,.75);beep('ricochet');
 for(let i=0;i<8;i++)fx(x,y,-u*rnd(40,210)+rnd(-70,70),-v*rnd(40,210)+rnd(-90,30),rnd(.12,.3),'spark',i%2?cream:gold,2)
}

// The wool on a stem marks a live handhold. x and y are the fixed end.
// The first four are the roots of standing trees. A climber can reach
// their branches hand over hand. The free swings end on real shelves above the road and falls.
const lianas=[
 [1674,352,127,1],[2136,352,127,-1],[4094,314,166,1],[4676,314,166,-1],
 [9801,0,490,0],[10288,-29,507,0],[11130,-10,505,0],[11620,-22,486,0],
 [1035,5,479,0],
 // Wool along the west crown, the old road and the wind viaduct.
 [1910,-452,553,0],[2680,-721,636,0],[3520,-773,843,0],
 [4510,-525,631,0],[5290,-355,846,0],[6340,-761,891,0],
 [7310,-967,898,0],[8300,-890,935,0],[9160,-508,894,0],
 [5850,-1547,911,0],[7070,-1703,865,0],[8050,-1687,905,0]
];
const vineMin=()=>17;
const standingRig=(id=place)=>id==='lowChoir'?choirLines:id==='arsenal'?halyards:lianas;
const vineRest=(id,t)=>.031*Math.sin(1.75*t+id*2.74)+.012*Math.cos(t*.9-2*id);
function idleStem(p,id){
 const past=p.lianaWake?.[id];
 if(!past||T-past.at>3)return vineRest(id,T);
 // An unloaded stem keeps moving. Exponential ring-down returns the
 // end to its own wind phase regardless of how often the game is drawn.
 const dt=Math.max(0,T-past.at),a=past.theta-vineRest(id,past.at);
 return vineRest(id,T)+Math.exp(-1.87*dt)*(a*Math.cos(3.08*dt)+(past.omega+1.87*a)*Math.sin(3.08*dt)/3.08)
}
function vineReach(p){
 let found=null,best=Infinity;
 const stems=standingRig();
 for(let id=0;id<stems.length;id++){
   const [x,y,max,bank]=stems[id];
   if(abs(x-p.x)>max+84)continue;
   const wake=p.lianaWake?.[id];
   if((wake&&T-wake.at<.34)||p.lastStem===id)continue;
   const angle=idleStem(p,id),s=Math.sin(angle),c=Math.cos(angle);
   const dx=p.x-x,dy=p.y-148-y;
   const len=clamp(dx*s+dy*c,vineMin(id),max);
   const reach=dx-len*s,low=dy-len*c;
   // A high hand can catch a stem while a runner is still coming up.
   // Limit sideways grabs to an arm's reach and a little input grace.
   if(abs(reach)>(bank?48:62)||low< (bank?-43:-60)||low>52)continue;
   const score=reach*reach+low*low;
   if(score<best){found={id,len,angle};best=score}
 }
 return found
}
function vineConfetti(x,y,v,n){
 for(let i=0;i<n;i++)fx(x+rnd(-12,12),y+rnd(-6,13),.21*v+rnd(-84,84),rnd(-120,26),rnd(.2,.68),
    'grit',onDock()?(i%2?gold:cold):['#6cbb31','#bffc42','#ffa336','#30c98a'][i%4],rnd(2,5))
}
function claspVine(p,{id,len,angle}){
 const [x,y,,bank]=standingRig()[id];
 clearFlight(p);p.attack=p.fire=p.queue=p.ready=p.readyHold=p.lag=p.load=0;
 if(p.guard)p.guard=0;
 p.charging=p.firePending=false;p.cutEdge=null;p.traces=null;
 // Project the approaching velocity onto the tangent. A fast catch
 // pulls the stem out towards the arriving hand before it swings back.
 const theta=clamp(Math.atan2(p.x-x,Math.max(1,p.y-148-y)),angle-.28,angle+.28);
 const v=p.vx*Math.cos(theta)-p.vy*Math.sin(theta);
 const omega=clamp(v/(len+63),-2.35,2.35);
 p.vine={id,theta,omega,len,climb:0,pull:0,phase:0,age:0,fromX:p.x,fromY:p.y};
 p.turnUsed=false;p.runway=0;
 p.face=bank||Math.sign(p.vx)||p.face;
 p.ground=p.reef=p.runningIn=false;p.grip=p.pivot=p.vineExit=null;
 p.air=p.dash=p.vx=p.vy=p.buffer=p.grace=p.tuck=p.wall=p.wallTime=p.kickFloat=p.kickLock=
   p.pushOff=p.land=p.drop=p.dodgeQueue=p.glide=p.swingCarry=p.grabFor=0;
 vineConfetti(p.x,p.y-144,v,6);beep('liana')
}
function looseVine(p,hor,jump){
 const v=p.vine;
 (p.lianaWake??={})[v.id]={at:T,theta:v.theta,omega:v.omega,len:v.len};
 p.vineExit={...v,face:p.face,at:T};
 p.vine=null;p.lastStem=v.id;p.releaseEdge=.103;
 const tangent=v.omega*(v.len+60);
 const x=tangent*Math.cos(v.theta),y=-tangent*Math.sin(v.theta);
 if(jump){
   const dir=hor||(abs(x)>80?Math.sign(x):p.face);
   // The legs push away even from rest. A well timed release earns
   // distance and height, a launch against the arc spends both.
   // A short grip lets the feet spring off the crown. Otherwise an
   // early catch near the ceiling loses the whole rising half of a leap.
   const spring=standingRig()[v.id][3]?0:152*settle01((180-v.len)/105);
   const speed=clamp(296+x*dir*.92+spring,152,942);
   p.vx=dir*speed;p.vy=clamp(-646+y*.76+v.climb*.38,-1110,-418);
   p.face=dir;p.launchAt=T;p.swingCarry=.44;p.leadLeg=dir;
   beep('castOff');vineConfetti(p.x,p.y-146,p.vx,7)
 }else{
   p.vx=x*.68;p.vy=Math.max(60,y);p.swingCarry=.15
 }
}
function rideVine(p,hor,ver,dt){
 const v=p.vine,[x,y,max,bank]=standingRig()[v.id];
 v.age+=dt;
 // Pressing the old grab button just as the hands close by themselves must
 // not let go again.
 const drop=grabPressed()&&v.age>.3;
 if(hit('jump')||hit('dash')||drop||hit('attack')){
   looseVine(p,hor,ver<=0&&(hit('jump')||!drop)||hit('attack'));
   if(hit('attack')){p.queue=.18;p.cutEdge=sight.cut||[hor,ver];sight.cut=null}
   return
 }
 const past=v.len,limit=bank?.67:1.11;
 v.climb=lerp(v.climb,ver*(ver>0?236:176),1-Math.exp(-dt*19));
 v.len=clamp(past+dt*v.climb,vineMin(v.id),max);
 if(past===v.len)v.climb=0;
 v.pull=lerp(v.pull,settle01(abs(v.climb)/100),1-Math.exp(-dt*24));
 const beat=Math.floor(v.phase/palmSpan);
 v.phase+=past-v.len;
 if(beat!==Math.floor(v.phase/palmSpan))beep('haul');
 if(!bank&&v.len<=18&&ver<0){
   const edge=banks(place).find(([u,h,f])=>u===x+36*f&&h===y);
   if(edge){
     looseVine(p,0,false);p.swingCarry=0;
     catchBank(p,edge);return
   }
 }
 if(bank&&v.len<=19&&ver<0){
   const edge=banks('wood').find(([u,,f])=>u===x+36*bank&&f===bank);
   looseVine(p,0,false);p.swingCarry=0;
   catchBank(p,edge);return
 }
 if(inWood()&&v.id===5&&ver<0&&v.len<=112&&!arc.journey.notes.includes('glove')){
   coins+=9;recordNote('glove');beep('coin');note('Old glove   +9 G');burst(x,y+97,18,gold,90)
 }
 // A variable length pendulum. Shortening conserves angular momentum.
 // A steady direction is enough to learn. Reversing at either extreme
 // builds a larger arc. Neutral allows gravity to take over.
 const radius=v.len+63;
 const pumping=v.omega*hor>=0;
 const push=hor*(bank?446:pumping?1015:650)*(1-.48*abs(v.theta));
 const accel=(push-1590*Math.sin(v.theta))/radius;
 const w=v.omega;
 v.omega=clamp((w*((past+63)/radius)**2+accel*dt)*Math.exp(-dt*(ver?.78:.365)),-4,4);
 v.theta+=dt*v.omega;
 if(abs(v.theta)>limit){
   v.theta=Math.sign(v.theta)*limit;v.omega*=-.18
 }
 // Short roots hang clear of a solid face.
 if(bank&&v.theta*bank>0&&bank*v.theta*v.len>9){
   v.theta=9*bank/v.len;v.omega=-abs(v.omega)*bank*.25
 }
 const s=Math.sin(v.theta),c=Math.cos(v.theta);
 const ease=settle01(v.age/.088);
 p.x=lerp(v.fromX,x+s*v.len,ease);
 p.y=lerp(v.fromY,y+c*v.len+148,ease);
 p.vx=c*v.len*v.omega+s*v.climb;p.vy=-s*v.len*v.omega+c*v.climb;
 if(!bank&&Math.sign(v.theta)!==Math.sign(v.theta-dt*v.omega)&&abs(p.vx)>347)beep('rush')
}
// A held shoulder button never addresses a person, a door or a dialogue.
const grabPressed=()=>hit('grab')||hit('use'),grabHeld=()=>held('grab')||held('use');
function freeHand(p){
 return !p.grip&&!p.bootDive&&(!p.attack||grabPressed()||p.attack<.085)&&(grabHeld()||p.grabFor||openHand(p))
}
// Hands close by themselves on anything that will hold: a vine, a halyard, a
// hook. Hold Down to fall past it. A cut, a shot or a dash keeps them busy.
function openHand(p){
 if(p.ground||p.wet||p.dash||p.fire||p.charging||p.hurt||held('down')||p.vy<=-430)return false;
 if(p.letGoAt!=null&&T-p.letGoAt<.55&&T>=p.letGoAt)return false;
 // Stepping off a bank onto the road below is a step down. The hands only
 // wake for a jump, or when there is nothing under her to land on.
 if(p.gait?.walkedOff&&rooms[place].platforms.some(([l,r,y])=>p.x>=l&&p.x<=r&&y>p.y&&y-p.y<620&&(surface<0||y<surface)))return false;
 // A swimmer thrown up by a jet is on her way past the halyards, not to them.
 if(onChoir()&&!held('up'))return false;
 // A ledge just ahead is what the jump was for. Leave the hands free for it.
 const d=Number(held('right'))-Number(held('left'))||Math.sign(p.vx)||p.face;
 return !banks(place).some(([x,y,f])=>f===d&&(x-p.x)*d>-10&&(x-p.x)*d<150&&p.y-y>4&&p.y-y<260)
}
function woodMotion(p,hor,ver,dt){
 if(p.ground||p.grip||p.vine||p.washBack)p.turnUsed=false;
 if(!hor||hor*p.vx<=0)p.runway=0;
 if(p.washBack){
   const b=p.washBack;
   if(T-b.at>.32){
     const [x,y]=[[9592,628],[10708,415],[10860,415],[12072,405]][b.side];
     p.x=x;p.y=y;p.ground=true;p.washBack=null;p.wall=p.wallTime=p.pushOff=0;
     p.cool=0;p.stride=null;p.gait=null;p.lianaWake=p.lastStem=null;
     trackX=cam=clamp(x-480,0,span()-960);fade=.17;
     p.bankSide=b.side;p.impactAt=T
   }else{
     p.y=Math.min(705,p.y+dt*95);fade=.73*settle01((T-b.at)/.32)
   }
   return true
 }
 if(p.vineExit&&T-p.vineExit.at>=.15)p.vineExit=null;
 p.swingCarry=p.ground||p.vx*hor<0||hit('dash')?0:Math.max(0,(p.swingCarry||0)-dt);
 if(p.vine){rideVine(p,hor,ver,dt);return true}
 if(!grabHeld()||grabPressed()||p.ground)p.lastStem=null;
 p.grabFor=grabPressed()?.19:Math.max(0,(p.grabFor||0)-dt);
 if((inWood()||!p.wet&&!p.hurt&&!p.toll)&&freeHand(p)&&!hit('jump')){
   const v=vineReach(p);if(v){claspVine(p,v);return true}
 }
 return false
}
const woodFaces=[[1710,2100,348],[10470,10960,415],[11960,12450,405]];
const solidBank=p=>inWood()&&woodFaces.some(([a,b,y])=>p.y===y&&p.x>=a-12&&p.x<=b+12);
function blockWood(p,oldX,oldY){
 // The fallen tree is solid. Across the gorge two rock faces also
 // stop a dash below the lip. Step over a lip freely when already high.
 for(const [left,right,top] of woodFaces){
   if(p.y<=top+4||oldY<=top&&p.x>=left-12&&p.x<=right+12)continue;
   const west=left-36,east=right+36;
   if(p.x<west||p.x>east)continue;
   if(oldX<=west+6&&p.vx>=0){p.x=west;p.vx=p.dash=0}
   else if(oldX>=east-6&&p.vx<=0){p.x=east;p.vx=p.dash=0}
 }
}
function woodAfter(p,hor,ver){
 if(p.ground){
   if(p.x>=10470&&p.y<450)recordNote('roots');
   p.swingCarry=0;
   if(p.x<9700)p.bankSide=0;
   else if(p.x>=11960)p.bankSide=3;
   else if(p.x>10470&&p.x<10960)p.bankSide=p.x<10715?1:2
 }
 if(p.y>673&&!p.ground&&p.x>=9680&&p.x<12450){
   clearFlight(p);p.attack=p.fire=p.queue=p.lag=p.load=0;p.charging=false;
   p.washBack={at:T,side:p.bankSide||0};
   p.vineExit=null;p.vx=p.vy=p.grace=p.dash=p.buffer=p.tuck=p.air=p.glide=p.swingCarry=p.grabFor=0;
   p.reef=false;beep('splash');
   for(let i=0;i<39;i++)fx(p.x+rnd(-32,32),675,rnd(-220,220),rnd(-420,-25),.32,'grit',i%3?cold:cream,4);
   return true
 }
 if(!p.ground&&freeHand(p)){
   const v=vineReach(p);if(v){claspVine(p,v);return true}
 }
 return false
}
function validWoodMotion(p,id,t){
 const num=Number.isFinite;
 const stems=standingRig(id),hasRig=id==='lowChoir'||id==='wood'||id==='arsenal';
 const validId=i=>Number.isInteger(i)&&i>=0&&i<stems.length;
 const side=n=>Number.isInteger(n)&&n>=0&&n<=3;
 const stamp=n=>num(n)&&n>=0&&n<=t+.02;
 const pendulum=v=>validId(v.id)&&['theta','omega','len','climb','phase','age','fromX','fromY'].every(k=>num(v[k]))&&
   v.len>=vineMin(v.id)&&v.len<=stems[v.id][2]&&abs(v.omega)<=4.01&&abs(v.theta)<=1.2&&
   abs(v.climb)<=237&&num(v.pull)&&v.pull>=0&&v.pull<=1&&abs(v.phase)<=1200&&v.age>=0&&v.age<=t+.02;
 if(p.turnUsed!=null&&typeof p.turnUsed!=='boolean'||p.runway!=null&&(!num(p.runway)||p.runway<0||p.runway>1))return false;
 if(p.reboundAt!=null&&!stamp(p.reboundAt))return false;
 if(p.lastStem!=null&&!validId(p.lastStem))return false;
 if(p.bankSide!=null&&!side(p.bankSide)||p.swingCarry!=null&&(!num(p.swingCarry)||p.swingCarry<0||p.swingCarry>.45)||
    p.grabFor!=null&&(!num(p.grabFor)||p.grabFor<0||p.grabFor>.2))return false;
 if(p.vine!=null&&(!hasRig||p.grip||p.wet||p.ground||p.washBack||!pendulum(p.vine)))return false;
 if(p.vineExit!=null&&(!hasRig||!pendulum(p.vineExit)||!stamp(p.vineExit.at)||abs(p.vineExit.face)!==1))return false;
 if(p.washBack!=null&&(id!=='wood'||!stamp(p.washBack.at)||!side(p.washBack.side)))return false;
 if(p.lianaWake!=null&&(!hasRig||typeof p.lianaWake!=='object'||Array.isArray(p.lianaWake)||
   Object.entries(p.lianaWake).some(([key,v])=>!validId(Number(key))||!v||!stamp(v.at)||v.len!=null&&(!num(v.len)||v.len<0||v.len>1200)||
      !num(v.theta)||!num(v.omega)||abs(v.theta)>1.2||abs(v.omega)>4.01)))return false;
 return true
}

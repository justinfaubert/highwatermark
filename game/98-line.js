// The Night Line. Upper freight rail, timekeeper's walk and the tide stair
// occupy one continuous room. Positions are the actual copper wearing edges.
const onLine=()=>place==='loftway';
const lineDecks=[
 [0,796,510],[1840,2320,455],[3190,3840,500],
 [0,335,835],[478,794,995],[876,1160,833],[1215,1425,676],
 [1510,2678,860],[2776,3040,1020],[3070,3308,834],[3452,3760,683],
 [0,3840,1176]
];
const lineHooks=[[1030,32,345],[1570,26,325]];
const lineLoad=[0,0,0],pressX=2076,pressY=860;
rooms.loftway={name:'The Night Line',wide:3840,height:1296,floor:1176,s:1500,
 ledges:[],platforms:[lineLoad,...lineDecks]};
arcRooms.loftway=true;
function nightBook(j){
 return j.shift??={x:2500,face:-1,walk:0,stage:0,wait:1,look:0,target:2500,
  notice:0,seen:false,intro:false,cleared:false,exit:false,card:'',paid:'',slip:false,
  hand:0,stops:0,seal:-10,alarm:-10,atHome:false}
}
function validNight(n,t){
 if(!n||typeof n!=='object'||Array.isArray(n))return false;
 return ['x','walk','stage','wait','look','target','notice','face','hand','stops','seal','alarm'].every(k=>Number.isFinite(n[k]))&&
  ['seen','intro','cleared','exit','slip','atHome'].every(k=>typeof n[k]==='boolean')&&
  n.x>=1510&&n.x<=2678&&n.target>=1510&&n.target<=2678&&abs(n.face)===1&&
  Number.isInteger(n.stage)&&n.stage>=0&&n.stage<4&&n.notice>=0&&n.notice<=1&&
  n.hand>=0&&n.hand<=t+.1&&n.stops>=0&&n.seal<=t+.01&&n.alarm<=t+.01&&
  ['','tom','own','joint'].includes(n.card)&&['','tom','own','joint'].includes(n.paid)&&
  (!n.paid||n.paid===n.card)&&n.exit===!!n.paid&&(!n.atHome||n.exit)&&
  (n.card!=='joint'||n.slip)&&(!n.cleared||n.intro)&&[-1,0,1].includes(n.look)&&
  n.wait>=-.02&&n.wait<=3.11&&n.walk>=0&&Number.isInteger(n.stops)
}
function setLineLoad(t){
 // The carriage slows as it passes the two end rollers. It sags on
 // the catenary, so a clean leap from it inherits a little vertical lift.
 const f=.5-.5*Math.cos(t*rad/8);
 const x=2455+f*598;
 lineLoad[0]=x-129;lineLoad[1]=x+129;lineLoad[2]=468+181*f*(1-f)
}
function visitLine(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Night Line unavailable',true);return}
 resumeSnapshot(trip);registerNotice('Night Line   /   Save replaces your slot')
}
function enterLine(first){
 const j=arc.journey,n=nightBook(j);
 streetBook(j);j.axle??=0;setLineLoad(n.hand);
 trackY=scrollYpx=clamp(hero.y-445,0,576);
 hero.inv=hero.ready=hero.readyHold=0;resetSight();
 SFX.scene('mill');SFX.wet(false);setMode('play');recordNote('nightLine');
 if(first)banner('The Night Line',1.32)
}
function lineCamera(dt){
 const aim=hero.y-435+clamp(hero.vy*.117,-100,115);
 trackY=clamp(lerp(trackY,aim,1-Math.exp(-7.8*dt)),hero.y-582,hero.y-201);
 trackY=clamp(trackY,0,576);scrollYpx=Math.round(trackY)
}
function lineTask(){
 const n=arc.journey.shift;
 if(arc.journey.home.t>=0)return 'Take the red gate on the middle walk to Calle Lucero.';
 if(n.seen&&!n.cleared&&!n.card)return 'Speak with Paz on the middle walk.';
 if(n.paid)return 'The east cage leads down to the Sail Loft. West to Rosa.';
 if(n.card)return 'Collect the envelope from the upper east window.';
 return n.intro?'The punch is on the long middle walk. Look for the red handle.':'Find the woman with a light on the middle walk.'
}
function lineAngle(i,n){
 const v=hero.vine;
 if(v?.id===i)return v.theta;
 const past=n.swing?.[i],dt=past?T-past.at:10;
 const free=.042*Math.sin(n.hand*2.04+i*2.61);
 if(dt>4)return free;
 return clamp(free+Math.exp(-1.24*dt)*(past.theta*Math.cos(2*dt)+past.omega/2*Math.sin(dt*2)),-1.19,1.19)
}
function hookAt(i,n){
 const [x,y,r]=lineHooks[i],a=lineAngle(i,n);
 return [x+r*Math.sin(a),y+r*Math.cos(a),a]
}
function lineWithin(p,n){
 if(p.grip||p.ground||p.vine||p.wet||p.y>665)return -1;
 for(let i=0;i<lineHooks.length;i++){
   if(p.lastStem===i||n.swing?.[i]&&T-n.swing[i].at<.28)continue;
   const [x,y]=hookAt(i,n);
   if(abs(x-p.x)<74&&abs(y-p.y+148)<93)return i
 }
 return -1
}
function handleHook(p,hor,ver,dt){
 const n=arc.journey.shift;
 p.sneak=!!(p.ground&&ver>0&&!p.dash&&!p.grip);
 if(p.vineExit&&T-p.vineExit.at>=.15)p.vineExit=null;
 p.swingCarry=p.ground||p.vx*hor<0||hit('dash')?0:Math.max(0,(p.swingCarry||0)-dt);
 if(!grabHeld()||grabPressed()||p.ground)p.lastStem=null;
 if(!p.vine){
   p.grabFor=grabPressed()?.19:Math.max(0,(p.grabFor||0)-dt);
   if(!freeHand(p)||hit('jump'))return false;
   const i=lineWithin(p,n);if(i<0)return false;
   const [x,y,len]=lineHooks[i],theta=clamp(Math.atan2(p.x-x,p.y-148-y),-1.1,1.1);
   const omega=clamp((p.vx*Math.cos(theta)-p.vy*Math.sin(theta))/(len+52),-2.85,2.85);
   p.vine={id:i,theta,omega,len,fromX:p.x,fromY:p.y,age:0,phase:0,pull:0};
   p.ground=p.reef=p.sneak=false;p.vineExit=p.pivot=null;
   p.vx=p.vy=p.air=p.grace=p.tuck=p.land=p.buffer=p.dash=p.dodgeQueue=p.grabFor=p.drop=p.swingCarry=0;
   millSound('lift',x);return true
 }
 const v=p.vine,[x,y,r]=lineHooks[v.id];
 v.age+=dt;
 const drop=grabPressed()&&v.age>.3;
 if(hit('jump')||drop||hit('dash')){
   const jump=(hit('jump')||!drop)&&ver<=0;
   const speed=v.omega*(v.len+54),push=speed*Math.cos(v.theta),up=-speed*Math.sin(v.theta);
   const dir=hor||Math.sign(push)||p.face;
   p.vineExit={...v,face:p.face,at:T};p.vine=null;p.lastStem=v.id;
   (n.swing??={})[v.id]={at:T,theta:v.theta,omega:v.omega};
   p.face=dir;p.launchAt=T;p.releaseEdge=.098;p.swingCarry=jump?.44:.12;
   p.vx=jump?dir*clamp(315+push*dir*.95,202,927):push*.65;
   p.vy=jump?clamp(-581+.7*up,-932,-402):Math.max(65,up);
   if(jump)beep('castOff');return true
 }
 // Load and rider have different masses. A hook cannot shorten like a vine.
 v.omega=clamp((v.omega+dt*(hor*(hor*v.omega>=0?1280:790)-1880*Math.sin(v.theta))/(r+52))*Math.exp(-.46*dt),-3.8,3.8);
 v.theta+=v.omega*dt;
 if(abs(v.theta)>1.13){v.theta=Math.sign(v.theta)*1.13;v.omega*=-.16}
 const s=Math.sin(v.theta),c=Math.cos(v.theta),ease=settle01(v.age/.105);
 p.x=lerp(v.fromX,x+r*s,ease);p.y=lerp(v.fromY,y+r*c+148,ease);
 p.vx=c*r*v.omega;p.vy=-s*r*v.omega;
 return true
}
function validCable(p,n,t){
 const valid=i=>i===0||i===1;
 const angle=v=>Number.isFinite(v.theta)&&abs(v.theta)<=1.2&&Number.isFinite(v.omega)&&abs(v.omega)<=4;
 const stamp=v=>Number.isFinite(v.at)&&v.at>=0&&v.at<=t+.02;
 if(n?.swing&&(typeof n.swing!=='object'||Array.isArray(n.swing)||
   Object.entries(n.swing).some(([i,v])=>!['0','1'].includes(i)||!v||!stamp(v)||!angle(v))))return false;
 for(const v of [p.vine,p.vineExit]){
   if(v&&(!valid(v.id)||v.len!==lineHooks[v.id][2]||!angle(v)||v.pull!==0||v.phase!==0||
     ![v.fromX,v.fromY,v.age].every(Number.isFinite)||v.age<0||v.age>t+.03))return false
 }
 // Reuse the ordinary grip, release and momentum limits even though
 // these two pendulums have their own geometry.
 const {vine,vineExit,lastStem,...rest}=p;
 return validWoodMotion(rest,'loftway',t)&&!(p.vine&&(p.grip||p.wet||p.ground))&&(!p.vineExit||stamp(p.vineExit)&&abs(p.vineExit.face)===1)&&
   !p.lianaWake&&!p.washBack&&(p.lastStem==null||valid(p.lastStem))
}

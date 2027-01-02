// The same three presses serve on swings and on foot. A cut can cross
// the ground boundary without a second hit or a reset of the swing clock.
function airField(p){
 return !p.wet&&!peaceful()&&!inSchool()&&!inFulling()&&!p.bind&&!p.climb&&!p.grip&&!p.sneak
}
function airborneBlade(p){
 return p.attack&&p.flightCut&&p.flightCut.swing===p.swing
}
function clearFlight(p){
 if(p.bladePass)p.bladePass=null;
 p.flightCut=p.bootDive=p.boundOff=p.airDodge=p.runOut=null;
 p.inFlightUntil=p.driftUntil=0;p.wantHeel=false
}
function takeFlightCut(p){
 p.flightCut=null;
 if(!airField(p)||p.ground)return;
 const kind=p.cut>0?'fall':p.finish?'turn':p.cut<0||p.combo===2?'lift':'reach';
 const speed=Math.max(0,p.vy);
 p.flightCut={kind,swing:p.swing,fall:speed,set:false};
 p.attack=p.attackTime=({reach:.34,lift:.367,turn:.478,fall:.395})[kind];
 p.tuck=p.releaseEdge=0;p.vineExit=p.airDodge=p.boundOff=null;
 p.inFlightUntil=T+.61;
 if(kind==='fall'){
   p.vy=Math.max(p.vy,629);p.reef=false
 }
}
// Share impulse only on the first confirmed touch. A miss follows a
// ballistic arc. No repeated hovering by holding the attack button.
function riseWithWing(p,e){
 // Only a high first cut into an actual light wing earns takeoff.
 // Armoured feet, a grounded third cut and practice bouts keep their timing.
 if(!p.intent||p.cut>=0||p.combo!==1||!p.ground||e.dead||
    (e.type!=='kite'&&e.type!=='moth')||!airField(p))return;
 p.grace=p.buffer=0;p.vy=-626;p.ground=false;p.launchAt=T;
 p.flightCut={kind:'lift',swing:p.swing,fall:0,set:false};
 p.inFlightUntil=T+.74;
 liftOnContact(p,e);beep('castOff')
}
function liftOnContact(p,e){
 const cut=p.flightCut;
 if(!airborneBlade(p)||p.ground||cut.set)return;
 cut.set=true;
 const liftable=e.type==='kite'||e.type==='moth'&&!e.perch;
 if(cut.kind==='fall'){
   p.vy=-clamp(376+cut.fall*.27,430,775);p.air=0;p.turnUsed=false;
   beep('castOff')
 }else if(cut.kind==='turn')p.vy=Math.min(-108,p.vy);
 else if(p.intent&&p.links)p.vy=Math.min(p.vy,cut.kind==='lift'?-492:-363);
 else p.vy=Math.min(p.vy,-104);
 p.launchAt=T;
 p.driftUntil=T+.355;
 if(!liftable||e.dead)return;
 // It takes a clean cut to carry a flying enemy. Both bodies then
 // coast independently. There is no target lock pulling the runner.
 const carry=p.intent&&p.links&&cut.kind!=='turn'&&cut.kind!=='fall';
 e.lift=carry?.43:.25;
 e.vx=carry?p.vx*.96+clamp((p.x+119*p.face-e.x)*2.7,-235,254):p.face*285;
 e.vy=carry?p.vy+clamp((p.y-97-e.y)*3,-210,165):cut.kind==='fall'?470:-160;
 e.recoil=0;
 if(e.type==='kite')foldKite(e)
}
function airCutWindow(p){
 if(!airborneBlade(p))return null;
 const k=p.flightCut.kind;
 return k==='turn'?[.297,.68]:k==='fall'?[.176,.64]:k==='lift'?[.154,.65]:[.162,.62]
}
// Sweep the last 1/120 s between the two actual wrist/point sockets.
// Enlarging the ellipse slightly lets the edge brush feathers and cloth.
// Thin pellets also see intermediate samples during the fast return.
function airCutWithin(p,e,dx,dy){
 const trace=p.traces;
 if(!trace?.length||p.traceSwing!==p.swing)return false;
 const end=trace.at(-1),start=trace.at(-2)||end;
 const tall=e.type==='warden'||e.type==='salt';
 const rx=dx+(tall?8:14),ry=tall?82:dy+21;
 const samples=dx<=6?4:2;
 for(let i=0;i<=samples;i++){
   const q=i/samples;
   const a=(lerp(start[0],end[0],q)-e.x)/rx,b=(lerp(start[1],end[1],q)-e.y)/ry;
   const x=(lerp(start[2],end[2],q)-e.x)/rx-a,y=(lerp(start[3],end[3],q)-e.y)/ry-b;
   const t=clamp(-(a*x+b*y)/(x*x+y*y||1),0,1);
   if((a+x*t)**2+(b+y*t)**2<=1)return true
 }
 return false
}
function crownHeight(e){
 if(e.dead||e.drill||e.perch&&e.phase==='fall'||e.heeltime>T)return null;
 if(isChoir(e))return e.y-(e.type==='shell'?60:46);
 if(e.type==='kite')return e.y-37;
 if(e.type==='moth'||e.type==='pike')return e.y-38;
 if((e.type==='warden'||e.type==='salt')&&e.phase!=='rush'&&e.phase!=='strike'&&!e.bound)return e.y-69;
 return null
}
// Project the line of the boot through the same one-way shelves the
// runner will collide with. No magnetic catch through a platform.
const heelSpeed=1580,heelGather=8/120;
function heelStep(p){
 // The eight gather frames also run at point-blank range. Carry a little
 // horizontal motion while the knee comes up, then drive straight through.
 if(!p.bootDive)return;
 const v=p.bootDive;
 const q=clamp((T-v.at)/heelGather,0,1);
 p.vx=v.line*(.6+.4*q);
 p.vy=q<.999?0:heelSpeed
}
function heelLine(p,hor){
 const base=hor?hor*clamp(abs(p.vx)*.80,295,654):p.vx*.37;
 let best=Infinity,mark=null,vx=base;
 for(const e of list){
   const y=crownHeight(e);
   if(y==null)continue;
   const gap=y-p.y;
   if(gap< -5||gap>455||gap>=best)continue;
   const t=gap/heelSpeed+.8*heelGather;
   const x=e.x+clamp(e.vx*t,-37,37)-p.x;
   if(abs(x-base*t)>52+100*t)continue;
   const speed=base+clamp((x-base*t)/Math.max(.075,t),-110,110);
   if(rooms[place].platforms.some(([l,r,h])=>{
     const u=p.x+speed*((h-p.y)/heelSpeed+.8*heelGather);
     return h>p.y+1&&h<y-2&&u>=l-12&&u<=r+12
   }))continue;
   mark=e;best=gap;vx=speed
 }
 return {vx,mark}
}
function beginHeel(p,hor){
 const {vx}=heelLine(p,hor);
 const carry=p.vx;
 clearFlight(p);
 p.bootDive={at:T,carry,line:vx};p.dash=.37;p.cool=worn('scale')?.395:.5;
 p.dodgeQueue=p.grace=p.buffer=p.attack=p.queue=p.lag=p.fire=p.glide=p.land=p.tuck=p.kickFloat=p.kickLock=0;
 p.wall=p.wallTime=p.releaseEdge=p.swingCarry=p.ready=p.readyHold=0;
 p.reef=false;p.vineExit=null;
 p.vx=vx;p.vy=heelSpeed;
 if(hor)p.face=hor;
 beep('rush')
}
function strikeCrown(p,x0,y0,hor,floor=Infinity){
 if(!p.bootDive||p.vy<=0)return;
 let mark=null,contact=Infinity;
 for(const e of list){
   const h=crownHeight(e);
   if(h==null||h<y0-6||h>p.y+1||h>floor||h>=contact)continue;
   const q=clamp((h-y0)/Math.max(1,p.y-y0),0,1);
   if(abs(lerp(x0,p.x,q)-e.x)>e.w*.33+22)continue;
   mark=e;contact=h
 }
 if(!mark)return;
 const carry=p.bootDive.carry;
 p.bootDive=null;p.y=contact;p.dash=p.grace=p.air=p.buffer=0;
 p.inv=Math.max(p.inv,.147);p.turnUsed=false;p.cool=.16;
 p.vx=hor?hor*clamp(hor*carry,374,848):p.vx*.68;
 p.vy=held('jump')?(worn('kitePin')?-1032:-866):-677;
 p.launchAt=T;p.boundOff={at:T};p.driftUntil=T+.314;p.inFlightUntil=T+.7;
 mark.heeltime=T+.58;
 damageFoe(mark,1,false,'heel');
 if(mark.type==='kite'){mark.lift=.235;mark.vy=207;mark.vx=p.vx*.48;foldKite(mark)}
 for(let i=-4;i<=4;i++)fx(p.x+i*5,contact,i*59,-126+abs(i)*24,.165,'spark',i%2?cream:gold,3);
 beep('tink');freeze=Math.max(.052,freeze)
}
function beginAirDodge(p,incoming,hor){
 p.airDodge={at:T,vx:incoming};
 p.inFlightUntil=T+.54;p.driftUntil=T+.368;
 p.tuck=p.releaseEdge=0;p.boundOff=p.flightCut=p.vineExit=null;
 if(hor)p.face=hor
}
function driftStep(p,dt,hor,target){
 if(p.bladePass&&carryBlade(p,dt,hor,target))return true;
 const rolling=p.runOut&&p.ground&&T-p.runOut.at<.29&&hor*p.vx>0;
 if(!rolling&&(p.ground||!(T<p.driftUntil)||p.vx*hor<0||p.hurt))return false;
 p.vx=lerp(p.vx,target,1-Math.exp(-dt*(rolling?3:hor?1.24:3.1)));
 return true
}
function touchDown(p,hor,y){
 const heel=p.bootDive;
 const air=airborneBlade(p)||p.inFlightUntil>T||heel;
 if(!air||p.wet||p.hurt)return;
 const drive=heel?heel.carry:p.vx;
 if(heel){p.dash=0;p.bootDive=null}
 p.boundOff=p.airDodge=null;
 const through=hor*drive>185;
 if(through){
   p.vx=hor*clamp(abs(drive),inWood()&&inHighAir(p)?546:375,863);
   if(inWood())p.runway=1
 }
 p.runOut={at:T,through,heel:!!heel};
 p.driftUntil=0;p.inFlightUntil=0;
 if(through){
   // The leading boot takes the first step. Let the back boot follow
   // without restarting the gait from the standing guard.
   const s=p.stride;
   if(s){s.run=1;s.advance=.83;s.air=.12;s.back=0}
   for(let i=0;i<5;i++)fx(p.x-8*hor,y-4,-hor*(144+i*44),-44-11*i,.16,'grit',i%2?gold:cream,2)
 }
 if(heel)shake=Math.max(shake,2.25)
}
function airClocks(p){
 const b=p.bladePass;
 if(b){
   // Eight ticks of grace for a second tap as the trailing foot comes
   // through. The blade is already harmless during that handoff.
   const done=b.rise!=null?p.ground||T-b.rise>.15:
     !p.attack&&(!p.ground||p.guard||p.combo===3||T-p.last>(Math.ceil(p.attackTime/STEP)+8)*STEP+1e-8);
   if(done||p.dash||p.fire)p.bladePass=null
 }
 if(p.ground||p.vine||p.grip||p.wet)p.spentReed=false;
 if(p.bootDive&&!p.dash)p.bootDive=null;
 if(p.hurt||p.wet||p.toll||p.grip||p.vine||p.washBack||p.climb){clearFlight(p);return}
 if(p.airDodge&&(!p.dash||p.ground)){
   if(!p.ground&&p.vx*p.airDodge.vx>0)p.vx=p.face*clamp(abs(p.airDodge.vx),514,920);
   p.airDodge=null
 }
 if(p.boundOff&&T-p.boundOff.at>.31)p.boundOff=null;
 if(p.runOut&&(!p.ground||T-p.runOut.at>.32))p.runOut=null;
 if(!p.attack)p.flightCut=null
}

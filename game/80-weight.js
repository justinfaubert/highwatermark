// Continuous pose driver. All dimensions are in one 282-unit suit, including
// the smaller Arcade runner. The motor owns horizontal motion at all times.
// Only the shoes move backwards in figure space during support.
let oldExposures=['classic','ai'].includes(new URLSearchParams(location.search).get('anim'));
window.addEventListener('keydown',e=>{
 if(e.code!=='Backquote'||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 oldExposures=!oldExposures
});
function settle01(t){
 t=clamp(t,0,1);return t*t*(3-2*t)
}
function soften(a,b,t){
 return lerp(a,b,settle01(t))
}
function emptyStride(){
 return {advance:0,run:0,air:0,sail:0,steel:0,brace:0,visitor:0,bend:0,look:0,
   pitch:0,tug:0,wind:0,drift:0,drag:0,fall:0,kick:0,back:0,shift:0,rev:0,
   pose:0,heading:0,body:0,breathe:0,lift:0,extend:0,gripX:0,gripY:0,yaw:0,
   reach:0,recoil:0}
}
// Damped secondary motion. The heavier cloth follows the shoulders late.
// Use the same dt through hit stop, pause and rebuilds of a save.
function rigStep(p,dt){
 const s=p.stride??=emptyStride();
 if(s.heading===0&&s.lift===0&&s.advance===0)s.heading=p.face;
 const duration=p.attack?.066:abs(p.vx)>180?.145:.118;
 s.heading+=clamp(p.face-s.heading,-2*dt/duration,2*dt/duration);
 const dry=p.ground&&!p.wet&&!p.grip&&!p.climb;
 const v=abs(p.vx),move=dry&&v>30&&!(p.x<=33&&p.vx<0||p.x>=span()-33&&p.vx>0);
 const armed=!peaceful()&&!p.wet&&!p.charging&&!p.fire;
 const braced=armed&&guarding(p),still=p.gait.still%13.5;
 const drift=clamp(p.vx*p.face/390,-1,1);
 const f=(a,b,rate)=>lerp(a,b,1-Math.exp(-rate*dt));
 // A stationary strike has its own measured front step.
 const tapping=p.attack&&v<200&&!held('left')&&!held('right');
 s.advance=f(s.advance,move&&!tapping?1:0,move?24:18);
 if(s.advance>.999)s.advance=1;
 if(s.advance<.001)s.advance=0;
 s.run=f(s.run,move&&!p.strolling?settle01((v-152)/165):0,16);
 if(s.run>.999)s.run=1;
 // Use the shoulders' heading while turning. A change of input alone
 // should not reverse a whole stride while the body still faces forward.
 s.back=f(s.back,p.vx*s.heading< -31?1:0,22);
 s.air=f(s.air,dry||p.wet?0:1,dry?22:12);
 s.sail=f(s.sail,p.reef?1:0,15);
 s.steel=f(s.steel,armed?(p.attack||braced?1:(p.ready||0)):0,p.attack?43:20);
 s.brace=f(s.brace,braced?1:0,braced?47:24);
 s.visitor=f(s.visitor,inWood()&&p.roost?.visit?1:0,10);
 const view=place==='shore'||onRoofs()||inMill()&&p.x>1140||inWood()&&p.x>4480;
 s.look=f(s.look,view&&still>.92&&still<2.6?1:0,5);
 s.bend=f(s.bend,still>6.18&&still<7.6?1:0,6.4);
 s.breathe=f(s.breathe,still>3.6&&still<4.8?1:still>10&&still<11?-1:0,8);
 s.pitch=f(s.pitch,clamp((drift-s.tug)*.74,-.38,.24),23);
 s.tug=f(s.tug,drift,9);
 s.wind=f(s.wind,clamp(v/398,0,1),6);
 s.drift=f(s.drift,s.wind,8);
 s.drag=f(s.drag,s.drift,6.8);
 s.fall=f(s.fall,clamp(p.vy/920,-1,1),9);
 s.kick=f(s.kick,s.fall,8);
 s.rev=f(s.rev,(p.gait.brake||0)>.02?1:0,26);
 if(p.launchAt===T||s.lift===0&&p.vy<0)s.lift=Math.max(1,-p.vy);
 if(dry)s.lift=0;
 if(!dry){
   // vy is continuous through short releases. Retain the launch speed so
   // a reduced jump still goes through its tuck at the apex.
   s.pose=p.vy<0?clamp(1+p.vy/(s.lift||810),0,1):1+clamp(p.vy/(s.lift||810),0,1.22)
 }
 s.recoil=f(s.recoil,p.hurt?1:0,30);
 bladeMotion(p,s,dt);
 followWind(p,s,dt)
}
// Two damped pendulums in room coordinates. A pivot changes the pull
// on the fabric before the trailing ends cross the spine. Older saves
// acquire these fields on their next step.
function followWind(p,s,dt){
 const wind=seaBreeze(p.x),phase=T*5.3+wind;
 const gust=Math.sin(phase)*.048+Math.sin(phase*1.7)*.028;
 const wave=.043*Math.sin(p.walk*3.68*rad+.61)*s.advance;
 const breeze=gust+wave+.22*s.kick;
 const aiming=!p.attack&&!p.wet&&!p.hurt&&(gunRaised(p)||p.aimRest);
 const fired=p.aimRest&&p.shotLine&&abs(p.shotLine[0])>.062;
 const guide=aiming?(fired?Math.sign(p.shotLine[0]):sight.device?sight.hand:p.face):s.heading;
 const hair=guide*(.94+.36*s.drift+breeze)+.06*Math.sin(T*7.5);
 const silk=guide*(.63+.52*s.drag+.16*wind+breeze+.11*s.extend);
 if(s.curls==null){
   s.curls=hair;s.ribbon=silk;s.curlRate=s.ribbonRate=0
 }
 s.curlRate+=((hair-s.curls)*850-43*s.curlRate)*dt;
 s.ribbonRate+=((silk-s.ribbon)*442-28*s.ribbonRate)*dt;
 s.curls=clamp(s.curls+dt*s.curlRate,-1.75,1.75);
 s.ribbon=clamp(s.ribbon+dt*s.ribbonRate,-1.68,1.68)
}
// Travel is a distance clock. Each leg gets one cycle, with the other a
// half-cycle ahead. Solve the contact point first, then roll the ankle about
// it. The sole is 22 units below the ankle, from the heel (-9) to the toe.
function stepLength(p){
 return p.sneak||p.climb?318/3.68:p.strolling||guarding(p)?64:96
}
const stanceTime=run=>lerp(1.14,.57,run);
function footPass(t,length,run,back=0){
 const contact=stanceTime(run),heel=length*contact*lerp(.50,.39,run);
 const q=clamp((t-contact)/(2-contact),0,1);
 // Both ends of the recovery meet the belt speed of the supporting leg.
 // Running recovers the heel early and holds it back while the thigh folds.
 const loop=Math.sin(q*Math.PI)**2;
 const arc=Math.sin(q*Math.PI);
 const sweep=run*arc*lerp(-.459,-.224,q)*Math.sin(q*rad)-.077*run*loop;
 const x=heel-t*length+2*length*settle01(q)+length*sweep;
 const rear=settle01((t-contact+lerp(.31,.18,run))/lerp(.46,.48,run))*(1-settle01((q-.22)/.54));
 const heelStrike=settle01((q-.61)/.29)+(1-settle01(t/.19));
 // Roll off the toe to move forward. A retreat plants the ball first
 // and rolls back onto the heel, with a smaller range under guard.
 const angle=lerp(rear*lerp(.48,1.23,run)-heelStrike*lerp(.215,.15,run),
    .24*heelStrike-.18*rear,back);
 // Only one end of the boot can be on the ground while it rolls.
 const pivot=angle>0?34:-9;
 const ankle=pivot*(1-Math.cos(angle))+22*Math.sin(angle);
 const clearance=pivot*Math.sin(angle)+22*(Math.cos(angle)-1);
 const lift=loop*lerp(12,48,run)*(1.58-1.08*q);
 return [x*(1-2*back)+ankle,clearance+lift,angle,x]
}
function solePose(m,i){
 const t=(m.cycle+i)%2;
 const step=footPass(t,m.len,m.run,m.s.back);
 let [x,up,a]=step;
 const side=i?-1:1;
 const still=side*(21+29*m.s.steel+17*m.lunge+7*m.rest)-(i?10:2);
 x=lerp(still,x,m.advance);
 up*=m.advance;a*=m.advance;
 if(m.s.air>.001){
   // Either leg can lead a jump. The two boots gather underneath the hips
   // before the front heel opens out for contact.
   const lead=side*m.front,half=m.s.lift===0&&m.s.pose>1?2:m.s.pose;
   const peak=Math.sin(Math.min(2,half)*Math.PI/2),drop=settle01(half-1);
   const stretch=peak*(1-.38*m.s.sail);
   const toe=lead<0?.96:.22;
   x=lerp(x,lead*(21+40*stretch)-21*stretch+9*drop,m.s.air);
   up=lerp(up,(lead<0?71:56)*stretch+9*(1-drop),m.s.air);
   a=lerp(a,.11+toe*peak,m.s.air)
 }
 // The legs pivot with the turn, independent of the sword's flourish.
 const yaw=Math.cos(m.turn*Math.PI);
 x*=yaw;
 const v=-22-up;
 // Viewed in profile, the same-side hip travels forward with the leg.
 const reach=9*Math.cos(Math.PI*t)*m.advance*(1-2*m.s.back);
 const attach=m.hx+(side*(4*(1-m.advance)+m.opening*4)+reach)*yaw;
 const [kx,ky]=hinge(attach,m.hy,x,v,69,65,yaw);
 return [attach,m.hy,kx,ky,x,v,a,step[3]]
}
function bodyMass(p,s){
 const k=p.h/282,len=lerp(64,96,s.run)/k;
 const cycle=p.walk*3.68%2,beat=cycle*Math.PI;
 const q=p.attack?clamp(1-p.attack/p.attackTime,0,1):0;
 const rest=s.visitor;
 const armed=s.steel,run=s.run,advance=s.advance;
 const lunge=s.extend,opening=s.reach;
 const impact=T-(p.impactAt??-10);
 const hard=clamp(((p.impactSpeed||0)-225)/660,0,1);
 const pulse=impact>=0&&impact<.285?settle01(impact/.062)*(1-settle01((impact-.062)/.223))*hard:0;
 const land=pulse*(1-.62*advance);
 // Stand over a long support leg. The low point in a walk follows
 // heel contact. In a run the body sinks at mid-stance and rises in flight.
 const step=beat*2;
 const breath=Math.sin(T*2.94)*1.1;
 const slow=-149.25+4.35*Math.cos(step-.24);
 const fast=-143+9.4*Math.cos(step-1.05);
 const carry=armed*(1-.56*advance);
 const deepen=(s.shift+14*armed)*(1-.58*advance);
 const hy=lerp(-153.4,lerp(slow,fast,run),advance)+breath*(1-.84*advance)+
    deepen+13*s.rev+59*rest+land*56+21*s.bend+12*s.recoil+7*s.air;
 const hx=5*s.rev+7*land-8*rest+14*lunge-11*s.recoil;
 const pitch=.006+(.014+.26*run)*advance+.69*s.pitch-.15*s.rev+.54*rest+
   .58*land+.38*s.bend+.112*carry+s.body*(1-.45*advance)-.29*s.recoil+.095*s.air+.008*breath;
 const roll=Math.cos(beat-.22+run*.55)*advance*(1-2*s.back);
 // Walk around the supporting leg on reversals. A linked third touch
 // carries the blade around the back and presents the shoulder again
 // before the tip can score on the chalk.
 const turn=settle01(.5-.5*p.face*s.heading);
 const spin=p.attack&&p.finish&&!p.counter?settle01(q/.466):0;
 const view=turn*Math.PI-spin*rad;
 const weight=armed*(1-.72*advance)*clamp(1-.85*opening,0,1)*(1-Math.sin(turn*Math.PI));
 const yaw=view+.61*weight;
 const sideways=Math.cos(view);
 const side=(-6-7*roll+opening*11-5*armed)*sideways-20*Math.sin(yaw);
 const chest=hy-58*Math.cos(pitch)+3;
 const core=hx+58*Math.sin(pitch)*sideways,sx=core+side,sy=chest-4;
 const neckX=hx+(75*Math.sin(pitch)+1.5)*sideways,neckY=hy-76*Math.cos(pitch)-6;
 const nod=-.066+rest*.14+.26*land+.11*s.bend-.2*s.look+.02*breath+.015*roll-.06*lunge+.18*s.recoil;
 return {s,k,len,q,run,advance,cycle,beat,rest,armed,land,breath,hx,hy,pitch,sx,sy,core,chest,neckX,neckY,nod,
   turn,spin,view,yaw,sideways,front:p.leadLeg||1,lunge,roll,opening}
}

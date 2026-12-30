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
 s.air=f(s.air,dry||p.wet?0:1,dry?31:12);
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
 bladeMotion(p,s,dt)
}
// Monotone Hermite between planted and passing positions. Match the
// velocity at both ends of the airborne return to the travelling floor.
function stepLength(p){
 return p.sneak||p.climb?318/3.68:p.strolling||guarding(p)?64:96
}
function footPass(t,length,run){
 const contact=lerp(1.08,.44,run),travel=length*contact;
 const heel=travel*.53,off=t-contact;
 if(off<=0)return [heel-t*length,0,0];
 const q=off/(2-contact),r=1-q;
 const x=heel-t*length+2*length*q*q*(3-2*q);
 const lift=Math.sin(q*Math.PI)**2*(1.58-q*1.14);
 const rise=lift*lerp(17,79,run);
 const tip=lerp(.49,1.08,run)*Math.sin(q*rad)*(.95-.48*q)+.41*run*lift;
 // Toe pushes off, then the heel reaches towards the next stone.
 const angle=tip*settle01(r*5);
 return [x,Math.max(rise,angle>0?34*Math.sin(angle)+22*(Math.cos(angle)-1):-9*Math.sin(angle)),angle]
}
function solePose(m,i){
 const t=(m.cycle+i)%2;
 const step=footPass(t,m.len,m.run);
 let [x,up,a]=step;
 const side=i?-1:1;
 const still=side*(19+32*m.s.steel+16*m.lunge+7*m.rest)-(i?7:1);
 x=lerp(still,x*(1-2*m.s.back),m.advance);
 up*=m.advance;a*=m.advance;
 if(m.s.air>.001){
   // Either leg can lead a jump. The two boots gather underneath the hips
   // before the front heel opens out for contact.
   const lead=side*m.front,half=m.s.pose;
   const peak=Math.sin(Math.min(2,half)*Math.PI/2),drop=settle01(half-1);
   const stretch=peak*(1-.38*m.s.sail);
   const toe=lead<0?.96:.22;
   x=lerp(x,lead*(18+39*stretch)-38*stretch+10*drop,m.s.air);
   up=lerp(up,(lead<0?66:42)*stretch+9*(1-drop),m.s.air);
   a=lerp(a,.11+toe*peak,m.s.air)
 }
 // The legs pivot with the turn, independent of the sword's flourish.
 const yaw=Math.cos(m.turn*Math.PI);
 x*=yaw;
 const v=-22-up;
 const attach=m.hx+side*(6+m.opening*5);
 const [kx,ky]=hinge(attach,m.hy,x,v,69,65,yaw);
 return [attach,m.hy,kx,ky,x,v,a]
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
 const bob=-Math.cos(beat*2-(run*.84))*lerp(5.4,9,run);
 const breath=Math.sin(T*2.94)*1.5;
 let hy=-148+breath+armed*11+advance*(10-7*run-bob)+s.rev*13+
    rest*54+land*55+26*s.bend+s.shift+13*s.recoil;
 // Constrain hip height only when a leg is reaching the limit of its
 // natural extension. The stride itself sets the planted shoe position.
 if(advance>.001)for(let i=0;i<2;i++){
   const [x,l]=footPass((cycle+i)%2,len,run);
   const low=-22-l-Math.sqrt(Math.max(5300,138*138-(x-(i?-6:6))**2));
   hy=lerp(hy,Math.max(hy,low),advance)
 }
 const hx=6*s.rev+7*land-8*rest+16*lunge-11*s.recoil;
 const pitch=.015+(.038+.387*run)*advance+s.pitch-.22*s.rev+.55*rest+
   .62*land+.43*s.bend+.133*armed+s.body-.31*s.recoil+.1*s.air+.012*breath;
 const roll=Math.sin(beat+.22)*advance;
 // Walk around the supporting leg on reversals. A linked third touch
 // carries the blade around the back and presents the shoulder again
 // before the tip can score on the chalk.
 const turn=settle01(.5-.5*p.face*s.heading);
 const spin=p.attack&&p.finish&&!p.counter?settle01(q/.466):0;
 const view=turn*Math.PI-spin*rad;
 const weight=armed*(1-.72*advance)*clamp(1-.85*opening,0,1)*(1-Math.sin(turn*Math.PI));
 const yaw=view+.61*weight;
 const sideways=Math.cos(view);
 const side=(-(13+3*roll)+opening*15)*sideways-21*Math.sin(yaw);
 const chest=hy-58*Math.cos(pitch)+3;
 const core=hx+58*Math.sin(pitch)*sideways,sx=core+side,sy=chest-4;
 const neckX=hx+(75*Math.sin(pitch)+6)*sideways,neckY=hy-75*Math.cos(pitch)-6;
 const nod=rest*.14+.26*land+.11*s.bend-.2*s.look+.02*breath+.025*roll-.09*lunge+.18*s.recoil;
 return {s,k,len,q,run,advance,cycle,beat,rest,armed,land,breath,hx,hy,pitch,sx,sy,core,chest,neckX,neckY,nod,
   turn,spin,view,yaw,sideways,front:p.leadLeg||1,lunge,roll,opening}
}

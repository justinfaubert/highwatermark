// Roque's shell travels on a short keeper. Record the belt in the
// painter's own frame, including the roll of a dive. Consume this pin
// once, after the live figure. Neither ghosts nor the mirror own a lens.
let glassPin=null;
function pinGlass(x,y,unit=1,u=x,v=y,lift=0){
 glassPin={frame:g.getTransform(),x,y,unit,u:lift?u:x,v:lift?v:y,lift}
}
function glassGesture(p){
 if(!onChoir()||p.living||!(p.wet||p.ground)||p.attack||p.charging||p.fire||p.hurt||p.dash)return;
 const ping=choirBook().ping,age=ping&&T-ping.at;
 if(!ping||age<0||age>=1.4)return;
 // Close on the eyelet before the cord pays out. The elbow finishes
 // returning to the ordinary swimming stroke after the lens is home.
 return {
   reach:settle01(age/.19)*settle01((1.4-age)/.21),
   lift:settle01((age-.19)/.33)*settle01((1.17-age)/.39)
 }
}
// The pearl swimmer is drawn in a 680-unit horizontal plate. Build a
// temporary near-arm pose, leaving the recovery, legs and far arm live.
function pearlGlassGrip(p,s){
 const gesture=!s.grip&&!s.hand&&glassGesture(p);
 if(!gesture)return;
 const {reach,lift}=gesture,limbs=s.limbs,pitch=limbs[5];
 const x=-199+271*lift,y=14+118*lift+57*Math.sin(Math.PI*lift);
 const [ex,ey]=hinge(0,0,x,y,135,99,-1);
 const turn=(j,a)=>{
   const d=a-limbs[j];
   return limbs[j]+Math.atan2(Math.sin(d),Math.cos(d))*reach
 };
 const grip=[turn(0,Math.atan2(ey,ex)),turn(1,Math.atan2(y-ey,x-ex)),
   turn(2,.31+.42*lift),lerp(limbs[6],1,reach),lerp(limbs[7],1,reach)];
 const u=187+x+29*Math.cos(grip[2]),v=-47+y+29*Math.sin(grip[2]);
 return {grip,lift,u:u*Math.cos(pitch)-v*Math.sin(pitch),v:v*Math.cos(pitch)+u*Math.sin(pitch)}
}
function pinPearlGlass(held){
 const unit=146/680;
 pinGlass(49*unit,-16*unit,1,(47+(held?.u||0))*unit,(8+(held?.v||0))*unit,held?.lift)
}
// On a spire the runner's last step continues below the sounding hand.
// Work relative to the hip in the same frame as the pearl sleeve.
function takeGlass(arm,gesture,x,y,rig,pitch){
 const {reach,lift}=gesture;
 const a=rig.near[0]-pitch,b=rig.near[1]-pitch;
 const u=lerp(x-69*Math.sin(a)-74*Math.sin(b),8+74*lift,reach);
 const v=lerp(y+69*Math.cos(a)+74*Math.cos(b),-18-41*lift,reach);
 const [ex,ey]=hinge(x,y,u,v,69,74,-1);
 const w=lerp(rig.near[2]-pitch,.23-.52*lift,reach);
 arm(x,y,ex,ey,u,v,w,.7,false,reach);
 const px=u+12*Math.cos(w),py=v+12*Math.sin(w);
 gesture.palm=[(rig.x+px*Math.cos(pitch)-py*Math.sin(pitch))/3.25,
   (rig.y+px*Math.sin(pitch)+py*Math.cos(pitch))/3.25]
}
// Silvio and the interchangeable suits use the dressing-glass skeleton.
// Keep the other hand free to complete the stroke throughout the ping.
function pinFittedGlass(p,m,hand){
 const gesture=glassGesture(p);
 const hx=m.hx+7*m.sideways,hy=m.hy-5;
 if(!gesture){pinGlass(hx,hy,1/m.k);return}
 const {reach,lift}=gesture;
 const x=hx+lift*(m.swim?70:50)*m.sideways,y=hy-6+lift*(m.swim?37:-43)+19*Math.sin(Math.PI*lift);
 const [ex,ey]=hinge(hand[0],hand[1],x,y,44,44,-m.sideways);
 hand[2]=lerp(hand[2],ex,reach);hand[3]=lerp(hand[3],ey,reach);
 hand[4]=lerp(hand[4],x,reach);hand[5]=lerp(hand[5],y,reach);
 pinGlass(hx,hy,1/m.k,x,y+6,lift);
 return reach>.66
}
function carryGlass(p){
 const pin=glassPin;glassPin=null;
 if(!worn('tideglass'))return;
 if(place==='supper'&&(arc.journey.home.seated||arc.journey.home.seat))return;
 g.save();
 let lift=0,dx=0,dy=0;
 if(pin){
   const {frame,x,y,unit,u,v}=pin;
   g.setTransform(frame);g.translate(x,y);g.scale(unit,unit);
   lift=pin.lift;dx=(u-x)/unit;dy=(v-y)/unit
 }else{
   // The short authored actions have no free hand. Keep the clasp
   // tucked beneath the fold during a roll or when climbing over a lip.
   if(p.grip||p.climb||p.vine||p.tuck||p.dash||p.sneak||p.wall||p.bind||p.airDodge||
     peanutMoment()||place==='lido'&&lidoTurn(arc.journey.home)){g.restore();return}
   const seat=place==='supper'&&houseFigure.figure(arc.journey.home);
   g.translate(p.x+(seat?seat.x:5*p.face),p.y+(seat?seat.y-4:-p.h*(p.wet?.5:.565)));
   g.scale(p.face,1)
 }
 // Only the slack floats. The taut portion is tied to the actual palm.
 if(lift>.015){
   const sag=(1-lift)*9+1.4*Math.sin(T*7);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(dx*.37,dy*.55+sag,dx,dy);
   g.strokeStyle='#281532';g.lineWidth=1.8;g.stroke();
   g.strokeStyle='#f8c25e';g.lineWidth=.8;g.stroke()
 }
 g.translate(dx,dy);
 const swing=.11*Math.sin(T*4.1)+clamp(p.vx*p.face*.00055,-.34,.34);
 g.rotate(swing*(1-lift));
 g.scale(1+.15*lift,1+.15*lift);
 // Use the same close painting in both rooms where V can zoom in.
 if(art.bench&&nearView.available()){
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   proofShell(0,0,12);g.restore();return
 }
 rivet(0,0,2.15,'#30162b');rivet(0,0,1.5,'#ffcb4f');rivet(0,0,.73,'#51253a');
 g.translate(0,6.1);
 const pulse=.5+.5*Math.cos(T*5.1);
 if(lift)shine(0,0,21*lift,'#2efaff83');
 pearlFill('M0 -4Q6 -4 5 1L3 5L0 6L-4 4L-5 0Q-5 -4 0 -4Z','#c3681f','#271331',2.4);
 for(let i=-2;i<=2;i++)line(i*1.34,1,i*1.76,4-.27*i*i,'#ffda6b',1);
 rivet(0,-.3,4.15,'#ffe586');rivet(0,-.3,3.46,'#441d33');
 rivet(0,-.3,2.92,'#073c93');rivet(.6,.4,2.12,'#08b5e4');
 rivet(-.7,-1.4,1.01,'#deffff');
 if(lift>.1||pulse>.977)star(-1,-1.65,1.4+2.8*lift,'#efffff');
 g.restore()
}

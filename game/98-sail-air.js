// Birdy's offcut. The two pennants, the sound above the eaves and the
// canvas all sample the same air. The old controls still work anywhere:
// kick a second time, hold Up through the crest, let go to fall.
fieldNotes.windHem=['Under the rain wheel',
 'Birdy left a long end on the last stitch. I could feel it tickling my ear all the way across the roofs.',
 'I’ve walked that street in the rain. From up here I could see exactly whose gutter leaks.'];
const sailAir=(()=>{
 const {abs,max,min,exp,cos,PI}=Math;
 function valid(s){
   const unit=t=>Number.isFinite(t)&&t>=0&&t<=1;
   return s==null||typeof s==='object'&&unit(s.open)&&unit(s.bank)&&unit(s.beat)&&
     unit(s.tack)&&unit(s.spill)&&[1,-1].includes(s.face)&&typeof s.high==='boolean'
 }
 // Dominant actions interrupt the cloth immediately. Do not let it
 // veto a cut, catch, kick, shot, dive or handoff to the water.
 function free(p){
   return p.air&&!p.wet&&!p.ground&&!p.wall&&!p.vine&&!p.grip&&!p.climb&&!p.washBack&&
     !p.attack&&!p.hurt&&!p.toll&&!p.dash&&!p.fire&&!p.charging&&!p.bind&&!p.bootDive&&
     !guarding(p)&&!poseAim(p)
 }
 function fold(p){
   p.reef=false;
   if(p.offcut)p.offcut=null
 }
 // Steer into a headwind to brake. Relax the stick to drift with the
 // wind. Brisk input still turns on a short awning in sheltered streets.
 function steer(p,hor,ver,dt,target){
   if(!p.reef||ver>=0||p.vy<0||!free(p))return false;
   const tail=onRoofs()?roofWindward(p.x,p.y):0;
   target-=tail*(hor<0?1:hor>0?.35:.53);
   const excess=hor*p.vx>abs(target)+45;
   p.vx=lerp(p.vx,target,1-exp(-dt*(excess?2.2:hor?23:17)));
   return true
 }
 function step(p,hor,ver,dt){
   if(!arc.journey?.reef||!free(p)){fold(p);return}
   const caught=ver<0&&p.vy>0;
   if(!caught&&!p.offcut){p.reef=false;return}
   const s=p.offcut??={open:0,beat:0,tack:0,face:p.face,bank:0,high:false,spill:0};
   if(caught){
     // Load rises under a westbound run. Stalling costs altitude. The
     // lee of the wheel sheds the lift even before the feet find tiles.
     const wind=onRoofs()?roofWindward(p.x,p.y)/212:0;
     const drive=settle01((-p.vx-204)/294);
     const sink=176-36*wind*drive;
     // Meet a hard fall with yielding cloth. Spend some of the arrested
     // fall on speed along the hem, only for a deliberate, aligned trim.
     const brake=clamp(p.vy-sink,0,dt*(4420+2*p.vy));
     const dive=settle01((p.vy-350)/505);
     if(hor&&p.vx*hor>85&&abs(p.vx)<719)
       p.vx=hor*min(719,abs(p.vx)+.42*dive*brake);
     p.vy-=brake;
     if(!p.reef&&s.open<.1){
       s.high=onRoofs()&&p.x>=916&&p.y<366;
       SFX.play('wetCuff',{strength:.42+.27*wind+.22*dive,side:-.2*p.face})
     }
     // When turning, carry the old facing into the lean for a few ticks
     // while the controls already have authority over the new heading.
     s.tack=clamp(s.tack+dt*(s.face!==p.face?15:-18),0,1);
     if(s.tack>=1)s.face=p.face;
     const bank=max(dive,wind*drive,settle01((abs(p.vx)-415)/245));
     s.bank=lerp(s.bank,bank,1-exp(-dt*(bank>s.bank?18:8)));
     s.beat=(s.beat+dt*(1.19+.44*wind+.33*dive))%1;
     s.open=min(1,s.open+dt*(5.5+2.2*dive));
     s.spill=max(0,s.spill-dt*8)
   }else if(s.open===1&&p.vy>0){
     // Letting go in open air spills the cloth behind her. Re-catching
     // halfway through carries the same cloth back overhead.
     s.spill=min(1,s.spill+dt*6.75);
     if(s.spill===1)p.offcut=null
   }else{
     s.open=max(0,s.open-dt*7.5);
     if(!s.open)p.offcut=null
   }
   p.reef=caught
 }
 function land(p,y,hor){
   if(p.reef&&onRoofs()&&p.offcut?.high&&y===393&&p.x<300)recordNote('windHem');
   if(p.reef&&p.vx*hor>430)p.inFlightUntil=T+.16;
   fold(p)
 }
 const facing=p=>p.offcut?.face??p.face;
 // One value per complete painted key. Distance to the incoming floor
 // drives the forearm gather without snapping the actor to that floor.
 function exposure(p){
   const s=p.offcut;
   if(!s||!free(p))return null;
   let open=s.open;
   if(p.vy>0){
     for(const [l,r,y] of rooms[place].platforms){
       const t=(y-p.y)/p.vy;
       if(t<0||t>.132||p.x+t*p.vx<l-12||p.x+t*p.vx>r+12)continue;
       open=min(open,t/.132)
     }
   }
   // Full lift is the billowed cloth at keys 3-5. The two trailing
   // keys belong to the plunge. A tack brings the knee back up.
   const lean=3.65+1.02*settle01(s.bank)-.66*cos(s.beat*2*PI);
   const hold=soften(lean,2.08,s.tack);
   const pose=soften(hold,7,s.spill);
   // Give the unfolding keys their own time even in a full gale.
   if(open<.57)return 3*settle01(open/.57);
   return soften(3,pose,(open-.57)/.43)
 }
 return {steer,step,land,fold,valid,facing,exposure}
})();

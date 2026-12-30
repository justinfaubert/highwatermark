// Commit the feet and the blade together. Remember a single new press
// through impact, including a tapped direction released during hit stop.
function tappedAxis(plus,minus){
 let direction=0;
 for(const key of press){
   if(key===plus)direction=1;
   if(key===minus)direction=-1
 }
 return direction
}
function queueCut(p,hor,ver){
 const planted=p.ground&&!p.wet&&!inSchool();
 const brace=held('brace');
 const defend=planted&&(brace&&!p.wasBrace&&(p.attack||p.queue)||hit('dash'));
 p.wasBrace=brace;
 if(defend){
   p.queue=0;p.cutEdge=sight.cut=null
 }else if(hit('attack')){
   // A press and release can both land inside a hit freeze.
   if(planted){
     // A backstep behind a raised blade keeps the opponent in front.
     // A fresh direction or pointer can still explicitly reverse the cut.
     if(guarding(p)&&!any('right','left'))hor=p.guardFace;
     hor ||= tappedAxis('right','left');
     ver ||= tappedAxis('down','up')
   }
   // A second press during the backswing survives until an earned link.
   // Whiffs still have to finish, and a guard or dash can revoke it.
   p.queue=planted?(p.attack&&p.combo<3?.28:.218):airField(p)&&p.attack?.261:.142;
   p.cutEdge=sight.cut||(sight.stick||pointerHeld('attack'))&&pointerCut(p)||[planted?hor:0,ver];
   sight.cut=null
 }
 if(!planted||!p.attack||p.hurt||p.toll||p.strain===3||!brace||p.queue)return;
 // A new tap can cut from guard. Otherwise let a held guard take
 // the recovery, a little sooner if the leading edge found flesh.
 const recover=p.contact&&p.combo!==3;
 if(1-p.attack/p.attackTime>=(recover?.63:.79)){
   // Keep the same earliest follow-up whether or not we passed
   // through guard. Raising the blade must never speed up a chain.
   if(recover)p.lag=Math.min(p.lag,Math.max(0,p.attack-p.attackTime*.24));
   p.attack=0
 }
}
function playCut(p,hor,ver,sil){
 if(p.bootDive||p.fire>=.122||p.dash>=.035||p.hurt||p.toll)return;
 if(!p.queue&&(!held('attack')||guarding(p)))return;
 const planted=p.ground&&!p.wet&&!inSchool();
 // Only a confirmed, deliberate contact can skip the final quarter
 // of the recovery. A held button still plays the full ordinary swing.
 const carry=airborneBlade(p);
 if(p.lag&&!((carry||planted)&&p.queue&&p.attack&&p.contact&&p.combo<3&&p.attack<=p.attackTime*(carry?.32:.24)))return;
 if(hor)p.face=hor;
 beginCut(p,ver);
 if(planted)p.flightCut=null;else takeFlightCut(p);
 p.linked=p.links>1;
 p.turnCut=p.combo>1&&p.cutFace===-p.face;
 p.cutFace=p.face;p.contact=false;
 p.dash=p.queue=p.fire=0;
 p.lag=p.attackTime+(p.combo===3?.046:0)-(sil?.013:0);
 beep(p.combo===3?'thrust':p.combo===2?'upswing':'slash')
}
// Smooth weight transfer through the opening half of the stroke. Feed
// it into regular acceleration and collision, never teleport on contact.
function saberStride(p,target){
 if(inSchool()||target*p.face<0)return target;
 const t=1-p.attack/p.attackTime;
 // Preserve the distance covered by a neutral step, whatever its tempo.
 const peak=(p.finish?83:p.combo===3?33:p.combo===2?41:27.5)/p.attackTime;
 const step=(p.intent||p.combo===3)&&t<.54?peak*Math.sin(Math.PI*t/.54):0;
 let speed=Math.max(step,abs(target)*(.68+.32*t));
 if(!speed)return 0;
 // Set the leading foot short of another torso. Pulling back, jumping
 // and dashing are always free, even against a wall or several foes.
 for(const e of list){
   const gap=(e.x-p.x)*p.face;
   if(!e.dead&&gap>0&&abs(e.y-p.y+p.h*.5)<90)speed=Math.min(speed,Math.max(0,gap-79)*22)
 }
 if(!target){
   // A neutral cut may step forward, but cannot walk off a platform.
   let edge=0;
   for(const [a,b,y]of rooms[place].platforms){
     if(abs(y-p.y)<2&&p.x>=a-12&&p.x<=b+12)edge=Math.max(edge,p.face===1?b-p.x:p.x-a)
   }
   speed=Math.min(speed,edge*18)
 }
 return p.face*speed
}
function saberReady(p,dt){
 if(p.wet||peaceful()||p.fire||p.toll||p.charging){
   p.ready=p.readyHold=0;return
 }
 const grip=weaponMode(),duel=inFulling()&&list[0]?.duel;
 if(duel||p.attack||guarding(p)||p.dash&&!p.bootDive&&!p.airDodge&&!inWood()&&grip!=='gun'||grip==='blade'&&abs(p.vx)>36)
   p.readyHold=1.3;
 else p.readyHold=Math.max(0,(p.readyHold||0)-dt);
 p.ready=Math.min(1,(p.ready||0)+dt*10,p.readyHold/.22)
}

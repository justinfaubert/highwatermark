// The empty slot is the original paired grip. Learning one hand never
// takes a direct keyboard command away from the other.
// The mill lends a wrapped blade. Keep the traveller’s own grip for later.
function weaponMode(){return inFulling()?'blade':flags?.weapon||'pair'}
function takeWeapon(id){
 if(inFulling()||id===weaponMode())return;
 // Don't let the release of a held button fire the newly equipped weapon.
 // Leave the current swing, shot recovery and cooldowns alone.
 if(sight.cut||pointerHeld('attack')||pads.has('attack'))press.delete('attack');
 if(sight.squeeze||pointerHeld('shoot')||pads.has('shoot'))press.delete('shoot');
 sight.locked=sight.triggers;
 cancelTrigger();
 if(id==='pair')delete flags.weapon;
 else flags.weapon=id;
 hero.queue=hero.ready=0;hero.readyHold=id==='blade'?1.3:0;hero.cutEdge=null;
 if(hero.guard)hero.guard=0;
 if(mode==='wardrobe')fitting.gleam=clock;
 else note(id==='pair'?'Paired grip':id==='blade'?'Silver saber':'Tide pistol',1);
 beep('next');infoUpdate()
}
function weaponKeys(){
 if(hit('drawBlade'))takeWeapon('blade');
 else if(hit('drawGun'))takeWeapon('gun');
 else if(hit('drawPair'))takeWeapon('pair');
 else if(hit('swap'))takeWeapon(({pair:'blade',blade:'gun',gun:'pair'})[weaponMode()])
}
// Dry footing and a free hand. A block buys time. Only an actual cut
// into the correct line opens an opponent or sends a shot back.
function freeToBrace(p){
 return p.ground&&!p.wet&&!p.hurt&&!p.toll&&!p.dash&&!p.attack&&!p.fire&&!p.charging&&
        !p.bind&&!p.climb&&!p.grip&&!p.sneak&&!inSchool()&&!peaceful()
}
function guarding(p){return p.guard>0&&freeToBrace(p)}
function bladeSet(p){return Math.round((p.guard||0)/STEP)>=6}
function prepareGuard(p,dt){
 const want=held('brace')&&freeToBrace(p);
 if(p.strain>0){
   // Rest the arm to regain each notch. Forcing a break takes longer,
   // even if the player tries swapping weapons or rolling away.
   if(!want||p.strain===3)p.relax=Math.max(0,p.relax-dt*(!want&&worn('cuff')?1.25:1));
   if(!want&&!p.relax){p.strain--;p.relax=.34}
 }
 if(!want||p.strain===3){
   if(p.guard)p.guard=0;
   return
 }
 const line=pointerHeld('brace')||sight.stick?aimVector(p):null;
 const face=line&&abs(line[0])>.17?Math.sign(line[0]):p.guard?p.guardFace:p.face;
 // Backstep facing the threat. Turning the blade through a half circle
 // calls for another short raise, even with the button still down.
 p.guard=Math.min(.5,(p.guardFace===face?p.guard||0:0)+dt);
 p.face=p.guardFace=face;
 p.aimRest=0
}
function stopWithBlade(p,source){
 if(!source||!guarding(p)||!bladeSet(p))return false;
 const shot=source.type!=='keeper'&&!!source.kind;
 // Keep the incoming line through a keeper's change of stance.
 const hit=source.captain?2:1;
 const line=shot?Math.sign(Math.round(clamp((source.y-p.y+76)/32,-1,1))):lineOf(source);
 if(shot){
   if(!canTurn(source)||source.vx*p.face>=-1||(source.x-p.x)*p.face< -3)return false
 }else if(source.type==='keeper'){
   if((source.x-p.x)*p.face<=0)return false;
   keeperBlocked(source,p)
 }else{
   if(!['warden','salt','ray','moth','pike','kite'].includes(source.type)||(source.x-p.x)*p.face<=0)return false;
   // Stop the rush at contact, avoiding a second hit on the next tick.
   source.vx=source.vy=source.angle=0;
   source.swing=source.struck=true;
   if(fencer(source))source.checkedAt=T;
   if(source.type==='kite')foldKite(source);
   else setPhase(source,source.type==='salt'?'recover':'rest',.37)
 }
 p.strain=Math.min(3,(p.strain||0)+hit);
 const broken=p.strain===3;
 p.relax=broken?.96:.54;
 p.blockedAt=T;
 p.blockLine=line;
 p.vx=-p.face*(broken?610:hit===2?426:282);
 const [x,y]=catchPoint(p);
 for(let i=0;i<10;i++)fx(x,y,rnd(-130,260)*p.face,rnd(-314,134),rnd(.1,.26),'spark',i%3?cream:gold,rnd(2,4));
 ring(x,y,broken?59:31,broken?red:gold,.145);
 freeze=Math.max(freeze,broken?.068:.036);shake=Math.max(shake,broken?4:2);
 if(broken||source.type!=='keeper')beep(broken?'lock':'ricochet');
 if(broken){float(p.x,p.y-p.h-15,'Guard broken',red);p.guard=0}
 return true
}
function catchPoint(p){
 const high=p.blockLine<0,low=p.blockLine>0;
 return [p.x+p.guardFace*p.h*(high?.365:.385),p.y-p.h*(high?.885:low?.397:.59)]
}
// The other sword has already begun its recovery pose when the two
// blades meet. Preserve the path from contact down to its lowered tip.
function glancingSteel(p){
 const age=T-p.blockedAt;
 if(!(age>=0&&age<.138)||!guarding(p))return;
 const [x,y]=catchPoint(p),q=1-age/.138,d=p.guardFace;
 const foe=list.find(e=>e.checkedAt===p.blockedAt&&!e.dead);
 g.save();g.globalAlpha=q;
 if(foe){
   const u=foe.x+foe.face*(foe.type==='salt'?66:74),v=foe.y+43;
   let a=x,b=y;
   for(let i=1;i<=13;i++){
     const t=i/13;
     const m=lerp(x,u,t)-d*14*Math.sin(t*Math.PI),n=lerp(y,v,t);
     g.globalAlpha=q*(1-t*.87);
     line(a,b,m,n,'#f1933f',7-5*t);line(a,b,m,n,cream,3-2*t);
     a=m;b=n
   }
 }
 g.globalAlpha=q;
 shine(x,y,29*q,'#ffb532cf');star(x,y,18*q,cream);
 g.restore()
}
// Three brass rivets by the leading hand. When spent they darken in
// sequence. Keep them visible during recovery so the player can time it.
function guardArt(p){
 if((!p.strain&&!guarding(p))||p.wet||peaceful()||inSchool())return;
 glancingSteel(p);
 const f=p.face,x=Math.round(p.x+f*44),y=Math.round(p.y-p.h*.39);
 for(let j=0;j<3;j++){
   const u=x+f*j*11,v=y-j*2,full=j<3-(p.strain||0);
   g.fillStyle=ink;g.fillRect(u-5,v-3,11,7);g.fillRect(u-3,v-5,7,11);
   g.fillStyle=full?(!bladeSet(p)?dim:gold):p.strain===3?red:'#604256';
   g.fillRect(u-3,v-1,7,3);g.fillRect(u-1,v-3,3,7);
   if(full){g.fillStyle=cream;g.fillRect(u-1,v-2,2,3)}
 }
}

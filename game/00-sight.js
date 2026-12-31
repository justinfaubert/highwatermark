// Sight direction lives independently of facing. The mouse is in canvas space
// so a stationary cursor stays on the target as either camera axis scrolls.
const sight={device:'',x:0,y:0,ux:1,uy:0,hand:1,buttons:0,stick:false,until:0,
             squeeze:null,release:null,triggers:0,locked:0,left:[0,0],dpad:false,overMenu:false,hit:0};
// Prompts, aim and the analogue walk follow the device the player is
// deliberately using. A Steam trackpad or gyro, or the browser itself, can
// nudge the pointer, and a Steam layout can send keys, while the pad is in
// the hands. Neither may flip the labels or the aim back and forth.
let padAt=-1e9,pointerAt=-1e9;
const sweep=[],inputClock=()=>performance.now();
function padRecent(ms=1200){return inputClock()-padAt<ms}
function pointerSweep(e){
 const t=inputClock(),d=Math.abs(e.movementX||0)+Math.abs(e.movementY||0);
 if(!d)return false;
 sweep.push([t,d]);while(sweep.length&&t-sweep[0][0]>250)sweep.shift();
 // While a pad is in use, only a real sweep hands the aim to the mouse.
 if(!padRecent(8000)||sweep.reduce((s,v)=>s+v[1],0)>48){pointerAt=t;return true}
 return false
}
function pointerLive(){return inputClock()-pointerAt<2500||!padRecent(8000)}
// The practice floor always leaves a mouse button for the saber.
function mouseGrip(){return inSchool()&&weaponMode()==='gun'?'pair':weaponMode()}
function pointerHeld(k){
 if(!sight.buttons)return false;
 const id=mouseGrip();
 const mask=k==='shoot'&&id!=='blade'?1:k==='attack'?(id==='blade'?1:id==='pair'?2:0):
   k==='brace'&&id==='blade'||k==='aim'&&id==='gun'?2:0;
 return !!(sight.buttons&mask)
}
function stowSight(){
 sight.device='';sight.stick=false;sight.until=0;sight.hit=0;
 c.style.cursor='default'
}
function cancelTrigger(){
 sight.buttons=0;sight.cut=sight.squeeze=sight.release=null;
 if(hero){
   hero.charging=hero.heavy=hero.firePending=false;
   hero.hold=hero.load=hero.aimRest=0
 }
}
function resetSight(){
 sight.locked=sight.triggers;cancelTrigger();stowSight();sight.left=[0,0];sight.dpad=false
}
function mouseSight(e){
 const [x,y]=pointer(e);
 sight.x=x+uiOrigin();sight.y=y;sight.device='mouse';sight.until=T+1.05;
 sight.overMenu=!sight.buttons&&choiceRects.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
 // A Steam layout can send a pointer and a left stick simultaneously.
 // Keep walking speed and the pad labels while tracking with the thumb.
 if(wasTouch||controller&&!pads.size&&!sight.left[0]&&!sight.left[1]&&pointerLive()){
   controller=false;wasTouch=false;infoUpdate()
 }
 c.style.cursor=sight.overMenu?'pointer':'none'
}
function mouseButtons(next){
 // A hotkey and click can land between the same two physics ticks.
 // Resolve the selected hand before interpreting this new press.
 if(!sight.buttons&&next&&any('drawBlade','drawGun','drawPair'))weaponKeys();
 const down=next&~sight.buttons,id=mouseGrip();
 if((down&1)&&id!=='blade'){
   // Capture intent on the edge. A click can be shorter than one
   // simulation tick, including the second button of a chord.
   sight.squeeze=id==='gun'&&!(next&2)?'hip':aimVector(hero);
   sight.release=null;press.add('shoot')
 }
 if((sight.buttons&1)&&!(next&1)&&id!=='blade')sight.release=aimVector(hero);
 if(id==='pair'&&(down&2)||id==='blade'&&(down&1)){
   sight.cut=pointerCut(hero);
   press.add('attack')
 }
 sight.buttons=next
}
// A mouse chord only emits a pointerdown for the first button. Track the
// remaining edges on pointermove so parrying during a charge works too.
c.oncontextmenu=e=>e.preventDefault();
c.addEventListener('pointerup',e=>{
 if(e.pointerType!=='mouse'||!sight.buttons)return;
 if(mode==='play')mouseSight(e);
 mouseButtons(0);
 if(sight.x<0||sight.x>frameWidth()||sight.y<0||sight.y>H)stowSight()
});
c.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse'&&sight.device==='mouse'&&!sight.buttons)stowSight()
});
for(const name of ['pointercancel','lostpointercapture'])c.addEventListener(name,e=>{
 if(e.pointerType==='mouse'&&sight.buttons)cancelTrigger()
});
function controllerInput(){
 padAt=inputClock();
 // Movement and RT preserve a recent trackpad aim. The second stick
 // still takes over immediately and a parked pointer expires normally.
 if(sight.device==='mouse'&&!sight.buttons&&T>=sight.until)stowSight();
 if(!controller){controller=true;wasTouch=false;infoUpdate()}
}
// Rescale the actual length instead of clamping each axis. Fine corrections
// stay possible on the diagonal without disturbing full-speed kicks.
function padSticks(p){
 const [x=0,y=0,u=0,v=0]=p.axes;
 const r=dist(x,y),a=dist(u,v);
 const t=clamp((r-.14)/.84,0,1),speed=t*(.72+.28*t);
 sight.left=t?[x*speed/r,y*speed/r]:[0,0];
 sight.dpad=p.buttons.slice(12,16).some(b=>b?.pressed);
 if(t&&!controller&&!sight.buttons)controllerInput();
 if(mode!=='play'||sight.buttons)return;
 // Separate engagement and release radii prevent center jitter and spring
 // snapback. Keep the last line briefly when the thumb comes off to fire.
 sight.stick=a>(sight.stick?.18:.26);
 if(sight.stick){
   controllerInput();
   sight.device='pad';sight.ux=u/a;sight.uy=v/a;sight.until=T+.22
 }else if(sight.device==='pad'&&T>sight.until&&!hero?.charging&&!hero?.load&&!hero?.fire)stowSight()
}
function swimInput(hor,ver){
 if(!sight.dpad&&(sight.left[0]||sight.left[1])&&!['left','right','up','down'].some(k=>keys.has(k)||[...taps.values()].includes(k)))return sight.left;
 const d=Math.max(1,dist(hor,ver));return [hor/d,ver/d]
}
function hipStance(p){return p.hip&&p.fire&&(!held('aim')||p.fire>.132)}
const sightZoom=()=>inWood()?forestZoom():1;
const sightLeft=()=>inWood()?forestLeft():leftEdge();
const sightRight=()=>sightLeft()+frameWidth()/sightZoom();
const sightTop=()=>inWood()?forestTop():scrollYpx;
function sightOrigin(p,hip=hipStance(p)){return [p.x,p.y-p.h*(p.wet?.5:hip?.59:.77)]}
function aimVector(p){
 if(!p||mode!=='play')return null;
 if(!sight.device)return pads.has('aim')?[p.face,0]:null;
 if(sight.device==='mouse'){
   // A parked cursor must not steal a later keyboard shot, cut or throw.
   // Mouse presses refresh this lease even at the same screen position.
   if(!sight.buttons&&!(p.charging&&p.line)&&(sight.overMenu||T>=sight.until))return null;
   // A queued precision shot always leaves the raised arm, even if
   // the hip-shot recovery is still playing on the press.
   const [ox,oy]=sightOrigin(p,false),x=sight.x/sightZoom()+sightLeft()-ox,y=sight.y/sightZoom()+sightTop()-oy,r=dist(x,y);
   // A tiny neutral spot over the pivot prevents chatter during crossovers.
   if(r>4){sight.ux=x/r;sight.uy=y/r}
 }
 return [sight.ux,sight.uy]
}
function barrel(p,aim){
 const [x,y]=sightOrigin(p),reach=p.h*(p.wet?.74:.60);
 return [x+aim[0]*reach,y+aim[1]*reach]
}
// The cursor can point at a sword line or a coin toss without drawing a gun.
// Only the trigger or deliberate deflection of the second stick raises it.
function gunRaised(p){
 if(p.grip||p.vine||inSchool()||guarding(p)||p.wet&&onChoir())return false;
 return p.fire>0||p.charging||held('aim')||sight.device==='pad'&&sight.stick&&weaponMode()==='pair'
}
function poseAim(p){
 if(p.grip||peaceful()||guarding(p))return null;
 if(hipStance(p))return p.shotLine;
 // The blade can also be lined up with the stick. Avoid flashing the
 // carbine between the last cut and the next buffered strike.
 if((p.lag||p.queue)&&!p.fire&&!p.charging)return null;
 if(p.aimRest&&p.fire>.194)return p.shotLine;
 if(p.fire&&!p.aimRest)return null;
 if(gunRaised(p))return aimVector(p)||(p.aimRest?p.shotLine:null);
 // Recover along the fired line. Return control of the torso to the swim,
 // wall or jump animation immediately, even with a mouse still moving.
 if(p.aimRest&&p.ground&&!p.wet&&!p.sneak&&sight.device)return p.shotLine;
 return null
}

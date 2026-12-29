// Sight direction lives independently of facing. The mouse is in canvas space
// so a stationary cursor stays on the target as either camera axis scrolls.
const sight={device:'',x:0,y:0,ux:1,uy:0,hand:1,buttons:0,stick:false,until:0,
             squeeze:null,release:null,left:[0,0],dpad:false,overMenu:false,hit:0};
function pointerHeld(k){
 return !!(sight.buttons&(k==='shoot'?1:k==='attack'?2:0))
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
 cancelTrigger();stowSight();sight.left=[0,0];sight.dpad=false
}
function mouseSight(e){
 const [x,y]=pointer(e);
 sight.x=x+uiOrigin();sight.y=y;sight.device='mouse';sight.until=T+1.05;
 sight.overMenu=!sight.buttons&&choiceRects.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
 if(controller||wasTouch){controller=false;wasTouch=false;infoUpdate()}
 c.style.cursor=sight.overMenu?'pointer':'none'
}
function mouseButtons(next){
 const down=next&~sight.buttons;
 if(down&1){
   sight.squeeze=aimVector(hero);sight.release=null;press.add('shoot')
 }
 if((sight.buttons&1)&&!(next&1))sight.release=aimVector(hero);
 if(down&2){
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
 if(sight.x<0||sight.x>c.width||sight.y<0||sight.y>H)stowSight()
});
c.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse'&&sight.device==='mouse'&&!sight.buttons)stowSight()
});
for(const name of ['pointercancel','lostpointercapture'])c.addEventListener(name,e=>{
 if(e.pointerType==='mouse'&&sight.buttons)cancelTrigger()
});
function controllerInput(){
 if(sight.device==='mouse'&&!sight.buttons)stowSight();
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
function sightOrigin(p){return [p.x,p.y-p.h*(p.wet?.5:.77)]}
function aimVector(p){
 if(!p||!sight.device||mode!=='play')return null;
 if(sight.device==='mouse'){
   // A parked cursor must not steal a later keyboard shot, cut or throw.
   // Mouse presses refresh this lease even at the same screen position.
   if(!sight.buttons&&!(p.charging&&p.line)&&(sight.overMenu||T>=sight.until))return null;
   const [ox,oy]=sightOrigin(p),x=sight.x+leftEdge()-ox,y=sight.y+scrollYpx-oy,r=dist(x,y);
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
 if(inSchool())return false;
 return p.fire>0||p.charging||sight.device==='pad'&&sight.stick
}
function poseAim(p){
 if(peaceful())return null;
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

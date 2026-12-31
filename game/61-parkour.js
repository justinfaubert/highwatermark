// The same spans support the feet and define the handholds. Room boundaries,
// the floor and moving machinery are not exposed edges. Mill catches stay
// clear of the lift shaft and the water.
// Every dry room with a raised edge has handholds. The exceptions have
// climbing rules of their own, or nothing to climb.
const bankless=new Set(['title','shaft','court','fulling','assay','supper','sixth','hotel','room','deep','roof','well','sluice','boss','vault']);
const bankRoom=id=>!!rooms[id]?.platforms&&!bankless.has(id)&&!(rooms[id].s<0);
const fixedBanks=new Map();
function banks(id){
 if(!bankRoom(id))return [];
 if(fixedBanks.get(id)?.from!==rooms[id].platforms){
   const room=rooms[id],edges=[];
   for(const [a,b,y] of (id==='loftway'?lineDecks:id==='heights'?highSills:room.platforms)){
     if(y===room.floor||b-a<(inPainted(id)||room.fine?44:74))continue;
     if(id==='hours'&&(a===461||y+134>=room.s))continue;
     for(const face of [1,-1]){
       const x=face>0?a:b;
       // An edge that runs on into the next plank or tread is no edge.
       if(inPainted(id)&&room.platforms.some(r=>r[2]!==y&&r[0]<=x-32*face&&r[1]>=x-32*face&&r[2]<=y&&y-r[2]<44))continue;
       if(x<66||x>room.wide-66||id==='hours'&&x<700)continue;
       // A low lip can take the hands if the knees fold above the street.
       const outside=x-32*face;
       let depth=134;
       for(const r of (id==='loftway'?lineDecks:id==='heights'?highSills:room.platforms)){
         if(id==='hours'&&r===clothesLift)continue;
         if(r[0]<=outside&&r[1]>=outside&&r[2]>y)depth=Math.min(depth,r[2]-y-4)
       }
       if(depth>=74)edges.push([x,y,face,depth])
     }
   }
   edges.from=rooms[id].platforms;fixedBanks.set(id,edges)
 }
 return fixedBanks.get(id)
}
function catchBank(p,[x,y,face,depth],lower=false){
 const speed=clamp(p.vx*face,214,390);
 p.grip={x,y,face,age:0,pull:0,fromX:p.x,fromY:p.y,depth,speed,lower};
 p.face=face;p.ground=p.reef=false;p.pivot=null;
 p.vx=p.vy=p.grace=p.tuck=p.wall=p.wallTime=p.kickFloat=p.air=p.buffer=p.glide=0;
 bootContact(p)
}
// Keep the original pull scale in snapshots. It locates the pose on the
// authored curve. The clock runs slower while loading both palms and when
// the forward ankle first takes weight, then drives the hips over the boot.
const bankArc=.255;
function liftRate(e,t){
 const depth=(e.depth??134)/134;
 const load=settle01(t/.26);
 const step=settle01((t-.53)/.14)*(1-settle01((t-.67)/.15));
 return (.43+.255*load-.16*step)*lerp(1.28,1,depth)
}
// A shin at the lip rolls straight over. Neutral input lets the runner
// sink into a full hold instead. A descent from the top reverses the climb.
function bankPhase(e){
 if(e.pull)return clamp(e.pull/bankArc,0,1);
 if(e.lower)return .8*clamp(1-e.age/.255,0,1);
 const graze=clamp((78-(e.fromY-e.y))/70,0,1);
 return .56*graze*(1-settle01((e.age-.075)/.104))
}
function footwork(p,hor,ver,dt){
 // Steering in midair may turn the shoulders, but cannot reverse a somersault.
 if(p.gait&&p.tuck===.41)p.gait.rollFace=p.face;
 for(const k of ['tuck','releaseEdge','pushOff'])p[k]=Math.max(0,(p[k]||0)-dt);
 if(inWood()&&p.turnUsed&&p.tuck>0)p.tuck=Math.min(.41,p.tuck+dt*.265);
 if(p.ground)p.tuck=p.pushOff=0;
 if(p.pivot&&(p.pivot.time+=dt)>.142)p.pivot=null;
 if(p.ground&&p.face===-hor&&hor*p.vx< -195&&!p.pivot&&!p.wet&&!p.dash&&!p.sneak&&!guarding(p)&&!poseAim(p))
    p.pivot={time:0,dir:p.face};
 // Remember whether the runner stepped off or jumped. The wall clock
 // below only times the impact pose and is optional in older saves.
 if(p.gait){
   if(p.ground&&bankRoom(place))p.gait.walkedOff=true;
   if(p.wall&&!p.ground&&p.vy>=0){
     if(!Number.isFinite(p.gait.wallAt))p.gait.wallAt=T-dt
   }
   else if(!p.wallTime)p.gait.wallAt=null
 }
 // Walk off with Down held to turn around and lower onto the lip.
 // Down + Jump still drops straight through a one-way platform.
 if(p.ground&&bankRoom(place)&&ver>0&&hor&&!hit('jump')&&!hit('dash')&&
    !p.buffer&&!p.dash&&!p.drop&&!p.wet&&!p.releaseEdge){
   const edge=banks(place).find(([x,y,face])=>face===-hor&&p.y===y&&abs(x-p.x)<16);
   if(edge){catchBank(p,edge,true);return true}
 }
 const e=p.grip;if(!e)return false;
 e.age+=dt;
 if(!e.pull){
   // Continuing to hold the lowering chord must not release the grip.
   if(e.lower&&e.age>=.255&&ver<=0&&hor!==-e.face)e.lower=false;
   if((!e.lower&&(ver>0||hor===-e.face&&e.age>.12))||hit('dash')||hit('jump')){
     p.grip=null;p.releaseEdge=.21;p.vy=55;p.wallDir=-e.face;
     // Letting go on purpose means going down, not onto the nearest vine.
     if(!hit('jump')&&!hit('dash'))p.letGoAt=T;
     if(hit('jump')&&ver<=0){
       if(p.gait)p.gait.edgeKick=T;
       bankKick(p,hor,ver)
     }
     if(hit('dash'))p.dodgeQueue=.12;
     return true
   }
   const t=bankPhase(e),q=settle01(e.age/(e.lower?.145:.075));
   p.x=lerp(e.fromX,e.x+e.face*(-32+75*settle01(t)),q);
   p.y=lerp(e.fromY,e.y+(e.depth??134)*(1-t)**2,q);
   if(e.lower||e.age<=.075||ver>=0&&hor!==e.face)return true;
   e.pull=bankArc*t
 }
 // The same early input as a landing lets the last part of a pull
 // carry directly into a jump or dash on top.
 if(hit('jump')&&ver<=0)p.buffer=.137;
 if(hit('dash'))p.dodgeQueue=.122;
 e.pull+=dt*liftRate(e,e.pull/bankArc);
 const t=bankPhase(e);
 p.x=e.x+e.face*(-32+75*settle01(t));
 p.y=e.y+(e.depth??134)*(1-t)**2;
 if(t===1){
   p.grip=null;p.ground=true;p.vx=hor*(e.age<.55?(e.speed??214):214);p.land=.067;
   // The hand released the bank after the stepping foot took weight.
   // Do not bring the previous airborne tuck back on the first stride.
   if(p.stride)p.stride.air=0;
   bootContact(p,e.y)
 }
 return true
}
function findBank(p,hor,ver){
 p.wall=0;
 // A runner simply stepping off the high road can continue underneath it.
 // Up offers the same deliberate catch when dropping as when jumping.
 const gait=p.gait;
 if(gait&&!p.ground){
   if(p.vy<0)gait.walkedOff=false;
   if(hor){gait.reachDir=hor;gait.reachAt=T}
 }
 if(p.ground||p.wet||p.drop||p.attack||p.fire||p.charging||p.hurt||p.toll||p.kickLock||p.dash||
    p.releaseEdge||p.reef||ver>0)return;
 // On the way up the hands close as soon as they can reach an edge that
 // the feet are not going to clear.
 const crest=p.vy<0?p.y-p.vy*p.vy/4160:p.y;
 // In the Low Choir the way on is under the stone, so a jet that throws a
 // swimmer past a lip only leaves her there if she reaches for it.
 if(p.vy< -470||place==='lowChoir'&&p.vy<0&&ver>=0)return;
 // A thumb lifting just before contact asks for a hang. Never give the
 // wall slide this grace period, as letting go must free a wall kick.
 const face=hor||(ver<0?p.face:gait&&T-gait.reachAt<=.16?gait.reachDir:abs(p.vx)>70?Math.sign(p.vx):0);
 if(!face)return;
 let wall;
 for(const edge of banks(place)){
   const [x,y,d]=edge;
   if(d!==face)continue;
   const gap=(x-p.x)*face,below=p.y-y;
   if(gap< -10||gap>(ver<0?70:64)||below<4||below>320||p.vy<0&&crest<y+4)continue;
   const reaching=ver<0||(!gait?.walkedOff&&(!p.wallTime||p.wallDir===-face));
   if(reaching&&below<=(p.vy<0?150:ver<0?171:161)){
     catchBank(p,edge);
     return
   }
   // Only the rooted boughs can take the runner's full weight in a slide.
   if(p.vy>=0&&hor&&gap>=12&&gap<=51&&inWood()&&
      lianas.some(([u,,,bank])=>bank===face&&u+36*bank===x))wall=x
 }
 if(wall){
   p.wall=p.wallDir=-face;p.wallTime=.12;p.kickFloat=p.tuck=0;
   p.vx=0;p.vy=Math.min(p.vy,74);p.x=wall-39*face
 }
}
// Three kicks off one wall, chosen by the stick. Into the wall or Up goes
// high and close, neutral hops clear, away takes the distance. The player has
// the stick back almost at once.
function kickOff(p,hor,ver,[near,hop,far],lift){
 const d=p.wallDir,high=ver<0||hor===-d;
 p.kickLock=high?.05:hor?.085:.07;p.kickFloat=high?.1:hor?.26:.16;
 p.kickReach=hor===d?far:hop;
 p.vx=d*(high?near:hor?far:hop);p.vy=-lift
}
function bankKick(p,hor,ver){
 const d=p.wallDir,high=ver<0||hor===-d;
 p.wall=p.wallTime=p.buffer=p.grace=p.air=p.dash=0;
 kickOff(p,hor,ver,[230,360,560],high?1045:877);
 p.face=d;p.launchAt=T;p.ground=false;p.pushOff=.19;p.releaseEdge=.17;
 beep('jump');burst(p.x-d*32,p.y-67,6,gold,82)
}
// Hand register for the first contact, boot register as the knee clears,
// centre of mass through the tuck. Each drawing is a complete silhouette.
const vaultAnchors=[
 [[173,278],[480,283],[788,283],[1084,283],[207,326],[512,368],[784,539],[1094,535],
  [160,758],[465,761],[780,767],[1105,767],[172,1096],[460,1075],[757,1074],[1094,1071]],
 [[157,285],[481,290],[787,290],[1060,290],[211,324],[521,374],[784,552],[1114,524],
  [174,752],[446,744],[778,765],[1096,764],[157,1113],[462,1092],[761,1079],[1086,1072]]
];
function drawVault(p){
 if(p.wet||p.hurt||p.toll||p.dash||p.fire||p.attack||p.bind||p.climb||p.sneak||guarding(p)||poseAim(p))return false;
 let frame,x=p.x,y=p.y,d=p.face;
 const e=p.grip,sil=which==='silvio';
 if(!oldExposures){
   if(p.ground)return false;
   const slide=p.wall&&p.vy>=0;
   if(!e&&!slide&&!leavingWall(p)&&!(p.tuck&&!p.reef))return false;
   const face=e?.face||(slide?-p.wall:p.face);
   return driveFigure(face===p.face?p:{...p,face},wallPose)
 }
 if(e){
   d=e.face;
   if(e.pull<.124){
     frame=e.pull<.065?4:5;x=e.x+5*d;y=e.y+1;
     if(e.age<.075){frame=5;x=p.x+37*d;y=p.y-90}
   }else if(e.pull<.202){frame=6;y=e.y+14}
   else frame=7
 }else if(!p.ground&&p.wall&&p.vy>=0){
   frame=Math.floor(T*6)%2?13:12;d=-p.wall;y-=73
 }else if(p.pushOff&&!p.ground){
   frame=p.pushOff>.128?14:15;d=p.face;y-=75
 }else if(p.tuck&&!p.ground&&!p.reef){
   frame=8+Math.min(3,Math.floor((.41-p.tuck)*9.74));y-=75
 }else if(p.pivot&&p.ground&&!p.ready){
   frame=Math.min(3,Math.floor(p.pivot.time*28.17));d=p.pivot.dir
 }else return false;
 const [cx,cy]=vaultAnchors[+sil][frame],l=frame%4*314,t=(frame>>2)*314;
 const k=(sil?.544:.562)*(frame===4?.9:1);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(d,1);
 g.drawImage(art[which+'Vault'],l,t,Math.min(314,1254-l),Math.min(314,1254-t),
   Math.round((l-cx)*k),Math.round((t-cy)*k),Math.round(314*k),Math.round(314*k));
 g.restore();return true
}

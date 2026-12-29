// Fort Serein. The ten 36px pulls from paving to finial track the brass bands
// in saltRail. Position is continuous, including a stop halfway through a pull.
const railPitch=36,railTop=250;
function railLanding(p,dir){
 for(const [l,r,y] of rooms[place].platforms){
   // Allow the last pull to clear the lip of the alarm platform.
   if(y===rooms[place].floor||p.y-y>44||p.y-y< -32)continue;
   const x=clamp(p.x+dir*46,l+12,r-12);
   if((x-p.x)*dir>=8&&abs(x-p.x)<=96)return {x,y,fromX:p.x,fromY:p.y,dir,t:0}
 }
}
function leaveRail(p){
 p.railBlock=p.climb.pole;
 p.climb=null;p.wallTime=p.wall=p.vy=0
}
function climbRail(p,hor,ver,dt){
 // After stepping off, walk clear or make a fresh grab. This also prevents a
 // downward wall slide from instantly re-catching a rail just released.
 if(p.railBlock&&(hit('up')||abs(p.x-p.railBlock)>66))p.railBlock=0;
 const attack=p.hurt||p.toll||p.dash||p.fire||p.attack||p.charging||
   hit('dash')||hit('toll')||hit('attack')||held('attack')||hit('shoot')||held('shoot');
 if(attack){
   if(p.climb){
     const vy=p.vy;leaveRail(p);
     if(p.hurt)p.vy=vy // Keep the knockback from damagePlayer.
   }
   return false
 }
 if(!p.climb){
   if(ver!==-1||p.drag!=null||p.kickLock||held('jump')||hit('jump')||p.y<railTop)return false;
   const pole=railX().find(x=>x!==p.railBlock&&abs(x-p.x)<=58);
   if(!pole)return false;
   const face=Math.sign(pole-p.x)||hor||p.face;
   if(hor&&hor!==face)return false;
   p.climb={pole,face,grabX:p.x,age:0,flash:.12};
   p.face=face;p.ground=p.sneak=false;
   p.vx=p.vy=p.buffer=p.grace=p.glide=p.kickFloat=p.land=p.wall=p.wallTime=p.drop=p.air=0;
   beep('lock')
 }
 const c=p.climb,floor=rooms[place].floor;
 if(hit('jump')){
   leaveRail(p);
   // Hand off to the same buffered kick as a running contact with a rail.
   p.wallDir=-c.face;p.wallTime=.127;return false
 }
 if(!c.exit&&hor&&!ver){
   c.exit=railLanding(p,hor);
   if(!c.exit){
     leaveRail(p);p.vx=hor*120;return false
   }
 }
 if(c.exit){
   const d=c.exit;
   d.t=Math.min(1,d.t+dt/.165);
   const t=d.t*d.t*(3-2*d.t);
   p.x=lerp(d.fromX,d.x,t);p.y=lerp(d.fromY,d.y,t)-16*Math.sin(d.t*Math.PI);
   p.vy=0;p.face=d.dir;
   if(d.t>=1){
     leaveRail(p);p.ground=true;p.vx=hor*144;p.sneak=held('down');beep('step')
   }
   return true
 }
 c.age+=dt;c.flash=Math.max(0,c.flash-dt);
 p.x=lerp(c.grabX,c.pole-34*c.face,1-Math.max(0,1-c.age/.09)**2);
 const before=(floor-p.y)/railPitch;
 // Reach quickly, slow down at the brass, and brake on key release.
 const rate=ver*(ver<0?196:244)*(1-.17*Math.cos(before*rad));
 p.vy=ver?lerp(p.vy,rate,1-Math.exp(-dt*29)):0;
 p.y=clamp(p.y+p.vy*dt,railTop,floor);
 if(p.y===railTop)p.vy=0;
 if(p.y===floor&&ver===1){
   leaveRail(p);p.ground=true;p.sneak=true;beep('step');return true
 }
 const after=(floor-p.y)/railPitch;
 if(Math.round(after)!==Math.round(before)){
   c.flash=.10;beep('step')
 }
 return true
}

// Pivot locations and cut lines on the right-facing wall pose, in game pixels
// relative to the brass. Separate the two arms so the crossing hands retain
// their original depth order. The near knee and the far elbow move together.
const railParts={
 celia:{
   back:[-37,-98,-12,-116,[-41,-104,-30,-106,-13,-124,-5,-112,-24,-93,-41,-93]],
   front:[-44,-96,-11,-82,[-56,-101,-44,-104,-37,-96,-23,-91,-14,-91,-13,-101,1,-103,1,-76,-27,-76,-50,-85]],
   body:[-121,-150,-27,-150,-27,-111,-30,-108,-35,-102,-36,-88,-34,-81,-23,-76,-26,-64,-33,-52,-33,-42,-45,-38,-48,2,-121,2],
   shin:[-31,-65,-6,-51,[-36,-64,-26,-75,-16,-55,1,-65,1,-35,-21,-32]],
   boot:[-34,-40,-6,-18,[-45,-40,-31,-49,-18,-22,1,-34,1,2,-22,2]]
 },
 silvio:{
   back:[-37,-94,-13,-110,[-39,-95,-29,-103,-12,-122,-5,-110,-16,-92,-40,-84]],
   front:[-43,-86,-11,-79,[-55,-91,-45,-92,-22,-82,-17,-86,-8,-102,1,-100,1,-73,-28,-70,-45,-80]],
   body:[-121,-150,-24,-150,-26,-104,-31,-98,-36,-91,-38,-80,-34,-76,-23,-76,-24,-66,-33,-49,-32,-43,-43,-40,-44,2,-121,2],
   shin:[-32,-63,-5,-55,[-40,-57,-28,-72,-12,-57,1,-70,1,-33,-21,-34]],
   boot:[-33,-38,-6,-18,[-45,-40,-32,-48,-17,-22,1,-36,1,2,-23,2]]
 }
};
function drawRailClimb(p){
 const c=p.climb;
 if(c.exit){
   drawSneak(p,c.exit.t<.5?'crouch':'sneak',.52,c.exit.dir);
   return
 }
 const sil=which==='silvio',pic=sil?art.sneakSilvio:art.sneakCelia;
 const [ax,ay,basis]=sneakPoses[which][6],k=147/basis;
 const pieces=railParts[which];
 const climb=(610-p.y)/railPitch,i=Math.floor(climb),u=climb-i;
 const reach=u*u*(3-2*u),lift=Math.round(Math.sin(u*Math.PI)*10);
 const planted=Math.round(496-i*railPitch-p.y);
 const moving=planted+Math.round(railPitch*(1-2*reach));
 g.save();g.translate(c.pole,Math.round(p.y));g.scale(c.face,1);g.imageSmoothingEnabled=false;
 function layer(shape){
   g.beginPath();
   for(let j=0;j<shape.length;j+=2)g.lineTo(shape[j],shape[j+1]);
   g.closePath();g.clip();
   g.drawImage(pic,723,362,349,362,(723-ax)*k,(362-ay)*k,349*k,362*k)
 }
 function joint([px,py,tx,ty,shape],x,y,arm=false){
   const a=Math.atan2(y-py,x-px)-Math.atan2(ty-py,tx-px);
   const length=Math.hypot(x-px,y-py)/Math.hypot(tx-px,ty-py);
   const s=clamp(length,.88,1.14);
   g.save();g.translate(px,py);g.rotate(a);g.scale(s,s);
   g.translate(-px,-py);
   if(arm){g.beginPath();g.rect(-95,-150,95+tx,150);g.clip()}
   layer(shape);g.restore();
   // The cuff spans the last few pixels of a fully extended reach.
   if(arm&&length>s){
     const n=Math.ceil((length-s)*Math.hypot(tx-px,ty-py));
     for(let j=0;j<=n;j++){
       const t=lerp(s/length,1,j/n);
       const u=Math.round(lerp(px,x,t)),v=Math.round(lerp(py,y,t));
       g.fillStyle=sil?'#867c98':'#b37a40';g.fillRect(u-3,v-3,7,7);
       g.fillStyle=sil?'#e1d4d7':'#ffe986';g.fillRect(u-3,v-3,6,3)
     }
   }
 }
 function hand(part,swings){
   const y=swings?moving:planted,x=-4-(swings?lift:0);
   joint(part,x-5,y,true);
   g.fillStyle='#421f35';g.fillRect(x-8,y-4,8,9);
   g.fillStyle=sil?'#b7aac1':'#e19724';g.fillRect(x-8,y-3,6,7);
   g.fillStyle='#fff3bc';g.fillRect(x-8,y-3,5,2);
   if(swings&&lift>3){
     g.fillStyle='#582131';g.fillRect(x-5,y-7,9,10);
     g.fillStyle=sil?'#f0aa79':'#f1b536';g.fillRect(x-4,y-7,7,9);
     g.fillStyle='#ffedac';g.fillRect(x-4,y-7,5,2);
     return
   }
   // Thumb on the near side and fingers curled over the far edge.
   g.fillStyle='#35152b';g.fillRect(x-4,y-6,11,12);g.fillRect(x+6,y-4,2,8);
   g.fillStyle=sil?'#b35a3d':'#c9752f';g.fillRect(x-3,y-5,7,10);
   for(let j=-3;j<=3;j+=3){
     g.fillStyle=sil?'#f6ae61':'#ffcb53';g.fillRect(x-2,j+y,j===3?7:9,2);
     g.fillStyle='#fff2ad';g.fillRect(x+2,j+y,3,1)
   }
 }
 hand(pieces.back,i%2===1);
 joint(pieces.boot,-7,-17+(Math.max(planted,moving)+78)*.4);
 g.save();layer(pieces.body);g.restore();
 joint(pieces.shin,-6-lift*.18,-51+(Math.min(planted,moving)+114)*.4);
 hand(pieces.front,i%2===0);
 if(sil)drawSneakGlass(6,ax,ay,k,147);
 if(c.flash>0){
   const d=Math.ceil(c.flash*54);
   g.fillStyle='#fff7c4';g.fillRect(6-d,planted,2*d+1,1);g.fillRect(6,planted-d,1,2*d+1)
 }
 g.restore()
}

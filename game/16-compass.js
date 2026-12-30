// The pearls sample the bullet integrator against the water as it is now.
// A passing wake can still change the course after the round is free.
function shotTrace(p,aim,reach,heavy){
 const [x,y]=barrel(p,aim),speed=roundSpeed(p,heavy);
 const round={x,y,vx:aim[0]*speed,vy:aim[1]*speed,mine:true,friend:true,heavy,wet:p.wet};
 const length=dist(x-p.x,y-sightOrigin(p)[1]);
 const points=[];
 const spacing=heavy?27:34;
 let travelled=length,next=length+23;
 for(let i=0;travelled<reach-14&&i<132;i++){
   const prevX=i?round.x:p.x,prevY=i?round.y:sightOrigin(p)[1];
   moveRound(round,STEP,true);
   if(caughtByDeck(prevX,prevY,round.x,round.y))break;
   travelled+=dist(round.vx,round.vy)*STEP;
   if(travelled>=next){
     const remain=(travelled-next)/dist(round.vx,round.vy);
     points.push([(round.x-round.vx*remain-sightLeft())*sightZoom(),(round.y-round.vy*remain-sightTop())*sightZoom()]);
     next+=spacing
   }
 }
 return points
}
function drawSight(p){
 const aim=aimVector(p);
 if(!aim||sight.device==='mouse'&&sight.overMenu)return;
 const mouse=sight.device==='mouse',[x,y]=sightOrigin(p);
 const ox=(x-sightLeft())*sightZoom(),oy=(y-sightTop())*sightZoom(),dx=aim[0],dy=aim[1];
 if((!gunRaised(p)||hipStance(p))&&sight.hit<=T){
   if(mouse){
     // Keep a small moving point for mouse precision. The line of pearls
     // belongs to the raised pistol, never to a passing glance or cut.
     const x=Math.round(sight.x),y=Math.round(sight.y);
     g.save();
     g.globalAlpha=sight.buttons?1:clamp((sight.until-T)/.32,0,1);
     g.fillStyle=ink;g.fillRect(x-3,y-3,7,7);
     g.fillStyle=cream;g.fillRect(x-1,y-1,3,3);
     g.restore()
   }
   return
 }
 const ready=p.charging&&p.hold>=.97,accent=ready?gold:cold;
 const hit=sight.hit>T,flash=p.flash/.094;
 let length=mouse?dist(sight.x-ox,sight.y-oy):Math.min(280,
   dx?(dx>0?frameWidth()-25-ox:25-ox)/dx:Infinity,dy?(dy>0?H-25-oy:25-oy)/dy:Infinity);
 if(!mouse)length=Math.max(25,length);
 const tx=mouse?sight.x:ox+dx*length,ty=mouse?sight.y:oy+dy*length;
 g.save();
 if(gunRaised(p)&&!hipStance(p)&&!p.hurt&&!p.attack&&!p.toll&&!p.dash){
   const trace=shotTrace(p,aim,Math.min(length/sightZoom(),680),ready);
   for(let j=0;j<trace.length;j++){
     const [x,y]=trace[j],u=Math.round(x),v=Math.round(y);
     g.globalAlpha=(p.charging?.88:.6)*(.9-.35*j/trace.length);
     g.fillStyle=ink;g.fillRect(u-2,v-2,5,5);
     g.fillStyle=accent;g.fillRect(u-1,v-1,3,3);
     g.fillStyle=cream;g.fillRect(u,v,1,1)
   }
 }
 g.globalAlpha=1;
 g.translate(Math.round(clamp(tx,5,frameWidth()-5)),Math.round(clamp(ty,5,H-5)));
 const r=12+Math.round(flash*4-p.hold*3);
 for(let j=0;j<4;j++){
   // A broken compass rose leaves the exact point of impact unobscured.
   g.fillStyle=ink;g.fillRect(r-5,-2,13,5);g.fillRect(r-1,-4,5,9);
   g.fillStyle=hit?'#ff815e':accent;g.fillRect(r-4,-1,11,3);g.fillRect(r,-3,3,7);
   g.fillStyle=cream;g.fillRect(r-3,0,9,1);
   if(hit){g.fillStyle='#fffec4';g.fillRect(6,5,3,3);g.fillRect(9,8,3,3)}
   g.rotate(Math.PI/2)
 }
 if(p.hold>.02){
   for(let i=0;i<24*p.hold;i++){
     const a=(i-6)*Math.PI/12,xx=Math.round(Math.cos(a)*21),yy=Math.round(Math.sin(a)*21);
     g.fillStyle=ink;g.fillRect(xx-2,yy-2,5,5);g.fillStyle=ready?gold:cream;g.fillRect(xx-1,yy-1,3,3)
   }
 }
 g.fillStyle=ink;g.fillRect(-2,-2,5,5);g.fillStyle=cream;g.fillRect(-1,-1,3,3);
 g.restore()
}

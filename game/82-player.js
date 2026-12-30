// The two arms share a shoulder line. Reach for a grip in combat, otherwise
// counter-swing from the collarbone and let the wrist trail the elbow.
function armsFor(m,p,far){
 const {s,sx,sy,beat,advance,run,rest,land}=m;
 const x=far?2*m.core-sx-5*s.steel:sx,y=sy+(far?2:0);
 const reach=(far?-1:1)*Math.cos(beat-.18+run*.74)*advance*(1-2*s.back);
 const sweep=-reach*(.52+.69*run);
 let a=sweep-.16-.63*run*advance+(.21*s.breathe-.16*s.bend)*(far?-1:1);
 let b=a+.34-.11*reach+1.12*run*advance;
 const wings=Math.sin(s.pose*Math.PI/2);
 const lift=m.front*(far?-1:1);
 const flight=lift>0?-.71+.4*wings:1.57+1.26*(1-settle01(s.pose-.2));
 a=lerp(a,flight+.6*s.sail,s.air);
 b=lerp(b,flight+.27+.66*wings,s.air);
 a=lerp(a,far?.36:-.29,land);b=lerp(b,far?1.16:.49,land);
 const yaw=Math.cos(m.turn*Math.PI);
 let kx=x+yaw*Math.sin(a)*42,ky=y+Math.cos(a)*42;
 let u=kx+yaw*Math.sin(b)*43,v=ky+Math.cos(b)*43;
 const [gx,gy,r]=swordGrip(m);
 let w=p.attack?Math.min(1,s.steel*1.52):s.steel;
 if(far){
   u=lerp(u,x-(71+8*m.lunge-88*s.brace)*m.sideways,w);
   v=lerp(v,y+42+16*s.brace-32*m.lunge,w)
 }else{
   u=lerp(u,gx,w);v=lerp(v,gy,w)
 }
 const invite=rest;
 const top=-(which==='silvio'?51:57)/m.k;
 u=lerp(u,far?x-48:57/m.k,invite);v=lerp(v,far?y+54:top+6,invite);
 if(w>.001||invite>.001){
   const [cx,cy]=hinge(x,y,u,v,44,44,-m.sideways),q=Math.max(w,invite);
   kx=lerp(kx,cx,q);ky=lerp(ky,cy,q)
 }
 return [x,y,kx,ky,u,v,r]
}
function driveFigure(p){
 const s=p.stride||{...emptyStride(),heading:p.face},m=bodyMass(p,s);
 const suit=tailor(which),sil=which==='silvio';
 if(!suit)return false;
 const near=solePose(m,0),far=solePose(m,1);
 const hand=armsFor(m,p,false),other=armsFor(m,p,true);
 const {k,neckX:nx,neckY:ny,nod,pitch,hx,hy}=m;
 const dir=p.face;
 const rootX=snap(p.x),rootY=snap(p.y);
 const world=(x,y)=>[p.x+x*k*dir,p.y+y*k];
 const e=edgePosition(p,m,hand);
 const tip=[...world(e[0],e[1]),...world(e[2],e[3])];
 if(window.__smoothPose){
   const phase=m.cycle%1,side=Math.floor(m.cycle);
   const shoe=side?far:near;
   window.__smoothPose({x:p.x+hx*k*dir,y:p.y+hy*k,id:p.attack?m.q:p.ground?m.cycle:s.pose,
     foot:m.advance===1&&phase<lerp(1.08,.44,m.run)?world(shoe[4],0):null,side,
     head:world(nx+9,ny-26),wrist:tip.slice(0,2),tip:p.attack?tip.slice(2):null})
 }
 drawRibbon(p,m,tip);
 g.save();g.translate(rootX,rootY);g.scale(k*dir,k);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
 const wind=seaBreeze(p.x),gust=Math.sin(T*5.3+wind)*.057;
 const wave=.044*Math.sin(2*m.beat+.61)*m.advance;
 const flow=-.38+.32*s.drift+gust+.17*s.kick+wave;
 paintLeg(suit,far,true,sil);
 const maneX=nx+3+12*Math.sin(nod),maneY=ny-14;
 const rear=Math.sin(m.yaw)<-.43&&suit.back;
 const facing=Math.cos(m.yaw)<0?-1:1;
 if(!rear)pinPart(suit.mane,maneX,maneY,(flow+.042*Math.sin(T*7.5))*facing,facing*(.9+.1*s.wind),1);
 paintArm(suit,other,true,sil);
 rivet(hx,hy,20,sil?'#28203f':'#4c2142');
 paintLeg(suit,near,false,sil);
 suitView(suit,m,sil,rear);
 const beltY=hy-4;
 const tail=.46*s.drag-.23-.17*(1-wind)+wave+gust+.16*s.kick+.11*m.lunge;
 pinPart(suit.train,hx-10,beltY-5,tail,1+.17*s.wind,1);
 wrapHip(m,sil);
 pinPart(suit.belt,hx,beltY,pitch*.5,1.04,1);
 if(worn('knot')){
   g.save();g.translate(hx-13,hy-6);g.rotate(.25+tail);
   g.fillStyle='#1252b7';g.fillRect(-4,-2,9,26);
   g.fillStyle='#87ffef';g.fillRect(-5,-1,10,5);g.restore()
 }
 silkEdge(p,m,hand);
 paintArm(suit,hand,false,sil);
 const headX=nx+11*m.sideways+22*Math.sin(nod),headY=ny-23;
 drawHero.roadGear(g,0,0,1,sil,{spurs:flags.spurs||flags.boots,bell:flags.bell},
  [m.sx,m.sy,pitch,near[4],near[5],near[6],headX,headY],T);
 g.restore();
 if(worn('shuttle'))drawShuttle(p,tip[0],tip[1]);
 return true
}

// Four views around the moving spine. The chest turns ahead of a cast,
// the head watches the opponent until the shoulders carry it round.
function suitView(suit,m,sil,rear){
 const {hx,hy,pitch,nod,neckX,neckY}=m;
 const z=Math.sin(m.yaw),f=Math.cos(m.yaw)<0?-1:1;
 const tilt=pitch*m.sideways;
 const x=neckX,y=neckY;
 if(rear){
   pinPart(suit.rear,hx,hy-3,tilt,1.03,1.22);
   pinPart(suit.back,x,y+8,tilt,1,1.1)
 }else if(z>.415){
   const square=z>.89;
   pinPart(square?suit.front:suit.quarter,hx,hy-1,tilt,f*(square?1.03:.97),sil?1.26:1.28);
   const direct=z>.91;
   if(!m.turn&&!m.spin)pinPart(suit.face,x,y,nod,1,1);
   else pinPart(direct?suit.gaze:suit.glance,x+(direct?-4:4)*f,y+2,nod*f,f,1.02)
 }else{
   g.save();g.translate(hx,0);g.scale(f,1);g.translate(-hx,0);
   wrapTorso(m,sil);
   pinPart(suit.body,hx,hy-4,pitch,1.08+.14*m.opening,1.08);
   pinPart(suit.face,hx+(neckX-hx)*f,y,nod,1,1);g.restore()
 }
}

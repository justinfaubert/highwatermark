// The two arms share a shoulder line. Reach for a grip in combat, otherwise
// counter-swing from the collarbone and let the wrist trail the elbow.
function armsFor(m,p,far){
 const {s,sx,sy,beat,advance,run,rest,land}=m;
 const x=far?2*m.core-sx-5*s.steel+2*(1-s.steel):sx,y=sy+(far?2:0);
 // Opposite shoulder and hip advance together. Leave the elbow open on
 // a backswing. At speed the hand folds in, the shoulder stays relaxed.
 const reach=(far?-1:1)*m.roll;
 const stride=advance*run*(1+.084*m.bound);
 const sil=which==='silvio';
 const fold=settle01(-reach);
 const elbow=.255+(sil?1.083:1.004)*stride-.13*reach+
    fold*(sil?.36:.334)+.16*stride*Math.sin(beat-.18)*(far?-1:1);
 let a=-.175-.262*stride-reach*(.274+.522*run)+(.21*s.breathe-.16*s.bend)*(far?-1:1);
 let b=a+elbow-.205*Math.sin(beat-.14)*(far?-1:1)*advance;
 const wings=Math.sin(s.pose*Math.PI/2);
 const lift=m.front*(far?-1:1);
 // On a fast leap the forward hand opens high into the arc. In a
 // deep fall both arms lift as counterweights for the finding foot.
 const reachUp=lift>0?-1.23+(.26-.57*m.bound)*wings:
    1.01+.91*(1-settle01(s.pose))+.64*m.bound*wings;
 const flight=lerp(reachUp,lift>0?-1.95:1.42,m.balance);
 a=lerp(a,flight+.6*s.sail,s.air);
 b=lerp(b,flight+.36+(.41-.42*m.bound)*wings,s.air);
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
 if(m.spin>0&&m.spin<1){
   // At a quarter turn the hand passes in front of the shoulder.
   // The elbow still describes an arc around the blade, behind the fist.
   const close=settle01(1-Math.hypot(u-x,v-y)/52);
   const wide=(far?1:-1)*Math.sin(m.view);
   kx=lerp(kx,x+wide*24,close);ky=lerp(ky,y+31,close)
 }
 return [x,y,kx,ky,u,v,r]
}
function driveFigure(p,pose){
 const m=bodyMass(p,p.stride||{...emptyStride(),heading:p.face});
 const sil=which==='silvio',pearl=dressed()&&art.nereidArms;
 const suit=pearl?null:tailor(which);
 if(!pearl&&!suit)return false;
 const near=solePose(m,0),far=solePose(m,1);
 const hand=armsFor(m,p,false),other=armsFor(m,p,true);
 if(pose)pose(p,m,near,far,hand,other);
 else if(pearl&&!sil&&p.ground&&!p.attack&&m.s.steel<.02&&m.s.visitor<.01)pearlListen(p,m,hand,other);
 if(!pose&&pearl&&p.ground&&m.turn>0&&m.turn<1&&!p.attack&&!p.hurt)crossStep(m,near,far,hand,other,sil);
 const {s,k,neckX:nx,neckY:ny,nod,pitch,hx,hy}=m;
 const dir=p.face;
 const rootX=snap(p.x),rootY=snap(p.y);
 const world=(x,y)=>[p.x+x*k*dir,p.y+y*k];
 const e=edgePosition(p,m,hand);
 const tip=[...world(e[0],e[1]),...world(e[2],e[3])];
 if(window.__smoothPose){
   const phase=m.cycle%1,side=Math.floor(m.cycle);
   const shoe=side?far:near;
   window.__smoothPose({x:p.x+hx*k*dir,y:p.y+hy*k,id:p.attack?m.q:p.ground?m.cycle:s.pose,
     foot:m.advance===1&&phase<stanceTime(m.run,m.gear)?world(shoe[7],0):null,side,
     head:world(nx+9,ny-26),wrist:tip.slice(0,2),tip:p.attack?tip.slice(2):null})
 }
 drawRibbon(p,m,tip);
 g.save();g.translate(rootX,rootY);g.scale(k*(m.glassFacing||dir),k);
 if(m.flip){g.translate(hx,hy);g.rotate(m.flip);g.translate(-hx,-hy)}
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
 if(pearl){
   if(sil)drawCoast(p,m,near,far,hand,other,pose);
   else drawNereid(p,m,near,far,hand,other,pose);
   g.restore();
   if(worn('shuttle'))drawShuttle(p,tip[0],tip[1]);
   return true
 }
 const hair=dir*(s.curls??.94*dir),scarf=dir*(s.ribbon??.73*dir);
 const hang=hair<0?-1:1,trail=scarf<0?-1:1;
 const tail=scarf-.97*trail;
 const flying=m.spin>0&&m.spin<1;
 const knot=hx-13*Math.cos(m.view);
 const beltY=hy-4;
 const train=()=>pinPart(suit.train,knot,beltY-5,tail,trail*((sil?.89:1.09)+.17*s.wind),sil?.68:.93);
 if(trail<0||flying)train();
 paintLeg(suit,far,true,sil);
 const maneX=nx+3+12*Math.sin(nod),maneY=ny-14;
 const rear=Math.sin(m.yaw)<-.43&&suit.back;
 if(!rear){
   // Keep the short locks attached to the crown as the longer mass
   // passes behind the shoulders. The finisher carries it round the turn.
   const f=Math.cos(m.yaw)<0?-1:1;
   const swing=flying?f*(1.37+.1*Math.sin(m.view)):hair;
   const sweep=flying?f:hang;
   if(!flying&&f!==sweep)pinPart(suit.mane,maneX,maneY,-.43*f,.66*f,.78);
   pinPart(suit.mane,maneX,maneY+(sil?6:-4),swing-(sil?1.47:1.24)*sweep,sweep*((sil?.733:1.02)+.1*s.wind),sil?.751:1.042)
 }
 const loose=(!pose||pose===peanutPose&&arc.liria.paws.kind==='hand'||pose===softStepPose||pose===airMantle||pose===lianaPose&&!p.vine)&&!p.attack&&s.steel<.08&&s.visitor<.1;
 paintArm(suit,other,true,sil,loose);
 rivet(hx-2,hy,13,sil?'#28203f':'#4c2142');
 paintLeg(suit,near,false,sil);
 suitView(suit,m,sil,rear);
 runnerCrest(m,sil,rear);
 if(trail>0&&!flying)train();
 wrapHip(m,sil);
 pinPart(suit.belt,hx,beltY,pitch*.5,sil?.97:.915,1);
 if(worn('knot')){
   g.save();g.translate(knot,hy-6);g.rotate(.32*scarf);
   g.fillStyle='#1252b7';g.fillRect(-4,-2,9,26);
   g.fillStyle='#87ffef';g.fillRect(-5,-1,10,5);g.restore()
 }
 if(worn('reed'))reedIcon(m.hx+6,m.hy-4,.65);
 if(worn('kitePin'))pilotPin(m.core-5,m.chest+16,1);
 if(m.barrel)paintBarrel(m.barrel,sil);else silkEdge(p,m,hand);
 paintArm(suit,hand,false,sil,loose);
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
 const x=neckX,y=neckY,head=sil?.91:.895;
 // Keep the line of the throat continuous from jaw to collar when
 // a shoulder rises. The far edge sits in the shade of the hair.
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(f,1);
 g.fillStyle=sil?'#914c3e':'#913932';
 g.beginPath();g.moveTo(-5,-10);g.lineTo(12,-8);g.lineTo(9,14);g.lineTo(-10,12);g.closePath();g.fill();
 g.fillStyle=sil?'#d58a54':'#e99c56';
 g.beginPath();g.moveTo(2,-6);g.lineTo(11,0);g.lineTo(9,11);g.lineTo(-4,10);g.closePath();g.fill();g.restore();
 if(rear){
   // The back of the coat in the reel is cut lower than the side view.
   // Carry the collar across the gap when the shoulders rotate through it.
   g.save();g.lineCap='round';
   line(x,y+3,m.core,m.chest,sil?'#171531':'#70362e',18);
   line(x,y+4,m.core,m.chest,sil?'#393460':'#aa642f',13);
   line(x-5,y+3,m.core-4,m.chest,sil?'#6b5a79':'#efb665',2);g.restore();
   pinPart(suit.rear,hx,hy-3,tilt,.935,1.36);
   pinPart(suit.back,x,y+10,tilt,head,head)
 }else if(z>.415){
   const square=z>.89;
   pinPart(square?suit.front:suit.quarter,hx,hy-1,tilt,f*(square?.89:.865),sil?1.26:1.28);
   const direct=z>.91;
   if(!m.turn&&!m.spin)pinPart(suit.face,x,y,nod,head,head);
   else pinPart(direct?suit.gaze:suit.glance,x+(direct?-4:4)*f,y+2,nod*f,f*head,head)
 }else{
   g.save();g.translate(hx,0);g.scale(f,1);g.translate(-hx,0);
   wrapTorso(m,sil);
   pinPart(suit.body,hx,hy-4,pitch,(sil?.946:.931)+.086*m.opening,1.08);
   pinPart(suit.face,hx+(neckX-hx)*f,y,nod,head,head);g.restore()
 }
}

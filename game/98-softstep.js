// Lower the hips before reaching forward. On contact the ball takes
// the weight, then the heel lowers. Keep the supporting foot in room
// coordinates through a stop or a change of direction.
const softSpan=()=>which==='silvio'?58:55;
function canSoftStep(p){
 return (inFort()||place==='loftway')&&p.ground&&!p.wet&&!p.bind&&!p.climb&&p.drag==null&&
   !p.grip&&!p.dash&&!p.attack&&!p.charging&&!p.fire&&!p.hurt&&!p.toll&&!guarding(p)
}
function softStepTick(p,dt){
 if(!inFort()&&place!=='loftway')return;
 const s=p.stride??=emptyStride();
 if(!canSoftStep(p)){
   s.softDepth=s.softMove=s.softLoad=0;
   return
 }
 if(place==='loftway'?p.softAt===T:p.impactAt===T&&held('down')){
   s.softLoad=1;
   s.softDepth=0
 }
 const touch=(s.softLoad||0)>.37,low=p.sneak||touch;
 if(low&&!s.softDepth){
   // Start with both soles on the floor. A reversal changes which toe
   // leads, never the distance already covered.
   s.softOrigin=p.x%(2*softSpan())-(p.face<0?1.08:.08)*softSpan();
   s.softRest=-p.face
 }
 const duration=touch?.115:low?.192:.21;
 s.softDepth=clamp((s.softDepth||0)+(low?dt:-dt)/duration,0,1);
 s.softLoad=Math.max(0,(s.softLoad||0)-dt/.35);
 const walk=abs(p.vx)>12&&!(p.x<=33&&p.vx<0||p.x>=span()-33&&p.vx>0);
 s.softMove=clamp((s.softMove||0)+(walk?dt/.12:-dt/.185),0,1);
 if(s.softDepth&&s.softMove===1){
   // Pick which way the unloaded foot will settle before braking.
   const phase=(p.x-s.softOrigin)/softSpan();
   s.softRest=phase-Math.floor(phase)<.58?-1:1
 }
}
function hushSole(t,span,yaw,moving,hit,rest){
 const support=1.16;
 const q=clamp((t-support)/(2-support),0,1);
 // Swing with zero vertical velocity at both ends. The toe traces the
 // board for an instant before the next heel lowers.
 const arc=Math.sin(q*Math.PI)**2;
 const travel=support*.5-t+2*settle01(q);
 const line=lerp(travel,.58*rest,settle01(arc/.68)*(1-moving))*span;
 const heading=clamp(.5+yaw*.5,0,1);
 const toe=at=>.23*(1-settle01(at/.24))+.23*settle01((at-1.78)/.22)+
    .56*settle01((at-.81)/.48)*(1-settle01((at-1.31)/.54));
 const reverse=(support+2-t)%2;
 const heel=settle01(-line*yaw/39)*hit;
 const angle=(lerp(toe(reverse),toe(t),heading)*(.54+.46*moving)+heel*.42)*settle01(abs(yaw)/.46);
 const pivot=34*(.58+.38*abs(yaw))/.96;
 const roll=pivot*(1-Math.cos(angle))+22*Math.sin(angle);
 const clear=pivot*Math.sin(angle)+22*Math.cos(angle);
 const rise=(13-3*Math.sin(q*rad)*yaw)*arc*moving;
 return [line+(yaw<0?-1:1)*roll,-clear-rise,angle,line]
}
function softStepPose(p,m,near,far,hand,other){
 const s=m.s,sil=which==='silvio';
 const low=settle01(s.softDepth),move=settle01(s.softMove);
 const hit=settle01(s.softLoad/.72)*(1-.29*move);
 const lean=m.sideways,yaw=lean*p.face,span=softSpan();
 const t=((p.x-(s.softOrigin||0))/span%2+2)%2;
 const beat=(t-.08)*Math.PI,carry=Math.cos(beat)*yaw;
 const breathe=Math.sin(T*2.34),dip=Math.cos(beat*2-.61*yaw);
 const weight=move*(1-hit);
 const depth=(sil?-85:-89)+breathe*(1.6-weight)+weight*(-14+4.5*dip)+20*hit;
 const pitch=((sil?.72:.59)+weight*(.021*dip-.09)+.018*breathe+.4*hit)*abs(lean);
 const nod=(sil?-.006:-.047)+.021*breathe-.037*carry*weight+.17*hit;
 const x=(-(sil?12:16)+weight*(6-3*dip)+hit*4)*lean;
 // Keep the chest open as the head checks the route. The nearer shoulder
 // travels back over a leading knee. The wrist catches up a little later.
 const ribbon=s.ribbon??p.face;
 const lift=1.15+.15*move+.23*hit+.07*Math.sin(T*4.8);
 m.s={...s,steel:0,ribbon:lerp(ribbon,Math.sign(ribbon)*lift,low*.86)};
 const {neckX,neckY,sx}=m;
 climbSpine(m,x,depth,pitch,nod,low);
 m.neckX=lerp(neckX,m.neckX,low);m.neckY=lerp(neckY,m.neckY,low);
 m.sx=lerp(sx,m.sx-10*carry*weight*lean,low);
 for(let i=0;i<2;i++){
   const leg=i?far:near,hip=leg[0];
   const [u,v,a,lock]=hushSole((t+i)%2,span/m.k,yaw,move,hit,s.softRest??-p.face);
   placeLimb(m,leg,!!i,true,u*p.face,v,a,low);
   leg[0]=lerp(hip,leg[0],low);
   // A folded knee comes to rest just above the plank, even as the
   // weight goes back over the heel.
   if(leg[3]>-24)leg[3]=-14-100/(leg[3]+34);
   leg[7]=lock*p.face
 }
 const reach=Math.cos(beat-.37*yaw)*weight*yaw;
 for(let i=0;i<2;i++){
   const arm=i?other:hand;
   const dir=i?1:-1;
   const swing=dir*reach;
   const ox=m.core+dir*(m.core-m.sx);
   const dx=(sil?32:34)+dir*12+swing*(sil?32:39);
   const dy=(sil?31:42)-dir*15-17*swing-9*swing*swing;
   // On a hard arrival the near hand brushes the deck. The other opens
   // backwards for balance while the knees absorb the rest of the fall.
   const palm=lerp(dx,i?-75:18,hit);
   const y=lerp(m.sy+dy+2*breathe,i?m.sy-23:-15,hit);
   placeLimb(m,arm,!!i,false,ox+palm*lean,y,0,low)
 }
}
function paintSoftStep(p){
 if(oldExposures||!p.stride?.softDepth||!canSoftStep(p))return false;
 if(p.sneak&&inFort()&&inCover(p.x,p.y))g.globalAlpha*=.68;
 return driveFigure(p,softStepPose)
}

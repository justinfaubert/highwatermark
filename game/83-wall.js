// Positions in room pixels relative to the edge. The near knee clears
// the lip while the far toe is still below the shelf.
// Time, hip, trunk and head pitch, front ankle and pitch, back ankle and pitch.
const bankTransfer=[
 [0,    -33, 58, .18,-.18, -25, 96,-.41, -39,121,.56],
 [.1,   -33, 43, .25,-.12, -23, 76,-.54, -41,107,.55],
 [.2,   -31, 26, .42,-.04, -22, 53,-.35, -46, 89,.63],
 [.3,   -28,  7, .69, .12, -24, 30, .02, -51, 68,.71],
 [.4,   -24,-10, .96, .27, -23, 11, .29, -48, 47,.88],
 [.5,   -14,-26,1.05, .36, -11, -4,-.18, -42, 31,.82],
 [.61,   -1,-36, .97, .33,   8,-14,-.18, -31, 19,.69],
 [.72,   17,-46, .74, .24,  32,-14,-.11, -20,  4,.52],
 [.83,   33,-61, .46, .09,  49,-11,   0,   2,-16,.27],
 [.93,   41,-76, .13,-.03,  49,-11,   0,  22,-14,.07],
 [1,     43,-80,   0,-.07,  51,-11,   0,  29,-11,  0]
];
// Time, near and far palms. The first hand catches, then the outside
// hand reaches over. Both hold through the first half of the hoist.
const bankPalms=[

 [.5,  2,-3, 10,-3],
 [.59,-3,-12,24,-11],
 [.69, 0,-35,49,-29],
 [.82,10,-55,68,-55],
 [.95,30,-65,59,-62],
 [1,  39,-68,47,-66]
];
// The hands have fixed targets on the bank. The feet follow the lip only
// after the knee has cleared it. All targets below are local to the same
// figure as a walk, so a release can give each limb back independently.
function kickAge(p){
 if(p.pushOff)return .19-p.pushOff;
 // The shaft and the fort have different flight clocks. Both spend
 // their first 190 ms driving off the wall.
 return (postRoom() ? .79 : .39)-p.kickFloat
}
function leavingWall(p){
 if(p.pushOff||p.releaseEdge)return true;
 if(p.kickFloat)return kickAge(p)<.19;
 return p.wallTime>0&&Number.isFinite(p.gait?.wallAt)
}
function climbSpine(m,x,y,lean,nod,w){
 m.hx=lerp(m.hx,x,w);m.hy=lerp(m.hy,y,w);
 m.pitch=lerp(m.pitch,lean,w);m.nod=lerp(m.nod,nod,w);
 const rise=Math.cos(m.pitch),reach=Math.sin(m.pitch)*m.sideways;
 m.core=m.hx+58*reach;m.chest=m.hy-58*rise+3;
 m.sx=m.core-8*m.sideways-18*Math.sin(m.yaw);m.sy=m.chest-4;
 m.neckX=m.hx+75*reach+5*m.sideways;m.neckY=m.hy-75*rise-6
}
function placeLimb(m,limb,far,leg,x,y,angle,w){
 const side=far?-1:1;
 const u=leg?m.hx+side*6:m.core+side*(m.sx-m.core);
 const v=leg?m.hy:m.sy+(far?2:0);
 const a=lerp(limb[4],x,w),b=lerp(limb[5],y,w);
 const sign=m.sideways*(leg?1:-1);
 const [kx,ky]=hinge(u,v,a,b,leg?69:44,leg?65:44,sign);
 limb[0]=u;limb[1]=v;
 limb[2]=lerp(limb[2],kx,w);limb[3]=lerp(limb[3],ky,w);
 limb[4]=a;limb[5]=b;
 if(leg)limb[6]=lerp(limb[6],angle,w)
}
function wallPose(p,m,near,far,hand,other){
 m.s={...m.s,steel:0};
 const e=p.grip;
 const pose=(...args)=>climbSpine(m,...args);
 const boot=(leg,x,y,a,w=1)=>placeLimb(m,leg,leg===far,true,x,y,a,w);
 const palm=(arm,x,y,w=1)=>placeLimb(m,arm,arm===other,false,x,y,0,w);
 if(e){
   const x=dx=>((e.x-p.x)*e.face+dx)/m.k;
   const y=dy=>(e.y-p.y+dy)/m.k;
   const t=bankPhase(e);
   const [hx,hy,lean,nod,u,v,theta,a,b,phi]=gesture(bankTransfer,t);
   const [palmX,palmY,otherX,otherY]=gesture(bankPalms,t);
   const settle=settle01((e.age+STEP)/.083);
   const sway=Math.sin(e.age*4.9)*(1-settle01(t/.22));
   const load=4*Math.sin(Math.PI*clamp((e.age-.042)/.137,0,1));
   pose(x(hx+sway),y(hy+load+sway),lean,nod,settle);
   palm(hand,x(palmX),y(palmY),settle01((e.age+STEP)/.059));
   palm(other,x(otherX),y(otherY),settle);
   const reach=(e.depth??134)-16;
   boot(near,x(u),y(Math.min(v+sway*5,reach)),theta,settle);
   boot(far,x(a),y(Math.min(b-sway*2,reach)),phi,settle);
   return
 }
 const release=!p.kickFloat&&p.wallTime&&Number.isFinite(p.gait?.wallAt);
 if(p.wall&&p.vy>=0||release){
   const dt=Number.isFinite(p.gait?.wallAt)?Math.max(0,T-p.gait.wallAt):0;
   const easing=p.wall?1:settle01(p.wallTime/.11);
   const d=-p.wallDir*p.face;
   const w=easing*settle01((dt+.008)/.083),thud=Math.sin(Math.min(1,dt/.18)*Math.PI);
   const breathe=Math.sin(T*4.1),step=Math.sin(p.y*.057);
   const plane=(inWood()?39:inFort()?34:33)/m.k;
   pose(d*(-10+7*thud),-142+13*thud+3*step,.24-.12*thud,.04+.04*breathe,w);
   boot(near,d*(plane-39),-83+12*step-15*thud,-.99,w);
   boot(far,d*(plane-40),-31-6*step,-.62,w);
   palm(hand,d*(plane-7),-224+10*step-8*thud,w);
   palm(other,d*(plane-8),-159-10*step,w);
   return
 }
 if(p.pushOff||p.kickFloat&&kickAge(p)<.19){
   const dt=kickAge(p);
   // A kick out of a handhold starts with both arms overhead. A kick
   // off a wall starts with the low arm ready to counterbalance.
   const edge=Number.isFinite(p.gait?.edgeKick)&&T-p.gait.edgeKick<.19;
   const spring=settle01(dt/.076),unwind=1-settle01((dt-.075)/.115);
   const high=p.pushOff&&p.kickFloat-p.pushOff<.08;
   const d=p.wallDir*p.face;
   pose(d*((edge?4:10)*(1-spring)-8*spring),-142-10*spring,.17+.19*spring,-.15,unwind);
   boot(near,d*lerp(edge?-12:-32,32,spring),-83-16*spring,-.92+1.21*spring,unwind);
   boot(far,d*lerp(edge?14:-33,-63,spring),-31-12*spring,lerp(edge ? .54 : -.59,.56,spring),unwind);
   palm(hand,d*(-65+116*spring),lerp(edge?-261:-225,high?-273:-238,spring),unwind);
   palm(other,d*lerp(edge?-79:-66,-64,spring),lerp(edge?-262:-159,-188,spring),unwind);
   return
 }
 if(p.releaseEdge){
   const w=settle01((p.releaseEdge-.103)/.107);
   const d=-p.face*p.wallDir;
   pose(-4*d,-146,.19,-.16,w);
   palm(hand,65*d,-261,w);palm(other,79*d,-262,w);
   boot(near,12*d,-74,-.36,w);boot(far,-14*d,-25,.54,w);
   return
 }
 // A tuck travels with the body. Close the knees first so the turn has
 // a short moment arm, then open the ankles ahead of the landing.
 const t=clamp(1-p.tuck/.41,0,1);
 const fold=settle01(t/.28)*(1-settle01((t-.6)/.4));
 const side=m.sideways;
 m.flip=(p.gait?.rollFace===-p.face?-rad:rad)*settle01(t);
 pose(side,-145,.64,.67,fold);
 boot(near,-25*side,-109,.88,fold);
 boot(far,-56*side,-86,1.02,fold);
 palm(hand,56*side,-145,fold);palm(other,70*side,-139,fold)
}

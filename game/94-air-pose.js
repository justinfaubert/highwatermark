// Shoulder-relative hand, blade angle, spine, weight and reach. Out and
// back take different paths. The saber passes underneath the trailing cut
// to pick up the second stroke and arrives level after the turn.
const skyCuts={
 reach:[
 [0,27,54,.87,-.09,0,0],[.117,19,-38,-1.99,-.24,-7,-.32],
 [.215,67,-39,-.79,-.02,-4,.36],[.329,87,2,-.06,.23,6,.84],
 [.506,72,42,.66,.34,11,1],[.726,36,63,.95,.21,7,.5],[1,28,57,.77,.03,4,.16]],
 lift:[
 [0,36,62,.96,.16,13,-.04],[.123,32,61,1.14,.05,9,-.32],
 [.236,75,36,.43,.23,8,.86],[.35,85,-11,-.34,.12,0,1],
 [.525,47,-61,-1.31,-.17,-8,.68],[.7,8,-69,-1.89,-.22,-6,.29],
 [1,35,-17,-.91,-.06,0,0]],
 turn:[
 [0,19,-59,-1.65,-.11,-9,0],[.146,45,18,-.62,-.26,8,-.42],
 [.256,85,22,.13,.01,13,-.12],[.368,88,22,.21,.14,7,.58],
 [.458,88,3,.04,.29,12,1.18],[.601,64,-33,-.68,.22,5,.84],
 [.781,43,-25,-1.45,-.03,-2,.38],[1,50,32,-.88,0,0,0]],
 fall:[
 [0,38,11,-.37,-.12,-6,0],[.124,36,-43,-1.12,-.23,-9,-.12],
 [.236,78,35,.62,.21,4,.66],[.34,44,72,1.13,.46,14,1],
 [.533,13,79,1.39,.56,10,.88],[.724,41,52,.83,.31,9,.38],
 [1,48,33,-.88,0,0,0]]
};
// The front boot and trailing boot cross on different beats. Leave space
// between them in the side view. Each row is phase, ankles and toe angles,
// followed by the offset of the free palm from its shoulder.
const airSteps={
 reach:[
 [0,37,-53,.29,-76,-74,1.07,-29,-48],
 [.2,36,-66,.48,-75,-62,.97,-59,-38],
 [.45,52,-44,.27,-98,-61,.89,-82,-13],
 [.68,39,-46,.23,-96,-72,1.04,-74,27],
 [1,18,-62,.42,-71,-52,.97,-46,59]],
 lift:[
 [0,32,-56,.44,-86,-63,.87,-68,38],
 [.26,17,-73,.63,-69,-47,.62,-57,47],
 [.47,-16,-87,.93,-51,-41,.48,-64,55],
 [.67,-51,-91,.97,-8,-31,.27,-76,24],
 [1,-65,-72,1.12,28,-49,.23,-49,39]],
 turn:[
 [0,-54,-85,1.21,9,-34,.38,-62,39],
 [.145,-25,-89,.84,32,-69,.56,-36,27],
 [.264,-55,-62,.67,76,-94,.97,75,-9],
 [.37,20,-56,.77,30,-77,.85,8,-33],
 [.47,68,-63,.21,-85,-66,.99,-76,-21],
 [.64,44,-45,.06,-87,-82,1,-85,10],
 [1,19,-34,.2,-42,-60,.89,-46,53]],
 fall:[
 [0,20,-65,.32,-56,-75,1.02,-48,6],
 [.24,4,-93,.61,-66,-79,1.14,-43,-48],
 [.51,1,-93,.66,-84,-78,1.21,-76,-29],
 [.7,23,-65,.45,-84,-71,1.24,-75,-7],
 [1,25,-32,0,-54,-51,.64,-53,46]]
};
function airPose(p,m,near,far,hand,other){
 const sil=which==='silvio',t=T;
 const boot=(leg,x,y,a,w)=>placeLimb(m,leg,leg===far,true,x,y,a,w);
 const arm=(limb,x,y,w)=>placeLimb(m,limb,limb===other,false,x,y,0,w);
 const off=(dx,dy,w)=>arm(other,2*m.core-m.sx+dx,m.sy+dy,w);
 const age=t-(p.runOut?.at??-1);
 if(airborneBlade(p)){
   const q=m.q,kind=p.flightCut.kind;
   const [x,y,a,u,v,b,dx,dy]=gesture(airSteps[kind],q);
   const w=settle01(q/.148)*(1-settle01((q-.68)/.32));
   const air=w*(p.ground?1-settle01(age/.084):1);
   // Silvio spots the landing early, keeping his elbow close to his cuff.
   // Celia holds an open counterweight for one more beat.
   const tuck=sil&&kind!=='turn'?settle01(q/.19)*(1-settle01((q-.53)/.29)):0;
   m.nod+=air*(sil?.18:-.041);
   boot(near,x-15*tuck,y-6*tuck,a+.1*tuck,air);
   boot(far,u+21*tuck,v-18*tuck,b,air);
   off(lerp(dx,22,tuck),lerp(dy,44,tuck),w);
   if(p.ground){
     const clearance=Math.max(0,-hand[5]-10);
     if(hand[6]>0&&clearance<bladeLength())hand[6]=Math.min(hand[6],Math.asin(clearance/bladeLength()))
   }
   return
 }
 const dive=p.bootDive,bounce=p.boundOff,dodge=p.airDodge;
 if(dive||bounce||dodge){
   const d=Math.max(0,t-(dive||bounce||dodge).at);
   const q=dive?settle01(d/.082):bounce?1-settle01((d-.042)/.236):Math.sin(clamp(d/.17,0,1)*Math.PI);
   const w=dive?.22+.78*settle01((d+.002)/.037):q;
   const stamp=dive?settle01((d-.043)/.047):0;
   const gather=dive?Math.sin(Math.PI*settle01(d/.092)):0;
   m.s={...m.s,steel:0};m.flip=0;
   climbSpine(m,dodge?27:0,dodge?-116:dive?-151+24*gather:-122,dodge?.81:dive?-.19+gather*(sil?.67:.42):.17,dodge?-.47:dive?.42-.38*gather:.14,w);
   if(dodge){
     boot(near,-18,-104,.71,w);boot(far,-104,-84,1.24,w);
     arm(hand,m.sx+44,m.sy+24,w);off(-71,-24,w)
   }else{
     boot(near,dive?lerp(35,7,stamp):33,dive?lerp(-83,-22,stamp):-58,dive?.38*(1-stamp):.18,w);
     boot(far,sil?-40:-60,dive?-94-8*gather:-73,1.04,w);
     arm(hand,m.sx+(dive?65:47),m.sy+(dive?-34:21),w);
     off(sil?-42:-73,dive?-42:19,w)
   }
   return
 }
 if(p.runOut&&p.ground&&age>=0){
   const w=1-settle01((age-.047)/.24);
   // The free arm finishes later than the foot, without moving the
   // supporting ankle. The other hand stays on its painted hilt.
   off(sil?10:-74,sil?50:-8,w);
   if(!m.s.steel)arm(hand,m.sx+33,m.sy+42,w);
   m.nod+=w*(sil?.155:-.083)
 }
}
function paintAirAction(p){
 if(oldExposures||p.wet||p.hurt||p.toll||p.vine||p.grip||p.fire||p.charging)return false;
 if(!airborneBlade(p)&&!p.airDodge&&!p.bootDive&&!p.boundOff&&
    !(p.runOut&&p.ground&&!p.dash&&!p.attack&&!guarding(p)&&!poseAim(p)))return false;
 airStreaks(p)
 return driveFigure(p,airPose)
}
function airStreaks(p){
 if(p.bootDive||p.airDodge){
   const u=p.bootDive?lerp(.018,.108,settle01((T-p.bootDive.at-.065)/.062)):.074,x=p.x,y=p.y-76;
   for(let i=-2;i<=2;i++){
     const c=1-abs(i)*.27;
     line(x-17*i,y+i*8,x-17*i-p.vx*u*c,y+i*8-p.vy*u*c,
       i===0?'#fff6c291':i%2?'#9df7ff76':'#ffd46373',i%2?2:3)
   }
 }
}

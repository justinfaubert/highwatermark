// Normalised times, hand relative to shoulder, blade pitch, trunk pitch,
// compression and forward transfer. The first stroke cuts from the ear,
// the return gathers underneath, the third extends through the point.
// The fist is never detached from the blade, including during hit stop.
const calligraphy=[
 [[0,49,33,-.88,0,0,0],[.076,48,-15,-1.48,-.14,3,-.24],
  [.185,86,8,-.085,.09,9,.7],[.37,76,40,.48,.19,16,1],
  [.53,52,58,.86,.2,16,.86],[.76,28,56,.69,-.01,6,.16],
  [1,31,52,.69,0,4,.1]],
 [[0,31,52,.69,0,4,.1],[.072,38,58,.86,.06,13,.03],
  [.182,81,29,-.035,.16,13,.8],[.37,79,-25,-.63,.092,3,1],
  [.52,53,-53,-1.38,-.11,-5,.54],[.76,30,-8,-.65,-.06,1,.12],
  [1,31,-5,-.68,-.03,2,0]],
 [[0,31,-5,-.68,-.03,2,0],[.095,23,33,-.22,-.19,9,-.31],
  [.216,89,9,.013,.31,24,1.16],[.41,90,9,.024,.37,26,1.32],
  [.56,86,12,.046,.33,24,1.22],[.76,37,36,.27,.12,9,.31],
  [1,49,33,-.88,0,0,0]],
 [[0,29,-9,-.65,0,0,0],[.12,17,21,-.18,-.25,16,-.59],
  [.24,-9,28,-.12,-.2,27,-.55],[.34,42,27,.02,.14,24,.23],
  [.432,93,6,0,.42,30,1.55],[.58,90,5,-.05,.39,31,1.4],
  [.75,75,11,-.14,.24,19,.86],[.91,27,36,.27,0,6,-.05],
  [1,49,33,-.88,0,0,0]]
];
function gesture(table,t){
 let j=1;
 while(j<table.length-1&&t>table[j][0])j++;
 const a=table[j-1],b=table[j],pre=table[j-2]||a,post=table[j+1]||b;
 const d=b[0]-a[0],q=clamp((t-a[0])/d,0,1),v=q*(1-q);
 const result=[];
 for(let k=1;k<b.length;k++){
   const enter=(b[k]-pre[k])*d/(b[0]-pre[0]),leave=(post[k]-a[k])*d/(post[0]-a[0]);
   result.push(soften(a[k],b[k],q)+v*((1-q)*enter-q*leave))
 }
 return result
}
function bladeMotion(p,s,dt){
 const q=p.attack?clamp(1-p.attack/p.attackTime,0,1):0;
 const recoil=T-(p.blockedAt??-10);
 const recoilWeight=recoil>=0&&recoil<.22?Math.sin(Math.PI*recoil/.22):0;
 const guard=s.brace;
 const beat=Math.sin(T*2.84);
 let x=49+12*guard+2*beat-15*recoilWeight,y=33-14*guard+beat*2+recoilWeight*(p.blockLine||0)*23;
 let angle=-.88-.66*guard+.045*beat-.21*recoilWeight;
 let pitch=-.12*guard,sink=guard*8,thrust=-.1*guard;
 if(p.attack){
   const flying=airborneBlade(p);
   const target=gesture(flying?skyCuts[p.flightCut.kind]:calligraphy[p.finish?3:p.combo-1],q);
   const high=(flying?0:p.cut||0)*settle01(q/.16)*(1-settle01((q-.59)/.32));
   [x,y,angle,pitch,sink,thrust]=target;
   angle+=high*.42;y+=25*high;
   sink+=high*7;
   if((p.counter||p.bound)&&q<.48){
     const meet=1-settle01((q-.18)/.30);
     x=lerp(x,77,meet);y=lerp(y,14+36*p.cut,meet);
     angle=lerp(angle,-.37+.61*p.cut,meet);
     // The bind can be awarded on the first tick. Hit stop must show
     // crossed steel even when the blade had been put away.
     if(q<=.18){
       s.gripX=x;s.gripY=y;s.yaw=angle;s.steel=1
     }
   }
 }
 // The incoming arc inherits the velocity and position of the hand that
 // just delivered the previous blow, even if a queued cut skips recovery.
 if(!p.attack&&!guard&&p.combo&&p.combo<3){
   const settle=1-settle01((T-p.last-p.attackTime-.12)/.31);
   const prev=calligraphy[p.combo-1].at(-1);
   x=lerp(x,prev[1],settle);y=lerp(y,prev[2],settle);angle=lerp(angle,prev[3],settle)
 }
 const f=p.attack?1-Math.exp(-dt*92):1-Math.exp(-dt*34);
 s.gripX+=clamp((x-s.gripX)*f,-14,14);s.gripY+=clamp((y-s.gripY)*f,-15,15);
 s.yaw+=clamp((angle-s.yaw)*f,-.34,.34);
 s.extend=lerp(s.extend,thrust,f);s.shift=lerp(s.shift,sink,f);
 s.body=lerp(s.body,pitch,f);
 s.reach=lerp(s.reach,thrust+.4*guard,f)
}
function swordGrip(m){
 const s=m.s,dx=s.gripX,dy=s.gripY,k=Math.min(1,91/(Math.hypot(dx,dy)||1));
 // Roll the point clear of the floor at the bottom of a low cut.
 // The wrist and the entire tip trail use the same constrained pitch.
 const y=m.sy+dy*k;
 let angle=s.yaw;
 if(angle>0&&s.air<1){
   const room=Math.max(0,-y-9),n=bladeLength();
   if(room<n){
     const limit=Math.asin(room/n);
     angle-=Math.max(0,angle-limit)*(1-s.air)
   }
 }
 return [m.sx+dx*k*m.sideways,y,angle]
}
function edgePosition(p,m,arm){
 const r=arm[6],x=arm[4],y=arm[5],length=bladeLength(p);
 return [x,y,x+(length*Math.cos(r)+7*Math.sin(r))*m.sideways,y+length*Math.sin(r)-7*Math.cos(r)]
}
function bladeLength(p){
 return (inFulling()?135:143)+(worn('saber')?11:0)
}
function silkEdge(p,m,arm){
 const n=bladeLength(p),sil=which==='silvio',wrapped=inFulling(),starIron=worn('saltEdge');
 const colour=starIron?'#dd9bff':sil?'#8ffbf9':'#ffd16d';
 const brass=wrapped?'#e7bd78':sil?'#70dadc':'#ffb438';
 const aura=clamp(m.s.steel*1.28,0,1);
 if(aura<.04)return;
 const x=arm[4],y=arm[5],r=arm[6];
 g.save();g.translate(x,y);g.scale(m.sideways,1);g.rotate(r);g.globalAlpha*=aura;
 const draw=clamp((aura-.05)*1.2,0,1);
 g.scale(draw,1);
 const metal=g.createLinearGradient(10,0,n,0);
 const roll=.46+.25*Math.sin(T*4-r);
 metal.addColorStop(0,wrapped?'#764328':'#6c667b');
 metal.addColorStop(roll-.18,wrapped?'#e9ceaa':'#cde2f3');metal.addColorStop(roll,'#fffdf0');
 metal.addColorStop(roll+.18,wrapped?'#cca580':colour);metal.addColorStop(1,'#fefef0');
 g.beginPath();g.moveTo(13,-6);g.quadraticCurveTo(n*.81,1,n,-7);
 g.quadraticCurveTo(n-8,8,18,7);g.closePath();g.strokeStyle='#291c36';g.lineWidth=3;g.stroke();g.fillStyle=metal;g.fill();
 g.beginPath();g.moveTo(18,4);g.quadraticCurveTo(n*.79,7,n-2,-5);g.strokeStyle='#ffffee';g.lineWidth=2.3;g.stroke();
 line(22,-2,n*.69,0,wrapped?'#a56b4c':'#646487',1.6);
 if(wrapped)for(let i=20;i<n-9;i+=8)line(i+4,-3,i,4,'#9a684a',1.5);
 line(-21,0,18,0,'#211435',9);line(-19,-1,17,-1,'#8a452c',5);
 line(14,-15,14,16,'#3b1429',8);line(14,-14,14,15,brass,5);
 g.beginPath();g.moveTo(14,15);g.quadraticCurveTo(-16,22,-18,0);
 g.strokeStyle='#421536';g.lineWidth=6;g.stroke();g.strokeStyle=brass;g.lineWidth=3;g.stroke();
 rivet(-20,0,5,brass);rivet(14,-14,4,cream);rivet(18,0,3,starIron?'#8900d9':'#006d8c');
 g.restore()
}
// A short history of actual grip and tip sockets. Each pair belongs to
// world space, so the wake stays behind through a lunge or a retreat.
function keepSteel(p){
 if(!p.attack||p.wet||p.dash){if(p.traces)p.traces=null;return}
 const m=bodyMass(p,p.stride),arm=armsFor(m,p,false);
 const pt=edgePosition(p,m,arm);
 if(!p.traces||p.traceSwing!==p.swing){p.traces=[];p.traceSwing=p.swing}
 const trail=p.traces;
 if(trail.length===10)trail.shift();
 trail.push([p.x+pt[0]*m.k*p.face,p.y+pt[1]*m.k,p.x+pt[2]*m.k*p.face,p.y+pt[3]*m.k,T])
}
function drawRibbon(p,m,tip){
 const trail=p.traces;
 if(!p.attack||!trail||trail.length<2)return;
 const q=m.q,drive=settle01(q/.14)*(1-settle01((q-.48)/.28));
 if(drive<.01)return;
 const hue=inFulling()?'#ffc973':p.finish?'#fff392':p.linked?'#8bfbff':worn('saltEdge')?'#e5a5ff':'#92edff';
 const alpha=g.globalAlpha*drive;
 g.save();g.lineJoin=g.lineCap='round';
 for(let i=1;i<trail.length;i++){
   const [a,b,x,y]=trail[i-1],[c,d,u,v]=i===trail.length-1?tip:trail[i];
   const f=i/trail.length,w=.16+.48*f;
   g.globalAlpha=alpha*f*.23;
   poly([[x,y],[u,v],[lerp(u,c,w),lerp(v,d,w)],[lerp(x,a,w),lerp(y,b,w)]],hue);
   g.globalAlpha=alpha*f*.28;line(x,y,u,v,hue,3+7*f);
   g.globalAlpha=alpha*f;line(x,y,u,v,cream,1+2*f);
   if(p.linked||p.combo===3)line(lerp(x,a,.18),lerp(y,b,.18),lerp(u,c,.18),lerp(v,d,.18),hue,1.1)
 }
 g.globalAlpha=alpha;
 const [, ,u,v]=tip;
 shine(u,v,p.finish?35:18,hue+'b0');
 star(u,v,p.finish?10:5,cream);g.restore()
}

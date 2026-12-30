// Lantern kites defend the empty space between the viaduct piers.
// Their resting positions sit on three different lines through the wood.
// Leave room for a run beneath the first swing and above the upper flock.
const kiteNests=[
 [6010,274,0],[6792,278,1],[7920,348,0],[8945,240,1],
 [6570,-489,1],[7720,-706,0],[8635,-1030,1]
];
function nestKites(){
 for(let i=0;i<kiteNests.length;i++){
   const [x,y,plume]=kiteNests[i];
   // A separate id keeps patrols from perturbing later combat rolls.
   const hp=plume?7:6;
   list.push({type:'kite',x,y,vx:0,vy:0,w:110,hp,max:hp,face:-1,dead:false,
     id:i,seed:i*1.74,plume,aim:Math.PI,lift:0,flash:0,wind:0,swoop:0,stun:0,
     age:0,clock:0,cool:0,phase:'idle'})
 }
}
function kiteDefeated(e){
 recordNote('lantern');
 if(!list.some(k=>!k.dead&&k.type==='kite'&&k.id<4)&&!flags.kitePin){
   flags.kitePin=true;prize('Pilot’s pin');beep('pickup')
 }
}
fieldNotes.lantern=['Lantern kites',
 'She used to put a lamp in the upstairs window and wait for one to come courting. I slept with my shoes on.',
 'A pilot puts a mirror in his cap to turn the birds away. My father wore one in the house.'];
function foldKite(e){
 e.wind=e.swoop=0;e.vx*=e.lift?1:.14;e.vy*=e.lift?1:.14;
 setPhase(e,'rest',e.lift?.82:.48)
}
function carryWing(e,dt){
 e.lift=Math.max(0,e.lift-dt);
 e.x=clamp(e.x+e.vx*dt,55,span()-55);
 e.y=clamp(e.y+e.vy*dt,inWood()?-2275:92,rooms[place].floor-48);
 e.vy+=dt*1980;e.vx*=Math.exp(-.61*dt);
 if(!e.lift){e.vx*=.31;e.vy*=.11;setPhase(e,'rest',.37)}
}
function kiteStep(e,dt){
 if(e.hitAt===T)return; // Hold the actual contact through hit stop.
 e.flash=Math.max(0,e.flash-dt);
 if(e.lift>0){carryWing(e,dt);return}
 const [x,y]=kiteNests[e.id],p=hero,dx=p.x-e.x,dy=p.y-74-e.y;
 const open=!p.vine&&!p.grip&&!p.washBack&&!p.hurt&&!p.runningIn;
 const canSee=open&&abs(p.x-x)<(e.id===1?257:408)&&abs(p.y-74-y)<(e.plume?193:164);
 if(e.phase==='rush'){
   e.swoop=clamp(e.age/e.span,.01,1);
   const hit=!e.spent&&open&&abs(dx)<67&&abs(dy)<78;
   if(hit){
     e.spent=true;
     if(p.airDodge&&p.inv>0){
       p.cool=0;p.turnUsed=false;p.airDodge.clean=true;
       p.airDodge.vx=p.face*Math.max(700,abs(p.airDodge.vx));
       freeze=Math.max(freeze,.044);beep('tink');ring(e.x,e.y,64,cream,.165)
     }else damagePlayer(e.x,1,e)
   }
   if(e.cool<=0||e.y>564&&e.vy>0)foldKite(e)
 }else if(e.phase==='wind'){
   // The flash in its throat is the last instant it can correct course.
   e.wind=clamp(e.age/e.span,0,1);
   if(e.wind<.53){
     e.aim=Math.atan2(dy+clamp(p.vy*.055,-58,58),dx+clamp(p.vx*.103,-98,98));
     e.face=Math.sign(Math.cos(e.aim))||e.face
   }
   e.vx=-58*Math.cos(e.aim);e.vy=-41+Math.sin(e.age*15)*23;
   if(e.cool<=0){
     const speed=e.plume?915:790;
     e.wind=0;e.swoop=.01;e.spent=false;
     e.vx=speed*Math.cos(e.aim);e.vy=speed*Math.sin(e.aim);
     setPhase(e,'rush',.5);beep('rush');SFX.play('wings',{x:clamp((e.x-p.x)/475,-1,1),kite:true})
   }
 }else{
   const t=T*1.94+e.seed;
   const targetX=x+29*Math.sin(t*.71),targetY=y+21*Math.sin(t);
   const drag=1-Math.exp(-dt*7);
   e.vx=lerp(e.vx,clamp((targetX-e.x)*4,-325,325),drag);
   e.vy=lerp(e.vy,clamp((targetY-e.y)*4,-350,350),drag);
   if(e.stun>0){e.vx+=e.recoil*dt*9;e.recoil*=.92}
   if(abs(dx)>47)e.face=Math.sign(dx);
   if(e.phase==='rest'&&e.cool<=0)setPhase(e,'idle',.36);
   if(canSee&&e.phase==='idle'&&e.cool<=0&&abs(e.y-y)<68&&abs(e.x-x)<128){
     e.aim=Math.atan2(dy,dx);
     setPhase(e,'wind',e.plume?.566:.73);beep('enemy')
   }
 }
 e.x+=e.vx*dt;e.y=Math.min(573,e.y+e.vy*dt)
}
function drawKite(e){
 if(e.dead&&e.age>.28)return;
 g.save();
 if(e.dead){
   const q=e.age/.28;
   g.globalAlpha*=1-q*q;
   g.translate(e.x,e.y+q*q*77);g.rotate(-e.face*q*1.6);g.translate(-e.x,-e.y)
 }
 paintLanternKite(e);g.restore();
 if(!e.dead&&e.hp<e.max){
   for(let i=0;i<e.max;i++){
     const x=e.x+(i-(e.max-1)/2)*10;
     const y=e.y+56;
     poly([[x-5,y],[x,y-6],[x+5,y],[x,y+6]],'#0f0923');
     poly([[x-3,y],[x,y-4],[x+3,y],[x,y+4]],i<e.hp?(i<3?gold:cream):'#4b385d')
   }
 }
}
function crownGlint(p){
 if(p.ground||p.dash||p.vine||p.grip||p.toll||p.hurt||p.washBack||p.cool>0||!airField(p))return;
 const {mark}=heelLine(p,Number(held('right'))-Number(held('left')));
 if(!mark)return;
 g.save();g.translate(mark.x,crownHeight(mark)-10);
 // The pale centre remains visible where the kites' gold veins cross it.
 const r=11+1.4*Math.sin(T*16);
 shine(0,0,26,'#ffd138bb');
 g.lineWidth=5.3;g.lineJoin='round';g.strokeStyle='#110917';
 poly([[0,-r*1.35],[4,-4],[17,0],[4,4],[0,r],[-4,4],[-17,0],[-4,-4]],'#ffb31a');
 g.stroke();g.fill();
 poly([[0,-r],[2,-2],[11,0],[2,2],[0,r*.71],[-2,2],[-11,0],[-2,-2]],'#fffdd2');
 g.restore()
}
function pilotPin(x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);
 for(const d of [-1,1]){
   line(d*4,1,d*13,-6,'#342145',6);
   line(d*3,0,d*13,-6,'#ffb739',3);
   line(d*2,4,d*10,0,'#fff9a9',2)
 }
 gem(0,0,10,'#21183e');gem(0,0,8,gold);gem(0,0,5,'#10b9ff');
 gem(-1,-2,3,cream);g.restore()
}

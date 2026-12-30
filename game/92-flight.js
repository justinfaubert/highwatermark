// A travelling spring. Speed gathered in a run, a dive or a swing can buy
// one change of direction in the air. Empty air on its own buys nothing.
const wheelSpeed=468;
const inHighAir=p=>p.y<95||p.runway>0&&!p.ground||p.x>=4710&&p.x<9740;
function freeStride(p,hor,dt,run){
 const high=inHighAir(p);
 const full=high&&hor&&hor*run>=349&&!p.strolling;
 if(!full||hor*p.vx<0){p.runway=0;return run}
 if(p.ground)p.runway=Math.min(1,(p.runway||0)+dt*1.34);
 const speed=abs(run)+188*settle01(((p.runway||0)-.19)/.81);
 return hor*speed
}
function canWheel(p){
 return !p.turnUsed&&!p.wallTime&&!p.ground&&!p.dash&&!p.grip&&!p.vine&&!p.tuck&&
    !p.grace&&!p.washBack&&(p.vy>973||abs(p.vx)>=wheelSpeed&&p.vy>=-740)
}
function wheel(p,hor){
 // Redirect part of the falling speed into the horizontal, and the run
 // into lift. A late turn pulls the body through rather than stalling.
 const dir=hor||Math.sign(p.vx)||p.face,fall=clamp(p.vy/1390,0,1);
 const load=clamp((abs(p.vx)-486)/452,0,1);
 const back=dir*p.vx<0;
 p.face=dir;
 p.vx=dir*(back?451:clamp(500+load*260+225*fall,504,932));
 p.vy=-750-168*load-97*fall;
 p.turnUsed=true;p.buffer=p.kickFloat=p.kickLock=p.pushOff=p.grace=0;
 p.tuck=.41;p.swingCarry=.44;p.launchAt=T;p.vineExit=null;
 if(p.gait)p.gait.rollFace=dir;beep('rush');
 for(let k=0;k<11;k++)fx(p.x,p.y-31,-dir*(73+14*k),27+18*k,.29,'grit',k%2?cream:gold,2+k%3)
}
function runAir(p,hor,dt,target){
 // Preserve horizontal velocity when the player follows a line. Reverse
 // input is a deliberate brake. Letting go trades distance for control.
 if(!p.ground){
   const next=hor?target:0;
   const rate=hor*p.vx<0?8.8:!hor?2.7:abs(p.vx)>abs(target)?.72:8;
   p.vx=lerp(p.vx,next,1-Math.exp(-dt*rate))
 }else{
   const coasting=p.vx*hor>0&&abs(p.vx)>abs(target)+34;
   const rate=!hor?19:p.vx*hor<0?15:coasting?4.55:20;
   p.vx=lerp(p.vx,target,1-Math.exp(-dt*rate))
 }
}
function springOff(p){
 // Fresh moss returns more energy than stone. A jump buffered before
 // impact uses the stored landing speed even when the release is short.
 const impact=p.impactSpeed||0;
 if(impact<980||!(T-p.impactAt<.143)||!inHighAir(p))return 0;
 const mat=pathMaterial(p),lift=mat==='moss'?360:mat==='wood'?224:mat==='soil'?172:85;
 return lift*settle01((impact-980)/355)
}

// Distant swifts ride a column of air over the viaduct. The flock and
// the observatories separate under parallax when the player drops.
function paintSwifts(rise){
 if(rise<450)return;
 const width=frameWidth();
 g.save();g.globalAlpha=.86*settle01((rise-450)/350);
 for(let i=0;i<7;i++){
   const u=((T*(23+i%2)+i*85+width-forestLeft()*.089)%(width+350)+(width+350))%(width+350)-126;
   const y=174+Math.cos(T*.83+i)*27+Math.sin(T*.28+i*.45)*82+(.16*rise-106);
   const phase=T*6.3+i*1.79,wing=3+Math.sin(phase)*3.2+Math.sin(T*.74)*2;
   g.save();g.translate(Math.round(u),Math.round(y));g.rotate(Math.cos(T*.81+i)*.25);
   g.scale(.49+(i%3)*.24,.49+(i%3)*.24);
   g.fillStyle=i%3?'#231240':'#f4d494';
   g.beginPath();g.moveTo(0,1);
   for(const [x,h] of [[-11,-5],[-18,-wing],[-9,-wing-1],[2,0],[9,-wing-2],[15,-wing-1],[7,-wing+1],[3,1],[5,3],[0,2],[-5,4]])g.lineTo(x,h);
   g.fill();g.restore()
 }
 g.restore()
}
function paintSlipstream(p){
 const wheel=p.turnUsed&&p.tuck;
 // A fleck of the same light that follows the somersault collects on
 // the rear heel when the run is fast enough. Never pulse the camera.
 if(p.ground&&p.runway&&abs(p.vx)>=wheelSpeed){
   const heel=p.x-27*p.face;
   for(let i=0;i<4;i++){
     const u=(T*5+i*.25)%1;
     const x=heel-p.face*74*u,y=p.y-5-23*u*(1-u)-7*Math.sin(i);
     g.save();g.globalAlpha=1-u;line(x,y,x-p.face*13*(1-u),y,gold,2.5);g.restore()
   }
 }
 const sail=!p.ground&&!p.grip&&!p.vine&&!p.washBack;
 if(!sail||p.dash)return;
 const ready=canWheel(p),speed=dist(p.vx,p.vy);
 if(!wheel&&!ready&&speed<1030)return;
 const x=p.x,y=p.y-78;
 g.save();
 if(ready){
   const foot=x-p.face*26;shine(foot,y+43,23,'#fff59d55');
   star(foot,y+43,4+1.7*Math.sin(T*25),cream)
 }
 // A thin broken spiral from the sash, briefly lit as it turns.
 if(wheel){
   const a=1-p.tuck/.41;
   g.translate(x,y);g.scale(p.gait.rollFace||p.face,1);
   const e=settle01(a)*rad;
   for(let i=0;i<19;i++){
     const t=i/19,t0=(i+1)/19,r=67+20*t;
     g.globalAlpha=(1-t)*Math.sin(a*Math.PI)*.85;
     const u=e-t*3.25,v=e-t0*3.25;
     line(r*Math.cos(u)-55*t,r*Math.sin(u),r*Math.cos(v)-55*t0,r*Math.sin(v),i%4?cream:gold,1.9);
     if(i%3===1)star(r*Math.cos(u)-55*t,r*Math.sin(u),3.3,cream)
   }
 }else if(speed>1040){
   g.globalAlpha=.39*settle01((speed-1040)/392);
   for(let i=0;i<8;i++){
     const q=(4.3*T+i*.31)%1,d=i%2?-1:1;
     const a=x+d*(63+5*i)-p.vx*.15*q,b=y+66-p.vy*.15*q;
     line(a,b,a-p.vx*.018,b-p.vy*.018,i%2?cold:cream,1.5)
   }
 }
 g.restore()
}

// The score is the clock. Keep only the earnings in a save. Stepping out,
// changing rooms or reloading must always leave both feet free.
let lidoDancer=null;
const lidoTurn=h=>lidoDancer&&lidoDancer.home===h&&lidoDancer.runner===hero&&lidoDancer;
function beginLidoDance(h){
 hero.vx=hero.vy=hero.buffer=hero.dodgeQueue=0;hero.face=1;
 hero.stride=null;
 lidoDancer={home:h,runner:hero,since:T,count:0,hit:-10,miss:-10,earned:-10,last:null};
 tipTime=toastTime=0
}
function tickLido(h,dt){
 const d=lidoTurn(h);
 if(!d)return;
 if(local<dt||!hero.ground||held('right')||held('left')||hit('jump')||hit('dash')||hit('up')||abs(hero.x-646)>119)
   lidoDancer=null
}
function tapLidoHeel(h){
 const d=lidoTurn(h),b=lidoBeat(),n=Math.round(b);
 if(!d||T-Math.max(d.hit,d.miss)<.19)return;
 // Let the player leave space between steps. Never credit two taps in
 // one beat, even if an input device alternates key and pad signals.
 if(abs(b-n)>.24||d.last===n){
   d.miss=T;return
 }
 d.hit=T;d.last=n;d.count++;porter.answer(h,d);
 if(d.count===4){
   d.earned=T;
   if(!h.lidoNight.paid){
     h.lidoNight.paid=true;d.tipped=true;
     coins+=4;beep('coin');recordNote('lidoDance')
   }
 }
}

// A low heel step borrowed from the men on the lines. One planted boot,
// a toe brush on the returning foot, then two high steps under the wrists.
function lidoStepPose(p,m,near,far,hand,other){
 const d=lidoDancer,b=lidoBeat(),k=m.k,w=settle01((T-d.since)/.31);
 const sway=Math.sin(Math.PI*(b+.21)),stamp=Math.cos(rad*(b-.08));
 const turn=Math.sin(Math.PI*(b-.16)),sil=which==='silvio';
 const flick=Math.max(0,Math.sin(rad*(b-1.45)/4))**3;
 const accent=Math.max(0,1-(T-d.hit)/.31);
 const rise=Math.max(0,Math.sin(rad*(b-1.6)/8));
 m.s={...m.s,steel:0};
 m.yaw=.52*turn;
 const hip=8*sway-4*rise;
 climbSpine(m,hip/k,(-75+3*stamp+6*accent+2*flick)/k,.08+.15*sway-.23*rise,.06+.19*stamp-.22*rise,w);
 for(const [foot,back] of [[near,false],[far,true]]){
   const u=back?-1:1,carry=Math.max(0,-u*Math.sin(Math.PI*b));
   const pick=carry**1.8;
   const x=u*13-pick*(14*u+6)+14*flick*pick,y=-9-pick*(12+11*flick);
   placeLimb(m,foot,back,true,x/k,y/k,pick*.54,w)
 }
 const lift=(sil?.72:1)*rise;
 placeLimb(m,other,true,false,(hip+35+8*turn)/k,(-91-8*stamp-24*flick+9*accent)/k,0,w);
 placeLimb(m,hand,false,false,(hip-22-9*turn+8*lift)/k,(-80-67*lift-11*flick)/k,0,w)
}
function paintLidoSteps(p){
 return place==='lido'&&lidoTurn(arc.journey.home)&&driveFigure(p,lidoStepPose)
}

function lidoHeelPlates(h,b){
 const d=lidoTurn(h),x=d?hero.x:646,y=d?630:599;
 // A ring closes on the beat. Four actual brass inlays keep the count.
 const distance=abs(b-Math.round(b)),pulse=(1-2*distance)**2;
 g.save();g.translate(x,y);
 const hit=d&&T-d.hit<.28,miss=d&&T-d.miss<.20;
 g.scale(1,.33);
 g.fillStyle='#0b092c90';g.beginPath();g.ellipse(0,0,87,56,0,0,rad);g.fill();
 for(const [r,c,w] of [[76,'#d28756',2],[72,'#ffce75',1],[56+32*distance,miss?'#ff4861':hit?'#ffe885':'#57f7fb',3]]){
   g.beginPath();g.ellipse(0,0,r,r*.64,0,0,rad);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 for(let j=0;j<4;j++){
   const dx=(j-1.5)*25,on=d&&(d.lateStart&&d.count>=d.lateStart+4?d.count-d.lateStart-3:d.count)>j;
   shine(dx,0,12+20*pulse,on?'#ff9525cd':'#29bee984');
   g.fillStyle=on?'#fff98b':miss?'#ff4861':'#68fcff';
   g.beginPath();g.arc(dx,0,5+pulse*3,0,rad);g.fill()
 }
 g.restore();
 if(!d)return;
 if(hit)for(let i=0;i<12;i++){
   const a=(T-d.hit)*2;
   if(a>1)break;
   const u=x+(i%2?1:-1)*(26+4*i)*a;
   const v=604-38*a*(1-a)*(2+i%4);
   star(u,v,1+Math.round(2*(1-a)),i%3?gold:cold)
 }
 // The small confetti cannons are worked by hand from the gallery.
 if(T-d.earned<2.3)for(let i=0;i<54;i++){
   const t=clamp((T-d.earned-.036*(i%8))/2,0,1);
   const dx=(i%2?1:-1)*(120-98*t+Math.sin(4*i+9*t)*24);
   const dy=551-4*t*(1-t)*(95+(i*127)%213)+58*t;
   g.save();g.globalAlpha=clamp((1-t)*4,0,1);g.translate(x+dx,dy);
   g.rotate(i+t*8);g.fillStyle=[cold,'#ff457c',gold][i%3];
   g.fillRect(-4,-1,8,4*Math.cos(i+t*21));g.restore()
 }
 if(mode==='play'){
   const line=d.lateStart&&d.count>=d.lateStart+3&&d.count<=d.lateStart+7?
     d.count===d.lateStart+7?'Tomasín answers':'Four more for Tomasín':T-d.earned<2.2?(d.tipped?'Vera whistles    +4 G':'Vera whistles'):d.count<4?'Tap on the pulse    /    Move to leave':'Move to leave';
   const w=line.length*12+44;
   lacquerStrip(x-w/2,681,w,39);
   pix(line,x,674,2,d.count>=4?gold:cream)
 }
}

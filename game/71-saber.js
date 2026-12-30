// Sheet two begins at 16. Timed exposures rather than one linear filmstrip:
// the wrist travels fast, the passing foot hangs, the point settles.
function exposure(q,frames){
 for(let i=0;i<frames.length;i+=2)if(q<frames[i])return frames[i+1];
 return frames[frames.length-1]
}
function actionCell(name,index,x,y,d,k){
 const [l,t,w,h,cx,base,hx,hy,u,v]=actionAtlas[name][index];
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(d,1);
 g.imageSmoothingEnabled=false;
 g.drawImage(art[name],l,t,w,h,Math.round((l-cx)*k),Math.round((t-base)*k),Math.round(w*k),Math.round(h*k));
 g.restore();
 return [x+(hx-cx)*d*k,y+(hy-base)*k,x+(u-cx)*d*k,y+(v-base)*k]
}
const strokeStrip=[
 // Cross down, gather from below, open the shoulder into the point.
 [.076,4,.158,8,.254,20,.394,21,.55,22,.677,13,.814,24,.928,23,1,0],
 [.073,12,.156,13,.256,22,.406,21,.565,20,.72,8,.837,4,.931,23,1,0],
 [.093,24,.184,25,.297,19,.52,26,.638,11,.706,27,.84,23,.93,1,1,0],
 // Wrap through the back, blade clearing the hips before the final step.
 [.068,16,.144,9,.211,17,.279,18,.356,10,.422,19,.548,26,.659,11,.742,27,.812,15,.905,23,1,0]
];
function saberCell(p,q){
 const f=p.combo-1;
 // Hold steel on steel over the freeze, even for a last-instant counter.
 const line=21+Math.sign(p.cut||0);
 if((p.counter||p.bound)&&q<.31)return line;
 if(p.finish&&p.bound&&q<.54)return p.cut?line:26;
 if(p.turnCut&&q<.138)return q<.065?18:10;
 if(p.finish&&q>=.422&&q<.81){
   if(p.cut<0)return q<.523?20:14;
   if(p.cut>0)return q<.58?22:q<.695?13:15
 }
 if(!p.finish&&p.cut&&q>.153&&q<.43){
   return p.cut<0?(q<.31?20:8):(q<.31?22:13)
 }
 if(f===1&&p.linked&&q<.08)return 24;
 return exposure(q,strokeStrip[p.finish?3:f]||strokeStrip[0])
}
// Two narrow ribbons: the cutting edge and its dimmer reflection. Keep
// the negative space between them clear enough to see the other body.
function edgeLight(p,q,tip){
 const spin=p.finish,thrust=p.combo===3;
 const t=(q-(spin?.21:.075))/(spin?.55:.58);
 if(t<=0||t>=1.19)return;
 const f=p.face,unit=p.h/147,col=worn('saltEdge')?'#f3a3ff':spin||worn('saber')?'#ffce59':'#7eeaff';
 g.save();g.translate(p.x,p.y-p.h*.53);g.scale(f*unit,unit);
 const up=p.combo===2?-1:1;
 const peak=spin?194:thrust?162:151;
 const cut=p.cut||0;
 const end=Math.min(1,t*1.52),start=Math.max(0,t-.4);
 const opacity=clamp(4*(1.12-t),0,1);
 const stroke=(a)=>{
   const u=a-.43;
   if(thrust){
     if(spin)return [peak*Math.sin(a*3.43-.03),-13+u*56*Math.sin(a*6.28)+cut*peak*.38*Math.sin(a*3.15)];
     return [28+peak*Math.min(.94,a*1.94),-1+cut*51*Math.min(1,a*2)+u*16]
   }
   const angle=up*(-1.2+a*2.3)+cut*.53;
   return [peak*Math.cos(angle),114*Math.sin(angle)]
 };
 let prev=stroke(start);
 for(let i=1;i<=22;i++){
   const m=i/22,next=stroke(lerp(start,end,m)),power=Math.sin(m*2.96)*opacity;
   const dir=thrust?1:up,w=power*(spin?17:10);
   g.globalAlpha=.25*power;line(...prev,...next,col,3*w+.2);
   g.globalAlpha=opacity*(.23+.76*m);line(...prev,...next,col,w+.5);
   line(prev[0],prev[1]-dir*w*.24,next[0],next[1]-dir*w*.24,cream,1+w*.19);
   if(p.linked||spin)line(prev[0]*.91,prev[1]+dir*(w+6),next[0]*.91,next[1]+dir*(w+6),spin?cold:gold,1+w*.075);
   prev=next
 }
 g.restore();
 const k=Math.max(0,1-abs(t-.41)*2.5);
 if(k>0){shine(tip[2],tip[3],27*k,col+'bc');star(tip[2],tip[3],8*k,cream)}
}
function paintSaber(p){
 if(p.wet||p.dash||p.toll||p.fire||p.charging||p.climb||p.bind||p.sneak||peaceful()||poseAim(p))return false;
 const q=p.attack?1-p.attack/p.attackTime:0,guard=guarding(p);
 const stride=p.walk*1.84;
 let frame,shift=0,bob=0;
 if(p.hurt>0){
   if(!inFulling()&&!p.ready)return false;
   frame=p.hurt>.078?7:5;shift=-6
 }else if(p.attack){
   frame=saberCell(p,q);
   shift=(p.combo===3?17:9)*Math.sin(Math.PI*q);
   if(p.finish&&p.cut<0&&q>.42&&q<.81)bob=-6
 }else if(guard){
   const age=T-p.blockedAt;
   if(age<.18){frame=age<.116?6:5;shift=-9*Math.sin(age*17)}
   else if(abs(p.vx)>52)frame=[0,1,2,3][Math.floor(stride*(p.vx*p.face<0?-8:8))&3];
   else frame=p.guard<.034?0:5
 }else if(p.ready>0&&p.ground){
   if(p.pivot)frame=exposure(p.pivot.time/.142,[.22,18,.51,10,.75,19,1,0]);
   else if(p.ready<.42)frame=23;
   else if(p.land>.042)frame=24;
   else if(abs(p.vx)>54){
     const step=Math.floor(stride*8)&7;
     frame=[28,1,29,3,30,1,31,3][step];bob=-Math.round(2*Math.sin(step*Math.PI/2))
   }else{
     // Transfer between a closed and an open guard once per breath.
     const breath=.5+.5*Math.sin(T*3.9);
     frame=breath<.14?1:0;shift=2*breath
   }
 }else return false;
 if(!oldExposures)return driveFigure(p);
 const n=frame<16?which+'Tempo':which+'Reel',k=p.h/(frame<16?237:247);
 const points=actionCell(n,frame%16,p.x+shift*p.face,p.y+bob,p.face,k);
 const [x,y,u,v]=points;
 if(inFulling()||worn('saber')||worn('saltEdge')){
   // A cloth-bound practice tip; spare the gold cup and fingers.
   const color=inFulling()?cream:worn('saltEdge')?'#ed9eff':gold;
   const flexible=[4,8,16,17,18,29].includes(frame);
   if(!flexible){
     line(lerp(x,u,.35),lerp(y,v,.35),lerp(x,u,.89),lerp(y,v,.89),color,inFulling()?2.3:1.6);
     if(inFulling())for(let i=5;i<=8;i++){
       const t=i*.101;
       line(lerp(x,u,t)-1,lerp(y,v,t)-1,lerp(x,u,t)+1,lerp(y,v,t)+1,'#b88057',1)
     }
   }else if(!inFulling())shine(u,v,14,color+'8e')
 }
 if(worn('shuttle'))drawShuttle(p,x,y);
 if(p.attack)edgeLight(p,q,points);
 return true
}

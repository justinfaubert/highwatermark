// The blue fish on Mara's cup points the way the water was moving. Carry
// one sample through a door. A poured current belongs to the basin instead.
function useCurrentCup(){
 const p=hero,t=arc.liria,x=p.x,y=p.y-p.h*.5;
 if(t.stream&&T-t.stream.at<2.2){note('Let it settle',.8);return}
 if(!t.sample){
   // A still swimmer scoops the local flow. At speed a kick or dash can
   // load the cup even across the grain of the current.
   const [u,v]=current(x,y),dx=u+p.vx*.48,dy=v+p.vy*.48;
   const r=dist(dx,dy);
   if(r<25){hint('Kick or swim to catch a stronger current.',2);return}
   const force=clamp(160+r*.85,200,520);
   t.sample={u:dx*force/r,v:dy*force/r};
   beep('cup');note('Current caught',1.1);burst(x,y,12,cold,110)
 }else{
   const {u,v}=t.sample,s=dist(u,v);
   t.stream={x:x+u*42/s,y:y+v*42/s,u,v,at:T};
   t.sample=null;noticeTime=0;beep('splash');ring(x,y,57,cold,.32);
   if(surface>0&&p.y-surface<205)impulse(x,clamp(v,-370,370))
 }
}
function streamStrength(j){
 const age=T-j.at;
 return clamp(age*12,0,1)*clamp((2.2-age)*1.45,0,1)
}
// Stream function in the jet's local frame: transverse distance times
// (1 - radius²)^3. Its derivatives produce a fast core and two return
// currents. Both fade to zero at the edge. All samples use the same clock.
function cupFlow(j,x,y){
 const s=dist(j.u,j.v),nx=j.u/s,ny=j.v/s;
 const dx=x-j.x,dy=y-j.y;
 const a=(dx*nx+dy*ny)/268,b=(dy*nx-dx*ny)/145;
 const h=1-a*a-b*b;
 if(h<=0)return [0,0];
 const f=streamStrength(j)*h*h;
 const core=f*(h-6*b*b),side=f*6*a*b*145/268;
 return [j.u*core-j.v*side,j.v*core+j.u*side]
}
function drawCupFlow(j){
 const s=dist(j.u,j.v),nx=j.u/s,ny=j.v/s;
 g.save();
 // A bright core and two rows of amber bubbles show which way
 // the return runs. The streaks sample the jet's local velocity.
 for(let i=0;i<193;i++){
   const b=(i*23.93)%231-115,rateX=abs(b)<58?s*.61:-s*.28;
   const a=((i*67.81+(T-j.at)*rateX)%466+466)%466-233;
   const x=j.x+a*nx-b*ny,y=j.y+a*ny+b*nx;
   if(surface>0&&y<=surfaceAt(x))continue;
   const [u,v]=cupFlow(j,x,y),rate=dist(u,v);
   if(rate<13)continue;
   const k=Math.min(.061,17/rate);
   g.globalAlpha=clamp(rate/195,.13,.75);
   line(Math.round(x-u*k),Math.round(y-v*k),Math.round(x),Math.round(y),u*nx+v*ny>0?cold:gold,1+i%2);
   g.fillStyle=cream;g.fillRect(Math.round(x),Math.round(y),2,2)
 }
 g.restore()
}
function cupHud(){
 const t=arc.liria,sample=t.sample,j=t.stream;
 const action=j?'Flow':sample?'Pour':'Catch';
 const key=controller?'Y':'E';
 const label=focus?'':(j||wasTouch?'':key+' ')+action;
 if(!focus){
   g.fillStyle='#030619c2';g.fillRect(657,16,141,38);
   pix(label,666,28,2,cold,'left')
 }
 drawCup(771,47,!!sample);
 if(sample||j){
   const {u,v}=sample||j,r=dist(u,v);
   g.save();g.translate(771,79);g.rotate(Math.atan2(v,u));
   const w=12+r/65;
   line(-w,0,w,0,ink,7);line(-w,0,w,0,cream,3);
   poly([[w-7,-7],[w+5,0],[w-7,7]],gold);
   g.restore()
 }
}

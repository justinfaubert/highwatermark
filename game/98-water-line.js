// A hanging load, driven in fractions of the span so classic and wide
// have identical play. Positive angle means the load trails the trolley.
// Gravity and line tension accelerate the load even after the hand lets go.
const waterLine=(()=>{
 let q;
 const brake=.46,dock=.13,reach=.946;
 const landing=()=>q.x+q.v*q.v/(2*brake);
 function begin(practice){
   hero.vx=0;taleTouch=false;tale.act='pail';tale.t=0;
   q={practice,x:0,v:0,angle:0,spin:0,left:1,water:1,spill:0,armed:false,moving:false,grip:false,
     end:'',delay:0,win:false,drop:0};
   tipTime=toastTime=0;setMode('tale')
 }
 function leave(){
   taleTouch=false;tale.act=null;setMode('play');
   if(!q.practice&&q.end)porter.settle(q.win);
   else if(!q.win&&q.end)note('Fill it again at the sea wall.',2);
   else if(q.win)note('Cold run   /   Try the hot order.')
 }
 function finish(msg,win=false){
   q.end=msg;q.win=win;q.delay=win?1.1:1.6;
   SFX.play(win?'lock':'kettle')
 }
 function step(dt){
   tale.t+=dt;
   if(any('pause','dash')){if(q.moving&&!q.practice&&!q.end)q.end='Stopped';return leave()}
   if(q.delay>0){if((q.delay-=dt)<=0)leave();return}
   const down=held('jump')||held('use')||taleTouch;
   if(!down)q.armed=true;
   if(!q.armed)return;
   if(!q.moving&&!down)return;
   q.moving=true;
   if(down!==q.grip){
     q.grip=down;
     if(q.v>.01||down)SFX.play(down?'wetCuff':'eveningStep',{strength:.46})
   }
   q.left=Math.max(0,q.left-dt/10);
   // The spliced length sags under load. Entering and leaving the dip
   // changes the effective pull. The sprung brake has a fixed drag.
   const old=q.v,drive=.55+.18*Math.cos(q.x*Math.PI);
   q.v=clamp(q.v+(down?drive:-brake)*dt,0,.38);
   q.x=Math.min(1,q.x+dt*(q.v+old)*.5);
   const acceleration=(q.v-old)/dt;
   q.spin+=dt*(acceleration*10.8*Math.cos(q.angle)-27*Math.sin(q.angle)-1.24*q.spin);
   q.angle+=q.spin*dt;
   q.spill=Math.max(0,abs(q.angle)+abs(q.spin)*.042-.345);
   q.water=Math.max(0,q.water-q.spill*3*dt);
   if(q.spill&&tale.t>=q.drop){
     SFX.play('wetCuff',{strength:.44,side:q.x-.5});q.drop=tale.t+.33
   }
   if(q.water<.75)finish('Too much over the rim. Space the pulls out.');
   else if(!q.left)finish('Gone cold. Give it a longer pull.');
   else if(q.x===1||q.x>=reach&&!q.v){
     if(q.v>dock)finish('Too fast. Let go before the last brass bead.');
     else if(abs(q.angle)>.36)finish('She missed the handle. Watch the swing.');
     else finish(q.practice?'Soft landing':'Lidia has the handle',true)
   }
 }
 function pail(w){
   g.drawImage(art.porterDrum,1106,539,343,449,-w/2,-w*.05,w,w*449/343)
 }
 function wheel(x,y,r,a){
   g.save();g.translate(x,y);g.rotate(a);
   for(const [s,c] of [[1.08,'#20122b'],[1,'#a45027'],[.87,'#ffd485'],[.78,'#3e2231'],[.39,'#b76437'],[.22,cream]]){
     g.fillStyle=c;g.beginPath();g.arc(0,0,r*s,0,rad);g.fill()
   }
   for(let i=0;i<6;i++){g.rotate(rad/6);line(.36*r,0,.79*r,0,'#e9984a',2)}
   g.restore()
 }
 function paint(fw){
   const a=art.porterBay,w=fw,y=fw*a.naturalHeight/a.naturalWidth,top=(720-y)*.46;
   g.save();g.imageSmoothingEnabled=true;
   g.fillStyle='#050a1c';g.fillRect(0,0,fw,720);
   g.drawImage(a,0,top,w,y);
   const left=.135*w,len=.73*w;
   const point=u=>[left+len*u,top+y*(.325-.119*u+.17*u*(1-u))];
   const x0=point(0),x1=point(1),[x,v]=point(q.x);
   // Two wound strands. The direction of the falls can be read in
   // silhouette. Brass stop, last marker, and a cuff-only coast forecast.
   for(const [dy,colour,size] of [[2,'#180827',7],[1,'#a24e2c',4],[-1,'#ffe59c',1.5]]){
     g.beginPath();
     for(let i=0;i<=48;i++){const [x,v]=point(i/48);g.lineTo(x,v+dy)}
     g.lineWidth=size;g.strokeStyle=colour;g.stroke()
   }
   for(let i=0;i<86;i++){
     const [u,b]=point(i/86);
     line(u-1,b+3,u+2,b,'#622831',1.5)
   }
   for(const u of [.25,.50,.75,.812]){
     const [x,v]=point(u);gem(x,v,u>.8?10:5,u>.8?gold:'#cca073')
   }
   // The reach of the catcher, visible with or without the cuff.
   const [t,m]=point(reach);
   line(t,m+8,x1[0],x1[1]+8,'#4b211f',7);
   line(t,m+6,x1[0],x1[1]+6,'#ffce83',3);
   wheel(...x0,18,21*q.x);wheel(...x1,19,21*q.x);
   const coasting=landing(),fit=coasting>=reach&&coasting<=1+dock*dock/(2*brake);
   if(worn('tideCuff')&&!q.end&&q.v>0){
     const [u,b]=point(Math.min(coasting,1)),col=fit?cold:coasting>1?red:cream;
     line(x,v-30,u,b-30,col,1);gem(u,b-30,7,col);
     if(fit)shine(u,b-30,38,'#37ffe695')
   }
   const size=Math.min(1,fw/1170),swing=q.angle,rope=115*size;
   wheel(x,v,13,q.x*48);
   g.save();g.translate(x,v+6);g.rotate(swing);
   line(0,0,0,rope,'#240f29',6);line(-1,0,-1,rope,gold,2);
   g.translate(0,rope);pail(106*size);
   for(let i=0;i<4;i++){
     const u=(tale.t*.78+i*.25)%1;
     g.globalAlpha=(q.practice?0:.65)*(1-u)*q.left;
     shine(18*Math.sin(u*5+i)+8*u,45*size-u*75,10+20*u,'#dbdbf985')
   }
   if(q.spill)for(let i=0;i<7;i++){
     const t=(tale.t*2.5+i/7)%1,side=-Math.sign(swing);
     g.globalAlpha=1-t;const u=side*size*(40+30*t),b=size*(51+112*t*t);
     line(u,b,u+side*1.8,b+5,cold,2.5)
   }
   g.restore();g.restore();
   lacquerStrip(fw/2-207,48,414,56,false);
   pix((q.practice?'Cold run':'Hot water')+'    '+Math.floor(q.water*100)+'%     '+(10*q.left).toFixed(1)+' s',fw/2,40,2,q.water<.81||q.left<.2?red:cream);
   if(wasTouch){lacquerStrip(22,48,143,54);pix('Back',94,41,2,cream)}
   const hold=wasTouch?'Hold':controller?'Hold A':'Hold E or Space';
   const hint=q.end||(!q.moving?hold+' to haul. Let go to brake.':
      q.spill?'Water over the rim':q.grip&&q.x>.65&&q.v>.21?'Let go by the brass bead':
      q.grip?'Hauling':!q.v?'A little more. Try a short pull.':'Coasting');
   lacquerStrip(fw/2-370,657,740,79,false);
   write(hint,fw/2,642,24,q.win?gold:q.end||q.spill?red:cream);
   pix(q.end?q.win?q.practice?'Cold water   /   Practice':'Four gold at the ovens':q.practice?'Refill at the wall':'Next hot order next watch':
     worn('tideCuff')?'Cuff marks the stopping point    /    cyan catches':'Soft landing    /    keep 75 percent',fw/2,669,2,cold)
 }
 return {begin,step,paint,pail,wheel}
})();

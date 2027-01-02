// Both falls are tied to one clapper. Take up the weight while Birdy bends,
// keep it through the rise, cast off on the flash. Each swing offers one
// catch. The tide, first stroke and clock survive a save, a held hand doesn't.
const watchRope=(()=>{
 const foot=2633,axis=2570,sole=490;
 let actor=null,start=0,loaded=-1,gripAt=0,spent=false,error='',slipped=-10,strain=0;
 const holding=()=>actor===hero&&abs(hero.x-foot)<.1&&hero.ground&&hero.y===sole;
 const period=j=>j.beat?1.55:1.84;
 const drawing=j=>j.turn>=.08&&j.turn<=(j.beat?.285:.31);
 const limit=j=>j.beat?.558:.57;
 const flashing=j=>j.turn>=1-limit(j)&&j.turn<=limit(j);
 const atWork=j=>holding()&&gripAt&&j.lesson&&!j.rung;
 // The rope and the rider sample the same registration at render time.
 function partnerFrame(j,x,y){
   // A bad release should unwind from the last load the player saw.
   const elapsed=T-slipped,turn=j.turn-elapsed/period(j);
   const slip=atWork(j)&&spent&&error&&strain>0&&turn>=.34?
     elapsed+(turn<.405?.084:0):1;
   return tesaPull.frame(tesaPull.exposure(j,!!atWork(j)&&loaded>=0,slip),x,y)
 }
 function partner(j,x,y){
   tesaPull.draw(partnerFrame(j,x,y))
 }
 function take(j){
   if(!atRope()||!hero.ground||actor===hero&&gripAt===0)return;
   actor=hero;loaded=-1;start=T;gripAt=0;spent=false;error='';slipped=-10;j.turn=0;
   hero.dash=hero.buffer=hero.vx=0
 }
 function step(p,hor,ver,dt){
   if(actor!==p)return false;
   const j=arc.journey;
   if(!atRope()||hor||ver||any('jump','dash','attack','shoot')||!p.ground||j.rung&&T-j.strokeAt>.91){
     actor=null;loaded=-1;return false
   }
   // Walk to the free end. Any movement overrides the reach immediately.
   const dx=foot-p.x;
   p.vx=Math.sign(dx)*Math.min(abs(dx)/dt,330,96+(T-start)*1950);
   p.x+=p.vx*dt;p.face=p.vx>0?1:-1;
   if(!gripAt&&abs(dx)<.1)gripAt=T;
   p.grace=.095;return true
 }
 function letGo(){
   strain=loaded<0?0:settle01((T-loaded)/.275);
   loaded=-1;spent=true;slipped=T
 }
 function miss(j,why){
   letGo();j.misses++;error=why;beep('miss')
 }
 function tick(j,dt){
   // Keep the first downstroke for the moment both hands reach the line.
   if(actor===hero&&!gripAt)return;
   const prev=j.turn;
   j.turn=(prev+dt/period(j))%1;
   if(!atWork(j))return;
   if(j.turn<prev){spent=false;error=''}
   if(spent)return;
   if(prev<.08&&j.turn>=.08)beep('watchStrain');
   if(loaded<0)return;
   // The short metallic click leads the flash. Watch the bronze, the
   // hands or the legend. All use the same fixed-step phase as the input.
   if(prev<.37&&j.turn>=.37)beep('watchCatch');
   if(j.turn>limit(j)){miss(j,'TOO LATE');return}
   if(!held('use')){
     if(!flashing(j)){miss(j,'TOO SOON');return}
     letGo();soundWatch(j)
   }
 }
 function pull(j){
   if(!holding()){take(j);return}
   if(!gripAt||spent||loaded>=0)return;
   // A tap at the top can't pluck the brass. A missed grip leaves the
   // return line slack for the rest of this swing, even on repeated presses.
   if(!drawing(j)){
     if(j.turn>=.08&&j.turn<.65)miss(j,'CATCH EARLIER');
     return
   }
   loaded=T;beep('latch')
 }
 function pose(j){
   const age=T-j.strokeAt;
   const fall=settle01(age/.155)*settle01((.65-age)/.365);
   const hold=actor!==hero?0:loaded<0?strain*settle01(1-(T-slipped)/.18):settle01((T-loaded)/.275);
   const reach=actor===hero&&gripAt?settle01((T-gripAt)/.265):0;
   const catchUp=(1-Math.cos(rad*j.turn))*.5;
   const up=j.rung?lerp(catchUp,.45,settle01((T-(j.litAt??j.strokeAt))/.6)):catchUp;
   return {age,fall,hold,up,reach:reach*(j.rung?settle01((.92-age)/.34):1)}
 }
 function loadFrame(j){
   const {fall,hold,reach,up}=pose(j);
   const load=reach*(.34*hold+.72*fall),look=.25*reach-.3*load;
   const pitch=reach*(.19-.29*load),x=reach*(3-10*load),y=-82+load*16+Math.sin(T*3.8)*.5;
   const hands=[0,1].map(i=>{
     const h=-102-20*up+13*i+load*49;
     return [lerp(i?8:-5,32+3*up-3*i-8*load,reach),lerp(-69,h,reach),lerp(1.45,-.14,reach)]
   });
   const legs=[[-10-12*reach,-10.5,0],[5+11*reach,-10.5,0]];
   const grip=quayWear.enabled()?quayWear.braid(load,up,reach):null;
   if(grip)hands[0]=[grip.x,grip.y,0];
   return {x,y,pitch,load,look,legs,hands,reach,grip}
 }
 function paint(p){
   if(!holding()||!gripAt)return false;
   const {x,y,pitch,load,look,legs,hands,reach,grip}=loadFrame(arc.journey);
   if(grip)return quayWear.bell(p,grip.i);
   if(!livingCelia())return driveFigure(p,(p,m,near,far,hand,other)=>{
     m.s={...m.s,steel:0};m.sideways=1;m.yaw=0;
     climbSpine(m,x/m.k,y/m.k,pitch,look,1);
     for(let i=0;i<2;i++){
       placeLimb(m,i?far:near,!!i,true,legs[i][0]/m.k,legs[i][1]/m.k,0,1);
       placeLimb(m,i?other:hand,!!i,false,hands[i][0]/m.k,hands[i][1]/m.k,0,1)
     }
   });
   const poses=westPier.poses();
   const arms=hands.map(([u,v,a],i)=>{
     const arm=poses.reach(x+31*Math.sin(pitch)+(i?3:-3),y-31*Math.cos(pitch),u,v,a,reach);
     arm.push(reach);return arm
   });
   const img=poses.custom({x,y,pitch,legs,look,near:arms[0],far:arms[1],
     knees:[[0,0,0],[0,0,0]],lag:-.76+.24*load,wind:.19,cloth:1,lift:.15,grip:reach},T);
   g.save();g.translate(snap(p.x),snap(p.y));g.scale(-p.h/147,p.h/147);
   g.drawImage(img.canvas,img.x,img.y);g.restore();return true
 }
 // Use the red plait, collar and tassel on the bell plate. Map a continuous
 // length of braid onto each hanging curve. The ferrules sit under the hands.
 function cord(sheet,a,b,x,y,slack){
   const span=Math.hypot(x-a,y-b);
   let u=a,v=b;
   for(let i=0;i<span;i+=18){
     const p=Math.min(1,(i+18)/span),h=lerp(a,x,p)+4*slack*p*(1-p),k=lerp(b,y,p);
     const dx=h-u,dy=k-v,d=Math.hypot(dx,dy);
     g.save();g.translate(u,v);g.rotate(-Math.atan2(dx,dy));
     g.drawImage(sheet,320,470+i*2%72,19,Math.min(36,d*2),-5.2,-.5,10.4,d+1.1);
     g.restore();u=h;v=k
   }
 }
 function drop(sheet,x,y,tilt){
   g.save();g.translate(x,y);g.rotate(tilt);
   g.drawImage(sheet,310,545,39,59,-9,-3,18,27);
   g.restore()
 }
 // The moving bell is cut around the capitals, below the stationary pin.
 // A rectangular cut makes the left acanthus leaf swing in the sky.
 const lip=new Path2D('M264 251 H374 L391 323 L440 407 V459 H192 V403 L249 314 Z');
 const arch=new Path2D();arch.rect(0,0,570,459);arch.addPath(lip);
 function bell(j){
   if(axis<leftEdge()-130||axis>leftEdge()+frameWidth()+140||scrollYpx>sole)return;
   const {age,up,fall,hold}=pose(j),sheet=openingLight.get('tileWork');
   const working=j.lesson&&j.leg===ringerPath.length-1&&onDuty(j)&&(!j.rung||age<3||j.nextWatch-T<3);
   const partner=working&&partnerFrame(j,...ringerPath.at(-1));
   const grip=partner?.grip;
   const active=atWork(j)&&!spent,catching=active&&loaded>=0&&flashing(j);
   const stroke=(j.beat===1?1:-1)*Math.sin(9*age)*Math.exp(-1.85*age);
   const theta=stroke*.36+(grip?(.5-up)*.17:0);
   const s=.468,base=80,top=base+233*s;
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.save();g.translate(axis-320*s,base);g.scale(s,s);
   const stamp=()=>g.drawImage(sheet,10,0,570,612,0,0,570,612);
   g.save();g.clip(arch,'evenodd');stamp();g.restore();
   const offset=(sole-base)/s-604;
   // Two whole panels, grout to grout. Mirror the unplanted side for
   // the empty stretch of masonry so the geranium only has one pot.
   const panel=(y,h,to)=>g.drawImage(sheet,449,y,99,h,439,to,99,h+1);
   for(let side=0;side<=1;side++){
     g.save();
     if(side){g.translate(641,0);g.scale(-1,1)}
     panel(429,107,429);
     panel(429,107,536);
     panel(429-(offset-214),offset-214,643);
     g.restore()
   }
   g.save();g.translate(0,offset);g.beginPath();g.rect(0,429,212,182);g.rect(428,429,130,182);g.clip();stamp();g.restore();
   g.save();g.translate(320,233);g.rotate(theta);g.translate(-320,-233);
   g.clip(lip);stamp();g.restore();
   g.restore();
   const ax=axis-Math.sin(theta)*105,ay=top+Math.cos(theta)*105;
   const t=holding()?loadFrame(j):null;
   // The split rises with the high catch and comes down as she sits
   // into her heels. Keep the fish below the bell and above both hands.
   const lag=Math.max(0,age-.136);
   const unwind=j.rung?Math.exp(-4.9*lag):0,loose=grip?0:unwind;
   // The watch clock resets at impact. The split cannot rise until
   // she actually opens her hands, even on a later, solitary ring.
   const draw=j.rung?Math.max(unwind,1-settle01((j.nextWatch-T)/.8)):
     grip?.5-.5*Math.cos(rad*j.turn):0;
   const cx=axis+stroke*6+7*hold,cy=ay+18+33*draw+17*fall;
   const sway=Math.sin(T*3);
   // Once she opens her hands the left braid swings free. The little
   // brass ferrule lags behind it as it comes back through vertical.
   const tx=grip?grip.x:2538+loose*(-26*Math.cos(lag*11)+14*Math.sin(lag*11));
   const ty=grip?grip.y:403+loose*57*Math.cos(lag*11);
   const tail=grip?grip.length:0;
   const hy=t?lerp(402,sole+t.hands[0][1]+16,t.reach):402;
   const hx=t?lerp(2608,foot-t.hands[0][0],t.reach):2608;
   cord(sheet,ax,ay,cx,cy,0);
   cord(sheet,cx,cy,tx,ty,grip?(active&&loaded>=0?1:3):-6+2*sway);
   if(tail)cord(sheet,tx,ty,tx,ty+tail,0);
   cord(sheet,cx,cy,hx,hy,t?-1+4*(1-hold):5+3*sway);
   drop(sheet,tx,ty+tail,sway*.1-stroke*.4-loose*Math.sin(lag*14)*.6);drop(sheet,hx,hy,-sway*.14+stroke*.5);
   // A fish worked in brass, from the same tower's wheel. Its gleam
   // builds before the crest and falls away at the exact release edge.
   const blink=active&&loaded>=0?settle01((j.turn-.335)/.11)*settle01((limit(j)+.05-j.turn)/.06):0;
   if(blink)shine(cx,cy,25+25*blink,'#ffb73699');
   g.save();g.translate(cx,cy);g.rotate(stroke*.6+theta);
   g.beginPath();g.arc(0,0,12,0,rad);g.clip();
   g.drawImage(sheet,862,258,148,148,-12,-12,24,24);
   if(catching){g.globalAlpha=.68;g.globalCompositeOperation='lighter';g.drawImage(sheet,862,258,148,148,-12,-12,24,24)}
   g.restore();
   if(catching)shine(cx,cy,21,'#ffea9a8c');
   if(age<1)shine(axis,ay-17,90*(1-age),'#ffbf4560');
   g.restore();
   // A shower of the same red geraniums that climb the left jamb.
   if(age<4.7){
     g.save();g.globalAlpha=settle01(4.7-age);
     for(let i=0;i<14;i++){
       const a=age-i*.024;if(a<0)continue;
       const land=Math.sqrt((sole-190-i*5)/104),v=Math.min(a,land);
       const u=Math.round(axis-101-((i*17)%39)*v+13*Math.sin(4*v+i));
       const y=Math.round(Math.min(sole-2,190+i*5+104*v*v));
       g.drawImage(sheet,85,201,12,11,u,y,4+2*Math.sin(v*9+i),4)
     }
     g.restore()
   }
 }
 function prompt(j){
   if(!hero.ground)return;
   const key=wasTouch?'USE':controller?'Y':'E';
   const active=atWork(j),lifting=active&&!spent&&drawing(j),release=active&&loaded>=0&&flashing(j);
   const msg=actor!==hero?key+'  TAKE ROPE':!active?'READY':
     spent?(error||(T-j.strokeAt<.45?'ONE':'NEXT SWING')):
     loaded>=0?(release?'RELEASE':'HOLD'):held('use')?'LET GO':
     lifting?'HOLD  '+key:j.turn<.08||j.turn>.74?'READY':'WAIT';
   const w=msg.length*12+39;
   cartouche(axis-w/2,sole+17,w,40,lifting||release);
   pix(msg,axis,sole+30,2,lifting||release?cream:gold)
 }
 return {tick,step,take,pull,paint,prompt,bell,partner}
})();

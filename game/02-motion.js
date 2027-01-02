// A wave equation on the surface and a decaying field of paired vortices below it.
const waveSamples=46080/4+1;
let surface=0,heights=new Float32Array(waveSamples),velocity=new Float32Array(waveSamples),wakeField=[],L=0,R=240;
function resetBasin(){
 surface=rooms[place].s;L=place==='hotel'?155:place==='roof'?50:place==='deep'?55:0;R=place==='roof'?170:240;
 if(place==='sluice'&&flags.gate)surface=575;
 if(sector())R=Math.ceil(span()/4);
 heights.fill(0);velocity.fill(0);wakeField=[];
}
function resetWater(){
 if(flags.cup)arc.liria.stream=null;
 resetChoirMotion(hero);
 resetBasin();hero.stroke=hero.wakeRun=hero.finPhase=0;hero.knotAt=null;
}
function surfaceAt(x){return surface+heights[clamp(Math.round(x/4),0,R)]}
function impulse(x,strength){
 let i=Math.round(x/4);for(let j=-7;j<=7;j++)if(i+j>=L&&i+j<=R)velocity[i+j]+=strength*Math.cos(j*.428)*Math.exp(-j*j*.06)
}
function splash(x,vy){
 let a=clamp(abs(vy)*.72,120,670);impulse(x,a);if(abs(vy)>200)beep('splash');
 for(let k=0;k<35;k++){
   let dir=Math.sign(k%2-.5),v=rnd(.32,.91)*a;
   fx(x+rnd(-24,24),surface,dir*rnd(48,270),-v,rnd(.43,1.25),'spray',k%2?cold:'#fcffed',rnd(2,6))
 }
}
function whirl(x,y,u,v){
 let mag=Math.max(1,dist(u,v)),nx=-v/mag,ny=u/mag;
 for(let side of [-1,1])wakeField.push({x:x+nx*side*28,y:y+ny*side*28,f:side*Math.min(4,mag*.008),life:1});
 if(wakeField.length>24)wakeField.splice(0,2)
}
function current(x,y){
 let u=0,v=0;
 if(onDock())[u,v]=dockFlow(x,y);
 if(onChoir()){
   [u,v]=choirFlow(x,y);
   const [a,b]=choirWake(x,y);u+=a;v+=b
 }
 if(inMill()&&!arc.journey.brake&&y>surface-55){
   u+=157*Math.exp(-((x-810)**2)/124000);
   v-=354*Math.exp(-((x-903)**2)/8100)
 }
 if(place==='shaft'&&y>surface-50)[u,v]=liftCurrent(x,y);
 if(sector()&&surface<0){u=65*Math.sin(2*T+x*.011)*Math.cos(y*.01);v=44*Math.sin(.9*T-x*.01)}
 if(place==='deep'){
  let jet=Math.exp(-((y-535)**2)/3100)*clamp((656-x)/481,0,1);
  u+=jet*194;v-=Math.cos(x*.019+T*1.3)*jet*56;
 }
 if(place==='sluice'&&!flags.gate){
   const dx=x-480,dy=y-308,d=Math.max(55,dist(dx,dy));
   u-=dy/d*78;v+=dx/d*78
 }
 if(place==='boss'&&list[0]?.phase==='wind'){
  const b=list[0],d=Math.max(70,dist(b.x-x,b.y-y));u+=(b.x-x)/d*125;v+=(b.y-y)/d*125;
 }
 for(let i=0;i<wakeField.length;i++){
   let q=wakeField[i],dx=x-q.x,dy=y-q.y,d=dx*dx+dy*dy;
   if(d>18000)continue;let strength=q.life*q.f*(1-d/18000)**2;
   u-=dy*strength;v+=dx*strength;
 }
 if(flags.cup&&arc.liria.stream&&(surface<0||y>surfaceAt(x))){
   const [a,b]=cupFlow(arc.liria.stream,x,y);u+=a;v+=b
 }
 return [u,v]
}
function waterStep(dt){
 if(flags.cup&&arc.liria.stream&&T-arc.liria.stream.at>=2.2)arc.liria.stream=null;
 if(place==='sluice'&&flags.gate&&surface<575)surface=Math.min(575,surface+278*dt);
 const choir=onChoir();
 if(choir)choirListen(hero);
 if(surface>0&&(surface<H||place==='shaft'||onDock()||choir||inPainted()&&surface<rooms[place].height)){
 // Keep a margin outside both camera widths for the travelling wave.
 // Absorb it at the edges so it cannot freeze there and return later.
 const centre=Math.round(hero.x/4),lo=choir?Math.max(L,centre-340):L,hi=choir?Math.min(R,centre+340):R;
 for(let i=lo;i<=hi;i++){
   let lap=heights[Math.max(i-1,lo)]+heights[Math.min(i+1,hi)]-2*heights[i];
   velocity[i]=clamp(velocity[i]+(lap*4010-14*heights[i]-velocity[i]*1.58)*dt,-1200,1200);
 }
 for(let i=lo;i<=hi;i++){
   heights[i]=clamp(heights[i]+velocity[i]*dt,-70,70);
   if(choir&&abs(i-centre)>300){
     const fade=(340-abs(i-centre))/40;heights[i]*=fade;velocity[i]*=fade
   }
 }
 }
 for(let q of wakeField){q.life-=dt*1.35;q.y-=dt*27}wakeField=wakeField.filter(q=>q.life>0);
 if((surface<140||place==='well')&&Math.random()<dt*25){
  let x=leftEdge()+rnd(15,frameWidth()-10),y=place==='deep'&&Math.random()<.5?rnd(495,570):rnd(115,685);
  if(y>surface)fx(x,y,rnd(-10,10),rnd(-34,-8),rnd(1.2,4),'foam','#79ecff',rnd(1,3));
 }
}
function fx(x,y,vx,vy,life,type,color,r){
 if(dust.length<550)dust.push({x,y,vx,vy,life,total:life,type,color,r})
}
function burst(x,y,n,color,power=120){
 for(let j=0;j<n;j++){let a=rnd(0,rad),s=rnd(.25,1)*power;fx(x,y,s*Math.cos(a),s*Math.sin(a),rnd(.18,.67),'spark',j%4?color:'#fffbd0',rnd(1,5))}
}
function float(x,y,text,color=gold){if(quietStory()&&/^\d+$/.test(text))return;words.push({x,y,text,color,life:1.05})}
function ring(x,y,r,color=cold,d=.52){waves.push({x,y,r,color,life:d,d})}
function trail(p){
 let y=p.y-74,swimAngle=p.angle;
 if(p.wet){let tailx=p.x-p.face*Math.cos(swimAngle)*62,taily=y-Math.sin(swimAngle)*62;
  fx(tailx+rnd(-8,8),taily+rnd(-8,8),-p.vx*.17,-p.vy*.14,rnd(.3,.91),'bubble','#a4faff',rnd(1,5));
  if(Math.random()<.3)fx(p.x+p.face*54,y-4,0,-36,1.3,'bubble',cream,3)
 }else if(which==='silvio'&&!p.ground&&p.vy<0){
   fx(p.x-15*p.face,p.y-70,-p.face*rnd(160,300),rnd(200,540),.68,'spray',cold,rnd(3,6))
 }
}
function visualStep(dt){
 for(let a of dust){
  a.life-=dt;
  if(a.type==='bubble'||a.type==='foam'){
   a.vy-=dt*37;let [u,v]=current(a.x,a.y);
   a.x+=dt*(u+9*Math.sin(a.life*7));a.y+=dt*v;
   if(a.y<surfaceAt(a.x)){a.life=0;impulse(a.x,-5)}
  }else if(a.type==='spray'){
    a.vy+=dt*1120;if(a.vy>0&&a.y>surfaceAt(a.x)){a.life=0;impulse(a.x,15)}
  }else if(a.type==='grit'){a.vy+=dt*573;a.vx*=1-dt*5}
  else if(a.type==='spark'){a.vy+=200*dt;a.vx*=1-dt*2}
  a.x+=dt*a.vx;a.y+=dt*a.vy;
 }
 dust=dust.filter(q=>q.life>0);
 for(let a of words){a.life-=dt;a.y-=dt*45}
 words=words.filter(q=>q.life>0);
 for(let a of echo)a.life-=dt;
 echo=echo.filter(q=>q.life>0);
 for(let a of waves)a.life-=dt;
 waves=waves.filter(q=>q.life>0);
}
const STEP=1/120;
function heroPose(p){
 let state='idle',progress=0;
 const sightLine=poseAim(p);
 if(p.hurt>0){state='hurt';progress=1-p.hurt/.21}
 else if(p.toll>0){state='toll';progress=1-p.toll/.63}
 else if(p.dash>0){state='dash';progress=1-p.dash/.163}
 else if(p.attack>0){state='attack';progress=1-p.attack/p.attackTime}
 else if(p.fire>0){state='shoot';progress=1-p.fire/.244}
 else if(guarding(p)){state='guard';progress=clamp(p.guard/.118,0,1)}
 else if(sightLine||p.charging&&abs(p.vx)<30&&abs(p.vy)<30){state='aim';progress=p.hold}
 else if(p.wall&&!p.ground&&!p.wet&&p.vy>=0){state='wall'}
 else if(p.wet){state=dist(p.vx,p.vy)>49?'swim':'idle'}
 else if(p.land>0&&p.ground&&abs(p.vx)<140){state='land';progress=1-p.land/.098}
 else if(!p.ground&&!p.wet&&p.grace<=0){state=p.vy<0?'jump':'fall'}
 else if(p.ground&&abs(p.vx)>36&&!(p.x<=33&&p.vx<0||p.x>=span()-33&&p.vx>0))state='run';
 // Only the painter turns to aim. A dodge, wall jump or saber counter
 // always takes the movement heading stored in the simulation.
 const aim=(state==='shoot'||state==='aim')?sightLine:null;
 const hand=aim?(abs(aim[0])>.062?Math.sign(aim[0]):sight.hand):p.face;
 const lowerGun=aim&&!gunRaised(p)?clamp(1-p.aimRest/.186,0,1):0;
 return {aim,lowerGun,hip:hipStance(p),sidearm:weaponMode()==='gun',
  ready:p.ready||0,linked:p.linked,turnCut:p.turnCut,contact:p.contact,
  blockAge:T-(p.blockedAt??-1),blockLine:p.blockLine,cork:worn('cork'),knot:worn('knot'),land:p.land,ground:p.ground,vx:p.vx,walk:p.walk,stroke:p.stroke,finPhase:p.finPhase||0,
  cut:p.cut,finish:p.finish,links:p.links,heavy:p.releasing,saber:worn('saltEdge')?'salt':worn('saber'),vy:p.vy,combo:p.combo,hero:which,bell:!!flags.bell,spurs:!!(flags.spurs||flags.boots),x:p.x,y:p.y,h:p.h,state,face:state==='wall'?p.wall:hand,time:state==='run'?p.walk:T,progress:clamp(progress,0,1),wet:p.wet,angle:aim?Math.atan2(aim[1],aim[0]*hand):p.angle,speed:dist(p.vx,p.vy)}
}
function goHero(dt){
 // A dodge or cut cancels the last shot's recovery. The spent pose must
 // not pop back up when the new action ends.
 if(!hero.fire&&(hero.attack||hero.dash||hero.hurt||hero.toll||hero.climb||hero.bind))hero.aimRest=0;
 if(inFort()&&hero.bind){advanceBind(dt);return}
 const p=hero,hor=roadDirection(p,Number(held('right'))-Number(held('left'))),ver=Number(held('down'))-Number(held('up')),sil=which==='silvio',choir=onChoir();
 const [finX,finY]=p.wet?waterHands(p,swimInput(hor,ver),dt):[0,0],turn=p.wet?(abs(finX)>.065?Math.sign(finX):0):hor;
 for(let st of ['dash','cool','attack','lag','inv','hurt','toll','buffer','stroke','grace','fire','gunCD','land','queue','dodgeQueue','drop','glide','flash','wallTime','kickLock','kickFloat'])p[st]=Math.max(0,p[st]-dt);
 airClocks(p);
 if(onDock()&&landfall.move(p,hor,ver,dt))return;
 if(onRoofs()&&watchRope.step(p,hor,ver,dt))return;
 if(stepPeanutMoment(p,hor,dt))return;
 if(place==='supper'&&kitchenStep(p,hor,dt))return;
 // A handhold can take over before the free-flight step below.
 if((inFort()&&climbRail(p,hor,ver,dt))||chainRide(p,hor,ver,dt)||(onLine()&&handleHook(p,hor,ver,dt)))
   return sailAir.fold(p);
 if(choir&&p.wet){
   douseCarbine(p);
   if(hit('shoot')&&!hit('toll'))soundChoir()
 }
 if(choir&&choirGrip(p,hor,ver,dt))return;
 if((inWood()||onDock()||choir)&&woodMotion(p,hor,ver,dt))return sailAir.fold(p);
 if(footwork(p,hor,ver,dt))return;
 const backstep=p.attack&&held('brace');
 if(!peaceful())queueCut(p,hor,ver);
 const canTurnBlade=p.wet||!p.ground?p.attack<.077:!backstep&&(!p.attack||p.attack<p.attackTime*.24);
 if(turn&&!p.kickLock&&!p.dash&&!p.hurt&&!p.toll&&canTurnBlade&&(p.aimRest||p.fire<.155))p.face=turn;
 prepareGuard(p,dt);
 if(p.ground||p.wet)p.air=0;
 if(p.ground)p.grace=.095;
 const trimming=arc.journey?.reef&&p.air&&!p.ground;
 if(hit('jump')||(!trimming&&!watchWater(p)&&hit('up')&&!pads.has('up')&&!p.wet&&!held('shoot')&&!swordNear(p)&&!hit('attack'))){
   if(sector()&&ver>0&&p.ground&&p.y<rooms[place].floor-18){
     if(solidBank(p)){
       const lip=banks(place).find(([x,y])=>y===p.y&&abs(x-p.x)<48);
       if(lip){catchBank(p,lip,true);return}
     }else if(!inPainted()||paintedBelow(p)){p.drop=.22;p.ground=false;p.grace=0;p.vy=225;p.y+=6}
   }
   else p.buffer=.137;
 }
 if(hit('dash')){
   p.dodgeQueue=.122;p.wantHeel=airField(p)&&!p.ground&&(ver>0||tappedAxis('down','up')>0)
 }
 if(p.ground||p.wet||p.grip||p.vine||p.climb||p.wallTime)p.airStep=0;
 if(p.buffer>0&&p.dash>0&&!p.bootDive&&!p.wet&&(p.ground||p.grace)){p.dash=0;p.glide=.23;p.vx=p.face*674}
 const armed=!peaceful()&&!inSchool()&&!inFulling();
 if(armed&&!choir&&hit('toll'))doToll();
 if(p.dodgeQueue&&p.cool<=0&&p.hurt<=0&&p.toll<=0&&!p.bootDive){
  if(p.wantHeel&&!p.ground&&airField(p))beginHeel(p,hor);
  else if(canDash(p)){
  const incoming=p.vx,evade=airField(p)&&!p.ground&&!p.grace&&!p.wallTime;
  // A dodge can reverse immediately, even in the middle of a locked swing.
  if(turn)p.face=turn;
  else if(p.ground&&!p.wet&&p.attack&&hit('dash'))p.face=tappedAxis('right','left')||p.face;
  p.kickLock=p.kickFloat=p.stroke=0;
  const steer=p.wet&&dist(finX,finY)>.08;
  let vertical=steer?finY:!p.wet&&ver<0&&sil?-.49:0,horizontal=steer?finX:p.face;
  let scale=(p.wet?(sil?1130:1020):(sil?1180:1080))/Math.max(.1,dist(vertical,horizontal));
  p.dodgeQueue=0;p.land=p.fire=0;p.lag=0;p.dash=.163;p.cool=p.wet?(worn('scale')?.31:.439):dashRest;p.vx=horizontal*scale;p.vy=vertical*scale;p.inv=Math.max(p.wet?.245:dashGuard,p.inv);p.attack=0;
  if(!p.wet&&!p.ground&&!p.grace)p.airStep=1;
  // The whole of a ground dash counts as standing, so a jump anywhere in it
  // takes the speed along.
  if(p.ground)p.grace=.2;
  p.ground=false;
  if(p.wet){p.angle=clamp(Math.atan2(p.vy,abs(p.vx)),-1.21,1.21);whirl(p.x,p.y-70,p.vx,p.vy);if(place==='shaft')jetKick(p)}beep('dash');
  if(choir&&p.wet)choirDash(p);
  if(evade)beginAirDodge(p,incoming,hor)
  }
 }
 if(armed&&!(choir&&p.wet))gunStep(dt,p,hor);
 if(!peaceful())playCut(p,hor,ver,sil);
 if((inWood()||onRoofs()||onLine()||onDock()||choir&&!p.wet||place==='heights')&&p.buffer&&p.wallTime)bankKick(p,hor,ver);
 if((inFort()||mantleRoom())&&p.buffer&&p.wallTime&&!p.hurt&&!p.toll)fortKick(p);
 if(postRoom()&&flags.boots&&p.buffer&&p.wallTime&&!p.wet&&!p.hurt&&!p.toll)wallKick(p);
 // A deliberate dive delays the buffered jump to the next footfall.
 const diveJump=inWood()&&ver>0&&!p.ground&&p.vy>340;
 if(inWood()&&p.buffer&&!diveJump&&canWheel(p))wheel(p,hor);
 if(p.buffer&&!diveJump&&!p.dash&&!p.hurt&&!p.toll){
  if(p.wet){
   if(choir)choirKick(p,finX,finY);
   else if(p.stroke<=0){swimKick(p,finX,finY);if(worn('knot'))racingKick(p)}
  }else if(p.grace||(flags.spurs&&!p.air)){
    let double=!p.grace;let height=double?850:912;
    if(double){p.air++;ring(p.x,p.y,67);burst(p.x,p.y,17,cold);height=sil?869:840}
    if(p.ground&&place==='hotel'&&p.x>670)height+=clamp(-velocity[Math.round(p.x/4)],0,236);
    if(inWood()&&!double&&p.ground){
      const boost=springOff(p);
      if(boost>0){
        height+=boost;p.reboundAt=T;
        if(boost>130)beep('castOff')
      }
    }
    if(onLine()&&p.ground&&p.y===lineLoad[2]&&!arc.journey.brake){
      // Inherit the velocity of the bale, including its rise at the far winch.
      const a=arc.journey.shift.hand*rad/8,df=Math.sin(a)*rad/16;
      p.vx+=598*df;height-=181*Math.cos(a)*df;p.swingCarry=.33
    }
    if(double||p.glide)p.tuck=.41;
    p.leadLeg=Math.cos(p.walk*3.68*Math.PI+.5)>0?1:-1;p.launchAt=T;p.vy=-height;p.buffer=p.grace=0;p.ground=false;beep('jump')
  }
 }
 let old=p.y;
 if(p.dash){
   heelStep(p);
   if(!p.bootDive&&!p.airDodge&&Math.floor(T*120)%3===0){echo.push({...heroPose(p),train:p.stride&&{...p.stride},life:.157});trail(p)}
 }else if(p.toll){p.vx*=.88;p.vy*=.86}
 else if(p.hurt<=.105){
  if(p.wet){
    const [u,v]=current(p.x,p.y-p.h*.5),drift=place==='shaft'?.96:.6;
    const bias=place==='room'||place==='vault'?58:place==='well'||place==='roof'?-60:0;
    if(choir)choirSwim(p,dt,finX,finY,sil?335:310,u,v);
    else swimDrive(p,dt,finX,finY,sil?335:310,u*drift,v*drift+bias*(1-abs(finY)));
    if(onDock())trimJet(p,dt,finX,finY);
    const speed=dist(p.vx,p.vy);
    if(speed>95&&Math.random()<dt*76)trail(p);
    // Shed one vortex pair per length travelled, independent of particle RNG.
    if(speed>226){
      p.wakeRun+=speed*dt;
      if(p.wakeRun>=48){
        p.wakeRun-=48;
        whirl(p.x-p.vx*54/speed,p.y-p.h*.5-p.vy*54/speed,p.vx,p.vy)
      }
    }
  }else{
   let target=hor*((inFort()||onLine())&&p.sneak?(worn('felt')?219:167):sil?384:370);
   if(p.ground)target=hor*roadSpeed(p,hor,abs(target));
   if(inWood()&&p.ground&&p.y===628&&p.x>2650&&p.x<3540)target*=.84;
   if(p.ground&&p.attack&&!airborneBlade(p))target=saberStride(p,target);
   else if(guarding(p))target*=.32;
   else if(held('aim')&&p.ground&&!p.hurt&&!p.dash&&!p.attack)target*=.63;
   if(inWood())target=freeStride(p,hor,dt,target);
   if(choir&&skimFlight(p,hor,ver)){/* glide to the next crest */}
   else if(sailAir.steer(p,hor,ver,dt,target)){/* trim above the roofs */}
   else if(driftStep(p,dt,hor,target)){/* carry through the first step */}
   else if(inWood()&&inHighAir(p)&&!p.kickFloat&&!p.glide&&!p.swingCarry)runAir(p,hor,dt,target);
   else if(p.swingCarry>0&&!p.ground&&hor*Math.sign(p.vx)>=0){
     // Preserve the tangent until the peak. Pull back to brake immediately.
     p.vx=lerp(p.vx,target,1-Math.exp(-dt*(hor?1.04:2.12)))
   }
   else if(p.kickFloat&&p.kickLock>0){/* initial push clears the wall */}
   else if(p.kickFloat&&hor&&hor===Math.sign(p.vx))p.vx=lerp(p.vx,Math.sign(p.vx)*Math.max(abs(target),p.kickReach||0),.025);
   else if(p.kickFloat&&!hor)p.vx=lerp(p.vx,p.kickReach>600?Math.sign(p.vx)*620:0,.02);
   else if(abs(p.vx)>445&&Math.sign(p.vx)===hor&&!p.ground)p.vx=lerp(p.vx,target,p.glide?.019:.046);
   else p.vx=lerp(p.vx,target,1-Math.exp(-dt*(p.ground?(p.pivot&&peaceful()?22:38):(hor?24:18))));
   const high=inWood()&&inHighAir(p);
   const plunging=!airborneBlade(p)&&(onDock()||choir||high)&&ver>0&&!p.ground&&p.vy>40;
   const rising=p.reboundAt!=null&&(onDock()&&T-p.reboundAt<.54||choir&&T-p.reboundAt<.62||inWood()&&T-p.reboundAt<.45);
   const short=p.vy< -80&&!rising&&!(p.driftUntil>T)&&!p.kickFloat&&!(inWood()&&p.turnUsed&&p.tuck)&&!(held('jump')||held('up'));
   const gravity=short?3290:abs(p.vy)<100&&held('jump')?1630:2080;
   p.vy=Math.min(plunging?(choir?1980:1650):high||choir?1420:1030,p.vy+(plunging?1.62:1)*dt*gravity);
   if(sil&&p.air&&p.vy<0&&Math.random()<dt*76)trail(p)
  }
 }
 if(arc.journey?.reef||p.reef||p.offcut)sailAir.step(p,hor,ver,dt);
 if(p.wall&&hor===-p.wall&&!p.ground&&!p.wet&&p.vy>0&&ver<=0){
   if(worn('beeswax'))p.vy=Math.min(p.vy,13);
   else if(inWood())p.vy=Math.min(p.vy,74)
 }
 if(inWood())takeSaltwind(p,hor,ver,dt);
 const footX=p.x;
 p.x=clamp(p.x+p.vx*dt,33,span()-33);p.y+=p.vy*dt;
 bodyBlock(p,footX);
 if(inWood())blockWood(p,footX,old);
 if(onDock()){dockPiles(p,footX,old);landfall.stop(p,footX,old)}
 if(choir)choirContact(p,footX,old);
 if(place==='shore')shoreStep(p);
 if(p.wet)p.finPhase=((p.finPhase||0)+dt*(.52+Math.min(1.54,dist(p.vx,p.vy)/326)))%1;
 // Keep the next foot planted through a pause,
 // a change of heading or a shot, independent of time spent in the air.
 const footBefore=Math.floor(p.walk*3.68);
 if(p.ground&&!p.wet&&!p.dash)p.walk+=abs(p.x-footX)/(stepLength(p)*3.68*freight.lens());
 let prior=p.ground;p.ground=false;
 let dive=place==='hotel'&&p.x>659&&held('down');
 for(let [l,r,y]of inPainted()?paintedFooting(p,old,prior,ver):rooms[place].platforms){
  if(choir&&(p.wet||y>surface))continue;
  if(sector()&&p.drop>0&&y<rooms[place].floor-20)continue;
  if(place==='hotel'&&l===694){y+=clamp(heights[196]*.4,-18,25);if(dive)continue}
  if(p.x>=l-12&&p.x<=r+12&&p.vy>=0&&old<=y+(prior?20:6)&&p.y>=y-(prior?17:0)){
   if(p.bootDive)strikeCrown(p,footX,old,hor,y);
   if(p.vy<0)break;
   if(!prior&&p.vy>220){p.walk=Math.ceil(p.walk*3.68)/3.68;p.land=.098;bootContact(p,y);if(!p.wet)landing(p);if(place==='hotel'&&l===694){impulse(p.x,485);splash(p.x,244)}}
   if(p.reef||p.offcut)sailAir.land(p,y,hor);
   if(!prior)touchDown(p,hor,y);
   p.ground=true;p.vy=0;p.y=y;break
  }
 }
 if(p.bootDive&&!p.ground)strikeCrown(p,footX,old,hor);
 if(inWood()&&woodAfter(p,hor,ver))return sailAir.fold(p);
 // Carry a skim past the foot of a mast unless the player reaches up.
 const overWater=choir&&p.skipAt!=null&&ver>=0;
 if(bankRoom(place)&&!overWater)findBank(p,hor,ver);
 if(onDock())slideMast(p,hor,ver);
 if(choir&&!overWater)choirSlide(p,hor,ver);
 if(place==='heights')highSlide(p,hor,ver);
 if(onDock()&&landfall.reach(p,hor,ver))return;
 if(inFort()||mantleRoom())fortCling(p,hor);
 if(place==='shaft')postWalls(p,hor);
 if(place==='court'){
   p.wall=p.x<=34?1:p.x>=926?-1:0;
   if(p.ground){p.wall=0;p.kickFloat=p.kickLock=0}
   if(p.wall){
     p.wallTime=.11;p.wallDir=p.wall;p.kickFloat=0;
     if(hor!==p.wall)p.vy=Math.min(p.vy,102)
   }
 }
 if(p.wall&&hor===-p.wall&&!p.ground&&!p.wet&&p.vy>0&&ver<=0&&worn('beeswax'))p.vy=Math.min(p.vy,13);
 if(sector()&&travel(hor))return;
 // One-way ledges allow the player to breach from below.
 if(place==='hotel'&&p.y>594){diveIn();return}
 if(place==='deep'){
   if(p.y<172&&p.x>577&&p.vy<0){arrive('hotel',787,525,-1);splash(744,-540);return}
   if(p.x<192&&p.y<485)p.x=192;
 }
 if(place==='roof'&&p.y>706&&flags.bell&&held('down')){diveIn();return}
 if(place==='roof'&&p.y>670&&!flags.bell)hint('Press Jump to breach, then jump again.',2);
 if(place==='well'&&p.y>672&&p.x>351&&p.x<624)hint('There is music under the pool.',2)
 let low=place==='shore'?shoreBed:onDock()||choir||inPainted()?rooms[place].floor:place==='heights'?1848:onLine()?1176:onRoofs()?roofPlan.floor:place==='shaft'?2720:place==='well'||place==='roof'?742:place==='deep'?688:704;
 if(p.y>low){p.y=low;p.vy=Math.min(0,p.vy)}
 const ceiling=inWood()?-2475:chainRooms[place]?40:place==='well'||place==='roof'?158:171; if(p.y<ceiling){p.y=ceiling;p.vy=Math.max(0,p.vy)}
 const s=surfaceAt(p.x);
 // A short dead band keeps wavelets from retriggering entry every tick.
 let submerged=surface<0||p.y-35>s+(p.wet?-6:0);
 if(choir)choirCross(p,hor,ver,s,submerged);
 else if(submerged!==p.wet){
    p.knotAt=null;
    if(surface>0)splash(p.x,p.vy);
    if(submerged){
      if(place==='shaft'&&tip.startsWith('Dive to'))tipTime=0;
      const plunge=abs(p.vy)/Math.max(1,dist(p.vx,p.vy));
      p.vx*=.95-.13*plunge;p.vy*=.58+.21*plunge;
      p.air=p.stroke=p.wakeRun=0;
      if(onDock()){p.grip=null;p.reboundAt=null;p.swingCarry=0}
    }
    else if(p.vy<-80){p.vy=Math.min(-735,p.vy-175);p.air=0; if(place==='shaft'&&arc.jet&&abs(p.x-480)<105){p.vy=Math.min(p.vy,-1150);p.kickFloat=0;arc.breach=true;ring(p.x,surface,104,cold,.38)}}
    if(!submerged&&onDock())breachDock(p,hor);
    p.wet=submerged;SFX.wet?.(p.wet)
 }
 if((p.wet||p.wall||p.grip||p.climb||p.ground)&&(p.reef||p.offcut))sailAir.fold(p);
 const a=clamp(Math.atan2(p.vy,Math.max(67,abs(p.vx))),-1.21,1.21);
 if(!p.wet||(!p.attack&&(p.aimRest||!(p.fire>0&&p.fire<.22))))p.angle=lerp(p.angle,a,1-Math.exp(-dt*13));
 if(p.wet&&!p.ground&&Math.random()<dt*10)fx(p.x+p.face*16,p.y-112,18,-35,1.55,'bubble',cold,3)
 if(!p.sneak&&prior&&p.ground&&!p.wet&&abs(p.vx)>(p.strolling?54:190)&&!p.dash&&Math.floor(p.walk*3.68)>footBefore&&
    (inFort()||!livingCelia()||!westPier.quiet(p)))bootContact(p)
 if(p.attack>0&&!airborneBlade(p)){
   strike(p);p.contact=p.connected===p.swing&&p.linkRoom===place
 }
 saberReady(p,dt);softStepTick(p,dt)
}

// The carbine starts with a quick round on the press. The player is free
// to jump, parry and dash while the offhand winds up a piercing follow-up.
function gunStep(dt,p,hor){
 const free=aimVector(p);
 p.aimRest=Math.max(0,(p.aimRest||0)-dt);
 if(free&&abs(free[0])>.062)sight.hand=Math.sign(free[0]);
 if(hit('shoot')){
   // The hip shot snaps to a nearby visible foe on the cursor side.
   // Only a deliberate sighted shot can wind the piercing spring.
   const hip=sight.squeeze==='hip';
   if(!p.heavy){
     p.hipSide=hip?(free&&abs(free[0])>.06?Math.sign(free[0]):p.face):0;
     p.line=hip?null:sight.squeeze||free;p.load=p.line?.208:.17
   }
   p.hold=0;p.charging=!hip
 }
 if(p.charging){
   if(held('shoot')){
     const before=p.hold;p.hold=Math.min(1,p.hold+dt/(worn('spring')?.41:.62));
     if(p.hold===1&&before<1){beep('charge');ring(p.x,p.y-84,46,gold,.24)}
   }else{
     if(p.hold>=.97){p.load=.28;p.heavy=true;p.line=sight.release||free}
     p.hold=0;p.charging=false
   }
 }
 sight.squeeze=sight.release=null;
 p.load=Math.max(0,p.load-dt);if(!p.load)p.heavy=false;
 if(!p.bootDive&&p.load>0&&p.gunCD<=0&&p.attack<.11&&p.dash<.044&&!p.toll&&!p.hurt){
   p.hip=!!p.hipSide;
   if(p.hip){
     p.line=assistedDirection(p,p.hipSide,p.y-p.h*(p.wet?.5:.59));p.hipSide=0
   }else if(hor&&!p.line)p.face=hor;
   p.fire=.244;p.load=p.attack=p.dash=0;p.gunCD=p.heavy?.32:.205;
   p.firePending=!p.line;p.releasing=p.heavy;p.heavy=false;p.aimRest=0;
   if(p.line){
     // Snapshot on press and again on charged release, even inside a dodge
     // buffer. Fire on this physics tick, then animate the recovery.
     p.shotLine=p.line;p.aimRest=p.hip?.244:.43;
     fireRound(p,p.releasing,p.line)
   }
 }
 if(p.firePending&&p.fire<.194){
   p.firePending=false;
   if(p.fire>0)fireRound(p,!!p.releasing)
 }
}
function assistedDirection(p,f,y){
 let closest=Infinity,theta=0;
 let tilt=Number(held('down'))-Number(held('up'));
 for(let e of list){
  if(e.dead||e.x<sightLeft()-20||e.x>sightRight()+20||caughtByDeck(p.x,y,e.x,e.y))continue;
  let front=(e.x-p.x)*f,delta=e.y-y;
  if(front<4||front>777||front<85&&abs(delta)>162)continue;
  const t=Math.atan2(delta,Math.max(62,front-p.h*.5));
  const cost=front+abs(delta)*.7+Math.abs(t-tilt*.62)*222;
  if(cost<closest&&abs(t)<(tilt?1.22:.83)){theta=t;closest=cost}
 }
 if(closest===Infinity)theta=p.wet?p.angle:tilt*.66;
 return [f*Math.cos(theta),Math.sin(theta)]
}
function roundSpeed(p,heavy){return (p.wet?892:1238)*(heavy?1.18:1)}
function fireRound(p,heavy,manual=null){
 if(inFort())soundAt(p.x,p.y,heavy?900:675,'shot');
 const f=p.face,[x,y]=manual?barrel(p,manual):p.wet?swimPoint(p,.74,.04):[p.x+p.h*.60*f,p.y-p.h*.805];
 const [dx,dy]=manual||assistedDirection(p,f,y);
 const speed=roundSpeed(p,heavy);
 const rounds=flags.split&&(arc.north||worn('familiar'))&&heavy?(worn('familiar')&&arc.north?3:2):1;
 for(let j=0;j<rounds;j++){
   const angle=Math.atan2(dy,dx)-(j?(Math.sign(dx)||f)*.235:0);
   if(j===1&&worn('familiar')&&arc.wing){
     const x=clamp(arc.wing.x,35,span()-35),y=arc.wing.y;
     const target=live().sort((a,b)=>dist(a.x-x,a.y-y)-dist(b.x-x,b.y-y))[0];
     const direction=target?Math.atan2(target.y-y,target.x-x):Math.atan2(dy,dx);
     shots.push({x,y,px:x,py:y,vx:speed*Math.cos(direction),vy:speed*Math.sin(direction),life:1.25,friend:true,mine:true,heavy:true,hit:[],small:true,stamped:arc.stamp>T});
     burst(x,y,9,gold,157);arc.stamp=0;continue
   }
   shots.push({x,y,px:p.x,py:manual?sightOrigin(p)[1]:p.wet?p.y-p.h*.5:y+20,vx:j?speed*Math.cos(angle):dx*speed,vy:j?speed*Math.sin(angle):dy*speed,life:heavy?1.22:.84,friend:true,mine:true,manual:!!manual&&!p.hip,wet:p.wet,heavy,hit:[],small:j>0});
 }
 beep(heavy?'blast':'shoot');p.flash=.094;
 if(p.wet){
   const thrust=heavy?211:60;p.vx-=dx*thrust;p.vy-=dy*thrust;
   if(heavy)whirl(x,y,dx*544,dy*544)
 }else if(manual){
   p.vx-=dx*(heavy?192:54);
   if(!p.ground)p.vy-=dy*(heavy?224:48)
 }else{p.vx-=f*(heavy?192:54);if(!p.ground&&heavy)p.vy-=142}
 if(heavy&&!p.wet&&!p.ground&&worn('reed')&&!p.spentReed){
   // The brass reed spends the report once before the next footfall.
   p.spentReed=true;p.vx=clamp(p.vx-dx*368,-978,978);
   p.vy=Math.max(-894,p.vy-225-Math.max(0,dy)*270);p.driftUntil=T+.38;
   ring(x,y,77,cold,.29);beep('castOff')
 }
 burst(x,y,heavy?19:8,heavy?gold:cold,heavy?332:189);
 if(heavy){ring(x,y,79,cream,.16);shake=Math.max(4,shake)}
}
function bulletTick(b){
 const x=b.x,y=b.y,x0=b.px,y0=b.py;
 const dx=x-x0,dy=y-y0;
 // Charge buys one penetration. The second victim takes the spent shot.
 // An unobserved formation cannot be erased from the previous screen.
 if(sector()&&!postRoom()){
   b.travel=(b.travel||0)+dist(dx,dy);
   if(b.travel>(b.heavy?738:602)||x<sightLeft()-28||x>sightRight()+28){
     b.dead=true;burst(x,y,3,cold,68);return
   }
 }
 for(let e of list){
   if(e.dead||b.dead||b.hit.includes(e))continue;
   let t=clamp(((e.x-x0)*dx+(e.y-y0)*dy)/(dx*dx+dy*dy||1),0,1);
   let d=dist(e.x-(x0+dx*t),(e.y-(y0+dy*t))*(['warden','salt'].includes(e.type)?.55:1.33));
   if(d<(e.type==='warden'?51:e.w*.397)+(b.heavy?17:3)){
     if(sector()&&!postRoom()&&(e.x<sightLeft()||e.x>sightRight()))continue;
     b.hit.push(e);if(b.manual)sight.hit=T+.115;
     if(meetRound(e,b)){b.dead=true;break}
     const spent=b.hit.length>1&&!postRoom(),pierce=b.heavy&&!spent;
     b.dead=!pierce||e.type==='salt'&&e.phase==='wind';
     damageFoe(e,spent?3:b.small?(b.stamped?7:3):(b.heavy?7:2)+(worn('round')?1:0),false,pierce?'blast':'shot');
     burst(x0+dx*t,y0+dy*t,9,b.heavy?gold:cold,196)
   }
 }
 b.px=x;b.py=y;
}
function landing(p){
 if(worn('cork')){
   for(const side of [-1,1])for(let k=0;k<3;k++)fx(p.x+side*(8+k*6),p.y,side*(36+k*42),-20-k*7,.15,'spark','#6debcd',3);
   return
 }
 const surface=floorVoice(p,p.y);
 const tint=surface==='moss'?'#8ebf50':surface==='soil'?'#bf9f4c':surface==='wood'?'#ce9260':
   surface==='tile'?'#e5a78a':'#bbbac4';
 const weight=clamp(p.vy/900,.26,1.14);
 for(let side of [-1,1])for(let i=0;i<5*weight;i++)
   fx(p.x+side*(6+4*i),p.y-2,side*(52+i*19),-(51+weight*i*16),.13+.024*i,'grit',tint,i%3+1)
}
function arcHit(e,n,parry,method){
 const boss=e.type==='regent'||e.type==='addressee',sword=method==='saber';
 const guarding=e.shield>0&&e.broken<=0&&(hero.x-e.x)*e.face>0&&e.phase==='idle'&&hero.y>e.y-48;
 if(guarding&&method!=='heel'&&!parry&&method!=='blast'&&method!=='saber'&&method!=='shot'){
   e.shield--;beep('ricochet');ring(e.x+e.face*46,e.y,40,gold,.2);burst(e.x+e.face*37,e.y,16,cream,196);
   e.recoil=-e.face*112;freeze=.034;
   if(!e.shield){e.broken=1.55;float(e.x,e.y-90,'Break',cold);setPhase(e,'rest',.65)}
   return false
 }
 if(method==='parry'&&e.type==='warden'&&!e.perch&&!postRoom()){
   e.loadIron=true;e.pressUntil=T+1.04;
   // The next rank saw a bolt come back. The change only applies to
   // their NEXT windup. A committed shot must match its warning.
   for(const w of list)if(!w.dead&&!w.perch&&w.type==='warden'&&
     abs(e.x-w.x)<930&&abs(e.y-w.y)<175)w.loadIron=true
 }
 if(method==='blast'||method==='parry'){e.broken=1.3;e.shield=0}
 comboHits=comboLeft>0?comboHits+1:1;comboLeft=2.25;arc.best=Math.max(comboHits,arc.best);
 if(comboHits%10===0){hero.power=Math.min(100,hero.power+19);coins+=5;float(hero.x,hero.y-150,'+5 G',gold)}
 if(!boss){
   e.recoil=Math.sign(e.x-hero.x)*(sword?hero.combo===3?446:137:method==='shot'?88:241);
   if(e.type==='warden'&&e.phase==='idle'&&method==='shot'&&!e.perch&&abs(hero.x-e.x)>260){
     returnFire(e,.52)
   }
   if((method==='blast'||method==='parry'||sword&&hero.combo===3)&&
      (e.phase!=='wind'||method==='parry'||e.perch)&&e.phase!=='rush'&&e.phase!=='fall'){
     setPhase(e,'rest',.41);e.vx*=.17;e.vy*=.2;
   }
 }else if(method==='parry'){hero.power=Math.min(100,hero.power+10)}
 if(sword){
   if(!airborneBlade(hero)&&!hero.ground&&hero.vy>0&&!hero.wet)hero.vy=Math.min(-84,hero.vy);
   if(hero.combo===3){ring(e.x,e.y,88,cream,.26);freeze=.057}
 }
 if(e.hp>e.max*.5&&e.hp-n<=e.max*.5&&e.type==='regent'){
   e.rage=true;e.pattern=2;beep('roar');burst(e.x,e.y,61,red,355);hero.power=100;
   setPhase(e,'rest',.56);banner('The last movement',1.6)
 }
 return true
}
function arcKill(e){
 if(onDock()){downRaker(e);return}
 if(isChoir(e)){recordNote(e.type);return}
 sailTrade.salvage(e);
 if(e.type==='kite'){kiteDefeated(e);return}
 if(e.type==='regent'&&!waveRoom()){
    flags.won=true;shots=[];beep('win');shake=12;freeze=.14;hero.inv=4;
    banner('The crown falls',2.4);hint('Take the crown at center stage.',8);
 }
 if(e.type==='moth'&&!flags.round&&((++arc.drop>=6)||rollRun('drops')<.13)){
   flags.round=true;prize('Wax cartridge');hint('Your pistol hits harder.',3)
 }
 if(e.type==='warden'&&!flags.startGuard){flags.startGuard=true;hint('A shield turns the edge. Shatter it with a charged shot, or go over it.',4)}
 arc.teeth++;if(arc.teeth%5===0&&hero.hp<hero.max){hero.hp++;float(hero.x,hero.y-126,'+1 HP',cold);beep('heal')}
 if(!countLeft()&&!waveRoom()&&!flags.won){
    arc.cleared[place]=true;landCatch();beep('open');hero.hp=Math.min(hero.hp+1,hero.max);
    if(place==='aviary'||place==='ossuary'){banner('Take the fork');hint('Claim the tuning fork at the east end.',6)}
    else {banner('Watch cleared',1.6);hint(task(),3.2)}
    infoUpdate()
 }
}
// The first viaduct shield turns once on someone who goes by too soon.
// Slipping past *on* the cut leaves him extended instead. Judge the
// crossing from the two bodies, never from a button press or invincibility.
function viaductTurn(e,dx,dy){
 const rush=e.phase==='rush';
 if(rush&&e.swing)return;
 const behind=-dx*e.face;
 if(behind>=0&&e.inFront&&dy<-109&&(rush||inTime(e)))e.slipped=true;
 e.inFront=behind<0;
 // Show the committed stroke before the recovery pose or the new warning.
 if(!rush||e.age<.083)return;
 if(e.slipped){
   e.vx=0;e.openUntil=T+.61;setPhase(e,'rest',.66);
   return true
 }
 if(!e.reprise&&e.shield>0&&behind>34&&behind<286&&abs(dy)<141){
   e.vx=0;e.face*=-1;e.reprise=e.inFront=true;
   e.rememberCut=lineOf(e)<0?1:-1;
   bladeWarning(e,.51);
   return true
 }
}
function arcAI(e,dt){
 const p=hero,dx=p.x-e.x,dy=p.y-76-e.y,ax=abs(dx),f=dx<0?-1:1,r=rooms[place],boss=e.type==='regent',guard=e.type==='warden',pike=e.type==='pike',moth=e.type==='moth';
 const firstShield=guard&&place==='viaduct'&&e.x0===628&&!e.perch;
 if(onDock()&&guard&&rakerWatch(e,ax,dy,dt))return;
 if(!boss&&(e.x>leftEdge()+frameWidth()+16||e.x<leftEdge()-16)&&e.phase==='idle'){
   e.cool+=dt;
   if(e.seen&&!e.perch&&ax<670)e.x+=f*dt*112;
   return
 }
 if(ax>780&&!boss){e.seen=false;e.cool=1;return}
 e.seen=true;
 if(e.broken>0)e.broken-=dt;
 if(e.recoil){e.x+=dt*e.recoil;e.recoil*=.902}
 let rage=boss&&e.rage;
 // A sentry on a balcony signals two fans with an iron centre, then joins the melee.
 if(e.perch){
   if(e.phase==='idle'){
     e.face=f;
     if(e.cool<=0&&ax<565){
       e.volley=true;e.pattern++;e.aim=Math.atan2(dy,dx);setPhase(e,'wind',.67);beep('enemy')
     }
   }else if(e.phase==='wind'){
     // Once the fan opens fully the three lanes are fixed. Older saves
     // made on a balcony can lack the heading even this late in the draw.
     if(e.cool>fanLock||!Number.isFinite(e.aim)){e.face=f;e.aim=Math.atan2(dy,dx)}
     if(e.cool<=0){
       for(let j=-1;j<=1;j++)bolt(e,e.x+e.face*28,e.y-10,e.aim+j*fanSpread,276,j===0?'spine':'dart');
       setPhase(e,'rest',.71)
     }
   }else if(e.phase==='fall'){
     e.y+=dt*(e.vy+=dt*1670);e.x+=dt*e.vx;
     if(e.y>=r.floor-80){
       e.y=r.floor-80;e.vx=e.vy=0;e.perch=e.volley=false;
       ring(e.x,r.floor-21,49,gold,.24);setPhase(e,'rest',.28)
     }
   }else if(e.phase==='rest'&&e.cool<=0){
     if(e.pattern>=2||e.hp<e.max){e.vy=-212;e.vx=f*167;setPhase(e,'fall',1)}
     else setPhase(e,'idle',.33)
   }
   e.x=clamp(e.x,45,span()-45);
   return
 }
 if(e.phase==='idle'){
  if(ax>19)e.face=f;
  if(guard){
   const closing=e.pressUntil>T&&abs(dy)<141;
   let v=(ax>137?(closing?352:204):ax<82?-84:0)*f;
   e.vx=lerp(e.vx,v,.077);e.x+=e.vx*dt;
   if(e.cool<=0&&ax<304&&abs(dy)<141){
     if(firstShield){e.inFront=dx*e.face>0;e.slipped=e.reprise=false}
     e.vx=0;bladeWarning(e,place==='viaduct'&&!e.beatCount?.59:.46)
   }else if(!closing&&e.cool<=0&&ax<565&&abs(dy)<360){e.vx=0;returnFire(e,.57)}
  }else{
   let ideal=boss?318:pike?82:moth?214:275,speed=boss?210:pike?195:136;
   const ty=boss?clamp(p.y-255,196,365):moth?clamp(p.y-242,159,r.floor-152):p.y-78;
   e.vx=lerp(e.vx,clamp((ax-ideal)*.89,-speed,speed)*f,.041);
   e.vy=lerp(e.vy,clamp((ty-e.y)*1.1+66*Math.sin(e.clock*3.7+e.id),-speed,speed),.042);
   e.x+=e.vx*dt;e.y+=e.vy*dt;
   if(e.cool<=0&&ax<626){
     e.pattern++;
     e.volley=boss?e.pattern%3!==1:!pike&&(!moth||e.pattern%3!==0);
     e.aim=Math.atan2(dy,dx);setPhase(e,'wind',boss?(rage?.51:.74):moth?.68:.56);beep('enemy')
   }
  }
 }else if(e.phase==='wind'){
  if(firstShield&&!e.volley)viaductTurn(e,dx,dy);
  if(e.cool>.224&&(!guard||e.volley)){e.face=f;e.aim=Math.atan2(dy,dx)}
  if(e.cool<=0){
    if(guard&&e.volley){wardenShot(e)}
    else if(guard){e.vx=e.face*706;e.swing=false;setPhase(e,'rush',.26);beep('slash')}
    else if(e.volley){
      let x=e.x+e.face*e.w*(boss?.29:moth?.39:.26),y=e.y+(boss?-.07:.04)*e.w;
      let num=boss?rage?9:5:moth||e.pattern%2===1?1:3;
      let a=e.aim;
      for(let j=0;j<num;j++)bolt(e,x,y,a+(j-(num-1)/2)*(boss?.28:.2),boss?rage?418:339:moth?405:304);
      if(boss&&e.pattern%3===0){
        // Strands of suspended glass light up before they fall in sequence.
        for(let j=0;j<6;j++){
          const x=75+j*159;
          shots.push({kind:'spine',x,y:53,vx:0,vy:rage?372:287,life:4,friend:false,delay:.56+j*.085});
        }
      }
      setPhase(e,'rest',boss?.85:.86)
    }else{
      const s=boss?rage?924:771:pike?672:611;
      e.vx=s*Math.cos(e.aim);e.vy=s*Math.sin(e.aim);e.angle=clamp(Math.atan2(e.vy,abs(e.vx)),-.72,.72);e.swing=false;
      setPhase(e,'rush',boss?.76:.54);if(boss)beep('roar')
    }
  }
 }else if(e.phase==='rush'){
   e.x+=e.vx*dt;if(!guard)e.y+=e.vy*dt;
   const touch=guard?(dx*e.face>-34&&dx*e.face<134&&abs(dy)<109):(ax<(boss?124:56)&&abs(dy)<(boss?94:65));
   if(guard&&canMeet(e,p)){answerSteel(e,p);return}
   if(firstShield&&viaductTurn(e,dx,dy))return;
   if(touch&&!e.swing&&!p.inv){e.swing=true;damagePlayer(e.x,boss?2:1,e)}
   if(e.cool<=0||e.x<(boss?122:31)||e.x>span()-(boss?122:31)){
    if(boss){shake=6;ring(e.x,e.y,155,red,.58)}
    e.angle=e.vx=e.vy=0;setPhase(e,'rest',boss?.69:guard?.49:.46)
   }
 }else if(e.cool<=0){
  if(e.shield===0&&guard&&e.broken<=0)e.shield=2;
  setPhase(e,'idle',boss?.32:guard?.24:.59)
 }
 // The shaft already samples the entire field in postEnemy.
 if(r.s<0&&flags.cup&&arc.liria.stream){
   const [u,v]=cupFlow(arc.liria.stream,e.x,e.y);
   e.x+=u*dt*.64;e.y+=v*dt*.64
 }
 e.x=clamp(e.x,boss?133:41,span()-(boss?133:41));
 if(!guard)e.y=clamp(e.y,boss?148:87,r.floor-(boss?89:47));
 dashCut(e,ax,dy)
}
function dashCut(e,ax,dy){
 if(arc.south&&hero.dash>0&&!hero.bootDive&&ax<83&&abs(dy)<86&&T-(e.cut||-2)>.32){
   e.cut=T;damageFoe(e,4,true,'dash')
 }
}
function arcTick(dt){
 if(postRoom()||worn('familiar'))postTick(dt);
 if(comboLeft>0)comboLeft-=dt;
 if(waveRoom()&&countLeft()===0){
   if(!repeatTimer){repeatTimer=2.1;hero.hp=Math.min(hero.max,hero.hp+2);beep('heal');banner('Wave cleared',1.6)}
   repeatTimer-=dt;
   if(repeatTimer<=0){repeatTimer=0;arc.wave++;watchWave();infoUpdate()}
 }
}
